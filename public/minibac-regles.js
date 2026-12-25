// Règles du mini-bac communes au navigateur et au serveur.
const ReglesBac = (() => {
  const { norme } = typeof module !== "undefined" ? require("./regles.js") : Regles;
  const COLONNES = [["prenom", "Prénom"], ["lieu", "Pays ou ville"], ["fruit", "Fruit ou légume"], ["metier", "Métier"], ["sport", "Sport"], ["celebrite", "Célébrité"], ["marque", "Marque"], ["anatomie", "Anatomie"]];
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
  // deux réponses identiques : sans tenir compte des accents, majuscules, pluriels et féminins
  function identiques(col, a, b) {
    if (forme(col, a) === forme(col, b)) return true;
    if (col !== "celebrite") return false;
    // « Hugo » et « Victor Hugo »
    const x = norme(a).split(" "), y = norme(b).split(" "), [p, g] = x.length < y.length ? [x, y] : [y, x];
    return p.length < g.length && p.every((m) => g.includes(m));
  }
  return { COLONNES, MAX, LETTRES, TEMPS, bonneLettre, identiques, forme };
})();
if (typeof module !== "undefined") module.exports = ReglesBac;
