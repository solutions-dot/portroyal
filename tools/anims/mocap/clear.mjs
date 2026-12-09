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
     "clear": { "thigh": 0.17, "jacket": true, "body": [0.17, 0.17, 0.15], "margin": 0.02, "hands": 0.05, "window": 0.25, "max": 35 }
   hands is how far apart the two hands stay (the right is moved off the left).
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
   fingers, and the clip wears a library hand (hands.mjs). Measured on the posed rig with that hand (review.src.js __thumb: the relaxed Idle hand, on man_suit and Galdy),
   the thumb's tip lies 64% of the way down the hand and 3.5 to 4 cm to its thumb side, about level with the palm. In the capture's rest pose (a T-pose, palms down)
   the thumb side is +z for either hand. (A first guess, a third of the way down and 5 cm forward, missed the tip by 5 cm and let it into a suit jacket's skirt.) */
const THUMB_ALONG = 0.64, THUMB = [0, -0.5, 3.8];   /* a share of the hand, and cm in the wrist's rest axes */
function handPts(W, take, J, side, q) {
  const A = J.arm[side], sh = W.p[A.sh], end = (take.joints[A.wr].end || [0, 0, 0]).map((x) => x * W.scale), wq = qmul(q, W.q[A.wr]);
  const wr = add(sh, qrot(q, sub(W.p[A.wr], sh))), tip = qrot(wq, end), th = qrot(wq, add(mul(end, THUMB_ALONG), THUMB.map((x) => x * 0.01)));
  return [add(wr, mul(tip, 0.45)), add(wr, tip), add(wr, th)];
}
/* the deepest point inside the cloth line, and which way is out: { depth, out } in the take's metres (depth 0 when clear) */
function worst(W, J, pts, o, others) {
  let best = { depth: 0, out: null, at: null };
  /* the other hand (hands held behind the back met and went into each other): each point kept `hands` apart from the other hand's points */
  if (others) for (const P of pts) for (const Q of others) { const d = sub(P, Q), dl = len(d), r = o.hands; if (r - dl > best.depth) best = { depth: r - dl, out: dl > 1e-6 ? norm(d) : [1, 0, 0], at: P }; }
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
function solve(W, take, J, side, q, o, maxA, others) {
  const sh = W.p[J.arm[side].sh];
  for (let it = 0; it < 12; it++) { const w = worst(W, J, handPts(W, take, J, side, q), o, others); if (w.depth <= 1e-4) break;
    const from = sub(w.at, sh), to = add(from, mul(w.out, w.depth + 0.002)); q = norm4(qmul(between(from, to), q));
    const a = len(logQ(q)); if (a > maxA) { q = expQ(mul(logQ(q), maxA / a)); break; } }
  return q;
}
export function clearTurns(take, frames, S, stand, opts, poseOf) {
  const k = (stand || OUR_STAND) / OUR_STAND, J = joints(take), maxA = (opts.max ?? 35) * Math.PI / 180;
  const o = { thigh: (opts.thigh ?? 0.17) * k, jacket: !!opts.jacket, margin: (opts.margin ?? 0.02) * k, hands: (opts.hands ?? 0.05) * k, body: opts.body === false ? null : (opts.body || [0.17, 0.17, 0.15]).map((x) => x * k) };
  const n = frames.length, W = frames.map((f) => { const p = poseOf(f); p.scale = S; return p; }), out = { need: {}, residual: {} };
  const avg = (rv, w) => rv.map((_, i) => { let s = [0, 0, 0], c = 0; for (let d = -w; d <= w; d++) { const j = Math.min(n - 1, Math.max(0, i + d)), wt = w + 1 - Math.abs(d); s = add(s, mul(rv[j], wt)); c += wt; } return mul(s, 1 / c); });
  for (const side of ['Left', 'Right']) {
    /* what each frame needs on its own, then eased: smoothed, the rest found again from the smoothed turn, smoothed again over a shorter time, and a last exact pass */
    /* the right hand is kept clear of the left as the left ends up (the left is solved first, against the body only) */
    const oth = side === 'Right' ? W.map((P, i) => handPts(P, take, J, 'Left', expQ(out.Left[i]))) : W.map(() => null);
    let rv = W.map((P, i) => logQ(solve(P, take, J, side, [0, 0, 0, 1], o, maxA, oth[i])));
    out.need[side] = Math.max(...rv.map(len)) * 180 / Math.PI;
    for (const win of [opts.window ?? 0.25, (opts.window ?? 0.25) / 2, (opts.window ?? 0.25) / 4]) {
      const w = Math.max(1, Math.round(win * take.fps)), sm = avg(rv, w);
      rv = sm.map((v, i) => logQ(solve(W[i], take, J, side, expQ(v), o, maxA, oth[i])));
    }
    /* never faster than an arm moves: each frame's turn is kept within `rate` degrees a second of its neighbours (forward and back, a few rounds). Where the exact pass
       cannot be met (hands clasped behind the back cannot clear each other), it would otherwise snap from frame to frame */
    const step = (opts.rate ?? 150) * Math.PI / 180 / take.fps;
    for (let r = 0; r < 4; r++) for (const dir of [1, -1]) for (let i = dir > 0 ? 1 : n - 2; dir > 0 ? i < n : i >= 0; i += dir) { const d = sub(rv[i], rv[i - dir]), l = len(d); if (l > step) rv[i] = add(rv[i - dir], mul(d, step / l)); }
    let res = 0; W.forEach((P, i) => { res = Math.max(res, worst(P, J, handPts(P, take, J, side, expQ(rv[i])), o, oth[i]).depth); }); out.residual[side] = res / k;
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

/* The wrist kept within a natural bend of its forearm (owner, 6 December 2026: the run "makes the hands look broken"). In most takes the captured wrist barely moves; in a
   few it swings far and bends the hand back. The hand's turn from the forearm is split into its twist about the hand's own line and the swing that bends it; the twist is
   kept, and a swing past three quarters of `max` degrees is eased toward `max` and never past it. Returns the swing it found, in degrees, before the easing. */
export function limitWrist(W, take, side, maxDeg) {
  const el = jointIndex(take, side + 'Elbow'), wr = jointIndex(take, side + 'Wrist'), axis = norm(take.joints[wr].end || [side === 'Left' ? 1 : -1, 0, 0]);
  const lq = qmul(qinv(W.q[el]), W.q[wr]), p = dot([lq[0], lq[1], lq[2]], axis), tw = norm4([axis[0] * p, axis[1] * p, axis[2] * p, lq[3]]), sw = qmul(lq, qinv(tw));
  const a = 2 * Math.acos(Math.min(1, Math.abs(sw[3]))), max = maxDeg * Math.PI / 180, knee = 0.75 * max; if (a <= knee) return a * 180 / Math.PI;
  const b = knee + (max - knee) * Math.tanh((a - knee) / (max - knee)), v = logQ(sw), sw2 = expQ(mul(v, b / a));
  W.q[wr] = qmul(W.q[el], qmul(sw2, tw)); return a * 180 / Math.PI;
}

/* Palms toward the body (owner, 6 December 2026: "correct turning of hands and placement so it all looks natural"). A hand at rest faces the body: hanging, the palm lies
   toward the thigh; in a run, held in front, the thumb is up and the palm faces in. The captures barely track the forearm's twist, and leave palms 25 to 55 degrees off,
   facing back or down (the run's paws). palmTwist() measures, in a world pose, the turn about the forearm's line that would bring the palm round to face the body's middle;
   twistForearm() turns the forearm and the hand together by an angle about that line, so the elbow's and the wrist's bends are kept and only the twist changes.
   The capture's palm faces down at rest (-y in its axes); the body's middle is found across the hips. */
export function palmTwist(W, take, side) {
  const el = jointIndex(take, side + 'Elbow'), wr = jointIndex(take, side + 'Wrist'), a = norm(sub(W.p[wr], W.p[el])), across = norm(sub(W.p[jointIndex(take, 'LeftHip')], W.p[jointIndex(take, 'RightHip')]));
  const med = side === 'Left' ? mul(across, -1) : across, pn = qrot(W.q[wr], [0, -1, 0]), flat = (v) => norm(sub(v, mul(a, dot(v, a)))), pp = flat(pn), mp = flat(med);
  return Math.atan2(dot(cross(pp, mp), a), dot(pp, mp));
}
/* FORE of the twist turns the forearm (and the hand with it), the rest the hand alone. All of it goes to the forearm: a hand turned on its own wrist rolls the thumb up
   into the sleeve, which turns with the forearm (a long suit cuff swallowed the thumb, 4 cm, when the hand took 40%). Too much twist on the forearm's one bone is moved up
   into the upper arm afterwards (unwindForearm), where the body makes it. */
export const FORE = 1;
export function twistForearm(W, take, side, ang) {
  if (!ang) return; const el = jointIndex(take, side + 'Elbow'), wr = jointIndex(take, side + 'Wrist'), a = norm(sub(W.p[wr], W.p[el]));
  W.q[el] = qmul(expQ(mul(a, ang * FORE)), W.q[el]); W.q[wr] = qmul(expQ(mul(a, ang)), W.q[wr]);
}

/* Twist where the body makes it: turning a hand over, or holding the hands behind the back, turns the whole arm in at the shoulder; the captures put much of that turn in
   the forearm (55 to 69 degrees on one bone behind the back, where hand-made clips stay near 20). The forearm's twist from the upper arm past `keep` degrees is moved up
   into the upper arm: the whole arm turns about the upper arm's line by that much and the forearm turns back about its own line by the same, so the hand ends as it was
   while the elbow is straight. A bent elbow would carry the hand round with the upper arm, so the share moved falls to nothing by a bend of 60 degrees. Returns degrees moved. */
export function unwindForearm(W, take, side, keepDeg = 20) {
  const sh = jointIndex(take, side + 'Shoulder'), el = jointIndex(take, side + 'Elbow'), wr = jointIndex(take, side + 'Wrist');
  const ua = norm(sub(W.p[el], W.p[sh])), fa = norm(sub(W.p[wr], W.p[el])), bend = Math.acos(Math.max(-1, Math.min(1, dot(ua, fa))));
  const rest = norm(take.joints[wr].offset), lq = qmul(qinv(W.q[sh]), W.q[el]), p = dot([lq[0], lq[1], lq[2]], rest), tw = norm4([rest[0] * p, rest[1] * p, rest[2] * p, lq[3]]);
  let t = 2 * Math.atan2(Math.hypot(tw[0], tw[1], tw[2]), tw[3]); if (t > Math.PI) t -= 2 * Math.PI; if (p < 0) t = -t;   /* signed twist about the forearm's rest line */
  const keep = keepDeg * Math.PI / 180, extra = Math.sign(t) * Math.max(0, Math.abs(t) - keep), share = Math.max(0, 1 - bend / (Math.PI / 3)), m = extra * share;
  if (Math.abs(m) < 1e-4) return 0;
  /* the upper arm's line in the world is the forearm's rest line carried by the upper arm: turning the arm about it by +m and the forearm back about its own line by -m */
  const qa = expQ(mul(ua, m)), qf = expQ(mul(fa, -m)), e = W.p[el];
  for (const j of [sh, el, wr]) W.q[j] = qmul(qa, W.q[j]);
  const fa2 = norm(sub(add(e, qrot(qa, sub(W.p[wr], e))), e)); W.p[wr] = add(e, qrot(qa, sub(W.p[wr], e)));
  const qf2 = expQ(mul(fa2, -m)); for (const j of [el, wr]) W.q[j] = qmul(qf2, W.q[j]);
  return m * 180 / Math.PI;
}

/* Standing straighter (owner rule 12: people stand straight). Some styles bend the whole back far forward (100STYLE's "Old" leans about 45 degrees and looks at the
   floor). uprightTurns() measures the clip's mean lean, the line from the hips to the head against straight up, in the body's own front-back plane only (a lean to the
   side is left), and returns the turn that takes away `share` of it, spread evenly over the four chest joints so the back unbends along its length.
   straighten() applies it to one frame: each joint turns its own part of the body about itself. The sway and every movement of the performer stay; only the
   mean bend is less. */
const SPINE = ['Chest', 'Chest2', 'Chest3', 'Chest4'];   /* not the neck: the head keeps the performer's own angle to the chest (turning the neck too tipped the face to the sky) */
export function uprightTurns(take, frames, poseOf, share) {
  const hips = jointIndex(take, 'Hips'), head = jointIndex(take, 'Head'), lh = jointIndex(take, 'LeftHip'), rh = jointIndex(take, 'RightHip'); let acc = 0, n = 0, side0 = null;
  for (const f of frames) { const W = poseOf(f), side = norm(sub(W.p[lh], W.p[rh])), d = sub(W.p[head], W.p[hips]), dp = sub(d, mul(side, dot(d, side)));   /* into the front-back plane */
    const up = [0, 1, 0], upp = norm(sub(up, mul(side, dot(up, side)))); acc += Math.atan2(dot(cross(norm(dp), upp), side), dot(norm(dp), upp)); n++; side0 = side0 || side; }
  const lean = n ? acc / n : 0, joints = SPINE.map((nm) => jointIndex(take, nm)).filter((j) => j >= 0);   /* signed about the body's left-right line */
  const U = { leanDeg: lean * 180 / Math.PI, each: lean * share / joints.length, joints };
  /* a turn at a chest joint moves the head line by less than itself (the body below the joint stays), so the amount is found by measuring: a few secant steps */
  if (share && frames.length) { const after = (e) => uprightTurns(take, frames, (f) => { const W = poseOf(f); straighten(W, take, { ...U, each: e }); return W; }, 0).leanDeg * Math.PI / 180;
    const want = lean * (1 - share); let e0 = 0, r0 = lean - want, e1 = U.each, r1 = after(e1) - want;
    for (let k = 0; k < 6 && Math.abs(r1) > 1e-3; k++) { const e2 = e1 - r1 * (e1 - e0) / ((r1 - r0) || 1e-9); e0 = e1; r0 = r1; e1 = e2; r1 = after(e1) - want; }
    U.each = e1; U.afterDeg = (r1 + want) * 180 / Math.PI; }
  return U;
}
export function straighten(W, take, U) {
  if (!U || !U.each) return; const lh = jointIndex(take, 'LeftHip'), rh = jointIndex(take, 'RightHip');
  for (const j of U.joints) { const side = norm(sub(W.p[lh], W.p[rh])), q = expQ(mul(side, U.each)), c = W.p[j];
    for (let k = 0; k < take.joints.length; k++) { let p = k, under = false; while (p >= 0) { if (p === j) { under = true; break; } p = take.joints[p].parent; } if (!under) continue;
      W.q[k] = qmul(q, W.q[k]); if (k !== j) W.p[k] = add(c, qrot(q, sub(W.p[k], c))); } }
}
