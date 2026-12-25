{
const $ = (s) => document.querySelector(s), vue = $("#vue");
const esc = (s) => String(s).replace(/« /g, "«\u00a0").replace(/ ([»:?;!%])/g, "\u00a0$1").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lit = (k, d) => { try { return JSON.parse(localStorage.getItem("vsv-" + k)) ?? d; } catch { return d; } };
const garde = (k, v) => { try { localStorage.setItem("vsv-" + k, JSON.stringify(v)); } catch {} };
const { NIVEAUX, NB, DOMAINES, points } = Moteur;
const COULEURS = ["Rouge", "Bleu", "Vert", "Violet", "Ocre", "Gris"];
const pastille = (av, n) => `<span class="pastille c${av}" aria-hidden="true">${esc([...(n || "?")][0].toUpperCase())}</span>`;
const MODES = ["Solo", "1 v 1", "1 v 1 v 1", "4 joueurs"];
const CLES = Object.keys(DOMAINES);

const moi = lit("moi", { n: "", av: Math.floor(Math.random() * 6), niveau: 1, mode: 1, cats: CLES, libre: false, ouverte: true });
const vues = new Set(lit("vues", []));
const records = lit("records", {});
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
const pupitre = (p, tag = "div", attr = "") => `<${tag} ${attr} class="pupitre ${p.vide ? "vide" : ""} ${p.moi ? "moi" : ""} ${p.parti ? "parti" : ""} ${p.humeur || ""}"><div class="boite">${pastille(p.av || 0, p.vide ? "" : p.n)}<b>${esc(p.n)}</b><span class="gros">${esc(p.score)}</span><small>${esc(p.note || "")}</small></div></${tag}>`;
const scene = (titre, ps, compact) => `<section class="scene ${compact ? "compact" : ""}">${titre ? `<div class="titre">${titre}</div>` : ""}<div class="pupitres">${ps.map((p) => pupitre(p)).join("")}</div></section>`;
const escalier = (n, actif = true) => `<fieldset><legend>Niveau <span id="nomNiveau">${n} : ${NIVEAUX[n - 1]}</span></legend><div class="escalier">${NIVEAUX.map((x, i) => `<button type="button" data-niveau="${i + 1}" style="--n:${i}" class="${i + 1 < n ? "sous" : ""}" aria-pressed="${i + 1 === n}" aria-label="Niveau ${i + 1}, ${x}" ${actif ? "" : "disabled"}>${i + 1}</button>`).join("")}</div></fieldset>`;
const segments = (titre, nom, choix, actuel) => `<fieldset><legend>${titre}</legend><div class="modes">${choix.map(([v, t]) => `<button type="button" data-${nom}="${v}" aria-pressed="${String(v) === String(actuel)}">${t}</button>`).join("")}</div></fieldset>`;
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
function accueil(erreur = "") {
  enJeu(false); vueActuelle = "accueil"; document.body.style.removeProperty("--fondJeu");
  vue.innerHTML = `<div class="hero"><div class="cadre"><h1>Vingt questions pour vous départager</h1>
  <div class="prepare"><section class="panneau">
    ${etat.moi ? `<div class="identite">${pastille(etat.moi.couleur, etat.moi.pseudo)}<b>${esc(etat.moi.pseudo)}</b></div>` : `<label class="champ"><span>Votre pseudo</span><input id="pseudo" maxlength="14" autocomplete="nickname" value="${esc(moi.n)}" placeholder="Ex. Camille"></label>`}
    ${segments("Joueurs", "mode", MODES.map((m, i) => [i + 1, m]), moi.mode)}
    ${typeReponse(moi.libre)}<div id="zoneAcces">${visibilite(moi.ouverte)}</div>
    ${escalier(moi.niveau)}
    <button class="bouton fort" id="jouer" type="button"></button><p class="petit" id="record"></p><p class="erreur" id="erreur" role="alert">${esc(erreur)}</p>
  </section>${mosaique(moi.cats)}</div></div></div>
  <div class="cadre trois">
    <section><h2>Rejoindre avec un code</h2><form id="rejoindre" class="rang"><input id="code" maxlength="4" placeholder="ABCD" aria-label="Code de la partie, 4 lettres" autocomplete="off" autocapitalize="characters"><button class="bouton">Rejoindre</button></form></section>
    <section><h2>Parties ouvertes</h2><ul class="liste" id="ouvertes"><li>Connexion en cours…</li></ul></section>
    <section><h2>Vos amis</h2><div id="amisAccueil"></div></section>
  </div>`;
  majAccueil(); ecouteHall(); amisAccueil();
}
function majAccueil() {
  appuie("mode", moi.mode); appuie("libre", moi.libre); appuie("ouverte", moi.ouverte);
  $("#zoneAcces").hidden = moi.mode === 1;
  majNiveau(moi.niveau); majCats(moi.cats);
  const r = records[moi.niveau];
  $("#record").textContent = r ? `Votre record à ce niveau : ${r.p} points, ${r.b}/20.` : "Pas encore de record à ce niveau.";
  $("#jouer").textContent = !moi.cats.length ? "Choisissez une catégorie" : moi.mode === 1 ? "Jouer en solo" : `Créer une partie ${moi.ouverte ? "ouverte" : "fermée"}`;
  $("#jouer").disabled = !moi.cats.length;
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
const ligneAmi = (a, boutons) => `<li><span class="ami">${pastille(a.couleur, a.pseudo)}<span><b>${esc(a.pseudo)}</b>${"enLigne" in a ? `<small class="${a.enLigne ? "la" : ""}">${a.enLigne ? "En ligne" : "Hors ligne"}</small>` : ""}</span></span><span class="rang">${boutons}</span></li>`;
async function amisAccueil() {
  const z = $("#amisAccueil");
  if (!etat.moi) { z.innerHTML = etat.comptes ? `<p>Créez un compte pour garder vos statistiques et inviter vos amis.</p><button class="bouton clair" id="versCompte" type="button">Créer un compte</button>` : "<p>Les comptes ne sont pas encore activés sur ce site. Vous pouvez jouer sans.</p>"; return; }
  try {
    const p = await api("profil", {}), l = p.amis.filter((a) => a.enLigne);
    if (!$("#amisAccueil")) return;
    $("#amisAccueil").innerHTML = (p.recues.length ? `<p><b>${p.recues.length} demande${p.recues.length > 1 ? "s" : ""} d'ami en attente.</b></p>` : "") + `<ul class="liste">${l.map((a) => ligneAmi(a, "")).join("") || `<li>${p.amis.length ? "Aucun ami en ligne pour l'instant." : "Ajoutez vos amis avec leur pseudo."}</li>`}</ul><button class="bouton clair" id="versCompte" type="button">Gérer mes amis</button>`;
  } catch (e) { if (z.isConnected) z.textContent = e.message; }
}
let creation = false;
async function compte() {
  vueActuelle = "compte"; enJeu(false); scrollTo(0, 0);
  if (!etat.comptes) { vue.innerHTML = `<div class="hero"><div class="cadre etroit"><h1>Mon compte</h1><section class="panneau"><p>Les comptes ne sont pas encore activés sur ce site : il lui faut une base de données. Vous pouvez jouer normalement sans compte.</p><button class="bouton" id="versAccueil" type="button">Menu principal</button></section></div></div>`; return; }
  if (!etat.moi) {
    vue.innerHTML = `<div class="hero"><div class="cadre etroit"><h1>${creation ? "Créer un compte" : "Se connecter"}</h1><section class="panneau"><form id="${creation ? "inscription" : "connexion"}" class="formulaire">
      <label class="champ"><span>Pseudo</span><input id="cPseudo" maxlength="14" autocomplete="username" required value="${esc(moi.n)}"></label>
      <label class="champ"><span>Mot de passe</span><input id="cMdp" type="password" maxlength="100" autocomplete="${creation ? "new-password" : "current-password"}" required ${creation ? 'minlength="8"' : ""}></label>
      ${creation ? "<p class=\"petit\">Au moins 8 caractères. Aucune adresse e-mail n'est demandée : notez bien votre mot de passe, il ne pourra pas être récupéré.</p>" : ""}
      <p class="erreur" id="erreurCompte" role="alert"></p><button class="bouton fort">${creation ? "Créer mon compte" : "Me connecter"}</button></form>
      <div class="rang"><button class="bouton clair" id="bascule" type="button">${creation ? "J'ai déjà un compte" : "Créer un compte"}</button><button class="bouton clair" id="versAccueil" type="button">Menu principal</button></div></section></div></div>`;
    return;
  }
  let p;
  try { p = await api("profil", {}); } catch (e) { annonce(e.message); return accueil(); }
  if (vueActuelle !== "compte") return;
  const pc = p.parties ? Math.round((p.bonnes / (p.parties * NB)) * 100) : 0;
  const dom = p.domaines.filter((d) => DOMAINES[d.d] && d.total).map((d) => ({ ...d, t: Math.round((d.ok / d.total) * 100) })).sort((a, b) => b.t - a.t);
  const chiffre = (v, t) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
  vue.innerHTML = `<div class="hero"><div class="cadre"><div class="identite grand">${pastille(etat.moi.couleur, etat.moi.pseudo)}<h1>${esc(etat.moi.pseudo)}</h1></div>
    <dl class="chiffres">${chiffre(p.parties, "Manches jouées")}${chiffre(`${p.victoires}/${p.duels}`, "Victoires à plusieurs")}${chiffre(pc + " %", "Bonnes réponses")}${chiffre(p.record, "Meilleur score")}</dl></div></div>
  <div class="cadre deux">
    <section><h2>Mes amis</h2><form id="ajoutAmi" class="rang"><input id="pseudoAmi" maxlength="14" placeholder="Pseudo exact" aria-label="Pseudo de l'ami à ajouter" autocomplete="off" required><button class="bouton">Ajouter</button></form><p class="petit" id="retourAmi" role="status"></p>
      ${p.recues.length ? `<h3>Demandes reçues</h3><ul class="liste">${p.recues.map((a) => ligneAmi(a, `<button class="bouton" type="button" data-accepter="${a.id}">Accepter</button><button class="lien" type="button" data-retirer="${a.id}">Refuser</button>`)).join("")}</ul>` : ""}
      <ul class="liste">${p.amis.map((a) => ligneAmi(a, `<span class="petit">${a.victoires} victoire${a.victoires > 1 ? "s" : ""}, record ${a.record}</span><button class="lien" type="button" data-retirer="${a.id}" aria-label="Retirer ${esc(a.pseudo)}">Retirer</button>`)).join("") || "<li>Aucun ami pour l'instant.</li>"}</ul>
      ${p.envoyees.length ? `<h3>Demandes envoyées</h3><ul class="liste">${p.envoyees.map((a) => ligneAmi(a, `<button class="lien" type="button" data-retirer="${a.id}">Annuler</button>`)).join("")}</ul>` : ""}</section>
    <section><h2>Réussite par catégorie</h2>${dom.length ? `<ul class="barres">${dom.map((d) => `<li><span>${DOMAINES[d.d]}</span><i><b style="width:${d.t}%;background:${COULEUR[d.d]}"></b></i><span>${d.t} %</span></li>`).join("")}</ul>` : "<p>Jouez une première manche pour voir vos points forts.</p>"}</section>
    <section><h2>Dernières manches</h2><ul class="liste">${p.dernieres.map((x) => `<li><span><b>Niveau ${x.niveau}</b>, ${x.libre ? "réponses écrites" : "choix multiples"}<small>${new Date(x.le).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}, ${x.nb === 1 ? "solo" : `${x.nb} joueurs${x.gagne ? ", gagnée" : ""}`}</small></span><span><b>${x.score}</b> points, ${x.bonnes}/20</span></li>`).join("") || "<li>Aucune manche enregistrée.</li>"}</ul></section>
    <section><h2>Réglages du compte</h2><fieldset><legend>Ma couleur</legend><div class="avatars">${COULEURS.map((m, i) => `<button type="button" data-av="${i}" aria-pressed="${i === etat.moi.couleur}" aria-label="${m}">${pastille(i, etat.moi.pseudo)}</button>`).join("")}</div></fieldset>
      <div class="rang"><button class="bouton" id="versAccueil" type="button">Menu principal</button><button class="bouton clair" id="deconnexion" type="button">Me déconnecter</button></div>
      <details><summary>Supprimer mon compte</summary><form id="suppression" class="formulaire"><p>Votre compte, vos statistiques et vos amis seront effacés définitivement.</p><label class="champ"><span>Mot de passe</span><input id="sMdp" type="password" autocomplete="current-password" required></label><p class="erreur" id="erreurSup" role="alert"></p><button class="bouton clair">Supprimer définitivement</button></form></details></section>
  </div>`;
}
let invite = null;
Reseau.ecoute((m) => {
  if (m.t === "invite" && /^[A-Z]{4}$/.test(m.code)) { invite = m.code; $("#invitationTexte").textContent = `${nomPropre(m.de)} vous invite à jouer.`; $("#invitation").hidden = false; }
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
  const t = hall.peers().map((p) => p.presence?.o).filter((o) => o && /^[A-Z]{4}$/.test(o.c) && o.k > 0 && o.k < o.m);
  ul.innerHTML = t.slice(0, 6).map((o) => `<li><span><b>${esc(nomPropre(o.n))}</b>, niveau ${+o.l | 0}<small>${o.r ? "Réponses écrites" : "Choix multiples"}, ${+o.k | 0}/${+o.m | 0} joueurs</small></span><button class="bouton" data-code="${o.c}" type="button">Entrer</button></li>`).join("") || "<li>Aucune partie en attente. Créez la vôtre en accès ouvert.</li>";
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
  const x = p.presence || {}, g = x.g && typeof x.g === "object" ? x.g : null;
  return { peer: String(p.peer), moi: !!p.sameTab, n: nomPropre(x.n), av: entier(x.av, 0, 5), hote: x.h === true, cap: entier(x.cap, 2, 4), niveau: entier(x.l, 1, 10), cats: Moteur.options({ cats: x.c }).cats, libre: x.m === true, ouverte: x.v === true, w: entier(x.w, 0, 999), rid: x.rid,
    a: Array.isArray(x.a) ? x.a.slice(0, NB).map((r) => Array.isArray(r) ? [typeof r[0] === "string" ? r[0].slice(0, 60) : Number.isInteger(r[0]) ? r[0] : -1, Math.min(1, Math.max(0, +r[1] || 0))] : [-1, 1]) : [],
    g: g && typeof g.id === "string" && typeof g.s === "string" && Array.isArray(g.pl) ? { id: g.id, s: g.s.slice(0, 40), l: entier(g.l, 1, 10), o: Moteur.options(g.o), pl: g.pl.slice(0, 4).map(String) } : null };
}
async function entre(code, creer) {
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
  const s = (salle = { room, code, hote: creer, pairs: [], cap: Math.max(2, moi.mode), niveau: moi.niveau, cats: moi.cats, libre: moi.libre, ouverte: moi.ouverte, w: 0, vu: creer, admis: creer });
  if (creer) room.presence({ n: moi.n, av: moi.av, h: true, ...reglagesDe(s), w: 0 });
  room.onPeers((peers) => { if (salle === s) { s.pairs = peers.map(propre); synchro(); } });
  if (!creer) setTimeout(() => { if (salle === s && !s.admis) { quitte(); accueilErreur(`Aucune partie avec le code ${code}.`); } }, 6000);
  attente();
}
const reglagesDe = (s) => ({ cap: s.cap, l: s.niveau, c: s.cats, m: s.libre, v: s.ouverte });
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
    s.room.presence({ n: moi.n, av: moi.av, w: 0 });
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
    for (const k of ["niveau", "cats", "libre", "ouverte"]) s[k] = hotes[0][k];
    const g = hotes[0].g;
    s.enCours = !!g && !g.pl.includes(s.ma);
    if (g && g.id !== s.fait && g.pl.includes(s.ma) && (!partie || partie.phase === "fin")) return demarre(g);
  }
  publieHall();
  if (partie) return partie.phase === "fin" ? resultats() : majJeu();
  attente();
}
function publieHall() {
  const s = salle;
  const o = s?.hote && s.ouverte && !(partie && partie.phase !== "fin") ? { c: s.code, n: moi.n, l: s.niveau, r: s.libre, k: joueurs().length || 1, m: s.cap } : null;
  if (JSON.stringify(o) === publieHall.dernier) return;
  publieHall.dernier = JSON.stringify(o);
  entreHall().then((h) => h?.presence({ o }));
}
const dessine = () => (partie?.phase === "fin" ? resultats() : attente());
function attente() {
  enJeu(false);
  const s = salle, js = joueurs(), peut = s.hote && js.length >= 2;
  const ps = Array.from({ length: Math.max(s.cap, js.length) }, (_, i) => js[i] ? { ...js[i], score: js[i].w, note: js[i].hote ? "Hôte" : "Prêt" } : { vide: true, n: "Place libre", score: "–" });
  vueActuelle = "attente"; document.body.style.removeProperty("--fondJeu");
  const html = scene(`<p>${s.ouverte ? "Partie ouverte" : "Partie fermée"}, code</p><div class="code">${esc(s.code)}</div><p>${s.admis ? (s.ouverte ? "Tout le monde peut entrer depuis l'accueil, ou avec ce code." : "Seules les personnes qui ont ce code ou le lien peuvent entrer.") : "Recherche de la partie…"}</p>`, ps) +
    `<div class="cadre salle">${s.hote ? `<section>${escalier(s.niveau)}${typeReponse(s.libre)}${visibilite(s.ouverte)}</section>${mosaique(s.cats)}` : `<section><h2>Niveau ${s.niveau}, ${NIVEAUX[s.niveau - 1].toLowerCase()}</h2><p>${s.libre ? "Vous écrirez vos réponses." : "Quatre choix par question."} Catégories : ${esc(nomCats(s.cats))}.</p></section>`}
    <section class="actions">${s.hote ? `<button class="bouton fort" id="lancer" ${peut && s.cats.length ? "" : "disabled"}>${!s.cats.length ? "Choisissez une catégorie" : peut ? `Lancer la manche à ${js.length}` : "En attente d'un adversaire"}</button>` : `<p><b>${s.enCours ? "Une manche est en cours. Vous jouerez la prochaine." : "L'hôte règle la partie et lance la manche."}</b></p>`}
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
function nouvelle(niveau, { cats, libre }) {
  const p = Moteur.prepare(niveau, { cats, libre }, vues);
  return { id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), s: p.graine, l: niveau, o: { cats, libre, t: p.t } };
}
function lance() {
  const s = salle;
  if (!s?.hote) return;
  const js = joueurs().slice(0, s.cap);
  if (js.length < 2) return annonce("Il faut au moins deux joueurs.");
  if (!s.cats.length) return;
  const g = { ...nouvelle(s.niveau, s), pl: js.map((p) => p.peer) };
  s.room.presence({ g });
  demarre(g);
}
const dialogue = $("#confirme");
const fermeDialogue = () => { if (dialogue.open) dialogue.close(); };
// bouton visible seulement pendant une manche
const enJeu = (oui) => ($("#menu").hidden = !oui);
function demandeMenu() {
  if (!partie || partie.phase === "fin") return quitte();
  $("#confirmeTexte").textContent = salle ? "Vous quitterez la partie. Les autres joueurs continueront sans vous." : "Votre manche en cours sera perdue.";
  partie.pause = salle ? 0 : performance.now(); // en solo, le chronomètre s'arrête
  dialogue.showModal();
}
dialogue.addEventListener("close", () => { if (partie?.pause) { partie.debut += performance.now() - partie.pause; partie.pause = 0; } });
function quitte() {
  jetonEntree++;
  clearInterval(horloge);
  if (partie) clearTimeout(partie.suite);
  const s = salle; salle = null; partie = null;
  fermeDialogue();
  s?.room.leave();
  publieHall(); accueil();
}

/* ---------- manche ---------- */
function demarre(g) {
  if (partie) clearTimeout(partie.suite);
  if (salle) salle.fait = g.id;
  const eux = salle ? g.pl.map((id) => { const p = salle.pairs.find((x) => x.peer === id); return { peer: id, n: p?.n || "Joueur", av: p?.av || 0, moi: id === salle.ma }; }) : [{ peer: "moi", n: moi.n || "Vous", av: moi.av, moi: true }];
  partie = { id: g.id, graine: g.s, niveau: g.l, opts: g.o, qs: Moteur.manche(g.s, g.l, g.o), eux, rep: [], i: 0, phase: "pose", cache: {} };
  salle?.room.presence({ rid: g.id, a: [] });
  publieHall();
  scrollTo(0, 0);
  pose();
}
function reponses(j) {
  if (j.moi) return partie.rep;
  const p = salle?.pairs.find((x) => x.peer === j.peer);
  if (p && p.rid === partie.id) partie.cache[j.peer] = p.a;
  return partie.cache[j.peer] || [];
}
const present = (j) => j.moi || !!salle?.pairs.some((p) => p.peer === j.peer);
const total = (j, n) => reponses(j).slice(0, n).reduce((t, r, i) => t + points(partie.qs[i], r), 0);
const bonnes = (j) => reponses(j).filter((r, i) => Moteur.juste(partie.qs[i], r)).length;

function pose() {
  const p = partie, q = p.qs[p.i];
  enJeu(true);
  p.phase = "pose"; p.debut = performance.now();
  vueActuelle = "jeu"; document.body.style.setProperty("--fondJeu", COULEUR[q.d]);
  vue.innerHTML = `<div class="plateau"><div class="filigrane">${embleme(q.d)}</div><div class="cadre jeu"><div class="info"><span class="domaine">${embleme(q.d)}${esc(DOMAINES[q.d])}</span><span>Niveau ${p.niveau}</span><span>Question ${p.i + 1}/${NB}</span></div>
  <div class="temps"><i></i></div><h2 class="question">${esc(q.q)}</h2>
  ${q.libre ? `<form id="ecrit" class="ecrit"><input id="reponse" maxlength="60" aria-label="Votre réponse" placeholder="${"nb" in q.libre ? "Écrivez un nombre" : "Écrivez votre réponse"}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="bouton fort" id="valider">Valider</button><button class="bouton clair" id="passer" type="button">Passer</button></form>`
    : `<div class="choix">${q.c.map((c, i) => `<button type="button" data-choix="${i}"><b>${"ABCD"[i]}</b><span>${esc(c)}</span></button>`).join("")}</div>`}
  <div class="suite" id="suite" role="status"></div></div></div><div id="sc"></div>`;
  if (q.libre) $("#reponse").focus({ preventScroll: true });
  majJeu();
  clearInterval(horloge);
  horloge = setInterval(tic, 100); tic();
}
function tic() {
  const p = partie;
  if (!p || p.pause || p.phase === "fin" || p.phase === "vu") return;
  const d = p.qs[p.i].duree * 1000, t = performance.now() - p.debut, reste = Math.max(0, 1 - t / d);
  const barre = $(".temps i");
  if (barre && p.phase === "pose") { barre.style.transform = `scaleX(${reste})`; barre.parentNode.classList.toggle("fin", reste < 0.25); }
  const autres = p.eux.filter((j) => !j.moi && present(j));
  // les autres ont déjà avancé (onglet endormi) : on rattrape sans les faire attendre
  if (p.phase === "pose" && autres.some((j) => reponses(j).length > p.i + 1)) repond(-1);
  if (p.phase === "pose" && !reste) repond($("#reponse")?.value.trim() || -1);
  if (p.phase === "attend" && (autres.every((j) => reponses(j).length > p.i) || t > d + 4000)) revele();
}
function repond(c) {
  const p = partie;
  if (!p || p.phase !== "pose") return;
  const t = Math.min(1, (performance.now() - p.debut) / (p.qs[p.i].duree * 1000));
  p.rep.push([c, Math.round(t * 1000) / 1000]);
  p.phase = "attend";
  salle?.room.presence({ a: p.rep });
  document.querySelectorAll("[data-choix]").forEach((b) => { b.disabled = true; b.classList.toggle("pris", +b.dataset.choix === c); });
  if ($("#reponse")) { for (const x of ["#reponse", "#valider", "#passer"]) $(x).disabled = true; }
  if (salle) $("#suite").textContent = "Réponse enregistrée. On attend les autres.";
  majJeu(); tic();
}
function revele() {
  const p = partie, q = p.qs[p.i], c = p.rep[p.i][0], ok = Moteur.juste(q, p.rep[p.i]);
  p.phase = "vu";
  vues.delete(q.k); vues.add(q.k); if (vues.size > 9000) vues.delete(vues.values().next().value);
  garde("vues", [...vues]);
  $(".choix")?.classList.add("lu"); $("#ecrit")?.classList.add(ok ? "juste" : "faux");
  document.querySelectorAll("[data-choix]").forEach((b) => { const i = +b.dataset.choix; b.disabled = true; b.classList.remove("pris"); if (i === q.bon) b.classList.add("juste"); else if (i === c) b.classList.add("faux"); });
  $("#suite").innerHTML = `<span>${ok ? `Bonne réponse, +${points(q, p.rep[p.i])} points` : `${c === -1 ? "Pas de réponse" : "Raté"}. C'était : ${esc(q.reponse)}.`}</span>${salle ? "" : `<button class="bouton fort" id="suivante">${p.i + 1 < NB ? "Question suivante" : "Voir le résultat"}</button>`}`;
  bip(...(ok ? [523, 784] : [220, 165]));
  majJeu();
  if (salle) p.suite = setTimeout(avance, 2800); else $("#suivante").focus({ preventScroll: true });
}
function avance() {
  const p = partie;
  if (!p || p.phase !== "vu") return;
  if (++p.i >= NB) { p.i = NB - 1; return fin(); }
  pose();
}
function majJeu() {
  const p = partie, z = $("#sc");
  if (!z || p.phase === "fin") return;
  const vu = p.phase === "vu", n = p.i + (vu ? 1 : 0);
  const html = scene("", p.eux.map((j) => {
    const r = reponses(j)[p.i], ok = Moteur.juste(p.qs[p.i], r);
    return { ...j, score: total(j, n), parti: !present(j), humeur: vu ? (ok ? "gagne" : "perd") : "", note: !present(j) ? "Déconnecté" : vu ? (ok ? "Juste" : "Raté") : r ? "A répondu" : "Réfléchit" };
  }), true);
  if (z.dataset.h !== html) { z.dataset.h = html; z.innerHTML = html; }
}
function fin() {
  const p = partie;
  p.phase = "fin"; clearInterval(horloge); fermeDialogue(); enJeu(false);
  const score = total(p.eux.find((j) => j.moi), NB), b = bonnes(p.eux.find((j) => j.moi));
  p.record = score > (records[p.niveau]?.p || 0);
  if (p.record) { records[p.niveau] = { p: score, b }; garde("records", records); }
  if (salle) {
    const s = salle, max = Math.max(...p.eux.map((j) => total(j, NB)));
    if (score === max && max > 0) s.w++;
    s.room.presence({ w: s.w, ...(s.hote ? { g: null } : {}) });
  }
  if (etat.moi) {
    const max = Math.max(...p.eux.map((j) => total(j, NB)));
    api("partie", { id: p.id, graine: p.graine, niveau: p.niveau, opts: p.opts, nb: p.eux.length, gagne: p.eux.length > 1 && score === max && score > 0, rep: p.rep }).catch(() => annonce("La manche n'a pas pu être enregistrée sur votre compte."));
  }
  document.body.style.removeProperty("--fondJeu"); vueActuelle = "fin";
  publieHall(); bip(523, 659, 784, 1047); scrollTo(0, 0); resultats();
}
function resultats() {
  const p = partie, cl = p.eux.map((j) => ({ ...j, s: total(j, NB), b: bonnes(j) })).sort((a, b) => b.s - a.s);
  const max = cl[0].s, gagnants = cl.filter((j) => j.s === max), je = cl.find((j) => j.moi), seul = cl.length === 1;
  const titre = seul ? `${je.b} sur 20` : gagnants.length > 1 ? "Égalité" : gagnants[0].moi ? "Vous gagnez la manche" : `${gagnants[0].n} gagne la manche`;
  const sous = seul ? `${je.s} points au niveau ${p.niveau}${p.record ? ", nouveau record" : ""}.` : `Niveau ${p.niveau}, ${NIVEAUX[p.niveau - 1]}. ${gagnants.length > 1 ? `${gagnants.map((j) => j.n).join(" et ")} terminent à ${max} points.` : `${max} points et ${gagnants[0].b} bonnes réponses.`}`;
  const s = salle, peut = s && joueurs().length >= 2;
  const actions = !s ? `<button class="bouton fort" id="encore">Rejouer ce niveau</button>${p.niveau < 10 ? `<button class="bouton" id="monter">Passer au niveau ${p.niveau + 1}</button>` : ""}`
    : s.hote ? `<button class="bouton fort" id="lancer" ${peut && s.cats.length ? "" : "disabled"}>${!s.cats.length ? "Choisissez une catégorie" : peut ? "Lancer une autre manche" : "En attente d'un adversaire"}</button>` : "<p>L'hôte peut lancer une autre manche.</p>";
  const html = scene(`<h1>${esc(titre)}</h1><p>${esc(sous)}</p>`, cl.map((j) => ({ ...j, score: j.s, humeur: seul ? (j.b >= 10 ? "gagne" : "") : j.s === max ? "gagne" : "perd", note: `${j.b}/20 justes`, parti: !present(j) }))) +
    `<div class="cadre salle">${s?.hote ? `<section>${escalier(s.niveau)}${typeReponse(s.libre)}</section>${mosaique(s.cats)}` : ""}<section class="actions"><div class="rang">${actions}<button class="bouton clair" id="quitter">Menu principal</button></div>
    ${s ? `<p>Manches gagnées : ${joueurs().map((j) => `${esc(j.n)} ${j.w}`).join(", ")}</p>` : ""}</section>
    <section class="actions"><h2>Vos réponses</h2><ol class="recap">${p.qs.map((q, i) => { const r = p.rep[i]?.[0] ?? -1, ok = Moteur.juste(q, p.rep[i]); return `<li class="${ok ? "ok" : ""}"><b>${i + 1}</b><div><span>${esc(q.q)}</span><strong>${esc(q.reponse)}</strong>${ok ? "" : `<span>${r === -1 ? "Vous n'avez pas répondu." : `Votre réponse : ${esc(typeof r === "string" ? r : q.c[r])}`}</span>`}</div></li>`; }).join("")}</ol></section></div>`;
  if (resultats.h !== p.id + html || !$(".recap")) { resultats.h = p.id + html; vue.innerHTML = html; }
  if (s?.hote) majCats(s.cats);
}
const solo = (n, o = moi) => { moi.niveau = n; garde("moi", moi); demarre(nouvelle(n, o)); };

/* ---------- commandes ---------- */
// change un réglage : dans la salle si on est l'hôte, sinon sur l'accueil
function regle(o) {
  if (salle) { if (!salle.hote) return; Object.assign(salle, o); salle.room.presence(reglagesDe(salle)); publieHall(); dessine(); }
  else { Object.assign(moi, o); majAccueil(); }
}
const copie = (t, ok) => navigator.clipboard.writeText(t).then(() => annonce(ok), () => annonce(`Copie refusée. À recopier : ${t}`));
const action = async (nom, corps, apres) => { try { await api(nom, corps); await apres?.(); } catch (e) { annonce(e.message); } };
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  const d = b.dataset, ici = salle || moi;
  if (d.choix) return repond(+d.choix);
  if (d.av) { return action("couleur", { couleur: +d.av }, () => { etat.moi.couleur = +d.av; appliqueCompte(); return compte(); }); }
  if (d.mode) return regle({ mode: +d.mode });
  if (d.libre) return regle({ libre: d.libre === "true" });
  if (d.ouverte) return regle({ ouverte: d.ouverte === "true" });
  if (d.niveau) return regle({ niveau: +d.niveau });
  if (d.toutes) return regle({ cats: d.toutes === "1" ? [...CLES] : [] });
  if (d.cat) return regle({ cats: CLES.filter((c) => (c === d.cat ? !ici.cats.includes(c) : ici.cats.includes(c))) });
  if (d.code) return entre(d.code, false);
  if (d.accepter) return action("accepter", { id: +d.accepter }, compte);
  if (d.retirer) return action("retirer", { id: +d.retirer }, compte);
  if (d.inviter) { b.disabled = true; return action("inviter", { id: +d.inviter, code: salle.code }, () => { b.textContent = "Invité"; }); }
  const f = { jouer: () => (moi.mode === 1 ? solo(moi.niveau) : entre(nouveauCode(), true)), lancer: lance, quitter: quitte, suivante: avance, passer: () => repond(-1),
    encore: () => solo(partie.niveau, partie.opts), monter: () => solo(partie.niveau + 1, partie.opts),
    copier: () => copie(salle.code, "Code copié."), copierLien: () => copie(`${location.origin}/#${salle.code}`, "Lien copié."),
    versCompte: () => { creation = !etat.moi; compte(); }, versAccueil: () => accueil(), bascule: () => { creation = !creation; compte(); },
    compte: () => { if (partie || salle) return annonce("Terminez ou quittez la partie pour ouvrir votre compte."); compte(); },
    deconnexion: () => action("deconnexion", {}, () => location.reload()),
    accepteInvitation: () => { $("#invitation").hidden = true; const c = invite; if (partie || salle) quitte(); entre(c, false); }, refuseInvitation: () => { $("#invitation").hidden = true; },
    menu: demandeMenu, rester: fermeDialogue, partir: quitte, logo: () => (partie || salle ? demandeMenu() : accueil()) }[b.id];
  f?.();
});
document.addEventListener("input", (e) => { if (e.target.id === "pseudo") { moi.n = nomPropre(e.target.value); garde("moi", moi); } });
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = e.target.id, bouton = e.target.querySelector("button:not([type=button])");
  if (id === "ecrit") { const v = $("#reponse").value.trim(); return v ? repond(v) : $("#reponse").focus(); }
  if (id === "rejoindre") { const c = $("#code").value.trim().toUpperCase(); return /^[A-Z]{4}$/.test(c) ? entre(c, false) : accueilErreur("Le code contient 4 lettres."); }
  bouton.disabled = true;
  try {
    if (id === "inscription" || id === "connexion") { await api(id, { pseudo: $("#cPseudo").value.trim(), mdp: $("#cMdp").value, couleur: moi.av }); return location.reload(); }
    if (id === "suppression") { await api(id, { mdp: $("#sMdp").value }); return location.reload(); }
    if (id === "ajoutAmi") { const r = await api("ami", { pseudo: $("#pseudoAmi").value.trim() }); await compte(); $("#retourAmi").textContent = r.message; }
  } catch (x) { const z = $({ suppression: "#erreurSup", ajoutAmi: "#retourAmi" }[id] || "#erreurCompte"); if (z) z.textContent = x.message; }
  bouton.disabled = false;
});
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || dialogue.open || partie?.phase !== "pose" || partie.qs[partie.i].libre) return;
  const i = /^[1-4]$/.test(e.key) ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase());
  if (i >= 0 && e.key.length === 1) repond(i);
});

/* ---------- démarrage ---------- */
moi.n = nomPropre(moi.n); moi.av = entier(moi.av, 0, 5); moi.niveau = entier(moi.niveau, 1, 10); moi.mode = entier(moi.mode, 1, 4);
moi.cats = Moteur.options(moi).cats; moi.libre = moi.libre === true; moi.ouverte = moi.ouverte !== false;
majSon();
// lien d'invitation : adresse du site suivie de #CODE
function suisLien() {
  const c = location.hash.slice(1).toUpperCase();
  if (!/^[A-Z]{4}$/.test(c)) return;
  history.replaceState(null, "", location.pathname);
  if (!partie && !salle) entre(c, false);
}
addEventListener("hashchange", suisLien);
accueil();
(async () => {
  try { etat = await api("etat"); } catch {}
  appliqueCompte();
  if (!partie && !salle && vueActuelle === "accueil") accueil();
  suisLien();
})();
}
