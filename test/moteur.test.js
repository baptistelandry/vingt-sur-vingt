const test = require("node:test"), assert = require("node:assert");
const M = require("../public/moteur.js"), { FAITS } = require("../public/faits.js");

test("les faits sont bien formés et sans doublon", () => {
  for (const f of FAITS) {
    const cles = f.rows.map((r) => r.k);
    assert.deepEqual(cles.filter((k, i) => cles.indexOf(k) !== i), [], f.d + " " + f.q);
    for (const r of f.rows) {
      assert.ok(r.n >= 1 && r.n <= 10 && r.k, JSON.stringify(r));
      if (f.type === "qcm") assert.equal(new Set(r.c).size, 4, r.k); else assert.ok(r.v, r.k);
    }
  }
});
test("chaque manche : 20 questions, 4 choix distincts, tous les domaines", () => {
  for (let n = 1; n <= 10; n++) for (let s = 0; s < 300; s++) {
    const m = M.manche("g" + s, n);
    assert.equal(m.length, 20);
    assert.equal(new Set(m.map((q) => q.d)).size, 18);
    assert.equal(new Set(m.map((q) => q.k)).size, 20, "répétition niveau " + n);
    for (const q of m) {
      assert.equal(new Set(q.c).size, 4, JSON.stringify(q));
      assert.ok(q.bon >= 0 && q.bon < 4);
      assert.ok(!/undefined|NaN|\{\}/.test(q.q + q.c), JSON.stringify(q));
    }
  }
});
test("même graine, mêmes questions pour tous les joueurs", () => {
  assert.deepEqual(M.manche("abc", 7), M.manche("abc", 7));
  assert.notDeepEqual(M.manche("abc", 7), M.manche("abd", 7));
});
test("points : juste et rapide vaut plus que juste et lent", () => {
  const q = { bon: 2 };
  assert.equal(M.points(q, [2, 0]), 150);
  assert.equal(M.points(q, [2, 1]), 100);
  assert.equal(M.points(q, [2, -99]), 150);
  assert.equal(M.points(q, [1, 0]), 0);
});
