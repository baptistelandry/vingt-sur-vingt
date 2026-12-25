// Cent joueurs dans une salle : tous finissent avec la même liste, sans tout renvoyer à chaque fois
const test = require("node:test"), assert = require("node:assert"), { spawn } = require("node:child_process"), WebSocket = require("ws");
const PORT = 3999, URL_SITE = `http://localhost:${PORT}`, pause = (ms) => new Promise((r) => setTimeout(r, ms));

test("une salle de cent joueurs reste d'accord", async (t) => {
  const srv = spawn("node", ["server.js"], { env: { ...process.env, PORT, DATABASE_URL: "", BASE_LOCALE: "" }, stdio: ["ignore", "pipe", "inherit"] });
  t.after(() => srv.kill());
  await new Promise((r) => srv.stdout.once("data", r));
  const joueur = (i) => new Promise((ok, non) => {
    const ws = new WebSocket(`ws://localhost:${PORT}/ws`), j = { ws, liste: new Map(), octets: 0, envoie: (m) => ws.send(JSON.stringify({ salle: "jeu-test", ...m })) };
    ws.on("error", non);
    ws.on("open", () => { j.envoie({ t: "salut", cle: "k" + i }); j.envoie({ t: "entre", presence: { n: "J" + i } }); });
    ws.on("message", (d) => {
      j.octets += d.length; const m = JSON.parse(d);
      if (m.t === "pairs") { j.vous = m.vous; j.liste = new Map(m.pairs.map((p) => [p.peer, p.presence])); ok(j); }
      else for (const [p, r, x] of m.maj) { if (!x) { j.liste.delete(p); continue; } const n = r ? {} : { ...j.liste.get(p) }; for (const [k, v] of Object.entries(x)) v === null ? delete n[k] : (n[k] = v); j.liste.set(p, n); }
    });
  });
  const js = await Promise.all(Array.from({ length: 100 }, (_, i) => joueur(i)));
  await pause(400); js.forEach((j) => (j.octets = 0));
  for (let q = 0; q < 20; q++) { js.forEach((j, i) => j.envoie({ t: "presence", presence: { ["r" + q]: [i % 4, 0.123] } })); await pause(20); }
  js[0].envoie({ t: "presence", presence: { r0: null, x: "y".repeat(9000) } }); // fiche trop grosse : refusée en entier
  js[1].envoie({ t: "presence", presence: { r0: null } });
  js[2].envoie({ t: "presence", presence: "n'importe quoi" }); js[2].envoie({ t: "presence" });
  js[99].ws.close();
  await pause(600);
  const vue = (j) => JSON.stringify([...j.liste].sort());
  for (const j of js.slice(0, 99)) { assert.equal(j.liste.size, 99); assert.equal(vue(j), vue(js[0])); }
  const f = (i) => js[0].liste.get(js[i].vous);
  assert.equal(Object.keys(f(5)).length, 21); assert.equal(f(1).r0, undefined); assert.deepEqual(f(0).r0, [0, 0.123]);
  assert.ok(js[0].octets < 150000, "trop de données : " + js[0].octets);
  const r = await fetch(URL_SITE + "/notes1.js"); assert.equal(r.headers.get("content-encoding"), "gzip"); assert.match(await r.text(), /NOTES/);
  for (const u of ["/../server.js", "/%2e%2e/server.js", "/photo/x.jpg", "/photo/" + "a".repeat(20) + ".jpg"]) assert.equal((await fetch(URL_SITE + u)).status, 404, u);
  js.forEach((j) => j.ws.close());
});
