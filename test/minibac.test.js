const test = require("node:test"), assert = require("node:assert");
const { creer, ALPHABET } = require("../minibac.js"), R = require("../public/minibac-regles.js"), MOTS = require("../banque/minibac/mots.json");
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const COLS = R.COLONNES.map(([c]) => c);

test("mini-bac : première lettre et réponses identiques", () => {
  for (const [c, v, l] of [["lieu", "La Rochelle", "L"], ["lieu", "la rochelle", "R"], ["lieu", "États-Unis", "E"], ["celebrite", "Victor Hugo", "H"], ["celebrite", "Victor Hugo", "V"], ["fruit", "Échalote", "E"], ["fruit", "l'orange", "O"], ["marque", "Le Creuset", "L"]]) assert.ok(R.bonneLettre(c, v, l), v);
  for (const [c, v, l] of [["fruit", "la banane", "L"], ["sport", "Tennis", "S"], ["prenom", "P", "P"], ["prenom", "", "P"], ["prenom", "...", "P"]]) assert.ok(!R.bonneLettre(c, v, l), v);
  for (const [c, a, b] of [["fruit", "Pommes", "pomme"], ["metier", "Boulangère", "boulanger"], ["celebrite", "Hugo", "Victor Hugo"], ["sport", "Foot", "football"], ["lieu", "Etats Unis", "USA"], ["celebrite", "Paugba", "Pogba"], ["celebrite", "Paul Pogba", "paugba"], ["celebrite", "Mbappe", "Mbapé"], ["celebrite", "Ronaldo", "Cristiano Ronaldo"], ["marque", "Addidas", "Adidas"], ["marque", "Nikke", "Nike"], ["fruit", "bananne", "banane"]]) assert.ok(R.identiques(c, a, b), a);
  for (const [c, a, b] of [["celebrite", "Hanks", "Banks"], ["celebrite", "Messi", "Messmer"], ["marque", "Peugeot", "Puma"], ["marque", "Audi", "Aldi"], ["celebrite", "Victor Hugo", "Victor Wembanyama"], ["fruit", "poire", "poireau"]]) assert.ok(!R.identiques(c, a, b), a);
  assert.ok(!R.identiques("prenom", "Martine", "Marine", true) && !R.identiques("fruit", "mûre", "mûron", true));
});
test("mini-bac : chaque lettre tirée a des réponses connues", () => {
  for (const l of ALPHABET) for (const c of COLS) if (MOTS[c]) assert.ok(MOTS[c].filter((m) => R.bonneLettre(c, m, l)).length >= 2, c + l);
  for (const [c, l] of Object.entries({ fruit: ["banane", "navet"], sport: ["judo", "escrime"], animal: ["chat", "ours", "poule", "abeille", "ouistiti", "iguane"], metier: ["boulangère", "pompier"], anatomie: ["tibia", "nez"], lieu: ["paris", "sénégal", "londres"], prenom: ["awa", "léo"] })) for (const m of l) assert.ok(MOTS[c].includes(m), m);
});

test("mini-bac : partie complète arbitrée par le serveur", async () => {
  const B = creer({ alea: (n) => 0, durees: { annonce: 10, arret: 60, lecture: 60000, absent: 80, vide: 100 } }); // la lettre est toujours A, puis B, puis C
  const joueur = (i) => { const j = { pair: "p" + i, bac: null, readyState: 1, l: [], send: (m) => { const x = JSON.parse(m); j.l.push(x); if (x.e) j.e = x.e; }, dit: (a, m) => B.recoit(j, { a, ...m }) }; return j; };
  const js = Array.from({ length: 11 }, (_, i) => joueur(i)), [a, b, c] = js;
  a.dit("cree", { n: "Awa", lettres: 3, temps: 120, ouverte: false }); await pause(60);
  const code = a.e.code; assert.match(code, /^[A-Z]{5}$/); assert.deepEqual([a.e.lettres, a.e.temps, a.e.ouverte, a.e.hote], [3, 120, false, "p0"]);
  a.dit("lancer"); await pause(60); assert.match(a.l.at(-2).erreur || a.l.at(-1).erreur, /deux joueurs/);
  b.dit("entre", { code: "ZZZZZ", n: "Léo" }); assert.match(b.l.at(-1).erreur, /Aucune partie/);
  js.slice(1).forEach((j, i) => j.dit("entre", { code, n: "J" + (i + 1) })); assert.match(js[10].l.at(-1).erreur, /complète/); // onzième refusé
  js.slice(3, 10).forEach((j) => j.dit("sort")); await pause(60); assert.equal(a.e.js.length, 3);
  b.dit("lancer"); await pause(60); assert.equal(a.e.phase, "attente"); // seul l'hôte lance
  a.dit("lancer"); await pause(120); assert.deepEqual([b.e.phase, b.e.lettre], ["jeu", "A"]);

  const ra = ["Alice", "Angers", "Abricot", "Avocat", "Aviron", "Aznavour", "Adidas", "Aorte", "Abeille"];
  b.dit("ecrit", { rep: ["alice", "Bordeaux", "ananas", "", "azerty", "Charles Aznavour", "Apple", "aorte", "Zèbre"] });
  c.dit("ecrit", { rep: ["Amir", "Angers", "Ail", "Architecte", "Alpinisme", "Adele", "Audi", "Aisselle", "abeilles"] }); await pause(60);
  assert.ok(!JSON.stringify(a.e).includes("Architecte") && !a.e.rep, "les réponses des autres restent secrètes"); assert.equal(a.e.js[1].nb, 6);
  a.dit("fini", { rep: ["Alice", ...Array(8).fill("")] }); await pause(60); assert.equal(a.e.phase, "jeu"); // pas fini pour de vrai
  a.dit("fini", { rep: ra }); await pause(150); assert.deepEqual([c.e.phase, c.e.fini], ["correction", "p0"]);
  b.dit("ecrit", { rep: ra }); await pause(60); // trop tard
  const pts = (id, j = a) => j.e.rep[id].map((x) => x.p);
  assert.deepEqual(pts("p0"), [1, 1, 2, 2, 2, 1, 2, 1, 1]); assert.deepEqual(pts("p1"), [1, 0, 2, 0, 2, 1, 2, 1, 0]); assert.deepEqual(pts("p2"), [2, 1, 2, 2, 2, 2, 2, 2, 1]);
  assert.deepEqual(a.e.rep.p1.map((x) => x.e), ["connu", "lettre", "connu", "vide", "libre", "libre", "libre", "connu", "lettre"]);
  // contestation : il faut plus de la moitié des autres joueurs, même contre un mot du dictionnaire
  a.dit("conteste", { id: "p1", c: 4 }); b.dit("conteste", { id: "p1", c: 4 }); await pause(60); assert.equal(pts("p1")[4], 2);
  c.dit("conteste", { id: "p1", c: 4 }); a.dit("conteste", { id: "p2", c: 0 }); b.dit("conteste", { id: "p2", c: 0 }); await pause(60);
  assert.deepEqual([pts("p1")[4], a.e.rep.p1[4].e, pts("p2")[0]], [0, "refus", 0]); assert.deepEqual(a.e.js.map((j) => j.total), [13, 7, 14]);
  c.dit("conteste", { id: "nimporte", c: 99 }); c.dit("toString"); c.dit("ecrit", { rep: "x" });
  c.dit("pause"); await pause(60); assert.deepEqual(a.e.pauses, ["p2"]); c.dit("pause"); await pause(60); assert.deepEqual(a.e.pauses, []); assert.ok(a.e.reste > 55000); c.dit("pause");
  a.dit("pret"); b.dit("pret"); await pause(60); assert.deepEqual([a.e.phase, a.e.prets], ["correction", [2, 3]]);
  c.dit("pret"); await pause(120); assert.deepEqual([a.e.phase, a.e.lettre, a.e.i], ["jeu", "B", 2]); assert.deepEqual(a.e.js.map((j) => j.total), [13, 7, 14]);

  // coupure puis retour : la place, les points et le brouillon sont gardés ; un nouveau venu attend la lettre suivante
  b.dit("ecrit", { rep: ["Bob"] }); B.ferme(b); await pause(60); assert.equal(a.e.js[1].la, false);
  const b2 = joueur(1); b2.dit("entre", { code, n: "Léo" }); js[3].dit("entre", { code, n: "Tard" }); await pause(60);
  assert.deepEqual([b2.e.brouillon[0], b2.e.js[1].total, js[3].e.js[3].joue], ["Bob", 7, false]);
  // l'hôte s'en va : un autre prend le relais et la partie va au bout
  const rb = ["Bob", "Berlin", "Banane", "Boulanger", "Boxe", "Beyoncé", "Bic", "Bras", "Baleine"];
  a.dit("sort"); b2.dit("fini", { rep: rb }); await pause(150); assert.deepEqual([b2.e.hote, b2.e.phase], ["p1", "correction"]);
  b2.dit("pret"); c.dit("pret"); await pause(120); assert.deepEqual([js[3].e.lettre, js[3].e.js.at(-1).joue], ["C", true]);
  c.dit("fini", { rep: ["Clara", "Cannes", "Cerise", "Comptable", "Cyclisme", "Céline Dion", "Coca-Cola", "Coude", "Chat"] }); await pause(150); for (const j of [b2, c, js[3]]) j.dit("pret"); await pause(100);
  assert.equal(c.e.phase, "fin"); assert.deepEqual(c.e.feuilles.map((f) => f.lettre), ["A", "B", "C"]); assert.equal(c.e.js.find((j) => j.id === "p2").total, 32);
  b2.dit("encore"); await pause(60); assert.deepEqual([c.e.phase, c.e.js.map((j) => j.total)], ["attente", [0, 0, 0]]);
  for (const j of [b2, c, js[3]]) j.dit("sort"); await pause(150); assert.equal(B.parties.size, 0); // rien ne reste en mémoire
});

test("mini-bac : la pause arrête le décompte, et « Paugba » vaut « Pogba »", async () => {
  const B = creer({ alea: (n) => n - 1, durees: { annonce: 5, arret: 5, lecture: 250, pause: 900 } });
  const joueur = (i) => { const j = { pair: "p" + i, readyState: 1, send: (m) => { const x = JSON.parse(m); if (x.e) j.e = x.e; }, dit: (a, m) => B.recoit(j, { a, ...m }) }; return j; }, [a, b] = [joueur(0), joueur(1)];
  a.dit("cree", { n: "A" }); await pause(60); b.dit("entre", { code: a.e.code, n: "B" }); await pause(60);
  a.dit("lancer"); await pause(80); const l = a.e.lettre;
  const r = (x) => ["", "", "", "", "", `${l}ogba${x}`, `${l}arque`, "", ""]; b.dit("ecrit", { rep: r("u") }); a.dit("ecrit", { rep: r("") });
  B.parties.get(a.e.code).minuteur && clearTimeout(B.parties.get(a.e.code).minuteur); const s = B.parties.get(a.e.code); s.manche.rep.get("p0")[5] = l + "augba"; s.manche.rep.get("p1")[5] = l + "ogba";
  a.dit("fini", { rep: R.COLONNES.map(([c], i) => (i === 5 ? l + "augba" : MOTS[c] ? MOTS[c].find((m) => R.bonneLettre(c, m, l)) : l + "arque")) }); await pause(70);
  assert.deepEqual([a.e.phase, a.e.rep.p0[5].p, a.e.rep.p1[5].p], ["correction", 1, 1]);
  a.dit("pause"); await pause(400); assert.equal(a.e.phase, "correction"); // le décompte de 250 ms est passé
  a.dit("sort"); await pause(1300); assert.notEqual(b.e.phase, "correction"); // celui qui avait mis en pause est parti
  b.dit("sort");
});

test("mini-bac : les lettres changent d'une partie à l'autre", async () => {
  const B = creer({ durees: { annonce: 5000, arret: 5, lecture: 50 } });
  const joueur = (i) => { const j = { pair: "p" + i, readyState: 1, send: () => {}, dit: (a, m) => B.recoit(j, { a, ...m }) }; return j; };
  const communes = (a, b) => a.filter((l) => b.includes(l)).length, moyenne = (l) => l.reduce((x, y) => x + y, 0) / l.length;
  const avant = [], loin = [], deja = [];
  for (let k = 0; k < 40; k++) {
    // les deux joueurs ont eu des lettres différentes ailleurs, puis jouent douze parties de cinq lettres
    const [a, b] = [joueur("a" + k), joueur("b" + k)], vues = [["A", "B", "C", "D"], ["F", "G", "H", "I"]], jeux = [];
    a.dit("cree", { n: "A", vues: vues[0] }); const s = [...B.parties.values()].at(-1); b.dit("entre", { code: s.code, n: "B", vues: vues[1] });
    for (let i = 0; i < 12; i++) {
      a.dit("lancer"); clearTimeout(s.minuteur);
      while (s.phase !== "fin") { clearTimeout(s.minuteur); s.phase = "correction"; a.dit("pret"); b.dit("pret"); }
      jeux.push([...s.tirees]); assert.equal(new Set(s.tirees).size, 5); a.dit("encore");
    }
    deja.push(communes(jeux[0], vues.flat())); jeux.forEach((j, i) => { if (i) avant.push(communes(j, jeux[i - 1])); for (const d of [2, 3, 4, 5]) if (i >= d) loin.push(communes(j, jeux[i - d])); });
    a.dit("sort"); b.dit("sort");
  }
  // presque rien de la partie précédente, et pas de groupes de lettres qui reviennent en boucle
  assert.ok(moyenne(deja) < 0.6, "déjà vues : " + moyenne(deja)); assert.ok(moyenne(avant) < 0.5, "partie d'avant : " + moyenne(avant));
  assert.ok(moyenne(loin) < 1.7, "plus loin : " + moyenne(loin)); assert.ok(loin.filter((x) => x >= 4).length / loin.length < 0.03, "groupes répétés");
  const [x, y] = [joueur("x"), joueur("y")]; x.dit("cree", { n: "X", vues: "pirate" }); const s = [...B.parties.values()].at(-1); y.dit("entre", { code: s.code, n: "Y", vues: [1, null, "ZZ"] }); x.dit("lancer"); assert.ok(ALPHABET.includes(s.manche.lettre)); clearTimeout(s.minuteur);
});

test("mini-bac : deux célébrités aux noms proches restent différentes", () => {
  const { NOMS } = require("../minibac.js"), m = (a, b) => { const r = R.identiques("celebrite", a, b, false, NOMS); assert.equal(r, R.identiques("celebrite", b, a, false, NOMS), a + "/" + b); return r; };
  for (const [a, b] of [["Salah", "Sarah"], ["Mohamed Salah", "Sarah Bernhardt"], ["Marie", "Maria"], ["Simon", "Simone"], ["Manet", "Monet"], ["Martin", "Marvin"], ["Hanks", "Banks"], ["Michael Jackson", "Janet Jackson"], ["Mick Jagger", "Mike Jagger Tyson"], ["Victor Hugo", "Victor Wembanyama"], ["Messi", "Messmer"], ["Adele", "Adil"], ["Salah", "Sarah Connor"], ["Pagba", "Pogba"]]) assert.ok(!m(a, b), `${a} et ${b}`);
  for (const [a, b] of [["Salah", "salah"], ["Salah", "Mohamed Salah"], ["Mo Salah", "Mohamed Salah"], ["Mohammed Salah", "Mohamed Salah"], ["Paugba", "Pogba"], ["Paul Pogba", "paugba"], ["Mbappe", "Mbapé"], ["Ronaldo", "Ronadlo"], ["Clooney", "George Cloney"], ["De Gaulle", "Charles de Gaule"], ["Hugo", "Victor Hugo"], ["Zidane", "Zinedine Zidanne"], ["Beyonce", "Beyoncé"], ["Jay-Z", "Jay Z"]]) assert.ok(m(a, b), `${a} et ${b}`);
});

test("mini-bac : animaux, pluriel et femelle comptent comme le même", () => {
  for (const [a, b] of [["Chat", "chats"], ["lionne", "Lion"], ["chienne", "chien"], ["Élefant", "éléphant"]]) assert.ok(R.identiques("animal", a, b), a);
  for (const [a, b] of [["rat", "raton laveur"], ["cheval", "chevreuil"], ["pie", "pieuvre"]]) assert.ok(!R.identiques("animal", a, b), a);
});

test("mini-bac : les mots hors sujet sont refusés d'office, les vrais restent acceptés", async () => {
  const REFUS = require("../banque/minibac/refus.json");
  for (const c in REFUS) for (const x of REFUS[c]) assert.ok(!MOTS[c].some((m) => R.forme(c, m) === R.forme(c, x)), `${c} : ${x} à la fois accepté et refusé`);
  const B = creer({ durees: { annonce: 5, arret: 5 } }), j = (i) => { const w = { pair: "h" + i, readyState: 1, send: (m) => { const x = JSON.parse(m); if (x.e) w.e = x.e; }, dit: (a, m) => B.recoit(w, { a, ...m }) }; return w; }, [a, b] = [j(0), j(1)];
  a.dit("cree", { n: "A" }); await pause(60); b.dit("entre", { code: a.e.code, n: "B" }); a.dit("lancer"); await pause(80);
  const s = B.parties.get(a.e.code); s.manche.lettre = "V"; const rep = Array(9).fill(""); rep[2] = "Verveine"; rep[8] = "Vitrine"; rep[4] = "vague"; a.dit("ecrit", { rep }); const r2 = Array(9).fill(""); r2[8] = "Vache"; b.dit("ecrit", { rep: r2 });
  clearTimeout(s.minuteur); b.dit("fini", { rep: ["Victor", "Vichy", "Vitelotte", "Vigneron", "Voile", "Victor Hugo", "Volvo", "Veine", "Vache"] }); await pause(80);
  assert.deepEqual([2, 4, 8].map((c) => [a.e.rep.h0[c].e, a.e.rep.h0[c].p]), Array(3).fill(["hors", 0])); assert.equal(a.e.rep.h1[8].p, 2);
  a.dit("conteste", { id: "h1", c: 8 }); await pause(60); assert.deepEqual([a.e.rep.h1[8].e, a.e.rep.h1[8].p], ["refus", 0]); a.dit("sort"); b.dit("sort");
});

test("mini-bac : deux vrais mots différents ne sont jamais confondus, une faute reste reconnue", async () => {
  const { memes } = require("../minibac.js");
  for (const [c, a, b] of [["metier", "Chasseur", "Chanteur"], ["metier", "Coursier", "Courtier"], ["metier", "Coursier", "couturier"], ["metier", "chasseur", "chausseur"], ["metier", "danseur", "chanteur"], ["animal", "poule", "poulpe"], ["animal", "mouche", "mouette"], ["sport", "voile", "volley"]]) assert.ok(!memes(c, a, b) && !memes(c, b, a), a + "/" + b);
  for (const [c, a, b] of [["metier", "chaseur", "Chasseur"], ["metier", "chanteuse", "chanteur"], ["metier", "électrisien", "Électricien"], ["metier", "plombié", "plombier"], ["animal", "elefant", "éléphant"], ["fruit", "bananne", "banane"]]) assert.ok(memes(c, a, b) && memes(c, b, a), a + "/" + b);
  assert.ok(require("../banque/minibac/refus.json").sport.includes("vélo") && MOTS.sport.includes("cyclisme"));
});

test("mini-bac : l'hôte choisit les thèmes, les phrases sont acceptées", async () => {
  assert.equal(R.THEMES.length, 63); assert.equal(new Set(R.THEMES.map((t) => t[0])).size, 63); assert.equal(new Set(R.THEMES.map((t) => t[1])).size, 63);
  const B = creer({ durees: { annonce: 5, arret: 5 } }), j = (i) => { const w = { pair: "h" + i, readyState: 1, l: [], send: (m) => { const x = JSON.parse(m); w.l.push(x); if (x.e) w.e = x.e; }, dit: (a, m) => B.recoit(w, { a, ...m }) }; return w; }, [a, b] = [j(0), j(1)];
  a.dit("cree", { n: "A", themes: ["t0", "t0", "nimporte", "constructor", 5] }); await pause(60); assert.deepEqual(a.e.themes, ["t0"]); b.dit("entre", { code: a.e.code, n: "B" });
  a.dit("lancer"); await pause(60); assert.equal(a.e.phase, "attente"); assert.ok(a.l.some((x) => /au moins 3 thèmes/.test(x.erreur)));
  b.dit("theme", { id: "t1" }); a.dit("theme", { id: "t6" }); a.dit("theme", { id: "animal" }); a.dit("theme", { id: "t9" }); a.dit("theme", { id: "t0" }); a.dit("theme", {}); await pause(60); assert.deepEqual(b.e.themes, ["t6", "animal", "t9"]);
  a.dit("regle", { themes: R.THEMES.map((t) => t[0]) }); await pause(60); assert.equal(a.e.themes.length, 12); a.dit("regle", { themes: ["t6", "animal", "t9"] });
  a.dit("lancer"); await pause(80); const s = B.parties.get(a.e.code); s.manche.lettre = "M"; assert.equal(a.e.brouillon.length, 3); a.dit("theme", { id: "t3" });
  const longue = "Mon entraîneur m'a dit que je suis déjà parfait comme ça, merci bien";
  b.dit("ecrit", { rep: ["ma basket est cassée", "Mouton", "Il ronfle"] }); a.dit("fini", { rep: [longue, "mouton", "Ma mère ne l'aime pas"] }); await pause(80);
  assert.equal(a.e.phase, "correction"); assert.deepEqual(a.e.rep.h0.map((x) => x.p), [2, 1, 2]); assert.deepEqual(a.e.rep.h1.map((x) => [x.e, x.p]), [["libre", 2], ["connu", 1], ["lettre", 0]]); assert.equal(a.e.rep.h0[0].v, longue);
  b.dit("conteste", { id: "h0", c: 2 }); b.dit("conteste", { id: "h0", c: 3 }); await pause(60); assert.equal(a.e.rep.h0[2].e, "refus"); a.dit("sort"); b.dit("sort");
});
