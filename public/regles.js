// Règles communes au navigateur et au serveur : domaines, niveaux, correction, points.
const Regles = (() => {
  const DOMAINES = {
    maths: "Mathématiques", logique: "Logique et intelligence", lit: "Littérature", lang: "Langue française",
    hist: "Histoire", geo: "Géographie", sci: "Physique et chimie", nat: "Nature et corps humain",
    astro: "Astronomie", cine: "Cinéma", mus: "Musique", art: "Arts et architecture", sport: "Sport",
    myth: "Mythologie et religions", tech: "Technologie", gastro: "Gastronomie", philo: "Philosophie et psychologie", eco: "Économie et société",
  };
  const NIVEAUX = ["Débutant", "Curieux", "Collégien", "Lycéen", "Bachelier", "Étudiant", "Érudit", "Professeur", "Savant", "Génie"];
  const NB = 20;

  // un symbole seul se lit comme son nom : « @ » vaut « arobase »
  const SYMBOLES = { "@": "arobase;arobas;a commercial;a rond;at", "#": "dièse;croisillon;hashtag;mot-dièse", "&": "esperluette;et commercial;perluète;et", "%": "pourcent;pour cent;pourcentage", "€": "euro;euros", "$": "dollar;dollars", "£": "livre;livre sterling;livres", "¥": "yen;yuan", "+": "plus;addition;signe plus;positif", "-": "moins;tiret;trait d'union;soustraction;signe moins", "−": "moins;soustraction;signe moins", "–": "tiret;moins", "_": "tiret bas;underscore;souligné", "*": "astérisque;étoile;fois", "×": "fois;multiplication;multiplié par", "÷": "divisé;division;divisé par", "/": "slash;barre oblique;divisé;division", "\\": "antislash;barre oblique inversée;backslash", "=": "égal;égalité;signe égal", "<": "inférieur;inférieur à;plus petit que", ">": "supérieur;supérieur à;plus grand que", "≠": "différent;différent de", "≈": "environ;à peu près égal", "°": "degré;degrés", "?": "point d'interrogation;interrogation", "!": "point d'exclamation;exclamation", ".": "point", ",": "virgule", ";": "point-virgule", ":": "deux-points;deux points", "...": "points de suspension;trois points", "…": "points de suspension;trois points", "'": "apostrophe", "’": "apostrophe", '"': "guillemets;guillemet", "«": "guillemets;guillemet", "»": "guillemets;guillemet", "()": "parenthèses;parenthèse", "(": "parenthèse;parenthèses", ")": "parenthèse;parenthèses", "[]": "crochets;crochet", "{}": "accolades;accolade", "~": "tilde", "^": "accent circonflexe;circonflexe", "´": "accent aigu", "`": "accent grave", "¨": "tréma", "|": "barre verticale;pipe", "√": "racine;racine carrée", "∞": "infini;l'infini", "π": "pi", "Ω": "oméga;ohm", "ω": "oméga", "α": "alpha", "β": "bêta", "γ": "gamma", "δ": "delta", "Δ": "delta", "λ": "lambda", "µ": "mu;micro", "μ": "mu;micro", "Σ": "sigma;somme", "σ": "sigma", "θ": "thêta", "φ": "phi", "©": "copyright;droit d'auteur", "®": "marque déposée", "™": "marque;trademark", "♀": "femme;féminin;femelle;vénus", "♂": "homme;masculin;mâle;mars", "♥": "cœur", "❤️": "cœur", "♠": "pique", "♣": "trèfle", "♦": "carreau", "♯": "dièse", "♭": "bémol", "♪": "note;note de musique;croche", "½": "un demi;demi;moitié" };
  const norme = (s) => String(s).toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/ł/g, "l").replace(/ø/g, "o").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9₀-₉]+/g, " ").trim().replace(/^(?:(?:le|la|les|l|un|une|des|du|de|d|en|au|aux|il|elle|c est) )+(?=.)/, "").replace(/\bst\b/g, "saint").replace(/\bste\b/g, "sainte").trim();
  function distance(a, b) {
    let l = Array.from({ length: b.length + 1 }, (_, i) => i), av = [];
    for (let i = 1; i <= a.length; i++) {
      const n = [i];
      for (let j = 1; j <= b.length; j++) {
        n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], av[j - 2] + 1);
      }
      av = l; l = n;
    }
    return l[b.length];
  }
  const lireNombre = (s) => {
    const t = String(s).replace(/[−–]/g, "-").replace(/(\d)[\s\u202f\u00a0](?=\d{3})/g, "$1").match(/^\s*(-?\d+(?:[.,]\d+)?)\s*(?:\/\s*(\d+))?/);
    if (!t && /^\s*[^\d-]+\s-?\d/.test(s)) return lireNombre(String(s).replace(/^\s*[^\d-]+\s/, "")); // « en 1789 »
    return t ? +t[1].replace(",", ".") / (t[2] ? +t[2] : 1) : NaN;
  };
  // nombres sous une seule forme : « XVIIIe », « 18 », « 18e siècle » et « dix-huitième » se valent
  const ROMAIN = /^(?=[ivxl])(xl|l?x{0,3})(ix|iv|v?i{0,3})$/, EN_LETTRES = new Map();
  { const U = " un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize".split(" "), D = { 20: "vingt", 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante", 80: "quatre vingt" };
    const dit = (n) => { if (n < 17) return U[n]; if (n < 20) return "dix " + U[n - 10]; const d = n >= 80 ? 80 : n >= 60 ? 60 : n - (n % 10), u = n - d; return u ? D[d] + ((u === 1 || u === 11) && d < 80 ? " et " : " ") + dit(u) : D[d]; };
    for (let n = 2; n < 100; n++) { const m = dit(n); EN_LETTRES.set(m, n); EN_LETTRES.set(m.replace(/quatre$/, "quatr").replace(/cinq$/, "cinqu").replace(/neuf$/, "neuv").replace(/e$/, "") + "ieme", n); }
    for (const m of ["premier", "premiere"]) EN_LETTRES.set(m, 1);
    EN_LETTRES.set("quatre vingts", 80); }
  const LETTRES_NB = new RegExp(`\\b(${[...EN_LETTRES.keys()].sort((a, b) => b.length - a.length).join("|")})\\b`, "g");
  const romain = (m) => { const v = { i: 1, v: 5, x: 10, l: 50 }; return [...m].reduce((t, c, i) => t + (v[c] < (v[m[i + 1]] || 0) ? -v[c] : v[c]), 0); };
  function nombres(s, siecle) {
    const t = norme(s).replace(LETTRES_NB, (m) => EN_LETTRES.get(m)).replace(/\b(\d+) ?(?:er|ere|e|eme|ieme|nd|nde)\b/g, "$1").split(" ");
    return t.map((m, i) => {
      if (m === "ier" || m === "ire") return "1";
      const [, r, suite] = m.match(/^([ivxl]+?)(e|eme|ieme)?$/) || [];
      if (!r || !ROMAIN.test(r)) return m;
      // « vie », « le » ou une lettre seule ne sont des nombres que si le contexte le dit
      const cadre = siecle || /siecle/.test(s) || t[i + 1] === "siecle";
      return cadre || (r.length > 1 && m !== "vie") || (r.length === 1 && i > 0 && !suite) ? String(romain(r)) : m;
    }).join(" ").replace(/(\d) siecles?\b/g, "$1");
  }
  // mots utiles d'un texte : sans articles, prépositions ni marques du pluriel
  const VIDES = new Set("le la les l un une des du de d en au aux a et dans sur sous chez avec pour par il elle c est ce cet cette sont ses son sa".split(" "));
  const mots = (s, siecle) => nombres(s, siecle).split(" ").filter((m) => m && !VIDES.has(m)).map((m) => (m.length > 3 ? m.replace(/[sx]$/, "") : m));
  // « globules rouge » pour « Rouges », « anglaise » pour « crème anglaise » : ce que le joueur ajoute
  // ou oublie doit déjà être dans la question, et ne pas ressembler à une réponse fausse
  function memeSens(q, texte) {
    const sc = /siècle/i.test(q.q || ""), dit = mots(texte, sc), quest = new Set(mots(q.q || "")), faux = (q.libre.non || []).map((x) => mots(x, sc)), proche = (a, b) => a === b || (a.length > 5 && b.length > 5 && !/\d/.test(a + b) && distance(a, b) <= 1);
    if (!dit.length || dit.length > 8) return false;
    return q.libre.ok.some((x) => {
      const bon = mots(x, sc);
      if (!bon.length) return false;
      const plus = dit.filter((m) => !bon.some((b) => proche(m, b))), moins = bon.filter((b) => !dit.some((m) => proche(m, b)));
      if (moins.length === bon.length || !plus.every((m) => quest.has(m)) || !moins.every((m) => quest.has(m))) return false;
      // citer aussi une mauvaise réponse ne compte pas
      const cle = dit.filter((m) => !quest.has(m) || bon.includes(m));
      return !faux.some((f) => f.length && ((f.every((m) => dit.includes(m)) && !f.every((m) => bon.includes(m))) || (moins.length && cle.every((m) => f.includes(m)))));
    });
  }
  function ecritJuste(q, texte) {
    const l = q.libre;
    if (!l || typeof texte !== "string" || !texte.trim()) return false;
    if ("nb" in l) { const v = lireNombre(texte); return Math.abs((Number.isNaN(v) ? lireNombre(nombres(texte)) : v) - l.nb) < 0.0051; }
    const signe = texte.trim();
    if (Object.hasOwn(SYMBOLES, signe) && !l.signe) return SYMBOLES[signe].split(";").some((x) => ecritJuste({ ...q, libre: { ...l, signe: true } }, x));
    const t = norme(texte);
    if (!t) return false;
    if (l.code) return l.ok.includes(t.replace(/\D/g, ""));
    // énigmes : la réponse peut être dite dans une courte phrase
    if (l.souple && l.ok.some((x) => (" " + t + " ").includes(` ${x} `) && t.split(" ").length <= x.split(" ").length + 4)) return true;
    if (l.ok.includes(t) || l.ok.map((x) => norme(x)).includes(t)) return true;
    if (l.strict || (l.non || []).includes(t)) return false;
    const sc = /siècle/i.test(q.q || ""), tn = nombres(texte, sc), chiffres = (s) => (s.match(/\d+/g) || []).join();
    if (l.ok.some((x) => nombres(x, sc) === tn)) return true;
    if ((l.non || []).some((x) => nombres(x, sc) === tn)) return false;
    if (memeSens(q, texte)) return true;
    // petites fautes de frappe tolérées selon la longueur du mot, jamais sur un nombre ni sur l'initiale donnée
    const debut = /commence par «\s*(.)/i.exec(q.q || "");
    if (debut && tn[0] !== norme(debut[1])) return false;
    return l.ok.some((x) => { const n = nombres(x, sc), long = n.replace(/\d/g, "").trim().length, tol = long < 5 ? 0 : long < 9 ? 1 : 2; return tol && chiffres(n) === chiffres(tn) && Math.abs(n.length - tn.length) <= tol && distance(n, tn) <= tol; });
  }
  const juste = (q, rep) => !!rep && (typeof rep[0] === "string" ? ecritJuste(q, rep[0]) : rep[0] === q.bon);

  const TOUS = Object.keys(DOMAINES);
  // options de manche nettoyées : domaines connus, dans un ordre fixe
  function options(o) {
    const cats = TOUS.filter((d) => Array.isArray(o?.cats) && o.cats.includes(d));
    const enigme = [1, 2, 3].includes(o?.enigme) ? o.enigme : 0;
    if (enigme) return { cats: TOUS, libre: true, enigme, t: Array.isArray(o.t) ? o.t.slice(0, NB).map((x) => Math.min(999, Math.max(0, x | 0))) : [] };
    return { cats: cats.length ? cats : TOUS, libre: o?.libre === true, ...(o?.blague === true ? { blague: true } : {}), t: Array.isArray(o?.t) ? o.t.slice(0, NB).map((x) => Math.min(999, Math.max(0, x | 0))) : [] };
  }
  // De 0 à 100 : une erreur vaut 0. Une bonne réponse vaut 100 à l'instant où la question
  // s'affiche, puis perd environ 6 points par seconde (question de 20 s), jusqu'à 10 à la fin du temps.
  function points(q, rep) {
    if (!juste(q, rep)) return 0;
    const t = Math.min(1, Math.max(0, +rep[1] || 0));
    return Math.round(100 - 90 * t ** 0.85);
  }

  // ligues : points gagnés aux défis des trente derniers jours
  const LIGUES = [["Bronze", 0], ["Argent", 4000], ["Or", 10000], ["Diamant", 20000], ["Champion", 32000]];
  const ligue = (pts) => LIGUES.reduce((r, l, i) => (pts >= l[1] ? i : r), 0);
  // contours de photo, achetés avec les étoiles des récompenses
  const CADRES = [["Sans contour", 0], ["Bleu nuit", 50], ["Émeraude", 100], ["Cuivre", 200], ["Argent", 400], ["Or", 800]];

  // empreinte courte d'une question, pour retenir celles déjà vues sans prendre de place
  function empreinte(k) {
    let h = 2166136261;
    for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0).toString(36);
  }

  // énigmes : nom, nombre par manche, temps, description
  const ENIGMES = [null, ["Devinettes", 10, "45 secondes", "Des images et des charades. La réponse est un mot de tous les jours."], ["Pièges", 8, "1 minute 40", "La première idée est souvent fausse. Un peu de calcul, beaucoup d'attention."], ["Expert", 5, "5 minutes", "De la vraie logique : menteurs, maisons, codes, probabilités. Prenez un papier."]];
  const taille = (o) => (o?.enigme ? ENIGMES[o.enigme][1] : NB);
  return { ENIGMES, taille, DOMAINES, NIVEAUX, NB, TOUS, options, points, juste, norme, distance, lireNombre, empreinte, LIGUES, ligue, CADRES };
})();
if (typeof module !== "undefined") module.exports = Regles;
