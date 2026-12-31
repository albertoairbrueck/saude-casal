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
