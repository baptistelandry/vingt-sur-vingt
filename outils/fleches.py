# Ajoute les définitions aux grilles fabriquées par fleches.cpp et écrit grilles/fleches.json.
# Usage : python3 outils/fleches.py <dico.json> <grilles force 1> <grilles force 2> <grilles force 3> <grilles 14 x 9> <grilles 100 x 50>
import sys, re, json, random, os, collections
D = json.load(open(sys.argv[1])); random.seed(7); R = {}
for f, chemin in zip((1, 2, 3, 5, 6), sys.argv[2:7]):
    R[f] = []; vues = set()
    for ligne in open(chemin):
        ligne = ligne.strip()
        if not ligne or ligne in vues: continue
        vues.add(ligne); g = ligne.split("/"); H, W = len(g), len(g[0]); cases = collections.defaultdict(list); ok = True
        def mot(y, x, v):
            m = ""
            while y < H and x < W and g[y][x] != "#": m += g[y][x]; y += v; x += 1 - v
            return m
        for y in range(H):
            for x in range(W):
                if g[y][x] == "#": continue
                lettre = lambda b, a: 0 <= b < H and 0 <= a < W and g[b][a] != "#"
                if not (lettre(y, x - 1) or lettre(y, x + 1) or lettre(y - 1, x) or lettre(y + 1, x)): ok = False # case isolée
                # 0 : à droite, 1 : en bas, 2 : à droite puis en bas, 3 : en bas puis à droite
                if (x == 0 or g[y][x - 1] == "#") and len(mot(y, x, 0)) > 1: cases[(y, x - 1) if x else (y - 1, 0)].append((0 if x else 3, mot(y, x, 0)))
                if (y == 0 or g[y - 1][x] == "#") and len(mot(y, x, 1)) > 1: cases[(y - 1, x) if y else (0, x - 1)].append((1 if y else 2, mot(y, x, 1)))
        dit, d = set(), []
        for (y, x), l in sorted(cases.items()):
            if g[y][x] != "#" or len(l) > 2: ok = False
            for s, m in sorted(l, key=lambda t: {2: 0, 0: 1, 3: 3, 1: 2}[t[0]]):
                c = [re.sub(r"\s+", " ", q).replace(" ,", ",").strip() for q in D[m][2]]
                c = [q for q in c if q not in dit] or (c if f == 6 else []) # géante : un mot court peut revenir
                # une définition qui reste en suspens (« Se moquer de ») ne sert qu'à défaut d'autre
                c = [q for q in c if not re.search(r" (de|du|des|dans|à|sur|par|en|pour|avec|quelqu'un)$", q)] or c
                court = [q for q in c if len(q) <= (22 if len(l) > 1 else 30)] or c
                if not court: ok = False; break
                q = court[0] if f == 1 else random.choice(court[:3]) if f in (2, 5) else random.choice(court)
                dit.add(q); d.append([y * W + x, s, q])
        if ok: R[f].append({"l": W, "h": H, "g": "".join(g), "d": d})
# grille couchée : lignes et colonnes échangées, les flèches suivent
def couche(g):
    W, H = g["l"], g["h"]; o = {2: 0, 0: 1, 1: 2, 3: 3}
    d = sorted(([c % W * H + c // W, {0: 1, 1: 0, 2: 3, 3: 2}[s], q] for c, s, q in g["d"]), key=lambda t: (t[0], o[t[1]]))
    return {"l": H, "h": W, "g": "".join(g["g"][y * W + x] for x in range(W) for y in range(H)), "d": d}
for f in (1, 2, 3): R[f] = [couche(g) for g in R[f]]
json.dump(R, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "grilles", "fleches.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print({f: len(l) for f, l in R.items()})
