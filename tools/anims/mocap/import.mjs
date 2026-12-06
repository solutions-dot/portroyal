/* tools/anims/mocap/import.mjs: the batch command. Read a manifest, check every source and clip, prepare each clip, bake them onto our rig, stage a packed library.
     node tools/anims/mocap/import.mjs <manifest.json> [--out build/mocap/<name>] [--check] [--offline] [--approved-only]
   --check stops after the checks (no Blender). --approved-only stages only approved clips (the step before the shared library).
   Blender: BPY_PYTHON, else ~/venv/bin/python3, a Python with bpy 5.3.0 (docs/PIPELINE.md).
   Writes, in the out folder (build/ is not committed):
     takes/<Clip>.json   each prepared clip (prep.mjs), the bake's input
     review.glb          every clip (each with a hand from a library clip, hands.mjs), fixtures and candidates, baked on our rig with its travel and heading kept (tools/anims/mocap/review.mjs plays it)
     staged.glb          the clips that may be packed (candidates and approved; fixtures and rejected never)
     anims.staged.js     a copy of shared/models/anims.js with the staged clips added (tools/anims/add_clips.mjs), never shared/models/anims.js itself
     report.json, report.md   per clip: source, frames, timing, root path, turn, seam, foot contacts, which joints move, checks; and the inputs' hashes
   Exit 1 with every problem listed when a check fails. Format and how to review: docs/MOCAP_LOCOMOTION.md. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { parseBvh, measure } from './bvh.mjs';
import { RIGS } from './rigs.mjs';
import { manifestProblems, packable } from './manifest.mjs';
import { checkClip, prepClip, unitScale } from './prep.mjs';
import { getSource, sha256 } from './fetch.mjs';
import { setHands, handFor } from './hands.mjs';

export function libraryNames(lib = 'shared/models/anims.js') {   /* clip names in a packed library, read from the glTF JSON chunk without decoding the data */
  const b = Buffer.from(readFileSync(lib, 'utf8').match(/\]="([A-Za-z0-9+/=]+)"/)[1], 'base64'), len = b.readUInt32LE(12), json = JSON.parse(b.toString('utf8', 20, 20 + len));
  return (json.animations || []).map((a) => a.name);
}

export async function runImport(manifestPath, { out, check = false, offline = false, approvedOnly = false, python, log = console.log } = {}) {
  const M = JSON.parse(readFileSync(manifestPath, 'utf8')), name = path.basename(manifestPath, '.json');
  out = out || path.join('build/mocap', name);
  const lines = manifestProblems(M, { library: libraryNames() }); if (lines.length) return { ok: false, lines };
  /* the sources: fetched or found, hashes proved, parsed */
  const takes = new Map(), inputs = {};
  for (const s of M.sources) {
    try { const g = getSource(s, { offline }); inputs[s.id] = { file: g.file, sha256: g.sha256, bytes: g.buf.length, units: s.units, rig: s.rig }; takes.set(s.id, parseBvh(g.buf.toString('utf8'), { name: s.id, rig: s.rig })); }
    catch (e) { lines.push(e.message); }
  }
  if (lines.length) return { ok: false, lines };
  /* every clip checked against its take */
  for (const c of M.clips) for (const l of checkClip(takes.get(c.source), M.sources.find((s) => s.id === c.source), c)) lines.push(l);
  if (lines.length) return { ok: false, lines };
  /* prepared, measured */
  rmSync(out, { recursive: true, force: true }); mkdirSync(path.join(out, 'takes'), { recursive: true });
  const report = { manifest: manifestPath, manifestSha256: sha256(readFileSync(manifestPath)), inputs, clips: {} };
  for (const c of M.clips) {
    const src = M.sources.find((s) => s.id === c.source), take = takes.get(c.source), R = RIGS[src.rig], prep = prepClip(take, src, c);
    writeFileSync(path.join(out, 'takes', c.name + '.json'), JSON.stringify(prep));
    const raw = measure(take, c.frames[0], c.frames[1], unitScale(src), R);
    report.clips[c.name] = { source: c.source, frames: c.frames, action: c.action, loop: c.loop, translation: c.translation, yaw: c.yaw, status: c.status, note: c.note || '',
      credit: src.credit, licence: src.licence, capture: raw, prepared: prep.info, stand: prep.stand,
      bind: Object.fromEntries(Object.entries(prep.bones).map(([o, b]) => [o, b.from])) };
    if (c.action === 'turn' && prep.info.turn.dir !== c.turn.dir) lines.push(`clip ${c.name}: the manifest says a ${c.turn.dir} turn, the capture turns ${prep.info.turn.dir} (${prep.info.yawNet} degrees)`);
    if (c.action === 'run' && raw.airShare < 0.03) lines.push(`clip ${c.name}: not a run: both feet are off the ground in only ${(raw.airShare * 100).toFixed(1)}% of frames`);
    if (c.action === 'walk' && raw.airShare > 0.02) lines.push(`clip ${c.name}: not a walk: both feet leave the ground in ${(raw.airShare * 100).toFixed(1)}% of frames`);
  }
  if (lines.length) return { ok: false, lines, report };
  if (check) { writeReport(out, report); return { ok: true, lines: [], report, out }; }
  /* baked: every clip into review.glb, the packable ones again into staged.glb (two exports, so a fixture can never reach a pack) */
  const py = python || process.env.BPY_PYTHON || path.join(os.homedir(), 'venv/bin/python3');
  const bake = (glb, clips) => { const job = path.join(out, path.basename(glb, '.glb') + '.job.json');
    writeFileSync(job, JSON.stringify({ out: glb, takes: clips.map((c) => path.join(out, 'takes', c.name + '.json')) }));
    const r = spawnSync(py, ['tools/anims/mocap/bake_takes.py', job], { encoding: 'utf8', maxBuffer: 1 << 28 }); const said = (r.stdout || '') + (r.stderr || '');
    const bad = said.split('\n').filter((l) => /^BAKE |Traceback|Error:/.test(l)); if (r.status !== 0 || bad.length || !existsSync(glb)) throw new Error(`the bake failed (${py}):\n${bad.join('\n') || said.slice(-2000)}`);
    for (const l of said.split('\n')) if (/^CLIP /.test(l)) log('  ' + l); };
  const hands = async (glb, clips) => { for (const l of await setHands(glb, Object.fromEntries(clips.map((c) => [c.name, handFor(c)])))) log('  HAND ' + l); };   /* hands.mjs: the knuckles from a library clip */
  try { bake(path.join(out, 'review.glb'), M.clips); await hands(path.join(out, 'review.glb'), M.clips);
    const staged = M.clips.filter((c) => packable(c, { approvedOnly }));
    if (staged.length) {
      bake(path.join(out, 'staged.glb'), staged); await hands(path.join(out, 'staged.glb'), staged);
      copyFileSync('shared/models/anims.js', path.join(out, 'anims.staged.js'));
      const r = spawnSync(process.execPath, ['tools/anims/add_clips.mjs', path.join(out, 'staged.glb'), path.join(out, 'anims.staged.js')], { encoding: 'utf8' });
      if (r.status !== 0) throw new Error('add_clips failed: ' + r.stderr);
      report.staged = { clips: staged.map((c) => c.name), library: path.join(out, 'anims.staged.js'), said: r.stdout.trim().split('\n').pop() };
    } else report.staged = { clips: [] };
  } catch (e) { return { ok: false, lines: [e.message], report }; }
  writeReport(out, report); return { ok: true, lines: [], report, out };
}

function writeReport(out, R) {
  writeFileSync(path.join(out, 'report.json'), JSON.stringify(R, null, 1));
  const f = (x, d = 2) => (x === undefined ? '' : (+x).toFixed(d));
  const rows = Object.entries(R.clips).map(([n, c]) => `| ${n} | ${c.source} ${c.frames[0]} to ${c.frames[1]} | ${c.action}${c.loop ? ', loops' : ''} | ${c.status} | ${f(c.prepared.seconds)} s | ${f(c.capture.speed)} m/s | ${f(c.prepared.yawNet, 1)} | ${f(c.prepared.seam, 1)} (${c.prepared.seamAt}) | ${c.capture.steps ?? ''} | ${f((c.capture.airShare || 0) * 100, 1)}% |`);
  writeFileSync(path.join(out, 'report.md'), [`# Motion capture import: ${R.manifest}`, '', `Manifest SHA-256 ${R.manifestSha256}`, '',
    '| Source | File | SHA-256 |', '|---|---|---|', ...Object.entries(R.inputs).map(([k, v]) => `| ${k} | ${v.file} | ${v.sha256} |`), '',
    '| Clip | Frames | Action | Status | Length | Capture speed | Heading change (deg) | Loop seam (deg) | Steps | Both feet off |', '|---|---|---|---|---|---|---|---|---|---|', ...rows, '',
    R.staged ? `Staged: ${R.staged.clips.length ? R.staged.clips.join(', ') + ' in ' + R.staged.library + ' (' + R.staged.said + ')' : 'nothing'}` : 'Checks only, nothing baked.', ''].join('\n'));
}

if (import.meta.url === `file://${path.resolve(process.argv[1] || '')}`) {
  const a = process.argv.slice(2), m = a.find((x) => !x.startsWith('--') && a[a.indexOf(x) - 1] !== '--out'), oi = a.indexOf('--out');
  if (!m) { console.log('usage: node tools/anims/mocap/import.mjs <manifest.json> [--out dir] [--check] [--offline] [--approved-only]'); process.exit(1); }
  const r = await runImport(m, { out: oi >= 0 ? a[oi + 1] : undefined, check: a.includes('--check'), offline: a.includes('--offline'), approvedOnly: a.includes('--approved-only') });
  if (!r.ok) { console.error('MOCAP import failed:\n  ' + r.lines.join('\n  ')); process.exit(1); }
  console.log(`MOCAP import ok: ${Object.keys(r.report.clips).length} clips, report in ${r.out}/report.md`);
}
