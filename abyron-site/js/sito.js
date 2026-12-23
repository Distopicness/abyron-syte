"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const giorno = d => new Date(d + "T12:00").toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

/* ---------- Avvisi ---------- */
// Movimento morbido: porta n valori verso la meta come una molla senza rimbalzo, un fotogramma alla volta
const smooth = (n, speed, apply) => {
  const x = Array(n).fill(0), v = Array(n).fill(0), t = Array(n).fill(0); let raf = 0, last = 0, w = speed;
  const tick = now => {
    const dt = Math.max(.001, Math.min(.05, (now - last) / 1000)), e = Math.exp(-w * dt); last = now; let busy = false;
    for (let i = 0; i < n; i++) { const d = x[i] - t[i], a = (v[i] + w * d) * dt; x[i] = t[i] + (d + a) * e; v[i] = (v[i] - w * a) * e; busy ||= Math.abs(x[i] - t[i]) > .0008 || Math.abs(v[i]) > .006; }
    if (!busy) for (let i = 0; i < n; i++) { x[i] = t[i]; v[i] = 0; }
    raf = busy ? requestAnimationFrame(tick) : 0; apply(x, !busy);
  };
  return (to, fast = speed) => { w = fast; to.forEach((q, i) => t[i] = q); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
};
// Un disegno fermo diventa un'immagine di sfondo del contenitore: una tela grande costa a ogni fotogramma, un'immagine no
const bake = (c, host) => { const w = c.width; c.style.display = ""; c.toBlob(b => { if (!b || c.width !== w) return; const u = URL.createObjectURL(b), i = new Image(); i.onload = () => { if (c.width !== w) return URL.revokeObjectURL(u); if (host.dataset.baked) URL.revokeObjectURL(host.dataset.baked); host.dataset.baked = u; host.style.backgroundImage = `url(${u})`; host.style.backgroundSize = "100% 100%"; c.style.display = "none"; }; i.src = u; }, "image/webp", .95); };
let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.hidden = false; t.textContent = msg;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 3500);
}
// Link esterno, oppure pulsante con avviso se il link non è ancora configurato
function outLink(url, cls, label, missing) {
  const ok = /^https:\/\//.test(url || ""), n = el(ok ? "a" : "button", cls, label);
  if (ok) { n.href = url; n.target = "_blank"; n.rel = "noopener noreferrer"; }
  else { n.type = "button"; n.onclick = () => toast(missing); }
  return n;
}
const discord = (cls, label) => outLink(CONFIG.discord, cls, label, "Il server Discord aprirà presto");

/* ---------- Tema chiaro e scuro ---------- */
const root = document.documentElement;
function setTheme(t) {
  root.dataset.theme = t; const dark = t === "dark";
  $("#theme").setAttribute("aria-label", dark ? "Passa allo sfondo chiaro" : "Passa allo sfondo scuro");
  $("meta[name=theme-color]").content = dark ? "#100F0F" : "#ffffff";
}
setTheme(root.dataset.theme);
$("#theme").onclick = () => { const t = root.dataset.theme === "dark" ? "light" : "dark"; setTheme(t); try { localStorage.setItem("tema", t); } catch {} };

/* ---------- Menu: barra, tendina e footer ---------- */
// Indirizzo di una pagina ("regole" -> "/regole", "home" -> "/") e di un file del sito ("img/foto.webp" -> "/img/foto.webp"): dalla radice, così valgono da ogni pagina
const via = p => "/" + p.replace(/^[\/#]+/, "").replace(/^home$/, "");
const file = f => /^([a-z]+:|\/)/i.test(f) ? f : "/" + f;
const voce = v => { const a = el("a", "", v.nome); a.href = via(v.pagina); return a; };
// Icone delle voci: una pagina senza icona mostra solo il nome
const ICONE = {
  home: "M3 11l9-8 9 8M5.5 9.5V20h13V9.5M10 20v-6h4v6",
  news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1M7.5 9h6M7.5 12.5h6M7.5 16h4",
  regole: "M5 4.5A1.5 1.5 0 0 1 6.500 3H19v15H6.500A1.500 1.500 0 0 0 5 19.500zM5 19.500A1.500 1.500 0 0 0 6.500 21H19v-3M9 7.500h6M9 11h4",
  candidature: "M9 4H6v17h12V4h-3M9 2.500h6v4H9zM9 14l2.200 2.200L15.500 12",
  ban: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM5.700 5.700l12.600 12.600",
  store: "M5 8h14l1 13H4zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500",
  statistiche: "M4 20h16M6.500 20v-7M12 20V5M17.500 20v-10",
  entra: "M14 4h5v16h-5M4 12h10M10 8l4 4-4 4",
  faq: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM9.500 9.500a2.500 2.500 0 1 1 3.600 2.200c-.8.4-1.100.9-1.100 1.800M12 16.800v.1",
  staff: "M12 3l8 3v6c0 4.500-3.300 7.600-8 9c-4.700-1.400-8-4.500-8-9V6zM8.800 12l2.300 2.300l4.200-4.400"
};
const conIcona = v => {
  const a = voce(v), d = ICONE[v.pagina];
  if (d) a.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`);
  return a;
};
const inLi = n => { const li = el("li"); li.append(n); return li; };
$("#bar").append(...CONFIG.barra.map(conIcona));
$("#side-main").append(...[{ nome: "Home", pagina: "home" }, ...CONFIG.barra].map(v => inLi(conIcona(v))));
$("#side-more").append(...CONFIG.tendina.map(v => inLi(conIcona(v))));

/* ---------- Cerchi in basso a destra, fondo del sito, FAQ e versione ---------- */
{
  const TG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.700 3.600L2.900 10.500c-1.200.5-1.200 1.200-.2 1.500l4.500 1.400 1.700 5.300c.2.600.4.800.8.800s.600-.2.900-.4l2.200-2.100 4.600 3.300c.8.5 1.400.2 1.600-.8l3-14.200c.3-1.200-.5-1.800-1.300-1.700zM8.200 13l10-6.300c.5-.3.900-.1.500.2l-8.200 7.400-.3 3.300z"/></svg>';
  const round = (n, name, cls, svg) => { n.className = "dot " + cls; n.setAttribute("aria-label", name); n.innerHTML = svg; n.append(el("span", "", name)); return n; };
  const faq = el("a"); faq.href = "/faq";
  $("#dock").append(
    round(outLink(CONFIG.telegram, "", "", "Il canale Telegram aprirà presto"), "Telegram", "tg", TG),
    round(discord("", ""), "Discord", "dc", $(".sign svg").outerHTML),
    round(faq, "FAQ", "fq", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 8.500a4 4 0 1 1 5.900 3.500c-1.400.8-1.900 1.500-1.900 3M12 19.500v.1"/></svg>')
  );
  // fondo: colonne di link e social
  const F = CONFIG.fondo, fuori = { discord: () => discord("", ""), telegram: () => outLink(CONFIG.telegram, "", "", "Il canale Telegram aprirà presto"), ticket: () => CONFIG.ticket ? outLink(CONFIG.ticket, "", "") : discord("", "") };
  $("#foot-text").textContent = F.testo; $("#foot-ip span").textContent = CONFIG.ipJava; $("#foot-ip").setAttribute("aria-label", "Copia l'indirizzo " + CONFIG.ipJava);
  $("#foot").append(...F.colonne.map(c => { const d = el("div"), u = el("ul"); u.append(...c.voci.map(v => { const n = v.link ? fuori[v.link]() : voce(v); n.textContent = v.nome; return inLi(n); })); d.append(el("h2", "", c.titolo), u); return d; }));
  const segno = (d, resto = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/>${resto}</svg>`;
  const icona = (n, nome, c, svg) => { n.setAttribute("aria-label", nome); n.title = nome; n.innerHTML = svg; n.style.setProperty("--c", c); return inLi(n); };
  $("#social").append(icona(fuori.discord(), "Discord", "#5865F2", $(".sign svg").outerHTML), icona(fuori.telegram(), "Telegram", "#1C86C4", TG), ...[
    ["instagram", "Instagram", "#C6316F", segno("M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zM12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM17 6.900v.1")],
    ["tiktok", "TikTok", "#100F0F", segno("M13.500 3v12.500a4 4 0 1 1-4-4M13.500 3c.3 3 2.300 5 5.500 5.200")],
    ["youtube", "YouTube", "#D3222A", segno("M6 5h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z", '<path fill="currentColor" d="M10 9l5 3-5 3z"/>')],
    ["x", "X", "#100F0F", segno("M4 4h4.200L20 20h-4.200zM19 4l-6.300 6.900M10.900 13.100L4.700 20")]
  ].filter(([k]) => /^https:\/\//.test(CONFIG.social[k] || "")).map(([k, nome, c, svg]) => icona(outLink(CONFIG.social[k], "", "", ""), nome, c, svg)));
  $("#top").onclick = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  if (CONFIG.mancanti.has("faq")) $("#faq-lista").append(el("p", "", "Le domande frequenti non sono disponibili al momento. Riprova più tardi."));
  $("#faq-lista").append(...CONFIG.faq.map(q => { const d = el("details"), p = el("p", "", q.risposta + " "); if (q.link) { const a = el("a", "", q.testoLink); a.href = via(q.link); p.append(a); } d.append(el("summary", "", q.domanda), p); return d; }));
  $("#site-ver").textContent = CONFIG.sito.versione; const d = $("#site-date"); d.dateTime = CONFIG.sito.aggiornato; d.textContent = giorno(CONFIG.sito.aggiornato);
}

const drawer = $("#drawer");
$("#open").onclick = () => drawer.showModal();
$("#close").onclick = () => drawer.close();
drawer.onclick = e => { if (e.target === drawer || e.target.closest("a")) drawer.close(); };

/* ---------- Barra di vetro ---------- */
{
  const nav = $(".nav"), glass = $(".wrap", nav), dots = $$(".dot"); let ask = 0;
  // Scritte chiare quando sotto la barra c'è una zona scura: l'apertura della home (che in basso sfuma) o il banner Discord
  const look = () => {
    ask = 0; const r = glass.getBoundingClientRect(), y = r.top + r.height / 2;
    nav.classList.toggle("deep", [[$("#dusk"), .2], [$(".discord .in"), 0]].some(([n, fade]) => { const b = n.getBoundingClientRect(); return b.height && b.top <= y && b.bottom - b.height * fade >= y; }));
    const dark = [[$("#dusk"), .2], [$(".discord .in"), 0], [$(".jump .pic"), 0]].map(([n, fade]) => [n.getBoundingClientRect(), fade]); // i cerchi, uno per uno
    dots.forEach(n => { const r = n.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; n.classList.toggle("deep", dark.some(([b, fade]) => b.height && b.left <= x && b.right >= x && b.top <= y && b.bottom - b.height * fade >= y)); });
  };
  const soon = () => { ask = ask || requestAnimationFrame(look); };
  addEventListener("scroll", soon, { passive: true }); addEventListener("pagina", () => setTimeout(soon)); new ResizeObserver(soon).observe(document.body); look();

  // Rifrazione ai bordi: una mappa dice a ogni punto del vetro da dove prendere l'immagine sotto. Solo Chromium la applica allo sfondo
  const lens = (id, scale, nodes) => {
    const box = el("div"); box.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage result="map" preserveAspectRatio="none" x="0" y="0"/><feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`; document.body.append(box.firstChild);
    const f = $("#" + id), img = $("feImage", f); let size = "";
    new ResizeObserver(() => {
      const w = Math.round(nodes[0].offsetWidth), h = Math.round(nodes[0].offsetHeight); if (!w || !h || size === w + "x" + h) return; size = w + "x" + h;
      const c = el("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), d = g.createImageData(w, h), r = h / 2, rim = r * .62;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
        const px = x + .5, py = y + .5, dx = px - Math.max(r, Math.min(w - r, px)), dy = py - r, l = Math.hypot(dx, dy) || 1, t = Math.max(0, 1 - (r - l) / rim), k = Math.min(1, t) ** 2.2 * 127;
        d.data[i] = 128 - dx / l * k; d.data[i + 1] = 128 - dy / l * k; d.data[i + 2] = 128; d.data[i + 3] = 255;
      }
      g.putImageData(d, 0, 0); for (const n of [f, img]) { n.setAttribute("width", w); n.setAttribute("height", h); }
      img.setAttribute("href", c.toDataURL()); nodes.forEach(n => n.classList.add("bend"));
    }).observe(nodes[0]);
  };
  if (navigator.userAgentData?.brands.some(b => b.brand === "Chromium")) { 
    lens("lens", 46, [glass]); lens("lens-dot", 34, dots);
    // Se scorrendo i fotogrammi arrivano in ritardo, si toglie la deformazione e resta la sfocatura
    let from = 0, prev = 0, n = 0, late = 0, on = false;
    const watch = t => { if (prev && t - prev < 250) { n++; if (t - prev > 24) late++; } prev = t; if (n >= 90) { if (late > 22) return void (document.documentElement.classList.add("lite"), removeEventListener("scroll", begin)); n = late = 0; } if (performance.now() - from < 200) requestAnimationFrame(watch); else { on = false; prev = 0; } };
    const begin = () => { from = performance.now(); if (!on) { on = true; requestAnimationFrame(watch); } };
    setTimeout(() => addEventListener("scroll", begin, { passive: true }), 4000);
  }
}

/* ---------- Banner Discord ---------- */
// ferma le animazioni del riquadro quando non è sullo schermo
new IntersectionObserver(e => $(".discord").classList.toggle("off", !e[0].isIntersecting)).observe($(".discord"));
{
  // La tessera guarda verso il mouse
  const tile = $(".sign .tile"); $$("i", tile).forEach((q, k) => q.style.transform = `translateZ(${-22 + k * 5}px)`); $("b", tile).style.transform = "translateZ(23px)";
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const clamp = n => Math.max(-1, Math.min(1, n)), area = $(".discord");
    const turn = smooth(2, 9, ([x, y]) => tile.style.transform = `rotateX(${(6 - 24 * y).toFixed(2)}deg) rotateY(${(20 * (1 - Math.min(1, Math.abs(x) * 3 + Math.abs(y) * 3)) + 38 * x).toFixed(2)}deg)`);
    addEventListener("pointermove", e => {
      if (area.classList.contains("off")) return; const r = area.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; // la sezione non si inclina: misura stabile
      const side = innerWidth > 860; turn([clamp((e.clientX - r.left - r.width * (side ? .28 : .5)) / 560), clamp((e.clientY - r.top - (side ? r.height / 2 : 170)) / 380)]);
    }, { passive: true });
  }
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const area = $(".discord .in"), back = $(".discord .back"), any = (a, b) => a + Math.random() * (b - a); let shown = false, timer = 0;
    // Bagliori a caso dietro il simbolo: la luce arriva fino al tasto di Discord e lo accende
    const [big, small] = $$(".flare", back);
    const glow = () => {
      const btn = $(".btn", area), b = back.getBoundingClientRect(), at = (n, q) => { const r = q.getBoundingClientRect(); n.style.left = r.x - b.x + r.width / 2 + "px"; n.style.top = r.y - b.y + r.height / 2 + "px"; };
      at(big, $("#sign")); at(small, btn); const power = any(.38, .68), time = any(1300, 2600), size = any(.75, 1.15), tint = ["120 134 255", "152 124 255", "92 160 255"][Math.random() * 3 | 0], ease = "ease-in-out";
      big.style.setProperty("--tint", tint); small.style.setProperty("--tint", tint);
      const wave = q => [0, q, q * any(.45, .7), q * any(.75, 1), 0], offset = [0, any(.18, .3), .45, .6, 1];
      big.animate({ opacity: wave(power), offset, scale: [size * .8, size, size, size, size * 1.1] }, { duration: time, easing: ease });
      small.animate({ opacity: wave(power * .8), offset }, { duration: time, delay: 130, easing: ease });
      btn.animate({ filter: ["none", `brightness(${1 + power * .45})`, `brightness(${1 + power * .2})`, `brightness(${1 + power * .35})`, "none"], offset }, { duration: time, delay: 130, easing: ease });
    };
    const next = (a, b) => { clearTimeout(timer); timer = setTimeout(() => { glow(); next(2600, 6500); }, any(a, b)); };

    // Fulmini: scendono dal bordo a scatti, si ramificano, lampeggiano una o due volte e si spengono. Stanno sul muro, dietro a tutto il resto
    const c = $("#threads"), g = c.getContext("2d"), list = [], HUES = ["150,170,255", "178,160,255", "140,200,255"]; let w = 0, h = 0, last = 0, wait = 0, live = false;
    // linea spezzata da A a B: ogni tratto si divide in due e il punto di mezzo si sposta di lato, sempre meno
    const crack = (A, B, rough) => {
      const l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 9) return [A, B];
      const t = any(.36, .64), k = (Math.random() + Math.random() - 1) * l * rough, M = [A[0] + (B[0] - A[0]) * t - (B[1] - A[1]) / l * k, A[1] + (B[1] - A[1]) * t + (B[0] - A[0]) / l * k];
      return [...crack(A, M, rough), ...crack(M, B, rough).slice(1)];
    };
    // rami: partono dal tronco, piegano nella sua direzione e sono più corti e sottili; at è quando compaiono (0-1)
    const grow = (A, face, len, thick, from, span, depth, out) => {
      const p = crack(A, [A[0] + Math.cos(face) * len, A[1] + Math.sin(face) * len], .34), n = p.length; out.push({ p, thick, from, span, depth });
      if (depth < 2) for (let m = depth ? Math.random() * 2 | 0 : 3 + Math.random() * 4 | 0; m--;) {
        const at = any(.12, .85), q = any(.18, .5) * (1 - at * .55);
        grow(p[at * (n - 1) | 0], face + (Math.random() < .5 ? -1 : 1) * any(.3, .85), len * q, thick * .5, from + span * at, span * q, depth + 1, out);
      }
      return out;
    };
    const strike = () => {
      const side = Math.random(), A = side < .7 ? [any(.05, .95) * w, -8] : [side < .85 ? -8 : w + 8, any(.02, .4) * h], B = [side < .7 ? A[0] + any(-.24, .24) * w : any(.3, .7) * w, any(.6, 1.08) * h];
      const again = Math.random() < .6 ? [any(.13, .2)] : []; if (again.length && Math.random() < .35) again.push(again[0] + any(.12, .2)); // lampi di ritorno
      return { arms: grow(A, Math.atan2(B[1] - A[1], B[0] - A[0]), Math.hypot(B[0] - A[0], B[1] - A[1]), any(1.5, 2.3), 0, 1, 0, []), hue: HUES[Math.random() * 3 | 0], rise: any(.09, .16), again, fade: any(.2, .34), t: 0, power: any(.6, .95) };
    };
    const line = (p, a, b) => { g.beginPath(); for (let i = a; i <= b; i++) g.lineTo(...p[i]); };
    const tick = t => {
      if (!shown) return void (live = false); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; wait -= dt;
      if (wait <= 0 && list.length < 2 && w) { list.push(strike()); wait = Math.random() < .25 ? any(.12, .35) : any(1.1, 3); }
      g.clearRect(0, 0, w, h);
      for (const f of list) {
        f.t += dt; const head = Math.min(1.2, f.t / f.rise), s = f.t - f.rise; // prima cresce tenue, poi la scarica lo accende
        const light = s < 0 ? .4 : Math.max(...[0, ...f.again].map((z, i) => s < z ? 0 : (i ? .7 : 1) * Math.exp(-(s - z) / f.fade * 1.6))); f.off = s > 0 && light < .02; if (f.off) continue;
        for (const { p, thick, from, span, depth } of f.arms) {
          const n = p.length - 1, end = Math.min(n, Math.ceil((head - from) / span * n)); if (end < 1) continue;
          const v = f.power * light * (depth ? .62 / depth : 1) * (depth && s > 0 ? Math.exp(-s * 2.5) : 1); // i rami si spengono prima del tronco
          line(p, 0, end); for (const [size, a] of [[15, .05], [7, .1], [3, .24]]) { g.lineWidth = thick * size * .6; g.strokeStyle = `rgba(${f.hue},${(v * a).toFixed(3)})`; g.stroke(); }
          for (let k = 0; k < 6; k++) { const a = k * n / 6 | 0, b = Math.min(end, (k + 1) * n / 6 | 0); if (b <= a) continue; line(p, a, b); g.lineWidth = Math.max(.35, thick * (1 - k * .13)); g.strokeStyle = `rgba(228,234,255,${(v * (1 - k * .09)).toFixed(3)})`; g.stroke(); } // cuore chiaro che si assottiglia
        }
      }
      for (let i = list.length; i--;) if (list[i].off) list.splice(i, 1);
      if (list.length) requestAnimationFrame(tick); else setTimeout(() => { last = performance.now(); requestAnimationFrame(tick); }, Math.max(0, wait * 1000)), wait = 0; // tra un fulmine e l'altro non si disegna nulla
    };
    const fit = () => { const k = Math.min(devicePixelRatio || 1, 1); w = c.clientWidth; h = c.clientHeight; c.width = w * k; c.height = h * k; g.scale(k, k); g.lineJoin = "round"; list.length = 0; };
    new ResizeObserver(fit).observe(c);
    new IntersectionObserver(e => { shown = e[e.length - 1].isIntersecting; if (!shown) return clearTimeout(timer); next(700, 1800); if (!live) { live = true; last = 0; requestAnimationFrame(tick); } }, { threshold: .15 }).observe(area);
  }
  // Muro rovinato: granelli, disegnati una volta sola
  const c = $("#dust"), g = c.getContext("2d"); c.width = 1400; c.height = 620;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(190,200,255,${(rnd() * rnd() * .34).toFixed(3)})`; const s = rnd() < .96 ? 1 : 2; g.fillRect(rnd() * 1400, rnd() * 620, s, s); }
  bake(c, $(".discord .back"));
}

/* ---------- Finestra delle statistiche ---------- */
const stats = $("#stats");
const openStats = () => { if (!stats.open) stats.showModal(); };
$("#stats-x").onclick = () => stats.close();
const shutOutside = d => d.addEventListener("click", e => { // clic fuori dalla finestra
  const b = d.getBoundingClientRect();
  if (e.target === d && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) d.close();
});
shutOutside(stats);

// Foto già dentro la pagina, date da Roberto: originali in sito/immagini
const FOTO = {
  faction: "/img/faction.webp",
  parkour: "/img/parkour.webp"
};

/* ---------- Parkour dell'hub ---------- */
// JustRob26 che salta: la pagina disegna la tua foto e sopra le figure già pronte, 30 al secondo, senza lettore video (alcune anteprime e app lo bloccano).
// Lo stesso filmato in mp4 è in sito/immagini/parkour-justrob26.mp4. Va solo quando si vede
{
  // Per ogni fotogramma: inquadratura nella foto (x, y, larghezza), posto della figura nell'immagine (x, y), posto sullo schermo (x, y, larghezza, altezza), luce
  const STEPS = [[440,344.5,1200,789,2009,591,512,66,63,0],[440,344.5,1200,1006,622,567,344,116,233,0.13],[440,344.5,1200,556,622,567,344,116,235,0.27],[440,344.5,1200,1337,365,567,344,116,237,0.4],[440,344.5,1200,1219,365,567,344,116,239,0.53],[440,344.5,1200,1101,365,567,344,116,240,0.67],[440,344.5,1200,974,365,562,344,125,242,0.8],[440,344.5,1200,837,365,557,344,135,244,0.93],[440,344.5,1200,690,365,552,344,145,246,1],[440,344.5,1200,532,365,547,344,156,248,1],[440,344.5,1200,365,365,543,344,165,251,1],[440,344.5,1200,188,365,538,344,175,253,1],[440,344.5,1200,0,365,533,344,186,255,1],[440,344.5,1200,1771,0,528,343,197,258,1],[440,344.5,1200,1562,0,523,342,207,262,1],[440,344.5,1200,1342,0,518,343,218,263,1],[440,344.5,1200,1111,0,513,345,229,264,1],[440,344.5,1200,1556,365,574,343,99,236,1],[440,344.5,1200,1455,365,574,342,99,237,1],[440,344.5,1200,674,622,568,344,105,235,1],[440,344.5,1200,1124,622,568,346,111,233,1],[440,344.5,1200,781,622,571,344,111,235,1],[440,344.5,1200,1657,365,573,343,110,236,1],[440,344.5,1200,1769,365,574,343,109,236,1],[440,344.5,1200,1880,365,574,343,109,236,1],[440,344.5,1200,0,622,574,343,109,236,1],[440,344.5,1200,111,622,574,343,109,236,1],[440,344.5,1200,222,622,574,343,109,236,1],[440,344.5,1200,333,622,574,343,109,236,1],[440,344.5,1200,894,622,572,345,110,234,1],[440,344.5,1200,1353,622,569,349,119,230,1],[440,344.5,1200,1601,622,566,353,129,226,1],[440,344.5,1200,1871,622,563,356,139,223,1],[440,344.5,1200,0,860,562,357,141,222,1],[440,344.5,1200,143,860,562,357,141,222,1],[440,344.5,1199.9,1732,622,563,355,137,224,1],[440.4,344.6,1199.5,1474,622,567,352,125,227,1],[441,344.7,1198.6,1237,622,570,348,114,231,1],[442,344.9,1197.4,444,622,572,344,110,236,1],[443.2,345.2,1195.7,995,0,573,315,114,265,1],[444.8,345.5,1193.6,868,0,573,289,125,292,1],[446.7,345.9,1191.1,727,0,572,267,139,314,1],[448.8,346.3,1188.2,578,0,573,249,147,332,1],[451.3,346.8,1185,428,0,573,235,148,346,1],[454,347.4,1181.4,279,0,575,224,147,357,1],[457,348,1177.4,0,0,579,215,144,363,1],[460.2,348.6,1173.1,146,0,592,209,131,361,1],[463.7,349.4,1168.5,872,1261,624,205,99,134,1],[467.4,350.1,1163.6,257,1410,627,203,96,129,1],[471.4,350.9,1158.3,1371,1410,629,203,94,125,1],[475.6,351.7,1152.8,171,1542,631,204,91,122,1],[480,352.6,1147,272,1084,633,207,89,167,1],[484.7,353.5,1140.9,363,1084,634,212,87,165,1],[489.5,354.5,1134.5,677,1084,635,217,85,161,1],[494.6,355.4,1127.9,1243,1084,636,224,83,156,1],[499.8,356.4,1121.1,1838,1084,637,233,79,148,1],[505.2,357.5,1114,297,1261,638,242,70,141,1],[510.8,358.5,1106.8,1053,1261,637,253,64,131,1],[516.6,359.6,1099.3,613,1542,636,265,61,120,1],[522.5,360.7,1091.6,868,1668,632,273,63,114,1],[528.6,361.8,1083.8,1704,1668,631,276,56,112,1],[534.8,363,1075.8,247,1787,631,279,54,111,1],[541.1,364.1,1067.6,1206,1787,614,283,83,108,1],[547.6,365.3,1059.3,643,1787,624,284,63,109,1],[554.2,366.4,1050.9,303,1787,618,284,71,111,1],[560.9,367.6,1042.3,1243,1668,612,284,78,113,1],[567.8,368.8,1033.7,164,1668,607,283,78,116,1],[574.7,370,1024.9,763,1542,601,281,84,119,1],[581.7,371.2,1016,1714,1410,594,278,91,124,1],[588.8,372.3,1007.1,538,1261,588,267,97,137,1],[596,373.5,998.1,1648,1084,581,256,104,151,1],[603.3,374.7,989,564,1084,575,246,111,163,1],[610.6,375.9,979.9,150,1084,568,239,120,172,1],[618,377,970.7,1772,860,561,233,130,180,1],[625.5,378.2,961.5,1630,860,553,229,140,186,1],[633,379.3,952.3,1355,860,588,226,107,190,1],[640.5,380.5,943,1116,860,592,225,104,191,1],[648.1,381.6,933.8,79,2009,620,225,78,97,1],[655.7,382.7,924.5,236,2009,622,226,77,96,1],[663.4,383.8,915.2,315,2009,623,229,76,96,1],[671,384.8,906,393,2009,624,233,76,95,1],[678.7,385.9,896.8,1157,1084,625,238,84,158,1],[686.4,386.9,887.6,1450,1084,626,245,83,155,1],[694.1,387.9,878.4,1754,1084,626,253,82,150,1],[701.7,388.9,869.3,216,1261,626,262,79,144,1],[709.4,389.9,860.2,637,1261,628,272,73,137,1],[717.1,390.9,851.2,613,1410,632,284,66,128,1],[724.7,391.8,842.2,1087,1542,635,297,62,118,1],[732.3,392.7,833.3,1291,1787,637,311,59,108,1],[740,393.6,824.5,1085,1901,635,321,56,101,1],[747.5,394.4,815.7,1381,1901,628,325,62,100,1],[755.1,395.2,807.1,1933,1901,621,330,69,98,1],[762.6,396.1,798.5,159,2009,614,334,75,97,1],[770,396.8,789.9,0,2009,608,337,77,98,1],[777.4,397.6,781.5,1854,1901,603,339,77,99,1],[784.8,398.3,773.2,1143,1901,597,341,77,101,1],[792.1,399,765,610,1901,589,341,77,104,1],[799.4,399.7,756.8,1352,1787,581,341,82,108,1],[806.6,400.3,748.8,1323,1668,572,340,89,113,1],[813.7,401,740.9,1119,1261,563,326,96,130,1],[820.8,401.6,733.1,1919,1084,555,313,102,147,1],[827.8,402.1,725.4,452,1084,545,300,110,164,1],[834.7,402.7,717.8,1904,860,536,289,123,179,1],[841.6,403.2,710.4,1222,860,527,280,131,191,1],[848.3,403.7,703,794,860,518,272,138,203,1],[855,404.2,695.8,540,860,551,266,103,212,1],[861.6,404.6,688.7,286,860,553,261,99,219,1],[868.1,405.1,681.8,471,2009,573,257,77,95,1],[874.5,405.5,675,550,2009,570,255,78,94,1],[880.9,405.8,668.3,630,2009,568,254,77,94,1],[887.1,406.2,661.7,709,2009,565,254,78,94,1],[893.2,406.5,655.3,712,1261,562,256,78,137,1],[899.3,406.9,649,458,1261,560,259,78,138,1],[905.2,407.2,642.8,792,1261,557,264,78,137,1],[911,407.4,636.8,973,1261,554,270,78,134,1],[916.7,407.7,630.9,1217,1261,551,277,76,130,1],[922.3,407.9,625.2,1467,1410,548,286,69,125,1],[927.8,408.1,619.6,1151,1542,545,296,64,118,1],[933.2,408.3,614.2,443,1787,541,307,61,110,1],[938.4,408.5,608.8,182,1901,534,316,63,105,1],[943.6,408.7,603.7,935,1901,526,322,68,102,1],[948.6,408.9,598.7,1222,1901,520,326,73,101,1],[953.4,409,593.8,1445,1901,516,330,74,100,1],[958.2,409.1,589.1,1521,1901,508,333,76,100,1],[962.8,409.2,584.5,1005,1901,499,335,78,102,1],[967.3,409.3,580,689,1901,490,336,78,104,1],[971.7,409.4,575.8,1945,1787,482,337,83,106,1],[975.9,409.5,571.6,708,1787,473,337,90,109,1],[980,409.6,567.6,1414,1668,464,336,97,113,1],[983.9,409.6,563.8,1295,1261,456,322,103,130,1],[987.7,409.7,560.1,0,1261,447,308,111,147,1],[991.4,409.7,556.6,764,1084,439,296,127,161,1],[994.9,409.7,553.2,0,1084,430,285,148,175,1],[998.2,409.8,550,1464,860,422,275,164,187,1],[1001.4,409.8,547,934,860,414,266,180,199,1],[1004.5,409.8,544,645,860,454,259,147,207,1],[1007.4,409.8,541.3,387,860,458,254,151,213,1],[1010.1,409.8,538.7,1599,1901,535,249,82,100,1],[1012.6,409.8,536.3,1297,1901,543,246,82,101,1],[1015,409.8,534,1683,1901,550,245,83,100,1],[1017.3,409.8,531.9,1768,1901,558,245,84,100,1],[1019.3,409.8,530,893,1084,566,246,132,161,1],[1021.2,409.8,528.2,1027,1084,574,249,128,160,1],[1022.9,409.8,526.6,1328,1084,582,254,120,156,1],[1024.5,409.8,525.2,1535,1084,590,259,111,153,1],[1025.8,409.8,523.9,113,1261,600,267,101,146,1],[1027,409.8,522.8,369,1261,613,275,87,139,1],[1028,409.8,521.9,1400,1261,625,285,74,130,1],[1028.8,409.8,521.1,849,1542,636,296,69,119,1],[1029.4,409.8,520.6,1762,1668,642,304,61,112,1],[1029.8,409.8,520.2,376,1787,641,306,65,111,1],[1030,409.8,520,1436,1787,638,309,71,108,1],[1030,409.8,520,247,1901,635,311,77,105,1],[1030,409.8,520,769,1901,632,312,79,104,1],[1030,409.8,520,850,1901,628,312,83,104,1],[1030,409.8,520,326,1901,625,311,90,105,1],[1030,409.8,520,1673,1787,622,309,96,107,1],[1030,409.8,520,800,1787,619,307,103,109,1],[1030,409.8,520,1825,1668,616,304,110,112,1],[1030,409.8,520,244,1668,612,300,117,116,1],[1030,409.8,520,1469,1542,609,299,124,117,1],[1030,409.8,520,1595,1542,606,299,131,117,1],[1030,409.8,520,363,1668,603,300,137,116,1],[1030,409.8,520,933,1668,600,302,144,114,1],[1030,409.8,520,1728,1542,597,299,151,117,1],[1030,409.8,520,352,1542,631,295,85,121,1],[1030,409.8,520,1807,1410,631,292,85,124,1],[1030,409.8,520,942,1410,632,289,83,127,1],[1030,409.8,520,355,1410,632,287,83,129,1],[1030,409.8,520,1476,1261,632,286,84,130,1],[1030,409.8,520,1562,1261,632,286,85,130,1],[1030,409.8,520,1649,1261,631,286,85,130,1],[1030,409.8,520,681,1410,630,288,86,128,1],[1030,409.8,520,1200,1410,631,290,84,126,1],[1030,409.8,520,1894,1410,631,292,84,124,1],[1030,409.8,520,676,1542,630,296,85,120,1],[1030,409.8,520,1881,1542,630,299,85,117,1],[1030,409.8,520,502,1668,631,300,85,116,1],[1030,409.8,520,920,1542,631,297,85,119,1],[1030,409.8,520,86,1542,632,293,83,123,1],[1030,409.8,520,1286,1410,632,290,83,126,1],[1030,409.8,520,769,1410,632,288,84,128,1],[1030,409.8,520,1736,1261,631,286,85,130,1],[1030,409.8,520,1823,1261,631,286,85,130,1],[1030,409.8,520,1910,1261,630,286,85,130,1],[1030,409.8,520,440,1410,631,287,84,129,1],[1030,409.8,520,1027,1410,631,289,84,127,1],[1030,409.8,520,1538,1410,630,291,85,125,1],[1030,409.8,520,264,1542,630,294,86,122,1],[1030,409.8,520,1217,1542,631,298,85,118,1],[1030,409.8,520,681,1668,631,301,85,115,1],[1030,409.8,520,1304,1542,632,298,83,118,1],[1030,409.8,520,439,1542,632,295,83,121,1],[1030,409.8,520,0,1542,632,292,84,124,1],[1030,409.8,520,1113,1410,631,289,85,127,1],[1030,409.8,520,526,1410,631,287,85,129,1],[1030,409.8,520,0,1410,631,286,84,130,1],[1030,409.8,520,86,1410,632,286,83,130,1],[1030,409.8,520,171,1410,631,286,84,130,1],[1030,409.8,520,855,1410,630,288,85,128,1],[1030,409.8,520,1625,1410,629,291,87,125,1],[1030,409.8,520,524,1542,630,295,87,121,1],[1030,409.8,520,0,1668,633,299,79,117,1],[1030,409.8,520,1079,1668,634,302,81,114,1],[1030,409.8,520,1513,1668,633,303,79,113,1],[1030,409.8,520,1162,1668,632,302,79,114,1],[1030,409.8,520,1007,1542,632,302,78,119,1],[1030,409.8,520,1389,1542,632,302,78,118,1],[1030,409.8,520,81,1668,631,303,81,117,1],[1030,409.8,520,589,1668,626,303,90,116,1],[1030,409.8,520,768,1668,622,304,98,115,1],[1030,409.8,520,1594,1668,617,305,108,113,1],[1030,409.8,520,0,1787,612,306,117,112,0.94],[1030,409.8,520,119,1787,608,306,126,112,0.83],[1030,409.8,520,506,1787,603,307,135,110,0.72],[1030,409.8,520,905,1787,598,308,144,109,0.61],[1030,409.8,520,1051,1787,594,308,153,109,0.5],[1030,409.8,520,1509,1787,589,309,162,108,0.39],[1030,409.8,520,1771,1787,584,309,172,107,0.28],[1030,409.8,520,0,1901,580,310,180,106,0.17],[1030,409.8,520,418,1901,575,311,190,105,0.06]];
  const SALTI = "/img/parkour-salti.webp";
  const cv = $("#film"), g = cv.getContext("2d"), b = $("#film-b"), I = ["M5 3h4v14H5zM11 3h4v14h-4z", "M5 3l12 7-12 7z"], photo = new Image(), man = new Image();
  let want = !matchMedia("(prefers-reduced-motion:reduce)").matches, near = false, ready = 0, raf = 0, t = 0, last = 0, shown = -1;
  const paint = i => { // una figura sopra la foto
    if (i === shown) return; shown = i; const [x, y, w, sx, sy, X, Y, W, H, light] = STEPS[i], k = photo.width / 1920;
    g.globalAlpha = 1; g.drawImage(photo, x * k, y * k, w * k, w * k * 9 / 16, 0, 0, 1280, 720); if (W) g.drawImage(man, sx, sy, W, H, X, Y, W, H);
    if (light < 1) { g.globalAlpha = 1 - light; g.fillStyle = "#000"; g.fillRect(0, 0, 1280, 720); }
  };
  const tick = now => { raf = 0; t = (t + Math.max(0, Math.min(.1, (now - last) / 1000))) % (STEPS.length / 30); last = now; paint(Math.floor(t * 30) % STEPS.length); run(); };
  const run = () => { if (want && near && ready === 2 && !raf) raf = requestAnimationFrame(tick); };
  const sync = () => {
    b.setAttribute("aria-label", want ? "Ferma l'animazione" : "Avvia l'animazione"); $("path", b).setAttribute("d", I[want ? 0 : 1]);
    if (near && !man.src) for (const [q, src] of [[photo, FOTO.parkour], [man, SALTI]]) { q.src = src; q.decode().catch(() => {}).then(() => { if (++ready === 2) { paint(24); sync(); } }); }
    if (want && near) { last = performance.now(); run(); } else { cancelAnimationFrame(raf); raf = 0; }
  };
  b.onclick = () => { want = !want; sync(); }; new IntersectionObserver(e => { near = e[e.length - 1].isIntersecting; sync(); }, { rootMargin: "80px" }).observe(cv);
}
{
  const j = CONFIG.parkour; $("#jump-hard").textContent = j.difficolta; $("#jump-n").textContent = j.checkpoint;
  for (let i = 1; i <= 5; i++) $("#jump-level").append(el("i", i <= j.livello ? "on" : ""));
  for (let i = 1; i <= j.checkpoint; i++) $("#jump-route").append(el("li", "", i));
  $("#jump-win").textContent = j.premi.length ? `Chi lo finisce ottiene: ${j.premi.join(", ")}.` : "Li ottieni solo finendo il percorso: non si trovano da nessun'altra parte.";
}

/* ---------- Faction: immagine e finestra dei dettagli ---------- */
{
  const f = CONFIG.faction, win = $("#faction");
  $$("[data-pic]").forEach(p => {
    const name = CONFIG[p.dataset.pic || "faction"].immagine, src = FOTO[name] || (name && file(name));
    if (src) { p.classList.add("full"); p.style.backgroundImage = `url(${JSON.stringify(src)})`; }
    else p.innerHTML = '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.500 9.500h.01"/></svg>Spazio per l\'immagine</span>';
  });
  $("#fac-when").textContent = f.apertura || "Da annunciare"; $("#fac-ver").textContent = `Java ${CONFIG.versione}`; $("#fac-ip").textContent = CONFIG.ipJava;
  $("#fac-list").append(...f.dettagli.map(d => { const li = el("li"); li.append(el("h3", "", d.titolo), el("p", "", d.testo)); return li; }));
  $("#fac").onclick = () => win.showModal(); // tutto il riquadro apre la finestra, pulsante compreso
  $("#fac-x").onclick = () => win.close(); shutOutside(win);
  win.addEventListener("click", e => { if (e.target.closest("a")) win.close(); });
}

/* ---------- Contenuti da CONFIG ---------- */
$("#ip").textContent = CONFIG.ipJava;
$("#ver").textContent = CONFIG.versione;
$("#year").textContent = new Date().getFullYear();
{
  const c = $("#bedrock"), b = CONFIG.bedrock, v = $$("dd", c); $(".addr", c).textContent = b.ip;
  if (b.versione) v[0].textContent = b.versione;
  if (b.porta) {
    const k = el("button", "btn line sky", "Copia indirizzo"); k.type = "button"; k.id = "copy-bedrock"; $("dl", c).after(k);
    v[1].textContent = b.porta; $(".status", c).textContent = "Disponibile"; c.classList.add("on");
  }
}
$$("[data-discord]").forEach(n => n.replaceWith(n.dataset.discord === "ticket" && CONFIG.ticket ? outLink(CONFIG.ticket, "btn dc", n.textContent) : discord("btn dc", n.textContent)));

// Immagini delle news
const NOVITA = {
  faction: "/img/news-faction.webp",
  sito: "/img/news-sito.webp",
  bedrock: "/img/news-bedrock.webp"
};
[...CONFIG.news].sort((a, b) => b.data.localeCompare(a.data)).forEach((n, i) => {
  const card = tag => {
    const li = el("li"), pic = el("img", "shot-news"), box = el("div"), t = el("time", "", giorno(n.data)), own = NOVITA[n.immagine];
    pic.alt = ""; pic.width = 960; pic.height = 600; pic.loading = "lazy"; pic.decoding = "async"; pic.onerror = () => { pic.onerror = null; pic.src = NOVITA.sito; }; pic.src = own || (n.immagine ? file(n.immagine) : NOVITA.sito);
    t.dateTime = n.data; box.append(t, el(tag, "", n.titolo), el("p", "", n.testo)); if (/^https:\/\//.test(n.link || "")) box.append(outLink(n.link, "", "Leggi tutto")); li.append(pic, box); return li;
  };
  if (i > 2) { // dalla quarta in poi: solo titolo e data, il testo si apre con un clic
    const li = el("li"), d = el("details"), h = el("summary"), t = el("time", "", giorno(n.data)), box = el("div"); t.dateTime = n.data; h.append(el("b", "", n.titolo), t); box.append(el("p", "", n.testo)); if (/^https:\/\//.test(n.link || "")) box.append(outLink(n.link, "", "Leggi tutto"));
    d.append(h, box); li.append(d); $("#news-altre ul").append(li); $("#news-altre").hidden = false; return;
  }
  $("#news-lista").append(card("h2")); $("#latest").append(card("h3")); // nella home le tre più recenti
});
$(".latest").hidden = !CONFIG.news.length;
if (!CONFIG.news.length) $("#news-lista").append(el("li", "", CONFIG.mancanti.has("news") ? "Le news non sono disponibili al momento. Riprova più tardi." : "Ancora nessuna news. Torna a trovarci presto."));

/* ---------- Candidature: riquadri e questionario ---------- */
{
  const win = $("#apply"), form = $("#form"), sent = $("#sent"), MAX = 300, store = c => `candidatura:${c.ruolo}`;
  const recall = c => { try { return JSON.parse(localStorage.getItem(store(c))) || {}; } catch { return {}; } };
  const keep = (c, v) => { try { v ? localStorage.setItem(store(c), JSON.stringify(v)) : localStorage.removeItem(store(c)); } catch {} };
  const copy = async t => {
    try { await navigator.clipboard.writeText(t); return true; } catch {}
    const a = el("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; win.append(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} a.remove(); return ok;
  };
  const field = (d, i, old) => { // una domanda: etichetta, aiuto, campo, spazio per l'errore
    const pick = d.tipo === "scelta", box = el(pick ? "fieldset" : "div", pick || d.tipo === "lungo" ? "wide" : ""), id = `q${i}`, err = el("p", "err"), text = d.testo + (d.facoltativa ? " (facoltativa)" : ""); err.id = `${id}-e`; err.hidden = true;
    const head = el(pick ? "legend" : "label", "", text); box.append(head); if (d.nota) { const n = el("small", "", d.nota); n.id = `${id}-n`; box.append(n); }
    if (pick) { const row = el("div", "chips"); d.opzioni.forEach(o => { const l = el("label"), r = el("input"); r.type = "radio"; r.name = id; r.value = o; r.checked = old === o; r.setAttribute("aria-describedby", err.id); l.append(r, el("span", "", o)); row.append(l); }); box.append(row); }
    else { const f = el(d.tipo === "lungo" ? "textarea" : "input"); f.id = f.name = id; head.htmlFor = id; f.maxLength = d.tipo === "lungo" ? MAX : 100; if (d.tipo === "numero") { f.inputMode = "numeric"; f.maxLength = 2; } f.value = old || ""; f.setAttribute("aria-describedby", `${d.nota ? id + "-n " : ""}${err.id}`); if (!d.facoltativa) f.required = true; box.append(f); }
    box.append(err); return box;
  };
  const open = c => {
    const ask = [...CONFIG.domandeTutti, ...c.domande], old = recall(c), val = i => (new FormData(form).get(`q${i}`) || "").trim();
    const fault = (d, v) => !v ? d.facoltativa ? "" : d.tipo === "scelta" ? "Scegli una risposta." : "Rispondi a questa domanda." : d.tipo === "numero" && !/^[1-9]\d?$/.test(v) ? "Scrivi un numero, per esempio 18." : "";
    const mark = (i, msg) => { const e = $(`#q${i}-e`); e.textContent = msg; e.hidden = !msg; $$(`[name=q${i}]`, form).forEach(f => msg ? f.setAttribute("aria-invalid", "true") : f.removeAttribute("aria-invalid")); };
    $("#apply-t").textContent = `Candidatura: ${c.ruolo}`; $("#apply-lead").textContent = "Rispondi con parole tue: ci interessa come ragioni."; form.hidden = false; sent.hidden = true;
    const end = el("div", "end wide"), go = el("button", "btn sky", "Prepara la candidatura"); go.type = "submit"; end.append(el("p", "", `Al massimo ${MAX} caratteri per ogni risposta lunga. Se chiudi, ritrovi qui quello che hai scritto.`), go);
    form.replaceChildren(...ask.map((d, i) => field(d, i, old[d.testo])), end);
    form.oninput = e => { const v = {}; ask.forEach((d, i) => { if (val(i)) v[d.testo] = val(i); }); keep(c, v); const i = +e.target.name.slice(1); if (!$(`#q${i}-e`).hidden) mark(i, fault(ask[i], val(i))); };
    form.onsubmit = e => {
      e.preventDefault(); const bad = ask.map((d, i) => { const m = fault(d, val(i)); mark(i, m); return m ? i : -1; }).filter(i => i >= 0);
      if (bad.length) { $(`[name=q${bad[0]}]`, form).focus(); return; }
      const text = [`**Candidatura ${c.ruolo}**`, ...ask.map((d, i) => `**${d.testo}**\n${val(i) || "-"}`)].join("\n"), link = /^https:\/\//.test(CONFIG.discord || "");
      $("#apply-t").textContent = `Candidatura pronta: ${c.ruolo}`; $("#apply-lead").textContent = link ? "Manca l'ultimo passo: copia le risposte e incollale in un ticket sul nostro Discord." : "Non è ancora stata inviata. Copia le risposte e tienile da parte: le manderai con un ticket su Discord, che aprirà presto.";
      const row = el("div"), cp = el("button", "btn sky", "Copia le risposte"), back = el("button", "btn line sky", "Modifica"); cp.type = back.type = "button";
      cp.onclick = async () => { cp.textContent = await copy(text) ? "Copiate" : "Copia non riuscita: seleziona il testo"; setTimeout(() => cp.textContent = "Copia le risposte", 2500); }; back.onclick = () => { form.hidden = false; open(c); };
      row.append(cp); if (link) row.append(discord("btn", "Apri Discord")); row.append(back); const sheet = el("pre"); ask.forEach((d, i) => sheet.append(el("b", "", d.testo), `\n${val(i) || "-"}${i < ask.length - 1 ? "\n\n" : ""}`)); sent.replaceChildren(sheet, row); form.hidden = true; sent.hidden = false; win.scrollTop = 0; $("#apply-t").focus();
    };
    if (!win.open) win.showModal(); win.scrollTop = 0; $("#apply-t").focus({ preventScroll: true });
  };
  CONFIG.candidature.forEach(c => {
    const li = el("li"), out = /^https:/.test(c.link || ""), b = out ? outLink(c.link, "btn", "Candidati") : el("button", "btn", "Candidati");
    if (!out) { b.type = "button"; b.setAttribute("aria-haspopup", "dialog"); b.onclick = () => open(c); }
    b.setAttribute("aria-label", `Candidati come ${c.ruolo}`); li.append(el("h2", "", c.ruolo), el("p", "", c.testo), b); $("#jobs").append(li);
  });
  $("#apply-x").onclick = () => win.close(); // niente chiusura col clic fuori: selezionando il testo capita per sbaglio
}

if (CONFIG.mancanti.has("staff")) $("#crew").append(el("li", "", "L'elenco dello staff non è disponibile al momento. Riprova più tardi."));
CONFIG.staff.forEach(s => {
  const li = el("li"); li.append(el("h2", "", s.nick), el("p", "", s.bio), el("span", "status", s.ruolo)); $("#crew").append(li);
});

if (CONFIG.mancanti.has("store")) $("#packs").append(el("li", "pack", "I pacchetti non sono disponibili al momento. Riprova più tardi."));
CONFIG.store.forEach(p => {
  const li = el("li", "pack" + (p.popolare ? " hot" : "")), h = el("h2", "", p.nome), ul = el("ul", "perks");
  if (p.popolare) h.append(el("span", "status", "Più popolare"));
  p.vantaggi.forEach(v => ul.append(el("li", "", v)));
  const b = outLink(p.link, "btn" + (p.popolare ? "" : " line"), "Acquista", "Lo store aprirà presto");
  b.setAttribute("aria-label", `Acquista ${p.nome}`);
  li.append(h, el("p", "price", p.prezzo), ul, b); $("#packs").append(li);
});

/* ---------- Ban ---------- */
let kind = "ban";
const STATI = { temp: "Temporaneo", perm: "Permanente", done: "Terminato" };
const stato = b => b.tolto || b.scadenza && new Date(b.scadenza.length > 10 ? b.scadenza : b.scadenza + "T23:59:59") < new Date() ? "done" : b.scadenza ? "temp" : "perm";
function showBans() {
  const real = CONFIG[kind], rotto = CONFIG.mancanti.has(kind), demo = !real && !rotto && CONFIG.esempi, q = $("#q").value.trim().toLowerCase(), list = (real || demo || []).filter(b => b.nick.toLowerCase().includes(q)).sort((a, b) => (stato(a) === "done") - (stato(b) === "done") || b.data.localeCompare(a.data)); // prima quelle in corso
  $("#bans").replaceChildren(...list.map(b => {
    const k = stato(b), tr = el("tr", k), end = el("td"), day = !b.scadenza ? "Mai" : demo && k === "temp" ? "Data di fine" : giorno(b.scadenza.slice(0, 10)); end.append(el("span", "sanc", STATI[k]));
    tr.append(el("td", "", b.nick), el("td", "", b.motivo), el("td", "", giorno(b.data.slice(0, 10))), el("td", "", day), end); tr.children[2].dataset.l = "Data"; tr.children[3].dataset.l = "Scadenza"; return tr;
  }));
  $("#demo").hidden = !demo; $("#noban").hidden = list.length > 0; $("#bans").closest(".scroll").hidden = !list.length;
  $("#noban").textContent = rotto ? `L'elenco dei ${kind} non è disponibile al momento. Riprova più tardi.` : !real && !demo ? `L'elenco dei ${kind} sarà disponibile presto.` : q ? `Nessun ${kind} trovato per questo nome.` : `Nessun ${kind} al momento.`;
}
$$("#kind button").forEach(b => b.onclick = () => { kind = b.dataset.k; $$("#kind button").forEach(n => n.setAttribute("aria-pressed", n === b)); showBans(); });
$("#q").disabled = ["ban", "mute"].every(k => !CONFIG[k] && (CONFIG.mancanti.has(k) || !CONFIG.esempi)); $("#q").oninput = showBans; showBans();

/* ---------- Copia IP ---------- */
const copyBtn = (b, ip, hint) => b && (b.onclick = async () => {
  const label = b.dataset.label ||= b.textContent; let ok = false;
  try { await navigator.clipboard.writeText(ip); ok = true; }
  catch {
    const t = el("textarea"); t.value = ip; t.style.cssText = "position:fixed;opacity:0";
    document.body.append(t); t.select();
    try { ok = document.execCommand("copy"); } catch {}
    t.remove(); (b.closest("button") || b).focus({ preventScroll: true });
  }
  if (!ok) return toast("Copia non riuscita: seleziona l'IP e copialo a mano");
  b.textContent = "Copiato"; b.classList.add("done"); toast(hint);
  clearTimeout(b.timer); b.timer = setTimeout(() => { b.textContent = label; b.classList.remove("done"); }, 2500);
});
// tasto della barra: cambia solo la prima riga, l'indirizzo resta sempre in vista
$("#play-ip").textContent = CONFIG.ipJava; copyBtn($("#play b"), CONFIG.ipJava, "Indirizzo copiato. Apri Minecraft e incollalo in Multigiocatore, Aggiungi server");
{ const b = $("#play b"), go = b.onclick; b.onclick = null; $("#play").onclick = go; }
{ const b = $("#foot-ip span"); copyBtn(b, CONFIG.ipJava, "Indirizzo copiato. Incollalo in Multigiocatore, Aggiungi server"); $("#foot-ip").onclick = b.onclick; b.onclick = null; }
for (const id of ["#copy", "#copy-java", "#copy-gj"]) copyBtn($(id), CONFIG.ipJava, "Indirizzo copiato. Incollalo in Multigiocatore, Aggiungi server");
for (const id of ["#copy-bedrock", "#copy-gb"]) copyBtn($(id), CONFIG.bedrock.ip, "Indirizzo copiato. Incollalo in Gioca, Server, Aggiungi server");

/* ---------- Guida: come entrare da Java e da Bedrock ---------- */
{
  // Schermate disegnate da noi (640x420) con i nomi italiani dei pulsanti di Minecraft. "hot" = il punto da premere
  const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const box = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const txt = (x, y, t, size = 17, fill = "#fff", anchor = "middle", weight = 650) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${esc(t)}</text>`;
  const hand = (x, y) => `<path d="M${x} ${y}v27l6.500-6 4.500 10 5-2.200-4.500-9.800h9z" fill="#fff" stroke="#100F0F" stroke-width="2" stroke-linejoin="round"/>`;
  const btn = (x, y, w, h, label, hot, size = 17) => (hot ? box(x - 5, y - 5, w + 10, h + 10, "none", 'stroke="#fff" stroke-width="3" rx="4"') : "")
    + box(x, y, w, h, hot ? "#A9DBFF" : "#6E6678") + box(x, y, w, 3, hot ? "#E3F4FF" : "#968DA2") + box(x, y + h - 4, w, 4, hot ? "#5FAEEB" : "#463F50")
    + txt(x + w / 2, y + h / 2 + size * .33, label, size, hot ? "#100F0F" : "#fff") + (hot ? hand(x + w - 26, y + h - 14) : "");
  const field = (x, y, w, label, value, hot) => txt(x, y - 9, label, 15, "#D5CFE0", "start", 550) + box(x, y, w, 40, "#0C0A10", `stroke="${hot ? "#A9DBFF" : "#968DA2"}" stroke-width="${hot ? 3 : 2}"`) + txt(x + 12, y + 26, value, 17, hot ? "#A9DBFF" : "#fff", "start");
  const land = (() => { // paesaggio a blocchi dietro ai menu
    let g = box(0, 0, 640, 420, "#8FB9FB") + box(0, 0, 640, 130, "#74A7FD") + box(500, 50, 50, 50, "#F5F9FF") + box(60, 70, 110, 20, "#C9DEFF") + box(90, 50, 60, 20, "#C9DEFF") + box(400, 30, 80, 20, "#C9DEFF");
    [[[9, 10, 11, 12, 12, 11, 10, 9, 8, 8, 9, 10, 11, 12, 13, 13], "#9A73CF", "#B796E2"], [[6, 6, 7, 8, 7, 6, 5, 5, 6, 7, 7, 6, 5, 6, 7, 8], "#641F9C", "#A9DBFF"], [[4, 3, 3, 4, 4, 3, 3, 2, 2, 3, 4, 4, 3, 3, 4, 5], "#3C0F6E", "#62CDF5"]]
      .forEach(([hs, body, top]) => hs.forEach((h, i) => { g += box(i * 40, 420 - h * 20, 41, h * 20, body) + box(i * 40, 420 - h * 20, 41, 9, top); }));
    return g;
  })();
  const dim = land + box(0, 0, 640, 420, "#100F0F", 'opacity=".62"');
  const A = (x, y, s) => box(x, y, s, s, "#3C0F6E") + `<path transform="translate(${x + s * .16} ${y + s * .16}) scale(${s * .0068})" fill="#A9DBFF" fill-rule="evenodd" d="M32 0H68L92 74H100V100H66V84L62 76H38L34 84V100H0V74H8zM50 24L60 56H40z"/>`;
  const ip = CONFIG.ipJava, bip = CONFIG.bedrock.ip, port = CONFIG.bedrock.porta, v = CONFIG.versione;
  const row = (y, name, sub, hot) => box(80, y, 480, 62, "#0C0A10", `opacity=".8"`) + (hot ? box(80, y, 480, 62, "none", 'stroke="#fff" stroke-width="3"') : "") + (name === "Abyron" ? A(90, y + 9, 44) : box(90, y + 9, 44, 44, "#6E6678")) + txt(148, y + 27, name, 18, "#fff", "start", 750) + txt(148, y + 48, sub, 14, "#B9B2C6", "start", 500) + [0, 1, 2, 3].map(i => box(520 + i * 7, y + 30 - i * 5, 5, 6 + i * 5, "#62EDE4")).join("");
  const tabs = hot => box(0, 0, 640, 420, "#100F0F", 'opacity=".25"') + ["Mondi", "Realms", "Server"].map((t, i) => btn(80 + i * 162, 60, 156, 44, t, hot && i === 2)).join("") + (hot ? "" : box(404, 100, 156, 5, "#A9DBFF"));
  const title = t => txt(320, 36, t, 20, "#fff", "middle", 750);
  const mini = (t, sub) => txt(320, 104, t, 50, "#fff", "middle", 850) + (sub ? txt(320, 132, sub, 16, "#fff", "middle", 650) : "");

  const JAVA = [
    ["Avvia Minecraft Java", `Nel launcher scegli la versione ${v} e premi Gioca.`,
      land + box(0, 0, 150, 420, "#1B1526") + A(20, 22, 36) + txt(66, 46, "Launcher", 16, "#fff", "start") + box(12, 84, 126, 40, "#3C3448") + txt(26, 110, "Java Edition", 15, "#fff", "start") + txt(26, 152, "Bedrock", 15, "#A7B1C2", "start", 500) + box(150, 330, 490, 90, "#1B1526") + box(172, 352, 146, 46, "#3C3448") + txt(186, 381, `Versione ${v}`, 15, "#fff", "start") + btn(352, 350, 190, 50, "Gioca", true, 21)],
    ["Premi Multigiocatore", "È il secondo pulsante del menu principale.",
      land + box(0, 0, 640, 420, "#100F0F", 'opacity=".3"') + mini("Minecraft", "Java Edition") + btn(160, 176, 320, 42, "Giocatore singolo") + btn(160, 230, 320, 42, "Multigiocatore", true) + btn(160, 284, 320, 42, "Minecraft Realms") + btn(160, 338, 154, 42, "Opzioni...") + btn(326, 338, 154, 42, "Esci dal gioco", false, 15)],
    ["Premi Aggiungi server", "Lo trovi in basso, sotto l'elenco dei server.",
      dim + title("Gioca in multigiocatore") + box(0, 60, 640, 230, "#0C0A10", 'opacity=".55"') + txt(320, 180, "Il tuo elenco dei server", 16, "#A7B1C2", "middle", 500) + btn(40, 312, 180, 42, "Entra nel server", false, 16) + btn(230, 312, 180, 42, "Accesso diretto", false, 16) + btn(420, 312, 180, 42, "Aggiungi server", true, 16)],
    ["Scrivi l'indirizzo", `Nome: Abyron. Indirizzo: ${ip}. Poi premi Fatto.`,
      dim + title("Aggiungi un server") + field(120, 98, 400, "Nome del server", "Abyron") + field(120, 184, 400, "Indirizzo del server", ip, true) + btn(120, 296, 400, 44, "Fatto", true)],
    ["Entra", "Seleziona Abyron nell'elenco e premi Entra nel server.",
      dim + title("Gioca in multigiocatore") + box(0, 60, 640, 230, "#0C0A10", 'opacity=".55"') + row(82, "Abyron", ip, true) + btn(40, 312, 180, 42, "Entra nel server", true, 16) + btn(230, 312, 180, 42, "Accesso diretto", false, 16) + btn(420, 312, 180, 42, "Aggiungi server", false, 16)]
  ];
  const BEDROCK = [
    ["Apri Minecraft", "Premi Gioca nel menu principale.",
      land + box(0, 0, 640, 420, "#100F0F", 'opacity=".22"') + mini("Minecraft") + btn(190, 180, 260, 52, "Gioca", true, 21) + btn(190, 248, 260, 44, "Impostazioni") + btn(190, 306, 260, 44, "Negozio")],
    ["Vai su Server", "È una delle schede in alto.",
      dim + title("Gioca") + tabs(true) + [0, 1, 2].map(i => box(80, 134 + i * 74, 480, 62, "#0C0A10", 'opacity=".7"') + box(90, 143 + i * 74, 44, 44, "#6E6678") + box(148, 155 + i * 74, 170, 9, "#968DA2") + box(148, 173 + i * 74, 110, 7, "#5B5366")).join("")],
    ["Premi Aggiungi server", "Scorri fino in fondo, sotto i server in primo piano.",
      dim + title("Gioca") + tabs(false) + txt(80, 140, "Server in primo piano", 15, "#D5CFE0", "start", 550) + [0, 1].map(i => box(80, 154 + i * 74, 480, 62, "#0C0A10", 'opacity=".7"') + box(90, 163 + i * 74, 44, 44, "#6E6678") + box(148, 175 + i * 74, 170, 9, "#968DA2") + box(148, 193 + i * 74, 110, 7, "#5B5366")).join("") + btn(80, 322, 480, 48, "Aggiungi server", true)],
    ["Scrivi indirizzo e porta", `Nome: Abyron. Indirizzo: ${bip}. Porta: ${port || "la annunceremo presto"}. Poi premi Salva.`,
      dim + title("Aggiungi server esterno") + field(120, 84, 400, "Nome del server", "Abyron") + field(120, 160, 400, "Indirizzo del server", bip, true) + field(120, 236, 400, "Porta", port || "In arrivo", true) + btn(120, 316, 400, 46, "Salva", true)],
    ["Entra", "Torna all'elenco, scegli Abyron ed entra nel server.",
      dim + title("Gioca") + tabs(false) + txt(80, 140, "Server aggiuntivi", 15, "#D5CFE0", "start", 550) + row(154, "Abyron", bip, true) + hand(470, 196) + btn(80, 322, 480, 48, "Aggiungi server")]
  ];
  $("#gb-note").textContent = port ? `La porta da usare è ${port}.` : "Da Bedrock non si può ancora entrare: manca la porta, che annunceremo presto. Intanto ecco come funzionerà.";
  [["#g-java", JAVA], ["#g-bedrock", BEDROCK]].forEach(([id, list]) => {
    const g = $(id), shot = $(".shot", g), ol = $(".steps", g);
    shot.innerHTML = list.map(x => `<svg viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice">${x[2]}</svg>`).join("");
    const pick = n => { $$("svg", shot).forEach((x, i) => x.classList.toggle("now", i === n)); $$("button", ol).forEach((b, i) => i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")); };
    list.forEach(([t, d], n) => {
      const b = el("button"); b.type = "button"; b.append(el("i", "", n + 1), el("b", "", t), el("span", "", d));
      b.onclick = b.onfocus = () => pick(n); b.onpointerenter = e => { if (e.pointerType === "mouse") pick(n); };
      ol.append(inLi(b));
    });
    pick(0);
  });
}

/* ---------- Stato del server, da api.mcsrvstat.us ---------- */
let live = null; // ultimo valore letto: [minuti, giocatori]
async function loadStatus() {
  let text = "Stato non disponibile", cls = "", n = "–", max = "", who = []; // who: nomi, solo se il server li comunica (Velocity: sample-players-in-ping = true)
  try {
    const r = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(CONFIG.ipJava)}`);
    if (!r.ok) throw new Error(r.status);
    const d = await r.json(); text = d.online ? "Server online" : "Server offline"; cls = d.online ? "on" : "off";
    if (d.online && d.players) { n = d.players.online; max = "/ " + d.players.max; live = [Date.now() / 60000 | 0, n]; who = (d.players.list || []).filter(p => /^\.?\w{2,17}$/.test(p.name)); }
  } catch {}
  $$("[data-count]").forEach(x => x.textContent = n); $$("[data-max]").forEach(x => x.textContent = max);
  $$("[data-state]").forEach(x => { x.textContent = text; x.className = "live " + cls; });
  $$("[data-who]").forEach(u => {
    u.hidden = !who.length; u.replaceChildren(...who.map(p => {
      const li = el("li"), i = el("img"); i.alt = ""; i.loading = "lazy"; i.src = `https://minotar.net/avatar/${encodeURIComponent(p.name)}/48`; i.onerror = () => { i.hidden = true; };
      li.append(i, el("span", "", p.name)); return li;
    }));
    if (who.length && n > who.length) u.append(el("li", "", `e altri ${n - who.length}`));
  });
}

/* ---------- Grafico dei giocatori per orario ----------
   storico.json è un elenco di [minuti dal 1970, giocatori]; giocatori = null se il server era spento */
let storicoGiocatori = [], range = "day", mine = []; const MINE = "storico-mio"; // mine: letture fatte da questo browser, finché storico.json non c'è
try { mine = (JSON.parse(localStorage.getItem(MINE)) || []).filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])); } catch {}
const note = () => { // una lettura ogni 4 minuti al massimo, tenute per 7 giorni
  if (!live || live[0] - (mine[mine.length - 1]?.[0] ?? 0) < 4) return; const now = live[0];
  try { mine = (JSON.parse(localStorage.getItem(MINE)) || mine).filter(p => Array.isArray(p) && p[0] > now - 7 * 1440 && p[0] < now - 3); } catch {} // un'altra scheda può averne aggiunte
  mine.push(live); try { localStorage.setItem(MINE, JSON.stringify(mine)); } catch {}
};
const hourOf = m => +new Intl.DateTimeFormat("it-IT", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Rome" }).format(m * 60000);
const media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const num = v => v.toLocaleString("it-IT", { maximumFractionDigits: 1 });
async function loadHistory() {
  try {
    const r = await fetch(CONFIG.storico, { cache: "no-cache" }); if (!r.ok) throw new Error(r.status);
    const d = await r.json(); if (Array.isArray(d)) storicoGiocatori = d.filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  } catch {}
}
function buckets() { // 24 colonne: { h: ora, v: media o null }
  const now = Date.now() / 60000 | 0, pts = storicoGiocatori.length ? live ? [...storicoGiocatori, live] : storicoGiocatori : mine; // mai le due fonti insieme: le medie verrebbero sbilanciate
  if (range === "day") {
    const first = Math.floor(now / 60) - 23, b = [...Array(24)].map(() => []);
    for (const [m, n] of pts) { const i = Math.floor(m / 60) - first; if (i >= 0 && i < 24) b[i].push(n); }
    return b.map((a, i) => ({ h: hourOf((first + i) * 60), v: media(a) }));
  }
  const b = [...Array(24)].map(() => []);
  for (const [m, n] of pts) if (m > now - 7 * 1440) b[hourOf(m)].push(n);
  return b.map((a, h) => ({ h, v: media(a) }));
}
function drawChart() {
  const plot = $("#plot"), data = buckets(), hh = h => String(h).padStart(2, "0");
  $("#ch-t").textContent = range === "day" ? "Giocatori ora per ora, media" : "Media per orario, ultimi 7 giorni";
  const some = storicoGiocatori.length || mine.length; $("#tab").hidden = !some; $("#ch-n").hidden = !!storicoGiocatori.length || !some;
  if (!some) return plot.replaceChildren(el("p", "none", "Il grafico comparirà appena saranno raccolti i primi dati."));
  const top = Math.max(...data.map(d => d.v || 0)), max = [4, 10, 20, 40, 60, 100, 200, 400, 600, 1000, 2000, 5000, 10000].find(x => x >= top) || Math.ceil(top / 10000) * 10000;
  const grid = el("div", "grid"), bars = el("div", "bars"), tip = el("div", "tip"); tip.hidden = true;
  for (const v of [0, max / 2, max]) { const t = el("div", "tick"); t.style.bottom = v / max * 100 + "%"; t.append(el("span", "", num(v))); grid.append(t); }
  const pick = (s, d, i) => {
    $$(".sel", bars).forEach(x => x.classList.remove("sel")); s.classList.add("sel");
    tip.replaceChildren(el("strong", "", d.v == null ? "Nessun dato" : num(d.v) + (d.v === 1 ? " giocatore" : " giocatori")), `${hh(d.h)}:00–${hh((d.h + 1) % 24)}:00`);
    tip.hidden = false; tip.style.left = Math.min(88, Math.max(12, (i + .5) / 24 * 100)) + "%";
    tip.style.bottom = `calc(${(d.v || 0) / max * 100}% + 8px)`;
  };
  data.forEach((d, i) => {
    const s = el("div", "hour"); if (d.v != null) { const b = el("i"); b.style.height = d.v / max * 100 + "%"; s.append(b); }
    if (i % 3 === 0) s.append(el("b", "", hh(d.h)));
    s.onpointerenter = s.onpointerdown = () => pick(s, d, i); bars.append(s);
  });
  bars.onpointerleave = () => { tip.hidden = true; $$(".sel", bars).forEach(x => x.classList.remove("sel")); };
  bars.setAttribute("aria-hidden", "true"); grid.append(bars, tip); plot.replaceChildren(grid);
  $("#tab tbody").replaceChildren(...data.map(d => { const tr = el("tr"); tr.append(el("td", "", hh(d.h) + ":00"), el("td", "", d.v == null ? "–" : num(d.v))); return tr; }));
}
$$(".seg button").forEach(b => b.onclick = () => {
  range = b.dataset.range; $$(".seg button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawChart();
});
const refresh = async () => { await Promise.all([loadStatus(), loadHistory()]); note(); drawChart(); };
drawChart(); refresh(); setInterval(refresh, 300000); let seen = Date.now(); document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - seen > 60000) { seen = Date.now(); refresh(); } }); // l'API aggiorna ogni 5 minuti

/* ---------- Tab delle regole ---------- */
const tabs = $$("[role=tab]");
function pick(i) {
  tabs.forEach((t, k) => { const on = k === i; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls")).hidden = !on; });
}
tabs.forEach((t, i) => {
  t.onclick = () => pick(i);
  t.onkeydown = e => {
    const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n == null) return; e.preventDefault();
    const k = (n + tabs.length) % tabs.length; pick(k); tabs[k].focus();
  };
});
