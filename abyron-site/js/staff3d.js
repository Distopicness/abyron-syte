"use strict";
/* ---------- Staff nella home: skin 3D e scena con tutti ----------
   Una sola tela WebGL. Ogni fotogramma si compone di scatole (corpi e oggetti) messe in un elenco di vertici e disegnate insieme.
   Misure in pixel di Minecraft: un personaggio è alto 32; y verso l'alto, z verso chi guarda. Senza WebGL restano le figure ferme di fronte. */
{
  const podium = $("#podium"), sect = $(".crew"), cv = $("#skin"), nameTag = $("#nick"), card = $("#bio"), staff = CONFIG.staff, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  // Skin d'esempio nei colori di Abyron, finché mancano quelle vere: stessa disposizione 64x64 di Minecraft
  const LOOK = [["#641F9C", "#3C0F6E", "#A9DBFF", "#E8B796", "#62EDE4"], ["#4A86E8", "#2A2429", "#F5F9FF", "#C98F6B", "#3C0F6E"], ["#157788", "#100F0F", "#9A73CF", "#F0C8A8", "#3C0F6E"], ["#9A73CF", "#2A2429", "#74A7FD", "#8D5B3E", "#100F0F"]];
  // Skin scaricate il 2026-12-22 e incluse nella pagina. Chi non è in elenco viene cercato su minotar.net. Per aggiornarne una: sostituirla qui, o togliere la riga
  const SAVED = {
    MttwVibes: "/img/skin/MttwVibes.png",
    detriixxx: "/img/skin/detriixxx.png",
    Distopicness: "/img/skin/Distopicness.png",
    JustRob26: "/img/skin/JustRob26.png",
    patatuffol0: "/img/skin/patatuffol0.png",
    MONKE1824: "/img/skin/MONKE1824.png"
  };
  const sample = n => {
    const [coat, dark, trim, skin, eye] = LOOK[n % LOOK.length], c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 64;
    let seed = 31 + n * 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const fill = (x, y, w, h, hex, grain = .16) => { const p = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = 1 + (rnd() - .5) * grain; g.fillStyle = `rgb(${p.map(v => Math.min(255, v * k | 0))})`; g.fillRect(x + i, y + j, 1, 1); } };
    const hair = [dark, "#D9E6F5", "#3C0F6E", "#5A3420"][n % 4];
    fill(0, 8, 32, 8, skin, .06); fill(8, 0, 8, 8, hair); fill(16, 0, 8, 8, skin, .06);           // testa
    fill(0, 8, 8, 5, hair); fill(16, 8, 8, 5, hair); fill(24, 8, 8, 7, hair); fill(8, 8, 8, 2, hair); fill(8, 10, 1, 2, hair); fill(15, 10, 1, 1, hair);
    fill(9, 12, 1, 1, "#FFFFFF", 0); fill(10, 12, 1, 1, eye, 0); fill(13, 12, 1, 1, eye, 0); fill(14, 12, 1, 1, "#FFFFFF", 0); fill(11, 14, 2, 1, "#8A4B3C", 0);
    fill(16, 16, 24, 16, coat); fill(16, 29, 24, 1, dark); fill(20, 20, 8, 1, trim, .05); fill(23, 21, 2, 8, trim, .05); // busto
    for (const [x, y] of [[40, 16], [32, 48]]) { fill(x, y, 16, 12, coat); fill(x, y + 9, 16, 1, trim, .05); fill(x, y + 10, 16, 6, skin, .06); fill(x + 8, y, 4, 4, skin, .06); } // braccia
    for (const [x, y] of [[0, 16], [16, 48]]) { fill(x, y, 16, 16, dark); fill(x, y + 12, 16, 4, trim, .1); }     // gambe
    if (n % 4 < 2) { fill(32, 8, 32, 1, trim, .05); for (let i = 0; i < 32; i += 2) fill(32 + i, 7 + 1, 1, 2, trim, .05); } // corona o fascia
    return { c };
  };
  // Porta ogni skin su una tela 64x64; braccia sottili: l'ultima colonna del braccio è vuota
  const tidy = (img, old) => {
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }); c.width = c.height = 64; g.imageSmoothingEnabled = false;
    g.drawImage(img, 0, 0, 64, old ? 32 : 64); if (old) { g.drawImage(c, 0, 16, 16, 16, 16, 48, 16, 16); g.drawImage(c, 40, 16, 16, 16, 32, 48, 16, 16); }
    // Skin a braccia sottili (3 pixel): la colonna esterna si ripete, così davanti e dietro le braccia sono larghe 4 come le altre
    if (!old && !g.getImageData(54, 24, 1, 1).data[3]) for (const [x, y, left] of [[40, 16, 0], [40, 32, 0], [32, 48, 1], [48, 48, 1]]) {
      const k = document.createElement("canvas"), q = k.getContext("2d"); k.width = k.height = 16; q.drawImage(c, x, y, 16, 16, 0, 0, 16, 16); g.clearRect(x, y, 16, 16);
      const col = (from, to, top, h) => g.drawImage(k, from, top, 1, h, x + to, y + top, 1, h), front = left ? [0, 1, 2, 2] : [0, 0, 1, 2], back = left ? [0, 0, 1, 2] : [0, 1, 2, 2];
      for (let i = 0; i < 4; i++) { col(i, i, 4, 12); col(4 + front[i], 4 + i, 4, 12); col(7 + i, 8 + i, 4, 12); col(11 + back[i], 12 + i, 4, 12); col(4 + front[i], 4 + i, 0, 4); col(7 + front[i], 8 + i, 0, 4); }
    }
    return { c };
  };
  const load = (s, n) => !s.skin ? Promise.resolve(sample(n)) : new Promise(done => {
    const url = SAVED[s.skin] || (/[./]/.test(s.skin) ? file(s.skin) : `https://minotar.net/skin/${encodeURIComponent(s.skin)}`), img = new Image(); if (/^https:/.test(url)) img.crossOrigin = "anonymous";
    img.onload = () => { try { done(tidy(img, img.height < img.width)); } catch { done(sample(n)); } }; // immagine non leggibile: skin d'esempio
    img.onerror = () => done(sample(n)); img.src = url;
  });

  /* Matrici 3x4 per colonne: assi x, y, z e posizione */
  const R = Math.PI / 180, mul = (a, b) => { const r = new Array(12); for (let c = 0; c < 4; c++) { const x = b[c * 3], y = b[c * 3 + 1], z = b[c * 3 + 2]; for (let i = 0; i < 3; i++) r[c * 3 + i] = a[i] * x + a[3 + i] * y + a[6 + i] * z + (c === 3 ? a[9 + i] : 0); } return r; };
  const at = (x, y, z) => [1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z], chain = (...m) => m.reduce(mul);
  const rx = d => { const c = Math.cos(d * R), s = Math.sin(d * R); return [1, 0, 0, 0, c, s, 0, -s, c, 0, 0, 0]; }, ry = d => { const c = Math.cos(d * R), s = Math.sin(d * R); return [c, 0, -s, 0, 1, 0, s, 0, c, 0, 0, 0]; }, rz = d => { const c = Math.cos(d * R), s = Math.sin(d * R); return [c, s, 0, -s, c, 0, 0, 0, 1, 0, 0, 0]; };
  const spot = (m, x, y, z) => [0, 1, 2].map(i => m[i] * x + m[3 + i] * y + m[6 + i] * z + m[9 + i]);
  const mix = (a, b, k) => a + (b - a) * k, wave = v => .5 - .5 * Math.cos(v);

  /* Elenchi di vertici: x y z, u v, r g b a, tipo (0 skin, 1 colore a pixel, 2 macchia sfumata, 3 colore pieno) */
  const list = size => ({ d: new Float32Array(size), n: 0 }), room4 = o => { if (o.n + 60 > o.d.length) { const d = new Float32Array(o.d.length * 2); d.set(o.d); o.d = d; } return o.d; };
  let solid = list(60000); const over = list(60000), fx = list(30000), fixed = list(60000);
  const FACES = [[0, 0, 1, 1, 0, 0, 0, -1, 0], [0, 0, -1, -1, 0, 0, 0, -1, 0], [-1, 0, 0, 0, 0, 1, 0, -1, 0], [1, 0, 0, 0, 0, -1, 0, -1, 0], [0, 1, 0, 1, 0, 0, 0, 0, 1], [0, -1, 0, 1, 0, 0, 0, 0, 1]];
  const CORNERS = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], tint = {}, rgb = h => tint[h] ||= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  function quad(out, m, f, w, h, d, col, alpha, kind, uv) {
    const F = FACES[f], nx = F[0], ny = F[1], nz = F[2], ux = F[3], uy = F[4], uz = F[5], vx = F[6], vy = F[7], vz = F[8], su = Math.abs(ux * w + uz * d), sv = Math.abs(vy * h + vz * d), ex = nx * w / 2, ey = ny * h / 2, ez = nz * d / 2;
    const Nx = m[0] * nx + m[3] * ny + m[6] * nz, Ny = m[1] * nx + m[4] * ny + m[7] * nz, Nz = m[2] * nx + m[5] * ny + m[8] * nz, l = kind > 1 ? 1 : .7 + .36 * Math.max(0, (Nx * .3 + Ny * .8 + Nz * .55) / (Math.sqrt(Nx * Nx + Ny * Ny + Nz * Nz) || 1));
    const o = room4(out), unit = uv || kind === 2, r = col[0] * l, g = uv ? uv[0] : col[1] * l, b_ = uv ? uv[1] : col[2] * l, A = uv ? uv[2] + uv[3] * 16 : alpha; let e = out.n;
    for (let i = 0; i < 12; i += 2) {
      const s = CORNERS[i], t = CORNERS[i + 1], a = (s - .5) * su, b = (t - .5) * sv, x = ex + ux * a + vx * b, y = ey + uy * a + vy * b, z = ez + uz * a + vz * b;
      o[e++] = m[0] * x + m[3] * y + m[6] * z + m[9]; o[e++] = m[1] * x + m[4] * y + m[7] * z + m[10]; o[e++] = m[2] * x + m[5] * y + m[8] * z + m[11]; o[e++] = unit ? s : s * su; o[e++] = unit ? t : t * sv; o[e++] = r; o[e++] = g; o[e++] = b_; o[e++] = A; o[e++] = kind;
    }
    out.n = e;
  }
  const box = (m, w, h, d, hex) => { const c = rgb(hex); for (let f = 0; f < 6; f++) quad(solid, m, f, w, h, d, c, 1, 1); };
  const puff = (m, s, hex, alpha) => { const c = rgb(hex); for (let f = 0; f < 6; f++) quad(fx, m, f, s, s, s, c, alpha, 3); };
  const stain = (x, y, z, w, d, hex, alpha) => quad(fx, at(x, y, z), 4, w, 0, d, rgb(hex), alpha, 2);
  // Pezzo di skin: misure, angolo nella texture, secondo strato ingrandito in tutte e tre le direzioni (cappelli, maniche)
  const WHITE = [1, 1, 1];
  const part = (n, m, w, h, d, tu, tv, ou, ov, fat, dv = 0) => { // dv: da quale riga della texture parte il pezzo
    const W = Math.round(w), D = Math.round(d), map = [[D, D + dv, W, h], [2 * D + W, D + dv, W, h], [0, D + dv, D, h], [D + W, D + dv, D, h], [D, 0, W, D], [D + W, 0, W, D]];
    for (let f = 0; f < 6; f++) { const [a, b, c, e] = map[f]; quad(solid, m, f, w, h, d, WHITE, 1, 0, [n * 64 + tu + a, tv + b, c, e]); quad(over, m, f, w + fat * 2, h + fat * 2, d + fat * 2, WHITE, 1, 0, [n * 64 + ou + a, ov + b, c, e]); }
  };
  // Asta fra due punti
  const rod = (p, q, w, hex) => {
    const y = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...y) || 1; y.forEach((v, i) => y[i] = v / L);
    let x = Math.abs(y[2]) > .95 ? [1, 0, 0] : [y[1], -y[0], 0]; const k = Math.hypot(...x) || 1; x = x.map(v => v / k); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    box([...x, ...y, ...z, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], w, L, w, hex);
  };
  /* Movimenti. key: valore che passa da un punto all'altro in modo morbido, [tempo, valore, tempo, valore…], poi ricomincia */
  const key = (t, k) => { const T = k[k.length - 2]; t %= T; let i = 0; while (i < k.length - 4 && t > k[i + 2]) i += 2; const f = Math.min(1, Math.max(0, (t - k[i]) / (k[i + 2] - k[i]))); return mix(k[i + 1], k[i + 3], f * f * (3 - 2 * f)); };
  // Braccio o gamba in due pezzi: si piega al gomito o al ginocchio. Restituisce la matrice dell'avambraccio
  const limb = (n, m, w, tu, tv, ou, ov, bend, fat = .25) => {
    const back = bend < 0 ? -2 : 2, low = chain(m, at(0, -6, back), rx(bend), at(0, 0, -back)); part(n, mul(m, at(0, -3, 0)), w, 6, 4, tu, tv, ou, ov, fat); part(n, mul(low, at(0, -3, 0)), w - .04, 6, 3.960, tu, tv, ou, ov, fat - .01, 6); return low;
  };
  // Personaggio: m è la posizione dei piedi, angoli in gradi. Le mani (rh, lh) vanno verso un punto e il gomito si piega da solo
  const man = (n, m, { y = 0, torso = 0, turn = 0, head = [0, 0], rh, lh, rl = 0, ll = 0, rk = 0, lk = 0, open = 0 }) => {
    const a = 4, up = at(0, 12 + y, 0), body = chain(up, ry(turn), rx(torso)), t = mul(m, body);
    // Il braccio punta dritto verso la mano e il gomito si piega sempre nello stesso verso: così non gira su sé stesso. Torna la mano dov'è davvero
    const at_ = [], arm = (x, to) => {
      const p = [0, 1, 2].map(i => to[i] - body[9 + i]), [dx, dy, d0] = [0, 1, 2].map(c => body[c * 3] * p[0] + body[c * 3 + 1] * p[1] + body[c * 3 + 2] * p[2]);
      const dz = mix(d0, Math.max(d0, mix(4.300, 6.200, ramp(dy, 9, 13))), ramp(6.300 - Math.abs(dx), 0, 1.200) * ramp(dy, -3, 0) * (1 - ramp(dy, 20, 22))), ex = dx - x, ey = dy - 10, far = Math.hypot(ex, ey, dz) || 1, d = Math.max(3.200, Math.min(9.990, far)); // mai dentro il busto o la testa
      const b = Math.max(0, Math.acos(Math.max(-1, (d * d - 60) / 56.569)) - Math.PI / 4), c = Math.cos(b), s = Math.sin(b), up = Math.atan2(6 * s + 2 * c - 2, 4 + 6 * c - 2 * s) / R;
      const T = [ex / far, ey / far, dz / far], k = Math.sqrt(Math.max(.010, 1 - T[0] * T[0])), X = [(1 - T[0] * T[0]) / k, -T[0] * T[1] / k, -T[0] * T[2] / k], Y = T.map(v => -v), Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
      at_.push(spot(body, x + T[0] * d, 10 + T[1] * d, T[2] * d)); return [chain(t, [...X, ...Y, ...Z, x, 10, 0], rx(up)), -b / R];
    };
    part(n, mul(t, at(0, 6, 0)), 8, 12, 4, 16, 16, 16, 32, .25);
    part(n, chain(t, at(0, 12, 0), ry(head[1]), rx(head[0] - torso * .6), at(0, 4, 0)), 8, 8, 8, 0, 0, 32, 0, .5);
    const [A, ab] = arm(-4.020 - a / 2, rh), [B, bb] = arm(4.020 + a / 2, lh); limb(n, mul(A, at(0, 2, 0)), a, 40, 16, 40, 32, ab, .210); limb(n, mul(B, at(0, 2, 0)), a, 32, 48, 48, 48, bb, .210); // la spalla gira 2 pixel sotto la cima del braccio, che resta pari al busto
    limb(n, chain(m, up, at(-2, 0, 0), ry(-open), rx(rl)), 4, 0, 16, 0, 32, rk, .230); limb(n, chain(m, up, at(2, 0, 0), ry(open), rx(ll)), 4, 16, 48, 0, 48, lk, .190); return at_; // dove sono arrivate le mani
  };
  const shade = (m, w, d, dz = 0) => { const q = spot(m, 0, 0, dz); stain(q[0], q[1] + .550, q[2], w, d, "#1B1040", .4); };

  /* Azioni della scena. posto: [x, piano, z, giro]; fermi: gli oggetti che non si muovono, disegnati una volta sola; fai: il resto.
     a va da 0 (a riposo) a 1 (mouse sopra), p è il tempo in secondi, che scorre più in fretta quando a cresce */
  /* patatuffol0 e MONKE seguono lo stesso orologio: lui butta tre pezzi, MONKE posa il mocio, li raccoglie e li tira nella cassa */
  let S = 0; const slim = matchMedia("(pointer:coarse)").matches, LOOP = 17.500, THROW = [1.400, 3.100, 4.800], PICK = [7.450, 9.250, 11.050], DROP = [13.700, 13.950, 14.200], LAND = [22, 36, 50], FRONT = 16, HOME = 0, BUCKET = [-14, 24], CRATE = [-30, 24];
  const piece = (m, i) => { if (i === 0) { box(m, 5, 1.200, 4, "#2F9B63"); box(mul(m, at(0, .800, 0)), 2, .600, 2, "#2A2429"); box(mul(m, at(0, 0, 2.100)), 4, .800, .400, "#FFD36B"); } else if (i === 1) { box(m, 3.600, 3.600, 3.600, "#8E99B3"); box(mul(m, at(0, 0, 1.900)), 2, 2, .300, "#62CDF5"); } else { box(m, 6, 2, 1.400, "#0F5663"); box(mul(m, at(0, -1.200, 0)), 5.200, .600, 1, "#FFD36B"); } };
  const inv = (m, p) => { const d = [0, 1, 2].map(i => p[i] - m[9 + i]); return [0, 1, 2].map(c => m[c * 3] * d[0] + m[c * 3 + 1] * d[1] + m[c * 3 + 2] * d[2]); }, lerp = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), ramp = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
  const flat3 = (x, y, z, w, d, hex) => quad(solid, at(x, y, z), 4, w, 0, d, rgb(hex), 1, 3), wall = (x, y, z, w, h, hex) => quad(solid, at(x, y, z), 0, w, h, 0, rgb(hex), 1, 3);
  const arc = (u, v, k) => { const o = lerp(u, v, k), c = 4 * k * (1 - k); o[0] += Math.sign(u[0]) * 2 * c; o[2] += 4 * c; return o; }; // la mano fa il giro largo davanti alla spalla
  // Luci sui due abeti: [x, y, z]
  const WALL = -31, FIRS = [[-108, 19, .620], [46, -32, .900]], LIGHTS = FIRS.flatMap(([x, z, s]) => [[-7, 13], [2, 11], [8, 15], [-4, 22], [5, 24], [0, 32], [-2, 17]].map(([a, b]) => [x + a * s, b * s, z + (9.500 - b * .230) * s]));
  const grainy = (a, b) => { const v = Math.sin(a * 91.700 + b * 47.300) * 9173.100; return v - Math.floor(v); };
  // L'isola volante: una sola per tutti. Zolle da 8, erba sopra, terra e roccia sotto che si assottigliano verso i bordi
  const room = () => {
    const dark = document.documentElement.dataset.theme === "dark", A = 8, GRASS = dark ? ["#4B8F55", "#458650", "#52985C"] : ["#86CB70", "#7CC267", "#90D37A"], DIRT = dark ? ["#6B4A38", "#614232"] : ["#9A6B4B", "#8D6143"], ROCK = dark ? ["#4A5068", "#424860", "#535A74"] : ["#8D95AC", "#828AA2", "#99A1B7"];
    const deep = (i, j) => { const x = Math.abs((i + .5) * A) / 116, z = Math.abs(j * A) / 42, q = x ** 6 + z ** 6; return q > .860 + grainy(i, j) * .200 ? 0 : 1 + Math.round(Math.max(0, 1 - Math.max(x ** 1.300, z * 1.050)) * 5.400 + grainy(j, i) * .900); };
    for (let i = -16; i < 16; i++) for (let j = -6; j <= 6; j++) {
      const n = deep(i, j), x = (i + .5) * A, z = 3 + j * A; if (!n) continue; quad(solid, at(x, -A / 2, z), 4, A, A, A, rgb(GRASS[grainy(i, j) * 3 | 0]), 1, 1);
      for (const [f, a, b] of [[0, 0, 1], [2, -1, 0], [3, 1, 0]]) for (let k = deep(i + a, j + b); k < n; k++) { // solo le facce che si vedono
        const g = grainy(i * 3 + f, j * 5 + k * 7), gem = k > 0 && !f && g > .800, m = at(x, -A * (k + .5), z); quad(solid, m, f, A, A, A, rgb(k > 1 ? ROCK[g * 3 | 0] : DIRT[g * 2 | 0]), 1, 1);
        if (gem) for (const [a, b, w, h] of [[-1.500, .5, 1.800, 5], [.600, -.5, 1.600, 3.600], [2, .800, 1.200, 2.400]]) box(at(x + a, -A * (k + .5) + b, z + A / 2 + .600), w, h, 1.200, a ? "#C77BFF" : "#F08BFF"); // cristalli dell'hub
        if (!k) quad(solid, at(x + a * .250, -1.200 - (g > .5 ? .800 : 0), z + b * .250), f, A, 2.400 + (g > .5 ? 1.600 : 0), A, rgb(GRASS[2]), 1, 1); // frangia d'erba
      }
    }
    const wood = dark ? ["#6B4A35", "#64452F", "#724F38"] : ["#CFA67A", "#C89D70", "#D6AF85"], edge = dark ? "#523625" : "#B0875B"; // pedana dove passa il mocio
    for (let j = 0; j < 4; j++) { flat3(27, .200, 13.500 + j * 7, 96, 7, wood[j % 3]); if (j) flat3(27, .300, 10 + j * 7, 96, .900, edge); for (let i = 0; i < 4; i++) flat3(-15 + i * 28 + (j * 11) % 28, .300, 13.500 + j * 7, .600, 7, edge); }
    flat3(-85, .150, -6, 46, 36, "#2A5F97"); flat3(-85, .300, -6, 42, 32, "#74A7FD"); flat3(-85, .450, -6, 38, 28, "#157788"); // tappeto
    FIRS.forEach(([x, z, s]) => { box(at(x, 4 * s, z), 4 * s, 8 * s, 4 * s, "#7A5030"); [[10, 20], [15, 16], [20.500, 13], [26, 9], [31, 5]].forEach(([y, w], i) => box(at(x, y * s, z), w * s, 5.500 * s, w * s, i & 1 ? "#3E9B5F" : "#35875A")); box(at(x, 36 * s, z), 2.600 * s, 2.600 * s, 2.600 * s, "#FFD36B"); });
    [[74, 32, "#FF9BC4"], [-98, 26, "#FFE06B"], [-70, 30, "#FFFFFF"], [-52, 20, "#FF9BC4"], [86, 22, "#FFE06B"], [100, 14, "#FFFFFF"], [92, 32, "#FF9BC4"], [-46, 34, "#FFE06B"]].forEach(([x, z, c]) => { box(at(x, 1.200, z), .700, 2.400, .700, "#3E9B5F"); box(at(x, 3, z), 2, 1.600, 2, c); }); // fiori
    const c = at(CRATE[0], 0, CRATE[1]); box(mul(c, at(0, 1, 0)), 13, 2, 10, "#8A5A34"); for (const s of [-1, 1]) { box(mul(c, at(0, 5, s * 5)), 14, 7, 1.200, "#A87445"); box(mul(c, at(s * 6.500, 5, 0)), 1.200, 7, 9, "#8A5A34"); box(mul(c, at(0, 8.700, s * 5)), 14.600, 1, 1.800, "#C08A55"); }
  };
  // Attorno all'isola: nuvole che scorrono e isolotti che ondeggiano
  const air = t => {
    const d = isDark(); [[-150, 58, -120, 1.500], [-40, 74, -150, 1.900], [60, 34, -170, 1.300], [150, 66, -130, 1.700], [10, -30, -150, 1.600], [-120, -22, -110, 1.200], [128, -30, -100, 1.300]].forEach(([x, y, z, s], i) => { const X = (x + t * (1.200 + i % 3 * .500) + 220) % 440 - 220, c = d ? "#34507A" : "#FFFFFF"; box(at(X, y, z), 26 * s, 5 * s, 9 * s, c); box(at(X + 3 * s, y + 4 * s, z), 14 * s, 4 * s, 8 * s, c); });
    [[-150, 40, -120, 1], [148, 52, -130, .900]].forEach(([x, y, z, s], i) => { const Y = y + Math.sin(t * .700 + i * 2) * 1.600, b = (a, h, w, H, c) => box(at(x + a * s, Y + h * s, z), w * s, H * s, w * s, c); b(0, 0, 30, 5, d ? "#4B8F55" : "#86CB70"); b(0, -5, 26, 5, d ? "#6B4A38" : "#9A6B4B"); b(1, -11, 17, 7, d ? "#4A5068" : "#8D95AC"); b(-1, -18, 8, 7, d ? "#424860" : "#828AA2"); if (i) { b(-5, 6, 4, 8, "#C2C4CC"); b(6, 5, 4, 5, "#AEB1BD"); b(-5, 11, 3, 4, "#D27BFF"); } else { b(4, 7, 3, 10, "#7A5030"); b(4, 15, 13, 8, "#3E9B5F"); b(4, 21, 7, 4, "#4BAE6D"); } });
  };
  const RACK = chain(at(95, 0, -10), ry(-22)), SCREEN = chain(at(-37, 0, -22), ry(-6)), PADS = [[29, 5], [39.500, 10], [50, 6], [62, 3]];
  // L'arcata dell'hub, uguale a destra e a sinistra, pezzo per pezzo: [centro x, base y, larghezza, altezza, profondità, colore, taglio scuro], in cubi da ARC
  const ARC = 2.500, ARCH = (() => { const L = "#D3D5DD", G = "#AEB1BD", K = "#544A68", V = "#A94DF5", P = "#F08BFF", o = [], two = (x, ...q) => o.push([-x, ...q], [x, ...q]); two(4, 0, 3, 1, 3.600, G); two(4, 1, 2.200, 3, 2.800, L, 1); two(4, 4, 3, .600, 3.600, L); two(4, 4.600, 2.400, 1.200, 3, K); two(4, 5.800, 3.200, .800, 3.800, L); two(3.900, 6.600, 3.400, 1, 3, G); two(3.500, 7.600, 4, 1, 3, G); two(2.450, 8.600, 4.900, 1, 3, L); o.push([0, 9.600, 7.200, .800, 3.400, L]); two(4.200, 9.600, 1.600, 1.300, 2.600, K); two(3.100, 10.400, 1.800, 1.500, 2.600, K); o.push([0, 10.400, 3.800, .800, 2.800, K], [0, 11.200, 1.900, 1, 1.900, K], [0, 12.200, 1.500, 1.200, 1.500, P], [0, 13.400, 1.500, 1, 1.500, V], [0, 14.400, 1.200, .600, 1.200, K], [0, 15, 1, 1.100, 1, P], [0, 16.100, .600, .900, .600, K]); return o; })(), ACTS = {
    plugin: { posto: [-84, 0, -13, 8], ritmo: [1, 1.500], fermi(m) {
      const V = "#157788", D = "#0F5663";
      box(mul(m, at(0, 4, 0)), 17, 5, 16, D); box(mul(m, at(0, 6.600, 1)), 16, 1.600, 15, V); box(chain(m, at(0, 14, -8), rx(-6)), 23, 25, 4.500, V); for (const x of [-10.500, 10.500]) { box(mul(m, at(x, 7, .500)), 4.500, 11, 17, V); for (const z of [-7, 7]) box(mul(m, at(x, .800, z)), 2, 1.600, 2, "#2A2429"); }
      box(mul(m, at(0, 3.600, 15)), 12, 4, 8, D); box(mul(m, at(0, 5.800, 15)), 12.600, 1.200, 8.600, V); for (const x of [-5, 5]) box(mul(m, at(x, .800, 15)), 1.600, 1.600, 6, "#2A2429");
      box(mul(m, at(-20, .600, -4)), 8, 1.200, 8, "#334155"); box(mul(m, at(-20, 15, -4)), 1.200, 28, 1.200, "#4F6486"); box(mul(m, at(-20, 31, -4)), 10, 7, 10, "#FFD98A");
      for (const x of [-100, -68]) box(at(x, 28, WALL + .500), 2.200, 56, 2.200, "#6E4526"); box(at(-84, 46, WALL + .800), 36, 23, 1.600, "#8A5A34"); wall(-84, 46, WALL + 1.700, 33, 20, "#C08A55"); // bacheca dello staff
    }, fai(n, m, a, p, look, nod) {
      skins.forEach((_, i) => { const x = -95 + i % 3 * 11, y = 50.800 - Math.floor(i / 3) * 9.600, g = at(x, y, WALL + 1.900); quad(solid, g, 0, 8.200, 8.200, 0, rgb(i === hot ? "#62CDF5" : "#F5F9FF"), 1, 3); quad(solid, at(x, y, WALL + 2.100), 0, 6.800, 6.800, 0, WHITE, 1, 0, [i * 64 + 8, 8, 8, 8]); quad(over, at(x, y, WALL + 2.300), 0, 6.800, 6.800, 0, WHITE, 1, 0, [i * 64 + 40, 8, 8, 8]); box(at(x, y + 4, WALL + 2.600), 1.100, 1.100, 1, "#E8505B"); });
      shade(m, 40, 36, 3); const T = 11, t = p % T, take = ramp(t, 5.600, 6.200) * (1 - ramp(t, 9.900, 10.500)), s = ramp(t, 6.300, 7.200) * (1 - ramp(t, 8.700, 9.700)), w = 1 - take, idle = Math.sin(p * 1.600), tap = (k, v) => Math.max(0, Math.sin(p * v + k)) * 1.100, rest = [-9.600, 14.500, 6];
      const [cup] = man(n, m, { y: -2.500, torso: -3 - 6 * s + idle * .600, head: [mix(14, -9, s) + nod * .600, look * .500 * (1 - s) + 4 * Math.sin(p * .5)], rh: lerp(lerp([-3, 13.800 + tap(0, 12), 6.500], rest, take), [-2.400, 22.600, 9.500], s), lh: [3, 13.800 + tap(2, 10) * (1 - s), 6.500], rl: -87, ll: -85, rk: 6, lk: 5 + 4 * Math.max(0, Math.sin(p * 3)), open: 7 });
      const c = take > .980 ? chain(m, at(cup[0], cup[1] + .500, cup[2] + 1.200), rx(-38 * s)) : mul(m, at(rest[0] - .200, 15, rest[2] + 1.200)); box(c, 4, 4.400, 4, "#F5F9FF"); box(mul(c, at(0, 2.050, 0)), 3, .600, 3, "#5B3420"); box(mul(c, at(-2.600, 0, 0)), 1.200, 2.400, 1, "#C9DEFF");
      box(mul(m, at(0, 12.500, 7.500)), 11, .800, 6.500, "#334155"); const lid = chain(m, at(0, 12.700, 11), rx(20)); box(mul(lid, at(0, 3, 0)), 11, 6, .700, "#4F6486"); box(mul(lid, at(0, 3, .450)), 2.200, 2.200, .300, "#62EDE4"); // portatile sulle gambe
      const top = spot(c, 0, 3, 0); for (let i = 0; i < 4; i++) { const k = (p * .3 + i / 4) % 1; puff(at(top[0] + Math.sin(k * 5 + i * 2) * 1.300, top[1] + 1 + k * 9, top[2]), 1.500 - k * .600, "#FFFFFF", .500 * Math.sin(k * 3.140) * (1 - s)); }
      for (let i = 0; i < 5; i++) { const k = (p * .280 + i / 5) % 1, q = spot(m, Math.sin(i * 2.400) * 7, 18 + k * 14, 13), g = chain(at(...q), ry(p * 60 + i * 60)), f = (.200 + .750 * a) * Math.sin(k * 3.140) * w; puff(g, 2.200, ["#62EDE4", "#74A7FD", "#FFD36B"][i % 3], f); puff(mul(g, at(0, 1.500, 0)), 1, "#F5F9FF", f); } // plugin pronti
    } },
    chat: { posto: [-61, 0, -18, 66], ritmo: [1, 1.700], fermi() {
      const s = SCREEN; box(mul(s, at(0, 23, -1.200)), 38, 28, 2, "#2A2429"); box(mul(s, at(0, 23, -.150)), 35.500, 25.500, .200, "#141C2B"); box(mul(s, at(0, 34, .050)), 35.500, 3.600, .200, "#0F5663"); box(mul(s, at(-13, 34, .200)), 5, 1.400, .200, "#F5F9FF"); box(mul(s, at(0, 5, -1.200)), 4, 9, 2, "#334155"); box(mul(s, at(0, .800, 0)), 20, 1.600, 9, "#334155");
    }, fai(n, m, a, p, look, nod) {
      const s = SCREEN, STEP = 1.500, b = Math.floor(p / STEP), f = p / STEP - b, slide = ramp(f, 0, .300), Y = i => 14 + (3 - i) * 5 + 5 * slide; shade(m, 22, 22); const c0 = spot(s, 0, 0, 0); stain(c0[0], .120, c0[2] + 3, 34, 20, "#10203A", .350);
      const zap = b % 4 === 1 ? ramp(f, .350, .700) : 0; for (let i = 0; i < 5; i++) { // messaggi che scorrono; quelli rossi vengono tolti
        const j = b + i, bad = j % 4 === 3, k = i - slide, gone = bad ? i === 2 ? ramp(f, .720, .820) : i < 2 ? 1 : 0 : 0, show = Math.min(1, Math.max(0, i === 4 ? (slide - .6) * 2.500 : 1)) * (i === 0 ? 1 - ramp(f, 0, .150) : 1) * (1 - gone), y = 11 + (4 - i) * 4.700 + 4.700 * slide - 4.700, col = bad ? "#E8505B" : ["#62CDF5", "#74A7FD", "#7CF08A", "#FFD36B"][j % 4]; if (show < .050) continue;
        box(mul(s, at(-14.500, y, .250)), 3 * show, 3 * show, .300, col); const L = 10 + j * 7 % 11; box(mul(s, at(-11.500 + L / 2, y + .800, .200)), L * show, 1, .250, bad ? "#E8505B" : "#F5F9FF"); box(mul(s, at(-11.500 + L * .350, y - .900, .200)), L * .700 * show, 1, .250, bad ? "#A83A44" : "#A7B1C2");
      }
      const hit = b % 4 === 1 && f > .300 ? zap : 0, tidy = b % 4 === 1 ? 1 - ramp(f, .850, 1) : 0, reach = hit * tidy, sw = Math.sin(p * 1.300), type = Math.sin(p * 9), hand = lerp([-3 + .500 * sw, 14.500 + .500 * type, 8.500], [1, 20.500, 11], reach);
      man(n, m, { torso: 3 + 7 * reach + sw * .600, turn: 12 * reach, head: [4 - 4 * reach + nod * .600, look * .500 + 5 * sw * (1 - reach) - 10 * reach], rh: hand, lh: [3 + .300 * sw, 14 - .400 * type, 8], rl: -5, rk: 6, ll: 6, lk: 3 });
      box(chain(m, at(0, 13.400, 9.500), rx(-28)), 9, .800, 6, "#4F6486"); box(chain(m, at(0, 13.900, 9.500), rx(-28)), 7.600, .400, 4.600, "#62CDF5"); // tavoletta
      if (b % 4 === 1 && f > .720) { const q = spot(s, -8, 15.500 + 4.700 * 0 + 4.700, 1.500), k = (f - .720) / .280; for (let i = 0; i < 9; i++) puff(at(q[0] + (i - 4) * 1.800 + Math.sin(i * 5) * 3 * k, q[1] + Math.cos(i * 3) * 5 * k, q[2] + 3 * k), 1.600 * (1 - k * .5), i % 2 ? "#E8505B" : "#FFD36B", 1 - k); }
      for (let i = 0; i < 4; i++) { const k = (p * .250 + i / 4) % 1, q = spot(s, -12 + i * 8, 38 + k * 9, 1.500), g = a * Math.sin(k * 3.140); puff(at(...q), 3, "#FFFFFF", g * .900); puff(at(q[0] - 1, q[1] - 2, q[2]), 1.200, "#FFFFFF", g * .900); } // fumetti
    } },
    build: { posto: [-20, 0, -15, 72], ritmo: [1, 1.900], fermi() { box(at(7, 2, -20), 34, 4, 18, "#8E93A6"); box(at(7, 6, -20), 30.500, 4, 14, "#A4A9BA"); }, fai(n, m0, a, p, look, nod) {
      const Q = .560, M = ARCH.length, T = M * Q + 5, t = p % T, i0 = Math.min(M, Math.floor(t / Q)), f = t / Q - i0, busy = i0 < M ? 1 : 0, end = ramp(t, T - .900, T - .200), cheer = ramp(t, M * Q + .300, M * Q + .800) * (1 - ramp(t, T - 1.600, T - 1.100));
      const high = i => Math.max(0, ARCH[Math.min(M - 1, i)][1] * ARC - 7), fly = busy ? mix(high(Math.max(0, i0 - 1)), high(i0), ramp(f, 0, .800)) : high(M - 1) * (1 - ramp(t, T - 1.700, T - .700)), up = Math.min(1, fly / 4), bob = Math.sin(p * 2.600) * .800 * up, m = chain(at(0, fly + bob, 0), m0); // in volo, come in creativa
      men[n].at = [m0[9], fly, m0[11]]; const s0 = spot(m0, 0, 0, 0); stain(s0[0], .120, s0[2], 22 - 8 * up, 22 - 8 * up, "#1B1040", .4 - .180 * up); stain(7, 8.080, -20, 30, 12, "#10203A", .300 * (1 - end));
      const put = busy * ramp(f, .050, .450) * (1 - ramp(f, .650, 1)), sw = Math.sin(p * 1.500), sail = Math.sin(p * 2.100) * 5 * up, [palm] = man(n, m, { torso: (6 + 5 * put) * busy + sw * .500, head: [4 * busy - 6 * cheer + nod * .600, look * .500 + 4 * sw], rh: arc(lerp([-3, 15.500, 7.500], [-1.500, 20, 10.500], put), [-7.500, 31, 2.500 + 1.500 * Math.sin(p * 9)], cheer), lh: arc([5, 13 + sw * .400, 5], [7.500, 31, 2.500 - 1.500 * Math.sin(p * 9)], cheer), rl: -6 + 14 * up + sail, rk: 8 + 16 * up, ll: 9 - 4 * up - sail, lk: 4 + 10 * up });
      const hand = spot(m, palm[0] + .500, palm[1] + 1.200, palm[2] + 2.200);
      for (let i = 0; i <= Math.min(i0, M - 1); i++) { // ogni pezzo vola dalla mano al suo posto
        const [x, y, w, h, d, col, slot] = ARCH[i], k = i < i0 ? 1 : ramp(f, .300, .800), age = t - (i + .800) * Q, pop = 1 + .120 * Math.max(0, 1 - Math.abs(age - .080) / .120) * (k === 1 ? 1 : 0), s = ARC * mix(.400, 1, k) * pop * (1 - end); if (s < .050) continue;
        const to = [7 + x * ARC, 8 + (y + h / 2) * ARC, -20], c = lerp(hand, to, k); c[1] += 5 * k * (1 - k); const g = at(...c), W = mix(1.600, w, k) * s, H = mix(1.600, h, k) * s, D = mix(1.600, d, k) * s; box(g, W, H, D, col); if (slot && k === 1) for (const q of [-.450, .450]) box(mul(g, at(q * s, 0, D / 2)), .400 * s, H * .800, .300, "#3A3444");
        if (age > 0 && age < .300) for (let j = 0; j < 5; j++) puff(at(to[0] + Math.cos(j * 1.300) * (w * 1.200 + age * 12), to[1] + Math.sin(j * 1.300) * (2 + age * 12), -14), 1.100, "#F5F9FF", .800 * (1 - age / .300));
      }
      for (let i = 0; i < 10; i++) { const k = (p * .400 + i / 10) % 1; puff(chain(at(7 + Math.sin(i * 2.400) * (4 + 8 * k), 36 + k * 22, -14), ry(p * 90 + i * 40)), 1.400, ["#F08BFF", "#A94DF5", "#FFD0FF", "#62CDF5"][i % 4], Math.max(cheer * .900, a * .400) * Math.sin(k * 3.140)); }
    } },
    parkour: { posto: [62, 0, -16, 0], ritmo: [1, 1.450], fermi() {
      PADS.forEach(([x, y], i) => { box(at(x, y - 1.500, -16), 9, 3, 9, i === 3 ? "#2A5F97" : "#A9DBFF"); box(at(x, y - 3.300, -16), 7, .800, 7, "#0F5663"); if (i < 3) box(at(x, (y - 3.500) / 2, -16), 1.600, y - 3.500, 1.600, "#4F6486"); });
      box(at(62, 8, -5), 2, 16, 2, "#4F6486"); box(at(62, .700, -5), 9, 1.400, 7, "#334155"); box(at(62, 16.500, -5), 15, 1, 8, "#C08A55"); box(at(62, 17.400, -5), 11, .700, 6, "#334155"); const lid = chain(at(62, 17.600, -1.800), rx(16)); box(mul(lid, at(0, 3, 0)), 11, 6, .700, "#4F6486"); box(mul(lid, at(0, 3, .450)), 2.200, 2.200, .300, "#A9DBFF");
    }, fai(n, m0, a, p, look, nod) {
      const HOP = .720, REST = .300, W = 4.200, L = 3 * (HOP + REST), T = W + L + 1 + L, t = p % T, back = t >= W && t < W + L, fwd = t >= W + L + 1; let x = PADS[3][0], y = PADS[3][1], k = -1, land = 0, u = 0;
      if (back || fwd) { u = t - (back ? W : W + L + 1); const i = Math.min(2, Math.floor(u / (HOP + REST))), f = u - i * (HOP + REST), A = PADS[back ? 3 - i : i], B = PADS[back ? 2 - i : i + 1], pre = ramp(f, 0, REST * .800); if (f < REST) { [x, y] = A; land = Math.sin(pre * 3.140); } else { k = (f - REST) / HOP; x = mix(A[0], B[0], k); y = mix(A[1], B[1], k) + 26 * k * (1 - k); } } else if (t >= W) [x, y] = PADS[0];
      const typing = (1 - ramp(t, W - .500, W - .100)) * ramp(t + (t < W ? 0 : -T), .100, .500), turnL = ramp(t, W - .350, W) * (1 - ramp(t, W + L + .550, W + L + .950)), turnR = ramp(t, W + L + .550, W + L + .950) + (t < .350 ? 1 - ramp(t, 0, .350) : 0), air = k >= 0 ? Math.sin(k * 3.140) : 0, joy = t >= W + L && t < W + L + .600 ? Math.sin((t - W - L) / .600 * 3.140) : 0, me = men[n]; me.at = [x, y, -16];
      const m = chain(at(x, y + joy * 3, -16), ry(-78 * turnL + 78 * turnR)); stain(x, y + .080, -16, 9 - 3 * air, 9 - 3 * air, "#10203A", k >= 0 ? 0 : .400); stain(x, .120, -16, 16, 14, "#10203A", .250); const tap = (q, v) => Math.max(0, Math.sin(p * v + q)) * 1.100 * typing, s = Math.sin(p * 1.700), up = Math.max(air, joy), g = back || fwd ? 1 - air : 0;
      man(n, m, { y: -2.600 * land, torso: 6 * typing + 12 * land + 8 * g + 4 * air + s * .400, head: [8 * typing - 8 * joy - 4 * air + nod * .500, look * .500 * (1 - Math.max(turnL, turnR))], rh: arc(lerp([-6.400, 11.500, 1 - 5 * land], [-3, 15.900 + tap(0, 12), 8.800], typing), [-8, 28, 4], up), lh: arc(lerp([6.400, 11.500, 1 - 5 * land], [3, 15.900 + tap(2, 11), 8.800], typing), [8.500, 27, 4], up), rl: -30 * land - 46 * air - 4 * typing, rk: 58 * land + 50 * air + 4, ll: -30 * land + 34 * air + 4 * typing, lk: 58 * land + 30 * air + 3 });
      if (k >= 0) for (let i = 0; i < 4; i++) { const q = Math.max(0, k - i * .070); puff(at(x - (back ? -1 : 1) * i * 2.500, y + 4 - i * .500, -16), 1.300 - i * .200, "#A9DBFF", .600 * (1 - i / 4) * (q > 0 ? 1 : 0)); }
      for (let i = 0; i < 6; i++) { const q = (p * .300 + i / 6) % 1; puff(at(62 + Math.sin(i * 2.400) * 8, 25 + q * 13, -3), 1.500, i % 2 ? "#A9DBFF" : "#FF9A5B", typing * (.150 + .700 * a) * Math.sin(q * 3.140)); }
    } },
    server: { posto: [76, 0, -4, 52], ritmo: [1, 1.600], fermi() {
      const r = RACK; box(mul(r, at(0, 18, -1)), 19, 36, 12, "#334155"); box(mul(r, at(0, 18.500, 5.200)), 16, 32, .600, "#141C2B"); for (const x of [-8.700, 8.700]) box(mul(r, at(x, 18, 5.500)), 1.600, 36, 1.400, "#4F6486"); box(mul(r, at(0, 36.500, -1)), 20, 1.200, 13.500, "#4F6486");
    }, fai(n, m0, a, p, look, nod) {
      const r = RACK, t = S % LOOP; let toss = 0, grab = 0, id = -1; THROW.forEach((h, i) => { toss = Math.max(toss, ramp(t, h - .620, h - .080) * (1 - ramp(t, h + .280, h + .800))); grab = Math.max(grab, ramp(t, h - 1.150, h - .850) * (1 - ramp(t, h - .600, h - .350))); if (t > h - .850 && t <= h) id = i; }); // si gira verso la stanza e lancia
      const work = 1 - Math.max(toss, grab), out = Math.max(ramp(t, 0, .400) * (1 - ramp(t, 5.500, 6.100)), .550 * key(p, [0, 0, 2, 0, 2.800, 1, 5.500, 1, 6.300, 0, 8, 0]), a), q = spot(r, 0, 0, 0); stain(q[0], .120, q[2] + 3, 30, 24, "#10203A", .4);
      for (let i = 0; i < 6; i++) { // cassetti con le spie; il terzo scorre fuori
        const z = i === 2 ? 5.200 + 4.500 * out : 5.600, y = 5.500 + i * 5.200, f = z + (i === 2 ? .500 + 4.500 * out : .500) + .150; box(mul(r, at(0, y, z)), 14.500, 4, i === 2 ? 1 + 9 * out : 1, i === 2 ? "#6C8BB5" : "#44546B");
        for (let k = 0; k < 4; k++) { const on = Math.sin(p * (1.300 + a * 3) * (1 + (i * 7 + k * 5) % 4 * .600) + i * 2 + k * 1.700) > -.300; box(mul(r, at(-5 + k * 2.200, y, f)), 1.200, 1.200, .400, on ? ["#62EDE4", "#7CF08A", "#62CDF5", "#74A7FD"][(i + k) % 4] : "#2A2429"); }
        box(mul(r, at(5, y, f)), 2.600, 1, .400, "#8E99B3");
      }
      const m = mul(m0, ry(-112 * toss)), wind = Math.sin(Math.min(1, toss) * 3.140), tap = (k, w) => Math.max(0, Math.sin(p * w + k)) * 1.100 * work, s = Math.sin(p * 1.500), hand = lerp(lerp([-1.500 + s * .400, 18.200 + tap(0, 10), 10], [.500, 18.500, 11], grab), [-3, 19.500 - 5 * wind, 10], toss); shade(m, 22, 22);
      const [palm] = man(n, m, { torso: 9 + 4 * grab - 3 * toss + s * .600, turn: 4 * s * work + 10 * toss, head: [9 - 6 * toss + nod * .600, look * .400 * work], rh: hand, lh: lerp([3.400, 18.200 + tap(2, 9), 10], [5.500, 13.500, 3.500], toss), rl: -7 + 5 * toss, rk: 8, ll: 8, lk: 4 });
      if (id >= 0) piece(chain(m, at(palm[0], palm[1] + 1.500, palm[2] + 1.500)), id);
      THROW.forEach((h, i) => { // pezzi in volo e a terra, finché MONKE non li prende
        if (t <= h || t >= PICK[i]) return; const o = spot(mul(m0, ry(-112)), -3, 21, 11.500), k = Math.min(1, (t - h) / .900), z = LAND[i], b = Math.max(0, t - h - .900), hop = b < .500 ? 3.500 * Math.sin(b / .500 * 3.140) * (1 - b) : 0;
        const x = mix(o[0], z + 2, k) - 2 * Math.min(1, b / .500), y = mix(o[1], 1, k) + 34 * k * (1 - k) + hop; stain(x, .150, mix(o[2], FRONT + 12, k), 7, 6, "#10203A", .35 * k); piece(chain(at(x, y, mix(o[2], FRONT + 12, k)), ry(200 * k + i * 40), rx(360 * k)), i); // tocca terra, rimbalza e si ferma
        if (b < .350) for (let j = 0; j < 5; j++) puff(at(x + Math.cos(j * 1.300) * b * 18, 1 + b * 8, FRONT + 12 + Math.sin(j * 1.300) * b * 12), 1, "#FFFFFF", k < 1 ? 0 : .7 * (1 - b / .350));
      });
      for (let i = 0; i < 8; i++) { const k = (p * .350 + i / 8) % 1; puff(at(q[0] + Math.sin(i * 2.400) * 9, 36 + k * 11, q[2] + 4), 1.700 * (1 - k * .400), i % 2 ? "#62EDE4" : "#7CF08A", a * Math.sin(k * 3.140) * .900); }
    } },
    pulizie: { posto: [HOME, 0, FRONT, 0], ritmo: [1, 1.500], fermi() {
      const b = at(BUCKET[0], 0, BUCKET[1]); box(mul(b, at(0, 5, 0)), 10, 10, 10, "#8E99B3"); box(mul(b, at(0, 9.800, 0)), 11, 1.200, 11, "#6F7A96"); box(mul(b, at(0, 10.300, 0)), 8.600, .800, 8.600, "#62CDF5");
    }, fai(n, m0, a, p, look, nod) {
      const duo = men.some(q => q.act === ACTS.server), t = duo ? S % LOOP : S % 4.500, path = duo ? [0, HOME + 3, 1.500, HOME + 13, 3.200, HOME + 5, 5, HOME, 5.700, HOME, PICK[0] - .450, LAND[0], PICK[0] + .450, LAND[0], PICK[1] - .450, LAND[1], PICK[1] + .450, LAND[1], PICK[2] - .450, LAND[2], PICK[2] + .450, LAND[2], 13.300, HOME, 15.300, HOME, LOOP, HOME + 3] : [0, HOME + 3, 2, HOME + 13, 4.500, HOME + 3];
      const X = key(t, path), v = (key(t + .080, path) - key(t - .080 + LOOP * 90, path)) / .160, w = Math.max(-1, Math.min(1, v / 9)), go = Math.min(1, Math.abs(v) / 11), step = X * .400, washing = duo ? Math.max(1 - ramp(t, 4.900, 5.450), ramp(t, 15, 15.500)) : 1, hold = duo ? Math.max(1 - ramp(t, 5.400, 5.700), ramp(t, 14.650, 14.950)) : 1;
      const m = chain(at(X, 0, FRONT), ry(w * mix(80, 38, washing))), me = men[n]; me.at = [X, 0, FRONT]; shade(m, 20, 20); stain(HOME + 8, .500, FRONT + 12, 46, 20, "#62CDF5", .300 * washing + .100); for (let i = 0; i < 4; i++) stain(HOME - 6 + i * 9, .600, FRONT + 10 + i % 2 * 5, 8, 2.500, "#FFFFFF", (.250 + .250 * Math.sin(p * .7 + i * 2)) * washing);
      let bend = 0; PICK.forEach(k => { if (duo) bend = Math.max(bend, ramp(t, k - .450, k - .050) * (1 - ramp(t, k + .100, k + .500))); }); const got = duo ? PICK.filter(k => t >= k).length : 0, gone = DROP.filter(k => t >= k).length, load = duo && t > PICK[0] && t < DROP[2] + .100 ? 1 : 0, carry = load ? ramp(t, PICK[0], PICK[0] + .300) * (1 - ramp(t, DROP[2], DROP[2] + .300)) : 0, flick = Math.max(...DROP.map(k => 1 - Math.min(1, Math.abs(t - k) / .160))) * (duo ? 1 : 0);
      const sw = Math.sin(p * 3.200), sway = Math.sin(p * 1.600) * 3, y = -.400 - 4.800 * bend - .500 * Math.abs(Math.sin(step)) * go, torso = 5 + 66 * bend + (8 + 3 * sw) * washing - 6 * flick * carry, body = chain(at(0, 12 + y, 0), rx(torso)), chest = spot(body, 0, 3.500, 6.500);
      // Il mocio: in mano mentre lava, poi resta appoggiato nel secchio
      const low = lerp([BUCKET[0], 6, BUCKET[1] - 1], spot(m, sway, 1.200, 12.500 + 3 * sw), washing), top = lerp([BUCKET[0] + 4, 33, BUCKET[1] - 6], spot(m, 1.200 + sway * .150, 28, 9 + .800 * sw), washing), on = k => inv(m, lerp(low, top, k)), stride = Math.sin(step) * go;
      const freeR = lerp(lerp([-6.300, 11.200 + y, 1.500 - 5 * stride], spot(body, -2.600, 3, 6.500), carry), [-2.500, 2, 12.500], bend), freeL = lerp([6.300, 11.200 + y, 1.500 + 5 * stride], spot(body, 2.600, 3, 6.500 + 3 * flick), carry);
      man(n, m, { y, torso, turn: 5 * sw * washing, head: [6 - 18 * bend * .5 + nod * .500 - 3 * sw * washing, look * .400 * (1 - go) - 14 * washing * w], rh: lerp(freeR, on(.700), hold), lh: arc(freeL, on(.560), hold * washing), rl: 26 * stride - 52 * bend, rk: 6 + 22 * Math.max(0, Math.cos(step)) * go + 98 * bend, ll: -26 * stride - 46 * bend, lk: 6 + 22 * Math.max(0, -Math.cos(step)) * go + 90 * bend });
      const rot = mul(m, chain(at(0, 0, 0), ry(0))); rod(top, low, 1.300, "#C08A55"); const H = chain([m[0], m[1], m[2], 0, 1, 0, m[6], m[7], m[8], low[0], low[1] - 1.200, low[2]]); box(mul(H, at(0, 2.400, 0)), 9 - 2 * (1 - washing), 1.500, 3.200, "#8E99B3"); for (let i = 0; i < 7; i++) box(chain(H, at((-3.900 + i * 1.300) * (.7 + .3 * washing), 1.900, i % 2 ? .900 : -.900), rx(Math.cos(p * 3.200) * 22 * washing), at(0, -.700, 0)), 1.250, 2.600, 1.800, i % 2 ? "#F5F9FF" : "#C9DEFF");
      for (let i = 0; i < 3 && duo; i++) { // pezzi presi: in braccio, poi al volo nella cassa
        if (i >= got) break; const lift = ramp(t, PICK[i], PICK[i] + .450), c = spot(m, ...lerp([0, 1, 12], [chest[0], chest[1] + i * 2.400, chest[2]], lift)), f = (t - DROP[2 - i]) / .550;
        if (f <= 0) piece(chain([...m.slice(0, 9), ...c], rx(torso * .5 * lift)), i); else if (f < 1) piece(chain(at(mix(c[0], CRATE[0], f), mix(c[1], 5, f) + 30 * f * (1 - f), mix(c[2], CRATE[1], f)), rz(300 * f)), i);
      }
      if (gone < 3 || !duo || t > DROP[2] + 1) for (let i = 0; i < 9; i++) { const k = (p * .300 + i / 9) % 1, e = i * 2.400; puff(at(low[0] + Math.cos(e) * (3 + 7 * k), 2 + k * 16, low[2] + Math.sin(e) * 5 * k), 1.200 + (i % 3) * .500, i % 2 ? "#FFFFFF" : "#BFE8FF", (.250 + .600 * a) * Math.sin(k * 3.140) * washing); }
    } }
  };
  /* Sfondi di chi è visto da solo: uno per lavoro, stesse chiavi di ACTS. fermi: arredo, caricato una volta; vivo: i pochi dettagli che si muovono.
     A destra, a mezza altezza, sta la descrizione: lì niente di importante */
  const BACK = -30, isDark = () => document.documentElement.dataset.theme === "dark";
  const ground = (z0, cols, line, s) => { const n = Math.ceil((100 - z0) / s); for (let j = 0; j < n; j++) for (let i = -12; i < 12; i++) flat3((i + .5) * s, 0, z0 + (j + .5) * s, s, s, cols[(i + j & 1) % cols.length]); if (line) { for (let j = 0; j < n; j++) flat3(0, .040, z0 + j * s, 24 * s, .350, line); for (let i = -12; i < 12; i++) flat3(i * s, .040, z0 + n * s / 2, .350, n * s, line); } };
  const planks = d => { const w = d ? ["#6B4A35", "#64452F", "#724F38"] : ["#CFA67A", "#C89D70", "#D6AF85"], l = d ? "#523625" : "#B0875B"; for (let j = 0; j < 15; j++) { flat3(0, 0, BACK + 4.500 + j * 9, 260, 9, w[j % 3]); flat3(0, .040, BACK + j * 9, 260, .350, l); for (let i = -3; i < 4; i++) flat3(i * 44 + (j * 23) % 44, .040, BACK + 4.500 + j * 9, .450, 9, l); } };
  const walls = (a, b, low, trim) => { for (let i = -6; i < 6; i++) wall(i * 20 + 10, 40, BACK, 20, 80, i & 1 ? a : b); wall(0, 5, BACK + .200, 260, 10, low); box(at(0, 10.500, BACK + .600), 260, 1, 1.200, trim); };
  const sky = (d, bare) => { const c = d ? ["#0E1A30", "#14264A", "#1C3866", "#264B80"] : ["#7FC4F8", "#9AD2FB", "#B9E1FD", "#D8EFFE"]; c.forEach((h, i) => wall(0, 64 - i * 13 - (i === 3 ? 20 : 0), -80, 420, i === 3 ? 53 : i ? 13.200 : 40, h)); if (d) for (let i = 0; i < 46; i++) wall(-104 + i * 47 % 208, 18 + i * 29 % 34, -79.500, .800, .800, "#DCEBFF"); wall(-78, 42, -79, 9, 9, d ? "#F5F9FF" : "#FFE28A"); if (bare) return; ground(-80, d ? ["#2F6B43", "#2B633E"] : ["#7CC46B", "#74BC64"], 0, 9); for (let i = -9; i < 9; i++) { const h = 5 + (i * 7 % 5 + 5) % 5 * 2.500; box(at(i * 13 + 6, h / 2, -76), 13, h, 6, d ? "#24543A" : "#62AD5C"); } };
  const tree = (x, z, s = 1) => { box(at(x, 6 * s, z), 3 * s, 12 * s, 3 * s, "#8A5A34"); box(at(x, 15 * s, z), 12 * s, 8 * s, 12 * s, "#3E9B5F"); box(at(x, 21 * s, z), 7 * s, 4 * s, 7 * s, "#4BAE6D"); };
  const cloud = (x, y, z, d) => { const c = d ? "#3B5578" : "#FFFFFF"; box(at(x, y, z), 18, 4, 7, c); box(at(x + 2, y + 3, z), 10, 3, 7, c); };
  const LED = ["#62EDE4", "#7CF08A", "#62CDF5", "#74A7FD"], VIOLA = "#A94DF5", ROSA = "#F08BFF";
  // Mattoni sfalsati, cristalli dell'hub, torce, stendardi con la A, isolotti lontani
  const bricks = (x0, x1, y0, y1, z, w, h, cols, gap) => { wall((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, gap); for (let j = 0; y0 + j * h < y1; j++) for (let i = -1; x0 + i * w < x1; i++) { const a = Math.max(x0, x0 + (i + (j & 1) / 2) * w), b = Math.min(x1, x0 + (i + 1 + (j & 1) / 2) * w); if (b - a > 1) quad(solid, at((a + b) / 2, y0 + (j + .5) * h, z + .300), 0, b - a - .600, h - .600, 0, rgb(cols[grainy(i + x0, j) * cols.length | 0]), 1, 1); } };
  const stone = d => d ? ["#3A4058", "#343A51", "#41485F", "#383E55"] : ["#C9D3E2", "#BFCADB", "#D3DCE8", "#C4CFDF"], gap = d => d ? "#232840" : "#9FAEC4";
  const gem = (x, y, z, s = 1) => { [[0, 0, 2.400, 9, 0], [-2.400, -1.500, 1.800, 6, 14], [2.300, -2, 1.700, 5, -16]].forEach(([a, b, w, h, t], i) => box(chain(at(x + a * s, y + (h / 2 + b * 0) * s, z), rz(t)), w * s, h * s, w * s, i ? VIOLA : ROSA)); };
  const torch = (x, y, z) => { box(chain(at(x, y, z), rx(14)), 1.200, 7, 1.200, "#8A5A34"); box(at(x, y + 4, z + .900), 1.900, 1.900, 1.900, "#FFD36B"); box(at(x, y + 5.400, z + .900), 1.100, 1.200, 1.100, "#FFF1B8"); };
  const flame = (x, y, z, p) => { const k = .5 + .5 * Math.sin(p * 9 + x) * Math.sin(p * 5.300 + x * 2); puff(at(x, y + 4.800, z + .900), 3.400 + k, "#FF9A5B", .220 + .100 * k); puff(at(x + Math.sin(p * 3 + x) * .500, y + 6.500 + p * 2 % 1 * 3, z + .900), .900, "#FFD36B", .8 * (1 - p * 2 % 1)); };
  const flag = (x, y, z, c) => { box(at(x, y + 9.500, z + .500), 13, 1.200, 1.200, "#FFD36B"); wall(x, y, z + .400, 11, 18, c); for (const s of [-4, 0, 4]) wall(x + s, y - 9.600, z + .400, 2.800, 2, c); [".#.", "#.#", "###", "#.#"].forEach((r, j) => [...r].forEach((q, i) => q === "#" && wall(x - 2.200 + i * 2.200, y + 3.300 - j * 2.200, z + .700, 2.200, 2.200, "#CFEAFF"))); };
  const islet = (x, y, z, s, d) => { const b = (a, h, w, H, c) => box(at(x + a * s, y + h * s, z), w * s, H * s, w * s, c); b(0, 0, 30, 5, d ? "#4B8F55" : "#86CB70"); b(0, -5, 26, 5, d ? "#6B4A38" : "#9A6B4B"); b(1, -11, 17, 7, d ? "#4A5068" : "#8D95AC"); b(-1, -18, 8, 7, d ? "#424860" : "#828AA2"); };
  const barrel = (x, y, z) => { box(at(x, y + 5, z), 9, 10, 9, "#9A6B3F"); for (const h of [1.800, 8.200]) box(at(x, y + h, z), 9.500, 1.300, 9.500, "#4F5670"); box(at(x, y + 10.100, z), 7, .400, 7, "#C08A55"); };
  const chest = (x, y, z, w = 12) => { box(at(x, y + 3.200, z), w, 6.400, 9, "#B5793C"); box(at(x, y + 7.600, z), w + .400, 2.600, 9.400, "#C98F4B"); box(at(x, y + 6.400, z), w + .500, .700, 9.500, "#5B3420"); box(at(x, y + 6.200, z + 4.900), 1.800, 2.600, .800, "#DDE3EC"); };
  const face = (i, x, y, z, s, frame) => { wall(x, y, z, s + 1.400, s + 1.400, frame); quad(solid, at(x, y, z + .300), 0, s, s, 0, WHITE, 1, 0, [i * 64 + 8, 8, 8, 8]); };
  const bar = (m, w, h, hex, alpha) => quad(fx, m, 0, w, h, 0, rgb(hex), alpha, 3);
  // Blocco comandi: i plugin di chi li scrive
  const CMD = ["#C68A5A", "#8A68C8", "#62B596"], cmd = (m, s, i, out) => { box(m, s, s, s, CMD[i % 3]); for (const [f, x, y, z] of [[0, 0, 0, 1], [1, 0, 0, -1], [2, -1, 0, 0], [3, 1, 0, 0]]) { const e = s * .190 + .080, g = mul(m, at(x * e, y * e, z * e)); quad(solid, g, f, s * .620, s * .620, s * .620, rgb("#2B2F45"), 1, 3); } for (let k = 0; k < 4; k++) box(mul(m, at((k % 2 - .5) * s * .260, ((k >> 1) - .5) * s * .260, s / 2 + .200)), s * .170, s * .170, .300, LED[(i + k) % 4]); };
  const CELL = { x: -28.500, z: 12, y: -19, front: 4.600 }, IRON = "#7C88A6", HUB = [-24, -27, 2], TODO = 14, FIX = [[14, 15], [16], [17, 18], [19, 20], [21], [22], [23], [24], [25, 26, 27]]; // arcata: dove sta, primo pezzo che manca, pezzi da rimettere insieme
  const HOPS = [[-19, 6, -14], [-33, 11, -22], [-51, 16, -30], [-37, 23, -38], [-15, 28, -42], [15, 31, -44]], SETS = {
    plugin: { fermi(d) { // Founder, plugin e staff: la sala comandi del castello, con i blocchi comandi e i volti dello staff
      ground(BACK, d ? ["#2E344A", "#2A3045"] : ["#C3CEDE", "#B9C6D8"], d ? "#1F2437" : "#A3B2C8", 11); bricks(-132, 132, 0, 72, BACK, 14, 7, stone(d), gap(d)); flat3(0, .200, 25, 34, 112, "#FFD36B"); flat3(0, .350, 25, 31, 112, d ? "#4A2A86" : "#7B4CC4"); // tappeto
      for (const x of [-68, 14, 74]) { box(at(x, 30, BACK + 3), 8, 60, 7, d ? "#4A5170" : "#DCE4EF"); box(at(x, 2, BACK + 3), 11, 4, 10, d ? "#555D7E" : "#E8EEF6"); }
      box(at(-38, 23, BACK + 1.500), 45, 37, 3, "#20243A"); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = -54 + i * 10.700, y = 11.500 + j * 11.500; cmd(at(x, y, BACK + 4), 8, i + j * 2); if (i < 3) box(at(x + 5.350, y, BACK + 3.400), 3, 1.200, .800, "#E8505B"); if (j < 2) box(at(x, y + 5.750, BACK + 3.400), 1.200, 3.600, .800, "#E8505B"); } // collegati con la redstone
      box(at(34.500, 34.500, BACK + .800), 32, 11.500, 1.600, "#8A5A34"); wall(34.500, 34.500, BACK + 1.800, 30, 9.500, "#C08A55"); skins.slice(0, 6).forEach((_, i) => { face(i, 22.500 + i * 4.800, 34, BACK + 2.200, 3.400, i < 2 ? "#FFD36B" : "#F5F9FF"); box(at(22.500 + i * 4.800, 36.900, BACK + 2.700), .900, .900, .800, "#E8505B"); });
      flag(-9, 33, BACK, "#5B2A9C"); torch(-68, 25, BACK + 8); torch(14, 21, BACK + 8);
      const l = at(-24, 0, -8); box(mul(l, at(0, 1, 0)), 9, 2, 9, "#8A5A34"); box(mul(l, at(0, 6.500, 0)), 4, 9, 4, "#A87445"); box(chain(l, at(0, 12, 0), rx(24)), 11, 1.400, 9, "#C08A55"); box(chain(l, at(0, 13, .300), rx(24)), 9, .800, 6.500, "#F5F9FF"); box(chain(l, at(0, 13.300, .300), rx(24)), .600, .800, 6.700, "#E8505B"); // leggio con le regole dello staff
      chest(36, 0, -14); for (const [x, y] of [[53, 4], [61, 4], [57, 11.500]]) cmd(at(x, y, -15), 7.500, x + y | 0);
    }, vivo(p) { const k = p * 2.200 % 12; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const n = i + j * 4, g = Math.max(0, 1 - Math.abs(k - n)); if (g) bar(at(-54 + i * 10.700, 11.500 + j * 11.500, BACK + 8.600), 8.600, 8.600, "#CFFBFF", .420 * g); } flame(-68, 25, BACK + 8, p); flame(14, 21, BACK + 8, p); } },
    build: { fermi(d) { // Founder, build: l'hub del Faction in costruzione sull'isola volante
      sky(d, 1); for (let j = 0; j < 18; j++) for (let i = -10; i < 10; i++) { const z = -58 + j * 9; quad(solid, at((i + .5) * 9, 0, z), 4, 9, 0, 9, rgb((Math.abs(i + .5) < 2 && j > 4 ? d ? ["#59607A", "#525972", "#616884"] : ["#C6CCD8", "#BBC2D0", "#D0D6E0"] : d ? ["#3F7A4A", "#3A7145", "#458251"] : ["#86CB70", "#7CC267", "#90D37A"])[grainy(i, j) * 3 | 0]), 1, 1); }
      const [X, Z, Q] = HUB; box(at(X, 2, Z), 34, 4, 18, "#8E93A6"); box(at(X, 5.500, Z), 29, 3, 14, "#A4A9BA"); ARCH.slice(0, TODO).forEach(([x, y, w, h, e, c, slot]) => { const g = at(X + x * Q, 7 + (y + h / 2) * Q, Z); box(g, w * Q, h * Q, e * Q, c); if (slot) for (const q of [-.450, .450]) box(mul(g, at(q * Q, 0, e * Q / 2)), .400 * Q, h * Q * .8, .300, "#3A3444"); });
      const t = at(36, 0, -16); box(mul(t, at(0, 8, 0)), 24, 1.400, 12, "#C08A55"); for (const x of [-10, 10]) box(mul(t, at(x, 3.700, 0)), 1.600, 7.400, 10, "#8A5A34"); quad(solid, mul(t, at(0, 8.900, 0)), 4, 19, 0, 10, rgb("#2A5F97"), 1, 3); for (const [x, z, w, e] of [[0, -3, 11, .5], [-5, 0, .5, 6], [5, 0, .5, 6], [0, 3, 3, .5]]) flat3(36 + x, 9.150, -16 + z, w, e, "#DCEBFF"); // progetto dell'arcata sul tavolo
      [[-50, 2.500, "#D3D5DD"], [-50, 7.500, "#544A68"], [-44.500, 2.500, "#AEB1BD"]].forEach(([x, y, c]) => box(at(x, y, -14), 5, 5, 5, c)); islet(40, 44, -74, .420, d); islet(76, 30, -74, .600, d); cloud(-70, 38, -76, d); cloud(6, 27, -76, d);
    }, vivo(p, q) { // i pezzi della cima: a terra finché non arriva lui, che li rimette al loro posto a coppie uguali
      const [X, Z, Q] = HUB, w = q.go || 0, t = q.t || 0, hand = q.palm || [-12, 20, -20]; FIX.forEach((ids, g) => ids.forEach((i, j) => {
        const [x, y, W, h, e, c] = ARCH[i], f = i - TODO, k = ramp(t, g * .550 + .100, g * .550 + .600) * (1 - ramp(t, 6.600 + g * .040, 7.050 + g * .040)) * w, s = Q * mix(.620, 1, k), low = [X - 13 + f % 5 * 6.800, h * s / 2 + .050, f < 5 ? -11 : f < 10 ? -4.500 : 1.500], to = [X + x * Q, 7 + (y + h / 2) * Q, Z], u = t < 6.300 ? k < .5 ? lerp(low, hand, ramp(k, 0, .5)) : lerp(hand, to, ramp(k, .5, 1)) : lerp(low, to, k);
        box(chain(at(...u), ry(120 * k * (1 - k) * (j ? -1 : 1))), W * s, h * s, e * s, c); const a = t - g * .550 - .580; if (w > .5 && a > 0 && a < .350) for (let n = 0; n < 6; n++) puff(at(to[0] + Math.cos(n * 1.047) * (3 + a * 16), to[1] + Math.sin(n * 1.047) * (2 + a * 14), Z + 5), 1.300, "#F5F9FF", 1 - a / .350);
      })); const joy = w * ramp(t, 5, 5.300) * (1 - ramp(t, 6.200, 6.700)); for (let i = 0; i < 14; i++) { const k = (p * .7 + i / 14) % 1; puff(chain(at(X + Math.sin(i * 2.400) * (6 + 14 * k), 30 + k * 18, Z + 6), ry(p * 90 + i * 40)), 1.700, [ROSA, "#62CDF5", "#FFD36B"][i % 3], joy * Math.sin(k * 3.140)); }
    } },
    chat: { fermi(d) { // Admin+, staff e Discord: la postazione da cui si gestisce il server Discord
      const B = "#5865F2"; planks(d); walls(...(d ? ["#23264A", "#1F2242", "#181A34"] : ["#DFE3FD", "#D3D9FB", "#B9C1F6"]), B); box(at(-34, 25, BACK + 1), 58, 35, 2, "#17182B"); wall(-34, 25, BACK + 2.100, 56, 33, "#313338"); wall(-59.500, 25, BACK + 2.200, 5, 33, "#1E1F22"); wall(-49.500, 25, BACK + 2.200, 15, 33, "#2B2D31"); wall(-24, 39.700, BACK + 2.200, 36, 3.600, "#383A40");
      for (let i = 0; i < 6; i++) wall(-59.500, 38.500 - i * 5, BACK + 2.400, 3.400, 3.400, [VIOLA, B, "#62CDF5", "#7CF08A", "#FFD36B", "#4E5058"][i]); wall(-51, 38.800, BACK + 2.400, 9, 1.300, "#F5F9FF"); [8, 6, 9, 7, 10, 6].forEach((w, i) => { if (i === 3) wall(-49.500, 34.500 - i * 3.700, BACK + 2.300, 13.500, 3, "#454851"); wall(-55, 34.500 - i * 3.700, BACK + 2.400, 1, 1.200, "#8E99B3"); wall(-53.500 + w / 2, 34.500 - i * 3.700, BACK + 2.400, w, 1.100, i === 3 ? "#F5F9FF" : "#9AA3B5"); }); wall(-35, 39.700, BACK + 2.400, 11, 1.300, "#F5F9FF"); // canali: aperto quello dei ticket
      [[0, 9, 22], [4, 7, 17], [-1, 8, 20], [1, 9, 13]].forEach(([f, a, b], i) => { const y = 34.300 - i * 6.700, bad = f < 0; if (bad) wall(-24, y, BACK + 2.200, 35, 6, "#5A2A35"); if (bad) wall(-38, y, BACK + 2.500, 3.800, 3.800, "#E8505B"); else face(f, -38, y, BACK + 2.300, 3.600, "#313338"); wall(-34.300 + a / 2, y + 1.200, BACK + 2.400, a, 1.200, bad ? "#FF8B93" : ["#FFD36B", "#62CDF5", 0, "#F08BFF"][i]); wall(-34.300 + b / 2, y - 1.200, BACK + 2.400, b, 1.200, bad ? "#C98A91" : "#DCEBFF"); }); wall(-24, 11.300, BACK + 2.400, 33, 3.400, "#454851");
      box(at(30, 34.500, BACK + 1), 35, 12, 2, "#17182B"); wall(30, 34.500, BACK + 2.100, 33, 10, "#2B2D31"); skins.slice(0, 6).forEach((_, i) => { const x = 16.700 + i * 5.300; face(i, x, 35.200, BACK + 2.300, 3.800, "#1E1F22"); box(at(x + 2, 33.200, BACK + 2.900), 1.500, 1.500, .600, "#3BA55D"); wall(x, 31, BACK + 2.400, 3.800, .700, "#8E99B3"); }); // lo staff in linea
      box(at(-32, 9, -17), 44, 1.600, 12, d ? "#3A3F6B" : "#7E89D8"); for (const x of [-51, -13]) box(at(x, 4.200, -17), 2, 8.400, 10, "#2B2D31"); box(at(-34, 10.200, -14), 16, .900, 5, "#F5F9FF"); box(at(-22, 10.300, -14), 2.600, 1, 3.600, B); // scrivania
      const c = at(-47, 14, -16); box(mul(c, at(0, -2, 0)), 1.400, 6, 1.400, "#2B2D31"); box(mul(c, at(0, 5, 0)), 9, 1.400, 2, "#17182B"); for (const s of [-1, 1]) { box(mul(c, at(s * 4.500, 2.500, 0)), 1.600, 5, 2, "#17182B"); box(mul(c, at(s * 4.300, 0, 0)), 2.400, 4, 4, B); } // cuffie
      const k = at(38, 0, -14); box(mul(k, at(0, 6, 0)), 30, 12, 8, d ? "#3A3F6B" : "#A3ACEB"); box(mul(k, at(0, 12.600, 0)), 32, 1.400, 10, B); for (const x of [-9, 0, 9]) { wall(38 + x, 6.500, -9.900, 7, 4.600, "#F5F9FF"); wall(38 + x - 1.800, 6.500, -9.700, .600, 3.600, "#A9B4F8"); wall(38 + x + 1, 7.200, -9.700, 3.600, .800, B); wall(38 + x + .600, 5.600, -9.700, 2.800, .800, "#A9B4F8"); } // sportello dei ticket
    }, vivo(p) { for (let i = 0; i < 3; i++) bar(at(-38 + i * 2, 11.300, BACK + 2.800), 1.200, 1.200, "#F5F9FF", .400 + .600 * Math.max(0, Math.sin(p * 5 - i))); for (let i = 0; i < 4; i++) { const k = (p * .160 + i / 4) % 1, x = -56 + i * 14, y = 12 + k * 30, g = .9 * Math.sin(k * 3.140); bar(at(x, y, -20), 5, 3.400, "#5865F2", g); bar(at(x - 1.500, y - 2.200, -20), 1.300, 1.300, "#5865F2", g); for (let j = 0; j < 3; j++) bar(at(x - 1.300 + j * 1.300, y, -19.800), .800, .800, "#FFFFFF", g); } } },
    parkour: { fermi(d) { // Admin, parkour e sito: la grotta del parkour dell'hub, con le piattaforme viola e il sito sullo schermo
      const M = d ? ["#2C2836", "#332E3D", "#262330", "#3B3442"] : ["#7F7890", "#8A829A", "#766F87", "#938BA3"], T = d ? ["#4A413C", "#443B37", "#514742"] : ["#A79A8E", "#9D9085", "#B1A498"]; for (let j = 0; j < 20; j++) for (let i = -11; i < 11; i++) quad(solid, at((i + .5) * 8, 0, -52 + j * 8), 4, 8, 0, 8, rgb(T[grainy(i, j) * 3 | 0]), 1, 1); wall(0, 30, -66, 420, 130, d ? "#14111C" : "#5A5368");
      for (let i = -13; i < 13; i++) { const g = grainy(i, 3), h = 26 + g * 30, z = -58 + grainy(i, 9) * 9; box(at(i * 8 + 4, h / 2, z), 8, h, 8, M[g * 4 | 0]); const q = 6 + grainy(i, 21) * 11; box(at(i * 8 + 4, 62 - q / 2, z + 5), 8, q + 14, 8, M[grainy(i, 5) * 4 | 0]); if (g > .55) box(at(i * 8 + 4, 52 - q, z + 5), 4, 7, 4, M[1]); } // pareti e stalattiti
      const pad = (x, y, z, w, gold) => { box(at(x, y / 2 - 1, z), w - 3, y - 2, w - 3, d ? "#4E4852" : "#8E8794"); box(at(x, y - 2.600, z), w, 4, w, d ? "#6E6670" : "#A8A1AD"); wall(x, y - 2.600, z + w / 2 + .200, w * .5, 2.200, d ? "#3E3943" : "#7A7382"); wall(x, y - 2.600, z + w / 2 + .350, w * .180, 1, d ? "#8A828C" : "#C9C3CE"); box(at(x, y - .200, z), w + .300, 1, w + .300, gold ? "#FFD36B" : "#B02FD0"); }; HOPS.forEach(([x, y, z], i) => pad(x, y, z, i === 5 ? 15 : 10.500, i === 5));
      for (const x of [9, 21]) box(at(x, 36, -46), 1.300, 10, 1.300, "#F5F9FF"); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) box(at(9 + i * 2, 40.500 - j * 2, -45.500), 2, 2, 1, (i + j) & 1 ? "#2A2429" : "#F5F9FF"); // arrivo
      gem(-60, 0, -20, 1.300); gem(46, 0, -20, 1.200); gem(16, 0, -34); gem(-70, 0, -34, 1.700); torch(-26, 20, -47); torch(20, 14, -47);
      const m = chain(at(39, 19, -38), ry(-10)); for (const x of [-9, 9]) box(mul(m, at(x, 36, 0)), .900, 32, .900, "#8E99B3"); box(mul(m, at(0, 13.500, 0)), 25, 16, 1.800, "#17182B"); const q = (x, y, w, h, c, z = 1) => quad(solid, mul(m, at(x, 13.500 + y, z)), 0, w, h, 0, rgb(c), 1, 3); q(0, 0, 23, 14, "#160B2E"); q(0, 5.700, 21, 1.600, "#3A3F6B", 1.200); q(0, 1.700, 13, 3, "#A9DBFF", 1.200); for (const x of [-3.500, 3.500]) q(x, -1.800, 5.500, 1.600, x < 0 ? "#62CDF5" : "#4F6486", 1.200); for (const x of [-7, 0, 7]) q(x, -4.900, 6, 2.800, "#5B2A9C", 1.200); // questo sito
    }, vivo(p) { const t = p * 1.200 % 6.500, i = Math.min(4, Math.floor(t)), k = Math.min(1, t - i), a = HOPS[i], b = HOPS[i + 1]; for (let j = 0; j < 4; j++) { const q = Math.max(0, k - j * .070); puff(at(mix(a[0], b[0], q), mix(a[1], b[1], q) + 2 + 20 * q * (1 - q), mix(a[2], b[2], q)), 2.800 - j * .500, j ? "#A9DBFF" : "#FFFFFF", (t > 5.500 ? Math.max(0, 6.500 - t) : 1) * (.9 - j * .2)); } flame(-26, 20, -47, p); flame(20, 14, -47, p); for (let i = 0; i < 6; i++) puff(at([-60, 46, 16, -70][i % 4] + Math.sin(i * 5) * 4, 4 + (p * 1.500 + i * 3) % 14, -16), .800, ROSA, .5 + .5 * Math.sin(p * 2 + i)); } },
    server: { fermi(d) { // Developer: il cuore del server, fra gli armadi delle macchine
      ground(BACK, d ? ["#1D2938", "#1A2533"] : ["#D5E1EE", "#CBD9E8"], d ? "#2C3D54" : "#B3C6DB", 11); walls(...(d ? ["#141D2A", "#111925", "#0E1520"] : ["#E6EFF8", "#DCE8F4", "#BDD1E6"]), "#62CDF5"); box(at(0, 41.500, -20), 260, 2, 7, "#4F6486"); // passerella dei cavi
      for (const x of [-78, 26, 52, 78]) { const n = (x + 78) / 26, r = at(x, 0, -21); box(mul(r, at(0, 18, 0)), 22, 36, 12, "#334155"); box(mul(r, at(0, 18, 6.100)), 19, 33, .400, "#141C2B"); for (let i = 0; i < 6; i++) { const y = 5 + i * 5.200; box(mul(r, at(0, y, 6.500)), 17.500, 4, .900, "#44546B"); box(mul(r, at(5.500, y, 7.100)), 4, 1, .400, "#8E99B3"); for (let k = 0; k < 4; k++) box(mul(r, at(-7 + k * 2.200, y, 7.100)), 1.200, 1.200, .400, (i * 5 + k * 3 + n) % 4 ? LED[(i + k + n) % 4] : "#2A2429"); } for (const s of [-6, 0, 6]) box(mul(r, at(s, 39, 0)), 1.200, 5, 1.200, ["#FF9A5B", "#62CDF5", "#FFD36B"][(s / 6 + 1 + n) % 3]); flat3(x, .200, -11, 20, 1.200, "#62CDF5"); }
      const c = at(-37, 0, -17); box(mul(c, at(0, 2, 0)), 30, 4, 18, "#334155"); box(mul(c, at(0, 5, 0)), 24, 2, 15, "#4F6486"); box(mul(c, at(0, 37, 0)), 24, 4, 15, "#334155"); for (const x of [-10.500, 10.500]) { box(mul(c, at(x, 20.500, 0)), 2.600, 30, 13, "#4F6486"); for (let i = 0; i < 5; i++) box(mul(c, at(x, 10 + i * 5.200, 6.700)), 1.300, 2.600, .400, i % 2 ? "#62EDE4" : "#62CDF5"); } wall(-37, 21, -23, 19, 30, d ? "#1B1240" : "#E4D5FA"); // il nucleo gira qui dentro
      for (const [x, z] of [[-62, -6], [-12, -10]]) rod([x, .800, z], [-37 + (x < -37 ? -12 : 12), 1, -12], 1.300, "#FF9A5B"); const w = chain(at(-24, .800, 9), ry(35)); box(w, 9, 1, 1.600, "#8E99B3"); box(mul(w, at(5, 0, 0)), 3, 1.200, 3.600, "#8E99B3"); piece(at(-58, 1, -3), 0); piece(at(46, 1.800, 2), 1); piece(at(34, 1.500, -4), 2); // attrezzi e pezzi da montare
    }, vivo(p) {
      const s = 1 + .050 * Math.sin(p * 3), g = chain(at(-37, 21 + Math.sin(p * 1.300) * 1.200, -16), ry(p * 40), rx(35), rz(45)); box(g, 7.500 * s, 7.500 * s, 7.500 * s, VIOLA); box(g, 5 * s, 8.300 * s, 5 * s, ROSA); box(g, 8.300 * s, 5 * s, 5 * s, ROSA); box(g, 5 * s, 5 * s, 8.300 * s, ROSA); puff(at(-37, 21, -16), 15 * s, VIOLA, .130); for (let i = 0; i < 8; i++) { const a = p * 1.400 + i * .785, q = 8.500; puff(at(-37 + Math.cos(a) * q, 21 + Math.sin(a * 2 + i) * 5, -16 + Math.sin(a) * 5), 1.100, LED[i % 4], .9); }
      [26, 52, 78].forEach((x, n) => { for (let i = 0; i < 6; i++) { const k = (i * 7 + n * 3) % 4; if (Math.sin(p * (1.500 + k * .700) + i * 2 + n * 1.700) > .200) puff(at(x - 7 + k * 2.200, 5 + i * 5.200, -13.600), 1.300, "#F5F9FF", .850); } }); } },
    pulizie: { fermi(d) { // Mod+: la cella nelle segrete del castello
      ground(BACK, d ? ["#2E344A", "#2A3045"] : ["#B4BFD0", "#AAB6C9"], d ? "#1F2437" : "#94A2B8", 9); bricks(-40, 44, 0, 72, BACK, 14, 7, stone(d), gap(d));
      for (const [x, s] of [[-58, 1], [66, -1]]) { box(at(x, 36, -8), 44, 72, 44, gap(d)); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const z = -24.500 + i * 11 + (j & 1 ? 3 : -2), a = Math.max(-30, z - 5.200), b = Math.min(14, z + 5.200); quad(solid, at(x + s * 22.200, j * 7 + 3.500, (a + b) / 2), s > 0 ? 3 : 2, 0, 6.400, b - a, rgb(stone(d)[grainy(i + x, j) * 4 | 0]), 1, 1); } bricks(x - 22, x + 22, 0, 72, 14, 14, 7, stone(d), gap(d)); } // muri ai lati
      wall(16, 35, BACK + .500, 15, 12, d ? "#14264A" : "#9AD2FB"); wall(19.500, 37.500, BACK + .600, 3, 3, d ? "#F5F9FF" : "#FFE28A"); for (const x of [11, 16, 21]) box(at(x, 35, BACK + 1), 1.200, 12, 1.200, "#4F5670"); for (const y of [28.500, 41.500]) box(at(16, y, BACK + 1), 18, 1.600, 2.600, d ? "#555D7E" : "#E8EEF6"); // finestrella
      for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { if (j && i > 2) continue; const x = -13 + i * 1.800, y = 29 - j * 6; if (i < 4) wall(x, y, BACK + .600, .600, 4, d ? "#8E99B3" : "#5B6580"); else box(chain(at(-10.300, y, BACK + .700), rz(62)), .600, 8.500, .200, d ? "#8E99B3" : "#5B6580"); } // i giorni contati sul muro
      box(at(33, 9, -20), 20, 1.800, 13, "#8A5A34"); box(at(33, 10.500, -20), 19, 1.400, 12, d ? "#5B6580" : "#DCE4EF"); box(at(40, 12, -20), 5, 2, 9, "#F5F9FF"); for (const z of [-15, -25]) rod([24, 9, z], [24, 24, BACK + 1], .600, "#4F5670"); // branda
      for (const [x, z, w, e, c] of [[-27, -20, 17, 15, "#D9B24A"], [-26, -18, 13, 19, "#C79F3C"], [-22, -15, 9, 9, "#E6C35F"]]) box(at(x, .400, z), w, .800 + (w % 4) * .120, e, c); // paglia
      const b = at(9, 0, -22); box(mul(b, at(0, 3, 0)), 6, 6, 6, "#8E99B3"); box(mul(b, at(0, 6, 0)), 6.800, .900, 6.800, "#6F7A96"); box(at(-6, .700, -14), 7, 1, 5, "#8A5A34"); box(at(-6.500, 2, -14), 3.600, 1.800, 2.400, "#C98F4B"); // secchio, pane
      for (const x of [-2, 4]) { rod([x, 27, BACK + 1], [x, 19, BACK + 1.500], .700, "#4F5670"); box(at(x, 18, BACK + 1.800), 3, 2.600, 1.200, "#8E99B3"); } // ceppi al muro
      for (let i = -6; i < 6; i++) if (i !== -2 && i !== 1) box(at(3.500 + i * 7, 24, CELL.z), 1.500, 48, 1.500, IRON); for (const y of [2.200, 35.500]) box(at(0, y, CELL.z), 100, 1.900, 2.300, "#4F5670"); // sbarre: le due a cui si attacca si muovono con lui
      box(at(21, 27, CELL.z + 1), 6, 6, 3, "#4F5670"); wall(21, 27.600, CELL.z + 2.700, 1.300, 1.600, "#FFD36B"); wall(21, 26.300, CELL.z + 2.700, .700, 1.600, "#FFD36B"); torch(-24, 25, BACK + 4); // serratura
    }, vivo(p, q) {
      flame(-24, 25, BACK + 4, p); const s = q.pull || 0; for (const x of [-10.500, 10.500]) box(at(x + s, 24, CELL.z), 1.500, 48, 1.500, IRON);
    } }
  };
  /* Quello che ognuno fa quando ci passi sopra, dopo aver salutato. m: chi agisce, t: secondi dall'inizio, w: da 0 a 1 quanto è in azione.
     prima dà la posa (e può spostare m), poi disegna gli oggetti sapendo dove sono arrivate le mani */
  const GIRO = { plugin: 6, build: 7.400, chat: 2.400, parkour: 2.600, server: 4.200, pulizie: 6 }, DO = {
    plugin(m, t, w) { // fa girare intorno a sé i blocchi comandi
      const s = Math.sin(t * 2.400); return { m: mul(m, at(0, (2 + s * .6) * w, 0)), rh: [-10, 26 + s, 5], lh: [10, 26 - s, 5], head: [-7, 0], torso: -3, rl: -5, rk: 12, ll: 7, lk: 10, poi() {
        for (let i = 0; i < 5; i++) { const a = t * 1.500 + i * 1.257, g = mul(m, chain(at(Math.cos(a) * 17 * w, 18 - Math.sin(a) * 6 + Math.sin(t * 2 + i), Math.sin(a) * 13 * w), ry(t * 70 + i * 50))); cmd(g, 5 * w, i); for (let j = 1; j < 4; j++) { const b = a - j * .160; puff(mul(m, at(Math.cos(b) * 17 * w, 18 - Math.sin(b) * 6, Math.sin(b) * 13 * w)), 1.500 - j * .300, LED[i % 4], w * (.7 - j * .180)); } } } };
    },
    build(m, t, w) { // vola accanto all'arcata e rimette i pezzi della cima
      const f = t % .550 / .550, put = t < 4.950 ? Math.sin(Math.min(1, f * 1.300) * 3.140) : 0, joy = ramp(t, 5, 5.350) * (1 - ramp(t, 6.300, 6.700)), up = 2 + 7 * ramp(t, 0, 3) * (1 - ramp(t, 6.500, 7.300)) + Math.sin(t * 3) * .600, me = men.find(q => q.act === ACTS.build);
      return { m: chain(at(-5 * w, up * w, -18 * w), m, ry(-88 * (1 - joy) * w)), rh: lerp([-4, 18.500 + 4 * put, 8 + 1.500 * put], [-8.500, 31, 2], joy), lh: lerp([4, 17 + 2 * put, 8], [8.500, 31, 2], joy), head: [-12 * (1 - joy) - 8 * joy, 0], torso: 5 - 3 * joy, rl: 4, rk: 18, ll: -8, lk: 14, poi(h, m) { me.palm = spot(m, 0, h[0][1] + 1, h[0][2] + 3); me.sh = [-5 * w, -18 * w]; } };
    },
    chat(m, t, w) { // il martello del ban sui messaggi che non vanno
      const up = ramp(t, 0, .700) * (1 - ramp(t, .950, 1.120)), after = t - 1.120, kick = after > 0 ? Math.exp(-after * 9) * Math.sin(after * 30) * 5 : 0, k = mix(-38, 112, up) + kick, R1 = lerp([-4, 14, 9], [-8, 29.500, 3.500], up), L1 = lerp([.500, 13, 8.500], [7.500, 16, 6.500], up), c = Math.cos(k * R), s = Math.sin(k * R), live = after < 0;
      return { m, rh: R1, lh: L1, head: [mix(16, -8, up), 6], torso: mix(17, -6, up), turn: 10, rl: -14, rk: 12, ll: 12, lk: 6, poi(h, m) {
        const a = h[0], q = d => spot(m, a[0] - .100 * d, a[1] + s * d, a[2] + c * d), g = h2 => { const o = q(11), v = spot(m, a[0] - 1.100, a[1] + s * 11 - c * h2, a[2] + c * 11 + s * h2); return v || o; }; rod(q(-4), q(mix(-3, 10, w)), 1.400, "#8A5A34"); rod(g(-4.500 * w), g(4.500 * w), 5.200 * w + .010, "#5865F2"); rod(g(-4.900 * w), g(-3.700 * w), 5.800 * w + .010, "#FFD36B"); rod(g(3.700 * w), g(4.900 * w), 5.800 * w + .010, "#FFD36B");
        const b = spot(m, -5.500, 0, 19), z = w * (live ? ramp(t, .150, .450) : 1 - ramp(after, .060, .200)), H = live ? 6 : 1.200; if (z > .050) { const e = chain([...m.slice(0, 9), b[0], H / 2, b[2]]); box(e, 7 * z, H * z, 6 * z, "#E8505B"); if (live) for (const r of [45, -45]) box(chain(e, at(0, 0, 3.100 * z), rz(r)), 4.500 * z, 1.100 * z, .500, "#FFFFFF"); }
        if (after > 0 && after < .8) for (let i = 0; i < 16; i++) { const v = after / .8, r = i * 2.400; puff(chain(at(b[0] + Math.cos(r) * (4 + 20 * v), 2 + (12 + i % 4 * 5) * v * (1 - v) * 3, b[2] + Math.sin(r) * (3 + 9 * v)), ry(i * 40 + t * 300)), 2.200 * (1 - v * .6), i % 3 ? "#E8505B" : "#FFD36B", w * (1 - v)); } } };
    },
    parkour(m, t, w) { // salto mortale all'indietro
      const k = Math.min(1, Math.max(0, (t - .380) / .820)), air = Math.sin(k * 3.140), pre = Math.sin(Math.min(1, t / .420) * 3.140), land = t > 1.200 ? Math.sin(Math.min(1, (t - 1.200) / .450) * 3.140) : 0, joy = ramp(t, 1.550, 1.800) * (1 - ramp(t, 2.250, 2.600)), low = Math.max(pre * (t < .420 ? 1 : 0), land), turn = ramp(k, .060, .940);
      return { m: chain(m, at(0, 11 * air * w, 0), at(0, 16, 0), rx(-360 * turn * w), at(0, -16, 0)), y: -3 * low, rh: lerp(lerp([-6.500, 12, 1 - 6 * low], [-5, 13.500, 7], air), [-9, 31, 2], joy), lh: lerp(lerp([6.500, 12, 1 - 6 * low], [5, 13.500, 7], air), [9, 31, 2], joy), head: [8 * low + 14 * air - 8 * joy, 0], torso: 16 * low + 16 * air, rl: -38 * low - 78 * air, rk: 66 * low + 96 * air, ll: -38 * low - 72 * air, lk: 66 * low + 92 * air, poi() {
        if (air > .020) for (let i = 0; i < 6; i++) { const a = t * 9 - i * .5; puff(mul(m, at(i % 2 ? 7 : -7, 18 + 11 * air + Math.cos(a) * 13, -Math.sin(a) * 13)), 1.700 - i * .180, i % 2 ? "#A9DBFF" : ROSA, w * air * (.9 - i * .120)); } const e = (t - 1.200) / .5; if (e > 0 && e < 1) for (let i = 0; i < 12; i++) puff(mul(m, at(Math.cos(i * .524) * (5 + 11 * e), .8 + 3 * e, Math.sin(i * .524) * (4 + 9 * e))), 1.800 * (1 - e * .5), "#E6DDF2", w * .9 * (1 - e)); } };
    },
    server(m, t, w) { // programma a tutta velocità, poi il server parte
      const go = 1 - ramp(t, 2.500, 2.700), ok = ramp(t, 2.800, 3) * (1 - ramp(t, 3.900, 4.150)), tap = (v, k) => Math.max(0, Math.sin(t * v + k)) * 1.500 * go; return { m, rh: lerp([-3, 16 + tap(26, 0), 9], [-9, 31, 3], ok), lh: [3, 16 + tap(23, 2), 9], head: [14 * go - 8 * ok, 3 * Math.sin(t * 5) * go], torso: 5 * go, rl: -4, rk: 5, ll: 5, lk: 3, poi() {
        box(mul(m, at(0, 13.800, 10)), 13 * w, .900 * w, 7 * w, "#334155"); const l = chain(m, at(0, 14, 13.500), rx(22)); box(mul(l, at(0, 3.600 * w, 0)), 13 * w, 7.200 * w, .800, "#4F6486"); box(mul(l, at(0, 3.600 * w, .500)), 2.400 * w, 2.400 * w, .300, ROSA);
        for (let i = 0; i < 14; i++) { const k = (t * .550 + i * .137) % 1, s = i % 2 ? 1 : -1; bar(mul(m, at(s * (13 + i * 7 % 5 * 1.500), 9 + k * 27, 6)), 3 + i * 5 % 4 * 1.700, 1.300, LED[i % 4], w * Math.sin(k * 3.140) * (.350 + .650 * go)); }
        [[-3, 0], [-2, -1], [-1, -2], [0, -1], [1, 0], [2, 1], [3, 2]].forEach(([x, y]) => bar(mul(m, at(-18 + x * 2, 23 + y * 2, 9)), 2.100, 2.100, "#7CF08A", ok * w)); if (ok) for (let i = 0; i < 10; i++) { const a = i * .628, r = (t - 2.800) * 16; puff(mul(m, at(-18 + Math.cos(a) * r, 23 + Math.sin(a) * r, 8)), 1.300, "#7CF08A", w * Math.max(0, 1 - r / 15)); } } };
    },
  };
  /* Chi da solo ha una vita sua, senza saluto. MONKE sta rannicchiato nell'angolo della cella e piange; quando lo scegli corre alle sbarre e ci si attacca */
  const AREA = { build: [[0, 0], [-5, -18]], pulizie: [[0, 5], [-28, -19]] }, OWN = {
    pulizie(n, q, look, nod, dt, on) {
      const END = 2.500, was = q.u || 0, u = q.u = calm ? on * END : Math.min(END, Math.max(0, was + dt * (on ? 1 : -1))), rise = ramp(u, 0, .550), s = ramp(u, .400, 1.900), grab = ramp(u, 1.750, 2.300), go = Math.min(1, 6 * s * (1 - s)), p = q.p;
      const face = go > .250 ? on ? 49 : -131 : s > .5 ? 0 : 14; let turn = (face - (q.yaw ?? 14)) % 360; if (turn > 180) turn -= 360; if (turn < -180) turn += 360; q.yaw = (q.yaw ?? 14) + turn * (calm ? 1 : 1 - Math.exp(-dt * 10));
      const burst = grab * Math.max(0, Math.sin(p * 1.300)) ** 2, tug = Math.sin(p * 17) * burst, x = mix(CELL.x, 0, s), z = mix(CELL.y, CELL.front, s) - .500 * burst + .350 * tug, m = chain(at(x, 0, z), ry(q.yaw)), step = s * 14, run = Math.sin(step) * go, sob = Math.sin(p * 7) * (.500 + .500 * Math.sin(p * .900)), rub = Math.sin(p * 5); q.sh = [x, z]; q.pull = tug * .220;
      const sit = 1 - rise, y = -9.900 * sit + sob * .180 * sit - .600 * Math.abs(run), torso = mix(4 + 12 * go + 2.500 * burst - tug, 20 + sob * 1.200, sit), head = [mix(2 + nod * .800 + 5 * sob * grab * .5, 20 + sob * 2.500, sit), mix(look * .700 + 9 * Math.sin(p * 1.100) * grab, 6 * Math.sin(p * .8), sit)];
      const hold = i => inv(m, [i * 10.500 + q.pull, 20 + i * .700, CELL.z + 2.300]), free = i => [i * 6.500, 12.600 + y, 1.300 - 5.500 * i * run], wipe = i => [i * (2.500 + .300 * rub), 14 + rub * i * .700, 11.300];
      man(n, m, { y, torso, head, rh: lerp(lerp(free(-1), wipe(-1), sit), hold(-1), grab), lh: lerp(lerp(free(1), wipe(1), sit), hold(1), grab), rl: mix(38 * run - 3, -132, sit), ll: mix(-38 * run + 3, -128, sit), rk: mix(8 + 40 * Math.max(0, Math.cos(step)) * go, 132, sit), lk: mix(8 + 40 * Math.max(0, -Math.cos(step)) * go, 128, sit), open: 5 * sit });
      const eye = chain(m, at(0, 12 + y, 0), rx(torso), at(0, 12, 0), ry(head[1]), rx(head[0] - torso * .6)); // lacrime: scendono dagli occhi fino a terra
      for (let i = 0; i < 10; i++) { const k = (p * .750 + i / 10) % 1, e = i & 1 ? 1 : -1, a = spot(eye, e * (2.300 + 1.600 * k), 2.800, 4.900 + 1.800 * k), g = a[1] - 26 * k * k - 1.500 * k; if (g > .400) box(at(a[0], g, a[2]), .850, 1.300, .850, "#7FD4FF"); else { const v = Math.min(1, (.400 - g) / 8); puff(at(a[0] + e * v * 2, .600 + 2.500 * v * (1 - v), a[2]), .800, "#A9E4FF", .9 * (1 - v)); } }
      stain(CELL.x + 4, 1.100, CELL.y + 9, 15, 9, "#62CDF5", .550 * sit + .200); stain(0, .300, CELL.front + 5, 15, 7, "#62CDF5", .600 * grab);
    }
  };
  let sets = {}; // sfondi già caricati sulla scheda grafica, per indice di chi è in scena
  const setOf = i => { // si prepara la prima volta che apri quella persona, e di nuovo se cambia il tema
    const k = SETS[staff[i].azione]; if (!k) return null; if (sets[i]) return sets[i];
    const main = solid; solid = list(90000); k.fermi(isDark()); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, solid.d.subarray(0, solid.n), gl.STATIC_DRAW); sets[i] = { b, n: solid.n / 10, vivo: k.vivo }; solid = main; return sets[i];
  };

  // Da solo, o senza un'azione nella scena: in piedi, respira, sposta il peso. Quando passi sopra saluta e poi fa la sua azione, finché resti lì
  const stand = (n, m, q, look, nod, does) => {
    const { a, p } = q, s = Math.sin(p * 1.100), b = Math.sin(p * 1.700), t0 = q.h - 1.350, go = does && t0 > 0 ? a * ramp(t0, 0, .350) : 0, hi = a * (1 - ramp(q.h, 1.050, 1.450) * (does ? 1 : 0)), T = GIRO[staff[n].azione], X = go > .010 ? does(m, t0 % T, go) : null;
    const wave = [-11 + 2.500 * Math.sin(p * 9), 30, 2]; // le mani passano davanti al corpo, mai dentro
    const P = { y: 0, torso: b * .600, turn: s * 2.500, head: [nod + b * .800, look - s * 2], rh: arc([-6.500, 12.300 + b * .250, 1 + s * .400], wave, hi), lh: [6.500, 12.300 - b * .250, 1 - s * .400], rl: -2 - s, ll: 2 + s, rk: 2, lk: 2 };
    if (X) for (const k of ["y", "torso", "turn", "rl", "ll", "rk", "lk"]) P[k] = mix(P[k], X[k] || 0, go); if (X) { P.rh = arc(P.rh, X.rh, go); P.lh = arc(P.lh, X.lh, go); P.head = lerp(P.head, [X.head[0] + nod * .4, X.head[1] + look * .4], go); }
    const hands = man(n, X ? X.m : m, P); if (X) X.poi(hands, X.m); else q.sh = null; q.go = go; q.t = t0 > 0 && does ? t0 % T : 0;
  };
  const SPARE = [[-30, 0, 14, 10], [-34, 0, -14, 6], [64, 0, -18, -10], [-100, 0, 14, 20], [100, 0, 16, -20]];

  /* Disegno */
  let skins = [], gl = null, prog, U, buf, mode = -1, hot = -1, seen = false, raf = 0, last = 0, spin = 0, still = null, sharp = 1, lazy = .012, woke = 0, cuts = 0, VP = null, size = [1, 1], ready = false;
  const men = staff.map((s, i) => ({ a: 0, p: i * 1.700, h: 0, act: null, place: null, at: null })), aim = [0, 0, 0], view = [0, 0, 0], used = new Set(); let spare = 0;
  staff.forEach((s, i) => { const k = s.azione, me = men[i]; if (ACTS[k] && !used.has(k)) { used.add(k); me.act = ACTS[k]; me.place = me.act.posto; } else me.place = SPARE[spare++ % SPARE.length]; me.at = me.place.slice(0, 3); });
  let from3;
  const stand0 = q => chain(at(...q.place.slice(0, 3)), ry(q.place[3]));
  const furnish = () => { // isola e mobili non cambiano mai: caricati una volta sola sulla scheda grafica, e di nuovo se cambia il tema
    const main = solid; solid = fixed; fixed.n = 0; room(); men.forEach(q => q.act && q.act.fermi(stand0(q))); solid = main; Object.values(sets).forEach(q => gl.deleteBuffer(q.b)); sets = {}; still ||= gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, still); gl.bufferData(gl.ARRAY_BUFFER, fixed.d.subarray(0, fixed.n), gl.STATIC_DRAW);
  };
  function setup() {
    gl = cv.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return false;
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; }; prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec3 p;attribute vec2 t;attribute vec4 c;attribute float k;uniform mat4 m;varying vec2 v;varying vec4 q;varying float w;void main(){v=t;q=c;w=k;gl_Position=m*vec4(p,1.);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, (gl.getExtension("OES_standard_derivatives") ? "#extension GL_OES_standard_derivatives : enable\n#define FINE\n" : "") + `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;varying vec4 q;varying float w;uniform sampler2D s;uniform vec2 z;uniform float base;
void main(){vec4 o=q;
if(w<.5){float a=floor(q.a+.5),h=floor(a/16.);vec4 x=texture2D(s,(floor(q.gb+.5)+clamp(v,.004,.996)*vec2(a-h*16.,h))/z);if(base>.5)x.a=1.;if(x.a<.04)discard;o=vec4(x.rgb*q.r,x.a);}
else if(w<1.5){vec2 g=floor(v+.01);float n=fract(sin(dot(g,vec2(12.9,78.2)))*437.5)-.5,e=.6;
#ifdef FINE
vec2 f=fwidth(v);e=1.-smoothstep(.22,.6,max(f.x,f.y));
#endif
o.rgb*=1.+.1*n*e;}
else if(w<2.5)o.a*=smoothstep(1.,.35,length(v*2.-1.));
gl_FragColor=vec4(o.rgb*o.a,o.a);}`));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false; gl.useProgram(prog);
    U = Object.fromEntries(["m", "s", "z", "base"].map(n => [n, gl.getUniformLocation(prog, n)])); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const spots = [["p", 3, 0], ["t", 2, 12], ["c", 4, 20], ["k", 1, 36]].map(([n, c, o]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); return [l, c, o]; }); from3 = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); spots.forEach(([l, c, o]) => gl.vertexAttribPointer(l, c, gl.FLOAT, false, 40, o)); };
    still = null; sets = {}; furnish();
    const all = document.createElement("canvas"), g = all.getContext("2d"); all.width = 64 * skins.length; all.height = 64; skins.forEach((k, i) => g.drawImage(k.c, i * 64, 0));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, all);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.uniform2f(U.z, all.width, 64); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); return true;
  }
  function camera() { // sempre di fronte e ferma: si muovono solo i personaggi
    const all = mode < 0, asp = size[0] / size[1], f = 1 / Math.tan(13 * R), W = all ? 262 : 30, low = !all && size[0] < 520, H = all ? 100 : low ? 64 : 44, D = Math.max(H / 2 * f, W / 2 * f / asp) + (all ? 4 : 8), n = D * .3, z = D * 4;
    const [a, b, c, d, e, g, h, i, j, k, l, o] = chain(at(0, 0, -D), rx(all ? 13 : 6), at(0, all ? -15 + (calm ? 0 : Math.sin((view[3] || 0) * .800) * .900) : low ? -6 : -16.500, 0)), V = [a, b, c, 0, d, e, g, 0, h, i, j, 0, k, l, o, 1], P = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0], r = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = P[i] * V[c * 4] + P[4 + i] * V[c * 4 + 1] + P[8 + i] * V[c * 4 + 2] + P[12 + i] * V[c * 4 + 3];
    return r;
  }
  const onScreen = (x, y, z) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * .5 + .5) * size[0], (.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * .5) * size[1], w]; };
  const zone = i => { // rettangolo sullo schermo occupato da un personaggio
    const X = [], Y = []; let w = 0; for (const [x, y, z] of mode < 0 ? [men[i].at] : (AREA[staff[i].azione] || [[0, 0]]).map(([a, b]) => [a, 0, b])) for (const a of [-10, 10]) for (const b of [0, 31]) for (const c of [-8, 8]) { const q = onScreen(x + a, y + b, z + c); X.push(q[0]); Y.push(q[1]); w += q[2]; }
    return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), w];
  };
  const hit = e => { if (!ready) return -1; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const pad = e.pointerType === "touch" && mode < 0 ? 24 : 0; let best = -1, near = 1e9; /* col dito serve un po' di margine */ (mode < 0 ? staff.map((_, i) => i) : [mode]).forEach(i => { const q = zone(i); if (x > q[0] - pad && x < q[2] + pad && y > q[1] && y < q[3] && (pad ? Math.abs(x - (q[0] + q[2]) / 2) : q[4]) < near) { near = pad ? Math.abs(x - (q[0] + q[2]) / 2) : q[4]; best = i; } }); return best; };
  function draw(now) {
    raf = 0; if (!calm && slim && now - last < 14 && now > last) return go(); // su telefono al massimo 60 volte al secondo, per la batteria
    const dt = calm ? 0 : Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (dt && now - woke > 1200) { lazy += (dt - lazy) * .03; if (lazy > .026 && sharp > .7) { sharp *= .85; lazy = .012; woke = now; cuts++; } else if (lazy < .018 && sharp < 1 && cuts < 3 && now - woke > 8000) { sharp = Math.min(1, sharp / .85); woke = now; } } // computer lento: meno pixel, e tornano quando si riprende
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(w < 520 ? 2.500 : 2, devicePixelRatio || 1) * sharp; if (!w) return; size = [w, h]; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const ease = s => calm ? 1 : 1 - Math.exp(-dt * s); aim.forEach((v, i) => view[i] += (v - view[i]) * ease(from ? 24 : 7)); spin += (0 - spin) * ease(5);
    S += dt * (1 + .400 * Math.max(0, ...men.map((q, i) => q.act === ACTS.server || q.act === ACTS.pulizie ? q.a : 0)));
    solid.n = over.n = fx.n = 0; if (mode < 0) air(view[3] || 0); if (mode < 0) LIGHTS.forEach(([x, y, z], i) => { puff(at(x, y, z), 1.700, ["#FFD36B", "#E8505B", "#62CDF5", "#7CF08A"][i % 4], .550 + .450 * Math.sin(view[3] * 2 + i * 1.900)); }); view[3] = (view[3] || 0) + dt; const set = mode >= 0 && setOf(mode); 
    men.forEach((q, i) => {
      if (mode >= 0 && i !== mode) return; const on = hot === i ? 1 : 0; q.a += (on - q.a) * ease(5); const act = mode < 0 && q.act, [slow, fast] = act ? act.ritmo : [1, 1]; q.p += dt * mix(slow, fast, q.a); q.h = q.a < .020 ? 0 : q.h + dt;
      const look = view[0] * 30, nod = view[1] * 12; if (act) return act.fai(i, stand0(q), q.a, q.p, look - q.place[3] * .5, nod); const own = mode >= 0 && OWN[staff[i].azione]; if (own) return own(i, q, look, nod, dt, on);
      const m = mode < 0 ? stand0(q) : ry(view[2] + view[0] * 22 + spin); if (mode < 0) shade(m, 20, 20); stand(i, m, q, look, nod, mode >= 0 && !from?.far && DO[staff[i].azione]);
    });
    if (mode >= 0) { const q = men[mode], [x, z] = q.sh || [0, 0]; stain(x, .150, z, 24, 20, "#10203A", .45); if (set) set.vivo(view[3], q); }
    VP = camera(); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.m, false, VP); gl.uniform1f(U.base, 1);
    if (mode < 0 || set) { from3(set ? set.b : still); gl.drawArrays(gl.TRIANGLES, 0, set ? set.n : fixed.n / 10); } from3(buf);
    [[solid, 1, true], [over, 0, true], [fx, 0, false]].forEach(([v, b, keep]) => { if (!v.n) return; gl.depthMask(keep); gl.uniform1f(U.base, b); gl.bufferData(gl.ARRAY_BUFFER, v.d.subarray(0, v.n), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, v.n / 10); });
    if (mode < 0 && hot >= 0) { const q = zone(hot); nameTag.style.transform = `translate(${((q[0] + q[2]) / 2).toFixed(1)}px,${Math.max(34, q[1] - 6).toFixed(1)}px) translate(-50%,-100%)`; }
    if (seen && !calm) go();
  }
  function go() { if (ready && gl && !raf) raf = requestAnimationFrame(draw); }
  function flat() { // senza WebGL: figure ferme, viste di fronte
    const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; cv.width = w * 2; cv.height = h * 2; size = [w, h]; const g = cv.getContext("2d"), who = mode < 0 ? staff.map((_, i) => i) : [mode], u = Math.min(cv.width / (who.length * 20), cv.height / 44); if (!g) return; g.imageSmoothingEnabled = false;
    who.forEach((i, k) => { const { c } = skins[i], a = 4, X = cv.width * (k + .5) / who.length, Y = cv.height / 2 - 16 * u, p = (sx, sy, pw, ph, x, y, o = 0) => g.drawImage(c, sx, sy, pw, ph, X + (x - o) * u, Y + (y - o) * u, (pw + o * 2) * u, (ph + o * 2) * u);
      [[4, 20, 4, 12, -4, 20, 4, 36], [20, 52, 4, 12, 0, 20, 4, 52], [20, 20, 8, 12, -4, 8, 20, 36], [44, 20, a, 12, -4 - a, 8, 44, 36], [36, 52, a, 12, 4, 8, 52, 52], [8, 8, 8, 8, -4, 0, 40, 8]].forEach(([sx, sy, pw, ph, x, y, ox, oy]) => { p(sx, sy, pw, ph, x, y); p(ox, oy, pw, ph, x, y, .3); }); });
  }
  new MutationObserver(() => { if (ready && gl) { furnish(); show(); } }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  const show = () => gl ? go() : ready && flat();

  /* Scelta, passaggio del mouse, descrizione */
  const names = $("#names"), warm = [-1, -1e9], setHot = i => { if (i === hot) return; if (hot >= 0) { warm[0] = hot; warm[1] = performance.now(); } hot = i; cv.style.cursor = i >= 0 ? "pointer" : ""; nameTag.hidden = mode >= 0 || i < 0 || !gl || !card.hidden; if (i >= 0) nameTag.textContent = staff[i].nick; if (calm) show(); };
  const tell = i => { // descrizione in sovrimpressione: sopra la testa di chi hai cliccato, o accanto alla skin vista da vicino
    card.hidden = i < 0; if (i < 0) return; const s = staff[i], b = $(".btn", card), stage = card.parentNode; $("h3", card).textContent = s.nick; $(".status", card).textContent = s.ruolo; $("p", card).textContent = s.bio; b.hidden = mode >= 0; b.onclick = () => pick(i);
    const all = mode < 0 && gl && VP, q = all ? zone(i) : 0, x = all ? (q[0] + q[2]) / 2 : 0, L = Math.max(12, Math.min(stage.clientWidth - card.offsetWidth - 12, x - card.offsetWidth / 2)); card.classList.toggle("near", mode >= 0); card.style.left = mode < 0 ? `${all ? L : 12}px` : ""; card.style.setProperty("--tip", `${Math.max(24, Math.min(card.offsetWidth - 24, x - L))}px`); card.classList.toggle("beak", !!all); const low = all && size[0] < 700; card.style.top = low ? "auto" : ""; card.style.bottom = low ? `${stage.clientHeight - q[1] + 10}px` : ""; /* sul telefono sta sopra la testa, senza coprire la scena */ nameTag.hidden = true;
    card.style.animation = "none"; card.offsetWidth; card.style.animation = "";
  };
  const pick = n => {
    if (n === mode && names.dataset.on) return; mode = n; if (n >= 0) Object.assign(men[n], { u: 0, yaw: undefined, sh: null, go: 0, a: 0, h: 0 }); names.dataset.on = "1"; $$("button", names).forEach((b, i) => b.setAttribute("aria-pressed", i - 1 === n)); setHot(-1); tell(n);
    cv.setAttribute("aria-label", n < 0 ? `Lo staff al completo: ${staff.map(s => s.nick).join(", ")}` : `Skin di ${staff[n].nick}`); aim[2] = view[2] = -20; spin = calm || n < 0 ? 0 : -180; podium.classList.toggle("all", n < 0); show();
  };
  const incline = (li, b) => { // il tasto si inclina verso il mouse e le scritte si spostano appena; si misura la casella, che resta ferma
    const move = smooth(2, 14, ([x, y], still) => {
      const off = still && !x && !y, n = v => v.toFixed(2);
      b.style.transform = off ? "" : `perspective(700px) rotateX(${n(-y * 7)}deg) rotateY(${n(x * Math.min(6, 1800 / b.offsetWidth))}deg)`;
      [...b.children].forEach((q, i) => q.style.transform = off ? "" : `translate(${n(x * (2 + i))}px,${n(y * (1 + i * .5))}px)`);
    }), rest = () => move([0, 0], 10), lim = v => Math.max(-1, Math.min(1, v));
    li.onpointermove = li.onpointerdown = e => { const r = li.getBoundingClientRect(); move([lim((e.clientX - r.left) / r.width * 2 - 1), lim((e.clientY - r.top) / r.height * 2 - 1)]); };
    li.onpointerleave = li.onpointercancel = rest; li.onpointerup = e => { if (e.pointerType === "touch") rest(); };
  };
  [{ nick: "Staff", ruolo: "Tutti insieme" }, ...staff].forEach((s, k) => {
    const b = el("button"), i = k - 1; b.type = "button"; b.append(el("b", "", s.nick), el("span", "status", s.ruolo)); b.onclick = () => { pick(i); if (innerWidth <= 860) requestAnimationFrame(() => podium.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" })); }; names.append(inLi(b)); if (!calm) incline(b.parentNode, b);
    if (i >= 0) { b.onpointerenter = e => { if (mode < 0 && e.pointerType === "mouse") setHot(i); }; b.onpointerleave = () => { if (mode < 0) setHot(-1); }; }
  });
  let from = null, later = 0;
  cv.onpointerdown = e => { from = { x: e.clientX, y: e.clientY, t: aim[2], far: false }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!from) return e.pointerType === "mouse" ? setHot(hit(e)) : undefined; if (Math.abs(e.clientX - from.x) > 5) from.far = true; if (from.far && mode >= 0) { aim[2] = from.t + (e.clientX - from.x) * .5; if (calm) show(); } };
  cv.onpointerup = e => { const click = from && !from.far; from = null; if (!click) return; let i = hit(e); if (i < 0 && e.pointerType === "mouse" && performance.now() - warm[1] < 1300) i = warm[0]; if (mode < 0) { setHot(i); tell(i); } else if (i >= 0) { setHot(i); if (e.pointerType !== "mouse") clearTimeout(later), later = setTimeout(() => setHot(-1), 1500 + 1000 * (GIRO[staff[i].azione] || 1)); } };
  cv.onpointercancel = () => { from = null; }; cv.onpointerleave = e => { if (!from && e.pointerType === "mouse") setHot(-1); }; // col dito resta finché dura l'azione
  addEventListener("keydown", e => { if (e.key === "Escape" && !card.hidden && !$("dialog[open]")) $("#bio-x").click(); });
  $("#bio-x").onclick = () => { if (mode >= 0) return pick(-1); tell(-1); setHot(-1); show(); };
  if (!calm) addEventListener("pointermove", e => { // chi è in scena guarda verso il mouse
    if (from || !seen || e.pointerType === "touch") return; const r = podium.getBoundingClientRect(), lim = v => Math.max(-1, Math.min(1, v)); aim[0] = lim((e.clientX - r.left - r.width / 2) / 700); aim[1] = lim((e.clientY - r.top - r.height / 2) / 450);
  }, { passive: true });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; last = woke = performance.now(); if (seen) show(); }).observe(podium); new ResizeObserver(show).observe(podium);
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); ready = false; }); cv.addEventListener("webglcontextrestored", () => { ready = setup(); show(); });
  if (!staff.length) sect.hidden = true;
  else Promise.all(staff.map(load)).then(s => { skins = s; if (!setup()) { gl = null; } ready = true; pick(-1); });
}

