// Comptes, amis et statistiques. Fonctionne avec PostgreSQL (DATABASE_URL).
const crypto = require("node:crypto"), { promisify } = require("node:util");
const Moteur = require("./questions/moteur.js");
const saison = require("./saison.js");
const scrypt = promisify(crypto.scrypt);

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS joueurs (id SERIAL PRIMARY KEY, pseudo TEXT NOT NULL, cle TEXT NOT NULL UNIQUE, mdp TEXT NOT NULL, couleur INT NOT NULL DEFAULT 0, cree TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS sessions (jeton TEXT PRIMARY KEY, joueur INT NOT NULL REFERENCES joueurs(id) ON DELETE CASCADE, expire TIMESTAMPTZ NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS amis (de INT NOT NULL REFERENCES joueurs(id) ON DELETE CASCADE, vers INT NOT NULL REFERENCES joueurs(id) ON DELETE CASCADE, accepte BOOLEAN NOT NULL DEFAULT false, PRIMARY KEY (de, vers))`,
  `CREATE TABLE IF NOT EXISTS parties (id TEXT NOT NULL, joueur INT NOT NULL REFERENCES joueurs(id) ON DELETE CASCADE, le TIMESTAMPTZ NOT NULL DEFAULT now(), niveau INT NOT NULL, libre BOOLEAN NOT NULL, nb INT NOT NULL, gagne BOOLEAN NOT NULL, score INT NOT NULL, bonnes INT NOT NULL, domaines JSONB NOT NULL, PRIMARY KEY (joueur, id))`,
  `CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, joueur INT NOT NULL UNIQUE REFERENCES joueurs(id) ON DELETE CASCADE, img TEXT NOT NULL)`,
  // barème 2 : 0 à 100 points par question ; les scores d'avant (sur 150) sont convertis une seule fois
  `ALTER TABLE parties ADD COLUMN IF NOT EXISTS bareme INT NOT NULL DEFAULT 1`,
  `UPDATE parties SET score = round(score * 2 / 3.0), bareme = 2 WHERE bareme = 1`,
  // barème 3 : la vitesse compte dès la première seconde. Les anciens scores restent, mais ne sont plus des records.
  ...saison.SCHEMA,
];
const JOURS = 60, MAX_AMIS = 200;
class Erreur extends Error { constructor(code, texte) { super(texte); this.code = code; } }
const refuse = (code, texte) => { throw new Erreur(code, texte); };
// photo : un vrai JPEG, petit et de taille raisonnable
function jpegValide(b) {
  if (b.length < 200 || b.length > 80000 || b.readUInt16BE(0) !== 0xffd8 || b.readUInt16BE(b.length - 2) !== 0xffd9) return false;
  for (let i = 2; i + 9 < b.length && b[i] === 0xff;) {
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xc2) { const h = b.readUInt16BE(i + 5), l = b.readUInt16BE(i + 7); return h > 0 && l > 0 && h <= 512 && l <= 512; }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return false;
}
const cleDe = (p) => p.normalize("NFKC").toLowerCase();
const hache = (j) => crypto.createHash("sha256").update(j).digest("hex");

// limite les essais : clé -> instants récents
const essais = new Map();
function limite(cle, max, minutes) {
  const t = Date.now(), l = (essais.get(cle) || []).filter((x) => x > t - minutes * 60000);
  if (l.length >= max) refuse(429, "Trop d'essais. Réessayez dans quelques minutes.");
  l.push(t); essais.set(cle, l);
  if (essais.size > 20000) essais.delete(essais.keys().next().value);
}

async function hacheMdp(mdp, sel = crypto.randomBytes(16)) { return `${sel.toString("hex")}:${(await scrypt(mdp, sel, 32)).toString("hex")}`; }
async function verifie(mdp, stocke) {
  const [sel, h] = stocke.split(":"), t = await scrypt(mdp, Buffer.from(sel, "hex"), 32);
  return crypto.timingSafeEqual(t, Buffer.from(h, "hex"));
}

function creer(db, { enLigne = () => false, previens = () => false } = {}) {
  let pret = null;
  const init = () => (pret ||= (async () => { for (const s of SCHEMA) await db.query(s); await db.query("DELETE FROM sessions WHERE expire < now()"); })().catch((e) => { pret = null; throw e; }));
  const q = async (s, p) => { await init(); return (await db.query(s, p)).rows; };

  const lien = `((de = $1 AND vers = $2) OR (de = $2 AND vers = $1))`;
  const texte = (x, nom, min, max) => { if (typeof x !== "string" || x.length < min || x.length > max) refuse(400, `${nom} : entre ${min} et ${max} caractères.`); return x; };
  const entier = (x) => { const n = Number(x); if (!Number.isInteger(n) || n < 1 || n > 2 ** 31 - 1) refuse(400, "Demande invalide."); return n; };

  async function ouvre(joueur) {
    const jeton = crypto.randomBytes(32).toString("base64url");
    await q(`INSERT INTO sessions VALUES ($1, $2, now() + interval '${JOURS} days')`, [hache(jeton), joueur]);
    return jeton;
  }
  const qui = async (jeton) => (jeton ? (await q("SELECT j.id, j.pseudo, j.couleur, j.cadre, f.id photo FROM sessions s JOIN joueurs j ON j.id = s.joueur LEFT JOIN photos f ON f.joueur = j.id WHERE s.jeton = $1 AND s.expire > now()", [hache(jeton)]))[0] || null : null);

  const public_ = {
    async inscription(b, ip) {
      const pseudo = texte(typeof b.pseudo === "string" ? b.pseudo.trim() : b.pseudo, "Pseudo", 3, 14);
      if (!/^[\p{L}\p{N}_-]+$/u.test(pseudo)) refuse(400, "Pseudo : lettres, chiffres, tiret et _ seulement.");
      texte(b.mdp, "Mot de passe", 8, 100);
      limite("ins:" + ip, 8, 60);
      const couleur = Math.min(5, Math.max(0, b.couleur | 0));
      const r = await q("INSERT INTO joueurs (pseudo, cle, mdp, couleur) VALUES ($1, $2, $3, $4) ON CONFLICT (cle) DO NOTHING RETURNING id", [pseudo, cleDe(pseudo), await hacheMdp(b.mdp), couleur]);
      if (!r[0]) refuse(409, "Ce pseudo est déjà pris.");
      return { jeton: await ouvre(r[0].id) };
    },
    async connexion(b, ip) {
      const pseudo = texte(b.pseudo, "Pseudo", 1, 40).trim(); texte(b.mdp, "Mot de passe", 1, 100);
      limite("ip:" + ip, 30, 15); limite("co:" + cleDe(pseudo), 10, 15);
      const j = (await q("SELECT id, mdp FROM joueurs WHERE cle = $1", [cleDe(pseudo)]))[0];
      // même temps de calcul que le pseudo existe ou non
      const ok = await verifie(b.mdp, j?.mdp || "00".repeat(16) + ":" + "00".repeat(32));
      if (!j || !ok) refuse(401, "Pseudo ou mot de passe incorrect.");
      return { jeton: await ouvre(j.id) };
    },
  };
  const prive = {
    async deconnexion(moi, b, jeton) { await q("DELETE FROM sessions WHERE jeton = $1", [hache(jeton)]); return { jeton: "" }; },
    async suppression(moi, b) {
      limite("sup:" + moi.id, 5, 15);
      const j = (await q("SELECT mdp FROM joueurs WHERE id = $1", [moi.id]))[0];
      if (!(await verifie(texte(b.mdp, "Mot de passe", 1, 100), j.mdp))) refuse(401, "Mot de passe incorrect.");
      await q("DELETE FROM joueurs WHERE id = $1", [moi.id]);
      return { jeton: "" };
    },
    async couleur(moi, b) { await q("UPDATE joueurs SET couleur = $2 WHERE id = $1", [moi.id, Math.min(5, Math.max(0, b.couleur | 0))]); return {}; },
    async photo(moi, b) {
      limite("pho:" + moi.id, 20, 60);
      vuesPhotos.delete(moi.photo);
      if (b.img === null) { await q("DELETE FROM photos WHERE joueur = $1", [moi.id]); return { photo: null }; }
      const img = typeof b.img === "string" && b.img.length < 110000 && /^[A-Za-z0-9+/]+=*$/.test(b.img) ? Buffer.from(b.img, "base64") : Buffer.alloc(0);
      if (!jpegValide(img)) refuse(400, "Cette image ne peut pas être utilisée. Essayez-en une autre.");
      const id = crypto.randomBytes(15).toString("base64url");
      await q("INSERT INTO photos (id, joueur, img) VALUES ($1, $2, $3) ON CONFLICT (joueur) DO UPDATE SET id = excluded.id, img = excluded.img", [id, moi.id, img.toString("base64")]);
      return { photo: id };
    },
    async profil(moi) {
      const [tot] = await q("SELECT count(*)::int parties, count(*) FILTER (WHERE nb > 1)::int duels, count(*) FILTER (WHERE gagne)::int victoires, coalesce(sum(bonnes),0)::int bonnes, coalesce(max(score) FILTER (WHERE bareme = 3 AND niveau > 0),0)::int record FROM parties WHERE joueur = $1", [moi.id]);
      const dom = await q("SELECT d.key d, sum((d.value->>0)::int)::int ok, sum((d.value->>1)::int)::int total FROM parties, jsonb_each(domaines) d WHERE joueur = $1 GROUP BY d.key", [moi.id]);
      const records = await q("SELECT niveau, max(score)::int score FROM parties WHERE joueur = $1 AND bareme = 3 AND niveau > 0 GROUP BY niveau ORDER BY niveau", [moi.id]);
      const dernieres = await q("SELECT le, niveau, libre, nb, gagne, score, bonnes FROM parties WHERE joueur = $1 ORDER BY le DESC LIMIT 10", [moi.id]);
      const amis = await q(`SELECT j.id, j.pseudo, j.couleur, j.cadre, (SELECT f.id FROM photos f WHERE f.joueur = j.id) photo, (SELECT count(*)::int FROM parties p WHERE p.joueur = j.id) parties, (SELECT count(*) FILTER (WHERE gagne)::int FROM parties p WHERE p.joueur = j.id) victoires, (SELECT coalesce(max(score),0)::int FROM parties p WHERE p.joueur = j.id AND bareme = 3 AND niveau > 0) record
        FROM amis a JOIN joueurs j ON j.id = CASE WHEN a.de = $1 THEN a.vers ELSE a.de END WHERE a.accepte AND (a.de = $1 OR a.vers = $1) ORDER BY j.cle`, [moi.id]);
      const recues = await q("SELECT j.id, j.pseudo, j.couleur, (SELECT f.id FROM photos f WHERE f.joueur = j.id) photo FROM amis a JOIN joueurs j ON j.id = a.de WHERE a.vers = $1 AND NOT a.accepte ORDER BY j.cle", [moi.id]);
      const envoyees = await q("SELECT j.id, j.pseudo, j.couleur, (SELECT f.id FROM photos f WHERE f.joueur = j.id) photo FROM amis a JOIN joueurs j ON j.id = a.vers WHERE a.de = $1 AND NOT a.accepte ORDER BY j.cle", [moi.id]);
      return { ...tot, domaines: dom, records, dernieres, amis: amis.map((a) => ({ ...a, enLigne: enLigne(a.id) })), recues, envoyees };
    },
    async ami(moi, b) {
      limite("ami:" + moi.id, 30, 60);
      const j = (await q("SELECT id, pseudo FROM joueurs WHERE cle = $1", [cleDe(texte(b.pseudo, "Pseudo", 1, 40).trim())]))[0];
      if (!j) refuse(404, "Aucun joueur avec ce pseudo.");
      if (j.id === moi.id) refuse(400, "C'est votre propre pseudo.");
      const [{ n }] = await q("SELECT count(*)::int n FROM amis WHERE de = $1 OR vers = $1", [moi.id]);
      if (n >= MAX_AMIS) refuse(400, "Votre liste d'amis est pleine.");
      const deja = (await q(`SELECT de, accepte FROM amis WHERE ${lien}`, [moi.id, j.id]))[0];
      if (deja?.accepte) refuse(400, `${j.pseudo} est déjà votre ami.`);
      if (deja && deja.de === moi.id) refuse(400, "Demande déjà envoyée.");
      // l'autre avait déjà demandé : on accepte directement
      if (deja) { await q("UPDATE amis SET accepte = true WHERE de = $1 AND vers = $2", [j.id, moi.id]); previens(j.id, { t: "amis" }); return { message: `${j.pseudo} est maintenant votre ami.` }; }
      await q("INSERT INTO amis (de, vers) VALUES ($1, $2) ON CONFLICT DO NOTHING", [moi.id, j.id]);
      previens(j.id, { t: "amis", de: moi.pseudo });
      return { message: `Demande envoyée à ${j.pseudo}.` };
    },
    async accepter(moi, b) {
      const r = await q("UPDATE amis SET accepte = true WHERE de = $1 AND vers = $2 AND NOT accepte RETURNING de", [entier(b.id), moi.id]);
      if (!r[0]) refuse(404, "Cette demande n'existe plus.");
      previens(r[0].de, { t: "amis" });
      return {};
    },
    async retirer(moi, b) { await q(`DELETE FROM amis WHERE ${lien}`, [moi.id, entier(b.id)]); return {}; },
    async inviter(moi, b) {
      limite("inv:" + moi.id, 30, 10);
      const id = entier(b.id);
      if (!/^[A-Z]{4,5}$/.test(b.code)) refuse(400, "Code invalide.");
      if (!(await q(`SELECT 1 FROM amis WHERE accepte AND ${lien}`, [moi.id, id]))[0]) refuse(403, "Vous ne pouvez inviter que vos amis.");
      if (!previens(id, { t: "invite", de: moi.pseudo, code: b.code })) refuse(409, "Cet ami n'est plus en ligne.");
      return {};
    },
    // le score est recalculé ici : le navigateur n'envoie que les réponses
    async partie(moi, b) {
      limite("par:" + moi.id, 60, 60);
      const niveau = entier(b.niveau), nb = entier(b.nb);
      if (typeof b.id !== "string" || !/^[a-z0-9]{4,20}$/.test(b.id) || typeof b.graine !== "string" || b.graine.length > 40 || niveau > 10 || nb > 100 || !Array.isArray(b.rep) || b.rep.length !== Moteur.NB) refuse(400, "Partie invalide.");
      const rep = b.rep.map((r) => (Array.isArray(r) ? [typeof r[0] === "string" ? r[0].slice(0, 60) : r[0], Math.min(1, Math.max(0, +r[1] || 0))] : [-1, 1]));
      const m = Moteur.manche(b.graine, niveau, b.opts), dom = {};
      let score = 0, bonnes = 0;
      m.forEach((x, i) => { const ok = Moteur.juste(x, rep[i]); score += Moteur.points(x, rep[i]); bonnes += ok; if (x.d === "blague") return; const d = (dom[x.d] ||= [0, 0]); d[0] += ok; d[1]++; });
      await q("INSERT INTO parties (id, joueur, niveau, libre, nb, gagne, score, bonnes, domaines, bareme) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,3) ON CONFLICT DO NOTHING", [b.id, moi.id, niveau, Moteur.options(b.opts).libre, nb, nb > 1 && b.gagne === true && score > 0, score, bonnes, JSON.stringify(dom)]);
      return { score, bonnes };
    },
  };
  Object.assign(prive, saison.creer({ q, refuse, limite, enLigne }));
  const { classement } = saison.publics({ q });
  // les dernières photos servies restent en mémoire
  const vuesPhotos = new Map();
  async function photo(id) {
    if (vuesPhotos.has(id)) return vuesPhotos.get(id);
    const r = (await q("SELECT img FROM photos WHERE id = $1", [id]))[0];
    if (!r) return null;
    const img = Buffer.from(r.img, "base64");
    vuesPhotos.set(id, img);
    if (vuesPhotos.size > 200) vuesPhotos.delete(vuesPhotos.keys().next().value);
    return img;
  }
  return { qui, photo, async appel(nom, corps, jeton, ip) {
    if (Object.hasOwn(public_, nom)) return public_[nom](corps, ip);
    if (nom === "classement") return classement(await qui(jeton)); // visible sans compte
    if (!Object.hasOwn(prive, nom)) refuse(404, "Introuvable.");
    const moi = await qui(jeton);
    if (!moi) refuse(401, "Connectez-vous d'abord.");
    return prive[nom](moi, corps, jeton);
  } };
}
module.exports = { creer, Erreur, JOURS };
