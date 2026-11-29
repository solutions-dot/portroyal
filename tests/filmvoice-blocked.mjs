/* engine/filmvoice.js: blocked or suspended audio never holds the story (owner rule 17). A clip whose audio never reports its end counts as finished once its
   own length has passed by the clock, so a caption, a chapter fade or a look scene moves on. Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AU } from '../engine/audio.js';
import { createFilmVoice } from '../engine/filmvoice.js';

test('a clip in a suspended audio context stops counting as speaking once its length has passed', async () => {
  globalThis.addEventListener ||= () => {}; globalThis.document ||= { addEventListener() {}, hidden: false };
  let T = 1000; const realPerf = globalThis.performance; Object.defineProperty(globalThis, 'performance', { value: { now: () => T }, configurable: true });
  globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
  const node = () => ({ connect() {}, disconnect() {}, gain: { value: 1, setTargetAtTime() {} } });
  Object.assign(AU, { on: true, ctx: { state: 'suspended', currentTime: 0, decodeAudioData: async () => ({ duration: 2 }), createBufferSource: () => ({ ...node(), start() {}, stop() {} }), createGain: node }, master: node() });
  try {
    const FV = createFilmVoice(); FV.say('voices/x.mp3'); await new Promise((r) => setTimeout(r, 10));
    assert.equal(FV.active(), true, 'speaking while the clip should still be playing');
    T += 1500; assert.equal(FV.active(), true, 'still within its two seconds');
    T += 1100; assert.equal(FV.active(), true, 'just past it: the short pause after a line');
    T += 700; assert.equal(FV.active(), false, 'then free: nothing waits for an end that never comes');
  } finally { Object.defineProperty(globalThis, 'performance', { value: realPerf, configurable: true }); AU.ctx = null; AU.master = null; }
});
