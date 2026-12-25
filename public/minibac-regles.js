// Règles du mini-bac communes au navigateur et au serveur.
const ReglesBac = (() => {
  const { norme, distance } = typeof module !== "undefined" ? require("./regles.js") : Regles;
  const MODES = { classique: [["prenom", "Prénom"], ["lieu", "Pays ou ville"], ["fruit", "Fruit ou légume"], ["metier", "Métier"], ["sport", "Sport"], ["celebrite", "Célébrité"], ["marque", "Marque"], ["anatomie", "Anatomie"]],
    niche: [["fromage", "Fromage ou vin"], ["instrument", "Instrument de musique"], ["legende", "Dieu ou créature légendaire"], ["plante", "Arbre ou fleur"], ["oiseau", "Oiseau ou poisson"], ["maladie", "Maladie ou phobie"], ["danse", "Danse ou style de musique"], ["langue", "Langue ou monnaie"]] };
  const MAX = 10, LETTRES = [3, 5, 8, 10], TEMPS = [120, 180, 300];
  const brut = (v) => norme("x " + v).slice(2); // avec l'article : « La Rochelle »
  // la réponse commence-t-elle par la bonne lettre ? L'article compte seulement pour les noms propres,
  // et une célébrité peut être trouvée par son prénom ou par son nom
  function bonneLettre(col, v, lettre) {
    const l = lettre.toLowerCase(), n = norme(v);
    if (n.replace(/ /g, "").length < 2) return false;
    if (col === "celebrite") return brut(v).split(" ").some((m) => m[0] === l);
    return n[0] === l || ((col === "lieu" || col === "marque") && brut(v)[0] === l);
  }
  const MEMES = { "usa": "etats unis", "etats unis d amerique": "etats unis", "uk": "royaume uni", "hollande": "pays bas", "foot": "football", "basketball": "basket", "basket ball": "basket", "volley ball": "volley", "volleyball": "volley", "hand": "handball", "hand ball": "handball", "tennis de table": "ping pong", "base ball": "baseball", "velo": "cyclisme" };
  function forme(col, v) {
    let n = norme(v); n = MEMES[n] || n;
    n = n.replace(/ /g, "");
    if (col === "metier") n = n.replace(/euse$/, "eur").replace(/trice$/, "teur").replace(/ere$/, "er").replace(/ienne$/, "ien");
    return col === "prenom" || col === "lieu" || n.length < 4 ? n : n.replace(/[sx]$/, "");
  }
  // écrit comme ça se prononce : « Paugba » et « Pogba » donnent la même chose
  const son = (m) => m.replace(/eaux?|aux?/g, "o").replace(/ph/g, "f").replace(/ch/g, "9").replace(/qu|ck|c(?=[aourlt]|$)|q/g, "k").replace(/c/g, "s").replace(/9/g, "ch").replace(/ge(?=[ao])/g, "j").replace(/y/g, "i").replace(/z/g, "s").replace(/w/g, "v").replace(/(?<!c)h/g, "").replace(/(.)\1+/g, "$1").replace(/(?<=..)[est]+$/, "");
  function ressemble(a, b) {
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 4 || /\d/.test(a + b)) return false;
    const x = son(a), y = son(b);
    return x === y || (x[0] === y[0] && Math.min(a.length, b.length) > 4 && distance(a, b) <= (Math.min(a.length, b.length) > 7 ? 2 : 1));
  }
  // deux réponses identiques : sans tenir compte des accents, majuscules, pluriels, féminins et fautes.
  // « surs » : les deux mots sont au dictionnaire, donc deux mots proches sont bien différents (poire, poivre)
  function identiques(col, a, b, surs) {
    const u = forme(col, a), v = forme(col, b);
    if (u === v || (!surs && col !== "celebrite" && ressemble(u, v))) return true;
    if (col !== "celebrite") return false;
    // « Hugo » et « Victor Hugo »
    const x = norme(a).split(" "), y = norme(b).split(" "), [p, g] = x.length < y.length ? [x, y] : [y, x];
    return ressemble(u, v) || p.every((m) => g.some((n) => ressemble(m, n)));
  }
  return { MODES, MAX, LETTRES, TEMPS, bonneLettre, identiques, forme };
})();
if (typeof module !== "undefined") module.exports = ReglesBac;
