// Fabrique des grilles de mots fléchés : une disposition au hasard, puis un remplissage par retours en arrière.
// Usage : fleches <mots.txt> <largeur> <hauteur> <nombre> <force> <graine> ; mots.txt : MOT force
// Sortie : une grille par ligne, rangées séparées par « / », « # » pour une case de définitions.
#include <bits/stdc++.h>
using namespace std;
typedef vector<uint64_t> B;
int W, H, F; mt19937 rng;
struct Mot { string s; int f; };
vector<Mot> M[16]; vector<B> P[16]; // P[longueur][position*26+lettre]
struct Slot { int l; vector<int> c; B d; int n; bool mis; vector<pair<int,int>> x; };
const long LIM = 6000;
int alea(int n) { return rng() % n; }
int compte(const B& b) { int n = 0; for (auto x : b) n += __builtin_popcountll(x); return n; }
vector<char> g; // 1 = case de définitions
int cout_(bool strict) { // défauts de la disposition
  int k = 0; vector<int> u(W * H, 0);
  auto suite = [&](vector<int>& r) { int l = r.size(); if (l >= 2) { for (int c : r) u[c]++; if (l == 2) k += 5; int m = F == 1 ? 6 : 7; if (l > m + 2) k += (l - m - 2) * 25; else if (l > m) k += (F == 1 ? 9 : 3) * (l - m); } r.clear(); };
  for (int y = 0; y < H; y++) { vector<int> r; for (int x = 0; x < W; x++) if (g[y * W + x]) suite(r); else r.push_back(y * W + x); suite(r); }
  for (int x = 0; x < W; x++) { vector<int> r; for (int y = 0; y < H; y++) if (g[y * W + x]) suite(r); else r.push_back(y * W + x); suite(r); }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int c = y * W + x;
    if (!g[c]) { if (!u[c]) k += 400; else if (u[c] == 1 && x && y) k += 14; }
    else { bool d = x + 2 < W && !g[c + 1] && !g[c + 2], b = y + 2 < H && !g[c + W] && !g[c + 2 * W]; if (x && y) { if (!d && !b) k += 200; else if (!d || !b) k += 6; k += F == 1 ? 2 : 9; if (x + 1 < W && g[c + 1]) k += 25; if (y + 1 < H && g[c + W]) k += 25; } } }
  return k;
}
void dispose() {
  g.assign(W * H, 0);
  for (int x = 0; x < W; x += 2) g[x] = 1; for (int y = 0; y < H; y += 2) g[y * W] = 1;
  int n = (W - 1) * (H - 1) * (F == 3 ? 15 : 16) / 100; while (n) { int c = (1 + alea(H - 1)) * W + 1 + alea(W - 1); if (!g[c]) g[c] = 1, n--; }
  int pas = (F == 1 ? 300 : 3000) + alea(F == 1 ? 1500 : 6000); double f = pow(0.03, 1.0 / pas), T = 40; int k = cout_(1);
  for (int i = 0; i < pas; i++, T *= f) {
    int a = (1 + alea(H - 1)) * W + 1 + alea(W - 1), b = -1; if (alea(3)) { b = (1 + alea(H - 1)) * W + 1 + alea(W - 1); if (g[a] == g[b]) continue; g[b] ^= 1; } g[a] ^= 1;
    int q = cout_(1); if (q <= k || exp((k - q) / T) * 4294967296.0 > rng()) k = q; else { g[a] ^= 1; if (b >= 0) g[b] ^= 1; }
  }
}
vector<Slot> S; string L; long noeuds; set<string> pris;
bool remplit(int reste) {
  if (!reste) return true;
  if (++noeuds > LIM) return false;
  int m = -1; double v = 1e18; for (int i = 0; i < (int)S.size(); i++) if (!S[i].mis) { double q = S[i].n / (double)S[i].l; if (q < v) v = q, m = i; }
  Slot& s = S[m]; vector<pair<int,int>> l;
  for (size_t w = 0; w < s.d.size(); w++) for (uint64_t x = s.d[w]; x; x &= x - 1) { int i = w * 64 + __builtin_ctzll(x); int f = M[s.l][i].f, r = alea(1000); l.push_back({ F == 1 ? r + (f - 1) * 600 : F == 2 ? r + abs(f - 2) * 100 : r + (3 - f) * 150, i }); }
  int essais = min<int>(l.size(), 14); partial_sort(l.begin(), l.begin() + essais, l.end());
  s.mis = true;
  for (int e = 0; e < essais; e++) {
    const string& w = M[s.l][l[e].second].s; if (pris.count(w)) continue;
    bool jumeau = false; for (int d = 1; d <= 2 && !jumeau; d++) if (w.size() > 3 && pris.count(w.substr(0, w.size() - d))) jumeau = true; for (string z : { "S", "E", "ES" }) if (pris.count(w + z)) jumeau = true; if (jumeau) continue;
    vector<tuple<int, B, int>> av; bool bon = true;
    for (int i = 0; i < s.l && bon; i++) for (auto [t, p] : s.x[i] .first >= 0 ? vector<pair<int,int>>{ s.x[i] } : vector<pair<int,int>>{}) { Slot& o = S[t]; if (o.mis) continue; av.push_back({ t, o.d, o.n }); const B& q = P[o.l][p * 26 + w[i] - 'A']; for (size_t k = 0; k < o.d.size(); k++) o.d[k] &= q[k]; o.n = compte(o.d); if (!o.n) { bon = false; break; } }
    if (bon) { string sv = L; for (int i = 0; i < s.l; i++) L[s.c[i]] = w[i]; pris.insert(w); if (remplit(reste - 1)) return true; pris.erase(w); L = sv; }
    for (auto& [t, d, n] : av) S[t].d = d, S[t].n = n;
    if (noeuds > LIM) break;
  }
  s.mis = false; return false;
}
int main(int c, char** v) {
  ifstream f(v[1]); W = atoi(v[2]); H = atoi(v[3]); int N = atoi(v[4]); F = atoi(v[5]); rng.seed(atoi(v[6])); string s; int k;
  while (f >> s >> k) if (s.size() < 16 && k <= (F == 1 ? 2 : 3)) M[s.size()].push_back({ s, k });
  for (int l = 2; l < 16; l++) { size_t n = (M[l].size() + 63) / 64; P[l].assign(l * 26, B(n, 0)); for (size_t i = 0; i < M[l].size(); i++) for (int p = 0; p < l; p++) P[l][p * 26 + M[l][i].s[p] - 'A'][i / 64] |= 1ull << (i % 64); }
  auto t0 = time(0); int fait = 0;
  while (fait < N && time(0) - t0 < (getenv("SEC") ? atoi(getenv("SEC")) : 50)) {
    dispose(); int q0 = cout_(1); if (getenv("VOIR")) fprintf(stderr, "%d ", q0); if (q0 > 380 + W * H * 3) continue;
    for (int essai = 0; essai < 6; essai++) {
      S.clear(); L.assign(W * H, '.'); pris.clear(); noeuds = 0; vector<array<pair<int,int>, 2>> o(W * H, { make_pair(-1, 0), make_pair(-1, 0) }); bool bon = true;
      for (int d = 0; d < 2; d++) for (int a = 0; a < (d ? W : H); a++) { vector<int> r; auto pose = [&]() { if (r.size() >= 2) { Slot z; z.l = r.size(); z.c = r; if (z.l > 12 || M[z.l].empty()) bon = false; else { z.d.assign((M[z.l].size() + 63) / 64, ~0ull); if (M[z.l].size() % 64) z.d.back() = (1ull << (M[z.l].size() % 64)) - 1; z.n = M[z.l].size(); z.mis = false; for (int i = 0; i < z.l; i++) o[r[i]][d] = { (int)S.size(), i }; S.push_back(z); } } r.clear(); };
        for (int b = 0; b < (d ? H : W); b++) { int q = d ? b * W + a : a * W + b; if (g[q]) pose(); else r.push_back(q); } pose(); }
      if (!bon) break;
      vector<int> dir; for (auto& z : S) { int d = z.c[1] - z.c[0] == 1 ? 0 : 1; for (int q : z.c) z.x.push_back(o[q][1 - d]); }
      if (remplit(S.size())) { for (int i = 0; i < W * H; i++) { if (i && i % W == 0) putchar('/'); putchar(g[i] ? '#' : L[i]); } putchar('\n'); fflush(stdout); fait++; break; }
    }
  }
  fprintf(stderr, "%dx%d force %d : %d grilles en %lds\n", W, H, F, fait, time(0) - t0);
}
