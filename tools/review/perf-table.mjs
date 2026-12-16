/* tools/review/perf-table.mjs: what every chapter of every game costs to draw, measured one way for all games (15 December 2026).
     node tools/review/perf-table.mjs <game|all> [--size 390x844] [--out build/perf/<label>.json] [--settle 8] [--sample 4] [--repeat 0]
   Serve the repository root (python3 -m http.server 8765) and build each game with --dev first. It opens games/<game>/site/?review=1, waits for the
   shared review hook (window.__adapter, every game has it), records the time until it is ready to play, then opens each chapter as the Chapters
   list does, waits --settle seconds and samples --sample seconds of frames. Per chapter it records, from engine/frame-stats.js:
     calls, triangles      the scene's own draw (the first draw of each scene in the frame), shadows, extra scene passes and post-processing apart
     shadow, extra, post   their draw calls
     mean, p95, stalls     frame times in ms (requestAnimationFrame), and how many frames took over 100 ms
     geoMB, texMB          bytes held for what the scene draws (engine/frame-stats.js gpuMemory), and the renderer's own geometry and texture counts
   and per game the download (each file once) and the time until playable. --repeat N then opens chapters 1, 2, 1, 2 ... N more times and records
   the geometries, textures and JS heap after each, to show growth across repeated chapters.
   This is headless Chrome with a software graphics card (SwiftShader): frame times are far slower than any phone and only compare runs on this
   machine. Draw calls, triangles and memory are the same as on a device. A 360 to 430 wide window takes the engine's phone path (engine/perf.js
   isPhone: no sun shadows, no ambient-light pass), as a real phone does. */
import { mkdirSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const gameArg = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
const GAMES = readdirSync('games').filter((g) => !g.startsWith('_') && existsSync(`games/${g}/site/index.html`)).sort();
const games = !gameArg || gameArg === 'all' ? GAMES : gameArg.split(',');
const size = opt('--size', '390x844'), [W, H] = size.split('x').map(Number), SETTLE = +opt('--settle', 8), SAMPLE = +opt('--sample', 4), REPEAT = +opt('--repeat', 0);
const out = opt('--out', `build/perf/${size}.json`), only = opt('--chapters', '');
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info'] });
const base = process.env.REVIEW_BASE || 'http://localhost:8765', all = existsSync(out) ? JSON.parse((await import('node:fs')).readFileSync(out, 'utf8')) : {};
mkdirSync(dirname(out), { recursive: true });
for (const g of games) {
  const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 800, isMobile: false }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const row = { game: g, size, chapters: [], errors: [] };
  try {
    const t0 = Date.now();
    await p.goto(`${base}/games/${g}/site/?review=1&mute=1`);
    await p.waitForFunction(() => window.__adapter && window.__adapter.openChapter && window.__frameStats, null, { timeout: 400000 });
    row.readyMs = Date.now() - t0;
    const nCh = await p.evaluate(() => window.__adapter.chapters().length);
    const pick = only ? only.split(',').map((x) => +x - 1) : [...Array(nCh).keys()];
    const measure = async (ch) => p.evaluate(async ({ ch, settle, sample }) => {
      if (window.__chapterJump) window.__chapterJump(ch); await window.__adapter.openChapter(ch);
      await new Promise((r) => setTimeout(r, settle * 1000));
      const F = window.__frameStats, ms = [], frames = [];
      await new Promise((done) => { let last = 0; const t0 = performance.now(); const step = (now) => { if (last) ms.push(now - last); last = now; if (F.FRAME_STATS.last) frames.push(F.FRAME_STATS.last); if (now - t0 < sample * 1000) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      const max = (f) => frames.reduce((a, x) => Math.max(a, f(x)), 0), t = F.frameTimes(ms), V = window.__view || {}, mem = V.renderer ? F.gpuMemory(V.renderer, V.scene) : null;
      return { chapter: ch + 1, calls: max((x) => x.scene.calls), triangles: max((x) => x.scene.triangles), shadow: max((x) => x.shadow.calls), extra: max((x) => x.extra.calls), post: max((x) => x.post.calls),
        mean: +t.mean.toFixed(1), p95: +t.p95.toFixed(1), stalls: t.stalls, frames: t.n, geoMB: mem ? +(mem.geometryBytes / 1e6).toFixed(1) : null, texMB: mem ? +(mem.textureBytes / 1e6).toFixed(1) : null,
        held: mem && mem.held, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1e6).toFixed(0) : null };
    }, { ch, settle: SETTLE, sample: SAMPLE });
    for (const ch of pick) { try { row.chapters.push(await measure(ch)); } catch (e) { row.errors.push(`chapter ${ch + 1}: ${e.message.split('\n')[0]}`); } }
    if (REPEAT && nCh > 1) { row.repeat = []; for (let i = 0; i < REPEAT; i++) for (const ch of [0, 1]) { const r = await measure(ch); row.repeat.push({ chapter: r.chapter, held: r.held, heapMB: r.heapMB }); } }
    row.download = await p.evaluate(() => { const per = new Map(); for (const e of performance.getEntriesByType('resource')) per.set(e.name, Math.max(per.get(e.name) || 0, e.transferSize || e.encodedBodySize || 0)); return { MB: +([...per.values()].reduce((a, x) => a + x, 0) / 1e6).toFixed(2), files: per.size }; });
  } catch (e) { row.errors.push(e.message.split('\n')[0]); }
  row.errors.push(...errs.slice(0, 5)); await p.close();
  all[g] = row; writeFileSync(out, JSON.stringify(all, null, 1));
  const worst = row.chapters.reduce((a, c) => (c.calls > (a ? a.calls : -1) ? c : a), null);
  console.log(`${g.padEnd(15)} ready ${((row.readyMs || 0) / 1000).toFixed(0)}s  chapters ${row.chapters.length}  most calls ${worst ? worst.calls + ' (ch ' + worst.chapter + ', ' + Math.round(worst.triangles / 1000) + 'k tris)' : '-'}  download ${row.download ? row.download.MB + ' MB' : '-'}${row.errors.length ? '  ERR ' + row.errors[0].slice(0, 80) : ''}`);
}
await b.close();
