// Un emblème au trait et une couleur par domaine
const COULEUR = { maths: "#1f4e79", logique: "#46407a", lit: "#8a2346", lang: "#84470f", hist: "#6b4030", geo: "#17665a", sci: "#0e5a72", nat: "#3d6b2b", astro: "#262d63", cine: "#4a2b33", mus: "#6a2f72", art: "#a33a28", sport: "#2a6090", myth: "#75570f", tech: "#3c4a52", gastro: "#a04619", philo: "#5a4470", eco: "#2b5e4a" };
const embleme = (() => {
  const T = {
    maths: '<path d="M6 25 16 6l10 19z"/><path d="M16 6v19M11 16h10"/>',
    logique: '<rect x="5" y="5" width="9" height="9"/><circle cx="22.500" cy="9.500" r="4.500"/><path d="M9.500 18l5 9h-10z"/><path d="M22.500 18v9M18 22.500h9"/>',
    lit: '<path d="M16 9c-3-3-7-3-11-3v18c4 0 8 0 11 3 3-3 7-3 11-3V6c-4 0-8 0-11 3zM16 9v18"/>',
    lang: '<path d="M5 6h16v11H12l-4 4v-4H5z"/><path d="M24 11h3v11h-3v4l-4-4h-6"/>',
    hist: '<path d="M4 11 16 5l12 6zM5 27h22M7 23h18M8 12v11M13.500 12v11M18.500 12v11M24 12v11"/>',
    geo: '<circle cx="16" cy="16" r="11"/><path d="M5 16h22M16 5c4 3 5 7 5 11s-1 8-5 11c-4-3-5-7-5-11s1-8 5-11z"/>',
    sci: '<path d="M12 5h8M13 5v8L6 25c-.5 1 0 2 1 2h18c1 0 1.500-1 1-2l-7-12V5M9.500 19h13"/>',
    nat: '<path d="M7 26C5 14 12 6 26 6c0 14-7 21-17 18M7 26c3-7 7-11 12-13"/>',
    astro: '<circle cx="16" cy="16" r="6"/><path d="M10.500 18.500C6 21 3.500 23 4.500 24.500c1.500 2 9-1 15.500-6s9.500-9.500 8-11c-1-1-4 0-8 2.200"/>',
    cine: '<rect x="4" y="12" width="24" height="15"/><path d="M4 12l1-5 23-2v5M11 6.500l3 5M19 6l3 5"/>',
    mus: '<circle cx="9" cy="24" r="3.500"/><circle cx="23" cy="21" r="3.500"/><path d="M12.500 24V8l14-3v16M12.500 12l14-3"/>',
    art: '<path d="M16 5C9 5 5 10 5 16s5 11 10 11c3 0 2-3 1.500-4.500C16 20 18 19 20 19h3c3 0 4-2 4-4 0-6-5-10-11-10z"/><circle cx="11" cy="13" r="1.300"/><circle cx="17" cy="10" r="1.300"/><circle cx="10.500" cy="19" r="1.300"/>',
    sport: '<path d="M10 5h12v8c0 4-3 7-6 7s-6-3-6-7zM10 8H5c0 5 2 7 5.500 7M22 8h5c0 5-2 7-5.500 7M16 20v4M10 27h12v-3H10z"/>',
    myth: '<path d="M18 4 7 18h8l-2 10 12-15h-8z"/>',
    tech: '<rect x="9" y="9" width="14" height="14"/><path d="M13 13h6v6h-6zM12 9V4M16 9V4M20 9V4M12 28v-5M16 28v-5M20 28v-5M9 12H4M9 16H4M9 20H4M28 12h-5M28 16h-5M28 20h-5"/>',
    gastro: '<path d="M8 4v8c0 2 1 3 2.500 3S13 14 13 12V4M10.500 4v24M22 28V4c-4 2-5 7-5 13h5"/>',
    philo: '<path d="M16 27V11M9 27h14M6 9l10-3 10 3M6 9l-3 9h6zM26 9l-3 9h6z"/>',
    eco: '<path d="M4 27h24M7 27v-7h4v7M14 27V14h4v13M21 27V8h4v19M6 13l7-6 4 2 7-5"/>',
  };
  return (d) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${T[d]}</svg>`;
})();
