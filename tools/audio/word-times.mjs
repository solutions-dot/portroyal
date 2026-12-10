/* tools/audio/word-times.mjs: when each word of a read card, look line or caption is SPOKEN (owner, 10 December 2026: "it should go to the spoken word timing,
   exactly"). engine/readcard.js reveals a card's words on these times, so the words appear as the voice says them.

     node tools/audio/word-times.mjs <game> [--all]      writes games/<game>/site/voices/words.json
     node tools/audio/word-times.mjs --every [--all]     every game with narrator clips
     node tools/audio/word-times.mjs <game> --check      exit 1 if a narrator clip has no times, or its times do not match its words

   words.json: { "<clip file>": [[start, end], ...] }  one pair per on-screen word, the words being the clip's key (voices/index.json) split on spaces, in seconds
   from the start of the clip. Only the Narrator's clips (keys with no "who|") are listed: a character's line has a lip track (tools/audio/lipsync.mjs) instead.
   A card's key is its title, a full stop, then its paragraphs, so the first words are the heading's.

   How: the key is turned into what is really said (numbers as words, "Mr" as "Mister", hard names respelled: tools/audio/voice-script.mjs), Vosk finds when each
   spoken word is said (tools/audio/vosk_words.py, offline, the same set-up as lip tracks: docs/AUDIO.md), and each on-screen word takes the time of the spoken
   words it became ("1694" is four spoken words, one on-screen word). A word Vosk missed takes a time between its neighbours. Needs:
     VOSK_PYTHON=<python with vosk>  VOSK_MODEL=<vosk-model-small-en-us-0.15 folder>
   Without Vosk the times are spread along the clip by letters and pauses, which the engine does anyway when a clip has no entry, so nothing breaks, but it is
   not exact: use Vosk. Tracks already in words.json are kept unless the clip or its words changed (--all makes every one again). */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { speakText } from './voice-script.mjs';

const VP = process.env.VOSK_PYTHON, VM = process.env.VOSK_MODEL;
const norm = (t) => String(t).replace(/\s+/g, ' ').trim();
const flat = (w) => String(w).toLowerCase().replace(/[^a-z']/g, '');
export const tokensOf = (key) => norm(key).split(' ').filter(Boolean);
/* the spoken words each on-screen word became: Mr -> mister, 1694 -> sixteen ninety four, Palisadoes -> pal ih say dohz */
export const spokenOf = (tok) => speakText(tok).replace(/[-,.!?;:"()]/g, ' ').split(/\s+/).map(flat).filter(Boolean);

const vosk = (items) => {
  if (!VP || !VM || !items.length) return {};
  const r = spawnSync(VP, ['tools/audio/vosk_words.py', VM], { input: JSON.stringify(items), maxBuffer: 512e6, encoding: 'utf8' });
  if (r.error || r.status !== 0) { console.log('vosk failed: ' + (r.error ? r.error.message : String(r.stderr).slice(-300))); return {}; }
  try { return JSON.parse(r.stdout); } catch (e) { console.log('vosk gave no word times: ' + e.message); return {}; }
};
const dur = (file) => { const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }); return parseFloat(r.stdout) || 0; };

/* lay the spoken words (what was said, in order) over Vosk's heard words: each said word takes the next heard word that is the same, looking a few ahead.
   A said word with no match is filled in between the ones around it. Returns [[start, end] | null] for each said word. */
export function align(said, heard, speechAt = (t) => t) {
  const out = new Array(said.length).fill(null); let h = 0;
  for (let i = 0; i < said.length; i++) {
    for (let k = h; k < Math.min(heard.length, h + 4); k++) if (flat(heard[k][0]) === said[i]) { out[i] = [heard[k][1], heard[k][2]]; h = k + 1; break; }
  }
  /* a run of words Vosk did not know (a name such as Kwasi) is spread between its neighbours, from where speech really resumes after a pause */
  for (let i = 0; i < out.length; i++) {
    if (out[i]) continue;
    let b = i; while (b < out.length && !out[b]) b++;
    const t0 = i > 0 ? out[i - 1][1] : 0, t1 = b < out.length ? out[b][0] : (heard.length ? heard[heard.length - 1][2] : t0 + 0.3 * (b - i));
    const s0 = Math.min(Math.max(t0, speechAt(t0)), Math.max(t0, t1 - 0.1 * (b - i))), w = Math.max(0.05, (t1 - s0) / (b - i));
    for (let k = i; k < b; k++) out[k] = [s0 + w * (k - i), s0 + w * (k - i + 1)];
    i = b - 1;
  }
  return out;
}
/* when speech is next heard at or after t in a clip: the first 10 ms step louder than 30 dB under the clip's peak */
export function speechFinder(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 256e6 });
  if (r.status !== 0 || !r.stdout.length) return (t) => t;
  const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.byteLength >> 2), hop = 80, n = Math.floor(x.length / hop), db = new Float32Array(n);
  let peak = -200;
  for (let f = 0; f < n; f++) { let s = 0; for (let i = f * hop; i < (f + 1) * hop; i++) s += x[i] * x[i]; db[f] = 10 * Math.log10(s / hop + 1e-12); if (db[f] > peak) peak = db[f]; }
  return (t) => { for (let f = Math.max(0, Math.floor(t * 100)); f < n; f++) if (db[f] > peak - 30) return f / 100; return t; };
}
/* the on-screen words' times: each takes the start of its first spoken word and the end of its last */
export function screenTimes(key, heard, speechAt) {
  const toks = tokensOf(key), per = toks.map(spokenOf), said = per.flat(), a = align(said, heard, speechAt), out = []; let at = 0;
  for (const s of per) {
    if (!s.length || !a.length) { const e = out.length ? out[out.length - 1][1] : 0; out.push([e, +(e + 0.05).toFixed(2)]); continue; }   /* a dash or a sign that is not said: it appears with the word before it */
    const n = Math.max(1, s.length); const first = a[at], last = a[Math.min(a.length - 1, at + n - 1)]; out.push([+first[0].toFixed(2), +Math.max(first[0] + 0.05, last[1]).toFixed(2)]); at += s.length; }
  /* never backwards: a word cannot start before the one before it */
  for (let i = 1; i < out.length; i++) if (out[i][0] < out[i - 1][0]) out[i][0] = out[i - 1][0];
  return out;
}
const sig = (key, file, size) => crypto.createHash('sha1').update(key + '|' + file + '|' + size).digest('hex').slice(0, 8);

export function wordTimesFor(game, { all = false, check = false } = {}) {
  const dir = `games/${game}/site/voices`, idx = `${dir}/index.json`, wf = `${dir}/words.json`;
  if (!fs.existsSync(idx)) return { game, made: 0, bad: [] };
  const index = JSON.parse(fs.readFileSync(idx, 'utf8')), have = fs.existsSync(wf) ? JSON.parse(fs.readFileSync(wf, 'utf8')) : {};
  const keep = {}, todo = [], bad = [];
  const sizes = {};
  for (const [key, file] of Object.entries(index)) {
    if (key.includes('|') || !file || !fs.existsSync(`${dir}/${file}`)) continue;
    const size = fs.statSync(`${dir}/${file}`).size, s = sig(norm(key), file, size), prev = have[file];
    sizes[file] = s;
    if (!all && prev && prev.s === s && prev.w.length === tokensOf(key).length) keep[file] = prev; else todo.push({ key: norm(key), file, size });
  }
  if (check) { for (const t of todo) bad.push(t.file + ' ' + t.key.slice(0, 50)); return { game, made: 0, bad }; }
  const heard = vosk(todo.map((t) => ({ file: `${dir}/${t.file}`, text: speakText(t.key) }))), out = { ...keep };
  for (const t of todo) {
    const h = heard[`${dir}/${t.file}`];
    if (h && h.length) out[t.file] = { s: sig(t.key, t.file, t.size), w: screenTimes(t.key, h, speechFinder(`${dir}/${t.file}`)), v: 1 };
    else {   /* no Vosk: spread the words along the clip by letters, with a pause after each full stop */
      const toks = tokensOf(t.key), d = dur(`${dir}/${t.file}`), wt = toks.map((w) => w.length + 2 + (/[.!?]$/.test(w) ? 5 : /[,;:]$/.test(w) ? 2 : 0)), sum = wt.reduce((a, b) => a + b, 0), lead = 0.12, span = Math.max(0.5, d - lead - 0.15);
      let at = lead; out[t.file] = { s: sig(t.key, t.file, t.size), w: toks.map((w, i) => { const a = at, b = at + span * wt[i] / sum; at = b; return [+a.toFixed(2), +b.toFixed(2)]; }), v: 0 };
    }
  }
  fs.writeFileSync(wf, JSON.stringify(out));
  return { game, made: todo.length, bad, vosk: !!(VP && VM) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), all = a.includes('--all'), check = a.includes('--check'), every = a.includes('--every');
  const games = every ? fs.readdirSync('games').filter((g) => !g.startsWith('_') && fs.existsSync(`games/${g}/site/voices/index.json`)) : a.filter((x) => !x.startsWith('--'));
  if (!games.length) { console.log('usage: node tools/audio/word-times.mjs <game>|--every [--all] [--check]'); process.exit(2); }
  let fail = false;
  for (const g of games) { const r = wordTimesFor(g, { all, check }); console.log(g + ': ' + (check ? (r.bad.length ? r.bad.length + ' without times' : 'ok') : r.made + ' made' + (r.vosk ? '' : ' (no Vosk: estimated)'))); if (check && r.bad.length) { fail = true; r.bad.slice(0, 5).forEach((b) => console.log('   ' + b)); } }
  process.exit(fail ? 1 : 0);
}
