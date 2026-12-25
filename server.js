// Sert les fichiers du jeu et relaie la présence des joueurs entre eux.
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const { WebSocketServer } = require("ws");
const { creer, Erreur, JOURS } = require("./comptes.js");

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
const corps = (req) => new Promise((ok, non) => {
  let t = ""; req.setEncoding("utf8");
  req.on("data", (d) => { t += d; if (t.length > 20000) { non(new Erreur(413, "Demande trop longue.")); req.destroy(); } });
  req.on("end", () => { try { const b = JSON.parse(t || "{}"); if (!b || typeof b !== "object" || Array.isArray(b)) throw 0; ok(b); } catch { non(new Erreur(400, "Demande invalide.")); } });
  req.on("error", non);
});
async function api(req, res, nom) {
  const envoie = (code, o, entetes = {}) => { res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...entetes }); res.end(JSON.stringify(o)); };
  try {
    if (nom === "etat" && req.method === "GET") return envoie(200, { comptes: !!comptes, moi: comptes ? await comptes.qui(jetonDe(req)) : null });
    if (req.method !== "POST") throw new Erreur(405, "Méthode refusée.");
    if (!memeSite(req)) throw new Erreur(403, "Origine refusée.");
    if (!comptes) throw new Erreur(503, "Les comptes ne sont pas encore activés sur ce site.");
    const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
    const { jeton, ...r } = await comptes.appel(nom, await corps(req), jetonDe(req), ip);
    const sur = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
    envoie(200, r, jeton === undefined ? {} : { "Set-Cookie": `vsv=${jeton}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${jeton ? JOURS * 86400 : 0}${sur}` });
  } catch (e) {
    if (!(e instanceof Erreur)) console.error("Erreur API", nom, e.message);
    if (!res.headersSent) envoie(e instanceof Erreur ? e.code : 503, { erreur: e instanceof Erreur ? e.message : "Service momentanément indisponible. Réessayez dans un instant." });
  }
}

const RACINE = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const serveur = http.createServer((req, res) => {
  const nom = req.url.split("?")[0].slice(1) || "index.html";
  if (nom.startsWith("api/")) return void api(req, res, nom.slice(4));
  // uniquement les fichiers présents à la racine de public/
  if (!fs.readdirSync(RACINE).includes(nom)) { res.writeHead(404); return res.end("Introuvable"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(nom)] || "application/octet-stream", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache" });
  fs.createReadStream(path.join(RACINE, nom)).pipe(res);
});

const salles = new Map(); // nom -> Map(pair -> { ws, presence })
const NOM = /^[a-z0-9][a-z0-9_.-]{0,47}$/;
const attente = new Set();
function diffuse(nom) {
  if (attente.has(nom)) return; // regroupe les changements rapprochés
  attente.add(nom);
  setTimeout(() => {
    attente.delete(nom);
    const s = salles.get(nom);
    if (!s) return;
    const liste = [...s].map(([peer, x]) => ({ peer, presence: x.presence }));
    for (const [peer, x] of s) if (x.ws.readyState === 1) x.ws.send(JSON.stringify({ t: "pairs", salle: nom, pairs: liste.map((p) => ({ ...p, sameTab: p.peer === peer })) }));
  }, 30);
}
function sort(ws, nom) {
  const s = salles.get(nom);
  ws.salles.delete(nom);
  if (s?.get(ws.pair)?.ws !== ws) return;
  s.delete(ws.pair);
  s.size ? diffuse(nom) : salles.delete(nom);
}

const wss = new WebSocketServer({ server: serveur, path: "/ws", maxPayload: 8192 });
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
    if (!ws.pair || typeof m.salle !== "string" || !NOM.test(m.salle)) return;
    const presence = m.presence && typeof m.presence === "object" && !Array.isArray(m.presence) ? m.presence : {};
    if (m.t === "entre") {
      if (ws.salles.size >= 4) return;
      const s = salles.get(m.salle) || new Map();
      if (s.size >= 200) return;
      salles.set(m.salle, s); s.set(ws.pair, { ws, presence }); ws.salles.add(m.salle); diffuse(m.salle);
    } else if (m.t === "presence") {
      const x = salles.get(m.salle)?.get(ws.pair);
      if (x?.ws === ws) { x.presence = presence; diffuse(m.salle); }
    } else if (m.t === "sort") sort(ws, m.salle);
  });
  ws.on("close", () => {
    [...ws.salles].forEach((n) => sort(ws, n));
    const l = connectes.get(ws.joueur);
    if (l) { l.delete(ws); if (!l.size) connectes.delete(ws.joueur); }
  });
});
setInterval(() => wss.clients.forEach((ws) => { if (!ws.vivant) return ws.terminate(); ws.vivant = false; ws.ping(); }), 20000).unref();

const port = process.env.PORT || 3000;
serveur.listen(port, () => console.log(`Vingt sur Vingt : http://localhost:${port}`));
