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
