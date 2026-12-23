"use strict";
/* Carica i file della cartella dati/ e solo dopo avvia gli script del sito (i <link data-avvio> in index.html, nell'ordine in cui sono scritti).
   Un file che manca, è scritto male o non arriva in tempo finisce in CONFIG.mancanti: la sua sezione mostra un avviso, il resto funziona.
   Una singola riga sbagliata viene saltata. Il motivo è scritto nella console del browser (tasto F12). */
{
  const ATTESA = 8000; // millisecondi massimi per file
  const testo = v => typeof v === "string" && v.trim() !== "", forse = v => v == null || typeof v === "string";
  const giornoVero = v => typeof v === "string" && /^\d{4}-\d\d-\d\d(T.+)?$/.test(v) && !isNaN(new Date(v)) && new Date(v.slice(0, 10) + "T00:00Z").toISOString().slice(0, 10) === v.slice(0, 10);
  const link = v => forse(v), elenco = v => Array.isArray(v) && v.every(testo), siNo = v => v == null || typeof v === "boolean";
  // Per ogni file: i campi e come devono essere. Quelli con "forse", "link" e "siNo" si possono omettere
  const sanzioni = { nick: testo, motivo: forse, data: giornoVero, tolto: siNo, scadenza: (v, r) => v === "" || giornoVero(v) || v == null && r.tolto === true };
  const FILE = {
    news: { data: v => giornoVero(v) && v.length === 10, titolo: testo, testo, immagine: forse, link },
    staff: { nick: testo, ruolo: testo, bio: forse, skin: forse, azione: forse },
    ban: sanzioni,
    mute: sanzioni,
    store: { nome: testo, prezzo: testo, popolare: siNo, link, vantaggi: elenco },
    faq: { domanda: testo, risposta: testo, link, testoLink: (v, r) => r.link ? testo(v) : forse(v) }
  };
  const controlla = (nome, righe) => {
    if (righe === null && FILE[nome] === sanzioni) return null; // elenco non ancora collegato
    if (!Array.isArray(righe)) throw new Error("deve contenere un elenco tra parentesi quadre");
    const buone = righe.filter((r, i) => {
      const male = r && typeof r === "object" ? Object.keys(FILE[nome]).filter(k => !FILE[nome][k](r[k], r)) : ["riga"];
      if (male.length) console.warn(`dati/${nome}.json, riga ${i + 1} saltata: controlla ${male.join(", ")}`);
      return !male.length;
    });
    if (righe.length && !buone.length) throw new Error("nessuna riga valida");
    return buone.map(r => { const c = { ...r }; for (const k in FILE[nome]) if (c[k] == null && FILE[nome][k] !== siNo) c[k] = ""; return c; });
  };
  const carica = async nome => {
    let timer; const tardi = new Promise((_, no) => timer = setTimeout(() => no(new Error("non è arrivato in tempo")), ATTESA));
    const leggi = async () => { const r = await fetch(`/dati/${nome}.json`, { cache: "no-cache" }); if (!r.ok) throw new Error(`risposta ${r.status}`); return controlla(nome, await r.json()); };
    try { CONFIG[nome] = await Promise.race([leggi(), tardi]); }
    catch (e) { console.error(`dati/${nome}.json non caricato: ${e.message}`); CONFIG[nome] = FILE[nome] === sanzioni ? null : []; CONFIG.mancanti.add(nome); }
    clearTimeout(timer);
  };
  CONFIG.mancanti = new Set();
  const pagina = new Promise(ok => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ok, { once: true }) : ok());
  Promise.all([pagina, ...Object.keys(FILE).map(carica)]).then(() => document.querySelectorAll("link[data-avvio]").forEach(l => {
    const s = document.createElement("script"); s.src = l.href; s.async = false; document.body.append(s); // async = false: partono in ordine
  }));
}
