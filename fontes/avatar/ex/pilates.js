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
