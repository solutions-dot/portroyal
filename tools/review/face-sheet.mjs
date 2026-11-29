/* Faces close up, to judge the face shapes by eye (docs/TALKING_FACES.md, docs/TESTING.md):
     node tools/review/face-sheet.mjs <game> <id,id,...> [out.png] cells='rest|JawOpen:0.5|Smile+Squint:0.4' [views=face,face34,faceside] [w=260 h=300 fs=0.3]
   Serve the repository root first (python3 -m http.server 8765). A cell is a list of standard shapes (tools/people/face-shapes.json) joined by +, each
   with a weight (1 when left out); "rest" is the face with every shape at 0. An id with a slash is read from that path (build/facetest/models/heath).
   Writes build/review/face-<game>-<ids>.png. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
const [game, ids, ...rest] = process.argv.slice(2), opts = rest.filter((a) => a.includes('=')), out = rest.find((a) => !a.includes('=')) || `build/review/face-${game}-${ids.replace(/[^\w,]/g, '_').slice(0, 60)}.png`;
mkdirSync('build/review', { recursive: true });
await build({ entryPoints: ['tools/review/face-sheet.src.js'], bundle: true, format: 'esm', outfile: 'build/review/face-sheet.js', logLevel: 'error' });
writeFileSync('build/review/face.html', '<!doctype html><meta charset="utf-8"><title>SHEET</title><script type="module" src="face-sheet.js"></script>');
const { chromium } = process.env.PW_MODULE ? await import(process.env.PW_MODULE) : createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const o = Object.fromEntries(opts.map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)])), nc = (o.cells || 'rest').split('|').length, nr = ids.split(',').length * (o.views || 'face').split(',').length;
const p = await b.newPage({ viewport: { width: +(o.w || 260) * nc, height: +(o.h || 300) * nr }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console.log(m.type().toUpperCase(), m.text().slice(0, 300)); });
const fix = (id) => id.includes('/') ? '../../' + id : id;
await p.goto(`${process.env.REVIEW_BASE || 'http://localhost:8765'}/build/review/face.html?game=${game}&ids=${ids.split(',').map(fix).join(',')}&${opts.map((a) => a.slice(0, a.indexOf('=')) + '=' + encodeURIComponent(a.slice(a.indexOf('=') + 1))).join('&')}`);
await p.waitForFunction(() => /^SHEET (done|error)/.test(document.title), null, { timeout: 300000 });
console.log(await p.title(), '->', out); { const r = await p.evaluate(() => document.body.dataset.report || ''); if (r.trim()) console.log(r.trim()); }
await p.screenshot({ path: out });
await b.close();
