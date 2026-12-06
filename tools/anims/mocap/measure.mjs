/* tools/anims/mocap/measure.mjs: writes engine/mocap-measure.js from the import reports (build/mocap/<manifest>/report.json).
   The registry (engine/profile-clips.js) says what each clip is for; this says what each clip measures: its length in seconds, how far its body travels along the
   baked path (`travel`, metres: a take that walks and then acts has a long one and needs cutting), how far it ends from where it started (`net`), how far it ever gets from where it started (`reach`: a take that walks and then acts has a long one and needs cutting), the range of the
   hips' height (`rise`, metres) and its lowest and highest (`lo`, `hi`: a bend, a sit, a crouch or stairs: engine/profile.js `hipsYOf` decides engine/anim.js HIPS_Y from them), and how far it turns (`turn`, degrees).
   Run after tools/anims/mocap/import.mjs on each manifest:  node tools/anims/mocap/measure.mjs [build/mocap]   (tests/profile.mjs fails if a registry clip is missing here) */
import fs from 'node:fs';
import path from 'node:path';
const root = process.argv[2] || 'build/mocap', out = 'engine/mocap-measure.js', rows = {};
const r2 = (v) => Math.round(v * 100) / 100;
for (const d of fs.readdirSync(root).sort()) {
  const f = path.join(root, d, 'report.json'); if (!fs.existsSync(f)) continue;
  const rep = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const [name, c] of Object.entries(rep.clips || {})) {
    if (/^Neutral|Fixture/i.test(name) && !/^Mc/.test(name)) continue;
    const p = c.prepared || {}, cap = c.capture || {}, pts = p.path || [], ys = pts.map((q) => q[2]);
    const last = pts[pts.length - 1] || [0, 0, 0, 0, 0], first = pts[0] || [0, 0, 0, 0, 0];
    rows[name] = { len: r2(p.seconds || cap.seconds || 0), travel: r2(p.travel !== undefined ? p.travel : cap.travel || 0), net: r2(Math.hypot(last[1] - first[1], last[3] - first[3])), reach: r2(Math.max(0, ...pts.map((q) => Math.hypot(q[1] - first[1], q[3] - first[3])))),
      rise: r2(ys.length ? Math.max(...ys) - Math.min(...ys) : 0), lo: r2(ys.length ? Math.min(...ys) : 0), hi: r2(ys.length ? Math.max(...ys) : 0), turn: Math.round(Math.abs(p.yawNet || 0)), batch: d };
  }
}
const body = Object.keys(rows).sort().map((k) => `  ${k}: { len: ${rows[k].len}, travel: ${rows[k].travel}, net: ${rows[k].net}, reach: ${rows[k].reach}, rise: ${rows[k].rise}, lo: ${rows[k].lo}, hi: ${rows[k].hi}, turn: ${rows[k].turn} },   /* ${rows[k].batch} */`).join('\n');
fs.writeFileSync(out, `/* engine/mocap-measure.js: what each motion capture clip measures. MADE BY tools/anims/mocap/measure.mjs from the import reports: do not edit by hand.
   len: seconds. travel: metres the body travels along the baked path. net: metres from start to end. rise: range of the hips' height, metres. turn: degrees turned. */
export const MEASURE = {\n${body}\n};\n`);
console.log(`${Object.keys(rows).length} clips written to ${out}`);
