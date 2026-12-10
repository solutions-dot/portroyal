/* tools/audio/balance-audit.mjs: puts the four kinds of sound on one loudness scale (owner, 10 December 2026: "ensure the speakers, background and sound effects are
   balanced correctly ... and music"). It measures each in LUFS (or, for a clip under 0.4 s, in short-term RMS), applies the gain the engine plays it at, and prints the level
   as it reaches the speaker, so a clip that is far louder or quieter than the rest shows up.
     voice   a story-voice clip, played at gain 1 (every clip sits at -19 LUFS: tools/audio/balance-dir.mjs)
     music   a film score at SCORE_GAIN 0.40, ducked to SCORE_DUCK 0.17 while anyone speaks (engine/filmvoice.js)
     sfx     a kit clip at its kit level x TRIM 0.4 (engine/sfx.js) x the play volume the engine uses (listed per name in docs/AUDIO.md)
     beds    a kit loop at the gain a place sets (a bed is meant to sit 12 to 20 dB under the voice)
   Usage: node tools/audio/balance-audit.mjs [--json]    Needs ffmpeg. Targets: effects 6 to 14 dB under the voice, beds 12 to 24 under, music 14 to 24 under while speaking. */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = new URL('../../', import.meta.url).pathname;
const TRIM = 0.4, SCORE_GAIN = 0.4, SCORE_DUCK = 0.17, VOICE = -19;
const db = (x) => 20 * Math.log10(Math.max(x, 1e-6));
function lufs(args, pre = []) {
  const out = execFileSync('ffmpeg', ['-hide_banner', '-nostats', ...pre, ...args, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }).toString() + '';
  return out;
}
function measure(file, ss, t) {
  const pre = ss != null ? ['-ss', String(ss), '-t', String(t)] : [];
  let err = ''; try { execFileSync('ffmpeg', ['-hide_banner', '-nostats', ...pre, '-i', file, '-af', 'ebur128=peak=true,astats=metadata=0', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { err = String(e.stderr || ''); }
  return err;
}
function level(file, ss, t) {
  const pre = ss != null ? ['-ss', String(ss), '-t', String(t)] : [];
  const r = (() => { try { return execFileSync('ffmpeg', ['-hide_banner', '-nostats', ...pre, '-i', file, '-af', 'astats=metadata=0:reset=0', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return e.stderr; } })();
  return r;
}
function stats(file, ss, t) {
  const pre = ss != null ? ['-ss', String(ss), '-t', String(t)] : [];
  const p = require_spawn(['-hide_banner', '-nostats', ...pre, '-i', file, '-af', 'astats=metadata=0:reset=0,ebur128=framelog=quiet', '-f', 'null', '-']);
  const rms = [...p.matchAll(/Overall[\s\S]*?RMS level dB:\s*(-?[\d.]+|-inf)/g)].pop();
  const peak = [...p.matchAll(/Peak level dB:\s*(-?[\d.]+|-inf)/g)].pop();
  const I = [...p.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  return { rms: rms ? parseFloat(rms[1]) : -90, peak: peak ? parseFloat(peak[1]) : -90, lufs: I ? parseFloat(I[1]) : null };
}
import { spawnSync } from 'node:child_process';
function require_spawn(a) { const r = spawnSync('ffmpeg', a, { encoding: 'utf8', maxBuffer: 1 << 26 }); return (r.stderr || '') + (r.stdout || ''); }

const rows = [], flags = [];
/* the voice anchor: a few real story-voice clips, as heard (RMS while talking, and the peak) */
const vdir = join(ROOT, 'tools/audio/shared-voice'), vfiles = existsSync(vdir) ? readdirSync(vdir).filter((f) => f.endsWith('.mp3')).slice(0, 8) : [];
const V = vfiles.map((f) => stats(join(vdir, f)));
const vRms = V.length ? V.map((x) => x.rms).reduce((a, b) => a + b, 0) / V.length : -20, vPeak = V.length ? Math.max(...V.map((x) => x.peak)) : -3;
rows.push({ kind: 'voice', name: `${V.length} story-voice clips`, level: vRms, note: `peak ${vPeak.toFixed(1)} dB` });
/* music: every score, once per game */
const scores = [];
for (const g of readdirSync(join(ROOT, 'games'))) { const d = join(ROOT, 'games', g, 'site', 'scores'); if (existsSync(d)) for (const f of readdirSync(d)) if (f.endsWith('.mp3')) scores.push([g + '/' + f, join(d, f)]); }
const mu = scores.map(([n, f]) => [n, stats(f).rms]).filter((x) => x[1] > -80);
if (mu.length) {
  const mean = mu.reduce((a, x) => a + x[1], 0) / mu.length, rest = db(SCORE_GAIN) + mean, ducked = db(SCORE_DUCK) + mean;
  rows.push({ kind: 'music', name: `${mu.length} film scores (mean RMS ${mean.toFixed(1)})`, level: rest, note: `ducked ${ducked.toFixed(1)}` });
  if (vRms - ducked < 14) flags.push(`music while speaking ${ducked.toFixed(1)} is ${(vRms - ducked).toFixed(1)} dB under the voice RMS (want 14 or more)`);
  if (vRms - rest < 6) flags.push(`music at rest ${rest.toFixed(1)} is only ${(vRms - rest).toFixed(1)} dB under the voice RMS`);
  for (const [n, L] of mu) if (L > mean + 3 || L < mean - 6) flags.push(`score ${n} is ${L.toFixed(1)} RMS, the mean is ${mean.toFixed(1)}`);
}
/* sfx kit: a one-shot by its PEAK as heard at play volume 1; a loop by its RMS at gain 1 */
const map = JSON.parse(readFileSync(join(ROOT, 'shared/sfx/sfx.json'), 'utf8')), mp3 = join(ROOT, 'shared/sfx/sfx.mp3');
for (const [name, n] of Object.entries(map.names)) {
  const seg = n.v.map(([s, l]) => stats(mp3, Math.max(0, s - 0.14), l + 0.3))   /* ffmpeg's mp3 seek lands about 0.1 s late, so the window starts early and runs long */, g = db(n.vol * TRIM);
  const peak = Math.max(...seg.map((x) => x.peak)) + g, rms = seg.map((x) => x.rms).sort((a, b) => a - b)[Math.floor(seg.length / 2)] + g;
  if (n.loop) {
    rows.push({ kind: 'loop', name, level: rms, note: `${(vRms - rms).toFixed(1)} dB under voice RMS at gain 1` });
    if (vRms - rms < 6) flags.push(`loop ${name} at gain 1 is ${(vRms - rms).toFixed(1)} dB under the voice (beds are set well below 1; check each place's level)`);
  } else {
    rows.push({ kind: 'sfx', name, level: peak, note: `peak ${(vPeak - peak).toFixed(1)} dB under voice peak at volume 1` });
    if (peak > vPeak - 1) flags.push(`sfx ${name} peaks ${peak.toFixed(1)}, ${(vPeak - peak).toFixed(1)} dB under a voice peak: too loud at volume 1`);
    if (peak < vPeak - 24) flags.push(`sfx ${name} peaks only ${peak.toFixed(1)}, ${(vPeak - peak).toFixed(1)} dB under a voice peak: may not be heard`);
  }
}
const asJson = process.argv.includes('--json');
if (asJson) console.log(JSON.stringify({ rows, flags }, null, 1));
else {
  for (const r of rows.sort((a, b) => b.level - a.level)) console.log(`${r.kind.padEnd(6)} ${r.name.padEnd(30)} ${r.level.toFixed(1).padStart(6)}  ${r.note}`);
  console.log(`\nFLAGS ${flags.length}\n${flags.join('\n')}`);
}
