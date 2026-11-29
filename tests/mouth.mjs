/* engine/mouth.js and its use in the dialogue model: the speaker's mouth opens with the voice, every other mouth stays shut, and it closes when the line ends
   (docs/TALKING_FACES.md). Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMouth, MOUTH_MAX } from '../engine/mouth.js';
import { createDialogueCast } from '../engine/gesture.js';

const face = (silent) => { const mesh = { morphTargetDictionary: { MouthOpen: 0 }, morphTargetInfluences: [0] }; return { mesh, body: { userData: { silent, anim: { get: () => ({}), play() {}, rest() {} } }, scale: { y: 1 }, traverse: (f) => f(mesh) } }; };
const run = (M, s) => { for (let i = 0; i < s * 30; i++) M.tick(1 / 30); };

test('the speaker opens their mouth with the voice, up to half open; it closes when they stop', () => {
  let lv = 0.8; const M = createMouth({ level: () => lv, raf: null }), a = face(), b = face();
  M.speak(a.body); run(M, 0.5); assert.ok(Math.abs(a.mesh.morphTargetInfluences[0] - 0.8 * MOUTH_MAX) < 0.02, 'open with the voice: ' + a.mesh.morphTargetInfluences[0]);
  assert.equal(b.mesh.morphTargetInfluences[0], 0, 'nobody else moves');
  lv = 0; run(M, 0.5); assert.ok(a.mesh.morphTargetInfluences[0] < 0.01, 'a pause in the voice shuts it');
  lv = 1; run(M, 0.3); M.stop(); run(M, 0.6); assert.equal(a.mesh.morphTargetInfluences[0], 0, 'stopped: shut');
  const q = face(true); M.speak(q.body); run(M, 0.5); assert.equal(q.mesh.morphTargetInfluences[0], 0, 'someone who never speaks (Nanny) never moves their mouth');
});

test('in the dialogue model: their own line moves it; the player\'s line, a told line and the end of the talk close it', () => {
  let lv = 0.6; const DC = createDialogueCast({ level: () => lv, raf: null, now: () => 0 }), p = face();
  DC.line({ who: 'Gran', text: 'Come here, child.' }, { body: p.body }); run(DC.mouth, 0.5); assert.ok(p.mesh.morphTargetInfluences[0] > 0.2, 'speaking');
  DC.line({ who: 'You', text: 'Yes?' }, { body: p.body, isMe: true }); run(DC.mouth, 0.6); assert.equal(p.mesh.morphTargetInfluences[0], 0, 'the player speaks: her mouth is shut');
  DC.line({ who: 'Gran', text: 'Look.' }, { body: p.body }); run(DC.mouth, 0.5); DC.line({ who: '', text: 'The rain stops.' }, { body: p.body }); run(DC.mouth, 0.6); assert.equal(p.mesh.morphTargetInfluences[0], 0, 'a told line: shut');
  DC.line({ who: 'Gran', text: 'There.' }, { body: p.body }); run(DC.mouth, 0.5); DC.end(); run(DC.mouth, 0.6); assert.equal(p.mesh.morphTargetInfluences[0], 0, 'the talk ends: shut');
  lv = 0; DC.line({ who: 'Gran', text: 'No clip.' }, { body: p.body }); run(DC.mouth, 0.5); assert.equal(p.mesh.morphTargetInfluences[0], 0, 'no recording (no voice): the mouth stays shut');
});
