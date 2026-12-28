// Sert les fichiers du jeu et relaie la présence des joueurs entre eux.
const http = require("node:http"), zlib = require("node:zlib"), fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const { WebSocketServer } = require("ws");
const { creer, Erreur, JOURS } = require("./comptes.js");
const minibac = require("./minibac.js").creer();
const Moteur = require("./questions/moteur.js"), Explique = require("./questions/explications.js");

// Base de données : PostgreSQL en ligne, base locale de test avec BASE_LOCALE=1.
// Sans l'une ni l'autre, le jeu marche mais les comptes restent désactivés.
let db = null;
if (process.env.DATABASE_URL) {
  db = new (require("pg").Pool)({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 10000 });
  db.on("error", (e) => console.error("Base de données :", e.message));
} else if (process.env.BASE_LOCALE) db = new (require("@electric-sql/pglite").PGlite)();
const connectes = new Map(); // id du joueur -> Set de connexions
const previens = (id, m) => { const l = [...(connectes.get(id) || [])].filter((w) => w.readyState === 1); l.forEach((w) => w.send(JSON.stringify(m))); return l.length > 0; };
const comptes = db && creer(db, { enLigne: (id) => connectes.has(id), previens });

const jetonDe = (req) => /(?:^|;\s*)vsv=([\w-]{20,80})/.exec(req.headers.cookie || "")?.[1] || "";
// refuse les demandes envoyées depuis un autre site
const memeSite = (req) => { try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; } };
const corps = (req, max = 20000) => new Promise((ok, non) => {
  let t = ""; req.setEncoding("utf8");
  req.on("data", (d) => { t += d; if (t.length > max) { non(new Erreur(413, "Demande trop longue.")); req.destroy(); } });
  req.on("end", () => { try { const b = JSON.parse(t || "{}"); if (!b || typeof b !== "object" || Array.isArray(b)) throw 0; ok(b); } catch { non(new Erreur(400, "Demande invalide.")); } });
  req.on("error", non);
});

/* ---------- questions ---------- */
// Les manches se jouent sans compte. Une même manche demandée par cent joueurs n'est fabriquée qu'une fois.
const manches = new Map(), MAX_MANCHES = 200;
const ordre = (b) => {
  const niveau = Math.min(10, Math.max(1, b.l | 0));
  if (typeof b.s !== "string" || !/^[a-z0-9]{1,40}$/.test(b.s)) throw new Erreur(400, "Manche invalide.");
  return [b.s, niveau, Moteur.options(b.o)];
};
function questions(b) {
  const o = ordre(b), cle = JSON.stringify(o);
  let x = manches.get(cle);
  if (x) manches.delete(cle);
  else {
    const qs = Moteur.manche(...o).map(({ s, e, fam, ...q }) => ({ ...q, e: q.d === "enigme" || q.d === "blague" ? e : Explique({ ...q, s, e }) }));
    x = zlib.gzipSync(JSON.stringify({ qs }));
    if (manches.size >= MAX_MANCHES) manches.delete(manches.keys().next().value);
  }
  manches.set(cle, x);
  return x;
}
// mots fléchés : une grille au hasard que le joueur n'a pas faite, ou celle du jour
const GRILLES = require("./grilles/fleches.json");
const jourParis = () => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());
function grille(b) {
  const f = [1, 2, 3, 5, 6].includes(b.f) ? b.f : 1, l = GRILLES[f];
  if (b.jour) { const jour = jourParis(), n = (Math.floor(Date.parse(jour) / 864e5) * 7 + 3) % l.length; return { f, n, jour, ...l[n] }; }
  if (Number.isInteger(b.n) && b.n >= 0 && b.n < l.length) return { f, n: b.n, ...l[b.n] };
  const vues = new Set(Array.isArray(b.vues) ? b.vues.slice(-1000) : []), libres = l.map((_, i) => i).filter((i) => !vues.has(i)), n = (libres.length ? libres : l.map((_, i) => i))[Math.floor(Math.random() * (libres.length || l.length))];
  return { f, n, ...l[n] };
}
const JEU = {
  grille,
  // prépare une manche sans question déjà vue par ce joueur
  manche: (b) => Moteur.prepare(Math.min(10, Math.max(1, b.niveau | 0)), b.opts, typeof b.vues === "string" ? b.vues.split(" ").slice(-12000) : []),
  // explication qui tient compte de la réponse écrite par le joueur
  lecon: (b) => { const q = Moteur.manche(...ordre(b))[b.i | 0]; if (!q || typeof b.rep !== "string") throw new Erreur(400, "Question invalide."); return Explique(q, b.rep.slice(0, 60)); },
};
// au plus 240 demandes par minute et par adresse, pour qu'une classe entière puisse jouer
const demandes = new Map();
setInterval(() => demandes.clear(), 60000).unref();
function freine(ip) { const n = (demandes.get(ip) || 0) + 1; demandes.set(ip, n); if (n > 240) throw new Erreur(429, "Trop de demandes. Réessayez dans une minute."); }

async function api(req, res, nom) {
  const envoie = (code, o, entetes = {}) => { res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...entetes }); res.end(JSON.stringify(o)); };
  try {
    if (nom === "etat" && req.method === "GET") return envoie(200, { comptes: !!comptes, moi: comptes ? await comptes.qui(jetonDe(req)) : null });
    if (req.method !== "POST") throw new Erreur(405, "Méthode refusée.");
    if (!memeSite(req)) throw new Erreur(403, "Origine refusée.");
    const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
    if (nom === "questions") {
      const x = questions(await corps(req)), gz = /\bgzip\b/.test(req.headers["accept-encoding"] || "");
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Accept-Encoding", ...(gz ? { "Content-Encoding": "gzip" } : {}) });
      return void res.end(gz ? x : zlib.gunzipSync(x));
    }
    if (Object.hasOwn(JEU, nom)) { freine(ip); return envoie(200, JEU[nom](await corps(req, nom === "manche" ? 130000 : 20000))); }
    if (!comptes) throw new Erreur(503, "Les comptes ne sont pas encore activés sur ce site.");
    const { jeton, ...r } = await comptes.appel(nom, await corps(req, nom === "photo" ? 120000 : 20000), jetonDe(req), ip);
    const sur = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
    envoie(200, r, jeton === undefined ? {} : { "Set-Cookie": `vsv=${jeton}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${jeton ? JOURS * 86400 : 0}${sur}` });
  } catch (e) {
    if (!(e instanceof Erreur)) console.error("Erreur API", nom, e.message);
    if (!res.headersSent) envoie(e instanceof Erreur ? e.code : 503, { erreur: e instanceof Erreur ? e.message : "Service momentanément indisponible. Réessayez dans un instant." });
  }
}

const RACINE = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".woff2": "font/woff2" };
// uniquement les fichiers présents à la racine de public/, compressés une fois pour toutes
const fichiers = new Map(fs.readdirSync(RACINE).map((nom) => {
  const brut = fs.readFileSync(path.join(RACINE, nom)), type = TYPES[path.extname(nom)] || "application/octet-stream";
  return [nom, { type, brut, gz: type.startsWith("text/") ? zlib.gzipSync(brut, { level: 9 }) : null, etag: `"${crypto.createHash("sha256").update(brut).digest("base64url").slice(0, 20)}"` }];
}));
async function photo(res, id) {
  let img = null;
  try { img = comptes && await comptes.photo(id); } catch (e) { console.error("Photo :", e.message); }
  if (!img) { res.writeHead(404, { "Cache-Control": "no-store" }); return res.end(); }
  res.writeHead(200, { "Content-Type": "image/jpeg", "Content-Length": img.length, "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=86400" });
  res.end(img);
}
const serveur = http.createServer((req, res) => {
  const nom = req.url.split("?")[0].slice(1) || "index.html";
  if (nom.startsWith("api/")) return void api(req, res, nom.slice(4));
  const ph = /^photo\/([\w-]{20})\.jpg$/.exec(nom);
  if (ph) return void photo(res, ph[1]);
  const f = fichiers.get(nom);
  if (!f) { res.writeHead(404); return res.end("Introuvable"); }
  const e = { "Content-Type": f.type, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache", ETag: f.etag, Vary: "Accept-Encoding" };
  if (req.headers["if-none-match"]?.includes(f.etag)) { res.writeHead(304, e); return res.end(); }
  const gz = f.gz && /\bgzip\b/.test(req.headers["accept-encoding"] || "");
  res.writeHead(200, gz ? { ...e, "Content-Encoding": "gzip" } : e);
  res.end(gz ? f.gz : f.brut);
});

// Une salle : les joueurs, les changements à envoyer et les nouveaux venus.
// Chacun reçoit la liste complète en entrant, puis seulement ce qui change.
const salles = new Map(); // nom -> { pairs: Map(pair -> { ws, presence }), maj: Map(pair -> [remplace, données] | null), neufs: Set(ws), attend }
const NOM = /^[a-z0-9][a-z0-9_.-]{0,47}$/;
const MAX_SALLE = 120, MAX_HALL = 2000;
function diffuse(nom) {
  const s = salles.get(nom);
  if (!s || s.attend) return; // regroupe les changements rapprochés
  s.attend = true;
  setTimeout(() => {
    s.attend = false;
    const delta = s.maj.size ? JSON.stringify({ t: "delta", salle: nom, maj: [...s.maj].map(([p, x]) => (x ? [p, ...x] : [p])) }) : "";
    const liste = s.neufs.size ? [...s.pairs].map(([peer, x]) => ({ peer, presence: x.presence })) : null;
    for (const [peer, { ws }] of s.pairs) {
      if (ws.readyState !== 1) continue;
      if (s.neufs.has(ws)) ws.send(JSON.stringify({ t: "pairs", salle: nom, vous: peer, pairs: liste }));
      else if (delta) ws.send(delta);
    }
    s.maj.clear(); s.neufs.clear();
  }, s.pairs.size > 12 ? 150 : 30);
}
// applique un changement partiel ; refuse ce qui rendrait la fiche trop grosse
function fusionne(presence, patch) {
  const n = { ...presence };
  for (const [k, v] of Object.entries(patch)) { if (k.length > 12 || k === "__proto__") return null; if (v === null) delete n[k]; else n[k] = v; }
  return Object.keys(n).length <= 45 && JSON.stringify(n).length <= 8000 ? n : null;
}
function sort(ws, nom) {
  const s = salles.get(nom);
  ws.salles.delete(nom);
  if (s?.pairs.get(ws.pair)?.ws !== ws) return;
  s.pairs.delete(ws.pair); s.neufs.delete(ws); s.maj.set(ws.pair, null);
  s.pairs.size ? diffuse(nom) : salles.delete(nom);
}

const wss = new WebSocketServer({ server: serveur, path: "/ws", maxPayload: 16384 });
wss.on("connection", (ws, req) => {
  // joueur connecté à son compte : on note sa présence et il peut recevoir des invitations
  if (comptes && memeSite(req)) comptes.qui(jetonDe(req)).then((j) => {
    if (!j || ws.readyState !== 1) return;
    ws.joueur = j.id;
    if (!connectes.has(j.id)) connectes.set(j.id, new Set());
    connectes.get(j.id).add(ws);
  }).catch(() => {});
  ws.salles = new Set(); ws.vivant = true; ws.jetons = 60; ws.vu = Date.now();
  ws.on("pong", () => (ws.vivant = true));
  ws.on("error", () => {});
  ws.on("message", (brut) => {
    const t = Date.now();
    ws.jetons = Math.min(60, ws.jetons + (t - ws.vu) / 50); ws.vu = t;
    if (--ws.jetons < 0) return ws.close(1008, "trop de messages");
    let m; try { m = JSON.parse(brut); } catch { return; }
    if (!m || typeof m !== "object") return;
    if (m.t === "salut" && !ws.pair && typeof m.cle === "string") { ws.pair = crypto.createHash("sha256").update(m.cle).digest("hex").slice(0, 16); return; }
    if (m.t === "bac") return void (ws.pair && minibac.recoit(ws, m));
    if (!ws.pair || typeof m.salle !== "string" || !NOM.test(m.salle)) return;
    const patch = m.presence && typeof m.presence === "object" && !Array.isArray(m.presence) ? m.presence : {}, donnees = fusionne({}, patch);
    if (!donnees) return;
    if (m.t === "entre") {
      const s = salles.get(m.salle) || { pairs: new Map(), maj: new Map(), neufs: new Set(), attend: false };
      if (!ws.salles.has(m.salle) && (ws.salles.size >= 4 || (s.pairs.size >= (m.salle === "hall" ? MAX_HALL : MAX_SALLE) && !s.pairs.has(ws.pair)))) return;
      salles.set(m.salle, s); s.pairs.set(ws.pair, { ws, presence: donnees }); ws.salles.add(m.salle);
      s.neufs.add(ws); s.maj.set(ws.pair, [1, donnees]); diffuse(m.salle);
    } else if (m.t === "presence") {
      const s = salles.get(m.salle), x = s?.pairs.get(ws.pair);
      if (x?.ws !== ws) return;
      const n = fusionne(x.presence, patch);
      if (!n) return;
      x.presence = n;
      const d = s.maj.get(ws.pair);
      s.maj.set(ws.pair, d?.[0] ? [1, n] : [0, { ...d?.[1], ...patch }]); diffuse(m.salle);
    } else if (m.t === "sort") sort(ws, m.salle);
  });
  ws.on("close", () => {
    minibac.ferme(ws);
    [...ws.salles].forEach((n) => sort(ws, n));
    const l = connectes.get(ws.joueur);
    if (l) { l.delete(ws); if (!l.size) connectes.delete(ws.joueur); }
  });
});
setInterval(() => wss.clients.forEach((ws) => { if (!ws.vivant) return ws.terminate(); ws.vivant = false; ws.ping(); }), 20000).unref();

const port = process.env.PORT || 3000;
serveur.listen(port, () => console.log(`Vingt sur Vingt : http://localhost:${port}`));
