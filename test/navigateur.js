// Parcours réels dans un navigateur. Usage : node test/navigateur.js <parcours> [dossier de captures]
// Le serveur doit tourner avec BASE_LOCALE=1 ; adresse dans URL_SITE.
const { chromium } = require("playwright"), assert = require("node:assert"), M = require("../public/moteur.js");
const URL_SITE = process.env.URL_SITE || "http://localhost:3000", [, , quoi, dossier] = process.argv;
(async () => {
  const nav = await chromium.launch(), erreurs = [];
  const ouvre = async (n, l = 1200, h = 900, chemin = "/") => { const p = await (await nav.newContext({ viewport: { width: l, height: h } })).newPage(); p.on("pageerror", (e) => erreurs.push(n + " " + e.message)); await p.goto(URL_SITE + chemin); if (n) await p.fill("#pseudo", n); return p; };
  const photo = (p, nom, tout) => dossier && p.screenshot({ path: `${dossier}/${nom}.png`, fullPage: !!tout });
  const large = async (p, ou) => assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, "déborde : " + ou);
  const q = (p, i) => p.waitForSelector(`text=Question ${i}/20`, { timeout: 9000 });
  const parcours = {
    async solo() {
      const p = await ouvre("Awa"); await photo(p, "accueil", true);
      assert.deepEqual(await p.$$eval(".mosaique button", (l) => l.filter((b) => b.scrollWidth > b.clientWidth).map((b) => b.textContent)), []); await p.click('[data-toutes="0"]'); assert.ok(await p.isDisabled("#jouer"));
      await p.click('[data-cat="sport"]'); await p.click('[data-cat="mus"]'); await p.click('[data-libre="true"]'); await p.click('[data-niveau="3"]');
      await p.click('[data-mode="1"]'); await p.click("#jouer");
      for (let i = 1; i <= 20; i++) {
        await q(p, i); assert.match(await p.textContent(".domaine"), /Sport|Musique/);
        if (i % 3) { await p.fill("#reponse", i % 2 ? "réponse abcd" : "football"); await p.keyboard.press("Enter"); } else await p.click("#passer");
        await p.waitForSelector("#suivante"); if (i === 4) await photo(p, "ecrit"); await p.click("#suivante");
      }
      await p.waitForSelector(".recap"); assert.equal(await p.locator(".recap li").count(), 20); await photo(p, "resultat", true);
      await p.click("#encore"); await q(p, 1);
      await p.click("#menu"); await p.click("#partir"); await p.waitForSelector("#jouer");
      const m = await ouvre("Mia", 360, 780); await large(m, "accueil mobile"); await photo(m, "accueil-mobile", true);
      await m.click('[data-mode="1"]'); await m.click("#jouer"); await q(m, 1); await large(m, "question mobile"); await photo(m, "question-mobile");
      await m.keyboard.press("a"); await m.waitForSelector(".choix.lu");
    },
    async salles() {
      const a = await ouvre("Awa"), b = await ouvre("Léo", 390, 844), c = await ouvre("Inès");
      await a.click('[data-mode="3"]'); await a.click('[data-ouverte="false"]'); await a.click("#jouer");
      const code = await a.textContent(".code"); await a.waitForTimeout(500);
      assert.equal(await b.locator("[data-code]").count(), 0, "une partie fermée ne doit pas être listée");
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
      }
      await b.click("#menu"); await b.click("#partir"); await b.waitForSelector("#jouer");
      await q(a, 5); await a.click("#passer"); await c.click("#passer"); await q(a, 6);
    },
    // manche complète à quatre, en choix multiples
    async quatre() {
      const ps = await Promise.all(["Awa", "Léo", "Inès", "Tom"].map((n) => ouvre(n, 800, 800))), a = ps[0];
      await a.click('[data-mode="4"]'); await a.click("#jouer"); const code = await a.textContent(".code");
      for (const p of ps.slice(1)) { await p.fill("#code", code); await p.click("#rejoindre button"); }
      await a.click("text=Lancer la manche à 4");
      for (let i = 1; i <= 20; i++) { await Promise.all(ps.map((p) => q(p, i))); if (i === 3) await photo(a, "quatre"); await Promise.all(ps.map((p, j) => p.click(`[data-choix="${j}"]`))); }
      await Promise.all(ps.map((p) => p.waitForSelector(".recap", { timeout: 9000 })));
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
  };
  await parcours[quoi](); assert.deepEqual(erreurs, []); console.log(quoi, "ok"); await nav.close();
})().catch((e) => { console.error(quoi, "ÉCHEC", e.message.slice(0, 700)); process.exit(1); });
