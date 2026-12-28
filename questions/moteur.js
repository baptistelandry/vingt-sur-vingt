// Moteur de questions : à partir d'une graine et d'un niveau, fabrique toujours
// la même manche de 20 questions. Tous les joueurs d'une partie partagent la
// graine, donc voient exactement les mêmes questions.
// Fonctionne sur le serveur : le navigateur reçoit seulement les vingt questions.
const Regles = require("../public/regles.js"), Banque = require("./banque.js"), Logique = require("./logique.js"), Calculs = require("./maths.js");
const { FAITS } = require("./faits.js");
const Moteur = (() => {
  const F = FAITS, { NB, norme, lireNombre, options, empreinte } = Regles;
  // Réponses trop proches pour figurer ensemble dans un même choix
  const PROCHES = [
    ["trompeur", "qui cherche à induire en erreur"], ["qui parle peu", "qui s'exprime en peu de mots", "résumé en peu de mots"],
    ["de santé fragile", "souvent malade"], ["bavard", "trop long dans ses discours", "flot de paroles intarissable"],
    ["poli jusqu'à la servilité", "flatteur"], ["brave", "hardi jusqu'à l'imprudence", "combatif"], ["content", "calme"],
    ["qui laisse passer la lumière", "parfaitement clair"], ["lueur, clarté", "qui brille vivement"],
    ["difficile à comprendre", "énigmatique comme un oracle", "discours confus et incompréhensible"], ["solide", "qui dure toujours", "qui ne peut se flétrir"],
    ["renoncer à deviner", "abandonner"], ["subir des conditions humiliantes", "s'humilier devant un adversaire"],
    ["la médecine", "la santé"], ["la guerre brutale", "la sagesse et la stratégie"], ["l'amour et la beauté", "le désir amoureux"],
    ["Allemagne", "Allemagne de l'Ouest"], ["Royaume-Uni", "Écosse", "Angleterre"],
    ["le dollar", "l'euro et le dollar"], ["Ukraine", "Pologne"], ["l'Aubrac", "l'Auvergne"], ["la roupie", "la roupie indonésienne"], ["Facebook", "Google"], ["Bell Labs", "Sun Microsystems"],
  ];
  const conflit = (a, b) => a === b || PROCHES.some((g) => g.includes(a) && g.includes(b));

  function alea(graine) {
    let h = 1779033703 ^ graine.length;
    for (let i = 0; i < graine.length; i++) { h = Math.imul(h ^ graine.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.e = (min, max) => min + Math.floor(r() * (max - min + 1));
    r.un = (t) => t[Math.floor(r() * t.length)];
    r.mix = (t) => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
    return r;
  }

  const fr = (n) => {
    const [e, d] = String(Math.abs(Math.round(n * 1000) / 1000)).split(".");
    return (n < 0 ? "−" : "") + (e.length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, "\u202f") : e) + (d ? "," + d : "");
  };
  const exp = (n) => String(n).replace(/./g, (c) => ({ "-": "⁻" })[c] || "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]);
  // question numérique : bonne réponse + erreurs plausibles, complétées si besoin
  function num(r, q, bon, pieges = [], suffixe = "", pas = 0) {
    const choix = [bon], p = pas || Math.max(1, Math.round(Math.abs(bon) * 0.05));
    const ajoute = (x) => { if (choix.length < 4 && Number.isFinite(x) && !choix.some((y) => fr(y) === fr(x)) && (bon < 0 || x >= 0)) choix.push(x); };
    r.mix(pieges).forEach(ajoute);
    for (let i = 0; choix.length < 4 && i < 60; i++) ajoute(bon + r.un([-1, 1]) * p * r.e(1, 4 + i));
    return { q, c: choix.map((x) => fr(x) + suffixe), libre: { nb: bon } };
  }

  const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
  const comb = (n, k) => { let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - i + 1)) / i; return Math.round(x); };

  const MATHS = [
    [(r) => { const a = r.e(5, 30), b = r.e(3, 20); return num(r, `Combien font ${a} + ${b} ?`, a + b, [a + b + 1, a + b - 1, a + b + 10]); },
     (r) => { const b = r.e(3, 15), a = b + r.e(3, 20); return num(r, `Combien font ${a} − ${b} ?`, a - b, [a - b + 1, a - b - 1, a + b]); },
     (r) => { const a = r.e(3, 25); return num(r, `Quel est le double de ${a} ?`, 2 * a, [2 * a + 2, a + 2, 2 * a - 1]); }],
    [(r) => { const a = r.e(3, 10), b = r.e(3, 10); return num(r, `Combien font ${a} × ${b} ?`, a * b, [a * b + a, a * b - b, a + b]); },
     (r) => { const a = r.e(25, 89), b = r.e(15, 79); return num(r, `Combien font ${a} + ${b} ?`, a + b, [a + b + 10, a + b - 10, a + b + 1]); },
     (r) => { const a = r.e(12, 49) * 2; return num(r, `Quelle est la moitié de ${a} ?`, a / 2, [a / 2 + 1, a / 2 - 1, a / 2 + 5]); }],
    [(r) => { const a = r.e(3, 12), b = r.e(4, 12); return num(r, `Combien font ${a * b} ÷ ${a} ?`, b, [b + 1, b - 1, b + 2]); },
     (r) => { const p = r.un([10, 25, 50]), n = r.e(2, 20) * 20; return num(r, `Combien font ${p} % de ${n} ?`, n * p / 100, [n * p / 100 * 2, n / 5, n * p / 100 + 5]); },
     (r) => { const a = r.e(4, 15), b = r.e(3, 12); return num(r, `Quel est le périmètre d'un rectangle de ${a} cm sur ${b} cm ?`, 2 * (a + b), [a * b, a + b, 2 * a + b], " cm"); }],
    [(r) => { const a = r.e(3, 12), b = r.e(3, 9), c = r.e(3, 9); return num(r, `Combien font ${a} + ${b} × ${c} ?`, a + b * c, [(a + b) * c, a * b + c, a + b + c]); },
     (r) => { const d = r.un([3, 4, 5, 6, 8]), n = r.e(2, d - 1), k = r.e(4, 15); return num(r, `Combien font ${n}/${d} de ${d * k} ?`, n * k, [k, d * k / 2, n * k + n]); },
     (r) => { const a = r.e(11, 19); return num(r, `Quel est le carré de ${a} ?`, a * a, [a * 2, a * a + a, (a - 1) * (a - 1)]); }],
    [(r) => { const x = r.e(3, 15), a = r.e(2, 9), b = r.e(3, 30); return num(r, `Résolvez : ${a}x + ${b} = ${a * x + b}. Que vaut x ?`, x, [x + 1, x - 1, x + 2]); },
     (r) => { const a = r.e(3, 12), b = r.e(3, 15); return num(r, `Combien font −${a} × ${b} + ${a} ?`, a - a * b, [-a * b - a, a * b + a, a * b - a]); },
     (r) => { const b = r.e(2, 12) * 2, h = r.e(4, 15); return num(r, `Quelle est l'aire d'un triangle de base ${b} cm et de hauteur ${h} cm ?`, b * h / 2, [b * h, b + h, b * h / 4], " cm²"); }],
    [(r) => { const p = r.un([10, 15, 20, 30, 40]), n = r.e(3, 20) * 20; return num(r, `Un article à ${n} € baisse de ${p} %. Quel est son nouveau prix ?`, n * (1 - p / 100), [n * p / 100, n - p, n * (1 + p / 100)], " €"); },
     (r) => { const m = r.e(8, 15), a = r.e(5, 15), b = r.e(5, 15); const c = 3 * m - a - b; return c < 0 ? num(r, `Quelle est la moyenne de 8, 12 et 16 ?`, 12, [11, 13, 14]) : num(r, `Quelle est la moyenne de ${a}, ${b} et ${c} ?`, m, [m + 1, m - 1, m + 2]); },
     (r) => { const t = r.un([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = r.e(1, 4); return num(r, `Un triangle rectangle a pour côtés de l'angle droit ${t[0] * k} et ${t[1] * k}. Combien mesure l'hypoténuse ?`, t[2] * k, [(t[0] + t[1]) * k, t[2] * k + 1, t[2] * k - 1]); }],
    [(r) => { const b = r.un([2, 3, 5]), m = r.e(3, 9), n = r.e(2, 8); return { q: `Simplifiez : ${b}${exp(m)} × ${b}${exp(n)}`, c: [`${b}${exp(m + n)}`, `${b}${exp(m * n)}`, `${b * b}${exp(m + n)}`, `${b}${exp(m + n + 1)}`].filter((x, i, t) => t.indexOf(x) === i).concat(`${b}${exp(m + n + 3)}`).slice(0, 4) }; },
     (r) => { const n = r.e(7, 13); return num(r, `Combien vaut 2${exp(n)} ?`, 2 ** n, [2 ** (n - 1), 2 ** (n + 1), 2 * n]); },
     (r) => { const n = r.un([5, 6, 8, 9, 10, 12]); return num(r, `Quelle est la somme des angles d'un polygone convexe à ${n} côtés ?`, (n - 2) * 180, [n * 180, (n - 1) * 180, 360], "°"); }],
    [(r) => { const a = r.e(1, 9), b = a + r.e(1, 8); return num(r, `Quelle est la plus grande racine de x² − ${a + b}x + ${a * b} = 0 ?`, b, [a, a + b, b + 1]); },
     (r) => { const a = r.e(2, 7), n = r.e(3, 6), x = r.e(1, 2); return num(r, `Si f(x) = ${a}x${exp(n)}, que vaut f′(${x}) ?`, a * n * x ** (n - 1), [a * x ** n, n * x ** (n - 1), a * n * x ** n + 1]); },
     (r) => { const k = r.e(1, 9), m = r.e(2, 9); return num(r, `Une urne contient ${k * m} boules rouges et ${k * (10 - m)} boules bleues. Quelle est la probabilité de tirer une rouge ?`, m / 10, [(10 - m) / 10, m / 20, m / 10 + 0.05], "", 0.1); }],
    [(r) => { const n = r.e(20, 90); return num(r, `Combien vaut la somme 1 + 2 + 3 + … + ${n} ?`, n * (n + 1) / 2, [n * (n - 1) / 2, n * n / 2, n * (n + 1)]); },
     (r) => { const b = r.un([2, 3, 5]), n = r.e(3, b === 2 ? 10 : 5); return num(r, `Que vaut le logarithme en base ${b} de ${fr(b ** n)} ?`, n, [n + 1, n - 1, n + 2]); },
     (r) => { const n = r.e(5, 10), k = r.e(2, 4); return num(r, `De combien de façons peut-on choisir ${k} personnes parmi ${n} ?`, comb(n, k), [n * k, comb(n, k) * 2, comb(n + 1, k)]); }],
    [(r) => { const a = r.un([2, 3, 7]), n = r.e(12, 60), m = r.un([5, 11, 13]); let x = 1; for (let i = 0; i < n; i++) x = x * a % m; return num(r, `Quel est le reste de la division de ${a}${exp(n)} par ${m} ?`, x, [(x + 1) % m, (x + 2) % m, (x + 3) % m], "", 1); },
     (r) => { const [a, b, c, d] = [r.e(2, 9), r.e(1, 9), r.e(1, 9), r.e(2, 9)]; return num(r, `Quel est le déterminant de la matrice de lignes (${a} ; ${b}) et (${c} ; ${d}) ?`, a * d - b * c, [a * d + b * c, a * c - b * d, a * b - c * d]); },
     (r) => { const n = r.e(2, 5), k = r.e(1, 6), b = r.e(1, 3); const v = k * b ** (n + 1); return num(r, `Combien vaut l'intégrale de 0 à ${b} de ${k * (n + 1)}x${exp(n)} ?`, v, [k * b ** n, (n + 1) * v, v + k]); },
     (r) => { const p = r.un([2, 3, 5, 7]), q = r.un([11, 13, 17]), a = r.e(1, 3); return num(r, `Combien l'entier ${fr(p ** a * q)} a-t-il de diviseurs positifs ?`, 2 * (a + 1), [a + 2, 2 * a, 2 * a + 3]); }],
  ];

  const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
  const L = (i) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[((i % 26) + 26) % 26];
  const suite = (r, t, pieges) => num(r, `Quel nombre complète cette suite : ${t.slice(0, -1).map(fr).join(" ; ")} ; … ?`, t.at(-1), pieges);
  const PRENOMS = ["Awa", "Léo", "Inès", "Hugo", "Lina", "Noé", "Sara", "Tom", "Zoé", "Malik"];
  const S = {
    arith: (max) => (r) => { const a = r.e(1, 20), k = r.e(2, max), t = [0, 1, 2, 3, 4].map((i) => a + i * k); return suite(r, t, [t[4] + 1, t[4] + k, t[4] - 1]); },
    geo: (r) => { const a = r.e(1, 6), k = r.e(2, 4), t = [0, 1, 2, 3, 4].map((i) => a * k ** i); return suite(r, t, [t[3] + (t[3] - t[2]), t[4] + a, t[4] * k]); },
    intrus: (r) => { const G = { fruits: "pomme,poire,cerise,banane", outils: "marteau,tournevis,scie,pince", oiseaux: "moineau,pigeon,merle,mésange", meubles: "table,armoire,commode,chaise", véhicules: "voiture,camion,moto,autobus", vêtements: "pull,chemise,jupe,manteau" }; const [a, b] = r.mix(Object.keys(G)); const x = r.un(G[b].split(",")); return { q: "Quel mot est l'intrus ?", c: [x, ...r.mix(G[a].split(",")).slice(0, 3)] }; },
    jour: (max) => (r) => { const j = r.e(0, 6), n = r.e(2, max), ok = JOURS[(j + n) % 7]; return { q: `Nous sommes ${JOURS[j]}. Quel jour serons-nous dans ${n} jours ?`, c: [ok, ...r.mix(JOURS.filter((x) => x !== ok)).slice(0, 3)], libre: { ok: [ok] } }; },
    ordre: (r) => { const [a, b, c, d] = r.mix(PRENOMS); return { q: `${a} est plus grand que ${b}. ${c} est plus petit que ${b}. ${d} est plus grand que ${a}. Qui est le plus grand des quatre ?`.replaceAll("grand que", "rapide que").replace("petit que", "lent que").replace("le plus grand", "le plus rapide"), c: [d, a, b, c], libre: { ok: [d] } }; },
    lettres: (r) => { const a = r.e(0, 8), k = r.e(2, 4), t = [0, 1, 2, 3, 4].map((i) => a + i * k); return { q: `Quelle lettre complète cette suite : ${t.slice(0, 4).map(L).join(" – ")} – … ?`, c: [L(t[4]), L(t[4] + 1), L(t[4] - 1), L(t[4] + 2)], libre: { ok: [L(t[4])], strict: true } }; },
    altern: (r) => { const a = r.e(2, 12), k = r.e(3, 9), m = r.e(1, k - 1), t = [a]; for (let i = 0; i < 6; i++) t.push(t.at(-1) + (i % 2 ? -m : k)); return suite(r, t, [t[5] + k, t[5] - k, t[6] + 1]); },
    fibo: (r) => { const t = [r.e(1, 6), r.e(2, 9)]; while (t.length < 7) t.push(t.at(-1) + t.at(-2)); return suite(r, t, [t[6] + 1, t[5] * 2, t[6] - 2]); },
    quad: (r) => { const a = r.e(1, 9), k = r.e(1, 4), d = r.e(2, 4), t = [a]; for (let i = 0; i < 5; i++) t.push(t.at(-1) + k + i * d); return suite(r, t, [t[5] + d, t[5] - d, 2 * t[4] - t[3]]); },
    affine: (r) => { const a = r.e(1, 5), k = r.e(2, 3), b = r.un([-1, 1, 2, 3]), t = [a + 1]; for (let i = 0; i < 5; i++) t.push(t.at(-1) * k + b); return suite(r, t, [t[4] * k, t[5] + 1, t[4] * k - b]); },
    code: (r) => { const k = r.e(1, 5), enc = (m, s) => [...m].map((c) => L(c.charCodeAt(0) - 65 + s)).join(""), [a, b] = r.mix(["CHAT", "LUNE", "PAIN", "ROSE", "VENT", "JOUR", "FLEUR", "TIGRE", "NAGE"]); return { q: `Dans un code, ${a} s'écrit ${enc(a, k)}. Comment s'écrit ${b} ?`, c: [enc(b, k), enc(b, k + 1), enc(b, k - 1 || -1), enc(b, -k - 1)], libre: { ok: [enc(b, k)], strict: true } }; },
    age: (r) => { const x = r.e(4, 14), k = r.e(2, 4), n = r.e(2, 9), [a, b] = r.mix(PRENOMS); return num(r, `${a} a ${k} fois l'âge de ${b}. Dans ${n} ans, leurs âges totaliseront ${x * (k + 1) + 2 * n} ans. Quel âge a ${b} aujourd'hui ?`, x, [x + n, x + 1, k * x], " ans"); },
    horloge: (r) => { const h = r.e(1, 11), m = r.un([0, 10, 20, 30, 40, 50]); let a = Math.abs(30 * h - 5.5 * m); a = Math.min(a, 360 - a); return num(r, `Quel est le plus petit angle entre les aiguilles d'une horloge à ${h} h ${String(m).padStart(2, "0")} ?`, a, [a + 5, a + 15, Math.abs(a - 10)], "°"); },
    ouvriers: (r) => { const a = r.e(2, 6), b = r.e(3, 10), c = a * r.e(2, 3); return num(r, `${a} machines font une commande en ${b * (c / a)} heures. Combien d'heures faut-il à ${c} machines identiques ?`, b, [b * (c / a) ** 2, b * (c / a), b + 1], " h"); },
    robinet: (r) => { const [a, b, t] = r.un([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [5, 20, 4], [12, 24, 8], [20, 30, 12], [8, 24, 6]]); return num(r, `Un robinet remplit une cuve en ${a} h, un autre en ${b} h. En combien de temps la remplissent-ils ensemble ?`, t, [(a + b) / 2, b - a, a + b], " h"); },
    poignees: (r) => { const n = r.e(6, 20); return num(r, `${n} personnes se serrent toutes la main une fois. Combien de poignées de main au total ?`, n * (n - 1) / 2, [n * (n - 1), n * n / 2, n * (n + 1) / 2]); },
    mixte: (r) => { const a = r.e(2, 6), b = r.e(20, 40), k = r.e(2, 3), m = r.e(2, 6), t = []; for (let i = 0; i < 4; i++) t.push(a * k ** i, b - i * m); t.push(a * k ** 4); return suite(r, t, [b - 4 * m, a * k ** 3 + k, a * k ** 4 + m]); },
    cubes: (r) => { const s = r.e(1, 4), b = r.un([-2, -1, 1, 2, 3]), t = [0, 1, 2, 3, 4].map((i) => (s + i) ** 3 + b); return suite(r, t, [t[4] - b, t[4] + 2 * Math.abs(b) + 1, 2 * t[3] - t[2]]); },
    tribo: (r) => { const t = [r.e(1, 4), r.e(1, 5), r.e(2, 6)]; while (t.length < 7) t.push(t.at(-1) + t.at(-2) + t.at(-3)); return suite(r, t, [t[6] - t[3], t[5] * 2, t[6] + 1]); },
    des: (r) => { const s = r.e(4, 10), n = 6 - Math.abs(s - 7); const f = (x) => { const g = pgcd(x, 36); return `${x / g}/${36 / g}`; }; const c = [f(n)]; for (const x of r.mix([1, 2, 3, 4, 5, 6, 7, 8])) if (c.length < 4 && !c.includes(f(x))) c.push(f(x)); return { q: `On lance deux dés à six faces. Quelle est la probabilité d'obtenir une somme de ${s} ?`, c }; },
    syllo: (r) => { const [a, b, c] = r.mix(["Blips", "Zorgs", "Mirons", "Taloks", "Vépins", "Quards"]); return { q: `Tous les ${a} sont des ${b}. Aucun ${b.slice(0, -1)} n'est un ${c.slice(0, -1)}. Que peut-on conclure ?`, c: [`Aucun ${a.slice(0, -1)} n'est un ${c.slice(0, -1)}`, `Tous les ${b} sont des ${a}`, `Certains ${a} sont des ${c}`, `Tous les ${c} sont des ${a}`] }; },
  };
  const LOGIQUE = [
    [S.arith(3), S.intrus, S.jour(4)], [S.arith(8), S.intrus, S.jour(6)], [S.geo, S.ordre, S.lettres, S.jour(12)],
    [S.altern, S.lettres, S.ordre, S.geo], [S.fibo, S.quad, S.code, S.jour(40)], [S.quad, S.code, S.age, S.syllo],
    [S.affine, S.ouvriers, S.age, S.fibo], [S.robinet, S.poignees, S.mixte, S.affine], [S.horloge, S.cubes, S.des, S.mixte], [S.tribo, S.horloge, S.cubes, S.des, S.robinet],
  ];

  /* ---------- réponses écrites ---------- */
  const SYN = {
    "royaume uni": ["angleterre", "grande bretagne", "uk"], "etats unis": ["usa", "us", "amerique", "etats unis d amerique"], pekin: ["beijing"], kiev: ["kyiv"], birmanie: ["myanmar"], tchequie: ["republique tcheque"],
    "emirats arabes unis": ["emirats", "eau"], "pays bas": ["hollande"], "coree du sud": ["coree"], "allemagne de l ouest": ["allemagne", "rfa"], "republique democratique du congo": ["rdc", "congo kinshasa", "congo"], mexico: ["mexico city"], "new delhi": ["delhi"], washington: ["washington dc"],
    football: ["foot", "soccer"], "basket ball": ["basket"], handball: ["hand"], "volley ball": ["volley"], athletisme: ["course", "sprint", "course a pied"], "formule 1": ["f1", "course automobile", "automobile"], rallye: ["course automobile", "automobile"], "ski alpin": ["ski"], "ski de fond": ["ski"], "tennis de table": ["ping pong"], moto: ["motocyclisme", "moto gp"], cyclisme: ["velo"], "hockey sur glace": ["hockey"], echecs: ["jeu d echecs"], snooker: ["billard"], halterophilie: ["halteres"], "canoe": ["canoe kayak", "kayak"],
    "napoleon ier": ["napoleon", "bonaparte", "napoleon bonaparte", "napoleon 1er", "napoleon premier"], "francois ier": ["francois 1er", "francois premier"], "elisabeth ire": ["elisabeth 1re", "elisabeth premiere", "elizabeth i"], moliere: ["jean baptiste poquelin"], "louis xiv": ["louis 14"], "louis xvi": ["louis 16"], "henri iv": ["henri 4"], heracles: ["hercule"], hercule: ["heracles"], ulysse: ["odysseus"],
    "sel de table": ["sel", "chlorure de sodium"], calcaire: ["carbonate de calcium"], "alcool des boissons": ["ethanol", "alcool"], "dioxyde de carbone": ["gaz carbonique", "co2"], "eau oxygenee": ["peroxyde d hydrogene"], silice: ["quartz", "sable"], "energie": ["travail"], duree: ["temps"], masse: ["poids"], longueur: ["distance"], "tension electrique": ["tension"], "intensite electrique": ["intensite", "courant"], "resistance electrique": ["resistance"], "charge electrique": ["charge"], "activite radioactive": ["radioactivite"],
    mammiferes: ["mammifere"], bufflonne: ["buffle", "bufflone"], hibou: ["chouette"], "the beatles": ["beatles"], "conan doyle": ["doyle"], raoul: [], "etre humain": ["homme", "humain"], "sage": [],
    "14 juillet": ["quatorze juillet"], elysee: ["palais de l elysee"], cote: [], "coree": [],
  };
  const PARTICULES = new Set("grand,jeune,ancien,ier,ire,magnifique,bref,ii,iii,adolphe,jr,ier,king,york".split(","));
  // formes acceptées pour une bonne réponse ; « nom » : le nom de famille suffit
  function formes(texte, nom) {
    const f = new Set(), b = norme(texte);
    const plus = (x) => { if (x) { f.add(x); (SYN[x] || []).forEach((y) => f.add(y)); } };
    plus(b);
    if (nom) for (const p of texte.split(/ et (?=[A-ZÉ])/)) {
      const m = norme(p).split(" "), der = m.at(-1);
      plus(m.join(" "));
      if (m.length > 1 && der.length > 3 && !PARTICULES.has(der) && !/^[ivx]+$/.test(der)) plus(der);
      const i = p.search(/\b(de|du|des|van|von|d')\b ?/i);
      if (i > 0) plus(norme(p.slice(i)));
    }
    return [...f];
  }
  // un QCM peut se jouer en réponse libre si la réponse est courte et sans ambiguïté
  function qcmLibre(x) {
    const a = x.c[0], n = norme(a);
    if (/…|laquelle des|lequel des|^Que |^Pourquoi|^De quoi |^Que devient|^De quels/i.test(x.k) || /[×⁻⁰O]\(|×|environ/i.test(a)) return false;
    return n && n.split(" ").length <= 4 && n.length <= 26;
  }
  const nbDe = (a) => (/^[−-]?\d[\d \u202f\u00a0]*(,\d+)?( ?(%|°C|°|km\/s|km|m|ans|jours|points))?$/.test(a) ? lireNombre(a) : null);

  // lignes utilisables : le niveau demandé, puis on élargit s'il en manque
  let ecart = 1; // écart de niveau toléré, élargi quand le stock de questions neuves s'épuise
  function pres(rows, n, min) {
    for (let e = ecart; e < 10; e++) { const p = rows.filter((x) => Math.abs(x.n - n) <= e); if (p.length >= min) return p; }
    return rows;
  }
  function leurres(r, rows, n, champ, juste, refuse) {
    const out = [];
    const tri = r.mix(rows).map((x) => [Math.abs(x.n - n) + r() * 3, x]).sort((a, b) => a[0] - b[0]);
    for (const [, x] of tri) {
      if (out.length === 3) break;
      if (refuse(x) || conflit(x[champ], juste) || out.some((o) => conflit(o, x[champ]))) continue;
      out.push(x[champ]);
    }
    return out;
  }
  const remplir = (m, v) => (/^[AEIOUYÉÈÊÎÔaeiouéèêîô]/.test(v) ? m.replace(/ de \{\}/, " d'{}") : m).replace("{}", v);
  const annee = (v) => (v < 0 ? `${-v} av. J.-C.` : String(v));
  function deFait(r, f, n, libre) {
    if (f.type === "qcm") {
      const x = r.un(pres(libre ? f.rows.filter(qcmLibre) : f.rows, n, 2)), nb = nbDe(x.c[0]);
      return { q: x.k, c: x.c, k: x.k, s: { f, x }, libre: nb !== null ? { nb } : { ok: formes(x.c[0], /^(Qui|De qui|Quel (philosophe|savant|sociologue|économiste|astronome|mathématicien|naturaliste)|Quelle math)/.test(x.k)), non: x.c.slice(1).map(norme) } };
    }
    if (f.type === "paires") {
      const x = r.un(pres(f.rows, n, 3)), sens = f.libre || "";
      const inv = libre ? sens.includes("k") && (!sens.includes("v") || r() < 0.5) : f.inv && r() < 0.5;
      const champ = inv ? "k" : "v", bon = x[champ];
      const c = [bon, ...leurres(r, f.rows, n, champ, bon, inv ? (y) => conflit(y.v, x.v) : () => false)];
      let q = inv ? remplir(f.inv, x.v) : remplir(f.q, x.k), l;
      if (libre) {
        // plusieurs clés peuvent partager la même réponse : toutes sont acceptées
        const bons = new Set(inv ? f.rows.filter((y) => conflit(y.v, x.v)).map((y) => y.k) : [bon]);
        const ok = [...bons].flatMap((b) => formes(b, sens.includes("n")));
        l = { ok, non: f.rows.map((y) => norme(y[champ])).filter((y) => !ok.includes(y)) };
        if (sens.includes("1")) q += ` (commence par « ${bon.replace(/^(l'|la |le |les )/i, "")[0].toUpperCase()} »)`;
      }
      return { q, c, k: x.k, s: { f, x, inv }, libre: l };
    }
    if (f.type === "dates" && f.q && (libre || r() < 0.5)) {
      const x = r.un(pres(libre ? f.rows.filter((y) => y.v > 0) : f.rows, n, 3)), ec = n < 4 ? 25 : n < 7 ? 12 : 6, c = [x.v];
      while (c.length < 4) { const y = x.v + r.un([-1, 1]) * r.e(n < 4 ? 5 : 1, ec); if (y && y * x.v > 0 && y <= 2024 && !c.includes(y)) c.push(y); }
      return { q: remplir(f.q, x.k), c: c.map(annee), k: x.k, s: { f, x, an: true }, libre: { nb: x.v } };
    }
    // comparaison de quatre éléments
    const date = f.type === "dates", max = date ? (n < 4 ? 15 : n < 7 ? 6 : 2) : n < 4 ? 1.4 : n < 7 ? 1.15 : 1.04;
    const pool = r.mix(pres(f.rows, n, 9)), pris = [];
    const loin = (a, b) => date ? Math.abs(a - b) >= max : Math.max(a, b) / Math.min(a, b) >= max;
    for (const x of [...pool, ...r.mix(f.rows)]) if (pris.length < 4 && pris.every((y) => y.k !== x.k && loin(x.v, y.v))) pris.push(x);
    pris.sort((a, b) => date ? a.v - b.v : b.v - a.v);
    return { q: date ? f.q1 : f.q, c: pris.map((x) => x.k), s: { f, x: pris[0], pris }, k: (date ? "d:" : "n:") + pris.map((x) => x.k).sort().join("|") };
  }
  const jouable = (f) => (f.type === "paires" ? /[vk]/.test(f.libre || "") : f.type === "dates" ? !!f.q : f.type === "qcm");
  const banque = Banque({ formes, norme, conflit, nbDe });
  // énigmes et calculs : on choisit d'abord un genre, puis une famille de ce genre
  function calcul(r, d, n, libre) {
    // stock du niveau presque épuisé : on emprunte aux niveaux voisins
    if (ecart > 1) n = Math.min(10, Math.max(1, n + r.e(-(ecart >> 1), ecart >> 1)));
    const G = d === "maths" ? [[3, MATHS[n - 1], "m"], [5, Calculs.NIVEAUX[n - 1]]] : (([m, s, dd, p, f]) => [[2, m], [2, s], [2, LOGIQUE[n - 1], "s"], [3, dd], [3, p], [libre ? 1 : 5, f], [1, null]])(Logique.NIVEAUX[n - 1]);
    const g = G.filter((x) => !x[1] || x[1].length);
    let t = r() * g.reduce((a, x) => a + x[0], 0), i = 0;
    while (i < g.length - 1 && (t -= g[i][0]) >= 0) i++;
    if (!g[i][1]) { // énigme écrite à la main
      const l = Logique.ENIGMES.filter((x) => Math.abs(x.n - n) <= ecart + 1), x = r.un(l);
      return libre || !x ? null : { q: x.q, c: x.c, k: "e:" + x.q, e: { court: x.m, detail: [x.m] }, fam: "enigme" };
    }
    const f = r.un(g[i][1]), x = f(r);
    if (libre && !x.libre) return null;
    // les anciennes familles sont expliquées par explications.js
    const k = g[i][2] ? x.q : x.q + (x.fig ? JSON.stringify(x.fig) : "") + (x.figs ? JSON.stringify(x.figs[0]) : /l'intrus \?$/.test(x.q) ? [...x.c].sort().join() : "");
    return { ...x, k, e: x.e && { court: x.e.join(" "), detail: x.e }, fam: (g[i][2] || "") + (f.nom || (f.nom = "f" + ++familles)) };
  }
  let familles = 0;
  function question(r, d, n, libre) {
    const sources = [], src = F.filter((f) => f.d === d && (!libre || jouable(f)));
    for (const f of src) {
      const p = f.rows.filter((x) => Math.abs(x.n - n) <= 1 && (!libre || f.type !== "qcm" || qcmLibre(x))).length;
      if (p) sources.push([f.type === "nombres" || (f.type === "dates" && !libre) ? Math.min(p, 8) : p, () => deFait(r, f, n, libre)]);
    }
    if (d === "maths" || d === "logique") sources.push([90, () => calcul(r, d, n, libre)]);
    sources.push(...banque(r, d, n, libre, ecart, sources.reduce((a, x) => a + x[0], 0)));
    let t = r() * sources.reduce((a, x) => a + x[0], 0), i = 0;
    while (i < sources.length - 1 && (t -= sources[i][0]) >= 0) i++;
    return sources[i][1]();
  }

  // les 20 domaines de la manche : chacun revient aussi souvent que les autres
  function domaines(graine, n, cats) {
    const r = alea(`${graine}/${n}/ordre`), l = [];
    while (l.length < NB) l.push(...r.mix(cats));
    return r.mix(l.slice(0, NB));
  }
  // les autres choix ne passent jamais pour une faute de frappe
  // « Clooney » suffit pour « George Clooney », sauf si une autre réponse porte le même nom
  const PRENOMS_CONNUS = new Set(require("../banque/minibac/mots.json").prenom.map(norme));
  function famille(c, q) {
    const m = norme(c[0]).split(" "), tout = (" " + norme(q) + " ");
    if (m.length < 2 || m.length > 5 || !PRENOMS_CONNUS.has(m[0]) || !c[0].split(/[ -]/).slice(1).some((x) => /^[A-ZÀ-Ý]/.test(x)) || /[&,]| (et|and|ou|au) /.test(c[0]) || /\b(ville|pays|ile|capitale|constellation|region|etat|fleuve|departement|province|prenom)\b/.test(tout)) return [];
    if (/^([ivx]+|ier|1er|premier|jr|\d+)$/.test(m.at(-1)) || m.at(-1).length < 2) return [];
    return m.slice(1).map((_, i) => m.slice(i + 1).join(" ")).filter((n) => !tout.includes(` ${n} `) && !c.slice(1).some((x) => norme(x).split(" ").includes(m.at(-1))));
  }
  const abrege = require("./abreviations.js");
  const ferme = ({ libre: l, c, q }, d) => { if (!l.ok) return l; const ok = [...new Set([...l.ok, ...(l.strict ? [] : [...famille(c, q), ...abrege(c, q, d)])])].map(norme); l = { ...l, ok: [...new Set([...l.ok, ...ok])] }; return { ...l, non: [...new Set([...(l.non || []), ...c.slice(1).map(norme)])].filter((x) => !ok.includes(x)) }; };
  function fabrique(graine, n, o, d, i, t) {
    const r = alea(`${graine}/${n}/${i}/${t}/${o.libre ? "l" : "q"}`);
    ecart = t < 60 ? 1 : t < 130 ? 2 : t < 200 ? 4 : 6;
    let x, e = 0;
    do x = question(r, d, n, o.libre); while ((!x || new Set(x.c).size < 4 || /undefined|NaN/.test(x.c.join()) || (o.libre && !x.libre)) && ++e < 200);
    const ordre = r.mix([0, 1, 2, 3]), c = x.figs ? ordre.map((_, j) => "Figure " + "ABCD"[j]) : ordre.map((j) => x.c[j]), bon = ordre.indexOf(0), reponse = c[bon];
    const calcule = d === "maths" || d === "logique", lettres = x.q.length + (o.libre || x.figs ? 0 : c.join("").length);
    const duree = Math.round((calcule ? 20 + 2 * n : 20) + (x.sec || 0) + (o.libre ? 15 : 0) + Math.max(0, lettres - 200) / 20);
    return { d, q: x.q, c, bon, reponse, k: empreinte(x.k), s: x.s, e: x.e, theme: x.theme || "", fam: x.fam || "", fig: x.fig, figs: x.figs && ordre.map((j) => x.figs[j]), libre: o.libre ? ferme(x, d) : null, duree };
  }
  const Enigmes = require("./enigmes.js")({ alea, norme, empreinte });
  // question entre amis : première question des parties fermées de l'hôte qui l'a activée (lien #ENTRENOUS)
  function blague(libre) {
    const court = "En effet, Arthur se recoiffe devant chaque vitrine.";
    return { d: "blague", q: "Qui se croit le plus beau ?", c: ["Jade", "Maximilien", "Baptiste", "Arthur"], bon: 3, reponse: "Arthur", k: empreinte("blague"), theme: "", fam: "", libre: libre ? { ok: ["arthur"], non: ["jade", "maximilien", "baptiste"] } : null, duree: 20, e: { court, detail: [court], autres: [], aussi: [] } };
  }
  // même graine + mêmes options = même manche, sur tous les écrans et sur le serveur
  function manche(graine, niveau, opts) {
    const n = Math.min(10, Math.max(1, niveau | 0 || 1)), o = options(opts);
    if (o.enigme) return Array.from({ length: Regles.taille(o) }, (_, i) => Enigmes.fabrique(graine, o.enigme, i, o.t[i] || 0));
    return domaines(graine, n, o.cats).map((d, i) => (o.blague && i === 0 ? blague(o.libre) : fabrique(graine, n, o, d, i, o.t[i] || 0)));
  }
  // prépare une manche sans question déjà vue : pour chaque place, on retire
  // jusqu'à trouver du neuf ; à défaut, on prend la question vue il y a le plus longtemps
  function prepare(niveau, opts, vues) {
    const graine = Math.random().toString(36).slice(2, 12), o = options(opts), rang = new Map([...vues].map((k, i) => [k, i])), pris = new Set(), fam = new Map();
    const places = o.enigme ? Array(Regles.taille(o)).fill("enigme") : domaines(graine, niveau, o.cats);
    const t = places.map((d, i) => {
      let mieux = null;
      for (let e = 0; e < 250; e++) {
        const { k, fam: g } = o.enigme ? Enigmes.fabrique(graine, o.enigme, i, e) : fabrique(graine, niveau, o, d, i, e);
        if (pris.has(k) || (g && e < 200 && (fam.get(g) || 0) >= (e < 40 ? 1 : e < 100 ? 2 : 4))) continue;
        const a = rang.has(k) ? rang.get(k) : -1;
        if (!mieux || a < mieux.a) mieux = { a, e, k, g };
        if (a < 0) break;
      }
      mieux ||= { e: 0, k: "" };
      pris.add(mieux.k); if (mieux.g) fam.set(mieux.g, (fam.get(mieux.g) || 0) + 1);
      return mieux.e;
    });
    return { graine, t };
  }
  return { ...Regles, manche, prepare };
})();
module.exports = Moteur;
