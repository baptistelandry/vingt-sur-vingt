// Connexion temps réel au serveur : salles de jeu, présence, messages personnels
const Reseau = (() => {
  const salles = new Map();
  let ws = null, ouverture = null, essai = 0, cle, surMessage = () => {};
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
        ok();
      };
      ws.onmessage = (e) => { const m = JSON.parse(e.data); m.t === "pairs" ? salles.get(m.salle)?.recoit(m.pairs) : surMessage(m); };
      ws.onclose = () => {
        clearTimeout(garde); ouverture = null; non(new Error("indisponible"));
        if (salles.size) setTimeout(() => connecte().catch(() => {}), Math.min(8000, 500 * 2 ** essai++));
      };
    }));
  }
  return { ecoute(f) { surMessage = f; }, async join(nom) {
    await connecte();
    let pairs = [], fns = new Set();
    const s = { nom, moi: {}, recoit(p) { pairs = p; fns.forEach((f) => f(p)); } };
    salles.set(nom, s);
    envoie({ t: "entre", salle: nom, presence: {} });
    return {
      peers: () => pairs,
      presence(patch) {
        for (const [k, v] of Object.entries(patch)) v === null ? delete s.moi[k] : (s.moi[k] = v);
        envoie({ t: "presence", salle: nom, presence: s.moi });
      },
      onPeers(f) { fns.add(f); if (pairs.length) queueMicrotask(() => f(pairs)); },
      leave() { fns.clear(); salles.delete(nom); envoie({ t: "sort", salle: nom }); },
    };
  } };
})();
