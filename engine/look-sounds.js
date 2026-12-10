/* engine/look-sounds.js: the sounds of a look moment (engine/lookshot.js), made in code from engine/audio.js, so every game's lid, cloth, paper
   and water sound alike (rule 10, 22 November 2026). lookSound(name) plays one if sound is on and running; names below. The Mad Master of
   Edinburgh Castle still has its own copy (LOOK_SFX in its main.js), to move here when that game is next touched. */
import { AU, noiseHit, tone, shipCreak, clink, crowdCheer, crackle } from "./audio.js";
import { sfx, sfxHas, typingKeys } from "./sfx.js";   /* recorded sounds (engine/sfx.js) where the kit has them, else the code-made ones below (9 December 2026) */

const later = (ms, fn) => setTimeout(fn, ms);
export const LOOK_SOUNDS = {
  static: () => { if (!sfx('radio_static', { vol: 0.7 })) noiseHit(3000, 0.5, 1.2, 0.05, 0, 0); },   /* a radio between stations (Star Ariel, Eventide) */
  morse: () => { if (!sfx('morse', { vol: 0.7 })) [0, 0.2, 0.4, 0.8].forEach((d) => tone(700, 700, 0.1, "square", 0.02, 0, d)); },
  sky: () => { if (!sfx('wind', { vol: 0.5, rate: 0.8 })) noiseHit(600, 0.4, 2, 0.05, 0, 0); },
  book: () => { if (!sfx('bookopen')) [0, 0.35].forEach((d) => noiseHit(3000, 0.6, 0.18, 0.08, 0, d)); },
  lid: () => {
    if (sfxHas('creak')) { sfx('creak', { rate: 1.1 }); sfx('latch', { delay: 0.5 }); return; }
    tone(320, 260, 0.35, "triangle", 0.02, 0, 0.05);   /* a tin lid's squeak */
    noiseHit(1800, 3, 0.08, 0.08, 0, 0.5);
  },
  creak: () => { if (!sfx('creak', { rate: 0.9 })) shipCreak(); },
  clink: () => [0.3, 0.6, 1.0].forEach((d) => later(d * 1000, clink)),
  cloth: () => { if (!sfx('cloth', { pan: -0.3, delay: 0.1 })) noiseHit(2200, 0.5, 1.2, 0.1, -0.3, 0.1); },
  paper: () => sfxHas('paper') ? [0, 0.4].forEach((d) => sfx('paper', { pan: 0.1, delay: d })) : [0, 0.35].forEach((d) => noiseHit(3200, 0.6, 0.18, 0.08, 0.1, d)),   /* a sheet unfolded */
  wood: () => {
    if (sfxHas('putdown')) { sfx('putdown', { vol: 1.2, delay: 0.2 }); sfx('putdown', { vol: 1.1, rate: 0.9, delay: 1.4 }); return; }
    noiseHit(500, 4, 0.12, 0.16, 0, 0.2);
    noiseHit(300, 4, 0.18, 0.2, 0, 1.4);
  },
  water: () => { if (sfxHas('wave')) { sfx('wave', { pan: -0.4, vol: 0.8, delay: 0.1 }); sfx('wave', { pan: 0.3, vol: 0.7, delay: 1.9, rate: 1.1 }); return; } [0.2, 0.9, 1.6, 2.3].forEach((d, i) => noiseHit(600 + i * 80, 0.6, 0.6, 0.06, -0.4, d)); },   /* small waves on a hull */
  dip: () => { if (sfxHas('dip')) { sfx('dip', { pan: -0.2, delay: 0.15 }); sfx('bubble', { pan: -0.2, vol: 0.8, delay: 0.7 }); sfx('pour', { pan: -0.1, vol: 0.7, delay: 1.4 }); return; } [0.2, 0.7, 1.2].forEach((d, i) => noiseHit(700 + i * 120, 0.8, 0.5, 0.07, -0.2, d)); },   /* a vessel dipped in water, filling, lifted out and dripping */
  pour: () => { if (sfxHas('pour')) { sfx('pour', { pan: 0.1, delay: 0.1 }); return; } noiseHit(1400, 0.7, 1.6, 0.06, 0.1, 0.1); },
  oars: () => { if (sfxHas('oar_dip')) { for (let i = 0; i < 3; i++) { sfx('oar_dip', { pan: 0.4, delay: i * 1.1 }); sfx('oarlock', { pan: 0.35, vol: 0.8, delay: i * 1.1 + 0.55 }); } return; } [0, 1.1, 2.2].forEach((d) => { noiseHit(700, 1.2, 0.35, 0.12, 0.4, d); noiseHit(1800, 2, 0.2, 0.05, 0.4, d + 0.35); }); },
  wind: () => { if (sfxHas('wind')) { sfx('wind', { pan: -0.3, delay: 0.1 }); return; } noiseHit(500, 0.4, 2.6, 0.08, -0.3, 0); },   /* the kit's wind gust, else a code-made one */
  steps: () => { if (sfxHas('step_dirt')) { for (let i = 0; i < 5; i++) sfx('step_dirt', { pan: 0.2, vol: 0.8, delay: i * 0.5 }); return; } for (let i = 0; i < 5; i++) noiseHit(220, 2, 0.08, 0.07, 0.2, i * 0.5); },
  drill: () => { if (sfxHas('step_stone')) { for (let i = 0; i < 4; i++) { sfx('step_stone', { vol: 1.2, delay: i * 0.6 }); sfx('clink', { vol: 0.6, delay: i * 0.6 + 0.05 }); } return; } for (let i = 0; i < 4; i++) { noiseHit(260, 3, 0.07, 0.12, 0, i * 0.6); noiseHit(1800, 6, 0.05, 0.05, 0, i * 0.6 + 0.05); } },   /* boots stamp, steel rings */
  bell: () => { if (sfxHas('bell')) { sfx('bell', { vol: 0.85 }); return; } tone(523, 520, 2.2, "sine", 0.05, 0); tone(784, 780, 1.6, "sine", 0.02, 0); },   /* a recorded bell, else two sine tones */
  doors: () => {
    if (sfxHas('door_close')) { for (let i = 0; i < 8; i++) sfx('door_close', { pan: i % 2 ? 0.45 : -0.45, vol: 1 - i * 0.05, delay: 1.6 + i * 0.75 }); [2.4, 2.62].forEach((d) => sfx('bike_bell', { pan: 0.3, delay: d })); return; }
    /* front doors banging open one after another down a street, and a bicycle bell (Mr Brown's Ripple) */
    for (let i = 0; i < 8; i++) noiseHit(380 + (i % 3) * 60, 4, 0.1, 0.12 - i * 0.008, i % 2 ? 0.45 : -0.45, 1.6 + i * 0.75);
    [2.4, 2.62].forEach((d) => tone(2350, 2300, 0.35, "sine", 0.025, 0.3, d));
  },
  stone: () => noiseHit(900, 2, 0.4, 0.08, 0, 0.3),   /* a chisel's scrape on stone */
  /* added 9 December 2026 for Independence, 1962 (rule 10: shared) */
  cheer: () => { sfx('applause', { delay: 0.4 }); crowdCheer(0.09, -0.2, 0); crowdCheer(0.08, 0.3, 0.7); crowdCheer(0.07, 0, 1.6); },   /* a crowd cheering, in three waves */
  fire: () => { if (sfxHas('fire')) { sfx('ignite', { vol: 0.7 }); sfx('fire', { delay: 0.3 }); sfx('fire', { delay: 1.8, rate: 0.88, vol: 0.8 }); sfx('wood_fall', { delay: 2.4, vol: 0.6 }); return; } for (let i = 0; i < 14; i++) later(i * 180, crackle); noiseHit(260, 0.8, 2.6, 0.04, 0, 0); },   /* something taking light and burning: a whoosh, crackling, a beam falling */
  river: () => { if (sfxHas('stream')) { sfx('stream', { pan: -0.2, delay: 0.1 }); sfx('splash', { pan: 0.3, vol: 0.55, delay: 1.2, rate: 1.1 }); sfx('plop', { pan: -0.3, vol: 0.5, delay: 2.4 }); return; } [0.2, 0.9, 1.6, 2.3].forEach((d, i) => noiseHit(900 + i * 100, 0.6, 0.6, 0.06, -0.2, d)); },   /* a river or pool: running water and a splash (Golden Table)  */
  oxen: () => { if (sfxHas('cow')) { sfx('cow', { rate: 0.75, pan: -0.3, delay: 0.1 }); sfx('clink', { vol: 0.5, delay: 0.8 }); sfx('cow', { rate: 0.85, pan: 0.35, delay: 1.7 }); sfx('hoofstep', { vol: 0.7, delay: 2.6, rate: 0.8 }); return; } tone(110, 90, 1.0, "sawtooth", 0.03, -0.3, 0.1); },   /* oxen lowing, a chain, a hoof */
  donkey: () => { if (!sfx('donkey', { delay: 0.1 })) tone(380, 160, 1.2, "sawtooth", 0.03, 0, 0.1); },
  type: () => { if (!typingKeys(10)) for (let i = 0; i < 10; i++) noiseHit(2600, 3, 0.04, 0.08, 0.1, i * 0.13); },
  dig: () => { [0, 0.45, 0.9].forEach((d) => { noiseHit(180, 1.2, 0.22, 0.09, 0.1, d); noiseHit(900, 2, 0.08, 0.04, 0.1, d + 0.1); }); },   /* a spade in soft earth, and the soil patted down */
  boom: () => { if (sfxHas('boom')) { [0, 0.9, 1.9, 3.2].forEach((d, i) => sfx('boom', { pan: i % 2 ? 0.3 : -0.3, delay: d, rate: 1 - i * 0.05 })); return; } [0, 0.9, 1.9, 3.2].forEach((d, i) => { tone(120 - i * 10, 50, 0.5, "sine", 0.1, i % 2 ? 0.3 : -0.3, d); noiseHit(300, 0.6, 0.6, 0.09, 0, d); noiseHit(3400, 3, 0.9, 0.025, 0.2, d + 0.25); }); },   /* fireworks bursting */
  /* added 10 December 2026 (sound sheets): look names the games ask for that had no engine sound, each from the kit (rule 10). A game's own table still wins. */
  door: () => { if (sfxHas('door_open')) { sfx('door_open'); sfx('door_close', { delay: 1.6, vol: 0.8 }); return; } noiseHit(380, 4, 0.1, 0.12, 0, 0.2); },
  shutter: () => { if (sfxHas('door_open')) { sfx('door_open', { rate: 1.15, vol: 0.9 }); return; } noiseHit(600, 3, 0.1, 0.1, 0, 0.2); },
  drum: () => { if (sfxHas('drum')) { sfx('drum', { vol: 1.1 }); sfx('drum', { delay: 0.9, rate: 0.92 }); return; } tone(95, 55, 0.5, "sine", 0.1, 0, 0.1); },
  gull: () => { if (sfxHas('gull')) { sfx('gull', { pan: -0.3, delay: 0.2 }); sfx('gull', { pan: 0.4, delay: 1.5, rate: 1.08, vol: 0.8 }); return; } tone(1500, 900, 0.35, "sawtooth", 0.02, 0, 0.2); },
  hoof: () => { if (sfxHas('hoofstep')) { for (let i = 0; i < 4; i++) sfx('hoofstep', { pan: 0.2, vol: 0.9, delay: i * 0.4 }); return; } noiseHit(300, 3, 0.06, 0.1, 0.2, 0.1); },
  jackass: () => LOOK_SOUNDS.donkey(),
  glass: () => { if (sfxHas('glass_break')) { sfx('glass_break', { vol: 0.8 }); return; } noiseHit(3600, 3, 0.2, 0.08, 0, 0.1); },
  iron: () => { if (sfxHas('clink')) { for (const d of [0.1, 0.5]) sfx('clink', { vol: 1.1, rate: 0.8, delay: d }); return; } clink(); },
  page: () => LOOK_SOUNDS.paper(),
  card: () => LOOK_SOUNDS.paper(),
  pen: () => { if (sfxHas('paper')) { sfx('paper', { vol: 0.6, rate: 1.3 }); return; } noiseHit(3600, 1, 0.5, 0.04, 0, 0.1); },
  tissue: () => LOOK_SOUNDS.paper(),
  hat: () => LOOK_SOUNDS.cloth(),
  canvas: () => LOOK_SOUNDS.cloth(),
  flap: () => LOOK_SOUNDS.cloth(),
  flags: () => LOOK_SOUNDS.cloth(),
  board: () => LOOK_SOUNDS.wood(),
  stick: () => LOOK_SOUNDS.wood(),
  click: () => { if (sfxHas('latch')) { sfx('latch'); return; } noiseHit(2400, 4, 0.04, 0.1, 0, 0.1); },
  lamp: () => LOOK_SOUNDS.click(),
  snuff: () => LOOK_SOUNDS.click(),
  tap: () => LOOK_SOUNDS.click(),
  boil: () => { if (sfxHas('bubble')) { for (const d of [0, 0.5, 1.1, 1.6]) sfx('bubble', { vol: 0.7, delay: d }); return; } noiseHit(900, 1, 1.2, 0.05, 0, 0.1); },
  cup: () => LOOK_SOUNDS.clink(),
  sizzle: () => { if (sfxHas('fire')) { sfx('fire', { vol: 0.7, rate: 1.3 }); return; } noiseHit(5000, 0.6, 1.2, 0.04, 0, 0.1); },
  candle: () => { if (sfxHas('ignite')) { sfx('ignite', { vol: 0.4 }); return; } noiseHit(2000, 1, 0.3, 0.03, 0, 0.1); },
  rope: () => { if (sfxHas('creak')) { sfx('creak', { rate: 1.3, vol: 0.7 }); return; } noiseHit(1100, 2, 0.4, 0.05, 0, 0.1); },
  line: () => LOOK_SOUNDS.rope(),
  windlass: () => { if (sfxHas('creak')) { sfx('creak', { rate: 0.8 }); sfx('clink', { delay: 0.6, vol: 0.8, rate: 0.9 }); sfx('creak', { rate: 0.85, delay: 1.2 }); return; } shipCreak(); },
  crank: () => LOOK_SOUNDS.windlass(),
  valve: () => { if (sfxHas('steam_hiss')) { sfx('steam_hiss', { vol: 0.8 }); return; } noiseHit(4000, 0.7, 0.8, 0.05, 0, 0.1); },
  flag: () => { noiseHit(1400, 0.7, 1.6, 0.05, 0.1, 0.1); [0.4, 0.8, 1.2].forEach((d) => noiseHit(260, 3, 0.07, 0.06, 0, d)); },   /* a flag rope hauled through its pulley, and the cloth catching the wind */
};
export function lookSound(name) {
  if (!AU.ctx || !AU.on || AU.ctx.state !== "running") return;
  LOOK_SOUNDS[name]?.();
}
