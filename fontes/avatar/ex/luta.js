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
