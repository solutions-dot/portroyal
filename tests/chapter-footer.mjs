/* Shared chapter menu regression. This is a source contract, not a substitute for mobile screenshots. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

test('all ten games expose the same three chapter footer actions in order', () => {
  const games = readdirSync('games').filter(g => !g.startsWith('_') && existsSync('games/' + g + '/site/index.html')).sort();
  assert.ok(games.length >= 24, 'expected at least twenty-four playable games, found ' + games.length);   /* a minimum, so adding a game never edits this line (Kemp's Hill made 24, 9 December 2026) */
  const expected = [['chteacher', 'Unlock All'], ['chreset', 'Restart'], ['chcred', 'Credits']];
  for (const game of games) {
    const html = readFileSync('games/' + game + '/site/index.html', 'utf8');
    const actions = [...html.matchAll(/<button\s+id="(chteacher|chcred|chreset)"[^>]*>([^<]*)<\/button\s*>/g)]
      .map(m => [m[1], m[2].trim()]);
    assert.deepEqual(actions, expected, game + ': chapter action IDs, names and order differ');
    assert.match(html, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/,
      game + ': missing three-column grid for mobile controls');
    assert.ok(html.includes('id="chapters"'), game + ': chapter panel missing');
    assert.match(html, /href="chapters.css"/, game + ': shared chapter surface missing');
  }
});
