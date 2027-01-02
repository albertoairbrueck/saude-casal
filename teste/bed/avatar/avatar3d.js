// Avatar do Better Every Day: o boneco dos exercícios desenhado ao vivo no celular (WebGL),
// com a altura, o peso e a gordura do perfil e as escolhas de aparência da pessoa.
// Os números do corpo vêm da planilha de cada um (ESTADO.corpo) e as escolhas ficam só neste aparelho.
// Sem WebGL, ou se algo falhar, o app volta para os vídeos prontos (pasta videos/).
(function () {
  'use strict';
  const FPS = 30;
  const BG = [0xf5 / 255, 0xee / 255, 0xe6 / 255], CHAO = '#d8c9b8';

  // ---------- escolhas de aparência ----------
  const OPC = {
    pele: ['#f1c9a9', '#d9a284', '#c08560', '#9a633f', '#6e452e', '#4a2f22'],
    corCabelo: ['#3a2519', '#17110d', '#6b4a2e', '#b8874f', '#a4472f', '#8f8a86'],
    camiseta: ['#9a6646', '#3f6fa8', '#b8484a', '#5b4a8a', '#d08a3c', '#2b2b2b', '#e9e2d8'],
    calca: ['#3d2d27', '#23272f', '#2f4a6b', '#5c5c5c', '#7a5a40'],
    cabelo: [['curto', 'Curto'], ['rabo', 'Rabo de cavalo'], ['coque', 'Coque'], ['longo', 'Comprido'], ['raspado', 'Raspado'], ['careca', 'Careca']],
  };
  // ESTADO (saude.js) é uma constante global de outro script: só dá para ler pelo nome.
  const estado = () => (typeof ESTADO !== 'undefined' && ESTADO.corpo) || {};
  const chave = () => 'avatar:' + (localStorage.getItem('perfil') || '');
  function prefs() {
    let p = {}; try { p = JSON.parse(localStorage.getItem(chave()) || '{}') || {}; } catch {}
    const sexo = p.sexo || ((estado().sexo) === 'M' ? 'M' : 'F');
    return { modo: 'avatar', pele: OPC.pele[1], corCabelo: OPC.corCabelo[0], camiseta: OPC.camiseta[0], calca: OPC.calca[0], barba: false, ...p, sexo, cabelo: p.cabelo || (sexo === 'M' ? 'curto' : 'rabo') };
  }
  function salvar(mud) { const p = { ...prefs(), ...mud }; localStorage.setItem(chave(), JSON.stringify(p)); return p; }

  // ---------- corpo: altura, peso e gordura -> proporções ----------
  // g = quanto o corpo é mais cheio que o boneco base (0). Vem do IMC e, quando há, da % de gordura da balança.
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function gDe(sexo, altura, peso, gordura) {
    if (!(altura > 1 && peso > 20)) return 0;
    const gb = (peso / (altura * altura) - 22) / 18;
    if (gordura > 3 && gordura < 70) return clamp(0.5 * gb + 0.5 * (gordura - (sexo === 'M' ? 16 : 25)) / 22, -0.3, 1.15);
    return clamp(gb, -0.3, 1.15);
  }
  function corpo(qual = 'hoje') {
    const c = estado(), p = prefs();
    const altura = c.altura > 1 ? c.altura : (p.sexo === 'M' ? 1.75 : 1.65);
    let peso = c.peso, gordura = c.gordura || 0;
    if (qual === 'meta' && c.meta > 0) {
      // na meta: mesma massa magra de hoje, menos gordura
      if (gordura > 3 && peso > 0) gordura = Math.max(p.sexo === 'M' ? 12 : 20, 100 * (1 - peso * (1 - gordura / 100) / c.meta));
      peso = c.meta;
    }
    return { sexo: p.sexo, g: gDe(p.sexo, altura, peso, gordura), escala: altura / 1.65, cabelo: p.cabelo, barba: !!p.barba, cores: p, peso, altura, gordura, temDados: !!(c.altura && c.peso) };
  }

  // ---------- WebGL ----------
  const VS = `
precision highp float;
attribute vec3 aP; attribute vec3 aN;
uniform mat4 uVP; uniform float uModo, uSombraV, uEsc;
uniform mat3 uM, uNM; uniform vec3 uT, uOff;
uniform vec3 uA, uX, uY, uZ; uniform float uRa, uRb, uL;
uniform vec3 uLuzV;
varying vec3 vN; varying vec3 vW;
void main() {
  vec3 w; vec3 n;
  if (uModo > 0.5) {
    float r = mix(uRa, uRb, aP.y); vec3 rad = uX * aP.x + uZ * aP.z;
    w = uA + rad * r + uY * (aP.y * uL);
    n = normalize(rad + uY * ((uRa - uRb) / max(uL, 0.0001)));
  } else { w = uM * aP + uT; n = normalize(uNM * aN); }
  vW = w;
  w += uOff;
  if (uSombraV > 0.5) { float h = 0.0015; w.x -= uLuzV.x / uLuzV.y * (w.y - h); w.z -= uLuzV.z / uLuzV.y * (w.y - h); w.y = h; }
  vN = n;
  gl_Position = uVP * vec4(w * uEsc, 1.0);
}`;
  // Tronco liso: no tronco a normal vem da união suave das elipses (como nos vídeos), sem vincos entre as peças.
  const NS = 16;
  const FS_SUAVE = `
uniform float uSuave, uSN; uniform vec3 uSC[${NS}], uSR[${NS}], uSL0[${NS}], uSL1[${NS}], uSL2[${NS}];
float campo(vec3 p) {
  float d = 1.0;
  for (int i = 0; i < ${NS}; i++) {
    if (float(i) >= uSN) break;
    vec3 q = p - uSC[i];
    vec3 a = vec3(dot(uSL0[i], q), dot(uSL1[i], q), dot(uSL2[i], q));
    float k0 = length(a), k1 = length(a * uSR[i]);
    float e = k0 * (k0 - 1.0) / max(k1, 1e-5);
    float h = max(0.09 - abs(d - e), 0.0) / 0.09;
    d = min(d, e) - h * h * 0.0225;
  }
  return d;
}
vec3 normalSuave(vec3 p, vec3 n0) {
  const float h = 0.003;
  vec3 g = vec3(1.0, -1.0, -1.0) * campo(p + vec3(1.0, -1.0, -1.0) * h) + vec3(-1.0, -1.0, 1.0) * campo(p + vec3(-1.0, -1.0, 1.0) * h)
         + vec3(-1.0, 1.0, -1.0) * campo(p + vec3(-1.0, 1.0, -1.0) * h) + vec3(1.0, 1.0, 1.0) * campo(p + vec3(1.0, 1.0, 1.0) * h);
  return length(g) > 1e-6 ? normalize(g) : n0;
}`;
  const FS = (suave) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uC, uLuz, uV; uniform float uSpec, uPow, uSombra; uniform vec4 uCorSombra;
varying vec3 vN; varying vec3 vW;
${suave ? FS_SUAVE : ''}
void main() {
  if (uSombra > 0.5) { gl_FragColor = uCorSombra; return; }
  vec3 n = normalize(vN);
  ${suave ? 'if (uSuave > 0.5) n = normalSuave(vW, n);' : ''}
  float d = max(0.0, (dot(n, uLuz) + 0.35) / 1.35);
  vec3 amb = mix(vec3(0.6, 0.53, 0.48), vec3(1.0, 0.97, 0.93), 0.5 + 0.5 * n.y) * 0.42;
  vec3 h = normalize(uLuz + uV);
  float sp = uSpec * pow(max(dot(n, h), 0.0), uPow);
  float rim = pow(1.0 - max(dot(n, uV), 0.0), 3.0) * 0.1;
  gl_FragColor = vec4(uC * (amb + d * 0.66) + vec3(sp + rim), 1.0);
}`;
  function malhas() {
    const esf = [], ie = [], LAT = 18, LON = 26;
    for (let i = 0; i <= LAT; i++) for (let j = 0; j <= LON; j++) {
      const t = i / LAT * Math.PI, f = j / LON * 2 * Math.PI, x = Math.sin(t) * Math.cos(f), y = Math.cos(t), z = Math.sin(t) * Math.sin(f);
      esf.push(x, y, z, x, y, z);
    }
    for (let i = 0; i < LAT; i++) for (let j = 0; j < LON; j++) { const a = i * (LON + 1) + j, b = a + LON + 1; ie.push(a, b, a + 1, a + 1, b, b + 1); }
    const cil = [], ic = [], S = 24;
    for (let j = 0; j <= S; j++) { const f = j / S * 2 * Math.PI, x = Math.cos(f), z = Math.sin(f); cil.push(x, 0, z, x, 0, z, x, 1, z, x, 0, z); }
    for (let j = 0; j < S; j++) { const a = j * 2; ic.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const cx = [], icx = [];
    for (const [a, b, c] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const s of [1, -1]) {
      const base = cx.length / 6;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[a] = s; p[b] = u; p[c] = v * s; n[a] = s; cx.push(...p, ...n); }
      icx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    return { esf: [esf, ie], cil: [cil, ic], cubo: [cx, icx] };
  }
  function criarGL(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, stencil: true, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = (suave) => {
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS(suave))); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      return pr;
    };
    let pr, suave = true;
    try { pr = prog(true); } catch (e) { console.warn('avatar: sem tronco liso', e.message); suave = false; pr = prog(false); }
    gl.useProgram(pr);
    const U = {}; for (const n of ['uVP', 'uModo', 'uSombra', 'uSombraV', 'uEsc', 'uM', 'uNM', 'uT', 'uOff', 'uA', 'uX', 'uY', 'uZ', 'uRa', 'uRb', 'uL', 'uLuz', 'uLuzV', 'uC', 'uV', 'uSpec', 'uPow', 'uCorSombra', 'uSuave', 'uSN', 'uSC', 'uSR', 'uSL0', 'uSL1', 'uSL2']) U[n] = gl.getUniformLocation(pr, n);
    const aP = gl.getAttribLocation(pr, 'aP'), aN = gl.getAttribLocation(pr, 'aN');
    const M = {};
    for (const [k, [v, i]] of Object.entries(malhas())) {
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), gl.STATIC_DRAW);
      M[k] = { vb, ib, n: i.length };
    }
    gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aN);
    let atual = null;
    const usar = (k) => { if (atual === k) return; atual = k; const m = M[k]; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); };
    const desenhar = (k) => { usar(k); gl.drawElements(gl.TRIANGLES, M[k].n, gl.UNSIGNED_SHORT, 0); };
    return { gl, U, desenhar, suave };
  }
  const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const escurecer = (c, k) => c.map((x) => x * k);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  // mat3 de GL (coluna a coluna) a partir de uma matriz 3x3 do rig (linha a linha) com escala por eixo
  const colEsc = (m, r, inv) => { const o = new Float32Array(9); for (let i = 0; i < 3; i++) { const k = inv ? 1 / r[i] : r[i]; o[i * 3] = m[i] * k; o[i * 3 + 1] = m[3 + i] * k; o[i * 3 + 2] = m[6 + i] * k; } return o; };
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  function cam(yaw, pitch) {
    const cy = yaw * Math.PI / 180, cp = pitch * Math.PI / 180;
    const b = [Math.sin(cy) * Math.cos(cp), Math.sin(cp), Math.cos(cy) * Math.cos(cp)];
    const r = norm(cross([0, 1, 0], b)), u = cross(b, r);
    return { b, r, u };
  }
  function matVP(c, T, hw, hh) {
    const { r, u, b } = c, D = 8;
    return new Float32Array([r[0] / hw, u[0] / hh, -b[0] / D, 0, r[1] / hw, u[1] / hh, -b[1] / D, 0, r[2] / hw, u[2] / hh, -b[2] / D, 0,
      -dot(T, r) / hw, -dot(T, u) / hh, dot(T, b) / D, 1]);
  }

  // ---------- cena: exercício + figuras ----------
  function propsDe(B, ex) {
    const { V, M } = B.rig, MAT = B.body.MAT, P = [];
    for (const pr of ex.props || []) {
      if (pr.t === 'mat') P.push({ t: 'box', c: [pr.x || 0, 0.004, pr.z || 0], m: M.ry(pr.yaw || 0), h: [pr.w || 0.33, 0.004, pr.l || 0.9], mat: MAT.mat });
      if (pr.t === 'chair') {
        const R = M.ry(pr.yaw || 0), at = (o) => V.add([pr.x || 0, 0, pr.z || 0], M.app(R, o));
        P.push({ t: 'box', c: at([0, 0.44, 0]), m: R, h: [0.21, 0.02, 0.2], mat: MAT.wood });
        for (const [x, z] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) P.push({ t: 'box', c: at([x, 0.21, z]), m: R, h: [0.018, 0.21, 0.018], mat: MAT.wood });
        for (const x of [-0.18, 0.18]) P.push({ t: 'box', c: at([x, 0.68, -0.175]), m: R, h: [0.018, 0.23, 0.018], mat: MAT.wood });
        P.push({ t: 'box', c: at([0, 0.82, -0.175]), m: R, h: [0.2, 0.07, 0.015], mat: MAT.wood });
      }
    }
    return P;
  }
  let PARADO = null;
  function exDe(B, id) {
    if (id && B.ex[id]) return B.ex[id];
    if (!PARADO) {
      const S = B.lib.STAND, solto = { e: 7, a: 12, bend: 18, hand: 'relax' };
      PARADO = { dur: 6, breath: 3, cam: { yaw: 28, pitch: 5 }, base: S, keys: [{ t: 0 }, { t: 3, head: { nod: 4, turn: 6 }, armL: solto, armR: solto }] };
    }
    return PARADO;
  }
  function materiais(B, cores) {
    const m = B.body.MATS.map((x) => ({ c: hex(x.c), spec: x.spec, pow: x.pow }));
    const MAT = B.body.MAT;
    m[MAT.skin].c = hex(cores.pele); m[MAT.shirt].c = hex(cores.camiseta); m[MAT.legs].c = hex(cores.calca);
    m[MAT.hair].c = hex(cores.corCabelo); m[MAT.lip].c = escurecer(hex(cores.pele), 0.78); m[MAT.lip].c[0] = Math.min(1, m[MAT.lip].c[0] * 1.08);
    return m;
  }

  function montar(canvas, opts = {}) {
    const B = window.BED3D && BED3D.get();
    const ctx = B && criarGL(canvas);
    if (!ctx) throw new Error('sem WebGL');
    const { gl, U, desenhar, suave } = ctx;
    const bufS = { c: new Float32Array(NS * 3), r: new Float32Array(NS * 3), l0: new Float32Array(NS * 3), l1: new Float32Array(NS * 3), l2: new Float32Array(NS * 3) };
    // elipses do tronco (grupo 0) para a normal lisa
    function tronco(lista) {
      if (!suave) return;
      let n = 0;
      for (const p of lista) {
        if (n >= NS || p.t !== 'el' || !p.g || p.g[0] !== 0) continue;
        const m = p.m, r = p.r;
        for (let k = 0; k < 3; k++) { bufS.c[n * 3 + k] = p.c[k]; bufS.r[n * 3 + k] = 1 / r[k]; }
        // linha i de L = coluna i de m dividida por r[i]: leva o ponto para a elipse unitária
        for (let k = 0; k < 3; k++) { bufS.l0[n * 3 + k] = m[k * 3] / r[0]; bufS.l1[n * 3 + k] = m[k * 3 + 1] / r[1]; bufS.l2[n * 3 + k] = m[k * 3 + 2] / r[2]; }
        n++;
      }
      gl.uniform1f(U.uSN, n); gl.uniform3fv(U.uSC, bufS.c); gl.uniform3fv(U.uSR, bufS.r);
      gl.uniform3fv(U.uSL0, bufS.l0); gl.uniform3fv(U.uSL1, bufS.l1); gl.uniform3fv(U.uSL2, bufS.l2);
    }
    let cena = null, raf = 0, t0 = performance.now(), ultimo = 0, yawExtra = 0, vivo = true;

    function preparar(o) {
      const ex = exDe(B, o.ex);
      const { anim, rig } = B;
      const track = anim.makeTrack(ex), frames = Math.round(ex.dur * FPS);
      const figs = (o.figuras || [{ corpo: corpo('hoje') }]).map((f, i, arr) => {
        const c = f.corpo; rig.setBody(c);
        const pony = c.cabelo === 'rabo' ? anim.ponySim(track, ex, FPS) : null;
        return { c, pony, dx: arr.length > 1 ? (i - (arr.length - 1) / 2) * 0.62 : 0, mats: materiais(B, c.cores) };
      });
      const c0 = ex.cam || {}, yaw = o.yaw != null ? o.yaw : (c0.yaw == null ? 30 : c0.yaw), pitch = c0.pitch == null ? 8 : c0.pitch;
      return { ex, track, frames, figs, yaw, pitch, props: propsDe(B, ex), luz: norm(ex.light || [-0.35, 1, 0.4]), girar: !!o.girar };
    }
    // enquadramento: como no gerador dos vídeos, olhando as juntas ao longo do movimento
    function enquadrar(S, c, aspecto) {
      const { rig, anim } = B, { V } = rig;
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const f of S.figs) {
        rig.setBody(f.c);
        for (let k = 0; k < S.frames; k += 3) {
          const J = rig.solve(anim.poseAt(S.track, S.ex, k / FPS));
          for (const n in J) {
            const p = V.add(J[n].p, [f.dx, 0, 0]), pad = n === 'head' ? 0.14 : /toe|heel|hand|wrist/.test(n) ? 0.1 : 0.07;
            const u = dot(p, c.r), v = dot(p, c.u);
            u0 = Math.min(u0, u - pad); u1 = Math.max(u1, u + pad); v0 = Math.min(v0, v - pad); v1 = Math.max(v1, v + pad);
          }
        }
      }
      for (const p of S.props) { const u = dot(p.c, c.r), v = dot(p.c, c.u); u0 = Math.min(u0, u - 0.1); u1 = Math.max(u1, u + 0.1); v1 = Math.max(v1, v + 0.1); }
      v0 = Math.min(v0, -0.02);
      const c0 = S.ex.cam || {}, fill = c0.fill || 0.86, esc = S.figs[0].c.escala;
      let hh = Math.max((v1 - v0) / 2, (u1 - u0) / 2 / aspecto, c0.minSpan ? c0.minSpan / 2 : 0) / fill;
      if (!S.ex.floor) hh = Math.max(hh, (c0.minH || 1.75) / 2);
      const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2 + (c0.dv || 0);
      const T = [c.r[0] * cu + c.u[0] * cv, c.r[1] * cu + c.u[1] * cv, c.r[2] * cu + c.u[2] * cv].map((x) => x * esc);
      return { T, hh: hh * esc, hw: hh * esc * aspecto };
    }
    function prim(p, mats, sombra) {
      const mt = mats[p.mat];
      if (!sombra) { gl.uniform3fv(U.uC, mt.c); gl.uniform1f(U.uSpec, mt.spec); gl.uniform1f(U.uPow, mt.pow); if (suave) gl.uniform1f(U.uSuave, p.g && p.g[0] === 0 && p.t === 'el' ? 1 : 0); }
      if (p.t === 'rc') {
        const ax = sub(p.b, p.a), L = Math.hypot(ax[0], ax[1], ax[2]);
        if (L > 1e-4) {
          const Y = [ax[0] / L, ax[1] / L, ax[2] / L];
          const X = norm(cross(Y, Math.abs(Y[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), Z = cross(X, Y);
          gl.uniform1f(U.uModo, 1); gl.uniform3fv(U.uA, p.a); gl.uniform3fv(U.uX, X); gl.uniform3fv(U.uY, Y); gl.uniform3fv(U.uZ, Z);
          gl.uniform1f(U.uRa, p.ra); gl.uniform1f(U.uRb, p.rb); gl.uniform1f(U.uL, L);
          desenhar('cil');
        }
        gl.uniform1f(U.uModo, 0);
        for (const [c, r] of [[p.a, p.ra], [p.b, p.rb]]) { gl.uniformMatrix3fv(U.uM, false, colEsc(ID, [r, r, r])); gl.uniformMatrix3fv(U.uNM, false, colEsc(ID, [1, 1, 1])); gl.uniform3fv(U.uT, c); desenhar('esf'); }
        return;
      }
      const r = p.t === 'box' ? p.h : p.r, c = p.t === 'box' ? p.c : p.c;
      gl.uniform1f(U.uModo, 0);
      gl.uniformMatrix3fv(U.uM, false, colEsc(p.m, r)); gl.uniformMatrix3fv(U.uNM, false, colEsc(p.m, r, true)); gl.uniform3fv(U.uT, c);
      desenhar(p.t === 'box' ? 'cubo' : 'esf');
    }
    function quadro(agora) {
      raf = 0;
      if (!vivo) return;
      if (!canvas.isConnected) return parar();
      raf = requestAnimationFrame(quadro);
      if (document.hidden || agora - ultimo < 1000 / FPS - 2) return;
      ultimo = agora;
      try { desenharQuadro(agora); } catch (e) { console.warn('avatar', e); parar(); if (opts.falhou) opts.falhou(e); }
    }
    function desenharQuadro(agora) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const W = Math.max(2, Math.round(canvas.clientWidth * dpr)), H = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const S = cena, { rig, anim, body } = B;
      const t = (agora - t0) / 1000, k = Math.floor(t * FPS) % S.frames;
      const yawQ = Math.round(yawExtra / 4) * 4, c = cam(S.yaw + yawQ, S.pitch), kE = yawQ + ':' + (W / H).toFixed(3);
      if (S.kE !== kE) { S.kE = kE; S.E = enquadrar(S, c, W / H); }
      const E = S.E, esc = S.figs[0].c.escala;
      gl.viewport(0, 0, W, H);
      gl.clearColor(BG[0], BG[1], BG[2], 1); gl.clearStencil(0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      gl.uniformMatrix4fv(U.uVP, false, matVP(c, E.T, E.hw, E.hh));
      gl.uniform1f(U.uEsc, esc); gl.uniform3fv(U.uLuz, S.luz); gl.uniform3fv(U.uLuzV, S.luz); gl.uniform3fv(U.uV, c.b); gl.uniform1f(U.uSombra, 0); gl.uniform1f(U.uSombraV, 0);
      // chão
      if (suave) gl.uniform1f(U.uSuave, 0);
      gl.uniform3fv(U.uOff, [0, 0, 0]);
      prim({ t: 'box', c: [0, -0.02, 0], m: ID, h: [6, 0.02, 6], mat: 0 }, [{ c: hex(CHAO), spec: 0, pow: 1 }], false);
      const listas = S.figs.map((f) => { rig.setBody(f.c); const J = rig.solve(anim.poseAt(S.track, S.ex, t)); return body.build(J, { av: f.c, pony: f.pony ? f.pony(k) : null }); });
      // sombra no chão (projeção da luz), sem escurecer duas vezes o mesmo ponto
      gl.uniform1f(U.uSombra, 1); gl.uniform1f(U.uSombraV, 1); gl.uniform4fv(U.uCorSombra, [0.36, 0.27, 0.2, 0.2]);
      gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      S.figs.forEach((f, i) => { gl.uniform3fv(U.uOff, [f.dx, 0, 0]); for (const p of listas[i]) prim(p, f.mats, true); });
      gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(U.uSombra, 0); gl.uniform1f(U.uSombraV, 0);
      // tapete e cadeira
      gl.uniform3fv(U.uOff, [0, 0, 0]);
      for (const p of S.props) prim(p, S.figs[0].mats, false);
      S.figs.forEach((f, i) => { gl.uniform3fv(U.uOff, [f.dx, 0, 0]); tronco(listas[i]); for (const p of listas[i]) prim(p, f.mats, false); });
      if (suave) gl.uniform1f(U.uSuave, 0);
    }
    function parar() {
      vivo = false; if (raf) cancelAnimationFrame(raf); raf = 0;
      const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    }
    // girar com o dedo
    if (opts.girar) {
      let x0 = null, y0 = 0;
      canvas.style.touchAction = 'pan-y';
      canvas.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = yawExtra; });
      canvas.addEventListener('pointermove', (e) => { if (x0 != null) yawExtra = y0 + (e.clientX - x0) * 0.6; });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(ev, () => { x0 = null; });
    }
    cena = preparar(opts);
    raf = requestAnimationFrame(quadro);
    return { parar, mudar(o) { opts = { ...opts, ...o }; cena = preparar(opts); } };
  }

  let okGL = null;
  function suportado() {
    if (okGL == null) { try { const c = document.createElement('canvas'); const gl = c.getContext('webgl'); okGL = !!gl; if (gl) { const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } } catch { okGL = false; } }
    return okGL && !!window.BED3D;
  }
  const usar = () => prefs().modo !== 'video' && suportado();
  const temEx = (id) => { try { return !!BED3D.get().ex[id]; } catch { return false; } };

  // Monta sozinho todo <canvas data-avatar-ex> que aparecer na tela; se falhar, mostra o vídeo pronto.
  function videoPronto(cv) {
    const mp4 = cv.dataset.mp4, box = cv.parentNode;
    if (box) box.innerHTML = mp4 ? `<video src="${/^videos\//.test(mp4) ? '../../bed/' : ''}${mp4.replace(/"/g, '')}" autoplay playsinline loop muted preload="auto" onclick="this.play()"></video>` : '';
  }
  function varrer(raiz) {
    (raiz || document).querySelectorAll('canvas[data-avatar-ex]:not([data-on])').forEach((cv) => {
      cv.dataset.on = '1';
      try { montar(cv, { ex: cv.dataset.avatarEx, figuras: [{ corpo: corpo('hoje') }], falhou: () => { okGL = false; videoPronto(cv); } }); } catch (e) { console.warn('avatar', e); okGL = false; videoPronto(cv); }
    });
  }
  new MutationObserver(() => varrer()).observe(document.documentElement, { childList: true, subtree: true });

  window.AvatarBED = { OPC, prefs, salvar, corpo, montar, suportado, usar, temEx, gDe };
})();
