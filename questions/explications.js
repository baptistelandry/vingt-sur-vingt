// Compose l'explication d'une question à partir des faits et des notes.
// explique(q) -> { court, detail: [phrases], autres: [{ c, t }], aussi: [phrases] }
const Explique = (() => {
  const node = typeof module !== "undefined";
  if (node) require("./notes4.js");
  const F = typeof FAITS !== "undefined" ? FAITS : require("./faits.js").FAITS;
  const N = typeof NOTES !== "undefined" ? NOTES : require("./notes1.js").NOTES;
  const M = typeof Moteur !== "undefined" ? Moteur : require("./moteur.js");

  /* ---------- petits outils de grammaire ---------- */
  const maj = (s) => (/^(x|f′)[ (]/.test(s) ? s : s[0].toUpperCase() + s.slice(1));
  const min = (s) => s.replace(/^(Le|La|Les|L'|Un|Une|Des)(?=[ '\p{L}])/u, (x) => x.toLowerCase());
  const voyelle = (s) => /^[aeiouyàâéèêëîïôœæh]/i.test(s);
  const de = (s) => (/^le /.test(s) ? "du " + s.slice(3) : /^les /.test(s) ? "des " + s.slice(4) : /^(l'|la |un)/.test(s) ? "de " + s : /^[aeiouyéèêîôœ]/i.test(s) ? "d'" + s : "de " + s);
  const deNom = (s) => (/^Le (Caravage|Greco|Bernin)$/.test(s) ? "du " + s.slice(3) : /^(The |Eagles|Dire Straits|AC\/DC|Queen|ABBA|Nirvana|Metallica|Radiohead|Noir Désir|Led Zep|Pink Fl)/.test(s) ? "du groupe " + s : /^[AEIOUYÉÈÊÎÔ]/.test(s) ? "d'" + s : "de " + s);
  const PLUR = /^(États-Unis|Pays-Bas|Émirats arabes unis|Philippines|Comores|Palaos|Îles Salomon|Fidji|Maldives|Tonga|Samoa|Tuvalu)$/;
  const SANS = /^(Cuba|Madagascar|Oman|Israël|Haïti|Sainte-Lucie|Sao Tomé-et-Principe|Vanuatu)$/;
  const MASC = /^(Mexique|Mozambique|Zimbabwe|Cambodge|Belize|Suriname)$/;
  const article = (p) => {
    if (SANS.test(p)) return p;
    if (PLUR.test(p)) return "les " + p.replace(/^Îles/, "îles");
    if (/^[AEIOUÉÈÊÎÔ]/.test(p)) return "l'" + p;
    return (/e$/.test(p.split(/ (du|de|démocratique) ?/)[0].replace(/^(Corée|Macédoine|Afrique).*/, "e")) && !MASC.test(p) ? "la " : "le ") + p;
  };
  const enPays = (p) => { const a = article(p); return a === p ? (/^(Haïti|Israël)$/.test(p) ? "en " : "à ") + p : /^les /.test(a) ? "aux " + a.slice(4) : /^le /.test(a) ? "au " + p : "en " + p; };
  const duPays = (p) => { const a = article(p); return /^(la |l')/.test(a) && !/^(Uruguay|Équateur|Iran|Irak|Ouganda|Angola|Azerbaïdjan|Ouzbékistan)$/.test(p) ? (/^l'/.test(a) ? "d'" : "de ") + p : de(a); };
  const annee = (v) => (v < 0 ? `${-v} av. J.-C.` : String(v));
  const fr = (n) => { const [e, d] = String(Math.round(n * 1000) / 1000).replace("-", "−").split("."); return (e.replace("−", "").length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, "\u202f") : e) + (d ? "," + d : ""); };
  const fin = (s) => (/[.!?…]$/.test(s) ? s : s + ".");
  const pluriel = (k) => /^les /i.test(k);

  /* ---------- une phrase par type de question ---------- */
  const PHRASES = {
    "Quelle est la capitale de ce pays": (k, v) => `${v} est la capitale ${de(article(k))}`,
    "Dans quel pays se trouve ce lieu": (k, v) => `${k} se trouve${pluriel(k) ? "nt" : ""} ${enPays(v)}`,
    "Dans quel pays se trouve cette ville": (k, v) => `${k} se trouve ${enPays(v)}`,
    "Dans quel département": (k, v) => `${k} est la préfecture du département « ${v} »`,
    "Quelle ville est la capitale de cet État": (k, v) => `${v} est la capitale de l'État « ${k} »`,
    "Quel fleuve": (k, v) => `${maj(v)} traverse ${k}`,
    "Qui se cache derrière": (k, v) => `${v} : ${/^(Athénien|Shogun)/.test(k) ? k : k[0].toLowerCase() + k.slice(1)}`,
    "Qui a écrit": (k, v) => `${v} ${/ et /.test(v) ? "ont" : "a"} écrit « ${k} »`,
    "Quel philosophe a écrit": (k, v) => `${v} ${/ et /.test(v) ? "ont" : "a"} écrit « ${k} »`,
    "Dans quelle œuvre": (k, v) => `On rencontre ${min(k)} dans « ${v} »`,
    "Que signifie le mot": (k, v) => `« ${maj(k)} » veut dire « ${v} »`,
    "Que veut dire l'expression": (k, v) => `« ${maj(k)} » veut dire « ${v} »`,
    "Quel est le contraire": (k, v) => `Le contraire de « ${k} » est « ${v} »`,
    "Qu'étudie cette science": (k, v) => `${maj(k)} étudie ${v}`,
    "De quoi a-t-on peur": (k, v) => `${voyelle(k) ? "L'" : "La "}${k} est la peur ${v}`,
    "Que veut dire cette locution": (k, v) => `« ${maj(k)} » veut dire « ${v} »`,
    "Quel mot français traduit": (k, v) => `En anglais, « ${k} » veut dire « ${v} »`,
    "Quel est le symbole chimique": (k, v) => `${v} est le symbole ${voyelle(k) ? "de l'" : "du "}${k}`,
    "Que mesure cette unité": (k, v) => `${maj(k)} mesure ${v}`,
    "Quel savant": (k, v) => `${v} est associé${/^Marie|Wu$/.test(v) ? "e" : ""} à ceci : ${k}`,
    "Quel est le nom courant": (k, v) => `${k} désigne ${v}`,
    "Comment s'appelle le petit": (k, v) => `Le petit ${de(k)} est ${v}`,
    "Quel est le cri": (k, v) => `${maj(k)} ${v.replace(/^(il|elle) /, "")}`,
    "Dans quel groupe": (k, v) => `On classe ${k} parmi ${v}`,
    "À quel animal correspond": (k, v) => `${k} est le nom scientifique ${de(v)}`,
    "Quel fruit donne": (k, v) => `${maj(k)} donne ${v}`,
    "Autour de quelle planète": (k, v) => `${maj(k)} tourne autour ${de(v)}`,
    "Dans quelle constellation": (k, v) => `${maj(k)} se trouve dans la constellation ${de(v)}`,
    "Qui a réalisé": (k, v) => `« ${k} » est un film ${deNom(v)}`,
    "Quel acteur ou quelle actrice": (k, v) => `${v} a incarné ${k}`,
    "Qui a composé": (k, v) => `« ${k} » est une œuvre ${deNom(v)}`,
    "À quelle famille": (k, v) => `${maj(k)} fait partie de cette famille : ${v}`,
    "Qui est l'auteur": (k, v) => `« ${k} » est une œuvre ${deNom(v)}`,
    "Quel architecte": (k, v) => `On associe ${min(k)} à ${v}`,
    "Dans quelle ville se trouve": (k, v) => `${maj(k)} se trouve à ${v}`,
    "Quel sport a rendu célèbre": (k, v) => `${k} est célèbre dans ce sport : ${v}`,
    "Quel pays a remporté": (k, v) => `${maj(article(v))} a remporté la Coupe du monde ${k}`,
    "Quelle ville a accueilli": (k, v) => `${v} a accueilli les Jeux d'été de ${k}`,
    "Dans quel sport utilise-t-on": (k, v) => `« ${maj(k)} » : ce terme vient ${de(v)}`,
    "À quoi associe-t-on cette divinité": (k, v) => `${k} représente ${v}`,
    "Quel est l'équivalent romain": (k, v) => `${k} s'appelle ${v} chez les Romains`,
    "Quel personnage mythologique": (k, v) => `${v} : ${/^(Athénien|Shogun)/.test(k) ? k : k[0].toLowerCase() + k.slice(1)}`,
    "À qui doit-on principalement": (k, v) => `On doit ${k} ${/^les /.test(v) ? "aux " + v.slice(4) : "à " + v}`,
    "Que signifie le sigle": (k, v) => `${k} veut dire « ${v} »`,
    "Quelle entreprise": (k, v) => `${maj(k)} vient de cette organisation : ${v}`,
    "De quel pays vient": (k, v) => `${maj(k)} vien${pluriel(k) ? "nen" : ""}t ${duPays(v)}`,
    "Avec le lait": (k, v) => `On fait ${k} avec du lait de ${v.replace(/^la /, "")}`,
    "Dans quelle région": (k, v) => `${maj(k)} vient ${de(v)}`,
    "Quel courant": (k, v) => `« ${maj(k)} » : c'est l'idée ${de(v)}`,
    "Quelle est la monnaie": (k, v) => `La monnaie ${de(article(k))} est ${v}`,
    "Quel président": (k, v) => `${v} a été président de ${k}`,
  };
  const phraseDe = (f) => (f.phrase ||= f.type === "dates" ? (k, v) => `${maj(k)} : ${annee(v)}` : PHRASES[Object.keys(PHRASES).find((x) => f.q?.startsWith(x))]);
  const UNITES = { superficie: (v) => `${fr(v)} milliers de km²`, peuplé: (v) => `${fr(v)} millions d'habitants`, haut: (v) => `${fr(v)} m`, atomique: (v) => `numéro ${v}`, diamètre: (v) => `${fr(v)} km` };
  const unite = (f) => UNITES[Object.keys(UNITES).find((x) => f.q.includes(x))];

  /* ---------- notes ---------- */
  const blocs = new Map(F.map((f) => [f, N.filter((b) => b.d === f.d && (f.type === "qcm" ? !b.q : b.q && ((f.q || "").startsWith(b.q) || (f.q1 || "").startsWith(b.q))))]));
  const note = (f, cle) => { for (const b of blocs.get(f)) if (b.t.has(String(cle))) return b.t.get(String(cle)); return ""; };
  const notesDe = (f, x) => [note(f, x.k), note(f, x.v)].filter((t, i, l) => t && l.indexOf(t) === i);
  const table = (d, debut) => F.find((f) => f.d === d && f.q?.startsWith(debut));
  const FICHE = [["Capitale", table("geo", "Quelle est la capitale de ce pays")], ["Monnaie", table("eco", "Quelle est la monnaie")], ["Superficie", table("geo", "Lequel de ces pays a la plus")], ["Population", table("geo", "Lequel de ces pays est le plus peuplé")]];
  function fiche(p) {
    const l = FICHE.flatMap(([n, f]) => { const x = f.rows.find((y) => y.k === p); return x ? [`${n} : ${f.type === "nombres" ? unite(f)(x.v).replace(" milliers de km²", "\u202f000 km²") : x.v}`] : []; });
    return l.length > 1 ? `${p}. ${l.join(". ")}.` : "";
  }
  const PAYS = new Set(FICHE[0][1].rows.map((x) => x.k));
  const OEUVRES = /^(Qui a (écrit|réalisé|composé)|Qui est l'auteur|Quel philosophe)/;

  /* ---------- calculs et logique ---------- */
  const lis = (s) => +String(s).replace(/[\s\u202f]/g, "").replace("−", "-").replace(",", ".");
  const chiffre = (s) => +[...s].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("");
  const sup = (n) => String(n).replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]);
  const E = "([⁰¹²³⁴⁵⁶⁷⁸⁹]+)", X = "(−?[\\d\\u202f]+)";
  const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const GROUPES = { "des fruits": "pomme,poire,cerise,banane", "des outils": "marteau,tournevis,scie,pince", "des oiseaux": "moineau,pigeon,merle,mésange", "des meubles": "table,armoire,commode,chaise", "des véhicules": "voiture,camion,moto,autobus", "des vêtements": "pull,chemise,jupe,manteau" };
  const groupe = (m) => Object.keys(GROUPES).find((g) => GROUPES[g].split(",").includes(m));
  // chaque règle : [forme de la question, (valeurs, question) => [calcul, méthode]]
  const REGLES = [
    ["^Combien font (\\d+) \\+ (\\d+) \\?", ([a, b]) => [`${a} + ${b} = ${a + b}`, a % 10 + b % 10 > 9 ? `Les unités donnent ${a % 10} + ${b % 10} = ${a % 10 + b % 10} : on pose ${(a + b) % 10} et on retient 1 dizaine.` : `On ajoute les unités (${a % 10} + ${b % 10} = ${a % 10 + b % 10}), puis les dizaines.`]],
    ["^Combien font (\\d+) − (\\d+) \\?", ([a, b]) => [`${a} − ${b} = ${a - b}`, `Pour vérifier, on refait l'addition : ${a - b} + ${b} = ${a}.`]],
    ["le double de (\\d+)", ([a]) => [`2 × ${a} = ${2 * a}`, `Le double, c'est le nombre ajouté à lui-même : ${a} + ${a}.`]],
    ["^Combien font (\\d+) × (\\d+) \\?", ([a, b]) => [`${a} × ${b} = ${a * b}`, `C'est ${a} fois ${b}. On peut partir de ${a} × ${b - 1} = ${a * (b - 1)}, puis ajouter ${a}.`]],
    ["la moitié de (\\d+)", ([a]) => [`${a} ÷ 2 = ${a / 2}`, `Pour vérifier : ${a / 2} + ${a / 2} = ${a}.`]],
    ["^Combien font (\\d+) ÷ (\\d+)", ([a, b]) => [`${a} ÷ ${b} = ${a / b}`, `On cherche combien de fois ${b} entre dans ${a} : ${b} × ${a / b} = ${a}.`]],
    ["^Combien font (\\d+) % de (\\d+)", ([p, n]) => [`${p} % de ${n} = ${fr(n * p / 100)}`, { 10: `Prendre 10 %, c'est diviser par 10.`, 25: `Prendre 25 %, c'est prendre le quart, donc diviser par 4.`, 50: `Prendre 50 %, c'est prendre la moitié.` }[p]]],
    ["périmètre d'un rectangle de (\\d+) cm sur (\\d+)", ([a, b]) => [`2 × (${a} + ${b}) = ${2 * (a + b)} cm`, `Le périmètre est le tour du rectangle : deux longueurs et deux largeurs. ${a} × ${b} = ${a * b} donnerait l'aire.`]],
    ["^Combien font (\\d+) \\+ (\\d+) × (\\d+)", ([a, b, c]) => [`${a} + ${b * c} = ${a + b * c}`, `La multiplication passe avant l'addition : ${b} × ${c} = ${b * c}. Calculer de gauche à droite donnerait ${(a + b) * c}, ce qui est faux.`]],
    ["^Combien font (\\d+)/(\\d+) de (\\d+)", ([n, d, x]) => [`${x} ÷ ${d} × ${n} = ${x / d * n}`, `On divise d'abord par le bas de la fraction (${x} ÷ ${d} = ${x / d}), puis on multiplie par le haut.`]],
    ["le carré de (\\d+)", ([a]) => [`${a} × ${a} = ${a * a}`, `Le carré, c'est le nombre multiplié par lui-même, pas par 2. Astuce : ${a}² = (${a} − 1)² + ${a - 1} + ${a}.`]],
    ["Résolvez : (\\d+)x \\+ (\\d+) = (\\d+)", ([a, b, c]) => [`x = (${c} − ${b}) ÷ ${a} = ${(c - b) / a}`, `On retire ${b} des deux côtés : ${a}x = ${c - b}. Puis on divise par ${a}.`]],
    ["^Combien font −(\\d+) × (\\d+) \\+ (\\d+)", ([a, b, c]) => [`−${a * b} + ${c} = ${fr(c - a * b)}`, `On multiplie d'abord : un négatif par un positif donne un négatif. Puis on ajoute ${c}.`]],
    ["triangle de base (\\d+) cm et de hauteur (\\d+)", ([b, h]) => [`${b} × ${h} ÷ 2 = ${b * h / 2} cm²`, `Un triangle est la moitié d'un rectangle de même base et de même hauteur. Oublier de diviser par 2 donnerait ${b * h}.`]],
    ["article à (\\d+) € baisse de (\\d+)", ([n, p]) => [`${n} − ${fr(n * p / 100)} = ${fr(n - n * p / 100)} €`, `La baisse vaut ${p} % de ${n}, soit ${fr(n * p / 100)} €. En une seule fois : ${n} × ${fr(1 - p / 100)}.`]],
    ["la moyenne de (\\d+), (\\d+) et (\\d+)", ([a, b, c]) => [`(${a} + ${b} + ${c}) ÷ 3 = ${(a + b + c) / 3}`, `On additionne toutes les valeurs, puis on divise par leur nombre, ici 3.`]],
    ["l'angle droit (\\d+) et (\\d+)", ([a, b]) => [`√(${a}² + ${b}²) = √${a * a + b * b} = ${Math.sqrt(a * a + b * b)}`, `C'est le théorème de Pythagore : le carré de l'hypoténuse égale la somme des carrés des deux autres côtés. On n'additionne pas directement les longueurs.`]],
    [`^Simplifiez : (\\d+)${E} × \\d+${E}`, ([b, m, n]) => [`${b}${sup(m)} × ${b}${sup(n)} = ${b}${sup(m + n)}`, `Quand on multiplie des puissances du même nombre, on ajoute les exposants : ${m} + ${n} = ${m + n}. On ne les multiplie pas.`]],
    [`^Combien vaut 2${E} \\?`, ([n]) => [`2${sup(n)} = ${fr(2 ** n)}`, `On double ${n} fois en partant de 1. Repère utile : 2¹⁰ = 1024.`]],
    ["polygone convexe à (\\d+) côtés", ([n]) => [`(${n} − 2) × 180 = ${(n - 2) * 180}°`, `On découpe le polygone en ${n - 2} triangles à partir d'un sommet. Chaque triangle vaut 180°.`]],
    ["racine de x² − (\\d+)x \\+ (\\d+) = 0", ([s, p]) => { const b = (s + Math.sqrt(s * s - 4 * p)) / 2; return [`(x − ${s - b})(x − ${b}) = 0, donc la plus grande racine est ${b}`, `On cherche deux nombres dont la somme est ${s} et le produit ${p} : ce sont ${s - b} et ${b}.`]; }],
    [`f\\(x\\) = (\\d+)x${E}, que vaut f′\\((\\d+)\\)`, ([a, n, x]) => [`f′(x) = ${a * n}x${n > 2 ? sup(n - 1) : ""}, donc f′(${x}) = ${a * n * x ** (n - 1)}`, `Pour dériver xⁿ, l'exposant descend devant et diminue de 1 : ${a} × ${n} = ${a * n}.`]],
    ["contient (\\d+) boules rouges et (\\d+) boules bleues", ([a, b]) => [`${a} ÷ ${a + b} = ${fr(a / (a + b))}`, `On divise le nombre de boules rouges par le nombre total de boules (${a} + ${b} = ${a + b}), pas par celui des bleues.`]],
    ["1 \\+ 2 \\+ 3 \\+ … \\+ (\\d+)", ([n]) => [`${n} × ${n + 1} ÷ 2 = ${fr(n * (n + 1) / 2)}`, `On associe le premier et le dernier, le deuxième et l'avant-dernier… Chaque paire vaut ${n + 1}. On raconte que Gauss trouva l'astuce enfant.`]],
    [`logarithme en base (\\d+) de ${X}`, ([b, x]) => { const n = Math.round(Math.log(x) / Math.log(b)); return [`${b}${sup(n)} = ${fr(x)}, donc le logarithme vaut ${n}`, `Le logarithme répond à cette question : à quelle puissance faut-il élever ${b} pour obtenir ${fr(x)} ?`]; }],
    ["choisir (\\d+) personnes parmi (\\d+)", ([k, n]) => { const h = Array.from({ length: k }, (_, i) => n - i), b = Array.from({ length: k }, (_, i) => k - i), P = (l) => l.reduce((x, y) => x * y, 1); return [`(${h.join(" × ")}) ÷ (${b.join(" × ")}) = ${fr(P(h) / P(b))}`, `L'ordre ne compte pas : on divise donc par les ${P(b)} façons de ranger les mêmes ${k} personnes.`]; }],
    [`division de (\\d+)${E} par (\\d+)`, ([a, n, m]) => { const c = [1]; let x = a % m; while (x !== 1) { c.push(x); x = x * a % m; } const L = c.length; return [`le reste est ${c[n % L]}`, `Les restes des puissances de ${a} divisées par ${m} se répètent tous les ${L}. Comme ${n} = ${L} × ${Math.floor(n / L)}${n % L ? ` + ${n % L}` : ""}, il suffit de regarder ${a}${sup(n % L)}${n % L > 1 ? ` = ${fr(a ** (n % L))}` : ` = ${a ** (n % L)}`}.`]; }],
    ["lignes \\((\\d+) ; (\\d+)\\) et \\((\\d+) ; (\\d+)\\)", ([a, b, c, d]) => [`${a} × ${d} − ${b} × ${c} = ${fr(a * d - b * c)}`, `Pour une matrice 2 × 2, on fait le produit de la diagonale qui descend (${a * d}) moins celui de l'autre diagonale (${b * c}).`]],
    [`l'intégrale de 0 à (\\d+) de (\\d+)x${E}`, ([b, c, n]) => [`${c / (n + 1)} × ${b}${sup(n + 1)} = ${fr(c / (n + 1) * b ** (n + 1))}`, `Une primitive de ${c}x${sup(n)} est ${c / (n + 1)}x${sup(n + 1)} : l'exposant augmente de 1 et on divise par ${n + 1}. En 0, elle vaut 0.`]],
    [`l'entier ${X} a-t-il de diviseurs`, ([x]) => { const f = []; let y = x; for (let p = 2; y > 1; p++) { let e = 0; while (y % p === 0) { y /= p; e++; } if (e) f.push([p, e]); } return [`${f.map(([, e]) => `(${e} + 1)`).join(" × ")} = ${f.reduce((t, [, e]) => t * (e + 1), 1)}`, `On décompose : ${fr(x)} = ${f.map(([p, e]) => p + (e > 1 ? sup(e) : "")).join(" × ")}. On ajoute 1 à chaque exposant, puis on multiplie.`]; }],
    ["^Quel nombre complète", (_, q) => suite(q.q.split(" : ")[1].split(" ; ").slice(0, -1).map(lis), lis(q.reponse))],
    ["^Quel mot est l'intrus", (_, q) => { const a = groupe(q.reponse), g = groupe(q.c.find((c) => c !== q.reponse)); return [`« ${maj(q.reponse)} » est l'intrus`, `Les trois autres mots désignent ${g}, alors que « ${q.reponse} » fait partie ${a.replace("des", "des")}.`]; }],
    ["^Nous sommes (\\p{L}+)\\. .* dans (\\d+) jours", ([j, n], q) => { const r = n % 7, i = JOURS.indexOf(j); return [`${n} jours après ${j}, nous serons ${q.reponse}`, n < 7 ? `On avance de ${n} jours : ${Array.from({ length: n }, (_, x) => JOURS[(i + x + 1) % 7]).join(", ")}.` : `Tous les 7 jours, on retombe sur le même jour. ${n} = 7 × ${Math.floor(n / 7)}${r ? ` + ${r} : il suffit donc d'avancer de ${r} jour${r > 1 ? "s" : ""}` : " : on retombe donc sur le même jour"}.`]; }],
    ["^(\\p{L}+) est plus rapide que (\\p{L}+)\\. (\\p{L}+) est plus lent que \\p{L}+\\. (\\p{L}+)", ([a, b, c, d]) => [`l'ordre est ${d}, ${a}, ${b}, ${c}`, `Du plus rapide au plus lent : ${d} dépasse ${a}, ${a} dépasse ${b}, et ${b} dépasse ${c}. ${a} est donc deuxième.`]],
    ["^Quelle lettre complète cette suite : (\\p{L}) – (\\p{L})", ([a, b], q) => { const k = ABC.indexOf(b) - ABC.indexOf(a); return [`la lettre suivante est ${q.reponse}`, `On avance de ${k} lettres à chaque fois dans l'alphabet : après ${ABC[ABC.indexOf(q.reponse) - k]}, on arrive à ${q.reponse}.`]; }],
    ["^Dans un code, (\\p{L}+) s'écrit (\\p{L}+)\\. Comment s'écrit (\\p{L}+)", ([a, x, b], q) => { const k = (ABC.indexOf(x[0]) - ABC.indexOf(a[0]) + 26) % 26; return [`${b} s'écrit ${q.reponse}`, `Chaque lettre est décalée de ${k} rang${k > 1 ? "s" : ""} dans l'alphabet : ${a[0]} devient ${x[0]}. Ici, ${b[0]} devient ${q.reponse[0]}. C'est le chiffre de César.`]; }],
    ["a (\\d+) fois l'âge de (\\p{L}+)\\. Dans (\\d+) ans, .* totaliseront (\\d+)", ([k, b, n, t]) => { const x = (t - 2 * n) / (k + 1); return [`(${t} − ${2 * n}) ÷ ${k + 1} = ${x} ans`, `Dans ${n} ans, chacun aura ${n} ans de plus, soit ${2 * n} ans à retirer. Il reste ${t - 2 * n} ans, partagés en ${k + 1} parts égales : 1 pour ${b} et ${k} pour l'autre.`]; }],
    ["horloge à (\\d+) h (\\d+)", ([h, m]) => { const p = 30 * h + m / 2, g = 6 * m, e = Math.abs(p - g); return [e > 180 ? `360 − ${fr(e)} = ${fr(360 - e)}°` : `${fr(Math.max(p, g))} − ${fr(Math.min(p, g))} = ${fr(e)}°`, `La petite aiguille avance de 30° par heure et 0,5° par minute : elle est à ${fr(p)}°. La grande avance de 6° par minute : elle est à ${g}°.${m ? " Le piège est d'oublier que la petite aiguille bouge aussi." : ""}${e > 180 ? ` L'écart de ${fr(e)}° dépasse un demi-tour : on prend l'autre côté.` : ""}`]; }],
    ["^(\\d+) machines font une commande en (\\d+) heures.* à (\\d+) machines", ([a, h, c]) => [`${a} × ${h} ÷ ${c} = ${a * h / c} h`, `La commande demande ${a} × ${h} = ${a * h} heures de machine en tout. Avec plus de machines, il faut moins de temps.`]],
    ["cuve en (\\d+) h, un autre en (\\d+) h", ([a, b]) => { const t = a * b / (a + b); return [`${a} × ${b} ÷ (${a} + ${b}) = ${t} h`, `En une heure, ils remplissent 1/${a} + 1/${b} = 1/${t} de la cuve. On ajoute les vitesses, pas les durées.`]; }],
    ["^(\\d+) personnes se serrent", ([n]) => [`${n} × ${n - 1} ÷ 2 = ${n * (n - 1) / 2}`, `Chacun serre ${n - 1} mains, mais chaque poignée est alors comptée deux fois : on divise par 2.`]],
    ["une somme de (\\d+)", ([s], q) => { const l = [1, 2, 3, 4, 5, 6].filter((x) => s - x > 0 && s - x < 7).map((x) => `${x} + ${s - x}`); return [`${l.length} cas sur 36, soit ${q.reponse}`, `Deux dés donnent 6 × 6 = 36 résultats possibles. Ceux qui font ${s} sont : ${l.join(", ")}.`]; }],
    ["^Tous les (\\p{L}+) sont des (\\p{L}+)\\. Aucun \\p{L}+ n'est un (\\p{L}+)", ([a, b, c]) => [`aucun ${a.slice(0, -1)} n'est un ${c}`, `Les ${a} sont tous à l'intérieur du groupe des ${b}, et ce groupe n'a rien en commun avec les ${c}s. Attention : tous les ${b} ne sont pas forcément des ${a}.`]],
  ].map(([r, f]) => [new RegExp(r, "u"), f]);

  function suite(t, rep) {
    const l = [...t, rep], d = l.slice(1).map((x, i) => x - l[i]), d2 = d.slice(1).map((x, i) => x - d[i]), n = l.length, av = l[n - 2];
    const tous = (f) => l.every((_, i) => f(i)), s = (x) => (x < 0 ? `− ${fr(-x)}` : `+ ${fr(x)}`);
    if (d.every((x) => x === d[0])) return [`${fr(av)} ${s(d[0])} = ${fr(rep)}`, `On ajoute ${d[0]} à chaque étape.`];
    if (l.slice(1).every((x, i) => x * l[0] === l[1] * l[i])) return [`${fr(av)} × ${l[1] / l[0]} = ${fr(rep)}`, `On multiplie par ${l[1] / l[0]} à chaque étape. Le piège est de regarder les écarts, qui grandissent.`];
    if (n > 5 && d.every((x, i) => x === d[i % 2])) return [`${fr(av)} ${s(d[(n - 2) % 2])} = ${fr(rep)}`, `Deux opérations alternent : ${s(d[0])}, puis ${s(d[1])}.`];
    if (n > 5 && tous((i) => i < 2 || l[i] === l[i - 1] + l[i - 2])) return [`${fr(l[n - 3])} + ${fr(av)} = ${fr(rep)}`, `Chaque nombre est la somme des deux précédents, comme dans la suite de Fibonacci.`];
    if (n > 5 && tous((i) => i < 3 || l[i] === l[i - 1] + l[i - 2] + l[i - 3])) return [`${fr(l[n - 4])} + ${fr(l[n - 3])} + ${fr(av)} = ${fr(rep)}`, `Chaque nombre est la somme des trois précédents.`];
    if (n > 5 && d2.every((x) => x === d2[0])) return [`${fr(av)} + ${fr(d.at(-1))} = ${fr(rep)}`, `Les écarts grandissent de ${d2[0]} à chaque fois : ${d.join(", ")}.`];
    for (const k of [2, 3]) { const b = l[1] - k * l[0]; if (n > 5 && l.slice(1).every((x, i) => x === l[i] * k + b)) return [`${fr(av)} × ${k} ${s(b)} = ${fr(rep)}`, `À chaque étape, on multiplie par ${k}, puis on ${b < 0 ? "retire" : "ajoute"} ${Math.abs(b)}.`]; }
    for (let a = 1; a < 5; a++) { const b = l[0] - a ** 3; if (tous((i) => l[i] === (a + i) ** 3 + b)) return [`${a + n - 1}³ ${s(b)} = ${fr(rep)}`, `Ce sont des cubes, avec ${Math.abs(b)} ${b < 0 ? "en moins" : "en plus"} : ${a}³ = ${a ** 3}, ${a + 1}³ = ${(a + 1) ** 3}, ${a + 2}³ = ${(a + 2) ** 3}…`]; }
    const p = l.filter((_, i) => i % 2 === 0), i2 = l.filter((_, i) => i % 2), k = p[1] / p[0];
    if (n > 8 && p.every((x, i) => !i || x === p[i - 1] * k)) return [`${fr(p.at(-2))} × ${k} = ${fr(rep)}`, `Deux suites sont mélangées. Un nombre sur deux est multiplié par ${k} : ${p.slice(0, -1).map(fr).join(", ")}. Les autres diminuent de ${i2[0] - i2[1]} : ${i2.map(fr).join(", ")}.`];
    return null;
  }
  function calcul(q) {
    for (const [r, f] of REGLES) {
      const m = r.exec(q.q);
      if (m) return f(m.slice(1).map((x) => (/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(x) ? chiffre(x) : /\d/.test(x) ? lis(x) : x)), q);
    }
    return null;
  }

  /* ---------- assemblage ---------- */
  const DATES = F.filter((f) => f.type === "dates" && f.q);
  const jointes = (l) => l.filter(Boolean).join(" ");
  function explique(q, ecrit) {
    const c = q.c.filter((x) => x !== q.reponse), s = q.s;
    if (q.e) return { autres: [], aussi: [], ...q.e };
    if (!s) {
      const r = calcul(q) || [q.reponse, ""];
      return { court: jointes([fin(maj(r[0])), r[1]]), detail: [fin(maj(r[0])), r[1]].filter(Boolean), autres: [], aussi: [] };
    }
    const { f, x } = s;
    if (f.type === "qcm") {
      const [p, a = ""] = note(f, x.k).split("|");
      return { court: p, detail: [p], autres: a ? [{ c: "", t: a }] : [], aussi: [] };
    }
    if (s.pris) {
      const u = f.type === "dates" ? annee : unite(f), l = s.pris.map((y) => `${y.k} : ${u(y.v)}`);
      const n = notesDe(f, x)[0] || "";
      return { court: fin(l.join(" ; ")), detail: [fin(`${l[0]}${f.type === "dates" ? ", c'est la date la plus ancienne" : ""}`), n].filter(Boolean), autres: s.pris.slice(1).map((y) => ({ c: y.k, t: jointes([fin(u(y.v)), notesDe(f, y)[0]]) })), aussi: [] };
    }
    const dit = phraseDe(f), n = notesDe(f, x), phrase = fin(dit(x.k, x.v)), aussi = [];
    if (f.type === "dates") {
      const autres = c.map((y) => {
        const v = y.includes("av.") ? -parseInt(y) : +y, e = Math.abs(v - x.v), o = DATES.flatMap((g) => (g.d === f.d || f.d === "hist" ? g.rows : [])).find((r) => r.v === v && r.k !== x.k);
        return { c: y, t: jointes([`${e} an${e > 1 ? "s" : ""} trop ${v < x.v ? "tôt" : "tard"}.`, o && `Cette année-là : ${fin(min(o.k))}`]) };
      });
      return { court: jointes([phrase, n[0]]), detail: [phrase, ...n], autres, aussi };
    }
    if (OEUVRES.test(f.q)) {
      const l = f.rows.filter((r) => r.v === x.v && r.k !== x.k).slice(0, 4).map((r) => `« ${r.k} »`);
      if (l.length) aussi.push(`Du même auteur, aussi dans le jeu : ${l.join(", ")}.`);
    }
    for (const p of [x.k, x.v]) if (PAYS.has(p)) { const t = fiche(p); if (t) aussi.push(t); }
    const dite = (r) => jointes([fin(dit(r.k, r.v)), notesDe(f, r)[0]]);
    const ligne = (y) => f.rows.filter((r) => (s.inv ? r.k : r.v) === y).sort((a, b) => a.n - b.n)[0];
    const autres = c.map((y) => ({ c: y, t: dite(ligne(y)) }));
    // réponse écrite qui correspond à autre chose dans la base : on l'explique d'abord
    if (typeof ecrit === "string" && ecrit.trim()) {
      const t = M.norme(ecrit), r = t && f.rows.find((r) => { const m = M.norme(s.inv ? r.k : r.v); return (m === t || (t.length > 3 && m.endsWith(" " + t))) && r.k !== x.k; });
      if (r) { const y = s.inv ? r.k : r.v; return { court: jointes([phrase, n[0]]), detail: [phrase, ...n], autres: [{ c: y, t: dite(r) }, ...autres.filter((a) => a.c !== y).slice(0, 2)], aussi }; }
    }
    return { court: jointes([phrase, n[0]]), detail: [phrase, ...n], autres, aussi };
  }
  return Object.assign(explique, { phraseDe, blocs, article });
})();
if (typeof module !== "undefined") module.exports = Explique;
