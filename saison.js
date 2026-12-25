// Ce qui fait revenir : défi du jour, classement de la semaine, ligues, série de jours,
// récompense quotidienne et face à face entre amis.
// Le défi est corrigé et chronométré ici : le navigateur ne reçoit la réponse qu'après avoir joué.
const Moteur = require("./questions/moteur.js"), Explique = require("./questions/explications.js");
const crypto = require("node:crypto");
const { NB, LIGUES, ligue, CADRES } = Moteur;

const SCHEMA = [
  `ALTER TABLE joueurs ADD COLUMN IF NOT EXISTS cadre INT NOT NULL DEFAULT 0`,
  `CREATE TABLE IF NOT EXISTS defi_jours (jour TEXT PRIMARY KEY, qs JSONB NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS defis (jour TEXT NOT NULL, joueur INT NOT NULL REFERENCES joueurs(id) ON DELETE CASCADE, rep JSONB NOT NULL DEFAULT '[]', pose BIGINT, score INT NOT NULL DEFAULT 0, bonnes INT NOT NULL DEFAULT 0, PRIMARY KEY (joueur, jour))`,
  `CREATE INDEX IF NOT EXISTS defis_jour ON defis (jour)`,
  `CREATE INDEX IF NOT EXISTS parties_id ON parties (id)`,
  `CREATE TABLE IF NOT EXISTS recompenses (joueur INT NOT NULL REFERENCES joueurs(id) ON DELETE CASCADE, jour TEXT NOT NULL, etoiles INT NOT NULL, PRIMARY KEY (joueur, jour))`,
  `CREATE TABLE IF NOT EXISTS cadres (joueur INT NOT NULL REFERENCES joueurs(id) ON DELETE CASCADE, cadre INT NOT NULL, prix INT NOT NULL, PRIMARY KEY (joueur, cadre))`,
];

/* ---------- jours, à l'heure de Paris ---------- */
const format = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });
const horloge = { t: () => Date.now() }; // remplacée dans les tests
const aujourdhui = () => format.format(horloge.t());
const decale = (jour, n) => new Date(Date.parse(jour + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const lundi = (jour) => decale(jour, -((new Date(jour + "T12:00:00Z").getUTCDay() + 6) % 7));
// jours d'affilée jusqu'à aujourd'hui, ou jusqu'à hier si l'on n'a pas encore joué
function serie(jours, auj) {
  const s = new Set(jours);
  let n = 0;
  for (let j = s.has(auj) ? auj : decale(auj, -1); s.has(j); j = decale(j, -1)) n++;
  return n;
}
const montant = (n) => 10 + 5 * (Math.min(7, Math.max(1, n)) - 1); // 10 étoiles le premier jour, 40 à partir du septième

/* ---------- questions du défi ---------- */
// deux questions par niveau, du plus simple au plus difficile, en variant les catégories
function fabrique() {
  const graine = crypto.randomBytes(12).toString("hex"), pris = {}, qs = [];
  for (let n = 1; n <= 10; n++) {
    const l = Moteur.manche(graine, n, {});
    for (let i = 0; i < 2; i++) {
      l.sort((a, b) => (pris[a.d] || 0) - (pris[b.d] || 0));
      const { s, e, fam, ...q } = l.shift();
      pris[q.d] = (pris[q.d] || 0) + 1;
      qs.push({ ...q, e: Explique({ ...q, s, e }) });
    }
  }
  return qs;
}
const cachee = ({ d, q, c, theme, fig, figs, duree }) => ({ d, q, c, theme, fig, figs, duree, libre: null });
const AVANCE = 400, RETARD = 2500; // temps de réseau offert, en millisecondes

const POINTS30 = "(SELECT coalesce(sum(z.score),0)::int FROM defis z WHERE z.joueur = j.id AND z.jour > $1)";

function creer({ q, refuse, limite, enLigne }) {
  const memoire = new Map();
  // enregistrées une fois pour toutes : une mise à jour du site ne change pas le défi en cours
  async function questions(jour) {
    if (memoire.has(jour)) return memoire.get(jour);
    let r = (await q("SELECT qs FROM defi_jours WHERE jour = $1", [jour]))[0];
    if (!r) {
      await q("INSERT INTO defi_jours VALUES ($1, $2) ON CONFLICT DO NOTHING", [jour, JSON.stringify(fabrique())]);
      r = (await q("SELECT qs FROM defi_jours WHERE jour = $1", [jour]))[0];
      await q("DELETE FROM defi_jours WHERE jour < $1", [decale(jour, -40)]);
    }
    memoire.set(jour, r.qs);
    if (memoire.size > 3) memoire.delete(memoire.keys().next().value);
    return r.qs;
  }
  const ligne = async (moi, jour) => (await q("SELECT rep, pose, score, bonnes FROM defis WHERE joueur = $1 AND jour = $2", [moi.id, jour]))[0];
  // enregistre la réponse numéro i ; sans effet si elle l'est déjà
  async function note(moi, jour, qs, i, c, t) {
    const rep = [c, Math.round(t * 1000) / 1000], ok = Moteur.juste(qs[i], rep), pts = Moteur.points(qs[i], rep);
    const r = (await q(`UPDATE defis SET rep = rep || $4::jsonb, pose = NULL, score = score + $5, bonnes = bonnes + $6 WHERE joueur = $1 AND jour = $2 AND jsonb_array_length(rep) = $3 RETURNING rep, score, bonnes`, [moi.id, jour, i, JSON.stringify([rep]), pts, ok ? 1 : 0]))[0];
    if (r && r.rep.length === NB) {
      // le défi compte comme une manche dans les statistiques et la série
      const dom = {};
      qs.forEach((x, k) => { const d = (dom[x.d] ||= [0, 0]); d[0] += Moteur.juste(x, r.rep[k]) ? 1 : 0; d[1]++; });
      await q("INSERT INTO parties (id, joueur, niveau, libre, nb, gagne, score, bonnes, domaines, bareme) VALUES ($1,$2,0,false,1,false,$3,$4,$5,3) ON CONFLICT DO NOTHING", ["defi-" + jour, moi.id, r.score, r.bonnes, JSON.stringify(dom)]);
    }
    return r;
  }
  const jours = async (moi) => (await q("SELECT DISTINCT (le AT TIME ZONE 'Europe/Paris')::date::text j FROM parties WHERE joueur = $1 AND le > now() - interval '800 days'", [moi.id])).map((x) => x.j);
  const solde = `((SELECT coalesce(sum(etoiles),0) FROM recompenses WHERE joueur = $1) - (SELECT coalesce(sum(prix),0) FROM cadres WHERE joueur = $1))`;
  // un défi commencé avant minuit peut être terminé le lendemain
  async function jourDe(moi, b) {
    const auj = aujourdhui(), hier = decale(auj, -1);
    return b.jour === hier && (await ligne(moi, hier)) ? hier : auj;
  }

  return {
    // résumé affiché sur l'accueil
    async jour(moi) {
      const auj = aujourdhui(), [l, d, prise, [{ n: etoiles }], [{ n: points }]] = await Promise.all([jours(moi), ligne(moi, auj), q("SELECT etoiles FROM recompenses WHERE joueur = $1 AND jour = $2", [moi.id, auj]), q(`SELECT ${solde}::int n`, [moi.id]), q("SELECT coalesce(sum(score),0)::int n FROM defis WHERE joueur = $1 AND jour > $2", [moi.id, decale(auj, -30)])]);
      const n = serie(l, auj), joue = l.includes(auj), i = d?.rep.length || 0;
      return { serie: n, joue, defi: { i, fini: i === NB, score: d?.score || 0, bonnes: d?.bonnes || 0 }, recompense: { prise: !!prise[0], etoiles: prise[0]?.etoiles || montant(joue ? n : n + 1) }, etoiles, ligue: { i: ligue(points), points } };
    },
    // ouvre le défi, le reprend ou passe à la question suivante
    async defi(moi, b) {
      limite("defi:" + moi.id, 300, 60);
      const jour = await jourDe(moi, b), qs = await questions(jour);
      await q("INSERT INTO defis (jour, joueur) VALUES ($1, $2) ON CONFLICT DO NOTHING", [jour, moi.id]);
      let d = await ligne(moi, jour);
      // page fermée pendant une question : son temps est passé
      if (d.pose && horloge.t() - Number(d.pose) > qs[d.rep.length].duree * 1000 + RETARD) { await note(moi, jour, qs, d.rep.length, -1, 1); d = await ligne(moi, jour); }
      const i = d.rep.length, fini = i === NB;
      if (!fini && !d.pose) d.pose = (await q("UPDATE defis SET pose = coalesce(pose, $3) WHERE joueur = $1 AND jour = $2 RETURNING pose", [moi.id, jour, horloge.t()]))[0].pose;
      return { jour, i, fini, rep: d.rep, qs: qs.slice(0, i), question: fini ? null : cachee(qs[i]), ecoule: fini ? 0 : Math.max(0, horloge.t() - Number(d.pose)) };
    },
    async defiRepond(moi, b) {
      const jour = await jourDe(moi, b), qs = await questions(jour), d = await ligne(moi, jour), i = b.i;
      if (!d || !Number.isInteger(i) || i < 0 || i >= NB) refuse(400, "Réponse invalide.");
      // réponse déjà reçue (connexion coupée au mauvais moment) : on renvoie la correction
      if (i < d.rep.length) return { question: qs[i], rep: d.rep[i] };
      if (i > d.rep.length || !d.pose) refuse(409, "Cette question n'est pas ouverte.");
      const passe = horloge.t() - Number(d.pose), duree = qs[i].duree * 1000, tard = passe > duree + RETARD;
      const c = !tard && Number.isInteger(b.c) && b.c >= 0 && b.c < 4 ? b.c : -1;
      await note(moi, jour, qs, i, c, Math.min(1, Math.max(0, passe - AVANCE) / duree));
      return { question: qs[i], rep: (await ligne(moi, jour)).rep[i] };
    },
    async recompense(moi) {
      const auj = aujourdhui(), l = await jours(moi);
      if (!l.includes(auj)) refuse(400, "Terminez d'abord une manche aujourd'hui.");
      const r = await q("INSERT INTO recompenses VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING etoiles", [moi.id, auj, montant(serie(l, auj))]);
      if (!r[0]) refuse(400, "Récompense déjà reçue. Revenez demain.");
      return { etoiles: r[0].etoiles };
    },
    async contours(moi) {
      const [{ n }] = await q(`SELECT ${solde}::int n`, [moi.id]);
      return { etoiles: n, choisi: moi.cadre, acquis: [0, ...(await q("SELECT cadre FROM cadres WHERE joueur = $1", [moi.id])).map((x) => x.cadre)] };
    },
    // choisit un contour, et l'achète si besoin
    async contour(moi, b) {
      const i = b.i;
      if (!Number.isInteger(i) || !CADRES[i]) refuse(400, "Contour inconnu.");
      if (i && !(await q("SELECT 1 FROM cadres WHERE joueur = $1 AND cadre = $2", [moi.id, i]))[0]) {
        const r = await q(`INSERT INTO cadres SELECT $1::int, $2::int, $3::int WHERE ${solde} >= $3::int ON CONFLICT DO NOTHING RETURNING cadre`, [moi.id, i, CADRES[i][1]]);
        if (!r[0]) refuse(400, "Vous n'avez pas encore assez d'étoiles.");
      }
      await q("UPDATE joueurs SET cadre = $2 WHERE id = $1", [moi.id, i]);
      return {};
    },
    // face à face avec chaque ami : manches jouées ensemble et points de défi de la semaine
    async rivaux(moi) {
      const l = lundi(aujourdhui());
      const amis = await q(`SELECT j.id, j.pseudo, j.couleur, j.cadre, (SELECT f.id FROM photos f WHERE f.joueur = j.id) photo, (SELECT coalesce(sum(d.score),0)::int FROM defis d WHERE d.joueur = j.id AND d.jour >= $2) semaine,
          count(b.id) FILTER (WHERE a.score > b.score)::int gagnes, count(b.id) FILTER (WHERE a.score < b.score)::int perdus, count(b.id) FILTER (WHERE a.score = b.score)::int nuls
        FROM amis m JOIN joueurs j ON j.id = CASE WHEN m.de = $1 THEN m.vers ELSE m.de END
        LEFT JOIN parties a ON a.joueur = $1 AND a.nb > 1 LEFT JOIN parties b ON b.joueur = j.id AND b.id = a.id AND b.nb = a.nb
        WHERE m.accepte AND (m.de = $1 OR m.vers = $1) GROUP BY j.id ORDER BY count(b.id) DESC, j.cle`, [moi.id, l]);
      const [{ n }] = await q("SELECT coalesce(sum(score),0)::int n FROM defis WHERE joueur = $1 AND jour >= $2", [moi.id, l]);
      return { semaine: n, amis: amis.map((a) => ({ ...a, enLigne: enLigne(a.id) })) };
    },
  };
}

function publics({ q }) {
  return {
    // points de défi gagnés depuis lundi ; sans photo, car la page est publique
    async classement(moi) {
      const auj = aujourdhui(), l = lundi(auj);
      const rangs = `SELECT joueur, sum(score)::int score, count(*)::int jours, rank() OVER (ORDER BY sum(score) DESC)::int rang, count(*) OVER ()::int nb FROM defis WHERE jour >= $2 AND jour < $3 GROUP BY joueur HAVING sum(score) > 0`;
      const lit = (fin, p) => q(`SELECT j.id, j.pseudo, j.couleur, j.cadre, r.score, r.jours, r.rang, r.nb, ${POINTS30} points30 FROM (${rangs}) r JOIN joueurs j ON j.id = r.joueur ${fin}`, p);
      const base = [decale(auj, -30), l, decale(l, 7)], propre = ({ id, points30, nb, ...x }) => ({ ...x, ligue: ligue(points30), moi: id === moi?.id });
      const [tete, je, avant] = await Promise.all([lit("ORDER BY r.rang, j.cle LIMIT 50", base), moi ? lit("WHERE j.id = $4", [...base, moi.id]) : [], lit("ORDER BY r.rang, j.cle LIMIT 3", [base[0], decale(l, -7), l])]);
      return { du: l, au: decale(l, 6), nb: tete[0]?.nb || 0, tete: tete.map(propre), je: je[0] ? propre(je[0]) : null, avant: avant.map(propre) };
    },
  };
}
module.exports = { SCHEMA, creer, publics, horloge, serie, lundi, decale, montant, LIGUES };
