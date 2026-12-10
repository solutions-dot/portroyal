/* Lists the shared sound-effects kit, so a new game can check what is already there before it asks for anything new
   (docs/AUDIO.md, "Starting a new game: the sound check"; CLAUDE.md rule 24).
     node tools/audio/sfx-list.mjs              every sound: name, loop or one-shot, variants, seconds
     node tools/audio/sfx-list.mjs fire wind    only names that contain one of these words
     node tools/audio/sfx-list.mjs --cues       the film cue words sfxCue() understands (put them in a film's `sounds` list)
   Nothing is written. Rebuild the kit with tools/audio/make-sfx.mjs after changing tools/audio/sfx-kit.json. */
import { readFileSync } from 'node:fs';
const kit = JSON.parse(readFileSync('shared/sfx/sfx.json', 'utf8'));
const args = process.argv.slice(2);
if (args.includes('--cues')) {
  const src = readFileSync('engine/sfx.js', 'utf8').split('export function sfxCue')[1] || '';
  const cues = [...src.matchAll(/case '([a-z]+)':\s*([^\n]*)/g)].map(m => [m[1], [...new Set([...m[2].matchAll(/'([a-z_]+)'/g)].map(x => x[1]).filter(n => kit.names[n]))]]);
  for (const [c, names] of cues) console.log(c.padEnd(11), names.join(', ') || '(played by the game itself)');
  process.exit(0);
}
const words = args.filter(a => !a.startsWith('--')).map(a => a.toLowerCase());
const rows = Object.entries(kit.names).filter(([n]) => !words.length || words.some(w => n.includes(w))).sort(([a], [b]) => a.localeCompare(b));
for (const [n, o] of rows) console.log(n.padEnd(18), (o.loop ? 'loop' : 'once').padEnd(5), String(o.v.length).padStart(2), 'x', o.v.map(v => v[1].toFixed(1)).join(' ').slice(0, 40), 's');
console.log(`\n${rows.length} of ${Object.keys(kit.names).length} sounds, ${kit.length.toFixed(0)} s in all. Nothing matching? It is missing: write it in the game's sound sheet (docs/games/_sounds-template.md).`);
