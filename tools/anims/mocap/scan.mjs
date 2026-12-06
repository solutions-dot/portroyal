/* tools/anims/mocap/scan.mjs: find usable slices in a take, to choose frame ranges for a manifest (a person still reviews every one by eye).
     node tools/anims/mocap/scan.mjs <file.bvh> [kind=walk|run|idle|turn|start|stop] [from=frame] [to=frame] [cycles=1] [sd=0.3] [turn=30] [len=6] [top=5]
   walk, run   steady stretches (speed and heading trend nearly constant) cut from one left foot strike to another `cycles` strides later, ranked by the loop seam
   idle        stretches of `len` seconds with the root nearly still, ranked by how closely the last pose meets the first
   turn        the root nearly still while the heading turns 45 degrees or more within 2.5 s: where it starts and stops, the angle and the side
   start, stop the speed rising from standing to walking, or falling to standing
   Frames are the take's own; feed them to the manifest with a lead-in of `blend` seconds before a loop. */
import { readFileSync } from 'node:fs';
import { parseBvh, rootPath, feet, localQ, qangle, measure } from './bvh.mjs';
import { RIGS } from './rigs.mjs';

const [file, ...rest] = process.argv.slice(2), kv = Object.fromEntries(rest.map((x) => x.split('=')));
if (!file) { console.log('usage: node tools/anims/mocap/scan.mjs <file.bvh> [kind=walk] [from=] [to=] [cycles=2] [len=6] [top=5]'); process.exit(1); }
const rigName = kv.rig || '100style', take = parseBvh(readFileSync(file, 'utf8'), { name: file, rig: rigName === '100style' ? null : rigName }), R = RIGS[rigName], S = rigName === 'cmu' ? 0.0254 / 0.45 : 0.01, fps = take.fps;
const a = +(kv.from || 0), b = Math.min(take.frames - 1, +(kv.to || take.frames - 1)), kind = kv.kind || 'walk', top = +(kv.top || 5);
const P = rootPath(take, a, b, S), n = b - a + 1, sec = (f) => (f / fps).toFixed(2);
const yawRate = new Float64Array(n); { const w = Math.round(fps * 0.25); for (let i = 0; i < n; i++) { const i0 = Math.max(0, i - w), i1 = Math.min(n - 1, i + w); yawRate[i] = (P.yaw[i1] - P.yaw[i0]) / ((i1 - i0) / fps) * 180 / Math.PI; } }
/* pose difference between two frames: every joint but the root's heading (degrees, the largest) */
const head = (f) => { const q = localQ(take, 0, f), y = Math.atan2(2 * (q[3] * q[1] + q[0] * q[2]), 1 - 2 * (q[1] * q[1] + q[0] * q[0])); return y; };
function poseDiff(f, g) { let w = 0; for (let j = 1; j < take.joints.length; j++) w = Math.max(w, qangle(localQ(take, j, f), localQ(take, j, g))); return w; }
const out = [];
if (kind === 'walk' || kind === 'run') {
  const ft = feet(take, a, b, S, R), L = ft.strikes.Left, cyc = +(kv.cycles || 1);
  for (let i = 0; i + cyc < L.length; i++) {
    const f0 = L[i], f1 = L[i + cyc], s = P.speed.slice(f0 - a, f1 - a + 1), mean = s.reduce((x, y) => x + y, 0) / s.length, sd = Math.sqrt(s.reduce((x, y) => x + (y - mean) ** 2, 0) / s.length);
    const yr = yawRate.slice(f0 - a, f1 - a + 1), turnMax = Math.max(...yr.map(Math.abs)), m = measure(take, f0, f1, S, R);
    if (sd / mean > +(kv.sd || 0.3) || turnMax > +(kv.turn || 30) || (kind === 'walk' && m.airShare > 0.02) || (kind === 'run' && m.airShare < 0.05)) continue;
    out.push({ frames: [f0, f1], seconds: +((f1 - f0) / fps).toFixed(3), speed: +mean.toFixed(3), speedSD: +(sd / mean).toFixed(3), turnMax: +turnMax.toFixed(1), seam: +poseDiff(f0, f1).toFixed(1), air: m.airShare, steps: m.steps });
  }
  out.sort((x, y) => x.seam - y.seam);
} else if (kind === 'idle') {
  const len = Math.round(+(kv.len || 6) * fps), step = Math.round(fps / 4);
  for (let f0 = a; f0 + len <= b; f0 += step) { let best = null; for (let f1 = f0 + len - Math.round(fps); f1 <= Math.min(b, f0 + len + Math.round(fps)); f1 += 3) { const d = poseDiff(f0, f1); if (!best || d < best.d) best = { f1, d }; }
    const i0 = f0 - a, i1 = best.f1 - a; let travel = 0; for (let i = i0 + 1; i <= i1; i++) travel += Math.hypot(P.x[i] - P.x[i - 1], P.z[i] - P.z[i - 1]);
    const yawSpan = (Math.max(...P.yaw.slice(i0, i1 + 1)) - Math.min(...P.yaw.slice(i0, i1 + 1))) * 180 / Math.PI;
    if (travel > 0.6 || yawSpan > 25) continue; out.push({ frames: [f0, best.f1], seconds: +((best.f1 - f0) / fps).toFixed(2), seam: +best.d.toFixed(1), travel: +travel.toFixed(2), yawSpan: +yawSpan.toFixed(1) }); }
  out.sort((x, y) => x.seam - y.seam); const keep = []; for (const o of out) if (!keep.some((k) => Math.abs(k.frames[0] - o.frames[0]) < fps * 2)) keep.push(o); out.length = 0; out.push(...keep);
} else if (kind === 'turn') {
  const still = (i) => P.speed[i] < 0.3;
  for (let i = 0; i < n; i++) { if (Math.abs(yawRate[i]) < 40 || !still(i)) continue; let s = i, e = i; while (s > 0 && Math.abs(yawRate[s - 1]) > 12) s--; while (e < n - 1 && Math.abs(yawRate[e + 1]) > 12) e++;
    const ang = (P.yaw[e] - P.yaw[s]) * 180 / Math.PI; let maxV = 0; for (let k = s; k <= e; k++) maxV = Math.max(maxV, P.speed[k]); i = e;
    if (Math.abs(ang) < 45 || (e - s) / fps > 2.5) continue; out.push({ frames: [a + s, a + e], seconds: +((e - s) / fps).toFixed(2), angle: +ang.toFixed(1), side: ang > 0 ? 'left' : 'right', maxSpeed: +maxV.toFixed(2) }); }
} else if (kind === 'start' || kind === 'stop') {
  const lo = 0.08, hi = +(kv.hi || 0.6);
  for (let i = 1; i < n; i++) {
    if (kind === 'start' && P.speed[i - 1] < lo && P.speed[i] >= lo) { let e = i; while (e < n - 1 && P.speed[e] < hi) e++; let s = i; while (s > 0 && P.speed[s - 1] < lo && i - s < fps * 0.7) s--; if ((e - i) / fps < 2.5 && P.speed[e] >= hi) out.push({ frames: [a + s, Math.min(b, a + e + Math.round(fps * 0.8))], rise: +((e - i) / fps).toFixed(2), turn: +(Math.abs(P.yaw[e] - P.yaw[s]) * 180 / Math.PI).toFixed(1) }); }
    if (kind === 'stop' && P.speed[i - 1] >= lo && P.speed[i] < lo) { let s = i; while (s > 0 && P.speed[s] < hi) s--; let e = i; while (e < n - 1 && P.speed[e + 1] < lo && e - i < fps * 0.7) e++; if ((i - s) / fps < 2.5 && P.speed[s] >= hi) out.push({ frames: [Math.max(a, a + s - Math.round(fps * 0.8)), a + e], fall: +((i - s) / fps).toFixed(2), turn: +(Math.abs(P.yaw[e] - P.yaw[s]) * 180 / Math.PI).toFixed(1) }); }
  }
  out.sort((x, y) => x.turn - y.turn);
}
console.log(`${file}: ${take.frames} frames at ${fps.toFixed(1)} fps, ${kind} in frames ${a} to ${b}: ${out.length} found`);
for (const o of out.slice(0, top)) console.log('  ' + JSON.stringify(o));
