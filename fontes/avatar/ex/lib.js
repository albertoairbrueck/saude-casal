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
