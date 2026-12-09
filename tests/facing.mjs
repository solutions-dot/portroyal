import test from 'node:test';
import assert from 'node:assert/strict';
import { inFront } from '../engine/facing.js';
test('a thing in front of the player is offered, a thing behind is not (engine/facing.js)', () => {
  assert.equal(inFront(0, 0, 0, -1, 0, -3), true, 'straight ahead');
  assert.equal(inFront(0, 0, 0, -1, 0, 3), false, 'behind');
  assert.equal(inFront(0, 0, 0, -1, 2, -2), true, 'ahead and to the side, inside 60 degrees');
  assert.equal(inFront(0, 0, 0, -1, 3, 0.2), false, 'beside and behind');
  assert.equal(inFront(0, 0, 0, -1, 0, 0.6), true, 'standing right beside it counts whichever way you face');
  assert.equal(inFront(0, 0, 0, 0, 0, 3), true, 'no facing given: never hide a button');
});
