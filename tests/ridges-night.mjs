/* Far hills at night (engine/ridges.js, toneBy). Xaymaca's headland glowed pale green under the eclipse moon (29 November 2026) because its
   place toned the far land once, with a fixed daylight. Far land takes its tone from the place's own light, and at night it is a dark
   shape with no colour of its own. No browser is needed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { makeRidges } from '../engine/ridges.js';

const mean = (R) => { let r = 0, g = 0, b = 0, n = 0; R.group.traverse((o) => { const c = o.geometry && o.geometry.attributes.color; if (!c) return; for (let i = 0; i < c.count; i++) { r += c.getX(i); g += c.getY(i); b += c.getZ(i); n++; } }); return [r / n, g / n, b / n]; };
const DAY = { top: 0x5ea2d0, hor: 0xe8e2c8, fog: [0xd2e0e0, 160, 1100] }, NIGHT = { top: 0x0d1626, hor: 0x2c3244, stars: 1, fog: [0x141a26, 60, 700] };

test('far hills: by day toneBy gives the same colours as tone at full light', () => {
  const a = makeRidges({ layers: [{ r: 330, base: 4, amp: 26, k: 0.3 }], seed: 3 }), b = makeRidges({ layers: [{ r: 330, base: 4, amp: 26, k: 0.3 }], seed: 3 });
  a.tone(0x3f6a3a, 0xcfd8d0, 1); b.toneBy(DAY, 0x3f6a3a, 0xcfd8d0);
  assert.deepEqual(mean(a), mean(b));
});

test('far hills: at night they are a dark shape with no green of their own', () => {
  const day = makeRidges({ layers: [{ r: 330, base: 4, amp: 26, k: 0.3 }], seed: 3 }), night = makeRidges({ layers: [{ r: 330, base: 4, amp: 26, k: 0.3 }], seed: 3 });
  day.toneBy(DAY, 0x3f6a3a, 0xcfd8d0); night.toneBy(NIGHT, 0x3f6a3a, 0xcfd8d0);
  const d = mean(day), n = mean(night), lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  assert.ok(lum(n) < lum(d) * 0.25, 'night hills are far darker than day hills: ' + lum(n).toFixed(3) + ' against ' + lum(d).toFixed(3));
  assert.ok(n[1] <= Math.max(n[0], n[2]) * 1.15, 'no green cast at night: ' + n.map((v) => v.toFixed(3)).join(' '));
});

test('far hills: no game tones its far land with a fixed daylight', () => {
  for (const g of readdirSync('games')) {
    const dir = 'games/' + g + '/src'; if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
      const src = readFileSync(dir + '/' + f, 'utf8');
      assert.doesNotMatch(src, /\.tone\([^()]*,\s*1\s*\)/, dir + '/' + f + ': tone(green, haze, 1) keeps daylight at night; use toneBy(Q.light, green, haze)');
    }
  }
});
