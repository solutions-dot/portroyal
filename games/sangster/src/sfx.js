/* The small sounds of 1963, made in code from the engine's tone and noise voices (engine/audio.js): a typewriter, a desk telephone,
   the crank of an adding machine, the Speaker's gavel, a town crowd cheering and members' "hear, hear". The camera scenes (director.js)
   and the close looks (main.js LOOK_SFX) both use them. Each checks that sound is on and running first. */
import { AU, tone, noiseHit } from "../../../engine/audio.js";
import { sfx, typingKeys } from "../../../engine/sfx.js";   /* recorded typewriter keys and telephone from the shared kit (9 December 2026), the code-made ones below are the fallback */

const on = () => AU.ctx && AU.on && AU.ctx.state === "running";

/* a run of typewriter keys, then the bell and the carriage sliding back */
export function typing(keys = 9) {
  if (!on()) return;
  if (typingKeys(keys)) return;
  for (let i = 0; i < keys; i++) noiseHit(2600 + (i % 3) * 300, 3, 0.04, 0.09, 0.1, i * (0.11 + (i % 4) * 0.025));
  const end = keys * 0.13;
  tone(1760, 1760, 0.5, "sine", 0.03, 0.2, end);
  noiseHit(900, 1.2, 0.35, 0.06, 0.2, end + 0.12);
}
/* a desk telephone's bell: two short rings */
export function phone() {
  if (!on()) return;
  if (sfx("phone")) return;
  for (const d of [0, 0.5, 2.0, 2.5]) for (let k = 0; k < 8; k++) tone(1150, 1150, 0.05, "square", 0.012, -0.3, d + k * 0.05);
}
/* the adding machine: keys pressed, then the crank pulled round with its ratchet */
export function crank() {
  if (!on()) return;
  /* recorded parts first (11 December 2026: the code-made noise below was too faint to hear): the figures keyed in, the crank's ratchet clicking round, a ding at the total */
  if (sfx("type_key", { vol: 0.9, rate: 0.8, pan: -0.1, jitter: 0.08 })) {
    for (let i = 1; i < 5; i++) sfx("type_key", { vol: 0.9, rate: 0.8 + (i % 2) * 0.06, pan: -0.1, delay: i * 0.2, jitter: 0.08 });
    for (let i = 0; i < 9; i++) sfx("latch", { vol: 0.55, rate: 1.5 + i * 0.05, pan: 0.15, delay: 1.1 + i * (0.16 - i * 0.012), jitter: 0.05 });
    sfx("bell_small", { vol: 0.55, pan: 0.1, delay: 2.5 });
    return;
  }
  for (let i = 0; i < 5; i++) noiseHit(2000, 4, 0.04, 0.08, 0, i * 0.18);
  for (let i = 0; i < 10; i++) noiseHit(1300 + i * 40, 6, 0.03, 0.07, 0.1, 1.1 + i * 0.07);
  noiseHit(600, 2, 0.15, 0.1, 0.1, 1.9);
}
/* the Speaker's gavel: two raps on wood */
export function gavel() {
  if (!on()) return;
  noiseHit(700, 2, 0.12, 0.3, 0, 0);
  noiseHit(700, 2, 0.12, 0.26, 0, 0.32);
}
/* a crowd in a street cheering and clapping, far off */
export function cheer() {
  if (!on()) return;
  noiseHit(500, 0.6, 1.6, 0.16, 0, 0);
  for (let i = 0; i < 40; i++) noiseHit(1500 + (i % 7) * 180, 2, 0.03, 0.05, ((i % 5) - 2) * 0.2, 0.1 + i * 0.06 + (i % 3) * 0.02);
}
/* members saying "hear, hear" and knocking on their desks */
export function hear() {
  if (!on()) return;
  if (sfx("crowd", { vol: 0.25, rate: 0.7 })) { for (let i = 0; i < 6; i++) sfx("thud", { vol: 0.35, rate: 1.4, pan: ((i % 4) - 1.5) * 0.25, delay: 0.4 + i * 0.26 }); return; }   /* a low murmur and knuckles on desks (kit) */
  noiseHit(320, 0.8, 0.9, 0.12, -0.2, 0);
  noiseHit(360, 0.8, 0.9, 0.1, 0.2, 0.35);
  for (let i = 0; i < 12; i++) noiseHit(500, 2.5, 0.06, 0.12, ((i % 4) - 1.5) * 0.25, 0.2 + i * 0.13);
}
/* the mace laid on its brackets: a soft metal knock */
export function mace() {
  if (!on()) return;
  if (sfx("clink", { vol: 0.7, rate: 0.8 })) { sfx("thud", { vol: 0.3, rate: 1.3, delay: 0.08 }); return; }   /* silver on brackets (kit) */
  tone(880, 870, 0.9, "sine", 0.02, 0, 0);
  noiseHit(1200, 3, 0.08, 0.12, 0, 0.02);
}
/* a saluting gun, far off (the 56-gun salute at the funeral, Gleaner 18 April 1967): the kit's cannon, softened by distance */
export function gun() {
  if (!on()) return;
  if (sfx("cannon", { vol: 0.45, rate: 0.9 })) return;
  noiseHit(160, 0.6, 1.3, 0.3, 0, 0);
}
/* children at play in a school yard: MISSING from the kit (docs/games/sangster/sounds.md). A soft crowd murmur, raised in pitch, stands in */
export function children() {
  if (!on()) return;
  sfx("crowd", { vol: 0.18, rate: 1.35 });
}
/* the Last Post on a bugle: the film cue "bugle" plays the recording from the shared kit (engine/sfx.js sfxCue, 10 December 2026); this soft call in code is only the fallback before the kit arrives */
export function bugle() {
  if (!on()) return;
  [[392, 0], [523, 0.7], [659, 1.4], [523, 2.6], [392, 3.4]].forEach(([f, d]) => tone(f, f, 0.9, "triangle", 0.035, 0, d));
}
export { typing as type };
