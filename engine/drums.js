/* engine/drums.js: Nyabinghi-style hand drumming, made in code (10 December 2026, owner: "add... but its a very specific kind of Nyabinghi drumming").
   NYABINGHI is the drumming of the Rastafari gatherings (Nyabinghi, "Binghi"): three drums played together. The BASS drum keeps a slow heartbeat, the
   FUNDEH (middle drum) answers it on the off-beats, and the AKETE (repeater, the small high drum) plays the lively repeating figure on top. The Gleaner
   (1966) reports drumming among the crowd that met Haile Selassie I; no game film shows a drumming ceremony, only the sound of it at a distance.
   THIS IS A STAND-IN. It is a simple three-drum figure made from tones and noise, not a recording by Nyabinghi drummers and not a transcription of any
   real rhythm. It is for hearing drums at a distance under a crowd and nothing more. Replace it with a recording made or approved by Nyabinghi drummers
   when one can be had (docs/games/selassie/sounds.md, "Missing"). Used by Selassie's Parade and airport; any game may use it (rule 10).
   nyabinghiBed(level): call every tick (about 10 times a second) with a level 0 to 1; it schedules one two-bar phrase at a time while the level is above 0
   and stops by itself when it falls to 0. nyabinghi(level, pan): one phrase now. */
import { AU, tone, noiseHit } from './audio.js';

const BPM = 66, BEAT = 60 / BPM, BAR = BEAT * 4;
/* beat positions inside a bar, in beats: [time, drum, strength] */
const PHRASE = [
  [0, 'bass', 1], [2, 'bass', 0.8], [2.5, 'bass', 0.55],
  [1, 'fundeh', 0.7], [3, 'fundeh', 0.7], [3.5, 'fundeh', 0.45],
  [0, 'akete', 0.6], [0.5, 'akete', 0.4], [1.5, 'akete', 0.5], [2, 'akete', 0.6], [2.75, 'akete', 0.4], [3.5, 'akete', 0.5],
];
const hit = (drum, s, level, pan, delay) => {
  const v = level * s;
  if (drum === 'bass') { tone(78, 40, 0.55, 'sine', 0.13 * v, pan, delay); noiseHit(110, 0.8, 0.12, 0.05 * v, pan, delay); }
  else if (drum === 'fundeh') { tone(150, 100, 0.32, 'sine', 0.085 * v, pan, delay); noiseHit(260, 1, 0.1, 0.035 * v, pan, delay); }
  else { tone(310, 230, 0.16, 'triangle', 0.045 * v, pan, delay); noiseHit(1700, 1.5, 0.05, 0.03 * v, pan, delay); }
};
export function nyabinghi(level = 0.6, pan = 0) {
  if (!AU.ctx || !AU.on || AU.ctx.state !== 'running') return false;
  for (let bar = 0; bar < 2; bar++) for (const [b, drum, s] of PHRASE) hit(drum, s * (bar ? 0.92 : 1), level, pan, bar * BAR + b * BEAT);
  return true;
}
let next = 0;
export function nyabinghiBed(level = 0, pan = 0) {
  if (!AU.ctx || level < 0.02) return;
  const now = AU.ctx.currentTime;
  if (now < next - 0.4) return;   /* the phrase being played is not yet used up */
  if (nyabinghi(level, pan)) next = now + 2 * BAR;
}
