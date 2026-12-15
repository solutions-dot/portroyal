/* Lapels keep their thickness (15 December 2026: on the suited bodies built since 23 November the lapel's underside was pressed against its front face by
   the collar, and showed as pale flaps there). tools/review/lapel-thickness.mjs measures each packed body that has a Lapels piece. A body passes with
   no more than 10% of the lapel under 2.5 mm thick (the elders built before the fault: 8%; rebuilt with the fix: 1%) and the underside in front on no
   more than 0.5% of it. WAITING lists the bodies built with the old step that still need rebuilding and a full check (docs/TODO.md): take a name out
   once it is rebuilt, and never add one. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';
import { lapelThickness } from '../tools/review/lapel-thickness.mjs';

const WAITING = new Set(['aj_engineer', 'aj_first', 'aj_ross', 'delegate1920', 'garvey1914', 'garvey1916', 'hl_critic', 'man_suit', 'mb_bogle', 'mb_deacon',
  'mb_gordon', 'mb_townman', 'mb_vestryman', 'br_man33b', 'sangster1933', 'sangster1967', 'sg_clerk63', 'sg_dixon63', 'sg_marshal63', 'sg_mp63a', 'sg_mp63b',
  'sg_mp63c', 'wr_bman62', 'wr_conductor62', 'wr_sam48t', 'wr_tman48a', 'wr_tman48b', 'wr_tman48c']);
const COPY = /_(lo|crowd|phone|focus|light)$/;

test('every suited body keeps its lapels thick, apart from those waiting to be rebuilt', async () => {
  const bad = [], seen = new Set();
  for (const g of readdirSync('games')) {
    const dir = `games/${g}/site/models`; if (g.startsWith('_') || !existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      const id = f.replace(/\.js$/, ''); if (!f.endsWith('.js') || COPY.test(id) || id === 'anims') continue;
      const r = await lapelThickness(`${dir}/${f}`); if (!r || r.lines < 100) continue;
      seen.add(id); if (WAITING.has(id)) continue;
      if (r.thin > 0.10 || r.flipped > 0.005) bad.push(`${g}/${id}: ${(100 * r.thin).toFixed(1)}% under 2.5 mm, underside in front on ${(100 * r.flipped).toFixed(1)}%`);
    }
  }
  assert.deepEqual(bad, [], 'lapels pressed thin (rebuild with tools/people/outfit.py as it is now):\n' + bad.join('\n'));
  assert.ok(seen.has('rh_elder') && seen.has('wr_elder18'), 'the two rebuilt elders are measured');
  for (const id of WAITING) assert.ok(seen.has(id), `${id} is listed as waiting but no such suited body was found: take it out of WAITING`);
});
