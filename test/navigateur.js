// Parcours réels dans un navigateur. Usage : node test/navigateur.js <parcours> [dossier de captures]
// Le serveur doit tourner avec BASE_LOCALE=1 ; adresse dans URL_SITE.
const { chromium } = require("playwright"), assert = require("node:assert"), WebSocket = require("ws"), M = require("../questions/moteur.js");
const URL_SITE = process.env.URL_SITE || "http://localhost:3000", [, , quoi, dossier] = process.argv;
(async () => {
  const nav = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] }), erreurs = [];
  const vite = ["quatre", "foule"].includes(quoi); // l'attente de lecture entre deux questions est raccourcie
  const ouvre = async (n, l = 1200, h = 900, chemin = "/") => { const p = await (await nav.newContext({ viewport: { width: l, height: h } })).newPage();
    if (vite) await p.addInitScript(() => { const st = setTimeout; window.setTimeout = (f, ms, ...a) => st(f, ms >= 3500 && ms <= 35000 && ms !== 6000 && ms !== 8000 ? ms / 10 : ms, ...a); });
    p.on("pageerror", (e) => erreurs.push(n + " " + e.message)); await p.goto(URL_SITE + chemin); if (n) await p.fill("#pseudo", n); return p; };
  const photo = (p, nom, tout) => dossier && p.screenshot({ path: `${dossier}/${nom}.png`, fullPage: !!tout });
  const large = async (p, ou) => assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, "déborde : " + ou);
  const q = (p, i) => p.waitForSelector(`text=Question ${i}/20`, { timeout: 16000 });
  const parcours = {
    async enigmes() {
      const a = await ouvre("Awa"), b = await ouvre("Léo", 390, 800); await a.click("#ongletEnigmes"); await b.click("#ongletEnigmes"); await large(b, "accueil énigmes"); await photo(a, "enigmes", true); await photo(b, "enigmes-mobile", true);
      const dites = {}; for (const p of [a, b]) p.on("response", async (r) => { if (r.url().endsWith("/api/questions")) dites[p === a ? "a" : "b"] = (await r.json()).qs; });
      const rep = (q) => ("nb" in q.libre ? String(q.libre.nb).replace(".", ",") : q.reponse);
      // entraînement : on sait tout de suite, on peut réessayer, pas de chronomètre
      const encours = (p, i, n) => p.waitForSelector(`text=Question ${i}/${n}`), rien = async (p) => { assert.equal(await p.locator(".verdict, .suite.ok, .suite.non, #ecrit.juste, #ecrit.faux").count(), 0); assert.doesNotMatch(await p.textContent(".plateau"), /Cherchez encore|C'était|Raté|Bonne réponse|\d points/); };
      await b.click('[data-enigme="3"]'); await b.click('[data-mode="0"]'); await b.waitForSelector("text=vous pouvez réessayer"); assert.ok(await b.isHidden(".reglesEnigme")); await b.click("#jouer"); await encours(b, 1, 5); await large(b, "énigme"); assert.equal(await b.locator(".temps").count(), 0);
      await b.fill("#reponse", "zzz"); await b.click("#valider"); await b.waitForSelector("text=Cherchez encore"); await b.click("#indice"); await b.waitForSelector(".indice"); await photo(b, "enigme-mobile", true);
      await b.fill("#reponse", rep(dites.b[0])); await b.click("#valider"); await b.waitForSelector(".suite.ok"); await b.waitForSelector(".lecon h3"); await photo(b, "enigme-vue-mobile", true); await b.click("#suivante"); await encours(b, 2, 5); await b.click("#menu"); await b.click("#partir");
      // seul : une seule réponse, aucune correction avant les résultats
      await b.click('[data-mode="1"]'); assert.ok(await b.isVisible(".reglesEnigme")); await large(b, "règles"); await photo(b, "enigmes-regles", true); await b.click("#jouer"); await encours(b, 1, 5);
      await b.fill("#reponse", "zzz"); await b.click("#valider"); await encours(b, 2, 5); await rien(b); await b.click("#indice"); await b.waitForSelector(".indice"); await b.fill("#reponse", rep(dites.b[1])); await b.click("#valider"); await encours(b, 3, 5); await rien(b);
      for (let i = 3; i <= 5; i++) { await encours(b, i, 5); await b.click("#passer"); }
      await b.waitForSelector(".recap"); assert.equal(await b.locator(".recap li").count(), 5); await b.waitForSelector("text=1 sur 5"); await b.waitForSelector("text=Votre réponse : zzz"); await photo(b, "enigme-fin", true); await b.click("#versAccueil, #logo"); if (await b.isVisible("#partir")) await b.click("#partir"); await b.waitForSelector("text=Trois niveaux très différents");
      // à deux, niveau 1 : on passe à la suite quand tout le monde a répondu
      await a.click('[data-enigme="1"]'); await a.click('[data-mode="2"]'); await a.click("#jouer"); const code = await a.textContent(".code"); await b.fill("#code", code); await b.click("#rejoindre button"); await b.waitForSelector("text=Énigmes, niveau 1"); await photo(a, "enigme-salle", true);
      await a.waitForSelector("#lancer:not([disabled])"); await a.click("#lancer"); await Promise.all([a, b].map((p) => encours(p, 1, 10)));
      await a.waitForTimeout(300); assert.equal(dites.a[0].q, dites.b[0].q);
      for (let i = 1; i <= 10; i++) {
        await Promise.all([encours(a, i, 10), encours(b, i, 10)]); await a.fill("#reponse", i % 2 ? rep(dites.a[i - 1]) : "zzz"); await a.click("#valider");
        if (i === 1) { await a.waitForSelector("text=On attend les autres"); await rien(a); assert.ok(await a.isDisabled("#reponse")); await photo(a, "enigme-duo", true); } await b.click("#passer");
      }
      for (const p of [a, b]) await p.waitForSelector(".recap"); await a.waitForSelector("text=Vous gagnez la manche"); assert.equal(await a.locator(".recap li.ok").count(), 5); assert.equal(await b.locator(".recap li.ok").count(), 0); await photo(a, "enigme-duo-fin", true);
    },
    async fleches() {
      const a = await ouvre("Awa", 1200, 1000), b = await ouvre("Léo", 390, 800);
      for (const p of [a, b]) { await p.click("#ongletFleches"); await large(p, "accueil fléchés"); } await photo(a, "fleches", true); await photo(b, "fleches-mobile", true);
      const lis = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("vsv-flechesPartie")));
      await a.click('[data-force="3"]'); await a.click("#flNouvelle"); await a.waitForSelector(".flGrille"); await a.waitForTimeout(400); await photo(a, "grille3", true); await large(a, "grille 3");
      const trop = () => [...document.querySelectorAll(".flGrille .def button")].filter((x) => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent); assert.deepEqual(await a.evaluate(trop), []);
      await a.click("#flQuitter"); await a.click('[data-force="2"]'); await a.click("#flNouvelle"); await a.waitForSelector(".flGrille"); await a.waitForTimeout(300); await photo(a, "grille2", true); assert.deepEqual(await a.evaluate(trop), []);
      await b.click("#flNouvelle"); await b.waitForSelector(".flGrille"); await large(b, "grille mobile"); assert.deepEqual(await b.evaluate(trop), []);
      // deux lettres au clavier, effacement, puis reprise après rechargement
      await b.keyboard.press("w"); await b.keyboard.press("k"); await b.waitForTimeout(100); let g = await lis(b); assert.equal(g.s.filter(Boolean).length, 2); await b.keyboard.press("Backspace"); await b.waitForTimeout(100); await b.click("#flVerifier"); assert.equal(await b.locator(".flGrille .non").count(), 1); await photo(b, "grille-mobile", true);
      await b.reload(); await b.click("#ongletFleches"); await b.click("#flReprendre"); await b.waitForSelector(".flGrille"); assert.equal(await b.locator(".flGrille .l span:not(:empty)").count(), 1);
      // un mot juste est validé tout seul, puis verrouillé ; un mot faux ne l'est pas
      assert.equal(await b.locator(".flGrille .bon").count(), 0); g = await lis(b); const [d0, s0] = g.d[0], bas = s0 === 1 || s0 === 2, mot = []; for (let c = s0 === 0 || s0 === 2 ? d0 + 1 : d0 + g.l; g.g[c] && g.g[c] !== "#" && (bas || !mot.length || c % g.l); c += bas ? g.l : 1) mot.push(c);
      await b.click('[data-def="0"]'); await b.click(`[data-case="${mot[0]}"]`); if (!(await b.locator(`[data-case="${mot[1]}"].mot`).count())) await b.click(`[data-case="${mot[0]}"]`);
      for (const c of mot) await b.keyboard.press(g.g[c].toLowerCase());
      assert.equal(await b.locator(".flGrille .bon").count(), mot.length); await photo(b, "mot-valide", true); await b.keyboard.press("Backspace"); assert.equal(await b.locator(".flGrille .bon").count(), mot.length);
      g = await lis(b); assert.ok(mot.every((c) => g.s[c] === g.g[c])); const cases = [...g.g].map((c, i) => [c, i]).filter(([c]) => c !== "#");
      for (const [c, i] of cases) { await b.click(`[data-case="${i}"]`); await b.keyboard.press(c.toLowerCase()); }
      await b.waitForSelector("text=Grille terminée"); await photo(b, "grille-finie", true); await b.click("#flQuitter2"); await b.waitForSelector("text=terminées : 1");
      await b.click("#flJour"); await b.waitForSelector(".flGrille"); assert.equal(await b.locator("#flMot").count(), 0);
      // deux lettres dévoilées au plus, même après avoir quitté puis repris la grille
      const vide = () => b.evaluate(() => { const x = JSON.parse(localStorage.getItem("vsv-flechesPartie")); return x.s.findIndex((l, i) => !l && x.g[i] !== "#"); });
      await b.click(`[data-case="${await vide()}"]`); await b.click("#flLettre"); await b.click(".flGrille .aide"); await b.click("#flLettre"); assert.match(await b.textContent("#flLettre"), /\(1\)/);
      await b.click(`[data-case="${await vide()}"]`); await b.click("#flLettre"); assert.ok(await b.isDisabled("#flLettre")); assert.equal(await b.locator(".flGrille .aide").count(), 2);
      await b.click("#flQuitter"); await b.click("#flReprendre"); assert.ok(await b.isDisabled("#flLettre")); await photo(b, "aide-finie", true); await b.click("#flQuitter");
      for (const [f, h, cases] of [[5, "14x9", 126]]) { await b.click(`[data-force="${f}"]`); await photo(b, "fleches-mobile", true); await large(b, "accueil " + h); b.once("dialog", (d) => d.accept()); await b.click("#flNouvelle"); await b.waitForSelector(".flGrille"); assert.equal(await b.locator(".flGrille > div").count(), cases); await large(b, "grille " + h); await b.waitForTimeout(4700); assert.deepEqual(await b.evaluate(trop), []); await photo(b, "grille9" + h, true); await b.click("#flQuitter"); } await b.click("#flReprendre"); await b.click("#menu"); await b.waitForSelector("#flNouvelle"); await b.click("#ongletBac"); await b.click("#ongletQuiz"); await b.waitForSelector("text=Vingt questions");
    },
    async geante() {
      const a = await ouvre("Awa", 1280, 900), b = await ouvre("Léo", 390, 800);
      for (const [p, nom] of [[a, "geante"], [b, "geante-mobile"]]) {
        await p.click("#ongletFleches"); await p.click('[data-force="6"]'); assert.equal(await p.locator("#flJour").count(), 0); const t = Date.now(); await p.click("#flNouvelle"); await p.waitForSelector(".flGrille"); await p.waitForTimeout(50); console.log(nom, "affichée en", Date.now() - t, "ms");
        assert.equal(await p.locator(".flGrille > div").count(), 5000); await large(p, nom); await photo(p, nom);
        const lis = () => p.evaluate(() => JSON.parse(localStorage.getItem("vsv-flechesGeante"))), g = await lis(), [d0, s0] = g.d[0], mot = []; for (let c = s0 === 2 ? d0 + 1 : d0 + g.l; g.g[c] !== "#"; c += s0 === 2 ? g.l : 1) mot.push(c);
        const u = Date.now(); for (const c of mot) await p.keyboard.press(g.g[c].toLowerCase()); console.log(mot.length, "lettres en", Date.now() - u, "ms"); assert.ok(await p.locator(".flGrille .bon").count() >= mot.length);
        for (let i = 0; i < 4; i++) await p.click("#flMoins"); assert.ok(await p.isDisabled("#flMoins")); await photo(p, nom + "-ensemble"); for (let i = 0; i < 4; i++) await p.click("#flPlus");
        // loin dans la grille, puis une petite grille : la géante reste gardée
        const loin = g.g.lastIndexOf("#") - 1; await p.evaluate((c) => document.querySelector(`[data-case="${c}"]`).scrollIntoView({ block: "center", inline: "center" }), loin); await p.click(`[data-case="${loin}"]`); await photo(p, nom + "-fin");
        await p.click("#flQuitter"); await p.click('[data-force="5"]'); await p.click("#flNouvelle"); await p.waitForSelector(".flGrille"); await p.click("#flQuitter"); await p.click('[data-force="6"]'); await photo(p, nom + "-menu", true); await p.click("#flReprendre"); assert.equal(await p.locator(".flGrille .bon").count() >= mot.length, true);
      }
    },
    async solo() {
      const p = await ouvre("Awa"); await photo(p, "accueil", true);
      assert.deepEqual(await p.$$eval(".mosaique button", (l) => l.filter((b) => b.scrollWidth > b.clientWidth).map((b) => b.textContent)), []); await p.click('[data-toutes="0"]'); assert.ok(await p.isDisabled("#jouer"));
      await p.click('[data-cat="sport"]'); await p.click('[data-cat="mus"]'); await p.click('[data-libre="true"]'); await p.click('[data-niveau="3"]');
      await p.click('[data-mode="1"]'); await p.click("#jouer");
      // les secondes défilent avant et après la réponse
      const s = async () => { const t = await p.textContent("#secondes"); assert.match(t, /^\d+ s$/); return parseInt(t); };
      await q(p, 1); const s1 = await s(); await p.waitForTimeout(2200); const s2 = await s(); assert.ok(s2 < s1, `${s1} puis ${s2}`);
      await p.fill("#reponse", "abcd"); await p.keyboard.press("Enter"); await p.waitForSelector("#suivante"); const s3 = await s(); await p.waitForTimeout(2200); assert.ok((await s()) < s3, "le temps s'arrête après la réponse"); await p.click("#suivante");
      for (let i = 2; i <= 20; i++) {
        await q(p, i); assert.match(await p.textContent(".domaine"), /Sport|Musique/);
        if (i % 3) { await p.fill("#reponse", i % 2 ? "réponse abcd" : "football"); await p.keyboard.press("Enter"); } else await p.click("#passer");
        await p.waitForSelector("#suivante"); assert.ok((await p.textContent("#suite p")).length > 12); if (i === 4) await photo(p, "ecrit"); await p.click("#suivante");
      }
      await p.waitForSelector(".recap"); assert.equal(await p.locator(".recap li").count(), 20); await photo(p, "resultat", true);
      await p.click("#encore"); await q(p, 1);
      await p.click("#menu"); await p.click("#partir"); await p.waitForSelector("#jouer");
      const m = await ouvre("Mia", 360, 780); await large(m, "accueil mobile"); await photo(m, "accueil-mobile", true);
      await m.click('[data-mode="1"]'); await m.click("#jouer"); await q(m, 1); await large(m, "question mobile"); await photo(m, "question-mobile");
      await m.keyboard.press("a"); await m.waitForSelector(".choix.lu"); await m.waitForTimeout(500); await large(m, "explication mobile"); await photo(m, "explication-mobile");
    },
    async entrainement() {
      const p = await ouvre("Awa"), m = await ouvre("Mia", 390, 844);
      for (const x of [p, m]) { await x.click('[data-mode="0"]'); await x.waitForSelector("text=Sans chronomètre"); await x.click("#jouer"); }
      for (let i = 1; i <= 20; i++) {
        await q(p, i); assert.equal(await p.locator(".temps, .scene").count(), 0); if (i % 2) await p.keyboard.press("b"); else await p.click('[data-choix="0"]');
        await p.waitForSelector(".lecon h3"); assert.ok((await p.textContent(".colonnes")).length > 30); if (i < 4) await photo(p, "entrainement" + i, true); await p.click("#suivante");
      }
      await p.waitForSelector(".recap"); assert.equal(await p.locator(".pupitre").count(), 0); await photo(p, "entrainement-fin", true);
      assert.equal(await p.evaluate(() => localStorage.getItem("vsv-records2")), "{}");
      await p.click("#encore"); await q(p, 1); assert.equal(await p.locator(".temps").count(), 0);
      await q(m, 1); await m.click('[data-choix="1"]'); await m.waitForSelector(".lecon"); await m.waitForTimeout(500); await large(m, "leçon mobile"); await photo(m, "entrainement-mobile", true);
    },
    // énigmes dessinées, sur ordinateur et sur mobile
    async logique() {
      const p = await ouvre("Awa", 1200, 900), vus = new Set(); let figures = 0;
      await p.click('[data-toutes="0"]'); await p.click('[data-cat="logique"]'); await p.click('[data-mode="1"]'); await p.click('[data-niveau="6"]'); await p.click("#jouer");
      for (let m = 0; m < 2; m++) {
        for (let i = 1; i <= 20; i++) {
          await q(p, i); vus.add(await p.textContent(".jeu"));
          if (await p.locator(".figure, .dessins").count()) { figures++; await p.setViewportSize({ width: 360, height: 780 }); await large(p, "énigme mobile"); await photo(p, `logique-m${figures}`); await p.setViewportSize({ width: 1200, height: 900 }); await photo(p, `logique${figures}`); }
          await p.keyboard.press("a"); await p.click("#suivante");
        }
        await p.waitForSelector(".recap"); await photo(p, "logique-fin", true); if (!m) await p.click("#encore");
      }
      assert.ok(figures >= 6, "trop peu de figures : " + figures);
      await p.goto(URL_SITE + "/sources.html"); await p.waitForSelector("text=OpenQuizzDB"); await photo(p, "sources", true);
    },
    // six vrais navigateurs et quarante joueurs simulés
    async foule() {
      const a = await ouvre("Awa"); await a.click('[data-mode="5"]'); await a.fill("#fouleNb", "250"); await a.keyboard.press("Tab"); assert.equal(await a.inputValue("#foule"), "100");
      await a.fill("#fouleNb", "46"); assert.equal(await a.inputValue("#foule"), "46"); await photo(a, "accueil-foule", true); await a.click("#jouer"); const code = await a.textContent(".code");
      const bots = Array.from({ length: 40 }, (_, i) => { const ws = new WebSocket(URL_SITE.replace("http", "ws") + "/ws"), envoie = (m) => ws.send(JSON.stringify({ salle: "jeu-" + code.toLowerCase(), ...m }));
        ws.on("open", () => { envoie({ t: "salut", cle: "bot" + i }); envoie({ t: "entre", presence: { n: "Joueur" + i, av: i % 6, w: 0 } }); });
        let k = 0, lance = false;
        ws.on("message", (d) => { for (const [, , x] of JSON.parse(d).maj || []) {
          if (x?.g && !lance) { lance = true; envoie({ t: "presence", presence: { rid: x.g.id } }); }
          // répond quand un vrai joueur a répondu ; le robot 0 essaie en vain de presser tout le monde
          if (lance && k < 20 && x && "r" + k in x && x["r" + k]) { const n = i ? k + 1 : 20; for (; k < n; k++) envoie({ t: "presence", presence: { ["r" + k]: [(i * 7 + k) % 4, 0.2 + (i % 10) / 20] } }); } } }); return ws; });
      await a.waitForSelector("text=41 joueurs sur 46");
      const ps = [a, ...(await Promise.all(["Léo", "Inès", "Tom", "Zoé", "Sara"].map(async (n, i) => { const p = await ouvre(n, i ? 900 : 390, 844); await p.fill("#code", code); await p.click("#rejoindre button"); return p; })))];
      await a.waitForSelector("text=46 joueurs sur 46"); await large(ps[1], "salle foule mobile"); await photo(a, "foule-attente", true); await photo(ps[1], "foule-attente-mobile");
      const d = await ouvre("Trop"); await d.fill("#code", code); await d.click("#rejoindre button"); await d.waitForSelector("#erreur >> text=déjà complète");
      await a.click("text=Lancer la manche à 46");
      for (let i = 1; i <= 20; i++) { await Promise.all(ps.map((p) => q(p, i))); if (i === 5) { await photo(a, "foule-jeu", true); await large(ps[1], "jeu foule mobile"); await photo(ps[1], "foule-jeu-mobile", true); } await Promise.all(ps.map((p, j) => p.click(`[data-choix="${j % 4}"]`))); if (i === 5) { await a.waitForSelector(".gains .moi"); assert.equal(await a.locator(".gains q").count(), 46); await photo(a, "foule-gains", true); await large(ps[1], "gains mobile"); await photo(ps[1], "foule-gains-mobile", true); } }
      await Promise.all(ps.map((p) => p.waitForSelector(".rangs", { timeout: 16000 })));
      const s = await Promise.all(ps.map((p) => p.$$eval(".rangs li", (e) => e.map((x) => x.textContent).join("|")))); assert.equal(new Set(s).size, 1, "classements différents"); assert.equal(s[0].split("|").length, 46);
      await large(ps[1], "classement mobile"); await photo(a, "foule-fin", true); await photo(ps[1], "foule-fin-mobile"); bots.forEach((b) => b.close());
    },
    async photo() {
      const a = await ouvre(""), b = await ouvre("Léo", 390, 844), n = "Pho" + Date.now().toString(36).slice(-5);
      await a.click("text=Créer un compte"); await a.fill("#cPseudo", n); await a.fill("#cMdp", "motdepasse"); await a.click("#inscription .fort"); await a.click("text=Ajouter ma photo");
      await a.click("#prendrePhoto"); await a.waitForSelector("#declenche:not([disabled])"); await photo(a, "camera"); await a.click("#declenche"); await a.waitForSelector("#gardePhoto"); await photo(a, "camera-prise");
      await a.click("#reprendre"); await a.click("#declenche"); await a.click("#gardePhoto"); await a.waitForSelector(".grand .pastille img");
      const charge = (p, s) => p.waitForFunction((s) => { const i = document.querySelector(s); return i?.complete && i.naturalWidth === 256; }, s), src = await a.getAttribute(".grand img", "src");
      await charge(a, ".grand img"); await photo(a, "compte-photo", true); await a.reload(); await charge(a, ".identite img");
      // image choisie sur l'ordinateur, puis vue par un autre joueur
      await a.click("text=Changer ma photo"); await a.setInputFiles("#fichier", { name: "x.png", mimeType: "image/png", buffer: await b.screenshot() }); await a.click("#gardePhoto"); await a.waitForFunction((s) => document.querySelector(".grand img")?.getAttribute("src") !== s, src);
      await a.setInputFiles("#fichier", { name: "x.png", mimeType: "image/png", buffer: Buffer.from("faux") }); await a.waitForSelector("text=ne peut pas être lue");
      await a.click("#versAccueil"); await a.click('[data-mode="2"]'); await a.click("#jouer"); const code = await a.textContent(".code");
      await b.fill("#code", code); await b.click("#rejoindre button"); await charge(b, ".pupitre img"); await photo(b, "salle-photo"); await a.click("#quitter");
      await a.click("#compte"); await a.click("#retirePhoto"); await a.waitForSelector(".grand img", { state: "detached" });
    },
    async salles() {
      const a = await ouvre("Awa"), b = await ouvre("Léo", 390, 844), c = await ouvre("Inès");
      await a.click('[data-mode="3"]'); await a.click('[data-ouverte="false"]'); await a.click("#jouer");
      const code = await a.textContent(".code"); await a.waitForTimeout(500);
      assert.equal(await b.locator(`[data-code="${code}"]`).count(), 0, "une partie fermée ne doit pas être listée");
      await a.click('[data-ouverte="true"]'); await b.waitForSelector(`[data-code="${code}"]`);
      await a.click('[data-ouverte="false"]'); await b.waitForSelector(`[data-code="${code}"]`, { state: "detached" });
      await b.fill("#code", code); await b.click("#rejoindre button"); await b.waitForSelector("text=L'hôte règle la partie");
      await c.goto(URL_SITE + "/#" + code); await c.waitForSelector("text=L'hôte règle la partie");
      await a.click('[data-toutes="0"]'); await a.click('[data-cat="geo"]'); await a.click('[data-libre="true"]'); await a.click('[data-niveau="2"]');
      await b.waitForSelector("text=Catégories : Géographie."); await b.waitForSelector("text=Vous écrirez vos réponses"); await large(b, "salle mobile"); await photo(a, "salle", true);
      const d = await ouvre("Tom"); await d.fill("#code", code); await d.click("#rejoindre button"); await d.waitForSelector("#erreur >> text=déjà complète");
      await a.click("text=Lancer la manche à 3");
      for (let i = 1; i <= 4; i++) {
        await Promise.all([a, b, c].map((p) => q(p, i))); const t = await Promise.all([a, b, c].map((p) => p.textContent(".question"))); assert.equal(new Set(t).size, 1);
        await Promise.all([a, b, c].map((p) => p.fill("#reponse", "France"))); await Promise.all([a, b, c].map((p) => p.click("#valider")));
        if (i === 1) { await Promise.all([a, b, c].map((p) => p.waitForSelector("text=/Suite dans \\d+ s/"))); await photo(a, "suite"); { const [x, y] = await Promise.all(["#pause", "#pret"].map((z) => a.locator(z).boundingBox())); assert.ok(Math.abs(x.y + x.height / 2 - y.y - y.height / 2) < 3, "boutons empilés"); } assert.deepEqual(await a.$$eval(".pupitre q", (l) => l.map((x) => x.textContent)), ["France", "France", "France"]); await photo(b, "suite-mobile"); await large(b, "décompte mobile"); }
        if (i < 4) for (const p of [a, b, c]) await p.click("#pret");
      }
      // sans attendre la fin du décompte : la question suivante vient quand tout le monde a appuyé
      const suivant = async (l) => { for (const p of l) await p.click("#pret"); };
      await b.click("#pause"); await a.waitForSelector("text=/Mis en pause par Léo/"); await a.waitForSelector("#secondes >> text=En pause"); await photo(b, "pause-mobile"); await large(b, "pause mobile"); await a.waitForTimeout(500);
      await b.click("#pause"); await a.waitForSelector("text=/Suite dans \\d+ s/"); await c.click("#pause"); await a.waitForSelector("text=Mis en pause par Inès");
      await suivant([a, b]); await a.waitForSelector("text=2/3 prêts"); await c.waitForSelector("text=Suivant (2/3 prêts)"); await photo(c, "prets"); assert.equal(await c.locator("text=Question 4/20").count(), 1);
      await b.click("#menu"); await b.click("#partir"); await b.waitForSelector("#jouer"); await suivant([c]);
      await q(a, 5); await a.click("#passer"); await c.click("#passer"); await suivant([a, c]); await q(a, 6); await q(c, 6);
    },
    // manche complète à quatre, en choix multiples
    async quatre() {
      const ps = await Promise.all(["Awa", "Léo", "Inès", "Tom"].map((n) => ouvre(n, 800, 800))), a = ps[0];
      await a.click('[data-mode="4"]'); await a.click("#jouer"); const code = await a.textContent(".code");
      for (const p of ps.slice(1)) { await p.fill("#code", code); await p.click("#rejoindre button"); }
      await a.click("text=Lancer la manche à 4");
      for (let i = 1; i <= 20; i++) { await Promise.all(ps.map((p) => q(p, i))); if (i === 3) await photo(a, "quatre"); await Promise.all(ps.map((p, j) => p.click(`[data-choix="${j}"]`))); if (i === 3) { await a.waitForSelector(".pupitre >> text=/^\\+\\d+$/"); await photo(a, "quatre-gains"); } }
      await Promise.all(ps.map((p) => p.waitForSelector(".recap", { timeout: 9000 })));
      await a.waitForTimeout(500); for (const l of await a.$$eval(".tableau tbody tr", (l) => l.map((x) => [...x.querySelectorAll("td")].map((t) => +t.textContent)))) { assert.equal(l.length, 21); assert.equal(l[0], l.slice(1).reduce((x, y) => x + y, 0)); }
      await ps[1].setViewportSize({ width: 390, height: 844 }); await large(ps[1], "tableau mobile"); await photo(ps[1], "tableau-mobile"); await a.locator(".tableau").scrollIntoViewIfNeeded(); await photo(a, "tableau"); assert.equal(await a.locator(".recap .autres span").count(), 60); await a.locator(".recap").scrollIntoViewIfNeeded(); await photo(a, "recap");
      const s = await Promise.all(ps.map((p) => p.$$eval(".pupitre", (e) => e.map((x) => x.textContent).sort().join())));
      assert.equal(new Set(s).size, 1, "scores différents selon les écrans");
      // l'hôte change les réglages depuis les résultats puis relance
      await a.click('[data-toutes="0"]'); await a.click('[data-cat="hist"]'); await a.click('[data-libre="true"]'); await a.click("#lancer");
      await Promise.all(ps.map((p) => p.waitForSelector("#reponse"))); assert.match(await ps[3].textContent(".domaine"), /Histoire/);
    },
    async comptes() {
      const a = await ouvre(""), b = await ouvre("", 390, 844), k = Date.now().toString(36).slice(-5);
      for (const [p, n] of [[a, "Awa" + k], [b, "Leo" + k]]) {
        await p.click("text=Créer un compte"); await p.fill("#cPseudo", n); await p.fill("#cMdp", "motdepasse"); await p.click("#inscription .fort"); await p.waitForSelector(`#compte >> text=${n}`); await p.waitForSelector(".identite");
      }
      await a.click("#compte"); await a.fill("#pseudoAmi", "leo" + k); await a.click("#ajoutAmi button"); await a.waitForSelector("text=Demande envoyée à");
      await b.waitForSelector("text=1 demande d'ami"); await b.click("#compte"); await b.click("[data-accepter]"); await b.waitForSelector("text=En ligne"); await large(b, "compte mobile");
      await b.click("#versAccueil"); await a.click("#versAccueil"); await a.click('[data-mode="2"]'); await a.click("#jouer"); await a.click("[data-inviter]");
      await b.waitForSelector("text=vous invite à jouer"); await b.click("#accepteInvitation"); await a.click("text=Lancer la manche à 2"); await q(b, 1);
      for (const p of [a, b]) { await p.click("#menu"); await p.click("#partir"); }
      await a.click('[data-mode="1"]'); await a.click("#jouer");
      for (let i = 1; i <= 20; i++) { await q(a, i); await a.keyboard.press("a"); await a.click("#suivante"); }
      await a.waitForSelector(".recap"); const score = await a.textContent(".pupitre .gros"); await a.click("#quitter"); await a.click("#compte");
      await a.waitForSelector("text=Dernières manches"); assert.equal(await a.textContent(".chiffres div:nth-child(1) dd"), "1"); assert.equal(await a.textContent(".chiffres div:nth-child(4) dd"), score); await photo(a, "compte", true);
      await a.click("#deconnexion"); await a.waitForSelector("#pseudo"); await a.click("#compte"); await a.fill("#cPseudo", "Awa" + k); await a.fill("#cMdp", "mauvais"); if (await a.locator("#connexion").count() === 0) throw Error("connexion"); await a.click("#connexion .fort"); await a.waitForSelector("text=incorrect");
    },
    // mini-bac à trois, avec un téléphone
    async minibac() {
      const MOTS = require("../banque/minibac/mots.json"), R = require("../public/minibac-regles.js");
      const a = await ouvre("Awa"), b = await ouvre("Léo", 360, 780), c = await ouvre("Inès"), ps = [a, b, c];
      const mots = (l, k) => R.COLONNES.map(([c]) => (MOTS[c] ? MOTS[c].filter((m) => /^[a-zà-ÿ]+$/.test(m) && R.bonneLettre(c, m, l))[k] : c === "marque" ? l + "arque" + "xyz"[k] : l + ["ean Dupont", "ara Morel"][k]));
      for (const p of ps) await p.click("#ongletBac"); await large(b, "accueil mini-bac"); await photo(a, "bac-accueil", true); await photo(b, "bac-accueil-mobile", true);
      await a.click('[data-ouverte="true"]'); await a.click('[data-lettres="3"]'); await a.click("#bacCreer"); const code = await a.textContent(".code"); assert.match(code, /^[A-Z]{5}$/);
      await b.click(`[data-code="${code}"]`); await c.click("#ongletQuiz"); await c.fill("#code", code); await c.click("#rejoindre button"); await a.waitForSelector("text=3 joueurs sur 10"); await b.waitForSelector("text=L'hôte règle la partie");
      await a.click('[data-temps="120"]'); await b.waitForSelector("text=2 minutes au plus"); await large(b, "salle mini-bac"); await photo(a, "bac-salle", true);
      await a.click("#bacLancer"); await b.waitForSelector(".tirage"); await photo(b, "bac-tirage");
      for (let i = 1; i <= 3; i++) {
        await Promise.all(ps.map((p) => p.waitForSelector("#bacForm"))); await a.waitForSelector(`text=Lettre ${i} sur 3`); const l = await a.textContent(".bacTete .lettre"), [x, y] = [mots(l, 0), mots(l, 1)];
        if (i === 1) { await a.click("#bacFini"); await a.waitForSelector("text=/Il manque : .*prénom/"); await a.fill('[data-bac="4"]', "Zzz"); await a.press('[data-bac="4"]', "Tab"); await a.waitForSelector(`text=Doit commencer par ${l}`); }
        // Léo donne les mêmes réponses qu'Awa, sauf deux ; Inès n'a écrit que deux mots quand le jeu s'arrête
        for (let k = 0; k < 9; k++) await b.fill(`[data-bac="${k}"]`, k === 6 ? "Zorro" : k === 5 ? y[k] : x[k]);
        await c.fill('[data-bac="0"]', y[0]); if (i === 1) { await a.waitForSelector("text=8/9"); await large(b, "jeu mini-bac"); await photo(b, "bac-jeu-mobile", true); }
        for (let k = 0; k < 9; k++) { await a.fill(`[data-bac="${k}"]`, x[k]); if (i === 1 && k === 5) { assert.equal(await a.textContent("#bacManque"), ""); await photo(a, "bac-jeu"); } }
        await c.fill('[data-bac="1"]', y[1]); // tapé juste avant l'arrêt : doit être compté
        await a.press('[data-bac="8"]', "Enter"); await Promise.all(ps.map((p) => p.waitForSelector(".categories")));
        await b.waitForSelector("text=Awa a fini en premier"); assert.equal(await c.locator(".categories li").count(), 27);
        const pts = await a.$$eval(".categories section", (l) => l.map((s) => [...s.querySelectorAll("strong")].map((x) => x.textContent).join(""))); assert.deepEqual(pts, ["112", "112", "110", "110", "110", "220", "200", "110", "110"]);
        assert.equal(await c.locator('[data-conteste$="/0"]').count(), 2); // tout se conteste, même un mot connu
        if (i === 1) { await c.click("#bacPause"); await a.waitForSelector("text=Demandée par Inès"); await photo(a, "bac-pause"); await b.waitForSelector("text=En pause."); assert.equal(await b.locator(".tete3 li:visible").count(), 3); await b.click('[data-conteste$="/6"]'); await a.waitForSelector("text=Contestée par 1 joueur"); await photo(a, "bac-correction", true); await large(b, "correction mini-bac"); await photo(b, "bac-correction-mobile", true); await c.click('[data-conteste$="/6"]'); await a.waitForSelector("text=Refusée par les joueurs"); }
        for (const p of ps) await p.click("#bacPret");
      }
      await a.waitForSelector("text=Vous gagnez la partie"); await b.waitForSelector("text=Awa gagne la partie"); assert.equal(await b.locator(".feuille").count(), 3); assert.equal(await a.locator(".feuille tbody tr").count(), 9); await large(b, "feuilles"); await photo(a, "bac-fin", true); await photo(b, "bac-fin-mobile", true);
      await a.click("#bacEncore"); await b.waitForSelector("text=L'hôte règle la partie"); await a.click("#bacLancer"); await b.waitForSelector("#bacForm"); assert.equal(await a.locator("[data-bac-mode]").count(), 0);
      // page rechargée : on quitte puis on revient avec le code ; le menu demande confirmation
      await b.click("#menu"); await b.click("#partir"); await b.waitForSelector("#bacCreer"); await c.context().setOffline(true); await c.waitForTimeout(300); await c.context().setOffline(false);
      await a.click("#logo"); await a.click("#partir"); await a.click("#ongletQuiz"); await a.waitForSelector("#jouer");
    },
    // mini-bac à thèmes choisis, avec un téléphone
    async themes() {
      const a = await ouvre("Awa"), b = await ouvre("Léo", 360, 780);
      await b.click("#ongletBac"); await b.click("#thVide"); assert.ok(await b.isDisabled("#bacCreer")); for (const t of ["t0", "t16", "animal"]) await b.click(`[data-theme="${t}"]`); await b.waitForSelector("text=3/12"); await photo(b, "themes-accueil-mobile"); assert.deepEqual(await b.$$eval("[data-theme]", (l) => l.filter((x) => x.scrollWidth > x.clientWidth).map((x) => x.textContent)), [], "titre trop long"); await large(b, "accueil à thèmes"); assert.ok(await b.isEnabled("#bacCreer"));
      await a.click("#ongletBac"); await photo(a, "themes-accueil", true); await a.click("#bacCreer"); const code = await a.textContent(".code"); await b.fill("#code", code); await b.click("#rejoindre button"); await a.waitForSelector("text=2 joueurs sur 10");
      assert.equal(await a.locator('[data-theme]').count(), 63); assert.equal(await a.locator('[data-theme][aria-pressed="true"]').count(), 9); await b.waitForSelector(".lus li >> nth=8");
      await a.click("#thVide"); await a.waitForSelector("text=Encore 3 thèmes à choisir"); assert.ok(await a.isDisabled("#bacLancer"));
      for (const t of ["t4", "t50", "animal", "t20", "t13"]) { await a.click(`[data-theme="${t}"]`); await a.waitForSelector(`[data-theme="${t}"][aria-pressed="true"]`); }
      assert.ok(await a.evaluate(() => scrollY) > 0, "la page reste où elle était"); await a.locator("#th-t13").focus(); await a.click('[data-theme="t13"]'); await b.waitForFunction(() => document.querySelectorAll(".lus li").length === 4);
      await photo(a, "themes-salle", true); await photo(b, "themes-salle-mobile", true); await large(b, "thèmes");
      await a.click("#thHasard"); await a.waitForSelector("text=9/12"); await a.click("#thVide"); for (const t of ["t4", "t50", "animal", "t20"]) await a.click(`[data-theme="${t}"]`); await a.waitForSelector("text=4/12");
      await a.click('[data-lettres="3"]'); await a.click("#bacLancer");
      for (let i = 1; i <= 3; i++) {
        await Promise.all([a, b].map((p) => p.waitForSelector("#bacForm"))); await a.waitForSelector(`text=Lettre ${i} sur 3`); const l = await a.textContent(".bacTete .lettre");
        for (const [p, x] of [[b, "léo répond autre chose"], [a, "awa n'a rien vu, monsieur l'agent, promis juré"]]) for (let k = 0; k < 4; k++) await p.fill(`[data-bac="${k}"]`, `${l}${x} ${k}`);
        if (i === 1) { await photo(a, "themes-jeu"); await photo(b, "themes-jeu-mobile", true); await large(b, "jeu à thèmes"); }
        await a.click("#bacFini"); await b.waitForSelector(".categories"); assert.equal(await b.locator(".categories section").count(), 4);
        if (i === 1) { await photo(a, "themes-correction", true); await photo(b, "themes-correction-mobile", true); await large(b, "correction à thèmes"); }
        for (const p of [a, b]) await p.click("#bacPret");
      }
      await a.waitForSelector("#bacEncore"); await photo(a, "themes-fin", true); await large(b, "fin à thèmes"); await a.click("#bacEncore"); await a.waitForSelector("text=4/12");
    },
    // défi du jour, série, récompense, classement, face à face et contours
    async defi() {
      const a = await ouvre(""), b = await ouvre("", 390, 844), k = Date.now().toString(36).slice(-5);
      for (const [p, n] of [[a, "Ida" + k], [b, "Max" + k]]) { await p.click("text=Créer un compte pour jouer"); await p.fill("#cPseudo", n); await p.fill("#cMdp", "motdepasse"); await p.click("#inscription .fort"); await p.waitForSelector("#versDefi"); }
      await photo(a, "jour", true); await large(b, "accueil mobile"); await photo(b, "jour-mobile", true);
      await a.click("#compte"); await a.fill("#pseudoAmi", "max" + k); await a.click("#ajoutAmi button"); await b.waitForSelector("text=1 demande d'ami"); await b.click("#compte"); await b.click("[data-accepter]"); await b.click("#versAccueil"); await a.click("#versAccueil");
      const recus = []; a.on("response", async (r) => { if (r.url().endsWith("/api/defi")) recus.push(await r.json().catch(() => null)); });
      const textes = [[], []];
      const joue = async (p, l, x) => { for (let i = 1; i <= 20; i++) { await q(p, i); textes[x].push(await p.textContent(".question")); await p.click(`[data-choix="${(i + x) % 4}"]`); await p.waitForSelector("#suivante");
        // page rechargée en plein défi : on reprend à la question suivante, sans pouvoir rejouer
        if (!x && i === 3) { await photo(p, "defi", true); await p.reload(); await p.click("text=Reprendre à la question 4"); } else await p.click("#suivante"); } await p.waitForSelector(".recap"); };
      await a.click("#versDefi"); await b.click("#versDefi"); await Promise.all([joue(a, [], 0), joue(b, [], 1)]);
      assert.deepEqual(textes[0], textes[1]); assert.ok(recus.length > 15 && recus.every((r) => !r?.question || !("bon" in r.question || "reponse" in r.question || "e" in r.question)), "la réponse part avant d'avoir joué");
      await photo(a, "defi-fin"); await a.click("#versClassement"); await a.waitForSelector("text=Les 50 premiers"); assert.equal(await a.locator(".rangs .moi").count(), 1); await photo(a, "classement", true);
      await b.click("#versClassement"); await b.waitForSelector("text=Les 50 premiers"); await large(b, "classement mobile"); await photo(b, "classement-mobile", true);
      await a.click("#versAccueil"); await a.click("#recompense"); await a.waitForSelector("text=Reçue. Total : 10"); await a.waitForSelector("text=Défi du jour terminé"); await photo(a, "jour-fini"); await b.click("#versAccueil"); await b.waitForSelector("#recompense"); await photo(b, "jour-fini-mobile");
      await a.click("#compte"); await a.waitForSelector(".contours"); assert.ok(await a.isDisabled('[data-contour="1"]')); await photo(a, "contours", true); await b.click("#compte"); await b.waitForSelector(".contours"); await large(b, "contours mobile");
    },
  };
  await parcours[quoi](); assert.deepEqual(erreurs, []); console.log(quoi, "ok"); await nav.close();
})().catch((e) => { console.error(quoi, "ÉCHEC", e.message.slice(0, 700)); process.exit(1); });
