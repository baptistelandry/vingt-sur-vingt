// Connexion temps réel au serveur : salles de jeu, présence, messages personnels
const Reseau = (() => {
  const salles = new Map();
  let ws = null, ouverture = null, essai = 0, cle, surMessage = () => {}, surBac = null, rentre = () => null;
  try { cle = sessionStorage.getItem("vsv-cle"); } catch {}
  if (!cle) { cle = crypto.getRandomValues(new Uint32Array(4)).join("-"); try { sessionStorage.setItem("vsv-cle", cle); } catch {} }
  const envoie = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
  function connecte() {
    return (ouverture ||= new Promise((ok, non) => {
      ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`);
      const garde = setTimeout(() => ws.close(), 8000);
      ws.onopen = () => {
        clearTimeout(garde); essai = 0;
        envoie({ t: "salut", cle });
        for (const s of salles.values()) envoie({ t: "entre", salle: s.nom, presence: s.moi });
        const b = rentre(); if (b) envoie({ t: "bac", ...b });
        ok();
      };
      ws.onmessage = (e) => { const m = JSON.parse(e.data); m.t === "bac" ? surBac?.(m) : m.t === "pairs" ? salles.get(m.salle)?.recoit(m) : m.t === "delta" ? salles.get(m.salle)?.change(m.maj) : surMessage(m); };
      ws.onclose = () => {
        clearTimeout(garde); ouverture = null; non(new Error("indisponible"));
        if (salles.size || rentre()) setTimeout(() => connecte().catch(() => {}), Math.min(8000, 500 * 2 ** essai++));
      };
    }));
  }
  return { ecoute(f) { surMessage = f; }, envoie,
  // mini-bac : ce que le serveur envoie, et comment revenir après une coupure
  async bac(f, r) { surBac = f; rentre = r; await connecte(); }, async join(nom) {
    await connecte();
    // liste complète à l'entrée, puis seulement les changements de chacun
    const tous = new Map(), fns = new Set();
    let pairs = [], vous = "";
    const refait = () => { pairs = [...tous].map(([peer, presence]) => ({ peer, presence, sameTab: peer === vous })); fns.forEach((f) => f(pairs)); };
    const s = { nom, moi: {},
      recoit(m) { vous = m.vous; tous.clear(); m.pairs.forEach((p) => tous.set(p.peer, p.presence)); refait(); },
      change(maj) {
        for (const [peer, remplace, x] of maj) {
          if (!x) { tous.delete(peer); continue; }
          const n = remplace ? {} : { ...tous.get(peer) };
          for (const [k, v] of Object.entries(x)) v === null ? delete n[k] : (n[k] = v);
          tous.set(peer, n);
        }
        refait();
      } };
    salles.set(nom, s);
    envoie({ t: "entre", salle: nom, presence: {} });
    return {
      peers: () => pairs,
      presence(patch) {
        for (const [k, v] of Object.entries(patch)) v === null ? delete s.moi[k] : (s.moi[k] = v);
        envoie({ t: "presence", salle: nom, presence: patch });
      },
      onPeers(f) { fns.add(f); if (pairs.length) queueMicrotask(() => f(pairs)); },
      leave() { fns.clear(); salles.delete(nom); envoie({ t: "sort", salle: nom }); },
    };
  } };
})();
