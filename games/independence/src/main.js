import '../../../engine/textfit.js';   // first: every sign's words fit their board (engine/textfit.js)
import { releaseOnBlur, useInteractionKey } from '../../../engine/input.js';
import { hudTidy } from '../../../engine/hud.js';
/* games/independence/src/main.js: Independence, 1962. First playable build: chapters 1 to 3 in one Kingston lane (July 1962).
   Script and rules: docs/games/independence.md, docs/games/independence/script.md. The page, panels and many patterns are the shared ones every game uses
   (site/index.html and src/ui.js, copied from Mr Brown, 1970: the goal, hint, toasts, talk bubble, dialogue, cards, Journal, Chapters, credits).
   STILL TO DO (docs/games/independence.md, "Build status"): chapters 4 to 8 (the stadium, midnight, Monday morning, seven years, 2027), the anthem recording,
   voices, the island map of the bells, the audits of CLAUDE.md rule 8 other than ?test=audit and ?test=flow, the money. */
import * as THREE from 'three';
import { mixers, loadClips, animate, groundFeet } from '../../../engine/anim.js';
import { soundPref, setSound, audioInit, stepSound, uiSound, mixBeds, chirp, dogFar, hornFar, AU } from '../../../engine/audio.js';
import { model, onLoadFail } from '../../../engine/loader.js';
import { createDialogueCast } from '../../../engine/gesture.js';
import { holdCars, releaseCars } from '../../../engine/carmodels.js';
import { createStory } from '../../../engine/story.js';
import { createGuide } from '../../../engine/guide.js';
import { createTalkCam, speakerHead, angleDiff } from '../../../engine/talk-cam.js';
import { createLookShot } from '../../../engine/lookshot.js';
import { cineBars } from '../../../engine/cinebars.js';
import { lookSound } from '../../../engine/look-sounds.js';
import { addExit } from '../../../engine/exit.js';
import { tunePixels } from '../../../engine/perf.js';
import { makeSky } from '../../../engine/sky.js';
import { renderFramed } from '../../../engine/cine.js';
import { sunShadow } from '../../../engine/sunshadow.js';
import { touchFirst } from '../../../engine/device.js';
import { createAmbient } from '../../../engine/ambient.js';
import { hillRange } from '../../../engine/hills.js';
import { snapMeshes, auditPlace } from '../../../engine/audit.js';
import { flowTest } from '../../../engine/story.js';
import { $, SV, dialogue, card, journal, chapters, closeAll, toast, showCount, newPage, goalSetup, setGoal, showHint, startHint, hintTick, createMarks, openPanel } from './ui.js';
import { buildTown } from './town.js';
import { buildStreet } from './street.js';
import { buildYard } from './yard.js';
import { setPropModels } from './props.js';
import { clone as cloneBody } from 'three/addons/utils/SkeletonUtils.js';
import { CAST, HOPES, TALKS1, TALKS2, TALKS3, FLAVOUR, STEPS, NAMES, LOOKS, JOURNAL, CHAPTERS, chapterOf } from './content.js';
holdCars(true);   /* the real cars wait until Start is ready; the code-made shapes show meanwhile (as Mr Brown does) */

const DC = createDialogueCast({ voiceBusy: SV.busy, moods: {} });   /* the gesture of each line comes from its `mood` (engine/gesture.js) */
const DEV = typeof __DEV__ !== 'undefined' && __DEV__;
const AUTO = DEV && new URLSearchParams(location.search).has('auto');   /* dev only: the autoplayer (?auto=N) skips the look films (engine/lookshot.js quick) */
soundPref('independence-sound');
onLoadFail((name) => { $('loadnote').textContent = 'Could not load ' + name + '. Please reload the page.'; });

/* ---------- the save: the journal pages found, kept on this device ---------- */
const SAVE = 'independence-save-v1';
const S = { journal: [], seen: 0 };
try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && Array.isArray(d.journal)) S.journal = d.journal.filter((id) => JOURNAL.some((p) => p.id === id)); } catch (e) { /* no storage: play on */ }
let saved = null; try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && d.prog && Number.isFinite(d.prog.stage)) saved = d.prog; } catch (e) { /* no storage: play on */ }   /* where the story was left: the chapter and the step in it, so Start becomes Continue */
let progress = () => null;   /* set once the story exists */
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify({ journal: S.journal, prog: progress() })); } catch (e) { /* ignore */ } };
function unlock(id) { if (!id || S.journal.includes(id)) return; S.journal.push(id); S.seen++; showCount(S.seen); newPage(id); save(); }

/* ---------- renderer, camera, light ---------- */
const canvas = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
tunePixels(renderer); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fd0ea); scene.fog = new THREE.Fog(0xd6e6e8, 70, 430);
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 900);   /* the sky dome is 520 m across */
const sky = makeSky(); scene.add(...sky.objects);   /* one sky for every game (engine/sky.js) */
scene.add(hillRange({ radius: 190, depth: 90, height: 62, seed: 4 }));   /* wooded hills round Kingston: the Blue Mountains rise behind the city (engine/hills.js) */
const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x9a8458, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.set(-14, 34, 10); scene.add(sun);
const FAST = DEV && new URLSearchParams(location.search).has('fast');   /* dev only: ?fast skips shadows and the graded picture, for the automated runs in a browser with no graphics card */
const SH = sunShadow(renderer, sun, { phone: touchFirst() || FAST });   /* real sun shadows on computers; a phone pays nothing (engine/sunshadow.js) */
let lightMode = 'noon';
function setLight(mode) {   /* morning for the first chapter, noon for the print shop, dusk for the bunting and the anthem */
  lightMode = mode;
  const L = { noon: [0xeaf4ff, 0x9a8458, 1.5, 0xfff0d0, 2.6, [-14, 34, 10], 0x9fd0ea, 0xd6e6e8], dusk: [0xc9b8d8, 0x6a4a3a, 1.05, 0xff9a55, 1.5, [40, 9, -4], 0xd98c6a, 0xc99a82], morning: [0xfff0d8, 0xa88a60, 1.35, 0xffd9a0, 2.2, [30, 14, 8], 0xbcd9ea, 0xe6dcc8] }[mode];
  hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4]; sun.position.set(...L[5]); scene.background.set(L[6]); scene.fog.color.set(L[7]);
  SH.relight();
  const K = { noon: [0x3f86c9, 0xcfe3ee, 0, 0, 1], morning: [0x6aa5d6, 0xf3dfc4, 0, 0, 1], dusk: [0x3d3a6a, 0xf0a273, 0.25, 0.3, 0.7] }[mode]; sky.setSky(...K);
}
setLight('morning');
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- the place: one Kingston lane (src/lane.js), dressed for each chapter ---------- */
const LANE = buildStreet(scene), TOWN = buildTown(scene), YARD = buildYard(scene);   /* the middle-class street (src/street.js) and the downtown street (src/town.js): two places in one scene, one shown at a time (owner, 8 December 2026: "i need variety of locations") */
const PLACES = { street: LANE, town: TOWN, yard: YARD };
let place = 'street';
function setPlace(pl) { place = pl; for (const [k, v] of Object.entries(PLACES)) v.group.visible = k === pl; }
setPlace('street');
const here = () => PLACES[place];
const board = [];   /* what the Hopes and worries board shows: two lines for each person who has told you theirs */
function renderBoard() {
  const b = $('rboard'); b.hidden = !board.length; if (b.hidden) return;
  b.replaceChildren(); const h = document.createElement('b'); h.textContent = 'Hopes and worries'; b.append(h);
  for (const c of board.slice(-6)) { const p = document.createElement('p'); p.textContent = c; b.append(p); }
}
/* the lane in each chapter: bare in July, hung with bunting once Roy has printed it, with the flag on its pole once it is painted */
function dress(ch, k = 0) { LANE.reveal.bunting(ch >= 3 || k >= 2 ? 1 : 0); LANE.reveal.flag(k >= 3 ? 1 : 0); }
/* ---------- background life (engine/ambient.js): children play at the east end of the lane, two neighbours chat on a step ---------- */
const BG_SPEC = { street: { bounds: { x0: -22, x1: 22, z0: -3.0, z1: 3.0 }, who: [
  { id: 'nb1', base: 'sel_crowdwoman66_b_crowd', sex: 'f', scale: 0.96, at: [-3.2, 2.0], spec: { kind: 'chat', group: 'porch', at: [-2.8, 2.2] } },
  { id: 'nb2', base: 'sel_crowdman66_c_crowd', sex: 'm', scale: 1.0, at: [-2.1, 2.6], spec: { kind: 'chat', group: 'porch', at: [-2.8, 2.2] } },
  { id: 'kid1', base: 'sel_girl66_crowd', sex: 'f', scale: 0.8, at: [15, -1.5], spec: { kind: 'play', area: [13, -2.4, 19, 2.4], joy: ['Cheer', 'Laugh', 'Clap'] } },
  { id: 'kid2', base: 'sel_boy66_crowd', sex: 'm', scale: 0.8, at: [17, 1.5], spec: { kind: 'play', area: [13, -2.4, 19, 2.4], joy: ['Cheer', 'Laugh'] } },
] },
yard: { bounds: { x0: -8.2, x1: 8.2, z0: -2.7, z1: 6.6 }, who: [   /* a tenement yard in West Kingston: neighbours and children (Miss Vera is in the story, content.js) */
  { id: 'yd1', base: 'sel_girl66_crowd', sex: 'f', scale: 0.78, at: [-5.5, 4.6], spec: { kind: 'play', area: [-7.6, 3.6, -3.4, 6.2], joy: ['Cheer', 'Laugh', 'Clap'] } },
  { id: 'yd2', base: 'sel_boy66_crowd', sex: 'm', scale: 0.8, at: [-3.5, 5.2], spec: { kind: 'play', area: [-7.6, 3.6, -3.4, 6.2], joy: ['Cheer', 'Laugh'] } },
  { id: 'yd3', base: 'sel_crowdman66_c_crowd', sex: 'm', scale: 1.0, at: [3.2, 1.6], spec: { kind: 'chat', group: 'tap', at: [5.6, 1.4] } },
  { id: 'yd4', base: 'sel_crowdwoman66_crowd', sex: 'f', scale: 0.98, at: [5.4, 2.4], spec: { kind: 'chat', group: 'tap', at: [5.6, 1.4] } },
] },
town: { bounds: { x0: -22, x1: 22, z0: -4.3, z1: 4.3 }, who: [   /* downtown: clerks, shoppers, a boy with a message; the market woman and the bank clerk are in the story (content.js) */
  { id: 'tw1', base: 'sel_crowdwoman66_b_crowd', sex: 'f', scale: 0.96, at: [11.0, 3.7], spec: { kind: 'chat', group: 'corner', at: [11.4, 3.7] } },
  { id: 'tw2', base: 'sel_crowdman66_c_crowd', sex: 'm', scale: 1.0, at: [12.0, 3.4], spec: { kind: 'chat', group: 'corner', at: [11.4, 3.7] } },
  { id: 'tw3', base: 'sel_crowdman66_crowd', sex: 'm', scale: 1.02, at: [-16, 3.6], spec: { kind: 'wander', area: [-21, 3.0, -11, 4.2] } },
  { id: 'tw4', base: 'sel_crowdwoman66_crowd', sex: 'f', scale: 0.98, at: [14, -3.5], spec: { kind: 'wander', area: [8, -4.2, 21, -3.0] } },
  { id: 'tw5', base: 'sel_boy66_crowd', sex: 'm', scale: 0.82, at: [-13, -3.6], spec: { kind: 'wander', area: [-21, -4.2, -8, -3.0] } },
  { id: 'tw6', base: 'sel_crowdman66_b_crowd', sex: 'm', scale: 1.0, at: [3.2, -3.4], spec: { kind: 'watch', at: [0.8, -5.0], react: ['Point'] } },
] } };
const LIFES = {};   /* the background people of each place, made once the bodies are here */
function makeLife(byBase) {
  for (const [pl, sp] of Object.entries(BG_SPEC)) {
    const life = createAmbient({ walls: PLACES[pl].WALLS, bounds: sp.bounds, blocked: () => false, keepOff: () => [], seed: pl.length * 7 + 4, phone: false }), people = [];
    for (const w of sp.who) {
      const m = makeBody(cloneBody(byBase[w.base].scene)); m.scale.setScalar(w.scale); m.position.set(w.at[0], 0, w.at[1]); PLACES[pl].group.add(m); animate(m, 'Idle');
      const n = { id: w.id, x: w.at[0], z: w.at[1], m, ctl: m.userData.anim, sex: w.sex, scale: w.scale, who: 'someone', place: pl }; life.add(n, w.spec); people.push(n);
    }
    LIFES[pl] = { life, people };
  }
}
const state = { x: LANE.spots.start[0], z: LANE.spots.start[1], yaw: -Math.PI / 2, pitch: 0, started: false };   // yaw 0 looks toward -z; -PI/2 looks east, down the lane
const TITLE = { on: false, p: [-17.5, 1.7, 2.6], look: [-2, 1.9, -0.6] };   /* the title's picture: the lane in the morning, with the flag pole and the bunting still to come */
const keys = new Set(); let busy = false, nearP = null;
const TC = createTalkCam();   /* the view frames the speaker's chest and dips to their eyes, then eases back (engine/talk-cam.js, rule 19) */
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); if (!openPanel()) keys.add(k);
  useInteractionKey(e, () => { if (!$('dialogue').hidden) { $('next').click(); return; } if (state.started && !busy && !openPanel()) { if (nearP) { startTalk(nearP); return; } if (!$('act').hidden) { $('act').click(); return; } } return false; });
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
function clampPos(x, z) {   /* inside the lane and out of solid boxes (slide along walls) */
  x = Math.max(-22, Math.min(22, x)); z = Math.max(-4.4, Math.min(4.4, z));
  for (const [x0, z0, x1, z1] of here().WALLS) if (x > x0 - 0.3 && x < x1 + 0.3 && z > z0 - 0.3 && z < z1 + 0.3) {
    const dl = x - (x0 - 0.3), dr = x1 + 0.3 - x, dt = z - (z0 - 0.3), db = z1 + 0.3 - z, m = Math.min(dl, dr, dt, db);
    if (m === dl) x = x0 - 0.3; else if (m === dr) x = x1 + 0.3; else if (m === dt) z = z0 - 0.3; else z = z1 + 0.3;
  }
  return [x, z];
}
/* touch: left half of the screen is a joystick, right half drags to look; a tap on a person talks */
const stick = { id: null, x0: 0, y0: 0, dx: 0, dy: 0 }, look = { id: null, x: 0, y: 0, moved: 0 };
releaseOnBlur(keys, [stick, look]);
canvas.addEventListener('pointerdown', (e) => {
  if (busy || openPanel()) return;
  if (e.pointerType === 'touch' && e.clientX < innerWidth / 2 && stick.id === null) { stick.id = e.pointerId; stick.x0 = e.clientX; stick.y0 = e.clientY; stick.dx = stick.dy = 0; }
  else { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.moved = 0; }
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === stick.id) { stick.dx = Math.max(-1, Math.min(1, (e.clientX - stick.x0) / 50)); stick.dy = Math.max(-1, Math.min(1, (e.clientY - stick.y0) / 50)); }
  else if (e.pointerId === look.id) { const dx = e.clientX - look.x, dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; look.moved += Math.abs(dx) + Math.abs(dy); state.yaw -= dx * 0.005; state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch - dy * 0.004)); }
});
const endPointer = (e) => {
  if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; }
  if (e.pointerId === look.id) { if (look.moved < 8) { const n = MARKS.tap(e.clientX, e.clientY, Object.values(P), state.x, state.z, 6); if (n) startTalk(n); } look.id = null; }
};
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);

/* ---------- people: bodies reused from Selassie 1966, Air Jamaica 1969 and Mr Brown 1970 (recipes in tools/selassie/people; docs/games/independence/models.md) ---------- */
const SKIN_LIGHT = 1.55;   /* faces must read in every light (CLAUDE.md rule 9) */
const P = {};               /* id -> { id, m (the body), x, z, who, scale } */
const MARKS = createMarks({ scene, camera, canvas, onTap: (n) => startTalk(n) });
function makeBody(sc) {
  sc.traverse((o) => {
    if (o.isSkinnedMesh) o.frustumCulled = false;
    if (o.material && o.material.name === 'Skin') { o.material = o.material.clone(); o.material.color.setScalar(SKIN_LIGHT); }
  });
  return sc;
}
/* every person is a clone of the packed body, never the packed scene itself */
function addPerson(id, gltf) {
  const c = CAST[id], m = makeBody(cloneBody(gltf.scene));
  m.scale.setScalar(c.scale || 1); m.position.set(c.at[0], 0, c.at[1]); m.rotation.y = c.face || 0; scene.add(m);
  animate(m, c.idle || 'Idle'); P[id] = { id, m, x: c.at[0], z: c.at[1], who: c.who, scale: c.scale || 1, ground: 0, place }; m.visible = true;
  MARKS.add(P[id]);
}
/* who is where in each part of the story: the place, and the people in it. 3 is the print shop (chapter 3's first half), 'h' the street at dusk (its second half). */
const CASTS = {
  1: { place: 'street', who: ['pboy', 'dacres', 'ivy', 'cissie', 'mum', 'cliff'], at: {} }   /* Roy is downtown at his shop all day */,
  2: { place: 'town', who: ['roy', 'mum', 'pearl', 'gayle'], at: { roy: [-0.8, -3.4, 0], mum: [-3.4, 3.0, Math.PI * 0.8] } },
  3: { place: 'town', who: ['roy', 'mum'], at: { roy: [-1.2, -3.4, 0], mum: [-3.4, 3.0, Math.PI * 0.8] } },
  y: { place: 'yard', who: ['vera'], at: { vera: [-1.0, -1.8, 0.4] } },   /* the yard visit of chapter 3 */
  h: { place: 'street', who: ['roy', 'mum', 'cliff', 'ivy', 'dacres', 'cissie'], at: { roy: [-3.0, 2.6, -Math.PI * 0.5], mum: [-5.4, 1.4, -Math.PI * 0.5], cliff: [-3.4, 1.2, Math.PI * 0.5], ivy: [-4.4, 2.5, 0], dacres: [-7.6, 1.8, Math.PI * 0.4], cissie: [8.6, -3.8, 0] } },
};
function setCast(key) {
  const C = CASTS[key]; setPlace(C.place);
  for (const p of Object.values(P)) {
    const here = C.who.includes(p.id); p.m.visible = here; p.place = here ? place : 'none'; if (!here) continue;
    const c = CAST[p.id], sp = C.at[p.id], at = sp || [...c.at, c.face || 0];
    p.x = at[0]; p.z = at[1]; p.m.position.set(at[0], 0, at[1]); p.m.rotation.y = at[2] || 0;
  }
}

/* ---------- the story (engine/story.js): who moves it, the goal with its count, the gold arrow ---------- */
let stage = 0;
const STORY = createStory({
  steps: STEPS, names: NAMES, flavour: FLAVOUR, near: 2.2,
  where: (id) => (P[id] ? (P[id].m.visible ? [P[id].x, P[id].z] : null) : ACTS[id] ? ACTS[id].at : null),
  player: () => [state.x, state.z],
  advance: (n) => setStage(n), onGoal: setGoal,
});
progress = () => (state.started ? STORY.save() : saved);
STORY.shows('paper', () => {});
STORY.shows('frontpage', () => {});
STORY.shows('press', () => { LANE.reveal.bunting(1); });
STORY.shows('paintflag', () => { LANE.reveal.flag(1); });   /* the visible change of each look (also on restore) */
function setStage(n) {
  stage = n; STORY.sync(n); if (state.started) save();
  if (n === 14) setTimeout(() => film('memory', 15), 600);
  if (n === 15) { unlock('trevor'); chapterEnd(1); }
  if (n === 20) { setLight('dusk'); setTimeout(() => film('bells', 21, 'noon'), 600); }
  if (n === 24) chapterEnd(2);
  if (n === 30) setTimeout(() => film('flagstory', 31), 600);
  if (n === 32) goYard();
  if (n === 33) { unlock('yard'); goHome(); }
  if (n === 34) { setLight('dusk'); setTimeout(() => film('anthem', 35), 600); }
  if (n === 35) chapterEnd(3);
}
const guide = createGuide({ scene, camera, ground: () => 0, eye: 1.6 });

/* ---------- the looks: a close-up action with bars, sound and short story lines (engine/lookshot.js, rule 13) ---------- */
const homeEye = () => ({ pos: new THREE.Vector3(state.x, 1.6, state.z), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(state.pitch, state.yaw, 0, 'YXZ')) });
const LS = createLookShot({
  camera, fov: () => camera.fov, setFov: (f) => { camera.fov = f; camera.updateProjectionMatrix(); },
  bars: (on) => { cineBars(on); if (!on) { $('sub').textContent = ''; $('sub').classList.add('dim'); } },
  say: (t) => { $('sub').textContent = t || ''; $('sub').classList.toggle('dim', !t); },
  speak: SV.look.speak, voiceBusy: SV.look.voiceBusy, freeze: (on) => { busy = on; if (on) keys.clear(); },
  sound: (n) => lookSound(n), quick: () => AUTO, reduced: false, home: homeEye,
  level: (face) => { state.pitch = 0; if (face && Number.isFinite(face.yaw)) state.yaw = face.yaw; },
});
const REVEAL = {   /* what each look moves (0 as found, 1 changed) */
  paper: () => {}, frontpage: () => {}, press: (k) => LANE.reveal.bunting(k > 0.5 ? 1 : 0), paintflag: (k) => LANE.reveal.flag(k),
};
async function lookAt(id) {
  const L = LOOKS[id]; $('act').hidden = true;
  const cast = (L.cast || []).filter((c) => P[c.who] && P[c.who].m.visible).map((c) => ({ body: P[c.who].m, clip: c.clip, line: c.line }));   /* who does the thing (a person in the shot) */
  await LS.play({ view: L.view, bed: L.bed, reveal: (k) => REVEAL[id](k), sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L), cast });
  await LS.back(); unlock(L.page); STORY.done(id); save();
}
/* a film is a look with no thing to do: the memory of 1938, the bells, Roy's flag story, the lane's anthem. It ends on the next stage. */
async function film(id, next, lightAfter) {
  const L = LOOKS[id]; busy = true;
  await LS.play({ view: L.view, bed: L.bed, reveal: () => {}, sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L) });
  await LS.back(); busy = false; if (lightAfter) setLight(lightAfter); unlock(L.page); setStage(next);
}
/* the things you look at by pressing the look button: where you must stand */
const ACTS = { paper: { at: [7.2, -2.0], r: 3.4 }, frontpage: { at: [0, -2.4], r: 3.2 }, press: { at: [0.6, -2.4], r: 3.2 }, paintflag: { at: [0, -2.4], r: 3.2 } };
$('act').onclick = () => { for (const id of Object.keys(ACTS)) if (STORY.needs(id)) { lookAt(id); return; } };

/* ---------- talking (src/ui.js dialogue box; engine/gesture.js gestures; engine/talk-cam.js camera) ---------- */
let talking = null;   /* the person now talking */
const linesFor = (id) => (stage >= 30 && TALKS3[id]) || (stage >= 20 && TALKS2[id]) || TALKS1[id];
function startTalk(n) {
  const id = n.id, t = STORY.talk(id), c = CAST[id]; if (!c || talking || LS.on) return;
  let lines, story = false;
  if (t && t.kind === 'story') { lines = linesFor(id); story = true; }
  else { const text = (t && t.line) || FLAVOUR[id][0]; lines = [{ who: c.who, text, mood: 'calm' }]; }
  talking = n; busy = true; keys.clear(); TC.begin();
  dialogue(c.who, lines, () => { if (story) { if (HOPES[id] && !board.includes(HOPES[id][0])) { board.push(...HOPES[id]); renderBoard(); } STORY.done(id); save(); } },
    () => { talking = null; busy = false; TC.end(); DC.end(); },
    (l, i, me) => DC.line(l, { body: n.m, isMe: me }));
}
$('talk').onclick = () => { if (nearP) startTalk(nearP); };

/* ---------- the Journal, Chapters and the end of the chapter ---------- */
function showJournal() { journal(S.journal, '', () => { S.seen = 0; showCount(0); }); }
const erase = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* ignore */ } location.reload(); };
const END = [15, 24, 35];
const STARTS = [null, startChapter1, startChapter2, startChapter3];
function showChapters() { chapters({ best: Math.max(0, END.filter((e) => stage >= e).length), done: (i) => stage >= END[i], teacher: false, choose: (c) => { closeAll(); begin(); STARTS[CHAPTERS.findIndex((x) => x.id === c.id) + 1](); }, toggle: () => {}, erase }); }
function place1(ch, x, z, yaw) { closeAll(); setCast(ch); state.x = x; state.z = z; state.yaw = yaw; state.pitch = 0; }
function startChapter1() { board.length = 0; renderBoard(); place1(1, LANE.spots.start[0], LANE.spots.start[1], -Math.PI / 2); setLight('morning'); dress(1); setStage(10); }
function startChapter2() { place1(2, -5.5, 1.0, -1.1); setLight('noon'); dress(2); setStage(20); }   /* the town centre */
function startChapter3() { place1(3, -5.5, 1.0, -1.1); setLight('noon'); dress(3); LANE.reveal.flag(0); setStage(30); }
/* the end of the afternoon: Roy shuts the shop and everyone goes home to the street, where the bunting is up (a short fade) */
let fading = false;
/* Roy sends Trevor with the little painted flag to Miss Vera's yard, in West Kingston (a short fade, like going home) */
function goYard() {
  const el = $('fade') || Object.assign(document.createElement('div'), { id: 'fade' }); if (!el.parentNode) { el.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;transition:opacity .5s;pointer-events:none;z-index:40'; document.body.append(el); }
  const go = () => { setCast('y'); state.x = 0; state.z = 5.6; state.yaw = 0; state.pitch = 0; };
  if (AUTO || !state.started || fading) { go(); return; }
  fading = true; busy = true; el.style.opacity = 1; setTimeout(() => { go(); el.style.opacity = 0; busy = false; fading = false; }, 600);
}
function goHome() {
  const el = $('fade') || Object.assign(document.createElement('div'), { id: 'fade' }); if (!el.parentNode) { el.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;transition:opacity .5s;pointer-events:none;z-index:40'; document.body.append(el); }
  const go = () => { setCast('h'); state.x = -6.4; state.z = 0.2; state.yaw = -Math.PI / 2; state.pitch = 0; dress(3, 2); LANE.reveal.flag(stage >= 33 ? 1 : 0); };
  if (AUTO || !state.started || fading) { go(); return; }
  fading = true; busy = true; el.style.opacity = 1; setTimeout(() => { go(); el.style.opacity = 0; busy = false; fading = false; }, 600);
}
/* Continue: back to the chapter you were in, at the step you reached; a chapter's end goes on to the next chapter; a timed scene plays again from its start */
const NEXT_AFTER = { 15: 20, 24: 30 };
const begun = (p) => !!p && !!p.got && Object.keys(p.got).length > 0;
const canResume = (p) => !!p && Number.isFinite(p.stage) && (p.stage !== 10 || begun(p)) && p.stage !== 35 && !!STEPS[p.stage];
function resumeFrom(p) {
  const st = NEXT_AFTER[p.stage] || p.stage, ch = st >= 30 ? 3 : st >= 20 ? 2 : 1;
  STARTS[ch]();
  if (st === 32) goYard(); else if (st >= 33) goHome();
  if (st === CHAPTERS[ch - 1].first && !(st === p.stage && begun(p))) return;
  if (STEPS[st].wait) { setStage(st); return; }   /* a timed scene: play it again */
  stage = st; STORY.restore(p); if (st >= 23) LANE.reveal.bunting(1); if (st >= 33) LANE.reveal.flag(1); save();
}
function chapterEnd(ch) {
  const nextName = ['The Night of the Bells', 'Twenty-Three Colours', null][ch - 1];
  const body = [['Grandma has remembered, and Trevor has listened.', 'Now Uncle Roy has work for you.'], ['The street is hung with bunting in black, gold and green.', 'Next: the flag itself.'], ['The street has sung, and a flag flies at the end of it.', 'The next chapters are still being made: the stadium, midnight, and what came after.']][ch - 1];
  setTimeout(() => card(`Chapter ${ch} is finished!`, body, [...(nextName ? [[`Chapter ${ch + 1}: ${nextName}`, STARTS[ch + 1]]] : []), ['Read the journal', showJournal], ['Chapters', showChapters], ['Keep looking around', () => {}]]), 1200);
}
$('jbtn').onclick = showJournal; $('jchap').onclick = showChapters; $('tchap').onclick = showChapters;
$('reset').onclick = () => card('Start again?', ['This wipes everything, even your journal.'], [['Yes, start again', erase], ['No, keep playing', () => {}]]);
function syncSound() { $('snd').setAttribute('aria-pressed', AU.on); $('snd').setAttribute('aria-label', AU.on ? 'Sound on. Tap to turn off.' : 'Sound off. Tap to turn on.'); $('sndon').hidden = !AU.on; $('sndoff').hidden = AU.on; }
$('snd').onclick = () => { setSound(!AU.on); syncSound(); };
goalSetup({ started: () => state.started && !busy, tap: null });
addExit({ url: '../../../menu/', save });   /* Exit, right of the Journal button, with an "are you sure" (engine/exit.js) */

/* ---------- loading ---------- */
const BG_BASES = [...new Set(Object.values(BG_SPEC).flatMap((sp) => sp.who.map((w) => w.base)))];
const BASES = [...new Set([...Object.values(CAST).map((c) => c.base), ...BG_BASES])];
Promise.all([model('anims'), model('mb_radio'), model('mb_bike'), ...BASES.map((b) => model(b))]).then(([anims, rad, bik, ...bodies]) => {
  setPropModels({ radio: rad.scene, bike: bik.scene });   /* the real radio and bicycle (CC BY models, src/props.js) */
  loadClips(anims);
  const byBase = Object.fromEntries(BASES.map((b, i) => [b, bodies[i]]));
  for (const id of Object.keys(CAST)) addPerson(id, byBase[CAST[id].base]);
  makeLife(byBase); setCast(1); dress(1); SH.prepare(scene);   /* every mesh casts and receives, except faces (people never receive, rule 9) */
  if (!/[?&](test|shot|auto)\b/.test(location.search)) TITLE.on = true;   /* (dev tests, shots and the autoplayer skip the title picture) */
  releaseCars();   /* the real cars come now, while the title is up (engine/carmodels.js holdCars) */
  $('bar').style.width = '100%'; $('start').disabled = false; $('start').textContent = canResume(saved) ? 'Continue' : 'Start'; $('loadnote').textContent = ''; $('tchap').hidden = false;
  if (DEV) window.__in = { renderer, THREE, setLight, YARD, at: (x, z, yaw, pitch = 0) => { state.x = x; state.z = z; state.yaw = yaw; state.pitch = pitch; }, setStage, setCast, dress, LANE, TOWN, here, P, state };
  devTests();
});
/* leave the title for play: from Start, Continue or a chapter picked on the title screen */
function begin() { if (state.started) return; TITLE.on = false; audioInit(); $('title').hidden = true; $('hud').hidden = false; state.started = true; syncSound(); startHint(); showCount(S.seen); canvas.focus(); }
$('start').onclick = () => { const p = canResume(saved) ? saved : null; begin(); if (p) resumeFrom(p); else startChapter1(); };

/* ---------- dev builds only: the autoplayer, a scripted playthrough (docs/TESTING.md, section 3). ?auto=N plays from chapter N, &one stops after it. ---------- */
async function autoplay({ first = 1, one = false, log = [] } = {}) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), vis = (id) => { const e = $(id); return !!e && !e.hidden; };
  const errs = []; addEventListener('error', (e) => errs.push(String(e.message))); addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
  $('start').click(); await sleep(300);
  if (first > 1) { closeAll(); STARTS[first](); }
  let last = -1, still = 0, ch = first;
  for (;;) {
    await sleep(120);
    if (errs.length) { log.push(...errs.map((e) => 'ERROR ' + e)); errs.length = 0; }
    if (stage !== last) { log.push(`stage ${stage}: ${$('goal').textContent.trim()}`); last = stage; still = 0; } else if ((still += 120) > 20000) { log.push('STALL at stage ' + stage); return { ok: false, why: 'stall at stage ' + stage, stalls: ['stage ' + stage] }; }
    if (vis('card')) {
      const t = $('ctitle').textContent, b = $('cbtns').querySelector('button'); log.push('card: ' + t);
      if (/is finished!$/.test(t)) { if (one || ch >= 3) return { ok: true }; ch++; }
      b.click(); still = 0; continue;
    }
    if (vis('dialogue')) { $('next').click(); continue; }
    if (busy || LS.on || talking) continue;
    const pk = STORY.pick(); if (!pk) continue;
    if (P[pk.id]) { const p = P[pk.id]; state.x = p.x + 1.2; state.z = p.z; startTalk(p); }
    else if (ACTS[pk.id]) { [state.x, state.z] = ACTS[pk.id].at; lookAt(pk.id); }
  }
}
async function runAuto() {
  const q = new URLSearchParams(location.search), log = [], t0 = performance.now();
  const r = await autoplay({ first: Math.max(1, Math.min(3, Number(q.get('auto')) || 1)), one: q.has('one'), log });
  log.push(`AUTO ${r.ok ? 'END' : 'FAILED: ' + r.why} at stage ${stage} after ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  const el = $('autolog'); el.hidden = false; el.textContent = log.join('\n'); document.title = r.ok ? 'AUTO END' : 'AUTO STALL';
}

/* ---------- dev builds only: the automatic checks (CLAUDE.md rule 8; docs/TESTING.md, section 5). ?test=audit, ?test=flow. Each prints its lines in #autolog and its count in the title. ---------- */
async function devTests() {
  if (!DEV) return;
  const q = new URLSearchParams(location.search);
  if (q.has('auto')) { runAuto(); return; }
  const test = q.get('test'); if (!test) return;
  const out = []; let n = 0; const all = test === 'all';
  if (test === 'audit' || all) {   /* every chapter's lane with that chapter's people standing where they stand in it */
    const pp = (p) => ({ id: p.id, x: p.x, z: p.z, m: p.m, anim: 'Idle', ground: 0, h: 1.75 * p.scale, r: p.scale < 0.9 ? 0.2 : 0.25 });
    for (const ch of [1, 2, 3, 'y', 'h']) {
      setCast(ch); dress(ch === 'h' ? 3 : ch, 3); const PL = here();
      const people = Object.values(P).filter((p) => p.m.visible).map(pp);
      const acts = Object.entries(ACTS).filter(([k]) => place === 'town' ? true : place === 'yard' ? false : ['paper'].includes(k)).map(([k, a]) => ({ label: k + ' look', x: a.at[0], z: a.at[1], r: a.r }));
      const r = auditPlace({ passage: false, props: false, id: place, snap: snapMeshes(PL.group, { shown: true }), npcs: people, people, walls: PL.WALLS, groundAt: () => 0, bounds: place === 'yard' ? { x0: -8.2, x1: 8.2, z0: -2.7, z1: 6.6 } : { x0: -22, x1: 22, z0: -4.4, z1: 4.4 }, start: { x: PL.spots.start[0], z: PL.spots.start[1] }, actions: [...acts, ...people.map((p) => ({ label: 'talk ' + p.id, x: p.x, z: p.z, r: 2.6 }))] });
      PL.group.updateMatrixWorld(true);   /* a tree must never touch a power line (owner, 8 December 2026): every wire point against every tree's box, with a 0.4 m margin */
      const touch = []; for (const tr of PL.trees) { const bb = new THREE.Box3().setFromObject(tr).expandByScalar(0.4); for (const wl of PL.wires) { const a = wl.geometry.attributes.position; for (let q = 0; q < a.count; q++) if (bb.containsPoint(new THREE.Vector3().fromBufferAttribute(a, q).applyMatrix4(wl.matrixWorld))) { touch.push('a tree at ' + tr.position.x.toFixed(1) + ',' + tr.position.z.toFixed(1) + ' touches a power line'); q = a.count; break; } } }
      const errs = [...r.floating, ...r.inside, ...r.stuck, ...touch]; n += errs.length; out.push('AUDIT ' + place + ' ' + ch + ' ' + errs.length, ...errs);
    }
    setCast(1); dress(1);
  }
  if (test === 'flow' || all) {
    const r = flowTest(STORY, { place: () => place, start: () => ({ x: state.x, z: state.z }) });
    const lines = Array.isArray(r) ? r : (r && r.lines) || []; n += lines.length; out.push('FLOW ' + lines.length, ...lines);
  }
  const el = $('autolog'); el.hidden = false; el.textContent = out.join('\n'); document.title = test.toUpperCase() + ' ' + n;
}

/* ---------- sound with a place (engine/audio.js beds and one-shots) ---------- */
let nextSound = 4, bedT = 0;
function ambientSound(now, dt) {
  bedT -= dt; if (bedT <= 0) { bedT = 0.6; const b = { wind: 0.1, traffic: 0.06, crowd: 0.03 }; if (lightMode === 'dusk') { b.cricket = 0.3; b.traffic = 0.03; } mixBeds(b, { }); }
  if (now < nextSound || !state.started || !AU.ctx || !AU.on || AU.ctx.state !== 'running') return; nextSound = now + 5 + Math.random() * 9;   /* only when sound is on and running */
  const r = Math.random();
  if (lightMode !== 'dusk' && r < 0.45) chirp(); else if (r < 0.65) dogFar(); else if (r < 0.8) hornFar();
}

/* ---------- the frame loop ---------- */
let last = performance.now(), stepT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  const quiet = state.started && !busy && !openPanel() && !LS.on;
  if (quiet) {
    if (keys.has('arrowleft')) state.yaw += 1.8 * dt; if (keys.has('arrowright')) state.yaw -= 1.8 * dt;
    let f = stick.id !== null ? -stick.dy : 0, r = stick.id !== null ? stick.dx : 0;
    if (keys.has('w') || keys.has('arrowup')) f += 1; if (keys.has('s') || keys.has('arrowdown')) f -= 1; if (keys.has('d')) r += 1; if (keys.has('a')) r -= 1;
    const len = Math.hypot(f, r);
    if (len > 0.05) {
      const sp = (keys.has('shift') ? 4.2 : 2.6) * Math.min(1, len), fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw);
      [state.x, state.z] = clampPos(state.x + (fx * f - fz * r) / Math.max(1, len) * sp * dt, state.z + (fz * f + fx * r) / Math.max(1, len) * sp * dt);
      stepT -= dt * sp; if (stepT <= 0) { stepT = 1.4; stepSound('sand'); }
    }
  }
  /* the nearest person you can talk to (the talk bubble with their name shows over them: src/ui.js) */
  nearP = null; let nd = 2.6;
  if (quiet) for (const p of Object.values(P)) { if (!p.m.visible) continue; const d = Math.hypot(state.x - p.x, state.z - p.z); if (d < nd) { nd = d; nearP = p; } }
  /* people turn to face the player when near or talking, and are grounded; their clips advance */
  for (const p of Object.values(P)) {
    const want = Math.atan2(state.x - p.x, state.z - p.z);
    if (!(DEV && window.__noTurn) && (nearP === p || talking === p)) p.m.rotation.y += angleDiff(p.m.rotation.y, want) * Math.min(1, dt * 5);
    groundFeet(p.m); if (p.m.userData.anim) p.m.userData.anim.tick(dt);
  }
  const LIFE = LIFES[place]; if (LIFE) { const story = Object.values(P).filter((p) => p.m.visible); LIFE.life.tick(dt, { px: state.x, pz: state.z, story, talking: talking || null, view: { x: state.x, z: state.z, yaw: state.yaw } }); for (const n of LIFE.people) { n.m.position.y = 0; } }
  for (const mx of mixers) mx.update(dt);
  LANE.flagWave(t / 1000);   /* the flag stirs in the breeze */
  if (LANE.group.visible && LANE.dog.userData.tick) LANE.dog.userData.tick(t / 1000, dt);   /* the yard dog wanders the east end of the lane */
  const sh = talking ? speakerHead(talking.m) : null, camY = TC.eye(1.6, sh, dt);
  if (talking) TC.step(state, { x: state.x, y: camY, z: state.z }, sh, dt);
  MARKS.tick(t / 1000, { people: Object.values(P), show: quiet, marked: (n) => STORY.marked(n.id), near: nearP, px: state.x, pz: state.z });
  const actId = quiet ? Object.keys(ACTS).find((id) => STORY.needs(id) && Math.hypot(state.x - ACTS[id].at[0], state.z - ACTS[id].at[1]) < ACTS[id].r) : null; $('act').hidden = !actId; if (actId) $('act').textContent = LOOKS[actId].label;
  hintTick(quiet); ambientSound(t / 1000, dt);
  /* the gold arrow on the ground, 2.5 s after a new goal, pointing at what the step still needs */
  const a = STORY.tick(t, quiet);
  if (a.show) guide.point(t, { x: state.x, z: state.z, tx: a.x, tz: a.z, final: a.final }); else guide.hide(t);
  if (LS.tick(dt)) { SH.follow(camera); if (FAST) renderer.render(scene, camera); else renderFramed(renderer, scene, camera, true); return; }   /* a look drives the camera */
  if (TITLE.on && state.started) TITLE.on = false;
  if (TITLE.on) {   /* the title's view: the camera drifts slowly down the morning lane */
    const ts = t / 1000;
    camera.position.set(TITLE.p[0] + Math.sin(ts * 0.11) * 0.45, TITLE.p[1], TITLE.p[2]); camera.lookAt(TITLE.look[0] + Math.sin(ts * 0.11) * 0.2, TITLE.look[1], TITLE.look[2]);
  } else { camera.position.set(state.x, camY, state.z); camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ'); }
  SH.follow(camera); if (FAST) renderer.render(scene, camera); else renderFramed(renderer, scene, camera, false);   /* the shared graded picture (engine/look.js) through the shared frame draw */
}
requestAnimationFrame(frame);
hudTidy();   /* the toast keeps clear of the action button and wraps its words (engine/hud.js) */
