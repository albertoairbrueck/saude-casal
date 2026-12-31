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
