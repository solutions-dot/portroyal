/* games/independence/src/anthem.js: the anthem recording (the owner's clip, instrumental, both verses, 109 s; docs/games/independence/models.md, section 5).
   One player for the game. play(from, to, gain) plays that stretch through the shared audio master (engine/audio.js), so the sound button mutes it;
   stop() fades it out. Verse 1 is 0 to 49.7 s, verse 2 is 49.7 s to the end. A missing file or blocked audio never stops play (rule 17).
   playBand() plays the other anthem of the night through the same player: the JCF Band's British anthem as the Union Jack comes down (an original
   brass recording of the public-domain tune, tools/audio/make-band.py godsave, 20 s). playSong() plays a far crowd singing for Grandma's 1938
   memory: an original tune with no words heard (make-band.py crowd, 16 s), so no real song is claimed. */
import { AU } from '../../../engine/audio.js';

export const VERSE2 = 49.7, LENGTH = 109.0;
let buf = null, loading = null, cur = null;
const EXTRA = { band: './godsave-band.mp3', song: './crowd-song.mp3' }, xBuf = {}, xLoading = {};
function loadExtra(k) {
  if (xBuf[k] || xLoading[k] || !AU.ctx) return xLoading[k];
  xLoading[k] = fetch(EXTRA[k]).then((r) => { if (!r.ok) throw new Error(k + ' unavailable'); return r.arrayBuffer(); }).then((b) => AU.ctx.decodeAudioData(b)).then((d) => { xBuf[k] = d; return d; }).catch(() => null);
  return xLoading[k];
}
function load() {
  if (buf || loading || !AU.ctx) return loading;
  loading = fetch('./anthem.mp3').then((r) => { if (!r.ok) throw new Error('anthem unavailable'); return r.arrayBuffer(); }).then((b) => AU.ctx.decodeAudioData(b)).then((d) => { buf = d; return d; }).catch(() => null);
  return loading;
}
export function preloadAnthem() { load(); loadExtra('band'); loadExtra('song'); }
export function stopAnthem(fade = 0.6) {
  const c = cur; cur = null; if (!c) return;
  try { const t = AU.ctx.currentTime; c.gain.gain.cancelScheduledValues(t); c.gain.gain.setValueAtTime(c.gain.gain.value, t); c.gain.gain.linearRampToValueAtTime(0.0001, t + fade); c.src.stop(t + fade + 0.05); } catch (e) { /* already stopped */ }
}
/* from and to are seconds in the recording; fadeIn and fadeOut are seconds; gain 1 is the file's own level (-19.5 LUFS, the story-voice level) */
export function playBand(opts = {}) { playAnthem(0, 20, { ...opts, which: 'band' }); }
export function playSong(opts = {}) { playAnthem(0, 16, { ...opts, which: 'song' }); }
export function playAnthem(from = 0, to = LENGTH, { gain = 1, fadeIn = 1.2, fadeOut = 2.5, which = 'anthem' } = {}) {
  stopAnthem(0.2);
  if (!AU.on || !AU.ctx || !AU.master) return;
  const mine = {}; cur = mine;
  const p = EXTRA[which] ? (xBuf[which] ? Promise.resolve(xBuf[which]) : loadExtra(which)) : load(); if (!p) return;
  p.then((b) => {
    if (cur !== mine || !b) return;
    const src = AU.ctx.createBufferSource(), g = AU.ctx.createGain(), t = AU.ctx.currentTime, len = Math.max(0.5, Math.min(to, b.duration) - from);
    src.buffer = b; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + fadeIn); g.gain.setValueAtTime(gain, t + Math.max(fadeIn, len - fadeOut)); g.gain.linearRampToValueAtTime(0.0001, t + len);
    src.connect(g); g.connect(AU.master); src.onended = () => { try { src.disconnect(); g.disconnect(); } catch (e) { /* gone */ } if (cur === mine) cur = null; };
    mine.src = src; mine.gain = g; src.start(t, from, len);
  });
}
