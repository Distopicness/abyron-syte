"use strict";
/* ---------- L'hub da esplorare ----------
   La sorpresa di chi accende tutti i pianeti: si cammina nell'hub del server, fatto di cubetti. I portali invitano a entrare a giocare.
   Il mondo è 64 x 64 blocchi e si richiude su sé stesso */
const explore = (() => {
  const N = 64, HY = 40, TAU = Math.PI * 2;
  const hash = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
  const ease = t => t * t * (3 - 2 * t), wrap = v => (v % N + N) % N, near = d => d - Math.round(d / N) * N; // near: distanza più corta facendo il giro del pianeta
  const noise = (x, z, f, s) => { // da -1 a 1, si ripete ogni N blocchi
    const X = x / N * f, Z = z / N * f, i = Math.floor(X), j = Math.floor(Z), u = ease(X - i), w = ease(Z - j), q = (a, b) => hash((a % f + f) % f, (b % f + f) % f, s), l = (a, b, t) => a + (b - a) * t;
    return l(l(q(i, j), q(i + 1, j), u), l(q(i, j + 1), q(i + 1, j + 1), u), w) * 2 - 1;
  };
  // colori: [colore, luce propria (0-1), 1 = ci si passa attraverso]. land dà [altezza, colore sopra, colore sotto]; grow mette le cose sul terreno
  const PLANETS = {
    // l'arcata della foto Faction al tramonto, con i portali: il quarto valore di un colore dice che è un portale
    hub: { name: "Hub", top: 0x4B3F8C, low: 0xF2A66E, sky: 2, sun: [[-.6, .12, -.79], 0xFFC46B, 0xFF9A5B], far: [22, 33, .005], start: [32.5, 47, 0], dust: [0xFFD9B0, .25],
      pal: [[0xB98C69], [0xA0714F], [0x865A45], [0x6E4A3E], [0xC2C4CC], [0xA3A6B1], [0x2C2734], [0xA04DF0, .75], [0xE39BFF, .95], [0xCDB79C], [0xBFA88C], [0x1D1727], [0xC23BFF, .95, 1, "faction"], [0xFF5BC8, .95, 1, "parkour"], [0x6BE36B, .95, 1, "build"], [0x8FE3FF, .95, 1, "ice"], [0x6F7BFF, .95, 1, "giant"]],
      land(x, z) { const r = Math.hypot(near(x - 32), near(z - 31)), m = (r - 17.5) / 2.6 + noise(x, z, 6, 51) * 2.4, h = r < 17.5 ? 6 : 6 + Math.max(0, Math.min(7, Math.round(m))), road = r < 17.5 && (Math.abs(x - 32) < 3 && z > 20 || r < 6); return [h, road ? hash(x, z, 1) > .4 ? 9 : 10 : r < 17.5 ? hash(x, z, 2) > .5 ? 0 : 1 : h % 4, r < 17.5 ? 2 : y => [2, 1, 3, 0][y % 4]]; },
      grow(w) {
        const X0 = 32, Z0 = 20, G = 6, fill = (a, b, c, d, e, f, k) => { for (let x = a; x <= b; x++) for (let y = c; y <= d; y++) for (let z = e; z <= f; z++) w.put(x, y, z, typeof k === "function" ? k(x, y, z) : k); };
        for (const s of [-1, 1]) { // colonne: basamento, fusto scanalato, fascia nera, capitello
          const c = X0 + s * 7; fill(c - 3, c + 3, G + 1, G + 1, Z0 - 3, Z0 + 3, 4); for (let x = c - 2; x <= c + 2; x++) for (let z = Z0 - 2; z <= Z0 + 2; z++) { if (Math.abs(x - c) === 2 && Math.abs(z - Z0) === 2 && s < 0) continue; const slot = Math.abs(x - c) === 1 && Math.abs(z - Z0) === 2; for (let y = G + 2; y <= G + 9; y++) w.put(x, y, z, slot ? s > 0 ? 6 : 5 : 4); for (let y = G + 10; y <= G + 11; y++) w.put(x, y, z, 6); }
          fill(c - 3, c + 3, G + 9, G + 9, Z0 - 3, Z0 + 3, 4); fill(c - 3, c + 3, G + 12, G + 12, Z0 - 3, Z0 + 3, 5);
        }
        for (let x = X0 - 11; x <= X0 + 11; x++) { const d = Math.abs(x - X0), up = G + 20 - Math.round(d * d / 17); for (let y = G + 13; y <= up; y++) { if ((d / 4.6) ** 2 + ((y - G - 12) / 4.8) ** 2 < 1) continue; const edge = y > up - 1; for (let z = Z0 - 2 - (edge ? 1 : 0); z <= Z0 + 2 + (edge ? 1 : 0); z++) w.put(x, y, z, edge ? 4 : 5); } } // arco a gradoni con il cornicione
        for (let t = 0; t < 7; t++) fill(X0 - 9 + t * .7 | 0, X0 - 7 + t * .7 | 0, G + 16 + t, G + 17 + t, Z0 - 1, Z0 + 1, 6); fill(X0 - 4, X0 + 1, G + 21, G + 21, Z0 - 2, Z0 + 2, 6); // lastre scure
        for (let x = X0 + 3; x <= X0 + 10; x++) for (let y = G + 27 - (x - X0 - 3) * 1.6; y <= G + 27 - (x - X0 - 3) * .45; y++) if (y > G + 16) for (let z = Z0 - 1; z <= Z0 + 1; z++) w.put(x, Math.round(y), z, 6);
        for (let y = G + 21; y < HY - 1; y++) { const k = (y - G - 21) / (HY - 2 - G - 21), R = k < .35 ? 1.2 + k * 4 : 2.6 * (1 - (k - .35) / .68); for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) if (a * a + c * c <= R * R + .3) w.put(X0 - 1 + a, y, Z0 + c, k < .14 || hash(a, y >> 1, c) > .7 || k > .93 ? 6 : hash(a, y, c + 9) > .45 ? 8 : 7); } // cristallo
        const gate = (x, z, side, k) => { for (let a = -2; a <= 2; a++) for (let y = G + 1; y <= G + 6; y++) { const rim = Math.abs(a) === 2 || y === G + 1 || y === G + 6, q = side ? [x, z + a] : [x + a, z]; w.put(q[0], y, q[1], rim ? 11 : k); } for (let a = -1; a <= 1; a++) for (const b of [-1, 1]) w.put(side ? x + b : x + a, G + 1, side ? z + a : z + b, 5); };
        gate(X0, Z0, 0, 12); gate(24, 27, 0, 13); gate(40, 27, 0, 14); gate(18, 32, 1, 15); gate(46, 32, 1, 16);
        for (const [x, z, t] of [[21, 23, 4], [44, 22, 5], [27, 37, 3], [37, 37, 3]]) for (let y = 1; y <= t; y++) w.put(x, G + y, z, y === t ? 8 : hash(x, y, z) > .5 ? 4 : 5); // rovine con i cristalli
      }, signs: [["Faction", 32.5, 13.6, 20.5], ["Parkour", 24.5, 13.6, 27.5], ["Build", 40.5, 13.6, 27.5], ["Glacia", 18.5, 13.6, 32.5], ["Anulos", 46.5, 13.6, 32.5]] },
  };

  /* --- costruzione del mondo --- */
  const FACES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(n => [n, n[0] ? [0, 1, 0] : [1, 0, 0], n[2] ? [0, 1, 0] : [0, 0, 1]]), CORNERS = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
  // angoli sempre in senso antiorario visti da fuori, così la scheda grafica scarta da sola le facce girate dall'altra parte
  const LOOPS = FACES.map(([n, u, w]) => (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2] > 0 ? CORNERS : [0, 2, 1, 3, 5, 4].map(i => CORNERS[i]));
  // aggiunge a o.a le facce visibili di un cubetto
  function brick(o, x, y, z, col, glow, full) {
    const tone = .92 + hash(x, y, z) * .16, R = Math.min(255, (col >> 16) * tone), G = Math.min(255, (col >> 8 & 255) * tone), B = Math.min(255, (col & 255) * tone);
    for (let f = 0; f < 6; f++) {
      const n = FACES[f][0], u = FACES[f][1], w = FACES[f][2], a = x + n[0], b = y + n[1], d = z + n[2]; if (b < 0 || full(a, b, d)) continue;
      if (o.n + 72 > o.a.length) { const big = new Uint8Array(o.a.length * 2); big.set(o.a); o.a = big; }
      const out = o.a; let len = o.n;
      for (let k = 0; k < 6; k++) {
        const s = LOOPS[f][k][0], t = LOOPS[f][k][1], S = s * 2 - 1, T = t * 2 - 1, e = full(a + u[0] * S, b + u[1] * S, d + u[2] * S), g = full(a + w[0] * T, b + w[1] * T, d + w[2] * T);
        const shade = e && g ? 0 : 3 - e - g - full(a + u[0] * S + w[0] * T, b + u[1] * S + w[1] * T, d + u[2] * S + w[2] * T); // angoli più scuri
        out[len++] = x + (n[0] > 0) + u[0] * s + w[0] * t; out[len++] = y + (n[1] > 0) + u[1] * s + w[1] * t; out[len++] = z + (n[2] > 0) + u[2] * s + w[2] * t; out[len++] = f;
        out[len++] = R; out[len++] = G; out[len++] = B; out[len++] = glow * 255; out[len++] = shade * 85; out[len++] = s * 255; out[len++] = t * 255; len++;
      }
      o.n = len;
    }
  }
  const made = {}, half = {};
  // il mondo si prepara a pezzi nei momenti liberi mentre si guarda la mappa; se si entra prima, build finisce subito quello che manca
  const build = id => { if (made[id]) return made[id]; const g = half[id] ||= grind(id); let s; do s = g.next(); while (!s.done); delete half[id]; return made[id] = s.value; };
  function* grind(id) {
    const P = PLANETS[id], vox = new Uint8Array(N * N * HY), H = new Uint8Array(N * N), at = (x, y, z) => (y * N + wrap(z)) * N + wrap(x), cell = (x, z) => wrap(z) * N + wrap(x);
    let seed = 1000 + id.length * 97 + id.charCodeAt(0) * 131; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const [h, a, b] = P.land(x, z); H[cell(x, z)] = h; for (let y = 0; y <= h; y++) vox[at(x, y, z)] = (y === h ? a : typeof b === "function" ? b(y) : b) + 1; }
    yield;
    const used = [], S = N / 2;
    P.grow({
      put: (x, y, z, c, soft) => { if (y > 0 && y < HY && !(soft && vox[at(x, y, z)])) vox[at(x, y, z)] = c + 1; }, // soft: non copre quello che c'è già
      spread(n, gap, make, high) { for (let k = 0, i = 0; i < n && k < n * 12; k++) { const x = r() * N | 0, z = r() * N | 0; if (!high && Math.hypot(near(x - S), near(z - S)) < 5 || used.some(u => Math.hypot(near(x - u[0]), near(z - u[1])) < Math.min(gap, u[2]))) continue; used.push([x, z, gap]); i++; make(x, H[cell(x, z)] + 1, z, r); } }
    });
    yield;
    // facce visibili, a zone di 8 x 8: si disegnano solo quelle vicine e davanti
    const o = { a: new Uint8Array(1 << 20), n: 0 }, zones = [], full = (x, y, z) => y >= 0 && y < HY && vox[at(x, y, z)] ? 1 : 0;
    for (let Z = 0; Z < N; Z += 8) for (let X = 0; X < N; X += 8) {
      const from = o.n / 12;
      for (let z = Z; z < Z + 8; z++) for (let x = X; x < X + 8; x++) {
        const deep = Math.min(H[cell(x, z)], H[cell(x + 1, z)] + 1, H[cell(x - 1, z)] + 1, H[cell(x, z + 1)] + 1, H[cell(x, z - 1)] + 1); // più sotto è tutto coperto
        for (let y = deep; y < HY; y++) {
          const c = vox[at(x, y, z)]; if (c) brick(o, x, y, z, P.pal[c - 1][0], P.pal[c - 1][1] || 0, full);
        }
      }
      zones.push([X + 4, Z + 4, from, o.n / 12 - from]); yield;
    }
    return { P, H, cell, zones, data: o.a.slice(0, o.n), buf: null, vox, at };
  }

  /* --- disegno --- */
  const win = $("#world"), cv = $("#world-c"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  let gl, land, sky, dust, bQuad, bDust;
  const VIEW = "uniform mat4 M;uniform vec3 E;";
  function setup() {
    gl = cv.getContext("webgl", { antialias: true, alpha: false, powerPreference: "low-power" }); if (!gl) return false;
    const program = (vs, fs) => {
      const p = gl.createProgram(); [vs, fs].forEach((src, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } const at = {}; return { p, u, at: n => at[n] ??= gl.getAttribLocation(p, n) };
    };
    // il terreno si abbassa con la distanza: l'orizzonte è curvo come su un piccolo pianeta
    land = program(`attribute vec4 a,b,c;${VIEW}uniform vec3 O,F,A,Q;varying vec3 col;varying vec4 fog;varying vec2 e;varying float edge;
      void main(){vec3 p=a.xyz+O-E,w=p;float far=length(p.xz),n=a.w,lit=n>4.5?.7:n>3.5?.82:n>2.5?.5:n>1.5?1.:n>.5?.66:.88;w.y-=far*far*Q.z;gl_Position=M*vec4(w,1);e=c.yz;
        vec3 t=b.rgb;col=t*mix(lit*(.52+.48*c.x),1.05,b.a);edge=.14*(1.-smoothstep(6.,16.,far));
        fog=vec4(mix(F,A,smoothstep(0.,.62,normalize(w).y)),smoothstep(Q.x,Q.y,far));}`,
      `precision mediump float;varying vec3 col;varying vec4 fog;varying vec2 e;varying float edge;
      void main(){vec2 d=min(e,1.-e);float b=1.-smoothstep(.012,.04,min(d.x,d.y));gl_FragColor=vec4(mix(col*(1.-b*edge),fog.rgb,fog.a),1);}`);
    sky = program(`attribute vec2 a;uniform vec3 X,Y,Z;varying vec3 d;void main(){d=Z+X*a.x+Y*a.y;gl_Position=vec4(a,.9999,1);}`,
      `precision highp float;varying vec3 d;uniform vec3 A,F,S,C,B;uniform float G;
      float h(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      float m2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+vec2(1,1),1.)),f.x),f.y);}
      void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(F,A,smoothstep(.0,.62,y));if(y>.12){vec3 q=floor(n*95.);c+=step(.9965,h(q+200.))*smoothstep(.12,.5,y)*(.4+.6*h(q+77.));}
        if(G>1.5&&y>.03){vec2 q=n.xz/(y+.16)*2.2+7.;float k=m2(q)*.6+m2(q*2.3)*.4;c=mix(c,mix(B,vec3(1.,.86,.84),.55)*(.62+.3*smoothstep(.9,-.6,dot(n,-normalize(S)))),smoothstep(.55,.72,k)*.62*smoothstep(.03,.2,y));} // nuvole al tramonto
        else if(G>.5){float t=dot(n,normalize(vec3(.35,.62,-.5)))-.18;float r=smoothstep(.115,.105,abs(t));c=mix(c,mix(vec3(.72,.62,1.),vec3(.6,.88,1.),step(.5,fract(t*26.))),r*.55*smoothstep(.0,.25,y)*(.55+.45*step(.25,fract(t*13.+.1))));}
        vec3 s=normalize(S),u=normalize(cross(vec3(0,1,0),s)),v=cross(s,u);float f=dot(n,s);if(f>0.){vec2 m=vec2(dot(n,u),dot(n,v))/f;float g=max(abs(m.x),abs(m.y));c+=B*exp(-g*7.)*.55;
          if(g<.1)c=mix(C,vec3(1.,.95,.93),h(vec3(floor(m*60.),3.)+50.));}
        gl_FragColor=vec4(c,1);}`);
    dust = program(`attribute vec3 a;${VIEW}uniform float T,S,V;varying float k;void main(){vec3 p=a*22.+vec3(sin(T*.4+a.z*40.)*.7,T*V,cos(T*.3+a.x*40.)*.7);p=mod(p-E,22.)-11.;k=1.-smoothstep(6.,11.,length(p));gl_Position=M*vec4(p,1);gl_PointSize=max(1.,S*(.5+a.x)/max(gl_Position.w,.4));}`,
      `precision mediump float;varying float k;uniform vec3 F;void main(){gl_FragColor=vec4(F,k*.75);}`);
    const buffer = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    bQuad = buffer(new Float32Array([-1, -1, 3, -1, -1, 3])); bDust = buffer(Float32Array.from({ length: 200 * 3 }, (_, i) => hash(i, 3, 9)));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); return true;
  }
  const rgb = c => [(c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
  const bind = (q, b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); ["a", "b", "c"].forEach((n, i) => { const l = q.at(n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.UNSIGNED_BYTE, i > 0, 12, i * 4); }); };

  /* --- partita --- */
  let W = null, after = null, raf = 0, last = 0, time = 0, x = 0, y = 0, z = 0, yaw = 0, pitch = 0, vy = 0, lift = 0, ground = true, air = 0, want = -1, step = 0, slow = 16, sharp = 1.5, moved = 0, calmly = 0, order = [];
  const MOST = 2.1e6; // punti al massimo per fotogramma: senza questo tetto uno schermo grande ne chiede tre volte tanti
  const keys = new Set(), stick = { id: null, x: 0, y: 0, a: 0, b: 0 }, look = { id: null, x: 0, y: 0 }, knob = $("#world-s"), say = $("#world-m"), end = $("#world-end"); let hush = 0;
  const tell = (t, ms = 2600) => { say.textContent = t; say.classList.add("on"); clearTimeout(hush); hush = setTimeout(() => say.classList.remove("on"), ms); };
  // ci si urta contro tutto tranne i fiori: il corpo è largo .58 e alto 1.75
  const solid = (a, b, c) => { if (b < 0) return true; if (b >= HY) return false; const q = W.vox[W.at(a, b, c)]; return q > 0 && !W.P.pal[q - 1][2]; };
  const fits = (a, b, c) => { for (let Y = Math.floor(b + .001), T = Math.floor(b + 1.749); Y <= T; Y++) for (const i of [-.29, .29]) for (const j of [-.29, .29]) if (solid(Math.floor(a + i), Y, Math.floor(c + j))) return false; return true; };
  // un gradino si sale camminando, per due serve il salto. lift ammorbidisce la vista quando si cambia livello
  function shift(a, c) {
    if (fits(a, y, c)) { x = wrap(a); z = wrap(c); return; }
    const Y = Math.floor(y + .001) + 1; if (!ground && vy > 1 || Y - y > 1.001 || !fits(x, Y, z) || !fits(a, Y, c)) return;
    lift -= Y - y; y = Y; vy = 0; ground = true; x = wrap(a); z = wrap(c);
  }
  function walk(dt) {
    const on = n => keys.has(n) ? 1 : 0, turn = on("ArrowRight") - on("ArrowLeft"); yaw += turn * dt * 2.2;
    let f = Math.min(1, on("KeyW") + on("ArrowUp")) - Math.min(1, on("KeyS") + on("ArrowDown")) - stick.b, s = on("KeyD") - on("KeyA") + stick.a; const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
    const go = 5.6 * dt, dx = (Math.sin(yaw) * f + Math.cos(yaw) * s) * go, dz = (-Math.cos(yaw) * f + Math.sin(yaw) * s) * go;
    // salto: vale anche in corsa, se il tasto è toccato un attimo prima di atterrare o un attimo dopo il bordo
    if ((on("Space") || time - want < .15) && (ground || air < .1)) { vy = 8.2; ground = false; air = 1; want = -1; }
    if (dx) shift(x + dx, z); if (dz) shift(x, z + dz);
    if (l > .05) { if (ground) step += dt * Math.min(1, l) * 9; moved += dt; }
    if (ground && fits(x, y - .1, z) && fits(x, y - 1, z) && !fits(x, y - 1.1, z)) { y = Math.round(y) - 1; lift += 1; } // gradino in discesa
    vy = Math.max(-18, vy - 26 * dt); const Y = y + vy * dt;
    if (fits(x, Y, z)) { y = Y; ground = false; air += dt; } else { if (vy <= 0) { y = Math.floor(Y + .001) + 1; ground = true; air = 0; } vy = 0; }
    lift = Math.max(-1.6, Math.min(1.6, lift * Math.exp(-dt * 13)));
  }

  /* --- portali e cartelli dell'hub --- */
  const curve = () => W.P.far[2], labels = $("#world-l");
  function sign(text) { const n = el("div", "nota"); n.append(el("b", "", text)); labels.append(n); return n; }
  function gates() { // un portale non porta altrove: riporta all'inizio e invita a entrare nel server
    const c = W.vox[W.at(Math.floor(x), Math.floor(y + .6), Math.floor(z))]; if (!c || !W.P.pal[c - 1][3]) return;
    if (!calm.matches) $("#world-f").animate([{ opacity: .9, background: "#C78BFF" }, { opacity: 0, background: "#C78BFF" }], { duration: 700, easing: "ease-out" });
    spawn(); free(); end.hidden = false; $("#world-b").focus({ preventScroll: true });
  }
  function tags(E, F, R, U, a, t) { // cartelli dei portali, scritti sopra l'immagine
    const put = (n, X, Y, Z, far) => { const p = [near(X - x), Y - E[1], near(Z - z)], g = Math.hypot(p[0], p[2]); p[1] -= g * g * curve(); const d = p[0] * F[0] + p[1] * F[1] + p[2] * F[2], sx = (p[0] * R[0] + p[2] * R[2]) / d / t / a, sy = (p[0] * U[0] + p[1] * U[1] + p[2] * U[2]) / d / t, on = d > .6 && d < far && Math.abs(sx) < 1.15 && Math.abs(sy) < 1.1; n.style.visibility = on ? "visible" : "hidden"; if (on) n.style.transform = `translate(${((sx + 1) / 2 * cv.clientWidth).toFixed(1)}px,${((1 - sy) / 2 * cv.clientHeight).toFixed(1)}px) translate(-50%,-100%) scale(${Math.max(.62, Math.min(1.1, 9 / d)).toFixed(3)})`; };
    (W.P.signs || []).forEach(([, X, Y, Z], i) => put(W.tags[i], X, Y, Z, 32));
  }

  function draw() {
    const W0 = cv.clientWidth, H0 = cv.clientHeight, k = Math.min(devicePixelRatio || 1, sharp, Math.sqrt(MOST / (W0 * H0 || 1)) * Math.min(1, sharp / 1.25)), w = Math.round(W0 * k), h = Math.round(H0 * k); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
    const a = w / h, t = a < 1 ? Math.min(1.05, .56 / a) : .68, sp = Math.sin(pitch), cp = Math.cos(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw), F = [sy * cp, sp, -cy * cp], R = [cy, 0, sy], U = [-sy * sp, cp, cy * sp], n = .06, f = 60, q = (f + n) / (f - n);
    const M = new Float32Array([R[0] / t / a, U[0] / t, F[0] * q, F[0], R[1] / t / a, U[1] / t, F[1] * q, F[1], R[2] / t / a, U[2] / t, F[2] * q, F[2], 0, 0, -2 * f * n / (f - n), 0]), E = [x, y + 1.7 + lift + (calm.matches ? 0 : Math.sin(step) * .045), z], fog = rgb(W.P.low);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND); gl.depthMask(true); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    gl.useProgram(land.p); let u = land.u; gl.uniformMatrix4fv(u.M, false, M); gl.uniform3f(u.E, ...E); gl.uniform3f(u.F, ...fog); gl.uniform3f(u.A, ...rgb(W.P.top)); gl.uniform3f(u.Q, ...W.P.far);
    // zone dalla più vicina: quello che sta dietro si scarta prima di colorarlo. Fuori dai lati dello schermo non si disegna
    const side = t * a, low = 25 * Math.abs(sp);
    bind(land, W.buf); order.length = 0;
    for (const o of W.zones) { const p = near(o[0] - x), r = near(o[1] - z), D = Math.hypot(p, r), e = p * sy - r * cy; if (D > 33 || e < -9 || Math.abs(p * cy + r * sy) > (Math.max(0, e + 6) * cp + low) * side + 7) continue; o.p = p; o.r = r; o.d = D; order.push(o); }
    order.sort((a, b) => a.d - b.d); for (const o of order) { gl.uniform3f(u.O, x + o.p - o[0], 0, z + o.r - o[1]); gl.drawArrays(gl.TRIANGLES, o[2], o[3]); }
    for (let j = 0; j < 4; j++) gl.disableVertexAttribArray(j);
    gl.useProgram(sky.p); u = sky.u; gl.depthFunc(gl.LEQUAL); gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); let l = sky.at("a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3f(u.X, ...R.map(v => v * t * a)); gl.uniform3f(u.Y, ...U.map(v => v * t)); gl.uniform3f(u.Z, ...F); gl.uniform3f(u.A, ...rgb(W.P.top)); gl.uniform3f(u.F, ...fog); { const [s, core, glow] = W.P.sun || [[-.55, .42, -.72], 0xB866FF, 0x9E4DFF]; gl.uniform3f(u.S, ...s); gl.uniform3f(u.C, ...rgb(core)); gl.uniform3f(u.B, ...rgb(glow)); } gl.uniform1f(u.G, W.P.sky || W.P.ring || 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(l);
    gl.useProgram(dust.p); u = dust.u; gl.enable(gl.BLEND); gl.depthMask(false); gl.bindBuffer(gl.ARRAY_BUFFER, bDust); l = dust.at("a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(u.M, false, M); gl.uniform3f(u.E, ...E); gl.uniform1f(u.T, calm.matches ? 0 : time); gl.uniform1f(u.S, h * .075); gl.uniform1f(u.V, W.P.dust[1]); gl.uniform3f(u.F, ...rgb(W.P.dust[0])); gl.drawArrays(gl.POINTS, 0, 200); gl.disableVertexAttribArray(l);
    tags(E, F, R, U, a, t);
  }
  function tick(now) {
    raf = 0; if (!win.open) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; time += dt; slow += (Math.min(100, dt * 1000) - slow) * .04; 
    // se i fotogrammi arrivano in ritardo la definizione cala di un gradino alla volta, finché il movimento torna fluido
    calmly += dt; if (calmly > .8 && slow > 19.5 && sharp > .7) { sharp = sharp > 1.25 ? 1.25 : sharp > 1 ? 1 : sharp > .85 ? .85 : .7; slow = 16; calmly = 0; }
    if (end.hidden) { walk(dt); gates(); } if (moved > 2) $("#world-h").classList.add("off"); draw(); raf = requestAnimationFrame(tick);
  }
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(() => f({ timeRemaining: () => 6 }), 60);
  const begin = () => { if (gl === undefined) try { if (!setup()) gl = null; } catch (e) { console.error(e); gl = null; } return gl; };
  let ahead = false;
  const api = {
    ready() { // mentre si guarda la mappa: prima la grafica, poi il mondo
      if (ahead || made.hub) return; ahead = true; const go = t => { if (gl === undefined) begin(); else if (gl) { const g = half.hub ||= grind("hub"); do { if (made.hub) return; const s = g.next(); if (s.done) { made.hub = s.value; delete half.hub; return void (ahead = false); } } while (t.timeRemaining() > 4); } else return; idle(go); }; idle(go);
    },
    get on() { return win.open; },
    open(back) {
      if (!begin()) return toast("Questo dispositivo non riesce ad aprire l'hub");
      after = back; enter(); if (!win.open) win.showModal(); cv.focus({ preventScroll: true });
    }
  };
  const free = () => { if (document.pointerLockElement === cv) document.exitPointerLock(); };
  function spawn() { // al punto di partenza, fermi
    [x, z, yaw] = W.P.start; y = W.H[W.cell(Math.floor(x), Math.floor(z))] + 1; while (!fits(x, y, z)) y++;
    vy = lift = air = 0; ground = true; want = -1; pitch = .3; keys.clear(); stick.id = look.id = null; stick.a = stick.b = 0; knob.hidden = true;
  }
  function enter() {
    W = build("hub"); if (!W.buf) { W.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, W.buf); gl.bufferData(gl.ARRAY_BUFFER, W.data, gl.STATIC_DRAW); W.data = null; }
    spawn(); step = moved = time = calmly = 0; slow = 16; end.hidden = true; labels.replaceChildren(); W.tags = W.P.signs.map(q => sign(q[0]));
    const touch = matchMedia("(pointer: coarse)").matches; $("#world-t").textContent = W.P.name; $("#world-h").textContent = touch ? "Pollice a sinistra per camminare, a destra per guardarti intorno" : "WASD o frecce per camminare, spazio per saltare, clicca per usare il mouse, Esc per liberarlo"; $("#world-h").classList.remove("off");
    tell("Hai acceso tutti i pianeti: benvenuto nell'hub di Abyron", 5200); last = performance.now(); if (!raf) raf = requestAnimationFrame(tick);
  }
  win.addEventListener("close", () => { if (win.open) return; cancelAnimationFrame(raf); raf = 0; free(); keys.clear(); knob.hidden = true; after?.(); api.ready(); });
  $("#world-x").onclick = () => win.close(); copyBtn($("#world-b"), CONFIG.ipJava, "Indirizzo copiato. Incollalo in Multigiocatore, Aggiungi server");
  win.addEventListener("keydown", e => { if (/^(Key[WASD]|Arrow|Space)/.test(e.code) && end.hidden && !e.target.closest("button") && !e.metaKey && !e.ctrlKey) { e.preventDefault(); keys.add(e.code); if (e.code === "Space" && !e.repeat) want = time; } });
  $("#world-stay").onclick = () => { end.hidden = true; cv.focus({ preventScroll: true }); };
  { const j = $("#world-j"); j.onpointerdown = e => { e.preventDefault(); j.setPointerCapture(e.pointerId); want = time; keys.add("Space"); }; for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) j.addEventListener(n, () => keys.delete("Space")); j.onclick = e => { if (!e.detail) want = time; }; }
  cv.addEventListener("contextmenu", e => e.preventDefault());
  addEventListener("keyup", e => keys.delete(e.code)); addEventListener("blur", () => keys.clear());
  cv.addEventListener("pointerdown", e => {
    if (!end.hidden || e.button) return; if (e.pointerType === "mouse") { if (document.pointerLockElement === cv) return; try { cv.requestPointerLock()?.catch?.(() => {}); } catch {} } // un clic aggancia il mouse alla vista; dove non si può si trascina
    try { cv.setPointerCapture(e.pointerId); } catch {} cv.focus({ preventScroll: true });
    if (e.pointerType !== "mouse" && e.clientX < innerWidth * .45 && stick.id === null) { Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY }); knob.hidden = false; knob.style.left = e.clientX + "px"; knob.style.top = e.clientY + "px"; knob.firstChild.style.translate = ""; }
    else if (look.id === null) Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });
  });
  const turn = (a, b) => { yaw += a; pitch = Math.max(-1.3, Math.min(1.3, pitch - b)); };
  cv.addEventListener("pointermove", e => {
    if (document.pointerLockElement === cv) { look.id = null; if (end.hidden) turn(Math.max(-200, Math.min(200, e.movementX)) * .0028, Math.max(-200, Math.min(200, e.movementY)) * .0026); return; }
    if (e.pointerId === stick.id) { let a = (e.clientX - stick.x) / 48, b = (e.clientY - stick.y) / 48; const l = Math.max(1, Math.hypot(a, b)); stick.a = a / l; stick.b = b / l; knob.firstChild.style.translate = `${stick.a * 34}px ${stick.b * 34}px`; }
    else if (e.pointerId === look.id) { turn((e.clientX - look.x) * .0055, (e.clientY - look.y) * .0045); look.x = e.clientX; look.y = e.clientY; }
  });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(n, e => { if (e.pointerId === stick.id) { stick.id = null; stick.a = stick.b = 0; knob.hidden = true; } if (e.pointerId === look.id) look.id = null; });
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = undefined; for (const k in made) delete made[k]; if (win.open) win.close(); });
  return api;
})();

