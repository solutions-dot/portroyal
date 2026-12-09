/* tools/anims/mocap/bvh.mjs: read a BVH motion capture file and measure it. No dependencies, so it runs in node (the importer and its tests)
   and in the browser (the review page draws the captured skeleton from the same numbers the importer baked).

   parseBvh(text, { name }) -> take: { name, joints: [{ name, parent, offset, order, pos, at, end }], frames, frameTime, fps, data, channels }
     joints are listed parents first; offset and end (the End Site offset, or null) are in the file's own units; order is the rotation order as
     three letters ('YXZ': the matrix is Ry * Rx * Rz); pos is the three position channels' letters or null; at is the joint's first column.
   pose(take, f, scale) -> { p: [[x, y, z]], q: [[x, y, z, w]] } world position and rotation of every joint at frame f (y up, as the file has it).
   Everything else here is a measure taken from those poses. See docs/MOCAP_LOCOMOTION.md. */

/* ---------- quaternions [x, y, z, w] and vectors [x, y, z] ---------- */
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qinv = (q) => [-q[0], -q[1], -q[2], q[3]];
export const qaxis = (axis, deg) => { const h = deg * Math.PI / 360, s = Math.sin(h); return [axis === 'X' ? s : 0, axis === 'Y' ? s : 0, axis === 'Z' ? s : 0, Math.cos(h)]; };
export const qyaw = (rad) => [0, Math.sin(rad / 2), 0, Math.cos(rad / 2)];
export const qrot = (q, v) => { const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x]; };
export const qnorm = (q) => { const n = Math.hypot(...q) || 1; return q.map((x) => x / n); };
export const qangle = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180 / Math.PI;   /* degrees between two rotations */
export function qslerp(a, b, t) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1; d = Math.abs(d);
  if (d > 0.9995) return qnorm(a.map((x, i) => x + (b[i] * s - x) * t));
  const th = Math.acos(d), k0 = Math.sin((1 - t) * th) / Math.sin(th), k1 = Math.sin(t * th) / Math.sin(th) * s; return a.map((x, i) => x * k0 + b[i] * k1);
}
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- reading ---------- */
import { RIGS } from './rigs.mjs';
export function parseBvh(text, { name = 'take', rig = null } = {}) {
  const fail = (m) => { throw new Error(`${name}: ${m}`); };
  if (typeof text !== 'string' || !/^\s*HIERARCHY\b/.test(text)) fail('not a BVH file (it does not start with HIERARCHY)');
  const cut = text.search(/^\s*MOTION\b/m); if (cut < 0) fail('no MOTION section');
  const joints = [], stack = []; let channels = 0, pending = null;
  for (const raw of text.slice(0, cut).split(/\r?\n/)) {
    const t = raw.trim().split(/\s+/); if (!t[0] || t[0] === 'HIERARCHY') continue;
    if (t[0] === 'ROOT' || t[0] === 'JOINT') {
      if (t[0] === 'ROOT' && joints.length) fail('more than one ROOT: only one skeleton a file is read');
      if (!t[1]) fail('a joint with no name'); if (joints.some((j) => j.name === t[1])) fail(`two joints are called ${t[1]}`);
      const top = stack[stack.length - 1]; if (t[0] === 'JOINT' && (top === undefined || top < 0)) fail(`joint ${t[1]} has no parent`);
      joints.push({ name: t[1], parent: t[0] === 'ROOT' ? -1 : top, offset: [0, 0, 0], order: '', pos: null, at: -1, end: null }); pending = joints.length - 1;
    } else if (t[0] === 'End') pending = -2;   /* End Site: the tip of the joint on top of the stack */
    else if (t[0] === '{') { if (pending === null) fail('a { with no joint before it'); stack.push(pending); pending = null; }
    else if (t[0] === '}') { if (!stack.length) fail('a } with no {'); stack.pop(); }
    else if (t[0] === 'OFFSET') {
      const v = t.slice(1, 4).map(Number); if (v.length !== 3 || v.some((x) => !Number.isFinite(x))) fail('an OFFSET that is not three numbers');
      const top = stack[stack.length - 1]; if (top === undefined) fail('an OFFSET outside any joint');
      if (top === -2) joints[stack[stack.length - 2]].end = v; else joints[top].offset = v;
    } else if (t[0] === 'CHANNELS') {
      const top = stack[stack.length - 1], j = joints[top]; if (!j) fail('CHANNELS outside any joint');
      const n = +t[1], list = t.slice(2); if (list.length !== n) fail(`${j.name}: CHANNELS says ${t[1]} but lists ${list.length}`);
      j.at = channels; const pos = list.filter((c) => /position$/.test(c)), rot = list.filter((c) => /rotation$/.test(c));
      if (pos.length + rot.length !== n || (pos.length && pos.length !== 3) || rot.length !== 3 || list.slice(0, pos.length).some((c) => !/position$/.test(c))) fail(`${j.name}: channels ${list.join(' ')} are not three rotations with three positions (or none) before them`);
      j.pos = pos.length ? pos.map((c) => c[0]).join('') : null; j.order = rot.map((c) => c[0]).join('');
      if (!/^[XYZ]{3}$/.test(j.order) || new Set(j.order).size !== 3 || (j.pos && new Set(j.pos).size !== 3)) fail(`${j.name}: channels ${list.join(' ')} repeat an axis`);
      channels += n;
    } else fail(`cannot read the hierarchy line "${raw.trim().slice(0, 40)}"`);
  }
  if (stack.length) fail('the hierarchy has a { that is never closed'); if (!joints.length) fail('no skeleton'); for (const j of joints) if (j.at < 0) fail(`joint ${j.name} has no CHANNELS`);
  const body = text.slice(cut).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const fm = /^Frames:\s*(\d+)$/.exec(body[1] || ''), tm = /^Frame Time:\s*([\d.eE+-]+)$/.exec(body[2] || ''); if (!fm || !tm) fail('the MOTION section does not give Frames and Frame Time');
  const frames = +fm[1], frameTime = +tm[1]; if (!(frames > 0)) fail('no frames'); if (!(frameTime > 0) || !Number.isFinite(frameTime)) fail('a frame time that is not a positive number');
  if (body.length - 3 < frames) fail(`the file says ${frames} frames but holds ${body.length - 3}`);
  const data = new Float64Array(frames * channels);
  for (let f = 0; f < frames; f++) { const row = body[3 + f].split(/\s+/); if (row.length !== channels) fail(`frame ${f} has ${row.length} numbers, the skeleton needs ${channels}`);
    for (let c = 0; c < channels; c++) { const x = +row[c]; if (!Number.isFinite(x)) fail(`frame ${f} holds "${row[c]}", which is not a number`); data[f * channels + c] = x; } }
  const R = rig && RIGS[rig]; if (rig && !R) fail(`unsupported rig "${rig}"`);
  if (R && R.rename) for (const j of joints) if (R.rename[j.name]) j.name = R.rename[j.name];
  if (R && R.decimate > 1) { const k = R.decimate, nf = Math.floor(frames / k), d = new Float64Array(nf * channels); for (let f = 0; f < nf; f++) d.set(data.subarray(f * k * channels, (f * k + 1) * channels), f * channels);
    return { name, joints, frames: nf, frameTime: frameTime * k, fps: 1 / (frameTime * k), data: d, channels }; }
  return { name, joints, frames, frameTime, fps: 1 / frameTime, data, channels };
}
export const jointIndex = (take, name) => take.joints.findIndex((j) => j.name === name);

/* ---------- poses ---------- */
/* the local rotation of joint j at frame f, and the root's position: a BVH rotation is its channels' rotations multiplied in the order listed */
export function localQ(take, j, f) { const J = take.joints[j], o = f * take.channels + J.at + (J.pos ? 3 : 0); let q = [0, 0, 0, 1]; for (let k = 0; k < 3; k++) q = qmul(q, qaxis(J.order[k], take.data[o + k])); return q; }
export function localP(take, j, f, scale = 1) { const J = take.joints[j]; if (!J.pos) return J.offset.map((x) => x * scale); const o = f * take.channels + J.at, v = [0, 0, 0]; for (let k = 0; k < 3; k++) v['XYZ'.indexOf(J.pos[k])] = take.data[o + k] * scale; return v; }
export function pose(take, f, scale = 1) {
  const p = [], q = [];
  take.joints.forEach((J, j) => { const lq = localQ(take, j, f), lp = localP(take, j, f, scale);
    if (J.parent < 0) { p.push(lp); q.push(lq); } else { const pq = q[J.parent], r = qrot(pq, lp); p.push([p[J.parent][0] + r[0], p[J.parent][1] + r[1], p[J.parent][2] + r[2]]); q.push(qmul(pq, lq)); } });
  return { p, q };
}
/* the rest skeleton (every rotation zero, the root at the origin): where each joint's head is, and each tip (End Site) */
export function restPose(take, scale = 1) { const p = [], tip = [];
  take.joints.forEach((J, j) => { const b = J.parent < 0 ? [0, 0, 0] : p[J.parent]; p.push(J.parent < 0 ? [0, 0, 0] : [b[0] + J.offset[0] * scale, b[1] + J.offset[1] * scale, b[2] + J.offset[2] * scale]); tip.push(J.end ? [p[j][0] + J.end[0] * scale, p[j][1] + J.end[1] * scale, p[j][2] + J.end[2] * scale] : null); });
  return { p, tip }; }
/* which way the body faces: the heading of the hips' own forward (+z at rest), as a turn about y, in radians (0 = +z, positive = toward +x, the body's left) */
export const headingOf = (q) => { const f = qrot(q, [0, 0, 1]); return Math.atan2(f[0], f[2]); };

/* ---------- measures ---------- */
const range = (a) => { let lo = Infinity, hi = -Infinity; for (const x of a) { if (x < lo) lo = x; if (x > hi) hi = x; } return hi - lo; };
/* the root's path over frames a..b (inclusive): positions in metres, heading unwrapped (radians), speed in metres a second (smoothed over about a tenth of a second) */
export function rootPath(take, a, b, scale) {
  const n = b - a + 1, x = new Float64Array(n), y = new Float64Array(n), z = new Float64Array(n), yaw = new Float64Array(n), speed = new Float64Array(n); let prev = 0;
  for (let i = 0; i < n; i++) { const p = localP(take, 0, a + i, scale), h = headingOf(localQ(take, 0, a + i)); x[i] = p[0]; y[i] = p[1]; z[i] = p[2]; yaw[i] = i ? prev + wrap(h - prev) : h; prev = yaw[i]; }
  const w = Math.max(1, Math.round(take.fps * 0.05));
  for (let i = 0; i < n; i++) { const i0 = Math.max(0, i - w), i1 = Math.min(n - 1, i + w); speed[i] = i1 > i0 ? Math.hypot(x[i1] - x[i0], z[i1] - z[i0]) / ((i1 - i0) * take.frameTime) : 0; }
  return { x, y, z, yaw, speed };
}
/* what a slice of a take holds, for the report and the checks */
export function measure(take, a, b, scale, rig) {
  const P = rootPath(take, a, b, scale), n = b - a + 1; let travel = 0; for (let i = 1; i < n; i++) travel += Math.hypot(P.x[i] - P.x[i - 1], P.z[i] - P.z[i - 1]);
  const seconds = (n - 1) * take.frameTime, net = Math.hypot(P.x[n - 1] - P.x[0], P.z[n - 1] - P.z[0]);
  /* how much each joint really turns over the slice (degrees, the largest turn away from its first pose): a clip in which nothing turns is frozen */
  const turned = {}, step = Math.max(1, Math.floor(n / 240)), first = take.joints.map((_, j) => localQ(take, j, a));
  take.joints.forEach((J, j) => { let w = 0; for (let f = a; f <= b; f += step) w = Math.max(w, qangle(first[j], localQ(take, j, f))); turned[J.name] = +w.toFixed(2); });
  /* the loop seam: the largest joint turn between the last pose and the first (the root's heading left out, the game turns the body) */
  let seam = 0, seamAt = ''; const unyaw = (f) => qmul(qyaw(-headingOf(localQ(take, 0, f))), localQ(take, 0, f));
  take.joints.forEach((J, j) => { const d = j === 0 ? qangle(unyaw(a), unyaw(b)) : qangle(localQ(take, j, a), localQ(take, j, b)); if (d > seam) { seam = d; seamAt = J.name; } });
  const out = { frames: n, seconds: +seconds.toFixed(4), travel: +travel.toFixed(4), net: +net.toFixed(4), speed: +(seconds ? travel / seconds : 0).toFixed(4),
    rangeX: +range(P.x).toFixed(4), rangeZ: +range(P.z).toFixed(4), rangeY: +range(P.y).toFixed(4), yawNet: +((P.yaw[n - 1] - P.yaw[0]) * 180 / Math.PI).toFixed(2), yawRange: +(range(P.yaw) * 180 / Math.PI).toFixed(2),
    seam: +seam.toFixed(2), seamAt, turned };
  if (rig) Object.assign(out, feet(take, a, b, scale, rig));
  return out;
}
/* the feet over a slice: when each is on the ground, how long both are in the air, the steps taken. rig names the ankle and toe joints. */
export function feet(take, a, b, scale, rig) {
  const ids = ['Left', 'Right'].map((s) => [jointIndex(take, rig.ankle(s)), jointIndex(take, rig.toe(s))]); if (ids.some((p) => p.some((i) => i < 0))) return {};
  const n = b - a + 1, h = [new Float64Array(n), new Float64Array(n)], fx = [new Float64Array(n), new Float64Array(n)], fz = [new Float64Array(n), new Float64Array(n)]; let floor = Infinity;
  for (let i = 0; i < n; i++) { const W = pose(take, a + i, scale); ids.forEach(([an, to], k) => { const tip = take.joints[to].end ? qrot(W.q[to], take.joints[to].end.map((x) => x * scale)) : [0, 0, 0];
    h[k][i] = Math.min(W.p[an][1], W.p[to][1], W.p[to][1] + tip[1]); fx[k][i] = W.p[to][0]; fz[k][i] = W.p[to][2]; floor = Math.min(floor, h[k][i]); }); }
  /* a foot is down while it is within 4 cm of the lowest it ever comes and moves over the floor slower than 0.35 m/s */
  const down = [new Uint8Array(n), new Uint8Array(n)]; let air = 0, airLongest = 0, run = 0; const strikes = [[], []];
  for (let i = 0; i < n; i++) { for (let k = 0; k < 2; k++) { const j = Math.min(n - 1, i + 1), i0 = Math.max(0, i - 1), v = Math.hypot(fx[k][j] - fx[k][i0], fz[k][j] - fz[k][i0]) / ((j - i0) * take.frameTime || 1);
      down[k][i] = h[k][i] - floor < 0.04 && v < 0.35 ? 1 : 0; if (i && down[k][i] && !down[k][i - 1]) strikes[k].push(a + i); }
    if (!down[0][i] && !down[1][i]) { air++; run++; airLongest = Math.max(airLongest, run); } else run = 0; }
  return { floor: +floor.toFixed(4), airShare: +(air / n).toFixed(3), airLongest: +(airLongest * take.frameTime).toFixed(3), strikes: { Left: strikes[0], Right: strikes[1] }, steps: strikes[0].length + strikes[1].length };
}
