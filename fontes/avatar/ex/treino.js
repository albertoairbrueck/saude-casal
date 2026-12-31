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
