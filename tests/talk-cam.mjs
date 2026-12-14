/* the talk camera (engine/talk-cam.js): it follows each line to the person who says it */
import test from 'node:test';
import assert from 'node:assert/strict';

test('the talk camera turns to whoever says the line, and forgets them when the talk ends', async () => {
  const { createTalkCam, setTalkFocus, talkFocus } = await import('../engine/talk-cam.js');
  const T = createTalkCam(), S = { yaw: 0, pitch: 0 }, eye = { x: 0, y: 1.5, z: 0 }, tapped = { x: 0, y: 1.6, z: -3 };
  T.begin(); const other = { isObject3D: true, position: { x: 3, y: 0, z: 0 }, scale: { y: 1 } };   /* a second speaker to the right */
  setTalkFocus(other); for (let i = 0; i < 120; i++) T.step(S, eye, tapped, 1 / 30);
  assert.ok(Math.abs(S.yaw + Math.PI / 2) < 0.1, `turned to the speaker on the right (yaw ${S.yaw.toFixed(2)})`);
  T.end(); assert.equal(talkFocus(), null);
});

test('after a talk the view eases back to its pitch, unless you looked away yourself (review of PR 213)', async () => {
  const { createTalkCam } = await import('../engine/talk-cam.js');
  const run = (drag) => {
    const T = createTalkCam(), st = { yaw: 0, pitch: 0.1 }, eye = { x: 0, y: 1.6, z: 0 }, head = { x: 0, y: 1.0, z: -1.2 };
    T.begin(); for (let i = 0; i < 60; i++) T.step(st, eye, head, 1 / 60);
    if (drag) { T.cancel(); st.pitch = 0.5; }
    T.end(); for (let i = 0; i < 180; i++) T.eye(1.6, null, 1 / 60);
    return st.pitch;
  };
  assert.ok(Math.abs(run(false) - 0.1) < 0.01, 'eased back to 0.1');
  assert.equal(run(true), 0.5);
});

test('a second talk begun before the view has eased back still ends on the pitch you had before the first (found by Watch mode, 13 December 2026)', async () => {
  const { createTalkCam } = await import('../engine/talk-cam.js');
  const T = createTalkCam(), st = { yaw: 0, pitch: 0.1 }, eye = { x: 0, y: 1.6, z: 0 }, low = { x: 0, y: 0.9, z: -1.2 };
  T.begin(); for (let i = 0; i < 90; i++) T.step(st, eye, low, 1 / 60);
  const down = st.pitch; assert.ok(down < -0.2, 'the first talk looks down at a kneeling speaker');
  T.end(); for (let i = 0; i < 60; i++) T.eye(1.6, null, 1 / 60);   /* one second of the 1.8 s ease back, then the next person is tapped */
  assert.ok(st.pitch < 0.05 && st.pitch > down, 'the view is part of the way back');
  T.begin(); for (let i = 0; i < 90; i++) T.step(st, eye, low, 1 / 60);
  T.end(); for (let i = 0; i < 180; i++) T.eye(1.6, null, 1 / 60);
  assert.ok(Math.abs(st.pitch - 0.1) < 0.01, 'level again after the second talk, not left looking down: ' + st.pitch.toFixed(3));
  /* a view you moved yourself between two talks is yours: the second talk eases back to it */
  T.begin(); for (let i = 0; i < 60; i++) T.step(st, eye, low, 1 / 60);
  T.end(); for (let i = 0; i < 30; i++) T.eye(1.6, null, 1 / 60);
  st.pitch = 0.4; T.eye(1.6, null, 1 / 60);
  T.begin(); for (let i = 0; i < 60; i++) T.step(st, eye, low, 1 / 60);
  T.end(); for (let i = 0; i < 180; i++) T.eye(1.6, null, 1 / 60);
  assert.ok(Math.abs(st.pitch - 0.4) < 0.01, 'back to the view you chose: ' + st.pitch.toFixed(3));
});

test('close up, the head stays in the frame (owner, 1 December 2026: "the camera position needs work")', async () => {
  const { talkAim } = await import('../engine/talk-cam.js');
  const vfov = 68 * Math.PI / 180, eye = { x: 0, y: 1.6, z: 0 }, head = { x: 0, y: 1.5, z: -0.7 };
  const a = talkAim(eye, head, { vfov }), top = Math.atan2(head.y + 0.16 - eye.y, 0.7);
  assert.ok(top < a.pitch + vfov / 2 * 0.85, `the top of the head is inside the frame (pitch ${a.pitch.toFixed(2)}, top ${top.toFixed(2)})`);
  const far = talkAim(eye, { x: 0, y: 1.5, z: -2.5 }, { vfov });
  assert.ok(Math.abs(far.pitch - Math.atan2(1.5 - 0.42 - 1.6, 2.5)) < 1e-9, 'at a normal distance the chest aim is unchanged');
});

test('a speaker far from the person you tapped gets the view, not the empty wall between them', async () => {
  const { createTalkCam, setTalkFocus } = await import('../engine/talk-cam.js');
  const T = createTalkCam(), S = { yaw: 0, pitch: 0 }, eye = { x: 0, y: 1.6, z: 0 }, tapped = { x: 0, y: 1.5, z: -2.2 };
  T.begin(); const other = { isObject3D: true, position: { x: 2.2, y: 0, z: 0.2 }, scale: { y: 1 }, rotation: { y: Math.PI / 2 } };   /* 90 degrees to the right, back to us */
  setTalkFocus(other); for (let i = 0; i < 240; i++) T.step(S, eye, tapped, 1 / 60);
  assert.ok(S.yaw < -1.3, `turned to the speaker, not the midpoint (yaw ${S.yaw.toFixed(2)})`);
  T.end();
});

test('a speaker who turns on the spot does not make the view flip (owner, 1 December 2026: "the camera glitches continuously")', async () => {
  const { createTalkCam, setTalkFocus } = await import('../engine/talk-cam.js');
  const T = createTalkCam(), S = { yaw: 0, pitch: 0 }, eye = { x: 0, y: 1.6, z: 0 }, tapped = { x: 0.3, y: 1.5, z: -2.0 };
  T.begin(); const other = { isObject3D: true, position: { x: 1.2, y: 0, z: -1.6 }, scale: { y: 1 }, rotation: { y: 0 } };
  setTalkFocus(other); let worst = 0, prev = null;
  for (let i = 0; i < 360; i++) { other.rotation.y = i * 0.02; T.step(S, eye, tapped, 1 / 60); if (prev !== null && i > 100) worst = Math.max(worst, Math.abs(S.yaw - prev)); prev = S.yaw; }
  assert.ok(worst < 0.03, `the view moves smoothly as they turn (largest step ${worst.toFixed(3)})`);
  T.end();
});

test('eye() is safe when nobody is talking: no head, no state (a frame outside a talk must never throw)', async () => {
  const { createTalkCam } = await import('../engine/talk-cam.js');
  const T = createTalkCam();
  assert.equal(T.eye(1.6, null, 1 / 60), 1.6);
  T.begin(); T.step({ x: 0, z: 0, yaw: 0, pitch: 0 }, { x: 0, y: 1.6, z: 0 }, { x: 0, y: 1.5, z: -2 }, 1 / 60); T.end();
  assert.doesNotThrow(() => T.eye(1.6, null, 1 / 60));
});

test('eye level stays consistent at near and far distances', async () => {
  const { createTalkCam } = await import('../engine/talk-cam.js');
  const at = (z, eye = 1.6) => { const T = createTalkCam(), st = { x: 0, z: 0, yaw: 0, pitch: 0 }; T.begin(); T.step(st, { x: 0, y: 1.6, z: 0 }, { x: 0, y: 1.5, z: z }, 1 / 60); let y = 1.6; for (let i = 0; i < 300; i++) y = T.eye(eye, { x: 0, y: 1.5, z }, 1 / 60); return y; };
  for (const eye of [1.25, 1.6]) for (const z of [-.7, -2.5]) assert.equal(at(z, eye), 1.5);
});

test('drama coverage keeps the speaker where the talk framed them and stops short of them (Wax and Bass, 12 December 2026)', async () => {
  const { coverageAt, COVERAGE, COVER_NEAR } = await import('../engine/talk-cam.js');
  const head = { x: 0, y: 1.6, z: -1.3 }, me = { x: 0, z: 0, yaw: 0 };   /* standing 1.3 m in front, looking straight at them */
  for (const cov of COVERAGE) {
    const at = coverageAt(me, head, cov);
    const fwd = [-Math.sin(at.yaw), -Math.cos(at.yaw)], to = [head.x - at.x, head.z - at.z], d = Math.hypot(...to);
    const off = Math.atan2(fwd[0] * to[1] - fwd[1] * to[0], fwd[0] * to[0] + fwd[1] * to[1]);
    assert.ok(Math.abs(off) < 1e-6, `speaker stays centred (${off.toFixed(3)} rad off) for side ${cov.side}`);
    assert.ok(d >= Math.min(COVER_NEAR, 1.3) - 1e-6 || !cov.push, `lens ${d.toFixed(2)} m from the speaker`);
  }
  const blocked = coverageAt(me, head, COVERAGE[1], () => false);
  assert.deepEqual(blocked, { x: 0, z: 0, yaw: 0, roll: 0 });
});
