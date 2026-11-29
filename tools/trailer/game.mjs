/* tools/trailer/game.mjs: the short trailer of one game (10 to 15 seconds), made the same way for every game.
   It makes one film, in two sizes, from one list of shots (tools/trailer/games/<game>.json):

     build/trailer/<game>/<game>-trailer.mp4  the full film for YouTube: 1920x1080, the shots with the name and years stamped on,
                                              the game's own score under them and a closing card
     menu/trailers/<game>.mp4                 the menu film: the same film at 1280x720, played when the card's Trailer button is pressed (menu/trailers.js)

     node tools/build.mjs <game> --dev                    (the shots come from the dev build)
     python3 -m http.server 8765                          (the repo root)
     node tools/trailer/game.mjs <game> record [clip,..]  record the clips (all, or the ones named) and draw a contact sheet of each
     node tools/trailer/game.mjs <game> cut               put the two films together

   The list:
     { "title", "years", "colour",            what the stamp and the closing card say, and the stamp's colour
       "score", "scoreFrom", "scoreThen",     the music: one of the game's own scores (CLAUDE.md rule 16) and the second to start from; scoreThen crosses to another
       "say",                                 one short line on the closing card
       "clips": { name: { url, wait, warm, secs, keys, js, css, pump, storage } },   as tools/trailer/record.mjs takes them; always 1920x1080, 30 a second, picture only
       "shots": [ { "clip", "from", "dur", "push" } ] }                             the cut: dur seconds of a clip from its second `from`, one after another;
                                                                                    push: 0.06 slowly pushes in on a shot whose camera stands still

   Choose `from` by looking at build/trailer/<game>/<clip>-sheet.jpg (one small frame every half second, left to right, top to bottom).
   A trailer shows only what its game may show (CLAUDE.md rule 4), and never a spoiler card or an interface. */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const [game, step, only] = process.argv.slice(2);
const here = path.dirname(new URL(import.meta.url).pathname);
if (!game || !['record', 'cut'].includes(step)) { console.log('node tools/trailer/game.mjs <game> record [clip,..] | cut'); process.exit(1); }
const E = JSON.parse(fs.readFileSync(`${here}/games/${game}.json`, 'utf8'));
const W = 1920, H = 1080, fps = 30, work = `build/trailer/${game}`;
fs.mkdirSync(work, { recursive: true });
const ff = (args, opt) => execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', ...args], opt);

if (step === 'record') {
  const names = only ? only.split(',') : Object.keys(E.clips);
  const one = (name) => new Promise((done, fail) => {
    const C = E.clips[name]; if (!C) return fail(new Error(`no clip called ${name}`));
    const out = path.resolve(`${work}/frames/${name}`), spec = `${work}/${name}.clip.json`;
    fs.writeFileSync(spec, JSON.stringify({ wait: 14, warm: 0.5, secs: 5, clean: true, ...C, out, w: W, h: H, fps }));
    const p = spawn(process.execPath, [`${here}/record.mjs`, spec], { stdio: ['ignore', 'ignore', 'inherit'] });
    p.on('exit', (code) => {
      if (code) return fail(new Error(`${name}: the recorder stopped with ${code}`));
      const n = fs.readdirSync(out).filter((f) => f.endsWith('.jpg')).length, cols = 6, rows = Math.ceil(n / 15 / cols);
      ff(['-framerate', String(fps), '-i', `${out}/f%05d.jpg`, '-vf', `select='not(mod(n,15))',scale=320:180,tile=${cols}x${rows}`, '-frames:v', '1', `${work}/${name}-sheet.jpg`]);
      console.log(`${name}: ${n} frames (${(n / fps).toFixed(1)} s), sheet ${work}/${name}-sheet.jpg`); done();
    });
  });
  const queue = [...names], run = async () => { while (queue.length) await one(queue.shift()); };
  await Promise.all([run(), run()]);   /* two at a time: software drawing is slow, and more than two only wait on each other */
  process.exit(0);
}

/* ---- cut ---- */
/* 1. the picture: the chosen frames of each shot, linked in order */
fs.rmSync(`${work}/seq`, { recursive: true, force: true }); fs.rmSync(`${work}/ov`, { recursive: true, force: true });
fs.mkdirSync(`${work}/seq`); fs.mkdirSync(`${work}/ov`);
let n = 0;
for (const [si, s] of E.shots.entries()) {
  let dir = `${work}/frames/${s.clip}`, files = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort(), a = Math.round(s.from * fps);
  const k = Math.round(s.dur * fps);
  if (a + k > files.length) throw new Error(`${s.clip}: wants frames ${a} to ${a + k}, has ${files.length}`);
  if (s.push) {   /* a slow push in on a shot whose camera stands still: the picture grows by `push` over the shot */
    const out = `${work}/push${si}`; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
    ff(['-start_number', String(a + 1), '-framerate', String(fps), '-i', `${dir}/f%05d.jpg`,
      '-vf', `scale=${W * 2}:${H * 2}:flags=lanczos,zoompan=z='1+${s.push}*on/${k}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=${W}x${H}:fps=${fps}`, '-frames:v', String(k), '-q:v', '2', `${out}/f%05d.jpg`]);
    dir = out; files = fs.readdirSync(out).sort(); a = 0;
  }
  for (let i = 0; i < k; i++) fs.symlinkSync(path.resolve(`${dir}/${files[a + i]}`), `${work}/seq/${String(++n).padStart(5, '0')}.jpg`);
}
const footage = n / fps, END = E.end == null ? 3 : E.end, total = footage + END;
console.log(`shots: ${footage.toFixed(1)} s, with the closing card: ${total.toFixed(1)} s`);

/* 2. the full film: the words drawn over the shots one frame at a time, then the closing card */
const black = `${work}/black.jpg`;
ff(['-f', 'lavfi', '-i', `color=black:s=${W}x${H}`, '-frames:v', '1', black]);
const frames = Math.round(total * fps);
while (n < frames) fs.symlinkSync(path.resolve(black), `${work}/seq/${String(++n).padStart(5, '0')}.jpg`);
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto('http://localhost:8765/tools/trailer/game-overlay.html');
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => [...document.images].every((i) => i.complete));
await page.evaluate((e) => window.setEdit(e), { title: E.title, years: E.years, colour: E.colour, say: E.say || '', footage, total });
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.render(t), i / fps);
  await page.screenshot({ path: `${work}/ov/${String(i + 1).padStart(5, '0')}.png`, omitBackground: true });
}
await browser.close();

/* the music: the game's own score, eased in and out, at a level that suits YouTube; no score, no sound.
   scoreThen { file, at, from } crosses to a second score of the same game at second `at` (the calm bed, then the one for the event). */
const full = `${work}/${game}-trailer.mp4`, has = (f) => f && fs.existsSync(f), T = E.scoreThen;
/* the sound is mixed on its own first: one pass for picture and sound together can wait on itself for ever */
const wav = `${work}/sound.wav`, tail = `loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.4,afade=t=out:st=${(total - 1.6).toFixed(2)}:d=1.6,aresample=48000[a]`;
if (has(E.score) && T && has(T.file)) ff(['-ss', String(E.scoreFrom || 0), '-t', String(T.at + 0.8), '-i', E.score, '-ss', String(T.from || 0), '-t', String(total - T.at), '-i', T.file,
  '-filter_complex', `[0:a][1:a]acrossfade=d=0.8:c1=tri:c2=tri,${tail}`, '-map', '[a]', '-ac', '2', wav]);
else if (has(E.score)) ff(['-ss', String(E.scoreFrom || 0), '-t', String(total), '-i', E.score, '-filter_complex', `[0:a]${tail}`, '-map', '[a]', '-ac', '2', wav]);
else ff(['-f', 'lavfi', '-t', String(total), '-i', 'anullsrc=r=48000:cl=stereo', wav]);
ff(['-framerate', String(fps), '-i', `${work}/seq/%05d.jpg`, '-framerate', String(fps), '-i', `${work}/ov/%05d.png`, '-i', wav,
  '-filter_complex', `[0:v]eq=contrast=1.04:saturation=1.06[v];[v][1:v]overlay=format=auto,format=yuv420p[o]`,
  '-map', '[o]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k',
  '-t', String(total), full], { stdio: ['ignore', 'inherit', 'inherit'] });
console.log(`wrote ${full} (${(fs.statSync(full).size / 1048576).toFixed(1)} MB)`);

/* 3. the menu film: the same film at 1280x720, light enough to fetch when the Trailer button is pressed */
fs.mkdirSync('menu/trailers', { recursive: true });
const card = `menu/trailers/${game}.mp4`;
ff(['-i', full, '-vf', 'scale=1280:720:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', String(E.menuCrf || 23), '-profile:v', 'high', '-maxrate', '3M', '-bufsize', '6M',
  '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', card]);
console.log(`wrote ${card} (${(fs.statSync(card).size / 1048576).toFixed(1)} MB)`);
