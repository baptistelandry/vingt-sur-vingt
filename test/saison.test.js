const test = require("node:test"), assert = require("node:assert");
const { creer } = require("../comptes.js"), S = require("../saison.js"), M = require("../questions/moteur.js");
// base de test : PGlite, ou un vrai PostgreSQL avec BASE_TEST
const base = () => (process.env.BASE_TEST ? new (require("pg").Pool)({ connectionString: process.env.BASE_TEST }) : new (require("@electric-sql/pglite").PGlite)());
const code = (n) => (e) => e.code === n;

test("jours d'affilée, semaines et récompenses", () => {
  assert.equal(S.serie(["2026-03-01", "2026-02-28", "2026-02-27", "2026-02-25"], "2026-03-01"), 3);
  assert.equal(S.serie(["2026-02-28"], "2026-03-01"), 1); // pas encore joué aujourd'hui : la série tient
  assert.equal(S.serie(["2026-02-27"], "2026-03-01"), 0);
  assert.deepEqual(["2026-12-28", "2027-01-03"].map(S.lundi), ["2026-12-28", "2026-12-28"]);
  assert.deepEqual([0, 1, 2, 7, 50].map(S.montant), [10, 10, 15, 40, 40]);
  assert.deepEqual([0, 3999, 4000, 32000].map(M.ligue), [0, 0, 1, 4]);
});

test("défi du jour, classement, ligues, récompense et face à face", async (t) => {
  let temps = Date.parse("2026-12-30T11:00:00Z"); // un mercredi
  t.after(() => (S.horloge.t = () => Date.now())); S.horloge.t = () => temps;
  const db = base(), c = creer(db, {}), x = Math.random().toString(36).slice(2, 7);
  const compte = async (n) => (await c.appel("inscription", { pseudo: n + x, mdp: "motdepasse1" }, "", n)).jeton;
  const a = await compte("Awa"), b = await compte("Leo"), z = await compte("Zoe"), A = await c.qui(a), B = await c.qui(b), Z = await c.qui(z), f = (n, o, j = a) => c.appel(n, o, j, "1");
  const bon = async (jour, i) => (await db.query("SELECT qs FROM defi_jours WHERE jour = $1", [jour])).rows[0].qs[i].bon;

  await assert.rejects(f("defi", {}, ""), code(401));
  let [d, e] = await Promise.all([f("defi", {}), f("defi", {})]); // deux ouvertures à la fois
  assert.deepEqual([d.jour, d.i, d.fini, d.qs.length, e.question], ["2026-12-30", 0, false, 0, d.question]);
  assert.deepEqual(["bon", "reponse", "e", "k"].filter((k) => k in d.question), []);
  await assert.rejects(f("defiRepond", { jour: d.jour, i: 1, c: 0 }), code(409));
  temps += 2400; // deux secondes, plus le délai de réseau
  const k0 = await bon(d.jour, 0), r = await f("defiRepond", { jour: d.jour, i: 0, c: k0 });
  assert.deepEqual([r.question.bon, r.rep[0], Math.round(r.rep[1] * r.question.duree * 10) / 10], [k0, k0, 2]);
  assert.deepEqual((await f("defiRepond", { jour: d.jour, i: 0, c: 3 - k0 })).rep, r.rep); // pas de seconde chance
  // question ouverte puis abandonnée : perdue ; réponse trop tardive : fausse
  await f("defi", {}); temps += 200000; d = await f("defi", {}); assert.equal(d.i, 2);
  temps += 200000; assert.equal((await f("defiRepond", { jour: d.jour, i: 2, c: await bon(d.jour, 2) })).rep[0], -1);
  assert.equal((await f("jour", {})).joue, false); await assert.rejects(f("recompense", {}), code(400));
  // minuit passe : on termine le défi commencé la veille
  temps = Date.parse("2026-12-30T23:30:00Z");
  for (let i = 3; i < 20; i++) { d = await f("defi", { jour: "2026-12-30" }); assert.deepEqual([d.jour, d.i], ["2026-12-30", i]); await f("defiRepond", { jour: d.jour, i, c: await bon(d.jour, i) }); }
  d = await f("defi", { jour: "2026-12-30" }); assert.ok(d.fini && d.qs.length === 20 && d.rep.length === 20);
  assert.equal(M.points(d.qs[5], d.rep[5]), 100);
  const total = d.qs.reduce((s, q, i) => s + M.points(q, d.rep[i]), 0);
  assert.equal((await f("defi", {})).jour, "2026-12-31");
  // un autre joueur a les mêmes questions
  const jb = await f("defi", {}, b); assert.equal(jb.jour, "2026-12-31"); await f("defiRepond", { jour: jb.jour, i: 0, c: await bon(jb.jour, 0) }, b);
  let cl = await f("classement", {}); const de = (l, p) => l.find((y) => y.pseudo === p + x);
  assert.deepEqual([cl.du, cl.au, de(cl.tete, "Awa").score, de(cl.tete, "Awa").moi, de(cl.tete, "Leo").score, de(cl.tete, "Zoe")], ["2026-12-28", "2027-01-03", total, true, 100, undefined]);
  assert.ok(cl.je.score === total && !("id" in cl.tete[0])); assert.equal((await f("classement", {}, "")).je, null); // visible sans compte
  // série et récompense : la manche du défi est datée d'aujourd'hui, on fabrique les jours d'avant
  temps = Date.now(); const auj = (n) => S.decale(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(temps), n);
  for (const n of [1, 2]) await db.query("INSERT INTO parties (id, joueur, le, niveau, libre, nb, gagne, score, bonnes, domaines, bareme) VALUES ($1,$2,$3,1,false,1,false,0,0,'{}',3)", ["j" + n, A.id, auj(-n) + "T12:00:00Z"]);
  let j = await f("jour", {}); assert.deepEqual([j.serie, j.joue, j.recompense], [3, true, { prise: false, etoiles: 20 }]);
  const g = await Promise.allSettled([f("recompense", {}), f("recompense", {})]); assert.equal(g.filter((y) => y.status === "fulfilled").length, 1);
  assert.equal((await f("jour", {})).etoiles, 20);
  // contours
  await assert.rejects(f("contour", { i: 1 }), code(400)); await assert.rejects(f("contour", { i: 9 }), code(400));
  await db.query("INSERT INTO recompenses VALUES ($1, '2020-01-01', 40)", [A.id]); await f("contour", { i: 1 }); await f("contour", { i: 0 }); await f("contour", { i: 1 });
  assert.deepEqual(await f("contours", {}), { etoiles: 10, choisi: 1, acquis: [0, 1] }); assert.equal((await c.qui(a)).cadre, 1);
  // face à face : seules les manches jouées ensemble comptent
  for (const [de, vers] of [[a, "Leo"], [a, "Zoe"]]) await f("ami", { pseudo: vers + x }, de); await f("accepter", { id: A.id }, b); await f("accepter", { id: A.id }, z);
  const joue = async (jeton, id, bonnes) => { const m = M.manche("g", 2, {}); await f("partie", { id, graine: "g", niveau: 2, opts: {}, nb: 2, rep: m.map((q, i) => [i < bonnes ? q.bon : -1, 0]) }, jeton); };
  await joue(a, "duel1", 9); await joue(b, "duel1", 5); await joue(a, "duel2", 4); await joue(b, "duel2", 4); await joue(a, "duel3", 4); await joue(z, "duel4", 9);
  const rv = await f("rivaux", {}), l = de(rv.amis, "Leo"), o = de(rv.amis, "Zoe");
  assert.deepEqual([l.gagnes, l.perdus, l.nuls, o.gagnes, o.perdus], [1, 0, 1, 0, 0]);
  assert.equal(de((await f("rivaux", {}, b)).amis, "Awa").perdus, 1);
  const p = await f("profil", {}); assert.equal(p.record, 900); assert.ok(p.records.every((y) => y.niveau > 0));
  for (const w of [a, b, z]) await f("suppression", { mdp: "motdepasse1" }, w); // tout s'efface avec le compte
  assert.equal(Number((await db.query("SELECT count(*) n FROM defis WHERE joueur = ANY($1)", [[A.id, B.id, Z.id]])).rows[0].n), 0);
  await db.end?.() ?? db.close?.();
});
