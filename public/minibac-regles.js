// Règles du mini-bac communes au navigateur et au serveur.
const ReglesBac = (() => {
  const { norme, distance } = typeof module !== "undefined" ? require("./regles.js") : Regles;
  const COLONNES = [["prenom", "Prénom"], ["lieu", "Pays ou ville"], ["fruit", "Fruit ou légume"], ["metier", "Métier"], ["sport", "Sport"], ["celebrite", "Célébrité"], ["marque", "Marque"], ["anatomie", "Anatomie"], ["animal", "Animal"]];
  // thèmes à phrase libre : le numéro suit l'ordre de cette liste, on ajoute donc toujours à la fin
  const PHRASES = [
    "Ce que tu dis quand tu viens de te cogner le petit orteil",
    "Ce que tu dis quand tu as oublié le prénom de la personne qui te parle",
    "Ce que tu dis quand tu reçois un cadeau que tu détestes",
    "Ce que tu dis quand tu croises ton ex avec une tête de lendemain de soirée",
    "Ce que tu dis quand la police t'arrête et que tu n'as pas la conscience tranquille",
    "Ce que tu dis quand tu envoies un message à la mauvaise personne",
    "Une excuse pour ne pas aller au sport",
    "Une excuse pour quitter un rencard au bout de dix minutes",
    "Une raison bidon d'arriver en retard au travail",
    "Une raison ridicule de rompre avec quelqu'un",
    "Une chose à ne pas dire à un enterrement",
    "Une chose à ne pas crier dans un avion",
    "Le pire cadeau à offrir à sa belle-mère",
    "Le pire mot à se faire tatouer sur le front",
    "Un objet à ne pas utiliser comme oreiller",
    "Ce qu'on trouve au fond du sac d'une grand-mère",
    "Ce que ton chat pense de toi en secret",
    "Ce que tu emportes en cas d'invasion de zombies",
    "Un superpouvoir totalement inutile",
    "Ce que dirait un extraterrestre en débarquant en France",
    "Un nom de groupe de rock raté",
    "Un parfum de glace que personne n'achèterait",
    "Le titre de ton autobiographie",
    "Une nouvelle loi que tu imposes si tu deviens président",
    "Ce que tu dis au videur pour qu'il te laisse entrer",
    "Un message à ne jamais envoyer à 3 h du matin",
    "La première chose que tu dis en te réveillant avec la gueule de bois",
    "Une raison de se faire virer d'une soirée",
    "La pire phrase d'accroche pour draguer",
    "Un détail qui te fait fuir au premier rendez-vous",
    "Ce que tu dis quand tu appelles la nouvelle copine de ton pote par le prénom de l'ex",
    "Une excuse pour ne pas rembourser un ami",
    "Un truc qu'on fait tous, mais que personne n'avoue",
    "Ce que tu cacherais en premier si tes parents débarquaient",
    "Le pire métier à annoncer à ses beaux-parents",
    "Ce que tu dis quand ton patron te voit en boîte alors que tu es en arrêt maladie",
    "Un surnom à ne pas donner à son mec ou à sa copine",
    "Une phrase qui marche aussi bien au lit qu'au travail",
    "Le défaut d'une personne autour de la table (avec amour)",
    "Une excuse pour ne pas ranger sa chambre",
    "Ce que papa ou maman répète tout le temps",
    "Une bêtise à faire quand les parents ont le dos tourné",
    "Ce que tu dis quand tu as cassé le vase de mamie",
    "Une excuse pour ne pas finir ses légumes",
    "Ce que le Père Noël dit quand il reste coincé dans la cheminée",
    "Un ingrédient de potion de sorcière",
    "Un animal qui ferait un très mauvais professeur",
    "Ce que font les jouets quand on dort",
    "Une chose à ne pas mettre dans une pizza",
    "Un nom rigolo pour un dragon",
    "Ce que le chien dirait s'il pouvait parler",
    "Ce qu'on trouve sous le lit d'un monstre",
    "Une raison d'aller se coucher plus tard",
    "Ce que papi faisait quand il n'y avait pas de téléphone",
  ].map((t, i) => ["t" + i, t]);
  // les thèmes au choix : les catégories classiques, puis les phrases mélangées toujours dans le même ordre
  const THEMES = [...COLONNES, ...PHRASES.map((_, i) => PHRASES[(i * 17 + 5) % PHRASES.length])], TITRES = Object.fromEntries(THEMES), MINT = 3, MAXT = 12;
  const libre = (col) => /^t\d/.test(col);
  const MAX = 10, LETTRES = [3, 5, 8, 10], TEMPS = [120, 180, 300];
  const brut = (v) => norme("x " + v).slice(2); // avec l'article : « La Rochelle »
  // la réponse commence-t-elle par la bonne lettre ? L'article compte seulement pour les noms propres,
  // et une célébrité peut être trouvée par son prénom ou par son nom
  function bonneLettre(col, v, lettre) {
    const l = lettre.toLowerCase(), n = norme(v);
    if (n.replace(/ /g, "").length < 2) return false;
    if (col === "celebrite") return brut(v).split(" ").some((m) => m[0] === l);
    return n[0] === l || ((col === "lieu" || col === "marque" || libre(col)) && brut(v)[0] === l);
  }
  const MEMES = { "usa": "etats unis", "etats unis d amerique": "etats unis", "uk": "royaume uni", "hollande": "pays bas", "foot": "football", "basketball": "basket", "basket ball": "basket", "volley ball": "volley", "volleyball": "volley", "hand": "handball", "hand ball": "handball", "tennis de table": "ping pong", "base ball": "baseball", "yack": "yak", "orang outang": "orang outan" };
  function forme(col, v) {
    let n = norme(v); n = MEMES[n] || n;
    n = n.replace(/ /g, "");
    if (col === "metier") n = n.replace(/euse$/, "eur").replace(/trice$/, "teur").replace(/ere$/, "er").replace(/ienne$/, "ien");
    if (col === "animal") n = n.replace(/([ei]?)onne$/, "$1on").replace(/ienne$/, "ien").replace(/chatte$/, "chat"); // lionne et lion
    return col === "prenom" || col === "lieu" || n.length < 4 ? n : n.replace(/[sx]$/, "");
  }
  // écrit comme ça se prononce : « Paugba » et « Pogba » donnent la même chose
  const son = (m) => m.replace(/eaux?|aux?/g, "o").replace(/ph/g, "f").replace(/ch/g, "9").replace(/qu|ck|c(?=[aourlt]|$)|q/g, "k").replace(/c/g, "s").replace(/9/g, "ch").replace(/ge(?=[ao])/g, "j").replace(/y/g, "i").replace(/z/g, "s").replace(/w/g, "v").replace(/(?<!c)h/g, "").replace(/(.)\1+/g, "$1").replace(/(?<=..)[est]+$/, "");
  function ressemble(a, b) {
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 4 || /\d/.test(a + b)) return false;
    return son(a) === son(b) || (Math.min(a.length, b.length) > 4 && uneFaute(a, b));
  }
  // une seule faute : lettre oubliée ou en trop, voyelle changée ou deux lettres inversées ; une consonne changée fait un autre mot
  function uneFaute(m, n) {
    if (m[0] !== n[0]) return false;
    if (m.length !== n.length) return distance(m, n) === 1;
    const d = [...m].flatMap((x, i) => (x === n[i] ? [] : [i]));
    return d.length === 1 ? /[aeiouy]/.test(m[d[0]]) && /[aeiouy]/.test(n[d[0]]) : d.length === 2 && d[1] === d[0] + 1 && m[d[0]] === n[d[1]] && m[d[1]] === n[d[0]];
  }
  // deux réponses identiques : sans tenir compte des accents, majuscules, pluriels, féminins et fautes.
  // « surs » : les deux sont de vrais mots, donc deux mots proches sont bien différents (poire, poivre)
  // pour une célébrité, « connus » contient les noms réels : deux noms réels différents ne sont pas une faute
  const AUCUN = new Set();
  function memeNom(m, n, connus) {
    if (m === n) return true;
    if ((connus.has(m) && connus.has(n)) || Math.min(m.length, n.length) < 4 || /\d/.test(m + n)) return false;
    if (son(m) === son(n)) return true;
    return Math.min(m.length, n.length) >= 6 && uneFaute(m, n); // noms courts : « Manet » et « Monet »
  }
  function identiques(col, a, b, surs, connus = AUCUN) {
    const u = forme(col, a), v = forme(col, b);
    if (u === v && col !== "celebrite" || (!surs && col !== "celebrite" && ressemble(u, v))) return true;
    if (col !== "celebrite") return false;
    // « Hugo » et « Victor Hugo »
    const x = norme(a).split(" "), y = norme(b).split(" "), [p, g] = x.length < y.length ? [x, y] : [y, x];
    if (x.join("") === y.join("")) return true;
    // même nom de famille : le prénom peut être abrégé ou écrit autrement (« Mo », « Mohammed » et « Mohamed Salah »)
    const famille = p.length > 1 && memeNom(p.at(-1), g.at(-1), connus);
    return p.every((m) => g.some((n) => memeNom(m, n, connus) || (famille && ((m.length > 1 && n.startsWith(m)) || (n.length > 1 && m.startsWith(n)) || son(m) === son(n)))));
  }
  return { COLONNES, THEMES, TITRES, MINT, MAXT, libre, MAX, LETTRES, TEMPS, bonneLettre, identiques, forme };
})();
if (typeof module !== "undefined") module.exports = ReglesBac;
