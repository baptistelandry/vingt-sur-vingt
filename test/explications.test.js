const test = require("node:test"), assert = require("node:assert");
const M = require("../questions/moteur.js"), E = require("../questions/explications.js"), { FAITS } = require("../questions/faits.js"), { NOTES } = require("../questions/notes1.js");

test("chaque fait a sa note, chaque note a son fait", () => {
  const vus = new Map(NOTES.map((b) => [b, new Set()])), sans = [];
  for (const f of FAITS) {
    if (f.type !== "nombres" && f.type !== "qcm") assert.ok(E.phraseDe(f), "phrase manquante : " + f.q);
    for (const r of f.rows) {
      let t = f.type === "nombres";
      for (const b of E.blocs.get(f)) for (const c of [r.k, String(r.v)]) if (b.t.has(c)) { t = true; vus.get(b).add(c); }
      if (!t) sans.push(r.k);
    }
  }
  assert.deepEqual(sans, []);
  for (const b of NOTES) for (const [k, t] of b.t) { assert.ok(vus.get(b).has(k), `note sans fait : ${b.q} ${k}`); assert.ok(t.length > 8 && /[.!?»…)]$/.test(t), `note incomplète : ${k}=${t}`); }
});
test("toutes les questions sont expliquées, calculs compris", () => {
  const vides = new Set();
  for (let n = 1; n <= 10; n++) for (let s = 0; s < 150; s++) for (const libre of [false, true]) for (const q of M.manche("e" + s, n, { libre })) {
    const e = E(q, libre ? "Paris" : undefined), tout = JSON.stringify(e);
    assert.ok(!/undefined|NaN|\bnull\b|\[object|Infinity/.test(tout), q.q + tout);
    assert.ok(e.court.length > 12 && e.detail[0].length > 5, q.q);
    if (!q.s && !q.e) { if (!e.court.includes(q.reponse.replace(/ (cm²?|€|ans|h)$/, "")) && !e.court.toLowerCase().includes(q.reponse.toLowerCase())) vides.add(q.q + " | " + q.reponse + " | " + e.court); }
    else if (q.s && q.s.f.type !== "qcm") assert.ok(e.autres.length === 3 && e.autres.every((a) => a.t.length > 4), q.q + tout);
  }
  assert.deepEqual([...vides].slice(0, 10), []);
});
