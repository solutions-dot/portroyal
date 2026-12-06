/* tools/anims/mocap/clear.mjs: hands that stay clear of the clothes, made in the clip itself.

   A captured performer wore a tight suit, so their hands brush the thighs, the belly and the small of the back. Our people wear coats, coat skirts, breeches, jackets
   and skirts, and those hands went into the cloth. The engine's hand guard (engine/anim.js lapHands) then bends each elbow until the fingers come out, and a bent
   elbow turns the palm forward: the hands look splayed. Here the whole arm is turned at the shoulder instead, by just enough to bring the middle of the palm, the
   fingertips and the thumb outside a cloth line round the body: out to the side past a thigh, forward past the belly, back past the seat of a coat. The elbow, the wrist and the
   palm keep every turn the performer gave them, and the guard finds nothing to do. The turn is eased over time, so the arm never jumps.

   The cloth line:
     thighs   a cylinder round each thigh, from a little above the hip joint to the knee, of radius `thigh`, widening toward the hip, a little wider under a coat
              skirt (`jacket`): the engine's own model of a lap, so what clears it here clears it there
     body     an upright oval round the line from the hips to the chest, from a little below the hip joints to the chest, `body` = [half width, front, back]
   Sizes are in our metres (the clip is scaled by ourStand / take.stand at the bake) and are given per clip in the manifest:
     "clear": { "thigh": 0.17, "jacket": true, "body": [0.17, 0.17, 0.15], "margin": 0.02, "window": 0.25, "max": 35 }
   clearTurns(take, frames, S, stand, opts, poseOf) -> { Left: [[x, y, z]], Right: [...] } the shoulder's turn for each listed frame, as a rotation vector (radians)
   turnArm(W, take, side, rv)                         turns that side's arm in a world pose from pose() */
import { jointIndex, qmul, qrot, qinv } from './bvh.mjs';

export const OUR_STAND = 0.8938;   /* our rig's hips over the floor on straight legs (shared/rig/char.blend, measured by bake_takes.py) */
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return mul(a, 1 / l); };
/* rotation vectors (axis times angle) and quaternions [x, y, z, w] */
export const expQ = (v) => { const a = len(v); if (a < 1e-12) return [0, 0, 0, 1]; const s = Math.sin(a / 2) / a; return [v[0] * s, v[1] * s, v[2] * s, Math.cos(a / 2)]; };
export const logQ = (q) => { const w = q[3] < 0 ? -1 : 1, x = q[0] * w, y = q[1] * w, z = q[2] * w, s = Math.hypot(x, y, z); if (s < 1e-12) return [0, 0, 0]; const a = 2 * Math.atan2(s, q[3] * w); return [x / s * a, y / s * a, z / s * a]; };
const between = (a, b) => { const u = norm(a), v = norm(b), c = cross(u, v), d = dot(u, v); return norm4([c[0], c[1], c[2], 1 + d]); };
const norm4 = (q) => { const l = Math.hypot(...q) || 1; return q.map((x) => x / l); };

function joints(take) {
  const J = (n) => jointIndex(take, n);
  return { legs: ['Left', 'Right'].map((S) => ({ hip: J(S + 'Hip'), knee: J(S + 'Knee') })), chest: J('Chest4'),
    arm: Object.fromEntries(['Left', 'Right'].map((S) => [S, { sh: J(S + 'Shoulder'), wr: J(S + 'Wrist') }])) };
}
/* the hand's test points with the arm turned by quaternion q about the shoulder: the middle of the palm, the fingertips and the thumb's tip. The capture has no
   fingers; in its rest pose (a T-pose, palms down) the thumb lies a third of the way down the hand and stands forward of it, toward +z for either hand, a little below */
const THUMB = [0, -1.5, 5];   /* cm, in the wrist's rest axes, past a third of the hand */
function handPts(W, take, J, side, q) {
  const A = J.arm[side], sh = W.p[A.sh], end = (take.joints[A.wr].end || [0, 0, 0]).map((x) => x * W.scale), wq = qmul(q, W.q[A.wr]);
  const wr = add(sh, qrot(q, sub(W.p[A.wr], sh))), tip = qrot(wq, end), th = qrot(wq, add(mul(end, 0.35), THUMB.map((x) => x * 0.01)));
  return [add(wr, mul(tip, 0.45)), add(wr, tip), add(wr, th)];
}
/* the deepest point inside the cloth line, and which way is out: { depth, out } in the take's metres (depth 0 when clear) */
function worst(W, J, pts, o) {
  let best = { depth: 0, out: null, at: null };
  for (const leg of J.legs) { const A = W.p[leg.hip], K = W.p[leg.knee], ax = sub(K, A), L2 = dot(ax, ax);
    for (const P of pts) { const t = dot(sub(P, A), ax) / L2; if (t <= -0.3 || t >= 1.05) continue;
      const r = o.thigh * (1 + 0.35 * clamp01((0.35 - t) / 0.65)) + (o.jacket ? 0.02 * clamp01((0.4 - t) / 0.7) : 0) + o.margin, d = sub(P, add(A, mul(ax, t))), dl = len(d);
      if (r - dl > best.depth) best = { depth: r - dl, out: norm(d), at: P }; } }
  if (o.body) { const H = mul(add(W.p[J.legs[0].hip], W.p[J.legs[1].hip]), 0.5), C = W.p[J.chest], up = norm(sub(C, H)), side = norm(sub(W.p[J.legs[0].hip], W.p[J.legs[1].hip])), fw = norm(cross(side, up)), hgt = len(sub(C, H));
    const [hw, fr, bk] = o.body.map((x) => x + o.margin);
    for (const P of pts) { const d = sub(P, H), y = dot(d, up); if (y < -0.12 * hgt / 0.4 || y > hgt) continue;
      const x = dot(d, side), z = dot(d, fw), b = z >= 0 ? fr : bk, rho = Math.hypot(x / hw, z / b); if (rho >= 1) continue;
      /* out along the oval's normal at the nearest point on the same ray; the depth is the distance to the oval along that ray */
      const ex = x / rho, ez = z / rho, n = norm(add(mul(side, ex / (hw * hw)), mul(fw, ez / (b * b)))), dep = Math.hypot(ex - x, ez - z) + 1e-4;
      if (dep > best.depth) best = { depth: dep, out: n, at: P }; } }
  return best;
}
/* the turn at the shoulder that brings every test point out, starting from q: small steps, each moving the deepest point straight out */
function solve(W, take, J, side, q, o, maxA) {
  const sh = W.p[J.arm[side].sh];
  for (let it = 0; it < 12; it++) { const w = worst(W, J, handPts(W, take, J, side, q), o); if (w.depth <= 1e-4) break;
    const from = sub(w.at, sh), to = add(from, mul(w.out, w.depth + 0.002)); q = norm4(qmul(between(from, to), q));
    const a = len(logQ(q)); if (a > maxA) { q = expQ(mul(logQ(q), maxA / a)); break; } }
  return q;
}
export function clearTurns(take, frames, S, stand, opts, poseOf) {
  const k = (stand || OUR_STAND) / OUR_STAND, J = joints(take), maxA = (opts.max ?? 35) * Math.PI / 180;
  const o = { thigh: (opts.thigh ?? 0.17) * k, jacket: !!opts.jacket, margin: (opts.margin ?? 0.02) * k, body: opts.body === false ? null : (opts.body || [0.17, 0.17, 0.15]).map((x) => x * k) };
  const n = frames.length, W = frames.map((f) => { const p = poseOf(f); p.scale = S; return p; }), out = { need: {}, residual: {} };
  const avg = (rv, w) => rv.map((_, i) => { let s = [0, 0, 0], c = 0; for (let d = -w; d <= w; d++) { const j = Math.min(n - 1, Math.max(0, i + d)), wt = w + 1 - Math.abs(d); s = add(s, mul(rv[j], wt)); c += wt; } return mul(s, 1 / c); });
  for (const side of ['Left', 'Right']) {
    /* what each frame needs on its own, then eased: smoothed, the rest found again from the smoothed turn, smoothed again over a shorter time, and a last exact pass */
    let rv = W.map((P) => logQ(solve(P, take, J, side, [0, 0, 0, 1], o, maxA)));
    out.need[side] = Math.max(...rv.map(len)) * 180 / Math.PI;
    for (const win of [opts.window ?? 0.25, (opts.window ?? 0.25) / 2, (opts.window ?? 0.25) / 4]) {
      const w = Math.max(1, Math.round(win * take.fps)), sm = avg(rv, w);
      rv = sm.map((v, i) => logQ(solve(W[i], take, J, side, expQ(v), o, maxA)));
    }
    let res = 0; W.forEach((P, i) => { res = Math.max(res, worst(P, J, handPts(P, take, J, side, expQ(rv[i])), o).depth); }); out.residual[side] = res / k;
    out[side] = rv;
  }
  return out;
}
/* the arm turned about its shoulder: the upper arm, the forearm and the hand, so every joint below the shoulder keeps its own bend and turn */
export function turnArm(W, take, side, rv) {
  if (!rv || len(rv) < 1e-9) return; const J = joints(take), A = J.arm[side], q = expQ(rv), sh = W.p[A.sh];
  for (let j = 0; j < take.joints.length; j++) { let p = j, under = false; while (p >= 0) { if (p === A.sh) { under = true; break; } p = take.joints[p].parent; } if (!under) continue;
    W.q[j] = qmul(q, W.q[j]); if (j !== A.sh) W.p[j] = add(sh, qrot(q, sub(W.p[j], sh))); }
}
export { qinv };
