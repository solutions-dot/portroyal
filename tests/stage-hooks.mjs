/* A game's stage hooks (ON[stage] = ...) are assigned once each: a second assignment silently replaces the first. Bog Walk's ON[10] was written twice
   (29 November 2026), and Rudy never waved while the goal said he was waving. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

test('no game assigns the same stage hook twice', () => {
  for (const g of readdirSync('games').filter((d) => existsSync(`games/${d}/src`))) {
    for (const f of readdirSync(`games/${g}/src`).filter((x) => x.endsWith('.js'))) {
      const seen = new Map(), twice = [];
      readFileSync(`games/${g}/src/${f}`, 'utf8').split('\n').forEach((line, i) => { for (const m of line.matchAll(/(?:^|[;{\s])ON\[([\d.]+)\]\s*=(?!=)/g)) { if (seen.has(m[1])) twice.push(`ON[${m[1]}] at lines ${seen.get(m[1])} and ${i + 1}`); else seen.set(m[1], i + 1); } });
      assert.deepEqual(twice, [], `games/${g}/src/${f}: put both into one hook`);
    }
  }
});
