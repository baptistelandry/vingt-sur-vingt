# Fabrique banque/minibac/mots.json : réponses reconnues d'office au mini-bac. Voir SOURCES.md.
# Usage : python3 outils/minibac.py <mot-juste> <pays.json de mledoze/countries> <geonamescache/data> <faker/providers>
import sys, os, json, glob, re, ast, unicodedata, collections
MJ, PAYS, GEO, FAKER = sys.argv[1:5]
nu = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower().replace("œ", "oe").replace("æ", "ae")) if unicodedata.category(c) != "Mn")
latin = lambda s: 2 <= len(s) <= 28 and all(c in " -'’." or "LATIN" in unicodedata.name(c, "") for c in s)
L = collections.defaultdict(set)

# ---------- Wiktionnaire : le sens principal et le domaine disent la catégorie ----------
DEBUT = {
 "metier": r"(artisan|ouvrier|ouvriere|personne (dont (le|c.est le) metier|qui exerce le metier|specialisee)|professionnel|celui(, celle)?( ou celle)? (dont le metier|qui (vend|fabrique|enseigne|soigne|repare))|celle qui (vend|fabrique)|(petit |grand )?(marchand|commercant|fabricant|vendeur|medecin|technicien|ingenieur|employe|fonctionnaire|magistrat|musicien|chirurgien|cuisinier|eleveur|cultivateur|agriculteur|scientifique|enseignant))\b",
 "fruit": r"(petit |gros |grand )?(fruit|legume|agrume|tubercule comestible|bulbe comestible|racine comestible|graine comestible|(variete|sorte|cultivar) (de |d.)(petite? |grosse? )?(pomme|poire|prune|cerise|chou|courge|melon|orange|citron|raisin|salade|laitue|haricot|pois|navet|carotte|oignon|tomate|peche|abricot|figue|fraise|banane|radis|champignon|fruit|legume)|plante (potagere|legumiere|maraichere))\b",
 "sport": r"(sport|art martial|discipline (sportive|olympique|athletique)|jeu (de ballon|sportif)|epreuve (sportive|d.athletisme)|activite sportive|danse)\b",
 "anatomie": r"(os|muscle|organe|partie (du|de la|de l.|d.un) ?(corps|tete|visage|jambe|bras|main|pied|oeil|oreille|bouche|cou)|articulation|glande|nerf|artere|veine|tendon|ligament|cartilage|vertebre|doigt|orteil|viscere)\b",

 # catégories de niche
 "fromage": r"(fromage|(grand |petit )?vin|cepage)\b",
 "instrument": r"((petit |grand |ancien )?instrument (de musique|a (cordes|vent|percussion|clavier)|de percussion|musical)|(petite? |grande? |sorte de |type de |espece de )?(flute|guitare|luth|tambour|trompette|harpe|cithare|clarinette|violon|hautbois))\b",
 "legende": r"(dieu|deesse|divinite|creature (fantastique|imaginaire|legendaire|mythologique|fabuleuse|folklorique)|(animal|monstre|etre|oiseau|cheval|serpent|personnage|geant) (fantastique|imaginaire|legendaire|mythologique|fabuleux|mythique|surnaturel)|nymphe|titan|heros|genie|esprit (malfaisant|malin|de))\b",
 "plante": r"((petit |grand |bel )?(arbre|arbuste|arbrisseau|conifere|fleur)|plante (a fleurs|ornementale|herbacee|vivace|grimpante|aquatique|bulbeuse|annuelle|medicinale|aromatique|grasse|succulente)|genre de plantes|espece (d.arbre|de plante|d.arbuste)\w*)\b",
 "oiseau": r"((petit |grand |gros |espece (d.|de )(petit |grand |gros )?)?(oiseau|passereau|rapace|echassier|palmipede|poisson|gallinace|requin)|nom vernaculaire .{0,40}(oiseau|poisson)\w*)\b",
 "maladie": r"(maladie|infection|inflammation|affection|phobie|peur (panique|irraisonnee|maladive|pathologique|morbide|excessive)?|crainte (maladive|pathologique|morbide)|tumeur|cancer|syndrome|trouble|epidemie|intoxication|atrophie|paralysie)\b",
 "danse": r"(danse|style (de musique|musical)|genre (de musique|musical)|musique|courant musical)\b",
 "langue": r"(langue|monnaie|unite monetaire|dialecte|(ancienne |petite )?piece de monnaie|creole|idiome)\b",
}
NICHE = {"fromage", "instrument", "legende", "plante", "oiseau", "maladie", "danse", "langue"}
DOMAINE = {"anatomie": r"anatomie$", "sport": r"(sport|athletisme|gymnastique|arts martiaux)", "fruit": r"(fruit|legume)", "metier": r"metier"}
for f in sorted(glob.glob(MJ + "/data/dico/t-*.json")):
    for w in json.load(open(f, encoding="utf8"))["e"]:
        for l in w["l"]:
            if not l["n"].startswith("noun") or not latin(w["m"]): continue
            for rang, s in enumerate(l.get("s", [])[:3]):
                d, r = nu(s["d"]), [nu(x) for x in s.get("r", [])]
                for c in DEBUT:
                    # sens principal, ou sens suivant si le domaine le confirme
                    sur = c in DOMAINE and any(re.match(DOMAINE[c], x) for x in r)
                    if re.match(DEBUT[c], d) and (rang == 0 or sur) and (c != "anatomie" or sur) and (c in NICHE or not re.search(r"vegeta|fleur|insecte|poisson|oiseau|champignon veneneux|partisan|sportif |sportive qui", d)): L[c].add(w["m"])
            if w["m"] in L["metier"]:  # féminins des métiers
                L["metier"].update(x[0] for x in l.get("f", []) if len(x) > 1 and "féminin" in x[1] and latin(x[0]))

# ---------- pays et villes ----------
for p in json.load(open(PAYS, encoding="utf8")):
    L["lieu"].update([p["translations"]["fra"]["common"], p["name"]["common"]])
L["lieu"].update(["États-Unis", "USA", "Angleterre", "Écosse", "Pays de Galles", "Irlande du Nord", "Hollande", "Corée", "Congo", "Vatican", "Palestine", "Kosovo", "Tibet", "Birmanie", "Biélorussie", "Québec", "Londres", "Pékin", "Le Caire", "La Haye", "Émirats", "Grande-Bretagne", "UK", "RDC", "Tchéquie", "République tchèque"])
FR = {"FR", "BE", "CH", "CA", "LU", "MC", "MA", "DZ", "TN", "SN", "CI", "CM", "CD", "CG", "ML", "BF", "NE", "TG", "BJ", "GA", "GN", "MG", "HT", "RE", "GP", "MQ", "GF", "YT"}
for v in json.load(open(GEO + "/cities500.json", encoding="utf8")).values():
    n, pop = v["name"], v["population"]
    if pop >= 15000 or v["countrycode"] == "FR" and pop >= 1000 or v["countrycode"] in FR and pop >= 5000:
        if latin(n): L["lieu"].add(n)
        if pop >= 150000: L["lieu"].update(a for a in v["alternatenames"] if latin(a) and len(a) > 3 and not a.isupper())

# ---------- prénoms et métiers de Faker ----------
def chaines(chemin):
    for n in ast.walk(ast.parse(open(chemin, encoding="utf8").read())):
        if isinstance(n, (ast.Assign, ast.AnnAssign)):
            cible = n.targets[0] if isinstance(n, ast.Assign) else n.target
            if n.value is not None: yield getattr(cible, "id", ""), [x.value for x in ast.walk(n.value) if isinstance(x, ast.Constant) and isinstance(x.value, str)]
for pays in "fr_FR fr_BE fr_CA fr_CH fr_QC fr_DZ en_US en_GB es_ES it_IT pt_PT de_DE nl_NL pl_PL ro_RO sv_SE tr_TR ga_IE hr_HR en_IN ar_DZ tw_GH yo_NG".split():
    f = f"{FAKER}/person/{pays}/__init__.py"
    if os.path.exists(f):
        for nom, l in chaines(f):
            if "first_name" in nom: L["prenom"].update(x for x in l if latin(x) and x[0].isupper() and " " not in x)
for pays in ("fr_FR", "fr_CH", "fr_DZ"):
    f = f"{FAKER}/job/{pays}/__init__.py"
    if os.path.exists(f):
        for _, l in chaines(f):
            for x in l:
                x = re.sub(r"\s*\(.*?\)", "", x)
                if latin(x): L["metier"].add(x)

# ---------- compléments écrits pour ce jeu ----------
for f in glob.glob(os.path.join(os.path.dirname(__file__), "minibac-*.txt")):
    for ligne in open(f, encoding="utf8"):
        if ":" in ligne: c, l = ligne.split(":", 1); L[c.strip()].update(x.strip() for x in l.split(",") if x.strip())

d = os.path.join(os.path.dirname(__file__), "..", "banque", "minibac"); os.makedirs(d, exist_ok=True)
json.dump({c: sorted({x.lower() for x in l}) for c, l in sorted(L.items())}, open(d + "/mots.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
for c, l in L.items(): print(c, len(l))
