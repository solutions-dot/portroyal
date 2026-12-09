/* clips (CAST_MOTION.md, section 5): a game plays only the clips it ships, and nobody grows a talk rotation of their own.
   A static check over every game's source and anim-clips.json: no browser. Known faults are listed below so the test passes today; each list can only
   shrink (a fixed entry must be removed, a new fault fails the test). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { GESTURES } from '../engine/gesture.js';
import { STANDING, isSeated } from '../engine/anim.js';
import { CLIPS as MOCAP } from '../engine/profile.js';

const games = readdirSync('games').filter((d) => !d.startsWith('_') && existsSync(`games/${d}/anim-clips.json`));
const library = [...Object.keys(JSON.parse(readFileSync('tools/anims/clips.json', 'utf8'))), ...Object.keys(MOCAP)];   /* the captured Mc clips are made by tools/anims/mocap, not listed in clips.json */
const shipped = (g) => { const j = JSON.parse(readFileSync(`games/${g}/anim-clips.json`, 'utf8')); return new Set(Array.isArray(j) ? j : [...(j.start || []), ...(j.later || [])]); };   /* a list, or { start, later } (tools/build.mjs) */
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : e.name.endsWith('.js') ? [`${dir}/${e.name}`] : []));

/* Known faults, 28 November 2026. Fix the game, then delete the entry. */
const NAMED_NOT_SHIPPED = {};   /* none now. Kendal's Carry and CarryIdle were dead references (the road navvies' starting poses and an unused crate-load branch); removed 28 November 2026 */
const OWN_TALK_ROTATION = [];   /* TALKS[talkN++ % 3] in the game's own code: to be replaced by the engine's gesture chooser (rule 10) */

/* clip names a game's player-facing source asks for. dev.js and the ?test= pose lists are test code, not play. */
function named(g) {
  const re = new RegExp('[\'"`](' + [...library].sort((a, b) => b.length - a.length).join('|') + ')[\'"`]', 'g'), out = new Set();
  for (const f of files(`games/${g}/src`)) {
    if (/(^|\/)dev\.js$/.test(f)) continue;
    for (const line of readFileSync(f, 'utf8').split('\n')) { if (/POSES/.test(line)) continue; for (const m of line.matchAll(re)) out.add(m[1]); }
  }
  return out;
}

test('every clip a game ships is in the library', () => {
  for (const g of games) for (const c of shipped(g)) assert.ok(library.includes(c), `${g}: anim-clips.json lists ${c}, which is not in tools/anims/clips.json`);
});

test('a clip a game names is a clip it ships (or the person silently stands on the Idle)', () => {
  for (const g of games) {
    const s = shipped(g), missing = [...named(g)].filter((c) => !s.has(c)).sort(), known = NAMED_NOT_SHIPPED[g] || [];
    assert.deepEqual(missing, [...known].sort(), `${g}: clips named in its source but not in anim-clips.json (${missing.join(', ') || 'none'}). Ship them, or list them as a known fault in tests/clips.mjs`);
  }
});

test('no game grows its own talk rotation (the engine chooses gestures)', () => {
  const have = games.filter((g) => files(`games/${g}/src`).some((f) => /talkN\+\+|\bTALKS\[/.test(readFileSync(f, 'utf8')))).sort();
  assert.deepEqual(have, [...OWN_TALK_ROTATION].sort(), 'games with their own talk rotation changed: a new one is not allowed (rule 10); a game that dropped it must come off the list in tests/clips.mjs');
});

/* a standing clip the gesture chooser can pick must have the standing fix in engine/anim.js (STANDING: straight legs, level stance; many ActionForge clips
   stand wide with bent knees) before a game ships it: rule 12, and docs/CAST_MOTION.md section 3. */
const NOT_LEVELLED = {};   /* none: Morant Bay's NervousLook got the standing fix on 28 November 2026 */
test('every standing gesture clip a game ships has the standing fix in engine/anim.js', () => {
  const table = new Set(Object.values(GESTURES).flatMap((g) => [...g.speak, ...g.listen]));
  for (const g of games) {
    const bad = [...shipped(g)].filter((c) => table.has(c) && !isSeated(c) && !STANDING.test(c)).sort();
    assert.deepEqual(bad, (NOT_LEVELLED[g] || []).slice().sort(), `${g}: ships ${bad.join(', ')} without the standing fix: add it to STANDING in engine/anim.js, measure with tools/review/posture-probe.mjs and check every person who plays it (rule 15)`);
  }
});

/* 7 December 2026: anims_later.js was written under the key "anims", so the game never found it and the later chapters played without their clips, silently
   (a missing clip is skipped). A built anims_later.js must register as "anims_later", and only for a game whose anim-clips.json has a "later" list. */
test('a later-clips file registers under its own name', () => {
  for (const g of games) { const f = `games/${g}/site/models/anims_later.js`; if (!existsSync(f)) continue;
    assert.match(readFileSync(f, 'utf8').slice(0, 80), /\["anims_later"\]=/, `${g}: anims_later.js must register as window.__models["anims_later"] (tools/anim_subset.mjs name)`); }
});
