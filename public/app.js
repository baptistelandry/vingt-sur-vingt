{
const $ = (s) => document.querySelector(s), vue = $("#vue");
const esc = (s) => String(s).replace(/« /g, "«\u00a0").replace(/ ([»:?;!%])/g, "\u00a0$1").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lit = (k, d) => { try { return JSON.parse(localStorage.getItem("vsv-" + k)) ?? d; } catch { return d; } };
const garde = (k, v) => { try { localStorage.setItem("vsv-" + k, JSON.stringify(v)); } catch {} };
const { NIVEAUX, NB, DOMAINES, points } = Moteur;
const COULEURS = ["Rouge", "Bleu", "Vert", "Violet", "Ocre", "Gris"];
const pastille = (av, n) => `<span class="pastille c${av}" aria-hidden="true">${esc([...(n || "?")][0].toUpperCase())}</span>`;
const MODES = ["Solo", "1 v 1", "1 v 1 v 1", "4 joueurs"];

const moi = lit("moi", { n: "", av: 0, niveau: 1, mode: 1 });
const vues = new Set(lit("vues", []));
const records = lit("records", {});
let son = lit("son", true);
let salle = null;    // { room, code, hote, pairs, ma, cap, pret, fait }
let hall = null;     // salon commun qui liste les parties ouvertes
let partie = null;   // manche en cours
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

/* ---------- accueil ---------- */
const nomPropre = (s) => String(s ?? "").replace(/[\p{C}]/gu, "").trim().slice(0, 14);
function sceneAccueil() {
  const autres = [0, 1, 2, 3, 4, 5].filter((i) => i !== moi.av);
  return scene(`<h1>Vingt questions, un seul vainqueur</h1><p>Culture générale, seul ou jusqu'à quatre, sur dix niveaux.</p>`,
    [0, 1, 2, 3].slice(0, moi.mode).map((i) => i ? { av: autres[i - 1], n: "Adversaire", score: "–" } : { av: moi.av, n: moi.n || "Vous", score: "–", moi: true }));
}
function accueil(erreur = "") {
  enJeu(false);
  vue.innerHTML = `<div id="sc">${sceneAccueil()}</div><div class="corps"><div class="deux">
  <section class="panneau">
    <label class="champ"><span>Votre pseudo</span><input id="pseudo" maxlength="14" autocomplete="nickname" value="${esc(moi.n)}" placeholder="Ex. Camille"></label>
    <fieldset><legend>Votre couleur</legend><div class="avatars">${COULEURS.map((m, i) => `<button type="button" data-av="${i}" aria-pressed="${i === moi.av}" aria-label="${m}">${pastille(i, moi.n)}</button>`).join("")}</div></fieldset>
    <fieldset><legend>Joueurs</legend><div class="modes">${MODES.map((m, i) => `<button type="button" data-mode="${i + 1}" aria-pressed="${moi.mode === i + 1}">${m}</button>`).join("")}</div></fieldset>
  </section>
  <section class="panneau">${escalier(moi.niveau)}<p class="petit" id="record"></p>
    <button class="bouton fort" id="jouer" type="button"></button><p class="erreur" id="erreur" role="alert">${esc(erreur)}</p>
  </section></div>
  <div class="deux"><section class="panneau"><h2>Rejoindre un ami</h2><form id="rejoindre" class="rang"><input id="code" maxlength="4" placeholder="Code à 4 lettres" aria-label="Code de la partie" autocomplete="off" autocapitalize="characters" style="flex:1 1 150px;width:auto;text-transform:uppercase"><button class="bouton">Rejoindre</button></form></section>
  <section class="panneau"><h2>Parties ouvertes</h2><ul class="liste" id="ouvertes"><li>Connexion en cours…</li></ul></section></div>
  <section><h2>18 domaines à chaque niveau</h2><p style="margin:8px 0 14px">Chaque manche les parcourt tous. Une bonne réponse vaut 100 points, plus jusqu'à 50 points de rapidité.</p><ul class="domaines">${Object.values(DOMAINES).map((d) => `<li>${d}</li>`).join("")}</ul></section></div>`;
  majAccueil();
  ecouteHall();
}
function majAccueil() {
  $("#sc").innerHTML = sceneAccueil();
  document.querySelectorAll("[data-av]").forEach((b) => { b.setAttribute("aria-pressed", +b.dataset.av === moi.av); b.innerHTML = pastille(+b.dataset.av, moi.n); });
  document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.mode === moi.mode));
  majNiveau(moi.niveau);
  const r = records[moi.niveau];
  $("#record").textContent = r ? `Votre record à ce niveau : ${r.p} points, ${r.b}/20.` : "Pas encore de record à ce niveau.";
  $("#jouer").textContent = moi.mode === 1 ? "Jouer en solo" : `Créer une partie ${MODES[moi.mode - 1]}`;
  garde("moi", moi);
}
function majNiveau(n) {
  document.querySelectorAll("[data-niveau]").forEach((b) => { const i = +b.dataset.niveau; b.setAttribute("aria-pressed", i === n); b.classList.toggle("sous", i < n); });
  $("#nomNiveau").textContent = `${n} : ${NIVEAUX[n - 1]}`;
}

/* ---------- salon commun ---------- */
let hallEnCours = null;
const entreHall = () => (hallEnCours ||= Reseau.join("hall").then((h) => { hall = h; h.onPeers(montreOuvertes); return h; }).catch(() => { hallEnCours = null; return null; }));
function montreOuvertes() {
  const ul = $("#ouvertes");
  if (!ul || !hall) return;
  const t = hall.peers().map((p) => p.presence?.o).filter((o) => o && /^[A-Z]{4}$/.test(o.c) && o.k > 0 && o.k < o.m);
  ul.innerHTML = t.slice(0, 6).map((o) => `<li><span><b>${esc(nomPropre(o.n))}</b>, niveau ${+o.l | 0}, ${+o.k | 0}/${+o.m | 0} joueurs</span><button class="bouton" data-code="${o.c}" type="button">Entrer</button></li>`).join("") || "<li>Aucune partie en attente. Créez la vôtre.</li>";
}
async function ecouteHall() {
  if (await entreHall()) return montreOuvertes();
  const ul = $("#ouvertes");
  if (ul) ul.innerHTML = `<li>${Reseau.surClaude ? "Le jeu en ligne demande d'être connecté à Claude et invité sur cette page. Le solo fonctionne sans." : "Serveur injoignable. Le solo fonctionne quand même."}</li>`;
}

/* ---------- salle d'attente ---------- */
const nouveauCode = () => Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPRSTUVWXYZ"[Math.floor(Math.random() * 23)]).join("");
const entier = (x, a, b) => Math.min(b, Math.max(a, Math.floor(+x) || a));
// tout ce qui vient d'un autre joueur est vérifié ici
function propre(p) {
  const x = p.presence || {}, g = x.g && typeof x.g === "object" ? x.g : null;
  return { peer: String(p.peer), moi: !!p.sameTab, n: nomPropre(x.n), av: entier(x.av, 0, 5), hote: x.h === true, cap: entier(x.cap, 2, 4), niveau: entier(x.l, 1, 10), w: entier(x.w, 0, 999), rid: x.rid,
    a: Array.isArray(x.a) ? x.a.slice(0, NB).map((r) => Array.isArray(r) ? [Number.isInteger(r[0]) ? r[0] : -1, Math.min(1, Math.max(0, +r[1] || 0))] : [-1, 1]) : [],
    g: g && typeof g.id === "string" && typeof g.s === "string" && Array.isArray(g.pl) ? { id: g.id, s: g.s.slice(0, 40), l: entier(g.l, 1, 10), pl: g.pl.slice(0, 4).map(String) } : null };
}
async function entre(code, creer) {
  if (!moi.n) { accueilErreur("Choisissez d'abord un pseudo."); $("#pseudo").focus(); return; }
  const jeton = ++jetonEntree;
  $("#jouer").disabled = true; accueilErreur("");
  annonce("Connexion…");
  let room;
  try { room = await Reseau.join("jeu-" + code.toLowerCase()); } catch {
    if (jeton === jetonEntree && $("#jouer")) { $("#jouer").disabled = false; annonce(""); accueilErreur(Reseau.surClaude ? "Connexion impossible : il faut être connecté à Claude et invité sur cette page." : "Serveur injoignable. Réessayez dans un instant."); }
    return;
  }
  if (jeton !== jetonEntree) return room.leave();
  annonce("");
  const s = (salle = { room, code, hote: creer, pairs: [], cap: moi.mode, niveau: moi.niveau, w: 0, vu: creer, admis: creer });
  if (creer) room.presence({ n: moi.n, av: moi.av, h: true, cap: s.cap, l: s.niveau, w: 0 });
  room.onPeers(({ peers }) => { if (salle === s) { s.pairs = peers.map(propre); synchro(); } }, () => { if (salle === s) { quitte(); accueilErreur("La connexion à la partie a été perdue."); } });
  if (!creer) setTimeout(() => { if (salle === s && !s.admis) { quitte(); accueilErreur(`Aucune partie avec le code ${code}.`); } }, 6000);
  attente();
}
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
      s.hote = true; s.room.presence({ h: true, cap: s.cap, l: s.niveau });
      annonce("L'hôte est parti : vous menez la partie."); if (!partie || partie.phase === "fin") dessine();
    }, 2500);
  }
  if (!s.hote && hotes[0]) {
    s.niveau = hotes[0].niveau;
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
  const o = s?.hote && !(partie && partie.phase !== "fin") ? { c: s.code, n: moi.n, l: s.niveau, k: joueurs().length || 1, m: s.cap } : null;
  if (JSON.stringify(o) === publieHall.dernier) return;
  publieHall.dernier = JSON.stringify(o);
  entreHall().then((h) => h?.presence({ o }));
}
const dessine = () => (partie?.phase === "fin" ? resultats() : attente());
function attente() {
  enJeu(false);
  const s = salle, js = joueurs(), peut = s.hote && js.length >= 2;
  const ps = Array.from({ length: Math.max(s.cap, js.length) }, (_, i) => js[i] ? { ...js[i], score: js[i].w, note: js[i].hote ? "Hôte" : "Prêt" } : { vide: true, n: "Place libre", score: "–" });
  vue.innerHTML = scene(`<p>Code de la partie</p><div class="code">${esc(s.code)}</div><p>${s.admis ? "Donnez ce code à vos amis : ils le saisissent sur la page d'accueil." : "Recherche de la partie…"}</p>`, ps) +
    `<div class="corps" style="max-width:640px"><section class="panneau">${escalier(s.niveau, s.hote)}
    ${s.hote ? `<button class="bouton fort" id="lancer" ${peut ? "" : "disabled"}>${peut ? `Lancer la manche à ${js.length}` : "En attente d'un adversaire"}</button>` : `<p>${s.enCours ? "Une manche est en cours. Vous jouerez la prochaine." : "L'hôte choisit le niveau et lance la manche."}</p>`}
    <div class="rang"><button class="bouton clair" id="copier">Copier le code</button><button class="bouton clair" id="quitter">Menu principal</button></div></section></div>`;
}
function lance() {
  const s = salle;
  if (!s?.hote) return;
  const js = joueurs().slice(0, s.cap);
  if (js.length < 2) return annonce("Il faut au moins deux joueurs.");
  const g = { id: Math.random().toString(36).slice(2), s: Moteur.graineNeuve(s.niveau, vues), l: s.niveau, pl: js.map((p) => p.peer) };
  s.room.presence({ g, l: s.niveau });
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
function demarre(g, reprise) {
  if (partie) clearTimeout(partie.suite);
  if (salle) salle.fait = g.id;
  const eux = salle ? g.pl.map((id) => { const p = salle.pairs.find((x) => x.peer === id); return { peer: id, n: p?.n || "Joueur", av: p?.av || 0, moi: id === salle.ma }; }) : [{ peer: "moi", n: moi.n || "Vous", av: moi.av, moi: true }];
  partie = { id: g.id, graine: g.s, niveau: g.l, qs: Moteur.manche(g.s, g.l), eux, rep: reprise || [], i: 0, phase: "pose", cache: {} };
  partie.i = partie.rep.length;
  salle?.room.presence({ rid: g.id, a: [] });
  publieHall();
  if (partie.i >= NB) { partie.i = NB - 1; return fin(); }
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
const bonnes = (j) => reponses(j).filter((r, i) => r[0] === partie.qs[i].bon).length;

function pose() {
  const p = partie, q = p.qs[p.i];
  enJeu(true);
  p.phase = "pose"; p.debut = performance.now();
  vue.innerHTML = `<div class="corps jeu"><div class="info"><span>${esc(DOMAINES[q.d])}</span><span>Niveau ${p.niveau}</span><span>Question ${p.i + 1}/${NB}</span></div>
  <div class="temps"><i></i></div><h2 class="question">${esc(q.q)}</h2>
  <div class="choix">${q.c.map((c, i) => `<button type="button" data-choix="${i}"><b>${"ABCD"[i]}</b><span>${esc(c)}</span></button>`).join("")}</div>
  <div class="suite" id="suite" role="status"></div></div><div id="sc" style="margin-top:auto"></div>`;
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
  if (p.phase === "pose" && !reste) repond(-1);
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
  if (salle) $("#suite").textContent = "Réponse enregistrée. On attend les autres.";
  majJeu(); tic();
}
function revele() {
  const p = partie, q = p.qs[p.i], c = p.rep[p.i][0], ok = c === q.bon;
  p.phase = "vu";
  vues.add(q.k); if (vues.size > 4000) vues.delete(vues.values().next().value);
  garde("vues", [...vues]);
  $(".choix").classList.add("lu");
  document.querySelectorAll("[data-choix]").forEach((b) => { const i = +b.dataset.choix; b.disabled = true; b.classList.remove("pris"); if (i === q.bon) b.classList.add("juste"); else if (i === c) b.classList.add("faux"); });
  $("#suite").innerHTML = `<span>${ok ? `Bonne réponse, +${points(q, p.rep[p.i])} points` : `${c < 0 ? "Pas de réponse" : "Raté"}. C'était ${esc(q.c[q.bon])}.`}</span>${salle ? "" : `<button class="bouton fort" id="suivante">${p.i + 1 < NB ? "Question suivante" : "Voir le résultat"}</button>`}`;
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
    const r = reponses(j)[p.i], ok = r && r[0] === p.qs[p.i].bon;
    return { ...j, score: total(j, n), parti: !present(j), humeur: vu ? (ok ? "gagne" : "perd") : "", note: !present(j) ? "Déconnecté" : vu ? (ok ? "Juste" : "Raté") : r ? "A répondu" : "Réfléchit" };
  }), true);
  if (z.dataset.h !== html) { z.dataset.h = html; z.innerHTML = html; }
}
function fin() {
  const p = partie;
  p.phase = "fin"; clearInterval(horloge); fermeDialogue(); enJeu(false);
  const score = total(p.eux.find((j) => j.moi), NB), b = bonnes(p.eux.find((j) => j.moi));
  p.record = !records[p.niveau] || score > records[p.niveau].p;
  if (p.record) { records[p.niveau] = { p: score, b }; garde("records", records); }
  if (salle) {
    const s = salle, max = Math.max(...p.eux.map((j) => total(j, NB)));
    if (score === max && max > 0) s.w++;
    s.room.presence({ w: s.w, ...(s.hote ? { g: null } : {}) });
  }
  publieHall(); bip(523, 659, 784, 1047); scrollTo(0, 0); resultats();
}
function resultats() {
  const p = partie, cl = p.eux.map((j) => ({ ...j, s: total(j, NB), b: bonnes(j) })).sort((a, b) => b.s - a.s);
  const max = cl[0].s, gagnants = cl.filter((j) => j.s === max), je = cl.find((j) => j.moi), seul = cl.length === 1;
  const titre = seul ? `${je.b} sur 20` : gagnants.length > 1 ? "Égalité" : gagnants[0].moi ? "Vous gagnez la manche" : `${gagnants[0].n} gagne la manche`;
  const sous = seul ? `${je.s} points au niveau ${p.niveau}${p.record ? ", nouveau record" : ""}.` : `Niveau ${p.niveau}, ${NIVEAUX[p.niveau - 1]}. ${gagnants.length > 1 ? `${gagnants.map((j) => j.n).join(" et ")} terminent à ${max} points.` : `${max} points et ${gagnants[0].b} bonnes réponses.`}`;
  const s = salle, peut = s && joueurs().length >= 2;
  const actions = !s ? `<button class="bouton fort" id="encore">Rejouer ce niveau</button>${p.niveau < 10 ? `<button class="bouton" id="monter">Passer au niveau ${p.niveau + 1}</button>` : ""}`
    : s.hote ? `<button class="bouton fort" id="lancer" ${peut ? "" : "disabled"}>${peut ? "Lancer une autre manche" : "En attente d'un adversaire"}</button>` : "<p>L'hôte peut lancer une autre manche.</p>";
  const html = scene(`<h1>${esc(titre)}</h1><p>${esc(sous)}</p>`, cl.map((j) => ({ ...j, score: j.s, humeur: seul ? (j.b >= 10 ? "gagne" : "") : j.s === max ? "gagne" : "perd", note: `${j.b}/20 justes`, parti: !present(j) }))) +
    `<div class="corps"><section class="panneau">${s ? escalier(s.niveau, s.hote) : ""}<div class="rang">${actions}<button class="bouton clair" id="quitter">Menu principal</button></div>
    ${s ? `<p>Manches gagnées : ${joueurs().map((j) => `${esc(j.n)} ${j.w}`).join(", ")}</p>` : ""}</section>
    <section class="panneau"><h2>Vos réponses</h2><ol class="recap">${p.qs.map((q, i) => { const r = p.rep[i]?.[0] ?? -1, ok = r === q.bon; return `<li class="${ok ? "ok" : ""}"><b>${i + 1}</b><div><span>${esc(q.q)}</span><strong>${esc(q.c[q.bon])}</strong>${ok ? "" : `<span>${r < 0 ? "Vous n'avez pas répondu." : `Votre réponse : ${esc(q.c[r])}`}</span>`}</div></li>`; }).join("")}</ol></section></div>`;
  if (resultats.h !== p.id + html) { resultats.h = p.id + html; vue.innerHTML = html; }
  else if (!$(".recap")) vue.innerHTML = html;
}
const solo = (n) => { moi.niveau = n; garde("moi", moi); demarre({ id: Math.random().toString(36).slice(2), s: Moteur.graineNeuve(n, vues), l: n }); };

/* ---------- commandes ---------- */
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.choix) return repond(+d.choix);
  if (d.av) { moi.av = +d.av; return majAccueil(); }
  if (d.mode) { moi.mode = +d.mode; return majAccueil(); }
  if (d.niveau) {
    if (salle) { if (salle.hote) { salle.niveau = +d.niveau; salle.room.presence({ l: salle.niveau }); majNiveau(salle.niveau); publieHall(); } }
    else { moi.niveau = +d.niveau; majAccueil(); }
    return;
  }
  if (d.code) return entre(d.code, false);
  const f = { jouer: () => (moi.mode === 1 ? solo(moi.niveau) : entre(nouveauCode(), true)), lancer: lance, quitter: quitte, suivante: avance,
    encore: () => solo(partie.niveau), monter: () => solo(partie.niveau + 1),
    copier: () => navigator.clipboard.writeText(salle.code).then(() => annonce("Code copié."), () => annonce(`Copie refusée. Le code est ${salle.code}.`)),
    menu: demandeMenu, rester: fermeDialogue, partir: quitte, logo: () => (partie || salle ? demandeMenu() : accueil()) }[b.id];
  f?.();
});
document.addEventListener("input", (e) => { if (e.target.id === "pseudo") { moi.n = nomPropre(e.target.value); majAccueil(); } });
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const c = $("#code").value.trim().toUpperCase();
  /^[A-Z]{4}$/.test(c) ? entre(c, false) : accueilErreur("Le code contient 4 lettres.");
});
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || dialogue.open || partie?.phase !== "pose") return;
  const i = /^[1-4]$/.test(e.key) ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase());
  if (i >= 0 && e.key.length === 1) repond(i);
});

/* ---------- démarrage ---------- */
moi.n = nomPropre(moi.n); moi.av = entier(moi.av, 0, 5); moi.niveau = entier(moi.niveau, 1, 10); moi.mode = entier(moi.mode, 1, 4);
majSon();
const hot = window.claude?.hot;
hot?.snapshot?.(() => (partie && !salle ? { solo: { id: partie.id, s: partie.graine, l: partie.niveau, rep: partie.rep } } : {}));
const debut = (d) => (d?.solo ? demarre(d.solo, d.solo.rep) : accueil());
hot?.ready ? hot.ready(debut) : debut(hot?.data);
}
