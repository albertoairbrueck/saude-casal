// Gerado por fontes/avatar/build.js. Não edite aqui: edite os arquivos em fontes/avatar e rode o build.
(function () {
'use strict';
const DEF = {}, CACHE = {};
function resolve(from, spec) {
  const base = from.split('/').slice(0, -1);
  for (const part of spec.split('/')) { if (part === '..') base.pop(); else if (part !== '.') base.push(part); }
  const k = base.join('/');
  return DEF[k] ? k : k + '/index';
}
function load(name) {
  if (CACHE[name]) return CACHE[name].exports;
  const module = { exports: {} }; CACHE[name] = module;
  DEF[name](spec => load(resolve(name, spec)), module, module.exports);
  return module.exports;
}
DEF['rig'] = function (require, module, exports) {
// bed3d rig: 3D skeleton driven by semantic pose parameters (FK + 2-bone IK).
// World: Y up, character rest faces +Z. Character's left = +X.
'use strict';
const D2R = Math.PI / 180;
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
// 3x3 matrices, row-major arrays of 9. Columns = local axes in parent space.
const M = {
  I: () => [1, 0, 0, 0, 1, 0, 0, 0, 1],
  mul(a, b) { const r = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; },
  app: (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]],
  rx(d) { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return [1, 0, 0, 0, c, -s, 0, s, c]; },
  ry(d) { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
  rz(d) { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
  col: (m, i) => [m[i], m[3 + i], m[6 + i]],
  fromCols: (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]],
  T: (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]],
};
// rotation about arbitrary unit axis
function axisRot(ax, deg) {
  const [x, y, z] = ax, c = Math.cos(deg * D2R), s = Math.sin(deg * D2R), t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
}
// frame whose Y axis = dir (bone axis), Z axis as close as possible to hint
function frameY(dir, hintZ) {
  const y = V.norm(dir);
  let x = V.cross(y, hintZ);
  if (V.len(x) < 1e-4) x = V.cross(y, [0, 0, 1]);
  if (V.len(x) < 1e-4) x = V.cross(y, [1, 0, 0]);
  x = V.norm(x);
  const z = V.cross(x, y);
  return M.fromCols(x, y, z);
}

// Body dimensions (m), ~1.65 m woman
const DIM = {
  pelvisH: 0.95, hipX: 0.088, hipY: -0.055,
  lowSp: 0.085, chest: 0.19, neck: 0.165, atlas: 0.075, headC: 0.085,
  shX: 0.155, shY: 0.185, shZ: -0.015,
  uarm: 0.295, farm: 0.25, hand: 0.075,
  thigh: 0.42, shin: 0.405, ankleH: 0.072, toe: 0.155, heel: 0.05,
};
const DIM0 = { ...DIM };
// Avatar do usuário: corpo masculino ou feminino e quanto o corpo é mais cheio (g, 0 = corpo base).
// Ombros e quadril abrem um pouco com o corpo mais cheio, para os braços não entrarem no tronco.
function setBody(b = {}) {
  const male = b.sexo === 'M', gp = Math.max(0, b.g || 0);
  Object.assign(DIM, DIM0);
  DIM.shX = DIM0.shX + (male ? 0.02 : 0) + 0.03 * gp;
  DIM.hipX = DIM0.hipX + 0.02 * gp - (male ? 0.004 : 0);
}

// 2-bone IK: root point A, target T, lengths l1 l2, pole direction P (where the middle joint should point)
function ik2(A, T, l1, l2, P) {
  let d = V.sub(T, A); let L = V.len(d);
  const maxL = (l1 + l2) * 0.9995, minL = Math.abs(l1 - l2) + 1e-3;
  const dn = V.norm(d);
  if (L > maxL) L = maxL; if (L < minL) L = minL;
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let p = V.sub(P, V.mul(dn, V.dot(P, dn)));
  if (V.len(p) < 1e-5) p = V.cross(dn, [1, 0, 0]);
  p = V.norm(p);
  const B = V.add(A, V.add(V.mul(dn, a), V.mul(p, h)));
  const C = V.add(A, V.mul(dn, L));
  return [B, C];
}

// limb direction from (elev, azim): elev 0 = down, 90 = horizontal, 180 = up; azim 0 = forward, 90 = outward, 180 = back
function limbDir(elev, azim, s) {
  const e = elev * D2R, a = azim * D2R;
  const d = [Math.sin(e) * Math.sin(a) * s, -Math.cos(e), Math.sin(e) * Math.cos(a)];
  const b = [Math.cos(e) * Math.sin(a) * s, Math.sin(e), Math.cos(e) * Math.cos(a)]; // d/d elev
  return [d, b];
}

const SIDES = [['L', 1], ['R', -1]];
// bend direction: elevation-derivative in front (|azim|<60), sagittal hinge behind (|azim|>120), blended between
function hingeBlend(d, bOld, azim, sign) {
  const ca = Math.abs(((azim % 360) + 540) % 360 - 180); // 0..180 distance from back
  const w = ca <= 60 ? 0 : ca >= 120 ? 1 : (ca - 60) / 60; // 1 = behind
  if (w <= 0) return bOld;
  let c = [0, d[2] * sign, -d[1] * sign];
  if (V.len(c) < 1e-3) return bOld;
  c = V.norm(c);
  const k = w * w * (3 - 2 * w);
  const m = V.lerp(bOld, c, k);
  return V.len(m) < 1e-3 ? c : V.norm(V.sub(m, V.mul(d, V.dot(m, d))));
}

/* Pose (all optional, degrees / meters):
  root: {x,y,z,yaw,pitch,roll}
  sp: {bend, side, twist} (split lower/chest by spLo fraction), chest: extra {bend,side,twist}
  head: {nod, tilt, turn}
  armL/armR: {e, a, bend, roll, shrug, pro}  or  {ik:[x,y,z], fr:'chest'|'pelvis'|'world'|'head', pole:[..], at:'jointName'}
     wrist: {wf (flex), wd (deviation)}, hand: 'fist'|'open'|'flat'
  legL/legR: {e, a, bend, roll, ank}  or {ik:[x,y,z] (ankle target, world), fr, pole, fy (foot yaw deg world), heel (deg heel lift), ank}
*/
function solve(P) {
  const J = {}; // joints: name -> {p:[x,y,z], m: frame}
  const r = P.root || {};
  const rootP = [r.x || 0, r.y == null ? DIM.pelvisH : r.y, r.z || 0];
  const Rr = M.mul(M.ry(r.yaw || 0), M.mul(M.rx(r.pitch || 0), M.rz(-(r.roll || 0))));
  J.pelvis = { p: rootP, m: Rr };
  const sp = P.sp || {}, ch = P.chest || {};
  const lo = sp.lo == null ? 0.45 : sp.lo;
  const segR = (b, s, t) => M.mul(M.ry(t || 0), M.mul(M.rx(b || 0), M.rz(-(s || 0))));
  const lowP = V.add(rootP, M.app(Rr, [0, DIM.lowSp, 0]));
  const Rlow = M.mul(Rr, segR((sp.bend || 0) * lo, (sp.side || 0) * lo, (sp.twist || 0) * lo));
  J.spine = { p: lowP, m: Rlow };
  const chestP = V.add(lowP, M.app(Rlow, [0, DIM.chest * 0.5, 0]));
  const Rch = M.mul(Rlow, segR((sp.bend || 0) * (1 - lo) + (ch.bend || 0), (sp.side || 0) * (1 - lo) + (ch.side || 0), (sp.twist || 0) * (1 - lo) + (ch.twist || 0)));
  J.chest = { p: chestP, m: Rch };
  const neckP = V.add(chestP, M.app(Rch, [0, DIM.chest * 0.5 + DIM.neck * 0.62, -0.01]));
  J.neck = { p: neckP, m: Rch };
  const hd = P.head || {};
  const Rneck = M.mul(Rch, segR((hd.nod || 0) * 0.45, (hd.tilt || 0) * 0.4, (hd.turn || 0) * 0.4));
  const atlasP = V.add(neckP, M.app(Rneck, [0, DIM.neck * 0.38 + DIM.atlas * 0.6, 0.012]));
  const Rhead = M.mul(Rneck, segR((hd.nod || 0) * 0.55, (hd.tilt || 0) * 0.6, (hd.turn || 0) * 0.6));
  J.neckTop = { p: atlasP, m: Rneck };
  J.head = { p: V.add(atlasP, M.app(Rhead, [0, DIM.headC, 0.012])), m: Rhead };

  // legs
  for (const [S, s] of SIDES) {
    const L = P['leg' + S] || {};
    const hipP = V.add(rootP, M.app(Rr, [DIM.hipX * s, DIM.hipY, 0]));
    J['hip' + S] = { p: hipP, m: Rr };
    let knee, ankle, footM;
    const footFromShin = (kn, an, sbN, ankDeg, fyaw) => {
      const sD = V.norm(V.sub(an, kn));
      const toe0 = V.mul(sbN, -1);
      const ank = (ankDeg || 0) * D2R;
      const toe = V.norm(V.add(V.mul(toe0, Math.cos(ank)), V.mul(sD, Math.sin(ank))));
      const up = V.norm(V.cross(V.cross(toe, V.mul(sD, -1)), toe));
      let fm = M.fromCols(V.norm(V.cross(up, toe)), up, toe);
      if (fyaw) fm = M.mul(axisRot(V.mul(sD, -1), fyaw * s), fm);
      return fm;
    };
    if (L.ik) {
      let T = L.ik;
      if (L.fr === 'pelvis') T = V.add(rootP, M.app(Rr, L.ik));
      const fwd = M.col(Rr, 2);
      const fy = L.fy == null ? (r.yaw || 0) + s * 7 : L.fy;
      const Ry = M.ry(fy);
      const ballO = [0, -DIM.ankleH * 0.78, DIM.toe * 0.72];
      const air = L.free ? 1 : Math.max(0, Math.min(1, L.air || 0));
      const heel = L.heel || 0;
      let Rf = Ry;
      if (heel && air < 1) {
        const ball = V.add(T, M.app(Ry, ballO));
        Rf = M.mul(Ry, M.rx(heel));
        const T2 = V.sub(ball, M.app(Rf, ballO));
        T = V.lerp(T2, T, air);
      }
      const pole = L.pole ? (L.polefr === 'world' ? L.pole : M.app(Rr, L.pole)) : V.add(M.app(Ry, [0, 0, 1]), V.mul(fwd, 0.5));
      [knee, ankle] = ik2(hipP, T, DIM.thigh, DIM.shin, pole);
      if (air > 0) {
        const sD = V.norm(V.sub(ankle, knee));
        let sb = V.cross(M.app(Ry, [1, 0, 0]), sD);
        if (V.dot(sb, M.app(Ry, [0, 0, 1])) > 0) sb = V.mul(sb, -1);
        const Ff = footFromShin(knee, ankle, V.norm(sb), L.ank, 0);
        if (air >= 1) footM = Ff;
        else { // blend frames
          const y = V.norm(V.lerp(M.col(Rf, 1), M.col(Ff, 1), air)), z0 = V.lerp(M.col(Rf, 2), M.col(Ff, 2), air);
          const x = V.norm(V.cross(y, z0)), z = V.cross(x, y);
          footM = M.fromCols(x, y, z);
        }
      } else footM = Rf;
    } else {
      const [d, b0] = limbDir(L.e || 0, L.a || 0, s);
      let b = hingeBlend(d, V.mul(b0, -1), L.a || 0, -1); // knee flex goes backward
      if (L.roll) b = M.app(axisRot(d, L.roll * s), b);
      const dW = M.app(Rr, d), bW = M.app(Rr, b);
      knee = V.add(hipP, V.mul(dW, DIM.thigh));
      const kb = (L.bend || 0) * D2R;
      const sD = V.add(V.mul(dW, Math.cos(kb)), V.mul(bW, Math.sin(kb)));
      ankle = V.add(knee, V.mul(sD, DIM.shin));
      const sbN = V.norm(V.sub(V.mul(bW, Math.cos(kb)), V.mul(dW, Math.sin(kb))));
      footM = footFromShin(knee, ankle, sbN, L.ank, L.fyaw);
    }
    J['knee' + S] = { p: knee };
    J['ankle' + S] = { p: ankle, m: footM };
    J['toe' + S] = { p: V.add(ankle, M.app(footM, [0, -DIM.ankleH * 0.78, DIM.toe])) };
    J['heel' + S] = { p: V.add(ankle, M.app(footM, [0, -DIM.ankleH * 0.78, -DIM.heel])) };
  }
  // arms
  const order = P.armOrder || ((P.armR && P.armR.at && /L$/.test(P.armR.at)) ? ['L', 'R'] : ['R', 'L']);
  for (const S of order) {
    const s = S === 'L' ? 1 : -1;
    const A = P['arm' + S] || {};
    // shoulder girdle
    let elevGuess = A.e || 0;
    if (A.ik) elevGuess = 0;
    const shrug = (A.shrug || 0) + (A.ik ? 0 : Math.max(0, elevGuess - 80) / 100 * 0.05);
    const pro = (A.pro || 0);
    const shP = V.add(chestP, M.app(Rch, [DIM.shX * s, DIM.shY + shrug, DIM.shZ + pro]));
    let elbow, wrist, bDir;
    if (A.ik) {
      let T;
      const off = A.ik;
      if (A.at) { const j = J[A.at]; T = V.add(j.p, j.m ? M.app(j.m, off) : off); }
      else if (A.fr === 'world') T = off;
      else if (A.fr === 'pelvis') T = V.add(rootP, M.app(Rr, [off[0] * s, off[1], off[2]]));
      else if (A.fr === 'head') T = V.add(J.head.p, M.app(Rhead, [off[0] * s, off[1], off[2]]));
      else T = V.add(chestP, M.app(Rch, [off[0] * s, off[1], off[2]]));
      if (A.atw) T = V.add(T, A.atw);
      const pl = A.pole || [0.6, -0.5, -0.6];
      const pole = A.polefr === 'world' ? pl : M.app(Rch, [pl[0] * s, pl[1], pl[2]]);
      [elbow, wrist] = ik2(shP, T, DIM.uarm, DIM.farm, pole);
      const u = V.norm(V.sub(elbow, shP)), f = V.norm(V.sub(wrist, elbow));
      let bb = V.sub(f, V.mul(u, V.dot(f, u)));
      bDir = V.len(bb) > 1e-3 ? V.norm(bb) : M.app(Rch, [0, 0, 1]);
    } else {
      const [d, b0] = limbDir(A.e || 0, A.a || 0, s);
      let b = hingeBlend(d, b0, A.a || 0, 1);
      if (A.roll) b = M.app(axisRot(d, A.roll * s), b);
      const dW = M.app(Rch, d), bW = M.app(Rch, b);
      elbow = V.add(shP, V.mul(dW, DIM.uarm));
      const eb = (A.bend || 0) * D2R;
      const fD = V.add(V.mul(dW, Math.cos(eb)), V.mul(bW, Math.sin(eb)));
      wrist = V.add(elbow, V.mul(fD, DIM.farm));
      bDir = V.norm(V.sub(V.mul(bW, Math.cos(eb)), V.mul(dW, Math.sin(eb))));
    }
    J['sh' + S] = { p: shP };
    J['elbow' + S] = { p: elbow };
    const fdir = V.norm(V.sub(wrist, elbow));
    // hand frame: Y along forearm (toward fingers), Z = palm normal-ish (toward bend side), wrist flex rotates
    let Hm = frameY(fdir, bDir);
    if (A.fingers) Hm = frameY(A.fingersFr === 'chest' ? M.app(Rch, [A.fingers[0] * s, A.fingers[1], A.fingers[2]]) : A.fingers, A.palm ? (A.fingersFr === 'chest' ? M.app(Rch, A.palm) : A.palm) : [0, 1, 0]);
    const wr = A.wrist || {};
    if (wr.wf) Hm = M.mul(Hm, M.rx(wr.wf));
    if (wr.wd) Hm = M.mul(Hm, M.rz(wr.wd * s));
    if (wr.tw) Hm = M.mul(axisRot(fdir, wr.tw * s), Hm);
    J['wrist' + S] = { p: wrist, m: Hm, hand: A.hand || 'relax', s };
    J['hand' + S] = { p: V.add(wrist, M.app(Hm, [0, DIM.hand * 0.55, 0])), m: Hm };
  }
  return J;
}

module.exports = { V, M, D2R, DIM, setBody, solve, ik2, axisRot, frameY, limbDir };

};
DEF['body'] = function (require, module, exports) {
// bed3d body: primitives (round cones, ellipsoids, boxes) built from solved joints.
'use strict';
const { V, M, frameY } = require('./rig');
const MAT = { skin: 0, shirt: 1, legs: 2, shoe: 3, sole: 4, hair: 5, dark: 6, mat: 7, wood: 8, tie: 9, lip: 10, wall: 11 };
const MATS = [
  { c: '#d9a284', spec: 0.06, pow: 14 }, // skin
  { c: '#9a6646', spec: 0.03, pow: 8 },  // shirt (warm brown, app colour)
  { c: '#3d2d27', spec: 0.06, pow: 16 }, // leggings
  { c: '#ece5dc', spec: 0.08, pow: 20 }, // shoe
  { c: '#cfc3b6', spec: 0.03, pow: 10 }, // sole
  { c: '#3a2519', spec: 0.12, pow: 24 }, // hair
  { c: '#241712', spec: 0.25, pow: 40 }, // eyes
  { c: '#8fa89a', spec: 0.02, pow: 8 },  // yoga mat (sage)
  { c: '#a77b55', spec: 0.08, pow: 20 }, // wood
  { c: '#c46b5a', spec: 0.05, pow: 10 }, // hair tie
  { c: '#b8706a', spec: 0.05, pow: 10 }, // lips
  { c: '#e7dccf', spec: 0.0, pow: 8 },   // wall
];
const rc = (a, b, ra, rb, mat) => ({ t: 'rc', a, b, ra, rb, mat });
const el = (c, m, r, mat) => ({ t: 'el', c, m, r, mat });
const G = (p, ...g) => { p.g = g; return p; };
const GK = [0.04, 0.03, 0.03, 0.035, 0.035, 0.022, 0.016, 0.012, 0.012, 0, 0.008, 0.008];
const at = (j, off) => V.add(j.p, M.app(j.m, off));

function build(J, opts = {}) {
  const P = [];
  const pel = J.pelvis, sp = J.spine, ch = J.chest, hd = J.head;
  // ---- avatar: corpo do usuário (opts.av = { sexo, g, cabelo, barba }) ----
  const A = opts.av || {}, male = A.sexo === 'M';
  const g = Math.max(-0.3, Math.min(1.2, A.g || 0)), gp = Math.max(0, g);
  const f = (k) => 1 + k * g;
  const sc = (r, kx, ky, kz) => [r[0] * f(kx), r[1] * f(ky), r[2] * f(kz)];
  const K = {
    tx: 0.36, tz: 0.48,                    // tronco: largura e profundidade
    belly: male ? 1.05 : 0.8,              // barriga para a frente
    hip: male ? 0.42 : 0.5, glute: male ? 0.35 : 0.55,
    thigh: male ? 0.45 : 0.55, calf: 0.22, uarm: 0.42, farm: 0.16, neck: 0.4, jaw: 0.25,
  };
  const mA = male ? 1.08 : 1; // braços e pescoço um pouco mais grossos no corpo masculino
  const fwd = (male ? 0.05 : 0.032) * gp;
  // torso
  P.push(G(el(at(pel, [0, -0.005, -0.008 + fwd * 0.2]), pel.m, sc([male ? 0.15 : 0.158, 0.105, 0.112], K.hip, 0.05, K.tz), MAT.legs), 0));
  for (const s of [1, -1]) P.push(G(el(at(pel, [(0.062 + 0.022 * gp) * s, -0.045, -0.045 - 0.02 * gp]), pel.m, sc([male ? 0.076 : 0.083, 0.085, male ? 0.07 : 0.078], K.glute, 0.15, K.glute), MAT.legs), 0)); // glutes
  P.push(G(el(at(pel, [0, 0.075, 0.004 + fwd * 0.75]), sp.m, sc([0.142, 0.08, 0.1], K.tx + 0.1, 0.25, K.belly * 0.95), MAT.shirt), 0)); // lower belly / hip top
  P.push(G(el(at(sp, [0, 0.03, 0.006 + fwd * 0.8]), sp.m, sc([male ? 0.135 : 0.13, 0.11, 0.092], K.tx + 0.24, 0.1, K.belly), MAT.shirt), 0)); // waist
  if (gp > 0.08) P.push(G(el(at(sp, [0, -0.035, 0.02 + fwd * 1.0]), sp.m, [0.13 * f(0.6), 0.14 * f(0.35), 0.06 + 0.066 * gp], MAT.shirt), 0)); // barriga
  P.push(G(el(at(ch, [0, 0.045, -0.004 + fwd * 0.25]), ch.m, sc([male ? 0.162 : 0.152, 0.135, male ? 0.108 : 0.104], K.tx * 0.75, 0.05, K.tz * 0.8), MAT.shirt), 0)); // rib cage
  P.push(G(el(at(ch, [0, 0.142, -0.016]), ch.m, sc([male ? 0.168 : 0.152, 0.05, 0.08], 0.3, 0.1, 0.35), MAT.shirt), 0));
  P.push(G(el(at(ch, [0, 0.172, -0.024]), ch.m, sc([male ? 0.115 : 0.1, 0.04, 0.058], 0.35, 0.15, 0.35), MAT.shirt), 0)); // trapezius // shoulder line
  for (const s of [1, -1]) {
    if (male) P.push(G(el(at(ch, [0.058 * s, 0.058, 0.06 + 0.024 * gp]), ch.m, [0.07 * f(0.3), 0.058 * f(0.3), 0.036 * f(0.6)], MAT.shirt), 0)); // peitoral
    else P.push(G(el(at(ch, [0.052 * s, 0.05, 0.072 + 0.02 * gp]), ch.m, [0.058 * f(0.4), 0.05 * f(0.35), 0.042 * f(0.5)], MAT.shirt), 0)); // bust
  }
  // neck + head
  P.push(G(rc(V.add(J.neck.p, M.app(ch.m, [0, -0.02, -0.005])), J.neckTop.p, 0.047 * mA * f(K.neck), 0.04 * mA * f(K.neck * 0.7), MAT.skin), 0, 5));
  P.push(G(el(hd.p, hd.m, [0.077, 0.1, 0.091], MAT.skin), 5));
  P.push(G(el(at(hd, [0, -0.05 - 0.006 * gp, 0.022]), hd.m, sc([male ? 0.064 : 0.06, 0.05, 0.07], K.jaw, K.jaw * 0.6, K.jaw * 0.5), MAT.skin), 5)); // jaw
  P.push(G(el(at(hd, [0, -0.014, 0.084]), M.mul(hd.m, M.rx(-12)), [male ? 0.011 : 0.01, male ? 0.022 : 0.02, male ? 0.015 : 0.014], MAT.skin), 5)); // nose
  for (const s of [1, -1]) {
    P.push(el(at(hd, [0.029 * s, 0.006, 0.082]), hd.m, [0.0085, 0.0085, 0.006], MAT.dark)); // eyes
    P.push(el(at(hd, [0.03 * s, 0.026, 0.082]), M.mul(hd.m, require('./rig').M.rz(-8 * s)), [0.017, male ? 0.0048 : 0.0035, 0.007], MAT.hair)); // brows
    P.push(G(el(at(hd, [0.078 * s, -0.004, -0.004]), hd.m, [0.012, 0.022, 0.016], MAT.skin), 5)); // ears
  }
  const barba = !!A.barba;
  P.push(el(at(hd, [0, -0.052, barba ? 0.086 : 0.081]), hd.m, [0.019, 0.0065, 0.008], MAT.lip));
  if (barba) {
    P.push(G(el(at(hd, [0, -0.047 - 0.006 * gp, 0.028]), hd.m, sc([0.067, 0.054, 0.073], K.jaw, K.jaw * 0.6, K.jaw * 0.5), MAT.hair), 6));
    P.push(el(at(hd, [0, -0.037, 0.086]), hd.m, [0.024, 0.007, 0.009], MAT.hair)); // bigode
  }
  // cabelo: rabo (rabo de cavalo), curto, coque, longo, raspado, careca
  const cab = A.cabelo || (male ? 'curto' : 'rabo');
  if (cab === 'rabo' || cab === 'coque' || cab === 'longo') {
    P.push(G(el(at(hd, [0, 0.022, -0.014]), M.mul(hd.m, M.rx(-8)), [0.084, 0.094, 0.091], MAT.hair), 6));
    P.push(G(el(at(hd, [0, 0.052, 0.035]), M.mul(hd.m, M.rx(-25)), [0.079, 0.045, 0.06], MAT.hair), 6)); // front hairline
  } else if (cab === 'curto') {
    P.push(G(el(at(hd, [0, 0.03, -0.012]), M.mul(hd.m, M.rx(-8)), [0.083, 0.088, 0.09], MAT.hair), 6));
    P.push(G(el(at(hd, [0, 0.06, 0.03]), M.mul(hd.m, M.rx(-25)), [0.075, 0.034, 0.052], MAT.hair), 6));
  } else if (cab === 'raspado') {
    P.push(G(el(at(hd, [0, 0.016, -0.008]), M.mul(hd.m, M.rx(-8)), [0.0795, 0.09, 0.0925], MAT.hair), 6));
  }
  if (cab === 'coque') P.push(G(el(at(hd, [0, 0.07, -0.085]), hd.m, [0.04, 0.038, 0.038], MAT.hair), 6));
  if (cab === 'longo') {
    P.push(G(el(at(hd, [0, -0.06, -0.05]), M.mul(hd.m, M.rx(10)), [0.085, 0.13, 0.05], MAT.hair), 6));
    for (const s of [1, -1]) P.push(G(el(at(hd, [0.07 * s, -0.035, -0.012]), hd.m, [0.022, 0.085, 0.045], MAT.hair), 6));
  }
  if (cab === 'rabo') {
    const tieP = at(hd, [0, 0.055, -0.088]);
    P.push(el(tieP, hd.m, [0.022, 0.022, 0.022], MAT.tie));
    let pony = opts.pony || null;
    if (!pony) { pony = []; let q = tieP; const dn = V.norm(V.add([0, -1, 0], V.mul(M.col(hd.m, 2), -0.35))); for (let i = 0; i < 5; i++) { q = V.add(q, V.mul(V.norm(V.add(dn, V.mul(M.col(hd.m, 2), i === 0 ? -0.8 : -0.1))), 0.045)); pony.push(q); } }
    let prev = tieP; const rads = [0.03, 0.033, 0.03, 0.026, 0.02, 0.013];
    for (let i = 0; i < pony.length; i++) { P.push(G(rc(prev, pony[i], rads[i], rads[i + 1] || 0.01, MAT.hair), 6)); prev = pony[i]; }
  }
  // arms
  for (const S of ['L', 'R']) {
    const sh = J['sh' + S].p, el_ = J['elbow' + S].p, wr = J['wrist' + S];
    const ga = S === 'L' ? 1 : 2, gh = S === 'L' ? 7 : 8;
    const mid = V.lerp(sh, el_, 0.45);
    P.push(G(el(V.add(sh, M.app(ch.m, [0, -0.03, 0])), frameY(V.sub(el_, sh), M.col(ch.m, 2)), [0.045 * mA * f(K.uarm), 0.052 * mA, 0.045 * mA * f(K.uarm)], MAT.shirt), 0, ga)); // deltoid/sleeve cap
    P.push(G(rc(V.lerp(sh, el_, 0.1), mid, 0.047 * mA * f(K.uarm), 0.045 * mA * f(K.uarm), MAT.shirt), ga)); // sleeve
    P.push(G(rc(V.lerp(sh, el_, 0.3), el_, 0.043 * mA * f(K.uarm), 0.035 * mA * f(K.farm), MAT.skin), ga));
    P.push(G(rc(el_, V.lerp(el_, wr.p, 0.45), 0.036 * mA * f(K.farm), 0.034 * mA * f(K.farm), MAT.skin), ga));
    P.push(G(rc(V.lerp(el_, wr.p, 0.45), wr.p, 0.033 * mA * f(K.farm * 0.6), 0.024 * mA, MAT.skin), ga, gh));
    const Hm = wr.m, s = wr.s;
    const kind = wr.hand;
    if (kind === 'fist') {
      P.push(G(el(V.add(wr.p, M.app(Hm, [0, 0.045, 0.004])), Hm, [0.03, 0.045, 0.034], MAT.skin), gh));
      P.push(G(rc(V.add(wr.p, M.app(Hm, [0.022 * -s, 0.018, 0.02])), V.add(wr.p, M.app(Hm, [0.008 * -s, 0.05, 0.032])), 0.011, 0.01, MAT.skin), gh));
    } else {
      const flat = kind === 'flat';
      const r = kind === 'relax' ? [0.016, 0.048, 0.033] : [0.038, 0.05, 0.014];
      P.push(G(el(V.add(wr.p, M.app(Hm, [0, 0.042, 0])), Hm, r, MAT.skin), gh));
      const tip = kind === 'relax' ? [0, 0.098, 0.014] : [0, 0.108, flat ? 0 : 0.012];
      const base = V.add(wr.p, M.app(Hm, [0, 0.068, 0]));
      if (kind === 'relax') P.push(G(rc(base, V.add(wr.p, M.app(Hm, tip)), 0.015, 0.011, MAT.skin), gh));
      else for (const fx of [-0.024, -0.008, 0.008, 0.024]) P.push(G(rc(V.add(wr.p, M.app(Hm, [fx, 0.07, 0])), V.add(wr.p, M.app(Hm, [fx * 1.1, 0.07 + (0.038 - Math.abs(fx) * 0.5), tip[2]])), 0.0095, 0.008, MAT.skin), gh));
      const th = kind === 'relax' ? [0.006 * s, 0.062, 0.03] : [0.05 * s, 0.058, 0.012];
      P.push(G(rc(V.add(wr.p, M.app(Hm, [0.006 * s, 0.018, kind === 'relax' ? 0.018 : 0.004])), V.add(wr.p, M.app(Hm, th)), 0.011, 0.0085, MAT.skin), gh));
    }
  }
  // legs
  for (const S of ['L', 'R']) {
    const hip = J['hip' + S].p, kn = J['knee' + S].p, an = J['ankle' + S];
    const gl = S === 'L' ? 3 : 4, gs = S === 'L' ? 10 : 11;
    P.push(G(rc(hip, kn, 0.08 * f(K.thigh), 0.052 * f(K.thigh * 0.5), MAT.legs), 0, gl));
    P.push(G(rc(kn, an.p, 0.05 * f(K.calf), 0.032 * f(K.calf * 0.4), MAT.legs), gl));
    const sm = frameY(V.sub(kn, an.p), M.col(an.m, 2));
    P.push(G(el(V.add(V.lerp(kn, an.p, 0.3), M.app(sm, [0, 0, -0.016])), sm, [0.046 * f(K.calf), 0.1, 0.044 * f(K.calf)], MAT.legs), gl)); // calf
    const tm = frameY(V.sub(hip, kn), M.col(pel.m, 2));
    P.push(G(el(V.add(V.lerp(hip, kn, 0.45), M.app(tm, [0, 0, 0.01])), tm, [0.072 * f(K.thigh), 0.15, 0.07 * f(K.thigh)], MAT.legs), gl)); // quad
    const fm = an.m;
    P.push(G(el(an.p, fm, [0.035, 0.034, 0.035], MAT.legs), gl, gs));
    P.push(G(rc(V.add(an.p, M.app(fm, [0, -0.032, -0.028])), V.add(an.p, M.app(fm, [0, -0.04, 0.118])), 0.04, 0.032, MAT.shoe), gs));
    P.push(G(el(V.add(an.p, M.app(fm, [0, -0.06, 0.042])), fm, [0.037, 0.0125, 0.108], MAT.sole), gs));
  }
  return P;
}
module.exports = { build, MAT, MATS, GK };

};
DEF['anim'] = function (require, module, exports) {
// bed3d animation: keyframed semantic poses -> periodic cardinal splines, overlap, breathing, ponytail physics.
'use strict';
const { V, M, solve } = require('./rig');

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
function merge(a, b) {
  const o = { ...a };
  for (const k in b) o[k] = isObj(b[k]) && isObj(a[k]) && !('ik' in b[k] && !('ik' in a[k])) && !('e' in b[k] && 'ik' in a[k]) ? merge(a[k], b[k]) : b[k];
  return o;
}
function flatten(p, pre = '', out = {}) {
  for (const k in p) {
    const v = p[k], key = pre ? pre + '.' + k : k;
    if (isObj(v)) flatten(v, key, out);
    else if (Array.isArray(v) && v.every((x) => typeof x === 'number')) v.forEach((x, i) => (out[key + '#' + i] = x));
    else out[key] = v;
  }
  return out;
}
function unflatten(f) {
  const o = {};
  for (const key in f) {
    const [path, idx] = key.split('#');
    const parts = path.split('.');
    let c = o;
    for (let i = 0; i < parts.length - 1; i++) c = c[parts[i]] = c[parts[i]] || {};
    const last = parts[parts.length - 1];
    if (idx != null) { (c[last] = c[last] || [])[+idx] = f[key]; } else c[last] = f[key];
  }
  return o;
}
const LIMBS = ['armL', 'armR', 'legL', 'legR'];

// Convert FK limb specs to IK targets (so a limb can switch modes between keys).
function harmonize(poses) {
  for (const L of LIMBS) {
    const isArm = L.startsWith('arm'), s = L.endsWith('L') ? 1 : -1, S = L.slice(-1);
    const anyIK = poses.some((p) => p[L] && p[L].ik), anyFK = poses.some((p) => !p[L] || !p[L].ik);
    const anyAt = poses.some((p) => p[L] && p[L].at);
    if (!(anyIK && anyFK) && !anyAt) continue;
    const ref = poses.find((p) => p[L] && p[L].ik)[L];
    const frame = isArm ? (ref.fr === 'world' && !anyAt ? 'world' : ref.fr === 'pelvis' && !anyAt ? 'pelvis' : 'chest') : 'world';
    const conv = poses.map((p) => {
      if (p[L] && p[L].ik && !p[L].at && (p[L].fr || 'chest') === frame && isArm) return null;
      const J = solve(p);
      if (isArm) {
        const w = J['wrist' + S].p;
        let off;
        if (frame === 'world') off = w;
        else if (frame === 'pelvis') { const l = M.app(M.T(J.pelvis.m), V.sub(w, J.pelvis.p)); off = [l[0] * s, l[1], l[2]]; }
        else { const l = M.app(M.T(J.chest.m), V.sub(w, J.chest.p)); off = [l[0] * s, l[1], l[2]]; }
        const el = M.app(M.T(J.chest.m), V.sub(J['elbow' + S].p, V.lerp(J['sh' + S].p, w, 0.5)));
        return { ik: off, fr: frame, pole: [el[0] * s, el[1], el[2]] };
      }
      const kn = V.sub(J['knee' + S].p, V.lerp(J['hip' + S].p, J['ankle' + S].p, 0.5));
      const planted = p[L] && p[L].ik && !p[L].fr && !p[L].free;
      if (planted) return { ik: p[L].ik, air: p[L].air || 0, pole: kn, polefr: 'world', heel: p[L].heel || 0, fy: p[L].fy, ank: p[L].ank };
      return { ik: J['ankle' + S].p, air: 1, pole: kn, polefr: 'world', ank: p[L] && p[L].ank != null ? p[L].ank : 0, fy: p[L] && p[L].fy != null ? p[L].fy : (p.root && p.root.yaw || 0) + s * 7 };
    });
    poses.forEach((p, i) => {
      if (!conv[i]) return;
      const keep = {}; for (const k of ['hand', 'wrist', 'shrug', 'pro', 'ank', 'heel', 'fy', 'fingers', 'palm', 'fingersFr']) if (p[L] && p[L][k] != null) keep[k] = p[L][k];
      p[L] = { ...keep, ...conv[i] };
      for (const k in p[L]) if (p[L][k] === undefined) delete p[L][k];
    });
  }
}

function makeTrack(ex) {
  const dur = ex.dur;
  let keys = ex.keys.map((k) => ({ ...k }));
  if (keys[0].t !== 0) keys.unshift({ ...keys[keys.length - 1], t: 0 });
  if (keys[keys.length - 1].t < dur - 1e-6) keys.push({ ...keys[0], t: dur });
  const poses = keys.map((k) => { const { t, hold, tens, ...p } = k; return merge(ex.base || {}, p); });
  harmonize(poses);
  const flats = poses.map((p) => flatten(p));
  const names = new Set(); flats.forEach((f) => Object.keys(f).forEach((n) => names.add(n)));
  // defaults for missing numeric channels = 0 except root.y etc handled by rig defaults; fill from neighbours
  const chans = {};
  for (const n of names) {
    const vals = flats.map((f) => f[n]);
    const numeric = vals.some((v) => typeof v === 'number');
    if (numeric) {
      const def = n === 'root.y' ? 0.95 : 0;
      chans[n] = { num: true, v: vals.map((v) => (typeof v === 'number' ? v : def)) };
    } else chans[n] = { num: false, v: vals };
  }
  const ts = keys.map((k) => k.t), N = keys.length; // last == first (periodic)
  const holds = keys.map((k) => !!k.hold), tens = keys.map((k) => (k.tens == null ? (ex.tens == null ? 0.15 : ex.tens) : k.tens));
  function tangent(v, i) {
    if (holds[i]) return 0;
    // periodic: index N-1 equals 0
    const ip = i === 0 ? N - 2 : i - 1, inx = i === N - 1 ? 1 : i + 1;
    const tp = i === 0 ? ts[N - 2] - dur : ts[ip], tn = i === N - 1 ? ts[1] + dur : ts[inx];
    return (1 - tens[i]) * (v[inx] - v[ip]) / (tn - tp);
  }
  for (const n in chans) if (chans[n].num) { const v = chans[n].v; v[N - 1] = v[0]; chans[n].m = v.map((_, i) => tangent(v, i)); }
  function sample(t) {
    t = ((t % dur) + dur) % dur;
    let i = 0; while (i < N - 2 && ts[i + 1] <= t) i++;
    const t0 = ts[i], t1 = ts[i + 1], h = t1 - t0, u = h > 0 ? (t - t0) / h : 0;
    const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
    const f = {};
    for (const n in chans) {
      const c = chans[n];
      if (c.num) f[n] = h00 * c.v[i] + h10 * h * c.m[i] + h01 * c.v[i + 1] + h11 * h * c.m[i + 1];
      else f[n] = u < 0.5 ? (c.v[i] !== undefined ? c.v[i] : c.v[i + 1]) : (c.v[i + 1] !== undefined ? c.v[i + 1] : c.v[i]);
    }
    return f;
  }
  return { sample, dur };
}

function poseAt(track, ex, t) {
  const f = track.sample(t);
  const lagA = ex.lag == null ? 0.05 : ex.lag, lagH = ex.lagHead == null ? 0.035 : ex.lagHead;
  if (lagA || lagH) {
    const fa = lagA ? track.sample(t - lagA) : f, fh = lagH ? track.sample(t - lagH) : f;
    const lagArm = {};
    for (const S of ['L', 'R']) lagArm[S] = lagA && !(f['arm' + S + '.fr'] === 'world' || f['arm' + S + '.at']);
    for (const n in f) {
      const m = /^arm([LR])\./.exec(n);
      if (m && lagArm[m[1]] && typeof f[n] === 'number') f[n] = fa[n];
      if (lagH && n.startsWith('head.')) f[n] = fh[n];
    }
  }
  const p = unflatten(f);
  // breathing
  const cyc = Math.max(1, Math.round(ex.dur / (ex.breath || 3.6)));
  const b = Math.sin(2 * Math.PI * cyc * t / ex.dur);
  p.chest = p.chest || {}; p.chest.bend = (p.chest.bend || 0) - 1.0 * b;
  for (const S of ['L', 'R']) { const a = p['arm' + S] = p['arm' + S] || {}; a.shrug = (a.shrug || 0) + 0.003 * b; }
  return p;
}

// ponytail: verlet chain anchored to the hair tie, simulated over 3 loops; returns fn(frameIndex)->points
function ponySim(track, ex, fps) {
  const n = 5, seg = 0.045, dt = 1 / fps / 4, frames = Math.round(ex.dur * fps);
  const tieOf = (J) => V.add(J.head.p, M.app(J.head.m, [0, 0.055, -0.088]));
  const J0 = solve(poseAt(track, ex, 0));
  let tie = tieOf(J0);
  const back = M.col(J0.head.m, 2);
  let pts = [], prev = [];
  for (let i = 0; i < n; i++) { const q = V.add(tie, V.add(V.mul([0, -1, 0], seg * (i + 1)), V.mul(back, -0.03 * (i + 1)))); pts.push(q); prev.push(q); }
  const out = [];
  const total = frames * 3;
  for (let fi = 0; fi < total; fi++) {
    const tA = fi / fps;
    const JA = solve(poseAt(track, ex, tA)), JB = solve(poseAt(track, ex, tA + 1 / fps));
    const tA_ = tieOf(JA), tB_ = tieOf(JB);
    for (let sub = 0; sub < 4; sub++) {
      const a = (sub + 1) / 4;
      tie = V.lerp(tA_, tB_, a);
      const hm = JA.head.m;
      const headC = V.add(JA.head.p, M.app(hm, [0, 0.01, -0.005]));
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = prev[i];
        const vel = V.mul(V.sub(p, q), 0.965);
        const nx = V.add(V.add(p, vel), [0, -9.8 * dt * dt, 0]);
        prev[i] = p; pts[i] = nx;
      }
      for (let it = 0; it < 4; it++) {
        let anchor = tie;
        for (let i = 0; i < n; i++) {
          const d = V.sub(pts[i], anchor); const L = V.len(d) || 1e-6;
          pts[i] = V.add(anchor, V.mul(d, seg / L));
          // keep out of the head (sphere)
          const hc = V.sub(pts[i], headC); const hl = V.len(hc);
          if (hl < 0.1) pts[i] = V.add(headC, V.mul(hc, 0.1 / (hl || 1)));
          // floor
          if (pts[i][1] < 0.02) pts[i][1] = 0.02;
          anchor = pts[i];
        }
      }
    }
    if (fi >= frames * 2) out.push(pts.map((p) => p.slice()));
  }
  return (k) => out[k % frames];
}

module.exports = { makeTrack, poseAt, ponySim, merge };

};
DEF['ex/lib'] = function (require, module, exports) {
// shared poses + helpers for exercise definitions
'use strict';
const clone = (x) => JSON.parse(JSON.stringify(x));
const SW = { L: 'R', R: 'L' };
function mirrorPose(p) {
  const o = {};
  for (const k in p) {
    const v = clone(p[k]);
    if (k === 'armL' || k === 'armR' || k === 'legL' || k === 'legR') {
      const nk = k.slice(0, 3) + SW[k[3]];
      if (v.ik && (v.fr === 'world' || (k.startsWith('leg') && v.fr !== 'pelvis'))) v.ik[0] = -v.ik[0];
      if (v.at) { v.at = v.at.replace(/[LR]$/, (m) => SW[m]); if (v.ik) v.ik[0] = -v.ik[0]; }
      if (v.atw) v.atw[0] = -v.atw[0];
      if (v.pole && v.polefr === 'world') v.pole[0] = -v.pole[0];
      if (v.fy != null) v.fy = -v.fy;
      o[nk] = v;
    } else if (k === 'root') { for (const q of ['x', 'yaw', 'roll']) if (v[q] != null) v[q] = -v[q]; o[k] = v; }
    else if (k === 'sp' || k === 'chest') { for (const q of ['side', 'twist']) if (v[q] != null) v[q] = -v[q]; o[k] = v; }
    else if (k === 'head') { for (const q of ['tilt', 'turn']) if (v[q] != null) v[q] = -v[q]; o[k] = v; }
    else if (k === 'armOrder') o[k] = v.map((s) => SW[s]);
    else o[k] = v;
  }
  return o;
}
// keys for one side over [0,half], mirrored copy over [half, 2*half]
function bothSides(keys, half) {
  const a = keys.filter((k) => k.t < half - 1e-6).map(clone);
  const b = a.map((k) => ({ ...mirrorPose(k), t: k.t + half, hold: k.hold, tens: k.tens }));
  return a.concat(b);
}
const feet = (w = 0.1, z = 0, turn = 8) => ({ legL: { ik: [w, 0.072, z], fy: turn }, legR: { ik: [-w, 0.072, z], fy: -turn } });
const RELAX = { armL: { e: 5, a: 10, bend: 14, hand: 'relax' }, armR: { e: 5, a: 10, bend: 14, hand: 'relax' } };
const STAND = { root: { y: 0.945 }, ...feet(), ...RELAX, head: { nod: 2 } };
module.exports = { clone, mirrorPose, bothSides, feet, RELAX, STAND };
const { solve, V } = require('../rig');
// world positions of shoulders for a pose
function shoulders(p) { const J = solve(p); return { L: J.shL.p, R: J.shR.p, J }; }
// place root so the lowest point among given joints sits at floor y (default toes), optional anchor z
function grounded(p, joints = ['toeL', 'toeR'], y = 0.012, anchor) {
  const J = solve(p);
  let lo = Infinity, az = 0; for (const j of joints) { if (J[j].p[1] < lo) { lo = J[j].p[1]; az = J[j].p[2]; } }
  const r = { ...(p.root || {}) };
  r.y = (r.y == null ? 0.95 : r.y) + (y - lo);
  if (anchor != null) r.z = (r.z || 0) + (anchor - az);
  return { ...p, root: r };
}
// hands flat on the floor under the shoulders (world targets)
function handsFloor(p, dz = 0, dx = 0.02, fingers = [0, 0, 1], y = 0.032) {
  const { L, R } = shoulders(p);
  return { armL: { ik: [L[0] + dx, y, L[2] + dz], fr: 'world', hand: 'flat', fingers, pole: [0.25, 0, -1], polefr: 'world' },
           armR: { ik: [R[0] - dx, y, R[2] + dz], fr: 'world', hand: 'flat', fingers, pole: [-0.25, 0, -1], polefr: 'world' } };
}
const SUPINE = { root: { y: 0.12, pitch: -90 }, legL: { e: 0, a: 3, bend: 2, ank: 25 }, legR: { e: 0, a: 3, bend: 2, ank: 25 },
  armL: { e: 10, a: 20, bend: 8, hand: 'relax' }, armR: { e: 10, a: 20, bend: 8, hand: 'relax' }, head: { nod: 4 } };
const PRONE = { root: { y: 0.125, pitch: 90 }, legL: { e: 0, a: 3, bend: 0, ank: 60 }, legR: { e: 0, a: 3, bend: 0, ank: 60 },
  armL: { e: 10, a: 25, bend: 10, hand: 'relax' }, armR: { e: 10, a: 25, bend: 10, hand: 'relax' }, head: { nod: -15, turn: 0 } };
const MAT = (z = 0, yaw = 0, l = 0.95) => ({ t: 'mat', z, yaw, l, w: 0.34 });
Object.assign(module.exports, { shoulders, grounded, handsFloor, SUPINE, PRONE, MAT });

};
DEF['ex/treino-helpers'] = function (require, module, exports) {
'use strict';
const { grounded, shoulders } = require('./lib');
function plank(pitch, toeZ = -0.75, extra = {}) {
  const p = { root: { y: 0.5, z: 0, pitch }, legL: { e: 0, a: 2, bend: 0, ank: 5 }, legR: { e: 0, a: 2, bend: 0, ank: 5 }, head: { nod: -6 }, ...extra };
  return grounded(p, ['toeL', 'toeR'], 0.01, toeZ);
}
function plankSh(shY, toeZ = -0.75, extra = {}) {
  let lo = 60, hi = 95, p;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; p = plank(m, toeZ, extra); const y = shoulders(p).L[1]; if (y > shY) lo = m; else hi = m; }
  return p;
}
module.exports = { plank, plankSh };

};
DEF['ex/alongamento'] = function (require, module, exports) {
'use strict';
const { bothSides, feet, RELAX, STAND, clone, mirrorPose, grounded, handsFloor, SUPINE, PRONE, MAT } = require('./lib');
const E = {};
const R0 = (o = {}) => ({ ...RELAX, ...o });
const HIP = (side = 'L', extra = {}) => ({ ['arm' + side]: { ik: [0.175, 0.04, -0.03], fr: 'pelvis', pole: [0.9, 0.05, -0.45], hand: 'open', wrist: { wf: -10 }, ...extra } });
const HIPS = { ...HIP('L'), ...HIP('R') };

// ---------------- Alongamento final A ----------------
// Pescoço
{
  const handHead = { armR: { ik: [-0.075, 0.035, 0.005], fr: 'head', pole: [0.9, 0.35, 0.15], hand: 'open' } };
  E['alo-pescoco'] = { dur: 11, cam: { yaw: 14, pitch: 6 }, base: STAND, keys: bothSides([
    { t: 0, ...R0() },
    { t: 0.6, ...R0(), hold: true },
    { t: 1.4, armR: { e: 100, a: 70, bend: 95, hand: 'open' }, head: { tilt: -6 } },
    { t: 2.0, ...handHead, head: { tilt: -18, nod: 4 }, armL: { e: 8, a: 14, bend: 10, shrug: -0.01, hand: 'relax' } },
    { t: 3.0, ...handHead, head: { tilt: -34, nod: 6 }, armL: { e: 9, a: 16, bend: 8, shrug: -0.015, hand: 'relax' } },
    { t: 4.6, ...handHead, head: { tilt: -36, nod: 7 }, armL: { e: 9, a: 16, bend: 8, shrug: -0.015, hand: 'relax' }, hold: true },
    { t: 5.0, armR: { e: 70, a: 60, bend: 60, hand: 'relax' }, head: { tilt: -14, nod: 4 } },
  ], 5.5) };
}
// Ombro com braço cruzado
{
  const cross = (a) => ({ armR: { e: 90, a, bend: 6, hand: 'relax', pro: 0.015 }, armL: { ik: [0.0, 0.0, 0.045], at: 'elbowR', pole: [0.35, -0.85, 0.3], hand: 'open' }, head: { turn: 18 }, sp: { twist: -4 } });
  E['alo-ombro'] = { dur: 11, cam: { yaw: 28, pitch: 8 }, base: STAND, keys: bothSides([
    { t: 0, ...R0() },
    { t: 0.5, ...R0(), hold: true },
    { t: 1.2, armR: { e: 85, a: 15, bend: 20, hand: 'relax' }, armL: { e: 40, a: 5, bend: 70, hand: 'open' } },
    { t: 1.9, ...cross(-52) },
    { t: 2.8, ...cross(-68) },
    { t: 4.4, ...cross(-72), hold: true },
    { t: 5.0, armR: { e: 60, a: 0, bend: 25, hand: 'relax' }, armL: { e: 25, a: 10, bend: 35, hand: 'relax' } },
  ], 5.5) };
}
// Tríceps atrás da cabeça
{
  const top = (a) => ({ armR: { e: 174, a, bend: 140, hand: 'relax', wrist: { wf: 10 } }, armL: { ik: [0.01, 0.045, 0.0], at: 'elbowR', pole: [0.4, 0.7, 0.6], hand: 'open' }, head: { nod: 14, tilt: -3 }, sp: { side: 3 } });
  E['alo-triceps'] = { dur: 12, cam: { yaw: 22, pitch: 4 }, base: STAND, keys: bothSides([
    { t: 0, ...R0() },
    { t: 0.5, ...R0(), hold: true },
    { t: 1.2, armR: { e: 125, a: 30, bend: 60, hand: 'relax' }, armL: { e: 40, a: 15, bend: 50, hand: 'relax' } },
    { t: 1.9, ...top(-4) },
    { t: 3.0, ...top(-14) },
    { t: 4.6, ...top(-16), hold: true },
    { t: 5.3, armR: { e: 100, a: 40, bend: 60, hand: 'relax' }, armL: { e: 25, a: 10, bend: 30, hand: 'relax' } },
  ], 6) };
}
// Inclinação lateral do tronco
{
  const over = (side, ae, aa) => ({ armR: { e: ae, a: aa, bend: 22, roll: 180, hand: 'open' }, ...HIP('L'), sp: { side, lo: 0.55 }, root: { y: 0.945, x: -side * 0.0018, roll: side * 0.15 }, head: { tilt: side * 0.3, nod: 3 } });
  E['alo-lateral'] = { dur: 12, cam: { yaw: 6, pitch: 4 }, base: { ...STAND, ...feet(0.14) }, keys: bothSides([
    { t: 0, ...R0() },
    { t: 0.5, ...R0(), hold: true },
    { t: 1.3, armR: { e: 120, a: 75, bend: 15, hand: 'open' }, ...HIP('L') },
    { t: 2.1, ...over(8, 168, -10) },
    { t: 3.0, ...over(22, 160, -50) },
    { t: 4.6, ...over(24, 158, -55), hold: true },
    { t: 5.3, armR: { e: 110, a: 80, bend: 15, hand: 'open' }, armL: { e: 15, a: 20, bend: 25, hand: 'relax' } },
  ], 6) };
}
// Quadríceps em pé
{
  const stand1 = { root: { y: 0.945, x: 0.045 }, legL: { ik: [0.08, 0.072, 0], fy: 6 } };
  const hold = (sway) => ({ ...stand1, root: { y: 0.948, x: 0.05 + sway, roll: sway * 20 }, legR: { e: 6, a: 180, bend: 152, ank: 35 }, armR: { ik: [0, 0.02, -0.04], at: 'ankleR', pole: [0.4, -0.2, -0.9], hand: 'fist' }, armL: { e: 75, a: 80, bend: 12, hand: 'open' }, sp: { bend: 2 } });
  E['alo-quadriceps'] = { dur: 13, cam: { yaw: -78, pitch: 6 }, base: STAND, keys: bothSides([
    { t: 0, ...R0() },
    { t: 0.5, ...R0(), ...stand1, hold: true },
    { t: 1.2, ...stand1, legR: { e: 4, a: 180, bend: 95, ank: 25 }, armR: { e: 30, a: 160, bend: 30, hand: 'open' }, armL: { e: 40, a: 70, bend: 15, hand: 'open' } },
    { t: 1.9, ...hold(0) },
    { t: 3.2, ...hold(0.008) },
    { t: 4.5, ...hold(-0.004) },
    { t: 5.2, ...stand1, legR: { e: 4, a: 180, bend: 100, ank: 25 }, armR: { e: 25, a: 150, bend: 25, hand: 'relax' }, armL: { e: 35, a: 70, bend: 15, hand: 'open' } },
    { t: 5.9, ...R0(), ...stand1, legR: { ik: [-0.1, 0.072, 0], fy: -7 } },
  ], 6.5) };
}
// Posterior da coxa sentado
{
  const SIT = { root: { y: 0.16, pitch: -6 }, legL: { e: 86, a: 4, bend: 2, ank: -8 }, legR: { e: 86, a: 4, bend: 2, ank: -8 }, head: { nod: 6 } };
  const LG = (e) => ({ legL: { e, a: 4, bend: 2, ank: -8 }, legR: { e, a: 4, bend: 2, ank: -8 } });
  const hands = (z, y) => ({ armL: { ik: [0.11, y, z], fr: 'world', hand: 'open', pole: [0.6, -0.4, -0.5] }, armR: { ik: [-0.11, y, z], fr: 'world', hand: 'open', pole: [0.6, -0.4, -0.5] } });
  E['alo-posterior'] = { dur: 9, floor: true, cam: { yaw: -80, pitch: 12 }, props: [MAT(0.25)], base: SIT, keys: [
    { t: 0, ...hands(0.3, 0.2) },
    { t: 0.8, ...hands(0.3, 0.2), hold: true },
    { t: 1.6, ...hands(0.42, 0.18), ...LG(84), root: { y: 0.16, pitch: -8 }, sp: { bend: -4 }, head: { nod: -4 } }, // grow tall
    { t: 3.2, ...hands(0.68, 0.15), ...LG(86 + 32), root: { y: 0.16, pitch: 26 }, sp: { bend: 26 }, head: { nod: 14 } },
    { t: 5.6, ...hands(0.74, 0.14), ...LG(86 + 36), root: { y: 0.16, pitch: 30 }, sp: { bend: 30 }, head: { nod: 16 }, hold: true },
    { t: 7.4, ...hands(0.34, 0.2) },
  ] };
}
// Panturrilha em afundo
{
  const st = { ...feet(0.1) };
  const lunge = (dz, y) => ({ legR: { ik: [-0.11, 0.072, 0.36], fy: -4 }, legL: { ik: [0.11, 0.072, -0.5], fy: 10 }, root: { y, z: dz, pitch: 14 }, armL: { ik: [0.03, 0.05, 0.02], at: 'kneeR', hand: 'open', pole: [0.4, -0.5, 0.3] }, armR: { ik: [-0.03, 0.05, 0.02], at: 'kneeR', hand: 'open', pole: [0.6, -0.5, 0.2] }, head: { nod: -8 } });
  E['alo-panturrilha'] = { dur: 14, cam: { yaw: -80, pitch: 6 }, base: STAND, keys: bothSides([
    { t: 0, ...R0(), ...st },
    { t: 0.4, ...R0(), ...st, hold: true },
    { t: 1.0, ...R0(), legR: { ik: [-0.11, 0.17, 0.2], air: 1, ank: 0, fy: -4 }, root: { y: 0.94, z: -0.02 } },
    { t: 1.6, ...lunge(-0.06, 0.9) },
    { t: 2.8, ...lunge(0.07, 0.8) },
    { t: 4.8, ...lunge(0.08, 0.795), hold: true },
    { t: 5.6, ...lunge(-0.07, 0.9) },
    { t: 6.3, ...R0(), legR: { ik: [-0.11, 0.17, 0.15], air: 1, ank: 0, fy: -4 }, root: { y: 0.94, z: -0.02 } },
  ], 7) };
}
// Joelho ao peito deitado
{
  const hug = (e) => ({ legR: { e, a: 2, bend: 128, ank: 20 }, armL: { ik: [0.07, 0.04, 0.03], at: 'kneeR', hand: 'open', pole: [0.8, 0.3, 0.2] }, armR: { ik: [-0.07, 0.04, 0.03], at: 'kneeR', hand: 'open', pole: [0.8, 0.3, 0.2] }, head: { nod: 8 } });
  E['alo-joelho'] = { dur: 13, floor: true, cam: { yaw: -82, pitch: 16 }, props: [MAT(-0.25, 0, 1.0)], base: SUPINE, keys: bothSides([
    { t: 0 },
    { t: 0.6, hold: true },
    { t: 1.4, legR: { e: 70, a: 2, bend: 95, ank: 15 }, armL: { e: 30, a: 15, bend: 30, hand: 'open' }, armR: { e: 30, a: 15, bend: 30, hand: 'open' } },
    { t: 2.2, ...hug(118) },
    { t: 4.6, ...hug(126), hold: true },
    { t: 5.4, legR: { e: 60, a: 2, bend: 70, ank: 15 }, armL: { e: 25, a: 15, bend: 25, hand: 'open' }, armR: { e: 25, a: 15, bend: 25, hand: 'open' } },
  ], 6.5) };
}

// ---------------- Alongamento final B ----------------
// Peitoral com mãos atrás
{
  const back = (z, y) => ({ armL: { ik: [0.005, y, z], fr: 'pelvis', pole: [0.6, -0.3, -0.7], hand: 'open', shrug: -0.008, pro: -0.02 }, armR: { ik: [0.005, y, z], fr: 'pelvis', pole: [0.6, -0.3, -0.7], hand: 'open', shrug: -0.008, pro: -0.02 } });
  E['fin-peitoral'] = { dur: 8, cam: { yaw: -125, pitch: 8 }, base: STAND, keys: [
    { t: 0, ...R0() },
    { t: 0.6, ...R0(), hold: true },
    { t: 1.5, ...back(-0.16, -0.06) },
    { t: 2.5, ...back(-0.33, -0.02), chest: { bend: -10 }, head: { nod: -14 } },
    { t: 5.4, ...back(-0.35, 0.0), chest: { bend: -11 }, head: { nod: -15 }, hold: true },
    { t: 6.4, ...back(-0.16, -0.07) },
    { t: 7.3, ...R0() },
  ] };
}
// Antebraço e punho
{
  const st = (wf) => ({ armR: { e: 88, a: 6, bend: 2, hand: 'open', wrist: { wf } }, armL: { ik: [0, 0.075, -0.012], at: 'handR', hand: 'open', pole: [0.4, -0.9, 0.1] }, head: { nod: 8 } });
  E['fin-antebraco'] = { dur: 11, cam: { yaw: -40, pitch: 8 }, base: STAND, keys: bothSides([
    { t: 0, ...R0() },
    { t: 0.5, ...R0(), hold: true },
    { t: 1.3, armR: { e: 80, a: 6, bend: 8, hand: 'open' }, armL: { e: 50, a: -10, bend: 60, hand: 'open' } },
    { t: 2.0, ...st(-20) },
    { t: 2.8, ...st(-62) },
    { t: 4.6, ...st(-66), hold: true },
    { t: 5.0, armR: { e: 55, a: 6, bend: 15, hand: 'open' }, armL: { e: 30, a: 0, bend: 40, hand: 'relax' } },
  ], 5.5) };
}
// Borboleta sentado
{
  const SIT = { root: { y: 0.135, pitch: -4 }, head: { nod: 6 } };
  const legs = (up, zf) => ({ legL: { ik: [0.045, 0.085, zf], air: 1, ank: 25, pole: [1, up, 0.35], polefr: 'world', fy: -50 }, legR: { ik: [-0.045, 0.085, zf], air: 1, ank: 25, pole: [-1, up, 0.35], polefr: 'world', fy: 50 } });
  const hands = (zf) => ({ armL: { ik: [0.04, 0.13, zf + 0.06], fr: 'world', hand: 'open', pole: [0.7, -0.5, 0.1] }, armR: { ik: [-0.04, 0.13, zf + 0.06], fr: 'world', hand: 'open', pole: [0.7, -0.5, 0.1] } });
  E['fin-borboleta'] = { dur: 8, floor: true, cam: { yaw: 28, pitch: 16 }, props: [MAT(0.1, 0, 0.7)], base: SIT, keys: [
    { t: 0, ...legs(0.9, 0.32), ...hands(0.32) },
    { t: 1.0, ...legs(0.35, 0.32), ...hands(0.32) },
    { t: 2.0, ...legs(0.8, 0.32), ...hands(0.32) },
    { t: 3.0, ...legs(0.3, 0.3), ...hands(0.3), root: { y: 0.135, pitch: 12 }, sp: { bend: 10 }, head: { nod: 12 } },
    { t: 5.0, ...legs(0.25, 0.3), ...hands(0.3), root: { y: 0.135, pitch: 14 }, sp: { bend: 12 }, head: { nod: 14 }, hold: true },
    { t: 6.4, ...legs(0.6, 0.32), ...hands(0.32) },
  ] };
}
// Glúteo sentado
{
  const SIT = { root: { y: 0.135, pitch: -4 }, legL: { e: 92, a: 4, bend: 3, ank: -6 }, legR: { e: 92, a: 4, bend: 3, ank: -6 }, head: { nod: 5 } };
  const floorH = { armL: { ik: [0.2, 0.034, -0.16], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [0, 0, -1], polefr: 'world' }, armR: { ik: [-0.2, 0.034, -0.16], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [0, 0, -1], polefr: 'world' } };
  const hug = (z) => ({ legR: { ik: [-0.07, 0.09, z], air: 1, ank: 10, pole: [0, 1, 0.3], polefr: 'world' }, armL: { ik: [0.02, 0.0, 0.06], at: 'kneeR', hand: 'open', pole: [0.8, -0.3, 0.2] }, armR: { ik: [-0.05, -0.02, 0.05], at: 'kneeR', hand: 'open', pole: [0.8, -0.3, 0.2] }, sp: { bend: -2 } });
  E['fin-gluteo'] = { dur: 12, floor: true, cam: { yaw: -58, pitch: 12 }, props: [MAT(0.2)], base: SIT, keys: bothSides([
    { t: 0, ...floorH },
    { t: 0.5, ...floorH, hold: true },
    { t: 1.3, ...floorH, legR: { ik: [-0.08, 0.1, 0.45], air: 1, ank: 0, pole: [0, 1, 0.5], polefr: 'world' } },
    { t: 2.1, ...hug(0.25) },
    { t: 4.4, ...hug(0.2), hold: true },
    { t: 5.3, ...floorH, legR: { ik: [-0.08, 0.1, 0.45], air: 1, ank: 0, pole: [0, 1, 0.5], polefr: 'world' } },
  ], 6) };
}
// Lombar: joelhos ao peito (balançar)
{
  const hug = { legL: { e: 112, a: 6, bend: 125, ank: 15 }, legR: { e: 112, a: 6, bend: 125, ank: 15 }, armL: { ik: [0.0, 0.04, 0.03], at: 'kneeL', hand: 'open', pole: [0.8, 0.4, 0.2] }, armR: { ik: [0.0, 0.04, 0.03], at: 'kneeR', hand: 'open', pole: [0.8, 0.4, 0.2] }, head: { nod: 6 } };
  E['fin-lombar'] = { dur: 8, floor: true, cam: { yaw: -55, pitch: 22 }, props: [MAT(-0.2, 0, 0.9)], base: { ...SUPINE, ...hug }, keys: [
    { t: 0, root: { y: 0.12, pitch: -90 } },
    { t: 2, root: { y: 0.125, pitch: -90, roll: 12, x: 0.02 }, head: { nod: 6, turn: 8 } },
    { t: 4, root: { y: 0.12, pitch: -90 } },
    { t: 6, root: { y: 0.125, pitch: -90, roll: -12, x: -0.02 }, head: { nod: 6, turn: -8 } },
  ] };
}
// Adutor com agachamento lateral
{
  const wide = { legL: { ik: [0.42, 0.072, 0], fy: 28 }, legR: { ik: [-0.42, 0.072, 0], fy: -28 } };
  const handsK = { armL: { ik: [0, 0.08, 0.03], at: 'kneeL', hand: 'open', pole: [0.8, -0.4, 0.2] }, armR: { ik: [0, 0.08, 0.03], at: 'kneeR', hand: 'open', pole: [0.8, -0.4, 0.2] } };
  const side = (x) => ({ root: { x, y: 0.66, pitch: 14, roll: -x * 25 }, sp: { side: x * 25 }, head: { tilt: x * 20 } });
  E['fin-adutor'] = { dur: 12, cam: { yaw: 4, pitch: 8 }, base: { ...STAND, ...wide, ...handsK, root: { y: 0.84, pitch: 6 } }, keys: [
    { t: 0 },
    { t: 0.6, hold: true },
    { t: 1.8, ...side(0.2) },
    { t: 4.6, ...side(0.215), hold: true },
    { t: 5.6, root: { y: 0.82, pitch: 8 } },
    { t: 6.6, root: { y: 0.82, pitch: 8 }, hold: true },
    { t: 7.8, ...side(-0.2) },
    { t: 10.6, ...side(-0.215), hold: true },
    { t: 11.6 },
  ] };
}
// Flexor do quadril ajoelhado
{
  const kneel = (z, y, up, back) => ({ root: { y, z, pitch: -2 }, legR: { ik: [-0.11, 0.072, 0.45], fy: -4 }, legL: { e: back, a: 180, bend: 96, ank: 70 }, armL: up ? { e: 172, a: 14, bend: 6, hand: 'open' } : { ik: [0.02, 0.06, 0.02], at: 'kneeR', hand: 'open', pole: [0.6, -0.5, 0.2] }, armR: up ? { e: 172, a: 14, bend: 6, hand: 'open' } : { ik: [-0.02, 0.06, 0.02], at: 'kneeR', hand: 'open', pole: [0.6, -0.5, 0.2] }, chest: { bend: up ? -6 : 0 }, head: { nod: up ? -6 : 4 } });
  const tall = { root: { y: 0.5, z: 0, pitch: 0 }, legL: { e: 2, a: 180, bend: 92, ank: 70 }, legR: { e: 2, a: 180, bend: 92, ank: 70 }, armL: { e: 8, a: 12, bend: 14, hand: 'relax' }, armR: { e: 8, a: 12, bend: 14, hand: 'relax' } };
  E['fin-flexor'] = { dur: 14, floor: true, cam: { yaw: -80, pitch: 8 }, props: [MAT(0)], base: {}, keys: bothSides([
    { t: 0, ...tall },
    { t: 0.5, ...tall, hold: true },
    { t: 1.1, ...tall, legR: { e: 60, a: 0, bend: 80, ank: 0 } },
    { t: 1.7, ...kneel(0.02, 0.5, false, 14) },
    { t: 2.6, ...kneel(0.05, 0.5, true, 18) },
    { t: 3.6, ...kneel(0.1, 0.47, true, 28) },
    { t: 5.4, ...kneel(0.105, 0.468, true, 29), hold: true },
    { t: 6.2, ...kneel(0.02, 0.5, false, 14) },
    { t: 6.6, ...tall, legR: { e: 60, a: 0, bend: 80, ank: 0 } },
  ], 7) };
}
// Corpo todo deitado
{
  const reach = (k) => ({ armL: { e: 172 + k, a: 12, bend: 4, hand: 'open' }, armR: { e: 172 + k, a: 12, bend: 4, hand: 'open' }, legL: { e: 0, a: 2, bend: 0, ank: 45 + k * 4 }, legR: { e: 0, a: 2, bend: 0, ank: 45 + k * 4 }, chest: { bend: -2 * k }, head: { nod: -4 } });
  E['fin-corpo'] = { dur: 8, floor: true, cam: { yaw: -80, pitch: 18 }, props: [MAT(-0.25, 0, 1.15)], base: SUPINE, keys: [
    { t: 0 },
    { t: 0.6, hold: true },
    { t: 1.6, armL: { e: 100, a: 15, bend: 12, hand: 'open' }, armR: { e: 100, a: 15, bend: 12, hand: 'open' } },
    { t: 2.6, ...reach(0) },
    { t: 3.6, ...reach(3), root: { y: 0.12, pitch: -90, z: 0.01 } },
    { t: 5.4, ...reach(3.5), root: { y: 0.12, pitch: -90, z: 0.01 }, hold: true },
    { t: 6.4, armL: { e: 100, a: 15, bend: 12, hand: 'open' }, armR: { e: 100, a: 15, bend: 12, hand: 'open' } },
  ] };
}

// ---------------- Alongamento de início A ----------------
// Círculos com os braços (frente e depois trás)
{
  const P = [[14, 25], [95, 4], [172, 25], [115, 115], [55, 150]];
  const arm = ([e, a]) => ({ e, a, bend: 6, hand: 'relax' });
  const keys = [];
  const add = (t, i, hold) => keys.push({ t, armL: arm(P[i]), armR: arm(P[i]), hold });
  // two forward circles
  add(0, 0, true); add(0.45, 1); add(0.9, 2); add(1.35, 3); add(1.75, 4); add(2.1, 0); add(2.5, 1); add(2.9, 2); add(3.3, 3); add(3.65, 4); add(4.0, 0, true);
  // two backward circles
  add(4.4, 4); add(4.8, 3); add(5.2, 2); add(5.6, 1); add(5.95, 0); add(6.3, 4); add(6.7, 3); add(7.1, 2); add(7.5, 1);
  E['ini-bracos'] = { dur: 8, cam: { yaw: -62, pitch: 6 }, base: STAND, lag: 0.03, keys };
}
// Círculos com o quadril
{
  const keys = [];
  const N = 8, A = 0.055;
  for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) {
    const th = (i / N) * 2 * Math.PI * (c === 0 ? 1 : -1);
    const x = A * Math.cos(th), z = A * Math.sin(th);
    keys.push({ t: c * 4 + i * 0.5, root: { y: 0.935, x, z, roll: -x * 90, pitch: -z * 60 }, sp: { side: -x * 260, bend: z * 120 }, head: { tilt: x * 60 } });
  }
  E['ini-quadril'] = { dur: 8, cam: { yaw: 24, pitch: 8 }, base: { ...STAND, ...feet(0.13), ...HIPS }, tens: 0, keys };
}
// Marcha com joelho alto
{
  const up = { legR: { e: 82, a: 2, bend: 95, ank: 22 }, root: { y: 0.955 }, armL: { e: 42, a: 0, bend: 88, hand: 'fist' }, armR: { e: 28, a: 175, bend: 80, hand: 'fist' }, sp: { twist: 4 } };
  const mid = { legR: { ik: [-0.1, 0.072, 0.02], fy: -7 }, root: { y: 0.935 }, armL: { e: 12, a: 20, bend: 85, hand: 'fist' }, armR: { e: 12, a: 20, bend: 85, hand: 'fist' } };
  const keys = [{ t: 0, ...up }, { t: 0.42, ...mid }];
  const m1 = mirrorPose(up), m2 = mirrorPose(mid);
  keys.push({ t: 0.8, ...m1 }, { t: 1.22, ...m2 });
  E['ini-marcha'] = { dur: 1.6, cam: { yaw: -48, pitch: 6 }, base: STAND, keys };
}
// Balanço de perna
{
  const arms = { armL: { e: 70, a: 85, bend: 10, hand: 'open' } };
  E['ini-balanco'] = { dur: 10, cam: { yaw: -86, pitch: 6 }, base: { ...STAND, root: { y: 0.945, x: 0.03 }, legL: { ik: [0.09, 0.072, 0], fy: 6 } }, lag: 0.08, keys: bothSides([
    { t: 0, ...R0() },
    { t: 0.4, ...arms, armR: { e: 10, a: 30, bend: 20, hand: 'relax' }, legR: { ik: [-0.1, 0.072, 0], fy: -7 } },
    { t: 1.0, ...arms, legR: { e: 55, a: 2, bend: 8, ank: -5 }, armR: { e: 30, a: 170, bend: 20, hand: 'relax' }, root: { y: 0.945, x: 0.035, pitch: -3 } },
    { t: 2.0, ...arms, legR: { e: 30, a: 178, bend: 18, ank: 20 }, armR: { e: 35, a: 5, bend: 25, hand: 'relax' }, root: { y: 0.945, x: 0.035, pitch: 6 } },
    { t: 3.0, ...arms, legR: { e: 58, a: 2, bend: 8, ank: -5 }, armR: { e: 30, a: 170, bend: 20, hand: 'relax' }, root: { y: 0.945, x: 0.035, pitch: -3 } },
    { t: 4.0, ...arms, legR: { e: 30, a: 178, bend: 18, ank: 20 }, armR: { e: 35, a: 5, bend: 25, hand: 'relax' }, root: { y: 0.945, x: 0.035, pitch: 6 } },
    { t: 4.6, ...R0(), legR: { ik: [-0.1, 0.072, 0], fy: -7 } },
  ], 5) };
}
// Inclinação lateral alternada
{
  const lean = (s) => {
    const p = { armR: { e: 165, a: -40, bend: 25, roll: 180, hand: 'open' }, armL: { ik: [0.16, -0.22, 0.03], fr: 'pelvis', pole: [0.9, 0.1, -0.2], hand: 'open' }, sp: { side: 20, lo: 0.55 }, root: { y: 0.945, x: -0.03, roll: 3 }, head: { tilt: 6 } };
    return s > 0 ? p : mirrorPose(p);
  };
  const mid = { ...R0(), armL: { e: 30, a: 50, bend: 30, hand: 'relax' }, armR: { e: 30, a: 50, bend: 30, hand: 'relax' } };
  const riseA = (s) => { const p = { armR: { e: 120, a: 82, bend: 12, hand: 'open' }, armL: { e: 25, a: 40, bend: 30, hand: 'relax' }, sp: { side: 6 } }; return s > 0 ? p : mirrorPose(p); };
  E['ini-lateral'] = { dur: 4.4, cam: { yaw: 6, pitch: 4 }, base: { ...STAND, ...feet(0.15) }, keys: [
    { t: 0, ...mid }, { t: 0.5, ...riseA(1) }, { t: 1.0, ...lean(1) }, { t: 1.4, ...lean(1) }, { t: 1.8, ...riseA(1) }, { t: 2.2, ...mid }, { t: 2.7, ...riseA(-1) }, { t: 3.2, ...lean(-1) }, { t: 3.6, ...lean(-1) }, { t: 4.0, ...riseA(-1) },
  ] };
}
// Giro do tronco
{
  const turn = (s) => {
    const p = { root: { y: 0.935, yaw: 10 }, sp: { twist: 38 }, head: { turn: 22 }, armR: { e: 62, a: -70, bend: 55, hand: 'relax' }, armL: { e: 48, a: 150, bend: 60, hand: 'relax' }, legR: { ik: [-0.14, 0.072, 0], fy: -7, heel: 18 }, legL: { ik: [0.14, 0.072, 0], fy: 7 } };
    return s > 0 ? p : mirrorPose(p);
  };
  E['ini-tronco'] = { dur: 3.2, cam: { yaw: 10, pitch: 14 }, base: { ...STAND, ...feet(0.14) }, lag: 0.12, keys: [{ t: 0, ...turn(1) }, { t: 1.6, ...turn(-1) }] };
}

// ---------------- Alongamento de início B ----------------
{
  const open = { armL: { e: 90, a: 92, bend: 10, hand: 'open' }, armR: { e: 90, a: 92, bend: 10, hand: 'open' }, chest: { bend: -5 }, head: { nod: -3 } };
  const close = (top) => { const p = { armR: { e: 92, a: -48, bend: 38, hand: 'open' }, armL: { e: 82, a: -44, bend: 36, hand: 'open' }, chest: { bend: 6 }, head: { nod: 6 }, sp: { bend: 4 } }; return top === 'R' ? p : mirrorPose(p); };
  E['inib-abraco'] = { dur: 4, cam: { yaw: 28, pitch: 8 }, base: STAND, keys: [{ t: 0, ...open }, { t: 1, ...close('R') }, { t: 2, ...open }, { t: 3, ...close('L') }] };
}
{
  const kick = { legR: { e: 8, a: 180, bend: 125, ank: 35 }, root: { y: 0.955, pitch: 4 }, armL: { e: 40, a: 0, bend: 90, hand: 'fist' }, armR: { e: 28, a: 175, bend: 85, hand: 'fist' } };
  const mid = { legR: { ik: [-0.1, 0.072, 0], fy: -7, heel: 20 }, legL: { ik: [0.1, 0.072, 0], fy: 7, heel: 20 }, root: { y: 0.95, pitch: 4 }, armL: { e: 15, a: 20, bend: 88, hand: 'fist' }, armR: { e: 15, a: 20, bend: 88, hand: 'fist' } };
  const k1 = { ...kick, legL: { ik: [0.1, 0.072, 0], fy: 7, heel: 25 } };
  E['inib-calcanhar'] = { dur: 1.2, cam: { yaw: -60, pitch: 6 }, base: STAND, keys: [{ t: 0, ...k1 }, { t: 0.3, ...mid }, { t: 0.6, ...mirrorPose(k1) }, { t: 0.9, ...mid }] };
}
{
  const split = { legR: { ik: [-0.11, 0.072, 0.38], fy: -4 }, legL: { ik: [0.11, 0.072, -0.42], fy: 8, heel: 55 } };
  const down = { ...split, root: { y: 0.6, z: -0.02, pitch: 0 }, armL: { e: 172, a: 12, bend: 8, hand: 'open' }, armR: { e: 172, a: 12, bend: 8, hand: 'open' }, chest: { bend: -4 }, head: { nod: -6 } };
  const up = { ...split, root: { y: 0.875, z: -0.02 }, ...RELAX, armL: { e: 20, a: 15, bend: 30, hand: 'relax' }, armR: { e: 20, a: 15, bend: 30, hand: 'relax' } };
  E['inib-afundo'] = { dur: 12, cam: { yaw: -78, pitch: 6 }, base: STAND, keys: bothSides([
    { t: 0, ...R0() },
    { t: 0.6, ...R0(), legR: { ik: [-0.11, 0.17, 0.2], air: 1, ank: 0, fy: -4 }, root: { y: 0.94, z: -0.02 } },
    { t: 1.1, ...up },
    { t: 2.1, ...down },
    { t: 3.0, ...up },
    { t: 4.0, ...down },
    { t: 4.9, ...up },
    { t: 5.5, ...R0(), legR: { ik: [-0.11, 0.17, 0.15], air: 1, ank: 0, fy: -4 }, root: { y: 0.94, z: -0.02 } },
  ], 6) };
}
{
  E['inib-bomdia'] = { dur: 4.4, cam: { yaw: -84, pitch: 6 }, base: { ...STAND, ...feet(0.13), ...HIPS }, keys: [
    { t: 0, root: { y: 0.935 } },
    { t: 0.4, root: { y: 0.935 }, hold: true },
    { t: 1.8, root: { y: 0.9, z: -0.11, pitch: 72 }, sp: { bend: -6 }, head: { nod: -26 } },
    { t: 2.4, root: { y: 0.9, z: -0.115, pitch: 74 }, sp: { bend: -6 }, head: { nod: -27 }, hold: true },
    { t: 3.8, root: { y: 0.935 } },
  ] };
}
{
  const reach = (s) => { const p = { armR: { e: 178, a: 8, bend: 4, hand: 'open', shrug: 0.025 }, armL: { e: 12, a: 15, bend: 20, hand: 'relax' }, sp: { side: 6 }, legR: { ik: [-0.1, 0.072, 0], fy: -7, heel: 18 }, root: { y: 0.955, x: 0.01 }, head: { nod: -8, tilt: 3 } }; return s > 0 ? p : mirrorPose(p); };
  E['inib-alcance'] = { dur: 3, cam: { yaw: 18, pitch: 4 }, base: STAND, keys: [{ t: 0, ...reach(1) }, { t: 0.35, ...reach(1) }, { t: 1.5, ...reach(-1) }, { t: 1.85, ...reach(-1) }] };
}
{
  const upP = { legL: { ik: [0.1, 0.072, 0], fy: 7, heel: 38 }, legR: { ik: [-0.1, 0.072, 0], fy: -7, heel: 38 }, root: { y: 1.005 }, armL: { e: 174, a: 16, bend: 6, hand: 'open' }, armR: { e: 174, a: 16, bend: 6, hand: 'open' }, head: { nod: -6 } };
  E['inib-panturrilha'] = { dur: 3.4, cam: { yaw: 26, pitch: 4 }, base: STAND, keys: [{ t: 0, ...R0() }, { t: 0.3, ...R0(), hold: true }, { t: 1.4, ...upP }, { t: 2.0, ...upP, hold: true }, { t: 3.1, ...R0() }] };
}
module.exports = E;

};
DEF['ex/treino'] = function (require, module, exports) {
'use strict';
const { bothSides, feet, RELAX, STAND, clone, mirrorPose, grounded, handsFloor, shoulders, SUPINE, PRONE, MAT } = require('./lib');
const E = {};
const R0 = (o = {}) => ({ ...RELAX, ...o });
const HIPS = { armL: { ik: [0.175, 0.04, -0.03], fr: 'pelvis', pole: [0.9, 0.05, -0.45], hand: 'open', wrist: { wf: -10 } }, armR: { ik: [0.175, 0.04, -0.03], fr: 'pelvis', pole: [0.9, 0.05, -0.45], hand: 'open', wrist: { wf: -10 } } };

// ---------- helpers for floor work ----------
// all fours: hips over knees, hands under shoulders
function quad(extra = {}) {
  const base = { root: { y: 0.53, z: -0.05, pitch: 88 }, legL: { e: 90, a: 4, bend: 92, ank: 75 }, legR: { e: 90, a: 4, bend: 92, ank: 75 }, head: { nod: -12 }, ...extra };
  const g = grounded(base, ['kneeL', 'kneeR'], 0.055);
  // arms straight down for shoulder positions
  const tmp = { ...g, armL: { e: 90, a: 0 }, armR: { e: 90, a: 0 } };
  return { ...g, ...handsFloor(tmp, 0.02, 0.02) };
}
// straight plank on hands (pitch from vertical), toes anchored at z = toeZ
function plank(pitch, toeZ = -0.75, extra = {}) {
  const p = { root: { y: 0.5, z: 0, pitch }, legL: { e: 0, a: 2, bend: 0, ank: 5 }, legR: { e: 0, a: 2, bend: 0, ank: 5 }, head: { nod: -6 }, ...extra };
  return grounded(p, ['toeL', 'toeR'], 0.01, toeZ);
}

// plank whose shoulders sit at height shY (bisection on pitch)
function plankSh(shY, toeZ = -0.75, extra = {}) {
  let lo = 60, hi = 95, p;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; p = plank(m, toeZ, extra); const y = shoulders(p).L[1]; if (y > shY) lo = m; else hi = m; }
  return p;
}

// ================= YOGA =================
E['yog-montanha'] = { dur: 7, cam: { yaw: 12, pitch: 4 }, base: { ...STAND, ...feet(0.08, 0, 4) }, keys: [
  { t: 0, ...R0() },
  { t: 1.0, ...R0(), hold: true },
  { t: 2.8, armL: { e: 14, a: 22, bend: 6, hand: 'open', roll: -20, wrist: { tw: -40 } }, armR: { e: 14, a: 22, bend: 6, hand: 'open', roll: -20, wrist: { tw: -40 } }, chest: { bend: -4 }, head: { nod: -2 }, root: { y: 0.952 } },
  { t: 4.8, armL: { e: 14, a: 22, bend: 6, hand: 'open', roll: -20, wrist: { tw: -40 } }, armR: { e: 14, a: 22, bend: 6, hand: 'open', roll: -20, wrist: { tw: -40 } }, chest: { bend: -4 }, head: { nod: -2 }, root: { y: 0.952 }, hold: true },
  { t: 6.4, ...R0() },
], breath: 3.5 };
{
  const Q = quad();
  const cow = { sp: { bend: -24, lo: 0.6 }, head: { nod: -38 }, root: { ...Q.root, pitch: Q.root.pitch + 4 } };
  const cat = { sp: { bend: 26, lo: 0.6 }, head: { nod: 30 }, root: { ...Q.root, pitch: Q.root.pitch - 6, y: Q.root.y + 0.015 } };
  E['yog-gatovaca'] = { dur: 6, floor: true, cam: { yaw: -86, pitch: 8 }, props: [MAT(0.15)], base: Q, keys: [
    { t: 0 }, { t: 0.4, hold: true }, { t: 1.6, ...cow }, { t: 2.4, ...cow, hold: true }, { t: 3.8, ...cat }, { t: 4.6, ...cat, hold: true },
  ] };
}
{
  const Q = quad();
  const hands = { armL: Q.armL, armR: Q.armR };
  const hz = Q.armL.ik[2];
  // downward dog: hands stay, feet planted a bit further back, hips high
  const dog = (heelL, heelR, bendL = 0, bendR = 0) => {
    const p = { root: { y: 0.9, z: hz - 0.74, pitch: 140 }, legL: { ik: [0.1, 0.072, hz - 1.18], fy: 4, heel: heelL }, legR: { ik: [-0.1, 0.072, hz - 1.18], fy: -4, heel: heelR }, ...hands, head: { nod: 6 }, sp: { bend: -6 } };
    return p;
  };
  const Qp = { ...Q, legL: { ik: [0.1, 0.06, hz - 1.0], air: 1, ank: 75 }, legR: { ik: [-0.1, 0.06, hz - 1.0], air: 1, ank: 75 } };
  const tuck = { root: { y: 0.6, z: hz - 0.62, pitch: 110 }, legL: { ik: [0.1, 0.072, hz - 1.18], fy: 4, heel: 75 }, legR: { ik: [-0.1, 0.072, hz - 1.18], fy: -4, heel: 75 }, ...hands, head: { nod: -10 } };
  E['yog-cao'] = { dur: 9, floor: true, cam: { yaw: -86, pitch: 8 }, props: [MAT(hz - 0.6)], base: {}, keys: [
    { t: 0, ...Q }, { t: 0.5, ...Q, hold: true }, { t: 1.4, ...tuck }, { t: 2.4, ...dog(30, 30) }, { t: 3.4, ...dog(10, 45) }, { t: 4.4, ...dog(45, 10) }, { t: 5.4, ...dog(22, 22) }, { t: 6.6, ...dog(20, 20), hold: true }, { t: 7.6, ...tuck }, { t: 8.5, ...Q },
  ] };
}
{
  const stand = { ...R0(), ...feet(0.1) };
  const split = { legR: { ik: [-0.12, 0.072, 0.48], fy: -2 }, legL: { ik: [0.14, 0.072, -0.55], fy: 40 } };
  const pose = (y, up) => ({ ...split, root: { y, z: 0.02, yaw: -6 }, armL: up ? { e: 176, a: 8, bend: 6, hand: 'open' } : { e: 10, a: 15, bend: 12, hand: 'relax' }, armR: up ? { e: 176, a: 8, bend: 6, hand: 'open' } : { e: 10, a: 15, bend: 12, hand: 'relax' }, chest: { bend: up ? -6 : 0 }, head: { nod: up ? -10 : 2 } });
  E['yog-guerreiro1'] = { dur: 15, cam: { yaw: -68, pitch: 6 }, base: STAND, keys: bothSides([
    { t: 0, ...stand }, { t: 0.4, ...stand, hold: true },
    { t: 1.0, ...R0(), legR: { ik: [-0.12, 0.18, 0.25], air: 1, ank: 0 }, root: { y: 0.94, z: -0.03 } },
    { t: 1.6, ...pose(0.86, false) },
    { t: 2.8, ...pose(0.72, true) },
    { t: 5.6, ...pose(0.71, true), hold: true },
    { t: 6.4, ...pose(0.86, false) },
    { t: 7.0, ...R0(), legR: { ik: [-0.12, 0.18, 0.22], air: 1, ank: 0 }, root: { y: 0.94, z: -0.03 } },
  ], 7.5) };
}
{
  const stand = { ...R0(), ...feet(0.1) };
  const wide = { legR: { ik: [-0.55, 0.072, 0.02], fy: -88 }, legL: { ik: [0.5, 0.072, -0.02], fy: 6 } };
  const pose = (y, x, arms) => ({ ...wide, root: { y, x }, armL: arms ? { e: 90, a: 92, bend: 3, hand: 'open', roll: 20 } : { e: 12, a: 20, bend: 10, hand: 'relax' }, armR: arms ? { e: 90, a: 92, bend: 3, hand: 'open', roll: 20 } : { e: 12, a: 20, bend: 10, hand: 'relax' }, head: { turn: arms ? -62 : 0 } });
  E['yog-guerreiro2'] = { dur: 15, cam: { yaw: 6, pitch: 6 }, base: STAND, keys: bothSides([
    { t: 0, ...stand }, { t: 0.4, ...stand, hold: true },
    { t: 1.0, ...R0(), legR: { ik: [-0.3, 0.17, 0.0], air: 1, ank: 0 }, root: { y: 0.94, x: 0.04 } },
    { t: 1.6, ...pose(0.86, -0.03, false) },
    { t: 2.8, ...pose(0.72, -0.08, true) },
    { t: 5.6, ...pose(0.71, -0.085, true), hold: true },
    { t: 6.4, ...pose(0.86, -0.03, false) },
    { t: 7.0, ...R0(), legR: { ik: [-0.3, 0.17, 0.0], air: 1, ank: 0 }, root: { y: 0.94, x: 0.04 } },
  ], 7.5) };
}
{
  const st = { root: { y: 0.945, x: 0.05 }, legL: { ik: [0.07, 0.072, 0], fy: 5 } };
  const leg = { legR: { ik: [0.03, 0.5, 0.04], air: 1, ank: 30, pole: [-1, -0.1, 0.35], polefr: 'world' } };
  const pray = { armL: { ik: [0.012, 0.03, 0.2], fr: 'chest', hand: 'open', pole: [0.9, -0.5, -0.1], fingers: [0, 1, 0.15], fingersFr: 'chest', palm: [-1, 0, 0] }, armR: { ik: [0.012, 0.03, 0.2], fr: 'chest', hand: 'open', pole: [0.9, -0.5, -0.1], fingers: [0, 1, 0.15], fingersFr: 'chest', palm: [1, 0, 0] } };
  const up = { armL: { ik: [0.02, 0.62, 0.05], fr: 'chest', hand: 'open', pole: [0.9, 0.2, -0.1] }, armR: { ik: [0.02, 0.62, 0.05], fr: 'chest', hand: 'open', pole: [0.9, 0.2, -0.1] } };
  E['yog-arvore'] = { dur: 16, cam: { yaw: 10, pitch: 4 }, base: STAND, keys: bothSides([
    { t: 0, ...R0() }, { t: 0.5, ...R0(), ...st },
    { t: 1.3, ...R0(), ...st, legR: { ik: [-0.06, 0.25, 0.1], air: 1, ank: 20, pole: [-0.6, 0, 1], polefr: 'world' } },
    { t: 2.0, ...st, ...leg, ...pray },
    { t: 3.2, ...st, ...leg, ...pray },
    { t: 4.2, ...st, ...leg, ...up, root: { y: 0.948, x: 0.052 } },
    { t: 5.6, ...st, ...leg, ...up, root: { y: 0.948, x: 0.046, roll: -0.6 } },
    { t: 6.4, ...st, ...leg, ...pray },
    { t: 7.2, ...R0(), ...st, legR: { ik: [-0.06, 0.2, 0.06], air: 1, ank: 15, pole: [-0.6, 0, 1], polefr: 'world' } },
  ], 8) };
}
{
  const P0 = { ...PRONE, legL: { e: 0, a: 4, bend: 0, ank: 70 }, legR: { e: 0, a: 4, bend: 0, ank: 70 }, head: { nod: 10 } };
  const sh = shoulders({ ...P0, armL: { e: 0 }, armR: { e: 0 } });
  const hands = { armL: { ik: [sh.L[0] + 0.07, 0.032, sh.L[2] - 0.06], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [0.35, 0.3, -1], polefr: 'world' }, armR: { ik: [sh.R[0] - 0.07, 0.032, sh.R[2] - 0.06], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [-0.35, 0.3, -1], polefr: 'world' } };
  const up = { sp: { bend: -44, lo: 0.6 }, head: { nod: -20 } };
  E['yog-cobra'] = { dur: 7, floor: true, cam: { yaw: -78, pitch: 10 }, props: [MAT(0.1)], base: { ...P0, ...hands }, keys: [
    { t: 0 }, { t: 0.6, hold: true }, { t: 2.4, ...up }, { t: 4.6, ...up, sp: { bend: -46, lo: 0.6 }, hold: true }, { t: 6.4 },
  ] };
}
{
  // sit on heels, then fold forward
  const sitLegs = { legL: { ik: [0.09, 0.07, -0.08], air: 1, ank: 80, pole: [0, -0.2, 1], polefr: 'world' }, legR: { ik: [-0.09, 0.07, -0.08], air: 1, ank: 80, pole: [0, -0.2, 1], polefr: 'world' } };
  const sit = { root: { y: 0.3, z: 0.12, pitch: 2 }, ...sitLegs, ...R0(), armL: { ik: [0.1, 0.0, 0.25], fr: 'world', atw: [0, 0, 0], hand: 'open', pole: [0.4, -0.4, -0.6] } };
  sit.armL = { e: 25, a: 5, bend: 40, hand: 'open' }; sit.armR = { e: 25, a: 5, bend: 40, hand: 'open' };
  const fold = { root: { y: 0.27, z: 0.1, pitch: 100 }, ...sitLegs, sp: { bend: 22 }, head: { nod: 12 }, armL: { ik: [0.16, 0.032, 1.0], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [0.3, 1, 0], polefr: 'world' }, armR: { ik: [-0.16, 0.032, 1.0], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [-0.3, 1, 0], polefr: 'world' } };
  E['yog-crianca'] = { dur: 9, floor: true, cam: { yaw: -84, pitch: 10 }, props: [MAT(0.3)], base: {}, keys: [
    { t: 0, ...sit }, { t: 0.6, ...sit, hold: true }, { t: 2.4, ...fold }, { t: 6.4, ...fold, root: { ...fold.root, y: 0.265 }, hold: true }, { t: 8.2, ...sit },
  ], breath: 4 };
}

// ================= CALISTENIA =================
{
  const closed = { ...feet(0.08, 0, 6), root: { y: 0.93 }, armL: { e: 4, a: 12, bend: 8, hand: 'open' }, armR: { e: 4, a: 12, bend: 8, hand: 'open' } };
  const open = { legL: { ik: [0.34, 0.072, 0], fy: 22 }, legR: { ik: [-0.34, 0.072, 0], fy: -22 }, root: { y: 0.9 }, armL: { e: 168, a: 86, bend: 12, hand: 'open' }, armR: { e: 168, a: 86, bend: 12, hand: 'open' } };
  const air = (w) => ({ legL: { ik: [w, 0.12, 0], air: 1, ank: 30 }, legR: { ik: [-w, 0.12, 0], air: 1, ank: 30 }, root: { y: 1.0 }, armL: { e: 85, a: 88, bend: 10, hand: 'open' }, armR: { e: 85, a: 88, bend: 10, hand: 'open' } });
  E['cal-polichinelo'] = { dur: 2, cam: { yaw: 14, pitch: 4 }, base: STAND, lag: 0.04, keys: [
    { t: 0, ...closed }, { t: 0.25, ...air(0.2) }, { t: 0.5, ...open }, { t: 0.75, ...air(0.2) }, { t: 1.0, ...closed }, { t: 1.25, ...air(0.2) }, { t: 1.5, ...open }, { t: 1.75, ...air(0.2) },
  ] };
}
{
  const st = { ...feet(0.15, 0, 16) };
  const up = { ...st, root: { y: 0.935 }, armL: { e: 20, a: 10, bend: 20, hand: 'relax' }, armR: { e: 20, a: 10, bend: 20, hand: 'relax' } };
  const down = { ...st, root: { y: 0.55, z: -0.17, pitch: 40 }, sp: { bend: 6 }, head: { nod: -30 }, armL: { e: 92, a: 12, bend: 8, hand: 'open' }, armR: { e: 92, a: 12, bend: 8, hand: 'open' } };
  E['cal-agachamento'] = { dur: 3, cam: { yaw: -48, pitch: 6 }, base: STAND, keys: [{ t: 0, ...up }, { t: 0.2, ...up }, { t: 1.4, ...down }, { t: 1.7, ...down }, { t: 2.9, ...up }] };
}
{
  const top = plankSh(0.555);
  const shTop = shoulders({ ...top, armL: { e: 90, a: 0 }, armR: { e: 90, a: 0 } });
  const hands = { armL: { ik: [shTop.L[0] + 0.07, 0.032, shTop.L[2] + 0.02], fr: 'world', hand: 'flat', fingers: [0.15, 0, 1], pole: [0.7, 0.2, -0.7], polefr: 'world' }, armR: { ik: [shTop.R[0] - 0.07, 0.032, shTop.R[2] + 0.02], fr: 'world', hand: 'flat', fingers: [-0.15, 0, 1], pole: [-0.7, 0.2, -0.7], polefr: 'world' } };
  const down = plankSh(0.2);
  E['cal-flexao'] = { dur: 2.4, floor: true, cam: { yaw: -82, pitch: 10 }, props: [MAT(-0.1, 0, 1.05)], base: hands, keys: [
    { t: 0, ...top, ...hands }, { t: 0.15, ...top, ...hands }, { t: 1.15, ...down, ...hands, head: { nod: -2 } }, { t: 1.35, ...down, ...hands, head: { nod: -2 } }, { t: 2.2, ...top, ...hands },
  ] };
}
{
  const st = { ...feet(0.1), ...HIPS, root: { y: 0.94 } };
  const split = (dz) => ({ legR: { ik: [-0.11, 0.072, 0.62], fy: -4 }, legL: { ik: [0.11, 0.072, -0.05 + dz], fy: 8, heel: 60 } });
  const shallow = { ...split(0), ...HIPS, root: { y: 0.87, z: 0.26 } };
  const low = { ...split(0), ...HIPS, root: { y: 0.58, z: 0.27, pitch: 2 } };
  E['cal-afundo'] = { dur: 4.6, cam: { yaw: -76, pitch: 6 }, base: STAND, keys: bothSides([
    { t: 0, ...st },
    { t: 0.35, ...st, legR: { ik: [-0.11, 0.18, 0.32], air: 1, ank: 0 }, root: { y: 0.93, z: 0.05 } },
    { t: 0.65, ...shallow },
    { t: 1.15, ...low },
    { t: 1.6, ...shallow },
    { t: 1.95, ...st, legR: { ik: [-0.11, 0.18, 0.3], air: 1, ank: 0 }, root: { y: 0.93, z: 0.06 } },
  ], 2.3) };
}
{
  const chair = { t: 'chair', z: -0.27, yaw: 0 };
  const hands = { armL: { ik: [0.17, 0.48, -0.1], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [0.15, 0, -1], polefr: 'world' }, armR: { ik: [-0.17, 0.48, -0.1], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [-0.15, 0, -1], polefr: 'world' } };
  const fe = { legL: { ik: [0.11, 0.072, 0.62], fy: 4 }, legR: { ik: [-0.11, 0.072, 0.62], fy: -4 } };
  const up = { root: { y: 0.6, z: 0.1, pitch: -4 }, ...fe, ...hands, head: { nod: 6 } };
  const down = { root: { y: 0.36, z: 0.11, pitch: 4 }, ...fe, ...hands, head: { nod: 6 } };
  E['cal-mergulho'] = { dur: 2.6, cam: { yaw: -66, pitch: 8 }, props: [chair], base: {}, keys: [
    { t: 0, ...up }, { t: 0.15, ...up }, { t: 1.2, ...down }, { t: 1.4, ...down }, { t: 2.45, ...up },
  ] };
}
{
  const P = plankSh(0.56);
  const sh = shoulders({ ...P, armL: { e: 90, a: 0 }, armR: { e: 90, a: 0 } });
  const hands = { armL: { ik: [sh.L[0] + 0.03, 0.032, sh.L[2] + 0.02], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [0.3, 0, -1], polefr: 'world' }, armR: { ik: [sh.R[0] - 0.03, 0.032, sh.R[2] + 0.02], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [-0.3, 0, -1], polefr: 'world' } };
  const k = (S) => { const p = { ...P, ...hands, root: { ...P.root, pitch: P.root.pitch - 3, y: P.root.y + 0.02 }, legR: { e: 125, a: 6, bend: 118, ank: 20 } }; return S === 'R' ? p : { ...p, legR: P.legR, legL: { e: 125, a: 6, bend: 118, ank: 20 } }; };
  E['cal-escalador'] = { dur: 1.2, floor: true, cam: { yaw: -80, pitch: 10 }, props: [MAT(-0.1, 0, 1.05)], base: {}, keys: [{ t: 0, ...k('R') }, { t: 0.6, ...k('L') }] };
}
{
  const P0 = { ...PRONE, armL: { e: 176, a: 12, bend: 4, hand: 'flat' }, armR: { e: 176, a: 12, bend: 4, hand: 'flat' }, head: { nod: 14 } };
  const upP = { sp: { bend: -18, lo: 0.6 }, head: { nod: 0 }, armL: { e: 160, a: 170, bend: 4, hand: 'flat' }, armR: { e: 160, a: 170, bend: 4, hand: 'flat' }, legL: { e: 14, a: 176, bend: 0, ank: 60 }, legR: { e: 14, a: 176, bend: 0, ank: 60 } };
  E['cal-superman'] = { dur: 4.4, floor: true, cam: { yaw: -70, pitch: 14 }, props: [MAT(0.1, 0, 1.1)], base: P0, keys: [
    { t: 0 }, { t: 0.4 }, { t: 1.3, ...upP }, { t: 3.1, ...upP, hold: true }, { t: 4.0 },
  ] };
}
{
  const P = plankSh(0.33, -0.75, { head: { nod: -4 } });
  const sh = shoulders({ ...P, armL: { e: 90, a: 0 }, armR: { e: 90, a: 0 } });
  const arms = { armL: { ik: [0.07, 0.045, sh.L[2] + 0.25], fr: 'world', hand: 'fist', pole: [0.2, -1, -0.15], polefr: 'world' }, armR: { ik: [-0.07, 0.045, sh.R[2] + 0.25], fr: 'world', hand: 'fist', pole: [-0.2, -1, -0.15], polefr: 'world' } };
  const base = { ...P, ...arms };
  E['cal-prancha'] = { dur: 6, floor: true, cam: { yaw: -74, pitch: 10 }, props: [MAT(-0.1, 0, 1.05)], base, keys: [
    { t: 0 }, { t: 3, root: { ...base.root, y: base.root.y + 0.006, pitch: base.root.pitch - 0.5 } },
  ], breath: 3 };
}

module.exports = E;

};
DEF['ex/luta'] = function (require, module, exports) {
'use strict';
const { bothSides, mirrorPose, clone } = require('./lib');
const E = {};
const M = (p) => mirrorPose(p);
const fist = (o) => ({ hand: 'fist', ...o });

// ================= BOXE (base ortodoxa: pé esquerdo à frente, alvo em +Z) =================
const BSTANCE = { root: { y: 0.9, x: -0.035, yaw: -32 }, legL: { ik: [0.05, 0.072, 0.2], fy: -14, heel: 4 }, legR: { ik: [-0.17, 0.072, -0.2], fy: -52, heel: 24 }, head: { nod: 12, turn: 26 }, sp: { bend: 4 } };
const GL = [0.075, 0.27, 0.25], GR = [0.05, 0.255, 0.17];
const guardL = (o = {}) => ({ armL: fist({ ik: o.ik || GL, pole: [0.35, -1, 0.05], wrist: { tw: -20 } }) });
const guardR = (o = {}) => ({ armR: fist({ ik: o.ik || GR, pole: [0.35, -1, -0.05], wrist: { tw: -20 } }) });
const GUARD = { ...BSTANCE, ...guardL(), ...guardR() };
const bob = (y, x = 0, extra = {}) => ({ root: { ...BSTANCE.root, y: BSTANCE.root.y + y, x: BSTANCE.root.x + x, ...extra } });
// punch keyframe builders (times relative to t0)
function jab(t0) {
  return [
    { t: t0, ...GUARD },
    { t: t0 + 0.12, ...GUARD, ...bob(-0.01, 0.0) },
    { t: t0 + 0.3, ...GUARD, ...guardL({ ik: [0.4, 0.21, 0.56] }), armL: fist({ ik: [0.4, 0.21, 0.56], pole: [0.2, -1, 0], wrist: { tw: -80 } }), root: { ...BSTANCE.root, z: 0.045, yaw: -40 }, sp: { bend: 6, twist: -8 }, legR: { ...BSTANCE.legR, heel: 30 } },
    { t: t0 + 0.42, ...GUARD, armL: fist({ ik: [0.38, 0.22, 0.52], pole: [0.2, -1, 0], wrist: { tw: -80 } }), root: { ...BSTANCE.root, z: 0.04, yaw: -39 }, sp: { bend: 6, twist: -7 } },
    { t: t0 + 0.68, ...GUARD },
  ];
}
function cross(t0) {
  const ext = { armR: fist({ ik: [-0.06, 0.22, 0.6], pole: [0.3, -1, 0], wrist: { tw: -80 } }), root: { ...BSTANCE.root, yaw: 4, z: 0.04, y: 0.895 }, sp: { bend: 6, twist: 14 }, legR: { ...BSTANCE.legR, fy: -18, heel: 62 }, legL: { ...BSTANCE.legL, fy: -8 }, head: { nod: 12, turn: -4 }, armL: fist({ ik: [0.06, 0.25, 0.19], pole: [0.35, -1, 0], wrist: { tw: -20 } }) };
  return [
    { t: t0, ...GUARD },
    { t: t0 + 0.12, ...GUARD, ...bob(-0.012, -0.01, { yaw: -36 }) },
    { t: t0 + 0.34, ...GUARD, ...ext },
    { t: t0 + 0.46, ...GUARD, ...ext, armR: fist({ ik: [-0.06, 0.22, 0.56], pole: [0.3, -1, 0], wrist: { tw: -80 } }) },
    { t: t0 + 0.78, ...GUARD },
  ];
}
function hook(t0) {
  const load = { root: { ...BSTANCE.root, yaw: -22, y: 0.88 }, sp: { bend: 6, twist: 6 }, armL: fist({ ik: [0.22, 0.25, 0.2], pole: [1, 0.1, 0], wrist: { tw: -10 } }) };
  const hit = { root: { ...BSTANCE.root, yaw: -62, y: 0.885 }, sp: { bend: 6, twist: -22 }, legL: { ...BSTANCE.legL, fy: -60, heel: 34 }, legR: { ...BSTANCE.legR, heel: 18 }, head: { nod: 12, turn: 48 }, armL: fist({ ik: [0.0, 0.25, 0.34], pole: [1, 0.35, 0.1], wrist: { tw: -10 } }) };
  return [
    { t: t0, ...GUARD },
    { t: t0 + 0.16, ...GUARD, ...load },
    { t: t0 + 0.38, ...GUARD, ...hit },
    { t: t0 + 0.5, ...GUARD, ...hit, root: { ...hit.root, yaw: -60 } },
    { t: t0 + 0.85, ...GUARD },
  ];
}
function upper(t0) {
  const dip = { root: { ...BSTANCE.root, y: 0.82, yaw: -40 }, sp: { bend: 10, side: -4, twist: -6 }, armR: fist({ ik: [0.06, 0.06, 0.26], pole: [0.4, -1, -0.2], wrist: { tw: 60 } }) };
  const hit = { root: { ...BSTANCE.root, y: 0.92, yaw: -2 }, sp: { bend: 2, side: 4, twist: 14 }, legR: { ...BSTANCE.legR, fy: -20, heel: 58 }, head: { nod: 6, turn: 0 }, armR: fist({ ik: [-0.02, 0.36, 0.34], pole: [0.2, -1, 0.2], wrist: { tw: 70 } }) };
  return [
    { t: t0, ...GUARD },
    { t: t0 + 0.28, ...GUARD, ...dip },
    { t: t0 + 0.5, ...GUARD, ...hit },
    { t: t0 + 0.62, ...GUARD, ...hit },
    { t: t0 + 0.98, ...GUARD },
  ];
}
function slip(t0, dir) {
  const low = { root: { ...BSTANCE.root, y: 0.78, x: BSTANCE.root.x + dir * 0.09, yaw: -32 + dir * 6 }, sp: { bend: 14, side: dir * 12 }, head: { nod: 14, turn: 24 } };
  return { t: t0, ...GUARD, ...low };
}
E['box-guarda'] = { dur: 2.4, cam: { yaw: -58, pitch: 6 }, base: GUARD, lag: 0.03, keys: [
  { t: 0, ...bob(0) }, { t: 0.3, ...bob(-0.02, 0, { z: 0.01 }), legL: { ...BSTANCE.legL, heel: 10 }, legR: { ...BSTANCE.legR, heel: 30 } }, { t: 0.6, ...bob(0) }, { t: 0.9, ...bob(-0.02, 0, { z: -0.01 }) },
  { t: 1.2, ...bob(0) }, { t: 1.5, ...bob(-0.02, 0, { z: 0.01 }), legL: { ...BSTANCE.legL, heel: 10 }, legR: { ...BSTANCE.legR, heel: 30 } }, { t: 1.8, ...bob(0) }, { t: 2.1, ...bob(-0.02, 0, { z: -0.01 }) },
] };
E['box-jab'] = { dur: 1.3, cam: { yaw: -62, pitch: 6 }, base: GUARD, lag: 0.02, keys: [...jab(0), { t: 1.0, ...GUARD, ...bob(-0.012) }] };
E['box-direto'] = { dur: 1.5, cam: { yaw: -62, pitch: 6 }, base: GUARD, lag: 0.02, keys: [...cross(0), { t: 1.15, ...GUARD, ...bob(-0.012) }] };
E['box-gancho'] = { dur: 1.6, cam: { yaw: -40, pitch: 6 }, base: GUARD, lag: 0.02, keys: [...hook(0), { t: 1.2, ...GUARD, ...bob(-0.012) }] };
E['box-uppercut'] = { dur: 1.7, cam: { yaw: -50, pitch: 6 }, base: GUARD, lag: 0.02, keys: [...upper(0), { t: 1.32, ...GUARD, ...bob(-0.012) }] };
E['box-esquiva'] = { dur: 2.6, cam: { yaw: -20, pitch: 6 }, base: GUARD, lag: 0.03, keys: [
  { t: 0, ...GUARD, ...bob(0, -0.06, { yaw: -36 }), sp: { bend: 4, side: -6 } },
  slip(0.65, 0),
  { t: 1.3, ...GUARD, ...bob(0, 0.06, { yaw: -28 }), sp: { bend: 4, side: 6 } },
  slip(1.95, 0),
] };
{
  const k = [...jab(0).slice(0, 4), ...cross(0.6).slice(1, 4), ...hook(1.4).slice(1, 4), { t: 2.25, ...GUARD }, { t: 2.6, ...GUARD, ...bob(-0.015) }];
  E['box-combo'] = { dur: 3.0, cam: { yaw: -52, pitch: 6 }, base: GUARD, lag: 0.02, keys: k };
}
{
  const step = (t, dz) => [{ t, ...GUARD, root: { ...BSTANCE.root, z: dz * 0.5, y: 0.89 }, legL: { ik: [0.05, 0.11, 0.2 + dz * 0.6], air: 1, ank: 10, fy: -14 } }, { t: t + 0.2, ...GUARD, root: { ...BSTANCE.root, z: dz } , legL: { ...BSTANCE.legL, ik: [0.05, 0.072, 0.2 + dz] }, legR: { ...BSTANCE.legR, ik: [-0.17, 0.072, -0.2 + dz] } }];
  // stays in place overall: step forward then back
  const k = [
    { t: 0, ...GUARD },
    ...jab(0.2).slice(1, 4),
    ...jab(0.75).slice(1, 4),
    ...cross(1.3).slice(1, 4),
    { t: 2.25, ...GUARD },
    slip(2.6, -1),
    { t: 3.0, ...GUARD },
    ...hook(3.2).slice(1, 4),
    { t: 4.05, ...GUARD },
    slip(4.45, 1),
    { t: 4.9, ...GUARD },
    ...upper(5.0).slice(1, 4),
    { t: 5.85, ...GUARD, ...bob(-0.01) },
  ];
  E['box-shadow'] = { dur: 6.3, cam: { yaw: -48, pitch: 6 }, base: GUARD, lag: 0.02, keys: k };
}

// ================= MUAY THAI (base mais de frente, mãos altas) =================
const MSTANCE = { root: { y: 0.925, x: -0.01, yaw: -14 }, legL: { ik: [0.09, 0.072, 0.13], fy: -6, heel: 10 }, legR: { ik: [-0.13, 0.072, -0.13], fy: -28, heel: 14 }, head: { nod: 8, turn: 12 }, sp: { bend: 2 } };
const MGL = [0.085, 0.37, 0.25], MGR = [0.075, 0.36, 0.2];
const mGuard = { armL: fist({ ik: MGL, pole: [0.2, -1, 0.35], wrist: { tw: 10 } }), armR: fist({ ik: MGR, pole: [0.2, -1, 0.35], wrist: { tw: 10 } }) };
const MG = { ...MSTANCE, ...mGuard };
const mbob = (y, extra = {}) => ({ root: { ...MSTANCE.root, y: MSTANCE.root.y + y, ...extra } });
E['mt-guarda'] = { dur: 2.4, cam: { yaw: -45, pitch: 6 }, base: MG, lag: 0.03, keys: [
  { t: 0, ...mbob(0) }, { t: 0.6, ...mbob(0.012), legL: { ...MSTANCE.legL, heel: 28 } }, { t: 1.2, ...mbob(0) }, { t: 1.8, ...mbob(0.012), legL: { ...MSTANCE.legL, heel: 28 } },
] };
function teep(t0) {
  const ch = { legL: { e: 95, a: 4, bend: 108, ank: -12 }, root: { ...MSTANCE.root, y: 0.945, pitch: -6 }, legR: { ...MSTANCE.legR, heel: 0 } };
  const ex = { legL: { e: 86, a: 4, bend: 6, ank: -22 }, root: { ...MSTANCE.root, y: 0.955, z: 0.03, pitch: -16, yaw: -18 }, legR: { ...MSTANCE.legR, heel: 0, fy: -30 }, head: { nod: 14, turn: 14 }, armR: fist({ ik: [0.03, 0.3, 0.2], pole: [0.2, -1, 0.3] }) };
  return [
    { t: t0, ...MG },
    { t: t0 + 0.25, ...MG, ...ch },
    { t: t0 + 0.45, ...MG, ...ex },
    { t: t0 + 0.6, ...MG, ...ex },
    { t: t0 + 0.85, ...MG, ...ch },
    { t: t0 + 1.15, ...MG },
  ];
}
E['mt-teep'] = { dur: 1.8, cam: { yaw: -70, pitch: 6 }, base: MG, lag: 0.03, keys: [...teep(0), { t: 1.45, ...MG, ...mbob(0.008) }] };
// square stance for kicks/knees/elbows (mirrorable)
const SQ = { root: { y: 0.925 }, legL: { ik: [0.12, 0.072, 0.06], fy: 6, heel: 8 }, legR: { ik: [-0.12, 0.072, -0.06], fy: -10, heel: 10 }, head: { nod: 8 }, sp: { bend: 2 } };
const sqGuard = { armL: fist({ ik: [0.08, 0.37, 0.24], pole: [0.2, -1, 0.35], wrist: { tw: 10 } }), armR: fist({ ik: [0.08, 0.37, 0.22], pole: [0.2, -1, 0.35], wrist: { tw: 10 } }) };
const SG = { ...SQ, ...sqGuard };
function roundR(t0) {
  // right roundhouse: pivot on the left foot, hips turn left (yaw +)
  const wind = { root: { y: 0.92, yaw: 18 }, legL: { ...SQ.legL, fy: 30, heel: 30 }, legR: { ...SQ.legR, heel: 40 }, sp: { bend: 2, twist: 6 } };
  const lift = { root: { y: 0.95, yaw: 55, roll: 6 }, legL: { ...SQ.legL, fy: 70, heel: 34 }, legR: { e: 70, a: 55, bend: 95, ank: 20 }, sp: { side: 10, twist: 6 }, armR: fist({ ik: [0.25, -0.1, -0.05], pole: [0.6, -0.5, -0.4] }), head: { turn: -40, nod: 8 } };
  const hit = { root: { y: 0.955, yaw: 82, roll: 12 }, legL: { ...SQ.legL, fy: 95, heel: 36 }, legR: { e: 88, a: 82, bend: 12, ank: 30 }, sp: { side: 20, twist: 4 }, armR: fist({ ik: [0.28, -0.28, -0.12], pole: [0.6, -0.6, -0.2] }), head: { turn: -64, nod: 10 } };
  const back = { root: { y: 0.94, yaw: 40, roll: 4 }, legL: { ...SQ.legL, fy: 55, heel: 30 }, legR: { e: 55, a: 50, bend: 90, ank: 15 }, sp: { side: 8 }, head: { turn: -30, nod: 8 } };
  return [
    { t: t0, ...SG },
    { t: t0 + 0.22, ...SG, ...wind },
    { t: t0 + 0.42, ...SG, ...lift },
    { t: t0 + 0.62, ...SG, ...hit },
    { t: t0 + 0.74, ...SG, ...hit, legR: { e: 86, a: 80, bend: 16, ank: 30 } },
    { t: t0 + 1.0, ...SG, ...back },
    { t: t0 + 1.35, ...SG, legR: { ...SQ.legR, heel: 20 } },
  ];
}
E['mt-circular'] = { dur: 4.0, cam: { yaw: -30, pitch: 6 }, base: SG, lag: 0.04, keys: bothSides([...roundR(0), { t: 1.7, ...SG }], 2.0) };
{
  const reach = { armL: fist({ ik: [0.05, 0.34, 0.44], pole: [0.5, -0.8, 0.2], hand: 'open' }), armR: fist({ ik: [0.05, 0.34, 0.44], pole: [0.5, -0.8, 0.2], hand: 'open' }) };
  const pull = { armL: fist({ ik: [0.05, 0.14, 0.33], pole: [0.6, -0.8, 0.1], hand: 'open' }), armR: fist({ ik: [0.05, 0.14, 0.33], pole: [0.6, -0.8, 0.1], hand: 'open' }) };
  const knee = { ...pull, legR: { e: 108, a: 6, bend: 128, ank: 40 }, root: { y: 0.965, z: 0.05, pitch: -14 }, legL: { ...SQ.legL, heel: 34 }, head: { nod: 14 } };
  E['mt-joelhada'] = { dur: 2.8, cam: { yaw: -62, pitch: 6 }, base: { ...SQ, ...reach }, lag: 0.03, keys: bothSides([
    { t: 0, ...SQ, ...reach }, { t: 0.25, ...SQ, ...reach, root: { y: 0.915 } }, { t: 0.55, ...SQ, ...knee }, { t: 0.7, ...SQ, ...knee }, { t: 1.05, ...SQ, ...reach },
  ], 1.4) };
}
{
  const elb = (yaw, tw, a, heel) => ({ root: { y: 0.92, yaw }, sp: { bend: 4, twist: tw }, armR: fist({ e: 92, a, bend: 152, roll: -90, wrist: { tw: 0 } }), legR: { ...SQ.legR, heel, fy: -10 + yaw * 0.6 }, head: { nod: 10, turn: -yaw * 0.6 } });
  E['mt-cotovelada'] = { dur: 2.6, cam: { yaw: -25, pitch: 6 }, base: SG, lag: 0.02, keys: bothSides([
    { t: 0, ...SG }, { t: 0.2, ...SG, ...elb(-12, -6, 60, 14) }, { t: 0.42, ...SG, ...elb(32, 18, -30, 48) }, { t: 0.55, ...SG, ...elb(34, 20, -36, 50) }, { t: 0.95, ...SG },
  ], 1.3) };
}
{
  // jab, cross, right roundhouse from the orthodox muay thai stance
  const jabM = [{ t: 0.15, ...MG, armL: fist({ ik: [0.36, 0.28, 0.55], pole: [0.2, -1, 0], wrist: { tw: -80 } }), root: { ...MSTANCE.root, z: 0.03, yaw: -22 }, sp: { twist: -6, bend: 4 } }, { t: 0.4, ...MG }];
  const crossM = [{ t: 0.62, ...MG, armR: fist({ ik: [-0.04, 0.28, 0.58], pole: [0.3, -1, 0], wrist: { tw: -80 } }), root: { ...MSTANCE.root, yaw: 12, z: 0.03 }, sp: { twist: 14, bend: 4 }, legR: { ...MSTANCE.legR, fy: -8, heel: 55 } }, { t: 0.9, ...MG }];
  const kick = [
    { t: 1.1, ...MG, root: { ...MSTANCE.root, yaw: 10 }, legL: { ...MSTANCE.legL, fy: 28, heel: 30 }, legR: { ...MSTANCE.legR, heel: 45 } },
    { t: 1.35, ...MG, root: { y: 0.95, yaw: 55, roll: 6 }, legL: { ...MSTANCE.legL, fy: 70, heel: 34 }, legR: { e: 70, a: 55, bend: 95, ank: 20 }, sp: { side: 10 }, armR: fist({ ik: [0.25, -0.1, -0.05], pole: [0.6, -0.5, -0.4] }), head: { turn: -40, nod: 8 } },
    { t: 1.55, ...MG, root: { y: 0.955, yaw: 82, roll: 12 }, legL: { ...MSTANCE.legL, fy: 95, heel: 36 }, legR: { e: 88, a: 82, bend: 12, ank: 30 }, sp: { side: 20 }, armR: fist({ ik: [0.28, -0.28, -0.12], pole: [0.6, -0.6, -0.2] }), head: { turn: -64, nod: 10 } },
    { t: 1.68, ...MG, root: { y: 0.955, yaw: 80, roll: 11 }, legL: { ...MSTANCE.legL, fy: 93, heel: 36 }, legR: { e: 86, a: 80, bend: 16, ank: 30 }, sp: { side: 19 }, armR: fist({ ik: [0.28, -0.28, -0.12], pole: [0.6, -0.6, -0.2] }), head: { turn: -62, nod: 10 } },
    { t: 1.95, ...MG, root: { y: 0.94, yaw: 40, roll: 4 }, legL: { ...MSTANCE.legL, fy: 55, heel: 30 }, legR: { e: 55, a: 50, bend: 90, ank: 15 }, sp: { side: 8 }, head: { turn: -30, nod: 8 } },
    { t: 2.35, ...MG },
  ];
  E['mt-combo'] = { dur: 3.2, cam: { yaw: -38, pitch: 6 }, base: MG, lag: 0.03, keys: [{ t: 0, ...MG }, ...jabM, ...crossM, ...kick, { t: 2.8, ...MG, ...mbob(0.01) }] };
  // shadow: rhythm, teep, jab-cross, knee, elbow
  const sh = [
    { t: 0, ...MG }, { t: 0.4, ...MG, ...mbob(0.012), legL: { ...MSTANCE.legL, heel: 28 } }, { t: 0.8, ...MG },
    ...teep(0.8).slice(1),
    ...jabM.map((k) => ({ ...k, t: k.t + 2.0 })), ...crossM.map((k) => ({ ...k, t: k.t + 2.0 })),
    { t: 3.2, ...MG, armL: fist({ ik: [0.06, 0.32, 0.42], pole: [0.5, -0.8, 0.2], hand: 'open' }), armR: fist({ ik: [0.06, 0.32, 0.42], pole: [0.5, -0.8, 0.2], hand: 'open' }) },
    { t: 3.5, ...MG, armL: fist({ ik: [0.05, 0.14, 0.33], pole: [0.6, -0.8, 0.1], hand: 'open' }), armR: fist({ ik: [0.05, 0.14, 0.33], pole: [0.6, -0.8, 0.1], hand: 'open' }), legR: { e: 106, a: 6, bend: 128, ank: 40 }, root: { ...MSTANCE.root, y: 0.965, z: 0.05, pitch: -14 }, legL: { ...MSTANCE.legL, heel: 34 } },
    { t: 3.65, ...MG, armL: fist({ ik: [0.05, 0.14, 0.33], pole: [0.6, -0.8, 0.1], hand: 'open' }), armR: fist({ ik: [0.05, 0.14, 0.33], pole: [0.6, -0.8, 0.1], hand: 'open' }), legR: { e: 106, a: 6, bend: 128, ank: 40 }, root: { ...MSTANCE.root, y: 0.965, z: 0.05, pitch: -14 }, legL: { ...MSTANCE.legL, heel: 34 } },
    { t: 4.0, ...MG },
    { t: 4.25, ...MG, root: { ...MSTANCE.root, yaw: -24 }, armR: fist({ e: 92, a: 60, bend: 152, roll: -90 }), sp: { twist: -6 } },
    { t: 4.45, ...MG, root: { ...MSTANCE.root, yaw: 22 }, armR: fist({ e: 92, a: -30, bend: 152, roll: -90 }), sp: { twist: 18 }, legR: { ...MSTANCE.legR, heel: 48, fy: -10 } },
    { t: 4.58, ...MG, root: { ...MSTANCE.root, yaw: 24 }, armR: fist({ e: 92, a: -36, bend: 152, roll: -90 }), sp: { twist: 20 }, legR: { ...MSTANCE.legR, heel: 50, fy: -10 } },
    { t: 4.95, ...MG },
    { t: 5.35, ...MG, ...mbob(0.012), legL: { ...MSTANCE.legL, heel: 28 } },
  ];
  E['mt-shadow'] = { dur: 5.8, cam: { yaw: -45, pitch: 6 }, base: MG, lag: 0.03, keys: sh };
}
module.exports = E;

};
DEF['ex/pilates'] = function (require, module, exports) {
'use strict';
const { bothSides, mirrorPose, clone, grounded, shoulders, SUPINE, PRONE, MAT } = require('./lib');
const E = {};
const curl = { sp: { bend: 26, lo: 0.35 }, head: { nod: 22 }, root: { y: 0.12, pitch: -90 } };
// Hundred
{
  const legs = { legL: { e: 62, a: 3, bend: 0, ank: 30 }, legR: { e: 62, a: 3, bend: 0, ank: 30 } };
  const arm = (e) => ({ armL: { e, a: 8, bend: 2, hand: 'flat' }, armR: { e, a: 8, bend: 2, hand: 'flat' } });
  const keys = [];
  for (let i = 0; i < 10; i++) keys.push({ t: i * 0.3, ...curl, ...legs, ...arm(i % 2 ? 26 : 14) });
  E['pil-hundred'] = { dur: 3, floor: true, cam: { yaw: -76, pitch: 16 }, props: [MAT(-0.2, 0, 1.0)], base: SUPINE, lag: 0.02, keys, breath: 3 };
}
// Roll up
{
  const legs = { legL: { e: 0, a: 2, bend: 0, ank: -5 }, legR: { e: 0, a: 2, bend: 0, ank: -5 } };
  const arms = (e) => ({ armL: { e, a: 10, bend: 4, hand: 'open' }, armR: { e, a: 10, bend: 4, hand: 'open' } });
  const lie = { root: { y: 0.12, pitch: -90 }, ...legs, ...arms(172), head: { nod: 0 } };
  const lift = { root: { y: 0.12, pitch: -88 }, ...legs, ...arms(120), sp: { bend: 26, lo: 0.3 }, head: { nod: 30 } };
  const half = { root: { y: 0.13, pitch: -58 }, legL: { e: 32, a: 2, bend: 0, ank: -5 }, legR: { e: 32, a: 2, bend: 0, ank: -5 }, ...arms(100), sp: { bend: 52, lo: 0.4 }, head: { nod: 30 } };
  const top = { root: { y: 0.16, pitch: 8 }, legL: { e: 98, a: 2, bend: 0, ank: -12 }, legR: { e: 98, a: 2, bend: 0, ank: -12 }, ...arms(88), sp: { bend: 40, lo: 0.4 }, head: { nod: 26 } };
  E['pil-rollup'] = { dur: 7, floor: true, cam: { yaw: -80, pitch: 12 }, props: [MAT(-0.15, 0, 1.15)], base: SUPINE, keys: [
    { t: 0, ...lie }, { t: 0.6, ...lie, hold: true }, { t: 1.5, ...lift }, { t: 2.4, ...half }, { t: 3.3, ...top }, { t: 3.9, ...top, hold: true }, { t: 4.8, ...half }, { t: 5.7, ...lift }, { t: 6.5, ...lie },
  ] };
}
// Single leg circle
{
  const arms = { armL: { e: 8, a: 28, bend: 4, hand: 'flat' }, armR: { e: 8, a: 28, bend: 4, hand: 'flat' } };
  const keys = [];
  const circle = (t0, dir) => { for (let i = 0; i < 6; i++) { const th = (i / 6) * 2 * Math.PI * dir; keys.push({ t: t0 + i * (1.8 / 6), ...arms, legR: { e: 84 + 12 * Math.cos(th), a: 12 * Math.sin(th) + (Math.sin(th) < 0 ? 4 * Math.sin(th) : 0), bend: 0, ank: 30 }, legL: { e: 0, a: 2, bend: 0, ank: 20 } }); } };
  circle(0, 1); circle(1.8, -1);
  keys.push({ t: 4.1, ...arms, legR: { e: 40, a: 2, bend: 10, ank: 25 }, legL: { e: 0, a: 2, bend: 0, ank: 20 } });
  E['pil-circulo'] = { dur: 9, floor: true, cam: { yaw: -40, pitch: 20 }, props: [MAT(-0.2, 0, 1.0)], base: SUPINE, tens: 0, keys: bothSides(keys, 4.5) };
}
// Bridge
{
  const fe = { legL: { ik: [0.1, 0.072, 0.42], fy: 3 }, legR: { ik: [-0.1, 0.072, 0.42], fy: -3 } };
  const hands = { armL: { ik: [0.24, 0.035, 0.1], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [0.3, 1, -0.4], polefr: 'world' }, armR: { ik: [-0.24, 0.035, 0.1], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [-0.3, 1, -0.4], polefr: 'world' } };
  const down = { root: { y: 0.12, z: 0.0, pitch: -90 }, ...fe, ...hands, head: { nod: 4 } };
  const mid = { root: { y: 0.22, z: 0.0, pitch: -102 }, ...fe, ...hands, sp: { bend: -6 }, head: { nod: 10 } };
  const up = { root: { y: 0.38, z: 0.02, pitch: -118 }, ...fe, ...hands, sp: { bend: -6, lo: 0.6 }, head: { nod: 24 } };
  E['pil-ponte'] = { dur: 4.6, floor: true, cam: { yaw: -76, pitch: 12 }, props: [MAT(-0.15, 0, 1.0)], base: {}, keys: [
    { t: 0, ...down }, { t: 0.4, ...down, hold: true }, { t: 1.1, ...mid }, { t: 1.8, ...up }, { t: 2.8, ...up, hold: true }, { t: 3.5, ...mid }, { t: 4.3, ...down },
  ] };
}
// Single leg stretch (scissor)
{
  const k = (S) => {
    const p = { ...curl, legR: { e: 122, a: 4, bend: 118, ank: 20 }, legL: { e: 42, a: 3, bend: 2, ank: 30 }, armR: { ik: [0.0, -0.03, 0.06], at: 'ankleR', hand: 'open', pole: [0.8, 0.4, 0.2] }, armL: { ik: [0.03, 0.04, 0.04], at: 'kneeR', hand: 'open', pole: [0.8, 0.4, 0.2] } };
    return S === 'R' ? p : mirrorPose(p);
  };
  E['pil-tesoura'] = { dur: 1.8, floor: true, cam: { yaw: -70, pitch: 16 }, props: [MAT(-0.2, 0, 1.0)], base: SUPINE, lag: 0.03, keys: [{ t: 0, ...k('R') }, { t: 0.9, ...k('L') }] };
}
// Swimming
{
  const base = { ...PRONE, sp: { bend: -14, lo: 0.6 }, head: { nod: -4 } };
  const k = (S) => {
    const p = { armR: { e: 158, a: 172, bend: 3, hand: 'flat' }, armL: { e: 172, a: 20, bend: 3, hand: 'flat' }, legL: { e: 16, a: 176, bend: 0, ank: 60 }, legR: { e: 5, a: 176, bend: 0, ank: 60 } };
    return S === 'R' ? p : mirrorPose(p);
  };
  E['pil-natacao'] = { dur: 1.2, floor: true, cam: { yaw: -66, pitch: 16 }, props: [MAT(0.1, 0, 1.1)], base, keys: [{ t: 0, ...k('R') }, { t: 0.6, ...k('L') }] };
}
// Plank with leg lift
{
  const T = require('./treino-helpers');
  const P = T.plankSh(0.555);
  const sh = shoulders({ ...P, armL: { e: 90, a: 0 }, armR: { e: 90, a: 0 } });
  const hands = { armL: { ik: [sh.L[0] + 0.03, 0.032, sh.L[2] + 0.02], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [0.3, 0, -1], polefr: 'world' }, armR: { ik: [sh.R[0] - 0.03, 0.032, sh.R[2] + 0.02], fr: 'world', hand: 'flat', fingers: [0, 0, 1], pole: [-0.3, 0, -1], polefr: 'world' } };
  const lift = (S) => { const p = { ...P, ...hands, legR: { e: 18, a: 178, bend: 0, ank: 30 } }; return S === 'R' ? p : { ...p, legR: P.legR, legL: { e: 18, a: 178, bend: 0, ank: 30 } }; };
  E['pil-prancha-perna'] = { dur: 3.6, floor: true, cam: { yaw: -78, pitch: 10 }, props: [MAT(-0.1, 0, 1.05)], base: { ...P, ...hands }, keys: [
    { t: 0, ...P, ...hands }, { t: 0.7, ...lift('R') }, { t: 1.1, ...lift('R') }, { t: 1.8, ...P, ...hands }, { t: 2.5, ...lift('L') }, { t: 2.9, ...lift('L') },
  ] };
}
// Rolling like a ball
{
  const tuck = { legL: { e: 128, a: 8, bend: 140, ank: 30 }, legR: { e: 128, a: 8, bend: 140, ank: 30 }, armL: { ik: [0.0, -0.02, 0.06], at: 'ankleL', hand: 'open', pole: [0.9, 0.3, 0.2] }, armR: { ik: [0.0, -0.02, 0.06], at: 'ankleR', hand: 'open', pole: [0.9, 0.3, 0.2] }, sp: { bend: 36, lo: 0.4 }, head: { nod: 28 } };
  const bal = grounded({ ...tuck, root: { pitch: -32 } }, ['hipL', 'hipR'], 0.1);
  const back = { ...tuck, root: { y: 0.2, z: -0.12, pitch: -128 } };
  const mid = { ...tuck, root: { y: 0.15, z: -0.06, pitch: -82 } };
  E['pil-bola'] = { dur: 2.6, floor: true, cam: { yaw: -80, pitch: 10 }, props: [MAT(-0.1, 0, 0.9)], base: tuck, keys: [
    { t: 0, ...bal }, { t: 0.3, ...bal, hold: true }, { t: 0.8, ...mid }, { t: 1.2, ...back }, { t: 1.4, ...back, hold: true }, { t: 1.8, ...mid }, { t: 2.3, ...bal },
  ] };
}
module.exports = E;

};
DEF['ex/index'] = function (require, module, exports) {
'use strict';
module.exports = Object.assign({}, require('./alongamento'), require('./treino'), require('./luta'), require('./pilates'));

};
let pronto = null;
window.BED3D = { get() { return pronto || (pronto = { rig: load('rig'), body: load('body'), anim: load('anim'), lib: load('ex/lib'), ex: load('ex/index') }); } };
})();
