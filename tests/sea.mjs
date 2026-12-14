import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, MeshStandardMaterial } from 'three';
import { createSea } from '../engine/sea.js';
import { rigSail } from '../engine/cloth-wind.js';

test('a mooring stays centred and wave motion is repeatable even after a long voyage', () => {
  const doc = globalThis.document;
  const ctx = { createImageData: (w, h) => ({data: new Uint8ClampedArray(w*h*4)}), putImageData() {} };
  globalThis.document = { createElement: () => ({getContext: () => ctx}) };
  try {
    for (const phone of [true, false]) {
      const sea = createSea(new Group(), { phone, y: -0.35 });
      const boat = new Group();
      boat.position.set(40, 0, -6);
      const pose = t => {
        sea.tick(t);
        sea.moor(boat, 5, 1.2, -0.18);
        assert.ok(Math.abs(boat.position.x - 40) < 0.05 && Math.abs(boat.position.z + 6) < 0.03);
        assert.ok(Math.abs(boat.position.y - sea.level + 0.18) < 0.16);
        return [boat.position.y, boat.rotation.x, boat.rotation.z];
      };
      const first = pose(1);
      assert.ok(pose(2).every((v,i) => v !== first[i]));
      pose(36000);
      assert.deepEqual(pose(1), first);
      sea.setLevel(0.2);
      assert.ok(Math.abs(pose(1)[0] - first[0] - 0.55) < 1e-6);
      const still = createSea(new Group(), { phone, reduced: true });
      still.tick(1); still.ride(boat, 5, 1.2);
      const rest = boat.quaternion.clone();
      still.tick(9); still.ride(boat, 5, 1.2);
      assert.ok(rest.equals(boat.quaternion));
    }
  } finally {
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
  }
});

test('square sail fills toward the bow while the perimeter stays fast', () => {
  const sail = rigSail(new MeshStandardMaterial(), [[-4,6,0],[4,6,0],[5,0,0],[-5,0,0]]);
  const p = sail.geometry.attributes.position;
  const before = p.array.slice();
  sail.userData.breathe(1.5);
  const centre = (p.count-1)/2;
  assert.ok(p.getZ(centre) < before[centre*3+2]);
  for (let i=0; i<p.count; i++) {
    if (!before[i*3+2]) assert.equal(p.getZ(i), 0);
    assert.equal(p.getX(i), before[i*3]);
  }
});
