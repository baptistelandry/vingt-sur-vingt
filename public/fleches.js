// Mots fléchés : grille à remplir au clavier, avec vérification, lettres dévoilées et reprise plus tard.
const Fleches = ({ $, vue, esc, api, lit, garde, annonce, bip, enJeu, segments, nomVue }) => {
  const FORCES = [null, ["Force 1", "Petite grille, mots courants, définitions directes."], ["Force 2", "Grille moyenne et vocabulaire plus riche."], ["Force 3", "Grande grille, mots rares et définitions moins évidentes."], ["9 × 14", ""] /* retirée : le nom sert encore aux grilles commencées avant */, ["14 × 9", "Grille en largeur, 14 cases sur 9, avec des mots courants."], ["100 × 50", "Grille géante : 5 000 cases et plus de 2 000 mots, à remplir sur plusieurs jours. Elle est gardée à part de vos autres grilles."]];
  const AIDES = 2; // lettres à dévoiler par grille
  const nomForce = (f) => (f > 3 ? FORCES[f][0] : `de force ${f}`), resteAide = () => Math.max(0, AIDES - g.aide.length);
  const texteAide = () => (resteAide() ? `Dévoiler une lettre (${resteAide()})` : "Plus de lettre à dévoiler");
  // flèches : 0 à droite, 1 en bas, 2 à droite puis en bas, 3 en bas puis à droite
  const TRACES = ['<path class="p" d="M4 4l13 6-13 6z"/>', '<path class="p" d="M4 4h12l-6 13z"/>', '<path d="M1 5h10v6"/><path class="p" d="M6 10h10l-5 9z"/>', '<path d="M5 1v10h6"/><path class="p" d="M10 6v10l9-5z"/>'];
  const svg = (s, attr = "") => `<svg viewBox="0 0 20 20" aria-hidden="true" ${attr}>${TRACES[s]}</svg>`;
  let g = null, horloge = 0, ici = 0, sens = 0, enVue = false;
  const etat = () => { const x = lit("fleches", {}); return x && typeof x === "object" ? x : {}; };
  const force = () => { const f = etat().force; return [1, 2, 3, 5, 6].includes(f) ? f : 1; };
  const sauve = (o) => garde("fleches", { ...etat(), ...o });
  // la grille géante a sa propre sauvegarde : une petite grille ne l'efface pas
  const GEANTE = 6, place = (f) => (f === GEANTE ? "flechesGeante" : "flechesPartie");
  const enCours = (geante) => { const x = geante ? lit(place(GEANTE), null) : lit(place(1), null) || etat().partie; return x && x.g && x.s && !x.fini ? x : null; };
  const temps = (s) => (s < 3600 ? `${Math.floor(s / 60)}:` : `${Math.floor(s / 3600)} h ${String(Math.floor(s / 60) % 60).padStart(2, "0")} min `) + String(s % 60).padStart(2, "0");
  const lettres = (x) => [...x.g].filter((c) => c !== "#").length, posees = (x) => x.s.filter(Boolean).length;

  function accueil() {
    arrete(); enJeu(false); nomVue("fleches");
    const f = force(), c = enCours(f === GEANTE), faites = etat().faites || {}, nb = (faites[f] || []).length;
    vue.innerHTML = `<div class="cadre haut">${Minibac.onglets("fleches")}<h1>Mots fléchés</h1><p class="sousTitre">Les définitions sont dans la grille, les flèches disent où écrire. Votre grille est gardée si vous partez.</p>
      <div class="prepare"><section class="panneau">${segments("Difficulté", "force", [1, 2, 3, 5, 6].map((i) => [i, FORCES[i][0]]), f, "grille")}<p class="petit">${FORCES[f][1]}</p>
        ${c ? `<button class="bouton fort" id="flReprendre" type="button">Reprendre ma grille ${nomForce(c.f)}, ${Math.floor((posees(c) / lettres(c)) * 100)} % remplie</button>` : ""}
        ${f === GEANTE ? "" : `<button class="bouton ${c ? "" : "fort"}" id="flJour" type="button">Grille du jour</button>`}<button class="bouton ${c ? "clair" : f === GEANTE ? "fort" : ""}" id="flNouvelle" type="button">Nouvelle grille</button>
        <p class="petit">${nb ? `Grilles ${nomForce(f)} terminées : ${nb}.` : f === GEANTE ? "Plus confortable sur un ordinateur ou une tablette." : "La grille du jour est la même pour tous et change à minuit."}</p></section>
      <div class="panneau"><section class="regles"><h2>Lire les flèches</h2><ul class="flLegende">${[["Le mot s'écrit vers la droite."], ["Le mot s'écrit vers le bas."], ["Le mot commence dans la case de droite et descend."], ["Le mot commence dans la case du dessous et va vers la droite."]].map(([t], i) => `<li><svg class="fleche" viewBox="0 0 20 20" aria-hidden="true">${TRACES[i]}</svg><span>${t}</span></li>`).join("")}</ul><p>On écrit sans accents ni espaces. Touchez deux fois une case pour changer de sens. Un mot juste passe en vert tout seul. Vous pouvez dévoiler deux lettres par grille.</p></section></div></div></div>`;
  }
  async function ouvre(o) {
    const c = enCours(force() === GEANTE);
    if (c && posees(c) > 3 && !o.sur) {
      if (!confirm("Votre grille en cours sera remplacée. Continuer ?")) return;
    }
    try { const x = await api("grille", { f: force(), vues: (etat().faites || {})[force()] || [], ...o }); demarre({ ...x, s: Array(x.g.length).fill(""), aide: [], t: 0 }); }
    catch (e) { annonce(e.message); }
  }
  function demarre(x) {
    g = x; g.cases = {}; g.mots = []; g.de = {}; enVue = true;
    for (const [i, s, d] of g.d) (g.cases[i] ||= []).push(g.mots.push({ ...mot(i, s), s, d, def: i }) - 1);
    g.mots.forEach((m, k) => m.l.forEach((c) => { (g.de[c] ||= {})[m.v] = k; }));
    nomVue("fleches"); enJeu(true); sens = g.mots[0].v; ici = g.mots[0].l[0]; dessine(); retient(); scrollTo(0, 0); choisit(ici, sens);
    clearInterval(horloge); horloge = setInterval(() => { if (!g || g.fini || document.hidden) return; g.t++; if ($("#flTemps")) $("#flTemps").textContent = temps(g.t); if (g.t % 5 === 0) retient(); }, 1000);
  }
  // cases d'un mot à partir de sa case de définition ; v : 1 s'il descend
  function mot(i, s) {
    const v = s === 1 || s === 2 ? 1 : 0, pas = v ? g.l : 1; let c = s === 0 || s === 2 ? i + 1 : i + g.l; const l = [];
    while (c < g.g.length && g.g[c] !== "#" && (v || !l.length || c % g.l)) { l.push(c); c += pas; }
    return { v, l };
  }
  const retient = () => garde(place(g.f), { f: g.f, n: g.n, jour: g.jour, l: g.l, h: g.h, g: g.g, d: g.d, s: g.s, aide: g.aide, t: g.t, fini: g.fini });
  function arrete() { if (g && !g.fini) retient(); clearInterval(horloge); g = null; enVue = false; }

  // taille des cases de la grille géante, de la vue d'ensemble à la lecture confortable
  const TAILLES = [14, 22, 32, 46, 58, 72], zoom = () => (TAILLES.includes(etat().zoom) ? etat().zoom : 58);
  function agrandit(n) {
    const k = TAILLES.indexOf(zoom()) + n; if (!TAILLES[k]) return;
    sauve({ zoom: TAILLES[k] }); $(".fl").style.setProperty("--t", TAILLES[k] + "px"); ajuste(); choisit(ici, sens); caseDe(ici).scrollIntoView({ block: "center", inline: "center" });
    $("#flMoins").disabled = !k; $("#flPlus").disabled = k === TAILLES.length - 1;
  }
  function dessine() {
    const fl = {}; // flèches dessinées dans la case où commence le mot
    for (const m of g.mots) (fl[m.l[0]] ||= []).push(m);
    const ou = (m) => { const deux = g.cases[m.def].length > 1; return m.s === 0 || m.s === 2 ? `left:0;top:${deux ? 14 : 40}%` : "top:0;left:40%"; };
    vue.innerHTML = `<div class="fl ${g.l < 10 ? "entiere" : g.f === GEANTE ? "geante" : ""}" style="--n:${g.l}${g.f === GEANTE ? `;--t:${zoom()}px` : ""}"><div class="flBarre"><b id="flDef" aria-live="polite"></b><time id="flTemps">${temps(g.t)}</time></div>
      <div class="flCadre"><div class="flGrille ${g.fini ? "fini" : ""}" style="grid-template-columns:repeat(${g.l},var(--t))">${[...g.g].map((c, i) => c === "#"
        ? `<div class="def">${(g.cases[i] || []).map((k) => `<button type="button" tabindex="-1" data-def="${k}" lang="fr">${esc(g.mots[k].d)}</button>`).join("")}</div>`
        : `<div class="l ${g.aide.includes(i) ? "aide" : ""}" data-case="${i}">${(fl[i] || []).map((m) => svg(m.s, `style="${ou(m)}"`)).join("")}<span>${g.s[i]}</span></div>`).join("")}<input id="flSaisie" value=" " autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" inputmode="text" enterkeyhint="next"></div></div>
      <div id="flFin"></div>
      <div class="flActions"><button class="bouton" id="flVerifier" type="button">Vérifier</button><button class="bouton clair" id="flLettre" type="button" ${resteAide() ? "" : "disabled"}>${texteAide()}</button>${g.f === GEANTE ? '<button class="bouton clair" id="flMoins" type="button">Réduire</button><button class="bouton clair" id="flPlus" type="button">Agrandir</button>' : ""}<button class="bouton clair" id="flQuitter" type="button">Quitter la grille</button></div></div>`;
    g.mots.filter(juste).forEach(valide); ajuste(); if (g.fini) montreFin();
  }
  // réduit le texte des définitions jusqu'à ce qu'il tienne dans sa case
  function ajuste() {
    // mesures puis écritures groupées : la grille géante a plus de mille cases de définitions
    const t = $(".flGrille .l")?.offsetWidth || 60; let l = [...document.querySelectorAll(".flGrille .def button")];
    if (t < 30) return; // vue d'ensemble : le texte est masqué, la barre du haut l'affiche
    for (let k = 0.185; l.length && k > 0.09; k -= 0.006) { const px = (k * t).toFixed(2) + "px"; for (const b of l) b.style.fontSize = px; l = l.filter((b) => b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1); }
  }
  const caseDe = (i) => document.querySelector(`[data-case="${i}"]`);
  const actuel = () => g.mots[g.de[ici]?.[sens]];
  function choisit(i, v, clavier = true) {
    if (!g.de[i]) return;
    ici = i; sens = g.de[i][v] !== undefined ? v : 1 - v;
    const m = actuel(), x = $("#flSaisie"), c = caseDe(i);
    document.querySelectorAll(".flGrille .mot,.flGrille .ici,.flGrille .choisi").forEach((z) => z.classList.remove("mot", "ici", "choisi"));
    m.l.forEach((k) => caseDe(k).classList.add("mot")); c.classList.add("ici");
    document.querySelector(`[data-def="${g.mots.indexOf(m)}"]`)?.classList.add("choisi");
    $("#flDef").innerHTML = `${esc(m.d)}<small>${m.l.length} lettres, ${m.v ? "vers le bas" : "vers la droite"}</small>`;
    x.style.left = c.offsetLeft + "px"; x.style.top = c.offsetTop + "px"; x.setAttribute("aria-label", `${m.d}, ${m.l.length} lettres, lettre ${m.l.indexOf(i) + 1}`);
    if (clavier && !g.fini) x.focus({ preventScroll: true });
    c.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  // un mot entièrement juste est validé tout seul : il passe en vert et ne peut plus être effacé
  const juste = (m) => m.l.every((c) => g.s[c] === g.g[c]);
  const verrou = (i) => g.aide.includes(i) || Object.values(g.de[i]).some((k) => juste(g.mots[k]));
  function valide(m) {
    m.l.forEach((c) => caseDe(c).classList.add("bon"));
    document.querySelector(`[data-def="${g.mots.indexOf(m)}"]`)?.classList.add("trouve");
  }
  function ecrit(i, lettre, aide) {
    if (g.fini) return;
    if (verrou(i) && !aide) return;
    const avant = verrou(i);
    g.s[i] = lettre; const c = caseDe(i); c.querySelector("span").textContent = lettre; c.classList.remove("non");
    if (aide && !g.aide.includes(i)) { g.aide.push(i); c.classList.add("aide"); }
    const trouves = lettre ? Object.values(g.de[i]).map((k) => g.mots[k]).filter(juste) : [];
    trouves.forEach(valide); if (trouves.length && !avant && !aide) bip(660, 880);
    retient();
    if (lettre && posees(g) === lettres(g)) { const f = fautes(); if (!f.length) gagne(); else annonce(`Grille pleine, mais ${f.length} lettre${f.length > 1 ? "s sont fausses" : " est fausse"}.`); }
  }
  const fautes = () => g.s.map((x, i) => (x && x !== g.g[i] ? i : -1)).filter((i) => i >= 0);
  const avance = (n) => { const l = actuel().l, k = l.indexOf(ici) + n; if (l[k] !== undefined) choisit(l[k], sens); };
  function gagne() {
    g.fini = true; const e = etat(), f = { ...(e.faites || {}) }; f[g.f] = [...new Set([...(f[g.f] || []), g.n])]; sauve({ faites: f }); retient();
    $(".flGrille").classList.add("fini"); $("#flSaisie").blur(); bip(523, 659, 784, 1047); montreFin();
  }
  function montreFin() {
    $("#flFin").innerHTML = `<section class="flFin" role="status"><h2>Grille terminée</h2><p>Grille ${nomForce(g.f)}, en ${temps(g.t)}${g.aide.length ? `, avec ${g.aide.length} lettre${g.aide.length > 1 ? "s dévoilées" : " dévoilée"}` : ", sans aucune aide"}.</p><div class="rang"><button class="bouton fort" id="flEncore" type="button">Nouvelle grille</button><button class="bouton clair" id="flQuitter2" type="button">Menu principal</button></div></section>`;
    document.querySelector(".flActions").hidden = true; $("#flFin").scrollIntoView({ block: "nearest" });
  }
  document.addEventListener("keydown", (x) => {
    if (x.target.id !== "flSaisie" || !g || x.ctrlKey || x.metaKey || x.altKey) return;
    const pas = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: g.l, ArrowUp: -g.l }[x.key];
    if (pas) { x.preventDefault(); const v = Math.abs(pas) === 1 ? 0 : 1; let c = ici + pas; while (c >= 0 && c < g.g.length && (v || Math.floor(c / g.l) === Math.floor(ici / g.l)) && !g.de[c]) c += pas; if (g.de[c] && (v || Math.floor(c / g.l) === Math.floor(ici / g.l))) choisit(c, v); }
    else if (x.key === " ") { x.preventDefault(); choisit(ici, 1 - sens); }
    else if (x.key === "Enter") { x.preventDefault(); const m = g.mots[(g.mots.indexOf(actuel()) + 1) % g.mots.length]; choisit(m.l.find((c) => !g.s[c]) ?? m.l[0], m.v); }
  });
  // la case de saisie garde toujours une espace : si elle disparaît, c'est la touche Effacer (utile sur téléphone)
  document.addEventListener("input", (x) => {
    if (x.target.id !== "flSaisie" || !g) return;
    const v = x.target.value; x.target.value = " ";
    if (!v) { if (g.s[ici] && !verrou(ici)) ecrit(ici, ""); else { avance(-1); ecrit(ici, ""); } return; }
    const l = v.normalize("NFD").replace(/[^a-z]/gi, "").slice(-1).toUpperCase();
    if (l) { ecrit(ici, l); if (g && !g.fini) avance(1); }
  });
  document.addEventListener("click", (x) => { const c = x.target.closest?.("[data-case]"); if (c && g) { const i = +c.dataset.case; choisit(i, i === ici ? 1 - sens : sens); } });
  addEventListener("resize", () => { if (g && enVue && $(".flGrille")) { ajuste(); choisit(ici, sens, false); } });
  addEventListener("pagehide", () => { if (g && !g.fini) retient(); });
  function clic(b) {
    if (b.dataset.force) { sauve({ force: +b.dataset.force }); accueil(); return true; }
    if (b.dataset.def) { const m = g.mots[+b.dataset.def]; choisit(m.l.find((c) => !g.s[c]) ?? m.l[0], m.v); return true; }
    const f = { ongletFleches: accueil, flJour: () => ouvre({ jour: true }), flNouvelle: () => ouvre({}), flEncore: () => ouvre({ sur: true }), flReprendre: () => demarre(enCours(force() === GEANTE)), flMoins: () => agrandit(-1), flPlus: () => agrandit(1), flQuitter: accueil, flQuitter2: accueil,
      flVerifier: () => { const l = fautes(); l.forEach((i) => caseDe(i).classList.add("non")); annonce(l.length ? `${l.length} lettre${l.length > 1 ? "s fausses, barrées" : " fausse, barrée"} en rouge.` : "Aucune erreur pour l'instant."); choisit(ici, sens); },
      flLettre: () => {
        if (!resteAide()) return;
        if (g.s[ici] === g.g[ici]) { annonce("Cette lettre est déjà juste. Choisissez une autre case."); return choisit(ici, sens); }
        ecrit(ici, g.g[ici], true); b.textContent = texteAide(); b.disabled = !resteAide(); if (!g.fini) avance(1);
      } }[b.id];
    if (f) f();
    return !!f;
  }
  return { accueil, clic, actif: () => !!g };
};
