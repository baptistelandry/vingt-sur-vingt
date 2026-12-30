// Mini-bac : le serveur tire la lettre, tient le chronomètre, garde les réponses secrètes
// jusqu'à l'arrêt, puis les corrige. Les parties vivent en mémoire.
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto"), { COLONNES, TITRES, MINT, MAXT, libre, MAX, LETTRES, TEMPS, bonneLettre, identiques, forme } = require("./public/minibac-regles.js"), { norme } = require("./public/regles.js");
const MOTS = require("./banque/minibac/mots.json");
const CONNUS = Object.fromEntries(Object.entries(MOTS).map(([c, l]) => [c, new Set(l.map((x) => forme(c, x)))]));
// un vrai mot : reconnu dans sa catégorie, ou nom commun français (« chasseur » n'est pas « chanteur » mal écrit)
const VRAIS = new Set(fs.readFileSync(path.join(__dirname, "banque/minibac/vrais.txt"), "utf8").split("\n"));
const vrai = (col, v) => { const f = forme(col, v); return !!CONNUS[col]?.has(f) || (col !== "marque" && [f, norme(v)].some((x) => VRAIS.has(x))); };
const memes = (col, a, b) => identiques(col, a, b, vrai(col, a) && vrai(col, b), NOMS);
// noms de personnes réelles, pour ne pas confondre deux célébrités aux noms proches : prénoms, et noms cités dans les questions
const NOMS = (() => {
  const prenoms = new Set(MOTS.prenom.map((x) => norme(x))), l = new Set(prenoms);
  for (const f of ["cine", "mus", "sport", "lit", "art", "hist", "sci"]) for (const m of fs.readFileSync(path.join(__dirname, "banque", f + ".json"), "utf8").matchAll(/(?<![\p{L}'’-])\p{Lu}\p{Ll}+(?:[ -]\p{Lu}[\p{L}'’]+){1,3}/gu)) { const t = norme(m[0]).split(" "); if (prenoms.has(t[0])) t.forEach((x) => x.length > 2 && l.add(x)); }
  return l;
})();
const HORS = Object.fromEntries(Object.entries(require("./banque/minibac/refus.json")).map(([c, l]) => [c, new Set(l.map((x) => forme(c, x)))])); // mots hors sujet, refusés d'office
const CLASSIQUES = COLONNES.map(([c]) => c);
const cle = (id, c) => id + "/" + c; // une réponse : un joueur et une colonne
const MEMOIRE = 30, RECENTES = 8; // lettres dont on se souvient, et celles à éviter tout de suite
const ALPHABET = [..."ABCDEFGHIJLMNOPRSTV"]; // sans K, Q, U, W, X, Y, Z : trop peu de réponses possibles
const RARES = [..."QUZ"]; // en plus, quand au moins la moitié des thèmes acceptent une phrase
const propre = (s) => (typeof s === "string" ? s : "").replace(/[\p{C}]/gu, "").trim();
const entier = (x, a, b) => Math.min(b, Math.max(a, Math.floor(+x) || a));

function creer({ alea = crypto.randomInt, durees = {} } = {}) {
  const D = { annonce: 3000, arret: 800, lecture: 150000, pause: 600000, absent: 15000, vide: 60000, ...durees };
  const parties = new Map();
  const la = (s) => [...s.joueurs.values()].filter((j) => j.ws);
  const minute = (s, ms, f) => { clearTimeout(s.minuteur); s.echeance = Date.now() + ms; s.duree = ms; s.minuteur = setTimeout(f, ms); };
  const joue = (s) => la(s).filter((j) => s.manche?.rep.has(j.id));
  const besoin = (n) => (n > 4 ? Math.ceil(n * 0.75) : n);

  /* ---------- correction ---------- */
  function corrige(s, m) {
    const presents = joue(s), out = {};
    for (const id of m.rep.keys()) out[id] = [];
    s.themes.forEach((col, c) => {
      const l = [...m.rep].map(([id, rep]) => {
        const v = rep[c], contre = m === s.manche ? [...(m.contre.get(cle(id, c)) || [])].filter((x) => presents.some((j) => j.id === x)) : [];
        const autres = presents.filter((j) => j.id !== id).length;
        let e = !v ? "vide" : !bonneLettre(col, v, m.lettre) ? "lettre" : HORS[col]?.has(forme(col, v)) ? "hors" : CONNUS[col]?.has(forme(col, v)) ? "connu" : "libre";
        // toute réponse, même connue du dictionnaire, tombe si plus de la moitié des autres joueurs la contestent
        if ((e === "libre" || e === "connu") && (m.refus ? m.refus.has(cle(id, c)) : contre.length > autres / 2)) e = "refus";
        return { id, v, e, contre };
      });
      const bons = l.filter((x) => x.e === "connu" || x.e === "libre");
      for (const x of l) out[x.id].push({ v: x.v, e: x.e, contre: x.contre, p: !bons.includes(x) ? 0 : bons.some((y) => y !== x && memes(col, x.v, y.v)) ? 1 : 2 });
    });
    return out;
  }
  const points = (r) => r.reduce((t, x) => t + x.p, 0);
  // fige les contestations quand on passe à la suite
  function ferme(s) {
    const m = s.manche, r = corrige(s, m);
    m.refus = new Set(Object.entries(r).flatMap(([id, l]) => l.flatMap((x, c) => (x.e === "refus" ? [cle(id, c)] : []))));
    m.resultat = r; s.faites.push(m); s.manche = null;
    for (const [id, l] of Object.entries(r)) { const j = s.joueurs.get(id); if (j) j.total += points(l); }
  }

  /* ---------- déroulement ---------- */
  // un vrai tirage au sort, où les lettres toutes récentes d'un joueur n'ont presque aucune chance,
  // et où deux lettres déjà sorties dans une même partie évitent de revenir ensemble
  function lettre(s) {
    const listes = [s.passees, ...la(s).map((j) => j.vues)], age = (l) => Math.min(...listes.map((x) => (x.includes(l) ? x.length - x.lastIndexOf(l) : 99)));
    const voisines = (a, b) => listes.some((x) => x.some((l, i) => l === a && x.slice(Math.max(0, i - 4), i + 5).includes(b)));
    const lettres = s.themes.filter(libre).length * 2 >= s.themes.length ? [...ALPHABET, ...RARES] : ALPHABET;
    const reste = lettres.filter((l) => !s.tirees.includes(l)), poids = reste.map((l) => { const a = age(l); return Math.max(1, Math.round((a > RECENTES ? 10000 : a * a) * 0.35 ** s.tirees.filter((t) => voisines(l, t)).length)); });
    let n = alea(poids.reduce((x, y) => x + y, 0)), k = 0; while (n >= poids[k]) n -= poids[k++];
    const l = reste[k];
    s.tirees.push(l); s.passees = [...s.passees, l].slice(-MEMOIRE); for (const j of la(s)) j.vues = [...j.vues, l].slice(-MEMOIRE); s.phase = "lettre";
    s.manche = { lettre: l, rep: new Map(la(s).map((j) => [j.id, Array(s.themes.length).fill("")])), contre: new Map(), prets: new Set(), pauses: new Set(), fini: null };
    minute(s, D.annonce, () => { s.phase = "jeu"; minute(s, s.temps * 1000, () => arrete(s, null)); diffuse(s); });
  }
  // tout le monde s'arrête ; les navigateurs ont un court instant pour envoyer ce qui était déjà écrit
  function arrete(s, id) {
    s.phase = "arret"; s.manche.fini = id;
    minute(s, D.arret, () => { s.phase = "correction"; minute(s, D.lecture, () => suite(s)); s.limite = Date.now() + D.pause; diffuse(s); });
    diffuse(s);
  }
  // le décompte s'arrête tant qu'un joueur présent demande une pause, dix minutes au plus
  function pauses(s) {
    if (s.phase !== "correction") return;
    const oui = joue(s).some((j) => s.manche.pauses.has(j.id));
    if (oui && !s.arret) { s.arret = Math.max(1000, s.echeance - Date.now()); minute(s, Math.max(0, s.limite - Date.now()), () => suite(s)); }
    else if (!oui && s.arret) { const r = s.arret; s.arret = 0; minute(s, r, () => suite(s)); }
  }
  function suite(s) {
    ferme(s); s.arret = 0;
    if (s.faites.length >= s.lettres) { s.phase = "fin"; clearTimeout(s.minuteur); s.echeance = 0; menage(s); } else lettre(s);
    diffuse(s);
  }
  const tousPrets = (s) => { const l = joue(s); if (s.phase === "correction" && l.length && l.filter((j) => s.manche.prets.has(j.id)).length >= besoin(l.length)) suite(s); };
  function menage(s) { for (const j of s.joueurs.values()) if (!j.ws && !s.faites.some((m) => m.rep.has(j.id))) s.joueurs.delete(j.id); }

  /* ---------- envoi ---------- */
  function vue(s) {
    const m = s.manche, corrigee = s.phase === "correction" ? corrige(s, m) : null, l = joue(s);
    return {
      code: s.code, hote: s.hote, phase: s.phase, lettres: s.lettres, temps: s.temps, ouverte: s.ouverte, themes: s.themes, i: s.faites.length + (m ? 1 : 0),
      lettre: m?.lettre, reste: s.echeance ? Math.max(0, s.echeance - Date.now()) : 0, duree: s.duree, fini: m?.fini ?? null,
      prets: m ? [l.filter((j) => m.prets.has(j.id)).length, l.length] : null,
      pauses: s.arret ? l.filter((j) => m.pauses.has(j.id)).map((j) => j.id) : [],
      js: [...s.joueurs.values()].map((j) => ({ id: j.id, n: j.n, av: j.av, ph: j.ph, cd: j.cd, la: !!j.ws, joue: !!m?.rep.has(j.id), total: j.total + (corrigee?.[j.id] ? points(corrigee[j.id]) : 0), nb: m?.rep.get(j.id)?.filter((v, c) => v && bonneLettre(s.themes[c], v, m.lettre)).length || 0 })),
      rep: corrigee, feuilles: s.phase === "fin" ? s.faites.map((x) => ({ lettre: x.lettre, rep: x.resultat })) : null,
    };
  }
  function diffuse(s) {
    if (s.attend) return;
    s.attend = setTimeout(() => {
      s.attend = null;
      const v = vue(s);
      for (const j of la(s)) if (j.ws.readyState === 1) j.ws.send(JSON.stringify({ t: "bac", e: { ...v, moi: j.id, brouillon: s.manche?.rep.get(j.id) || null, pret: !!s.manche?.prets.has(j.id) } }));
    }, 40);
  }
  const erreur = (ws, texte) => ws.send(JSON.stringify({ t: "bac", erreur: texte }));

  /* ---------- entrées et sorties ---------- */
  function sors(ws, coupure) {
    const s = parties.get(ws.bac), j = s?.joueurs.get(ws.pair);
    ws.bac = null;
    if (!s || j?.ws !== ws) return;
    j.ws = null;
    const enCours = !["attente", "fin"].includes(s.phase);
    const oublie = () => { if (!j.ws && s.joueurs.get(j.id) === j && ["attente", "fin"].includes(s.phase)) { if (s.phase === "attente") s.joueurs.delete(j.id); } passe(s); diffuse(s); };
    clearTimeout(j.oubli);
    if (coupure) j.oubli = setTimeout(oublie, D.absent); else oublie();
    if (!la(s).length) s.fermeture = setTimeout(() => { if (!la(s).length) { clearTimeout(s.minuteur); clearTimeout(s.attend); parties.delete(s.code); } }, coupure ? D.vide : 0);
    if (enCours) { tousPrets(s); pauses(s); }
    diffuse(s);
  }
  // l'hôte est parti : le premier joueur présent prend le relais
  function passe(s) { if (!s.joueurs.get(s.hote)?.ws) { const j = la(s)[0]; if (j) s.hote = j.id; } }
  function regle(s, m) {
    if (LETTRES.includes(m.lettres)) s.lettres = m.lettres;
    if (TEMPS.includes(m.temps)) s.temps = m.temps;
    if (typeof m.ouverte === "boolean") s.ouverte = m.ouverte;
    if (Array.isArray(m.themes)) s.themes = [...new Set(m.themes.filter((t) => typeof t === "string" && Object.hasOwn(TITRES, t)))].slice(0, MAXT);
  }
  function entre(ws, m, s) {
    const n = propre(m.n).slice(0, 14);
    if (!n) return erreur(ws, "Choisissez d'abord un pseudo.");
    let j = s.joueurs.get(ws.pair);
    if (!j) {
      if (s.phase !== "attente") for (const x of s.joueurs.values()) if (!x.ws && s.joueurs.size >= MAX && !s.manche?.rep.has(x.id)) { s.joueurs.delete(x.id); break; }
      if (s.joueurs.size >= MAX) return erreur(ws, "Cette partie est déjà complète.");
      s.joueurs.set(ws.pair, (j = { id: ws.pair, total: 0 }));
    }
    if (ws.bac && ws.bac !== s.code) sors(ws);
    clearTimeout(s.fermeture); clearTimeout(j.oubli);
    if (j.ws && j.ws !== ws) j.ws.bac = null;
    Object.assign(j, { ws, n, av: entier(m.av, 0, 5), ph: typeof m.ph === "string" && /^[\w-]{20}$/.test(m.ph) ? m.ph : "", cd: entier(m.cd, 0, 5), vues: Array.isArray(m.vues) ? m.vues.slice(-MEMOIRE).filter((l) => ALPHABET.includes(l)) : j.vues || [] });
    ws.bac = s.code; passe(s); diffuse(s);
  }
  const ACTIONS = {
    lancer(s, j) {
      if (s.hote !== j.id || s.phase !== "attente") return;
      if (la(s).length < 2) return erreur(j.ws, "Il faut au moins deux joueurs.");
      if (s.themes.length < MINT) return erreur(j.ws, `Choisissez au moins ${MINT} thèmes.`);
      for (const x of s.joueurs.values()) { if (!x.ws) s.joueurs.delete(x.id); x.total = 0; }
      s.faites = []; s.tirees = []; lettre(s);
    },
    regle(s, j, m) { if (s.hote === j.id && s.phase === "attente") regle(s, m); },
    // coche ou décoche un thème
    theme(s, j, m) { if (s.hote === j.id && s.phase === "attente") regle(s, { themes: s.themes.includes(m.id) ? s.themes.filter((t) => t !== m.id) : [...s.themes, m.id] }); },
    ecrit(s, j, m) {
      const r = s.manche?.rep.get(j.id);
      if (r && ["jeu", "arret"].includes(s.phase) && Array.isArray(m.rep)) for (let c = 0; c < r.length; c++) r[c] = propre(m.rep[c]).slice(0, libre(s.themes[c]) ? 90 : 40);
    },
    fini(s, j, m) {
      if (s.phase !== "jeu" || !s.manche.rep.has(j.id)) return;
      ACTIONS.ecrit(s, j, m);
      if (s.manche.rep.get(j.id).every((v, c) => bonneLettre(s.themes[c], v, s.manche.lettre))) arrete(s, j.id);
    },
    // conteste une réponse, ou retire sa contestation
    conteste(s, j, m) {
      if (s.phase !== "correction" || !s.manche.rep.has(j.id) || !s.manche.rep.has(m.id) || m.id === j.id || !Number.isInteger(m.c) || m.c < 0 || m.c >= s.themes.length) return;
      const k = cle(m.id, m.c), l = s.manche.contre.get(k) || new Set();
      l.delete(j.id) || l.add(j.id); s.manche.contre.set(k, l);
    },
    pret(s, j) { if (s.phase === "correction" && s.manche.rep.has(j.id)) { s.manche.prets.add(j.id); s.manche.pauses.delete(j.id); tousPrets(s); pauses(s); } },
    pause(s, j) { const m = s.manche; if (s.phase === "correction" && m.rep.has(j.id) && !m.prets.has(j.id)) { m.pauses.delete(j.id) || m.pauses.add(j.id); pauses(s); } },
    encore(s, j) {
      if (s.hote !== j.id || s.phase !== "fin") return;
      s.phase = "attente"; s.faites = []; for (const x of s.joueurs.values()) { x.total = 0; if (!x.ws) s.joueurs.delete(x.id); }
    },
  };
  return {
    parties,
    recoit(ws, m) {
      if (m.a === "cree") {
        if (parties.size >= 500) return erreur(ws, "Trop de parties en cours. Réessayez dans un instant.");
        if (!propre(m.n)) return erreur(ws, "Choisissez d'abord un pseudo.");
        let code; do code = Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPRSTUVWXYZ"[crypto.randomInt(23)]).join(""); while (parties.has(code));
        const s = { code, hote: ws.pair, phase: "attente", lettres: 5, temps: 180, ouverte: true, themes: CLASSIQUES, joueurs: new Map(), faites: [], tirees: [], passees: [], manche: null, echeance: 0 };
        regle(s, m); parties.set(code, s); return entre(ws, m, s);
      }
      if (m.a === "entre") { const s = parties.get(m.code); return s ? entre(ws, m, s) : erreur(ws, `Aucune partie avec le code ${propre(m.code).slice(0, 5)}.`); }
      const s = parties.get(ws.bac), j = s?.joueurs.get(ws.pair);
      if (j?.ws !== ws) return;
      if (m.a === "sort") return sors(ws);
      if (Object.hasOwn(ACTIONS, m.a)) { ACTIONS[m.a](s, j, m); diffuse(s); }
    },
    ferme: (ws) => ws.bac && sors(ws, true),
  };
}
module.exports = { creer, ALPHABET, NOMS, memes };
