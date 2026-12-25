// Générateurs d'énigmes de logique. Chacun rend :
// { q, c: [bonne, fausse, fausse, fausse], e: [réponse expliquée, méthode], libre?, fig?, figs?, sec? }
// fig : dessin de l'énoncé ; figs : choix dessinés (le premier est le bon) ; sec : temps en plus.
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", L = (i) => ABC[((i % 26) + 26) % 26];
const PRENOMS = ["Awa", "Léo", "Inès", "Hugo", "Lina", "Noé", "Sara", "Tom", "Zoé", "Malik", "Emma", "Yanis", "Rose", "Karim", "Alice", "Sami", "Nina", "Paul", "Fatou", "Jules"];
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], NBJ = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const fr = (n) => { const [e, d] = String(Math.round(Math.abs(n) * 1000) / 1000).split("."); return (n < 0 ? "−" : "") + (e.length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, "\u202f") : e) + (d ? "," + d : ""); };
const maj = (s) => s[0].toUpperCase() + s.slice(1), s_ = (n) => (n > 1 ? "s" : "");
const de = (m) => (/^[aeiouéèêîôhœ]/i.test(m) ? "d'" : "de ") + m;
const signe = (n) => (n < 0 ? `− ${fr(-n)}` : `+ ${fr(n)}`);

function num(r, q, bon, pieges, e, suf = "", plus = {}) {
  const c = [bon], ok = (x) => c.length < 4 && Number.isFinite(x) && Math.abs(x - Math.round(x * 1000) / 1000) < 1e-9 && !c.some((y) => fr(y) === fr(x)) && (bon < 0 || x >= 0) && !(bon > 0 && x === 0);
  for (const x of r.mix(pieges)) if (ok(x)) c.push(x);
  const p = Math.max(1, Math.round(Math.abs(bon) * 0.06));
  for (let i = 0; c.length < 4 && i < 80; i++) { const x = bon + r.un([-1, 1]) * p * r.e(1, 3 + i); if (ok(x)) c.push(x); }
  return { q, c: c.map((x) => fr(x) + suf), e, libre: { nb: bon }, ...plus };
}
const mots = (r, q, bon, faux, e, plus = {}) => ({ q, c: [bon, ...r.mix([...new Set(faux)].filter((x) => x !== bon)).slice(0, 3)], e, libre: { ok: [bon] }, ...plus });
// jeux de lettres : une lettre fausse et c'est faux, mais tout mot de la catégorie qui convient est juste
const exact = (ok) => ({ ok, strict: true });
const trous = (m) => [...nue(m)].map((l) => ("AEIOUY".includes(l) ? "_" : l)).join(" "), trie = (m) => [...nue(m)].sort().join("");
const choix = (r, q, bon, faux, e, plus = {}) => ({ ...mots(r, q, bon, faux, e, plus), libre: undefined });
const suite = (r, t, pieges, e, plus) => num(r, `Quel nombre complète cette suite : ${t.slice(0, -1).map(fr).join(" ; ")} ; … ?`, t.at(-1), pieges, e, "", plus);

/* ---------- mots ---------- */
const CATS = {
  "fruits": "pomme,poire,cerise,banane,fraise,abricot,mangue,ananas,raisin,prune,framboise,pêche",
  "légumes": "carotte,poireau,courgette,épinard,navet,brocoli,chou,artichaut,radis,aubergine,endive,panais",
  "outils": "marteau,tournevis,scie,pince,perceuse,rabot,tenaille,lime,burin,clé anglaise",
  "oiseaux": "moineau,pigeon,merle,mésange,corbeau,hirondelle,aigle,rouge-gorge,pie,cigogne,perroquet,faucon",
  "meubles": "table,armoire,commode,chaise,buffet,bureau,étagère,canapé,tabouret,lit",
  "véhicules": "voiture,camion,moto,autobus,tramway,vélo,scooter,camionnette",
  "vêtements": "pull,chemise,jupe,manteau,pantalon,robe,gilet,veste,écharpe,short",
  "poissons": "truite,saumon,sardine,thon,brochet,carpe,maquereau,morue,sole,perche",
  "insectes": "fourmi,abeille,mouche,coccinelle,sauterelle,papillon,moustique,criquet,libellule,scarabée",
  "arbres": "chêne,hêtre,sapin,bouleau,érable,platane,peuplier,frêne,tilleul,saule",
  "fleurs": "rose,tulipe,marguerite,jonquille,pivoine,violette,orchidée,coquelicot,iris,muguet",
  "instruments à cordes": "violon,guitare,harpe,violoncelle,contrebasse,luth,banjo,mandoline",
  "instruments à vent": "flûte,trompette,clarinette,hautbois,trombone,saxophone,tuba,cor",
  "métaux": "fer,cuivre,plomb,zinc,étain,aluminium,nickel,titane,or,argent",
  "planètes": "Mercure,Vénus,Terre,Mars,Jupiter,Saturne,Uranus,Neptune",
  "fleuves français": "Seine,Loire,Rhône,Garonne",
  "capitales": "Rome,Madrid,Berlin,Lisbonne,Vienne,Athènes,Oslo,Varsovie,Londres,Dublin",
  "métiers": "boulanger,plombier,infirmier,pompier,avocat,menuisier,coiffeur,jardinier,facteur,maçon",
  "parties du visage": "nez,front,menton,joue,bouche,œil,sourcil,lèvre",
  "os": "fémur,tibia,humérus,péroné,radius,cubitus,clavicule,omoplate",
  "sports de ballon": "football,rugby,handball,basket-ball,volley-ball,water-polo",
  "mammifères marins": "dauphin,baleine,phoque,orque,cachalot,otarie,marsouin,morse",
  "félins": "lion,tigre,panthère,chat,lynx,guépard,puma,jaguar",
  "reptiles": "lézard,serpent,tortue,crocodile,iguane,vipère,gecko,caméléon",
  "boissons": "thé,café,limonade,sirop,lait,jus,tisane,chocolat chaud",
  "épices": "cannelle,poivre,curry,safran,paprika,cumin,gingembre,muscade",
  "émotions": "joie,colère,tristesse,peur,surprise,dégoût,honte,fierté",
  "couleurs": "rouge,bleu,jaune,violet,brun,turquoise,beige,gris",
  "formes géométriques": "carré,cercle,triangle,losange,rectangle,hexagone,pentagone,trapèze",
  "unités de mesure": "mètre,litre,gramme,seconde,volt,watt,ampère,degré",
  "gaz": "oxygène,azote,hélium,argon,néon,hydrogène,méthane,ozone",
  "phénomènes météo": "pluie,neige,grêle,brouillard,orage,verglas,bruine,givre",
  "constructions": "maison,château,immeuble,cabane,chalet,igloo,manoir,palais",
  "danses": "valse,tango,salsa,samba,polka,rumba,flamenco,menuet",
  "fromages": "camembert,roquefort,comté,brie,reblochon,munster,cantal,gruyère",
  "monnaies": "euro,dollar,yen,livre sterling,rouble,peso,dinar,couronne",
  "céréales": "blé,orge,seigle,avoine,maïs,riz,millet,sorgho",
  "signes de ponctuation": "virgule,point,tiret,parenthèse,guillemet,point-virgule,deux-points,apostrophe",
  "jeux de cartes": "belote,poker,tarot,bridge,rami,bataille,réussite,manille",
  "ustensiles de cuisine": "louche,fouet,passoire,poêle,casserole,écumoire,spatule,râpe",
  "bateaux": "voilier,barque,canoë,paquebot,péniche,ferry,pirogue,kayak",
  "chaussures": "botte,sandale,basket,mocassin,sabot,escarpin,ballerine,espadrille",
};
for (const k in CATS) CATS[k] = CATS[k].split(",");
// couples trop voisins : jamais opposés dans un intrus
const VOISINS = [["fruits", "arbres", "légumes", "fleurs", "couleurs", "céréales"], ["métaux", "gaz", "couleurs", "planètes"], ["constructions", "métiers", "bateaux"], ["boissons", "épices", "fromages", "fruits", "légumes", "céréales"], ["monnaies", "unités de mesure", "métaux"], ["félins", "reptiles", "bateaux"], ["sports de ballon", "chaussures", "jeux de cartes"], ["véhicules", "bateaux"], ["outils", "ustensiles de cuisine"], ["parties du visage", "os"], ["capitales", "fleuves français"], ["meubles", "métiers", "constructions"], ["insectes", "jeux de cartes"], ["fleurs", "parties du visage"], ["couleurs", "épices"], ["chaussures", "danses"], ["fleurs", "couleurs", "danses"], ["poissons", "chaussures", "mammifères marins"], ["formes géométriques", "signes de ponctuation"]];
const voisins = (a, b) => a === b || VOISINS.some((g) => g.includes(a) && g.includes(b));
// relations « A est à B ce que C est à … »
const RELATIONS = {
  "le petit de": "vache>veau;chien>chiot;jument>poulain;chèvre>chevreau;lionne>lionceau;canard>caneton;brebis>agneau;biche>faon;lapin>lapereau;cochon>porcelet",
  "le lieu de travail de": "médecin>hôpital;professeur>école;boulanger>fournil;juge>tribunal;acteur>théâtre;marin>bateau;fermier>ferme;chimiste>laboratoire;serveur>restaurant",
  "l'outil principal de": "peintre>pinceau;bûcheron>hache;écrivain>stylo;chirurgien>scalpel;coiffeur>ciseaux;maçon>truelle;pêcheur>canne;jardinier>râteau",
  "le contraire de": "chaud>froid;grand>petit;jour>nuit;rapide>lent;plein>vide;lourd>léger;début>fin;ouvert>fermé;riche>pauvre;avare>généreux;proche>lointain",
  "une partie de": "main>doigt;arbre>branche;livre>page;voiture>roue;maison>toit;oiseau>aile;vélo>pédale;fleur>pétale;bateau>voile;horloge>aiguille",
  "la capitale de": "France>Paris;Italie>Rome;Espagne>Madrid;Japon>Tokyo;Grèce>Athènes;Égypte>Le Caire;Portugal>Lisbonne;Pologne>Varsovie;Canada>Ottawa",
  "le cri de": "chien>aboiement;chat>miaulement;cheval>hennissement;loup>hurlement;mouton>bêlement;lion>rugissement;vache>meuglement;pigeon>roucoulement",
  "la mesure de": "température>thermomètre;temps>montre;poids>balance;pression>baromètre;longueur>règle;vitesse>compteur;angle>rapporteur",
  "l'habitat de": "abeille>ruche;oiseau>nid;chien>niche;cheval>écurie;lapin>terrier;fourmi>fourmilière;ours>tanière;poule>poulailler",
  "ce que produit": "abeille>miel;vache>lait;poule>œuf;vigne>raisin;chêne>gland;mouton>laine;boulanger>pain;olivier>olive;ver à soie>soie",
  "le collectif de": "loup>meute;abeille>essaim;étoile>constellation;musicien>orchestre;arbre>forêt;marin>équipage;poisson>banc;soldat>armée;chanteur>chorale",
  "la science de": "astres>astronomie;plantes>botanique;animaux>zoologie;nombres>arithmétique;roches>géologie;climat>climatologie;insectes>entomologie",
};
for (const k in RELATIONS) RELATIONS[k] = RELATIONS[k].split(";").map((x) => x.split(">"));
const PETITS = Object.entries(CATS).flatMap(([c, l]) => l.filter((m) => /^[a-zà-ÿœ]{5,9}$/.test(m)).map((m) => [m, c]));
const nue = (m) => m.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").toUpperCase();
const UN = { fruits: "un fruit", légumes: "un légume", outils: "un outil", oiseaux: "un oiseau", meubles: "un meuble", véhicules: "un véhicule", vêtements: "un vêtement", poissons: "un poisson", insectes: "un insecte", arbres: "un arbre", fleurs: "une fleur", métaux: "un métal", métiers: "un métier", félins: "un félin", reptiles: "un reptile", danses: "une danse", fromages: "un fromage", épices: "une épice", bateaux: "un bateau", chaussures: "une chaussure" };

const MOTS = {
  intrus(r) {
    const k = Object.keys(CATS), a = r.un(k.filter((x) => CATS[x].length > 3)), b = r.un(k.filter((x) => !voisins(a, x))), x = r.un(CATS[b]);
    return { q: `Quel mot est l'intrus ?`, k: "", c: [x, ...r.mix(CATS[a]).slice(0, 3)], e: [`« ${maj(x)} » est l'intrus.`, `Les trois autres mots vont ensemble (${a}), alors que « ${x} » est dans le groupe « ${b} ».`] };
  },
  appartient(r) {
    const k = Object.keys(CATS), a = r.un(k), t = r.mix(CATS[a]), b = r.mix(k.filter((x) => !voisins(a, x))).slice(0, 3);
    return choix(r, `Quel mot complète le mieux ce groupe : ${t.slice(0, 3).join(", ")}, … ?`, t[3], b.map((x) => r.un(CATS[x])), [`« ${maj(t[3])} » complète le groupe.`, `Le point commun est : ${a}. Les autres mots proposés font partie d'autres groupes (${b.join(", ")}).`]);
  },
  analogie(r) {
    const n = r.un(Object.keys(RELATIONS)), [x, y, ...z] = r.mix(RELATIONS[n]), faux = z.map((p) => p[1]).slice(0, 2);
    const lien = { "le petit de": (a, b) => `le ${b} est le petit ${de(a)}` }[n];
    return choix(r, `${maj(x[0])} est à ${x[1]} ce que ${y[0]} est à… ?`, y[1], [...faux, x[0], z[2][1]], [`${maj(y[0])} va avec ${y[1]}.`, lien ? `Le lien est « petit de l'animal » : ${lien(...x)}, ${lien(...y)}.` : `Le lien entre les deux mots est « ${n.replace(/ (de|que produit)$/, (m) => (m === " de" ? "" : m))} ». Il faut retrouver exactement le même lien dans le second couple.`]);
  },
  anagramme(r) {
    const [m, c] = r.un(PETITS.filter((x) => UN[x[1]])), n = nue(m); let x = n, i = 0;
    do x = r.mix([...n]).join(""); while ((x === n || x[0] === n[0]) && ++i < 20);
    const pres = CATS[c].filter((y) => y !== m).sort((a, b) => Math.abs(a.length - m.length) - Math.abs(b.length - m.length)).slice(0, 5);
    return mots(r, `Remettez ces lettres dans l'ordre pour trouver ${UN[c]} : ${[...x].join(" ")}`, m, pres, [`Le mot est « ${m} ».`, `On utilise chaque lettre une seule fois. Il y a ${n.length} lettres : commencer par repérer les voyelles (${[...n].filter((l) => "AEIOUY".includes(l)).join(", ")}) aide à retrouver les syllabes.`], { sec: 10, libre: exact(CATS[c].filter((y) => trie(y) === trie(m))) });
  },
  voyelles(r) {
    const [m, c] = r.un(PETITS.filter((x) => UN[x[1]] && x[0].length > 5)), n = nue(m), t = trous(m);
    return mots(r, `Les voyelles ont disparu. Trouvez ${UN[c]} : ${t}`, m, CATS[c].filter((y) => y !== m), [`Le mot est « ${m} ».`, `Les consonnes restent dans l'ordre : ${[...n].filter((l) => !"AEIOUY".includes(l)).join(", ")}. Il manque ${[...n].filter((l) => "AEIOUY".includes(l)).length} voyelles.`], { libre: exact(CATS[c].filter((y) => trous(y) === t)) });
  },
  alphabet(r) {
    const c = r.un(Object.keys(CATS).filter((k) => k !== "sports de ballon")), t = r.mix(CATS[c].filter((m) => !/[ -]/.test(m))).slice(0, 4), o = [...t].sort((a, b) => (nue(a) < nue(b) ? -1 : 1)), i = r.un([0, 3]);
    return choix(r, `Dans le dictionnaire, lequel de ces mots vient en ${i ? "dernier" : "premier"} ?`, o[i], t, [`L'ordre est : ${o.join(", ")}.`, `On compare la première lettre, puis la deuxième si la première est la même, et ainsi de suite.`]);
  },
  codeMot(r) {
    const [m, c] = r.un(PETITS.filter((x) => x[0].length < 7)), n = nue(m), v = [...n].map((l) => ABC.indexOf(l) + 1);
    return mots(r, `Si A = 1, B = 2, C = 3 et ainsi de suite, quel mot s'écrit ${v.join(" - ")} ?`, m, PETITS.filter((x) => x[0] !== m && x[0].length === m.length).map((x) => x[0]), [`Le mot est « ${m} ».`, `On remplace chaque nombre par la lettre de ce rang : ${v.map((x, i) => `${x} = ${n[i]}`).join(", ")}.`], { sec: 10, libre: exact([m]) });
  },
  sommeMot(r) {
    const n = nue(r.un(PETITS.filter((x) => x[0].length < 6))[0]), v = [...n].map((l) => ABC.indexOf(l) + 1), s = v.reduce((a, b) => a + b);
    return num(r, `Si A vaut 1, B vaut 2, C vaut 3 et ainsi de suite, combien vaut le mot ${n} en additionnant ses lettres ?`, s, [s + 1, s - 1, s + 10, s - n.length], [`${v.join(" + ")} = ${s}.`, `On remplace chaque lettre par son rang dans l'alphabet : ${v.map((x, i) => `${n[i]} = ${x}`).join(", ")}.`], "", { sec: 12 });
  },
  codeMiroir(r) {
    const [a, b] = r.mix(["CHAT", "LUNE", "PAIN", "ROSE", "VENT", "JOUR", "TIGRE", "NAGE", "PORTE", "CIEL", "BRAS", "FILM"]), z = (m) => [...m].map((l) => L(25 - ABC.indexOf(l))).join(""), d = (m, k) => [...m].map((l) => L(ABC.indexOf(l) + k)).join("");
    return choix(r, `Dans un code, ${a} s'écrit ${z(a)}. Comment s'écrit ${b} ?`, z(b), [d(z(b), 1), d(b, 1), [...z(b)].reverse().join("")], [`${b} s'écrit ${z(b)}.`, `L'alphabet est retourné : A devient Z, B devient Y, C devient X… Ici, ${b[0]} devient ${z(b)[0]}.`], { sec: 15 });
  },
};

/* ---------- suites ---------- */
// une autre règle simple donne les mêmes exemples mais une autre réponse
const SIMPLES = [[(a, b) => a + b], [(a, b) => a * b], [(a, b) => a * b + 1], [(a, b) => a * b - 1], [(a, b) => a + 2 * b], [(a, b) => 2 * a + b], [(a, b) => a * b + b], [(a, b) => a * b - a]];
const ambigu = (R, f, ex, a, b) => [...R, ...SIMPLES].some(([g]) => ex.every(([x, y]) => g(x, y) === f(x, y)) && g(a, b) !== f(a, b));
const ROM = (n) => [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((s, [v, l]) => { while (n >= v) { s += l; n -= v; } return s; }, "");
const PREMIERS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const SUITES = {
  descend(r) { const k = r.e(2, 9), a = k * 5 + r.e(3, 30), t = [0, 1, 2, 3, 4].map((i) => a - i * k); return suite(r, t, [t[4] + 1, t[4] - 1, t[3] - 1], [`${t[3]} − ${k} = ${t[4]}.`, `On retire ${k} à chaque étape.`]); },
  carres(r) { const s = r.e(1, 9), b = r.un([0, 0, 1, -1, 2]), t = [0, 1, 2, 3, 4].map((i) => (s + i) ** 2 + b); return suite(r, t, [t[4] + 2, t[3] + (t[3] - t[2]), t[4] - 1], [`${s + 4}² ${b ? signe(b) + " " : ""}= ${t[4]}.`, `Ce sont les carrés de ${s}, ${s + 1}, ${s + 2}…${b ? `, avec ${Math.abs(b)} en ${b < 0 ? "moins" : "plus"}` : ""}. On voit aussi que les écarts grandissent de 2 à chaque fois.`]); },
  premiers(r) { const i = r.e(0, 12), t = PREMIERS.slice(i, i + 6); return suite(r, t, [t[5] + 2, t[5] - 1, t[5] + 1, t[4] + 3], [`Après ${t[4]}, le nombre premier suivant est ${t[5]}.`, `Ce sont les nombres premiers : ils ne se divisent que par 1 et par eux-mêmes.`]); },
  moitie(r) { const a = r.e(1, 9), t = [4, 3, 2, 1, 0].map((i) => a * 2 ** i); return suite(r, t, [t[3] - a - 1, t[4] + 1, t[3]], [`${t[3]} ÷ 2 = ${t[4]}.`, `Chaque nombre est la moitié du précédent.`]); },
  multCroiss(r) { const a = r.e(1, 4), t = [a]; for (let k = 2; k < 6; k++) t.push(t.at(-1) * k); return suite(r, t, [t[3] * 4, t[4] + t[3], t[3] * 6], [`${t[3]} × 5 = ${fr(t[4])}.`, `On multiplie par 2, puis par 3, puis par 4, puis par 5.`]); },
  deuxOps(r) { const a = r.e(1, 6), k = 2, b = r.e(1, 5), t = [a]; for (let i = 0; i < 6; i++) t.push(i % 2 ? t.at(-1) + b : t.at(-1) * k); return suite(r, t, [t[5] * 2, t[5] + b + 1, t[5] + 2 * b], [`${t[5]} + ${b} = ${t[6]}.`, `Deux opérations alternent : on multiplie par 2, puis on ajoute ${b}.`]); },
  ecartDouble(r) { const a = r.e(1, 12), k = r.e(1, 3), t = [a]; for (let i = 0; i < 5; i++) t.push(t.at(-1) + k * 2 ** i); return suite(r, t, [t[5] + k, t[4] + k * 8, t[5] - 2], [`${t[4]} + ${k * 16} = ${t[5]}.`, `L'écart double à chaque fois : ${[0, 1, 2, 3, 4].map((i) => k * 2 ** i).join(", ")}.`]); },
  entrelace(r) { const a = r.e(1, 9), k = r.e(2, 5), b = r.e(20, 50), m = r.e(2, 6), t = []; for (let i = 0; i < 4; i++) t.push(a + i * k, b - i * m); return suite(r, t, [a + 4 * k, t[7] - m, t[7] + 1], [`${t[5]} − ${m} = ${t[7]}.`, `Deux suites sont mélangées. L'une monte de ${k} (${t[0]}, ${t[2]}, ${t[4]}, ${t[6]}), l'autre descend de ${m} (${t[1]}, ${t[3]}, ${t[5]}).`]); },
  romains(r) { const a = r.e(2, 20), k = r.e(2, 9), t = [0, 1, 2, 3, 4].map((i) => a + i * k); return choix(r, `Quel nombre romain complète cette suite : ${t.slice(0, 4).map(ROM).join(" ; ")} ; … ?`, ROM(t[4]), [t[4] + 1, t[4] - 1, t[4] + k, t[4] + 2].map(ROM), [`${ROM(t[4])} vaut ${t[4]}.`, `En chiffres courants, la suite est ${t.slice(0, 4).join(", ")} : on ajoute ${k} à chaque fois.`]); },
  diviseurs(r) { const f = r.un([(n) => n * (n + 1), (n) => n * n + n + 1, (n) => 2 ** n + n]), t = [1, 2, 3, 4, 5, 6].map((x) => f(x)), i = [(n) => `${n} × ${n + 1}`, (n) => `${n}² + ${n} + 1`, (n) => `2 multiplié ${n} fois par lui-même, plus ${n}`]; const k = f(3) === 12 ? 0 : f(3) === 13 ? 1 : 2; return suite(r, t, [t[5] + 1, t[4] + (t[4] - t[3]), t[5] - 2], [`${i[k](6)} = ${t[5]}.`, `Chaque nombre se calcule à partir de son rang. Au rang 5 : ${i[k](5)} = ${t[4]}.`]); },
  chiffres(r) { const a = r.e(11, 60), t = [a]; const s = (n) => [...String(n)].reduce((x, y) => x + +y, 0); while (t.length < 6) t.push(t.at(-1) + s(t.at(-1))); return suite(r, t, [t[4] + s(t[3]), t[5] + 1, t[5] - 2], [`${t[4]} + ${[...String(t[4])].join(" + ")} = ${t[5]}.`, `On ajoute à chaque nombre la somme de ses propres chiffres.`], { sec: 10 }); },
  regarde(r) { let x = String(r.e(1, 3)); const t = [x]; for (let i = 0; i < 4; i++) t.push((x = x.replace(/(\d)\1*/g, (m, d) => m.length + d))); return choix(r, `Quel nombre complète cette suite : ${t.slice(0, 4).join(" ; ")} ; … ?`, t[4], [t[3] + t[0], "1" + t[3], t[4].slice(0, -1) + "3", [...t[4]].reverse().join(""), t[4] + "1"], [`Après ${t[3]} vient ${t[4]}.`, `Chaque nombre décrit le précédent à voix haute. Par exemple, ${t[0]} se lit « un ${t[0]} », ce qui s'écrit ${t[1]}.`], { sec: 15 }); },
  lettresRecul(r) { const a = r.e(16, 25), k = r.e(1, 3), t = [0, 1, 2, 3, 4].map((i) => a - i * k); return mots(r, `Quelle lettre complète cette suite : ${t.slice(0, 4).map(L).join(" – ")} – … ?`, L(t[4]), [L(t[4] + 1), L(t[4] - 1), L(t[4] - 2), L(t[4] + 2)], [`Après ${L(t[3])}, on arrive à ${L(t[4])}.`, `On recule de ${k} lettre${s_(k)} dans l'alphabet à chaque fois.`], { libre: { ok: [L(t[4])], strict: true } }); },
  couples(r) { const a = r.e(0, 6), k = r.e(1, 2), m = r.e(1, 2), t = [0, 1, 2, 3, 4].map((i) => L(a + i * k) + L(25 - a - i * m)); return choix(r, `Quel groupe complète cette suite : ${t.slice(0, 4).join(" – ")} – … ?`, t[4], [L(a + 4 * k) + L(25 - a - 4 * m + 1), L(a + 4 * k + 1) + L(25 - a - 4 * m), L(a + 4 * k - 1) + L(25 - a - 4 * m - 1)], [`Le groupe suivant est ${t[4]}.`, `La première lettre avance de ${k} rang${s_(k)}, la seconde recule de ${m} rang${s_(m)}.`]); },
  lettreNombre(r) { const a = r.e(0, 8), k = r.e(1, 3), n = r.e(1, 9), m = r.e(2, 6), t = [0, 1, 2, 3, 4].map((i) => L(a + i * k) + (n + i * m)); return choix(r, `Quel groupe complète cette suite : ${t.slice(0, 4).join(" – ")} – … ?`, t[4], [L(a + 4 * k) + (n + 4 * m + 1), L(a + 4 * k + 1) + (n + 4 * m), L(a + 4 * k - 1) + (n + 4 * m)], [`Le groupe suivant est ${t[4]}.`, `Les lettres avancent de ${k} rang${s_(k)}, les nombres augmentent de ${m}.`]); },
  initiales(r) { const [q, l, n] = r.un([["Quelle lettre complète cette suite : L – M – M – J – V – … ?", ["S", "D", "L", "M"], "Ce sont les initiales des jours de la semaine. Après vendredi vient samedi."], ["Quelle lettre complète cette suite : J – F – M – A – M – J – … ?", ["J", "A", "S", "M"], "Ce sont les initiales des mois de l'année. Après juin vient juillet."], ["Quelle lettre complète cette suite : U – D – T – Q – C – S – … ?", ["S", "H", "N", "D"], "Ce sont les initiales de un, deux, trois, quatre, cinq, six. Vient ensuite sept."], ["Quelle lettre complète cette suite : D – R – M – F – S – L – … ?", ["S", "D", "T", "N"], "Ce sont les initiales des notes : do, ré, mi, fa, sol, la. Vient ensuite si."], ["Quelle lettre complète cette suite : M – V – T – M – J – S – … ?", ["U", "N", "P", "T"], "Ce sont les initiales des planètes à partir du Soleil. Après Saturne vient Uranus."], ["Quelle lettre complète cette suite : R – O – J – V – B – I – … ?", ["V", "M", "R", "N"], "Ce sont les initiales des couleurs de l'arc-en-ciel. Après indigo vient violet."]]); return { q, c: l, e: [`La réponse est ${l[0]}.`, n], libre: { ok: [l[0]], strict: true } }; },
  intrusNombre(r) {
    const k = r.e(3, 9), T = [
      () => { const t = r.mix([2, 3, 4, 5, 6, 7, 8, 9, 11, 12]).slice(0, 3).map((x) => x * k); let x; do x = r.e(10, 90); while (x % k === 0); return [x, t, `Les trois autres sont des multiples de ${k}. Mais ${x} ne se divise pas par ${k}.`]; },
      () => { const t = r.mix(PREMIERS.slice(3, 18)).slice(0, 3), x = r.un([9, 15, 21, 27, 33, 35, 39, 49, 51, 55, 57]), d = PREMIERS.find((p) => x % p === 0); return [x, t, `Les trois autres sont des nombres premiers. Mais ${x} = ${d} × ${x / d}.`]; },
      () => { const t = r.mix([3, 4, 5, 6, 7, 8, 9, 11, 12]).slice(0, 3).map((x) => x * x); let x; do x = r.e(10, 140); while (Number.isInteger(Math.sqrt(x))); return [x, t, `Les trois autres sont des carrés : ${t.map((y) => `${y} = ${Math.sqrt(y)}²`).join(", ")}. Mais ${x} n'est le carré d'aucun nombre entier.`]; },
      () => { const s = r.e(6, 12), l = Array.from({ length: 89 }, (_, i) => i + 10), f = (n) => Math.floor(n / 10) + (n % 10), t = r.mix(l.filter((n) => f(n) === s)).slice(0, 3), x = r.un(l.filter((n) => Math.abs(f(n) - s) > 1)); return [x, t, `Dans les trois autres, les deux chiffres font ${s} quand on les additionne. Avec ${x}, on obtient ${f(x)}.`]; }];
    const [x, t, m] = r.un(T)();
    return { q: `Quel nombre est l'intrus : ${r.mix([x, ...t]).join(", ")} ?`, c: [x, ...t].map(String), e: [`${x} est l'intrus.`, m], libre: { nb: x }, sec: 8 };
  },
  operation(r) {
    const R = [[(a, b) => a * b + a, (a, b) => `${a} × ${b} + ${a}`, "On multiplie les deux nombres, puis on ajoute le premier."], [(a, b) => a * b - b, (a, b) => `${a} × ${b} − ${b}`, "On multiplie les deux nombres, puis on retire le second."], [(a, b) => 2 * a + b, (a, b) => `2 × ${a} + ${b}`, "On double le premier nombre, puis on ajoute le second."], [(a, b) => a * a + b, (a, b) => `${a}² + ${b}`, "On met le premier nombre au carré, puis on ajoute le second."], [(a, b) => (a + b) * 2, (a, b) => `(${a} + ${b}) × 2`, "On additionne les deux nombres, puis on double."], [(a, b) => a * b + a + b, (a, b) => `${a} × ${b} + ${a} + ${b}`, "On ajoute le produit et la somme des deux nombres."]], [f, d, g] = r.un(R);
    const t = [[r.e(2, 5), r.e(6, 9)], [r.e(6, 9), r.e(2, 4)], [r.e(3, 6), r.e(1, 5)]], [a, b] = [r.e(4, 9), r.e(3, 8)], v = f(a, b);
    if (new Set([...t, [a, b]].map(String)).size < 4 || ambigu(R, f, t, a, b)) return SUITES.operation(r);
    return num(r, `Le signe ★ cache une opération : ${t.map(([x, y]) => `${x} ★ ${y} = ${f(x, y)}`).join(" ; ")}. Combien vaut ${a} ★ ${b} ?`, v, [a * b, a + b, v + a, v - 1, f(b, a)], [`${d(a, b)} = ${v}.`, `${g} Vérification avec le premier exemple : ${d(...t[0])} = ${f(...t[0])}.`], "", { sec: 15 });
  },
  definie(r) { const a = r.e(2, 9), b = r.e(2, 9), k = r.e(2, 4), v = k * a - b; return v < 1 ? SUITES.definie(r) : num(r, `On décide que x ◆ y veut dire « ${k} fois x, moins y ». Combien vaut ${a} ◆ ${b} ?`, v, [k * b - a, k * (a - b), k * a + b, a - b], [`${k} × ${a} − ${b} = ${v}.`, `On remplace x par ${a} et y par ${b}, dans cet ordre. Inverser les deux donnerait ${fr(k * b - a)}.`]); },
  symboles(r) { const a = r.e(2, 12), b = r.e(1, 9), c = r.e(1, 9); return num(r, `● + ● = ${2 * a} ; ● + ■ = ${a + b} ; ■ + ▲ = ${b + c}. Combien vaut ● + ▲ ?`, a + c, [a + b, b + c, a + c + 1, 2 * a + c], [`${a} + ${c} = ${a + c}.`, `On avance ligne par ligne : ● = ${a}, donc ■ = ${b}, donc ▲ = ${c}.`]); },
  symboles2(r) { const a = r.e(3, 12), b = r.e(1, 9), k = r.e(2, 4), v = a + b * k; return num(r, `● + ■ = ${a + b} ; ● − ■ = ${fr(a - b)}. Combien vaut ● + ${k} × ■ ?`, v, [(a + b) * k, a + b + k, v + b, v - 1], [`${a} + ${k} × ${b} = ${v}.`, `En ajoutant les deux égalités, on obtient 2 × ● = ${2 * a}, donc ● = ${a} et ■ = ${b}. La multiplication passe avant l'addition.`], "", { sec: 10 }); },
};

/* ---------- déduction ---------- */
const permute = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => permute([...l.slice(0, i), ...l.slice(i + 1)]).map((y) => [x, ...y])));
const RANG = ["premier", "deuxième", "troisième", "quatrième", "cinquième"];
const FAUX_MOTS = ["Blips", "Zorgs", "Mirons", "Taloks", "Vépins", "Quards", "Lumels", "Drogans", "Pilons", "Fosques"], sg = (m) => m.slice(0, -1);
const IMPLIQUE = [["il pleut", "la terrasse est mouillée", "il ne pleut pas", "la terrasse n'est pas mouillée"], ["Léo a de la fièvre", "Léo reste à la maison", "Léo n'a pas de fièvre", "Léo ne reste pas à la maison"], ["le chien aboie", "le chat se cache", "le chien n'aboie pas", "le chat ne se cache pas"], ["c'est dimanche", "la boutique est fermée", "ce n'est pas dimanche", "la boutique n'est pas fermée"], ["le feu est rouge", "les voitures s'arrêtent", "le feu n'est pas rouge", "les voitures ne s'arrêtent pas"], ["Inès a révisé", "Inès réussit son test", "Inès n'a pas révisé", "Inès ne réussit pas son test"], ["la batterie est vide", "le téléphone s'éteint", "la batterie n'est pas vide", "le téléphone ne s'éteint pas"], ["il gèle", "la route est fermée", "il ne gèle pas", "la route n'est pas fermée"], ["Tom prend le train", "Tom arrive à l'heure", "Tom ne prend pas le train", "Tom n'arrive pas à l'heure"], ["le four est allumé", "la cuisine est chaude", "le four n'est pas allumé", "la cuisine n'est pas chaude"]];
const si = (x) => (/^il/.test(x) ? "S'" + x : "Si " + x);
const DEDUCTION = {
  course(r, n = 4) {
    const ps = r.mix(PRENOMS).slice(0, n), P = permute(ps), vrai = r.un(P), pos = (o, x) => o.indexOf(x);
    const INDICES = () => { const [a, b, c] = r.mix(ps), i = pos(vrai, a), j = pos(vrai, b); return r.un([
      () => i < j ? [`${a} arrive avant ${b}`, (o) => pos(o, a) < pos(o, b)] : [`${a} arrive après ${b}`, (o) => pos(o, a) > pos(o, b)],
      () => i === j + 1 ? [`${a} arrive juste après ${b}`, (o) => pos(o, a) === pos(o, b) + 1] : null,
      () => i > 0 && i < n - 1 ? [`${a} n'est ni en tête ni en queue`, (o) => pos(o, a) > 0 && pos(o, a) < n - 1] : null,
      () => i > 0 ? [`${a} n'est pas en tête`, (o) => pos(o, a) > 0] : null,
      () => { const k = pos(vrai, c); return (i - j) * (i - k) < 0 ? [`${a} arrive entre ${b} et ${c}`, (o) => (pos(o, a) - pos(o, b)) * (pos(o, a) - pos(o, c)) < 0] : null; }])(); };
    let reste = P, l = [];
    for (let i = 0; reste.length > 1 && i < 200; i++) { const x = INDICES(); if (!x) continue; const y = reste.filter(x[1]); if (y.length < reste.length) { reste = y; l.push(x); } }
    // retire les indices inutiles
    for (const x of [...l]) { const m = l.filter((y) => y !== x); if (P.filter((o) => m.every((y) => y[1](o))).length === 1) l = m; }
    const k = r.e(0, n - 1);
    return mots(r, `${ps.length === 4 ? "Quatre" : "Cinq"} amis font une course : ${ps.join(", ")}. ${r.mix(l).map((x) => x[0]).join(". ")}. Qui arrive ${k === n - 1 ? "dernier" : k ? "à la " + ["", "deuxième", "troisième", "quatrième"][k] + " place" : "premier"} ?`, vrai[k], ps, [`L'ordre d'arrivée est : ${vrai.join(", ")}.`, `C'est le seul ordre qui respecte tous les indices à la fois. Le plus simple est de placer d'abord les noms liés entre eux, puis de compléter.`], { sec: n === 4 ? 25 : 40 });
  },
  course5: (r) => DEDUCTION.course(r, 5),
  coupable(r) {
    const vraie = r() < 0.5; // une seule phrase vraie, ou une seule fausse
    for (;;) {
      const ps = r.mix(PRENOMS).slice(0, 4), dire = ps.map((p) => { const a = r.un(ps.filter((x) => x !== p)); return r.un([[`« C'est ${a}. »`, (c) => c === a], [`« Ce n'est pas moi. »`, (c) => c !== p], [`« Ce n'est pas ${a}. »`, (c) => c !== a]]); });
      const juste = ps.filter((c) => dire.filter((d) => d[1](c)).length === (vraie ? 1 : 3));
      if (juste.length !== 1 || new Set(dire.map((d) => d[0])).size < 3) continue;
      const c = juste[0], i = dire.findIndex((d) => d[1](c) === vraie);
      return mots(r, `Un seul des quatre a mangé le gâteau, et une seule de ces phrases est ${vraie ? "vraie" : "fausse"}. ${ps.map((p, j) => `${p} : ${dire[j][0]}`).join(" ")} Qui a mangé le gâteau ?`, c, ps, [`C'est ${c}.`, `On essaie chaque coupable et on compte les phrases ${vraie ? "vraies" : "fausses"}. Avec ${c}, seule la phrase de ${ps[i]} est ${vraie ? "vraie" : "fausse"}. Avec les autres, on n'en trouve jamais exactement une.`], { sec: 40 });
    }
  },
  menteurs(r) {
    for (;;) {
      const ps = r.mix(PRENOMS).slice(0, 3), dire = ps.map((p, i) => { const [j, k] = r.mix([0, 1, 2].filter((x) => x !== i)); return r.un([[`« ${ps[j]} ment. »`, (v) => !v[j]], [`« ${ps[j]} dit la vérité. »`, (v) => v[j]], [`« ${ps[j]} et ${ps[k]} mentent tous les deux. »`, (v) => !v[j] && !v[k]], [`« Au moins un de nous trois ment. »`, (v) => v.some((x) => !x)], [`« Un seul de nous trois dit la vérité. »`, (v) => v.filter(Boolean).length === 1]]); });
      const sol = Array.from({ length: 8 }, (_, m) => [m & 1, m & 2, m & 4].map(Boolean)).filter((v) => dire.every((d, i) => d[1](v) === v[i]));
      if (sol.length !== 1) continue;
      const v = sol[0], n = v.filter(Boolean).length, vrais = ps.filter((_, i) => v[i]);
      return num(r, `Chacun dit toujours la vérité ou ment toujours. ${ps.map((p, i) => `${p} : ${dire[i][0]}`).join(" ")} Combien disent la vérité ?`, n, [0, 1, 2, 3], [n ? `${n} sur 3 : ${vrais.join(" et ")}.` : `Aucun : les trois mentent.`, `On suppose qu'une personne dit vrai, puis on suit les conséquences. Si on tombe sur une contradiction, c'est qu'elle ment. Une seule combinaison tient.`], "", { sec: 40, c: [n, ...r.mix([0, 1, 2, 3].filter((x) => x !== n))].map(String) });
    }
  },
  syllogisme(r) {
    const [A, B, C] = r.mix(FAUX_MOTS), a = sg(A), b = sg(B), c = sg(C), rien = "On ne peut rien conclure de sûr";
    const [p, bon, faux, m] = r.un([
      [`Tous les ${A} sont des ${B}. Tous les ${B} sont des ${C}.`, `Tous les ${A} sont des ${C}`, [`Tous les ${C} sont des ${A}`, `Aucun ${a} n'est un ${c}`, `Tous les ${B} sont des ${A}`], `Le groupe des ${A} est dans celui des ${B}, qui est lui-même dans celui des ${C}. L'inverse n'est pas forcément vrai.`],
      [`Tous les ${A} sont des ${B}. Aucun ${b} n'est un ${c}.`, `Aucun ${a} n'est un ${c}`, [`Tous les ${B} sont des ${A}`, `Certains ${A} sont des ${C}`, `Tous les ${C} sont des ${A}`], `Les ${A} sont tous chez les ${B}, et les ${B} n'ont rien en commun avec les ${C}.`],
      [`Certains ${A} sont des ${B}. Tous les ${B} sont des ${C}.`, `Certains ${A} sont des ${C}`, [`Tous les ${A} sont des ${C}`, `Aucun ${a} n'est un ${c}`, `Tous les ${C} sont des ${B}`], `Les ${A} qui sont des ${B} sont forcément aussi des ${C}. On ne sait rien des autres ${A}.`],
      [`Aucun ${a} n'est un ${b}. Tous les ${C} sont des ${B}.`, `Aucun ${c} n'est un ${a}`, [`Certains ${C} sont des ${A}`, `Tous les ${B} sont des ${C}`, `Tous les ${A} sont des ${C}`], `Les ${C} sont tous chez les ${B}, là où il n'y a aucun ${a}.`],
      [`Tous les ${A} sont des ${B}. Certains ${A} sont des ${C}.`, `Certains ${B} sont des ${C}`, [`Tous les ${B} sont des ${C}`, `Aucun ${b} n'est un ${c}`, `Tous les ${C} sont des ${B}`], `Les ${A} qui sont des ${C} sont aussi des ${B}. Il existe donc des ${B} qui sont des ${C}.`],
      [`Tous les ${A} sont des ${B}. Certains ${B} sont des ${C}.`, rien + ` sur les ${A} et les ${C}`, [`Certains ${A} sont des ${C}`, `Aucun ${a} n'est un ${c}`, `Tous les ${C} sont des ${A}`], `Les ${B} qui sont des ${C} ne sont pas forcément des ${A}. C'est un piège classique.`],
      [`Aucun ${a} n'est un ${b}. Aucun ${b} n'est un ${c}.`, rien + ` sur les ${A} et les ${C}`, [`Aucun ${a} n'est un ${c}`, `Tous les ${A} sont des ${C}`, `Certains ${A} sont des ${C}`], `Les deux phrases parlent seulement de ce que les ${B} ne sont pas. Les ${A} et les ${C} peuvent se croiser ou non.`]]);
    return choix(r, `${p} Que peut-on conclure ?`, bon, faux, [`${bon}.`, m], { sec: 15 });
  },
  implication(r) {
    const [p, q, np, nq] = r.un(IMPLIQUE), regle = `${si(p)}, ${q}.`, rien = "On ne peut rien conclure de sûr";
    const [f, bon, faux, m] = r.un([
      [nq, maj(np), [maj(p), rien, "La règle est fausse"], `Si la première partie était vraie, la seconde le serait aussi. Comme la seconde est fausse, la première l'est forcément. C'est ce qu'on appelle la contraposée.`],
      [q, rien, [maj(p), maj(np), "La règle est fausse"], `La règle ne dit pas que c'est la seule cause possible. La seconde partie peut être vraie pour une autre raison.`],
      [np, rien, [maj(q), maj(nq), "La règle est fausse"], `La règle ne dit rien de ce qui se passe quand la première partie est fausse.`]]);
    return choix(r, `Règle : « ${regle} » On observe ceci : ${f}. Que peut-on conclure ?`, bon, faux, [`${bon}.`, m], { sec: 12 });
  },
  negation(r) {
    const [x, un, est, nest] = r.un([["chats", "un chat", "noirs", "n'est pas noir"], ["élèves", "un élève", "présents", "n'est pas présent"], ["magasins", "un magasin", "ouverts", "n'est pas ouvert"], ["livres", "un livre", "anciens", "n'est pas ancien"], ["trains", "un train", "à l'heure", "n'est pas à l'heure"], ["invités", "un invité", "assis", "n'est pas assis"], ["fruits", "un fruit", "mûrs", "n'est pas mûr"], ["joueurs", "un joueur", "prêts", "n'est pas prêt"]]);
    const s = nest.replace("n'est pas ", "est ");
    return r() < 0.5 ? choix(r, `La phrase « Tous les ${x} sont ${est} » est fausse. Que sait-on à coup sûr ?`, `Au moins ${un} ${nest}`, [`Aucun ${un.slice(3)} n'${s}`, `La plupart des ${x} ne sont pas ${est}`, `Au moins ${un} ${s}`], [`Au moins ${un} ${nest}.`, `Pour rendre faux un « tous », il suffit d'une seule exception. Rien ne dit qu'il y en a davantage.`])
      : choix(r, `La phrase « Aucun ${un.slice(3)} n'${s} » est fausse. Que sait-on à coup sûr ?`, `Au moins ${un} ${s}`, [`Tous les ${x} sont ${est}`, `Au moins ${un} ${nest}`, `La plupart des ${x} sont ${est}`], [`Au moins ${un} ${s}.`, `Pour rendre faux un « aucun », il suffit d'un seul cas. Cela ne prouve pas que tous le sont.`]);
  },
  famille(r) {
    const [q, l, e, m] = r.un([["Qui est le frère de ma mère, pour moi ?", ["Mon oncle", "Mon cousin", "Mon grand-père", "Mon neveu"], "Le frère d'un parent est un oncle.", "On remonte d'une génération (ma mère), puis on reste au même niveau (son frère)."], ["Qui est le fils de mon oncle, pour moi ?", ["Mon cousin", "Mon neveu", "Mon frère", "Mon beau-frère"], "Le fils d'un oncle est un cousin.", "Mon oncle est de la génération de mes parents. Son fils est donc de la mienne."], ["Qui est la fille de mon frère, pour moi ?", ["Ma nièce", "Ma cousine", "Ma sœur", "Ma tante"], "La fille d'un frère est une nièce.", "Mon frère est de ma génération. Sa fille est donc une génération plus bas."], ["Qui est le père de mon père, pour moi ?", ["Mon grand-père", "Mon arrière-grand-père", "Mon oncle", "Mon beau-père"], "Le père du père est le grand-père.", "On remonte de deux générations."], ["Qui est le mari de ma sœur, pour moi ?", ["Mon beau-frère", "Mon cousin", "Mon beau-père", "Mon oncle"], "Le mari d'une sœur est un beau-frère.", "Le lien passe par un mariage, et la personne est de ma génération."], ["Un homme montre un portrait : « Je n'ai ni frère ni sœur, mais le père de cet homme est le fils de mon père. » Qui est sur le portrait ?", ["Son fils", "Son père", "Lui-même", "Son oncle"], "C'est son fils.", "Sans frère ni sœur, « le fils de mon père », c'est lui-même. Il est donc le père de l'homme du portrait."], ["Qui est la grand-mère de mon fils, si c'est aussi la mère de ma femme ?", ["Ma belle-mère", "Ma mère", "Ma tante", "Ma grand-mère"], "La mère de ma femme est ma belle-mère.", "Mon fils a deux grand-mères : ma mère et celle de ma femme. Ici, c'est la seconde."], ["Lina a autant de frères que de sœurs. Son frère Hugo a deux fois plus de sœurs que de frères. Combien y a-t-il d'enfants dans la famille ?", ["7", "5", "6", "8"], "Il y a 4 filles et 3 garçons, donc 7 enfants.", "Lina a 3 sœurs et 3 frères. Hugo a 4 sœurs et 2 frères : 4 est bien le double de 2."], ["Dans une famille, chaque fille a un frère, et il y a 5 filles. Combien d'enfants y a-t-il au minimum ?", ["6", "10", "7", "5"], "5 filles et 1 garçon font 6 enfants.", "Un seul garçon est le frère de toutes les filles. Il ne faut pas en compter un par fille."]]);
    return { q, c: l, e: [e, m], libre: /^\d/.test(l[0]) ? { nb: +l[0] } : { ok: [l[0], l[0].replace(/^\S+ /, "")] } };
  },
  direction(r) {
    const D = ["le nord", "l'est", "le sud", "l'ouest"], d = r.e(0, 3), t = Array.from({ length: r.e(3, 5) }, () => r.un([1, 3, 2])), N = { 1: "à droite", 3: "à gauche", 2: "en demi-tour" };
    const f = (d + t.reduce((a, b) => a + b)) % 4, p = t.map((x, i) => D[(d + t.slice(0, i + 1).reduce((a, b) => a + b)) % 4]);
    return choix(r, `Vous regardez vers ${D[d]}. Vous tournez ${t.map((x) => N[x]).join(", puis ")}. Vers où regardez-vous ?`, maj(D[f]), D.map(maj), [`Vous regardez vers ${D[f]}.`, `À chaque quart de tour à droite, on passe du nord à l'est, au sud, puis à l'ouest. Ici : ${D[d]}, puis ${p.join(", puis ")}.`], { sec: 10 });
  },
  trajet(r) {
    const [a, b, k] = r.un([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15]]), x = r.e(2, 9);
    return num(r, `Je marche ${a + x} km vers le nord, puis ${b} km vers l'est, puis ${x} km vers le sud. À combien de kilomètres suis-je du départ, en ligne droite ?`, k, [a + b, a + b + 2 * x, k + 1, k - 1], [`√(${a}² + ${b}²) = ${k} km.`, `Vers le nord, il reste ${a + x} − ${x} = ${a} km. Avec les ${b} km vers l'est, cela forme un triangle rectangle : on utilise le théorème de Pythagore.`], " km", { sec: 20 });
  },
  hierJour(r) {
    const j = r.e(0, 6), T = [["le lendemain d'hier", 0], ["l'avant-veille de demain", -1], ["le surlendemain d'hier", 1], ["la veille d'après-demain", 1], ["le lendemain d'après-demain", 3], ["la veille d'avant-hier", -3], ["le surlendemain d'avant-hier", 0], ["l'avant-veille d'après-demain", 0], ["le lendemain d'avant-hier", -1]], [t, d] = r.un(T), v = (j + d + 7) % 7;
    if (r() < 0.5) return mots(r, `Aujourd'hui, nous sommes ${JOURS[j]}. Quel jour est ${t} ?`, JOURS[v], JOURS, [`C'est ${JOURS[v]}.`, `On avance étape par étape à partir de la fin de la phrase. Au total, cela fait ${d ? `${Math.abs(d)} jour${s_(Math.abs(d))} ${d < 0 ? "en arrière" : "en avant"}` : "zéro jour : on revient à aujourd'hui"}.`]);
    return mots(r, `${maj(t)} est un ${JOURS[v]}. Quel jour sommes-nous ?`, JOURS[j], JOURS, [`Nous sommes ${JOURS[j]}.`, d ? `Le jour décrit est ${Math.abs(d)} jour${s_(Math.abs(d))} ${d < 0 ? "avant" : "après"} aujourd'hui. On fait donc le chemin inverse à partir de ${JOURS[v]}.` : "Le jour décrit est en fait aujourd'hui."]);
  },
  date(r) {
    const m = r.e(0, 10), d = r.e(1, 28), j = r.e(0, 6), m2 = Math.min(11, m + r.e(1, 2)), d2 = r.e(1, 28); let n = d2 - d; for (let i = m; i < m2; i++) n += NBJ[i];
    const v = (j + (n % 7) + 7) % 7;
    return mots(r, `Dans une année de 365 jours, le ${d === 1 ? "1er" : d} ${MOIS[m]} est un ${JOURS[j]}. Quel jour tombe le ${d2 === 1 ? "1er" : d2} ${MOIS[m2]} ?`, JOURS[v], JOURS, [`C'est un ${JOURS[v]}.`, `Il y a ${n} jours entre les deux dates. ${n} = 7 × ${Math.floor(n / 7)}${n % 7 ? ` + ${n % 7}, donc on avance de ${n % 7} jour${s_(n % 7)}` : " : c'est un nombre entier de semaines, donc le même jour"}.`], { sec: 20 });
  },
  miroirHeure(r) {
    let h, m; do { h = r.e(1, 11); m = r.e(1, 11) * 5; } while (m === 30 && h === 6);
    const t = 720 - (h * 60 + m), H = Math.floor(t / 60) || 12, M = t % 60, f = (a, b) => `${a} h ${String(b).padStart(2, "0")}`;
    return choix(r, `Dans un miroir, une horloge à aiguilles semble indiquer ${f(h, m)}. Quelle heure est-il vraiment ?`, f(H, M), [f(h, m), f(H % 12 + 1, M), f(H, m === M ? (M + 10) % 60 : m), f((H + 10) % 12 || 12, M), f(H, (M + 15) % 60)], [`Il est ${f(H, M)}.`, `Un miroir échange la gauche et la droite. Astuce : l'heure réelle et l'heure lue font 12 h quand on les additionne.`], { sec: 15 });
  },
};

/* ---------- problèmes ---------- */
const deux = (r) => r.mix(PRENOMS);
const PROBLEMES = {
  intervalles(r) {
    const n = r.e(5, 15), d = r.e(2, 9);
    return r.un([
      () => num(r, `On plante des arbres en ligne droite, un tous les ${d} m, sur ${n * d} m, avec un arbre à chaque bout. Combien d'arbres faut-il ?`, n + 1, [n, n - 1, n + 2], [`${n * d} ÷ ${d} + 1 = ${n + 1}.`, `Il y a ${n} espaces, mais un arbre de plus que d'espaces, car il y en a un à chaque bout.`]),
      () => num(r, `Combien de coups de scie faut-il pour couper une planche en ${n} morceaux ?`, n - 1, [n, n + 1, n - 2], [`${n} − 1 = ${n - 1} coups.`, `Chaque coup de scie ajoute un morceau. On part d'un seul morceau : il faut donc un coup de moins que de morceaux.`]),
      () => num(r, `Une horloge met ${d} secondes entre deux coups. Combien de secondes passent entre le premier et le dernier des ${n} coups ?`, (n - 1) * d, [n * d, (n + 1) * d, (n - 1) * d + 1], [`${n - 1} × ${d} = ${(n - 1) * d} secondes.`, `Entre ${n} coups, il n'y a que ${n - 1} intervalles.`]),
      () => num(r, `${maj(r.un(PRENOMS))} est ${n}e en partant de l'avant d'une file, et ${d}e en partant de l'arrière. Combien y a-t-il de personnes ?`, n + d - 1, [n + d, n + d + 1, n + d - 2], [`${n} + ${d} − 1 = ${n + d - 1}.`, `Cette personne est comptée deux fois, une fois de chaque côté : on en retire donc une.`]),
      () => num(r, `J'habite au ${d}e étage. En partant du rez-de-chaussée, je monte ${d * 18} marches. Combien de marches y a-t-il jusqu'au ${d + 3}e étage ?`, (d + 3) * 18, [(d + 4) * 18, d * 18 + 3, (d + 2) * 18], [`${d + 3} × 18 = ${(d + 3) * 18}.`, `Il y a ${d * 18} ÷ ${d} = 18 marches par étage.`])])();
  },
  pattes(r) { const a = r.e(3, 15), b = r.e(3, 15), [x, y] = r.un([["poules", "lapins"], ["canards", "moutons"], ["oies", "chèvres"]]); return num(r, `Une ferme compte des ${x} et des ${y} : ${a + b} têtes et ${2 * a + 4 * b} pattes. Combien y a-t-il de ${y} ?`, b, [a, b + 1, b - 1, b + 2], [`(${2 * a + 4 * b} − 2 × ${a + b}) ÷ 2 = ${b}.`, `Si tous les animaux avaient 2 pattes, il y en aurait ${2 * (a + b)}. Les ${2 * b} pattes en trop viennent des ${y}, qui en ont 2 de plus chacun.`], "", { sec: 20 }); },
  batteBalle(r) { const p = r.un([10, 20, 100, 50]), k = r.e(2, 12) / 2, [x, y] = r.un([["Une raquette", "la balle"], ["Un livre", "le marque-page"], ["Un stylo", "la gomme"], ["Un gâteau", "le café"]]); return num(r, `${x} et ${y.replace("la ", "une ").replace("le ", "un ")} coûtent ${fr(p + 2 * k)} € ensemble. ${x.replace("Une ", "La ").replace("Un ", "Le ")} coûte ${p} € de plus que ${y}. Combien coûte ${y} ?`, k, [2 * k, k + 1, p, 3 * k], [`(${fr(p + 2 * k)} − ${p}) ÷ 2 = ${fr(k)} €.`, `La réponse qui vient en tête est ${fr(2 * k)} €, mais l'écart ne serait pas de ${p} €. On retire l'écart, puis on partage le reste en deux.`], " €", { sec: 12 }); },
  escargot(r) { const m = r.e(3, 6), g = r.e(1, m - 1), n = r.e(3, 8), H = (m - g) * (n - 1) + m; return num(r, `Un escargot est au fond d'un puits de ${H} m. Il monte de ${m} m le jour et glisse de ${g} m la nuit. Au bout de combien de jours sort-il ?`, n, [Math.ceil(H / (m - g)), n + 1, n - 1], [`Il sort le ${n}e jour.`, `Il gagne ${m - g} m par jour complet. Après ${n - 1} jours, il est à ${(m - g) * (n - 1)} m. Le lendemain, il monte de ${m} m et atteint ${H} m : il est sorti, il ne glisse plus.`], "", { sec: 20 }); },
  nenuphar(r) { const n = r.e(12, 60), k = r.un([1, 2, 3]), f = ["", "la moitié", "le quart", "le huitième"][k]; return num(r, `Un nénuphar double de surface chaque jour. Il couvre tout l'étang en ${n} jours. En combien de jours en couvrait-il ${f} ?`, n - k, [n / 2 ** k, n / 2, n - k - 1, n - k + 1], [`${n} − ${k} = ${n - k} jours.`, `On remonte le temps : la veille, il couvrait la moitié${k > 1 ? ", l'avant-veille le quart" : ""}${k > 2 ? ", et le jour d'avant le huitième" : ""}. Diviser le nombre de jours est le piège.`]); },
  chaussettes(r) { const k = r.e(2, 5), n = r.e(6, 14), v = r() < 0.5; return v ? num(r, `Un tiroir contient ${n} chaussettes de chacune des ${k} couleurs, mélangées dans le noir. Combien faut-il en prendre pour être sûr d'avoir deux chaussettes de la même couleur ?`, k + 1, [2 * k, n + 1, k + 2, 2], [`${k} + 1 = ${k + 1}.`, `Au pire, les ${k} premières sont toutes de couleurs différentes. La suivante répète forcément une couleur.`]) : num(r, `Un tiroir contient ${n} chaussettes noires et ${n + 2} blanches, mélangées dans le noir. Combien faut-il en prendre pour être sûr d'avoir une chaussette noire ?`, n + 3, [3, n + 1, 2, n + 2], [`${n + 2} + 1 = ${n + 3}.`, `Au pire, on tire d'abord les ${n + 2} blanches. La suivante est forcément noire.`]); },
  tournoi(r) { const n = r.e(9, 120); return num(r, `Un tournoi à élimination directe réunit ${n} joueurs. Combien de matchs faut-il pour désigner le gagnant ?`, n - 1, [n, Math.floor(n / 2), n * (n - 1) / 2, n - 2], [`${n} − 1 = ${n - 1} matchs.`, `Chaque match élimine exactement un joueur, et il faut en éliminer ${n - 1}. Inutile de dessiner le tableau.`]); },
  pourcent(r) { const p = r.un([10, 20, 25, 30, 40, 50]), v = 100 - p * p / 100; return num(r, `Un prix de 100 € augmente de ${p} %, puis baisse de ${p} %. Quel est le prix final ?`, v, [100, 100 + p, 100 - p, v - 1], [`100 × ${fr(1 + p / 100)} × ${fr(1 - p / 100)} = ${fr(v)} €.`, `La baisse porte sur ${100 + p} €, pas sur 100 € : elle est donc plus grande que la hausse.`], " €"); },
  ages(r) {
    const [a, b] = deux(r), y = r.e(4, 20);
    if (r() < 0.5) { const e = y + r.e(3, 20); return num(r, `${a} a ${y + e} ans et ${b} a ${y} ans. Dans combien d'années l'âge ${de(a)} sera-t-il le double de celui ${de(b)} ?`, e - y, [e, y, e - y + 1], [`${e} − ${y} = ${e - y} ans.`, `L'écart d'âge reste toujours de ${e} ans. L'un aura le double de l'autre quand le plus jeune aura exactement ${e} ans.`], " ans", { sec: 15 }); }
    const e = r.e(3, 25); return num(r, `La somme des âges ${de(a)} et ${de(b)} est ${2 * y + e} ans. ${a} a ${e} ans de plus que ${b}. Quel âge a ${b} ?`, y, [y + e, Math.floor((2 * y + e) / 2), y + 1], [`(${2 * y + e} − ${e}) ÷ 2 = ${y} ans.`, `On retire l'écart pour avoir deux âges égaux, puis on partage en deux. Vérification : ${y} + ${y + e} = ${2 * y + e}.`], " ans", { sec: 12 });
  },
  croisement(r) { const a = r.e(5, 12) * 10, b = r.e(4, 11) * 10, h = r.e(2, 5); return num(r, `Deux trains partent en même temps de deux villes distantes de ${(a + b) * h} km et roulent l'un vers l'autre, à ${a} km/h et ${b} km/h. Au bout de combien d'heures se croisent-ils ?`, h, [h + 1, h - 1, 2 * h], [`${(a + b) * h} ÷ (${a} + ${b}) = ${h} h.`, `Ils se rapprochent de ${a} + ${b} = ${a + b} km chaque heure.`], " h", { sec: 15 }); },
  moyVitesse(r) { const [a, b, v] = r.un([[60, 30, 40], [120, 60, 80], [20, 30, 24], [40, 60, 48], [30, 15, 20], [90, 45, 60], [12, 6, 8], [10, 15, 12], [100, 150, 120]]); return num(r, `Je fais l'aller à ${a} km/h et le retour, par la même route, à ${b} km/h. Quelle est ma vitesse moyenne sur tout le trajet ?`, v, [(a + b) / 2, a + b, v + 5], [`${v} km/h, et non ${(a + b) / 2}.`, `On passe plus de temps à la vitesse la plus lente. Pour ${a * b} km : ${b} h à l'aller et ${a} h au retour, soit ${2 * a * b} km en ${a + b} h.`], " km/h", { sec: 25 }); },
  ensembles(r) { const t = r.e(25, 40), n = r.e(2, 6), i = r.e(3, 9), a = r.e(i + 2, t - n - 4), b = t - n - a + i; if (b <= i || b > t) return PROBLEMES.ensembles(r); return num(r, `Dans une classe de ${t} élèves, ${a} font du sport, ${b} font de la musique et ${n} ne font ni l'un ni l'autre. Combien font les deux ?`, i, [i + 1, i - 1, Math.abs(a - b) || i + 3, n], [`${a} + ${b} − (${t} − ${n}) = ${i}.`, `${t - n} élèves font au moins une activité. En additionnant ${a} et ${b}, on compte deux fois ceux qui font les deux.`], "", { sec: 20 }); },
  menu(r) { const a = r.e(2, 5), b = r.e(3, 6), c = r.e(2, 4); return num(r, `Un menu propose ${a} entrées, ${b} plats et ${c} desserts. Combien de repas complets différents peut-on composer ?`, a * b * c, [a + b + c, a * b, a * b + c], [`${a} × ${b} × ${c} = ${a * b * c}.`, `Pour chaque entrée, il y a ${b} plats possibles, et pour chaque plat ${c} desserts. On multiplie, on n'additionne pas.`]); },
  ranger(r) { const n = r.e(3, 6), f = [1, 1, 2, 6, 24, 120, 720][n]; return num(r, `De combien de façons différentes peut-on ranger ${n} livres côte à côte sur une étagère ?`, f, [n * n, n * (n - 1), f / 2, f + n], [`${Array.from({ length: n }, (_, i) => n - i).join(" × ")} = ${f}.`, `Il y a ${n} choix pour la première place, puis ${n - 1} pour la deuxième, et ainsi de suite.`]); },
  chiffrePages(r) { const c = r.e(1, 9), n = r.un([100, 200, 300]); let x = 0; for (let i = 1; i <= n; i++) x += [...String(i)].filter((y) => +y === c).length; return num(r, `On écrit tous les nombres de 1 à ${n}. Combien de fois écrit-on le chiffre ${c} ?`, x, [n / 10, n / 10 + 1, x + 1, x - 1, x + 10], [`${x} fois.`, `De 1 à 99, chaque chiffre de 1 à 9 apparaît 20 fois : 10 fois dans les unités et 10 fois dans les dizaines.${n > 100 || c === 1 ? " Il faut ensuite compter les centaines." : ""}`], "", { sec: 20 }); },
  chemins(r) { const a = r.e(2, 4), b = r.e(2, 4); let x = 1; for (let i = 1; i <= a; i++) x = x * (b + i) / i; return num(r, `Sur un quadrillage de rues, il faut aller ${a} rues vers l'est et ${b} vers le nord, sans jamais reculer. Combien de chemins différents existe-t-il ?`, x, [a * b, a + b, 2 ** (a + b), x + 2], [`${x} chemins.`, `Chaque chemin est une suite de ${a + b} pas, dont ${a} vers l'est. On compte les façons de placer ces ${a} pas parmi ${a + b}.`], "", { sec: 20, fig: { t: "grille", n: a, lignes: true, cases: Array(a * b).fill("") } }); },
  urne(r) { const a = r.e(2, 5), b = r.e(2, 5), n = (a + b) * (a + b - 1), p = a * (a - 1), g = (x, y) => (y ? g(y, x % y) : x), f = (x, y) => `${x / g(x, y)}/${y / g(x, y)}`; const bon = f(p, n), c = [f(a, a + b), f(a * a, (a + b) ** 2), f(b * (b - 1), n), f(a, n), f(1, a + b), f(a * b, n)]; return choix(r, `Un sac contient ${a} billes rouges et ${b} bleues. On en tire deux sans les remettre. Quelle est la probabilité qu'elles soient toutes les deux rouges ?`, bon, c, [`${a}/${a + b} × ${a - 1}/${a + b - 1} = ${bon}.`, `Après la première bille rouge, il ne reste que ${a - 1} rouge${s_(a - 1)} sur ${a + b - 1} billes. La seconde probabilité change donc.`], { sec: 20 }); },
  pesee(r) { const [n, k] = r.un([[3, 1], [9, 2], [27, 3], [8, 2], [81, 4]]); return num(r, `Parmi ${n} pièces identiques, une est plus lourde. Avec une balance à deux plateaux, combien de pesées suffisent pour la trouver à coup sûr ?`, k, [k + 1, k + 2, Math.floor(n / 2), k + 3], [`${k} pesée${s_(k)}.`, `On partage en trois groupes, pas en deux. Une pesée dit lequel contient la pièce lourde, même si les plateaux s'équilibrent. Chaque pesée divise donc le nombre par 3.`], "", { sec: 15 }); },
  consecutifs(r) { const k = r.un([3, 5]), m = r.e(5, 40), t = Array.from({ length: k }, (_, i) => m - (k - 1) / 2 + i); return num(r, `La somme de ${k} nombres entiers qui se suivent est ${k * m}. Quel est le plus grand ?`, t.at(-1), [m, t[0], t.at(-1) + 1], [`${t.join(" + ")} = ${k * m}.`, `Le nombre du milieu est la moyenne : ${k * m} ÷ ${k} = ${m}. Il suffit ensuite de compter jusqu'au plus grand.`]); },
  partage(r) { const x = r.e(3, 15), k = r.e(2, 4), [a, b] = deux(r); return num(r, `${a} et ${b} se partagent ${x * (k + 1)} billes. ${a} en a ${k} fois plus que ${b}. Combien de billes reçoit ${b} ?`, x, [x * k, x + 1, Math.floor(x * (k + 1) / k)], [`${x * (k + 1)} ÷ ${k + 1} = ${x} billes.`, `${a} a ${k} parts et ${b} en a une : cela fait ${k + 1} parts égales en tout.`]); },
  retour(r) { const x = r.e(3, 20), a = r.e(2, 5), b = r.e(2, 15); return num(r, `Je pense à un nombre. Je le multiplie par ${a}, puis j'ajoute ${b}. Je trouve ${x * a + b}. Quel est ce nombre ?`, x, [x + 1, x * a, x + b, x - 1], [`(${x * a + b} − ${b}) ÷ ${a} = ${x}.`, `On fait le chemin à l'envers, avec les opérations contraires : on retire d'abord ${b}, puis on divise par ${a}.`]); },
  binaire(r) { const n = r.e(5, 31); return num(r, `Les ordinateurs comptent avec des 0 et des 1. Que vaut ${n.toString(2)} (en base 2) dans notre écriture ?`, n, [n + 1, n - 1, n + 2, n * 2], [`${[...n.toString(2)].reverse().map((b, i) => (+b ? 2 ** i : 0)).filter(Boolean).reverse().join(" + ")} = ${n}.`, `De droite à gauche, les places valent 1, 2, 4, 8, 16. On additionne celles où il y a un 1.`]); },
  unites(r) { const a = r.un([2, 3, 7, 8]), n = r.e(10, 99), C = [a]; while (C.length < 4) C.push(C.at(-1) * a % 10); const v = C[(n - 1) % 4], e = [...String(n)].map((x) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[x]).join(""); return num(r, `Quel est le chiffre des unités de ${a}${e} ?`, v, C.filter((x) => x !== v), [`C'est ${v}.`, `Les chiffres des unités se répètent tous les 4 : ${C.join(", ")}. Comme ${n} = 4 × ${Math.floor(n / 4)}${n % 4 ? ` + ${n % 4}, on prend le ${["", "1er", "2e", "3e"][n % 4]}` : ", on prend le dernier"}.`], "", { sec: 20 }); },
  bougies(r) { const n = r.e(13, 24), k = r.e(2, 6); return { q: `${n} bougies brûlent. Le vent en éteint ${k}, puis on ferme la fenêtre. Combien de bougies reste-t-il le lendemain matin ?`, c: [k, n - k, 0, n].map(String), libre: { nb: k }, e: [`Il en reste ${k}.`, `Les ${n - k} bougies restées allumées ont entièrement fondu. Seules les ${k} bougies éteintes sont encore là.`] }; },
  temps(r) { const n = r.e(3, 12), k = r.e(2, 9), m = n * r.e(2, 9); return n === k ? PROBLEMES.temps(r) : num(r, `${n} imprimantes impriment ${n} affiches en ${k} minutes. Combien de minutes faut-il à ${m} imprimantes pour imprimer ${m} affiches ?`, k, [m, m * k / n, n, k * 2], [`${k} minutes.`, `Chaque imprimante fait une affiche en ${k} minutes. Avec une affiche par imprimante, la durée ne change donc pas.`], " min", { sec: 12 }); },
};

/* ---------- énigmes écrites ---------- */
const ENIGMES = `
1|Qu'est-ce qui est le plus lourd : un kilo de plumes ou un kilo de plomb ?|Les deux pèsent pareil|Le plomb|Les plumes|Cela dépend du volume|Un kilo reste un kilo. Le plomb prend seulement beaucoup moins de place.
1|Combien de mois de l'année ont au moins 28 jours ?|Les 12|1 seul|11|4|Tous les mois ont au moins 28 jours. Février est seulement le seul à pouvoir s'arrêter là.
2|Un avion s'écrase exactement sur la frontière entre deux pays. Où enterre-t-on les survivants ?|Nulle part|Dans le pays de départ|Dans le pays d'arrivée|Dans les deux pays|Les survivants sont en vie : on ne les enterre pas.
2|Vous doublez la personne qui est deuxième dans une course. À quelle place êtes-vous ?|Deuxième|Premier|Troisième|Cela dépend du nombre de coureurs|Vous prenez la place de la personne doublée. La première est toujours devant vous.
2|Un coq pond un œuf sur le faîte d'un toit. De quel côté l'œuf tombe-t-il ?|D'aucun côté|À droite|À gauche|Du côté du vent|Un coq ne pond pas : c'est la poule qui pond.
3|Combien de fois peut-on soustraire 5 de 25 ?|Une seule fois|5 fois|4 fois|Autant qu'on veut|Après la première soustraction, on ne soustrait plus de 25 mais de 20. C'est une question de vocabulaire.
3|Un fermier a 17 moutons. Tous meurent sauf 9. Combien lui en reste-t-il ?|9|8|17|0|« Tous sauf 9 » veut dire que 9 sont encore vivants. Il n'y a rien à calculer.
3|Vous entrez dans une pièce sombre avec une seule allumette. Il y a une bougie, une lampe à huile et un poêle. Qu'allumez-vous en premier ?|L'allumette|La bougie|La lampe à huile|Le poêle|Sans allumer d'abord l'allumette, on ne peut rien allumer d'autre.
3|Le médecin vous donne 3 pilules à prendre une toutes les demi-heures. En combien de temps sont-elles prises ?|1 heure|1 heure 30|30 minutes|2 heures|On prend la première tout de suite, la deuxième après 30 minutes et la troisième après 1 heure.
4|Deux pères et deux fils pêchent chacun un poisson. Ils rentrent avec 3 poissons. Pourquoi ?|Ils ne sont que trois|Ils en ont mangé un|Un poisson s'est échappé|L'un d'eux a triché|Ce sont un grand-père, son fils et son petit-fils. Celui du milieu est à la fois père et fils.
4|Quel mot est toujours mal écrit dans tous les dictionnaires ?|Le mot « mal »|Le mot « orthographe »|Le mot « faute »|Le mot « erreur »|Il est « mal » écrit, puisqu'on y écrit le mot « mal ». C'est un jeu sur le sens de la phrase.
4|Un train électrique roule vers le nord. Le vent souffle vers le sud. Où va la fumée ?|Nulle part|Vers le sud|Vers le nord|Vers le haut|Un train électrique ne fait pas de fumée.
5|Un homme sort sous la pluie sans parapluie ni chapeau, et pas un cheveu de sa tête n'est mouillé. Pourquoi ?|Il est chauve|Il court très vite|La pluie est très fine|Il porte des lunettes|Un homme chauve n'a pas de cheveux à mouiller. La question ne dit pas que sa tête est sèche.
5|Trois interrupteurs commandent une lampe située dans une autre pièce, où vous n'entrez qu'une fois. Comment trouver le bon ?|En sentant si l'ampoule est chaude|En allumant les trois|C'est impossible|En écoutant le bruit|On allume le premier quelques minutes, on l'éteint, on allume le deuxième et on y va. Lampe allumée : le deuxième. Éteinte et chaude : le premier. Éteinte et froide : le troisième.
5|Vous avez un seau de 5 litres et un de 3 litres. Quelle quantité peut-on mesurer exactement avec eux ?|4 litres|Seulement 3 et 5 litres|4,5 litres|2,5 litres|On remplit le 5 litres, on verse 3 litres dans le petit, il en reste 2. On vide le petit, on y met les 2 litres, on remplit le grand et on complète le petit d'un litre : il reste 4 litres.
5|Une échelle pend au flanc d'un bateau. L'eau couvre deux barreaux. La marée monte de 1 mètre. Combien de barreaux sont sous l'eau ?|Deux|Quatre|Cinq|Tous|Le bateau flotte et monte avec la mer, et l'échelle avec lui.
6|Le jour où l'on dit : « Avant-hier j'avais 17 ans, et l'année prochaine j'en aurai 20 », quelle est la date ?|Le 1er janvier|Le 31 décembre|Le 29 février|Le 1er avril|L'anniversaire est le 31 décembre. La personne a eu 18 ans hier, elle aura 19 ans cette année et 20 ans l'année suivante.
6|Dans une pièce, 23 personnes sont réunies au hasard. Quelle est à peu près la probabilité que deux d'entre elles aient le même anniversaire ?|Environ 50 %|Environ 6 %|Environ 23 %|Environ 1 %|Il y a 253 paires possibles entre 23 personnes, ce qui fait beaucoup de coïncidences possibles. C'est le paradoxe des anniversaires.
6|Un loup, une chèvre et un chou doivent traverser une rivière avec une barque à une seule place pour eux. Que passe-t-on en premier ?|La chèvre|Le loup|Le chou|L'ordre n'a pas d'importance|Le loup et le chou peuvent rester seuls ensemble. Toute autre première traversée laisse la chèvre avec l'un des deux.
6|Une bouteille et son bouchon pèsent ensemble 110 g. La bouteille pèse 100 g de plus que le bouchon. Combien pèse le bouchon ?|5 g|10 g|15 g|1 g|Avec 5 g et 105 g, le total est bien 110 g et l'écart 100 g. Avec 10 g, l'écart ne serait que de 90 g.
7|Deux gardiens surveillent deux portes. L'un dit toujours la vérité, l'autre ment toujours. Quelle question unique permet de trouver la bonne porte ?|« Quelle porte l'autre gardien indiquerait-il ? »|« Es-tu celui qui dit la vérité ? »|« Quelle est la bonne porte ? »|« Fait-il beau aujourd'hui ? »|Dans les deux cas, la réponse passe par un mensonge exactement. Les deux gardiens montrent donc la mauvaise porte : on prend l'autre.
7|Trois portes cachent une voiture et deux chèvres. Vous en choisissez une. L'animateur, qui sait tout, ouvre une autre porte avec une chèvre. Que vaut-il mieux faire ?|Changer de porte|Garder la même porte|Peu importe|Refuser de jouer|Votre premier choix est bon une fois sur trois. Dans les deux autres cas, changer fait gagner : la chance passe donc à deux sur trois.
7|Deux mèches brûlent chacune en 1 heure, mais de façon irrégulière. Quelle durée peut-on mesurer avec les deux ?|45 minutes|20 minutes|40 minutes|50 minutes|On allume la première par les deux bouts et la seconde par un seul. Au bout de 30 minutes, on allume l'autre bout de la seconde : elle finit 15 minutes plus tard.
6|Combien de personnes faut-il réunir pour être sûr que deux d'entre elles sont nées le même mois ?|13|12|24|366|Avec 12 personnes, chacune peut être née un mois différent. La 13e tombe forcément sur un mois déjà pris.
8|« Cette phrase est fausse. » Quelle est la valeur de cette phrase ?|Ni vraie ni fausse : c'est un paradoxe|Vraie|Fausse|Vraie et fausse selon le lecteur|Si elle est vraie, elle est fausse, et si elle est fausse, elle est vraie. C'est une version du paradoxe du menteur.
8|Le barbier du village rase tous ceux, et seulement ceux, qui ne se rasent pas eux-mêmes. Qui rase le barbier ?|Un tel barbier ne peut pas exister|Lui-même|Sa femme|Personne|S'il se rase, il ne devrait pas le faire. S'il ne se rase pas, il le devrait. L'énoncé se contredit : c'est l'image donnée par Bertrand Russell pour son paradoxe.
8|Quatre personnes traversent un pont de nuit avec une lampe, deux par deux au plus. Elles mettent 1, 2, 5 et 10 minutes. Quel est le temps minimum pour que toutes passent ?|17 minutes|19 minutes|18 minutes|21 minutes|1 et 2 passent (2), 1 revient (1), 5 et 10 passent (10), 2 revient (2), 1 et 2 passent (2). Il faut faire traverser les deux plus lents ensemble.
9|Combien de zéros y a-t-il à la fin du produit 1 × 2 × 3 × … × 100 ?|24|10|11|20|Chaque zéro vient d'un 2 et d'un 5. Il y a 20 multiples de 5 et 4 multiples de 25, qui apportent un 5 de plus : 24.
9|Une pastèque de 10 kg contient 99 % d'eau. Elle sèche jusqu'à en contenir 98 %. Combien pèse-t-elle ?|5 kg|9,9 kg|9,8 kg|9 kg|La matière sèche pèse toujours 100 g. Elle représentait 1 % du poids, elle en représente maintenant 2 % : le poids total est donc de 5 kg.
9|Douze pièces se ressemblent, une seule est fausse, plus lourde ou plus légère. Combien de pesées suffisent avec une balance à deux plateaux ?|3|4|5|6|Il y a 24 cas possibles. Trois pesées donnent 27 résultats différents, ce qui suffit en s'organisant bien. Deux pesées n'en donnent que 9.
10|Un hôtel a une infinité de chambres, toutes occupées. Un nouveau client arrive. Peut-on le loger ?|Oui, en décalant chacun d'une chambre|Non, l'hôtel est plein|Oui, dans la dernière chambre|Seulement si quelqu'un part|Le client de la chambre 1 va dans la 2, celui de la 2 dans la 3, et ainsi de suite. La chambre 1 se libère. C'est l'hôtel de Hilbert.
10|Quatre cartes montrent A, D, 4 et 7. Règle : « s'il y a une voyelle d'un côté, il y a un nombre pair de l'autre. » Quelles cartes retourner pour vérifier la règle ?|A et 7|A et 4|A seulement|Les quatre|Seul un A sans nombre pair, ou un 7 avec une voyelle, casserait la règle. Le 4 ne peut pas la contredire. C'est le test de Wason.
10|Une maladie touche 1 personne sur 1 000. Un test ne la rate jamais, mais se trompe pour 5 % des gens sains. Vous êtes positif. Quelle est la probabilité d'être malade ?|Environ 2 %|95 %|50 %|Environ 20 %|Sur 1 000 personnes, 1 malade est positif, mais aussi environ 50 personnes saines. Le malade est donc 1 cas sur 51.
`.trim().split("\n").map((l) => { const [n, q, a, b, c, d, m] = l.split("|"); return { n: +n, q, c: [a, b, c, d], m }; });

/* ---------- figures ---------- */
// forme : [nom, x, y, taille, rotation, remplissage] dans un carré de 100. Remplissage : 0 vide, 1 gris, 2 plein.
const FORMES = ["rond", "carre", "tri", "los", "penta", "etoile", "croix"], NOMF = { rond: "le rond", carre: "le carré", tri: "le triangle", los: "le losange", penta: "le pentagone", etoile: "l'étoile", croix: "la croix", fleche: "la flèche" };
const PLACES = { 1: [[50, 50]], 2: [[29, 50], [71, 50]], 3: [[50, 28], [28, 70], [72, 70]], 4: [[29, 29], [71, 29], [29, 71], [71, 71]] };
const dessine = (o) => PLACES[o.nb].map(([x, y]) => [o.f, x, y, (o.nb > 1 ? 17 : 32) * (o.t || 1), o.rot || 0, o.p]);
const id = (x) => JSON.stringify(x);
// complète une liste de figures fausses jusqu'à trois, toutes différentes
function fauxFig(bon, essais) { const v = new Set([id(bon)]), l = []; for (const f of essais) { const k = id(f); if (!v.has(k) && l.length < 3) { v.add(k); l.push(f); } } return l; }
function visuel(r, q, bon, faux, e, plus) { const l = fauxFig(bon, faux); return l.length < 3 ? null : { q, figs: [bon, ...l], c: ["1", "2", "3", "4"], e, ...plus }; }
const reessaie = (f) => (r) => { let x; do x = f(r); while (!x); return x; };
// polyominos : listes de cases
const BLOCS = [[[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 0]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]], [[0, 0], [1, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1]], [[1, 0], [1, 1], [0, 1], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [2, 2]], [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [1, 1]]];
const normeB = (l) => { const x = Math.min(...l.map((p) => p[0])), y = Math.min(...l.map((p) => p[1])); return l.map(([a, b]) => [a - x, b - y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
const tourne = (l, k) => { for (let i = 0; i < k; i++) l = l.map(([x, y]) => [-y, x]); return normeB(l); }, retourne = (l) => normeB(l.map(([x, y]) => [-x, y]));
const bloc = (l) => { const w = Math.max(...l.map((p) => p[0])) + 1, h = Math.max(...l.map((p) => p[1])) + 1, t = 22; return l.map(([x, y]) => ["bloc", 50 + (x - w / 2 + 0.5) * t, 50 + (y - h / 2 + 0.5) * t, t / 2, 0, 1]); };
const PATRONS = [["010", "111", "010", "010"], ["110", "011", "010", "010"], ["100", "111", "010", "010"], ["010", "110", "011", "010"], ["1100", "0110", "0011"], ["11100", "00111"], ["1000", "1111", "1000"], ["1000", "1111", "0100"], ["1000", "1111", "0010"], ["0100", "1111", "0100"]];
function opposees(cases) { // replie le patron et rend la face opposée de chaque case
  const N = new Map(), clef = (p) => p.join(), neg = (v) => v.map((x) => -x + 0); const f = ([x, y], n, u, v) => { if (N.has(clef([x, y])) || !cases.some((c) => c[0] === x && c[1] === y)) return; N.set(clef([x, y]), n); f([x + 1, y], u, neg(n), v); f([x - 1, y], neg(u), n, v); f([x, y + 1], v, u, neg(n)); f([x, y - 1], neg(v), u, n); };
  f(cases[0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  return cases.map((c) => cases.findIndex((d) => clef(N.get(clef(d))) === clef(neg(N.get(clef(c))))));
}
const FIGURES = {
  matrice(r, nbRegles = 2) {
    const fleche = r() < 0.3, V = { f: r.mix(FORMES).slice(0, 3), p: r.mix([0, 1, 2]), nb: r.mix([1, 2, 3]), rot: r.mix([0, 90, 180, 270]).slice(0, 3) };
    const act = r.mix(fleche ? ["rot", "p", "nb"] : ["f", "p", "nb"]).slice(0, nbRegles), fixe = { f: fleche ? "fleche" : r.un(FORMES), p: r.un([1, 2]), nb: 1, rot: 0 };
    const R = { ligne: (l) => l, colonne: (l, c) => c, latin: (l, c) => (l + c) % 3, latin2: (l, c) => (l + 2 * c) % 3 }, reg = {};
    act.forEach((a, i) => (reg[a] = r.un(i || nbRegles === 1 ? ["latin", "latin2", "colonne"] : ["ligne", "colonne", "latin"])));
    if (act.length > 1 && act.every((a) => reg[a] === reg[act[0]])) reg[act[0]] = reg[act[0]] === "colonne" ? "ligne" : "colonne";
    const o = (l, c) => { const x = { ...fixe }; for (const a of act) x[a] = V[a][R[reg[a]](l, c)]; return x; }, bon = o(2, 2), faux = [];
    for (const a of act) for (const v of V[a]) faux.push({ ...bon, [a]: v });
    for (const a of act) for (const b of act) faux.push({ ...bon, [a]: r.un(V[a]), [b]: r.un(V[b]) });
    if (nbRegles === 1) for (const p of [0, 1, 2]) faux.push({ ...bon, p });
    const T = { f: "la forme", p: "le remplissage", nb: "le nombre de figures", rot: "le sens de la flèche" }, X = { ligne: "ne change pas sur une même ligne", colonne: "ne change pas dans une même colonne", latin: "prend trois valeurs, une seule fois par ligne et par colonne", latin2: "prend trois valeurs, une seule fois par ligne et par colonne" };
    return visuel(r, "Quelle figure complète le tableau ?", dessine(bon), r.mix(faux).map(dessine), [`Il faut suivre ${act.length > 1 ? act.length + " règles" : "une règle"} à la fois.`.replace("une règle à la fois", "une seule règle"), act.map((a) => maj(`${T[a]} ${X[reg[a]]}.`)).join(" ")], { sec: 10 + 10 * nbRegles, fig: { t: "grille", n: 3, cases: Array.from({ length: 9 }, (_, i) => (i === 8 ? "?" : dessine(o(Math.floor(i / 3), i % 3)))) } });
  },
  superpose(r) {
    const xor = r() < 0.5, P = [[25, 25], [50, 25], [75, 25], [25, 50], [50, 50], [75, 50], [25, 75], [50, 75], [75, 75]], tire = () => { const l = r.mix([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, r.e(3, 4)); return P.map((_, i) => l.includes(i)); };
    const L3 = Array.from({ length: 3 }, () => { let a, b; do { a = tire(); b = tire(); } while (a.filter((x, i) => x && b[i]).length < 1); return [a, b, a.map((x, i) => (xor ? x !== b[i] : x || b[i]))]; });
    const des = (l) => P.flatMap(([x, y], i) => (l[i] ? [["rond", x, y, 9, 0, 2]] : [])), bon = L3[2][2], [a, b] = L3[2], change = () => { const l = [...bon], i = r.e(0, 8); l[i] = !l[i]; return l; };
    return visuel(r, "Quelle figure complète le tableau ?", des(bon), [des(a.map((x, i) => (xor ? x || b[i] : x !== b[i]))), des(change()), des(change()), des(change()), des(change())], [xor ? "Sur chaque ligne, on superpose les deux premières cases, et les points communs disparaissent." : "Sur chaque ligne, la troisième case est la superposition des deux premières.", xor ? "Un point présent dans une seule des deux cases reste. Un point présent dans les deux s'annule." : "Un point présent dans l'une ou l'autre des deux cases se retrouve dans la troisième."], { sec: 35, fig: { t: "grille", n: 3, cases: L3.flatMap((l, i) => l.map((x, j) => (i === 2 && j === 2 ? "?" : des(x)))) } });
  },
  rotationSuite(r) {
    const k = r.un([45, 90, 135, -45, -90]), a = r.e(0, 7) * 45, plein = r() < 0.5, o = (i) => [["fleche", 50, 50, 34, (((a + i * k) % 360) + 360) % 360, plein ? (i % 2) * 2 : 2]];
    const f = (d, p) => [["fleche", 50, 50, 34, (((a + 4 * k + d) % 360) + 360) % 360, p]], p = plein ? 0 : 2;
    return visuel(r, "Quelle figure vient ensuite ?", o(4), r.mix([f(k, p), f(-k, p), f(180, p), ...(plein ? [f(0, 2)] : [f(90, 2)]), f(-90, p)]), [`La flèche tourne de ${Math.abs(k)}° à chaque étape.`, `Elle tourne ${k > 0 ? "dans le sens" : "dans le sens inverse"} des aiguilles d'une montre.${plein ? " En plus, elle est tantôt vide, tantôt pleine." : ""}`], { sec: 12, fig: { t: "grille", n: 5, cases: [0, 1, 2, 3].map(o).concat("?") } });
  },
  tourGrille(r) {
    const B = [[20, 20], [50, 20], [80, 20], [80, 50], [80, 80], [50, 80], [20, 80], [20, 50]], a = r.e(0, 7), k = r.un([1, 2, 3, -1, -2]), b = r.e(0, 7), m = r.un([-1, 1, 2, 3].filter((x) => x !== k)), duo = r() < 0.6, m8 = (x) => ((x % 8) + 8) % 8;
    const o = (i, d = 0, g = 0) => { const p = m8(a + i * k + d), q = m8(b + i * m + g); return duo && p === q ? null : [["carre", 50, 50, 46, 0, 0], ["rond", ...B[p], 11, 0, 2], ...(duo ? [["rond", ...B[q], 11, 0, 0]] : [])]; };
    const l = [0, 1, 2, 3, 4].map((i) => o(i)); if (l.some((x) => !x)) return null;
    return visuel(r, "Quelle figure vient ensuite ?", l[4], r.mix([o(4, 1), o(4, -1), o(4, k), o(4, 0, 1), o(4, 0, -1), o(4, 4)].filter(Boolean)), [`Le point plein avance de ${Math.abs(k)} place${s_(Math.abs(k))} ${k > 0 ? "dans le sens" : "dans le sens inverse"} des aiguilles d'une montre.`, duo ? `Le point vide avance de son côté, de ${Math.abs(m)} place${s_(Math.abs(m))} ${m > 0 ? "dans le sens" : "dans le sens inverse"} des aiguilles. Il faut suivre chaque point séparément.` : "Il fait le tour du carré sans jamais passer par le centre."], { sec: 18, fig: { t: "grille", n: 5, cases: [...l.slice(0, 4), "?"] } });
  },
  tourne(r) { const b = normeB(r.un(BLOCS)), m = retourne(b), i = r.e(1, 3), k = r.e(0, 3); if ([0, 1, 2, 3].some((x) => id(tourne(b, x)) === id(m))) return null; return visuel(r, "Laquelle de ces figures est la même que le modèle, simplement tournée ?", bloc(tourne(b, i)), [0, 1, 2, 3].map((x) => bloc(tourne(m, (x + k) % 4))), [`Le modèle a tourné de ${i * 90}°.`, "Les trois autres figures sont des images dans un miroir. On ne peut pas les obtenir en faisant seulement tourner le modèle."], { sec: 22, fig: { t: "grille", n: 1, cases: [bloc(b)] } }); },
  intrusFigure(r) { const b = normeB(r.un(BLOCS)), m = retourne(b), k = r.e(0, 3); if ([0, 1, 2, 3].some((x) => id(tourne(b, x)) === id(m))) return null; return visuel(r, "Trois figures sont identiques, simplement tournées. Laquelle est l'intruse ?", bloc(tourne(m, r.e(0, 3))), r.mix([0, 1, 2, 3]).map((x) => bloc(tourne(b, (x + k) % 4))), ["L'intruse est retournée, comme dans un miroir.", "Les trois autres se superposent si on les fait tourner. Celle-ci, il faudrait la retourner comme une crêpe."], { sec: 25 }); },
  miroir(r) { const b = normeB(r.un(BLOCS)), ok = retourne(b); if (id(ok) === id(b)) return null; return visuel(r, "On place un miroir vertical à droite de cette figure. Que voit-on dans le miroir ?", bloc(ok), r.mix([b, tourne(b, 2), tourne(ok, 2), tourne(b, 1), tourne(ok, 1)].map(bloc)), ["La gauche et la droite sont échangées, le haut et le bas ne bougent pas.", "Une figure simplement tournée n'est pas la même que son image dans un miroir."], { sec: 15, fig: { t: "grille", n: 1, cases: [bloc(b)] } }); },
  pliage(r) {
    const h = r() < 0.5, x = r.e(0, 1), y = r.e(0, 1), P = [22, 38, 62, 78], des = (l) => [["carre", 50, 50, 46, 0, 0], ...l.map(([a, b]) => ["rond", P[a], P[b], 7, 0, 2])].sort((a, b) => a[1] - b[1] || a[2] - b[2]);
    const deuxPlis = r() < 0.5, B = r.e(0, 3), base = deuxPlis ? [[x, y]] : h ? [[x, B]] : [[B, y]], mx = (l) => l.concat(l.map(([a, b]) => [3 - a, b])), my = (l) => l.concat(l.map(([a, b]) => [a, 3 - b])), bon = deuxPlis ? my(mx(base)) : h ? mx(base) : my(base);
    const [[a, b]] = base, dec = [[a, b], [(a + 2) % 4, b]], dec2 = [[a, b], [a, (b + 2) % 4]], faux = deuxPlis ? [mx(base), my(base), my(mx([[1 - x, y]])), my(mx([[x, 1 - y]])), base] : [h ? my(base) : mx(base), h ? dec : dec2, base, [[a, b], [3 - a, 3 - b]], my(mx(base))];
    const moitie = deuxPlis ? [["carre", 30, 30, 23, 0, 0]] : h ? [["rect", 30, 50, 23, 0, 0, 46]] : [["rect", 50, 30, 46, 0, 0, 23]];
    return visuel(r, `On plie une feuille carrée ${deuxPlis ? "en deux de droite à gauche, puis en deux de bas en haut" : h ? "en deux, de droite à gauche" : "en deux, de bas en haut"}. On perce un trou dans la feuille pliée. Que voit-on en la dépliant ?`, des(bon), r.mix(faux).map(des), [`Il y a ${bon.length} trous.`, `Le trou traverse ${bon.length} épaisseurs. En dépliant, chaque trou se reproduit de l'autre côté du pli, à la même distance, comme dans un miroir.`], { sec: 22, fig: { t: "grille", n: 1, cases: [[...moitie, ["rond", P[a], P[b], 7, 0, 2]]] } });
  },
  patron(r) {
    const g = r.un(PATRONS), cases = g.flatMap((l, y) => [...l].flatMap((v, x) => (v === "1" ? [[x, y]] : []))), l = r.mix([..."ABCDEF"]), op = opposees(cases), i = r.e(0, 5), n = g[0].length;
    return mots(r, `Ce patron se replie en cube. Quelle face se trouve à l'opposé de la face ${l[i]} ?`, l[op[i]], l.filter((x) => x !== l[i]), [`La face ${l[op[i]]} est à l'opposé de ${l[i]}.`, `Sur une ligne droite de cases, deux faces séparées par une seule case sont opposées. Une fois ces couples trouvés, les faces restantes vont ensemble : ${[...new Set(op.map((o, j) => [l[j], l[o]].sort().join(" et ")))].join(", ")}.`], { sec: 25, libre: { ok: [l[op[i]]], strict: true }, fig: { t: "patron", n, cases: g.flatMap((x, y) => [...x].map((v, j) => (v === "1" ? l[cases.findIndex((c) => c[0] === j && c[1] === y)] : null))) } });
  },
  carresGrille(r) { const a = r.e(2, 5), b = r.e(2, 4); let n = 0; const d = []; for (let k = 1; k <= Math.min(a, b); k++) { n += (a - k + 1) * (b - k + 1); d.push((a - k + 1) * (b - k + 1)); } return num(r, "Combien de carrés y a-t-il dans cette figure, toutes tailles comprises ?", n, [a * b, a * b + 1, n + 1, n - 1, n + 2], [`${d.join(" + ")} = ${n}.`, `On compte par taille : ${d.map((x, i) => `${x} de ${i + 1} sur ${i + 1}`).join(", ")}. Le piège est d'oublier les grands carrés.`], "", { sec: 20, fig: { t: "grille", n: a, lignes: true, cases: Array(a * b).fill("") } }); },
  triangles(r) { const m = r.e(2, 5), h = r.e(1, 3), n = h * m * (m + 1) / 2; return num(r, "Combien de triangles y a-t-il dans cette figure, toutes tailles comprises ?", n, [m * h, n + 1, n - 1, m * h + 1, n + h], [h > 1 ? `${m * (m + 1) / 2} × ${h} = ${n}.` : `Il y en a ${n}.`, `Tous les triangles ont leur pointe en haut. On choisit deux des ${m + 1} lignes qui partent de la pointe : ${m * (m + 1) / 2} possibilités${h > 1 ? `, et ${h} bases possibles` : ""}.`], "", { sec: 25, fig: { t: "triangles", m, h } }); },
  pyramide(r) {
    const n = r.e(3, 4), b = Array.from({ length: n }, () => r.e(1, 9)), l = [b]; while (l.at(-1).length > 1) l.push(l.at(-1).slice(1).map((x, i) => x + l.at(-1)[i]));
    const bas = r() < 0.5, i = bas ? r.e(1, n - 2) : 0, v = bas ? b[i] : l.at(-1)[0], cases = l.map((x, j) => x.map((y, k) => ((bas ? j === 0 && k === i : j === n - 1) ? "?" : j > 0 && j < n - 1 && !bas && n === 4 && j === 2 ? "" : String(y)))).reverse();
    return num(r, "Dans cette pyramide, chaque case est la somme des deux cases du dessous. Quel nombre manque-t-il à la place du point d'interrogation ?", v, [v + 1, v - 1, v + 2, v * 2], [bas ? `${l[1][i]} − ${b[i + 1]} = ${v}.` : `${l.at(-2).join(" + ")} = ${v}.`, bas ? "Pour descendre d'un étage, on fait une soustraction : la case du dessus moins la voisine." : `On complète étage par étage en partant du bas : ${l.slice(1, -1).map((x) => x.join(", ")).join(", puis ")}.`], "", { sec: 20, fig: { t: "pyramide", cases } });
  },
  magique(r) {
    const k = r.e(1, 4), d = r.e(0, 8), base = r.un([[2, 7, 6, 9, 5, 1, 4, 3, 8], [6, 1, 8, 7, 5, 3, 2, 9, 4], [4, 9, 2, 3, 5, 7, 8, 1, 6], [8, 3, 4, 1, 5, 9, 6, 7, 2]]).map((x) => x * k + d), i = r.e(0, 8), S = base[0] + base[1] + base[2], L0 = Math.floor(i / 3), li = [0, 1, 2].map((c) => L0 * 3 + c).filter((x) => x !== i);
    const autre = r.un([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => Math.floor(x / 3) !== L0 && x % 3 !== i % 3));
    return num(r, "Dans ce carré magique, chaque ligne, chaque colonne et chaque diagonale a la même somme. Quel nombre manque-t-il à la place du point d'interrogation ?", base[i], [base[i] + k, base[i] - k, base[i] + 1, base[i] + 2 * k], [`${S} − ${base[li[0]]} − ${base[li[1]]} = ${base[i]}.`, `Une ligne complète donne la somme commune, ici ${S}. Il suffit de compléter la ligne du point d'interrogation.`], "", { sec: 20, fig: { t: "grille", n: 3, cases: base.map((x, j) => (j === i ? "?" : j === autre ? "" : String(x))) } });
  },
  tableauRegle(r) {
    const R = [[(a, b) => a + b, "on additionne les deux premières cases", (a, b) => `${a} + ${b}`], [(a, b) => a * b, "on multiplie les deux premières cases", (a, b) => `${a} × ${b}`], [(a, b) => a * b - 1, "on multiplie les deux premières cases, puis on retire 1", (a, b) => `${a} × ${b} − 1`], [(a, b) => 2 * a + b, "on double la première case, puis on ajoute la deuxième", (a, b) => `2 × ${a} + ${b}`], [(a, b) => a * b + a, "on multiplie les deux premières cases, puis on ajoute la première", (a, b) => `${a} × ${b} + ${a}`], [(a, b) => a * a - b, "on met la première case au carré, puis on retire la deuxième", (a, b) => `${a}² − ${b}`]], [f, t, d] = r.un(R);
    const l = Array.from({ length: 3 }, () => [r.e(3, 9), r.e(2, 8)]), [a, b] = l[2], v = f(a, b);
    if (new Set(l.map(String)).size < 3 || ambigu(R, f, l.slice(0, 2), a, b)) return null;
    return num(r, "Chaque ligne suit la même règle. Quel nombre remplace le point d'interrogation ?", v, [a + b, a * b, v + 1, v - 2, v + a], [`${d(a, b)} = ${v}.`, `Sur chaque ligne, ${t}. Vérification sur la première : ${d(...l[0])} = ${f(...l[0])}.`], "", { sec: 22, fig: { t: "grille", n: 3, cases: l.flatMap(([x, y], i) => [String(x), String(y), i === 2 ? "?" : String(f(x, y))]) } });
  },
  dominos(r) { const a = r.e(0, 6), b = r.e(0, 6), k = r.e(1, 3), m = r.un([-2, -1, 1, 2, 3]), f = (i, x = 0, y = 0) => ({ d: [(a + i * k + x + 70) % 7, (b + i * m + y + 70) % 7] }), bon = f(4); return visuel(r, "Quel domino vient ensuite ? Après 6, on repart à 0.", bon, r.mix([f(4, 1), f(4, 0, 1), f(4, -1), f(4, 0, -1), { d: [...bon.d].reverse() }]), [`Le domino suivant est ${bon.d.join(" et ")}.`, `En haut, on ajoute ${k} à chaque fois. En bas, on ${m < 0 ? "retire" : "ajoute"} ${Math.abs(m)}. Il faut suivre chaque moitié séparément.`], { sec: 15, fig: { t: "grille", n: 5, cases: [0, 1, 2, 3].map((i) => f(i)).concat("?") } }); },
};
const F2 = Object.fromEntries(Object.entries(FIGURES).map(([k, f]) => [k, reessaie(f)]));
F2.matrice1 = reessaie((r) => FIGURES.matrice(r, 1)); F2.matrice3 = reessaie((r) => FIGURES.matrice(r, 3));

// niveaux où chaque famille est proposée
const PLAN = [
  [MOTS, { intrus: [1, 4], appartient: [1, 4], analogie: [2, 7], anagramme: [2, 9], voyelles: [1, 6], alphabet: [1, 3], codeMot: [2, 6], sommeMot: [4, 8], codeMiroir: [6, 10] }],
  [SUITES, { descend: [1, 3], carres: [4, 7], premiers: [5, 8], moitie: [2, 4], multCroiss: [6, 9], deuxOps: [4, 8], ecartDouble: [5, 8], entrelace: [4, 8], romains: [3, 7], diviseurs: [8, 10], chiffres: [8, 10], regarde: [8, 10], lettresRecul: [2, 5], couples: [5, 9], lettreNombre: [3, 6], initiales: [3, 7], intrusNombre: [3, 9], operation: [6, 10], definie: [4, 7], symboles: [2, 5], symboles2: [5, 8] }],
  [DEDUCTION, { course: [3, 7], course5: [7, 10], coupable: [6, 10], menteurs: [7, 10], syllogisme: [5, 10], implication: [5, 10], negation: [4, 9], famille: [1, 8], direction: [2, 6], trajet: [7, 10], hierJour: [3, 9], date: [6, 10], miroirHeure: [5, 9] }],
  [PROBLEMES, { intervalles: [3, 7], pattes: [5, 8], batteBalle: [5, 9], escargot: [5, 9], nenuphar: [5, 8], chaussettes: [4, 8], tournoi: [5, 9], pourcent: [6, 9], ages: [5, 9], croisement: [5, 8], moyVitesse: [8, 10], ensembles: [7, 10], menu: [3, 6], ranger: [6, 9], chiffrePages: [8, 10], chemins: [8, 10], urne: [8, 10], pesee: [8, 10], consecutifs: [5, 8], partage: [2, 6], retour: [2, 6], binaire: [6, 9], unites: [9, 10], bougies: [2, 5], temps: [6, 9] }],
  [F2, { matrice1: [1, 4], matrice: [4, 8], matrice3: [7, 10], superpose: [6, 10], rotationSuite: [1, 6], tourGrille: [3, 9], tourne: [3, 9], intrusFigure: [4, 10], miroir: [1, 6], pliage: [4, 10], patron: [6, 10], carresGrille: [2, 7], triangles: [4, 8], pyramide: [1, 6], magique: [3, 8], tableauRegle: [2, 8], dominos: [2, 7] }],
];
const NIVEAUX = Array.from({ length: 10 }, (_, i) => PLAN.map(([G, p]) => Object.entries(p).filter(([, [a, b]]) => i + 1 >= a && i + 1 <= b).map(([k]) => G[k])));
module.exports = { NIVEAUX, ENIGMES, num, choix, mots, fr, familles: () => PLAN.flatMap(([G, p]) => Object.entries(p).map(([k, n]) => [k, G[k], n])), opposees };
