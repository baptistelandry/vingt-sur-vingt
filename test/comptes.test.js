const test = require("node:test"), assert = require("node:assert");
const { PGlite } = require("@electric-sql/pglite");
const { creer } = require("../comptes.js"), M = require("../public/moteur.js");

test("comptes, amis, invitations et statistiques", async () => {
  const recus = [], c = creer(new PGlite(), { enLigne: () => true, previens: (id, m) => { recus.push([id, m]); return true; } });
  const code = (n) => (e) => e.code === n;
  const a = (await c.appel("inscription", { pseudo: "Awa", mdp: "motdepasse1", couleur: 2 }, "", "1")).jeton;
  const b = (await c.appel("inscription", { pseudo: "Léo", mdp: "motdepasse2" }, "", "1")).jeton;
  await assert.rejects(c.appel("inscription", { pseudo: "AWA", mdp: "motdepasse1" }, "", "1"), code(409));
  await assert.rejects(c.appel("inscription", { pseudo: "<b>", mdp: "motdepasse1" }, "", "1"), code(400));
  await assert.rejects(c.appel("inscription", { pseudo: "Court", mdp: "123" }, "", "1"), code(400));
  await assert.rejects(c.appel("connexion", { pseudo: "Awa", mdp: "faux" }, "", "1"), code(401));
  await assert.rejects(c.appel("connexion", { pseudo: "Personne", mdp: "faux" }, "", "1"), code(401));
  await assert.rejects(c.appel("profil", {}, "invente", "1"), code(401));
  await assert.rejects(c.appel("constructor", {}, a, "1"), code(404));
  assert.ok((await c.appel("connexion", { pseudo: "awa", mdp: "motdepasse1" }, "", "1")).jeton);
  const A = await c.qui(a), B = await c.qui(b);
  assert.deepEqual([A.pseudo, A.couleur, A.mdp], ["Awa", 2, undefined]);

  await assert.rejects(c.appel("inviter", { id: B.id, code: "ABCD" }, a, "1"), code(403));
  await c.appel("ami", { pseudo: "léo" }, a, "1");
  await assert.rejects(c.appel("ami", { pseudo: "Léo" }, a, "1"), code(400));
  await assert.rejects(c.appel("accepter", { id: B.id }, a, "1"), code(404)); // on n'accepte pas sa propre demande
  assert.equal((await c.appel("profil", {}, a, "1")).amis.length, 0);
  assert.equal((await c.appel("profil", {}, b, "1")).recues[0].pseudo, "Awa");
  await c.appel("accepter", { id: A.id }, b, "1");
  await c.appel("inviter", { id: B.id, code: "ABCD" }, a, "1");
  assert.deepEqual(recus.at(-1), [B.id, { t: "invite", de: "Awa", code: "ABCD" }]);

  const opts = { cats: ["sport", "geo"], libre: true, t: [2, 5] }, m = M.manche("graine", 3, opts);
  const p = { id: "partie1", graine: "graine", niveau: 3, opts, nb: 2, gagne: true, score: 999999, rep: m.map((q, i) => [i < 15 ? q.reponse : "faux", 0]) };
  assert.deepEqual(await c.appel("partie", p, a, "1"), { score: 2250, bonnes: 15 });
  await c.appel("partie", p, a, "1"); // envoyée deux fois, comptée une fois
  await assert.rejects(c.appel("partie", { ...p, rep: [] }, a, "1"), code(400));
  const s = await c.appel("profil", {}, a, "1");
  assert.deepEqual([s.parties, s.victoires, s.bonnes, s.record], [1, 1, 15, 2250]);
  assert.equal(s.domaines.reduce((x, d) => x + d.total, 0), 20);
  assert.equal((await c.appel("profil", {}, b, "1")).amis[0].victoires, 1);

  await assert.rejects(c.appel("suppression", { mdp: "faux" }, a, "1"), code(401));
  await c.appel("suppression", { mdp: "motdepasse1" }, a, "1");
  assert.equal(await c.qui(a), null);
  assert.equal((await c.appel("profil", {}, b, "1")).amis.length, 0);
  await c.appel("deconnexion", {}, b, "1");
  assert.equal(await c.qui(b), null);
  for (let i = 0; i < 9; i++) await c.appel("connexion", { pseudo: "x", mdp: "y" }, "", "2").catch(() => {});
  await c.appel("connexion", { pseudo: "x", mdp: "y" }, "", "2").catch(() => {});
  await assert.rejects(c.appel("connexion", { pseudo: "x", mdp: "y" }, "", "2"), code(429));
});
