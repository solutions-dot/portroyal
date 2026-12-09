/* Every character line in every game has a recording (owner, 29 November 2026: "please fix those discrepancies.. we need a unified platform").
   One shared check, tools/audio/coverage.mjs, finds every spoken line the same way in all sixteen games (story talks, repeat lines, lines written
   across several source lines or with other fields before the words), so a new line without a clip fails here instead of leaving a still mouth.
   The player, lines the story tells, Nanny and lines a game marks silent are not counted. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { coverage } from '../tools/audio/coverage.mjs';

const games = fs.readdirSync('games').filter((g) => !g.startsWith('_') && fs.existsSync(`games/${g}/site/voices/index.json`));

/* Star Ariel's narration is recorded (9 December 2026) but its five characters are not: the owner has asked for the narrator first and will agree the cast
   (docs/games/star-ariel/HANDOFF.md, "Voices"). Remove it from this list when the character lines are recorded. */
const CHARACTERS_PENDING = ['star-ariel'];

for (const g of games.filter((x) => !CHARACTERS_PENDING.includes(x))) test(`${g}: every character line has a recording`, async () => {
  const r = await coverage(g);
  assert.ok(r.voiced > 0, `${g}: no character line was found at all, so the check cannot see this game's lines`);
  assert.deepEqual(r.missing.map((m) => `${m.who}: "${m.text}" (${m.where})`), [], `${g}: lines with no recording; record them (docs/AUDIO.md, "Talk-again lines")`);
});

test('every game plays its character lines through the one story voice', () => {
  for (const g of games) { const src = fs.readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(`games/${g}/src/${f}`, 'utf8')).join('\n');
    assert.match(src, /SV\.line\(/, `${g} does not call SV.line (engine/storyvoice.js)`);
    assert.doesNotMatch(src, /LINE_VOICES/, `${g} keeps its own line-to-clip table; use voices/index.json "who|words" instead`); }
});
