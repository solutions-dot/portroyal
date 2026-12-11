/* press-camera flashes (engine/camflash.js): never more than three pops a second, and a burst that asks for too many is trimmed, not squeezed */
import test from 'node:test';
import assert from 'node:assert/strict';
import { planFlashes, MAX_PER_SECOND } from '../engine/camflash.js';

test('a burst never goes above the flash-rate limit', () => {
  for (let trial = 0; trial < 200; trial++) {
    const ts = planFlashes(40, 4000, Math.random);
    for (let i = 1; i < ts.length; i++) assert.ok(ts[i] - ts[i - 1] >= 1000 / MAX_PER_SECOND - 2, `pops ${ts[i - 1]} and ${ts[i]} are too close`);
    for (let w = 0; w < 4000; w += 1000) assert.ok(ts.filter((t) => t >= w && t < w + 1000).length <= MAX_PER_SECOND, 'more than three in one second');
  }
});

test('a short burst gives the pops it was asked for, all inside its time', () => {
  const ts = planFlashes(4, 6000, () => 0.5);
  assert.equal(ts.length, 4); assert.ok(ts.every((t) => t >= 0 && t <= 6000));
  assert.deepEqual(planFlashes(0, 3000), []);
});

test('with no page it does nothing and does not throw', async () => {
  const { createFlashes } = await import('../engine/camflash.js');
  const F = createFlashes(); F.burst({ n: 5, ms: 1000 }); F.stop();
});
