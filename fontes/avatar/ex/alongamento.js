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
