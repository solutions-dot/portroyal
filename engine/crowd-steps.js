/* engine/crowd-steps.js: the footsteps of people walking nearby (owner, 9 December 2026: "sound effects to add to the crowd ... walking").
   Until now only the player's own feet made a sound. engine/ambient.js calls crowdStep(n, dt, W, O) for every person it moves; a person who walks within
   RANGE metres of the player puts a recorded step down each stride (engine/sfx.js), softer and more to one side the farther and more sideways they are.
   At most MAX_NEAR people are heard at once (the nearest), so a crowd is a soft patter, not a drumroll. A game that knows its ground gives the
   people's kind: createAmbient({ footKind: (x, z) => 'stone' }) with 'sand', 'grass', 'dirt', 'stone', 'wood', 'gravel' or 'water' (default 'dirt'). */
import { sfx, sfxReady, sfxHas } from './sfx.js';
import { AU } from './audio.js';

export const CROWD_STEP = { range: 11, max: 3, stride: 0.72, run: 1.05, level: 0.45 };
let frameNo = -1, heard = 0;

export function crowdStep(n, dt, W, O = {}) {
  const a = n.amb; if (!a) return;
  const px = n.x, pz = n.z, d0 = a.sd === undefined ? 0 : Math.hypot(px - a.sx, pz - a.sz); a.sx = px; a.sz = pz;
  if (!a.walking || a.gone || !sfxReady() || !AU.on || dt <= 0) { a.sd = 0; return; }
  const dx = px - W.px, dz = pz - W.pz, dist = Math.hypot(dx, dz); if (!(dist < CROWD_STEP.range)) return;
  const speed = d0 / dt, stride = speed > 1.8 ? CROWD_STEP.run : CROWD_STEP.stride;
  a.sd = (a.sd || 0) + d0; if (a.sd < stride) return; a.sd -= stride;
  const now = (O.frame ?? 0) | 0; if (now !== frameNo) { frameNo = now; heard = 0; } if (heard >= CROWD_STEP.max) return; heard++;
  const near = 1 - dist / CROWD_STEP.range, v = W.view, pan = v ? Math.max(-0.8, Math.min(0.8, (dx * Math.cos(v.yaw) - dz * Math.sin(v.yaw)) / (dist || 1))) : 0;
  const kind0 = (O.footKind && O.footKind(px, pz)) || AU.lastFloor || 'dirt', kind = kind0 === 'tile' || kind0 === 'concrete' ? 'stone' : kind0;   /* no footKind from the game: the ground the player last walked on (stone in a hall, wood on a deck), else dirt (10 December 2026) */
  if (!sfxHas('step_' + kind)) return;
  sfx('step_' + kind, { pan, vol: CROWD_STEP.level * near * near * (AU.voiceOn ? 0.6 : 1) + 0.03, rate: 0.95 + Math.random() * 0.1 });
}

/* walkerSteps(n, dt, W, O): the same footsteps for a game that moves its own people (Port Royal's Kofi, Melissa's walkers) instead of using engine/ambient.js
   (owner, 10 December 2026: "it needs to be standardised"). n needs x, z and a `walking` flag the game already keeps; W is { px, pz, view: { yaw } } (the player). Call it
   once per walker per frame, after the walker has moved. The ground is O.footKind(x, z) or the ground the player last walked on, exactly as for ambient people. */
export function walkerSteps(n, dt, W, O = {}) {
  n.amb = n.amb || {}; n.amb.walking = !!n.walking;
  crowdStep(n, dt, W, { ...O, frame: O.frame ?? ((typeof performance !== 'undefined' ? performance.now() : 0) / 8) });
}
