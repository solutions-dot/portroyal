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
