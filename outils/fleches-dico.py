# Dictionnaire des mots fléchés : mot en capitales -> définitions courtes, comme dans un journal.
# Usage : python3 outils/fleches-dico.py <mot-juste> <sortie.json>
import sys, json, glob, re, unicodedata, collections, os
from wordfreq import zipf_frequency
MJ, SORTIE = sys.argv[1:3]
ici = os.path.dirname(os.path.abspath(__file__))
nu = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower().replace("œ", "oe").replace("æ", "ae")) if unicodedata.category(c) != "Mn")
INTERDIT = re.compile(re.search(r'INTERDIT = re\.compile\(r"(.*?)"\)', open(os.path.join(ici, "construire.py")).read(), re.S)[1])
MAUVAIS = {"vulgaire", "injurieux", "péjoratif", "offensant", "sexualité", "argot", "raciste", "grossier"}
RARE = {"vieilli", "désuet", "archaïsme", "vieux", "régional", "québec", "belgique", "suisse", "très rare", "rare", "moyen français", "ancien français", "canada", "acadie", "louisiane", "afrique", "héraldique", "verlan"}
SENSIBLE = re.compile(r"\b(negre|negresse|youpin|bougnoul\w*|race|nazi\w*|viol\w*|suicid\w*|drogu\w*|cocaine|heroine|tuer|meurtr\w*|cadavre|salop\w*|con|cul|chatte|bite|queue|pd|gouine|pute|sein|seins|tapette|garce|catin|nichon\w*|teton\w*|pipi|caca|pet|rot|sadi\w*|genocid\w*|juif|juive|arabe|noir|proxenet\w*|maquereau\w*|entremett\w*|barbeau|placenta\w*|islam\w*|musulman\w*|zarbi\w*|chretien\w*|engueul\w*|gazelle|cheap|avort\w*|esclave\w*|bourrique|obese\w*|debile\w*|mongol\w*|taulier\w*|dopamine)\b")
ok = lambda s: not INTERDIT.search(nu(s)) and not SENSIBLE.search(nu(s))
BANCAL = re.compile(r"\b(cet|cette|ces|ce|celle|ceux|lui-meme|elle-meme|orthographe|extension|latine|hygienique|soutien-gorge|designe|quelque chose|terme|mot|sigle|abreviation|personne qui|a b c|espece|genre|variete|unite de mesure|gros animal|nom|tel)\b|^[a-z] |[^a-z' ,-]")
E = {}
for f in glob.glob(MJ + "/data/dico/t-*.json"):
    for x in json.load(open(f))["e"]: E.setdefault(x["m"], x)
def formes(l):  # nature grammaticale -> forme
    r = {}
    for y in l.get("f", []):
        if len(y) > 1: r.setdefault(y[1], y[0])
    return r
cle = lambda m: nu(m).upper()
D = collections.defaultdict(dict)  # MOT -> {définition: (force, graphie)}
def ajoute(m, d, force):
    k = cle(m)
    if BANCAL.search(nu(d)) or re.match(r"(De|Du|D'|A|À|T|Par|Au|En|Pour) ", d) and len(d.split()) > 3: return
    if not re.fullmatch(r"[A-Z]{3,12}", k) or not ok(m) or not ok(d) or not 2 < len(d) <= 30: return
    dk = nu(d)
    if k.lower() in dk or (len(k) > 4 and any(len(w) > 3 and (w[:5] == k.lower()[:5] or w in k.lower()) for w in re.findall(r"[a-z]+", dk))): return
    d = d[0].upper() + d[1:]
    if d not in D[k] or D[k][d][0] > force: D[k][d] = (force, m)
z = lambda m: zipf_frequency(m, "fr")
def force(m, base=0):
    v = z(m); return min(3, (1 if v >= 3.6 else 2 if v >= 2.6 else 3) + base)
NAT = {"noun": "n", "adj": "a", "verb": "v"}
def lignes(x):
    for l in x["l"]:
        if l.get("n") in NAT: yield NAT[l["n"]], l
premier = {}
for m, x in E.items():
    for n, l in lignes(x): premier.setdefault((m, n), l)
def meme_genre(a, b): return a.get("g") == b.get("g")
for m, x in E.items():
    if not re.fullmatch(r"[a-zà-ÿœæ]{3,12}", m) or z(m) < 1.8: continue
    vus = set()
    for i, (n, l) in enumerate(lignes(x)):
        if n in vus and i > 1: continue
        vus.add(n)
        s0 = l.get("s", [])
        if any(MAUVAIS & set(r.lower() for r in s.get("r", [])) for s in s0[:3]): continue
        fm = formes(l)
        # synonymes
        for y in l.get("syn", [])[:4 if i < 2 else 1]:
            t = y[0]
            if not re.fullmatch(r"[A-Za-zà-ÿœæ' -]{3,24}", t) or len(t.split()) > 3: continue
            sl = premier.get((t, n))
            if " " not in t and (not sl or z(t) < 2.2): continue
            if sl and any(MAUVAIS & set(r.lower() for r in s.get("r", [])) for s in sl.get("s", [])[:2]): continue
            if sl and any(RARE & set(r.lower() for r in s.get("r", [])) for s in sl.get("s", [])[:1]): continue
            ajoute(m, t, force(m))
            if not sl: continue
            fs = formes(sl)
            if n == "n" and "pluriel" in fm and "pluriel" in fs: ajoute(fm["pluriel"], fs["pluriel"], force(m))
            if n == "a":
                for g, h in (("féminin", "féminin"), ("pluriel", "pluriel"), ("masculin pluriel", "masculin pluriel"), ("féminin pluriel", "féminin pluriel")):
                    if g in fm and h in fs: ajoute(fm[g], fs[h], force(m))
            if n == "v":
                for g in set(fm) & set(fs):
                    if "particip" in g.lower() and "présent" not in g.lower(): ajoute(fm[g], fs[g], force(m))
        # définitions courtes
        for j, s in enumerate(s0[:3]):
            d = re.sub(r"\([^)]*\)", "", s.get("d", "")).strip(" ,;").rstrip(".").strip()
            r = set(q.lower() for q in s.get("r", []))
            if r & RARE or r & MAUVAIS or ";" in d or ":" in d or not d or re.search(r"\b(variante|synonyme|voir|relatif à|qui concerne|pluriel|féminin|participe|celui|personne du)\b", d.lower()): continue
            d = d.split(". ")[0]
            ajoute(m, d.replace("’", "'"), force(m) if j == 0 else force(m, 1))
# définitions écrites à la main, prioritaires
main = set()
for l in open(os.path.join(ici, "fleches-courts.txt"), encoding="utf8"):
    l = l.strip()
    if not l or l[0] == "#": continue
    k, ds = l.split(":", 1); k = k.strip()
    f = 1
    if k[-1].isdigit(): f, k = int(k[-1]), k[:-1]
    if k not in main: D[k] = {}
    main.add(k)
    for d in ds.split(";"):
        d = d.strip()
        if len(d) > 30: print("trop long", k, d)
        D[k][d[0].upper() + d[1:]] = (f, k.lower())
R = {}
for k, v in D.items():
    if not v: continue
    l = sorted(v.items(), key=lambda t: (t[1][0], len(t[0])))[:6]
    R[k] = [min(t[1][0] for t in l), l[0][1][1], [t[0] for t in l]]
json.dump(R, open(SORTIE, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(R), collections.Counter(len(k) for k in R), collections.Counter(v[0] for v in R.values()))
