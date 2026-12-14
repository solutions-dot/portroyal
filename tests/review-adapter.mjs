/* The checks adapter is the one way review tools and ?test=all reach into a game (engine/checks.js wireChecks, docs/TESTING.md section 7;
   owner, 12 December 2026: "It needs to be standardized"). What is tested: standSpot puts the player in front of a person and never in a wall or
   on someone; the template and every game listed as wired hand out window.__adapter; and no game wired that way also keeps a handle of its own for
   review scripts. The games not yet wired are listed in NOT_YET: the list may only shrink. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { standSpot } from '../engine/placement.js';

const NOT_YET = ['bog-walk', 'independence'];

test('standSpot: in front of the person, clear of walls and other people', () => {
  const n = { x: 0, z: 0, ry: 0 }, open = () => false;
  const [x, z] = standSpot(n, open); assert.ok(Math.abs(x) < 1e-9 && Math.abs(z - 1.3) < 1e-9);   /* straight in front (+z for ry 0), 1.3 m */
  const wallInFront = (x, z) => z > 0.5;   /* a wall fills everything in front */
  const s = standSpot(n, wallInFront); assert.ok(s && s[1] <= 0.5);
  const other = { x: 0, z: 1.3 }, t = standSpot(n, open, [other]); assert.ok(Math.hypot(t[0] - other.x, t[1] - other.z) >= 0.7);
  assert.equal(standSpot(n, () => true), null);
});

test('every game hands out the shared checks adapter (window.__adapter)', () => {
  const src = (g) => { const d = `games/${g}/src`; return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.js')).map((f) => readFileSync(`${d}/${f}`, 'utf8')).join('\n') : ''; };
  const games = readdirSync('games').filter((g) => existsSync(`games/${g}/src/main.js`));
  const wired = (s) => /wireChecks\(/.test(s) || /window\.__adapter\s*=/.test(s);
  assert.ok(/wireChecks\(/.test(src('_template')) && /next:/.test(src('_template')), 'games/_template wires the adapter with next()');
  for (const g of games) {
    if (NOT_YET.includes(g)) { assert.ok(!wired(src(g)), `${g} now wires the adapter: take it off NOT_YET in tests/review-adapter.mjs`); continue; }
    assert.ok(wired(src(g)), `${g} does not hand out the checks adapter (engine/checks.js wireChecks)`);
    /* the hook the review tools drive (tools/review/story-shots.mjs): every wired game also says what the story asks next (owner, 14 December 2026:
       Port Royal had its own autoplayer and no hook, "it needs one as standard like the others") */
    assert.ok(/storyNext\(|\bnext:\s*(\(|async)|\.next\s*=\s*(\(|async)/.test(src(g)), `${g}: its checks adapter has no next() for the review tools (engine/checks.js wireChecks)`);
  }
  assert.ok(!/window\.__EV\b/.test(src('eventide')), 'Eventide drives its review tools through the shared adapter, not a handle of its own');
});

test('every game built on the shared step tables gives review tools next() and busy() through engine/story-next.js', () => {
  const games = readdirSync('games').filter((g) => existsSync(`games/${g}/src/dev.js`));
  let n = 0;
  for (const g of games) {
    const s = readFileSync(`games/${g}/src/dev.js`, 'utf8');
    if (!/needList\((row|step)\)\.find/.test(s)) continue;   /* the step-table autoplayer */
    n++; assert.ok(/storyNext\(A, STEPS\)/.test(s), `${g}: add Object.assign(A.checkAdapter, storyNext(A, STEPS)) in dev.js (engine/story-next.js)`);
  }
  assert.ok(n >= 14, 'the step-table games are found');
});

test('useSpot stands you back from a thing, toward where you came from, never in a wall', async () => {
  const { useSpot } = await import('../engine/placement.js');
  const [x, z] = useSpot({ x: 0, z: 0, r: 1.3 }, { x: 0, z: 5 });
  assert.ok(Math.abs(x) < 1e-9 && z > 0.6 && z < 1.3, 'back from it, on the side you came from');
  const s = useSpot({ x: 0, z: 0, r: 1.3 }, { x: 0, z: 5 }, (px, pz) => pz > 0);
  assert.ok(s[1] <= 0, 'round to a free side when the near side is a wall');
});
