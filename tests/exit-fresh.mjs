/* Exit from the end screen starts the story afresh next time (owner, 14 December 2026: "If they exit on that screen.. start the game over and show
   start on the main game card"). engine/exit.js wipes the save named by addExit's key when Exit is pressed on the end screen (the shared end
   screen of engine/recap.js, or the game's own ended()), so the title says Start. This checks every game names its save key. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

test('every game tells Exit its save key, so leaving from the end screen starts afresh', () => {
  const games = readdirSync('games').filter((g) => !g.startsWith('_') && existsSync(`games/${g}/src/main.js`));
  assert.ok(games.length >= 20, 'the games are found');
  for (const g of games) {
    const src = readdirSync(`games/${g}/src`).filter((f) => f.endsWith('.js')).map((f) => readFileSync(`games/${g}/src/${f}`, 'utf8')).join('\n');
    const call = src.match(/addExit\(\{[^}]*\}\)/);
    assert.ok(call, `${g}: no addExit call`);
    assert.ok(/\bkey:/.test(call[0]), `${g}: addExit has no key, so Exit on the end screen would keep the old save (engine/exit.js)`);
    assert.ok(/addRecap\(/.test(src), `${g}: no shared end screen (engine/recap.js addRecap): every game ends on the same screen`);
  }
});

test('atEnd is false with no page', async () => {
  const { atEnd } = await import('../engine/exit.js');
  assert.equal(atEnd(), false);
});
