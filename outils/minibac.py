# Fabrique banque/minibac/mots.json : réponses reconnues d'office au mini-bac. Voir SOURCES.md.
# Usage : python3 outils/minibac.py <mot-juste> <pays.json de mledoze/countries> <geonamescache/data> <faker/providers>
import sys, os, json, glob, re, ast, unicodedata, collections
MJ, PAYS, GEO, FAKER = sys.argv[1:5]
nu = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower().replace("œ", "oe").replace("æ", "ae")) if unicodedata.category(c) != "Mn")
latin = lambda s: 2 <= len(s) <= 28 and all(c in " -'’." or "LATIN" in unicodedata.name(c, "") for c in s)
L = collections.defaultdict(set)
VRAIS = set() # noms communs français : deux vrais mots ne sont jamais la faute l'un de l'autre

# ---------- Wiktionnaire : le sens principal et le domaine disent la catégorie ----------
DEBUT = {
 "metier": r"(artisan|ouvrier|ouvriere|personne (dont (le|c.est le) metier|qui exerce le metier|specialisee)|professionnel|celui(, celle)?( ou celle)? (dont le metier|qui (vend|fabrique|enseigne|soigne|repare))|celle qui (vend|fabrique)|(petit |grand )?(marchand|commercant|fabricant|vendeur|medecin|technicien|ingenieur|employe|fonctionnaire|magistrat|musicien|chirurgien|cuisinier|eleveur|cultivateur|agriculteur|scientifique|enseignant))\b",
 "fruit": r"(petit |gros |grand )?(fruit|legume|agrume|tubercule comestible|bulbe comestible|racine comestible|graine comestible|(variete|sorte|cultivar) (de |d.)(petite? |grosse? )?(pomme|poire|prune|cerise|chou|courge|melon|orange|citron|raisin|salade|laitue|haricot|pois|navet|carotte|oignon|tomate|peche|abricot|figue|fraise|banane|radis|champignon|fruit|legume)|plante (potagere|legumiere|maraichere))\b",
 "sport": r"(sport|art martial|discipline (sportive|olympique|athletique)|jeu (de ballon|sportif)|epreuve (sportive|d.athletisme)|activite sportive|danse)\b",
 "anatomie": r"(os|muscle|organe|partie (du|de la|de l.|d.un) ?(corps|tete|visage|jambe|bras|main|pied|oeil|oreille|bouche|cou)|articulation|glande|nerf|artere|veine|tendon|ligament|cartilage|vertebre|doigt|orteil|viscere)\b",
 "animal": r"((tres |assez )?(petit|grand|gros|grande|petite|grosse|jeune|bel|beau) )?((espece|genre|race|variete|sorte|nom vernaculaire|nom vulgaire|nom courant|famille) (de |d.)?(certains? |plusieurs )?(la |l.)?((petite?s?|grande?s?|gros) )?)?(mammiferes?|oiseaux?|poissons?|insectes?|reptiles?|amphibiens?|batraciens?|crustaces?|mollusques?|arachnides?|araignees?|serpents?|singes?|rongeurs?|carnivores?|felins?|canides?|cetaces?|papillons?|coleopteres?|coquillages?|animal|animaux|primates?|marsupiaux?|marsupial|antilopes?|cervides?|chiens?|chats?|chevaux|cheval|rapaces?|passereaux?|passereau|palmipedes?|echassiers?|lezards?|tortues?|grenouilles?|requins?|vache|taureau|mouton|brebis|chevre|canards?|dinosaures?|ruminants?|bovin|bovides?|equides?|gasteropodes?|cephalopodes?|perroquets?|mouches?|fourmis?|chauve-souris|ours|baleines?|dauphins?|phoques?|femelle d|male d|petit de la|petit du|femelle adulte)\b",
}
DOMAINE = {"animal": r"(zoologie|ornithologie|ichtyologie|entomologie|mammifere|oiseau|poisson|insecte|anima|reptile|elevage)", "anatomie": r"anatomie$", "sport": r"(sport|athletisme|gymnastique|arts martiaux)", "fruit": r"(fruit|legume)", "metier": r"metier"}
for f in sorted(glob.glob(MJ + "/data/dico/t-*.json")):
    for w in json.load(open(f, encoding="utf8"))["e"]:
        for l in w["l"]:
            if not l["n"].startswith("noun") or not latin(w["m"]): continue
            if re.fullmatch("[a-z]{4,}", nu(w["m"])) and w["m"][0].islower(): VRAIS.add(nu(w["m"]))
            for rang, s in enumerate(l.get("s", [])[:3]):
                d, r = nu(s["d"]), [nu(x) for x in s.get("r", [])]
                for c in DEBUT:
                    # sens principal, ou sens suivant si le domaine le confirme
                    sur = c in DOMAINE and any(re.match(DOMAINE[c], x) for x in r)
                    if c == "animal" and (w["m"][0].isupper() or re.match("anima|besti|bete", nu(w["m"]))): continue
                    if re.match(DEBUT[c], d) and (rang == 0 or sur and c != "animal") and (c != "anatomie" or sur) and (c == "animal" or not re.search(r"vegeta|fleur|insecte|poisson|oiseau|champignon veneneux|partisan|sportif |sportive qui", d)): L[c].add(w["m"])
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
for f in [os.path.join(os.path.dirname(__file__), "minibac-complements.txt")]:
    for ligne in open(f, encoding="utf8"):
        if ":" in ligne: c, l = ligne.split(":", 1); L[c.strip()].update(x.strip() for x in l.split(",") if x.strip())

# ---------- relecture : outils/minibac-tri.txt ----------
def trie(L, chemin):
    refus = collections.defaultdict(set)
    for ligne in open(chemin, encoding="utf8"):
        if ligne[0] not in "-!": continue
        c, l = ligne[1:].split(":", 1); mots = {nu(x.strip()) for x in l.split(",")}
        L[c] = {x for x in L[c] if nu(x) not in mots}
        if ligne[0] == "!": refus[c].update(x.strip() for x in l.split(","))
    # intitulés administratifs suisses : « agriculteur cfc », « aide-maçon afp »
    L["metier"] = {re.sub(r" (cfc|afp|diplomée? es|bp|dfe|epf|hes|uni)$", "", x.lower()) for x in L["metier"]}
    return refus

R = trie(L, os.path.join(os.path.dirname(__file__), "minibac-tri.txt"))
d = os.path.join(os.path.dirname(__file__), "..", "banque", "minibac"); os.makedirs(d, exist_ok=True)
json.dump({c: sorted({x.lower() for x in l}) for c, l in sorted(L.items())}, open(d + "/mots.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
json.dump({c: sorted(l) for c, l in sorted(R.items())}, open(d + "/refus.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
open(d + "/vrais.txt", "w").write("\n".join(sorted(VRAIS)))
for c, l in L.items(): print(c, len(l))
