/* The command that makes a game's lip tracks: see tools/audio/liptrack.mjs for how, and for the options. */
import fs from 'node:fs';
import { linesOf, trackFor, stamp } from './liptrack.mjs';
import { spawnSync } from 'node:child_process';
/* word times from Vosk (a free, offline speech recogniser) when it is set up: VOSK_PYTHON (a Python with the vosk package) and VOSK_MODEL (its English model
   folder), see docs/AUDIO.md. Without them the tracks are made from the clip alone. */
const VP = process.env.VOSK_PYTHON, VM = process.env.VOSK_MODEL;
function anchorsFor(items) { if (!VP || !VM || !items.length) return {}; const r = spawnSync(VP, ['tools/audio/vosk_words.py', VM], { input: JSON.stringify(items), maxBuffer: 256e6, encoding: 'utf8' }); if (r.error || r.status !== 0) { console.log('vosk failed, the tracks are made from the clips alone: ' + (r.error ? r.error.message : String(r.stderr).slice(-300))); return {}; } try { return JSON.parse(r.stdout); } catch (e) { console.log('vosk gave no word times: ' + e.message); return {}; } }
  const A = process.argv.slice(2), opt = (k) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
  const games = A.includes('--every') ? fs.readdirSync('games').filter((g) => !g.startsWith('_') && fs.existsSync(`games/${g}/site/voices`)) : A.filter((a, i) => !a.startsWith('--') && A[i - 1] !== '--only').slice(0, 1);
  if (!games.length) { console.error('say which game: node tools/audio/lipsync.mjs <game>'); process.exit(1); }
  let bad = 0;
  for (const game of games) { const dir = `games/${game}/site/voices`, lines = linesOf(game), out = `${dir}/lips.json`, memo = `games/${game}/lips-made.json`;
    const have = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {}, made = fs.existsSync(memo) ? JSON.parse(fs.readFileSync(memo, 'utf8')) : {};
    if (A.includes('--check')) { const missing = lines.filter((l) => !have[l.file]), gone = Object.keys(have).filter((f) => !fs.existsSync(`${dir}/${f}`)), stale = lines.filter((l) => have[l.file] && made[l.file] && made[l.file] !== stamp(`${dir}/${l.file}`, l.text));
      for (const l of missing) console.log(`${game}: no lip track for ${l.file} ("${l.text.slice(0, 50)}")`); for (const f of gone) console.log(`${game}: a lip track for ${f}, which is not there`); for (const l of stale) console.log(`${game}: the lip track of ${l.file} is older than its clip or words`);
      bad += missing.length + gone.length + stale.length; console.log(`${game}: ${lines.length} recorded lines, ${lines.length - missing.length} with a lip track`); continue; }
    if (!lines.length) { console.log(`${game}: no recorded character lines`); continue; }
    const only = opt('--only') ? new Set(opt('--only').split(',')) : null, tracks = {}, stamps = {}; let fresh = 0, failed = 0;
    const todo = lines.filter((l) => A.includes('--all') || !have[l.file] || made[l.file] !== stamp(`${dir}/${l.file}`, l.text) || (only && only.has(l.file))).filter((l) => !only || only.has(l.file));
    const anchors = anchorsFor(todo.map((l) => ({ file: `${dir}/${l.file}`, text: l.text })));
    for (const l of lines) { const f = `${dir}/${l.file}`, st = stamp(f, l.text);
      if (!A.includes('--all') && have[l.file] && made[l.file] === st && !(only && only.has(l.file))) { tracks[l.file] = have[l.file]; stamps[l.file] = st; continue; }
      if (only && !only.has(l.file)) { if (have[l.file]) { tracks[l.file] = have[l.file]; stamps[l.file] = made[l.file]; } continue; }
      let tr = null; try { tr = trackFor(f, l.text, anchors[f]); } catch (err) { console.log(`${game}: ${l.file}: ${err.message}`); }
      if (!tr) { failed++; console.log(`${game}: ${l.file}: the words do not fit the clip ("${l.text.slice(0, 60)}"): left without a track, the mouth will follow the loudness`); continue; }
      tracks[l.file] = tr; stamps[l.file] = st; fresh++; if (A.includes('--show')) console.log(`${l.file}  ${l.text}\n   ${tr}`); }
    const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
    fs.writeFileSync(out, JSON.stringify(sorted(tracks)).replace(/","/g, '",\n"') + '\n'); fs.writeFileSync(memo, JSON.stringify(sorted(stamps)).replace(/","/g, '",\n"') + '\n');
    console.log(`${game}: ${Object.keys(tracks).length} lip tracks (${fresh} made now${failed ? ', ' + failed + ' could not be made' : ''}), ${(fs.statSync(out).size / 1024).toFixed(0)} KB`); bad += failed; }
  process.exit(bad && A.includes('--check') ? 1 : 0);
