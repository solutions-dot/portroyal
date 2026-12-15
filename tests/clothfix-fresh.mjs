/* The per-body cloth lists fit the bodies they were made for (15 December 2026). engine/clothfix-hide.json, clothfix-teeth.json and
   clothfix-bodies.json hide or move points by their number in one piece of a packed body. A rebuilt body numbers its points afresh, so its old list
   hides the wrong faces: Garvey's and the delegate's trousers tore open when they walked after their rebuild for the lapel fix. Each listed piece's
   print (tools/review/clothfix-prints.mjs, engine/clothfix-prints.json) must match the piece in every game that has the body. When a body is
   rebuilt, take its lists out or make them again (tools/review/cloth-teeth.mjs, cloth-hide.mjs), look at it (rule 15), then
   node tools/review/clothfix-prints.mjs --record <id>. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { stale } from '../tools/review/clothfix-prints.mjs';

test('every per-body cloth list fits the body it was made for', async () => {
  const bad = await stale();
  assert.deepEqual(bad, [], 'cloth lists made for an older build of the body (see tests/clothfix-fresh.mjs):\n' + bad.join('\n'));
});
