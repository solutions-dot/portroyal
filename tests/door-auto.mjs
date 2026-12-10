/* autoDoor (engine/door.js, 10 December 2026): a door opens when someone comes to it, never opens or shuts through a person, and stays shut where a prop is in the swing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeDoor, autoDoor } from '../engine/door.js';

function rig() { const door = makeDoor({ w: 1.8, h: 2.1, leaves: 2, kind: 'flush' }); const root = new THREE.Group(); door.rotation.y = Math.PI; door.position.set(0, 0, 7.7); root.add(door); root.updateMatrixWorld(true); return door; }
const run = (door, actors, opts, n = 120) => { let r; for (let i = 0; i < n; i++) r = autoDoor(door, 1 / 30, actors, opts); return r; };
const swung = (door) => Math.max(...door.children.filter((c) => c.userData.side).map((c) => Math.abs(c.rotation.y)));

test('autoDoor opens for someone at the door and shuts when they leave', () => {
  const d = rig();
  run(d, [{ x: 0, z: 3 }]); assert.ok(swung(d) < 0.02, 'far away: shut');
  run(d, [{ x: 0, z: 6.5 }]); assert.ok(swung(d) > 1.4, 'near the doorway on the room side: open');
  run(d, [{ x: 0, z: 2 }]); assert.ok(swung(d) < 0.02, 'gone: shut again');
});
test('autoDoor never swings through a person and never shuts on one', () => {
  const d = rig();
  run(d, [{ x: 0, z: 7.9 }, { x: 0, z: 6.9 }]); assert.ok(swung(d) < 0.02, 'someone stands where the leaf sweeps: it waits');
  const e = rig(); run(e, [{ x: 0, z: 6.5 }]); assert.ok(swung(e) > 1.4);
  run(e, [{ x: 0, z: 8.1 }]); assert.ok(swung(e) > 1.4, 'a person in the sweep: it stays open, not shut on them');
  run(e, [{ x: 0, z: 2 }]); assert.ok(swung(e) < 0.02, 'once they have gone it shuts');
});
test('autoDoor stays shut where a prop is in the swing', () => {
  const d = rig();
  run(d, [{ x: 0, z: 6.5 }], { blocked: (x, z) => z > 8.0 && z < 8.6 && Math.abs(x) < 1 }); assert.ok(swung(d) < 0.02, 'a crate in the path: shut');
});
