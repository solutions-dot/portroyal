/* node tools/review/story-shots.mjs <game> [firstChapter] [lastChapter] [--size 640x360] [--out dir] [--stall 240] [--flicker]
   --flicker: after each frame, look for surfaces that flicker (z-fighting) in that view (engine/flicker.js) and log them as FLICKER lines
   Plays a dev build (node tools/build.mjs <game> --dev, served on :8765) through its standard checks adapter (window.__adapter, engine/checks.js
   wireChecks) in real time, and takes a screenshot of every talk line, every card, every quiz question, every look (each second) and every film (each 1.5 s), with a
   log.txt naming who spoke, what each card says and the caption under each frame. It uses only the shared hooks (chapters, openChapter, step, next,
   busy, chapterDone) and the shared screen ids (#dialogue #who #line #next #choices #card #ctitle #cbtns #sub), so it works on every game that
   wires the adapter. Chapters count from 1. Writes to build/review/<game>-story unless --out says otherwise. The pictures are for a person to look at:
   the tool checks nothing by itself (docs/TESTING.md, section 7). */
import { createRequire } from 'node:module'; import { mkdirSync, writeFileSync } from 'node:fs';
const args = process.argv.slice(2), flick = args.includes('--flicker') && args.splice(args.indexOf('--flicker'), 1).length > 0, flag = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const size = flag('--size', '640x360'), outArg = flag('--out', ''), stallSecs = +flag('--stall', '240'), [game, c0 = '1', c1 = c0 === '1' ? '99' : c0] = args, out = outArg || `build/review/${game}-story`;
if (!game) { console.log('usage: node tools/review/story-shots.mjs <game> [firstChapter] [lastChapter] [--size WxH] [--out dir]'); process.exit(1); }
mkdirSync(out, { recursive: true });
const [W, H] = size.split('x').map(Number), { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: W, height: H } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`http://localhost:8765/games/${game}/site/?review=1`);
await p.waitForFunction(() => window.__adapter && window.__adapter.next, null, { timeout: 400000 });
const log = [], t0 = Date.now(); let k = 0, lastShot = 0, lastLine = '', lastCard = '';
const shot = async (tag, cap) => { const f = `${String(k++).padStart(4, '0')}-${tag}.png`; await p.screenshot({ path: `${out}/${f}` }); log.push(f + '  ' + cap); writeFileSync(`${out}/log.txt`, log.join('\n') + '\n');   /* written as it goes, so a cut-off run keeps its log */
  if (flick) for (const x of await p.evaluate(() => (window.__adapter.flicker ? window.__adapter.flicker() : [])).catch(() => [])) { const l = `FLICKER ${x.a} / ${x.b}: ${x.px} px, ${x.gapMm} mm, screen ${x.at.join(', ')}${x.where ? ', world ' + x.where.join(', ') : ''}`; log.push('   ' + l); flickers.add(x.a + ' / ' + x.b); } };
const flickers = new Set();
const nCh = await p.evaluate(() => __adapter.chapters().length);
for (let ch = +c0 - 1; ch <= Math.min(+c1, nCh) - 1; ch++) {
  log.push(`== chapter ${ch + 1}`); await p.evaluate((ch) => { if (window.__chapterJump) window.__chapterJump(ch); return __adapter.openChapter(ch); }, ch);   /* as a pick from the Chapters list (engine/hud.js chapterJump) */
  let lastStep = -1, since = Date.now();
  for (;;) {
    await p.waitForTimeout(250);
    const s = await p.evaluate((ch) => { const A = __adapter, $ = (i) => document.getElementById(i), on = (i) => $(i) && !$(i).hidden, C = A.chapters();
      return { step: A.step(), done: A.chapterDone ? A.chapterDone(ch) : (C[ch + 1] ? A.step() >= C[ch + 1].first : false), busy: A.busy(),
        dlg: on('dialogue'), who: $('who')?.textContent || '', line: $('line')?.textContent || '', card: on('card'), ctitle: $('ctitle')?.textContent || '',
        sub: $('sub')?.textContent || '', look: document.body.classList.contains('look-on'), quiz: on('quizpanel'), q: $('quizq')?.textContent || '' }; }, ch);
    if (s.step !== lastStep) { lastStep = s.step; since = Date.now(); }
    if (Date.now() - since > stallSecs * 1000) {   /* a slow software render (about 5 frames a second in a tall phone window) runs a game's clock slower than real time, since each frame's step is capped */
      log.push(`STALL at step ${s.step}`); break; }
    if (s.done && !s.dlg && !s.card && !s.busy) { log.push(`chapter ${ch + 1} done at step ${s.step}`); break; }
    if (s.dlg) { const key = s.who + s.line; if (key !== lastLine) { lastLine = key; await p.waitForTimeout(1200); await shot('t' + s.step, `${s.who}: ${s.line}`); }
      await p.evaluate(() => { const c = document.querySelector('#choices button'); if (c) c.click(); else document.getElementById('next')?.click(); }); continue; }
    if (s.quiz) { if (s.q !== lastCard) { lastCard = s.q; await p.waitForTimeout(900); await shot('q' + s.step, `QUIZ ${s.q}`); }   /* the shared quiz (engine/quiz.js): first answer, then Next */
      await p.evaluate(() => (document.querySelector('#quizopts button:not(:disabled)') || document.querySelector('#quiznext:not([hidden])'))?.click()); await p.waitForTimeout(400); continue; }
    if (s.card) { if (s.ctitle !== lastCard) { lastCard = s.ctitle; await p.waitForTimeout(1500); await shot('c' + s.step, `CARD ${s.ctitle}`); }
      await p.evaluate(() => { const B = document.getElementById('cbtns'); (B?.querySelector('button[data-ok]') || B?.querySelector('button'))?.click(); }); continue; }
    if (s.busy) { if (Date.now() - lastShot > (s.look ? 1000 : 1500)) { lastShot = Date.now(); await shot((s.look ? 'l' : 'f') + s.step, `${s.look ? 'LOOK' : 'FILM'} ${s.sub}`); } continue; }
    const did = await p.evaluate(() => __adapter.next()); if (did) { log.push('   ' + did); lastCard = ''; await p.waitForTimeout(700); await shot('a' + s.step, 'AFTER ' + did); }   /* what the action opened: a puzzle panel, a close look, a door */
  }
}
writeFileSync(`${out}/log.txt`, log.join('\n') + `\nerrors ${errs.length}\n${errs.slice(0, 8).join('\n')}\nseconds ${(Date.now() - t0) / 1000 | 0}\n` + (flick ? `flicker pairs ${flickers.size}\n${[...flickers].join('\n')}\n` : ''));
console.log(`${k} shots, ${errs.length} errors, ${out}/log.txt`); await b.close();
