// Règles du mini-bac communes au navigateur et au serveur.
const ReglesBac = (() => {
  const { norme, distance } = typeof module !== "undefined" ? require("./regles.js") : Regles;
  const COLONNES = [["prenom", "Prénom"], ["lieu", "Pays ou ville"], ["fruit", "Fruit ou légume"], ["metier", "Métier"], ["sport", "Sport"], ["celebrite", "Célébrité"], ["marque", "Marque"], ["anatomie", "Anatomie"], ["animal", "Animal"]];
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
    if (col === "animal") n = n.replace(/([ei]?)onne$/, "$1on").replace(/ienne$/, "ien").replace(/chatte$/, "chat"); // lionne et lion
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
  // pour une célébrité, « connus » contient les noms réels : deux noms réels différents ne sont pas une faute
  const AUCUN = new Set();
  function memeNom(m, n, connus) {
    if (m === n) return true;
    if ((connus.has(m) && connus.has(n)) || Math.min(m.length, n.length) < 4 || /\d/.test(m + n)) return false;
    if (son(m) === son(n)) return true;
    // une seule faute : lettre oubliée ou en trop, voyelle changée ou deux lettres inversées ; une consonne changée fait un autre nom
    if (m[0] !== n[0] || Math.min(m.length, n.length) < 6) return false; // noms courts : « Manet » et « Monet »
    if (m.length !== n.length) return distance(m, n) === 1;
    const d = [...m].flatMap((x, i) => (x === n[i] ? [] : [i]));
    return d.length === 1 ? /[aeiouy]/.test(m[d[0]]) && /[aeiouy]/.test(n[d[0]]) : d.length === 2 && d[1] === d[0] + 1 && m[d[0]] === n[d[1]] && m[d[1]] === n[d[0]];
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
  return { COLONNES, MAX, LETTRES, TEMPS, bonneLettre, identiques, forme };
})();
if (typeof module !== "undefined") module.exports = ReglesBac;
