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
