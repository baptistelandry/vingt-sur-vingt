// Écrans du mini-bac. Le serveur arbitre ; ici on affiche et on envoie.
const Minibac = ({ $, vue, esc, pastille, moi, garde, profil, annonce, bip, enJeu, segments, visibilite, identite, rejoindre, nomVue, apresEtat, apresEntree, amis, retour }) => {
  const { COLONNES, THEMES, TITRES, MINT, MAXT, libre, MAX, LETTRES, TEMPS, bonneLettre } = ReglesBac;
  let e = null, code = null, ecran = "", fin = 0, envoi = 0, attendu = false, horloge = 0;
  // lettres eues récemment sur cet appareil : le serveur évite de les retirer
  const vues = () => (Array.isArray(moi.lettresVues) ? moi.lettresVues : []);
  const dis = (a, m = {}) => Reseau.envoie({ t: "bac", a, ...m });
  const reglages = () => ({ lettres: LETTRES.includes(moi.lettres) ? moi.lettres : 5, temps: TEMPS.includes(moi.temps) ? moi.temps : 180, ouverte: moi.ouverte, ...(Array.isArray(moi.themes) && { themes: moi.themes }) });
  const choix = (r) => segments("Nombre de lettres", "lettres", LETTRES.map((n) => [n, n]), r.lettres) + segments("Temps maximum par lettre", "temps", TEMPS.map((t) => [t, `${t / 60} min`]), r.temps) + visibilite(r.ouverte);
  const CLASSIQUES = COLONNES.map(([c]) => c), titres = () => e.themes.map((t) => TITRES[t]), avecPhrases = () => e.themes.some(libre);
  // la liste où l'hôte coche les thèmes de la partie
  const themes = () => `<fieldset class="themes"><legend>Thèmes de la partie</legend><p class="petit" role="status">${e.themes.length < MINT ? `Choisissez au moins ${MINT} thèmes (${e.themes.length} pour l'instant).` : `${pl(e.themes.length, "thème")} sur ${MAXT} au plus.`}</p>
    <div class="rang"><button class="bouton clair" id="thClassiques" type="button">Classiques</button><button class="bouton clair" id="thHasard" type="button">Au hasard</button><button class="bouton clair" id="thVide" type="button" ${e.themes.length ? "" : "disabled"}>Tout décocher</button></div>
    <div class="listeThemes" id="listeThemes">${THEMES.map(([c, t]) => `<button type="button" id="th-${c}" data-theme="${c}" aria-pressed="${e.themes.includes(c)}">${esc(t)}</button>`).join("")}</div></fieldset>`;
  const hasard = () => { const l = THEMES.map(([c]) => c); for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l.slice(0, 9); };
  const regles = `<section class="regles"><h2>Comment jouer</h2><p>Une lettre est tirée. Trouvez une réponse qui commence par cette lettre pour chaque thème : un mot, ou une phrase pour les thèmes à imaginer.</p><p>Dès qu'un joueur a tout rempli, le jeu s'arrête pour tous et les réponses s'affichent.</p>
    <p>L'hôte choisit les thèmes avant de lancer : de ${MINT} à ${MAXT}, parmi ${THEMES.length}.</p>
    <ul class="liste"><li><span>Réponse juste que personne d'autre n'a donnée</span><b>2 points</b></li><li><span>Même réponse qu'un autre joueur, même mal écrite</span><b>1 point</b></li><li><span>Réponse fausse ou vide</span><b>0 point</b></li></ul></section>`;
  const moiJ = () => e.js.find((j) => j.id === e.moi), nom = (id) => e.js.find((j) => j.id === id)?.n || "Un joueur";
  const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, p = (j) => pastille(j.av, j.n, j.ph, j.cd);

  function accueil(erreur = "") {
    enJeu(false); nomVue("bac");
    vue.innerHTML = `<div class="cadre haut">${Minibac.onglets("bac")}<h1>Mini-bac</h1><p class="sousTitre">Une lettre, les thèmes que vous choisissez, de deux à dix joueurs. Le premier qui finit arrête tout le monde.</p>
      <div class="prepare"><section class="panneau">${identite()}${choix(reglages())}<button class="bouton fort" id="bacCreer" type="button">Créer une partie</button><p class="erreur" id="erreur" role="alert">${esc(erreur)}</p></section><div class="panneau">${regles}</div></div></div>
      <div class="cadre deux">${rejoindre}<section><h2>Parties ouvertes</h2><ul class="liste" id="ouvertes"><li>Connexion en cours…</li></ul></section></div>`;
    apresEntree();
  }
  async function ouvre(a, m) {
    if (!moi.n) { $("#erreur").textContent = "Choisissez d'abord un pseudo."; $("#pseudo")?.focus(); return; }
    if (attendu) return;
    attendu = true;
    try { await Reseau.bac(recoit, () => (code ? { a: "entre", code, ...profil(), vues: vues() } : null)); dis(a, { ...m, ...profil(), vues: vues() }); }
    catch { attendu = false; annonce("Serveur injoignable. Réessayez dans un instant."); }
  }
  function recoit(m) {
    if (m.erreur) {
      const perdue = code && !attendu; attendu = false; annonce(m.erreur);
      if (perdue && /^Aucune partie/.test(m.erreur)) return sort(), accueil("La partie s'est terminée car le serveur a redémarré.");
      if ($("#erreur")) $("#erreur").textContent = m.erreur;
      return;
    }
    if (!attendu && m.e?.code !== code) return; // partie déjà quittée
    attendu = false; const avant = e; e = m.e; code = e.code; fin = performance.now() + e.reste;
    if (e.phase === "lettre" && e.lettre && vues().at(-1) !== e.lettre) { moi.lettresVues = [...vues().filter((l) => l !== e.lettre), e.lettre].slice(-14); garde("moi", moi); }
    if (e.hote === e.moi && e.phase === "attente" && String(moi.themes) !== String(e.themes)) { moi.themes = e.themes; garde("moi", moi); } // retrouvés à la prochaine partie
    affiche(avant); apresEtat();
  }
  function sort() { if (code) dis("sort"); code = null; e = null; ecran = ""; attendu = false; clearInterval(horloge); clearTimeout(envoi); envoi = 0; document.body.classList.remove("bacJeu"); }

  /* ---------- affichage ---------- */
  function affiche(avant) {
    const cle = `${e.phase === "arret" ? "jeu" : e.phase}/${e.i}/${moiJ()?.joue}`, neuf = cle !== ecran || !$("#bacEcran");
    if (neuf) { ecran = cle; nomVue("bacPartie"); scrollTo(0, 0); clearInterval(horloge); if (e.phase !== "attente" && e.phase !== "fin") horloge = setInterval(tic, 200); }
    const joue = !["attente", "fin"].includes(e.phase); enJeu(joue);
    document.body.classList.toggle("bacJeu", e.phase === "jeu");
    if (["lettre", "jeu", "arret"].includes(e.phase)) {
      if (neuf) (e.phase === "lettre" ? tirage : moiJ()?.joue ? feuille : patience)();
      if (e.phase === "arret" && avant?.phase === "jeu") gele();
      suivi();
    } else remplace(e.phase === "attente" ? attente() : e.phase === "correction" ? correction() : resultats(), neuf);
    if (e.phase === "attente" && neuf) amis();
    if (neuf && e.phase === "correction") bip(784, 523);
    if (neuf && e.phase === "fin") bip(523, 659, 784, 1047);
    tic();
  }
  // redessine sans perdre le bouton sélectionné au clavier
  function remplace(html, neuf) {
    if (!neuf && remplace.h === html) return;
    const f = document.activeElement, sel = f?.dataset?.conteste ? `[data-conteste="${f.dataset.conteste}"]` : f?.id && vue.contains(f) ? "#" + f.id : null, inviter = $("#inviter")?.innerHTML, defile = $("#listeThemes")?.scrollTop;
    remplace.h = html; vue.innerHTML = `<div id="bacEcran">${html}</div>`;
    if (!neuf && inviter && $("#inviter")) $("#inviter").innerHTML = inviter;
    if (defile && $("#listeThemes")) $("#listeThemes").scrollTop = defile;
    if (sel && !neuf) $(sel)?.focus({ preventScroll: true });
  }
  function tic() {
    if (!e) return;
    const r = Math.max(0, fin - performance.now()), s = Math.ceil(r / 1000), z = $("#bacTemps");
    if (!z) return;
    const t = e.phase === "correction" ? (e.pauses.length ? "En pause." : `Suite dans ${s} s.`) : e.phase === "arret" ? "Terminé" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    if (z.textContent !== t) z.textContent = t;
    z.classList.toggle("fin", e.phase === "jeu" && s <= 20);
  }
  function attente() {
    const hote = e.hote === e.moi, n = e.js.length;
    return `<section class="scene"><div class="titre"><p>Mini-bac, ${e.ouverte ? "partie ouverte" : "partie fermée"}, code</p><div class="code">${esc(e.code)}</div><p>${e.ouverte ? "Tout le monde peut entrer depuis l'accueil, ou avec ce code." : "Seules les personnes qui ont ce code ou le lien peuvent entrer."}</p></div></section>
    <div class="cadre foules"><h2>${pl(n, "joueur")} sur ${MAX}</h2><ul class="jetons">${e.js.map((j) => `<li class="${j.id === e.moi ? "moi" : ""} ${j.la ? "" : "parti"}">${p(j)}<span>${esc(j.n)}${j.id === e.hote ? "<small>Hôte</small>" : ""}</span></li>`).join("")}</ul></div>
    <div class="cadre salle">${hote ? `<section>${themes()}${choix(e)}</section>` : `<section><h2>${e.lettres} lettres, ${e.temps / 60} minutes au plus par lettre</h2><p><b>${pl(e.themes.length, "thème")}</b> choisis par l'hôte :</p><ul class="listeThemes lus">${titres().map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>`}${regles}
    <section class="actions">${hote ? `<button class="bouton fort" id="bacLancer" type="button" ${n > 1 && e.themes.length >= MINT ? "" : "disabled"}>${e.themes.length < MINT ? "Choisissez vos thèmes" : n > 1 ? `Lancer la partie à ${n}` : "En attente d'un adversaire"}</button>` : "<p><b>L'hôte règle la partie et la lance.</b></p>"}
    <div class="rang"><button class="bouton clair" id="copierLien" type="button">Copier le lien d'invitation</button><button class="bouton clair" id="copier" type="button">Copier le code</button><button class="bouton clair" id="quitter" type="button">Quitter la partie</button></div><div id="inviter"></div></section></div>`;
  }
  function tirage() { remplace(`<div class="cadre etroit tirage" role="status"><p>Lettre ${e.i} sur ${e.lettres}</p><div class="lettre">${e.lettre}</div><p>${moiJ()?.joue ? "Préparez-vous." : "Vous jouerez à la prochaine lettre."}</p></div>`, true); bip(440); }
  function patience() { remplace(`<div class="cadre etroit tirage" role="status"><p>Lettre ${e.i} sur ${e.lettres}</p><div class="lettre">${e.lettre}</div><p>La lettre est en cours. Vous jouerez à la prochaine.</p><b id="bacTemps"></b></div><div class="cadre" id="bacSuivi"></div>`, true); }
  function feuille() {
    remplace(`<div class="bacTete"><div class="cadre"><span class="lettre">${e.lettre}</span><span>Lettre ${e.i} sur ${e.lettres}<small>${avecPhrases() ? "Une réponse par thème" : "Un mot par catégorie"}</small></span><b id="bacTemps"></b></div></div>
      <div class="cadre bacFeuille"><form id="bacForm" novalidate><div class="champs ${avecPhrases() ? "longs" : ""}">${e.themes.map((c, i) => `<label class="champ"><span>${esc(TITRES[c])}</span><input data-bac="${i}" maxlength="${libre(c) ? 90 : 40}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="${libre(c) ? "sentences" : "words"}" enterkeyhint="${i === e.themes.length - 1 ? "done" : "next"}" value="${esc(e.brouillon?.[i] || "")}"><small></small></label>`).join("")}</div>
      <p class="erreur" id="bacManque" role="alert"></p><button class="bouton fort" id="bacFini">J'ai fini</button></form><div id="bacSuivi"></div></div>`, true);
    if (e.phase === "arret") return gele();
    $("[data-bac]").focus({ preventScroll: true }); bip(880);
  }
  // où en sont les autres, sans montrer leurs réponses
  function suivi() {
    const z = $("#bacSuivi"); if (!z) return;
    const h = `<ul class="jetons">${e.js.filter((j) => j.joue).map((j) => `<li class="${j.id === e.moi ? "moi" : ""} ${j.la ? "" : "parti"}">${p(j)}<span>${esc(j.n)}<small>${j.la ? `${j.nb}/${e.themes.length}` : "Déconnecté"}</small></span></li>`).join("")}</ul>`;
    if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; }
  }
  const valeurs = () => [...document.querySelectorAll("[data-bac]")].map((x) => x.value);
  function gele() {
    clearTimeout(envoi); envoi = 0;
    if (!$("#bacForm")) return;
    dis("ecrit", { rep: valeurs() });
    document.querySelectorAll("[data-bac],#bacFini").forEach((x) => (x.disabled = true));
    $("#bacFini").textContent = e.fini === e.moi ? "Vous avez fini" : e.fini ? `${nom(e.fini)} a fini` : "Temps écoulé";
  }
  function ecrit(x) {
    $("#bacManque").textContent = "";
    envoi ||= setTimeout(() => { envoi = 0; if (e?.phase === "jeu") dis("ecrit", { rep: valeurs() }); }, 350);
    verifie(x, false);
  }
  function verifie(x, montre) {
    const ok = !x.value.trim() || bonneLettre(e.themes[+x.dataset.bac], x.value, e.lettre), z = x.nextElementSibling;
    if (ok) z.textContent = ""; else if (montre) z.textContent = `Doit commencer par ${e.lettre}`;
    x.setAttribute("aria-invalid", !ok && (montre || !!z.textContent));
  }
  function finit() {
    const l = [...document.querySelectorAll("[data-bac]")], manque = l.filter((x, i) => !bonneLettre(e.themes[i], x.value, e.lettre));
    l.forEach((x) => verifie(x, true));
    if (!manque.length) return dis("fini", { rep: valeurs() });
    // la touche Entrée passe à la case suivante à remplir
    const ici = l.indexOf(document.activeElement); (manque.find((x) => l.indexOf(x) > ici) || manque[0]).focus();
    $("#bacManque").textContent = ici < 0 ? `Il manque : ${avecPhrases() ? pl(manque.length, "réponse") : manque.map((x) => TITRES[e.themes[+x.dataset.bac]].toLowerCase()).join(", ")}.` : "";
  }
  const ETAT = { vide: "Pas de réponse", lettre: "Mauvaise lettre", hors: "Pas dans cette catégorie", refus: "Refusée par les joueurs", connu: "", libre: "" };
  function correction() {
    const js = e.js.filter((j) => e.rep[j.id]), je = e.rep[e.moi], pts = (id) => e.rep[id].reduce((t, x) => t + x.p, 0), [n, tot] = e.prets;
    const ligne = (j, c) => {
      const x = e.rep[j.id][c], q = x.contre.includes(e.moi), peut = je && j.id !== e.moi && ["libre", "connu", "refus"].includes(x.e);
      return `<li class="p${x.p}"><span class="mot"><small>${esc(j.n)}</small><b>${esc(x.v) || "–"}</b>${ETAT[x.e] ? `<small>${ETAT[x.e]}</small>` : ""}${x.contre.length && x.e !== "refus" ? `<small>Contestée par ${pl(x.contre.length, "joueur")}</small>` : ""}</span>${peut ? `<button class="lien" type="button" data-conteste="${j.id}/${c}" aria-pressed="${q}" aria-label="${q ? "Ne plus contester" : "Contester"} ${esc(x.v)}">${q ? "Annuler" : "Contester"}</button>` : ""}<strong aria-label="${pl(x.p, "point")}">${x.p}</strong></li>`;
    };
    const texte = e.pret ? `${n}/${tot} prêts` : `${e.i < e.lettres ? "Lettre suivante" : "Résultat final"}${n ? ` (${n}/${tot} prêts)` : ""}`;
    return `<div class="cadre haut correction"><div class="corrTete"><span class="lettre">${e.lettre}</span><div><h1>${e.fini ? `${e.fini === e.moi ? "Vous avez" : `${esc(nom(e.fini))} a`} fini en premier` : "Temps écoulé"}</h1><p>Lettre ${e.i} sur ${e.lettres}. <span id="bacTemps"></span>${e.pauses.length ? ` Demandée par ${e.pauses.map((id) => (id === e.moi ? "vous" : esc(nom(id)))).join(", ")}.` : ""}</p></div>${je ? `<div class="rang">${e.pret ? "" : `<button class="bouton clair" id="bacPause" type="button">${e.pauses.includes(e.moi) ? "Reprendre" : "Pause"}</button>`}<button class="bouton fort" id="bacPret" type="button" ${e.pret ? "disabled" : ""}>${texte}</button></div>` : ""}</div>
      <ol class="tete3">${[...js].sort((a, b) => b.total - a.total).map((j) => `<li class="${j.id === e.moi ? "moi" : ""} ${j.la ? "" : "parti"}">${p(j)}<span><b>${esc(j.n)}</b><small>+${pts(j.id)}, total ${j.total}</small></span></li>`).join("")}</ol>
      <p class="petit">Une réponse vous paraît fausse ? Contestez-la : elle vaut 0 si plus de la moitié des autres joueurs la contestent.</p>
      <div class="categories">${titres().map((t, c) => `<section><h2>${esc(t)}</h2><ul>${js.map((j) => ligne(j, c)).join("")}</ul></section>`).join("")}</div></div>`;
  }
  const rang = (n) => (n === 1 ? "1er" : n + "e");
  function resultats() {
    const js = e.js.filter((j) => e.feuilles.some((f) => f.rep[j.id])).sort((a, b) => b.total - a.total), max = js[0]?.total || 0, g = js.filter((j) => j.total === max);
    const titre = g.length > 1 ? "Égalité" : g[0].id === e.moi ? "Vous gagnez la partie" : `${g[0].n} gagne la partie`;
    // la feuille classique : une ligne par lettre, le total au bout
    const table = (j) => `<section><h3>${esc(j.n)}</h3><div class="feuille" tabindex="0" role="region" aria-label="Feuille de ${esc(j.n)}"><table style="min-width:${e.themes.length * (avecPhrases() ? 150 : 108) + 120}px"><thead><tr><th scope="col">Lettre</th>${titres().map((t) => `<th scope="col">${esc(t)}</th>`).join("")}<th scope="col">Total</th></tr></thead><tbody>${e.feuilles.filter((f) => f.rep[j.id]).map((f) => `<tr><th scope="row">${f.lettre}</th>${f.rep[j.id].map((x) => `<td class="p${x.p}">${esc(x.v) || "–"} <b>${x.p}</b></td>`).join("")}<td class="tot">${f.rep[j.id].reduce((t, x) => t + x.p, 0)}</td></tr>`).join("")}</tbody><tfoot><tr><th scope="row" colspan="${e.themes.length + 1}">Total</th><td class="tot">${j.total}</td></tr></tfoot></table></div></section>`;
    return `<section class="scene"><div class="titre"><h1>${esc(titre)}</h1><p>${pl(max, "point")} en ${pl(e.feuilles.length, "lettre")}.</p></div></section><div class="cadre bacFin"><ol class="rangs">${js.map((j) => `<li class="${j.id === e.moi ? "moi" : ""}"><span class="r">${rang(1 + js.findIndex((x) => x.total === j.total))}</span>${p(j)}<b>${esc(j.n)}</b><small></small><strong>${j.total}</strong></li>`).join("")}</ol>
      <div class="rang">${e.hote === e.moi ? '<button class="bouton fort" id="bacEncore" type="button">Nouvelle partie</button>' : "<p>L'hôte peut lancer une nouvelle partie.</p>"}<button class="bouton clair" id="quitter" type="button">Quitter la partie</button></div>
      <h2>Les feuilles de tous les joueurs</h2>${[...js].sort((a, b) => (b.id === e.moi) - (a.id === e.moi)).map(table).join("")}</div>`;
  }

  /* ---------- commandes : renvoie vrai si l'action concerne le mini-bac ---------- */
  function regle(o) { if (e) dis("regle", o); else { Object.assign(moi, o); garde("moi", moi); accueil(); } }
  function clic(b) {
    const d = b.dataset;
    if (d.lettres) return regle({ lettres: +d.lettres }), true;
    if (d.temps) return regle({ temps: +d.temps }), true;
    if (d.ouverte && ($("#bacCreer") || e)) return regle({ ouverte: d.ouverte === "true" }), true;
    if (d.theme) { if (e.themes.length >= MAXT && !e.themes.includes(d.theme)) annonce(`${MAXT} thèmes au plus. Décochez-en un d'abord.`); else dis("theme", { id: d.theme }); return true; }
    if (d.conteste) { const [id, c] = d.conteste.split("/"); return dis("conteste", { id, c: +c }), true; }
    const f = { bacCreer: () => ouvre("cree", reglages()), bacLancer: () => dis("lancer"), bacPret: () => dis("pret"), bacPause: () => dis("pause"), bacEncore: () => dis("encore"), ongletBac: () => accueil(), thClassiques: () => dis("regle", { themes: CLASSIQUES }), thHasard: () => dis("regle", { themes: hasard() }), thVide: () => dis("regle", { themes: [] }) }[b.id];
    if (f) f();
    return !!f;
  }
  document.addEventListener("input", (x) => { if (x.target.dataset.bac && e) ecrit(x.target); });
  document.addEventListener("focusout", (x) => { if (x.target.dataset?.bac && e?.phase === "jeu") verifie(x.target, true); });
  return { accueil, clic, finit, sort, entre: (c) => ouvre("entre", { code: c }), code: () => code, actif: () => !!code || attendu, enCours: () => !!e && !["attente", "fin"].includes(e.phase),
    ouverte: () => (e && e.hote === e.moi && e.ouverte && e.phase === "attente" ? { j: "bac", c: e.code, n: moi.n, l: e.lettres, k: e.js.length, m: MAX } : null) };
};
Minibac.onglets = (actif) => `<nav class="modes jeux" aria-label="Choix du jeu">${[["Quiz", "Quiz"], ["Enigmes", "Énigmes"], ["Fleches", "Mots fléchés"], ["Bac", "Mini-bac"]].map(([k, t]) => `<button type="button" id="onglet${k}" aria-pressed="${k.toLowerCase() === actif}">${t}</button>`).join("")}</nav>`;
