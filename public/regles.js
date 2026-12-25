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
  // mots utiles d'un texte : sans articles, prépositions ni marques du pluriel
  const VIDES = new Set("le la les l un une des du de d en au aux a et dans sur sous chez avec pour par il elle c est ce cet cette sont ses son sa".split(" "));
  const mots = (s) => norme(s).split(" ").filter((m) => m && !VIDES.has(m)).map((m) => (m.length > 3 ? m.replace(/[sx]$/, "") : m));
  // « globules rouge » pour « Rouges », « anglaise » pour « crème anglaise » : ce que le joueur ajoute
  // ou oublie doit déjà être dans la question, et ne pas ressembler à une réponse fausse
  function memeSens(q, texte) {
    const dit = mots(texte), quest = new Set(mots(q.q || "")), faux = (q.libre.non || []).map(mots), proche = (a, b) => a === b || (a.length > 5 && b.length > 5 && !/\d/.test(a + b) && distance(a, b) <= 1);
    if (!dit.length || dit.length > 8) return false;
    return q.libre.ok.some((x) => {
      const bon = mots(x);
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
    if ("nb" in l) return Math.abs(lireNombre(texte) - l.nb) < 0.0051;
    const t = norme(texte);
    if (!t) return false;
    if (l.ok.includes(t) || l.ok.map((x) => norme(x)).includes(t)) return true;
    if (l.strict || (l.non || []).includes(t)) return false;
    // petites fautes de frappe tolérées, selon la longueur du mot
    if (memeSens(q, texte)) return true;
    return l.ok.some((x) => { const n = norme(x), tol = n.length < 5 || /\d/.test(n) ? 0 : n.length < 9 ? 1 : 2; return tol && Math.abs(n.length - t.length) <= tol && distance(n, t) <= tol; });
  }
  const juste = (q, rep) => !!rep && (typeof rep[0] === "string" ? ecritJuste(q, rep[0]) : rep[0] === q.bon);

  const TOUS = Object.keys(DOMAINES);
  // options de manche nettoyées : domaines connus, dans un ordre fixe
  function options(o) {
    const cats = TOUS.filter((d) => Array.isArray(o?.cats) && o.cats.includes(d));
    return { cats: cats.length ? cats : TOUS, libre: o?.libre === true, t: Array.isArray(o?.t) ? o.t.slice(0, NB).map((x) => Math.min(999, Math.max(0, x | 0))) : [] };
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

  return { DOMAINES, NIVEAUX, NB, TOUS, options, points, juste, norme, distance, lireNombre, empreinte, LIGUES, ligue, CADRES };
})();
if (typeof module !== "undefined") module.exports = Regles;
