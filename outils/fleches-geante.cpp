// Fabrique une grille géante de mots fléchés : disposition par recuit, puis remplissage par réparation
// (quand un mot est impossible, on retire seulement ceux qui le croisent).
// Usage : SEC=<secondes> geante <mots.txt> <largeur> <hauteur> <graine> ; même sortie que fleches.cpp
#include <bits/stdc++.h>
using namespace std;
typedef vector<uint64_t> B;
int env(const char* n, int d) { return getenv(n) ? atoi(getenv(n)) : d; }
int P5 = env("P5", 5), P7 = env("P7", 30), P6 = 3 * P7, ESS = env("ESS", 150), D2 = env("D2", 2), DUR = env("DUR", 100), RAY = env("RAY", 4), CH = env("CH", 12), C3 = env("C3", 5), C4 = env("C4", 2);
int W, H; mt19937 rng; vector<char> g; int alea(int n) { return rng() % n; }
struct Mot { string s; int f; }; vector<Mot> M[16]; vector<B> P[16];
bool lettre(int x, int y) { return x >= 0 && y >= 0 && x < W && y < H && !g[y * W + x]; }
int suites(bool col, int a) { int k = 0, l = 0; for (int b = 0; b <= (col ? H : W); b++) { if (b < (col ? H : W) && (col ? lettre(a, b) : lettre(b, a))) { l++; continue; } if (l == 2) k += 7; if (l > 7) k += (l - 7) * 40 + P6; else if (l > P5) k += P7 * (l - P5); l = 0; } return k; }
int caseK(int x, int y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return 0;
  if (lettre(x, y)) { int u = (lettre(x - 1, y) || lettre(x + 1, y)) + (lettre(x, y - 1) || lettre(x, y + 1)); return !u ? 400 : u == 1 && x && y ? 14 : 0; }
  if (!x || !y) return 0;
  bool d = lettre(x + 1, y) && lettre(x + 2, y), b = lettre(x, y + 1) && lettre(x, y + 2);
  return (!d && !b ? 200 : !d || !b ? 6 : 0) + D2 + (x + 1 < W && g[y * W + x + 1] ? 25 : 0) + (y + 1 < H && g[y * W + W + x] ? 25 : 0);
}
int local(int c) { int x = c % W, y = c / W, k = suites(0, y) + suites(1, x) + caseK(x, y); for (int d : { -2, -1, 1, 2 }) k += caseK(x + d, y) + caseK(x, y + d); return k; }
void dispose() {
  g.assign(W * H, 0); for (int x = 0; x < W; x += 2) g[x] = 1; for (int y = 0; y < H; y += 2) g[y * W] = 1;
  for (int n = (W - 1) * (H - 1) * 17 / 100; n;) { int c = (1 + alea(H - 1)) * W + 1 + alea(W - 1); if (!g[c]) g[c] = 1, n--; }
  auto prend = [&]() { return (1 + alea(H - 1)) * W + 1 + alea(W - 1); };
  int pas = W * H * 60; double T = 40, f = pow(0.02, 1.0 / pas);
  for (int i = 0; i < pas; i++, T *= f) {
    int a = prend(), b = -1; if (alea(3)) { int x = a % W + alea(7) - 3, y = a / W + alea(7) - 3; if (x < 1 || y < 1 || x >= W || y >= H) continue; b = y * W + x; if (g[a] == g[b]) continue; }
    int d = -local(a); g[a] ^= 1; d += local(a); if (b >= 0) { d -= local(b); g[b] ^= 1; d += local(b); }
    if (d > 0 && exp(-d / T) * 4294967296.0 <= rng()) { g[a] ^= 1; if (b >= 0) g[b] ^= 1; }
  }
}
struct Slot { int l; vector<int> c; vector<pair<int,int>> x; string w; int n; long gele; }; vector<Slot> S; string L; map<string,int> pris;
B domaine(const Slot& s) { B d((M[s.l].size() + 63) / 64, ~0ull); if (M[s.l].size() % 64) d.back() = (1ull << (M[s.l].size() % 64)) - 1; for (int i = 0; i < s.l; i++) if (L[s.c[i]] != '.') { auto& q = P[s.l][i * 26 + L[s.c[i]] - 'A']; for (size_t k = 0; k < d.size(); k++) d[k] &= q[k]; } return d; }
int compte(const B& b) { int n = 0; for (auto x : b) n += __builtin_popcountll(x); return n; }
bool libre(const string& w) { int l = w.size(); if (pris[w] >= (l == 2 ? 14 : l == 3 ? C3 : l == 4 ? C4 : 1)) return false; if (l > 4) { if (w.back() == 'S' && pris[w.substr(0, l - 1)]) return false; if (pris[w + "S"] || pris[w + "E"]) return false; } return true; }
void retire(int i) { Slot& s = S[i]; if (s.w.empty()) return; pris[s.w]--; s.w = ""; for (int k = 0; k < s.l; k++) { int t = s.x[k].first; if (t < 0 || S[t].w.empty()) L[s.c[k]] = '.'; } s.n = compte(domaine(s)); for (auto [t, p] : s.x) if (t >= 0 && S[t].w.empty()) S[t].n = compte(domaine(S[t])); }
// découpe la disposition en mots, en gardant ceux qui n'ont pas changé
void construit() {
  map<pair<int,int>, string> avant; for (auto& z : S) if (!z.w.empty()) avant[{ z.c[0], z.c[1] - z.c[0] == 1 ? 0 : 1 }] = z.w;
  S.clear(); pris.clear(); string A = L; L.assign(W * H, '.'); vector<array<pair<int,int>, 2>> o(W * H, { make_pair(-1, 0), make_pair(-1, 0) });
  for (int d = 0; d < 2; d++) for (int a = 0; a < (d ? W : H); a++) { vector<int> r; auto pose = [&]() { if (r.size() >= 2) { Slot z; z.l = r.size(); z.c = r; z.gele = 0; for (int i = 0; i < z.l; i++) o[r[i]][d] = { (int)S.size(), i };
        auto t = avant.find({ r[0], d }); if (t != avant.end() && (int)t->second.size() == z.l) { z.w = t->second; pris[z.w]++; for (int i = 0; i < z.l; i++) L[r[i]] = z.w[i]; } S.push_back(z); } r.clear(); };
    for (int b = 0; b < (d ? H : W); b++) { int q = d ? b * W + a : a * W + b; if (g[q]) pose(); else r.push_back(q); } pose(); }
  for (auto& z : S) { int d = z.c[1] - z.c[0] == 1 ? 0 : 1; for (int q : z.c) z.x.push_back(o[q][1 - d]); }
  for (auto& z : S) z.n = compte(domaine(z));
}
// zone trop difficile : on vide les mots autour et on redessine seulement ce morceau
void redessine(int c) {
  int X = c % W, Y = c / W, R = RAY; auto dedans = [&](int q) { return abs(q % W - X) <= R + 1 && abs(q / W - Y) <= R + 1; };
  for (int i = 0; i < (int)S.size(); i++) for (int q : S[i].c) if (dedans(q)) { retire(i); break; }
  for (int i = 0; i < 1500; i++) { int x = X + alea(2 * R + 1) - R, y = Y + alea(2 * R + 1) - R; if (x < 1 || y < 1 || x >= W || y >= H) continue; int a = y * W + x, d = -local(a); g[a] ^= 1; d += local(a); if (d > 0 && exp(-d / (25 * pow(0.02, i / 1500.0))) * 4294967296.0 <= rng()) g[a] ^= 1; }
  construit();
}
int main(int, char** v) {
  ifstream f(v[1]); W = atoi(v[2]); H = atoi(v[3]); rng.seed(atoi(v[4])); string s; int k; while (f >> s >> k) if (s.size() < 16) M[s.size()].push_back({ s, k });
  for (int l = 2; l < 16; l++) { size_t n = (M[l].size() + 63) / 64; P[l].assign(l * 26, B(n, 0)); for (size_t i = 0; i < M[l].size(); i++) for (int p = 0; p < l; p++) P[l][p * 26 + M[l][i].s[p] - 'A'][i / 64] |= 1ull << (i % 64); }
  auto t0 = time(0); int sec = getenv("SEC") ? atoi(getenv("SEC")) : 50; dispose();
  L.assign(W * H, '.'); construit();
  long tour = 0; int mieux = 1e9;
  while (time(0) - t0 < sec) {
    tour++; int m = -1, reste = 0; double q = 1e18; for (int i = 0; i < (int)S.size(); i++) if (S[i].w.empty()) { reste++; double e = S[i].n / (double)S[i].l * (1 + alea(100) / 300.0) - (S[i].gele > tour ? 1e6 : 0); if (e < q) q = e, m = i; }
    if (m < 0) { for (int i = 0; i < W * H; i++) { if (i && i % W == 0) putchar('/'); putchar(g[i] ? '#' : L[i]); } putchar('\n'); fprintf(stderr, "%d mots, %ld tours, %lds\n", (int)S.size(), tour, time(0) - t0); return 0; }
    mieux = min(mieux, reste); Slot& z = S[m]; B d = domaine(z); vector<pair<int,int>> l;
    for (size_t w = 0; w < d.size(); w++) for (uint64_t x = d[w]; x; x &= x - 1) { int i = w * 64 + __builtin_ctzll(x); if (libre(M[z.l][i].s)) l.push_back({ alea(1000) + (M[z.l][i].f - 1) * 500 + pris[M[z.l][i].s] * 300, i }); }
    int essais = min<int>(l.size(), ESS), choix = -1; double note = -1e18; partial_sort(l.begin(), l.begin() + essais, l.end());
    for (int e = 0; e < essais; e++) { const string& w = M[z.l][l[e].second].s; double n = -l[e].first / 1500.0;
      for (int i = 0; i < z.l; i++) { int t = z.x[i].first; if (t < 0 || !S[t].w.empty() || L[z.c[i]] != '.') continue; L[z.c[i]] = w[i]; int c = compte(domaine(S[t])); L[z.c[i]] = '.'; n += c ? min(0.0, log(c / 40.0)) : -30; }
      if (n > note) note = n, choix = l[e].second; }
    // impossible, ou presque toujours bloquant : on retire des mots croisés
    if (choix < 0) { static map<int,int> durs; if (++durs[z.c[z.l / 2] / 4] > DUR) { durs.clear(); redessine(z.c[z.l / 2]); continue; } int nb = 0; vector<int> seuls; // un seul mot à retirer suffit-il ?
      for (int i = 0; i < z.l; i++) { int t = z.x[i].first; if (t < 0 || S[t].w.empty()) continue; char a = L[z.c[i]]; L[z.c[i]] = '.'; B d = domaine(z); bool ok = false; for (size_t w = 0; w < d.size() && !ok; w++) for (uint64_t x = d[w]; x && !ok; x &= x - 1) { auto& m = M[z.l][w * 64 + __builtin_ctzll(x)].s; ok = m[i] != a && libre(m); } L[z.c[i]] = a; if (ok) seuls.push_back(t); }
      if (!seuls.empty() && alea(CH)) { retire(seuls[alea(seuls.size())]); z.gele = tour + 2; continue; }
      for (auto [t, p] : z.x) if (t >= 0 && !S[t].w.empty() && (alea(3) || !nb)) { retire(t); nb++; } if (!nb) { for (auto& y : S) if (y.l == z.l && !y.w.empty() && alea(8) == 0) retire(&y - &S[0]); } z.gele = tour + 2; continue; }
    z.w = M[z.l][choix].s; pris[z.w]++; for (int i = 0; i < z.l; i++) L[z.c[i]] = z.w[i];
    for (auto [t, p] : z.x) if (t >= 0 && S[t].w.empty()) { S[t].n = compte(domaine(S[t])); if (!S[t].n) S[t].gele = tour + 2; }
  }
  fprintf(stderr, "échec : %d mots, il en restait %d au mieux\n", (int)S.size(), mieux); return 1;
}
