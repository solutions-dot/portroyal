import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIDE_FILL, GUIDE_EDGE } from '../engine/guide.js';
/* The guide arrow's gold fill and dark edge (engine/guide.js): on every ground a game uses, at least one of the two must stand out
   (owner, 6 December 2026: the gold arrow was lost on pale sand). WCAG contrast ratio, 3:1 being the bar for a mark that is not text. */
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const GROUNDS = {
  'pale sand (Selassie yard)': [214, 190, 140], 'dry dirt': [171, 140, 94], 'pale concrete': [182, 176, 160], 'light stone street': [200, 195, 180],
  'green grass': [66, 104, 48], 'dark road': [60, 60, 58], 'wet cobbles': [90, 86, 80], 'planks (Port Royal wharf)': [150, 118, 82],
  'shallow water': [60, 150, 150], 'night yard': [24, 30, 36], 'white sand beach': [236, 224, 190], 'whitewashed floor': [235, 230, 215],
};
test('the guide arrow reads on every ground: its gold or its dark edge has 3:1 contrast', () => {
  for (const [name, g] of Object.entries(GROUNDS)) {
    const best = Math.max(ratio(GUIDE_FILL, g), ratio(GUIDE_EDGE, g));
    assert.ok(best >= 3, `${name}: best contrast ${best.toFixed(2)} is under 3`);
  }
});
test('the gold and its edge contrast with each other, so the mark has a shape', () => {
  assert.ok(ratio(GUIDE_FILL, GUIDE_EDGE) >= 7, 'fill and edge are too alike');
});
