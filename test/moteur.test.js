const test = require("node:test"), assert = require("node:assert");
const M = require("../questions/moteur.js"), { FAITS } = require("../questions/faits.js");
const TOUS = Object.keys(M.DOMAINES);

test("les faits sont bien formés et sans doublon", () => {
  for (const f of FAITS) {
    const cles = f.rows.map((r) => r.k);
    assert.deepEqual(cles.filter((k, i) => cles.indexOf(k) !== i), [], f.d + " " + f.q);
    for (const r of f.rows) {
      assert.ok(r.n >= 1 && r.n <= 10 && r.k, JSON.stringify(r));
      if (f.type === "qcm") assert.equal(new Set(r.c).size, 4, r.k); else assert.ok(r.v, f.q + r.k);
    }
  }
});
test("chaque manche : 20 questions, 4 choix distincts, tous les domaines", () => {
  for (let n = 1; n <= 10; n++) for (let s = 0; s < 150; s++) for (const libre of [false, true]) {
    const m = M.manche("g" + s, n, { libre });
    assert.equal(m.length, 20);
    assert.equal(new Set(m.map((q) => q.d)).size, 18);
    for (const q of m) {
      assert.equal(new Set(q.c).size, 4, JSON.stringify(q));
      assert.ok(!/undefined|NaN|\{\}/.test(q.q + q.c), JSON.stringify(q));
      if (libre) {
        assert.ok(M.juste(q, [q.reponse, 0]), "bonne réponse refusée : " + JSON.stringify(q));
        assert.ok(!M.juste(q, ["zzzz", 0]) && !M.juste(q, ["", 0]));
        for (const c of q.c) if (c !== q.reponse && !(q.libre.ok || []).some((o) => c.toLowerCase().includes(o))) assert.ok(!M.juste(q, [c, 0]), `« ${c} » acceptée : ` + JSON.stringify(q).slice(0, 300));
      }
    }
  }
});
test("catégories choisies, seules et réparties également", () => {
  const m = M.manche("x", 5, { cats: ["sport", "cine", "inconnu"] });
  assert.equal(m.filter((q) => q.d === "sport").length, 10);
  assert.equal(m.filter((q) => q.d === "cine").length, 10);
  assert.equal(new Set(M.manche("x", 5, { cats: [] }).map((q) => q.d)).size, 18);
});
test("aucune question déjà vue ne revient sur dix manches de suite", () => {
  for (const libre of [false, true]) for (const n of [1, 5, 10]) {
    const vues = new Set(); let repetees = 0;
    for (let i = 0; i < 10; i++) {
      const p = M.prepare(n, { libre }, vues), m = M.manche(p.graine, n, { libre, t: p.t });
      assert.equal(new Set(m.map((q) => q.k)).size, 20);
      for (const q of m) { if (vues.has(q.k)) repetees++; vues.add(q.k); }
    }
    assert.equal(repetees, 0, `niveau ${n} libre ${libre}`);
  }
});
test("même graine, mêmes questions pour tous les joueurs", () => {
  assert.deepEqual(M.manche("abc", 7, { t: [3, 1] }), M.manche("abc", 7, { t: [3, 1] }));
  assert.notDeepEqual(M.manche("abc", 7), M.manche("abd", 7));
});
test("réponses écrites : tolérance raisonnable", () => {
  const f = (d, k, sens) => { for (let i = 0; i < 9000; i++) for (const q of M.manche("r" + i, sens, { libre: true, cats: [d] })) if (q.q.includes(k)) return q; throw Error(k); };
  const hugo = f("lit", "Les Misérables", 1);
  for (const x of ["Victor Hugo", "hugo", "HUGO", "victor hugo ", "victor hugi"]) assert.ok(M.juste(hugo, [x, 0]), x);
  for (const x of ["Zola", "victor", "Molière"]) assert.ok(!M.juste(hugo, [x, 0]), x);
  const usa = f("geo", "statue de la Liberté", 1);
  for (const x of ["etats-unis", "les États Unis", "USA"]) assert.ok(M.juste(usa, [x, 0]), x);
  const bast = f("hist", "Prise de la Bastille", 1);
  assert.ok(M.juste(bast, ["en 1789", 0]) && M.juste(bast, ["1789", 0]) && !M.juste(bast, ["en 1788", 0]) && !M.juste(bast, ["1788", 0]));
  // mots de la question ajoutés ou oubliés
  const q = (q, ok, non) => ({ q, libre: { ok, non } }), sang = q("Quels globules assurent le transport de l'oxygène dans le sang ?", ["rouges"], ["blancs", "verts"]);
  for (const x of ["globules rouge", "les globules rouges", "rouge", "globule rouge du sang"]) assert.ok(M.juste(sang, [x, 0]), x);
  for (const x of ["globules", "globules blancs", "globules rouges et blancs", "rouges blancs", "sang", "globules jaunes"]) assert.ok(!M.juste(sang, [x, 0]), x);
  const creme = q("Quelle crème est utilisée pour une île flottante ?", ["creme anglaise"], ["creme fraiche", "creme fouettee"]);
  assert.ok(M.juste(creme, ["anglaise", 0]) && !M.juste(creme, ["crème", 0]) && !M.juste(creme, ["fraiche", 0]));
  const course = q("Trois amis font une course : Awa, Malik, Nina. Qui gagne ?", ["Nina"], ["awa", "malik"]);
  assert.ok(M.juste(course, ["nina", 0]) && !M.juste(course, ["nina awa malik", 0]) && !M.juste(course, ["awa", 0]));
  assert.ok(M.juste(q("Où garde-t-on son argent ?", ["a la banque"], ["a la mairie"]), ["banque", 0]));
});
test("réponses écrites : siècles et numéros", () => {
  const q = (q, ok, non) => ({ q, libre: { ok, non } }), oui = (x, l) => l.forEach((t) => assert.ok(M.juste(x, [t, 0]), t)), pas = (x, l) => l.forEach((t) => assert.ok(!M.juste(x, [t, 0]), "refuser " + t));
  const lum = q("Quel siècle appelle-t-on le siècle des Lumières ?", ["Le XVIIIe"], ["Le XVIe", "Le XVIIe", "Le XIXe"]);
  oui(lum, ["18", "18e", "18ème", "18eme siècle", "le 18 ème siècle", "XVIII", "xviiie siècle", "dix-huit", "dix-huitième", "le dix huitième siècle"]); pas(lum, ["17", "19", "XVII", "xviie", "8", "siècle", "dix-sept", "1800"]);
  oui(q("En quel siècle ?", ["VIe siècle"], ["Ve siècle"]), ["6", "6e", "VI", "vie siècle", "sixième"]); pas(q("En quel siècle ?", ["VIe siècle"], ["Ve siècle"]), ["5", "V", "7"]);
  const roi = q("Quel roi a fait bâtir Versailles ?", ["Louis XIV"], ["Louis XVI", "Louis XV", "Henri IV"]);
  oui(roi, ["louis 14", "Louis quatorze", "loius xiv", "louis xiv"]); pas(roi, ["louis 16", "louis xv", "louis", "louis 13", "louis xiii", "14"]);
  oui(q("Qui ?", ["François Ier"], ["Henri II"]), ["francois 1er", "François premier", "françois 1"]);
  const vie = q("Que perd-on ?", ["la vie"], ["la clé"]); oui(vie, ["vie"]); pas(vie, ["6"]);
  assert.ok(M.juste({ q: "Combien ?", libre: { nb: 21 } }, ["vingt et un", 0]) && !M.juste({ q: "Combien ?", libre: { nb: 21 } }, ["vingt", 0]));
});
test("jeux de lettres : une lettre fausse est refusée", () => {
  let vus = 0;
  for (let i = 0; i < 1200 && vus < 60; i++) for (const q of M.manche("v" + i, 2 + (i % 4), { libre: true, cats: ["logique"] })) if (/^Les voyelles|^Remettez ces|quel mot s'écrit/.test(q.q)) {
    vus++; const m = q.reponse, k = [...m].findIndex((l) => /[aeiou]/.test(l)), faux = m.slice(0, k) + (m[k] === "u" ? "o" : "u") + m.slice(k + 1);
    assert.ok(M.juste(q, [m, 0]) && M.juste(q, [M.norme(m).toUpperCase(), 0]), m); assert.ok(!M.juste(q, [faux, 0]), faux);
  }
  assert.ok(vus > 20, String(vus));
  assert.ok(!M.juste({ q: "Trouvez une épice : S _ F R _ N", libre: { ok: ["safran"], strict: true } }, ["sufran", 0]));
});
test("réponses écrites : symboles et abréviations", () => {
  const abrege = require("../questions/abreviations.js"), a = (c, q, d, ...faux) => abrege([c, ...faux], q, d);
  assert.deepEqual(a("Hertz", "Quel est le nom de l'unité qui mesure une fréquence ?", "sci", "Watt"), ["hz"]);
  assert.deepEqual(a("Hertz", "Quelle unité a pour symbole Hz ?", "sci"), []); // la question donne déjà le symbole
  assert.deepEqual(a("le tesla", "Quelle est l'unité de l'induction ?", "sci", "la tonne"), []); // même symbole : ambigu
  assert.deepEqual(a("Mercure", "Quel dieu romain est le messager ?", "myth"), []);
  assert.ok(a("Mercure", "Quel métal est liquide ?", "sci").includes("hg") && a("CO₂", "Quelle formule ?", "sci").includes("co2") && a("Royaume-Uni", "Quel pays ?", "geo").includes("uk"));
  let vus = 0;
  for (let i = 0; i < 1500 && vus < 8; i++) for (const q of M.manche("h" + i, 1 + (i % 6), { libre: true, cats: ["sci"] })) if (/hertz$/i.test(q.reponse) && !/ hz\b/i.test(q.q)) { vus++; for (const x of ["hz", "Hz", "HZ", "hertz"]) assert.ok(M.juste(q, [x, 0]), q.q); assert.ok(!M.juste(q, ["w", 0])); }
  assert.ok(vus);
});
test("réponses écrites : le nom de famille suffit", () => {
  const vus = {};
  for (let i = 0; i < 400; i++) for (const q of M.manche("n" + i, 1 + (i % 10), { libre: true, cats: ["cine", "mus", "sport", "eco", "hist"] })) if (q.libre.ok) vus[q.reponse] = q;
  const n = Object.values(vus).filter((q) => /^[A-Z][a-zé]+ [A-Z][a-zé]+$/.test(q.reponse) && /^Qui |acteur|chanteur|joueur/.test(q.q)), bons = n.filter((q) => M.juste(q, [q.reponse.split(" ")[1], 0]));
  assert.ok(n.length > 60 && bons.length / n.length > 0.8, `${bons.length}/${n.length}`);
  for (const q of n) assert.ok(!M.juste(q, [q.libre.non[0] || "zzz", 0]), q.q);
});
test("points : juste et rapide vaut plus que juste et lent", () => {
  const q = { bon: 2 };
  assert.deepEqual([[2, 0], [2, 1], [2, -99], [1, 0], undefined].map((r) => M.points(q, r)), [100, 10, 100, 0, 0]);
  // deux secondes d'écart sur vingt se voient toujours, dès le début, et la note ne remonte jamais
  for (let t = 0; t <= 0.9; t += 0.05) assert.ok(M.points(q, [2, t]) - M.points(q, [2, t + 0.1]) >= 7, String(t));
  for (let t = 0; t < 1; t += 0.01) assert.ok(M.points(q, [2, t]) >= M.points(q, [2, t + 0.01]));
});

test("symboles tapés au clavier acceptés pour leur nom", () => {
  const x = (ok) => ({ q: "", libre: { ok: ok.map(M.norme), non: [] } });
  for (const [s, n] of [["@", "Arobase"], ["#", "Dièse"], ["&", "Esperluette"], ["€", "Euro"], ["%", "Pourcentage"], ["_", "Tiret bas"], ["\\", "Barre oblique inversée"], ["...", "Points de suspension"], ["π", "Pi"]]) assert.ok(M.juste(x([n]), [s, 0]), s);
  for (const [s, n] of [["#", "Arobase"], ["@", "Dièse"], ["€", "Dollar"], ["¤", "Euro"], [" ", "Point"]]) assert.ok(!M.juste(x([n]), [s, 0]), s);
});
test("énigmes : trois niveaux, solution acceptée, mêmes énigmes pour tous", () => {
  for (const n of [1, 2, 3]) {
    const vues = new Set();
    for (let g = 0; g < 60; g++) {
      const o = { enigme: n }, m = M.manche("e" + g, 1, o); assert.equal(m.length, [0, 10, 8, 5][n]); assert.deepEqual(m, M.manche("e" + g, 1, o));
      for (const q of m) { vues.add(q.k); assert.ok(q.indice && q.e.court && q.duree); assert.ok(!/undefined|NaN/.test(JSON.stringify(q)), q.q); const r = "nb" in q.libre ? String(q.libre.nb).replace(".", ",") : q.reponse; assert.ok(M.juste(q, [r, 0]), q.q); assert.ok(!M.juste(q, ["zzz", 0])); }
    }
    assert.ok(vues.size > 40, String(vues.size));
  }
  const l = (({ graine, t }) => M.manche(graine, 1, { enigme: 1, t }))(M.prepare(1, { enigme: 1 }, new Set())); assert.equal(new Set(l.map((q) => q.k)).size, 10);
});
test("énigmes : aucune répétition tant qu'il en reste d'inédites", () => {
  const E = require("../questions/enigmes.js")({ alea: null, norme: M.norme, empreinte: M.empreinte }), mini = [0, 660, 390, 130];
  for (const [n, manches] of [[1, 66], [2, 60], [3, 60]]) {
    assert.ok(new Set(E.NIVEAUX[n].l.map((x) => M.norme(x.q))).size === E.NIVEAUX[n].l.length, "énoncé en double"); assert.ok(E.NIVEAUX[n].l.length >= mini[n]);
    for (const x of E.NIVEAUX[n].l) assert.ok(x.q && x.i && x.e && x.r.every(Boolean) && !/undefined|\bnull\. /.test(x.q + x.i + x.e), x.q);
    const vues = []; let trop = 0;
    for (let p = 0; p < manches; p++) { const { graine, t } = M.prepare(1, { enigme: n }, vues); for (const q of M.manche(graine, 1, { enigme: n, t })) { if (vues.includes(q.k)) trop++; vues.push(q.k); } }
    assert.equal(trop, 0, "niveau " + n);
  }
  // une fois le niveau 1 épuisé, on repart des plus anciennes
  const tout = E.NIVEAUX[1].l.map((x) => M.empreinte("enigme:" + x.q)), { graine, t } = M.prepare(1, { enigme: 1 }, tout), ages = M.manche(graine, 1, { enigme: 1, t }).map((q) => tout.indexOf(q.k)); assert.ok(Math.max(...ages) < 40, ages.join());
});
test("énigmes : une courte phrase est acceptée, une autre réponse non", () => {
  const q = { q: "", libre: { ok: ["ombre"], non: [], souple: true } };
  for (const t of ["une ombre", "c'est mon ombre", "Ombre"]) assert.ok(M.juste(q, [t, 0]), t);
  for (const t of ["soleil", "l'air", "je dirais que c'est une lampe ou bien une ombre"]) assert.ok(!M.juste(q, [t, 0]), t);
});
test("mots fléchés : chaque mot a sa définition et chaque grille est cohérente", () => {
  const G = require("../grilles/fleches.json");
  for (const f of [1, 2, 3, 5, 6]) for (const g of G[f]) {
    assert.deepEqual([g.l, g.h], { 1: [10, 8], 2: [12, 10], 3: [14, 12], 5: [14, 9], 6: [100, 50] }[f]);
    assert.equal(g.g.length, g.l * g.h); const couvertes = new Set();
    for (const [i, s, d] of g.d) {
      assert.equal(g.g[i], "#"); assert.ok(d.length > 1 && d.length <= 40, d); const bas = s === 1 || s === 2; let c = s === 0 || s === 2 ? i + 1 : i + g.l, n = 0; const debut = Math.floor(c / g.l);
      while (c < g.g.length && g.g[c] !== "#" && (bas || Math.floor(c / g.l) === debut)) { couvertes.add(c); n++; c += bas ? g.l : 1; }
      assert.ok(n >= 2, `${d} : ${n} lettre`);
    }
    assert.equal(couvertes.size, [...g.g].filter((c) => c !== "#").length);
  }
});
