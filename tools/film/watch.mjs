/* tools/film/watch.mjs: play a game's Watch run (engine/watch.js, ?watch=film) on a stepped clock. A check, or the film itself.

     node tools/build.mjs <game> --dev         (or the public build: Watch mode is in both)
     python3 -m http.server 8765               (the repo root)
     node tools/film/watch.mjs <game> check [from=N] [size=480x270] [fps=20] [max=3600] [sheet=8] [full=1]
     node tools/film/watch.mjs <game> film  [from=N] [size=1280x720] [fps=30] [max=2700] [at=N] [secs=N] [gpu=1]

   check  plays the whole Watch run as fast as this machine can and prints what the watcher did, every fault, and how long the film is.
          Only the pictures it keeps are really drawn (full=1 draws every frame), so a 25 minute story is checked in a few minutes.
          It keeps one small picture every `sheet` seconds of the film in build/film/<game>/check/, and joins them into sheet-NN.jpg pages,
          so the whole story can be looked over in a minute. The exit code is 1 if the run has a fault or does not reach the end.
   film   keeps every frame and the game's own sound, and joins them: build/film/<game>/<game>-film.mp4 (the title card first, the ending
          card last: both are drawn by the page, engine/watch.js). at=N plays the first N seconds without drawing them and begins there;
          secs=N stops after N seconds: together they cut a sample from anywhere in the film. gpu=1 draws with the machine's graphics card.
   both   at=N and secs=N also work in a check: at=700 secs=30 sheet=1 looks closely at half a minute of the story.
          plain=1 opens the viewer's Watch mode (?watch, with its Pause bar) in place of the film cut: with size=390x844 it shows what a
          person watching on a phone sees. sound=off watches with the sound turned off, as a viewer may: every line then stays for its
          reading time, and a read card must still write all its words before its button is pressed.
          map=x0,z0,x1,z1 prints where a body can stand in that part of the place when the run stops, from the game's own collision:
          with at= and secs= it shows the gap the watcher could not get through.

   How the clock works (it grew from tools/trailer/record.mjs): the page's clock, timers and animation frames are moved on by hand, one frame
   at a time, so every frame is drawn at an exact 1/fps step however slow the drawing is. The sound is made the same way: the page's
   AudioContext is an OfflineAudioContext that is let run for exactly one frame's worth of samples at each step. So the game's real sound
   (voices, music, footsteps, the sea, every effect, with the game's own mixing) comes out sample for sample in time with the picture.
   max is the longest film the sound buffer can hold, in seconds. */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');

const [game, mode, ...rest] = process.argv.slice(2);
if (!game || !['check', 'film'].includes(mode)) { console.log('node tools/film/watch.mjs <game> check|film [from=N] [size=WxH] [fps=N] [max=seconds] [secs=N] [sheet=N]'); process.exit(2); }
const A = Object.fromEntries(rest.map((a) => { const i = a.indexOf('='); return i < 0 ? [a, '1'] : [a.slice(0, i), a.slice(i + 1)]; }));
const film = mode === 'film';
const [W, H] = (A.size || (film ? '1280x720' : '480x270')).split('x').map(Number);
const fps = +(A.fps || (film ? 30 : 20)), MAXS = +(A.max || (film ? 2700 : 3600)), SECS = A.secs ? +A.secs : Infinity, SHEET = +(A.sheet || 8);
if (!(fps >= 20)) { console.log(`fps=${fps}: every game caps one frame at a twentieth of a second, so fewer than 20 frames a second would play the story in slow motion. Use fps=20 or more.`); process.exit(2); }
const FAST = !film && !A.full;
const ASTEP = Math.max(1, +(A.astep || (film ? 1 : 4)));   /* the sound moves on with every frame of a film; a check lets it move every few frames */
const SR = film ? 44100 : 8000, CH = film ? 2 : 1;   /* a check needs the sound only to keep time (a line lasts as long as its voice), so it makes a small one */
const base = A.url || `http://localhost:8765/games/${game}/site/index.html`;
const url = base + (A.plain ? '?watch' + (A.from ? '=' + A.from : '') : '?watch=film' + (A.from ? '&from=' + A.from : ''));   /* plain=1: the viewer's Watch mode, with its Pause bar, to look at it on a phone's screen */
const work = path.resolve(A.out || `build/film/${game}`), frames = `${work}/${film ? 'frames' : 'check'}`;
fs.mkdirSync(frames, { recursive: true });
for (const f of fs.readdirSync(frames)) if (/\.(jpg|wav)$/.test(f)) fs.unlinkSync(`${frames}/${f}`);

/* gpu=1: draw with this machine's graphics card (a film is then made many times faster). Without it the drawing is done in software, which every machine has. */
const GL = A.gpu ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: [...GL, '--autoplay-policy=no-user-gesture-required', ...(A.flags ? A.flags.split(',') : [])] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGE ERROR', e.message); });
/* what the page is still fetching. The stepped clock can run several times faster than real time, but a file takes real time to arrive, so
   the clock waits while anything is on its way: a person or a voice is then there when the story needs it, as on a real visit. */
const inflight = new Set();
page.on('request', (r) => inflight.add(r)); page.on('requestfinished', (r) => inflight.delete(r)); page.on('requestfailed', (r) => inflight.delete(r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function settle() { if (!inflight.size) return; const until = Date.now() + 20000; while (inflight.size && Date.now() < until) await sleep(15); await sleep(60); }
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) console.log('console', m.text().slice(0, A.stacks ? 1500 : 200)); });
if (A.stacks) await page.addInitScript(() => { const ce = console.error.bind(console); console.error = (...a) => ce(...a, '\n' + new Error('from').stack.split('\n').slice(2, 10).join('\n')); });   /* stacks=1: say where each console error came from */

if (A.sound === 'off') await page.addInitScript(() => { const get = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return /-sound$/.test(String(k)) ? 'off' : get.call(this, k); }; });   /* sound=off: watch as a viewer who has turned the sound off does (every game keeps that choice under "<game>-sound"): each line then stays for its reading time, and a read card writes its words at a reading pace */

await page.addInitScript(([SR, MAXS, CH, FAST]) => {
  /* a check keeps one picture in many. On the frames it does not keep, the game does all its work but the engine is asked not to draw
     (window.__noDraw, read by engine/perf.js where every game hands over its renderer). Drawing is nearly all the time on a machine with no
     graphics card, so a whole story is checked in minutes. full=1 draws every frame. */
  window.__noDraw = false;
  let vt = 0, q = [], pump = null, manual = false, tid = 1e7;
  performance.now = () => vt;
  window.__real = Date.now.bind(Date); const d0 = Date.now(); Date.now = () => d0 + vt;
  window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
  window.cancelAnimationFrame = () => {};
  window.__sync = () => { for (const c of document.querySelectorAll('canvas')) { const g = c.getContext('webgl2') || c.getContext('webgl'); if (g) g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); } };
  const nativeST = window.setTimeout.bind(window), nativeCT = window.clearTimeout.bind(window), nativeSI = window.setInterval.bind(window), nativeCI = window.clearInterval.bind(window);
  const timers = new Map();
  window.setTimeout = (fn, ms = 0, ...a) => { if (!manual) return nativeST(fn, ms, ...a); const id = ++tid; timers.set(id, { at: vt + Math.max(0, +ms || 0), fn, a }); return id; };
  window.setInterval = (fn, ms = 0, ...a) => { if (!manual) return nativeSI(fn, ms, ...a); const id = ++tid; timers.set(id, { at: vt + Math.max(1, +ms || 0), fn, a, every: Math.max(1, +ms || 0) }); return id; };
  window.clearTimeout = (id) => (id > 1e7 ? timers.delete(id) : nativeCT(id));
  window.clearInterval = (id) => (id > 1e7 ? timers.delete(id) : nativeCI(id));
  const runTimers = () => {
    for (let guard = 0; guard < 1000; guard++) {
      let next = null;
      for (const [id, T] of timers) if (T.at <= vt && (!next || T.at < next[1].at)) next = [id, T];
      if (!next) return;
      const [id, T] = next;
      if (T.every) T.at += T.every; else timers.delete(id);
      try { typeof T.fn === 'function' ? T.fn(...T.a) : (0, eval)(T.fn); } catch (e) { console.error(e); }
    }
  };
  /* CSS animations and transitions move on the same clock (the film's cards fade, the game's black fades and bars) */
  const seen = new Map();
  const seekCss = (ms) => { for (const a of document.getAnimations()) { if (!seen.has(a)) { seen.set(a, vt - ms); try { a.pause(); } catch (e) { /* ignore */ } } try { a.currentTime = vt - seen.get(a); } catch (e) { /* finished and removed */ } } };
  /* the sound: an offline context, let run one step at a time. To the game it looks like a live one that is always running. */
  const OAC = window.OfflineAudioContext, ctxs = [];
  if (OAC) {
    class Stepped extends OAC {
      constructor() { super(CH, SR * MAXS, SR); this.__t0 = vt; this.__at = 0; this.__started = false; ctxs.push(this); }
      get state() { return 'running'; }
      resume() { return Promise.resolve(); }
      suspend() { return Promise.resolve(); }
      close() { return Promise.resolve(); }
    }
    window.AudioContext = window.webkitAudioContext = Stepped;
  }
  window.__audioStep = async () => {
    for (const c of ctxs) {
      const f = Math.floor(((vt - c.__t0) / 1000) * SR / 128) * 128; if (f <= c.__at || f >= SR * MAXS - 256) continue;
      c.__at = f; const p = OAC.prototype.suspend.call(c, f / SR);
      if (!c.__started) { c.__started = true; c.__done = OAC.prototype.startRendering.call(c); } else OAC.prototype.resume.call(c);
      await p;
    }
  };
  /* the finished sound of the first context that made any: 16-bit stereo, handed over in pieces */
  window.__audioInfo = () => ctxs.map((c) => ({ t0: c.__t0, frames: c.__at }));
  window.__audioFinish = async (i) => { const c = ctxs[i]; if (!c || !c.__started) return 0; OAC.prototype.resume.call(c); const buf = await c.__done; window.__audioBuf = buf; return c.__at; };
  window.__audioChunk = (from, n) => {
    const buf = window.__audioBuf, L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, out = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) { const a = Math.max(-1, Math.min(1, L[from + i])), b = Math.max(-1, Math.min(1, R[from + i])); out[i * 2] = a * 32767; out[i * 2 + 1] = b * 32767; }
    const u8 = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s);
  };
  window.__step = (ms) => {
    vt += ms; runTimers(); const c = q; q = []; for (const f of c) { try { f(vt); } catch (e) { window.__frameErrors = (window.__frameErrors || []).concat(String(e && e.stack || e).slice(0, 400)); console.error(e); } }
    if (manual) seekCss(ms);
  };
  window.__watchHold = true;   /* engine/watch.js waits for the first frame */
  pump = nativeSI(() => window.__step(33), 40);   /* the game runs while it loads */
  window.__manual = () => { nativeCI(pump); manual = true; for (const c of ctxs) if (!c.__started) c.__t0 = vt; };   /* a sound context made while the game loaded has played nothing yet: its clock starts with the film */
  window.__vt = () => vt;
}, [SR, MAXS, CH, FAST]);

console.log(`${mode}: ${url}  ${W}x${H} at ${fps} a second`);
await page.goto(url);
await page.waitForFunction('window.__WATCH && window.__WATCH.ready === true', null, { timeout: 600000, polling: 500 });
await page.evaluate(() => { window.__manual(); window.__watchHold = false; });
const dt = 1000 / fps, t0 = Date.now(), vt0 = await page.evaluate(() => window.__vt());
let n = 0, seenLog = 0, kept = 0, done = false, lastNote = Date.now(), stopped = '', lastT = -1, lastTn = 0, segs = 0, segFrom = 1;
const every = film ? 1 : Math.max(1, Math.round(SHEET * fps));
const BATCH = film ? 1 : Math.min(every, fps);   /* a check draws many steps between looks */
const AT = Math.round(+(A.at || 0) * fps);        /* at=N: play the first N seconds without drawing or keeping anything, then begin */
const ff = (args) => execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', ...args]);
const SEG = fps * 30;   /* a film is packed 30 seconds at a time and its pictures thrown away, so a long film does not fill the disk */
const packSeg = () => { if (kept < segFrom) return; ff(['-framerate', String(fps), '-start_number', String(segFrom), '-i', `${frames}/f%06d.jpg`, '-frames:v', String(kept - segFrom + 1), '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(fps), `${work}/seg-${String(++segs).padStart(4, '0')}.mp4`]); for (let i = segFrom; i <= kept; i++) fs.unlinkSync(`${frames}/f${String(i).padStart(6, '0')}.jpg`); segFrom = kept + 1; };
for (const f of fs.readdirSync(work)) if (/^seg-\d+\.mp4$/.test(f)) fs.unlinkSync(`${work}/${f}`);
while (!done) {
  await settle();
  const skipping = n < AT, k = skipping ? Math.min(fps, AT - n) : BATCH;
  const shot = !skipping && (film || (n - AT + k) % every === 0);
  const draw = skipping ? 0 : (FAST ? (shot ? 2 : 0) : k);   /* how many of the last frames of this batch are really drawn */
  const r = await page.evaluate(async ([d, k, draw, astep]) => {
    const T = (window.__T = window.__T || { step: 0, audio: 0, sync: 0 });
    /* while the film's own title card or ending card covers the whole picture, the game behind it need not be drawn */
    const card = document.getElementById('watchcard'), covered = () => { const w = window.__WATCH; return !!(card && w && w.phase !== 'play' && card.classList.contains('on') && getComputedStyle(card).opacity === '1'); };
    for (let j = 0; j < k; j++) {
      window.__noDraw = j < k - draw || covered(); const a = window.__real(); window.__step(d); const b = window.__real();
      if ((j + 1) % astep === 0 || j === k - 1) await window.__audioStep(); else await null;   /* a press waiting for the end of the frame (engine/watch.js) happens here */
      T.step += b - a; T.audio += window.__real() - b;
    }
    { const a = window.__real(); window.__sync(); T.sync += window.__real() - a; }
    const w = window.__WATCH; return { done: !!w.done, log: w.log.length, t: w.t, phase: w.phase, threw: (window.__frameErrors || []).length, T };
  }, [dt, k, draw, skipping ? Math.max(ASTEP, 4) : ASTEP]);
  n += k;
  if (shot) { await page.screenshot({ path: `${frames}/f${String(++kept).padStart(6, '0')}.jpg`, type: 'jpeg', quality: film ? 93 : 70, timeout: 300000 }); if (film && kept - segFrom + 1 >= SEG) packSeg(); }
  if (r.log > seenLog) { const lines = await page.evaluate((from) => window.__WATCH.log.slice(from), seenLog); seenLog = r.log; if (!film || A.log) for (const l of lines) console.log('  ' + l); else for (const l of lines) if (/FAULT|card:|begin|the end/.test(l)) console.log('  ' + l); }
  if (Date.now() - lastNote > 60000) { lastNote = Date.now(); console.log(`... film ${(n / fps).toFixed(0)} s${skipping ? ' (not drawn yet)' : ''}, ${(n / ((Date.now() - t0) / 1000)).toFixed(1)} frames a second, phase ${r.phase}`); }
  /* a game whose frame threw, or whose watcher's clock has stood still for 20 s of film, is not playing any more: stop and say so */
  if (r.threw) stopped = 'a frame of the game threw an error';
  if (r.t !== lastT) { lastT = r.t; lastTn = n; } else if (r.phase !== 'outro' && (n - lastTn) / fps > 20) stopped = 'the game stopped: its clock has not moved for 20 s';
  done = r.done || !!stopped || (n - AT) / fps >= SECS || n / fps >= MAXS - 2;
}
const W_ = await page.evaluate(() => ({ faults: window.__WATCH.faults, done: window.__WATCH.done, t: window.__WATCH.t, walked: window.__WATCH.walked, chapters: window.__WATCH.chapters || [] }));
const filmSecs = n / fps;
console.log(`\n${W_.done ? 'REACHED THE END' : 'STOPPED EARLY'}: film ${Math.floor(filmSecs / 60)} min ${Math.round(filmSecs % 60)} s (${n} frames${AT ? ', kept from ' + (AT / fps) + ' s' : ''}), made in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
if (A.time) { const T = await page.evaluate(() => window.__T); console.log(`time: ${(n / ((Date.now() - t0) / 1000)).toFixed(1)} frames a second; ms in the game ${T.step}, sound and waiting ${T.audio}, drawing ${T.sync}`); }
/* map=x0,z0,x1,z1: a map of where a body can stand in that part of the place, from the game's own collision, as it is when the run stops
   (use at= and secs= to stop where the watcher went wrong). "." is free, "#" is not, "P" is the player; each letter is 0.15 m. */
if (A.map) {
  const [x0, z0, x1, z1] = A.map.split(',').map(Number);
  const rows = await page.evaluate(([x0, z0, x1, z1]) => { const W = window.__WATCH; if (!W.step) return ['the game gives no collision (hooks.step)']; const pos = W.pos ? W.pos() : [1e9, 1e9], out = [];
    for (let z = z0; z <= z1 + 1e-6; z += 0.15) { let row = ''; for (let x = x0; x <= x1 + 1e-6; x += 0.15) { const p = W.step([x, z], [x, z]); row += Math.hypot(pos[0] - x, pos[1] - z) < 0.11 ? 'P' : p && Math.hypot(p[0] - x, p[1] - z) < 0.02 ? '.' : '#'; } out.push(z.toFixed(2).padStart(7) + ' ' + row); }
    return out; }, [x0, z0, x1, z1]);
  console.log(`map x ${x0} to ${x1} (left to right), z ${z0} to ${z1} (down the page):\n` + rows.join('\n'));
}
console.log(`FAULTS ${W_.faults.length}${W_.faults.length ? ':\n  ' + W_.faults.join('\n  ') : ''}`);
for (const e of await page.evaluate(() => window.__frameErrors || [])) errors.push(e);
if (stopped) console.log('STOPPED: ' + stopped);
if (errors.length) console.log(`PAGE ERRORS ${errors.length}:\n  ` + [...new Set(errors)].join('\n  '));
/* the second each chapter began, written the way a YouTube description wants its chapter marks: the first one at 0:00 */
if (W_.chapters.length && !AT) {
  const mark = (t) => { const s = Math.max(0, Math.floor(t)); return (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); };
  const marks = W_.chapters.map((c, i) => `${mark(i ? c.t : 0)} ${c.name}`).join('\n');
  console.log(`CHAPTERS${film ? '' : ' (a check runs a little differently: take the marks from the film run)'}:\n  ` + marks.replace(/\n/g, '\n  '));
  fs.writeFileSync(`${work}/${mode}-chapters.txt`, marks + '\n');
}
fs.writeFileSync(`${work}/${mode}-log.txt`, (await page.evaluate(() => window.__WATCH.log)).join('\n') + '\n');

if (!film) {
  /* contact sheets: 6 by 5 small pictures a page */
  const per = 30, pages = Math.ceil(kept / per);
  for (let p = 0; p < pages; p++) ff(['-start_number', String(p * per + 1), '-framerate', '1', '-i', `${frames}/f%06d.jpg`, '-frames:v', '1', '-vf', `scale=320:-1,tile=6x5`, `${work}/sheet-${String(p + 1).padStart(2, '0')}.jpg`]);
  console.log(`${kept} pictures, one every ${SHEET} s of film: ${work}/sheet-01.jpg to sheet-${String(pages).padStart(2, '0')}.jpg`);
} else {
  /* the sound, then the film */
  const info = await page.evaluate(() => window.__audioInfo());
  const wav = `${work}/sound.wav`; let have = false;
  if (info.length && info[0].frames > 0) {
    const total = await page.evaluate(() => window.__audioFinish(0));
    const fd = fs.openSync(wav, 'w'), bytes = total * 4, hd = Buffer.alloc(44);
    hd.write('RIFF', 0); hd.writeUInt32LE(36 + bytes, 4); hd.write('WAVEfmt ', 8); hd.writeUInt32LE(16, 16); hd.writeUInt16LE(1, 20); hd.writeUInt16LE(2, 22); hd.writeUInt32LE(SR, 24); hd.writeUInt32LE(SR * 4, 28); hd.writeUInt16LE(4, 32); hd.writeUInt16LE(16, 34); hd.write('data', 36); hd.writeUInt32LE(bytes, 40);
    fs.writeSync(fd, hd);
    const PIECE = SR * 20; for (let at = 0; at < total; at += PIECE) { const b64 = await page.evaluate(([f, k]) => window.__audioChunk(f, k), [at, Math.min(PIECE, total - at)]); fs.writeSync(fd, Buffer.from(b64, 'base64')); }
    fs.closeSync(fd); have = true;
    console.log(`sound: ${(total / SR).toFixed(1)} s, starting ${((info[0].t0 - vt0) / 1000).toFixed(2)} s into the film`);
  } else console.log('sound: the page made none');
  packSeg();
  const list = `${work}/segs.txt`; fs.writeFileSync(list, Array.from({ length: segs }, (_, i) => `file 'seg-${String(i + 1).padStart(4, '0')}.mp4'`).join('\n') + '\n');
  const out = `${work}/${game}-film${A.secs || AT ? '-sample' : ''}.mp4`;
  /* the sound began when the page made its sound context; the pictures began at `at`. Line the two up. */
  const lead = have ? (info[0].t0 - vt0) / 1000 - AT / fps : 0, delay = Math.max(0, Math.round(lead * 1000));
  ff(['-f', 'concat', '-safe', '0', '-i', list, ...(have ? [...(lead < 0 ? ['-ss', (-lead).toFixed(3)] : []), '-i', wav] : []), '-c:v', 'copy',
    ...(have ? ['-af', `adelay=${delay}|${delay},loudnorm=I=-16:TP=-1.5:LRA=11`, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000'] : []), '-shortest', '-movflags', '+faststart', out]);
  for (let i = 1; i <= segs; i++) fs.unlinkSync(`${work}/seg-${String(i).padStart(4, '0')}.mp4`); fs.unlinkSync(list);
  console.log(`film: ${out}`);
}
await browser.close();
process.exit(W_.faults.length || errors.length || (!W_.done && !A.secs) ? 1 : 0);
