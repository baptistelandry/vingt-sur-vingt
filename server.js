// Sert les fichiers du jeu et relaie la présence des joueurs entre eux.
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const { WebSocketServer } = require("ws");

const RACINE = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const serveur = http.createServer((req, res) => {
  const nom = req.url.split("?")[0].slice(1) || "index.html";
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
wss.on("connection", (ws) => {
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
  ws.on("close", () => [...ws.salles].forEach((n) => sort(ws, n)));
});
setInterval(() => wss.clients.forEach((ws) => { if (!ws.vivant) return ws.terminate(); ws.vivant = false; ws.ping(); }), 20000).unref();

const port = process.env.PORT || 3000;
serveur.listen(port, () => console.log(`Vingt sur Vingt : http://localhost:${port}`));
