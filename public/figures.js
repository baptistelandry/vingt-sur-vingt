// Dessins des énigmes : le serveur envoie des formes simples, le navigateur les trace en SVG.
const Figures = (() => {
  const f1 = (n) => Math.round(n * 10) / 10;
  const poly = (n, x, y, t, d = -90) => Array.from({ length: n }, (_, i) => { const a = (d + (i * 360) / n) * Math.PI / 180; return `${f1(x + t * Math.cos(a))},${f1(y + t * Math.sin(a))}`; }).join(" ");
  const TRACES = {
    rond: (x, y, t) => `<circle cx="${x}" cy="${y}" r="${t * 0.92}"/>`,
    carre: (x, y, t) => `<rect x="${x - t * 0.86}" y="${y - t * 0.86}" width="${t * 1.72}" height="${t * 1.72}"/>`,
    bloc: (x, y, t) => `<rect x="${x - t}" y="${y - t}" width="${t * 2}" height="${t * 2}"/>`,
    rect: (x, y, t, h) => `<rect x="${x - t * 0.86}" y="${y - h * 0.86}" width="${t * 1.72}" height="${h * 1.72}"/>`,
    tri: (x, y, t) => `<polygon points="${poly(3, x, y + t * 0.18, t * 1.12)}"/>`,
    los: (x, y, t) => `<polygon points="${x},${y - t * 1.1} ${x + t * 0.75},${y} ${x},${y + t * 1.1} ${x - t * 0.75},${y}"/>`,
    penta: (x, y, t) => `<polygon points="${poly(5, x, y + t * 0.05, t * 1.02)}"/>`,
    etoile: (x, y, t) => { const a = poly(5, x, y, t * 1.12).split(" "), b = poly(5, x, y, t * 0.47, -54).split(" "); return `<polygon points="${a.map((p, i) => p + " " + b[i]).join(" ")}"/>`; },
    croix: (x, y, t) => { const a = t * 0.33, b = t; return `<polygon points="${[[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]].map(([u, v]) => `${f1(x + u)},${f1(y + v)}`).join(" ")}"/>`; },
    fleche: (x, y, t) => `<polygon points="${[[0, -t], [t * 0.62, -t * 0.2], [t * 0.24, -t * 0.2], [t * 0.24, t], [-t * 0.24, t], [-t * 0.24, -t * 0.2], [-t * 0.62, -t * 0.2]].map(([u, v]) => `${f1(x + u)},${f1(y + v)}`).join(" ")}"/>`,
  };
  const forme = ([nom, x, y, t, rot, plein, h]) => (TRACES[nom] ? `<g class="p${+plein | 0}"${rot ? ` transform="rotate(${+rot} ${+x} ${+y})"` : ""}>${TRACES[nom](+x, +y, +t, +h || 0)}</g>` : "");
  const POINTS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  const domino = (d) => `<g class="p0"><rect x="28" y="6" width="44" height="88" rx="6"/><path d="M34 50H66"/></g><g class="p2">${d.map((n, i) => (POINTS[n] || []).map(([u, v]) => `<circle cx="${50 + u * 12}" cy="${28 + i * 44 + v * 12}" r="3.6"/>`).join("")).join("")}</g>`;
  const interieur = (x) => (Array.isArray(x) ? x.map(forme).join("") : x?.d ? domino(x.d) : `<text x="50" y="52" class="${x === "?" ? "inconnu" : ""}">${String(x ?? "").replace(/[^\dA-F?−]/g, "")}</text>`);
  const svg = (l, h, dedans, nom) => `<svg viewBox="0 0 ${l} ${h}" role="img" aria-label="${nom}">${dedans}</svg>`;
  const dans = (x, y, dedans, cadre = true) => `<g transform="translate(${x} ${y})">${cadre ? '<rect class="case" width="100" height="100"/>' : ""}${dedans}</g>`;

  // figure de l'énoncé
  function enonce(f) {
    if (f.t === "pyramide") {
      const n = f.cases.length;
      return svg(n * 100 + 4, n * 62 + 4, f.cases.map((l, y) => l.map((v, i) => `<g transform="translate(${2 + (n - l.length) * 50 + i * 100} ${2 + y * 62})"><rect class="case" width="100" height="62"/><text x="50" y="33" class="${v === "?" ? "inconnu" : ""}">${String(v).replace(/[^\d?]/g, "")}</text></g>`).join("")).join(""), "Pyramide de nombres");
    }
    if (f.t === "triangles") {
      const l = [], L = 300, H = 230;
      for (let i = 0; i <= f.m; i++) l.push(`M${L / 2} 8L${10 + (i * (L - 20)) / f.m} ${H}`);
      for (let j = 1; j <= f.h; j++) { const k = j / f.h, y = 8 + (H - 8) * k; l.push(`M${f1(L / 2 - (L / 2 - 10) * k)} ${f1(y)}L${f1(L / 2 + (L / 2 - 10) * k)} ${f1(y)}`); }
      return svg(L, H + 8, `<path class="trait" d="${l.join("")}"/>`, "Triangle découpé par des lignes");
    }
    const n = f.n, h = Math.ceil(f.cases.length / n);
    return svg(n * 100 + 4, h * 100 + 4, f.cases.map((x, i) => (x === null ? "" : dans(2 + (i % n) * 100, 2 + Math.floor(i / n) * 100, interieur(x)))).join(""), "Figure de l'énoncé");
  }
  // largeur conseillée, pour garder des cases de taille comparable
  const largeur = (f) => (f.t === "pyramide" ? f.cases.length * 74 : f.t === "triangles" ? 300 : f.n === 1 ? 130 : f.n * (f.n > 4 ? 88 : f.t === "patron" ? 62 : 84));
  return { enonce, largeur, choix: (x, nom) => svg(100, 100, interieur(x), nom) };
})();
