/* engine/audio.js: every sound is made in code with the Web Audio API, so games ship no audio files.
   Call soundPref(key) once, audioInit() on the first tap, then use the helpers. See docs/ENGINE.md. */
import { sfx, sfxHas, sfxLoad, sfxLoop } from './sfx.js';
import { watchActionButtons } from './action-sound.js';   /* recorded sound effects (engine/sfx.js); the code-made sounds below are what plays until they arrive, or if they never do */
export const AU = { ctx: null, master: null, on: true, ch: {}, crack: null };
export function soundPref(key) { AU.key = key; try { AU.on = localStorage.getItem(key) !== 'off'; } catch (e) { /* default on */ } hookFirstGesture(); }
/* The sound is made ready on the player's first tap or key, whatever button it was (29 November 2026, owner: no spoken words in Xaymaca chapter 5).
   A game used to call audioInit() only from its Start button, so a player who went to a chapter straight from the Chapters list had no audio context,
   and every recorded voice (dialogue, narration, film captions) stayed silent. Now every game gets it here, once. */
let gestureHooked = false;
function hookFirstGesture() {
  if (gestureHooked || typeof addEventListener !== 'function') return;
  gestureHooked = true;
  const evs = ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'click', 'keydown'];
  const go = () => { if (!AU.on) return; for (const e of evs) removeEventListener(e, go, true); audioInit(); };   /* a player with sound off is not woken: setSound(true) starts it */
  for (const e of evs) addEventListener(e, go, { capture: true, passive: true });
}
let sceneAudioScale = 1;
const masterLevel = () => AU.on ? 0.8 * sceneAudioScale : 0;
export function setSceneAudioScale(scale) {
  sceneAudioScale = scale;
  if (AU.master) AU.master.gain.setTargetAtTime(masterLevel(), AU.ctx.currentTime, 0.1);
}
export function setSound(on) { AU.on = on; try { localStorage.setItem(AU.key || 'game-sound', on ? 'on' : 'off'); } catch (e) { /* ignore */ } audioInit(); if (AU.master) AU.master.gain.setTargetAtTime(masterLevel(), AU.ctx.currentTime, 0.1); }
export function noiseSrc(kind) { const c = AU.ctx, len = c.sampleRate * 3, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); let l = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (kind === 'brown') { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w * 0.5; }
  const src = c.createBufferSource(); src.buffer = b; src.loop = true; src.start(); return src; }
export function chan(kind, type, f, q) { const c = AU.ctx, fl = c.createBiquadFilter(), g = c.createGain(); fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; g.gain.value = 0; noiseSrc(kind).connect(fl); fl.connect(g); g.connect(bedBus()); g.f = fl; return g; }
/* every background bed (sea, surf, wind, crowd, room, traffic) goes through one bus, well under the voices and one-shots (23 November 2026, owner: "all of the games have what sounds like the sea that drowns everything else out"). A bed's own level keeps its 0.05 to 0.35 range for the mix; noise at a given gain sounds far louder than a tone or a footstep at the same gain, and several beds play at once, so the bus brings them all down together. */
export const BED_BUS = 0.45;
function bedBus() { if (!AU.bedBus) { AU.bedBus = AU.ctx.createGain(); AU.bedBus.gain.value = BED_BUS; AU.bedBus.connect(AU.master); } return AU.bedBus; }
export function audioInit() { try { watchActionButtons();   /* a lift or set-down label on the action button plays its sound, in every game (engine/action-sound.js) */
  if (!AU.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; AU.ctx = new AC(); AU.master = AU.ctx.createGain(); AU.master.gain.value = masterLevel(); AU.master.connect(AU.ctx.destination);
      AU.ch.sea = chan('brown', 'lowpass', 800); AU.ch.surf = chan('white', 'bandpass', 2200, 0.4); AU.ch.wind = chan('white', 'bandpass', 650, 0.6); AU.ch.crowd = chan('white', 'bandpass', 480, 2.2); AU.ch.room = chan('brown', 'lowpass', 160);
      for (const k of ['sea', 'wind', 'crowd']) AU.ch[k].bed = k;   /* setG drives a recorded layer under these (bedLayer) */
      AU.ch.traffic = chan('brown', 'lowpass', 340, 0.8); lfoGain(AU.ch.traffic, 0.07, 0.35);   /* a town's far traffic: a low rolling hum that comes and goes (22 November 2026) */
      AU.ch.cricket = cricketBed();   /* night insects, one bed for every game (Kendal, Nanny and Melissa each made their own) */
      const n = AU.ctx.sampleRate * 0.03, b = AU.ctx.createBuffer(1, n, AU.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); AU.crack = b;
      { const m = AU.ctx.sampleRate * 0.22 | 0, sb = AU.ctx.createBuffer(1, m, AU.ctx.sampleRate), e = sb.getChannelData(0); let grain = 0; for (let i = 0; i < m; i++) { if (Math.random() < 0.004) grain = 0.6 + Math.random() * 0.4; grain *= 0.992; const env = Math.min(1, i / (m * 0.15)) * Math.pow(1 - i / m, 1.6); e[i] = (Math.random() * 2 - 1) * (0.35 + grain) * env; } AU.step = sb; } }
    if (typeof __DEV__ !== 'undefined' && __DEV__) window.__AU = AU;   /* dev builds: the test runners read the bed levels */
    if (AU.hold) AU.ctx.suspend(); else AU.ctx.resume(); sfxLoad(); if (!AU.wake) { AU.wake = () => { if (AU.ctx && !AU.hold && AU.ctx.state !== 'running') AU.ctx.resume(); };   /* a phone pauses sound for a call or when the player switches apps; the next touch or key brings it back, in every game (22 November 2026; it was Port Royal's alone) */
      for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, AU.wake, { passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) AU.wake(); }); } } catch (e) { AU.ctx = null; } }
/* Every sound held still, and let go again (Watch mode's Pause, engine/watch.js, 13 December 2026). The sound's own clock sleeps, so a voice, the music,
   the beds and every effect stop on the same sample and carry on from it; nothing wakes it while it is held (a tap, a key, coming back to the page). */
export function holdSound(on) { AU.hold = !!on; if (!AU.ctx) return null; try { const p = on ? AU.ctx.suspend() : AU.ctx.resume(); return p && p.then ? p.then(() => {}, () => {}) : null; } catch (e) { return null; } }   /* what it returns is done when the sound has really stopped or started (a moment later), or null with no sound */
/* A sound with a place (owner, 29 November 2026: "If other audio could benefit from that like the sounds in Melissa"). placeAt(position, camera) gives the
   left-right pan from where the spot is relative to the camera's view, and a loudness that falls a little with distance (never below `floor`, so a storm's
   bang still carries). setListener(camera) once, and a game's one-shots can pass only a position. The helicopter's own placing is engine/helicopter.js. */
export function setListener(cam) { AU.listener = cam; }
export function placeAt(pos, cam = AU.listener, { far = 60, floor = 0.75 } = {}) {
  if (!pos || !cam || !cam.matrixWorld) return { pan: 0, vol: 1, near: 1 };
  const dx = pos.x - cam.position.x, dy = pos.y - cam.position.y, dz = pos.z - cam.position.z, d = Math.hypot(dx, dy, dz) || 1, e = cam.matrixWorld.elements;
  const pan = Math.max(-0.85, Math.min(0.85, (dx * e[0] + dy * e[1] + dz * e[2]) / d)), near = Math.max(0, 1 - d / far);
  return { pan, vol: floor + (1 - floor) * near, near };
}
export function out(pan) { const c = AU.ctx, g = c.createGain(); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(AU.master); } else g.connect(AU.master); return g; }
export function gullCry() { if (sfx('gull', { pan: Math.random() * 1.6 - 0.8, rate: 0.9 + Math.random() * 0.25 })) return; const c = AU.ctx, t0 = c.currentTime + 0.05, o = out(Math.random() * 1.6 - 0.8), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.4; bp.connect(o); o.gain.value = 0.35 + Math.random() * 0.4;
  for (let i = 0, n = 2 + (Math.random() * 2 | 0); i < n; i++) { const s0 = t0 + i * 0.42, osc = c.createOscillator(), g = c.createGain(), vib = c.createOscillator(), vg = c.createGain(); osc.type = 'triangle';
    osc.frequency.setValueAtTime(1300, s0); osc.frequency.linearRampToValueAtTime(1750, s0 + 0.06); osc.frequency.exponentialRampToValueAtTime(950, s0 + 0.34); vib.frequency.value = 28; vg.gain.value = 45; vib.connect(vg); vg.connect(osc.frequency);
    g.gain.setValueAtTime(0.0001, s0); g.gain.exponentialRampToValueAtTime(0.16, s0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, s0 + 0.36); osc.connect(g); g.connect(bp); osc.start(s0); vib.start(s0); osc.stop(s0 + 0.4); vib.stop(s0 + 0.4); } }
let stepSide = 1;
const STEP_SFX = { sand: 'step_sand', grass: 'step_grass', wood: 'step_wood', stone: 'step_stone', tile: 'step_stone', concrete: 'step_stone', water: 'step_water', dirt: 'step_dirt', gravel: 'step_gravel' };   /* tile and concrete sound like stone (Sangster's Ministry sets Q.floor = 'tile') */
export function stepSound(k) { if (k) AU.lastFloor = STEP_SFX[k] ? k : AU.lastFloor; if (!AU.ctx || !AU.on || AU.ctx.state !== 'running' || !k) return;   /* AU.lastFloor: the ground the player last walked on; the background walkers use it unless the game gives a footKind (engine/crowd-steps.js) */   /* k: 'sand' | 'grass' | 'wood' | 'stone' | 'water' */
  const SK = STEP_SFX[k]; if (SK && sfx(SK, { pan: -stepSide * 0.12, vol: 0.85 + Math.random() * 0.3 })) { stepSide = -stepSide; return; }   /* a recorded footstep (engine/sfx.js), else the one made in code below */
  const c = AU.ctx, t0 = c.currentTime + 0.005; stepSide = -stepSide; const g = out(stepSide * 0.12), v = 0.85 + Math.random() * 0.3;
  const src = c.createBufferSource(); src.buffer = (k === 'sand' || k === 'grass' || k === 'water') && AU.step ? AU.step : AU.crack;   /* a sound's buffer can be set only once, so every kind picks its buffer here */ const f = c.createBiquadFilter();
  if (k === 'sand' || k === 'grass') { f.type = 'lowpass'; f.frequency.value = k === 'sand' ? 700 + Math.random() * 300 : 1600; src.playbackRate.value = 0.9 + Math.random() * 0.2; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.16 * v, t0 + 0.045); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24); }
  else if (k === 'water') { f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(500, t0); f.frequency.exponentialRampToValueAtTime(1800, t0 + 0.12); f.frequency.exponentialRampToValueAtTime(700, t0 + 0.5); src.playbackRate.value = 0.55 + Math.random() * 0.15; src.loop = true; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.3 * v, t0 + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6); src.connect(f); f.connect(g); src.start(t0); src.stop(t0 + 0.65); return; }
  else if (k === 'wood') { f.type = 'bandpass'; f.frequency.value = 420 + Math.random() * 120; f.Q.value = 1.4; src.playbackRate.value = 0.5; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.26 * v, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(130, t0); o.frequency.exponentialRampToValueAtTime(70, t0 + 0.09); og.gain.setValueAtTime(0.16 * v, t0); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16); o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + 0.2); }
  else { f.type = 'bandpass'; f.frequency.value = 1100 + Math.random() * 400; f.Q.value = 0.9; src.playbackRate.value = 0.8; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.17 * v, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11); }
  src.connect(f); f.connect(g); src.start(t0); src.stop(t0 + 0.3); }
export function crackle() { const c = AU.ctx, s0 = c.currentTime, src = c.createBufferSource(), hp = c.createBiquadFilter(), g = out(0.3); src.buffer = AU.crack; src.playbackRate.value = 0.6 + Math.random(); hp.type = 'highpass'; hp.frequency.value = 1400; g.gain.value = 0.05 + Math.random() * 0.12; src.connect(hp); hp.connect(g); src.start(s0); }
export function chirp() { const c = AU.ctx, t0 = c.currentTime + 0.02, o = out(Math.random() * 1.4 - 0.7); o.gain.value = 0.5;
  for (let i = 0; i < 3; i++) { const s0 = t0 + i * 0.13, osc = c.createOscillator(), g = c.createGain(); osc.frequency.setValueAtTime(2600, s0); osc.frequency.exponentialRampToValueAtTime(3700, s0 + 0.07); g.gain.setValueAtTime(0.0001, s0); g.gain.exponentialRampToValueAtTime(0.05, s0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s0 + 0.08); osc.connect(g); g.connect(o); osc.start(s0); osc.stop(s0 + 0.1); } }
export function cue(kind) { if (!AU.ctx) return; const c = AU.ctx, t0 = c.currentTime + 0.05, notes = { begin: [[293.66, 0], [369.99, 0.35], [440, 0.7], [587.33, 1.05]], sad: [[293.66, 0], [349.23, 0.5], [440, 1.0], [392, 1.6]], end: [[440, 0], [369.99, 0.6], [329.63, 1.2], [293.66, 1.8]] }[kind];
  if (!notes) return;   /* a cue name the kit plays (needle, crackle, machine, thunder...) when the kit is missing: silence, never an error in a film */
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.connect(AU.master);
  for (const [f, dt] of notes) for (const det of [0, 7]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = det; g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(0.05, t0 + dt + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 2.4); o.connect(g); g.connect(lp); o.start(t0 + dt); o.stop(t0 + dt + 2.5); } }
/* Recorded engine loops (CC0 "Gold Tape" aircraft recordings in the kit: jet_idle, jet_roar, prop_idle, prop_cruise). recEngine(key, [idle, loud], L) crossfades two loops
   by how hard the engines push (0 silent, 0.2 an idle, 1 full power), nudging their speed up with the power as a real engine's note rises, and stops them when L is 0.
   Returns true when the recorded loops are playing, so the code-made engine can keep to a low body. No kit: false, and nothing changes. */
const ENG = {};
function recEngine(key, names, L) {
  if (!AU.ctx || !AU.sfx || !names.every((n) => AU.sfx.names[n])) return false;
  let E = ENG[key]; const t = AU.ctx.currentTime;
  if (L <= 0) { if (E) { for (const l of E.l) l.gain.gain.setTargetAtTime(0, t, 0.25); clearTimeout(E.off); E.off = setTimeout(() => { if (ENG[key] === E) { E.l.forEach((l) => l.stop()); ENG[key] = null; } }, 1500); } return false; }
  if (!E) { const l = names.map((n) => sfxLoop(n, { dest: bedBus(), vol: 0 })); if (l.some((x) => !x)) { l.forEach((x) => x && x.stop()); return false; } E = ENG[key] = { l, off: 0 }; l.forEach((x) => (x.gain.gain.value = 0)); }
  clearTimeout(E.off);
  const k = Math.max(0, Math.min(1, (L - 0.25) / 0.55)), idle = 0.35 * (1 - k) * Math.min(1, L * 5), loud = 0.4 * k * k * (3 - 2 * k) * Math.min(1, L * 2);   /* idle fades into the roar between 25 and 80 per cent. The recorded loops are about -15 dB RMS and go through the bed bus, so these top out near -30 dBFS: under speech, as the code-made engine was balanced (owner, 30 November 2026) */
  E.l[0].gain.gain.setTargetAtTime(idle, t, 0.25); E.l[1].gain.gain.setTargetAtTime(loud, t, 0.25);
  E.l[0].src.playbackRate.setTargetAtTime(0.9 + 0.35 * L, t, 0.4); E.l[1].src.playbackRate.setTargetAtTime(0.85 + 0.3 * L, t, 0.4);
  return true;
}
/* propEngines(level): piston-engined airliners (Star Ariel's Tudor; owner, 9 December 2026: "Star Ariel's Tudor: no sound at all, parked or flying"). Same use as
   jetEngines: call it every frame with 0 to 1 (how hard they push and how near they are), 0 when it pauses or stops. Recorded four-engine props when the kit has
   them (idle, and the steady drone of cruise); otherwise a code-made drone: four slightly different low saws with a beat between them and a soft blade throb. */
const PROP = { n: null };
export function propEngines(level = 0) {
  if (!AU.ctx || AU.ctx.state !== 'running') return;
  const L = Math.max(0, Math.min(1, level)), t = AU.ctx.currentTime, rec = recEngine('prop', ['prop_idle', 'prop_cruise'], L);
  if (!PROP.n) {
    if (L <= 0) return;
    const c = AU.ctx, out = c.createGain(); out.gain.value = 0; out.connect(bedBus());
    const amp = c.createGain(); amp.gain.value = 0.7; amp.connect(out);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.connect(amp);
    const oscs = [68, 70.2, 72.5, 74.1].map((f) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; g.gain.value = 0.2; o.connect(g); g.connect(lp); o.start(); return o; });
    const throb = c.createOscillator(), tg = c.createGain(); throb.frequency.value = 17; tg.gain.value = 0.3; throb.connect(tg); tg.connect(amp.gain); throb.start();   /* the blades' beat: the drone's loudness shivers 0.7 +/- 0.3 */
    PROP.n = { out, oscs, lp };
  }
  const p = PROP.n; p.out.gain.setTargetAtTime(rec ? 0 : 0.045 * L, t, 0.3);   /* the code-made drone only when the recorded ones are not there */
  for (const o of p.oscs) o.detune.setTargetAtTime(L * 300, t, 0.5);
  p.lp.frequency.setTargetAtTime(300 + 500 * L, t, 0.4);
}
/* jetEngines(level): the continuous sound of jet engines, for any game with a jet in a scene (Air Jamaica's take-off; owner, 30 November 2026: "i dont hear
   any engines roaring"). level 0 to 1 is how hard they push and how near they are: 0 is silent, about 0.2 an idle's low rumble, 1 the full roar of a take-off run.
   Three parts that rise together: a low rumble (brown noise), a rushing roar (white noise whose band climbs with power), and a thin turbine whine. Call it
   every frame while the scene plays, and jetEngines(0) when it pauses or stops. The parts are made once, on the first call with sound running. They go
   through the bed bus, so they sit under voices like the other beds, and the shared master mutes them with Sound off. */
const JET = { n: null };
export function jetEngines(level = 0) {
  if (!AU.ctx || AU.ctx.state !== 'running') return;
  const L = Math.max(0, Math.min(1, level));
  if (L <= 0) recEngine('jet', ['jet_idle', 'jet_roar'], 0);   /* the recorded loops stop with the engines */
  if (!JET.n) {
    if (L <= 0) return;
    const c = AU.ctx, out = c.createGain(); out.gain.value = 1; out.connect(bedBus());
    const rumble = chan('brown', 'lowpass', 180), roar = chan('white', 'bandpass', 900, 0.5), hiss = chan('white', 'highpass', 3200);
    for (const ch of [rumble, roar, hiss]) { ch.disconnect(); ch.connect(out); }
    const whine = c.createOscillator(), wg = c.createGain(); whine.type = 'sawtooth'; whine.frequency.value = 420; wg.gain.value = 0; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 900; wf.Q.value = 3; whine.connect(wf); wf.connect(wg); wg.connect(out); whine.start();
    JET.n = { out, rumble, roar, hiss, whine, wg, wf };
  }
  const j = JET.n, t = AU.ctx.currentTime; j.out.gain.setTargetAtTime(recEngine('jet', ['jet_idle', 'jet_roar'], L) ? 0.22 : 0.6, t, 0.2);   /* with the recorded jet under it the code-made one keeps only its low body */   /* the whole engine sound sits 4 dB under its parts' own levels: at full power it was about 9 dB over a film's score and only 8 under the narrator */
  j.rumble.gain.setTargetAtTime(0.7 * L, t, 0.25);
  j.roar.gain.setTargetAtTime(0.5 * L * L, t, 0.25);
  j.roar.f.frequency.setTargetAtTime(500 + 1500 * L, t, 0.25);
  j.hiss.gain.setTargetAtTime(0.06 * L * L * L, t, 0.25);
  j.whine.frequency.setTargetAtTime(380 + 900 * L, t, 0.25);
  j.wf.frequency.setTargetAtTime(700 + 1400 * L, t, 0.25);
  j.wg.gain.setTargetAtTime(0.012 * Math.min(1, L * 1.6), t, 0.25);
}
export function setG(g, v, tc) { g.gain.setTargetAtTime(v, AU.ctx.currentTime, tc || 0.5); if (g.bed) { g.last = v; bedLayer(g, v, tc); } }
/* A recorded layer under the code-made beds (owner, 9 December 2026: "crowd noises for the background", "breeze blowing"). The crowd, wind and sea beds are
   noise in a band; when the kit has a recorded loop for the bed, it plays underneath at a share of the bed's own level, rising and falling with it, so every
   game that sets a bed (mixBeds or setG on AU.ch.*) gets it with no code of its own (rule 10). It starts when the level is above a whisper and stops a few
   seconds after it falls to nothing. No kit: no layer, and the code-made bed is what it always was. */
const BED_REC = { crowd: ['crowd_walla', 0.6], wind: ['wind_breeze', 0.6], sea: ['sea_loop', 0.45] };
/* bedLoop(key, name, gain, tc): a recorded loop from the kit as a bed of its own, for a game with beds of its own (Hurricane Melissa's weather). gain 0 fades
   it out and stops it a few seconds later; call it whenever the level changes. `key` names the layer so one game can run several. */
export function bedLoop(key, name, gain, tc = 0.5) {
  if (!AU.ctx || !AU.sfx) return;
  AU.rec = AU.rec || {}; let L = AU.rec[key]; const t = AU.ctx.currentTime;
  if (gain > 0.004) {
    if (!L) { L = AU.rec[key] = sfxLoop(name, { dest: bedBus(), vol: 0 }); if (!L) return; L.gain.gain.value = 0; }
    clearTimeout(L.off); L.gain.gain.setTargetAtTime(gain, t, tc);
  } else if (L) {
    L.gain.gain.setTargetAtTime(0, t, tc); clearTimeout(L.off);
    L.off = setTimeout(() => { if (AU.rec[key] === L) { L.stop(); AU.rec[key] = null; } }, (tc * 4 + 0.3) * 1000);
  }
}
/* AU.crowdKind: a game names the recording under its crowd bed ('crowd_market' in a market, else the kit's 'crowd_walla'); switching fades the old one out (10 December 2026) */
function bedLayer(g, v, tc) { const R = BED_REC[g.bed]; if (!R) return;
  if (g.bed === 'crowd') { const nm = AU.crowdKind || R[0]; if (AU.crowdWas && AU.crowdWas !== nm) bedLoop('crowd:' + AU.crowdWas, AU.crowdWas, 0, tc); AU.crowdWas = nm; bedLoop('crowd:' + nm, nm, v * R[1], tc); return; }
  bedLoop(g.bed, R[0], v * R[1], tc); }
AU.onSfx = () => { for (const k of ['crowd', 'wind', 'sea']) { const g = AU.ch[k]; if (g && g.last) bedLayer(g, g.last, 0.8); } };   /* the kit arrived after the beds were set: start the layers now */
export function tone(f0, f1, dur, type, vol, pan, delay = 0) { const c = AU.ctx, t0 = c.currentTime + 0.02 + delay, o = c.createOscillator(), g = c.createGain(), d = out(pan || 0); o.type = type; o.frequency.setValueAtTime(f0, t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(d); o.start(t0); o.stop(t0 + dur + 0.02); }
export function noiseHit(freq, q, dur, vol, pan, delay = 0) { const c = AU.ctx, t0 = c.currentTime + 0.02 + delay, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), d = out(pan || 0); src.buffer = AU.crack; src.playbackRate.value = 0.5; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); src.connect(bp); bp.connect(g); g.connect(d); src.start(t0); }
/* a crowd's cheer, for a film's "cheer" sound or a look: a few voices rising in a soft hurrah, then clapping (review, 25 November 2026: the
   new-colours scene asked for a cheer that no game could play, so it was silent) */
export function crowdCheer(vol = 0.08, pan = 0, delay = 0) { if (!AU.ctx) return;
  [0, 0.18, 0.4, 0.7].forEach((d, i) => noiseHit(700 + i * 260, 1.4, 0.9 - i * 0.12, vol * (1 - i * 0.15), pan + (i % 2 ? 0.3 : -0.3), delay + d));
  for (let i = 0; i < 10; i++) noiseHit(2600 + (i % 3) * 400, 2.5, 0.05, vol * 0.5, pan + Math.sin(i * 2.1) * 0.5, delay + 0.9 + i * 0.13 + (i % 2) * 0.05); }
export function shipCreak() { if (sfx('ship_creak', { pan: Math.random() - 0.5, rate: 0.85 + Math.random() * 0.3, vol: 0.9 })) return; const c = AU.ctx, t0 = c.currentTime + 0.03, o = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter(), d = out(0.5 + Math.random() * 0.4), dur = 0.6 + Math.random() * 0.7, f = 70 + Math.random() * 50;   /* timbers groaning as the hulls rock */
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * (1.15 + Math.random() * 0.3), t0 + dur); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 5; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 18 + Math.random() * 14; lg.gain.value = 0.04; lfo.connect(lg); lg.connect(g.gain); o.connect(bp); bp.connect(g); g.connect(d); o.start(t0); lfo.start(t0); o.stop(t0 + dur + 0.05); lfo.stop(t0 + dur + 0.05); }
export function hammer() { const pan = Math.random() * 1.6 - 0.8, n = 2 + (Math.random() * 3 | 0); if (sfxHas('hammer')) { for (let i = 0; i < n; i++) sfx('hammer', { pan, delay: i * 0.42, vol: 0.85 }); return; } for (let i = 0; i < n; i++) { noiseHit(900 + Math.random() * 300, 6, 0.12, 0.09, pan, i * 0.42); tone(260, 220, 0.12, 'triangle', 0.02, pan, i * 0.42); } }   /* a cooper hooping a cask down the street */
export function clink() { if (sfx('clink', { pan: Math.random() * 1.4 - 0.7, vol: 0.8 })) return; const pan = Math.random() * 1.4 - 0.7, f = 1700 + Math.random() * 900; tone(f, f, 0.5, 'sine', 0.035, pan); tone(f * 2.76, f * 2.76, 0.25, 'sine', 0.012, pan); }
/* a wall or case clock ticking (no free recording of a tick was found: the kit has clock chimes only, 15 December 2026). Call clockTicker(position)
   once per place and push what it returns to the place's tickers: every second a soft wooden tick, a tock a little lower, heard only within
   `range` metres and placed with placeAt. Shark Papers' court clock is the first user. */
export function clockTicker(at, { range = 9, vol = 0.05 } = {}) { let t = 0, n = 0;
  return (_t, dt) => { if ((t -= dt) > 0) return; t += 1; if (!live()) return; const P = placeAt(at, undefined, { far: range, floor: 0 }); if (P.vol < 0.02) return;
    const f = n++ % 2 ? 2500 : 3100; noiseHit(f, 9, 0.025, vol * P.vol, P.pan); tone(f * 0.42, f * 0.4, 0.04, 'triangle', vol * 0.35 * P.vol, P.pan); }; }
export function uiSound(kind) { if (!AU.ctx || !AU.on || AU.ctx.state !== 'running') return;
  if (kind === 'page') { sfx('page', { vol: 0.7 }); tone(660, 660, 0.35, 'sine', 0.07, 0); tone(880, 880, 0.5, 'sine', 0.06, 0, 0.12); tone(1320, 1320, 0.6, 'sine', 0.03, 0, 0.24); }   /* a new journal page */
  else if (kind === 'goal') { tone(523, 523, 0.25, 'triangle', 0.045, 0); tone(784, 784, 0.4, 'triangle', 0.04, 0, 0.1); }
  else if (kind === 'card') { if (!sfx('paper', { vol: 0.45, rate: 1.5 })) noiseHit(3200, 0.6, 0.12, 0.05, 0); }   /* a sorting card laid down (the quiz, 10 December 2026) */
  else if (kind === 'tap') noiseHit(2400, 3, 0.05, 0.05, 0); }

/* ---------- shared beds and one-shots (22 November 2026: "Ensure our music, sound effects, ambient are on point for all games") ---------- */
const live = () => AU.ctx && AU.on && AU.ctx.state === 'running';
function lfoGain(g, rate, depth) { const c = AU.ctx, l = c.createOscillator(), lg = c.createGain(), mul = c.createGain(); l.frequency.value = rate; lg.gain.value = depth; mul.gain.value = 1 - depth; l.connect(lg); lg.connect(mul.gain); const f = g.f; f.disconnect(); f.connect(mul); mul.connect(g); l.start(); }
/* night insects: a high tone chopped fast, with a slower chop on top; returns its gain (0 until a game turns it up) */
export function cricketBed(f = 4300, chop = 24, slow = 3.1) { const c = AU.ctx, co = c.createOscillator(), cg = c.createGain(), ch = c.createOscillator(), chg = c.createGain(), ch2 = c.createOscillator(), ch2g = c.createGain(), cl = c.createGain();
  co.frequency.value = f; ch.type = 'square'; ch.frequency.value = chop; chg.gain.value = 0.5; ch2.type = 'square'; ch2.frequency.value = slow; ch2g.gain.value = 0.5; cg.gain.value = 0.5;
  ch.connect(chg); chg.connect(cg.gain); ch2.connect(ch2g); ch2g.connect(cg.gain); cl.gain.value = 0; co.connect(cg); cg.connect(cl); cl.connect(bedBus()); co.start(); ch.start(); ch2.start(); return cl; }

/* The looping beds and the level they live at. A game's SOUNDSCAPE gives each place a level per bed; mixBeds() sets them.
   Target (docs/ENGINE.md, "One ambient level"): the loudest bed of a place between BED_RANGE.lo and BED_RANGE.hi, after the game's own scale,
   and every bed times BED_RANGE.duck while someone talks. */
export const BEDS = ['room', 'crowd', 'wind', 'sea', 'surf', 'traffic', 'cricket'];
export const BED_RANGE = { lo: 0.05, hi: 0.35, duck: 0.4 };   /* beds sink to 0.4 while anyone speaks, in conversation or by the narrator (AU.voiceOn, set by engine/filmvoice.js; owner, 27 November 2026) */
/* Crickets are night only (owner, 6 December 2026: "We are hearing the crickets in the day time"). Pass night (0 day to 1 full night, e.g. the sky's stars)
   and the cricket bed follows it: full by night, fading through dusk and dawn, silent by day. A game that leaves night out keeps its own cricket level. */
export const nightFade = (n) => { const t = Math.max(0, Math.min(1, (n - 0.1) / 0.6)); return t * t * (3 - 2 * t); };
export function bedLevels(S = {}, { scale = 1, duck = false, night } = {}) { duck = duck || !!AU.voiceOn; const o = {}; for (const k of BEDS) o[k] = (S[k] || 0) * scale * (duck ? BED_RANGE.duck : 1); if (night != null) o.cricket *= nightFade(night); return o; }
/* The beds of a place for games that keep a Q.beds = { wind, crowd, room, sea, surf, cricket, bird, fire, owl } table (twelve games copied the same loop and left out the
   cricket bed, so their night scenes had no crickets: 10 December 2026, rule 10). Sets every looping bed, and lays recorded layers under the code-made one-shots:
   birds (bird) and a fire (fire) as quiet loops under the games' own chirps and crackles (a game's code-made owl stays its own; the kit owl is a film cue). k scales everything (0.6 while someone talks). Call about ten times a second. */
/* a bed that sits at a place (a stream, a fire, a river bank): loudest at `at` {x,y,z}, silent beyond `range` metres from the listener; call it each frame from the game's
   audio tick like bedLoop (engine fix, 10 December 2026: beds had no position, so a far stream sounded everywhere) */
export function bedLoopAt(key, name, gain, at, range = 40, tc = 0.5) { const P = placeAt(at, undefined, { far: range, floor: 0 }); bedLoop(key, name, gain * P.vol * P.vol, tc); }
export function placeBeds(B = {}, k = 1, tc = 0.8) {
  if (!AU.ctx) return;
  for (const ch of ['sea', 'surf', 'wind', 'crowd', 'room', 'cricket']) if (AU.ch[ch]) setG(AU.ch[ch], (B[ch] || 0) * k, tc);
  bedLoop('place-birds', 'birds_day', Math.min(1, (B.bird || 0) * 2.5) * k * 0.8, tc);
  bedLoop('place-fire', 'fire_loop', Math.min(1, (B.fire || 0) * 2) * k * 0.8, 0.5);
}
export function mixBeds(S, opts = {}) { if (!AU.ctx) return; const L = bedLevels(S, opts); for (const k of BEDS) if (AU.ch[k]) setG(AU.ch[k], L[k], opts.tc); }
/* the dev check (?test=beds in each game): rows [{ place, beds: { name: effective gain } , once }] ; a place is silent (no bed and no one-shot), too quiet (loudest bed under lo) or too loud (any bed over hi) */
export function bedReport(rows, { lo = BED_RANGE.lo, hi = BED_RANGE.hi } = {}) {
  const issues = [], lines = [];
  for (const r of rows) { const e = Object.entries(r.beds).filter(([, v]) => v > 0), peak = e.reduce((m, [, v]) => Math.max(m, v), 0);
    lines.push(`${r.place}: peak ${peak.toFixed(3)}  ${e.map(([k, v]) => k + ' ' + v.toFixed(3)).join(', ') || '(no bed)'}${r.once ? '  + one-shots' : ''}`);
    if (!e.length && !r.once) issues.push(`${r.place}: silent`); else if (peak < lo - 1e-6) issues.push(`${r.place}: loudest bed ${peak.toFixed(3)} is under ${lo}`);
    for (const [k, v] of e) if (v > hi + 1e-6) issues.push(`${r.place}: ${k} ${v.toFixed(3)} is over ${hi}`); }
  return { issues, lines, text: `BEDS ${issues.length}\n` + [...issues, '', ...lines].join('\n') };
}

/* the player's hand (engine/story.js createCarry plays these) */
export function pickUp(weight = 0.5) { if (!live()) return; AU.handledAt = performance.now(); const w = Math.max(0, Math.min(1, weight)); if (sfx('pickup', { vol: 0.75 + w * 0.25, rate: 1 - w * 0.15, pan: 0.05 })) return; noiseHit(1500 - w * 700, 1.1, 0.09 + w * 0.06, 0.045 + w * 0.03, 0.05); tone(380 - w * 120, 470 - w * 140, 0.1, 'sine', 0.018, 0.05, 0.02); }
export function putDown(weight = 0.5) { if (!live()) return; AU.handledAt = performance.now(); const w = Math.max(0, Math.min(1, weight)); if (sfx('putdown', { vol: 0.7 + w * 0.3, rate: 1 - w * 0.2 })) return; tone(150 - w * 50, 80 - w * 25, 0.14 + w * 0.06, 'sine', 0.05 + w * 0.04, 0); noiseHit(700 - w * 250, 1.4, 0.08, 0.05 + w * 0.03, 0); }
/* a door: 'open' a latch click and a short creak, 'close' a soft thud and the latch (engine/door.js swingDoor plays these) */
export function doorSound(kind = 'open', pan = 0) { if (!live()) return; if (sfx(kind === 'open' ? 'door_open' : 'door_close', { pan })) return; const c = AU.ctx;
  if (kind === 'open') { noiseHit(2800, 4, 0.03, 0.05, pan); const t0 = c.currentTime + 0.08, o = c.createOscillator(), bp = c.createBiquadFilter(), g = c.createGain(), d = out(pan), f = 160 + Math.random() * 60;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * 1.35, t0 + 0.45); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 6;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.022, t0 + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5); o.connect(bp); bp.connect(g); g.connect(d); o.start(t0); o.stop(t0 + 0.55); }
  else { tone(110, 68, 0.2, 'sine', 0.08, pan); noiseHit(420, 1, 0.12, 0.07, pan); noiseHit(2600, 4, 0.03, 0.04, pan, 0.06); } }

/* far-off town and country life, for a place's `once` */
export function dogFar(pan = Math.random() * 1.6 - 0.8, vol = 0.05) { if (!live()) return; const n = 1 + (Math.random() * 3 | 0); if (sfxHas('dog_bark')) { for (let i = 0; i < n; i++) sfx('dog_bark', { pan, far: 0.6, vol: vol * 14, delay: i * (0.35 + Math.random() * 0.25), rate: 0.9 + Math.random() * 0.2 }); return; } for (let i = 0; i < n; i++) { const d = i * (0.28 + Math.random() * 0.1); tone(520, 300, 0.12, 'sawtooth', vol * 0.35, pan, d); noiseHit(700, 2, 0.1, vol, pan, d); } }
export function carFar(pan = Math.random() * 1.6 - 0.8, vol = 0.06) { if (!live()) return; const c = AU.ctx, t0 = c.currentTime + 0.02, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), d = out(pan), len = 2.6 + Math.random() * 1.4;   /* a car going by down the road: a swell of low road noise and an engine note */
  src.buffer = AU.step || AU.crack; src.loop = true; src.playbackRate.value = 0.35; f.type = 'lowpass'; f.frequency.setValueAtTime(300, t0); f.frequency.linearRampToValueAtTime(900, t0 + len * 0.5); f.frequency.linearRampToValueAtTime(260, t0 + len);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + len * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len); src.connect(f); f.connect(g); g.connect(d); src.start(t0); src.stop(t0 + len + 0.05);
  tone(95, 80, len, 'sawtooth', vol * 0.12, pan); }
export function hornFar(pan = Math.random() * 1.6 - 0.8, vol = 0.03) { if (!live()) return; const f = 330 + Math.random() * 80, n = Math.random() < 0.5 ? 1 : 2; for (let i = 0; i < n; i++) { tone(f, f, 0.22, 'square', vol * 0.5, pan, i * 0.3); tone(f * 1.26, f * 1.26, 0.22, 'square', vol * 0.35, pan, i * 0.3); } }
export function planeFar(pan = Math.random() * 1.2 - 0.6, vol = 0.05) { if (!live()) return; const c = AU.ctx, t0 = c.currentTime + 0.02, len = 7, o = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(), d = out(pan);   /* propeller engines far off: two low notes beating, swelling and fading */
  o.type = o2.type = 'sawtooth'; o.frequency.value = 74; o2.frequency.value = 76.5; lp.type = 'lowpass'; lp.frequency.value = 260; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol * 0.5, t0 + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
  o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(d); o.start(t0); o2.start(t0); o.stop(t0 + len + 0.05); o2.stop(t0 + len + 0.05); }
export function radioFar(pan = Math.random() * 1.4 - 0.7, vol = 0.03) { if (!live()) return; const root = [196, 220, 174.6][Math.random() * 3 | 0], steps = [0, 4, 7, 4, 9, 7, 4, 0], beat = 0.26;   /* a radio playing in a house down the road: a few muffled notes, no words */
  steps.forEach((s, i) => { const f = root * Math.pow(2, s / 12); tone(f, f, beat * 1.6, 'triangle', vol, pan, i * beat); if (i % 2 === 0) tone(root / 2, root / 2, beat * 1.2, 'sine', vol * 0.8, pan, i * beat); }); }
export function owl(pan = Math.random() - 0.5, vol = 0.07) { if (!live()) return; tone(330, 300, 0.32, 'sine', vol, pan); tone(300, 250, 0.5, 'sine', vol, pan, 0.42); }
export function frog(pan = Math.random() - 0.5, vol = 0.04) { if (!live()) return; for (let i = 0; i < 3; i++) tone(2300, 2900, 0.07, 'sine', vol, pan, i * 0.16); }
/* bedTest(table, opts): the dev view ?test=beds. table: a game's SOUNDSCAPE { place: { bed: level, once } }; opts.scale: the game's own
   multiplier; opts.extra(place, S): the game's own beds at their effective gain ({ name: gain }). Prints into #autolog, the title (BEDS n)
   and the console, and returns the report. */
export function bedTest(table, { scale = 1, extra = null, lo, hi } = {}) {
  const rows = Object.entries(table).map(([place, S]) => { const b = bedLevels(S, { scale }), x = extra ? extra(place, S) || {} : {}; return { place, beds: { ...b, ...x }, once: !!S.once }; });
  const rep = bedReport(rows, { lo, hi }); if (typeof document !== 'undefined') { let el = document.getElementById('autolog'); if (!el) { el = document.createElement('pre'); el.id = 'autolog'; el.hidden = true; document.body.appendChild(el); } el.textContent = rep.text; document.title = rep.text.split('\n')[0]; }
  try { console.table(Object.fromEntries(rows.map((r) => [r.place, Object.fromEntries(Object.entries(r.beds).filter(([, v]) => v > 0).map(([k, v]) => [k, +v.toFixed(3)]))]))); console.log(rep.text); } catch (e) { /* no console */ }
  return rep;
}

/* A soft chime for a chapter title card and another for a chapter closer (owner, 26 November 2026: title cards and closers had no sound of their own). */
export function chapterChime(kind) { if (live() && sfx(kind === 'close' ? 'bell_small' : 'bell_small', { vol: 0.8, rate: kind === 'close' ? 0.9 : 1.1 })) return; bell(kind === 'close' ? [[0, 659.25, 0.1], [0.45, 523.25, 0.085]] : [[0, 587.33, 0.1], [0.42, 783.99, 0.085]]); }   /* every chapter's end ('close') and every chapter title ('open') rings the hand bell below (owner, 29 November 2026) */

/* a soft hand bell: the sound of every chapter change (owner, 29 November 2026: "dont let it say \"Chapter finished\" in voice.. make it just make a sound
   of a bell for all transitions"). Struck twice, a little apart, with a bell's inharmonic partials and a long gentle ring. Made from numbers, so it needs no
   file and works offline; silent when the sound is off. */
export function bell(strikes = [[0, 784, 0.11], [0.42, 659.25, 0.09]]) {
  if (!AU.ctx || !AU.on || AU.ctx.state !== 'running') return;
  const c = AU.ctx;
  for (const [delay, f, vol] of strikes) {
    const t0 = c.currentTime + 0.03 + delay, g = c.createGain(); g.connect(out(0)); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t0 + 2.6);
    for (const [k, a] of [[1, 1], [2.0, 0.42], [2.76, 0.32], [5.4, 0.12], [8.9, 0.05]]) { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = f * k; og.gain.value = a / (1 + k * 0.15); o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + 2.7); }
  }
}
