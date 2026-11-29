/* tools/audio/liptrack.mjs (the library) and tools/audio/lipsync.mjs (the command): a lip track for every recorded character line of a game (docs/TALKING_FACES.md, docs/AUDIO.md).

     node tools/audio/lipsync.mjs <game> [--all] [--only file.mp3,...] [--show]     writes games/<game>/site/voices/lips.json
     node tools/audio/lipsync.mjs --every                                           every game with recorded lines
     node tools/audio/lipsync.mjs <game> --check                                    exit 1 if a recorded line has no track, or a track names a file that is gone

   A lip track says which mouth shape a clip needs at each moment: "X0D12A20X64" is silence from 0, the shape D from 0.12 s, A from 0.20 s, shut again
   from 0.64 s (the letters are engine/face.js VISEMES). The engine reads it at the clip's own clock, so mouth and voice cannot drift apart.

   How a track is made, with no outside service: the line's words give the order of its sounds (tools/audio/sounds.mjs), and the recording says when each
   is said. The clip is cut into hundredths of a second; for each the loudness and the share of hiss are measured. A vowel is loud, the closure of a
   b or t is a dip, an s is hiss, a pause is silence: the sounds are laid along the clip in order so that each lies where the clip looks most like it
   and none is impossibly short or long. Pauses pin the words exactly; inside a word a sound is usually within a twentieth of a second.
   Only lines spoken by a character get a track (the index's "who|text" entries, and a game's own text-to-clip lists): the narrator has no mouth.
   Tracks already in lips.json are kept unless the clip or its words changed (--all makes every one again). Needs ffmpeg. */
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import { soundsOf } from './sounds.mjs';

const RATE = 16000, HOP = 160, WIN = 400;   /* 10 ms steps, 25 ms windows */
export function decode(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 256e6 });
  if (r.status !== 0) throw new Error('ffmpeg could not read ' + file + ': ' + String(r.stderr).slice(0, 200));
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.byteLength >> 2);
}
/* for each 10 ms step: e, how loud (0 silence to 1 the clip's loud speech), and h, how much of the sound is hiss (0 to 1) */
export function features(x) {
  const n = Math.max(1, Math.floor((x.length - WIN) / HOP) + 1), db = new Float32Array(n), h = new Float32Array(n);
  for (let f = 0; f < n; f++) { let s = 0, d = 0; const a = f * HOP; for (let i = a + 1; i < a + WIN && i < x.length; i++) { s += x[i] * x[i]; const q = x[i] - x[i - 1]; d += q * q; } db[f] = 10 * Math.log10(s / WIN + 1e-10); h[f] = Math.min(1, d / (s + 1e-9) / 1.4); }
  const sorted = Float32Array.from(db).sort(), top = sorted[Math.floor(n * 0.95)], e = new Float32Array(n);
  for (let f = 0; f < n; f++) e[f] = Math.max(0, Math.min(1, (db[f] - (top - 38)) / 32));
  return { n, e, h };
}
/* how unlike a step of the clip is to each kind of sound (0 fits, 1 and more does not) */
const COST = {
  v: (e, h) => 1.25 * (1 - e) + 0.5 * h,                       /* a vowel: loud, no hiss */
  s: (e) => 0.15 + 0.95 * e,                                    /* a stop: the closure is a dip */
  z: (e, h) => 1.0 * (1 - Math.min(1, h / 0.45)) + 0.25 * (1 - e),   /* s, sh, ch: hiss */
  f: (e, h) => 0.3 + 0.55 * Math.abs(e - 0.4) + 0.15 * (1 - h),      /* f, th, v: a soft breath */
  n: (e, h) => 0.28 + 0.6 * Math.abs(e - 0.6) + 0.4 * h,       /* m, n, ng: voiced but dull */
  l: (e, h) => 0.28 + 0.5 * Math.abs(e - 0.72) + 0.3 * h,      /* l, r, w, y */
  x: (e) => 0.04 + 2.6 * e,                                     /* silence */
};
const LIMITS = { v: [4, 48], s: [3, 20], z: [4, 26], f: [3, 20], n: [3, 20], l: [3, 20] };   /* the shortest and longest a sound may be, in steps */

/* lay the sounds of `words` along the clip: returns [{ code, kind, a, b }] with a and b in steps */
export function align(feat, words, { tight = false } = {}) {
  const { n, e, h } = feat, seq = [];   /* the row of states: optional silences round the words, the units inside */
  seq.push({ kind: 'x', code: 'X', min: 0, max: n, free: true });
  words.forEach((w, wi) => { for (const u of w.units) seq.push({ ...u, min: tight ? 1 : LIMITS[u.kind][0], max: tight ? n : LIMITS[u.kind][1] }); seq.push({ kind: 'x', code: 'X', min: 0, max: n, free: wi === words.length - 1, pause: w.pause }); });
  const kinds = Object.keys(COST), pre = {}; for (const k of kinds) { const p = new Float64Array(n + 1); for (let f = 0; f < n; f++) p[f + 1] = p[f] + COST[k](e[f], h[f]); pre[k] = p; }
  let speech = 0; for (let f = 0; f < n; f++) if (e[f] > 0.18) speech++;
  const total = seq.reduce((a, s) => a + (s.w || 0), 0) || 1, per = Math.max(2, speech / total);   /* steps for a sound of length 1 at this speaker's pace */
  const S = seq.length, INF = 1e18, best = Array.from({ length: S + 1 }, () => new Float64Array(n + 1).fill(INF)), from = Array.from({ length: S + 1 }, () => new Int32Array(n + 1).fill(-1));
  best[0][0] = 0;
  for (let s = 0; s < S; s++) { const st = seq[s], p = pre[st.kind], exp = st.kind === 'x' ? 0 : Math.max(st.min, st.w * per);
    for (let t = 0; t <= n; t++) { const b0 = best[s][t]; if (b0 >= INF) continue;
      const dmax = Math.min(st.max, n - t);
      for (let d = st.min; d <= dmax; d++) { let c = b0 + (p[t + d] - p[t]);
        if (st.kind === 'x') { if (!st.free) c += d === 0 ? (st.pause ? 0.35 : 0) : (st.pause ? 0 : 0.5); }   /* a breath is expected at a comma and not inside a phrase */
        else c += 0.55 * Math.abs(Math.log((d + 0.5) / (exp + 0.5)));
        if (c < best[s + 1][t + d]) { best[s + 1][t + d] = c; from[s + 1][t + d] = d; } } } }
  if (best[S][n] >= INF) return null;   /* the words cannot fit in the clip at all (far too many for its length) */
  const out = []; let t = n; for (let s = S; s > 0; s--) { const d = from[s][t]; out.push({ code: seq[s - 1].code, kind: seq[s - 1].kind, a: t - d, b: t }); t -= d; }
  return out.reverse().filter((u) => u.b > u.a);
}
/* the segments as a track: neighbours of one shape joined, a pause under 6 hundredths taken up by its neighbours, the lips' closed sounds given at least
   7 hundredths (taken from the sound before), and the mouth shut from the end of the last sound */
export function toTrack(segs, n) {
  const list = []; for (const s of segs) { if (s.kind === 'x' && s.b - s.a < 6 && list.length && s.b < n) continue; if (list.length && list[list.length - 1].code === s.code) continue; list.push({ code: s.code, a: list.length && s.kind !== 'x' ? Math.min(s.a, s.a) : s.a }); }
  for (let i = 1; i < list.length; i++) if ((list[i].code === 'P' || list[i].code === 'F') && i + 1 < list.length) { const need = list[i + 1].a - 7; if (list[i].a > need) list[i].a = Math.max(list[i - 1].a + 2, need); }
  if (!list.length || list[0].a > 0) list.unshift({ code: 'X', a: 0 });
  let last = -1; const parts = []; for (const s of list) { const a = Math.max(s.a, last + 1); parts.push(s.code + a); last = a; }
  return parts.join('');
}
/* With word times from a speech recogniser (`anchors`: [[word, start, end], ...] in seconds, tools/audio/vosk_words.py), each word is laid only inside its
   own time and only its sounds are placed by the clip's loudness and hiss; words the recogniser missed share the time between their neighbours. Checked
   against Vosk on 93 clips from four games, 29 November 2026: without anchors the median word edge was 40 ms out and a quarter were over 100 ms out. */
export function alignAnchored(feat, words, anchors) {
  const key = (w) => w.toLowerCase().replace(/[^a-z']/g, ''), at = new Array(words.length).fill(null); let j = 0;
  words.forEach((w, i) => { for (let q = j; q < Math.min(anchors.length, j + 3); q++) if (anchors[q][0] === key(w.word)) { at[i] = anchors[q]; j = q + 1; break; } });
  if (!at.some(Boolean)) return align(feat, words);
  const out = [], step = (t) => Math.max(0, Math.min(feat.n, Math.round(t * 100)));
  let i = 0, from = 0;
  while (i < words.length) {
    let k = i; while (k < words.length && !at[k]) k++;   /* words i..k-1 have no time of their own; k (if any) has */
    const end = k < words.length ? step(at[k][1]) : feat.n, group = words.slice(i, k);
    if (group.length) { const part = slice(feat, from, Math.max(from + 1, end)), segs = align(part, group); if (!segs) return align(feat, words);   /* the words the recogniser missed do not fit the time it left them: lay the whole line from the clip instead */
      for (const s of segs) out.push({ ...s, a: s.a + from, b: s.b + from }); }
    if (k < words.length) { const a = step(at[k][1]), b = Math.max(a + 2, step(at[k][2])); if (a > from && !group.length) out.push({ code: 'X', kind: 'x', a: from, b: a });   /* silence only where no missed word was laid */
      const segs = align(slice(feat, a, b), [{ ...words[k], pause: false }], { tight: true }); if (!segs) return align(feat, words);   /* a word shorter than its sounds can be: never a track with the word left out */
      for (const s of segs) out.push({ ...s, a: s.a + a, b: s.b + a }); from = b; }
    else from = feat.n;
    i = k + 1; }
  if (from < feat.n) out.push({ code: 'X', kind: 'x', a: from, b: feat.n });
  return out.sort((x, y) => x.a - y.a);
}
const slice = (f, a, b) => ({ n: b - a, e: f.e.subarray(a, b), h: f.h.subarray(a, b) });
export function trackFor(file, text, anchors = null) {
  const feat = features(decode(file)), words = soundsOf(text); if (!words.length) return 'X0';
  const segs = anchors && anchors.length ? alignAnchored(feat, words, anchors) : align(feat, words); if (!segs) return null;
  return toTrack(segs, feat.n);
}

/* ---- the recorded character lines of a game: [{ file, text }] ---- */
export function linesOf(game) {
  const dir = `games/${game}/site/voices`, out = new Map(), add = (file, text) => { file = file.split('/').pop(); if (fs.existsSync(`${dir}/${file}`) && !out.has(file)) out.set(file, text); };
  if (fs.existsSync(`${dir}/index.json`)) for (const [k, f] of Object.entries(JSON.parse(fs.readFileSync(`${dir}/index.json`, 'utf8')))) { const i = k.indexOf('|'); if (i > 0) add(f, k.slice(i + 1)); }
  /* a game's own lists in its source: "words": "voices/clip.mp3", and { text: "words", voice: "voices/clip.mp3" } */
  const src = `games/${game}/src`; if (fs.existsSync(src)) for (const f of fs.readdirSync(src)) { if (!f.endsWith('.js')) continue; const s = fs.readFileSync(`${src}/${f}`, 'utf8');
    for (const m of s.matchAll(/"((?:[^"\\]|\\.){3,300})"\s*:\s*"(voices\/[\w.-]+\.mp3)"/g)) add(m[2], JSON.parse('"' + m[1] + '"'));
    for (const m of s.matchAll(/text:\s*(["'`])((?:(?!\1)[^\\]|\\.){2,300})\1\s*,\s*(?:[\w$]+:\s*[^,{}]{0,80},\s*){0,3}voice:\s*["'`](voices\/[\w.-]+\.mp3)["'`]/g)) add(m[3], m[2].replace(/\\(.)/g, '$1')); }
  return [...out].map(([file, text]) => ({ file, text }));
}
export const stamp = (file, text) => crypto.createHash('sha1').update(fs.readFileSync(file)).update('\n' + text).digest('hex').slice(0, 10);

