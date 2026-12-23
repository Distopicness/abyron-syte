"use strict";
/* ---------- Rune e mappa del sito ----------
   Ogni pianeta del sistema solare è una parte del sito e si accende quando si trovano tutte le sue rune.
   titolo e testo: la scheda del pianeta; breve: il nome nell'elenco. rune: [numero della runa nell'elenco più sotto, indizio, dove porta il tasto, scritta del tasto (senza gli ultimi due: niente tasto)] */
const MAP = {
  faction: { nome: "Faction", titolo: "Come entrare", breve: "Come entrare", testo: "L'indirizzo, le versioni e i passaggi per il primo accesso.", vai: ["/entra", "Come entrare"], rune: [
    [0, "Guarda nel buio, sul bordo sinistro di questo cielo."],
    [2, "Bedrock deve ancora arrivare, ma dietro il suo riquadro c'è già qualcosa.", "#bedrock", "Vai a Bedrock"],
    [3, "La modalità Faction è in arrivo: qualcosa spunta sopra il suo riquadro.", "#fac", "Vai alla Faction"],
    [19, "Chi segue i passaggi per entrare arriva fino al bordo destro della pagina.", "/entra", "Come entrare"]] },
  parkour: { nome: "Parkour", titolo: "News e community", breve: "News", testo: "Le novità del server, le risposte alle domande e il posto dove ritrovarsi.", vai: ["/news", "Leggi le news"], rune: [
    [5, "L'ultima novità copre qualcosa sul fianco.", "/news", "Leggi le news"],
    [6, "Scendi tra le notizie più vecchie e tieni d'occhio il bordo destro.", "/news", "Leggi le news"],
    [4, "Dove si ritrova la community, in alto a destra, c'è un segno in più.", ".discord", "Vai a Discord"],
    [17, "Tra le domande frequenti ce n'è una che nessuno ha fatto.", "/faq", "Apri le FAQ"]] },
  build: { nome: "Build", titolo: "Staff e candidature", breve: "Staff", testo: "Chi tiene in piedi il server e come farne parte.", vai: ["/candidature", "Candidature"], rune: [
    [13, "Lo staff si presenta nella home, ma sul bordo destro c'è un ospite.", ".crew", "Vai allo staff"],
    [16, "Scopri di cosa si occupa ognuno: il segno è accanto all'elenco.", "/staff", "Conosci lo staff"],
    [10, "Il secondo ruolo aperto tiene qualcosa nascosto sotto di sé.", "/candidature", "Candidature"],
    [11, "Chi legge i requisiti fino in fondo trova un segno sul bordo sinistro.", "/candidature", "Candidature"]] },
  ice: { nome: "Glacia", titolo: "Regole e ban", breve: "Regole e ban", testo: "Cosa si può fare, cosa no e che cosa succede a chi non rispetta le regole.", vai: ["/regole", "Leggi le regole"], rune: [
    [9, "Il riquadro più importante delle regole nasconde un segno sopra di sé.", "/regole", "Leggi le regole"],
    [7, "Conosci le regole su gameplay e griefing? Aprile e guarda sotto le categorie.", "/regole", "Leggi le regole"],
    [8, "Chi ha il client pulito non teme l'ultima categoria, né il bordo sinistro.", "/regole", "Leggi le regole"],
    [12, "Tra i ban c'è chi ha lasciato un segno sul bordo destro.", "/ban", "Guarda i ban"]] },
  giant: { nome: "Anulos", titolo: "Store e statistiche", breve: "Store e stats", testo: "Come sostenere il server e quanti giocatori ci sono ogni giorno.", vai: ["/store", "Apri lo store"], rune: [
    [14, "Il primo pacchetto dello store ha qualcosa di fianco.", "/store", "Apri lo store"],
    [15, "In fondo allo store, a sinistra, c'è qualcosa che non è in vendita.", "/store", "Apri lo store"],
    [18, "Guarda dove si contano i giocatori: c'è un numero che non torna.", "/statistiche", "Apri le statistiche"]] }
};
// in che pagina sta ogni runa, ricavato dal tasto del suo indizio: tutto il resto è nella home
const PLACE = { "/entra": "Come entrare", "/news": "News", "/faq": "FAQ", "/staff": "Staff", "/candidature": "Candidature", "/regole": "Regole", "/ban": "Ban", "/store": "Store", "/statistiche": "Statistiche" };
// quanto è completa la mappa: la usano le rune, il sistema solare e l'hub
const quest = { found: [], draw: null, count: n => MAP[n].rune.filter(q => quest.found.includes(q[0])).length, full: n => quest.count(n) === MAP[n].rune.length, where: n => { const o = {}; MAP[n].rune.forEach(([i, , to]) => { const p = o[PLACE[to] || "Home"] ??= [0, 0]; p[1]++; if (quest.found.includes(i)) p[0]++; }); return Object.entries(o).map(([k, [a, b]]) => `${k}\u00a0${a}/${b}`).join(" · "); }, get lit() { return Object.keys(MAP).filter(quest.full).length; }, get done() { return quest.lit === Object.keys(MAP).length; } };
{
  // segno, dove sta, lato, punto lungo il lato (0-1), colore o pannello che deve essere aperto
  // lato: l r t b = accanto all'elemento; "<" ">" = vicino al bordo dello schermo; "in" = dentro l'elemento (con css). Se il posto è occupato va in quello libero più vicino, sempre intera
  const PRIZE = 1; // questa runa non è nascosta: compare sul sole quando tutti i pianeti sono accesi
  const RUNE = [
    ["M7 3v18M7 5l10 6-10 6", "#dusk", "in", "left:12px;top:62%", "#7F5BC4"],
    ["M12 3l6 9-6 9-6-9zM12 9v6", "#abyss", "in", "", "#8FE3FF"],
    ["M6 4h12M12 4v16M8 14h8", "#bedrock", "r", .7],
    ["M7 3v18M17 3v18M7 8h10M7 15h10", "#fac", "t", .8],
    ["M6 20l6-16 6 16M12 12v8", ".discord .back", "in", "right:14px;top:17%", "#5F69C9"],
    ["M6 4l12 8-12 8M6 12h6", "#news-lista li:nth-child(1)", "l", .7],
    ["M8 3v18M8 3h8v7H8", "[data-page=news] .wrap", ">", .86],
    ["M6 6h12v12H6zM12 2v4M12 18v4", ".tabs", "b", .72, "", "#p2"],
    ["M5 5l7 7 7-7M12 12v9M8 17h8", "[data-page=regole] .wrap", "<", .5, "", "#p3"],
    ["M7 3v12l5 6 5-6V3", "[data-page=regole] .callout", "t", .86],
    ["M17 3v18M17 5L7 11l10 6", "#jobs li:nth-child(2)", "b", .64],
    ["M12 3l7 6-7 6-7-6zM12 15v6", "[data-page=candidature] .wrap", "<", .72],
    ["M6 3v18h12M6 12h8", "[data-page=ban] .wrap", ">", .3],
    ["M18 3v18H6M18 9h-8", ".crew .wrap", ">", .3],
    ["M4 8l8-5 8 5M6 8v12M18 8v12", ".pack:nth-child(1)", "l", .55],
    ["M5 4h14l-7 8zM12 12v9", "[data-page=store] .wrap", "<", .93],
    ["M7 3v18M7 12h10M17 7v10", "[data-page=staff] .wrap", ">", .6],
    ["M12 3v5M12 16v5M12 8l4 4-4 4-4-4z", "[data-page=faq] .wrap", "<", .55],
    ["M6 3h12v8l-6 4-6-4zM12 15v6", "#stats", "in", "right:92px;top:26px"],
    ["M6 21V9l6-6 6 6v12M6 14h12", "[data-page=entra] .wrap", ">", .6]
  ];
  const BOOK = "rune-2"; // cambia questo nome per azzerare le rune trovate da tutti
  let found = []; try { found = JSON.parse(localStorage.getItem(BOOK)) || []; } catch {}
  found = [...new Set(found)].filter(n => Number.isInteger(n) && RUNE[n]);
  quest.found = found; const draw = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, bag = $("#bag"), win = $("#runes");
  const show = () => {
    const n = found.length, all = n === RUNE.length;
    bag.hidden = !n; bag.innerHTML = draw(RUNE[found[0] ?? 0][0]) + `<span>${n}/${RUNE.length}</span>`; bag.setAttribute("aria-label", `Rune trovate: ${n} di ${RUNE.length}`);
    quest.gems = list => { const o = el("div", "gems"); o.append(...list.map(i => { const got = found.includes(i), s = el("i", got ? "got" : "", got ? "" : "?"); if (got) s.innerHTML = draw(RUNE[i][0]); return s; })); return o; };
    $("#runes-n").textContent = all ? "Complimenti, hai trovato tutte le rune! Il sole è acceso." : quest.done ? "Tutti i pianeti sono accesi. L'ultima runa ti aspetta sul sole, nella home." : `Ne hai ${n} su ${RUNE.length}. Trova quelle di una sezione per accendere il suo pianeta: gli indizi sono nella mappa, nella home.`;
    const line = (n, name, list, full) => { const o = el("div", full ? "orb full" : "orb"); o.dataset.n = n; o.append(el("i"), el("b", "", name), quest.gems(list)); if (MAP[n]) $("b", o).append(el("small", "", quest.where(n))); return o; };
    $("#slots").replaceChildren(...Object.entries(MAP).map(([k, m]) => line(k, m.titolo, m.rune.map(q => q[0]), quest.full(k))), line("hub", "Il sole", [PRIZE], quest.done)); $("#runes-hub").hidden = !quest.done;
    const p = $("#prize"); p.hidden = !all || !CONFIG.rune.premio; p.textContent = CONFIG.rune.premio;
  };
  const placed = [], SIZE = 40;
  function place() {
    const main = $("main"), base = main.getBoundingClientRect(), page = $("[data-page]:not([hidden])", main), wall = room.taken(page, base), W = root.clientWidth, r = SIZE / 2 - 3; // il segno è più piccolo del tasto
    for (const { b, host, box, side, at, open } of placed) {
      if (host.matches(".tilt.on")) continue; // inclinato: le misure non valgono
      const q = host.getBoundingClientRect(), w = box.getBoundingClientRect(); b.hidden = !q.width || (!!open && $(open).hidden); if (b.hidden) continue;
      const out = SIZE / 2 + 4, X = { l: q.left - out, r: q.right + out, "<": out + 8, ">": W - out - (W > 1340 ? 84 : 8) }[side] ?? q.left + at * (q.width - SIZE) + SIZE / 2, Y = { t: q.top - out, b: q.bottom + out }[side] ?? q.top + at * (q.height - SIZE) + SIZE / 2;
      const part = box.closest("section").getBoundingClientRect(), area = [4, part.top - base.top + 4, W - 4, part.bottom - base.top - 4];
      const [x, y] = room.near(wall, X - base.left, Y - base.top, r, 1, area) || [X - base.left, Y - base.top]; wall.push([x - r, y - r, x + r, y + r]);
      b.style.left = x - SIZE / 2 + base.left - w.left - box.clientLeft + "px"; b.style.top = y - SIZE / 2 + base.top - w.top - box.clientTop + "px";
    }
  }
  RUNE.forEach(([d, where, side, at, color, open], i) => {
    const host = $(where); if (!host) return;
    const b = el("button", "rune"), inside = side === "in", box = inside ? host : host.closest(".abyss,.wrap"); b.type = "button"; b.innerHTML = draw(d);
    if (inside) b.style.cssText = at; else { placed.push({ b, host, box, side, at, open }); if (host !== box) host.classList.add("over"); }
    if (color) b.style.setProperty("--rune", color);
    const mark = () => { b.classList.add("got"); b.setAttribute("aria-label", "Runa già trovata"); };
    b.setAttribute("aria-label", "Runa nascosta"); if (found.includes(i)) mark();
    b.onclick = e => {
      e.stopPropagation(); if (found.includes(i)) return;
      found.push(i); try { localStorage.setItem(BOOK, JSON.stringify(found)); } catch {}
      mark(); b.classList.add("pop"); show(); dispatchEvent(new Event("runa"));
      const k = Object.keys(MAP).find(k => MAP[k].rune.some(q => q[0] === i));
      if (found.length < RUNE.length) return toast(!k ? "Hai preso la runa del sole" : !quest.full(k) ? `Runa trovata: ${quest.count(k)} di ${MAP[k].rune.length} per ${MAP[k].titolo}` : quest.done ? "Tutti i pianeti sono accesi! Torna al sole, nella home" : `${MAP[k].titolo}: pianeta acceso! ${quest.lit} su ${Object.keys(MAP).length}`);
      $("#toast").hidden = true; $$("dialog[open]").forEach(x => x.close()); win.showModal();
    };
    box.append(b);
    if (i === PRIZE) { b.classList.add("won"); b.hidden = true; addEventListener("runa-sole", e => { b.hidden = e.detail === null || found.includes(i); if (!b.hidden) b.style.top = e.detail + "px"; }); b.addEventListener("click", () => setTimeout(() => b.hidden = true, 1100)); }
  });
  bag.onclick = () => win.showModal(); $("#runes-x").onclick = () => win.close(); $("#runes-hub").onclick = () => { win.close(); explore.open(() => dispatchEvent(new Event("runa"))); }; shutOutside(win); show();
  const watch = new ResizeObserver(place); new Set(placed.flatMap(p => [p.box, p.host])).forEach(n => watch.observe(n)); ["resize", "click", "keyup"].forEach(n => addEventListener(n, place)); // clic e tasti possono cambiare scheda
}

/* ---------- Pagine: ogni indirizzo (/regole, /entra/java...) mostra solo la sua sezione ----------
   Tutti gli indirizzi aprono index.html (l'elenco è in vercel.json): qui si sceglie cosa mostrare. Quelli che non esistono ricevono 404.html.
   /statistiche è una finestra sopra la pagina in cui si era: history.state.sotto ricorda quale. A ogni cambio parte l'evento "pagina" */
const pages = $$("[data-page]"), baseTitle = document.title; let conStat = false; // conStat: le statistiche sono (o erano appena) aperte
const rotta = path => { // "/entra/java" -> { page, part }, oppure null se l'indirizzo non esiste
  const [id, part, extra] = path.replace(/^\/(index\.html$)?|\/$/g, "").split("/"), stat = id === "statistiche", page = stat ? pages[0] : id === "home" ? null : pages.find(p => p.dataset.page === (id || "home"));
  return !page || extra != null || part && (stat || !$("#g-" + CSS.escape(part), page)) ? null : { page, part, stat };
};
// I vecchi indirizzi con # (/#regole, /#entra-java) diventano quelli nuovi
function daCancelletto() {
  const [id, part] = location.hash.slice(1).split(/[\/-]/); if (!id) return;
  const to = [part && `/${id}/${part}`, via(id)].find(p => p && rotta(p)); if (to) history.replaceState(null, "", to + location.search);
}
function openPage(first) {
  daCancelletto(); if (location.pathname === "/index.html") history.replaceState(null, "", "/" + location.search + location.hash);
  const r = rotta(location.pathname) || { page: pages[0] }, page = r.stat && rotta(history.state?.sotto || "/")?.page || r.page, same = !first && !page.hidden, back = conStat && !r.stat; conStat = !!r.stat;
  pages.forEach(p => p.hidden = p !== page);
  $$("#bar a, .drawer a").forEach(a => a.pathname === via(page.dataset.page) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = r.stat ? $("#stats-t").textContent + " | Abyron" : page === pages[0] ? baseTitle : $("h1", page).textContent + " | Abyron";
  if (stats.open && !r.stat) stats.close();
  if (!same || !r.stat && !back) { // aprire o chiudere le statistiche lascia la pagina sotto dov'era
    scrollTo(0, 0);
    if (!first && !r.stat) $("h1", page).focus({ preventScroll: true });
    if (r.part) $("#g-" + CSS.escape(r.part)).scrollIntoView();
  }
  if (r.stat) openStats();
  if (!first) dispatchEvent(new Event("pagina"));
}
function vai(to) { // cambia pagina senza ricaricare il sito
  if (to === location.pathname) return rotta(to).part ? openPage() : scrollTo(0, 0);
  history.pushState(rotta(to).stat ? { sotto: location.pathname } : null, "", to); openPage();
}
history.scrollRestoration = "manual";
addEventListener("popstate", () => openPage());
document.addEventListener("click", e => { // i link interni; con Ctrl, Maiusc o il tasto centrale il browser apre una nuova scheda come sempre
  const a = e.target.closest('a[href^="/"]'); if (!a || a.target || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !rotta(a.pathname)) return;
  e.preventDefault(); vai(a.pathname);
});
stats.addEventListener("close", () => { // chiusa a mano: si torna all'indirizzo della pagina sotto
  if (stats.open || !rotta(location.pathname)?.stat) return;
  if (history.state?.sotto) history.back(); else { history.replaceState(null, "", "/"); document.title = baseTitle; conStat = false; }
});
$(".skip").onclick = e => { e.preventDefault(); $("h1", pages.find(p => !p.hidden)).focus(); };
openPage(true);
