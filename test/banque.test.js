const test = require("node:test"), assert = require("node:assert"), { spawn } = require("node:child_process"), vm = require("node:vm"), fs = require("node:fs");
const M = require("../questions/moteur.js"), L = require("../questions/logique.js"), C = require("../questions/maths.js"), { B } = require("../questions/banque.js");
const Figures = vm.runInNewContext(fs.readFileSync(__dirname + "/../public/figures.js", "utf8") + ";Figures");
const hasard = (a) => { const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.e = (x, y) => x + Math.floor(r() * (y - x + 1)); r.un = (t) => t[Math.floor(r() * t.length)]; r.mix = (t) => t.map((x) => [r(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); return r; };

test("banque : textes propres, quatre choix distincts", () => {
  let n = 0;
  for (const [d, x] of Object.entries(B)) { assert.ok(M.DOMAINES[d], d); for (const [t, l] of Object.entries(x)) for (const y of l) {
    n++; assert.ok(Number.isInteger(y[0]) && y[0] >= 1 && y[0] <= 10 && y[1], d + t + JSON.stringify(y));
    assert.ok(!/[\u0080-\u009f\ufffd\u2005]|<\/?\w+>|&\w+;|undefined/.test(JSON.stringify(y)), JSON.stringify(y));
    if (t === "qcm") assert.equal(new Set(y[2]).size, 4, y[1]);
  } }
  assert.ok(n > 30000, "banque trop petite : " + n);
});
test("énigmes et calculs : quatre choix, une explication, un dessin valide", () => {
  const r = hasard(7);
  for (const [nom, f] of [...L.familles(), ...C.familles()]) for (let i = 0, rates = 0; i < 250; i++) {
    const x = f(r), t = JSON.stringify([x.q, x.c, x.e]);
    assert.ok(!/undefined|NaN|Infinity|null/.test(t), nom + t);
    assert.ok(x.e.length === 2 && x.e.every((y) => /[.!?]$/.test(y)), nom + t);
    if (new Set(x.c).size < 4) { assert.ok(++rates < 60, "choix en double : " + nom); continue; }
    if (x.libre && "nb" in x.libre) assert.ok(M.juste({ libre: x.libre }, [x.c[0], 0]), nom + t);
    if (x.figs) assert.equal(new Set(x.figs.map((y) => Figures.choix(y, ""))).size, 4, nom);
    if (x.fig) assert.ok(Figures.largeur(x.fig) > 90 && !/NaN|undefined/.test(Figures.enonce(x.fig)), nom);
  }
  for (const x of L.ENIGMES) assert.ok(new Set(x.c).size === 4 && x.n && /\.$/.test(x.m), x.q);
});
test("les figures à compter et les cubes à plier ont la bonne réponse", () => {
  const r = hasard(3), f = Object.fromEntries(L.familles().map(([k, g]) => [k, g]));
  for (let i = 0; i < 200; i++) {
    const c = f.carresGrille(r), a = c.fig.n, b = c.fig.cases.length / a; let n = 0;
    for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) n += Math.min(a - x, b - y);
    assert.equal(+c.c[0], n);
    const t = f.triangles(r), { m, h } = t.fig; let k = 0; for (let x = 0; x <= m; x++) for (let y = x + 1; y <= m; y++) k += h;
    assert.equal(+t.c[0], k);
    // roule un dé sur le patron : la face posée sur chaque case donne les faces opposées
    const p = f.patron(r), w = p.fig.n, cases = p.fig.cases, pose = new Map(), roule = (z, d) => { if (cases[z] == null || pose.has(z)) return; pose.set(z, d[0]); const [bas, haut, no, su, es, ou] = d;
      if (z % w < w - 1) roule(z + 1, [es, ou, no, su, haut, bas]); if (z % w) roule(z - 1, [ou, es, no, su, bas, haut]); roule(z + w, [su, no, bas, haut, es, ou]); if (z >= w) roule(z - w, [no, su, haut, bas, es, ou]); };
    roule(cases.findIndex((x) => x != null), [0, 1, 2, 3, 4, 5]);
    const face = (l) => pose.get(cases.indexOf(l)), l = /face ([A-F]) \?/.exec(p.q)[1];
    assert.equal(new Set(pose.values()).size, 6); assert.equal(face(l) ^ 1, face(p.c[0]), JSON.stringify(p));
  }
});
test("logique seule : trente manches sans répétition, et des énigmes variées dans chaque manche", () => {
  for (const n of [1, 6, 10]) { const vues = new Set(); for (let i = 0; i < 30; i++) {
    const p = M.prepare(n, { cats: ["logique"] }, vues), m = M.manche(p.graine, n, { cats: ["logique"], t: p.t });
    for (const q of m) { assert.ok(!vues.has(q.k), q.q); vues.add(q.k); }
    const g = {}; m.forEach((q) => (g[q.fam] = (g[q.fam] || 0) + 1)); assert.ok(Object.keys(g).length >= 8 && Math.max(...Object.values(g)) <= 5, JSON.stringify(g));
  } }
});
test("le serveur distribue les manches sans compte et refuse les demandes invalides", async () => {
  const port = 3900 + Math.floor(Math.random() * 90), url = `http://localhost:${port}`, s = spawn(process.execPath, [__dirname + "/../server.js"], { env: { ...process.env, PORT: port, DATABASE_URL: "", BASE_LOCALE: "" } });
  try {
    await new Promise((ok) => s.stdout.once("data", ok));
    const post = (nom, b, origine = url) => fetch(`${url}/api/${nom}`, { method: "POST", headers: { Origin: origine }, body: JSON.stringify(b) });
    const opts = { cats: ["logique", "hist"], libre: false }, m = await (await post("manche", { niveau: 4, opts, vues: "abc def" })).json();
    const d = { s: m.graine, l: 4, o: { ...opts, t: m.t } }, [a, b] = await Promise.all([post("questions", d), post("questions", d)].map(async (x) => (await x).text()));
    assert.equal(a, b); const { qs } = JSON.parse(a); assert.equal(qs.length, 20);
    assert.ok(qs.every((q) => q.e.court && q.e.detail.length && q.c[q.bon] === q.reponse && !("s" in q)));
    assert.deepEqual(qs.map((q) => q.k), M.manche(m.graine, 4, d.o).map((q) => q.k));
    assert.equal((await post("questions", { s: "../x", l: 1 })).status, 400); assert.equal((await post("lecon", { ...d, i: 99, rep: "x" })).status, 400);
    assert.equal((await post("manche", {}, "http://ailleurs.fr")).status, 403); assert.equal((await post("constructor", {})).status, 503);
    assert.equal((await fetch(url + "/faits.js")).status, 404);
  } finally { s.kill(); }
});
