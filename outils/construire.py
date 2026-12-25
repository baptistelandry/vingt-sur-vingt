# Fabrique banque/*.json à partir de sources libres. Voir SOURCES.md.
# Usage : python3 outils/construire.py <OpenQuizzDB> <mot-juste> <dossier avec les autres fichiers>
# Demande : pip install wordfreq
import sys, os, json, glob, re, csv, collections, random, unicodedata
from wordfreq import zipf_frequency
sys.path.insert(0, os.path.dirname(__file__))
import openquizzdb
OQ, MJ, WC = sys.argv[1:4]
SORTIE = os.path.join(os.path.dirname(__file__), "..", "banque")
random.seed(20)
nu = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
B = collections.defaultdict(lambda: collections.defaultdict(list))

# contenus écartés : le site est ouvert à tous, enfants compris
INTERDIT = re.compile(r"\b(sex\w*|porn\w*|vagin\w*|vulv\w*|penis|verge|phallus|coit\w*|erecti\w*|ejacul\w*|orgasm\w*|masturb\w*|prostitu\w*|putain|pute\w*|bordel|fesse\w*|anus|anal|anale|sodom\w*|testicul\w*|sperm\w*|clitor\w*|fellation|cunni\w*|merde\w*|chier|chi[eé]\w*|excrement\w*|defeca\w*|urin\w*|negr\w*|bougnoul\w*|youpin\w*|race|races|rac(e|es) (noire|jaune|blanche)s?|viol|viols|violer|pedophil\w*|incest\w*|zoophil\w*|erotiqu\w*|amant\w* de|maitresse|coucher avec|nazi\w*|suicid\w*|cadavre\w*|tortur\w*|mamelon\w*|seins?|libertin\w*|homosexu\w*|lesbien\w*|playboy|strip\w*|preservatif\w*|drogu\w*|excitation|cocain\w*|heroine)\b")
propre = lambda s: not INTERDIT.search(nu(s))

# ---------- OpenQuizzDB : un domaine par quiz ----------
TH = dict(
 cine="2 3 4 5 13 15 16 18 31 34 36 41 47 51 52 59 63 81 88 89 90 92 93 114 147 163 177 201 214 241 243 244 250 256 257 267",
 hist="8 24 70 98 120 127 160 183 188", geo="14 22 30 54 61 66 82 91 104 105 109 112 115 121 130 133 135 156 174 193 199 208 221 247 251 255",
 art="68 69 86 94 129 166 202 263", mus="38 39 56 62 85 95 103 136 159 182 194 197 236 269",
 sport="23 26 60 72 73 84 108 144 150 153 176 179 185 191 192 211 212 245 262 264 268 272 383",
 tech="20 32 35 37 44 45 102 123 125 132 151 157 196 204 232 234 239 261 365 403",
 nat="10 12 48 49 50 58 65 116 145 164 173 175 184 186 203 224 237 413", sci="71 97 126 206", maths="195", gastro="6 9 11 17 19 28 53 67 80 96 99 158 181 205 207 209 260",
 myth="33 122 277 294 405", lit="87 124 128 139 140 233", lang="219 457 550 555", eco="1 223")
MELANGE = "77 79 111 113 119 142 154 155 161 165 180 187 190 200 228 246 249 254 259 265 266 134 40 75 107 118"
# quiz mélangés : domaine d'après les mots de la question ; sans indice, la question est laissée de côté
INDICES = [("cine", r"film|acteur|actrice|cinema|serie|realis|dessin anime|manga|disney|televis|comedien|feuilleton"), ("mus", r"chant|musi|album|chanson|guitar|compositeur|opera|groupe|piano|tube "),
 ("sport", r"sport|football|tennis|olymp|joueur|champion|equipe|rugby|cyclis|badminton|judo|match|boxe|coureur|escrim"), ("lit", r"roman|ecrivain|auteur|livre|poete|poeme|bande dessinee|litter|fable|ecrit "),
 ("art", r"peintre|tableau|sculpt|architect|musee|peinture|cathedrale"), ("myth", r"mytholog|dieu|deesse|legende|herac|hercule|zeus"),
 ("astro", r"planete|satellite naturel|soleil|lune|systeme solaire|constellation|astronaute|espace"), ("gastro", r"plat |cuisine|fromage|vin |aperitif|gateau|abats|recette|sauce|boisson|biere|fruit|legume|dessert"),
 ("nat", r"animal|oiseau|poisson|insecte|plante|arbre|fleur|felin|serpent|mammifere|squelette|muscle|maladie|corps humain|organe|dent|chien|chat|pattes"),
 ("geo", r"capitale|pays|fleuve|ville|ile |continent|region|mer |montagne|departement|drapeau|ocean"), ("hist", r"guerre|roi |reine|empereur|siecle|revolution|president|bataille|general|napoleon|moyen age"),
 ("tech", r"ordinateur|internet|informati|voiture|avion|invent|telephone|logiciel|jeu video"), ("sci", r"chimi|physi|gaz|metal|atom|temperature|unite de"), ("eco", r"monnaie|monetaire|entreprise|marque|economi|loi "),
 ("lang", r"expression|mot |signifie|langue|locution|appelle-t-on")]
PERIME = re.compile(r"actuel|aujourd'hui|a ce jour|de nos jours|cette annee|recemment|dernierement|en 20(1[5-9]|2\d)")
AUTRES_THEMES = {54: "Randonnée", 195: "Nombres", 219: "Expressions"}
vus = set()
quiz = openquizzdb.lire(OQ)
def question(i, d, theme, lv, x, melange):
    q, c, a, r = x.get("question"), x.get("propositions"), x.get("anecdote"), x.get("réponse")
    if not (q and c and a and r) or len(c) != 4: return
    net = lambda s: re.sub(r"(?<!\w)'([^']+(?:'\w[^']*)*)'(?!\w)", r"« \1 »", re.sub(r"\s+", " ", str(s).replace("’", "'")).strip()).replace(" .", ".")
    def net(s, net=net):  # balises et lettres perdues dans les fichiers d'origine
        s = re.sub("[\x80-\x9f]", lambda m: m[0].encode("latin1").decode("cp1252", "ignore"), str(s)); s = re.sub(r"</?\w+[^>]*>", "", net(s)); s = re.sub(r"\b(uvre|uf)(s?)\b", r"œ\1\2", s); s = re.sub(r"\bcur(s?)\b", r"cœur\1", s).replace("Luvre", "L'œuvre")
        return re.sub(r"\b([dscn]|qu|D|S|C|N|Qu)(un|est|il|ils|on|après)\b", lambda m: m[0] if m[0].lower() in ("sil", "son", "non", "cil", "don", "dil") else m[1] + "'" + m[2], s)
    q, a, r, c = net(q), net(a), net(r), [net(y) for y in c]
    if r not in c or len(set(map(nu, c))) != 4 or len(q) > 170 or len(q) < 15 or len(a) < 25 or max(map(len, c)) > 70: return
    if "particularite du requin-tigre" in nu(q): return  # réponse fausse dans la source : il est ovovivipare
    if PERIME.search(nu(q)) or "geoc" in nu(q + a) or not all(map(propre, [q, a, *c])) or "�" in q + a + "".join(c): return
    if nu(q) in vus: return
    if melange:
        d = next((k for k, m in INDICES if re.search(r"\b(" + m + ")", nu(q))), None)
        if not d: return
        theme = ""
    vus.add(nu(q))
    dif = min(5, max(1, int((re.search(r"\d", str(quiz[i]["difficulté"])) or ["3"])[0])))
    n = max(1, min(10, round({"débutant": 0.2, "confirmé": 3, "expert": 5.8}[lv] + dif * 0.9)))
    if a[-1] not in ".!?»…)": a += "."
    B[d]["qcm"].append([n, q if q[-1] in "?…:" else q + " ?", [r] + [y for y in c if y != r], a, theme])
for d, l in list(TH.items()) + [(None, MELANGE)]:
    for i in map(int, l.split()):
        if i not in quiz: continue
        th = AUTRES_THEMES.get(i) or re.sub(r"\s*\(.*", "", quiz[i]["thème"]).replace("’", "'").strip()
        for lv, l2 in quiz[i]["quizz"].items():
            if lv in ("débutant", "confirmé", "expert"):
                for x in l2: question(i, d, th, lv, x, d is None)

# ---------- Wiktionnaire : vocabulaire de chaque domaine ----------
CHAMPS = dict(
 maths="mathématiques:En mathématiques|géométrie:En géométrie|algèbre:En algèbre|topologie:En topologie|statistiques:En statistiques|arithmétique:En arithmétique|probabilités:En probabilités|analyse:En analyse mathématique",
 lit="littérature:En littérature|poésie:En poésie|théâtre:Au théâtre|rhétorique:En rhétorique|édition:Dans l'édition|imprimerie:En imprimerie|typographie:En typographie|stylistique:En stylistique|métrique:En poésie|versification:En poésie|journalisme:Dans le journalisme",
 hist="histoire:En histoire|antiquité:Dans l'Antiquité|histoire de france:En histoire de France|rome antique:Dans la Rome antique|grèce antique:Dans la Grèce antique|moyen âge:Au Moyen Âge|féodalité:Au temps de la féodalité|noblesse:Dans la noblesse|archéologie:En archéologie|héraldique:En héraldique|égyptologie:Dans l'Égypte antique|préhistoire:En préhistoire|ancien régime:Sous l'Ancien Régime",
 geo="géographie:En géographie|cartographie:En cartographie|géologie:En géologie|météorologie:En météorologie|hydrologie:En hydrologie|topographie:En topographie|urbanisme:En urbanisme|biogéographie:En géographie|géomorphologie:En géographie|climatologie:En climatologie|océanographie:En océanographie|volcanologie:En volcanologie",
 sci="physique:En physique|chimie:En chimie|optique:En optique|mécanique:En mécanique|électricité:En électricité|métrologie:En métrologie|chimie physique:En chimie|nucléaire:En physique nucléaire|minéralogie:En minéralogie|métallurgie:En métallurgie|acoustique:En acoustique|thermodynamique:En thermodynamique|cristallographie:En cristallographie|sciences:En sciences|électronique:En électronique|chimie organique:En chimie|électromagnétisme:En électromagnétisme",
 nat="zoologie:En zoologie|botanique:En botanique|anatomie:En anatomie|ornithologie:En ornithologie|mammalogie:Chez les mammifères|biologie:En biologie|médecine:En médecine|ichtyologie:Chez les poissons|entomologie:Chez les insectes|écologie:En écologie|paléontologie:En paléontologie|mycologie:Chez les champignons|physiologie:En physiologie|herpétologie:Chez les reptiles et amphibiens|génétique:En génétique|malacologie:Chez les mollusques",
 astro="astronomie:En astronomie|astronautique:En astronautique|astrophysique:En astrophysique|cosmologie:En cosmologie|planétologie:En planétologie|astrologie:En astrologie|cosmographie:En cosmographie",
 cine="cinéma:Au cinéma|audiovisuel:Dans l'audiovisuel|télévision:À la télévision|photographie:En photographie|médias:Dans les médias|cinématographie:Au cinéma",
 mus="musique:En musique|danse:En danse|solfège:En solfège|chant:En chant|lutherie:En lutherie|opéra:À l'opéra|jazz:En jazz",
 art="art:En art|arts:En art|architecture:En architecture|peinture:En peinture|sculpture:En sculpture|céramique:En céramique|joaillerie:En joaillerie|construction:Dans la construction|menuiserie:En menuiserie|ébénisterie:En ébénisterie|mobilier:Dans le mobilier|gravure:En gravure|beaux-arts:Aux beaux-arts|poterie:En poterie|dessin:En dessin|broderie:En broderie|vitrail:Dans l'art du vitrail",
 sport="sport:En sport|sports:En sport|football:Au football|cyclisme:En cyclisme|équitation:En équitation|escrime:En escrime|rugby:Au rugby|tennis:Au tennis|échecs:Aux échecs|sports hippiques:Dans les sports hippiques|gymnastique:En gymnastique|boxe:En boxe|judo:Au judo|alpinisme:En alpinisme|ski:En ski|natation:En natation|basket-ball:Au basket-ball|golf:Au golf|athlétisme:En athlétisme|voile:En voile|jeux:Dans les jeux|cartes à jouer:Aux cartes|manège:En équitation|baseball:Au baseball|patinage:En patinage|hockey:Au hockey|pétanque:À la pétanque|arts martiaux:Dans les arts martiaux|billard:Au billard|volley-ball:Au volley-ball",
 myth="mythologie:En mythologie|fantastique:Dans les récits fantastiques|folklore:Dans le folklore|mythologie grecque:Dans la mythologie grecque|religion:En histoire des religions|créatures imaginaires:Parmi les créatures imaginaires|ésotérisme:En ésotérisme|occultisme:En occultisme|divination:Dans l'art de la divination",
 tech="informatique:En informatique|internet:Sur Internet|programmation:En programmation|télécommunications:Dans les télécommunications|automobile:En automobile|aéronautique:En aéronautique|technologie:En technologie|technique:Dans les techniques|réseaux informatiques:Dans les réseaux informatiques|jeux vidéo:Dans les jeux vidéo|téléphonie:En téléphonie|chemin de fer:Dans le chemin de fer|horlogerie:En horlogerie|robotique:En robotique|aviation:En aviation|transports:Dans les transports|sécurité informatique:En sécurité informatique|intelligence artificielle:En intelligence artificielle",
 gastro="cuisine:En cuisine|boissons:Parmi les boissons|œnologie:En œnologie|pâtisserie:En pâtisserie|boucherie:En boucherie|confiserie:En confiserie|gastronomie:En gastronomie|boulangerie:En boulangerie|fromagerie:En fromagerie|viticulture:En viticulture|alimentation:Dans l'alimentation|charcuterie:En charcuterie|fromage:Parmi les fromages",
 philo="philosophie:En philosophie|psychologie:En psychologie|logique:En logique|éthique:En éthique|théologie:En théologie|sociologie:En sociologie|anthropologie:En anthropologie|psychanalyse:En psychanalyse|métaphysique:En métaphysique|épistémologie:En épistémologie|esthétique:En esthétique",
 eco="économie:En économie|finance:En finance|commerce:Dans le commerce|droit:En droit|politique:En politique|travail:Au travail|comptabilité:En comptabilité|marketing:En marketing|affaires:Dans les affaires|administration:Dans l'administration|relations internationales:En relations internationales|diplomatie:En diplomatie|bourse:En Bourse|assurance:Dans l'assurance|gestion:En gestion|industrie:Dans l'industrie|fiscalité:En fiscalité|justice:En justice|numismatique:En numismatique")
LAB = {}
for d, l in CHAMPS.items():
    for e in l.split("|"):
        k, v = e.split(":"); LAB.setdefault(k, (d, v))
MAUVAIS = {"vulgaire", "injurieux", "sexualité", "argot", "péjoratif", "lgbtq", "transitude", "très rare", "extrêmement rare", "désuet", "archaïque", "vieilli", "plus rare", "rare", "néologisme", "biochimie", "par plaisanterie", "ironique", "populaire", "langage sms", "injure", "drogue", "familier", "faux anglicisme", "prison"}
LIEUX = {"québec", "canada", "belgique", "suisse", "lorraine", "occitanie", "provence", "normandie", "louisiane", "acadie", "la réunion", "lyonnais", "afrique", "régionalisme"}
DEBUT = re.compile(r"^(relati|qui (se rapporte|concerne|est relati|a rapport|relève)|synonyme|variante|pluriel|féminin|masculin|ancien(ne)? (nom|orthographe)|voir|autre|abréviation|sigle|celui|celle|ellipse|aphérèse|apocope|forme|qualifie|se dit|s'emploie|terme|mot|ou |même|participe|ainsi|diminutif|nom (donné|vernaculaire)|partisan|habitant|personne qui (pratique|étudie)|\(|en parlant|spécialiste de|science de la|équivalent|orthographe)", re.I)
W = []
for f in sorted(glob.glob(MJ + "/data/dico/t-*.json")): W += json.load(open(f, encoding="utf8"))["e"]
print(len(W), "mots")
def racine(m): return [nu(x)[:max(4, len(x) - 3)] for x in re.split(r"[\s'’-]+", m) if len(x) > 3]
def definition(s, m, mx=125):
    d = re.sub(r"\s+", " ", s["d"].replace("’", "'").replace("ʼ", "'")).strip()
    d = re.sub(r"\s*\((?:[^()]{0,60})\)\s*(?=[.,;]|$)", "", d)
    if len(d) > mx:  # une définition longue garde sa première phrase si elle se suffit
        p = re.split(r"(?<=[^.\s]{4})\. (?=[A-ZÀÉ])| ; ", d)[0]
        d = p
    d = re.sub(r",? etc\.?$", "", d).rstrip(" .;,:")
    if not 22 <= len(d) <= mx or DEBUT.search(d) or not propre(d) or not propre(m) or d.count("(") != d.count(")") or "[" in d or "…" in d or "/" in d: return None
    if d.count("«") != d.count("»") or not re.match(r"[A-ZÀÂÉÈÊÎÔÛŒ]", d): return None
    n = nu(d)
    if any(r in n for r in racine(m)): return None
    return d
def origine(w):
    e = (w.get("et") or [[""]])[0]
    e = e[0] if isinstance(e, list) and e else e
    if not isinstance(e, str): return ""
    e = re.sub(r"\s+", " ", e.replace("’", "'")).strip()
    e = re.sub(r"^(Nom commun|Mot|Dérivé) ?(?=(composé|dérivé|emprunt|issu))", "", e); e = re.sub(r"^(\([^)]{0,60}\)\s*)+", "", e); e = e[:1].upper() + e[1:].split("→")[0]
    m = re.match(r".{20,190}?[.»)](?= [A-ZÀÉ]|$)", e)
    e = (m[0] if m else e[:200] if len(e) <= 200 else "").strip(" ,;:")
    if len(e) < 18 or "[" in e or not propre(e) or re.search(r"[\u0370-\u03ff\u1f00-\u1fff\u0400-\u04ff\u0590-\u06ff]", e) and len(e) > 160: return ""
    if not re.match(r"(Du|De|Des|Emprunt|Mot|Dérivé|Composé|Dénominal|Déverbal|Nom|Par|Latin|Issu|Calque|Contraction|Ancien|Au|Altération|Tiré|Croisement|D'|L'|Le|La|Substantivation|\()", e): return ""
    e = e.replace("Motdérivé", "Mot dérivé").replace("Dérivé de", "Dérivé de")
    if e.count("(") != e.count(")") or e.count("«") != e.count("»"): return ""
    return e if e[-1] in ".!?" else e + "."
zipf = lambda m: zipf_frequency(m, "fr")
courant = lambda m: zipf(m) - 1.3 * len(re.findall(r"[ -]", m))
def niveaux(l, cle):  # les plus courants d'abord, répartis également sur dix niveaux
    l = sorted(l, key=cle, reverse=True)
    return [[1 + i * 10 // max(1, len(l)), *x] for i, x in enumerate(l)]
MOTS = collections.defaultdict(list); pris = set(); GEN = []
for w in W:
    m = w["m"].replace("’", "'")
    if len(m) > 32 or not propre(m): continue
    fait = set()
    for l in w["l"]:
        nat = l["nat"].split(" ")[0] if not l["nat"].startswith("locution") else "locution"
        if nat not in ("nom", "adjectif", "verbe", "locution") or "phrase" in l["nat"] or l["nat"] == "locution verbale": continue
        for i, s in enumerate(l["s"][:12]):
            r = [x.lower() for x in s.get("r", [])]
            if set(r) & (MAUVAIS | LIEUX): continue
            c = next((LAB[x] for x in r if x in LAB), None)
            if c and c[0] not in fait:
                d = definition(s, m)
                if d and (c[0], nu(d)) not in pris:
                    pris.add((c[0], nu(d))); fait.add(c[0])
                    MOTS[c[0]].append((m, d, c[1], {"nom": "n", "adjectif": "a", "verbe": "v", "locution": "n" if "nominale" in l["nat"] else "v" if "verbale" in l["nat"] else "a"}[nat], origine(w), 0 if i == 0 else 1, w["b"]))
            elif not r and i == 0 and nat != "locution" and w["b"] < 3 and "général" not in fait:
                d = definition(s, m, 90)
                if d and len(m) > 3 and zipf(m) < 4.6: fait.add("général"); GEN.append((m, d, "", nat[0], origine(w), 0, w["b"]))
PLAFOND = collections.defaultdict(lambda: 2200, myth=900)
for d, l in MOTS.items():
    l.sort(key=lambda x: -(courant(x[0]) + (0.8 if x[4] else 0) - 0.4 * x[5]))
    B[d]["mots"] = niveaux([x[:5] for x in l[:PLAFOND[d]]], lambda x: courant(x[0]))
GEN.sort(key=lambda x: -(zipf(x[0]) + (0.5 if x[4] else 0)))
B["lang"]["mots"] = niveaux([x[:5] for x in GEN[:3500]], lambda x: zipf(x[0]))

# ---------- langue française ----------
exp, prov, syn, ant, ety, plu, api = [], [], [], [], [], [], collections.defaultdict(set)
LANGUES = "italien arabe anglais espagnol allemand néerlandais portugais turc russe japonais hébreu persan sanskrit malais francique gaulois occitan breton hongrois tchèque chinois polonais tamoul hindi nahuatl tupi norrois provençal catalan"
LG = re.compile(r"^(?:Mot |Terme )?(?:[Ee]mprunt(?:é)? |[Ii]ssu |[Vv]enu |[Vv]enant )?(?:[Dd]u|[Dd]e l'|[Aa]u|[Àà] l'|[Mm]ot) ?(?:mot |vieux |ancien |moyen |bas )?(" + "|".join(LANGUES.split()) + r")\b")
for w in W:
    m = w["m"].replace("’", "'"); z = zipf(m)
    if not propre(m): continue
    for l in w["l"]:
        s = l["s"][0]; r = {x.lower() for x in s.get("r", [])}
        if r & {"vulgaire", "injurieux", "sexualité", "argot"} or r & LIEUX: continue
        fam = r & {"familier", "péjoratif", "vieilli", "désuet"}
        if l["nat"] in ("locution verbale", "locution adverbiale", "locution-phrase", "locution adjectivale") and r & {"figuré", "familier", "proverbial", "idiomatique", "sens figuré", "par hyperbole"} and " " in m and 8 < len(m) < 48:
            d = definition(s, "", 95)
            if d: exp.append((m, d))
        if l["nat"] in ("locution-phrase", "proverbe") and ("proverbial" in r or l["nat"] == "proverbe") and 4 < len(m.split()) < 14 and not re.match(r"(s'|se |être|avoir|il a |elle a |on a |je |tu |ce n'est pas|c'est|j')", m):
            fin = re.sub(r"[ .!]+$", "", m).split(" ")
            mot = fin[-1].split("'")[-1]
            d = definition(s, "", 170)
            if len(mot) > 2 and d and nu(m).count(nu(mot)) == 1: prov.append((re.sub(re.escape(mot) + r"[ .!]*$", "…", m), mot, d))
        if l["nat"].split(" ")[0] in ("nom", "adjectif", "verbe") and " " not in m and z > 2.2 and not fam:
            n = l["nat"][0]
            net = lambda t: [x[0].replace("’", "'") for x in l.get(t, []) if len(x) < 3 and re.fullmatch(r"[a-zà-ÿœ-]{3,16}", x[0]) and zipf(x[0]) > 2.4 and propre(x[0]) and not set(nu(x[0])[:5].split()) & {nu(m)[:5]}]
            sy, an = net("syn"), net("ant")
            if sy and z < 5.2: syn.append((m, sy[0], n, [x[0] for x in l.get("syn", [])][:25]))
            if an and z < 5.6: ant.append((m, an[0], n, [x[0] for x in l.get("ant", [])][:25]))
        if "masculin" in l["nat"] and " " not in m and z > 2:
            p = next((f[0] for f in l.get("f", []) if len(f) > 1 and f[1] == "pluriel"), None)
            if p and p != m + "s" and p != m and re.search(r"(al|ail|eau|eu|ou|œil|il)$", m): plu.append((m, p))
    o = origine(w); e = LG.match(o)
    if e and len({x for x in LANGUES.split() if x in o}) == 1 and " " not in m and z > 1.6 and len(m) > 2: ety.append((m, e[1], o))
    if z > 2.5 and " " not in m and "-" not in m and len(w["l"]) and w["l"][0].get("api") and len(m) > 2: api[w["l"][0]["api"].replace(".", "")].add(m)
fam = lambda a, b: nu(a)[:4] == nu(b)[:4] and re.search(r"(e|er|ee|es|s|ez|t|nt|ent)$", nu(a)) and re.search(r"(e|er|ee|es|s|ez|t|nt|ent)$", nu(b)) or nu(a).startswith(nu(b)) or nu(b).startswith(nu(a))
homo = [(sorted(g, key=zipf)[-1], sorted(g, key=zipf)[-2]) for g in api.values() if len(g) > 1 and nu(sorted(g, key=zipf)[-1]) != nu(sorted(g, key=zipf)[-2])]
homo = [(a, b) for a, b in homo if not fam(a, b)]
def frequents(l, n, cle=lambda x: zipf(x[0])):
    vu, o = set(), []
    for x in sorted(l, key=cle, reverse=True):
        if x[0] not in vu: vu.add(x[0]); o.append(x)
    return niveaux(o[:n], cle)
L = B["lang"]
L["expr"] = frequents(exp, 1500); L["prov"] = frequents(prov, 500); L["syn"] = frequents(syn, 1800); L["ant"] = frequents(ant, 1400)
L["ety"] = frequents(ety, 900); L["plu"] = frequents(plu, 250); L["homo"] = frequents(homo, 700)

# ---------- littérature : citations et œuvres, d'après les références du Wiktionnaire ----------
AUTEURS = {}
for n, l in {1: "Victor Hugo|Jules Verne|Molière|Jean de La Fontaine", 2: "Alexandre Dumas|Émile Zola|Antoine de Saint-Exupéry|Charles Perrault|Comtesse de Ségur|Voltaire", 3: "Honoré de Balzac|Guy de Maupassant|Gustave Flaubert|Charles Baudelaire|Albert Camus|Georges Simenon|Marcel Pagnol|Maurice Leblanc",
 4: "Stendhal|Colette|Arthur Rimbaud|Paul Verlaine|Alphonse Daudet|Jean-Paul Sartre|Boris Vian|Jean-Jacques Rousseau|Jean Racine|Pierre Corneille|George Sand|Marcel Proust|Gaston Leroux", 5: "Denis Diderot|Alfred de Musset|Guillaume Apollinaire|François-René de Chateaubriand|Simone de Beauvoir|Edmond Rostand|Hector Malot|Marcel Aymé|Jean Giono|Amélie Nothomb|Prosper Mérimée|Théophile Gautier|Marguerite Duras|Romain Gary",
 6: "André Gide|Raymond Queneau|Georges Perec|Louis-Ferdinand Céline|François Mauriac|Georges Feydeau|Marguerite Yourcenar|Michel Houellebecq|Annie Ernaux|Eugène Sue|Paul Éluard|Jacques Prévert|Eugène Labiche|Daniel Pennac|Fred Vargas|Pierre Lemaitre|Anatole France|Gérard de Nerval",
 7: "Alfred de Vigny|Joris-Karl Huysmans|André Malraux|Jean Giraudoux|Hervé Bazin|Joseph Kessel|Pierre Loti|Alfred Jarry|Romain Rolland|Montesquieu|Blaise Cendrars|Georges Courteline|Michel Tournier|Patrick Modiano|Jules Vallès|Amin Maalouf|Philippe Delerm|Alphonse Allais", 8: "Louis Pergaud|Octave Mirbeau|Henri Troyat|Paul Féval|Jules Romains|Georges Bernanos|Julien Gracq|Robert Merle|Henri Barbusse|Elsa Triolet|Roger Martin du Gard|Maurice Genevoix|Yasmina Khadra|Edmond et Jules de Goncourt|Maurice Druon|Louis Hémon|Jean-Christophe Rufin|Erckmann-Chatrian",
 9: "Léon Bloy|Pierre Louÿs|Pierre Benoit|Leconte de Lisle|Jules Supervielle|Antoine Blondin|Georges Duhamel|Paul Morand|Émile Gaboriau|Michel Leiris|Henry Murger|Paul Scarron|Michel Zévaco|Roger Vailland|Paul Nizan|Bernard Clavel", 10: "Rachilde|René Boylesve|Francis Carco|Marcel Jouhandeau|Paul Léautaud|Eugène Fromentin|Alexandre Vialatte|André Dhôtel|Roger Vercel|Aloysius Bertrand|Paul-Jean Toulet|Marcel Arland|Germaine Acremant"}.items():
    for a in l.split("|"): AUTEURS[a] = n
PHIL = {a: n for n, l in {4: "Voltaire|Jean-Jacques Rousseau|Jean-Paul Sartre|Blaise Pascal", 5: "Simone de Beauvoir|Montesquieu|René Descartes|Denis Diderot|Friedrich Nietzsche|Karl Marx|Michel de Montaigne", 6: "Albert Camus|Alain|Henri Bergson|Emmanuel Kant|Sigmund Freud|Émile Durkheim", 7: "Michel Foucault|Hippolyte Taine|Ernest Renan|Jean Rostand|Paul Valéry|Claude Lévi-Strauss|Gaston Bachelard|Simone Weil", 8: "Edgar Morin|Michel Onfray|Georges Sorel|Auguste Comte|Alexis de Tocqueville|Raymond Aron|Pierre Bourdieu", 9: "Roland Barthes|Emil Cioran|Arthur Schopenhauer|Jean Baudrillard|Vladimir Jankélévitch|Louis Rougier|Bertrand Russell"}.items() for a in l.split("|")}
cit, oeuv, citp = collections.defaultdict(list), collections.Counter(), collections.defaultdict(list)
for w in W:
    for l in w["l"]:
        for s in l["s"]:
            for x in s.get("x", []):
                if len(x) < 3 or not isinstance(x[2], str): continue
                p = [y.strip() for y in x[2].replace("’", "'").split(",")]
                a = {"Jean de la Fontaine": "Jean de La Fontaine", "Sidonie-Gabrielle Colette": "Colette", "Pierre Lemaître": "Pierre Lemaitre"}.get(p[0], p[0])
                if a not in AUTEURS and a not in PHIL or len(p) < 3: continue
                t = re.sub(r"\s*\(.*", "", p[1]); an = next((y for y in re.findall(r"\b(1[5-9]\d\d|20[0-2]\d)\b", ",".join(p[2:]))), "")
                if not re.fullmatch(r"[A-ZÀÂÉÈÊÎÔÛŒ][^«»:;\"…\d\[]{2,48}", t) or not propre(t) or re.match(r"(Œuvres|Correspondance|Lettre|Journal|Mélanges|Poésies|Théâtre|Traduction|Préface|Discours$|Contes$|Fables$)", t): continue
                if a in AUTEURS and not re.search(r"trad", x[2]): oeuv[(a, t)] += 1
                ph = re.sub(r"\s+", " ", x[0].replace("’", "'")).strip()
                if an and 60 <= len(ph) <= 190 and "[" not in ph and re.match(r"[A-ZÀÂÉÈÊÎÔÛŒ—]", ph) and ph[-1] in ".!?" and propre(ph) and nu(a.split()[-1]) not in nu(ph):
                    (cit if a in AUTEURS else citp)[a].append((ph, t, an))
                    if a in AUTEURS and a in PHIL: citp[a].append((ph, t, an))
bon = [(a, t, c) for (a, t), c in oeuv.items() if c >= 3]
partage = collections.Counter(t for a, t, _ in bon)
B["lit"]["oeuv"] = [[min(10, AUTEURS[a] + (0 if c > 40 else 1 if c > 10 else 2)), t, a] for a, t, c in sorted(bon, key=lambda x: -x[2]) if partage[t] == 1 and nu(a.split()[-1]) not in nu(t)]
for a, l in cit.items():
    random.shuffle(l); B["lit"]["cit"] += [[min(10, max(3, AUTEURS[a] + 2)), p, a, t, an] for p, t, an in l[:22]]
for a, l in citp.items():
    random.shuffle(l); B["philo"]["cit"] += [[min(10, PHIL[a]), p, a, t, an] for p, t, an in l[:22]]

# ---------- géographie : frontières ; sport : Coupe du monde ----------
P = json.load(open(WC + "/pays.json", encoding="utf8")); FR = {p["cca3"]: p["translations"]["fra"]["common"] for p in P}
FR.update(SYR="Syrie", BLR="Biélorussie", MMR="Birmanie", CZE="Tchéquie", ARE="Émirats arabes unis", SWZ="Eswatini", TLS="Timor oriental", MKD="Macédoine du Nord", CIV="Côte d'Ivoire", COG="République du Congo", COD="République démocratique du Congo", KOR="Corée du Sud", PRK="Corée du Nord")
CONNUS = {1: "FRA ESP ITA DEU BEL PRT CHE", 2: "CHN USA RUS CAN MEX BRA IND MAR DZA TUN EGY", 3: "ARG POL GRC TUR AUT NLD LUX UKR SEN CHL", 4: "PER COL VNM THA IRN IRQ ISR NOR SWE FIN ZAF NGA MLI CIV CMR LBY SYR", 5: "HUN ROU BGR CZE SVK HRV SRB SVN PRY BOL VEN ECU URY PAK AFG KEN ETH SDN COD NER TCD MRT"}
nv = {c: n for n, l in CONNUS.items() for c in l.split()}
for p in P:
    b = [x for x in p["borders"] if x in FR]
    if p.get("independent") and b and p["cca3"] != "ISR" and p["cca3"] != "PSE":
        B["geo"]["front"].append([nv.get(p["cca3"], 7 if p["region"] in ("Europe", "Asia") else 8), FR[p["cca3"]], [FR[x] for x in b], [FR[q["cca3"]] for q in P if q.get("independent") and q["region"] == p["region"] and q["cca3"] not in b and q["cca3"] != p["cca3"]], round(p["area"])])
EQ = {}
for p in P: EQ[p["name"]["common"]] = FR[p["cca3"]]
EQ.update({"England": "Angleterre", "Scotland": "Écosse", "Wales": "Pays de Galles", "Northern Ireland": "Irlande du Nord", "Republic of Ireland": "Irlande", "West Germany": "Allemagne de l'Ouest", "East Germany": "Allemagne de l'Est", "Soviet Union": "URSS", "Yugoslavia": "Yougoslavie", "Czechoslovakia": "Tchécoslovaquie", "Serbia and Montenegro": "Serbie-et-Monténégro", "Zaire": "Zaïre", "Dutch East Indies": "Indes néerlandaises", "Czech Republic": "Tchéquie", "Ivory Coast": "Côte d'Ivoire", "Bosnia and Herzegovina": "Bosnie-Herzégovine", "Turkey": "Turquie", "Türkiye": "Turquie"})
ST = {"round of 16": ("huitième de finale", 3), "quarter-finals": ("quart de finale", 2), "quarter-final": ("quart de finale", 2), "semi-finals": ("demi-finale", 1), "semi-final": ("demi-finale", 1), "final": ("finale", 0), "third-place match": ("match pour la troisième place", 2)}
for m in csv.DictReader(open(WC + "/matches.csv", encoding="utf8")):
    if "Women" in m["tournament_name"] or m["stage_name"] not in ST or m["draw"] == "1" and m["penalty_shootout"] == "0": continue
    a, b = EQ.get(m["home_team_name"]), EQ.get(m["away_team_name"])
    if not a or not b: print("équipe ?", m["home_team_name"], m["away_team_name"]); continue
    sc = m["score"].replace("–", "-"); s, n = ST[m["stage_name"]]; an = int(m["match_date"][:4])
    if m["home_team_win"] != "1": a, b, sc = b, a, "-".join(reversed(sc.split("-")))
    tab = "-".join(sorted(m["score_penalties"].replace("–", "-").split("-"), key=int, reverse=True)) if m["penalty_shootout"] == "1" else ""
    B["sport"]["mondial"].append([min(10, n * 2 + (1 if an >= 2006 else 2 if an >= 1998 else 4 if an >= 1982 else 5)), a, b, s, an, sc, tab])

# ---------- astronomie : étoiles, constellations, objets de Messier ----------
lit = lambda f: json.load(open(f"{WC}/{f}.json", encoding="utf8"))
CO = {c["properties"]["desig"]: c["properties"] for c in lit("constellations")["features"]}
for c in CO.values(): c["fr"] = re.sub(r"\s+", " ", c["fr"])
MAG = {str(x["id"]): x["properties"]["mag"] for x in lit("stars.6")["features"]}
vues, et = set(), []
for i, x in lit("starnames").items():
    n = x.get("fr") or x.get("name")
    if not n or i not in MAG or x.get("c") not in CO or n in vues or MAG[i] > 4.7 or not re.fullmatch(r"[A-ZÉ][\w' -]{2,24}", n): continue
    vues.add(n); et.append((n, CO[x["c"]]["fr"], x.get("bayer", ""), MAG[i]))
et.sort(key=lambda x: x[3])
B["astro"]["etoiles"] = [[2 + i * 9 // len(et), *x] for i, x in enumerate(et)]
B["astro"]["constel"] = [[min(10, 3 + 2 * int(c["rank"])), c["la"] if c.get("la") else c["name"], c["fr"]] for c in CO.values() if nu(c["fr"]) != nu(c["name"])]
GENRE = {"snr": "un reste de supernova", "oc": "un amas ouvert d'étoiles", "gc": "un amas globulaire", "pn": "une nébuleuse planétaire", "en": "une nébuleuse", "bn": "une nébuleuse", "rn": "une nébuleuse", "sfr": "une nébuleuse", "g": "une galaxie", "s": "une galaxie", "e": "une galaxie", "i": "une galaxie", "s0": "une galaxie", "sd": "une galaxie", "gg": "une galaxie"}
dso = lit("dsonames")
for m in lit("messier")["features"]:
    m = m["properties"]; t = GENRE.get(m["type"])
    if not t: print("Messier ?", m["name"], m["type"]); continue
    fr = next((x["fr"] for k, x in dso.items() if x.get("fr") and (k == m["name"] or m.get("alt") and x.get("name") == m["alt"])), "")
    B["astro"]["messier"].append([4 if fr and m["mag"] < 6 else 6 if fr else 8 if m["mag"] < 7 else 10, m["name"], t, fr, m["mag"], m["desig"]])

os.makedirs(SORTIE, exist_ok=True)
for d, t in B.items():
    lignes = ",\n".join(json.dumps(k) + ":[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in l) + "\n]" for k, l in t.items())
    open(f"{SORTIE}/{d}.json", "w", encoding="utf8").write("{" + re.sub("(&oelig;)?œ+", "œ", re.sub("[\u2000-\u200b]+", " ", lignes)).replace("&oelig;", "œ").replace("&euro;", "€").replace("\x92", "'") + "}\n")
    print(d, {k: len(l) for k, l in t.items()})
