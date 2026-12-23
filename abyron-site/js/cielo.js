"use strict";
/* ---------- Scritta ABYRON: lettere di metallo scolpito ----------
   Un buco nero segue il mouse sulla scritta: tenendo premuto le lettere si allungano in filamenti e ci cadono
   dentro a spirale; lasciando, la scritta si srotola da quel punto e si ricompone.
   La deformazione gira sulla scheda grafica (WebGL); senza WebGL la scritta resta ferma.
   L'apertura è lo stesso gesto, al centro e da solo (un clic o un tasto la salta). */
(() => {
  const hyp = (a, b) => Math.sqrt(a * a + b * b); // molto più rapida di Math.hypot
  const hero = $("#abyss"), box = $("#mark"), cv = $("#sky"), ctx = cv.getContext("2d"), slab = $("#ice"), ink2 = slab.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  // Scritta: immagine già curvata e schiarita per il cielo scuro (originale dato da Roberto)
  const word = new Image(); word.src = "img/scritta-abyron.webp";
  const W = 660;                                        // larghezza della scritta; il centro è a y = 50
  const HOLD = 1100;                                    // apertura: quanto resta il buco nero prima di rilasciare
  let seed = 77; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  // Buco nero: disco luminoso viola e blu come nel logo, disegnato una volta e poi solo ruotato
  const disc = el("canvas"); disc.width = disc.height = 640;
  { const d = disc.getContext("2d"); d.translate(320, 320);
    const g = d.createRadialGradient(0, 0, 150, 0, 0, 318);
    g.addColorStop(0, "rgba(226,200,255,.95)"); g.addColorStop(.22, "rgba(150,100,225,.8)"); g.addColorStop(.55, "rgba(84,66,178,.45)"); g.addColorStop(1, "rgba(30,30,100,0)");
    d.fillStyle = g; d.beginPath(); d.arc(0, 0, 320, 0, 7); d.fill();
    for (let n = 0; n < 110; n++) {
      const q = rnd() ** 1.3, R0 = 172 + q * 118, len = .8 + rnd() * 1.6, st = rnd() * 7, c = q < .14 ? "246,238,255" : ["206,130,232", "150,112,232", "96,110,205"][Math.min(2, q * 3.2 | 0)];
      for (let p = 0; p < 40; p++) {
        const f = p / 40, s = Math.sin(f * Math.PI);
        d.strokeStyle = `rgba(${c},${(s * .6).toFixed(3)})`; d.lineWidth = (2 + (1 - q) * 6) * s + .4;
        d.beginPath(); d.arc(0, 0, Math.min(316, R0 + f * (12 + q * 50)), st + f * len, st + (f + 1.15 / 40) * len); d.stroke();
      }
    }
  }

  // Rete elastica stesa sulla scritta: ogni nodo ha posizione e velocità, le lettere seguono i nodi
  const GAP = 5, X0 = -10, Y0 = -46, NX = Math.ceil((W + 20) / GAP) + 1, NY = Math.ceil(192 / GAP) + 1, N = NX * NY;
  const hx = new Float32Array(N), hy = new Float32Array(N), px = new Float32Array(N), py = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  const eaten = new Uint8Array(N), ink = new Uint8Array(N), wait = new Float32Array(N), mesh = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { px[i] = hx[i] = X0 + i % NX * GAP; py[i] = hy[i] = Y0 + (i / NX | 0) * GAP; }

  const glc = el("canvas", "warp"); glc.setAttribute("aria-hidden", "true");
  const gl = glc.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  let ok = !!gl, warp, tex;
  const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
  // Rete: dove la materia è tirata si apre in fili, vicino al buco nero si scalda
  const WARP = [`attribute vec2 home;attribute vec4 st;uniform vec2 O,V,TO,TV;uniform float S,TS;varying vec2 uv,q;varying float pull,heat;
    void main(){vec2 p=O+st.xy*S;gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0,1);uv=(TO+home*TS)/TV;q=home;pull=st.z;heat=st.w;}`,
    `precision highp float;varying vec2 uv,q;varying float pull,heat;uniform sampler2D T;${NOISE}
    void main(){vec4 c=texture2D(T,uv);float k=smoothstep(1.2,13.,pull),n=noise(q*.55)*.6+noise(q*1.5+7.)*.4;
      float a=(1.-smoothstep(n-.12,n+.12,sqrt(k)*1.16-.12))*(1.-smoothstep(10.,18.,pull));
      c.rgb=mix(c.rgb,vec3(.78,.62,1.)*c.a,heat*.65)+c.rgb*k*.35;gl_FragColor=c*a;}`];
  function program(src) {
    const p = gl.createProgram();
    [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach((k, i) => { const s = gl.createShader(k); gl.shaderSource(s, src[i]); gl.compileShader(s); gl.attachShader(p, s); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { ok = false; return null; }
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u, at: n => gl.getAttribLocation(p, n) };
  }
  const buffer = (data, kind = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; };
  const feed = (prog, name, buf, size) => { const a = prog.at(name); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, size, gl.FLOAT, false, 0, 0); };
  let bHome, bMesh, bIndex, count = 0;
  if (ok) {
    warp = program(WARP);
    const home = new Float32Array(N * 2), idx = []; for (let i = 0; i < N; i++) { home[i * 2] = hx[i]; home[i * 2 + 1] = hy[i]; }
    for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx.push(a, b, c, b, d, c); }
    count = idx.length; bHome = buffer(home); bIndex = buffer(new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER); bMesh = buffer(mesh); tex = gl.createTexture();
    glc.addEventListener("webglcontextlost", () => { ok = false; done = true; root.classList.remove("intro"); reset(); still(); });
  }

  let U = 0, cx = 0, cy = 0, dpr = 1, start = 0, last = 0, spin = 0, done = false, raf = 0, seen = true;
  const art = el("canvas"); let M = 1, dirty = null, artY = 0; // artY: da che altezza parte la trama, che copre solo la fascia delle lettere
  const hole = { x: W / 2, y: 50, tx: W / 2, ty: 50, pull: 0, r: 0, over: false, down: false };
  const PX = x => cx + (x - W / 2) * U, PY = y => cy + (y - 50) * U;

  function paint() {
    const h = W * word.naturalHeight / (word.naturalWidth || 1); artY = Math.max(0, Math.floor(PY(50 - h / 2)) - 6); art.width = slab.width; art.height = Math.max(1, Math.min(slab.height - artY, Math.ceil(h * U) + 12)); const g = art.getContext("2d");
    g.imageSmoothingQuality = "high"; if (word.naturalWidth) g.drawImage(word, PX(0), PY(50 - h / 2) - artY, W * U, h * U);
  }

  // Carica la scritta sulla scheda grafica, e segna i nodi che cadono sulle lettere
  function load() {
    if (!ok) return;
    const k = .25, m = el("canvas"); m.width = art.width * k | 0; m.height = art.height * k | 0;
    const g = m.getContext("2d", { willReadFrequently: true }); g.drawImage(art, 0, 0, m.width, m.height);
    const A = g.getImageData(0, 0, m.width, m.height).data, full = (x, y) => (A[((Math.floor((PY(y) - artY) * k)) * m.width + (PX(x) * k | 0)) * 4 + 3] || 0) > 24;
    for (let i = 0; i < N; i++) ink[i] = full(hx[i], hy[i]) ? 1 : 0;
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  }
  function measure() {
    const h = hero.getBoundingClientRect(), b = box.getBoundingClientRect(); if (!b.width) return false;
    dpr = Math.min(devicePixelRatio || 1, 2);
    slab.width = Math.round(h.width * dpr); slab.height = Math.round(h.height * dpr);
    M = Math.min(1, 1.25 / dpr); cv.width = Math.round(slab.width * M); cv.height = Math.round(slab.height * M); dirty = null;
    U = b.width / W * dpr; cx = (b.left - h.left - hero.clientLeft + b.width / 2) * dpr; cy = (b.top - h.top - hero.clientTop + b.height / 2) * dpr;
    paint(); load(); still(); return true;
  }

  // Mostra la tela WebGL al posto della scritta ferma, solo mentre qualcosa si muove
  let bending = false;
  function stage(on) { if (bending !== on) { bending = on; on ? slab.after(glc) : glc.remove(); slab.style.opacity = on ? 0 : 1; } }
  function uniforms(q, w, h, ox, oy, sc) {
    if (glc.width !== w || glc.height !== h) { glc.width = w; glc.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(q.p); gl.uniform2f(q.u.O, ox, oy); gl.uniform2f(q.u.V, w, h); gl.uniform1f(q.u.S, sc); gl.uniform2f(q.u.TO, PX(0), PY(0) - artY); gl.uniform1f(q.u.TS, U); gl.uniform2f(q.u.TV, art.width, art.height);
  }
  function drawWarp() {
    stage(true); const k = Math.min(1, 1.5 / dpr); uniforms(warp, Math.round(slab.width * k), Math.round(slab.height * k), PX(0) * k, PY(0) * k, U * k);
    for (let i = 0; i < N; i++) { // quanto è tirato ogni nodo rispetto ai vicini
      const c = i % NX; let m = 1;
      if (c) m = Math.max(m, hyp(px[i] - px[i - 1], py[i] - py[i - 1]) / GAP); if (c < NX - 1) m = Math.max(m, hyp(px[i] - px[i + 1], py[i] - py[i + 1]) / GAP);
      if (i >= NX) m = Math.max(m, hyp(px[i] - px[i - NX], py[i] - py[i - NX]) / GAP); if (i < N - NX) m = Math.max(m, hyp(px[i] - px[i + NX], py[i] - py[i + NX]) / GAP);
      const moved = Math.min(1, hyp(px[i] - hx[i], py[i] - hy[i]) / 12), k = i * 4;
      mesh[k] = px[i]; mesh[k + 1] = py[i]; mesh[k + 2] = m; mesh[k + 3] = moved * clamp(1.25 - hyp(px[i] - hole.x, py[i] - hole.y) / (hole.r * 1.9 + 1));
    }
    feed(warp, "home", bHome, 2); gl.bindBuffer(gl.ARRAY_BUFFER, bMesh); gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.DYNAMIC_DRAW); feed(warp, "st", bMesh, 4);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIndex); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  function drawHole(x, y, R) {
    if (R < .5) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.drawImage(disc, -R, -R, R * 2, R * 2);
    ctx.fillStyle = "#050208"; ctx.beginPath(); ctx.arc(0, 0, R * .54, 0, 7); ctx.fill(); ctx.restore();
  }
  const wipe = () => { if (dirty) ctx.clearRect(...dirty); dirty = null; };
  function still() { wipe(); stage(false); ink2.clearRect(0, 0, slab.width, slab.height); ink2.drawImage(art, 0, artY); if (!done && !calm.matches && ok) slab.style.opacity = 0; }
  const reset = () => { px.set(hx); py.set(hy); vx.fill(0); vy.fill(0); eaten.fill(0); hole.r = 0; };
  const begin = () => { done = true; root.classList.remove("intro"); ["pointerdown", "keydown"].forEach(e => removeEventListener(e, finish)); };
  function finish() { if (done) return; begin(); hole.down = false; reset(); still(); } // apertura saltata

  // Rilascio: la materia esce dal punto in cui si trova il buco nero. Se c'è dentro tutta la scritta, si srotola più lentamente
  let slow = 1;
  function release() {
    hole.down = false; let all = 0, inside = 0, far = 1;
    for (let i = 0; i < N; i++) { if (ink[i]) { all++; inside += eaten[i]; } far = Math.max(far, hyp(hx[i] - hole.x, hy[i] - hole.y)); }
    const whole = inside >= all * .95; slow = whole ? .62 : 1;
    for (let i = 0; i < N; i++) wait[i] = hyp(hx[i] - hole.x, hy[i] - hole.y) / far * (whole ? .45 : .3); // prima le lettere vicine
  }

  /* --- buco nero sotto il mouse --- */
  function play(dt) {
    const css = U / dpr, size = Math.max(17, 24 / css), reach = Math.max(105, 78 / css), h = hole;
    const want = h.down ? size * 1.7 : h.over ? size : 0;
    h.r += (want - h.r) * (1 - Math.exp(-dt * 11)); if (!want && h.r < .4) h.r = 0;
    const near = 1 - Math.exp(-dt * 20); h.x += (h.tx - h.x) * near; h.y += (h.ty - h.y) * near; // segue il mouse con dolcezza
    h.pull = h.down ? h.pull + (1 - h.pull) * (1 - Math.exp(-dt * 3.2)) : 0;                       // la forza cresce: prima cedono le schegge vicine
    const grip = reach * (.25 + .75 * h.pull), glide = 1 - Math.exp(-dt * 9);
    spin -= dt * (2.2 + 5 * h.pull); const busy = want > 0 || h.r > 0;
    let away = false;
    for (let i = 0; i < N; i++) {
      const dx = h.x - px[i], dy = h.y - py[i], d = hyp(dx, dy) || 1;
      if (eaten[i]) {
        away = true; px[i] = h.x; py[i] = h.y; vx[i] = vy[i] = 0; if (h.down || (wait[i] -= dt) > 0) continue; eaten[i] = 0;
      }
      const ax = hx[i] - px[i], ay = hy[i] - py[i], off = Math.abs(ax) + Math.abs(ay) > .01, lim = off ? reach * 1.2 : grip;
      if (h.down && d < lim) { // cade a spirale: più è vicino, più accelera e ruota
        const n = 1 - d / lim, soft = n * n * (3 - 2 * n), fall = (12 + 420 * soft * soft + 60 * n) * (.35 + .65 * h.pull), turn = fall * (.45 + .45 * soft) * clamp(d / 40), hug = 1 - Math.exp(-dt * (10 + 30 * soft));
        vx[i] += ((dx * fall - dy * turn) / d - vx[i]) * hug; vy[i] += ((dy * fall + dx * turn) / d - vy[i]) * hug; px[i] += vx[i] * dt; py[i] += vy[i] * dt; away = true;
        if (d < Math.max(4, h.r * .3)) eaten[i] = 1;
      } else if (off || vx[i] || vy[i]) { // torna a casa srotolandosi
        const D = hyp(ax, ay), w = clamp(D / 60) * (slow < 1 ? .42 : .8);
        vx[i] += ((ax + ay * w) * 5.5 * slow - vx[i]) * glide; vy[i] += ((ay - ax * w) * 5.5 * slow - vy[i]) * glide; px[i] += vx[i] * dt; py[i] += vy[i] * dt; away = true;
        if (D < .12 && hyp(vx[i], vy[i]) < 2) { px[i] = hx[i]; py[i] = hy[i]; vx[i] = vy[i] = 0; }
      }
    }
    if (away) drawWarp(); else if (bending) still();
    wipe(); const R = h.r * U * M * (1 + Math.sin(last / 45) * .03 * h.pull), X = PX(h.x) * M, Y = PY(h.y) * M; drawHole(X, Y, R);
    if (R) dirty = [X - R - 2, Y - R - 2, R * 2 + 4, R * 2 + 4];
    return busy || away;
  }

  function frame(t) {
    raf = 0; if (!box.offsetWidth) { if (done) { reset(); still(); } return; } // si è passati a un'altra pagina
    if (!seen || !U) return; // U = 0: la scritta non è ancora pronta, riparte da sola appena misurata
    const dt = Math.max(0, Math.min(.033, (t - last) / 1000 || 0)); last = t;
    if (!done) { // apertura: la scritta è già tutta nel buco nero, fermo al centro
      if (!start) { start = t; Object.assign(hole, { x: W / 2, y: 50, tx: W / 2, ty: 50, down: true }); }
      eaten.fill(1); if (t - start > HOLD) { release(); begin(); }
    }
    if (!play(dt)) { cv.style.display = "none"; return wipe(); } // fermo: nessun ridisegno e tela del buco nero spenta
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { cv.style.display = ""; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const aim = e => { if (!done) return; const b = box.getBoundingClientRect(); hole.tx = (e.clientX - b.left) / b.width * W; hole.ty = 50 + (e.clientY - b.top - b.height / 2) / b.width * W; if (!hole.r) { hole.x = hole.tx; hole.y = hole.ty; } };
  const press = on => { on ? hole.down = true : release(); wake(); };
  box.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return; aim(e); hole.over = true; if (done) wake(); });
  box.addEventListener("pointermove", e => { aim(e); if (done && (hole.over || hole.down)) wake(); });
  box.addEventListener("pointerleave", () => { hole.over = false; if (!hole.down && done) wake(); });
  box.addEventListener("pointerdown", e => { if (e.button || !done || !ok) return; aim(e); box.setPointerCapture(e.pointerId); press(true); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => box.addEventListener(n, () => { if (hole.down) press(false); }));

  /* --- Sistema solare alieno in miniatura, in 3D e in movimento ---
     Sotto la scritta, mai davanti o dietro. I pianeti, fatti di cubetti, girano attorno al sole; trascinando si gira tutto il sistema */
  const mixer = n => { let q = n * 7919 % 2147483647 || 1; return () => (q = q * 16807 % 2147483647) / 2147483647; };
  const spot = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
  const soft3 = (x, y, z) => { // rumore morbido, per macchie e fasce
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), e = v => v * v * (3 - 2 * v), u = e(x - i), v = e(y - j), w = e(z - k), l = (a, b, t) => a + (b - a) * t;
    return l(l(l(spot(i, j, k), spot(i + 1, j, k), u), l(spot(i, j + 1, k), spot(i + 1, j + 1, k), u), v), l(l(spot(i, j, k + 1), spot(i + 1, j, k + 1), u), l(spot(i, j + 1, k + 1), spot(i + 1, j + 1, k + 1), u), v), w);
  };
  const rgb = q => [q >> 16, q >> 8 & 255, q & 255];
  // sfera di cubetti: paint riceve direzione e posizione e dà [colore, luce propria] oppure niente
  function ball(R, paint) { const out = [], n = Math.ceil(R); for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) { const d = Math.sqrt(x * x + y * y + z * z); if (d > R + .25) continue; const c = paint(x / (d || 1), y / (d || 1), z / (d || 1), x, y, z, d); if (c) out.push([x, y, z, rgb(c[0]), c[1] || 0]); } return out; }
  // cristalli o steli che spuntano dalla superficie
  const spikes = (out, R, dirs, len, col, tip) => dirs.forEach(([a, b], i) => { const c = Math.cos(b), d = [Math.cos(a) * c, Math.sin(b), Math.sin(a) * c], L = len + i % 3 * .9; for (let t = -1; t <= L; t += .7) out.push([...d.map(v => Math.round(v * (R + t))), rgb(t > L - 1 ? tip : col), t > L - 1 ? 1 : .25]); });
  const band = (v, list) => list[Math.max(0, Math.min(list.length - 1, v * list.length | 0))];
  const SUN = () => { const o = ball(8, (x, y, z, X, Y, Z, d) => { const v = soft3(X * .42 + 9, Y * .42, Z * .42) * .7 + spot(X, Y, Z) * .3; return [band(v * 1.25 - .1, [0x5B1BA8, 0x7A2BDC, 0x9A45F5, 0xB968FF, 0xD894FF, 0xF6D2FF]), 1]; });
    // sopra il sole c'è l'hub: l'arcata con il cristallo. Verso l'alto la y scende
    const put = (x0, x1, y0, y1, z, c, g = .35) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let k = -z; k <= z; k++) o.push([x, y, k, rgb(c), g]); };
    for (const s of [-1, 1]) { const a = s < 0 ? -6 : 4; put(a, a + 2, -7, -4, 1, 0xC2C4CC); put(a, a + 2, -8, -8, 1, 0x3A3346); put(a, a + 2, -9, -9, 1, 0xC2C4CC); const b = s < 0 ? -6 : 3; put(b, b + 3, -10, -10, 1, 0xA3A6B1); }
    put(-5, 5, -11, -11, 1, 0xC2C4CC); put(-3, 3, -12, -12, 1, 0xC2C4CC); put(-6, -5, -12, -12, 1, 0x3A3346); put(-5, -4, -13, -13, 1, 0x3A3346); put(3, 5, -13, -12, 1, 0x3A3346); put(2, 4, -14, -14, 1, 0x3A3346); put(1, 2, -15, -15, 1, 0x3A3346);
    put(-1, 0, -13, -13, 1, 0x3A3346); put(-1, 0, -16, -14, 1, 0xF07BFF, 1); put(-1, 0, -17, -17, 0, 0x3A3346); put(-1, -1, -19, -18, 0, 0xF07BFF, 1); return o; };
  const WORLDS = {
    // gigante a fasce con anello di blocchi
    giant: { R: 6, turn: [.5, -.42, -.36], list: () => { const o = ball(6, (x, y, z, X, Y, Z, d) => [band((y + 1) / 2 + (soft3(X * .4, Y * .9, Z * .4) - .5) * .3, [0x3B2A9E, 0x4D7BF0, 0x8FE0FF, 0x5A4FE0, 0xB57BFF, 0x6FC4FF, 0x4630B8, 0x8C5BF0])]); for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) { const d = hyp(x, z); if (d > 8 && d < 12 && spot(x, 3, z) > (d > 10.8 ? .4 : .1)) o.push([x, 0, z, rgb(d < 10 ? 0xE3B8FF : 0x9AD8FF), .3]); } return o; } },
    // faction: terra di guerra con il castello e le bandiere rosse
    faction: { R: 5, turn: [.7, -.5, .2], list: () => { const o = ball(5, (x, y, z, X, Y, Z, d) => { const v = soft3(X * .5 + 4, Y * .5, Z * .5); return v > .68 ? [0xFF7A3B, 1] : Y < 1 + v * 3 ? [band(v * 1.5, [0x5E7A3C, 0x7A9A4C, 0x8FAE58])] : [band(v * 1.6, [0x5A3A2A, 0x7A5238, 0x8F6446])]; }), S = 0x9AA0AE, D = 0x6C707E;
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const e = Math.max(Math.abs(a), Math.abs(b)) === 3, t = Math.abs(a) === 3 && Math.abs(b) === 3; if (!e) continue; for (let y = -4; y >= (t ? -9 : a + b & 1 ? -6 : -7); y--) if (!(b === 3 && !a && y > -6)) o.push([a, y, b, rgb(spot(a, y, b) > .4 ? S : D), 0]); if (t) { o.push([a, -10, b, rgb(0x7E5836), 0], [a, -11, b, rgb(0x7E5836), 0], [a + 1, -11, b, rgb(0xE8404B), .5]); } }
      for (let y = -5; y >= -10; y--) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) o.push([a, y, b, rgb(y < -9 ? 0xE8404B : S), y < -9 ? .4 : 0]); return o; } },
    // parkour: un nucleo scuro e le piattaforme che gli salgono attorno a spirale
    parkour: { R: 6, turn: [.35, -.3, .15], list: () => { const o = ball(3, (x, y, z, X, Y, Z) => [spot(X, Y, Z) > .8 ? 0xE08AFF : band(spot(Z, X, Y), [0x3A3150, 0x4A3F66, 0x5B4E7C]), spot(X, Y, Z) > .8 ? 1 : 0]); for (let k = 0; k < 15; k++) { const a = k * .82, X = Math.round(Math.cos(a) * 5.4), Z = Math.round(Math.sin(a) * 5.4), Y = Math.round(6 - k * .86); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) o.push([X + i, Y, Z + j, rgb(k % 5 === 4 ? 0xFFD36B : k % 2 ? 0xE85CFF : 0xF0EAD8), k % 5 === 4 ? .9 : k % 2 ? .9 : .25]); } return o; } },
    // build: cubo di prato con la casa a metà e i blocchi colorati ancora da posare
    build: { R: 5, turn: [.72, -.5, .1], list: () => { const o = [], n = 4, add = (x, y, z, c, g = 0) => o.push([x, y, z, rgb(c), g]); for (let x = -n; x <= n; x++) for (let y = -n + 1; y <= n; y++) for (let z = -n; z <= n; z++) { const q = [x, y, z].map(Math.abs).sort((a, b) => b - a); if (q[0] + q[1] > 7 || q[0] + q[1] + q[2] > 10 || x > 1 && z > 1 && y > 0) continue; const deep = y + n - 1 - (spot(x, 1, z) > .5 ? 1 : 0); add(x, y, z, deep < 1 ? spot(x, 5, z) > .5 ? 0x8ADB74 : 0x74C661 : deep > 4 ? band(spot(x, y, z), [0x7C8496, 0x8E99B3]) : band(spot(x, y, z), [0x80523A, 0x8F6045])); }
      for (let x = -3; x <= 1; x++) for (let z = -2; z <= 1; z++) for (let y = -4; y >= -6; y--) if ((x === -3 || x === 1 || z === -2 || z === 1) && !(x === -1 && z === 1 && y > -6) && !(x > -1 && y < -4 && z > -2)) add(x, y, z, y === -5 && (x + z) % 2 ? 0xBFE6FF : 0xE0BC90, .1); for (let x = -3; x < 0; x++) for (let z = -3; z <= 2; z++) add(x, -7, z, 0xD9534C, .1);
      [[4, -6, 2, 0xFFD36B], [3, -9, -2, 0x62CDF5], [6, 1, 3, 0xE8505B], [5, 4, 4, 0x8E99B3], [-6, -3, 3, 0xFF9A5B]].forEach(([x, y, z, c]) => { for (let i = 0; i < 8; i++) add(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2), c, .3); }); return o; } },
    // mondo di ghiaccio irto di cristalli
    ice: { R: 4, turn: [.4, -.5, -.2], list: () => { const o = ball(4, (x, y, z, X, Y, Z, d) => [band(soft3(X * .45, Y * .45, Z * .45 + 7), [0x4F8FE8, 0x86C8FF, 0xC9EEFF, 0xF2FBFF])]); spikes(o, 4, [[.4, -.8], [1.2, -.2], [2.2, -.6], [3, .2], [.2, .5], [1.7, .7], [2.6, 1], [5.6, -.3]], 1.8, 0x8FD9FF, 0xFFFFFF); return o; } },
  };
  // orbite: raggio e grandezza rispetto all'unità del sistema, durata di un giro e di una rotazione in secondi, punto di partenza, inclinazione dell'asse
  const PATHS = [["ice", .43, .042, 17, 9, 2.2, .3], ["build", .6, .062, 27, 14, 5.6, .35], ["faction", .86, .078, 41, 19, 3.6, -.3], ["parkour", 1.14, .088, 58, 13, .5, .25], ["giant", 1.44, .108, 80, 16, 5.9, .42]];
  const SUNR = .27; // raggio del sole
  const cosmos = (() => {
    const VERT = `attribute vec3 p,n;attribute vec4 c;attribute vec2 q;attribute vec4 o;attribute vec2 r;
      uniform mat3 V,B;uniform vec3 P;uniform vec2 O,S;uniform float U,K,T,M,X,Z;varying vec3 col,nor,rnd,pos;varying vec2 e;varying float glow;
      mat3 yaw(float a){float s=sin(a),c=cos(a);return mat3(c,0,-s,0,1,0,s,0,c);}
      void main(){vec3 a=p,m=n,w;e=q;col=c.rgb;glow=c.a;
        if(M<.5){a=B*(p*K);m=B*n;w=V*P;}                                      // corpo: sole, pianeta o luna
        else{float t=o.y+T*r.x;mat3 y=yaw(T*r.y+o.y*7.);a=V*(y*(p*o.w*Z));m=V*(y*n);float R=o.x>.42?.43+(o.x-.43)*X:o.x;w=V*vec3(cos(t)*R,o.z,sin(t)*R);} // sciame: asteroidi, scintille e tracce delle orbite
        rnd=M<.5?normalize(a+1e-5):m;vec3 h=w+a;pos=w;float f=4.6/(4.6-h.z);
        gl_Position=vec4((O+h.xy*f*U)/S*vec2(2,-2)+vec2(-1,1),-h.z/4.,1);nor=m;}`;
    const FRAG = `precision highp float;varying vec3 col,nor,rnd,pos;varying vec2 e;varying float glow;uniform float T,A,E,J;
      void main(){vec3 L=normalize(normalize(-pos+1e-4)+vec3(-.25,-.35,.75));float d=dot(rnd*.55+nor*.45,L),k=max(glow>.95?.86+nor.z*.2:glow,.34+max(0.,d+.12)*.95);
        if(A>.5)k*=1.+.16*sin(T*1.3+col.g*19.+col.r*11.);                       // il sole ribolle
        float b=smoothstep(.8,.97,max(abs(e.x),abs(e.y)));vec3 t=(col*k+vec3(.06,.02,.13)*(1.-min(1.,k)))*(1.-b*.2*E);
        gl_FragColor=vec4(mix(dot(t,vec3(.3,.59,.11))*vec3(.6,.55,.86),t,J),1);}`; // J: quanto è acceso, da ombra (0) a colore pieno (1)
    const SIDE = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], CORNER = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    // facce esterne dei cubetti. x sono i dati in più dello sciame: orbita e velocità
    let all = new Float32Array(1 << 21), end = 0; // tutto in un solo blocco di dati
    function skin(list, size, x = [0, 0, 0, 0, 0, 0], only) {
      const key = (a, b, c) => (a + 64) * 16384 + (b + 64) * 128 + c + 64, full = new Set(list.map(v => key(v[0], v[1], v[2])));
      for (const [a, b, c, col, g] of list) for (const n of only || SIDE) {
        if (full.has(key(a + n[0], b + n[1], c + n[2]))) continue;
        if (end + 108 > all.length) { const big = new Float32Array(all.length * 2); big.set(all); all = big; }
        const grain = (.9 + spot(a, b, c) * .2) / 255, C0 = Math.min(1, col[0] * grain), C1 = Math.min(1, col[1] * grain), C2 = Math.min(1, col[2] * grain), u = [Math.abs(n[1]) + Math.abs(n[2]) ? 1 : 0, n[0] ? 1 : 0, 0], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
        for (const [s, t] of CORNER) {
          all[end] = (a + (n[0] + u[0] * s + v[0] * t) / 2) * size; all[end + 1] = (b + (n[1] + u[1] * s + v[1] * t) / 2) * size; all[end + 2] = (c + (n[2] + u[2] * s + v[2] * t) / 2) * size;
          all[end + 3] = n[0]; all[end + 4] = n[1]; all[end + 5] = n[2]; all[end + 6] = C0; all[end + 7] = C1; all[end + 8] = C2; all[end + 9] = g; all[end + 10] = s; all[end + 11] = t; for (let i = 0; i < 6; i++) all[end + 12 + i] = x[i]; end += 18;
        }
      }
    }
    const parts = {}; // [primo vertice, quanti]
    const add = (name, make) => { const a = end / 18; make(); parts[name] = [a, end / 18 - a]; };
    function pack() {
      const solo = (name, list, R) => add(name, () => skin(list, 1 / R));
      solo("sun", SUN(), 8.4); for (const n in WORLDS) solo(n, WORLDS[n].list(), WORLDS[n].R + .4);
      solo("moon", ball(3, (x, y, z, X, Y, Z) => [band(spot(X, Y, Z), [0x6E5A94, 0x8E78B4, 0xB49CD6])]), 3.4);
      const q = mixer(31), speed = R => Math.PI * 2 / (26 * (R / .5) ** 1.5), one = skin;
      add("rocks", () => {
        for (let i = 0; i < 70; i++) { // cintura di asteroidi, e qualcuno più lontano
          const R = i < 58 ? 1 + (q() - .5) * .09 : .7 + q() * .95, size = .0035 + q() ** 3 * .0065, k = [.8 + q() * .7, .6 + q() * .6, .8 + q() * .6], w = 1.1 + q() * .8, tone = i % 4 ? [0x6A5890, 0x8A74AC, 0xA894C6] : [0x4A70A4, 0x74A2D4, 0xA8E2FF];
          one(ball(3, (x, y, z, X, Y, Z) => hyp(hyp(X / k[0], Y / k[1]), Z / k[2]) < w ? [band(spot(X, Y, Z + i), tone)] : null), size, [R, q() * 6.283, (q() - .5) * (i < 58 ? .05 : .16), 1, speed(R), (q() - .5) * 1.6]);
        }
      });
      add("sparks", () => {
        for (let i = 0; i < 46; i++) one([[0, 0, 0, rgb([0xF0C4FF, 0xC77BFF, 0x9A45F5][i % 3]), 1]], .005 + q() * .01, [SUNR * (1.02 + q() ** 2 * .5), q() * 6.283, (q() - .5) * .3, 1, .25 + q() * .5, q() * 2]); // scintille del sole
        for (const [, R] of PATHS) for (let i = 0, m = Math.round(R * 90); i < m; i++) skin([[0, 0, 0, rgb(0xA48AE8), .9]], .0046, [R, i / m * 6.283, 0, 1, 0, 0], [SIDE[3], SIDE[4]]); // bastano la faccia sopra e quella davanti
        // tracce delle orbite
      });
    }
    const mul = (a, b) => { const o = new Float32Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
    const rx = a => { const s = Math.sin(a), c = Math.cos(a); return [1, 0, 0, 0, c, s, 0, -s, c]; }, ry = a => { const s = Math.sin(a), c = Math.cos(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; }, rz = a => { const s = Math.sin(a), c = Math.cos(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; };
    function view(cls) {
      const c = el("canvas", cls); c.setAttribute("aria-hidden", "true"); const g = c.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" }); if (!g) return null;
      const p = g.createProgram(); for (const [k, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) { const h = g.createShader(k); g.shaderSource(h, src); g.compileShader(h); g.attachShader(p, h); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
      g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW); let at = 0; for (const [n, k] of [["p", 3], ["n", 3], ["c", 4], ["q", 2], ["o", 4], ["r", 2]]) { const a = g.getAttribLocation(p, n); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, k, g.FLOAT, false, 72, at * 4); at += k; }
      const u = {}; for (const n of ["V", "B", "P", "O", "S", "U", "K", "T", "M", "A", "X", "Z", "E", "J"]) u[n] = g.getUniformLocation(p, n); g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); g.cullFace(g.FRONT);
      const v = { c, g, u, on: true }; c.addEventListener("webglcontextlost", () => { v.on = false; c.remove(); }); return v;
    }
    const zone = $("#orrery"); let REST = .4; // inclinazione a riposo
    let v, data, time = 40, last = 0, run = false, live = false, sharp = 9, slow = 16, test = 0, was = 0, small = false, unit = 0, base = 1, reach = 1, grow = 1, aimX = 0, aimY = 0, lookX = 0, lookY = 0;
    let yaw = 0, tilt = REST, spinX = 0, grab = null, from = null;
    function place(w, h, a) { // a: centro e spazio disponibile, in pixel del fondale
      if (v === undefined) { pack(); data = all.subarray(0, end); v = view("cosmos"); data = all = null; if (v) $("#scene").after(v.c, beacon); else { zone.hidden = $("#start").hidden = true; reward(); } } // senza 3D la mappa non c'è, ma la runa del sole sì
      if (!v) return; const flip = small; small = a.small; REST = small ? .62 : .5; if (flip !== small || !unit) tilt = REST; grow = small ? 1.7 : 1.45;
      unit = Math.max(1, small ? Math.min(a.side / 1.37, a.tall / 2.14) : Math.min(a.side / 2, a.tall / 1.86)); reach = small ? .81 : Math.max(1, Math.min(1.16, (a.side / unit / 1.06 - .43 - .385) / 1.01)); base = Math.min(devicePixelRatio || 1, small ? 2 : 1.5); // orbite larghe quanto lo spazio (.385 = pianeta gigante con la sua luna); sul telefono si disegna alla definizione piena dello schermo
      // la tela copre solo il sistema solare, non tutto il fondale: molti meno punti da disegnare
      const L = Math.max(0, a.x - unit * 2.1 * Math.max(1, reach)), Q = Math.min(w, a.x + unit * 2.1 * Math.max(1, reach)), Y = Math.max(0, a.y - unit * 1.75 * Math.max(1, reach)), B = Math.min(h, a.y + unit * 1.75 * Math.max(1, reach));
      Object.assign(v, { w: Q - L, h: B - Y, x: a.x - L, y: a.y - Y, L, T: Y }); v.c.style.cssText = `left:${L}px;top:${Y}px;width:${Q - L}px;height:${B - Y}px`; draw(); return unit;
    }
    function draw() {
      if (!v || !v.on || !unit) return; const V = mul(rz(-.09), mul(rx(-tilt - lookY * .12), ry(yaw + lookX * .22)));
      const { g, u, c } = v, k = Math.min(base, sharp), W = Math.round(v.w * k), H = Math.round(v.h * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; g.viewport(0, 0, W, H); }
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.uniformMatrix3fv(u.V, false, V); g.uniform2f(u.O, v.x, v.y); g.uniform2f(u.S, v.w, v.h); g.uniform1f(u.U, unit); g.uniform1f(u.T, time); g.uniform1f(u.X, reach); g.uniform1f(u.Z, small ? 1.7 : 1.15); const line = px => Math.max(0, Math.min(1, (px * k - 3) / 5)); // sui cubetti piccolissimi le righe diventerebbero rumore
      const body = (n, P, K, B) => { g.uniform3f(u.P, ...P); g.uniform1f(u.K, K); g.uniform1f(u.E, line(K * unit / (n === "sun" ? 8.4 : (WORLDS[n] || { R: 3 }).R + .4))); g.uniformMatrix3fv(u.B, false, B); g.uniform1f(u.A, n === "sun" ? 1 : 0); g.uniform1f(u.J, glow[n === "sun" ? "hub" : n === "moon" ? "giant" : n]); g.drawArrays(g.TRIANGLES, ...parts[n]); };
      g.uniform1f(u.M, 0); body("sun", [0, 0, 0], SUNR * (.8 + .2 * lift.hub), mul(V, mul(rz(.15), ry(time * .12))));
      zones.hub = [v.x, v.y - SUNR * unit * .4, SUNR * unit * 1.25]; for (const [n, R, size, year, day, a0, lean] of PATHS) {
        const a = a0 + time / year * 6.283, r = .43 + (R - .43) * reach, P = [Math.cos(a) * r, 0, Math.sin(a) * r]; body(n, P, size * grow * lift[n], mul(V, mul(rz(lean), ry(time / day * 6.283))));
        const X = V[0] * P[0] + V[6] * P[2], Y = V[1] * P[0] + V[7] * P[2], q = 4.6 / (4.6 - V[2] * P[0] - V[8] * P[2]) * unit; zones[n] = [v.x + X * q, v.y + Y * q, size * grow * lift[n] * q]; // dove si trova sullo schermo
        if (n === "giant") { const b = time * .5, d = size * grow * 2; body("moon", [P[0] + Math.cos(b) * d, -Math.sin(b) * d * .3, P[2] + Math.sin(b) * d], size * grow * .2, mul(V, ry(time * .6))); }
      }
      g.uniform1f(u.A, 0); g.uniform1f(u.E, 0); g.uniform1f(u.M, 1); g.uniform1f(u.J, 1); g.drawArrays(g.TRIANGLES, parts.rocks[0], parts.rocks[1] + parts.sparks[1]);
      beacon.classList.toggle("on", !!hot); if (hot) { const [a, b, s] = zones[hot], half = beacon.offsetWidth / 2; beacon.style.transform = `translate(${Math.max(half + 6, Math.min(innerWidth - half - 6, v.L + a)).toFixed(1)}px,${(v.T + b - s * (hot === "hub" ? 1.15 : 1.25) - 8).toFixed(1)}px) translate(-50%,-100%)`; }
    }
    /* Mappa: ogni pianeta è una parte del sito (vedi MAP) e apre la sua scheda. Con tutti i pianeti accesi si accende il sole, che libera una runa e apre l'hub */
    const hud = $("#hud"), chips = $("#hud-w"), card = $("#hud-i"), beacon = el("span", "beacon"), zones = {}, lift = {}, glow = {}, NAMES = [...Object.keys(MAP), "hub"], title = n => n === "hub" ? "Hub" : MAP[n].titolo; beacon.setAttribute("aria-hidden", "true"); let game = false, hot = "", pick = "", seenZone = false;
    const light = n => n === "hub" ? quest.done ? 1 : .4 + .1 * quest.lit : quest.full(n) ? 1 : .2 + .45 * quest.count(n) / MAP[n].rune.length; // quanto dev'essere acceso
    NAMES.forEach(n => { lift[n] = 1; glow[n] = light(n); const b = el("button", "chip"); b.type = "button"; b.dataset.n = n; b.append(el("i"), el("span", "", n === "hub" ? "Hub" : MAP[n].breve), el("b")); b.onclick = () => choose(n); b.onpointerenter = b.onfocus = () => heat(n); b.onpointerleave = b.onblur = () => heat(""); chips.append(b); });
    const heat = n => { n ||= pick; if (n === hot) return; hot = n; if (n) beacon.textContent = n === "hub" ? quest.done ? "Hub" : `Hub: ${quest.lit}/${NAMES.length - 1} pianeti` : `${title(n)} ${quest.count(n)}/${MAP[n].rune.length}`; $$("button", chips).forEach(b => b.classList.toggle("hot", b.dataset.n === n)); if (!run) draw(); };
    const tally = () => $$("button", chips).forEach(b => { const n = b.dataset.n, sun = n === "hub"; $("b", b).textContent = sun ? `${quest.lit}/${NAMES.length - 1} pianeti` : `${quest.count(n)}/${MAP[n].rune.length}`; b.classList.toggle("full", sun ? quest.done : quest.full(n)); });
    const reward = () => { if (quest.done && zone.offsetParent !== null) dispatchEvent(new CustomEvent("runa-sole", { detail: zone.offsetTop + zone.offsetHeight / 2 - (small ? 6 : 0) })); else if (quest.done && v === null) dispatchEvent(new CustomEvent("runa-sole", { detail: 300 })); };
    function startGame() {
      if (!v || !v.on || !unit) return; game = true; tally(); hud.hidden = false; if (quest.done) explore.ready(); zone.classList.add("used", "play-on"); wakeUp();
    }
    const inView = () => { const r = hud.getBoundingClientRect(), q = zone.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight || q.bottom > innerHeight + 60) zone.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); };
    function list() { pick = ""; heat(""); card.hidden = true; chips.hidden = false; tally(); }
    function follow(to) { // porta dove dice l'indizio: una pagina, oppure un punto della home
      const page = to[0] === "#" && $(`[data-page="${to.slice(1)}"]`); if (page || to === "#statistiche") { if (location.hash === to) openPage(); else location.hash = to; return; }
      $(to).scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
    }
    function choose(n, still) { // la scheda: cos'è, quante rune mancano, un indizio e il tasto per andarci
      if (!game) startGame(); if (!game) return; pick = n; hot = ""; heat(n); chips.hidden = true; card.hidden = false; card.dataset.n = n; card.replaceChildren(); const way = el("div", "way"), sun = n === "hub", m = MAP[n];
      const top = (who, name, gems) => { const t = el("div", "name"); t.append(el("h3", "", name), el("small", "", who), gems); return t; };
      const go = (label, f) => { const b = el("button", "btn sky", label); b.type = "button"; b.onclick = f; way.append(b); };
      if (sun) {
        const dots = el("div", "gems"); dots.append(...Object.keys(MAP).map(k => { const i = el("i", quest.full(k) ? "got" : "", quest.full(k) ? "✓" : "?"); i.dataset.n = k; return i; }));
        card.append(top("Il sole", quest.done ? "L'hub è aperto" : "L'hub", dots), el("p", "", quest.done ? "Hai acceso tutti i pianeti. Entra e fatti un giro nell'hub del server." : "Il sole è ancora debole. Accendi tutti i pianeti e qui si aprirà una sorpresa."));
        if (quest.done) go("Entra nell'hub", () => explore.open(() => { reward(); wakeUp(); }));
      } else {
        const next = m.rune.find(q => !quest.found.includes(q[0])), clue = el("p", "riddle");
        if (next) clue.append(el("b", "", "Indizio"), next[1]); else clue.textContent = "Pianeta acceso: qui hai trovato tutto.";
        card.append(top(`Pianeta ${m.nome}`, m.titolo, quest.gems(m.rune.map(q => q[0]))), el("p", "about-it", m.testo), el("p", "spots", `Rune: ${quest.where(n)}`), clue); const [to, label] = next ? next.slice(2) : m.vai; if (to) go(label, () => follow(to));
      }
      const all = el("button", "btn line", "Indietro"); all.type = "button"; all.setAttribute("aria-label", "Torna all'elenco dei pianeti"); all.onclick = () => { list(); $(`[data-n=${n}]`, chips).focus({ preventScroll: true }); }; way.append(all); card.append(way); if (!still) inView();
    }
    function quit() { game = false; list(); hud.hidden = true; zone.classList.remove("play-on"); }
    addEventListener("runa", () => { tally(); if (game && pick) choose(pick, true); reward(); wakeUp(); });
    function under(e) { // pianeta sotto il dito o il mouse, con un margine comodo
      const r = v.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = "", far = 1;
      for (const n in zones) { if (n === "hub") continue; const [a, b, s] = zones[n], d = Math.hypot(x - a, y - b) / Math.max(s * 1.25, e.pointerType === "mouse" ? 18 : 28); if (d < far) { far = d; best = n; } } return best || (Math.hypot(x - zones.hub[0], y - zones.hub[1]) < zones.hub[2] ? "hub" : ""); // il sole è l'hub
    }
    const lean = t => Math.max(.08, Math.min(1.25, t));
    function tick(t) {
      if (!run) return void (live = false); const dt = Math.min(50, t - last || 16); last = t; if (!calm.matches) time += dt / 1000 * (game || hot ? .12 : 1); for (const n in lift) lift[n] += ((game ? hot === n ? 1.75 : 1.3 : hot === n ? 1.3 : 1) - lift[n]) * (1 - Math.exp(-dt / 110)); // mentre si sceglie i pianeti rallentano e si ingrandiscono
      for (const n in glow) { const to = light(n); if (to === 1 && glow[n] < .9 && n !== "hub") lift[n] = Math.max(lift[n], 1.9); glow[n] += (to - glow[n]) * (1 - Math.exp(-dt / 700)); if (Math.abs(to - glow[n]) < .004) glow[n] = to; } // un pianeta appena completato si accende piano e fa un balzo
      lookX += (aimX - lookX) * (1 - Math.exp(-dt / 260)); lookY += (aimY - lookY) * (1 - Math.exp(-dt / 260));
      if (!grab) { yaw += spinX * dt; spinX *= Math.exp(-dt / 700); tilt += (REST - tilt) * (1 - Math.exp(-dt / 2600)); } // lasciato, continua per inerzia e torna piano all'inclinazione di partenza
      draw(); slow += (dt - slow) * .04;
      // se è lento prova a scendere di un gradino, mai sotto una definizione ancora pulita. Se non serve (risparmio energetico: 30 fotogrammi fissi) torna nitido e ci resta
      if (t > 5000 && !test && slow > 24) { const k = Math.min(base, sharp), low = Math.min(base, small ? 2 : 1); if (k > low) { was = slow; sharp = Math.max(low, k - .5); test = t + 2500; } else test = 1 / 0; }
      if (test && t > test) { if (slow > was * .85) { sharp = 9; test = 1 / 0; } else test = 0; }
      if (calm.matches && !game && Math.abs(lift.ice - 1) < .01) run = false;
      requestAnimationFrame(tick);
    }
    addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !grab) { aimX = e.clientX / innerWidth - .5; aimY = .5 - Math.min(1, e.clientY / innerHeight); } }, { passive: true });
    const go = () => { startGame(); list(); inView(); $("button", chips).focus({ preventScroll: true }); heat(""); }; $("#start").onclick = go; $("#hud-x").onclick = () => { quit(); $("#start").focus({ preventScroll: true }); };
    new IntersectionObserver(([e]) => $("#bag").classList.toggle("away", e.isIntersecting)).observe(hud); // sul telefono il contatore coprirebbe i tasti della mappa
    addEventListener("keydown", e => { if (e.key === "Escape" && !hud.hidden && !$("dialog[open]")) quit(); });
    zone.addEventListener("pointerdown", e => { if (e.button) return; zone.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY]; grab = [e.clientX, e.clientY, e.timeStamp]; spinX = 0; zone.classList.add("used"); });
    zone.addEventListener("pointermove", e => {
      if (!grab) { if (e.pointerType === "mouse") { const n = under(e); heat(n); zone.classList.toggle("aim", !!n); } return; } const dx = (e.clientX - grab[0]) * .0065, dy = (e.clientY - grab[1]) * .005, dt = Math.max(1, e.timeStamp - grab[2]); grab = [e.clientX, e.clientY, e.timeStamp];
      yaw += dx; tilt = lean(tilt + dy); spinX = spinX * .6 + Math.max(-.006, Math.min(.006, dx / dt)) * .4; if (!run) draw();
    });
    for (const n of ["pointerup", "pointercancel"]) zone.addEventListener(n, e => { if (grab && e.timeStamp - grab[2] > 90) spinX = 0; const tap = grab && n === "pointerup" && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 7 && under(e); grab = null; if (tap) choose(tap); });
    zone.addEventListener("pointerleave", () => { heat(""); zone.classList.remove("aim"); });
    zone.addEventListener("keydown", e => {
      const k = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (!k) return; e.preventDefault(); yaw += k[0]; tilt = lean(tilt + k[1]); if (!run) draw(); });
    function wakeUp() { run = seenZone && !explore.on && (!calm.matches || game); if (calm.matches && !run) { for (const n in glow) glow[n] = light(n); draw(); } if (run && !live) { live = true; last = 0; requestAnimationFrame(tick); } } // fuori dallo schermo il gioco va in pausa
    new IntersectionObserver(l => { seenZone = l[l.length - 1].isIntersecting; if (seenZone) reward(); wakeUp(); }).observe(zone); // pianeti già tutti accesi: la runa resta sul sole finché non la prendi
    return { place };
  })();
  const dusk = $("#dusk"), FADE = 190;
  function scene() {
    const c = $("#scene"), g = c.getContext("2d"), q = dusk.getBoundingClientRect(), a = hero.getBoundingClientRect(), m = box.getBoundingClientRect(), w = c.width = Math.round(q.width * dpr);
    const h = c.height = Math.round((a.bottom - q.top + FADE) * dpr), mx = (m.left - q.left + m.width / 2) * dpr, my = (m.top - q.top + m.height / 2) * dpr; dusk.style.height = h / dpr + "px"; // un po' più giù della scritta: lì sfuma
    let s = 4242; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const fill = (stops, grad, X = 0, Y = 0, L = w, A = h) => { stops.forEach(([p, col]) => grad.addColorStop(p, col)); g.fillStyle = grad; g.fillRect(X, Y, L, A); };
    fill([[0, "#080512"], [.55, "#150a30"], [1, "#2b1052"]], g.createLinearGradient(0, 0, 0, h));
    const far = hyp(w, h);
    g.globalCompositeOperation = "lighter";
    const o = $("#orrery").getBoundingClientRect(), ox = o.left - q.left + o.width / 2, oy = o.top - q.top + o.height / 2, small = innerWidth <= 860;
    const unit = cosmos.place(w / dpr, h / dpr - FADE * .35, { x: ox, y: oy - (small ? 6 : 0), small, side: w / dpr - ox, tall: o.height }) || o.height * .3, sr = unit * .27 * dpr, sx = ox * dpr, sy = oy * dpr;
    fill([[0, "rgba(190,90,255,.85)"], [.12, "rgba(150,60,240,.5)"], [.35, "rgba(110,40,200,.22)"], [1, "rgba(60,15,110,0)"]], g.createRadialGradient(sx, sy, 0, sx, sy, sr * 5.2));
    fill([[0, "rgba(170,50,170,.2)"], [1, "rgba(60,15,110,0)"]], g.createRadialGradient(w * .86, h * .2, 0, w * .86, h * .2, far * .4));
    fill([[0, "rgba(60,130,240,.26)"], [1, "rgba(30,60,160,0)"]], g.createRadialGradient(w * .12, h, 0, w * .12, h, far * .42));
    g.globalCompositeOperation = "source-over";
    for (let n = 0; n < Math.min(260, 70 + w / dpr / 9); n++) { // stelle quadrate
      const z = Math.max(1, Math.round((r() < .15 ? 3 : 1.6) * dpr)); g.fillStyle = `rgba(${r() < .5 ? "169,219,255" : "226,190,255"},${(.25 + r() * .6).toFixed(2)})`; g.fillRect(r() * w | 0, r() * h * .85 | 0, z, z);
    }
    // ombra morbida dietro le lettere
    g.save(); g.translate(mx, my); g.scale(1, .3);
    fill([[0, "rgba(8,4,20,.62)"], [.7, "rgba(8,4,20,.34)"], [1, "rgba(8,4,20,0)"]], g.createRadialGradient(0, 0, 0, 0, 0, 355 * U), -355 * U, -355 * U, 710 * U, 710 * U); g.restore();
    // in basso il fondale diventa trasparente e si vede la pagina, chiara o scura
    g.globalCompositeOperation = "destination-in"; const end = g.createLinearGradient(0, h - (FADE + 90) * dpr, 0, h);
    for (let i = 0; i <= 12; i++) { const t = i / 12; end.addColorStop(t, `rgba(0,0,0,${(1 - t * t * (3 - 2 * t)).toFixed(3)})`); }
    g.fillStyle = end; g.fillRect(0, 0, w, h); bake(c, dusk);
  }

  if (calm.matches || !ok) { done = true; root.classList.remove("intro"); }
  else ["pointerdown", "keydown"].forEach(e => addEventListener(e, finish));
  word.decode().catch(() => {}).then(() => new ResizeObserver(() => { if (measure()) { scene(); if (done) reset(), still(); wake(); } else root.classList.remove("intro"); }).observe(hero)); let wide = 0; new ResizeObserver(() => { if (wide && wide !== innerWidth && U) scene(); wide = innerWidth; }).observe(dusk); // schermi larghi: la scritta resta uguale, il fondale no
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(box);
})();

