/* tools/anims/mocap/prep.mjs: turn a slice of a captured take into what the bake needs, shaped for the engine's movement model.

   The engine moves and turns a walker itself and plays the walk clip in place (engine/anim.js clipFor drops the hips' travel; ctl.pace fits the clip's speed to the
   ground speed from the measured stride). So for each clip the manifest says who owns the travel and the heading:
     yaw "clip"   the slice is only turned as a whole so its first frame faces +z, and moved so its first frame stands on the origin. The clip keeps its own
                  change of heading (a turn, a whole take for review).
     yaw "game"   a walk or run has its heading trend taken out frame by frame (the heading smoothed over a second), and its path straightened to match, so the body
                  walks straight ahead along +z however the performer's path curved; the sway of the hips inside a stride stays. An idle is turned as a whole to
                  face +z on average.
     loop         the last frames are eased into the frames that came just before the first one, so the clip ends exactly on its first pose and is still moving
                  the same way there (a plain cross-fade to the first pose would stop the limbs for a moment). Needs `blend` seconds of take before the slice.
   The travel itself always stays in the prepared clip: the review shows it, the checks measure it, and the engine removes it at play time.

   checkClip(take, src, clip)  -> lines: what is wrong with this slice (out of range, no root track, frozen ...)
   prepClip(take, src, clip)   -> { name, fps, frames, stand, bones: { ours: { aim, side } }, hips: [[x, y, z]], rot: { ours: [[x, y, z, w]] }, info }
                                  positions in metres, rotations in the world, the file's axes (y up, facing +z, left +x). */
import { RIGS, rigProblems } from './rigs.mjs';
import { needsRoot } from './manifest.mjs';
import { clearTurns, turnArm, limitWrist, palmTwist, twistForearm, unwindForearm, uprightTurns, straighten } from './clear.mjs';
import { pose, restPose, localQ, localP, headingOf, measure, jointIndex, qmul, qyaw, qrot, qslerp, qangle, wrap } from './bvh.mjs';

export const unitScale = (src) => (src.units === 'cm' ? 0.01 : src.units === 'cmu' ? 0.0254 / 0.45 : 1);
const smooth = (x) => x * x * (3 - 2 * x);

export function checkClip(take, src, clip) {
  const out = [], n = clip.name, [a, b] = clip.frames || [];
  for (const l of rigProblems(take, src.rig)) out.push(`${src.id}: ${l}`); if (out.length) return out;
  if (Math.abs(take.fps - src.fps) > 0.5) out.push(`${src.id}: the manifest says ${src.fps} frames a second, the file has ${take.fps.toFixed(2)}`);
  if (!(Number.isInteger(a) && Number.isInteger(b)) || a < 0 || b <= a) return out;   /* the manifest check has said so already */
  if (b > take.frames - 1) { out.push(`clip ${n}: frames ${a} to ${b} are out of range: ${src.id} has frames 0 to ${take.frames - 1}`); return out; }
  if (!take.joints[0].pos && needsRoot(clip)) out.push(`clip ${n}: ${src.id} has no hip position track, and a ${clip.action} needs the root's own movement`);
  const blendF = clip.loop ? Math.round((clip.blend === undefined ? 0.2 : clip.blend) * take.fps) : 0;
  if (clip.loop && a - blendF < 0) out.push(`clip ${n}: a loop needs ${blendF} frames of take before frame ${a} to join its ends (blend ${clip.blend === undefined ? 0.2 : clip.blend} s)`);
  if (clip.loop && b - a < blendF * 2) out.push(`clip ${n}: the slice is shorter than twice its loop join`);
  const m = measure(take, a, b, unitScale(src)), most = Math.max(...Object.values(m.turned));
  if (most < 0.5) out.push(`clip ${n}: frozen: no joint turns more than ${most.toFixed(2)} degrees in frames ${a} to ${b}`);
  return out;
}

/* how high the hips' root stands over the floor on straight legs: thigh and shin, the ankle's height over the sole, and the root's height over the thigh joints */
export function standOf(take, R, S) { const rest = restPose(take, S), sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], len = (p, q) => Math.hypot(...sub(p, q));
  const hipJ = jointIndex(take, R.map.LeftUpLeg), knee = jointIndex(take, R.map.LeftLeg), ank = jointIndex(take, R.map.LeftFoot), toe = jointIndex(take, R.map.LeftToeBase);
  const sole = Math.min(rest.p[toe][1], rest.tip[toe] ? rest.tip[toe][1] : Infinity); return len(rest.p[hipJ], rest.p[knee]) + len(rest.p[knee], rest.p[ank]) + (rest.p[ank][1] - sole) + (rest.p[0][1] - rest.p[hipJ][1]); }

export function prepClip(take, src, clip) {
  const R = RIGS[src.rig], S = unitScale(src), [a, b] = clip.frames, fps = take.fps;
  const blendF = clip.loop ? Math.round((clip.blend === undefined ? 0.2 : clip.blend) * fps) : 0, a0 = a - blendF, N = b - a + 1;
  /* the heading of every frame of the take, unwrapped, and its trend (a moving mean over one second) */
  const yaw = new Float64Array(take.frames); let prev = 0; for (let f = 0; f < take.frames; f++) { const h = headingOf(localQ(take, 0, f)); yaw[f] = f ? prev + wrap(h - prev) : h; prev = yaw[f]; }
  const w = Math.round(fps * 0.5), trend = (f) => { let s = 0, k = 0; for (let i = Math.max(0, f - w); i <= Math.min(take.frames - 1, f + w); i++) { s += yaw[i]; k++; } return s / k; };
  const mode = clip.yaw === 'clip' ? 'first' : (clip.action === 'idle' ? 'mean' : 'trend');
  let mean = 0; for (let f = a; f <= b; f++) mean += yaw[f] / N;
  const H = (f) => (mode === 'first' ? yaw[a] : mode === 'mean' ? mean : trend(f));
  /* every frame from the lead-in to the end: the world pose with the heading taken out, and the root's path rebuilt from its steps, each turned the same way */
  const ours = Object.keys(R.map), ji = ours.map((o) => jointIndex(take, R.map[o])), frames = [], path = []; let px = 0, pz = 0, last = null;
  /* hands clear of the clothes (clear.mjs): each arm turned at the shoulder by just enough, eased over time */
  const stand = standOf(take, R, S), fl = Array.from({ length: b - a0 + 1 }, (_, i) => a0 + i);
  /* a back bent far forward made straighter first (clear.mjs straighten; `upright` is the share of the mean lean taken away), so every later step sees the new pose */
  const up = clip.upright ? uprightTurns(take, fl, (f) => pose(take, f, S), clip.upright) : null, P = (f) => { const W = pose(take, f, S); straighten(W, take, up); return W; };
  const sw = clip.clear ? clearTurns(take, fl, S, stand, clip.clear, P) : null;
  const wristMax = clip.wrist === false ? 0 : (clip.wrist ?? 25); let wristSeen = 0;
  /* palms toward the body (clear.mjs): the twist each frame needs, unwrapped, eased over a fifth of a second, a share `palm` of it given (default all), never more than 80 degrees */
  const palmW = clip.palm === false ? 0 : (clip.palm ?? 1), twist = { Left: [], Right: [] };
  if (palmW) { for (const side of ['Left', 'Right']) { const raw = fl.map((f) => { const W = P(f); if (sw) turnArm(W, take, side, sw[side][f - a0]); return palmTwist(W, take, side); });
      for (let i = 1; i < raw.length; i++) raw[i] = raw[i - 1] + wrap(raw[i] - raw[i - 1]);
      const w = Math.max(1, Math.round(0.2 * fps)), lim = 80 * Math.PI / 180;
      twist[side] = raw.map((_, i) => { let s0 = 0, c = 0; for (let d = -w; d <= w; d++) { const j = Math.min(raw.length - 1, Math.max(0, i + d)); s0 += raw[j]; c++; } return Math.max(-lim, Math.min(lim, (s0 / c) * palmW)); }); } }
  for (let f = a0; f <= b; f++) {
    const W = P(f), un = qyaw(-H(f)), root = W.p[0];
    if (sw) for (const side of ['Left', 'Right']) turnArm(W, take, side, sw[side][f - a0]);
    if (palmW) for (const side of ['Left', 'Right']) twistForearm(W, take, side, twist[side][f - a0]);
    if (clip.unwind !== false) for (const side of ['Left', 'Right']) unwindForearm(W, take, side, clip.unwind ?? 20);   /* clear.mjs: forearm twist past 20 degrees moved up to the shoulder */
    if (wristMax) for (const side of ['Left', 'Right']) wristSeen = Math.max(wristSeen, limitWrist(W, take, side, wristMax));   /* clear.mjs: the hand kept within a natural bend of the forearm */
    if (last) { const hm = (H(f) + H(f - 1)) / 2, d = qrot(qyaw(-hm), [root[0] - last[0], 0, root[2] - last[2]]); px += d[0]; pz += d[2]; }
    last = root; frames.push(ji.map((j) => qmul(un, W.q[j]))); path.push([px, take.joints[0].pos ? root[1] : root[1] + stand, pz]);   /* no root position track (an idle may lack one): the hips stand at the take's standing height, not on the floor */
  }
  { const o = path[blendF]; const ox = o[0], oz = o[2]; for (const p of path) { p[0] -= ox; p[2] -= oz; } }   /* the first frame of the slice stands on the origin */
  /* the loop join: over the last blendF frames, ease each pose, the hips' height and each step toward the lead-in frames, which run straight into the first frame */
  let rot = frames.slice(blendF), hips = path.slice(blendF).map((p) => p.slice());
  if (blendF) {
    const step = (i) => [path[i][0] - path[i - 1][0], path[i][2] - path[i - 1][2]];
    for (let k = 1; k <= blendF; k++) {
      const i = N - 1 - blendF + k, wgt = smooth(k / blendF), lead = k;   /* slice frame i eases into lead-in frame `lead` (lead-in frame blendF is the slice's first frame) */
      rot[i] = rot[i].map((q, j) => qslerp(q, frames[lead][j], wgt));
      const s0 = step(blendF + i), s1 = step(lead); hips[i] = [hips[i - 1][0] + s0[0] + (s1[0] - s0[0]) * wgt, path[blendF + i][1] + (path[lead][1] - path[blendF + i][1]) * wgt, hips[i - 1][2] + s0[1] + (s1[1] - s0[1]) * wgt];
    }
  }
  /* what the prepared clip holds, measured */
  const hy = rot.map((r) => headingOf(r[0])); for (let i = 1; i < N; i++) hy[i] = hy[i - 1] + wrap(hy[i] - hy[i - 1]);
  let travel = 0; for (let i = 1; i < N; i++) travel += Math.hypot(hips[i][0] - hips[i - 1][0], hips[i][2] - hips[i - 1][2]);
  let seam = 0, seamAt = ''; rot[0].forEach((q, j) => { const d = qangle(q, rot[N - 1][j]); if (d > seam) { seam = d; seamAt = ours[j]; } });
  const deg = (r) => +(r * 180 / Math.PI).toFixed(2), seconds = (N - 1) * take.frameTime, every = Math.max(1, Math.round(fps / 10));
  const info = { frames: N, seconds: +seconds.toFixed(4), headingMode: mode, blendFrames: blendF,
    travel: +travel.toFixed(4), forward: +(hips[N - 1][2] - hips[0][2]).toFixed(4), sideways: +(hips[N - 1][0] - hips[0][0]).toFixed(4), speed: +(seconds ? travel / seconds : 0).toFixed(4),
    yawNet: deg(hy[N - 1] - hy[0]), yawMax: deg(Math.max(...hy) - hy[0]), yawMin: deg(Math.min(...hy) - hy[0]), seam: +seam.toFixed(2), seamAt,
    /* ten samples a second: seconds, x, y, z in metres and the heading in degrees (positive is a turn to the body's left) */
    path: hips.filter((_, i) => i % every === 0 || i === N - 1).map((p, k, l) => { const i = k === l.length - 1 ? N - 1 : k * every; return [+(i * take.frameTime).toFixed(3), +p[0].toFixed(4), +p[1].toFixed(4), +p[2].toFixed(4), deg(hy[i] - hy[0])]; }) };
  if (sw) { const deg = (v) => Math.hypot(...v) * 180 / Math.PI, r1 = (x) => +x.toFixed(1); info.clear = { needMax: { Left: r1(sw.need.Left), Right: r1(sw.need.Right) },
    turnMax: { Left: r1(Math.max(...sw.Left.map(deg))), Right: r1(Math.max(...sw.Right.map(deg))) }, residualCm: { Left: +(sw.residual.Left * 100).toFixed(2), Right: +(sw.residual.Right * 100).toFixed(2) } }; }
  if (up) info.upright = { share: clip.upright, leanDeg: +up.leanDeg.toFixed(1), afterDeg: +up.afterDeg.toFixed(1) };
  if (wristMax) info.wrist = { max: wristMax, capturedMax: +wristSeen.toFixed(1) };
  if (palmW) info.palm = Object.fromEntries(['Left', 'Right'].map((sd) => [sd, { meanDeg: +(twist[sd].reduce((x, y) => x + Math.abs(y), 0) / twist[sd].length * 180 / Math.PI).toFixed(1), maxDeg: +(Math.max(...twist[sd].map(Math.abs)) * 180 / Math.PI).toFixed(1) }]));
  if (clip.action === 'turn') { info.turn = { dir: info.yawNet >= 0 ? 'left' : 'right', angle: Math.abs(info.yawNet) }; }
  /* the rest skeleton, for the bake's bind: each mapped joint's aim (toward the joint it points at) and, for some, a second direction that fixes the twist */
  const rest = restPose(take, S), at = (n) => rest.p[jointIndex(take, n)], sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], bones = {};
  for (const o of ours) { const sj = R.map[o], j = jointIndex(take, sj), aimTo = R.aim[sj], side = R.side[sj];
    bones[o] = { from: sj, aim: sub(aimTo ? at(aimTo) : rest.tip[j], rest.p[j]), side: !side ? null : (typeof side[0] === 'string' ? sub(at(side[1]), at(side[0])) : side) }; }
  const round = (v, d) => v.map((x) => +x.toFixed(d));
  return { name: clip.name, fps: +fps.toFixed(3), frames: N, stand: +stand.toFixed(5), bones, hips: hips.map((p) => round(p, 5)), rot: Object.fromEntries(ours.map((o, j) => [o, rot.map((r) => round(r[j], 6))])), info };
}
