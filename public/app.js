{
const $ = (s) => document.querySelector(s), vue = $("#vue");
const esc = (s) => String(s).replace(/« /g, "«\u00a0").replace(/ ([»:?;!%])/g, "\u00a0$1").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// texte affiché : exposants et indices en vraie typographie
const txt = (s) => esc(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (x) => `<sup>${[...x].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹⁻".indexOf(c)).map((i) => (i > 9 ? "−" : i)).join("")}</sup>`).replace(/[₀-₉]+/g, (x) => `<sub>${[...x].map((c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c)).join("")}</sub>`);
const lit = (k, d) => { try { return JSON.parse(localStorage.getItem("vsv-" + k)) ?? d; } catch { return d; } };
const garde = (k, v) => { try { localStorage.setItem("vsv-" + k, JSON.stringify(v)); } catch {} };
const { ENIGMES, taille, NIVEAUX, NB, DOMAINES, points, LIGUES, CADRES } = Regles;
const COULEURS = ["Rouge", "Bleu", "Vert", "Violet", "Ocre", "Gris"];
const PHOTO = /^[\w-]{20}$/;
const pastille = (av, n, ph, cd) => `<span class="pastille c${av}${cd > 0 ? ` k${+cd | 0}` : ""}" aria-hidden="true">${PHOTO.test(ph || "") ? `<img src="/photo/${ph}.jpg" alt="" width="256" height="256">` : esc([...(n || "?")][0].toUpperCase())}</span>`;
const MODES = [["0", "Entraînement"], ["1", "Solo"], ["2", "1 v 1"], ["3", "1 v 1 v 1"], ["4", "4 joueurs"], ["5", "5 joueurs et +"]];
const MIN_FOULE = 5, MAX_FOULE = 100;
const CLES = Object.keys(DOMAINES);

const moi = lit("moi", { n: "", av: Math.floor(Math.random() * 6), niveau: 1, mode: 1, foule: 10, cats: CLES, libre: false, ouverte: true });
// empreintes des questions déjà vues ; l'ancienne liste, en toutes lettres, est convertie une fois
const vues = new Set(lit("vues2", null) || lit("vues", []).map((k) => Regles.empreinte(String(k))));
garde("vues2", [...vues]); try { localStorage.removeItem("vsv-vues"); } catch {}
// anciens records sur 150 points par question, ramenés une fois au nouveau barème sur 100
const records = lit("records2", null) || Object.fromEntries(Object.entries(lit("records", {})).map(([k, r]) => [k, { ...r, p: Math.round((r.p * 2) / 3) }]));
garde("records2", records);
// la vitesse compte davantage depuis le barème 3 : les records repartent de zéro
if (lit("bareme", 2) < 3) { for (const k in records) delete records[k]; garde("records2", records); garde("bareme", 3); }
let son = lit("son", true);
let salle = null;    // { room, code, hote, pairs, ma, cap, pret, fait }
let hall = null;     // salon commun qui liste les parties ouvertes
let partie = null;   // manche en cours
let etat = { comptes: false, moi: null }; // compte connecté
let horloge = 0, jetonEntree = 0;

/* ---------- sons ---------- */
let ctx;
function bip(...notes) {
  if (!son) return;
  try {
    ctx ||= new AudioContext();
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.11;
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch {}
}
const majSon = () => { $("#son").textContent = son ? "Son activé" : "Son coupé"; $("#son").setAttribute("aria-pressed", son); };
$("#son").onclick = () => { son = !son; garde("son", son); majSon(); };
let finAnnonce;
const annonce = (t) => { $("#annonce").textContent = t; clearTimeout(finAnnonce); finAnnonce = setTimeout(() => ($("#annonce").textContent = ""), 4500); };

/* ---------- plateau ---------- */
const pupitre = (p, tag = "div", attr = "") => `<${tag} ${attr} class="pupitre ${p.vide ? "vide" : ""} ${p.moi ? "moi" : ""} ${p.parti ? "parti" : ""} ${p.humeur || ""}"><div class="boite">${pastille(p.av || 0, p.vide ? "" : p.n, p.ph, p.cd)}<b>${esc(p.n)}</b>${p.score === null ? "" : `<span class="gros">${esc(p.score)}</span>`}<small>${esc(p.note || "")}</small>${p.dit ? `<q title="${esc(p.dit)}">${txt(p.dit)}</q>` : ""}</div></${tag}>`;
const scene = (titre, ps, compact) => `<section class="scene ${compact ? "compact" : ""}">${titre ? `<div class="titre">${titre}</div>` : ""}${ps.length ? `<div class="pupitres">${ps.map((p) => pupitre(p)).join("")}</div>` : ""}</section>`;
const escalier = (n, actif = true) => `<fieldset><legend>Niveau <span id="nomNiveau">${n} : ${NIVEAUX[n - 1]}</span></legend><div class="escalier">${NIVEAUX.map((x, i) => `<button type="button" data-niveau="${i + 1}" class="${i + 1 < n ? "sous" : ""}" aria-pressed="${i + 1 === n}" aria-label="Niveau ${i + 1}, ${x}" ${actif ? "" : "disabled"}>${i + 1}</button>`).join("")}</div></fieldset>`;
const segments = (titre, nom, choix, actuel, classe = "") => `<fieldset><legend>${titre}</legend><div class="modes ${classe}">${choix.map(([v, t]) => `<button type="button" data-${nom}="${v}" aria-pressed="${String(v) === String(actuel)}">${t}</button>`).join("")}</div></fieldset>`;
const typeReponse = (libre) => segments("Réponses", "libre", [[false, "Choix multiples"], [true, "J'écris la réponse"]], libre);
const visibilite = (ouverte) => segments("Accès à la partie", "ouverte", [[true, "Ouverte à tous"], [false, "Fermée, sur code"]], ouverte);
// mosaïque des catégories : chaque tuile s'allume ou s'éteint
const mosaique = (cats) => `<section class="cats" aria-labelledby="titreCats"><div class="catsTete"><h2 id="titreCats">Catégories <span id="nbCats"></span></h2><span><button type="button" class="lien" data-toutes="1">Toutes</button><button type="button" class="lien" data-toutes="0">Aucune</button></span></div>
  <div class="mosaique">${CLES.map((d) => `<button type="button" data-cat="${d}" style="--c:${COULEUR[d]}" aria-pressed="${cats.includes(d)}">${embleme(d)}<span>${d === "maths" ? "Maths" : DOMAINES[d]}</span></button>`).join("")}</div></section>`;
const nomCats = (cats) => (cats.length === CLES.length ? "toutes les catégories" : cats.map((d) => DOMAINES[d]).join(", "));
function majCats(cats) {
  document.querySelectorAll("[data-cat]").forEach((b) => b.setAttribute("aria-pressed", cats.includes(b.dataset.cat)));
  if ($("#nbCats")) $("#nbCats").textContent = `${cats.length}/${CLES.length}`;
}
const appuie = (nom, v) => document.querySelectorAll(`[data-${nom}]`).forEach((b) => b.setAttribute("aria-pressed", b.dataset[nom] === String(v)));

/* ---------- accueil ---------- */
const nomPropre = (s) => String(s ?? "").replace(/[\p{C}]/gu, "").trim().slice(0, 14);
let vueActuelle = "";
const identite = () => `${etat.moi ? `<div class="identite">${pastille(etat.moi.couleur, etat.moi.pseudo, etat.moi.photo, etat.moi.cadre)}<b>${esc(etat.moi.pseudo)}</b><button class="lien" id="versCompte" type="button">${etat.moi.photo ? "Changer ma photo" : "Ajouter ma photo"}</button></div>` : `<label class="champ"><span>Votre pseudo</span><input id="pseudo" maxlength="14" autocomplete="nickname" value="${esc(moi.n)}" placeholder="Ex. Camille"></label>`}`;
const rejoindre = `<section><h2>Rejoindre avec un code</h2><form id="rejoindre" class="rang"><input id="code" maxlength="5" placeholder="ABCD" aria-label="Code de la partie" autocomplete="off" autocapitalize="characters"><button class="bouton">Rejoindre</button></form></section>`;
const niveauxEnigme = (n) => `<fieldset class="enigmes"><legend>Niveau</legend>${[1, 2, 3].map((i) => `<button type="button" data-enigme="${i}" aria-pressed="${i === n}"><b>${i}</b><span><strong>${ENIGMES[i][0]}</strong><span>${ENIGMES[i][3]}</span><small>${ENIGMES[i][1]} énigmes, ${ENIGMES[i][2]} chacune</small></span></button>`).join("")}</fieldset>`;
const REGLES_ENIGME = '<ul class="liste reglesEnigme"><li><span>Réponse juste, tout de suite</span><b>100 points</b></li><li><span>Indice demandé</span><b>environ 25 points de moins</b></li><li><span>Mauvaise réponse</span><b>0 point</b></li><li><span>Une seule réponse par énigme</span><b>corrigé à la fin</b></li></ul>';
const nomNiveau = (p) => (p.opts?.enigme ? ENIGMES[p.opts.enigme][0] : NIVEAUX[p.niveau - 1]);
function accueil(erreur = "") {
  enJeu(false); vueActuelle = "accueil"; document.body.style.removeProperty("--fondJeu");
  const en = moi.jeu === "enigmes"; 
  vue.innerHTML = `<div class="cadre haut">${Minibac.onglets(en ? "enigmes" : "quiz")}${en ? '<h1>Énigmes</h1><p class="sousTitre">Trois niveaux très différents. Seul ou à plusieurs, avec un indice si vous êtes bloqué.</p>' : `<h1>Vingt questions, dix niveaux, toute la culture générale</h1><p class="sousTitre">Seul, entre amis ou jusqu'à cent joueurs. Une explication après chaque réponse.</p>
  <section class="jour" id="jour" aria-label="Aujourd'hui" ${etat.comptes ? "" : "hidden"}></section>`}
  <div class="prepare"><section class="panneau">
    ${identite()}
    ${segments("Mode de jeu", "mode", MODES, moi.mode, "grille")}
    <p class="petit" id="aideMode"></p>
    <div class="champ" id="zoneFoule"><label for="foule">Nombre de joueurs, de ${MIN_FOULE} à ${MAX_FOULE}</label><div class="foule"><input type="range" id="foule" min="${MIN_FOULE}" max="${MAX_FOULE}" value="${moi.foule}"><input type="number" id="fouleNb" min="${MIN_FOULE}" max="${MAX_FOULE}" value="${moi.foule}" inputmode="numeric" aria-label="Nombre de joueurs"></div></div>
    ${en ? "" : typeReponse(moi.libre)}<div id="zoneAcces">${visibilite(moi.ouverte)}</div>
    ${en ? "" : escalier(moi.niveau)}
    <button class="bouton fort" id="jouer" type="button"></button><p class="petit" id="record"></p><p class="erreur" id="erreur" role="alert">${esc(erreur)}</p>
  </section>${en ? `<div>${niveauxEnigme(moi.enigme)}${REGLES_ENIGME}</div>` : mosaique(moi.cats)}</div></div>
  <div class="cadre trois">
    ${rejoindre}
    <section><h2>Parties ouvertes</h2><ul class="liste" id="ouvertes"><li>Connexion en cours…</li></ul></section>
    <section><h2>Vos amis</h2><div id="amisAccueil"></div></section>
  </div>`;
  majAccueil(); ecouteHall(); amisAccueil(); if (!en) blocJour();
}
function majAccueil() {
  appuie("mode", moi.mode); appuie("libre", moi.libre); appuie("ouverte", moi.ouverte);
  $("#zoneAcces").hidden = moi.mode < 2; $("#zoneFoule").hidden = moi.mode !== 5;
  const en = moi.jeu === "enigmes"; appuie("enigme", moi.enigme);
  if ($(".reglesEnigme")) $(".reglesEnigme").hidden = !moi.mode;
  $("#aideMode").textContent = moi.mode ? "" : en ? "Sans chronomètre et sans points. Vous savez tout de suite si c'est juste, vous pouvez réessayer, et la solution est expliquée." : "Sans chronomètre et sans points. Après chaque question, on vous explique la bonne réponse et pourquoi les autres sont fausses.";
  majNiveau(moi.niveau); majCats(moi.cats);
  const r = records[en ? "e" + moi.enigme : moi.niveau];
  $("#record").textContent = moi.mode !== 1 ? "" : r ? `Votre record à ce niveau : ${r.p} points, ${r.b}/${en ? ENIGMES[moi.enigme][1] : NB}.` : "Pas encore de record à ce niveau.";
  $("#jouer").textContent = !en && !moi.cats.length ? "Choisissez une catégorie" : !moi.mode ? "Commencer l'entraînement" : moi.mode === 1 ? "Jouer en solo" : `Créer une partie ${moi.ouverte ? "ouverte" : "fermée"}${moi.mode === 5 ? ` à ${moi.foule}` : ""}`;
  $("#jouer").disabled = !en && !moi.cats.length;
  garde("moi", moi);
}
function majNiveau(n) {
  document.querySelectorAll("[data-niveau]").forEach((b) => { const i = +b.dataset.niveau; b.setAttribute("aria-pressed", i === n); b.classList.toggle("sous", i < n); });
  if ($("#nomNiveau")) $("#nomNiveau").textContent = `${n} : ${NIVEAUX[n - 1]}`;
}

/* ---------- compte et amis ---------- */
async function api(nom, corps) {
  const r = await fetch(`/api/${nom}`, corps === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) }).catch(() => null);
  const o = await r?.json().catch(() => null);
  if (!r?.ok || !o) throw new Error(o?.erreur || "Serveur injoignable. Réessayez dans un instant.");
  return o;
}
function appliqueCompte() {
  if (etat.moi) { moi.n = etat.moi.pseudo; moi.av = etat.moi.couleur; garde("moi", moi); }
  $("#compte").textContent = etat.moi ? etat.moi.pseudo : "Compte";
}
const ligneAmi = (a, boutons) => `<li><span class="ami">${pastille(a.couleur, a.pseudo, a.photo, a.cadre)}<span><b>${esc(a.pseudo)}</b>${"enLigne" in a ? `<small class="${a.enLigne ? "la" : ""}">${a.enLigne ? "En ligne" : "Hors ligne"}</small>` : ""}</span></span><span class="rang">${boutons}</span></li>`;
async function amisAccueil() {
  const z = $("#amisAccueil");
  if (!etat.moi) { z.innerHTML = etat.comptes ? `<p>Créez un compte pour ajouter votre photo, garder vos statistiques et inviter vos amis.</p><button class="bouton clair" id="versCompte" type="button">Créer un compte</button>` : "<p>Les comptes ne sont pas encore activés sur ce site. Vous pouvez jouer sans.</p>"; return; }
  try {
    const p = await api("profil", {}), l = p.amis.filter((a) => a.enLigne);
    if (!$("#amisAccueil")) return;
    $("#amisAccueil").innerHTML = (p.recues.length ? `<p><b>${p.recues.length} demande${p.recues.length > 1 ? "s" : ""} d'ami en attente.</b></p>` : "") + `<ul class="liste">${l.map((a) => ligneAmi(a, "")).join("") || `<li>${p.amis.length ? "Aucun ami en ligne pour l'instant." : "Ajoutez vos amis avec leur pseudo."}</li>`}</ul><button class="bouton clair" id="versCompte" type="button">Gérer mes amis</button>`;
  } catch (e) { if (z.isConnected) z.textContent = e.message; }
}
let creation = false;
async function compte() {
  vueActuelle = "compte"; enJeu(false); scrollTo(0, 0);
  if (!etat.comptes) { vue.innerHTML = `<div class="cadre haut etroit"><h1>Mon compte</h1><section class="panneau"><p>Les comptes ne sont pas encore activés sur ce site : il lui faut une base de données. Vous pouvez jouer normalement sans compte.</p><button class="bouton" id="versAccueil" type="button">Menu principal</button></section></div>`; return; }
  if (!etat.moi) {
    vue.innerHTML = `<div class="cadre haut etroit"><h1>${creation ? "Créer un compte" : "Se connecter"}</h1><section class="panneau"><form id="${creation ? "inscription" : "connexion"}" class="formulaire">
      <label class="champ"><span>Pseudo</span><input id="cPseudo" maxlength="14" autocomplete="username" required value="${esc(moi.n)}"></label>
      <label class="champ"><span>Mot de passe</span><input id="cMdp" type="password" maxlength="100" autocomplete="${creation ? "new-password" : "current-password"}" required ${creation ? 'minlength="8"' : ""}></label>
      ${creation ? "<p class=\"petit\">Au moins 8 caractères. Aucune adresse e-mail n'est demandée : notez bien votre mot de passe, il ne pourra pas être récupéré. Si vous jouez le défi du jour, votre pseudo apparaîtra dans le classement public.</p>" : ""}
      <p class="erreur" id="erreurCompte" role="alert"></p><button class="bouton fort">${creation ? "Créer mon compte" : "Me connecter"}</button></form>
      <div class="rang"><button class="bouton clair" id="bascule" type="button">${creation ? "J'ai déjà un compte" : "Créer un compte"}</button><button class="bouton clair" id="versAccueil" type="button">Menu principal</button></div></section></div>`;
    return;
  }
  let p, k;
  try { [p, k] = await Promise.all([api("profil", {}), api("contours", {})]); } catch (e) { annonce(e.message); return accueil(); }
  if (vueActuelle !== "compte") return;
  const pc = p.parties ? Math.round((p.bonnes / (p.parties * NB)) * 100) : 0;
  const dom = p.domaines.filter((d) => DOMAINES[d.d] && d.total).map((d) => ({ ...d, t: Math.round((d.ok / d.total) * 100) })).sort((a, b) => b.t - a.t);
  const chiffre = (v, t) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
  vue.innerHTML = `<div class="cadre haut"><div class="identite grand">${pastille(etat.moi.couleur, etat.moi.pseudo, etat.moi.photo, etat.moi.cadre)}<div><h1>${esc(etat.moi.pseudo)}</h1>
      <div class="rang"><button class="bouton" id="prendrePhoto" type="button">Prendre une photo</button><button class="bouton clair" id="choisirPhoto" type="button">Choisir une image</button>${etat.moi.photo ? '<button class="lien" id="retirePhoto" type="button">Retirer ma photo</button>' : ""}</div>
      <p class="petit" id="retourPhoto" role="status">Votre photo est visible par toutes les personnes avec qui vous jouez.</p><input type="file" id="fichier" accept="image/*" hidden><input type="file" id="fichierCamera" accept="image/*" capture="user" hidden></div></div>
    <dl class="chiffres">${chiffre(p.parties, "Manches jouées")}${chiffre(`${p.victoires}/${p.duels}`, "Victoires à plusieurs")}${chiffre(pc + " %", "Bonnes réponses")}${chiffre(p.record, "Meilleur score")}</dl></div>
  <div class="cadre deux">
    <section><h2>Mes amis</h2><form id="ajoutAmi" class="rang"><input id="pseudoAmi" maxlength="14" placeholder="Pseudo exact" aria-label="Pseudo de l'ami à ajouter" autocomplete="off" required><button class="bouton">Ajouter</button></form><p class="petit" id="retourAmi" role="status"></p>
      ${p.recues.length ? `<h3>Demandes reçues</h3><ul class="liste">${p.recues.map((a) => ligneAmi(a, `<button class="bouton" type="button" data-accepter="${a.id}">Accepter</button><button class="lien" type="button" data-retirer="${a.id}">Refuser</button>`)).join("")}</ul>` : ""}
      <ul class="liste">${p.amis.map((a) => ligneAmi(a, `<span class="petit">${a.victoires} victoire${a.victoires > 1 ? "s" : ""}, record ${a.record}</span><button class="lien" type="button" data-retirer="${a.id}" aria-label="Retirer ${esc(a.pseudo)}">Retirer</button>`)).join("") || "<li>Aucun ami pour l'instant.</li>"}</ul>
      ${p.envoyees.length ? `<h3>Demandes envoyées</h3><ul class="liste">${p.envoyees.map((a) => ligneAmi(a, `<button class="lien" type="button" data-retirer="${a.id}">Annuler</button>`)).join("")}</ul>` : ""}</section>
    <section><h2>Réussite par catégorie</h2>${dom.length ? `<ul class="barres">${dom.map((d) => `<li><span>${DOMAINES[d.d]}</span><i><b style="width:${d.t}%;background:${COULEUR[d.d]}"></b></i><span>${d.t} %</span></li>`).join("")}</ul>` : "<p>Jouez une première manche pour voir vos points forts.</p>"}</section>
    <section><h2>Dernières manches</h2><ul class="liste">${p.dernieres.map((x) => `<li><span><b>${x.niveau ? `Niveau ${x.niveau}` : "Défi du jour"}</b>, ${x.libre ? "réponses écrites" : "choix multiples"}<small>${new Date(x.le).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}, ${x.nb === 1 ? "solo" : `${x.nb} joueurs${x.gagne ? ", gagnée" : ""}`}</small></span><span><b>${x.score}</b> points, ${x.bonnes}/20</span></li>`).join("") || "<li>Aucune manche enregistrée.</li>"}</ul></section>
    <section><h2>Réglages du compte</h2><fieldset><legend>Ma couleur</legend><div class="avatars">${COULEURS.map((m, i) => `<button type="button" data-av="${i}" aria-pressed="${i === etat.moi.couleur}" aria-label="${m}">${pastille(i, etat.moi.pseudo)}</button>`).join("")}</div></fieldset>
      <fieldset><legend>Contour de ma photo</legend><p class="petit">Vous avez ${nombre(k.etoiles)} étoile${s_(k.etoiles)}. Vous en gagnez chaque jour où vous jouez, et davantage si vous jouez plusieurs jours d'affilée.</p><div class="contours">${CADRES.map(([n, prix], i) => { const a = k.acquis.includes(i); return `<button type="button" data-contour="${i}" aria-pressed="${i === k.choisi}" ${a || k.etoiles >= prix ? "" : "disabled"}>${pastille(etat.moi.couleur, etat.moi.pseudo, etat.moi.photo, i)}<span>${n}<small>${i === k.choisi ? "Porté" : a ? "Acquis" : `${prix} étoiles`}</small></span></button>`; }).join("")}</div></fieldset>
      <div class="rang"><button class="bouton" id="versAccueil" type="button">Menu principal</button><button class="bouton clair" id="deconnexion" type="button">Me déconnecter</button></div>
      <details><summary>Supprimer mon compte</summary><form id="suppression" class="formulaire"><p>Votre compte, vos statistiques et vos amis seront effacés définitivement.</p><label class="champ"><span>Mot de passe</span><input id="sMdp" type="password" autocomplete="current-password" required></label><p class="erreur" id="erreurSup" role="alert"></p><button class="bouton clair">Supprimer définitivement</button></form></details></section>
  </div>`;
}
let invite = null;
Reseau.ecoute((m) => {
  if (m.t === "invite" && /^[A-Z]{4,5}$/.test(m.code)) { invite = m.code; $("#invitationTexte").textContent = `${nomPropre(m.de)} vous invite à jouer${m.code.length === 5 ? " au mini-bac" : ""}.`; $("#invitation").hidden = false; }
  if (m.t === "amis") {
    if (m.de) annonce(`${nomPropre(m.de)} vous demande en ami.`);
    if (vueActuelle === "compte" && !document.activeElement?.matches("input")) compte(); else if ($("#amisAccueil")) amisAccueil();
  }
});

/* ---------- salon commun ---------- */
let hallEnCours = null;
const entreHall = () => (hallEnCours ||= Reseau.join("hall").then((h) => { hall = h; h.onPeers(montreOuvertes); return h; }).catch(() => { hallEnCours = null; return null; }));
function montreOuvertes() {
  const ul = $("#ouvertes");
  if (!ul || !hall) return;
  const t = hall.peers().map((p) => p.presence?.o).filter((o) => o && /^[A-Z]{4,5}$/.test(o.c) && o.k > 0 && o.k < o.m && (vueActuelle !== "bac" || o.c.length === 5));
  ul.innerHTML = t.slice(0, 6).map((o) => `<li><span><b>${esc(nomPropre(o.n))}</b>, ${o.c.length === 5 ? "mini-bac" : ENIGMES[+o.e] ? `énigmes, ${ENIGMES[+o.e][0].toLowerCase()}` : `niveau ${+o.l | 0}`}<small>${o.c.length === 5 ? `${+o.l | 0} lettres` : o.r ? "Réponses écrites" : "Choix multiples"}, ${+o.k | 0}/${+o.m | 0} joueurs</small></span><button class="bouton" data-code="${o.c}" type="button">Entrer</button></li>`).join("") || "<li>Aucune partie en attente. Créez la vôtre en accès ouvert.</li>";
}
async function ecouteHall() {
  if (await entreHall()) return montreOuvertes();
  const ul = $("#ouvertes");
  if (ul) ul.innerHTML = `<li>Serveur injoignable. Le solo fonctionne quand même.</li>`;
}

/* ---------- salle d'attente ---------- */
const nouveauCode = () => Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPRSTUVWXYZ"[Math.floor(Math.random() * 23)]).join("");
const entier = (x, a, b) => Math.min(b, Math.max(a, Math.floor(+x) || a));
// tout ce qui vient d'un autre joueur est vérifié ici
function propre(p) {
  const x = p.presence || {}, g = x.g && typeof x.g === "object" ? x.g : null, rep = [];
  // réponses r0, r1… envoyées une par une
  for (let i = 0, r; i < NB && Array.isArray(r = x["r" + i]); i++) rep.push([typeof r[0] === "string" ? r[0].slice(0, 60) : Number.isInteger(r[0]) ? r[0] : -1, Math.min(1, Math.max(0, +r[1] || 0))]);
  return { peer: String(p.peer), moi: !!p.sameTab, n: nomPropre(x.n), av: entier(x.av, 0, 5), ph: typeof x.ph === "string" && PHOTO.test(x.ph) ? x.ph : "", cd: entier(x.cd, 0, CADRES.length - 1), pr: entier(x.pr, 0, NB), pa: entier(x.pa, 0, NB), hote: x.h === true, cap: entier(x.cap, 2, MAX_FOULE), niveau: entier(x.l, 1, 10), cats: Regles.options({ cats: x.c }).cats, libre: x.m === true, enigme: entier(x.en, 0, 3), ouverte: x.v === true, w: entier(x.w, 0, 999), rid: x.rid,
    a: rep,
    g: g && typeof g.id === "string" && typeof g.s === "string" && Array.isArray(g.pl) ? { id: g.id, s: g.s.slice(0, 40), l: entier(g.l, 1, 10), o: Regles.options(g.o), pl: g.pl.slice(0, MAX_FOULE).map(String) } : null };
}
// une fiche inchangée garde le même objet : inutile de la revérifier
const verifiees = new WeakMap();
function verifie(p) {
  const deja = p.presence && verifiees.get(p.presence);
  if (deja && deja.moi === !!p.sameTab) return deja;
  const x = propre(p);
  if (p.presence) verifiees.set(p.presence, x);
  return x;
}
const photoDe = () => etat.moi?.photo || null, cadreDe = () => etat.moi?.cadre || null;
async function entre(code, creer) {
  if (code.length === 5) { if (vueActuelle !== "accueil" && vueActuelle !== "bac") bac.accueil(); if (!moi.n) $("#code").value = code; return bac.entre(code); }
  if (vueActuelle !== "accueil") accueil();
  if (!moi.n) { $("#code").value = creer ? "" : code; accueilErreur("Choisissez d'abord un pseudo."); $("#pseudo").focus(); return; }
  const jeton = ++jetonEntree;
  $("#jouer").disabled = true; accueilErreur("");
  annonce("Connexion…");
  let room;
  try { room = await Reseau.join("jeu-" + code.toLowerCase()); } catch {
    if (jeton === jetonEntree && $("#jouer")) { $("#jouer").disabled = false; annonce(""); accueilErreur("Serveur injoignable. Réessayez dans un instant."); }
    return;
  }
  if (jeton !== jetonEntree) return room.leave();
  annonce("");
  const s = (salle = { room, code, hote: creer, pairs: [], cap: moi.mode === 5 ? moi.foule : Math.max(2, moi.mode), niveau: moi.niveau, cats: moi.cats, libre: moi.libre, enigme: moi.jeu === "enigmes" ? moi.enigme : 0, ouverte: moi.ouverte, w: 0, vu: creer, admis: creer });
  if (creer) room.presence({ n: moi.n, av: moi.av, ph: photoDe(), cd: cadreDe(), h: true, ...reglagesDe(s), w: 0 });
  room.onPeers((peers) => { if (salle === s) { s.pairs = peers.map(verifie); synchro(); } });
  if (!creer) setTimeout(() => { if (salle === s && !s.admis) { quitte(); accueilErreur(`Aucune partie avec le code ${code}.`); } }, 6000);
  attente();
}
const reglagesDe = (s) => ({ cap: s.cap, l: s.niveau, c: s.cats, m: s.libre, en: s.enigme, v: s.ouverte });
const accueilErreur = (t) => { if ($("#erreur")) $("#erreur").textContent = t; if (t) annonce(t); };
const joueurs = () => salle.pairs.filter((p) => p.n).sort((a, b) => b.hote - a.hote || (a.peer < b.peer ? -1 : 1));

function synchro() {
  const s = salle, moiPair = s.pairs.find((p) => p.moi), js = joueurs(), hotes = js.filter((p) => p.hote);
  if (!moiPair) return;
  s.ma = moiPair.peer;
  if (!s.admis) {
    const h = hotes[0];
    if (!h) return;
    if (js.length >= h.cap) { quitte(); accueilErreur("Cette partie est déjà complète."); return; }
    s.admis = true;
    s.room.presence({ n: moi.n, av: moi.av, ph: photoDe(), cd: cadreDe(), w: 0 });
  }
  // l'hôte est parti : le premier joueur restant prend le relais
  if (hotes.length) s.cap = s.hote ? s.cap : hotes[0].cap;
  if (hotes.length > 1 && s.hote && hotes[0].peer !== s.ma) { s.hote = false; s.room.presence({ h: null, g: null }); }
  if (!hotes.length && !s.hote && js[0]?.moi) {
    clearTimeout(s.releve);
    s.releve = setTimeout(() => {
      if (salle !== s || joueurs().some((p) => p.hote) || !joueurs()[0]?.moi) return;
      s.hote = true; s.room.presence({ h: true, ...reglagesDe(s) });
      annonce("L'hôte est parti : vous menez la partie."); if (!partie || partie.phase === "fin") dessine();
    }, 2500);
  }
  if (!s.hote && hotes[0]) {
    for (const k of ["niveau", "cats", "libre", "enigme", "ouverte"]) s[k] = hotes[0][k];
    const g = hotes[0].g;
    s.enCours = !!g && !g.pl.includes(s.ma);
    if (g && g.id !== s.fait && g.pl.includes(s.ma) && (!partie || partie.phase === "fin")) return demarre(g);
  }
  publieHall();
  if (vueActuelle === "charge") return; // les questions arrivent
  if (partie) return partie.phase === "fin" ? resultats() : majJeu();
  attente();
}
function publieHall() {
  const s = salle;
  const o = bac.ouverte() || (s?.hote && s.ouverte && !(partie && partie.phase !== "fin") ? { c: s.code, n: moi.n, l: s.niveau, r: s.libre, e: s.enigme, k: joueurs().length || 1, m: s.cap } : null);
  if (JSON.stringify(o) === publieHall.dernier) return;
  publieHall.dernier = JSON.stringify(o);
  entreHall().then((h) => h?.presence({ o }));
}
const dessine = () => vueActuelle !== "charge" && (partie?.phase === "fin" ? resultats() : attente());
function attente() {
  enJeu(false);
  const s = salle, js = joueurs(), peut = s.hote && js.length >= 2;
  const foule = s.cap > 4, ps = foule ? [] : Array.from({ length: Math.max(s.cap, js.length) }, (_, i) => js[i] ? { ...js[i], score: js[i].w, note: js[i].hote ? "Hôte" : "Prêt" } : { vide: true, n: "Place libre", score: "–" });
  vueActuelle = "attente"; document.body.style.removeProperty("--fondJeu");
  const html = scene(`<p>${s.ouverte ? "Partie ouverte" : "Partie fermée"}, code</p><div class="code">${esc(s.code)}</div><p>${s.admis ? (s.ouverte ? "Tout le monde peut entrer depuis l'accueil, ou avec ce code." : "Seules les personnes qui ont ce code ou le lien peuvent entrer.") : "Recherche de la partie…"}</p>`, ps) + (foule ? `<div class="cadre foules"><h2>${js.length} joueur${js.length > 1 ? "s" : ""} sur ${s.cap}</h2><ul class="jetons">${js.map((j) => `<li class="${j.moi ? "moi" : ""}">${pastille(j.av, j.n, j.ph, j.cd)}<span>${esc(j.n)}${j.hote ? "<small>Hôte</small>" : ""}</span></li>`).join("")}</ul></div>` : "") +
    `<div class="cadre salle">${s.hote && s.enigme ? `<section>${niveauxEnigme(s.enigme)}${visibilite(s.ouverte)}</section><section>${REGLES_ENIGME}</section>` : s.enigme ? `<section><h2>Énigmes, niveau ${s.enigme} : ${ENIGMES[s.enigme][0].toLowerCase()}</h2><p>${ENIGMES[s.enigme][3]}</p></section><section>${REGLES_ENIGME}</section>` : s.hote ? `<section>${escalier(s.niveau)}${typeReponse(s.libre)}${visibilite(s.ouverte)}</section>${mosaique(s.cats)}` : `<section><h2>Niveau ${s.niveau}, ${NIVEAUX[s.niveau - 1].toLowerCase()}</h2><p>${s.libre ? "Vous écrirez vos réponses." : "Quatre choix par question."} Catégories : ${esc(nomCats(s.cats))}.</p></section>`}
    <section class="actions">${s.hote ? `<button class="bouton fort" id="lancer" ${peut && (s.enigme || s.cats.length) ? "" : "disabled"}>${!s.enigme && !s.cats.length ? "Choisissez une catégorie" : peut ? `Lancer la manche à ${js.length}` : "En attente d'un adversaire"}</button>` : `<p><b>${s.enCours ? "Une manche est en cours. Vous jouerez la prochaine." : "L'hôte règle la partie et lance la manche."}</b></p>`}
    <div class="rang"><button class="bouton clair" id="copierLien">Copier le lien d'invitation</button><button class="bouton clair" id="copier">Copier le code</button><button class="bouton clair" id="quitter">Menu principal</button></div><div id="inviter"></div></section></div>`;
  if (attente.h !== html || !$("#quitter")) { const f = document.activeElement?.dataset, sel = f && Object.entries(f)[0]; attente.h = html; vue.innerHTML = html; if (sel) $(`[data-${sel[0]}="${sel[1]}"]`)?.focus({ preventScroll: true }); majCats(s.cats); amisAInviter(); }
}
let amisVus = 0, amisListe = [];
async function amisAInviter() {
  if (!etat.moi) return;
  const montre = () => { if ($("#inviter")) $("#inviter").innerHTML = amisListe.length ? `<h3>Inviter un ami en ligne</h3><ul class="liste">${amisListe.map((a) => ligneAmi(a, `<button class="bouton" type="button" data-inviter="${a.id}">Inviter</button>`)).join("")}</ul>` : ""; };
  montre();
  if (Date.now() - amisVus < 8000) return;
  amisVus = Date.now();
  try { amisListe = (await api("profil", {})).amis.filter((a) => a.enLigne); montre(); } catch {}
}
// demande au serveur une manche sans question déjà vue
async function nouvelle(niveau, { cats, libre, enigme = 0 }) {
  const p = await api("manche", { niveau, opts: { cats, libre, enigme }, vues: [...vues].join(" ") });
  return { id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), s: p.graine, l: niveau, o: { cats, libre, enigme, t: p.t } };
}
let preparation = 0; // change quand on quitte ou qu'une autre manche commence
async function lance() {
  const s = salle;
  if (!s?.hote || s.lance) return;
  if (joueurs().slice(0, s.cap).length < 2) return annonce("Il faut au moins deux joueurs.");
  if (!s.cats.length && !s.enigme) return;
  s.lance = true;
  try {
    const m = await nouvelle(s.niveau, s), js = joueurs().slice(0, s.cap);
    if (salle !== s) return;
    if (js.length < 2) return annonce("Il faut au moins deux joueurs.");
    const g = { ...m, pl: js.map((p) => p.peer) };
    s.room.presence({ g });
    demarre(g);
  } catch (e) { annonce(e.message); } finally { s.lance = false; }
}
const dialogue = $("#confirme");
const fermeDialogue = () => { if (dialogue.open) dialogue.close(); };
// bouton visible seulement pendant une manche
const enJeu = (oui) => ($("#menu").hidden = !oui);
function demandeMenu() {
  if (fleches.actif()) return fleches.accueil();
  if (bac.enCours()) { $("#confirmeTexte").textContent = "Vous quitterez la partie. Les autres joueurs continueront sans vous."; return dialogue.showModal(); }
  if (!partie || partie.phase === "fin") return quitte();
  $("#confirmeTexte").textContent = partie.defi ? "Votre défi est gardé et vous pourrez le reprendre aujourd'hui. Le temps de la question en cours continue de passer." : salle ? "Vous quitterez la partie. Les autres joueurs continueront sans vous." : "Votre manche en cours sera perdue.";
  partie.pause = salle || partie.defi ? 0 : performance.now(); // en solo, le chronomètre s'arrête
  dialogue.showModal();
}
dialogue.addEventListener("close", () => { if (partie?.pause) { partie.debut += performance.now() - partie.pause; partie.pause = 0; } });
function quitte() {
  jetonEntree++; preparation++;
  clearInterval(horloge);
  if (partie) clearTimeout(partie.suite);
  const s = salle, b = bac.actif(); salle = null; partie = null; bac.sort();
  fermeDialogue();
  s?.room.leave();
  publieHall(); b ? bac.accueil() : accueil();
}

/* ---------- manche ---------- */
async function demarre(g) {
  if (partie) clearTimeout(partie.suite);
  if (salle) salle.fait = g.id;
  const jeton = ++preparation, qs = await charge(g, jeton);
  if (!qs || jeton !== preparation) return;
  const eux = salle ? g.pl.map((id) => { const p = salle.pairs.find((x) => x.peer === id); return { peer: id, n: p?.n || "Joueur", av: p?.av || 0, ph: p?.ph || "", cd: p?.cd || 0, moi: id === salle.ma }; }) : [{ peer: "moi", n: moi.n || "Vous", av: moi.av, ph: photoDe(), cd: cadreDe(), moi: true }];
  partie = { id: g.id, graine: g.s, niveau: g.l, opts: g.o, qs, eux, rep: [], i: 0, phase: "pose", cache: {}, notes: new Map(), entraine: !!g.entraine };
  salle?.room.presence({ rid: g.id, pr: 0, pa: 0, ...Object.fromEntries(Array.from({ length: NB }, (_, i) => ["r" + i, null])) });
  publieHall();
  scrollTo(0, 0);
  pose();
}
// télécharge les vingt questions ; une coupure brève est rattrapée toute seule
async function charge(g, jeton) {
  vueActuelle = "charge"; enJeu(true);
  vue.innerHTML = '<div class="cadre etroit attente" role="status"><h1>Vos questions arrivent</h1><p>Un instant.</p></div>';
  for (let e = 0; e < 4; e++) {
    try { const { qs } = await api("questions", { s: g.s, l: g.l, o: g.o }); if (Array.isArray(qs) && qs.length === taille(g.o)) return qs; } catch {}
    if (jeton !== preparation) return null;
    await new Promise((ok) => setTimeout(ok, 700 * (e + 1)));
    if (jeton !== preparation) return null;
  }
  quitte(); annonce("Les questions n'ont pas pu être chargées. Vérifiez votre connexion, puis réessayez.");
  return null;
}
function reponses(j) {
  if (j.moi) return partie.rep;
  // index des joueurs, refait seulement quand la liste change
  if (salle && partie.vus !== salle.pairs) { partie.vus = salle.pairs; partie.index = new Map(salle.pairs.map((x) => [x.peer, x])); }
  const p = partie.index?.get(j.peer);
  if (p && p.rid === partie.id) partie.cache[j.peer] = p.a;
  return partie.cache[j.peer] || [];
}
const present = (j) => j.moi || (reponses(j), !!salle && !!partie.index?.has(j.peer));
// points déjà calculés pour ce joueur et cette question
function gain(j, i) {
  const r = reponses(j)[i], k = j.peer + "/" + i;
  if (!r) return 0;
  let x = partie.notes.get(k);
  if (!x || x.c !== r[0] || x.t !== r[1]) partie.notes.set(k, (x = { c: r[0], t: r[1], p: points(partie.qs[i], r) }));
  return x.p;
}
// ce qu'un joueur a répondu à une question, une fois la réponse révélée
function aDit(j, i) {
  const q = partie.qs[i], r = reponses(j)[i]?.[0];
  return typeof r === "string" && r.trim() ? r : r >= 0 && q.c[r] !== undefined ? (q.figs ? `Dessin ${"ABCD"[r]}` : q.c[r]) : "Pas de réponse";
}
const total = (j, n) => { let t = 0; for (let i = 0; i < n; i++) t += gain(j, i); return t; };
const bonnes = (j) => { let t = 0; for (let i = 0; i < taille(partie.opts); i++) t += gain(j, i) > 0; return t; };

function pose() {
  const p = partie, q = p.qs[p.i];
  enJeu(true);
  p.phase = "pose"; p.debut = performance.now() - (p.avance || 0);
  p.malus = 0; p.indice = false;
  vueActuelle = "jeu"; document.body.style.setProperty("--fondJeu", COULEUR[q.d] || "#5b4a78");
  vue.innerHTML = `<div class="plateau"><div class="cadre jeu"><div class="info"><span class="domaine">${q.d === "enigme" ? "" : embleme(q.d)}${esc(DOMAINES[q.d] || "Énigme")}</span><span>${p.opts.enigme ? `${p.entraine ? "Entraînement, niveau" : "Niveau"} ${p.opts.enigme}, ${nomNiveau(p).toLowerCase()}` : p.defi ? "Défi du jour, niveau" : p.entraine ? "Entraînement, niveau" : "Niveau"} ${p.opts.enigme ? "" : p.defi ? (p.i >> 1) + 1 : p.niveau}</span><span>Question ${p.i + 1}/${taille(p.opts)}</span></div>
  ${p.entraine ? "" : '<div class="temps"><span><i></i></span><b id="secondes"></b></div>'}${q.theme ? `<p class="theme">${esc(q.theme)}</p>` : ""}<h2 class="question ${q.q.length > 190 ? "longue" : ""} ${q.fig || q.figs ? "courte" : ""}">${txt(q.q)}</h2>
  ${q.fig ? `<div class="figure" style="max-width:${Figures.largeur(q.fig)}px">${Figures.enonce(q.fig)}</div>` : ""}
  ${q.libre ? `<form id="ecrit" class="ecrit"><input id="reponse" maxlength="60" aria-label="Votre réponse" placeholder="${"nb" in q.libre ? "Écrivez un nombre" : "Écrivez votre réponse"}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="bouton fort" id="valider">Valider</button><button class="bouton clair" id="passer" type="button">Passer</button></form>${q.indice ? '<div class="aideEnigme"><button class="lien" id="indice" type="button">Voir un indice</button><p id="essai" role="status"></p></div>' : ""}`
    : `<div class="choix ${q.figs ? "dessins" : ""}">${q.c.map((c, i) => `<button type="button" data-choix="${i}"><b>${"ABCD"[i]}</b><span>${q.figs ? Figures.choix(q.figs[i], c) : txt(c)}</span></button>`).join("")}</div>`}
  <div class="suite" id="suite" role="status"></div></div></div>${p.entraine ? "" : '<div id="sc"></div>'}`;
  if (q.libre) $("#reponse").focus({ preventScroll: true });
  majJeu();
  clearInterval(horloge);
  if (!p.entraine) { horloge = setInterval(tic, 100); tic(); }
}
function tic() {
  const p = partie;
  if (!p || p.pause || p.phase === "fin") return;
  const d = p.qs[p.i].duree * 1000, t = performance.now() - p.debut, reste = Math.max(0, 1 - t / d);
  montreTemps(p, reste, Math.ceil((d - t) / 1000));
  if (p.phase === "vu") {
    if (salle) { const [n, tot, faut] = prets(p), b = $("#pret"), t = p.pret ? `${n}/${tot} prêts` : n ? `Suivant (${n}/${tot} prêts)` : "Suivant"; if (b && b.textContent !== t) b.textContent = t; if (n >= faut) return avance(); pauses(p); }
    return;
  }
  if (p.defi && p.phase === "attend") return; // la correction arrive du serveur
  const autres = p.eux.filter((j) => !j.moi && present(j));
  // les autres ont déjà avancé (onglet endormi) : on rattrape sans les faire attendre.
  // Il en faut un tiers, pour qu'un seul joueur ne puisse pas presser toute la salle.
  if (p.phase === "pose" && autres.length && autres.filter((j) => reponses(j).length > p.i + 1).length * 3 >= autres.length) repond(-1);
  if (p.phase === "pose" && !reste) repond($("#reponse")?.value.trim() || -1);
  if (p.phase === "attend" && (autres.every((j) => reponses(j).length > p.i) || t > d + 4000)) revele();
}
// joueurs qui ont fini de lire : tous jusqu'à quatre, les trois quarts au-delà
function prets(p) {
  const la = p.eux.filter(present), n = la.filter((j) => (j.moi ? p.pret : reponses(j).length > p.i + 1 || partie.index?.get(j.peer)?.pr > p.i)).length;
  return [n, la.length, la.length > 4 ? Math.ceil(la.length * 0.75) : la.length];
}
// Pause : le décompte s'arrête pour tous tant qu'un joueur présent la demande, cinq minutes au plus.
// Appuyer sur Suivant retire sa propre pause.
function pauses(p) {
  const qui = p.eux.filter((j) => (j.moi ? p.monArret : present(j) && partie.index?.get(j.peer)?.rid === p.id && partie.index.get(j.peer).pa === p.i + 1)), t = performance.now();
  const oui = qui.length > 0 && t - p.debutLecture < 300000;
  if (oui && !p.arret) { p.arret = Math.max(1000, p.finLecture - t); clearTimeout(p.suite); }
  if (!oui && p.arret) { p.finLecture = t + p.arret; p.suite = setTimeout(avance, p.arret); p.arret = 0; }
  const b = $("#pause"), texte = p.monArret ? "Reprendre" : "Pause", z = $("#quiPause"), note = oui ? `Mis en pause par ${qui.map((j) => (j.moi ? "vous" : j.n)).slice(0, 3).join(", ")}.` : "";
  if (b) { b.hidden = !!p.pret; if (b.textContent !== texte) b.textContent = texte; }
  if (z && z.textContent !== note) z.textContent = note;
}
function pause() {
  const p = partie;
  if (!p || !salle || p.phase !== "vu" || p.pret) return;
  p.monArret = !p.monArret; salle.room.presence({ pa: p.monArret ? p.i + 1 : 0 }); tic();
}
function pret() {
  const p = partie;
  if (!p || !salle || p.phase !== "vu" || p.pret) return;
  p.pret = true; p.monArret = false; $("#pret").disabled = true;
  salle.room.presence({ pr: p.i + 1, pa: 0 }); tic();
}
// Le temps restant continue de défiler après la réponse. À plusieurs, une fois la
// réponse montrée, il laisse la place au temps avant la question suivante.
function montreTemps(p, reste, s) {
  const z = $(".temps");
  if (!z) return;
  let part = reste, texte = `${Math.max(0, s)} s`;
  if (p.phase === "vu" && salle) { const r = p.arret || Math.max(0, p.finLecture - performance.now()); part = r / p.lecture; texte = p.arret ? "En pause" : `Suite dans ${Math.ceil(r / 1000)} s`; }
  z.firstChild.firstChild.style.transform = `scaleX(${part})`;
  z.classList.toggle("fin", p.phase === "pose" && reste < 0.25); z.classList.toggle("fait", p.phase !== "pose");
  if (z.lastChild.textContent !== texte) z.lastChild.textContent = texte;
}
// énigmes : une seule réponse, et rien ne dit si elle est juste avant les résultats.
// En entraînement, on le sait tout de suite et on peut réessayer.
const secret = (p) => !!p.opts.enigme && !p.entraine;
function essaie(v) {
  const p = partie, q = p?.qs[p.i];
  if (!q?.indice || !p.entraine || p.phase !== "pose" || Regles.juste(q, [v, 0])) return repond(v);
  $("#essai").textContent = `« ${v} » n'est pas la bonne réponse. Cherchez encore.`; $("#reponse").select(); bip(220);
}
function indice() {
  const p = partie, q = p?.qs[p.i];
  if (!q?.indice || p.phase !== "pose" || p.indice) return;
  p.indice = true; p.malus += 0.22; $("#indice").outerHTML = `<p class="indice"><b>Indice.</b> ${txt(q.indice)}</p>`; $("#reponse").focus({ preventScroll: true });
}
function repond(c) {
  const p = partie;
  if (!p || p.phase !== "pose") return;
  const t = p.entraine ? 0 : Math.min(1, (performance.now() - p.debut) / (p.qs[p.i].duree * 1000) + p.malus);
  p.rep.push([c, Math.round(t * 1000) / 1000]); p.mis = performance.now() - p.debut;
  p.phase = "attend";
  salle?.room.presence({ ["r" + p.i]: p.rep[p.i] });
  document.querySelectorAll("[data-choix]").forEach((b) => { b.disabled = true; b.classList.toggle("pris", +b.dataset.choix === c); });
  if ($("#reponse")) { for (const x of ["#reponse", "#valider", "#passer"]) $(x).disabled = true; $("#indice")?.remove(); if ($("#essai")) $("#essai").textContent = ""; }
  if (salle) $("#suite").textContent = "Réponse enregistrée. On attend les autres.";
  if (p.entraine) return revele();
  if (p.defi) return corrige(p, c);
  majJeu(); tic();
}
function revele() {
  const p = partie, q = p.qs[p.i], c = p.rep[p.i][0], ok = Regles.juste(q, p.rep[p.i]);
  p.phase = "vu";
  vues.delete(q.k); vues.add(q.k); if (vues.size > 12000) vues.delete(vues.values().next().value);
  garde("vues2", [...vues]);
  if (secret(p)) return avance();
  $(".choix")?.classList.add("lu"); $("#ecrit")?.classList.add(ok ? "juste" : "faux");
  document.querySelectorAll("[data-choix]").forEach((b) => { const i = +b.dataset.choix; b.disabled = true; b.classList.remove("pris"); if (i === q.bon) b.classList.add("juste"); else if (i === c) b.classList.add("faux"); });
  const e = q.e, pts = points(q, p.rep[p.i]);
  const verdict = ok ? (p.entraine ? "Bonne réponse" : `Bonne réponse en ${(Math.round(p.mis / 100) / 10).toLocaleString("fr-FR")} s, +${pts} point${pts > 1 ? "s" : ""}`) : `${c === -1 ? "Pas de réponse" : "Raté"}. C'était : ${txt(q.reponse)}`;
  const bouton = salle ? '<div class="rang"><button class="bouton clair" id="pause" type="button">Pause</button><button class="bouton fort" id="pret" type="button">Suivant</button></div>' : `<button class="bouton fort" id="suivante">${p.i + 1 < taille(p.opts) ? "Question suivante" : "Voir le résultat"}</button>`;
  $("#suite").className = `suite vu ${ok ? "ok" : "non"} ${p.entraine ? "lecon" : ""}`;
  $("#suite").innerHTML = p.entraine ? `<div class="leconTete"><b class="verdict">${verdict}</b>${bouton}</div>${lecon(q, e, c)}` : `<div><b class="verdict">${verdict}</b><p>${txt(e.court)}</p>${salle ? '<p class="petit" id="quiPause"></p>' : ""}</div>${bouton}`;
  // réponse écrite fausse : le serveur explique aussi ce que le joueur a écrit
  if (p.entraine && !p.opts.enigme && !ok && typeof c === "string") { const i = p.i; api("lecon", { s: p.graine, l: p.niveau, o: p.opts, i, rep: c }).then((x) => { if (partie === p && p.i === i && p.phase === "vu") $("#suite .colonnes").outerHTML = lecon(q, x, c); }).catch(() => {}); }
  bip(...(ok ? [523, 784] : [220, 165]));
  majJeu();
  // à plusieurs : le temps de lire l'explication, ou moins si tout le monde appuie sur Suivant
  if (salle) { p.pret = p.monArret = false; p.arret = 0; p.debutLecture = performance.now(); p.lecture = Math.min(35000, 9000 + (e.court.length + q.reponse.length) * 75); p.finLecture = performance.now() + p.lecture; p.suite = setTimeout(avance, p.lecture); tic(); } else $("#suivante").focus({ preventScroll: true });
  const bas = $("#suite").getBoundingClientRect();
  if (bas.bottom > innerHeight) scrollBy({ top: Math.min(bas.bottom - innerHeight + 16, bas.top - 70), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
}
// explication détaillée du mode entraînement
function lecon(q, e, c) {
  const choisi = typeof c === "number" && c >= 0 ? q.c[c] : c, autres = [...e.autres].sort((a, b) => (b.c === choisi) - (a.c === choisi));
  return `<div class="colonnes"><section><h3>Pourquoi « ${txt(q.reponse)} »</h3>${e.detail.map((t) => `<p>${txt(t)}</p>`).join("")}${e.aussi.map((t) => `<p class="plus">${txt(t)}</p>`).join("")}</section>
    ${autres.length ? `<section><h3>Et les autres réponses ?</h3><ul>${autres.map((a) => `<li>${a.c ? `<b>${txt(a.c)}${a.c === choisi ? " (votre réponse)" : ""}</b>` : ""}<p>${txt(a.t)}</p></li>`).join("")}</ul></section>` : ""}</div>`;
}
function avance() {
  const p = partie;
  if (!p || p.phase !== "vu") return;
  clearTimeout(p.suite);
  if (p.defi) return suiteDefi(p);
  if (++p.i >= taille(p.opts)) { p.i = taille(p.opts) - 1; return fin(); }
  pose();
}
function majJeu() {
  const p = partie, z = $("#sc");
  if (!z || p.phase === "fin") return;
  const vu = p.phase === "vu", cache = secret(p), n = cache ? 0 : p.i + (vu ? 1 : 0);
  const html = p.eux.length > 4 ? classement(p, n, vu) : scene("", p.eux.map((j) => {
    const r = reponses(j)[p.i], ok = Regles.juste(p.qs[p.i], r);
    return { ...j, dit: vu && p.eux.length > 1 ? aDit(j, p.i) : "", score: cache ? null : total(j, n), parti: !present(j), humeur: vu ? (ok ? "gagne" : "perd") : "", note: !present(j) ? "Déconnecté" : vu ? `+${gain(j, p.i)}` : r ? "A répondu" : "Réfléchit" };
  }), true);
  if (z.dataset.h !== html) { z.dataset.h = html; z.innerHTML = html; }
}
const rang = (n) => (n === 1 ? "1er" : n + "e");
const classe = (p, n) => p.eux.map((j) => ({ ...j, s: total(j, n) })).sort((a, b) => b.s - a.s || (a.n < b.n ? -1 : 1)).map((j, i, l) => ({ ...j, r: 1 + l.findIndex((x) => x.s === j.s) }));
// à plus de quatre : son rang, les trois premiers et le nombre de réponses reçues
function classement(p, n, vu) {
  const l = classe(p, n), je = l.find((j) => j.moi), la = p.eux.filter(present), fait = la.filter((j) => reponses(j).length > p.i).length;
  return `<section class="scene compact"><div class="file"><p class="monRang"><b>${n ? rang(je.r) : "–"}</b><span>sur ${l.length}<small>${secret(p) ? "Points à la fin" : `${je.s} points`}</small></span></p>
    <ol class="tete3">${n ? l.slice(0, 3).map((j) => `<li class="${j.moi ? "moi" : ""}">${pastille(j.av, j.n, j.ph, j.cd)}<span><b>${esc(j.n)}</b><small>${j.s} points</small></span></li>`).join("") : ""}</ol>
    <p class="recues">${vu ? ((b) => `${b} bonne${b > 1 ? "s" : ""} réponse${b > 1 ? "s" : ""}`)(p.eux.filter((j) => gain(j, p.i) > 0).length) : `${fait}/${la.length} réponses reçues`}</p></div>${vu ? `<ol class="gains" aria-label="Points gagnés à cette question">${l.map((j) => ({ ...j, g: gain(j, p.i) })).sort((a, b) => b.g - a.g).map((j) => `<li class="${j.g ? "ok" : ""} ${j.moi ? "moi" : ""}"><span>${esc(j.n)}</span><b>+${j.g}</b><q>${txt(aDit(j, p.i))}</q></li>`).join("")}</ol>` : ""}</section>`;
}
// points de chaque joueur à chacune des vingt questions
const detail = (p, l) => `<section class="actions"><h2>Points par question</h2><div class="tableau" tabindex="0" role="region" aria-label="Points par question"><table><thead><tr><th scope="col">Joueur</th><th scope="col">Total</th>${p.qs.map((_, i) => `<th scope="col">${i + 1}</th>`).join("")}</tr></thead><tbody>${l.map((j) => `<tr><th scope="row">${esc(j.n)}</th><td><b>${j.s}</b></td>${p.qs.map((_, i) => { const g = gain(j, i); return `<td class="${g ? "ok" : ""}">${g}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div></section>`;
function fin() {
  const p = partie;
  p.phase = "fin"; clearInterval(horloge); fermeDialogue(); enJeu(false);
  if (p.entraine || p.defi) { document.body.style.removeProperty("--fondJeu"); vueActuelle = "fin"; scrollTo(0, 0); return resultats(); }
  const cle = p.opts.enigme ? "e" + p.opts.enigme : p.niveau, score = total(p.eux.find((j) => j.moi), taille(p.opts)), b = bonnes(p.eux.find((j) => j.moi));
  p.record = score > (records[cle]?.p || 0);
  if (p.record) { records[cle] = { p: score, b }; garde("records2", records); }
  if (salle) {
    const s = salle, max = Math.max(...p.eux.map((j) => total(j, taille(p.opts))));
    if (score === max && max > 0) s.w++;
    s.room.presence({ w: s.w, ...(s.hote ? { g: null } : {}) });
  }
  if (etat.moi && !p.opts.enigme) { // les énigmes ne comptent pas dans les statistiques du quiz
    const max = Math.max(...p.eux.map((j) => total(j, taille(p.opts))));
    api("partie", { id: p.id, graine: p.graine, niveau: p.niveau, opts: p.opts, nb: p.eux.length, gagne: p.eux.length > 1 && score === max && score > 0, rep: p.rep }).catch(() => annonce("La manche n'a pas pu être enregistrée sur votre compte."));
  }
  document.body.style.removeProperty("--fondJeu"); vueActuelle = "fin";
  publieHall(); bip(523, 659, 784, 1047); scrollTo(0, 0); resultats();
}
function resultats() {
  const p = partie, cl = classe(p, taille(p.opts)).map((j) => ({ ...j, b: bonnes(j) })), foule = cl.length > 4;
  const max = cl[0].s, gagnants = cl.filter((j) => j.s === max), je = cl.find((j) => j.moi), seul = cl.length === 1;
  const titre = seul ? `${je.b} sur ${taille(p.opts)}` : gagnants.length > 1 ? "Égalité" : gagnants[0].moi ? "Vous gagnez la manche" : `${gagnants[0].n} gagne la manche`;
  const sous = p.entraine ? `Entraînement au niveau ${p.opts.enigme || p.niveau}. Relisez les explications ci-dessous.` : p.defi ? `${je.s} points au défi du jour. Ils comptent pour le classement de la semaine et pour votre ligue.` : seul ? `${je.s} points au niveau ${p.opts.enigme || p.niveau}${p.record ? ", nouveau record" : ""}.` : `Niveau ${p.opts.enigme || p.niveau}, ${nomNiveau(p).toLowerCase()}. ${gagnants.length > 1 ? `${gagnants.length > 4 ? `${gagnants.length} joueurs` : gagnants.map((j) => j.n).join(" et ")} terminent à ${max} points.` : `${max} points et ${gagnants[0].b} bonnes réponses.`}${foule ? ` Vous êtes ${rang(je.r)} sur ${cl.length} avec ${je.s} points.` : ""}`;
  const s = salle, peut = s && joueurs().length >= 2;
  const actions = p.defi ? '<button class="bouton fort" id="versClassement" type="button">Voir le classement</button>' : !s ? `<button class="bouton fort" id="encore">${p.entraine ? "Continuer l'entraînement" : "Rejouer ce niveau"}</button>${(p.opts.enigme || p.niveau) < (p.opts.enigme ? 3 : 10) ? `<button class="bouton" id="monter">Passer au niveau ${(p.opts.enigme || p.niveau) + 1}</button>` : ""}`
    : s.hote ? `<button class="bouton fort" id="lancer" ${peut && (s.enigme || s.cats.length) ? "" : "disabled"}>${!s.enigme && !s.cats.length ? "Choisissez une catégorie" : peut ? "Lancer une autre manche" : "En attente d'un adversaire"}</button>` : "<p>L'hôte peut lancer une autre manche.</p>";
  const html = scene(`<h1>${esc(titre)}</h1><p>${esc(sous)}</p>`, p.entraine ? [] : cl.slice(0, foule ? 3 : 4).map((j) => ({ ...j, score: j.s, humeur: seul ? (j.b >= 10 ? "gagne" : "") : j.s === max && max ? "gagne" : "", note: `${j.b}/${taille(p.opts)}`, parti: !present(j) }))) + (foule ? `<div class="cadre"><h2>Classement</h2><ol class="rangs">${cl.map((j) => `<li class="${j.moi ? "moi" : ""}"><span class="r">${rang(j.r)}</span>${pastille(j.av, j.n, j.ph, j.cd)}<b>${esc(j.n)}</b><small>${j.b}/${taille(p.opts)}</small><strong>${j.s}</strong></li>`).join("")}</ol></div>` : "") +
    `<div class="cadre salle">${s?.hote ? (s.enigme ? `<section>${niveauxEnigme(s.enigme)}</section>` : `<section>${escalier(s.niveau)}${typeReponse(s.libre)}</section>${mosaique(s.cats)}`) : ""}<section class="actions"><div class="rang">${actions}<button class="bouton clair" id="quitter">Menu principal</button></div>
    ${s && !foule ? `<p>Manches gagnées : ${joueurs().map((j) => `${esc(j.n)} ${j.w}`).join(", ")}</p>` : ""}</section>
    ${seul ? "" : detail(p, cl)}<section class="actions"><h2>Vos réponses</h2><ol class="recap">${p.qs.map((q, i) => { const r = p.rep[i]?.[0] ?? -1, ok = Regles.juste(q, p.rep[i]); return `<li class="${ok ? "ok" : ""}"><b>${i + 1}</b><div><span>${txt(q.q)}</span>${q.figs ? `<div class="mini">${q.fig ? `<div>${Figures.enonce(q.fig)}</div>` : ""}<div>${Figures.choix(q.figs[q.bon], q.reponse)}</div></div>` : ""}<strong>${txt(q.reponse)}</strong>${ok ? "" : `<span>${r === -1 ? "Vous n'avez pas répondu." : `Votre réponse : ${txt(typeof r === "string" ? r : q.c[r])}`}</span>`}<p>${txt(q.e.court)}</p>${seul || foule ? "" : `<p class="autres">${p.eux.filter((j) => !j.moi).map((j) => `<span class="${gain(j, i) ? "ok" : ""}"><b>${esc(j.n)}</b> ${txt(aDit(j, i))}</span>`).join("")}</p>`}</div></li>`; }).join("")}</ol></section></div>`;
  if (resultats.h !== p.id + html || !$(".recap")) { resultats.h = p.id + html; vue.innerHTML = html; }
  if (s?.hote) majCats(s.cats);
}
async function solo(n, o = moi, entraine = false) {
  if (!o.enigme) moi.niveau = n; else if (o !== moi) moi.enigme = o.enigme;
  garde("moi", moi);
  if (solo.occupe) return;
  solo.occupe = true; const jeton = preparation;
  try { const g = await nouvelle(n, { cats: [...o.cats], libre: o.libre, enigme: o === moi ? (moi.jeu === "enigmes" ? moi.enigme : 0) : o.enigme }); if (jeton === preparation && !salle) demarre({ ...g, entraine }); }
  catch (e) { annonce(e.message); } finally { solo.occupe = false; }
}

/* ---------- défi du jour : corrigé et chronométré par le serveur ---------- */
async function insiste(nom, corps, encore) {
  for (let e = 0; ; e++) {
    try { return await api(nom, corps); } catch (x) { if (e === 3 || !encore()) throw x; await new Promise((ok) => setTimeout(ok, 800 * (e + 1))); }
  }
}
async function defi() {
  if (defi.occupe || salle) return;
  defi.occupe = true; const jeton = ++preparation;
  vueActuelle = "charge"; enJeu(true);
  vue.innerHTML = '<div class="cadre etroit attente" role="status"><h1>Votre défi arrive</h1><p>Un instant.</p></div>';
  try {
    const r = await insiste("defi", {}, () => jeton === preparation);
    if (jeton !== preparation) return;
    partie = { id: "defi-" + r.jour, defi: true, jour: r.jour, niveau: 0, opts: {}, qs: [], rep: r.rep, i: 0, phase: "pose", cache: {}, notes: new Map(), eux: [{ peer: "moi", n: moi.n || "Vous", av: moi.av, ph: photoDe(), cd: cadreDe(), moi: true }] };
    scrollTo(0, 0); ouvreDefi(partie, r);
  } catch (e) { if (jeton === preparation) { quitte(); annonce(e.message); } } finally { defi.occupe = false; }
}
function ouvreDefi(p, r) {
  r.qs.forEach((x, i) => (p.qs[i] = x)); p.rep = r.rep;
  if (r.fini) { p.i = NB - 1; return fin(); }
  p.i = r.i; p.qs[r.i] = r.question; p.avance = r.ecoule;
  pose();
}
const perdu = (p) => { if (partie === p) { quitte(); annonce("Connexion perdue. Votre défi est gardé : reprenez-le depuis l'accueil."); } };
async function corrige(p, c) {
  $("#suite").textContent = "Correction…"; tic();
  try {
    const r = await insiste("defiRepond", { jour: p.jour, i: p.i, c }, () => partie === p);
    if (partie !== p) return;
    p.qs[p.i] = r.question; p.rep[p.i] = r.rep; p.mis = r.rep[1] * r.question.duree * 1000;
    revele();
  } catch { perdu(p); }
}
async function suiteDefi(p) {
  if (p.charge) return;
  p.charge = true; if ($("#suivante")) $("#suivante").disabled = true;
  try { const r = await insiste("defi", { jour: p.jour }, () => partie === p); if (partie === p) ouvreDefi(p, r); } catch { perdu(p); } finally { p.charge = false; }
}

/* ---------- aujourd'hui, classement et face à face ---------- */
const s_ = (n) => (n > 1 ? "s" : ""), nombre = (n) => n.toLocaleString("fr-FR");
const badge = (i) => `<span class="ligue l${i}">${LIGUES[i][0]}</span>`;
async function blocJour() {
  if (!etat.comptes) return;
  const texte = "<h2>Défi du jour</h2><p>Vingt questions du niveau 1 au niveau 10, les mêmes pour tous. Un seul essai.</p>", cl = '<button class="bouton clair" id="versClassement" type="button">Classement</button>';
  if (!etat.moi) { $("#jour").innerHTML = `<div class="defi">${texte}<div class="rang"><button class="bouton fort" id="versCompte" type="button">Créer un compte pour jouer</button>${cl}</div></div>`; return; }
  let j;
  try { j = await api("jour", {}); } catch (e) { if ($("#jour")) $("#jour").textContent = e.message; return; }
  if (!$("#jour")) return;
  const d = j.defi, r = j.recompense, suivante = LIGUES[j.ligue.i + 1];
  $("#jour").innerHTML = `<div class="defi">${d.fini ? `<h2>Défi du jour terminé</h2><p>${d.score} points, ${d.bonnes}/20. Le prochain arrive à minuit.</p>` : texte}<div class="rang">${d.fini ? '<button class="bouton" id="versDefi" type="button">Revoir mes réponses</button>' : `<button class="bouton fort" id="versDefi" type="button">${d.i ? `Reprendre à la question ${d.i + 1}` : "Jouer le défi"}</button>`}${cl}</div></div>
    <dl><div><dt>Jours d'affilée</dt><dd>${j.serie}</dd><dd class="note">${j.joue ? "Journée validée" : j.serie ? "Jouez aujourd'hui pour continuer" : "Terminez une manche pour commencer"}</dd></div>
    <div><dt>Récompense du jour</dt><dd>${r.etoiles} étoiles</dd><dd class="note">${r.prise ? `Reçue. Total : ${nombre(j.etoiles)}` : j.joue ? '<button class="bouton" id="recompense" type="button">Recevoir</button>' : "Après une manche terminée"}</dd></div>
    <div><dt>Ligue</dt><dd>${badge(j.ligue.i)}</dd><dd class="note">${nombre(j.ligue.points)} points${suivante ? `, ${suivante[0]} à ${nombre(suivante[1])}` : ""}</dd></div></dl>`;
}
const jourCourt = (j) => new Date(j + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
async function pageClassement() {
  let c, r;
  try { [c, r] = await Promise.all([api("classement", {}), etat.moi ? api("rivaux", {}) : null]); } catch (e) { return annonce(e.message); }
  if (partie || salle || bac.actif() || vueActuelle === "charge") return;
  vueActuelle = "classement"; enJeu(false); document.body.style.removeProperty("--fondJeu"); scrollTo(0, 0);
  const l = (x) => `<li class="${x.moi ? "moi" : ""}"><span class="r">${rang(x.rang)}</span>${pastille(x.couleur, x.pseudo, "", x.cadre)}<b>${esc(x.pseudo)}</b>${badge(x.ligue)}<strong>${nombre(x.score)}</strong></li>`;
  const duel = (a) => {
    const n = a.gagnes + a.perdus + a.nuls, e = r.semaine - a.semaine, bilan = !n ? "Aucune manche ensemble pour l'instant" : a.gagnes > a.perdus ? "Vous menez" : a.gagnes < a.perdus ? `${esc(a.pseudo)} mène` : "Égalité parfaite";
    return `<li><span class="ami">${pastille(a.couleur, a.pseudo, a.photo, a.cadre)}<span><b>${esc(a.pseudo)}</b><small>${bilan}${a.nuls ? `, ${a.nuls} égalité${s_(a.nuls)}` : ""}</small></span></span><span class="duel"><b>${a.gagnes} – ${a.perdus}</b><small>Semaine : ${e ? `${nombre(Math.abs(e))} point${s_(Math.abs(e))} ${e > 0 ? "d'avance" : "de retard"}` : "à égalité"}</small></span></li>`;
  };
  vue.innerHTML = `<div class="cadre haut"><h1>Classement de la semaine</h1><p class="sousTitre">Du ${jourCourt(c.du)} au ${jourCourt(c.au)}, tous les joueurs du site. Seuls les points du défi du jour comptent.</p><div class="rang retour"><button class="bouton clair" id="versAccueil" type="button">Menu principal</button></div></div>
  <div class="cadre deux"><section><h2>Les 50 premiers</h2>${c.tete.length ? `<ol class="rangs ligues">${c.tete.map(l).join("")}</ol>` : "<p>Personne n'a encore joué cette semaine. La première place est libre.</p>"}
      ${c.je && c.je.rang > 50 ? `<h3>Votre place sur ${nombre(c.nb)}</h3><ol class="rangs ligues">${l(c.je)}</ol>` : ""}${c.avant.length ? `<h3>Podium de la semaine dernière</h3><ol class="rangs ligues">${c.avant.map(l).join("")}</ol>` : ""}</section>
    <section><h2>Face à face avec vos amis</h2>${!r ? '<p>Créez un compte et ajoutez vos amis pour suivre vos duels.</p><button class="bouton clair" id="versCompte" type="button">Créer un compte</button>' : r.amis.length ? `<p>Manches gagnées l'un contre l'autre, puis écart de points aux défis de la semaine.</p><ul class="liste">${r.amis.map(duel).join("")}</ul>` : '<p>Ajoutez un ami pour suivre vos duels.</p><button class="bouton clair" id="versCompte" type="button">Ajouter un ami</button>'}
      <h2>Les ligues</h2><p>Votre ligue dépend des points gagnés aux défis des trente derniers jours.</p><ul class="liste">${LIGUES.map((x, i) => `<li>${badge(i)}<span>${i ? `à partir de ${nombre(x[1])} points` : "au départ"}</span></li>`).join("")}</ul></section></div>`;
}

/* ---------- mini-bac ---------- */
const bac = Minibac({ $, vue, esc, pastille, moi, garde, annonce, bip, enJeu, segments, visibilite, identite, rejoindre, retour: () => accueil(), amis: () => amisAInviter(),
  profil: () => ({ n: moi.n, av: moi.av, ph: photoDe(), cd: cadreDe() }), nomVue: (v) => { vueActuelle = v; document.body.style.removeProperty("--fondJeu"); }, apresEtat: () => publieHall(), apresEntree: () => ecouteHall() });

/* ---------- mots fléchés ---------- */
const fleches = Fleches({ $, vue, esc, api, lit, garde, annonce, bip, enJeu, segments, nomVue: (v) => { vueActuelle = v; document.body.style.removeProperty("--fondJeu"); } });

/* ---------- photo de profil ---------- */
const camera = $("#camera"), video = $("#video"), apercu = $("#apercu");
let flux = null;
const etape = (prise) => { video.hidden = prise; apercu.hidden = !prise; $("#declenche").hidden = prise; $("#gardePhoto").hidden = $("#reprendre").hidden = !prise; };
// carré centré de 256 pixels ; la copie sur canevas retire aussi le lieu et la date cachés dans l'image
function carre(source, l, h, miroir) {
  const c = Math.min(l, h), g = apercu.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
  if (miroir) g.setTransform(-1, 0, 0, 1, 256, 0);
  g.imageSmoothingQuality = "high"; g.drawImage(source, (l - c) / 2, (h - c) / 2, c, c, 0, 0, 256, 256);
}
async function ouvreCamera() {
  $("#cameraTexte").textContent = "Autorisez la caméra si le navigateur le demande.";
  etape(false); $("#declenche").disabled = true; camera.showModal();
  try {
    const f = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } }, audio: false });
    if (!camera.open) return f.getTracks().forEach((t) => t.stop());
    flux = f; video.srcObject = f; await video.play();
    $("#cameraTexte").textContent = ""; $("#declenche").disabled = false;
  } catch (e) {
    if (!camera.open) return;
    camera.close();
    // pas de caméra directe : sur téléphone, on ouvre l'appareil photo du système
    if (matchMedia("(pointer:coarse)").matches && e?.name !== "NotAllowedError") return $("#fichierCamera").click();
    $("#retourPhoto").textContent = e?.name === "NotAllowedError" ? "La caméra est bloquée. Autorisez-la dans les réglages du navigateur pour ce site, ou choisissez une image." : "Aucune caméra trouvée. Choisissez plutôt une image.";
  }
}
camera.addEventListener("close", () => { flux?.getTracks().forEach((t) => t.stop()); flux = null; video.srcObject = null; });
async function enregistrePhoto() {
  try {
    etat.moi.photo = (await api("photo", { img: apercu.toDataURL("image/jpeg", 0.85).split(",")[1] })).photo;
    camera.close(); await compte(); annonce("Photo enregistrée.");
  } catch (e) { $("#cameraTexte").textContent = e.message; if (!camera.open) annonce(e.message); }
}
async function lisImage(f) {
  if (!f) return;
  try {
    const url = URL.createObjectURL(f), img = new Image();
    img.src = url; await img.decode(); carre(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(url);
    $("#cameraTexte").textContent = ""; etape(true); if (!camera.open) camera.showModal();
  } catch { $("#retourPhoto").textContent = "Cette image ne peut pas être lue. Essayez une photo JPEG ou PNG."; }
}

/* ---------- commandes ---------- */
// change un réglage : dans la salle si on est l'hôte, sinon sur l'accueil
function regle(o) {
  if (salle) { if (!salle.hote) return; Object.assign(salle, o); salle.room.presence(reglagesDe(salle)); publieHall(); dessine(); }
  else { Object.assign(moi, o); majAccueil(); }
}
function change(jeu) { moi.jeu = jeu; garde("moi", moi); if (!partie && !salle) accueil(); }
const copie = (t, ok) => navigator.clipboard.writeText(t).then(() => annonce(ok), () => annonce(`Copie refusée. À recopier : ${t}`));
const action = async (nom, corps, apres) => { try { await api(nom, corps); await apres?.(); } catch (e) { annonce(e.message); } };
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  const d = b.dataset, ici = salle || moi;
  if (bac.clic(b) || fleches.clic(b)) return;
  if (d.enigme) return regle({ enigme: +d.enigme });
  if (d.choix) return repond(+d.choix);
  if (d.av) { return action("couleur", { couleur: +d.av }, () => { etat.moi.couleur = +d.av; appliqueCompte(); return compte(); }); }
  if (d.mode) return regle({ mode: +d.mode });
  if (d.libre) return regle({ libre: d.libre === "true" });
  if (d.ouverte) return regle({ ouverte: d.ouverte === "true" });
  if (d.niveau) return regle({ niveau: +d.niveau });
  if (d.toutes) return regle({ cats: d.toutes === "1" ? [...CLES] : [] });
  if (d.cat) return regle({ cats: CLES.filter((c) => (c === d.cat ? !ici.cats.includes(c) : ici.cats.includes(c))) });
  if (d.code) return entre(d.code, false);
  if (d.contour) { b.disabled = true; return action("contour", { i: +d.contour }, () => { etat.moi.cadre = +d.contour; return compte(); }).then(() => (b.disabled = false)); }
  if (d.accepter) return action("accepter", { id: +d.accepter }, compte);
  if (d.retirer) return action("retirer", { id: +d.retirer }, compte);
  if (d.inviter) { b.disabled = true; return action("inviter", { id: +d.inviter, code: salle?.code || bac.code() }, () => { b.textContent = "Invité"; }); }
  const f = { prendrePhoto: ouvreCamera, choisirPhoto: () => $("#fichier").click(), fermeCamera: () => camera.close(), gardePhoto: enregistrePhoto,
    declenche: () => { carre(video, video.videoWidth, video.videoHeight, true); etape(true); bip(880); },
    reprendre: () => { if (flux) return etape(false); camera.close(); $("#fichier").click(); },
    retirePhoto: () => action("photo", { img: null }, () => { etat.moi.photo = null; return compte(); }),
    jouer: () => (moi.mode < 2 ? solo(moi.niveau, moi, !moi.mode) : entre(nouveauCode(), true)), lancer: lance, quitter: quitte, suivante: avance, passer: () => repond(-1),
    encore: () => solo(partie.niveau, partie.opts, partie.entraine), monter: () => (partie.opts.enigme ? solo(1, { ...partie.opts, enigme: partie.opts.enigme + 1 }, partie.entraine) : solo(partie.niveau + 1, partie.opts, partie.entraine)), indice,
    ongletQuiz: () => change("quiz"), ongletEnigmes: () => change("enigmes"),
    copier: () => copie(salle?.code || bac.code(), "Code copié."), copierLien: () => copie(`${location.origin}/#${salle?.code || bac.code()}`, "Lien copié."),
    versCompte: () => { creation = !etat.moi; compte(); }, versAccueil: () => accueil(), versDefi: defi, versClassement: () => { if (partie) quitte(); pageClassement(); }, pret, pause,
    recompense: () => { b.disabled = true; action("recompense", {}, () => annonce("Récompense reçue. Dépensez vos étoiles dans votre compte.")).then(blocJour); }, bascule: () => { creation = !creation; compte(); },
    compte: () => { if (partie || salle || bac.actif()) return annonce("Terminez ou quittez la partie pour ouvrir votre compte."); compte(); },
    deconnexion: () => action("deconnexion", {}, () => location.reload()),
    accepteInvitation: () => { $("#invitation").hidden = true; const c = invite; if (partie || salle || bac.actif()) quitte(); entre(c, false); }, refuseInvitation: () => { $("#invitation").hidden = true; },
    menu: demandeMenu, rester: fermeDialogue, partir: quitte, logo: () => (partie || salle || fleches.actif() || bac.actif() ? demandeMenu() : accueil()) }[b.id];
  f?.();
});
document.addEventListener("input", (e) => {
  const { id, value } = e.target;
  if (id === "pseudo") { moi.n = nomPropre(value); garde("moi", moi); }
  // curseur et case du nombre de joueurs restent d'accord
  if (id === "foule" || (id === "fouleNb" && +value >= MIN_FOULE && +value <= MAX_FOULE)) { moi.foule = entier(value, MIN_FOULE, MAX_FOULE); $(id === "foule" ? "#fouleNb" : "#foule").value = moi.foule; majAccueil(); }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "fouleNb") { moi.foule = entier(e.target.value, MIN_FOULE, MAX_FOULE); $("#foule").value = $("#fouleNb").value = moi.foule; majAccueil(); }
  if (e.target.type === "file") { lisImage(e.target.files[0]); e.target.value = ""; }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = e.target.id, bouton = e.target.querySelector("button:not([type=button])");
  if (id === "bacForm") return bac.finit();
  if (id === "ecrit") { const v = $("#reponse").value.trim(); return v ? essaie(v) : $("#reponse").focus(); }
  if (id === "rejoindre") { const c = $("#code").value.trim().toUpperCase(); return /^[A-Z]{4,5}$/.test(c) ? entre(c, false) : accueilErreur("Le code contient 4 lettres, ou 5 pour le mini-bac."); }
  bouton.disabled = true;
  try {
    if (id === "inscription" || id === "connexion") { await api(id, { pseudo: $("#cPseudo").value.trim(), mdp: $("#cMdp").value, couleur: moi.av }); return location.reload(); }
    if (id === "suppression") { await api(id, { mdp: $("#sMdp").value }); return location.reload(); }
    if (id === "ajoutAmi") { const r = await api("ami", { pseudo: $("#pseudoAmi").value.trim() }); await compte(); $("#retourAmi").textContent = r.message; }
  } catch (x) { const z = $({ suppression: "#erreurSup", ajoutAmi: "#retourAmi" }[id] || "#erreurCompte"); if (z) z.textContent = x.message; }
  bouton.disabled = false;
});
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || dialogue.open || camera.open || partie?.phase !== "pose" || partie.qs[partie.i].libre) return;
  const i = /^[1-4]$/.test(e.key) ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase());
  if (i >= 0 && e.key.length === 1) repond(i);
});

/* ---------- démarrage ---------- */
moi.n = nomPropre(moi.n); moi.av = entier(moi.av, 0, 5); moi.niveau = entier(moi.niveau, 1, 10); moi.mode = entier(moi.mode, 0, 5); moi.foule = entier(moi.foule, MIN_FOULE, MAX_FOULE);
moi.enigme = entier(moi.enigme, 1, 3); moi.cats = Regles.options({ cats: moi.cats }).cats; moi.libre = moi.libre === true; moi.ouverte = moi.ouverte !== false;
majSon();
// lien d'invitation : adresse du site suivie de #CODE
function suisLien() {
  const c = location.hash.slice(1).toUpperCase();
  if (/^(ENIGMES|FLECHES)$/.test(c) && !partie && !salle && !bac.actif()) return c === "ENIGMES" ? change("enigmes") : fleches.accueil();
  if (c === "MINIBAC") return partie || salle || bac.actif() ? undefined : bac.accueil();
  if (!/^[A-Z]{4,5}$/.test(c)) return;
  history.replaceState(null, "", location.pathname);
  if (!partie && !salle && !bac.actif()) entre(c, false);
}
addEventListener("hashchange", suisLien);
accueil();
(async () => {
  try { etat = await api("etat"); } catch {}
  appliqueCompte();
  if (!partie && !salle && vueActuelle === "accueil") accueil();
  if (vueActuelle === "bac") bac.accueil();
  suisLien();
})();
}
