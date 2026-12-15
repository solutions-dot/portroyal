/* engine/sfx.js: real recorded sound effects for every game (owner, 9 December 2026: "sound effects ... small files ... public free to use ... opening,
   closing, walking, picking up, dropping, gunshots").

   The sounds themselves are one small file, sfx/sfx.mp3 (about 1.2 MB, mono, 32 kbps), and its map, sfx/sfx.json. Every clip in it is CC0 (public domain),
   from OpenGameArt and archive.org (the CC0 "Gold Tape" sound effects); the sources and authors are in shared/sfx/CREDITS.md, and tools/audio/make-sfx.mjs builds both from tools/audio/sfx-kit.json.
   tools/build.mjs copies shared/sfx/ into every game's site folder, so a game ships it with no code of its own.

   How it fits with the code-made sounds in engine/audio.js (rule 10: one model for all games):
     - audioInit() starts the download (sfxLoad) as soon as sound is on; play never waits for it.
     - sfx(name, opts) plays a recorded sound and returns true. It returns false when the kit has not arrived (or the name is unknown), and the caller
       then plays the code-made sound it always had. So a missing or blocked file only means the old sounds, never silence or an error.
     - stepSound, pickUp, putDown, doorSound, the look sounds and the films' sound cues (sfxCue) already call it, so every game gets them.

   sfx(name, { vol, pan, at, range, far, rate, jitter, delay, pick })
     vol    0..1 loudness for this play (the kit's own level for the name is applied too)
     at     a position {x,y,z}: pan and loudness from where it is relative to the camera (placeAt in engine/audio.js); range is its reach in metres
     far    0 near .. 1 far: softer and duller, as a distant shot is
     rate   pitch and speed (1 = as recorded); jitter 0.06 is a random 6 per cent either way so repeats do not sound alike (0 turns it off)
     delay  seconds from now; pick forces one variant
   Names: step_dirt step_stone step_wood step_sand step_grass step_gravel step_water, pickup putdown coins cloth paper page bookopen bookclose clink latch
   keys, door_open door_close creak gate, hammer anvil chop tool wood_break wood_fall thud metal_slam splash plop bike_bell bike_horn bike_spokes,
     oar_dip oarlock dip bubble pour ship_creak wave sea_loop bell bell_small whistle_steam whistle_toot horn chuff steam_hiss gull fire wind drum, donkey cow hoofstep stream river_loop fire_loop ignite type_key phone rifle,
   musket cannon cannon_hit crash boom hoof crowd applause, dog_bark dog_growl, and heli_loop (a loop: sfxLoop). (The full list with sources is shared/sfx/sfx.json.)

   musketShot(o) and musketVolley(o) and cannonShot(o) are the gunfire a game calls, and sfxCue(what) plays a film's sound cue ("shot", "volley",
   "hoof", "steps", "crowd", "door", "page", "splash", "creak", "cheer", "iron", "gavel", "oars", "wave", "bell", "horn", "drum", "gull", "wind", "fire", "type", "phone", "donkey", "cow"; anything else returns false and the game plays its own). */
import { AU, out, placeAt } from './audio.js';

const TRIM = 0.4;      /* every recorded sound is scaled by this (they are cut to peak at -1 dB, and the old code-made sounds sit much lower) */
const MAX_LIVE = 24;   /* at most this many recorded sounds at once, so a volley or a crowd of steps cannot pile up on a phone */
let live = 0, loading = null;
const last = {};

export function sfxLoad() {
  if (loading || !AU.ctx) return loading;
  const base = (typeof document !== 'undefined' && document.baseURI) || '';
  loading = Promise.all([fetch(new URL('sfx/sfx.json', base)).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))), fetch(new URL('sfx/sfx.mp3', base)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))])
    .then(([map, data]) => new Promise((ok, no) => AU.ctx.decodeAudioData(data, (buf) => ok({ map, buf }), no)))
    .then(({ map, buf }) => { AU.sfx = { names: map.names, buf }; try { AU.onSfx?.(); } catch (e) { /* a bed layer must never stop the kit */ } return true; })
    .catch(() => { AU.sfxFailed = true; return false; });   /* no kit: every caller falls back to the code-made sound */
  return loading;
}
export const sfxReady = () => !!AU.sfx;
export const sfxHas = (name) => !!(AU.sfx && AU.sfx.names[name]);

export function sfx(name, o = {}) {
  if (!AU.ctx || !AU.on || AU.ctx.state !== 'running' || !AU.sfx) return false;
  const n = AU.sfx.names[name]; if (!n) return false;
  if (live >= MAX_LIVE) return true;   /* handled: too many at once, so this one is dropped and the old sound does not play on top */
  const c = AU.ctx;
  let i = o.pick ?? (Math.random() * n.v.length | 0);
  if (o.pick == null && n.v.length > 1 && i === last[name]) i = (i + 1 + (Math.random() * (n.v.length - 1) | 0)) % n.v.length;   /* never the same variant twice running */
  last[name] = i;
  const [start, len] = n.v[i];
  let pan = o.pan || 0, vol = (o.vol ?? 1) * n.vol * TRIM;
  if (o.at) { const P = placeAt(o.at, undefined, { far: o.range || 60, floor: 0.2 }); pan = P.pan; vol *= P.vol; }
  const far = o.far || 0; vol *= 1 - 0.55 * far;
  const jit = o.jitter ?? 0.06, rate = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * jit);
  const src = c.createBufferSource(); src.buffer = AU.sfx.buf; src.playbackRate.value = rate;
  const g = out(pan); g.gain.value = vol;
  if (far > 0.02) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 13000 - far * 11500; src.connect(lp); lp.connect(g); } else src.connect(g);
  live++; src.onended = () => { live--; held.delete(H); };
  const H = { src, g }; if (len > 4) held.add(H);   /* a long clip (the Last Post) is kept so sfxHush() can stop it when a film is skipped or left */
  src.start(c.currentTime + 0.01 + (o.delay || 0), start, len);
  return true;
}
const held = new Set();
/* stop every long recorded clip still sounding, with a short fade: a film's director calls it when the film stops, so a bugle never plays on after a skip */
export function sfxHush(fade = 0.4) {
  if (!AU.ctx) return;
  const t = AU.ctx.currentTime;
  for (const H of held) { try { H.g.gain.cancelScheduledValues(t); H.g.gain.setValueAtTime(H.g.gain.value, t); H.g.gain.linearRampToValueAtTime(0, t + fade); H.src.stop(t + fade + 0.05); } catch { } }
  held.clear();
}

/* a looping sound (a helicopter's rotors): sfxLoop('heli_loop', { dest, vol }) starts it at once into dest (default: the master) and returns
   { src, gain, stop() }, or null if the kit has not arrived (the caller keeps its code-made sound). src.playbackRate is the pitch, for a Doppler shift. */
export function sfxLoop(name, { dest, vol = 1 } = {}) {
  if (!AU.ctx || !AU.sfx) return null;
  const n = AU.sfx.names[name]; if (!n || !n.loop) return null;
  const c = AU.ctx, [start, len] = n.v[0], src = c.createBufferSource(), g = c.createGain();
  src.buffer = AU.sfx.buf; src.loop = true; src.loopStart = start; src.loopEnd = start + len; g.gain.value = vol * n.vol * TRIM;
  src.connect(g); g.connect(dest || AU.master); src.start(0, start);
  return { src, gain: g, stop() { try { src.stop(); } catch (e) { /* already stopped */ } src.disconnect(); g.disconnect(); } };
}

/* sfxBurst(name, seconds, { vol, fade }): a kit loop for a few seconds, faded in and out (a plant's machines, an old record's crackle). false when the kit or the loop is missing. */
export function sfxBurst(name, seconds = 5, { vol = 1, fade = 0.5 } = {}) {
  const L = sfxLoop(name, { vol: 0 }); if (!L) return false;
  const c = AU.ctx, t = c.currentTime, n = AU.sfx.names[name], peak = vol * n.vol * TRIM;
  L.gain.gain.setValueAtTime(0, t); L.gain.gain.linearRampToValueAtTime(peak, t + fade); L.gain.gain.setValueAtTime(peak, t + Math.max(fade, seconds - fade)); L.gain.gain.linearRampToValueAtTime(0, t + seconds);
  setTimeout(() => L.stop(), seconds * 1000 + 200);
  return true;
}

/* gunfire. A flintlock is a flash in the pan and a crack; the kit has four recorded black-powder shots, and rate and jitter make a volley ragged. */
export function musketShot(o = {}) { return sfx('musket', { vol: 1, jitter: 0.07, ...o, far: o.far ?? 0.1 }); }
export function musketVolley({ n = 6, spread = 0.07, far = 0.2, pan = 0, at, vol = 0.8 } = {}) {
  if (!sfxHas('musket')) return false;
  for (let i = 0; i < n; i++) sfx('musket', { delay: i * spread + Math.random() * 0.05, pan: at ? undefined : Math.max(-0.9, Math.min(0.9, pan - 0.3 + Math.random() * 0.6)), at, far, vol: vol * (0.75 + Math.random() * 0.25), jitter: 0.1 });
  return true;
}
export function cannonShot(o = {}) { return sfx('cannon', { jitter: 0.05, ...o }); }

/* a film's named sound cue (the `sounds: [[second, "volley"], ...]` lists in each game's content.js). true: played here; false: the game plays its own. */
export function sfxCue(what) {
  if (!AU.sfx) return false;
  switch (what) {
    case 'shot': return musketShot({ far: 0.55, vol: 0.9 });
    case 'volley': return musketVolley({ n: 6, far: 0.15 });
    case 'hoof': return sfx('hoof');
    case 'steps': { const fl = ({ sand: 'step_sand', grass: 'step_grass', wood: 'step_wood', stone: 'step_stone', tile: 'step_stone', concrete: 'step_stone', dirt: 'step_dirt', gravel: 'step_gravel' })[AU.lastFloor] || 'step_dirt';   /* the ground the player last walked on (10 December 2026) */
      for (let i = 0; i < 5; i++) sfx(fl, { delay: i * 0.55, pan: 0.2, vol: 0.8 }); return true; }
    case 'hearth': return sfxBurst('fire_loop', 9, { vol: 0.8 });          /* a steady fire, not the burning-down cue (was a copy in four games) */
    case 'hearthlow': return sfxBurst('fire_loop', 10, { vol: 0.3 });
    case 'murmur': return sfxBurst('crowd_murmur', 9, { vol: 1 });         /* a quiet uneasy crowd */
    case 'stream': return sfxBurst('river_loop', 11, { vol: 0.5 });        /* a stream or river far off */
    case 'paddle': if (!sfx('oar_dip', { pan: 0.3, vol: 0.8 })) return false; sfx('oar_dip', { pan: 0.3, vol: 0.8, delay: 1.1 }); sfx('oar_dip', { pan: 0.3, vol: 0.7, delay: 2.2 }); return true;   /* a paddle only, no rowlock: a dugout canoe */
    case 'thud': return sfx('thud');
    case 'crowd': return sfx('crowd');
    case 'cheer': sfx('applause', { vol: 0.8 }); return false;   /* clapping under the game's own cheer, which still plays */
    case 'door': return sfx('door_open');
    case 'page': return sfx('page');
    case 'splash': return sfx('splash');
    case 'creak': return sfx('ship_creak') || sfx('creak', { rate: 0.85 });
    case 'oars': for (let i = 0; i < 3; i++) { sfx('oar_dip', { pan: 0.4, delay: i * 1.1, vol: 0.9 }); sfx('oarlock', { pan: 0.35, delay: i * 1.1 + 0.55, vol: 0.8 }); } return true;
    case 'wave': return sfx('wave');
    case 'wheels': return sfx('cart_wheels', { rate: 1.15, vol: 0.7 });   /* something on wheels rolled away: a cart, a trolley, airport steps */
    case 'block': return sfx('rig_block');   /* a rope running through a ship's block (a wood pulley creak) */
    case 'sail': return sfx('sail_flap');    /* canvas filling and slatting */
    case 'bell': return sfx('bell', { vol: 0.85 });
    case 'bugle': return sfx('last_post', { jitter: 0 });   /* the opening of the Last Post (US Marine Corps bugler, public domain): a real recording, never a pitch-shifted one */
    case 'horn': return sfx('horn');
    case 'type': return typingKeys(8);
    case 'phone': return sfx('phone');
    case 'donkey': return sfx('donkey');
    case 'cow': return sfx('cow', { rate: 0.9 });
    case 'drum': return sfx('drum', { vol: 1.1 });
    case 'gull': return sfx('gull', { pan: Math.random() * 1.2 - 0.6 });
    case 'wind': return sfx('wind');
    case 'fire': sfx('ignite', { vol: 0.7 }); sfx('fire', { delay: 0.3 }); sfx('fire', { delay: 1.8, rate: 0.88, vol: 0.8 }); return sfx('wood_fall', { delay: 2.4, vol: 0.6 });   /* something taking light and burning down */
    case 'needle': return sfx('needle_drop');   /* a record's needle landing in the groove */
    case 'crackle': return sfxBurst('vinyl_crackle', 6, { vol: 0.8 });   /* the surface noise of an old record */
    case 'machine': return sfxBurst('press_machine', 8, { vol: 0.8 });   /* a pressing plant's machines, for a few seconds */
    case 'thunder': return sfx('thunder');
    case 'debris': return sfx(['bricks', 'glass_break', 'splinters', 'bins', 'pipes'][Math.random() * 5 | 0], { rate: 0.9 + Math.random() * 0.25 });
    case 'wagon': return sfxBurst('horse_wagon', 8, { vol: 0.8 });   /* a horse and wagon rolling past (a stand-in for a mule cart) */
    case 'tram': return sfxBurst('trolley', 8, { vol: 0.8 });   /* a trolley on its rails */
    case 'jetstart': return sfx('jet_start');   /* an engine spooling up from cold */
    case 'touchdown': return sfx('jet_land');   /* a jet's wheels meeting the runway and the engines swelling */
    case 'quake': return sfxBurst('quake_loop', 8, { vol: 0.9 });   /* a long low earth rumble */
    case 'collapse': return sfx('buildings_fall');   /* walls and roofs coming down */
    case 'abeng': return sfx('cow_horn');   /* a cow horn blown: STAND-IN for the abeng, a Maroon cow horn (no recording of a real abeng is in the kit) */
    case 'brake': return sfx('train_brake');   /* train wheels stopping hard, rusty squeaks */
    case 'clatter': return sfxBurst('rail_clatter', 8, { vol: 0.8 });   /* train wheels clicking on the rails */
    case 'steamstop': return sfx('steam_stop');   /* a locomotive stopping hard with a gust of steam */
    case 'birds': return sfxBurst('birds_day', 8, { vol: 0.8 });   /* daytime birds chirping outside */
    case 'nightbirds': return sfxBurst('jungle_night', 8, { vol: 0.8 });   /* a warm night: insects, frogs and a bird or two */
    case 'rooster': return sfx('rooster');
    case 'hens': return sfx('hens', { vol: 0.45, far: 0.35 });   /* a few hens in a yard: soft and a little off (owner, 11 December 2026: "too loud ... when not standing close to them") */
    case 'owl': return sfx('owl');   /* a great horned owl: a stand-in for a Jamaican owl */
    case 'static': return sfx('radio_static');
    case 'tuning': return sfx('radio_tuning');   /* a shortwave radio tuned across the dial */
    case 'teletype': return sfxBurst('teletype', 8, { vol: 0.8 });   /* a teletype or printing machine */
    case 'morse': return sfx('morse');   /* Morse code in a steady tone (practice audio); not any real message */
    case 'bus': return sfxBurst('bus_idle', 8, { vol: 0.9 });   /* a diesel bus idling (a school bus: a stand-in for a 1950s city bus) */
    case 'bulldozer': return sfxBurst('bulldozer', 8, { vol: 0.9 });
    case 'oldcar': return sfx('old_car');   /* a large 1940s car drives by */
    case 'carhorn': return sfx('old_car_horn');
    case 'jet': return sfxBurst('jet_roar', 8, { vol: 0.7 });   /* a jet's roar for a few seconds (Air Jamaica's last landing asked for 'jet' and had nothing) */
    case 'iron': return sfx('clink');
    case 'gavel': return sfx('thud', { rate: 1.1 });
    default: return false;
  }
}

/* A water vessel (pail, jar, bucket, calabash, gourd, can) lifted or set down. Called by the carry code with the item's name and 'lift' or 'set'.
   Lifted from the water: a dip and a glug. Set down full: a slosh and a plop. Returns false for anything else. */
const VESSEL = /pail|jar|bucket|calabash|gourd|water/i;
export function fillSound(name, when = 'set') {
  if (!name || !VESSEL.test(String(name)) || !AU.sfx) return false;
  if (when === 'lift') { sfx('dip', { vol: 0.7, delay: 0.1 }); sfx('bubble', { vol: 0.6, delay: 0.6 }); }
  else { sfx('bubble', { vol: 0.7, delay: 0.05 }); sfx('plop', { vol: 0.5, delay: 0.3 }); }
  return true;
}

/* A run of typewriter keys at an uneven pace, then (bell = true) the little bell at the end of the line. Returns false when the kit is missing. */
export function typingKeys(n = 9, { bell = true, at = null, pan = 0.1, vol = 1 } = {}) {
  if (!AU.sfx || !sfxHas('type_key')) return false;
  let t = 0;
  for (let i = 0; i < n; i++) { sfx('type_key', { delay: t, pan, vol, at: at || undefined, jitter: 0.1 }); t += 0.11 + (i % 4) * 0.03 + Math.random() * 0.05; }
  if (bell) sfx('bell_small', { delay: t + 0.1, vol: 0.5, pan, at: at || undefined });
  return true;
}

/* A ship under way (a steamship's engine beat and the wash of her wake), for any film or scene where a ship moves. level 0..1 is how fast she goes;
   call it every frame while she moves and shipSound(0) when the scene pauses or stops. Loops from the kit (chuff, sea_loop) fade with the level. */
const SHIP = { chuff: null, wake: null, off: 0 };
export function shipSound(level = 0) {
  if (!AU.ctx || !AU.sfx || !AU.on || AU.ctx.state !== 'running') return false;
  const l = Math.max(0, Math.min(1, level)), t = AU.ctx.currentTime;
  if (l > 0.02) {
    clearTimeout(SHIP.off);
    if (!SHIP.chuff) { SHIP.chuff = sfxLoop('chuff', { vol: 0 }); SHIP.wake = sfxLoop('sea_loop', { vol: 0 }); }
    if (!SHIP.chuff) return false;
    const base = (name) => AU.sfx.names[name].vol * TRIM;
    SHIP.chuff.gain.gain.setTargetAtTime(base('chuff') * (0.25 + 0.75 * l), t, 0.5);
    if (SHIP.wake) SHIP.wake.gain.gain.setTargetAtTime(base('sea_loop') * l * 0.9, t, 0.5);
    return true;
  }
  if (SHIP.chuff && !SHIP.off) {
    SHIP.chuff.gain.gain.setTargetAtTime(0, t, 0.3); if (SHIP.wake) SHIP.wake.gain.gain.setTargetAtTime(0, t, 0.3);
    SHIP.off = setTimeout(() => { SHIP.chuff?.stop(); SHIP.wake?.stop(); SHIP.chuff = SHIP.wake = null; SHIP.off = 0; }, 1200);
  }
  return false;
}
