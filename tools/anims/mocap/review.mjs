/* tools/anims/mocap/review.mjs: build the review page and, optionally, record it.
     node tools/anims/mocap/review.mjs                       bundles build/mocap/review/ (open it as review.src.js says)
     node tools/anims/mocap/review.mjs --mp4 <run> <Clip> [body=galdy] [game=port-royal] [mode=capture|game] [view=side|front|back|three|top] [zoom=1] [look=0.8] [from=0] [to=end] [fps=30] [out=...mp4]
     node tools/anims/mocap/review.mjs --stills <run> <Clip> times=0.5,1,2 [...]   a contact sheet of those moments, both modes
     node tools/anims/mocap/review.mjs --verify <run> <Clip> [n=240] [out=...json]   handedness, facing and turns, measured (see window.__verify)
     node tools/anims/mocap/review.mjs --cloth <run> <Clip> [n=120] [mode=capture|game] [from=] [to=]   hands inside the clothes, measured (window.__cloth)
     node tools/anims/mocap/review.mjs --lap <run> <Clip> [n=120] [from=] [to=]   how far the engine's hand guard bends each elbow (window.__lap)
   Serve the repository root first (python3 -m http.server 8765). Frames are posed at exact times (window.__seek), so the film runs at 1x whatever the machine. */
import { mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
const args = process.argv.slice(2), kv = Object.fromEntries(args.filter((x) => x.includes('=')).map((x) => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]));
mkdirSync('build/mocap/review', { recursive: true });
await build({ entryPoints: ['tools/anims/mocap/review.src.js'], bundle: true, format: 'esm', outfile: 'build/mocap/review/review.js', logLevel: 'error' });
writeFileSync('build/mocap/review/index.html', '<!doctype html><meta charset="utf-8"><title>REVIEW</title><script type="module" src="review.js"></script>');
const want = args.includes('--mp4') ? 'mp4' : args.includes('--stills') ? 'stills' : args.includes('--verify') ? 'verify' : args.includes('--cloth') ? 'cloth' : args.includes('--lap') ? 'lap' : args.includes('--feet') ? 'feet' : args.includes('--gait') ? 'gait' : null; if (!want) { console.log('built build/mocap/review/index.html'); process.exit(0); }
const [run, clip] = args.filter((x) => !x.startsWith('--') && !x.includes('='));
const W = +(kv.w || 1280), H = +(kv.h || 720), base = process.env.REVIEW_BASE || 'http://localhost:8765';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H + 40 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
const url = `${base}/build/mocap/review/index.html?run=${run}&clip=${clip}&body=${kv.body || 'galdy'}&game=${kv.game || 'port-royal'}&mode=${kv.mode || 'capture'}&view=${kv.view || 'side'}&zoom=${kv.zoom || 1}&look=${kv.look || ''}&w=${W}&h=${H}&still${kv.ng ? "&ng=1" : ""}${["k1", "c2", "c3", "th", "lx"].filter((k) => kv[k] !== undefined).map((k) => `&${k}=${kv[k]}`).join("")}`;
await p.goto(url); await p.waitForFunction(() => /^REVIEW (ready|error)/.test(document.title), null, { timeout: 300000 });
const title = await p.title(); if (/error/.test(title)) { console.log(title); await b.close(); process.exit(1); }
const dur = await p.evaluate(() => window.__review.dur), canvas = await p.$('canvas');
if (want === 'gait') { const v = await p.evaluate((n) => window.__gait(n), +(kv.n || 60)); const r = (a) => Math.max(...a) - Math.min(...a), f = (x) => (x * 100).toFixed(1);
  console.log(`hips height ${f(Math.min(...v.hy))}..${f(Math.max(...v.hy))} cm (bob ${f(r(v.hy))} cm) | pelvis tilt ${Math.min(...v.tilt).toFixed(1)}..${Math.max(...v.tilt).toFixed(1)} deg | torso lean fwd ${Math.min(...v.lean).toFixed(1)}..${Math.max(...v.lean).toFixed(1)} side ${Math.min(...v.side).toFixed(1)}..${Math.max(...v.side).toFixed(1)} | left foot reach ${f(Math.min(...v.lf))}..${f(Math.max(...v.lf))} right ${f(Math.min(...v.rf))}..${f(Math.max(...v.rf))} cm | foot lift L ${f(r(v.lh))} R ${f(r(v.rh))} cm`); }
else if (want === 'feet') { const v = await p.evaluate((n) => window.__feet(n), +(kv.n || 60)); const st = (a) => `min ${Math.min(...a)} max ${Math.max(...a)} mean ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)}`; console.log('Left', st(v.Left), '| Right', st(v.Right)); }
else if (want === 'lap') { const v = await p.evaluate(([n, a, z]) => window.__lap(n, a, z), [+(kv.n || 120), +(kv.from || 0), +(kv.to || dur)]); console.log(JSON.stringify(v)); if (kv.out) writeFileSync(kv.out, JSON.stringify(v, null, 1)); }
else if (want === 'cloth') { const v = await p.evaluate(([n, md, a, z]) => window.__cloth(n, md, a, z), [+(kv.n || 120), kv.mode || 'capture', +(kv.from || 0), +(kv.to || dur)]); console.log(JSON.stringify(v)); if (kv.out) writeFileSync(kv.out, JSON.stringify(v, null, 1)); }
else if (want === 'verify') { const v = await p.evaluate((n) => window.__verify(n), +(kv.n || 240)); console.log(JSON.stringify(v)); if (kv.out) writeFileSync(kv.out, JSON.stringify(v, null, 1)); }
else if (want === 'mp4') {
  const fps = +(kv.fps || 30), t0 = +(kv.from || 0), t1 = Math.min(dur, +(kv.to || dur)), dir = `build/mocap/review/frames-${clip}-${kv.mode || 'capture'}-${kv.view || 'side'}`, out = kv.out || `${dir}.mp4`;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); let i = 0;
  for (let t = t0; t <= t1 + 1e-6; t += 1 / fps) { await p.evaluate((x) => window.__seek(x), t); await canvas.screenshot({ path: `${dir}/${String(i++).padStart(5, '0')}.png` }); if (i % 60 === 0) console.log(`  ${t.toFixed(1)} s`); }
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${dir}/%05d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-movflags', '+faststart', out], { stdio: 'inherit' });
  if (r.status !== 0) { console.log('ffmpeg failed'); process.exit(1); } rmSync(dir, { recursive: true, force: true }); console.log(`wrote ${out} (${i} frames, ${(i / fps).toFixed(1)} s at 1x)`);
} else {
  const times = (kv.times || '0,1,2').split(',').map(Number), dir = `build/mocap/review/stills-${clip}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  for (const md of (kv.modes || 'capture,game').split(',')) for (const t of times) { await p.evaluate(([x, y]) => window.__seek(x, y), [t, md]); await canvas.screenshot({ path: `${dir}/${md}-${t.toFixed(2).padStart(6, '0')}.png` }); }
  const files = readdirSync(dir).sort(), cols = times.length, out = kv.out || `${dir}.png`;
  const r = files.length === 1 ? spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/${files[0]}`, out]) : spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', `${dir}/${f}`]), '-filter_complex', `${files.map((_, k) => `[${k}:v]scale=${Math.round(W / 2)}:-1[v${k}]`).join(';')};${files.map((_, k) => `[v${k}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, k) => `${(k % cols) ? Array.from({ length: k % cols }, () => 'w0').join('+') : '0'}_${Math.floor(k / cols) ? Array.from({ length: Math.floor(k / cols) }, () => 'h0').join('+') : '0'}`).join('|')}`, out], { stdio: 'inherit' });
  console.log(r.status === 0 ? `wrote ${out}` : 'ffmpeg failed');
}
await b.close();
