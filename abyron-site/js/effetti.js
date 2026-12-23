"use strict";
/* ---------- Riquadri in 3D ---------- */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const cards = new Map(); let active = null, box = null;
  // offset* ignora le inclinazioni: è sempre la misura del riquadro da fermo
  const boxOf = c => { let x = 0, y = 0; for (let n = c; n; n = n.offsetParent) { x += n.offsetLeft + (n === c ? 0 : n.clientLeft); y += n.offsetTop + (n === c ? 0 : n.clientTop); } return { x, y, w: c.offsetWidth, h: c.offsetHeight }; };
  $$(".card, .news li, .tabs, .callout, .pack, .rows li, .jobs li, .discord .in, .shot, .film").forEach(c => {
    const wide = c.matches(".discord .in"), far = wide ? 1800 : 900, lift = wide ? 8 : 22, cast = el("s", "cast"), glow = el("s", "glow"), lamp = el("u"), me = { size: null, kids: [] };
    glow.append(lamp); if (!wide) c.append(cast, glow); // il banner ha già il suo bagliore
    c.classList.add("tilt");
    const move = smooth(3, 15, ([k, x, y], still) => {
      const deg = me.deg, n = v => v.toFixed(3);
      c.style.transform = still && !k ? "" : `perspective(${far}px) translateZ(${n(k * lift)}px) rotateX(${n(-y * deg)}deg) rotateY(${n(x * deg)}deg)`;
      me.kids.forEach(q => q.style.transform = still && !k ? "" : `translateZ(${n(k * (q.id === "sign" ? 40 : q.matches(".btn") ? 1 : 26))}px)`);
      cast.style.opacity = glow.style.opacity = n(k); cast.style.transform = `translate3d(${n(-16 * x)}px,${n(14 - 12 * y)}px,-1px)`;
      lamp.style.transform = `translate(${n(x * me.w / 2)}px,${n(y * me.h / 2)}px)`;
      if (still && !k) c.classList.remove("on");
    });
    me.on = b => { me.w = b.w; me.h = b.h; me.deg = Math.max(2.4, Math.min(9, 4200 / b.w)); me.kids = [...c.children].filter(q => !q.matches("s,.back,button,.btn,#film")); c.classList.add("on"); }; // più è largo, meno si inclina
    me.go = move; cards.set(c, me);
  });
  const rest = () => { if (active) cards.get(active).go([0, 0, 0], 10); active = null; };
  const inside = (e, b) => b.w && e.pageX >= b.x && e.pageX <= b.x + b.w && e.pageY >= b.y && e.pageY <= b.y + b.h;
  const follow = e => {
    if (!active || !inside(e, box)) { // conta l'area da fermo: inclinandosi il bordo si sposta e altrimenti tremerebbe
      rest(); const c = e.target.closest?.(".tilt"); if (!c) return;
      const b = boxOf(c); if (!inside(e, b)) return;
      active = c; box = b; cards.get(c).on(b); // misurato una volta sola, all'ingresso
    }
    cards.get(active).go([1, (e.pageX - box.x) / box.w * 2 - 1, (e.pageY - box.y) / box.h * 2 - 1]);
  };
  document.addEventListener("pointermove", follow, { passive: true }); document.addEventListener("pointerdown", follow, { passive: true });
  document.addEventListener("pointercancel", rest); document.documentElement.addEventListener("pointerleave", rest); addEventListener("resize", rest); addEventListener("hashchange", rest);
  document.addEventListener("pointerup", e => { if (e.pointerType === "touch") rest(); });
}

/* ---------- Tasti lucidi ---------- */
{
  // Vale anche per i tasti creati dopo
  const PRESS = ".btn,.play,.key,.bag,.tool,.links a,.names button,.tabs button,.seg button,.duo button,.steps button,.chips label"; let held = null, base = null;
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, movers = new WeakMap(), lim = v => Math.max(-1, Math.min(1, v));
  // Il tasto si inclina verso il mouse e le scritte si spostano appena (i tasti dello staff hanno già il loro "incline")
  const tilt = (b, to, fast) => {
    if (calm || b.matches(".names button,.nav *")) return; // nella barra di vetro ogni spostamento la farebbe ricalcolare
    if (!movers.has(b)) movers.set(b, smooth(2, 45, ([x, y], still) => {
      const off = still && !x && !y, n = v => v.toFixed(2), w = b.offsetWidth, ry = x * Math.min(6, 1800 / w), rx = -y * 7;
      b.style.transform = off ? "" : `perspective(700px) translateZ(${n(2 + w / 2 * Math.sin(Math.abs(ry) / 57.3) + b.offsetHeight / 2 * Math.sin(Math.abs(rx) / 57.3))}px) rotateX(${n(rx)}deg) rotateY(${n(ry)}deg)`; // un po' in avanti: non si infila nel riquadro
      [...b.children].forEach((q, i) => { if (!q.matches("input")) q.style.translate = off ? "" : `${n(x * (2 + i))}px ${n(y * (1 + i * .5))}px`; });
    }));
    movers.get(b)(to, fast);
  };
  const drop = () => { if (held) { held.classList.remove("lean"); tilt(held, [0, 0], 24); } held = base = null; };
  const shine = e => {
    const c = e.target.closest?.(PRESS); if (c !== held) {
      drop(); if (!c) return; held = c; base = c.getBoundingClientRect(); c.style.setProperty("--grow", 1 + Math.min(.06, 10 / c.offsetWidth)); c.classList.add("lean"); // i tasti larghi crescono meno
    }
    if (!c) return;
    if (c.childNodes.length === 1 && c.firstChild.nodeType === 3) { const t = el("tx-t", "", c.textContent); c.replaceChildren(t); } // scritta in un elemento suo, per poterla spostare
    base ||= c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - base.x) / base.width * 100 + "%"); c.style.setProperty("--my", (e.clientY - base.y) / base.height * 100 + "%"); // misurato una volta sola: rileggerlo a ogni movimento rallenta
    tilt(c, [lim((e.clientX - base.x) / base.width * 2 - 1), lim((e.clientY - base.y) / base.height * 2 - 1)]);
  };
  addEventListener("scroll", () => { base = null; }, { passive: true, capture: true });
  for (const n of ["pointermove", "pointerdown"]) document.addEventListener(n, shine, { passive: true });
  document.addEventListener("pointercancel", drop); document.documentElement.addEventListener("pointerleave", drop); addEventListener("hashchange", drop); document.addEventListener("pointerup", e => { if (e.pointerType === "touch") drop(); });

  // Suono del clic: un tasto di tastiera vera. Il dito tocca il tasto, il tasto arriva in fondo, poi risale più piano. Creato dal browser, senza file audio. VOLUME = 0 lo spegne
  const VOLUME = .025; let audio = null, keys = null, turn = 0;
  const makeKey = () => { // 0,2 secondi; ogni tasto ha note e tempi un po' diversi
    const f = audio.sampleRate, b = audio.createBuffer(1, f * .2 | 0, f), d = b.getChannelData(0), any = (x, y) => x + Math.random() * (y - x), tone = any(.92, 1.08);
    // colpo: plastica (note brevi e stonate fra loro) + fruscio breve. bright = quanti acuti
    const hit = (at, loud, bright, body) => {
      const notes = [[280, .2 * body, .008], [430, .26 * body, .007], [720, .16, .005], [1150, .06 * bright, .004]].map(([h, v, t]) => [h * tone * any(.96, 1.04) * 6.283, v, t * any(.85, 1.15), any(0, 6.283)]);
      let low = 0, slow = 0; const k = 1 - Math.exp(-6.283 * (900 + 900 * bright) / f), j = 1 - Math.exp(-6.283 * 220 / f);
      for (let i = at * f | 0, n = 0; i < d.length; i++, n++) {
        const t = n / f; low += (Math.random() * 2 - 1 - low) * k; slow += (low - slow) * j; let v = (low - slow) * (.85 * Math.exp(-t / .0035) + .1 * Math.exp(-t / .01));
        for (const [w, q, e, p] of notes) v += q * Math.sin(w * t + p) * Math.exp(-t / e); d[i] += v * loud * Math.min(1, t / .0018);
      }
    };
    hit(.001, .15, 1, .3); hit(any(.010, .014), 1, .8, 1); hit(any(.092, .112), .16, 1, .45); // tocco, fondo corsa, risalita
    let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / (f * .02)) / top;
    return b;
  };
  document.addEventListener("click", e => {
    if (!VOLUME || !e.target.closest?.("button,a,[role=tab],summary")) return;
    try {
      audio ||= new (window.AudioContext || webkitAudioContext)(); if (audio.state === "suspended") audio.resume();
      keys ||= Array.from({ length: 5 }, makeKey); const n = audio.createBufferSource(), g = audio.createGain(); n.buffer = keys[turn++ % keys.length]; g.gain.value = VOLUME * (.88 + Math.random() * .12);
      n.connect(g).connect(audio.destination); n.start(); // cinque tasti diversi, a turno
    } catch {} // senza audio il tasto funziona lo stesso
  }, true);
}

/* ---------- Spazio libero: dove può stare una runa senza finire dietro un riquadro, sopra una scritta o fuori dallo schermo ---------- */
// Le misure sono in pixel dall'angolo in alto a sinistra di main
const room = {
  // rettangoli occupati dentro box: riquadri interi e singole righe di testo. base = angolo di main
  taken(box, base) {
    const out = [], add = r => { if (r.width > 1 && r.height > 1) out.push([r.left - base.left, r.top - base.top, r.right - base.left, r.bottom - base.top]); };
    const range = document.createRange(), clear = /^(transparent|rgba\(0, 0, 0, 0\))$/;
    (function walk(n) {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { if (c.data.trim()) { range.selectNodeContents(c); for (const r of range.getClientRects()) add(r); } continue; }
        if (c.nodeType !== 1 || c.hidden || c.id === "dusk" || c.matches(".rune,.neon,.sr")) continue;
        if (c.id === "abyss") { const r = c.getBoundingClientRect(); add(new DOMRect(base.left, r.top, base.width, r.height + 40)); continue; } // il sistema solare occupa tutta la larghezza
        const s = getComputedStyle(c); if (s.display === "none") continue;
        if (s.position === "sticky") { const r = n.getBoundingClientRect(); add(new DOMRect(r.left, r.top - 60, r.width, r.height + 120)); continue; } // scorre con la pagina: vale tutto il tratto che percorre
        if (/^(IMG|CANVAS|SVG|VIDEO|INPUT|BUTTON)$/i.test(c.tagName) || !clear.test(s.backgroundColor) || s.backgroundImage !== "none" || ["Top", "Bottom", "Left"].some(k => parseFloat(s[`border${k}Width`]))) { add(c.getBoundingClientRect()); continue; }
        walk(c);
      }
    })(box);
    return out;
  },
  // il quadrato di centro x, y e semilato r è libero? gap = distanza minima da tenere
  free: (list, x, y, r, gap = 0) => { const k = r + gap; return !list.some(b => x + k > b[0] && x - k < b[2] && y + k > b[1] && y - k < b[3]); },
  // il punto libero più vicino a x, y dentro area [sinistra, alto, destra, basso]; null se non c'è entro far pixel
  near(list, x, y, r, gap, area, far = 700) {
    const fit = (u, v) => u - r >= area[0] && u + r <= area[2] && v - r >= area[1] && v + r <= area[3] && room.free(list, u, v, r, gap);
    x = Math.max(area[0] + r, Math.min(area[2] - r, x)); y = Math.max(area[1] + r, Math.min(area[3] - r, y));
    if (fit(x, y)) return [x, y];
    for (let d = 6; d <= far; d += 6) for (let i = 0, m = Math.max(8, d / 3 | 0); i < m; i++) { const a = i / m * Math.PI * 2, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; if (fit(u, v)) return [u, v]; }
    return null;
  }
};

/* ---------- Sigilli runici sullo sfondo: solo decorazione, non contano per la caccia ---------- */
{
  // ogni segno è fatto di linee spezzate in un riquadro 16 x 24
  const SIGNS = [
    [[3, 1, 3, 23], [3, 5, 13, 1], [3, 12, 13, 8]], [[3, 23, 3, 1, 13, 9, 13, 23]], [[4, 1, 4, 23], [4, 6, 12, 11, 4, 16]], [[4, 1, 4, 23], [4, 2, 12, 7, 4, 12, 13, 23]],
    [[13, 2, 4, 12, 13, 22]], [[2, 2, 14, 22], [14, 2, 2, 22]], [[8, 1, 8, 23], [1, 8, 8, 1, 15, 8]], [[3, 1, 3, 23], [13, 1, 13, 23], [3, 8, 13, 16]],
    [[8, 1, 8, 23], [3, 8, 13, 16]], [[8, 1, 8, 23], [1, 2, 8, 10, 15, 2]], [[2, 23, 2, 1, 8, 9, 14, 1, 14, 23]], [[8, 1, 15, 9, 8, 17, 1, 9, 8, 1], [8, 17, 2, 23], [8, 17, 14, 23]],
  ];
  const TAU = Math.PI * 2, dice = n => { let q = n * 48271 % 2147483647 || 1; return () => (q = q * 16807 % 2147483647) / 2147483647; };
  // Usura: macchie irregolari ricavate da un rumore a più scale. Quella fitta scheggia i tratti, quella larga li fa sparire a zone
  const wear = (size, first, low, high, seed) => {
    const c = el("canvas"); c.width = c.height = size; const g = c.getContext("2d"), im = g.createImageData(size, size), q = dice(seed), v = new Float32Array(size * size);
    for (let f = first, amp = .5; f <= size / 2 && amp > .05; f *= 2, amp *= .55) {
      const net = Float32Array.from({ length: f * f }, q), k = f / size;
      for (let y = 0; y < size; y++) { const Y = y * k, j = Y | 0, t = Y - j, ty = t * t * (3 - 2 * t), a = j * f, b = (j + 1) % f * f; for (let x = 0; x < size; x++) { const X = x * k, i = X | 0, u = X - i, tx = u * u * (3 - 2 * u), i1 = (i + 1) % f; const p = net[a + i] + (net[a + i1] - net[a + i]) * tx, r = net[b + i] + (net[b + i1] - net[b + i]) * tx; v[y * size + x] += (p + (r - p) * ty) * amp; } }
    }
    let lo = 9, hi = 0; for (const n of v) { if (n < lo) lo = n; if (n > hi) hi = n; }
    for (let i = 0; i < v.length; i++) { const t = Math.max(0, Math.min(1, ((v[i] - lo) / (hi - lo) - low) / (high - low))); im.data[i * 4 + 3] = t * t * (3 - 2 * t) * 255; }
    g.putImageData(im, 0, 0); return c;
  };
  let chips, fog;
  // tratto scolpito: più largo dove entra lo scalpello, sottile dove esce, con i bordi irregolari
  function carve(g, x1, y1, x2, y2, w, q) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, n = Math.max(3, L / 7 | 0), a = [], b = [];
    x1 -= ux * w * .3; y1 -= uy * w * .3; const len = L + w * .8;
    for (let i = 0; i <= n; i++) { const t = i / n, h = w * (.72 - .5 * t) * (i ? 1 : .55), d = t * len; a.push([x1 + ux * d - uy * (h + (q() - .5) * w * .3), y1 + uy * d + ux * (h + (q() - .5) * w * .3)]); b.push([x1 + ux * d + uy * (h + (q() - .5) * w * .3), y1 + uy * d - ux * (h + (q() - .5) * w * .3)]); }
    g.beginPath(); a.concat(b.reverse()).forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
  }
  const rune = (g, i, x, y, h, a, w, q) => { const k = h / 24, c = Math.cos(a) * k, s = Math.sin(a) * k; for (const l of SIGNS[i % SIGNS.length]) for (let j = 0; j + 3 < l.length; j += 2) { const [u, v, m, n] = [l[j] - 8, l[j + 1] - 12, l[j + 2] - 8, l[j + 3] - 12]; carve(g, x + u * c - v * s, y + u * s + v * c, x + m * c - n * s, y + m * s + n * c, w, q); } };
  // anello a mano: spessore variabile e qualche interruzione
  const hoop = (g, r, w, q, gaps) => { const p = q() * 6, n = 150; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.sin(a * 3 + p) + Math.sin(a * 7 + p * 2) * .6 > gaps) continue; g.lineWidth = w * (.55 + .75 * Math.abs(Math.sin(a * 5 + p)) * q() + .3); g.beginPath(); g.arc(0, 0, r + Math.sin(a * 4 + p) * r * .004, a, a + TAU / n * 1.15); g.stroke(); } };
  // sigillo: anelli, un giro di segni con qualche luna, una figura al centro e la runa maestra. Forma e numero di segni cambiano da uno all'altro; quelli piccoli hanno meno dettagli
  function seal(g, r, seed, q) {
    const s = Math.max(.5, r / 258), fine = r > 120, m = (fine ? [14, 16, 18] : [8, 10, 12])[q() * 3 | 0], moon = [3, 4, 5][q() * 3 | 0], kind = q() * 4 | 0, R = r * (fine ? .555 : .6);
    hoop(g, r * .99, 3.2 * s, q, 1.45); hoop(g, r * .945, 1.4 * s, q, 1.3); hoop(g, r * .68, 2.4 * s, q, 1.45); if (kind !== 3) hoop(g, r * .4, 1.8 * s, q, 1.5);
    for (let i = 0; i < m; i++) { const a = (i + .5) / m * TAU; if (i % moon === moon - 1) { g.beginPath(); const x = Math.sin(a) * r * .815, y = -Math.cos(a) * r * .815, z = r * .045; g.arc(x, y, z, a, a + Math.PI * 1.25); g.arc(x + Math.cos(a + 2.2) * z * .55, y + Math.sin(a + 2.2) * z * .55, z * .72, a + Math.PI * 1.25, a, true); g.fill(); } else rune(g, i * 5 + seed, Math.sin(a) * r * .815, -Math.cos(a) * r * .815, r * (fine ? .15 : .175), a, r * (fine ? .0125 : .016), q); }
    if (fine) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + .06; if (q() < .22) continue; rune(g, i * 7 + seed + 2, Math.sin(a) * r * .612, -Math.cos(a) * r * .612, r * .06, a, r * .006, q); }
    const poly = (n, t, z) => { for (let i = 0; i < n; i++) { const a = t + i / n * TAU, b = t + (i + 1) / n * TAU; carve(g, Math.sin(a) * z, -Math.cos(a) * z, Math.sin(b) * z, -Math.cos(b) * z, 1.9 * Math.max(.7, s), q); } };
    if (kind === 0) { poly(3, 0, R); poly(3, Math.PI, R); } else if (kind === 1) { poly(4, 0, R); poly(4, Math.PI / 4, R); } else if (kind === 2) poly(3, q() < .5 ? 0 : Math.PI, R);
    else for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, z = i % 3 ? .52 : .42; carve(g, Math.sin(a) * r * .64, -Math.cos(a) * r * .64, Math.sin(a) * r * z, -Math.cos(a) * r * z, 2 * Math.max(.7, s), q); }
    rune(g, seed, 0, 0, r * (kind === 3 ? .56 : .46), 0, r * .028, q);
  }
  /* Ogni figura si disegna quando sta per entrare nello schermo, una volta per tema: prima i tratti, poi l'usura, poi il rilievo e la luce. Il movimento è tutto nel css.
     L'usura è leggera: la figura si deve leggere tutta */
  function draw(c) {
    const { half, seed, big, turn, vio, mix = seed } = c.spec, dark = root.dataset.theme === "dark", k = Math.min(devicePixelRatio || 1, 1.5), z = Math.round(half * 2 * k), q = dice(mix * 31 + 7);
    chips ||= wear(256, 16, .5, .62, 11); fog ||= wear(256, 3, .3, .8, 23);
    const [ink, glow] = dark ? vio ? ["#D3A6FF", "#8A2BE2"] : ["#A9E6FF", "#1E8FE0"] : vio ? ["#8E3FE8", "#A855F7"] : ["#1C9BE0", "#38BDF8"];
    const o = el("canvas"); o.width = o.height = z; const g = o.getContext("2d"); g.translate(z / 2, z / 2); g.scale(k, k); g.rotate(turn); g.fillStyle = g.strokeStyle = ink;
    if (big) seal(g, half * .86, seed, q); else rune(g, seed, 0, 0, half * 1.25, 0, half * .062, q);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-out";
    const tile = (src, s, a) => { const p = g.createPattern(src, "repeat"); p.setTransform(new DOMMatrix().translate(q() * 256, q() * 256).rotate(q() * 90).scale(s)); g.globalAlpha = a; g.fillStyle = p; g.fillRect(0, 0, z, z); };
    tile(chips, k * .42, .5); tile(chips, k * 1.3, .22); tile(fog, k * (big ? 1.6 : .8), .3);
    // rilievo: la figura ripetuta di lato in tinta scura fa lo spessore, davanti c'è la faccia illuminata dall'alto a sinistra con un filo di luce sullo spigolo
    const tint = (fill, x = 0, y = 0) => { const n = el("canvas"); n.width = n.height = z; const h = n.getContext("2d"); h.drawImage(o, x, y); h.globalCompositeOperation = "source-in"; h.fillStyle = fill; h.fillRect(0, 0, z, z); return n; };
    const [hi, mid, low, edge] = dark ? vio ? ["#F3E4FF", "#B678F5", "#7A35C4", "#35105F"] : ["#E6F8FF", "#74CBF5", "#2787C4", "#0B3A5E"] : vio ? ["#C99BFF", "#9A4DEB", "#6E22BE", "#4A1487"] : ["#7FD3FA", "#2FA6E6", "#1377B8", "#0C4F80"];
    const [body, lum] = c.children; for (const n of [body, lum]) n.width = n.height = z;
    const t = body.getContext("2d"), deep = Math.round(Math.max(2, Math.min(4.5, half * .05)) * k), side = tint(edge), face = g.createLinearGradient(z * .15, z * .1, z * .85, z * .9); face.addColorStop(0, hi); face.addColorStop(.45, mid); face.addColorStop(1, low);
    t.globalAlpha = dark ? .8 : .62; for (let i = deep; i > 0; i--) t.drawImage(side, i * .75, i); t.globalAlpha = dark ? .95 : .85; t.drawImage(tint(face), 0, 0);
    const rim = tint(dark ? "#fff" : "#F2FBFF"), r = rim.getContext("2d"); r.globalCompositeOperation = "destination-out"; r.drawImage(o, k * .8, k); t.globalAlpha = dark ? .75 : .8; t.drawImage(rim, 0, 0);
    // luce: sta in un livello a parte, un po' più avanti, così pulsa e si sposta rispetto alla figura
    const l = lum.getContext("2d"), halo = l.createRadialGradient(z / 2, z / 2, 0, z / 2, z / 2, z / 2); halo.addColorStop(0, glow + (dark ? "4D" : "30")); halo.addColorStop(.55, glow + (dark ? "1F" : "16")); halo.addColorStop(1, glow + "00"); l.fillStyle = halo; l.fillRect(0, 0, z, z);
    l.shadowColor = glow; const core = tint(dark ? hi : glow); for (const [b, a] of [[Math.min(30, half * .22), dark ? .7 : .5], [7, dark ? .6 : .45]]) { l.shadowBlur = b * k; l.globalAlpha = a; l.drawImage(core, 0, 0); }
    c.style.setProperty("--mote", dark ? hi : mid); c.style.setProperty("--glow", glow);
    c.look = root.dataset.theme;
  }
  const layer = el("div", "neon"), main = $("main"), near = new Set(); layer.setAttribute("aria-hidden", "true"); main.prepend(layer);
  const eye = new IntersectionObserver(l => l.forEach(({ target: c, isIntersecting: on }) => { if (!on) return void near.delete(c), c.classList.remove("on"); near.add(c); c.classList.add("on"); if (c.look !== root.dataset.theme) draw(c); }), { rootMargin: "500px" });
  new MutationObserver(() => near.forEach(draw)).observe(root, { attributeFilter: ["data-theme"] });
  // ---- dove stanno: sempre intere, nello spazio libero ai lati dei contenuti
  const SALT = Math.random() * 1e6 | 0, REACH = big => big ? .9 : .72; // SALT cambia a ogni visita. REACH: quanta parte del riquadro occupa il disegno
  let items = [], at = "", wide = 0;
  // ogni figura fluttua per conto suo: ampiezza, tempi e punto di partenza sono a caso. MOVE = 0 la ferma, 2 raddoppia il movimento
  const MOVE = 1, some = (a, b) => a + Math.random() * (b - a), flip = () => Math.random() < .5 ? -1 : 1;
  const show = o => {
    const c = o.c = el("div", "sigil"), v = { mx: some(1.5, 3.5) * flip() * MOVE + "px", my: some(3, 5) * MOVE + "px", rx: some(5, 10) * flip() * MOVE + "deg", ry: some(8, 15) * flip() * MOVE + "deg", rz: some(.6, 1.8) * flip() * MOVE + "deg", t1: some(9, 15) + "s", t2: some(6, 11) + "s", t3: some(4, 8) + "s", d: -some(0, 15) + "s" };
    c.spec = o; c.style.cssText = `left:${o.x}px;top:${o.y}px;width:${o.half * 2}px;height:${o.half * 2}px`; for (const n in v) c.style.setProperty("--" + n, v[n]);
    c.append(el("canvas"), el("canvas", "lum"));
    for (let i = 0, m = (o.big ? 14 : 7) - (innerWidth < 860 ? 2 : 0); i < m; i++) { // particelle: si staccano dalla figura, salgono e svaniscono
      const p = el("i"), a = Math.random() * TAU, r = o.half * REACH(o.big) * some(.25, .85), w = { x: o.half + Math.cos(a) * r + "px", y: o.half + Math.sin(a) * r + "px", s: some(2, o.big ? 4.4 : 3.8) + "px", dx: some(-9, 9) + "px", dy: -some(14, 30) + "px", dz: some(4, 26) + "px", o: some(.7, 1), t: some(3.5, 7.5) + "s", w: -some(0, 7) + "s" };
      for (const n in w) p.style.setProperty("--" + n, w[n]); c.append(p);
    }
    layer.append(c); eye.observe(c);
  };
  const drop = o => { eye.unobserve(o.c); near.delete(o.c); o.c.remove(); };
  const box = o => { const r = o.half * REACH(o.big); return [o.x - r, o.y - r, o.x + r, o.y + r]; };
  function arrange() {
    const page = $("[data-page]:not([hidden])", main), name = page.dataset.page, base = main.getBoundingClientRect(), W = root.clientWidth, H = base.height; if (!W || !H) return;
    const wall = room.taken(page, base).concat($$(".rune", page).filter(b => b.offsetWidth).map(b => { const r = b.getBoundingClientRect(); return [r.left - base.left, r.top - base.top, r.right - base.left, r.bottom - base.top]; }));
    const area = [10, 14, W - 10, H - 14], side = (W - Math.min(1080, W - 40)) / 2, small = W < 860, tight = side < 70;
    const edge = big => side > (big && name === "home" ? 250 : 130) ? W - 84 : W - 10; // dove c'è spazio, a destra si lascia libera la colonna dei pulsanti fissi
    const ok = (o, rest) => { const r = o.half * REACH(o.big); return o.x - r >= area[0] && o.x + r <= edge(o.big) && o.y - r >= area[1] && o.y + r <= area[3] && room.free(wall, o.x, o.y, r, 8) && room.free(rest.map(box), o.x, o.y, r, small ? 40 : 26); };
    if (name === at && W === wide) { // stessa pagina, contenuto cambiato (es. una domanda aperta): si sposta solo ciò che dà fastidio, nel posto libero più vicino
      for (const o of [...items]) {
        const rest = items.filter(n => n !== o); if (ok(o, rest)) continue;
        const p = room.near(wall.concat(rest.map(box)), o.x, o.y, o.half * REACH(o.big), small ? 40 : 26, [area[0], area[1], edge(o.big), area[3]], 420);
        if (p) { [o.x, o.y] = p; o.c.style.left = o.x + "px"; o.c.style.top = o.y + "px"; } else { drop(o); items = rest; }
      }
      return;
    }
    items.forEach(drop); items = []; at = name; wide = W;
    let h = SALT; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 2147483647;
    const q = dice(h + 1), any = (a, b) => a + q() * (b - a), add = o => { items.push(o); show(o); };
    if (name === "home") { // home: ritmo regolare, un sigillo ogni 900 px a lati alterni e qualche runa sola in mezzo
      const top = $("#abyss").getBoundingClientRect().bottom - base.top;
      const lay = (left, y, half, seed, vio, turn, big) => { const end = edge(big); half = Math.min(half, (side - 22 - (left ? 0 : W - 10 - end)) / 2 / REACH(big)); if (tight) half = big ? 0 : 34; if (half < (big ? 66 : 24)) return; const r = half * REACH(big), p = room.near(wall.concat(items.map(box)), left ? side / 2 : (W - side + end) / 2, y, r, 8, [area[0], area[1], end, area[3]], 260); if (p) add({ x: p[0], y: p[1], half, seed, vio, turn, big }); };
      for (let i = 0, y = top + 190; y < H; i++, y += 900) { const odd = !(i % 2), t = odd ? -.16 : .16; lay(odd, y, 190, i * 7 + 13, !odd, t * .5, true); lay(!odd, y + 260, 84, i * 5 + 8, odd, t); lay(odd, y + 450, 52, i * 5 + 13, !odd, -t); lay(!odd, y + 640, 70, i * 5 + 6, odd, -t); }
      return;
    }
    // altre pagine: la pagina è divisa in fasce, una figura per fascia. Numero, misura, posto, segno, colore e inclinazione a caso, diversi per ogni pagina
    const signs = SIGNS.map((_, i) => i); for (let i = signs.length; i-- > 1;) { const j = q() * (i + 1) | 0; [signs[i], signs[j]] = [signs[j], signs[i]]; }
    let vio = q() < .5; const toss = (lo, hi, big, n, from, to) => { // parte da una misura a caso e, se non trova posto, prova più piccolo
      for (let half = any(lo, hi); half >= lo * .8; half *= .9) for (let t = 0; t < 70; t++) {
        const r = half * REACH(big), x = small ? any(area[0] + r, area[2] - r) : q() < .5 ? any(area[0] + r, W * .3) : any(W * .7, edge(big) - r), y = any(Math.max(area[1] + r, H * from), Math.min(area[3] - r, H * to));
        const o = { x: Math.round(x), y: Math.round(y), half: Math.round(half), seed: signs[n % signs.length], mix: q() * 1e5 | 0, vio, turn: any(-.42, .42), big }; if (ok(o, items)) { if (q() < .7) vio = !vio; return add(o); }
      }
    };
    let n = 0; if (!small) for (let i = 0, m = Math.max(1, Math.round(H / any(520, 900))); i < m; i++) toss(74, 185, true, n++, i / m, (i + 1) / m);
    for (let i = 0, m = Math.round(H / any(small ? 260 : 170, small ? 380 : 270)); i < m; i++) toss(small ? 24 : 30, small ? 38 : 82, false, n++, i / m, (i + 1) / m);
  }
  let wait = 0; const soon = () => { clearTimeout(wait); wait = setTimeout(arrange, 90); }; // dopo le rune da trovare, che così non vengono coperte
  document.fonts.ready.then(() => { new ResizeObserver(soon).observe(main); addEventListener("hashchange", soon); addEventListener("resize", soon); document.addEventListener("click", soon); });
}

/* ---------- Sfondo: mappa astrale ---------- */
// Poche stelle, qualche costellazione e due orbite sottili, appena visibili: il colore di fondo lo dà la sfumatura nel css. È una piastrella senza giunte, disegnata una volta sola
{
  const S = 1200, K = 1, TAU = Math.PI * 2, INK = "#3FA9E6"; let q = 5531; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647, any = (a, b) => a + rnd() * (b - a);
  const make = n => { const c = el("canvas"); c.width = c.height = n; return [c, c.getContext("2d")]; };
  // foschia che si ripete: somma di onde intere sulla piastrella
  const mist = (n, seed, low, high) => { const [c, g] = make(n), d = g.createImageData(n, n); for (let y = 0, i = 3; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const u = x / n * TAU, v = y / n * TAU, a = Math.sin(u + seed + 1.3 * Math.sin(v * 2 + seed)), b = Math.sin(v * 2 - u + seed * 2 + 1.1 * Math.sin(u * 3)), e = Math.sin(u * 3 + v * 2 + 1.4 * Math.sin(v * 3 - seed)); d.data[i - 3] = 96; d.data[i - 2] = 188; d.data[i - 1] = 242; d.data[i] = 255 * (low + (high - low) * Math.max(0, Math.min(1, .5 + (a + b * .7 + e * .5) / 3.6))); } g.putImageData(d, 0, 0); return c; };
  const [o, g] = make(S * K); g.scale(K, K); g.strokeStyle = g.fillStyle = INK; g.lineCap = "round";
  const wrap = (x, y, r, draw) => { for (const i of [-S, 0, S]) for (const j of [-S, 0, S]) if (x + i > -r && x + i < S + r && y + j > -r && y + j < S + r) { g.save(); g.translate(x + i, y + j); draw(); g.restore(); } };
  // orbite: archi interrotti, un giro di tacche e un piccolo pianeta
  for (const [x, y, r, a0] of [[250, 300, 210, .4], [860, 820, 270, 2.6]]) {
    const cuts = Array.from({ length: 5 }, (_, i) => [a0 + i / 5 * TAU, a0 + (i + any(.5, .86)) / 5 * TAU]), p = any(0, TAU);
    wrap(x, y, r + 20, () => {
      g.lineWidth = 1.2; g.globalAlpha = .5; for (const [a, b] of cuts) { g.beginPath(); g.arc(0, 0, r, a, b); g.stroke(); }
      g.globalAlpha = .6; g.beginPath(); g.arc(Math.cos(p) * r, Math.sin(p) * r, 4.5, 0, TAU); g.fill(); g.lineWidth = 1; g.beginPath(); g.arc(Math.cos(p) * r, Math.sin(p) * r, 9, 0, TAU); g.stroke();
    });
  }
  // stelle: rombi a quattro punte, le stesse forme spigolose delle rune
  const star = (r, a) => { g.globalAlpha = a; g.beginPath(); for (let i = 0; i < 8; i++) { const k = i % 2 ? r * .26 : r, t = i / 8 * TAU; g.lineTo(Math.cos(t) * k, Math.sin(t) * k); } g.fill(); };
  // costellazioni
  for (const [x, y, list] of [[560, 90, [[0, 0], [70, 46], [150, 30], [196, 104], [128, 160], [70, 46]]], [90, 620, [[0, 0], [62, -50], [138, -22], [214, -74], [262, -10]]], [980, 480, [[0, 0], [66, 38], [140, -8], [190, 56]]]])
    wrap(x, y, 320, () => {
      g.lineWidth = 1; g.globalAlpha = .42; list.slice(1).forEach(([u, v], i) => { const [s, t] = list[i], l = Math.hypot(u - s, v - t), k = 11 / l; g.beginPath(); g.moveTo(s + (u - s) * k, t + (v - t) * k); g.lineTo(u - (u - s) * k, v - (v - t) * k); g.stroke(); });
      list.forEach(([u, v], i) => { g.save(); g.translate(u, v); star(i % 2 ? 5.5 : 8, .8); g.restore(); });
    });
  for (let i = 0; i < 80; i++) { const x = rnd() * S, y = rnd() * S, r = any(.5, 1.5), a = any(.25, .75), big = rnd() < .1; wrap(x, y, 12, () => { if (big) return star(r * 3.4, a); g.globalAlpha = a; g.fillRect(-r, -r, r * 2, r * 2); }); }
  // usura: i segni svaniscono a chiazze, come nei sigilli
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "destination-in"; g.drawImage(mist(300, 2.1, .1, 1), 0, 0, S * K, S * K);
  const [c, t] = make(S * K); t.globalAlpha = .26; t.drawImage(o, 0, 0);
  c.toBlob(b => b && document.body.style.setProperty("--astral", `url(${URL.createObjectURL(b)})`));
}

