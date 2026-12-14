import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, PerspectiveCamera, Mesh, BoxGeometry, MeshStandardMaterial } from 'three';
import { createTalkCam } from '../engine/talk-cam.js';
import { composition, drawConversation } from '../engine/composition.js';
import { autoLook, createDwell } from '../engine/auto-look.js';
import { comeOver } from '../engine/return-talk.js';
import { goTo, tick } from '../engine/follow.js';

test('framing reserves more space when the panel grows', () => {
  for (const aspect of [390/844, 16/9, 844/390]) {
    const a = composition(1.5, .8, aspect, 66), b = composition(1.5, .5, aspect, 66);
    assert.ok(b.eyes < a.eyes && b.fov >= a.fov);
  }
});

test('close camera movement respects a wall and restores the play lens', () => {
  for (const wall of [false, true]) {
    const camera = new PerspectiveCamera(66, 16/9), scene = new Scene();
    camera.position.y = 1.5;
    if (wall) {
      const mesh = new Mesh(new BoxGeometry(5, 5, .1), new MeshStandardMaterial());
      mesh.position.z = .45; scene.add(mesh); scene.updateMatrixWorld();
    }
    const T = createTalkCam({ cameraOf: () => camera }), state = { yaw: 0, pitch: 0 };
    T.begin();
    for (let i = 0; i < 120; i++) {
      T.step(state, camera.position, { x: 0, y: 1.5, z: -.75 }, 1/60);
      drawConversation(camera, scene, () => {
        if (wall) assert.ok(camera.position.z < .21);
        else if (i === 119) assert.ok(camera.position.z > .8);
      });
      assert.equal(camera.position.z, 0); assert.equal(camera.fov, 66);
    }
    T.end();
    for (let i = 0; i < 100; i++) {
      T.eye(1.58, null, 1/60);
      drawConversation(camera, scene, () => {});
    }
    assert.ok(T.back < .01);
  }
});

test('Look waits for a stable view and never fires twice for the same objective', () => {
  const dwell = createDwell(), p = { x: 0, z: 0, yaw: 0, pitch: 0 };
  for (let i = 0; i < 12; i++) { p.x += .15; assert.equal(dwell('a', p, i*100, true), false); }
  assert.equal(dwell('a', p, 1200, false), false);
  for (let i = 13; i <= 30; i++) assert.equal(dwell('a', p, i*100, true), i === 19);
});

test('returning speakers adjust to the moving player or a blocked retreat', () => {
  for (const start of [.7, 6, 0]) {
    let count = 0;
    const n = { x: start, z: 0, m: { position: {}, rotation: { y: 0 }, scale: { y: 1 }, userData: {} } };
    comeOver(n, { px: 0, pz: 0, goTo, talk: () => count++ });
    const W = { px: 0, pz: 0, blocked: () => start === 0 };
    for (let i = 0; i < 480; i++) {
      if (start === 6 && i < 90) W.px += .02;
      tick(n, 1/60, W);
    }
    assert.equal(count, 1);
    if (start) assert.ok(Math.abs(n.x - W.px - 1.8) < .06);
    else assert.equal(n.x, 0);
  }
});

test('loaded Mixamo head follows animated and seated height', async () => {
  const { Group, Bone } = await import('three');
  const { speakerHead } = await import('../engine/talk-cam.js');
  const m = new Group(), h = new Bone();
  h.name = 'mixamorigHead'; m.add(h);
  h.position.y = 1.5;
  assert.ok(Math.abs(speakerHead(m).y - 1.58) < 1e-6);
  h.position.y = .8;
  assert.ok(Math.abs(speakerHead(m).y - .88) < 1e-6);
});

test('a body whose skeleton is swapped or loads late is followed, not the old bone or the fallback', async () => {
  const { Group, Bone } = await import('three');
  const { speakerHead } = await import('../engine/talk-cam.js');
  const m = new Group();
  m.position.set(0, 0, 0);
  const fallback = speakerHead(m).y;           // no skeleton yet: the estimate from the body's height
  const h = new Bone(); h.name = 'mixamorigHead'; h.position.y = 1.2; m.add(h);
  const t = performance.now(); while (performance.now() - t < 1050) {}   // a body with no head is searched again after a second
  assert.ok(Math.abs(speakerHead(m).y - 1.28) < 1e-6, 'late skeleton found (fallback was ' + fallback.toFixed(2) + ')');
  m.remove(h);                                  // a costume change: a new body put in
  const h2 = new Bone(); h2.name = 'mixamorigHead'; h2.position.y = 1.45; m.add(h2);
  h.position.y = 3;                             // the old, detached bone wanders off
  assert.ok(Math.abs(speakerHead(m).y - 1.53) < 1e-6);
});

test('cinematic takeover discards queued conversation framing and return', async () => {
  const { cancelConversation } = await import('../engine/composition.js');
  const camera = new PerspectiveCamera(66, 16/9), scene = new Scene();
  camera.position.y = 1.5;
  const T = createTalkCam({ cameraOf: () => camera }), state = { yaw: 0, pitch: 0 };
  T.begin();
  T.step(state, camera.position, { x: 0, y: 1.5, z: -.75 }, 1/60);
  drawConversation(camera, scene, () => {});
  T.end(); T.eye(1.58, null, 1/60);
  cancelConversation(camera);
  camera.fov = 35; camera.position.set(4, 2, 3);
  drawConversation(camera, scene, () => {
    assert.equal(camera.fov, 35);
    assert.equal(camera.position.x, 4);
  });
  assert.equal(T.relax, 0);
  assert.equal(T.direction, null);
});

test('a blocked observation can retry before its activation is committed', () => {
  const d = createDwell(), p = { x: 0, z: 0, yaw: 0, pitch: 0 };
  for (let t = 0; t <= 600; t += 100) d('blocked', p, t, true, false);
  assert.equal(d('blocked', p, 700, true, false), true);
  assert.equal(d('blocked', p, 800, true), true);
  assert.equal(d('blocked', p, 900, true), false);
});

test('clearance catches scenery beside the centre ray and a moving skeleton', async () => {
  const { clearance } = await import('../engine/composition.js');
  const { Bone, Skeleton, SkinnedMesh, Vector3 } = await import('three');
  const scene = new Scene(), p = new Vector3(), dir = new Vector3(0, 0, 1);
  const edge = new Mesh(new BoxGeometry(.1, 1, .1), new MeshStandardMaterial());
  edge.position.set(.22, 0, .7); scene.add(edge); scene.updateMatrixWorld(true);
  assert.ok(clearance(scene, p, dir, 1) < .5);
  scene.remove(edge);
  const body = new SkinnedMesh(), bone = new Bone();
  body.skeleton = new Skeleton([bone]); body.add(bone); scene.add(body);
  bone.position.set(3, 0, .6);
  assert.equal(clearance(scene, p, dir, 1), 1);
  bone.position.x = 0;
  assert.ok(clearance(scene, p, dir, 1) < .3);
});

test('all released games use the shared automatic Look controller', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const games = readdirSync('games').filter(g => !g.startsWith('_'));
  assert.equal(games.length, 26);
  for (const game of games) {
    const src = readFileSync('games/' + game + '/src/main.js', 'utf8');
    assert.match(src, /from ['"]\.\.\/\.\.\/\.\.\/engine\/auto-look.js['"]/, game);
    assert.match(src, /autoLook\(|createLookRequest\(/, game);
  }
});

test('Rose Hall window uses world Z for facing and world Y for obstruction', t => {
  let now = 0, clicks = 0;
  t.mock.method(performance, 'now', () => now);
  const old = globalThis.document;
  t.after(() => { if (old === undefined) delete globalThis.document; else globalThis.document = old; });
  globalThis.document = { querySelectorAll: () => [], body: { matches: () => false } };
  const camera = new PerspectiveCamera(), scene = new Scene();
  camera.position.set(-2.7, 1.6, -3);
  const player = { x: -2.7, z: -3, yaw: 0, pitch: 0 };
  const button = { textContent: 'Look', getClientRects: () => [1], click: () => clicks++ };
  const wall = new Mesh(new BoxGeometry(1, .2, .1), new MeshStandardMaterial());
  wall.position.set(-2.7, 1.8, -3.9);
  scene.add(wall);
  scene.updateMatrixWorld(true);
  const tick = () => autoLook(player, camera, scene, button, { focus: [-2.7, 2, -4.8] }, 'window', [-2.7, -3]);
  for (; now <= 800; now += 100) tick();
  assert.equal(clicks, 0);
  scene.remove(wall);
  for (const end = now + 700; now <= end; now += 100) tick();   // the path is asked again within 0.6 s while you stand still
  assert.equal(clicks, 1);
});

test('while Automatic Look is on, the Look button keeps out of sight until the look has had time to start by itself', t => {
  let now = 0;
  t.mock.method(performance, 'now', () => now);
  const old = globalThis.document;
  t.after(() => { if (old === undefined) delete globalThis.document; else globalThis.document = old; });
  globalThis.document = { querySelectorAll: () => [], body: { matches: () => false } };
  const camera = new PerspectiveCamera(), scene = new Scene();
  camera.position.set(6.8, 1.58, -5.2);
  const cls = new Set(), classList = { toggle: (c, on) => { if (on) cls.add(c); else cls.delete(c); }, remove: (c) => cls.delete(c) };
  const zemi = { at: [6.8, -5.2], view: { p: [7.3, 1.05, -5.6], look: [10.3, 0.42, -4.2] } };
  const player = { x: 6.8, z: -5.2, yaw: Math.PI / 2, pitch: 0 };   // facing away, so it cannot start by itself
  const button = { textContent: 'Look inside', getClientRects: () => [1], click: () => {}, classList };
  for (; now <= 1500; now += 100) autoLook(player, camera, scene, button, zemi, 'zemi-wait', zemi.at);
  assert.ok(cls.has('auto-wait'), 'hidden at first: the goal says what to look at');
  for (; now <= 2600; now += 100) autoLook(player, camera, scene, button, zemi, 'zemi-wait', zemi.at);
  assert.ok(!cls.has('auto-wait'), 'it comes back as the manual way when the look has not started');
  button.textContent = 'Pick up the hat';
  autoLook(player, camera, scene, button, zemi, 'hat', zemi.at);
  assert.ok(!cls.has('auto-wait'), 'a button that is not a Look always shows');
});

test('a Look button reused for something else without another autoLook call loses its hidden class when its words change', t => {
  let now = 0;
  t.mock.method(performance, 'now', () => now);
  const old = globalThis.document, oldMO = globalThis.MutationObserver;
  t.after(() => { if (old === undefined) delete globalThis.document; else globalThis.document = old; globalThis.MutationObserver = oldMO; });
  globalThis.document = { querySelectorAll: () => [], body: { matches: () => false } };
  let fire = null; globalThis.MutationObserver = class { constructor(cb) { fire = cb; } observe() {} };
  const camera = new PerspectiveCamera(), scene = new Scene(); camera.position.set(6.8, 1.58, -5.2);
  const cls = new Set(), classList = { toggle: (c, on) => { if (on) cls.add(c); else cls.delete(c); }, remove: (c) => cls.delete(c) };
  const zemi = { at: [6.8, -5.2], view: { p: [7.3, 1.05, -5.6], look: [10.3, 0.42, -4.2] } };
  const button = { textContent: 'Look inside', getClientRects: () => [1], click: () => {}, classList };
  autoLook({ x: 6.8, z: -5.2, yaw: Math.PI / 2, pitch: 0 }, camera, scene, button, zemi, 'zemi-reuse', zemi.at);
  assert.ok(cls.has('auto-wait'));
  button.textContent = 'Go back to the street'; fire();   /* the game repurposes the button and never calls autoLook for it */
  assert.ok(!cls.has('auto-wait'), 'an exit never inherits the hidden Look class');
});

test('a Look with only a stand spot aims at its close-up, so facing away does not fire it', t => {
  let now = 0, clicks = 0;
  t.mock.method(performance, 'now', () => now);
  const old = globalThis.document;
  t.after(() => { if (old === undefined) delete globalThis.document; else globalThis.document = old; });
  globalThis.document = { querySelectorAll: () => [], body: { matches: () => false } };
  const camera = new PerspectiveCamera(), scene = new Scene();
  camera.position.set(6.8, 1.58, -5.2);
  // Xaymaca's zemi: the player stands on the ring at [6.8, -5.2]; the zemi is east, at [10.3, 0.42, -4.2]
  const zemi = { at: [6.8, -5.2], view: { p: [7.3, 1.05, -5.6], look: [10.3, 0.42, -4.2] } };
  const player = { x: 6.8, z: -5.2, yaw: -Math.PI / 2 + Math.PI, pitch: 0 };   // facing west, away from it
  const button = { textContent: 'Look inside', getClientRects: () => [1], click: () => clicks++ };
  const tick = (item, id, view) => autoLook(player, camera, scene, button, item, id, item.at, view);
  for (; now <= 1200; now += 100) tick(zemi, 'zemi-away');
  assert.equal(clicks, 0, 'facing away from the zemi');
  // the place's own framing (Q.lookViews) is used when the Look has no view
  const bay = { at: [6.8, -5.2] };
  for (; now <= 2600; now += 100) tick(bay, 'bay-away', { look: [10.3, 0.42, -4.2] });
  assert.equal(clicks, 0, 'facing away from the place view');
  player.yaw = Math.atan2(-(10.3 - 6.8), -(-4.2 + 5.2));   // now face the zemi
  for (; now <= 4000; now += 100) tick(zemi, 'zemi-facing');
  assert.equal(clicks, 1, 'facing the zemi');
});

test('a Look at a thing whose own mesh holds the subject is not blocked by it', t => {
  let now = 0, clicks = 0;
  t.mock.method(performance, 'now', () => now);
  const old = globalThis.document;
  t.after(() => { if (old === undefined) delete globalThis.document; else globalThis.document = old; });
  globalThis.document = { querySelectorAll: () => [], body: { matches: () => false } };
  const camera = new PerspectiveCamera(), scene = new Scene();
  camera.position.set(-3.6, 1.58, -2.4);
  // Xaymaca's round house: the close-up looks at a point inside the house, so the ray meets the wall first
  const house = new Mesh(new BoxGeometry(4, 3, 4), new MeshStandardMaterial());
  house.position.set(-6.5, 1.5, -4.5);
  scene.add(house); scene.updateMatrixWorld(true);
  const item = { at: [-3.6, -2.4], view: { look: [-6.0, 1.4, -4.0] } };
  const player = { x: -3.6, z: -2.4, yaw: Math.atan2(-(-6.0 + 3.6), -(-4.0 + 2.4)), pitch: 0 };
  const button = { textContent: 'Look at the house', getClientRects: () => [1], click: () => clicks++ };
  for (; now <= 1200; now += 100) autoLook(player, camera, scene, button, item, 'house', item.at);
  assert.equal(clicks, 1);
});

test('dragging the view in a talk eases the step back and the lens out, never snapping in one frame', () => {
  const camera = new PerspectiveCamera(66, 16/9), scene = new Scene();
  camera.position.y = 1.5;
  const T = createTalkCam({ cameraOf: () => camera }), state = { yaw: 0, pitch: 0 }, head = { x: 0, y: 1.5, z: -.75 };
  T.begin();
  let z = 0, fov = 66;
  for (let i = 0; i < 120; i++) { T.step(state, camera.position, head, 1/60); T.eye(1.5, head, 1/60); drawConversation(camera, scene, () => { z = camera.position.z; fov = camera.fov; }); }
  assert.ok(z > .8 && fov < 66, 'stepped back with a narrower lens');
  T.cancel();   // the player drags the view
  const zs = [], fovs = [];
  for (let i = 0; i < 120; i++) { T.step(state, camera.position, head, 1/60); T.eye(1.5, head, 1/60); drawConversation(camera, scene, () => { zs.push(camera.position.z); fovs.push(camera.fov); }); }
  assert.ok(zs[0] > z - .1, 'no jump on the first frame after the drag (' + zs[0].toFixed(2) + ')');
  for (let i = 1; i < zs.length; i++) assert.ok(zs[i - 1] - zs[i] < .1 && Math.abs(fovs[i] - fovs[i - 1]) < 2, 'eases a little each frame');
  assert.ok(zs.at(-1) < .02 && Math.abs(fovs.at(-1) - 66) < .2, 'ends at the play position and lens');
  assert.equal(camera.position.z, 0); assert.equal(camera.fov, 66);
});

test("the talk camera rises no more than RISE above your eye, and never into a ceiling", async () => {
  const { RISE } = await import('../engine/talk-cam.js');
  for (const roof of [false, true]) {
    const camera = new PerspectiveCamera(66, 16/9), scene = new Scene();
    camera.position.set(0, 1.58, 0);
    if (roof) { const slab = new Mesh(new BoxGeometry(4, .1, 4), new MeshStandardMaterial()); slab.position.y = 1.58 + .2; scene.add(slab); scene.updateMatrixWorld(true); }
    drawConversation(camera, scene, () => {});   // the scene this camera draws
    const T = createTalkCam({ cameraOf: () => camera }), head = { x: 0, y: 2.6, z: -2 };   // someone up on a deck
    T.begin();
    let y = 0;
    for (let i = 0; i < 240; i++) y = T.eye(1.58, head, 1/60);
    if (roof) assert.ok(y <= 1.58 + .2 - .15 + 1e-3, 'kept under the roof (' + y.toFixed(3) + ')');
    else assert.ok(Math.abs(y - (1.58 + RISE)) < .01, 'rose no more than RISE (' + y.toFixed(3) + ')');
  }
  // looking down at a child still follows all the way
  const T = createTalkCam(), head = { x: 0, y: 1.0, z: -2 };
  T.begin(); let y = 0; for (let i = 0; i < 240; i++) y = T.eye(1.58, head, 1/60);
  assert.ok(Math.abs(y - 1.0) < .01);
});

test('a Look fires once while it is on offer, and again when its objective comes back (a chapter started again)', t => {
  let now = 100000, clicks = 0;
  t.mock.method(performance, 'now', () => now);
  const old = globalThis.document;
  t.after(() => { if (old === undefined) delete globalThis.document; else globalThis.document = old; });
  globalThis.document = { querySelectorAll: () => [], body: { matches: () => false } };
  const camera = new PerspectiveCamera(), scene = new Scene();
  camera.position.set(0, 1.58, 0);
  const item = { at: [0, 0], view: { look: [0, 0.5, -2] } }, player = { x: 0, z: 0, yaw: 0, pitch: 0 };
  const button = { textContent: 'Look at it', getClientRects: () => [1], click: () => clicks++ };
  const tick = (offer) => autoLook(player, camera, scene, button, offer && item, offer && '16/zemi', offer && item.at);
  for (let i = 0; i < 30; i++, now += 100) tick(true);
  assert.equal(clicks, 1, 'fired once');
  for (let i = 0; i < 30; i++, now += 100) tick(true);
  assert.equal(clicks, 1, 'not again while it stays on offer');
  for (let i = 0; i < 30; i++, now += 100) tick(false);   // the Look played, the chapter moved on
  for (let i = 0; i < 30; i++, now += 100) tick(true);    // "start this chapter again"
  assert.equal(clicks, 2, 'fires again after the restart');
});

test('the triangle grid for big meshes finds the same hits as three.js, much faster', async () => {
  const { firstHit } = await import('../engine/lens-check.js');
  const { PlaneGeometry, Raycaster, Vector3, DoubleSide } = await import('three');
  const geo = new PlaneGeometry(60, 60, 120, 120);   // 28,800 triangles: a hillside
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .4) * 1.2 + Math.cos(p.getY(i) * .3) * .9);
  geo.computeVertexNormals();
  for (const side of [undefined, DoubleSide]) {
    const ground = new Mesh(geo, new MeshStandardMaterial(side ? { side } : {}));
    ground.rotation.x = -Math.PI / 2; ground.position.set(3, .2, -2);
    const scene = new Scene(); scene.add(ground); scene.updateMatrixWorld(true);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const rc = new Raycaster();
    let same = 0, hits = 0;
    for (let i = 0; i < 300; i++) {
      const from = new Vector3(rnd() * 40 - 20, rnd() * 3 - .5, rnd() * 40 - 20), dir = new Vector3(rnd() - .5, rnd() - .6, rnd() - .5).normalize(), far = 0.5 + rnd() * 6;
      rc.set(from, dir); rc.near = .02; rc.far = far;
      const want = rc.intersectObject(ground, false)[0] || null, got = firstHit(from, dir, far, scene, [ground]);
      if (want) hits++;
      if ((!want && !got) || (want && got && Math.abs(want.distance - got.distance) < 1e-4)) same++;
    }
    assert.equal(same, 300, 'every ray agrees (' + (side ? 'double' : 'front') + ' sided, ' + hits + ' hits)');
    assert.ok(hits > 40);
  }
  // and it is quick: the same nine short rays a talk probe casts
  const ground = new Mesh(geo, new MeshStandardMaterial()); ground.rotation.x = -Math.PI / 2;
  const scene = new Scene(); scene.add(ground); scene.updateMatrixWorld(true);
  const t0 = performance.now();
  for (let i = 0; i < 90; i++) firstHit(new Vector3(i * .1 - 4, 1.5, 0), new Vector3(0, 0, 1), 2.5, scene, [ground]);
  assert.ok(performance.now() - t0 < 60, 'ninety short rays in ' + (performance.now() - t0).toFixed(1) + ' ms');
});

test('the talk camera steps aside from a person standing between you and the speaker, and never into a body', async () => {
  const { SkinnedMesh, Skeleton, Bone, BufferGeometry, Vector3 } = await import('three');
  const { sightSpot } = await import('../engine/composition.js');
  const scene = new Scene(), root = new Bone(), top = new Bone();
  root.position.set(0, 0, -1.2); top.position.set(0, 1.7, 0); root.add(top);   // a bystander 1.2 m in front of you, on the line to the speaker
  const body = new SkinnedMesh(new BufferGeometry(), new MeshStandardMaterial()); body.add(root); body.bind(new Skeleton([root, top]));
  scene.add(body); scene.updateMatrixWorld(true);
  const eye = new Vector3(0, 1.6, 0), head = { x: 0, y: 1.6, z: -2.6 };
  const off = sightSpot(scene, eye, head);
  assert.ok(off.length() > .2, 'the camera steps to see past the bystander');
  scene.remove(body);
  assert.equal(sightSpot(scene, eye, head).length(), 0, 'with nobody in the way the camera stays at your eye');
});

test('a second speaker standing right beside you is not swung to: the view stays on the person you tapped', async () => {
  const { setTalkFocus, FOCUS_NEAR } = await import('../engine/talk-cam.js');
  const T = createTalkCam(), state = { yaw: 0, pitch: 0 }, eye = { x: 0, y: 1.6, z: 0 }, tapped = { x: 0, y: 1.6, z: -2 };
  T.begin(); setTalkFocus({ x: .5, y: 0, z: -.2, rotation: { y: Math.PI } });
  assert.ok(Math.hypot(.5, .2) < FOCUS_NEAR);
  for (let i = 0; i < 120; i++) T.step(state, eye, tapped, 1 / 60);
  assert.ok(Math.abs(state.yaw) < .05, 'the view holds the person you tapped, not the side of the near head');
  setTalkFocus({ x: 1.5, y: 0, z: -1.5, rotation: { y: 0 } });   // facing you
  for (let i = 0; i < 120; i++) T.step(state, eye, tapped, 1 / 60);
  assert.ok(Math.abs(state.yaw) > .2, 'a speaker at talking distance is still turned to');
  setTalkFocus(null); T.end();
});

test('the ray helper leaves a one-draw batch alone: its points are freed once drawn (found by Watch mode, 13 December 2026)', async () => {
  const { firstHit } = await import('../engine/lens-check.js');
  const { BatchedMesh, BoxGeometry, MeshStandardMaterial, Scene, Vector3, Matrix4 } = await import('three');
  const bm = new BatchedMesh(1, 64, 64, new MeshStandardMaterial());
  bm.setMatrixAt(bm.addInstance(bm.addGeometry(new BoxGeometry(1, 1, 1))), new Matrix4());
  for (const k in bm.geometry.attributes) { const a = bm.geometry.attributes[k]; a.array = new a.array.constructor(0); }   // as engine/copies.js does after the upload
  bm.raycast = () => {};
  const scene = new Scene(); scene.add(bm); scene.updateMatrixWorld(true);
  const said = [], keep = console.error; console.error = (...a) => said.push(String(a[0]));
  let hit; try { hit = firstHit(new Vector3(0, 0, -3), new Vector3(0, 0, 1), 6, scene); } finally { console.error = keep; }
  assert.equal(hit, null, 'nothing can hit the batch');
  assert.deepEqual(said, [], 'and three.js is not asked for the bounds of points that are gone ("Computed radius is NaN")');
});
