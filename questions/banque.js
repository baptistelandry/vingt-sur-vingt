// Questions tirées de la banque (dossier banque/, construite par outils/construire.py).
const fs = require("node:fs"), path = require("node:path");
const DOSSIER = path.join(__dirname, "..", "banque");
const B = Object.fromEntries(fs.readdirSync(DOSSIER).filter((f) => f.endsWith(".json")).map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(DOSSIER, f), "utf8"))]));
const maj = (s) => s[0].toUpperCase() + s.slice(1), fin = (s) => (/[.!?…»]$/.test(s) ? s : s + "."), fr = (n) => String(n).replace(".", ",");
const NATURE = { n: "nom", a: "adjectif", v: "verbe" };

// lignes d'un type, au niveau voulu à « ecart » près
const memoire = new Map();
function pres(d, t, n, ecart) {
  const cle = `${d}/${t}/${n}/${ecart}`;
  let l = memoire.get(cle);
  if (!l) memoire.set(cle, (l = (B[d]?.[t] || []).filter((x) => Math.abs(x[0] - n) <= ecart)));
  return l;
}
const origine = (o) => {
  const t = (o || "").replace(/^(Nom|Verbe|Adjectif)( commun| \d)? ?: ?/i, "").replace(/\bde ([aeiouéèê])/g, "d'$1").replace(/,(?=[a-zé])/g, ", ").trim();
  return t.length > 6 && t.length < 190 ? fin(maj(t)) : "";
};
// début commun de deux mots de la même famille (tyran, tyrannie)
const parents = (a, b) => { const n = Math.min(a.length, b.length, 5); return a.slice(0, n) === b.slice(0, n) || a.includes(b) || b.includes(a); };

module.exports = ({ formes, norme, conflit, nbDe }) => {
  // trois lignes proches en niveau, différentes de la bonne et entre elles
  function autres(r, l, x, val, ok, max = 400) {
    const out = [], bon = val(x);
    for (let i = 0; i < max && out.length < 3 && l.length; i++) {
      const y = r.un(l), v = val(y);
      if (y !== x && v !== bon && !conflit(v, bon) && ok(y) && !out.some((z) => val(z) === v || conflit(val(z), v))) out.push(y);
    }
    return out;
  }
  const large = (d, t, n) => { for (let e = 2; e < 10; e++) { const l = pres(d, t, n, e); if (l.length >= 30) return l; } return pres(d, t, n, 10); };

  const T = {
    qcm(r, x) {
      const [, q, c, note, theme] = x, a = norme(c[0]), nb = nbDe(c[0]), t = theme && !norme(theme).split(" ").some((m) => m.length > 3 && c.some((y) => norme(y).split(" ").includes(m))) ? theme : "";
      const p = note ? fin(note) : `La bonne réponse est « ${c[0]} ».`;
      const court = a.split(" ").length <= 4 && a.length <= 26 && a.length > 1 && !/laquelle|lequel|parmi|de ces|…|^que |pourquoi|comment/i.test(q);
      return { q, c, k: q, theme: t, e: { court: p, detail: [`La bonne réponse est « ${c[0]} ».`, ...(note ? [p] : [])] }, libre: court && !(nb !== null && c.slice(1).some((y) => nbDe(y) === nb || parseFloat(y) === nb)) ? (nb !== null ? { nb } : { ok: formes(c[0], /^(Qui|De qui|Quel (acteur|chanteur|peintre|écrivain|auteur|joueur|réalisateur))/.test(q)), non: c.slice(1).map(norme) }) : undefined };
    },
    mots(r, x, d, n, libre) {
      const [, mot, def, champ, nature, ori] = x, m = norme(mot), inverse = libre || r() < 0.45, L = large(d, "mots", n), defs = new Set(norme(def).split(" ").filter((w) => w.length > 4));
      const ok = (y) => y[4] === nature && !parents(norme(y[1]), m) && norme(y[2]).split(" ").filter((w) => defs.has(w)).length < 2 && !norme(y[2]).split(" ").includes(m) && !defs.has(norme(y[1]));
      let l = autres(r, L.filter((y) => y[3] === champ && Math.abs(y[2].length - def.length) < 60), x, (y) => y[inverse ? 1 : 2], ok);
      if (l.length < 3) l = autres(r, L, x, (y) => y[inverse ? 1 : 2], ok);
      if (l.length < 3) return null;
      const dit = champ ? champ + ", " : "", o = origine(ori), p = `« ${maj(mot)} » (${NATURE[nature] || "mot"}) : ${def[0].toLowerCase() + fin(def).slice(1)}`;
      const e = { court: [p, o.length < 110 ? o : ""].filter(Boolean).join(" "), detail: [p, o].filter(Boolean), autres: l.map((y) => (inverse ? { c: y[1], t: fin(y[2]) } : { c: y[2], t: `C'est la définition de « ${y[1]} ».` })) };
      const q = inverse ? `${dit}${dit ? "quel" : "Quel"} ${nature === "n" ? "mot" : NATURE[nature]} correspond à cette définition : « ${def} » ?${libre ? ` (commence par « ${mot[0].toUpperCase()} », ${[...mot].length} lettres)` : ""}` : `${dit}${dit ? "que" : "Que"} ${nature === "n" && dit ? "désigne" : "signifie"} « ${mot} » ?`;
      return { q, c: (inverse ? [x, ...l].map((y) => y[1]) : [x, ...l].map((y) => y[2])), k: `mots:${d}:${mot}`, e, libre: { ok: [mot], non: l.map((y) => norme(y[1])) } };
    },
    front(r, x) {
      const [, p, v, non, km] = x, art = require("./explications.js").article, inv = v.length >= 3 && non.length && r() < 0.4;
      if (!inv && non.length < 3) return null;
      const c = inv ? [r.un(non), ...r.mix(v).slice(0, 3)] : [r.un(v), ...r.mix(non).slice(0, 3)], t = `${maj(art(p))} touche${/^les /.test(art(p)) ? "nt" : ""} ${v.length > 1 ? `${v.length} pays : ${v.slice(0, -1).join(", ")} et ${v.at(-1)}` : `un seul pays : ${v[0]}`}.`;
      return { q: inv ? `Lequel de ces pays n'a pas de frontière terrestre avec ${art(p)} ?` : `Lequel de ces pays a une frontière terrestre avec ${art(p)} ?`, c, k: `front:${inv ? 1 : 0}:${p}`, e: { court: t, detail: [t, ...(km ? [`Sa superficie est d'environ ${Math.round(km).toLocaleString("fr-FR")} km².`] : [])] } };
    },
    mondial(r, x, d, n) {
      const [, g, p, stade, an, score, tab] = x, art = require("./explications.js").article, gagne = r() < 0.6, L = B.sport.mondial, duel = [g, p];
      const l = []; for (let i = 0; i < 300 && l.length < 3; i++) { const y = r.un(L), z = r.un([y[1], y[2]]); if (Math.abs(y[4] - an) <= 24 && !duel.includes(z) && !l.includes(z) && !conflit(z, gagne ? g : p)) l.push(z); }
      const t = `En ${an}, ${art(g)} ${/^les /.test(art(g)) ? "ont" : "a"} battu ${art(p)} ${score.replace("-", " à ")}${tab ? `, puis ${tab.replace("-", " à ")} aux tirs au but` : ""} (${stade}).`;
      return { q: gagne ? `Coupe du monde de football ${an}, ${stade} : quelle équipe a battu ${art(p)} ?` : `Coupe du monde de football ${an}, ${stade} : quelle équipe a perdu contre ${art(g)} ?`, c: [gagne ? g : p, ...l], k: `mondial:${an}:${g}:${p}`, e: { court: t, detail: [t] }, libre: { ok: formes(gagne ? g : p), non: l.map(norme) } };
    },
    etoiles(r, x, d, n) {
      const [, e, co, b, mag] = x, l = autres(r, B.astro.etoiles, x, (y) => y[2], () => true), t = `${e} se trouve dans la constellation « ${co} ». Sa magnitude est de ${fr(mag)}.`;
      return { q: `Dans quelle constellation se trouve l'étoile ${e} ?`, c: [co, ...l.map((y) => y[2])], k: `etoile:${e}`, e: { court: t, detail: [t, `La magnitude mesure l'éclat vu depuis la Terre : plus le nombre est petit, plus l'étoile brille.${b ? ` Son autre nom utilise la lettre grecque ${b}.` : ""}`], autres: l.map((y) => ({ c: y[2], t: `On y trouve par exemple l'étoile ${y[1]}.` })) }, libre: { ok: formes(co), non: l.map((y) => norme(y[2])) } };
    },
    constel(r, x, d, n, libre) {
      const [, la, f] = x, inv = !libre && r() < 0.5, i = inv ? 1 : 2, l = autres(r, B.astro.constel, x, (y) => y[i], () => true), t = `« ${la} » est le nom latin de la constellation « ${f} ».`;
      return { q: inv ? `Quel est le nom latin de la constellation « ${f} » ?` : `Comment appelle-t-on en français la constellation « ${la} » ?`, c: [x[i], ...l.map((y) => y[i])], k: `constel:${la}`, e: { court: `${t} Les astronomes du monde entier utilisent les noms latins.`, detail: [t, "Les astronomes du monde entier utilisent les noms latins. Le ciel est partagé en 88 constellations officielles."], autres: l.map((y) => ({ c: y[i], t: `« ${y[1]} » correspond à « ${y[2]} ».` })) }, libre: { ok: formes(f), non: l.map((y) => norme(y[2])) } };
    },
    messier(r, x) {
      const [, m, type, nom, mag, ngc] = x, c = [type, ...r.mix(["un amas globulaire", "un amas ouvert d'étoiles", "une nébuleuse", "une nébuleuse planétaire", "une galaxie", "un reste de supernova"].filter((y) => y !== type && !(/nébuleuse/.test(y) && /nébuleuse|supernova/.test(type)) && !(/supernova/.test(y) && /nébuleuse/.test(type)))).slice(0, 3)];
      const t = `${m}${nom ? ` (« ${nom} »)` : ""} est ${type}${ngc ? `, aussi appelé ${ngc}` : ""}.`;
      return { q: `Dans le catalogue de Messier, quel type d'objet céleste est ${m}${nom && !norme(type).split(" ").some((w) => w.length > 4 && norme(nom).includes(w)) ? ` (« ${nom} »)` : ""} ?`, c, k: `messier:${m}`, e: { court: `${t} Charles Messier a dressé cette liste au XVIIIe siècle.`, detail: [t, "Charles Messier cherchait des comètes. Au XVIIIe siècle, il a dressé cette liste d'objets flous pour ne plus les confondre avec elles."] } };
    },
    oeuv(r, x, d, n) {
      const [, titre, a] = x, l = autres(r, large(d, "oeuv", n), x, (y) => y[2], (y) => y[1] !== titre), de = B[d].oeuv.filter((y) => y[2] === a && y[1] !== titre).slice(0, 3).map((y) => `« ${y[1]} »`), t = `« ${titre} » est de ${a}.`.replace(/ de ([AEIOUÉ])/, " d'$1");
      return { q: `Qui a écrit « ${titre} » ?`, c: [a, ...l.map((y) => y[2])], k: `oeuv:${titre}`, e: { court: t + (de.length ? ` Du même auteur : ${de.join(", ")}.` : ""), detail: [t], aussi: de.length ? [`Du même auteur : ${de.join(", ")}.`] : [], autres: l.map((y) => ({ c: y[2], t: `A écrit par exemple « ${y[1]} ».` })) }, libre: { ok: formes(a, true), non: l.map((y) => norme(y[2])) } };
    },
    cit(r, x, d, n) {
      const [, ph, a, titre, an] = x, l = autres(r, B[d].cit, x, (y) => y[2], (y) => Math.abs(y[4] - an) < 70), sur = !norme(titre).includes(norme(a).split(" ").at(-1));
      if (l.length < 3) return null;
      const t = `Cette phrase est de ${a}, dans « ${titre} »${an ? ` (${an})` : ""}.`.replace(/ de ([AEIOUÉ])/, " d'$1");
      return { q: `Qui a écrit cette phrase${sur && (n < 7 || r() < 0.5) ? `, tirée de « ${titre} »` : ""}${an ? ` (${an})` : ""} : « ${ph} » ?`, c: [a, ...l.map((y) => y[2])], k: `cit:${ph}`, e: { court: t, detail: [t], autres: l.map((y) => ({ c: y[2], t: `A écrit par exemple « ${y[3]} »${y[4] ? ` (${y[4]})` : ""}.` })) } };
    },
    expr(r, x, d, n) {
      const [, ex, sens] = x, inv = r() < 0.4, i = inv ? 1 : 2, m = new Set((norme(ex) + " " + norme(sens)).split(" ").filter((w) => w.length > 3)), l = autres(r, large(d, "expr", n), x, (y) => y[i], (y) => !(norme(y[1]) + " " + norme(y[2])).split(" ").some((w) => m.has(w)));
      if (l.length < 3) return null;
      return { q: inv ? `Quelle expression signifie « ${sens} » ?` : `Que signifie l'expression « ${ex} » ?`, c: [x[i], ...l.map((y) => y[i])], k: `expr:${ex}`, e: { court: `« ${maj(ex)} » : ${fin(sens[0].toLowerCase() + sens.slice(1))}`, detail: [`« ${maj(ex)} » : ${fin(sens[0].toLowerCase() + sens.slice(1))}`], autres: l.map((y) => (inv ? { c: y[1], t: fin(y[2]) } : { c: y[2], t: `C'est le sens de « ${y[1]} ».` })) } };
    },
    prov(r, x) {
      const [, p, mot, sens] = x, l = autres(r, B.lang.prov, x, (y) => y[2], () => true), t = p.replace("…", mot);
      return { q: `Complétez ce proverbe : « ${p} »`, c: [mot, ...l.map((y) => y[2])], k: `prov:${p}`, e: { court: `« ${fin(maj(t))} » ${fin(sens)}`, detail: [`« ${fin(maj(t))} »`, fin(sens)] }, libre: { ok: [mot], non: l.map((y) => norme(y[2])) } };
    },
    syn: (r, x, d, n) => sens(r, x, n, "syn", "un synonyme de", "veut dire à peu près la même chose que"),
    ant: (r, x, d, n) => sens(r, x, n, "ant", "le contraire de", "est le contraire de"),
    ety(r, x) {
      const [, mot, langue, o] = x, L = ["anglais", "italien", "arabe", "néerlandais", "allemand", "japonais", "espagnol", "portugais", "russe", "turc", "occitan"].filter((y) => y !== langue && !norme(o).includes(norme(y).slice(0, 5))), t = `Le mot « ${mot} » vient de cette langue : ${langue}.`;
      return L.length < 3 ? null : { q: `De quelle langue le mot « ${mot} » vient-il ?`, c: [langue, ...r.mix(L).slice(0, 3)], k: `ety:${mot}`, e: { court: origine(o) || t, detail: [t, origine(o)].filter(Boolean) }, libre: { ok: [langue], strict: true } };
    },
    plu(r, x) {
      const [, s, p] = x, c = [p]; for (const y of r.mix([s + "s", s + "x", s, s.replace(/ail$/, "aux"), s.replace(/al$/, "aux"), s.replace(/al$/, "als"), s.replace(/(eau|au|eu|ou)$/, "$1s"), s.replace(/(a|ai)l$/, "aus"), s + "es"])) if (c.length < 4 && !c.includes(y)) c.push(y);
      const m = /al$/.test(s) ? (/als$/.test(p) ? "La plupart des mots en -al font leur pluriel en -aux. Celui-ci fait exception." : "La plupart des mots en -al font leur pluriel en -aux.") : /ail$/.test(s) ? (/aux$/.test(p) ? "La plupart des mots en -ail prennent un simple s. Celui-ci fait exception, comme travail et vitrail." : "La plupart des mots en -ail prennent un simple s.") : /ou$/.test(s) && /x$/.test(p) ? "Sept mots en -ou prennent un x : bijou, caillou, chou, genou, hibou, joujou, pou." : /(eau|au|eu)$/.test(s) ? (/x$/.test(p) ? "Les mots en -eau, -au et -eu prennent un x, sauf quelques exceptions comme pneu, bleu et landau." : "Les mots en -au et -eu prennent d'habitude un x. Celui-ci fait exception.") : "C'est une forme à retenir.";
      return { q: `Quel est le pluriel de « ${s} » ?`, c, k: `plu:${s}`, e: { court: `On écrit « ${p} ». ${m}`, detail: [`On écrit « ${p} ».`, m] }, libre: { ok: [p], strict: true } };
    },
    homo(r, x) {
      const [, a, b] = x, l = autres(r, B.lang.homo, x, (y) => y[2], (y) => Math.abs(y[2].length - b.length) < 3 && y[1] !== a && y[1] !== b && y[2] !== a), t = `« ${a} » et « ${b} » se prononcent pareil.`;
      return l.length < 3 ? null : { q: `Quel mot se prononce exactement comme « ${a} » ?`, c: [b, ...l.map((y) => y[2])], k: `homo:${a}`, e: { court: `${t} On les appelle des homophones.`, detail: [t, "Deux mots qui se prononcent pareil mais s'écrivent autrement sont des homophones. C'est le sens de la phrase qui dit lequel écrire."] } };
    },
  };
  function sens(r, x, n, t, quoi, lien) {
    const [, mot, rep, nature, tous] = x, non = new Set([...tous, mot, rep].map(norme)), l = autres(r, large("lang", t, n), x, (y) => y[2], (y) => y[3] === nature && !non.has(norme(y[2])) && !y[4].some((z) => non.has(norme(z))) && !parents(norme(y[2]), norme(mot)) && !parents(norme(y[2]), norme(rep)));
    if (l.length < 3) return null;
    const p = `« ${maj(rep)} » ${lien} « ${mot} ».`, plus = tous.filter((y) => y !== rep && y.length < 20).slice(0, 4);
    return { q: `Quel mot est ${quoi} « ${mot} » ?`, c: [rep, ...l.map((y) => y[2])], k: `${t}:${mot}`, e: { court: p, detail: [p], aussi: plus.length ? [`On peut aussi dire : ${plus.join(", ")}.`] : [], autres: l.map((y) => ({ c: y[2], t: t === "syn" ? `Synonyme de « ${y[1]} ».` : `Contraire de « ${y[1]} ».` })) } };
  }

  const LIBRE = new Set(["qcm", "mots", "mondial", "etoiles", "constel", "oeuv", "prov", "ety", "plu"]);
  const POIDS = { cit: 25, oeuv: 30, front: 25, mondial: 20, etoiles: 25, constel: 12, messier: 12, expr: 45, prov: 10, syn: 30, ant: 25, ety: 22, plu: 8, homo: 12 };
  // sources possibles : [poids, fabrique]. Le vocabulaire complète les questions de culture sans les noyer.
  return (r, d, n, libre, ecart, deja) => {
    const out = [];
    for (const t in B[d] || {}) {
      if (t === "mots" || !T[t] || (libre && !LIBRE.has(t))) continue;
      const l = pres(d, t, n, ecart);
      if (l.length) out.push([t === "qcm" ? l.length : Math.min(l.length, POIDS[t]), () => fabrique(t, l)]);
    }
    const mots = pres(d, "mots", n, ecart), total = deja + out.reduce((a, x) => a + x[0], 0);
    if (mots.length) out.push([total * (d === "maths" ? 0.12 : d === "lang" ? 0.25 : 0.4), () => fabrique("mots", mots)]);
    const fabrique = (t, l) => T[t](r, r.un(l), d, n, libre);
    return out;
  };
};
module.exports.B = B;
