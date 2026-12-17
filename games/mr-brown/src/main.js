import { screenBusy } from '../../../engine/story-next.js';
import { theEnd } from '../../../engine/the-end.js';   /* the last moment held, then "The End", then the card */
import { grassOnGround, groundStep } from '../../../engine/grass.js';
import { handsOn } from '../../../engine/grip.js';
import { dressChild } from '../../../engine/child-looks.js';
import { sceneWarning } from '../../../engine/scene-warning.js';   /* every film starts through the shared scene card (off: it plays at once) */
import { autoLook } from "../../../engine/auto-look.js";
import '../../../engine/textfit.js';   // first: every sign's words fit their board (engine/textfit.js)
import { releaseOnBlur, useInteractionKey } from '../../../engine/input.js';
import { hudTidy } from '../../../engine/hud.js';
/* games/mr-brown/src/main.js: Mr Brown, 1970 (a Folklore story, Mature 13+). Chapter 1, "The Word at the Gate", first slice.
   Script and rules: docs/games/mr-brown/script.md, docs/games/folklore.md. Page and panels are the shared ones every game uses (site/index.html and
   src/ui.js, copied from The Shark Papers: the goal, hint, toasts, talk bubble, dialogue, cards, Journal, Chapters, credits).
   STILL TO DO (docs/games/mr-brown.md, "Build status"): the Bell as a film with a score, voices, the audits (CLAUDE.md rule 8), chapters 2 to 6. */
import * as THREE from 'three';
import { mixers, loadClips, animate, groundFeet, strideOf, topSpeed } from '../../../engine/anim.js';
import { soundPref, setSound, audioInit, stepSound, uiSound, mixBeds, bedLoop, chirp, dogFar, carFar, hornFar, AU } from '../../../engine/audio.js';
import { runQuiz, sortItems } from '../../../engine/quiz.js';
import { model, queued, onLoadFail } from '../../../engine/loader.js';
import { holdCars, releaseCars } from '../../../engine/carmodels.js';
import { createDialogueCast } from '../../../engine/gesture.js';
import { createStory } from '../../../engine/story.js';
import { createGuide } from '../../../engine/guide.js';
import { createTalkCam, speakerHead, angleDiff } from '../../../engine/talk-cam.js';
import { createLookShot } from '../../../engine/lookshot.js';
import { cineBars } from '../../../engine/cinebars.js';
import { lookSound } from '../../../engine/look-sounds.js';
import { sfx } from '../../../engine/sfx.js';
import { addRecap } from '../../../engine/recap.js';
import { addExit, freshStart } from '../../../engine/exit.js';
import { tunePixels } from '../../../engine/perf.js';
import { makeSky } from '../../../engine/sky.js';
import { renderFramed } from '../../../engine/cine.js';
import { sunShadow } from '../../../engine/sunshadow.js';
import { touchFirst } from '../../../engine/device.js';
import { createAmbient, ambientTest } from '../../../engine/ambient.js';
import { hillRange } from '../../../engine/hills.js';
import { snapMeshes, auditPlace, auditCloth, auditWalk } from '../../../engine/audit.js';
import { faceCheck } from '../../../engine/faces.js';
import { flowTest } from '../../../engine/story.js';
import { flickerProbe } from '../../../engine/flicker.js';
import { standSpot } from '../../../engine/placement.js';
import { skinProbe } from '../../../engine/skinprobe.js';
import { $, SV, dialogue, card, journal, chapters, closeAll, toast, showCount, newPage, goalSetup, setGoal, showHint, startHint, hintTick, createMarks, openPanel } from './ui.js';
import { buildYard } from './yard.js';
import { buildLane } from './lane.js';
import { buildParade } from './parade.js';
import { setCrowModel, flagWave } from './yard.js';
import { setPropModels } from '../../../engine/prop-models.js';
import { clone as cloneBody } from 'three/addons/utils/SkeletonUtils.js';
import { CAST, TALKS, TALKS4, TALKS5, TALKS6, WHY, FLAVOUR, STEPS, NAMES, LOOKS, JOURNAL, CLAIMS, CHAPTERS } from './content.js';
import { titleFade } from '../../../engine/chapter-end.js';
holdCars(true);   /* the real cars wait until Start is ready (they are 3.3 MB; the places below are built first and show the code-made cars meanwhile) */
const TALK_MAP = new Map(Object.entries(TALKS)), TALKS1 = (id) => TALK_MAP.get(id);   /* the story talks of chapters 1 to 3, by person */

const DC = createDialogueCast({ voiceBusy: SV.busy, moods: {} });   /* the gesture of each line comes from its `mood` (engine/gesture.js) */
const DEV = typeof __DEV__ !== 'undefined' && __DEV__;
const AUTO = DEV && new URLSearchParams(location.search).has('auto');   /* dev only: the autoplayer (?auto=N) skips the look films (engine/lookshot.js quick) */
soundPref('mr-brown-sound');
onLoadFail((name) => { $('loadnote').textContent = 'Could not load ' + name + '. Please reload the page.'; });

/* ---------- the save: the journal pages found, kept on this device ---------- */
const SAVE = 'mr-brown-save';
const S = { journal: [], seen: 0 };
try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && Array.isArray(d.journal)) S.journal = d.journal.filter((id) => JOURNAL.some((p) => p.id === id)); } catch (e) { /* no storage: play on */ }
let saved = null; try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && d.prog && Number.isFinite(d.prog.stage) && !freshStart(d)) saved = d.prog; }   /* freshStart: left from the end screen, so the story starts again; the journal and the chapters stay (engine/exit.js) */  catch (e) { /* no storage: play on */ }   /* where the story was left (3 December 2026: the chapter and the step in it, so Start becomes Continue) */
let progress = () => null;   /* set once the story exists */
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify({ journal: S.journal, prog: progress(), best: bestNow() })); } catch (e) { /* ignore */ } };
function unlock(id) { if (!id || S.journal.includes(id)) return; S.journal.push(id); S.seen++; showCount(S.seen); newPage(id); save(); }

/* ---------- renderer, camera, light: a bright, hot noon ---------- */
const canvas = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
tunePixels(renderer); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fd0ea); scene.fog = new THREE.Fog(0xd6e6e8, 70, 430);
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 900);   /* the sky dome is 520 m across */
const sky = makeSky(); scene.add(...sky.objects);   /* one sky for every game (engine/sky.js): a dome, soft clouds, stars and moon for the hour */
/* wooded hills round Kingston: the Blue Mountains rise behind the city (engine/hills.js). A general backdrop, not a surveyed skyline. */
scene.add(hillRange({ radius: 190, depth: 90, height: 62, seed: 4 }));
const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x9a8458, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.set(-14, 34, 10); scene.add(sun);
const FAST = typeof __DEV__ !== 'undefined' && __DEV__ && new URLSearchParams(location.search).has('fast');   /* dev only: ?fast skips shadows and the graded picture, for the automated runs in a browser with no graphics card */
const SH = sunShadow(renderer, sun, { phone: touchFirst() || FAST });   /* real sun shadows on computers; a phone pays nothing (engine/sunshadow.js) */
/* dusk (Chapter 4): a low orange sun, a darker rose-blue sky, softer light on the faces (engine/look.js has the shared graded looks; this is the simple version) */
let lightMode = 'noon';
function setLight(mode) {
  lightMode = mode;
  const L = { noon: [0xeaf4ff, 0x9a8458, 1.5, 0xfff0d0, 2.6, [-14, 34, 10], 0x9fd0ea, 0xd6e6e8], dusk: [0xc9b8d8, 0x6a4a3a, 1.05, 0xff9a55, 1.5, [40, 9, -4], 0xd98c6a, 0xc99a82], morning: [0xfff0d8, 0xa88a60, 1.35, 0xffd9a0, 2.2, [30, 14, 8], 0xbcd9ea, 0xe6dcc8] }[mode];
  hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4]; sun.position.set(...L[5]); scene.background.set(L[6]); scene.fog.color.set(L[7]);
  SH.relight();
  scene.traverse((o) => { if (o.userData.shopGlass) { const lit = mode === 'dusk'; o.material.emissive.set(lit ? 0xffa845 : 0x000000); o.material.emissiveIntensity = lit ? 0.9 : 0; o.material.opacity = lit ? 0.7 : 0.35; } });   /* lit shop windows at dusk */
  const K = { noon: [0x3f86c9, 0xcfe3ee, 0, 0, 1], morning: [0x6aa5d6, 0xf3dfc4, 0, 0, 1], dusk: [0x3d3a6a, 0xf0a273, 0.25, 0.3, 0.7] }[mode]; sky.setSky(...K);
}
const setDusk = (on) => setLight(on ? 'dusk' : 'noon');
setLight('noon');
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- the place ---------- */
const Y = buildYard(scene), LANE = buildLane(scene), PAR = buildParade(scene); LANE.group.visible = false; PAR.group.visible = false;
for (const P0 of [Y, LANE, PAR]) grassOnGround(P0.group, { h: 0.15, flowers: 0.04 });   /* blades on the grass ground only, nothing moved (engine/grass.js) */
let WALLS = Y.WALLS, place = 'yard';   /* two places in one scene: the school yard (chapter 1) and the lane (chapter 2); only one shows */
const claims = [];   /* what the Rumour board shows: one line for each person you have passed the word to */
function renderBoard() {
  const b = $('rboard'); b.hidden = place !== 'lane'; if (b.hidden) return;
  b.replaceChildren(); const h = document.createElement('b'); h.textContent = 'What people say now'; b.append(h);
  const first = document.createElement('p'); first.textContent = 'Three John Crows. A coffin. Three wheels.'; b.append(first);
  for (const c of claims) { const p = document.createElement('p'); p.textContent = c; b.append(p); }
}
/* ---------- background life (engine/ambient.js): people who are not in the story, each doing something. Children play in the yard, two neighbours chat in the lane,
   and two people watch the road from their shop fronts. They keep clear of the story's people and paths. ---------- */
const LIFE = {};   /* place -> { life, people } */
const BG_SPEC = {
  yard: { bounds: { x0: -17, x1: 17, z0: -15, z1: 8.5 }, walls: () => Y.WALLS, who: [
    { id: 'kid1', base: 'sel_girl66_crowd', sex: 'f', scale: 0.8, at: [-12, 1.5], spec: { kind: 'play', area: [-16, -2, -6, 6], joy: ['Cheer', 'Laugh', 'Clap'] } },
    { id: 'kid2', base: 'mb_schoolboy70_crowd', sex: 'm', scale: 0.8, at: [-9, 4], spec: { kind: 'play', area: [-16, -2, -6, 6], joy: ['Cheer', 'Laugh', 'Clap'] } },
    { id: 'kid3', base: 'sel_girl66_b_crowd', sex: 'f', scale: 0.76, at: [-14, -1], spec: { kind: 'play', area: [-16, -2, -6, 6], joy: ['Laugh', 'Clap'] } },
    { id: 'kid4', base: 'mb_schoolboy70_b_crowd', sex: 'm', scale: 0.76, at: [11, 3], spec: { kind: 'play', area: [8, -1, 16, 6], joy: ['Cheer', 'Laugh'] } },
  ] },
  lane: { bounds: { x0: -22, x1: 22, z0: -3.4, z1: 3.4 }, walls: () => LANE.WALLS, who: [
    { id: 'nb1', base: 'sel_crowdwoman66_b_crowd', sex: 'f', scale: 0.96, at: [-4.6, 1.2], spec: { kind: 'chat', group: 'porch', at: [-4.2, 1.4] } },
    { id: 'nb2', base: 'sel_crowdman66_c_crowd', sex: 'm', scale: 1.0, at: [-3.5, 1.8], spec: { kind: 'chat', group: 'porch', at: [-4.2, 1.4] } },
  ] },
  parade: { bounds: { x0: -40, x1: 42, z0: -6.1, z1: 6.1 },   /* the road is 11 m kerb to kerb since 5 December 2026 (parade.js RW) */ walls: () => PAR.WALLS, who: [
    { id: 'wt1', base: 'sel_crowdwoman66_c_crowd', sex: 'f', scale: 0.95, at: [-16.6, 5.8], spec: { kind: 'watch', at: [-16.6, 0], react: ['Point'] } },
    { id: 'wt2', base: 'sel_crowdman66_d_crowd', sex: 'm', scale: 1.0, at: [6.4, -5.8], spec: { kind: 'watch', at: [6.4, 0], react: ['Point'] } },
    { id: 'wt3', base: 'sel_crowdwoman66_d_crowd', sex: 'f', scale: 0.97, at: [-23, 5.8], spec: { kind: 'watch', at: [-23, 0], react: ['Point'] } },
    { id: 'wt4', base: 'sel_crowdman66_b_crowd', sex: 'm', scale: 1.02, at: [18, -5.8], spec: { kind: 'watch', at: [18, 0], react: ['Point'] } },
  ] },
};
function makeLife(byBase, places = Object.keys(BG_SPEC)) {
  for (const [pl, sp] of Object.entries(BG_SPEC)) {
    if (!places.includes(pl)) continue;
    const life = createAmbient({ walls: sp.walls(), bounds: sp.bounds, blocked: () => false, keepOff: () => [], seed: pl.length * 7 + 3, phone: false }), people = [];
    for (const w of sp.who) {
      const m = makeBody(cloneBody(byBase[w.base].scene)); m.scale.setScalar(w.scale); m.position.set(w.at[0], 0, w.at[1]);
      const grp = pl === 'yard' ? Y.group : pl === 'lane' ? LANE.group : PAR.group; grp.add(m); animate(m, 'Idle');
      const n = { id: w.id, x: w.at[0], z: w.at[1], m, ctl: m.userData.anim, sex: w.sex, scale: w.scale, who: 'someone', place: pl }; life.add(n, w.spec); people.push(n);
    }
    LIFE[pl] = { life, people };
  }
}
function setPlace(name) {
  place = name; Y.group.visible = name === 'yard'; LANE.group.visible = name === 'lane'; PAR.group.visible = name === 'parade'; WALLS = name === 'yard' ? Y.WALLS : name === 'lane' ? LANE.WALLS : PAR.WALLS;
  for (const p of Object.values(P)) p.m.visible = p.place === name;
  renderBoard();
}
const state = { x: Y.spots.start[0], z: Y.spots.start[1], yaw: 0, pitch: 0, started: false };   // yaw 0 looks toward -z
/* the title screen's picture (3 December 2026, owner: "the animated screen should be the same one that is on the main menu card, the view with the John Crows"): the road at Parade with the coffin
   of the telling and its three crows, as on the menu card (menu/mr-brown.jpg), in plain daylight, the coffin rocking a little so the wheels turn and the crows' heads move. It ends when the player starts. */
const TITLE = { on: false, p: [18.2, 1.4, 3.0], look: [16.3, 1.25, -0.4] };
if (DEV) { const tv = new URLSearchParams(location.search).get('titleview'); if (tv) { const a = tv.split(',').map(Number); TITLE.p = a.slice(0, 3); TITLE.look = a.slice(3, 6); } }   /* dev only: ?titleview=px,py,pz,lx,ly,lz looks at the title scene (the road, the coffin, the crows, the car) from anywhere */
const keys = new Set(); let busy = false, nearP = null;
const TC = createTalkCam({ cameraOf: () => camera });
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); if (!openPanel()) keys.add(k);
  useInteractionKey(e, () => { if (!$('dialogue').hidden) { $('next').click(); return; } if (state.started && !busy && !openPanel()) { if (nearP) { startTalk(nearP); return; } if (!$('act').hidden) { $('act').click(); return; } } return false; });
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
function clampPos(x, z) {   /* inside the map and out of solid boxes (slide along walls) */
  x = Math.max(-34, Math.min(34, x)); z = Math.max(-30, Math.min(32, z));
  for (const [x0, z0, x1, z1] of WALLS) if (x > x0 - 0.3 && x < x1 + 0.3 && z > z0 - 0.3 && z < z1 + 0.3) {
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

/* ---------- people: bodies reused from Selassie 1966 (recipes in tools/selassie/people), see docs/games/mr-brown.md ---------- */
const SKIN_LIGHT = 1.55;   /* faces must read in every light (CLAUDE.md rule 9); checked with ?test=skin once wired */
const P = {};               /* id -> { id, m (the body), x, z, who, scale } */
const MARKS = createMarks({ scene, camera, canvas, onTap: (n) => startTalk(n) });
function makeBody(sc) {
  sc.traverse((o) => {
    if (o.isSkinnedMesh) o.frustumCulled = false;
    if (o.material && o.material.name === 'Skin') { o.material = o.material.clone(); o.material.color.setScalar(SKIN_LIGHT); }
  });
  return sc;
}
/* every person is a clone of the packed body, never the packed scene itself: Winnie is in three places and a shared object would sit in only one of them */
function addPerson(id, gltf) {
  const c = CAST[id], m = makeBody(cloneBody(gltf.scene));
  m.scale.setScalar(c.scale || 1); m.position.set(c.at[0], 0, c.at[1]); m.rotation.y = c.face || 0; scene.add(m);
  animate(m, c.idle || 'Idle'); P[id] = { id, m, x: c.at[0], z: c.at[1], who: c.who, scale: c.scale || 1, ground: 0, place: c.place || 'yard' }; m.visible = P[id].place === place;
  MARKS.add(P[id]);
}

/* ---------- the story (engine/story.js): who moves it, the goal with its count, the gold arrow ---------- */
let stage = 0;
const WINNIE_RUN = 2.8;   /* m/s: a boy of 0.8 scale runs this fast with the shared RunSprint clip paced to it, so his feet do not slide */
const STORY = createStory({
  steps: STEPS, names: NAMES, flavour: FLAVOUR, near: 2.2,
  where: (id) => (P[id] ? (P[id].place === place ? [P[id].x, P[id].z] : null) : ACTS[id] && ACTS[id].place === place ? ACTS[id].at : id === 'parade' && place === 'parade' ? [27, 0] : null),
  player: () => [state.x, state.z],
  advance: (n) => setStage(n), onGoal: setGoal,
});
progress = () => (state.started ? STORY.save() : saved);
STORY.shows('crow', () => Y.reveal.crow(1));
STORY.shows('shoe', () => PAR.reveal.shoe(1));
STORY.shows('tracks', () => PAR.reveal.tracks(1));
STORY.shows('paper', () => Y.reveal.paper(1));
STORY.shows('radio', () => LANE.reveal.radio(1));
STORY.shows('washing', () => LANE.reveal.washing(1));   /* the visible change of the look (also on restore) */
function setStage(n) {
  stage = n; STORY.sync(n); if (state.started) save();
  if (n === 10) unlock('joy');
  if (n === 13) setTimeout(ringBell, 600);
  if (n === 14) { unlock('passing'); chapterEnd(); }
  if (n === 23) setTimeout(rippleFilm, 600);
  if (n === 22) { unlock('chain'); chapterEnd2(); }
  if (n === 31) setTimeout(() => sceneWarning(card, { what: [], scary: false, watch: surgeThenTale }), 500);
  if (n === 36) { unlock('parade'); chapterEnd3(); }
  if (n === 41) setTimeout(runSort, 600);
  if (n === 43) setTimeout(duskLook, 600);
  if (n === 44) { unlock('brown'); chapterEnd4(); }
  if (n === 53) setTimeout(skyLook, 600);
  if (n === 54) chapterEnd5();
  if (n === 61) setTimeout(songCard, 500);
  if (n === 63) chapterEnd6();
}
const guide = createGuide({ scene, camera, ground: () => 0, eye: 1.6 });

/* ---------- the looks: a close-up action with bars, sound and short story lines (engine/lookshot.js, rule 13) ---------- */
const homeEye = () => ({ pos: new THREE.Vector3(state.x, 1.6, state.z), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(state.pitch, state.yaw, 0, 'YXZ')) });
/* look sounds this game adds on the kit (names not in engine/look-sounds.js) */
const OWN = {
  riff: () => { sfx('radio_static', { vol: 0.5 }); riff(); },   /* a shop radio crackles, the game's own original riff walks in */
  schoolbell: () => { [0, 0.5, 1.0].forEach((d) => sfx('bell_small', { delay: d })); sfx('thunder', { delay: 2.2, far: 0.9, vol: 0.3 }); },   /* a school hand bell, then far off something low and heavy rumbling (the kit's far thunder, a stand-in) */
  doorsopen: () => { for (let i = 0; i < 8; i++) sfx('door_open', { pan: i % 2 ? 0.45 : -0.45, vol: 0.9 - i * 0.05, delay: 1.6 + i * 0.75 }); [2.4, 2.62].forEach((d) => sfx('bike_bell', { pan: 0.3, delay: d })); },   /* doors swing open down the lane, and a bicycle bell */
  surge: () => { for (let i = 0; i < 5; i++) sfx('step_dirt', { delay: i * 0.5, pan: 0.2, vol: 0.8 }); sfx('crowd', { delay: 0.6, vol: 0.7 }); },   /* a crowd turns and runs: feet and a shout */
};
const LS = createLookShot({ scene,
  camera, fov: () => camera.fov, setFov: (f) => { camera.fov = f; camera.updateProjectionMatrix(); },
  bars: (on) => { cineBars(on); if (!on) { $('sub').textContent = ''; $('sub').classList.add('dim'); } },
  say: (t) => { $('sub').textContent = t || ''; $('sub').classList.toggle('dim', !t); },
  ...SV.look, freeze: (on) => { busy = on; if (on) keys.clear(); },
  sound: (n) => (OWN[n] ? OWN[n]() : lookSound(n)), quick: () => AUTO, reduced: false, home: homeEye,
  level: (face) => { state.pitch = 0; if (face && Number.isFinite(face.yaw)) state.yaw = face.yaw; },
});
/* what each look moves (0 as found, 1 changed): the yard's crow and bell, the road's coffin and shoe */
const REVEAL = { crow: Y.reveal.crow, bell: Y.reveal.bell, shoe: PAR.reveal.shoe, tracks: PAR.reveal.tracks, dusk: PAR.reveal.dusk, paper: Y.reveal.paper, radio: LANE.reveal.radio, washing: LANE.reveal.washing };
async function lookAt(id) {
  const L = LOOKS[id]; $('act').hidden = true;
  const cast = (L.cast || []).filter((c) => P[c.who] && P[c.who].place === place).map((c) => ({ body: P[c.who].m, clip: c.clip, line: c.line }));   /* who does the thing (a person in the shot) */
  if (id === 'paper') holdPaper(true);
  await LS.play({ view: L.view, bed: L.bed, reveal: (k) => REVEAL[id](k), sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L), cast });
  await LS.back(); if (id === 'paper') holdPaper(false); unlock(L.page || 'crows'); STORY.done(id); save();
}
/* "Tiny holds out the morning paper" (owner, 14 December 2026: the paper floated in the air beside him): for the look Tiny steps behind his crate,
   facing you, and both his hands close on the sides of the sheet as it lifts off the stack (engine/grip.js handsOn, after his clip each frame). */
function holdPaper(on) {
  const p = P.tiny; if (!p) return;
  if (on) { p.home = [p.x, p.z, p.m.rotation.y]; p.x = -0.6; p.z = 4.94; p.m.position.x = p.x; p.m.position.z = p.z; p.m.rotation.y = Math.PI; p.pose = true; p.reach = () => handsOn(p.m, Y.paperSheet, 1); }   /* he holds it from the moment he lifts it off the stack */
  else { if (p.home) { [p.x, p.z] = p.home; p.m.position.x = p.x; p.m.position.z = p.z; p.m.rotation.y = p.home[2]; } p.pose = false; p.reach = null; }
}
/* the things you look at by pressing the look button: where you must stand, and in which place */
const ACTS = { crow: { place: 'yard', at: [5.5, 9.2], r: 3.4 }, shoe: { place: 'parade', at: [21.6, 1.5], r: 3.4 }, tracks: { place: 'parade', at: [10, 1.6], r: 3.4 }, paper: { place: 'yard', at: [-0.6, 3.4], r: 3.2 }, radio: { place: 'lane', at: [-0.4, -0.2], r: 3.4 }, washing: { place: 'lane', at: [-10.2, 0], r: 3.2 } };
let crowd = null;   /* the running crowd (clones of the crowd bodies), created when the models load */
/* the crowd (3 December 2026, owner: "16 copies of the same few people ... Stumbling, glancing back and dropping things would make the surge much more alive"):
   26 people from eight grown-up bodies and four children, each in their own cloth colour, size, pace and place in the road, their steps out of time with
   each other. Some glance back over a shoulder as they run, three trip and catch themselves and fall behind, and one man's felt hat flies off and
   lands in the road, where it stays with the shoes. Nobody falls down and nobody is hurt (rule 4). */
const CROWD_N = 26;
const SURGE_SECONDS = LOOKS.surge.act * 0.96;   /* how long the crowd runs, at the pace its legs keep time with */
function makeCrowd(byBase) {
  crowd = []; PAR.crowdRoot.visible = false;
  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const TN = [[1, 1, 1], [0.6, 0.75, 1.25], [1.25, 0.95, 0.6], [0.65, 1.1, 0.7], [1.15, 0.65, 0.9], [0.75, 0.75, 0.75], [1.25, 0.6, 0.6], [0.6, 1.0, 1.15], [1.1, 1.1, 0.65]];   /* cloth tints: white, blue, warm, green, rose, grey, red, sky, straw (strong enough that two runners in one body read as two outfits, 12 December 2026) */
  for (let i = 0; i < CROWD_N; i++) {
    /* no two in the same outfit run side by side (owner, 12 December 2026; docs/PEOPLE.md 5b): the k-th grown-up takes body k mod 8, the k-th child body
       k mod 4, and the runners who share a body wear tints far apart (TRI: indices into TN, at least 60 apart in colour as engine/faces.js faceCheck measures) */
    const kid = i % 5 === 4, k = kid ? Math.floor(i / 5) : i - Math.floor((i + 1) / 5), pool = kid ? BG_KIDS : CROWD_BASES, b = k % pool.length, base = pool[b], m = makeBody(cloneBody(byBase[base].scene));
    if (kid) dressChild(m, base, Math.floor(k / pool.length) + b);
    const TRI = kid ? [[2, 7], [1, 6], [3, 4], [4, 8]] : [[1, 3, 6], [2, 4, 7], [0, 3, 6], [1, 4, 8], [6, 7, 5], [2, 7, 1], [0, 1, 6], [3, 4, 2]];
    const tn = TN[TRI[b][Math.floor(k / pool.length) % TRI[b].length]];   /* a different cloth colour for each runner (the same body in a different tint) */
    m.traverse((o) => { if (o.material && o.material.vertexColors) { o.material = o.material.clone(); o.material.color.setRGB(tn[0], tn[1], tn[2]); } });
    m.scale.setScalar((kid ? 0.72 + rnd(i, 2) * 0.1 : 0.9 + rnd(i, 2) * 0.14) * (m.userData.childHeight || 1));
    const x0 = 11 + i * 0.3 + rnd(i, 3) * 1.2, z0 = -3.3 + rnd(i, 4) * 6.6, sp = 0.9 + rnd(i, 5) * 0.1;   /* sp: the share of the body's top running speed (engine/anim.js topSpeed), so no runner's ground speed is more than the legs can keep time with (3 December 2026: the crowd ran 26 to 37 m a second on legs that matched 4, and every foot slid) */
    m.userData.base = base;
    const role = i === 9 ? 'hat' : [3, 14, 21].includes(i) ? 'trip' : rnd(i, 7) < 0.35 ? 'glance' : 'run';
    m.userData.run = { clip: rnd(i, 11) < 0.5 ? 'Run' : 'RunSprint', x0, z0, sp, v: 0, dist: 0, wob: rnd(i, 6) * 6, role, at: 0.25 + rnd(i, 8) * 0.4, side: rnd(i, 9) < 0.5 ? -1 : 1, tripped: false,
      head: m.getObjectByName('mixamorigHead'), neck: m.getObjectByName('mixamorigNeck') };
    m.position.set(x0, 0, z0); m.rotation.y = -Math.PI / 2;
    PAR.crowdRoot.add(m); animate(m, m.userData.run.clip); const ac = m.userData.anim;
    { const rn = m.userData.run; rn.v = sp * (ac && ac.cur ? topSpeed(m, ac.cur.getClip()) : 4); rn.dist = rn.v * SURGE_SECONDS; }
    if (ac && ac.pace) ac.pace(m.userData.run.v); if (ac && ac.cur) ac.cur.time = rnd(i, 10) * ac.cur.getClip().duration;   /* steps out of time with each other */
    crowd.push(m);
  }
  /* the hat that flies off: a brown felt hat on runner 9's head until it lifts away */
  const felt = new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 0.9 }), hat = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.1, 14), felt); crown.position.y = 0.05; hat.add(crown);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 18), felt); hat.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.101, 0.101, 0.025, 14), new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 0.8 })); band.position.y = 0.018; hat.add(band);
  hat.visible = false; PAR.group.add(hat); crowdHat = { m: hat, owner: crowd[9], land: null };
}
/* the boy in the crowd's tale ("A wheel rolls over a boy's foot. Oh! So sorry."): he stands at the kerb side of the road watching the coffin come, the near
   back wheel runs over his toes, he hops back a step, then nods to the crow's "So sorry". Only in the tale (its grey-gold light), so nobody is hurt in the story itself. */
let taleBoy = null;
function makeTaleBoy(byBase) {
  const base = 'sel_boy66_crowd', m = makeBody(cloneBody(byBase[base].scene)); dressChild(m, base, 5);
  m.scale.setScalar(0.78 * (m.userData.childHeight || 1)); m.position.set(TALE_BOY.x, 0, TALE_BOY.z); m.rotation.y = Math.PI * 0.92; m.visible = false;   /* facing the road, a little toward the coming coffin */
  PAR.group.add(m); animate(m, 'Idle'); taleBoy = { m, hop: -1, nod: false };
}
const TALE_BOY = { x: 13.2, z: 0.42 };   /* the coffin runs along z -0.4, its near back wheel at about z 0; the boy's toes reach that line */
function taleBoyAt(on) {
  const B = taleBoy; if (!B) return; B.m.visible = on; if (!on) { B.hop = -1; B.nod = false; B.m.position.set(TALE_BOY.x, 0, TALE_BOY.z); return; }
  if (B.hop < 0 || performance.now() < B.hop) return;
  const h = Math.min(1, (performance.now() - B.hop) / 420), e = h * h * (3 - 2 * h);   /* a quick hop back and up, then down on the other foot */
  B.m.position.set(TALE_BOY.x + 0.05 * e, Math.sin(Math.PI * h) * 0.13, TALE_BOY.z + 0.32 * e);
  if (h >= 1 && !B.nod) { B.nod = true; const ac = B.m.userData.anim; if (ac) ac.play('Nod', true); }
}
let crowdHat = null;
/* where the hat leaves its owner's head (from the scene's own clock, so a skipped scene puts it in the same place) and its flight: up, over and down
   onto its brim in the road, a little behind where it came off (t from 0 to 1) */
function hatFly(t) {
  const H = crowdHat, r = H.owner.userData.run, x = r.x0 - r.dist * r.at, z = r.z0 + Math.sin(r.at * 30 + r.wob) * 0.5, y = 1.72 * H.owner.scale.y;
  H.m.position.set(x + 1.8 * t, y * (1 - t) + 0.02 + Math.sin(Math.PI * t) * 0.55, z + 0.6 * t); H.m.rotation.set(Math.sin(Math.PI * t) * 2.4, 0.4 + t * 1.6, Math.sin(Math.PI * t * 2) * 0.8);
}
const _hp = new THREE.Vector3(), _hq = new THREE.Quaternion();
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let litterOn = false;
const showLitter = (on) => { litterOn = on; for (const it of PAR.litter) it.m.visible = on; if (crowdHat) { crowdHat.m.visible = on; if (on) hatFly(1); } };   /* the lost hat stays in the road with the shoes */
const surgeAt = (k) => {
  const kk = Math.max(0, Math.min(1, (k - 0.02) / 0.96)); let front = 99;   /* the crowd streams past the camera for the whole look at the legs' own speed (3 to 5 m a second, SURGE_SECONDS long), then the road is quiet */
  PAR.crowdRoot.visible = kk > 0.002 && kk < 0.998;
  for (const m of crowd || []) {
    const r = m.userData.run, ac = m.userData.anim;
    let lag = 0;
    if (r.role === 'trip') {   /* a trip and a catch: the stumble plays once, they lose two or three metres, then run on */
      lag = 2.6 * smooth(r.at, r.at + 0.12, kk);
      const want = kk >= r.at && kk < r.at + 0.1 ? 'trip' : 'run';   /* the crowd is not ticked by the game, so the clip is switched here, by the scene's own clock */
      if (ac && ac.get('JogStumble') && want !== r.state) { r.state = want; if (want === 'trip') ac.play('JogStumble', true); else { ac.play(r.clip); if (ac.pace) ac.pace(r.v); } }
    }
    const x = r.x0 - r.dist * kk + lag; m.position.set(x, 0, r.z0 + Math.sin(kk * 30 + r.wob) * 0.5); m.rotation.y = -Math.PI / 2 + Math.cos(kk * 30 + r.wob) * 0.25; front = Math.min(front, x);
    if (r.role === 'glance' && r.head) {   /* a look back over the shoulder, then eyes front again */
      const g = Math.sin(Math.PI * Math.max(0, Math.min(1, (kk - r.at) / 0.18))) * r.side;
      if (g) { r.neck && r.neck.rotateY(g * 0.45); r.head.rotateY(g * 0.75); }
    }
  }
  if (crowdHat) {   /* the hat rides on its owner's head, lifts off in the wind of the run, tumbles and lands in the road */
    const H = crowdHat, r = H.owner && H.owner.userData.run, off = r ? r.at : 0.4;
    H.m.visible = kk > 0.002;
    if (r && r.head && kk < off) { H.owner.updateMatrixWorld(true); r.head.getWorldPosition(_hp); PAR.group.worldToLocal(_hp); H.m.position.set(_hp.x, _hp.y + 0.13 * H.owner.scale.y, _hp.z); H.m.rotation.set(0, 0, 0); H.land = null; }
    else if (r) hatFly(Math.min(1, (kk - off) / 0.16));
  }
  for (const it of PAR.litter) it.m.visible = kk >= 0.998 || (kk > 0.002 && it.x > front - 1.0 && it.x < 36);   /* each thing is dropped as the crowd passes it */
};
async function surgeThenTale() {
  const S1 = LOOKS.surge, T = LOOKS.tale; busy = true; surging = true;
  await LS.play({ view: S1.view, bed: S1.bed, reveal: surgeAt, sound: S1.sound, act: S1.act, line: S1.line, lines: SV.lookLines(S1) });
  await LS.back(); PAR.crowdRoot.visible = false; surging = false; showLitter(true);
  canvas.style.filter = 'sepia(.75) saturate(.55) contrast(1.08) brightness(.95)';   /* the crowd's tale is told in grey-gold light, so you always know it is the telling (docs/games/folklore.md) */
  /* the tale follows its words: each spoken line has its own stretch of the coffin's ride (it rolled on its own 7 s clock and was gone before the
     little crow lifted his hat), and the colour comes back on the line that says so */
  /* the coffin's ride, line by line, so each line has it in frame (the camera sees x 10 to 18): it rolls in, the crows ride, it all but stops for the hat,
     rolls past the boy's toes (x 13.2), then rolls away as the colour comes back */
  const TS = [0, 0.18, 0.44, 0.6, 0.7, 1]; let tl = 0, t0 = performance.now(); taleRolling = true;
  const taleAt = () => { const u = Math.min(1, (performance.now() - t0) / 3200); PAR.reveal.tale(TS[tl] + (TS[tl + 1] - TS[tl]) * u); taleBoyAt(true); };   /* the look's own 7 s clock is not used: it reached 1 long before the words did */
  await LS.play({ view: T.view, bed: T.bed, reveal: taleAt, onLine: (i) => { tl = Math.min(i, 4); t0 = performance.now(); if (i === 3 && taleBoy) taleBoy.hop = performance.now() + 900; if (i === 4) canvas.style.filter = ''; }, sound: T.sound, act: T.act, line: T.line, lines: SV.lookLines(T) });
  taleRolling = false; canvas.style.filter = ''; await LS.back(); taleBoyAt(false); busy = false; unlock('crowd'); setStage(33);
}
let turnRoad = false;   /* the bell rings and every head turns to the road (south, +z) */
async function ringBell() {
  const L = LOOKS.bell; turnRoad = true;
  await LS.play({ view: L.view, bed: L.bed, reveal: (k) => Y.reveal.bell(k), sound: L.sound, act: L.act, lines: SV.lookLines(L) });
  await LS.back(); turnRoad = false; unlock('rumour'); setStage(14);
}
/* the Ripple (Chapter 2): the word goes down the lane. A close shot of the first door, then the lane from above: a warm colour spreads east, each front
   door swings open as it arrives and a neighbour steps out onto the step to talk (src/lane.js reveal.ripple) */
async function rippleFilm() {
  const L = LOOKS.ripple; busy = true;
  await LS.play({ view: L.view, first: L.first, bed: L.bed, reveal: rippleAt, sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L) });
  await LS.back(); busy = false; setStage(22);
}
let doorFolk = [];   /* the neighbours who come out of their doors in the Ripple */
function makeDoorFolk(byBase) {
  const pool = [...CROWD_BASES, ...BG_KIDS], CLIPS = ['Talk1', 'Wave', 'Talk2', 'Point', 'TalkM1', 'HeadTurn', 'Talk3', 'Greet'];
  const free = LANE.doors.filter((d) => !(d.side < 0 && Math.abs(d.x + 0.9) < 0.5) && !(d.side > 0 && Math.abs(d.x - 7.1) < 0.5));   /* not the shop's door (its counter) or the door behind Cecil's bicycle */
  doorFolk = free.map((d, i) => {
    const base = pool[(i * 3 + 1) % pool.length], kid = BG_KIDS.includes(base), m = makeBody(cloneBody(byBase[base].scene));
    if (kid) dressChild(m, base, i);
    m.scale.setScalar((kid ? 0.78 : 0.96 + (i % 3) * 0.03) * (m.userData.childHeight || 1)); m.rotation.y = d.side < 0 ? 0 : Math.PI; m.visible = false; LANE.group.add(m); animate(m, 'Idle');
    return { m, d, clip: CLIPS[i % CLIPS.length], state: '' };
  });
}
let RIPPLE_DFDK = 0;
function rippleAt(k) {
  if (!RIPPLE_DFDK) RIPPLE_DFDK = (LANE.reveal.ripple(0.4) - LANE.reveal.ripple(0.2)) / 0.2;   /* how fast the front moves along the lane, metres per unit of k (it is linear) */
  const f = LANE.reveal.ripple(k);
  for (const n of doorFolk) {
    const o = Math.max(0, Math.min(1, (f - n.d.x - 0.6) / 2.2)), ac = n.m.userData.anim, [sx, sz] = n.d.shut, [ex, ez] = n.d.step;
    n.m.visible = k > 0.001 && o > 0; n.m.position.set(sx + (ex - sx) * o, 0, sz + (ez - sz) * o);
    const want = o <= 0 ? '' : o < 1 ? 'Walk' : n.clip;
    if (ac && want && want !== n.state) { n.state = want; ac.play(want); if (want === 'Walk' && ac.pace) ac.pace(Math.hypot(ex - sx, ez - sz) * RIPPLE_DFDK / (2.2 * LOOKS.ripple.act)); }   /* paced to the ground speed they really cross at (they crossed at 1.9 m a second on legs paced for 0.7, and slid) */
  }
}
function resetRipple() { LANE.reveal.ripple(0); LANE.reveal.washing(0); for (const n of doorFolk) { n.m.visible = false; n.state = ''; if (n.m.userData.anim) n.m.userData.anim.play('Idle'); } }
$('act').onclick = () => { for (const id of Object.keys(ACTS)) if (STORY.needs(id) && ACTS[id].place === place) { lookAt(id); return; } };

/* ---------- talking (src/ui.js dialogue box; engine/gesture.js gestures; engine/talk-cam.js camera) ---------- */
let talking = null;   /* the person now talking */
function startTalk(n) {
  const id = n.id, t = STORY.talk(id), c = CAST[id]; if (!c || talking || LS.on) return;
  let lines, story = false;
  if (t && t.kind === 'story') { lines = (stage >= 60 && TALKS6[id]) || (stage >= 50 && TALKS5[id]) || (stage >= 40 && TALKS4[id]) || TALKS1(id); story = true; }
  else { const text = (t && t.line) || FLAVOUR[id][0]; lines = [{ who: c.who, text, mood: 'calm' }]; }
  talking = n; busy = true; keys.clear(); TC.begin();
  dialogue(c.who, lines, () => { if (story) { if (id === 'ivy') unlock(stage >= 50 ? 'calf' : 'horse'); if (CLAIMS[id] && stage < 40) { claims.push(CLAIMS[id]); renderBoard(); } STORY.done(id); save(); } },
    () => { talking = null; busy = false; TC.end(); DC.end(); },
    (l, i, me) => DC.line(l, { body: n.m, isMe: me }));
}
$('talk').onclick = () => { if (nearP) startTalk(nearP); };

/* ---------- the Journal, Chapters and the end of the chapter ---------- */
function showJournal() { journal(S.journal, '', () => { S.seen = 0; showCount(0); }); }
const erase = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* ignore */ } location.reload(); };
/* the chapters reached are kept for good (as in Independence), so a story played again from the start keeps them all open (engine/exit.js freshStart) */
const CH_END = [14, 22, 36, 44, 54, 63];
let bestCh = 0; try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && Number.isFinite(d.best)) bestCh = Math.max(0, Math.min(6, d.best)); } catch (e) { /* no storage: play on */ }
function bestNow() { bestCh = Math.max(bestCh, CH_END.filter((e) => stage >= e).length); return bestCh; }
function showChapters() { chapters({ best: bestNow(), done: (i) => bestNow() > i, teacher: false, choose: (c) => { closeAll(); begin(); ({ gate: startChapter1, lane: startChapter2, chase: startChapter3, nobody: startChapter4, morning: startChapter5, song: startChapter6 })[c.id]?.(); }, toggle: () => {}, erase }); }
/* every chapter opens on the shared title card (engine/chapter-end.js titleFade, rule 26): its name and its first line, written as they are read (owner, 15 December 2026: the card was in the page but never shown) */
function chapterTitle(i) { if (AUTO) return; const c = CHAPTERS[i]; titleFade($('fade'), c.name, c.intro, () => {}); }
function startChapter1() {
  closeAll(); setCast(1); setLight('noon'); Y.setNews(false); setPlace('yard'); claims.length = 0; Y.reveal.crow(0); state.x = Y.spots.start[0]; state.z = Y.spots.start[1]; state.yaw = 0; state.pitch = 0; setStage(10); chapterTitle(0);
}
/* Continue (3 December 2026): back to the chapter you were in, at the step you reached, with what you had done there. A chapter's end goes on to the next
   chapter; a timed scene plays again from its start; the last chapter's end starts the game afresh. */
const NEXT_AFTER = { 14: 20, 22: 30, 36: 40, 44: 50, 54: 60 };
const begun = (p) => !!p && !!p.got && Object.keys(p.got).length > 0;
const canResume = (p) => !!p && Number.isFinite(p.stage) && (p.stage !== 10 || begun(p)) && p.stage !== 63 && !!STEPS[p.stage];
function resumeFrom(p) {
  const st = NEXT_AFTER[p.stage] || p.stage, ch = chapterOfStage(st);
  if (ch > 1 && !restDone) return whenRest(() => resumeFrom(p));   /* a later chapter: its people first (the loading below) */
  [null, startChapter1, startChapter2, startChapter3, startChapter4, startChapter5, startChapter6][ch]();
  if (st === CHAPTERS[ch - 1].first && !(st === p.stage && begun(p))) return;
  if (STEPS[st].wait) { if (ch === 3) placeWinnie(); setStage(st); return; }   /* a timed scene: play it again */
  stage = st; STORY.restore(p);
  if (ch === 2) { claims.splice(0, claims.length, ...Object.keys(CLAIMS).filter((id) => p.got && p.got[id]).map((id) => CLAIMS[id])); renderBoard(); }
  if (ch === 3) placeWinnie();
  save();
}
/* Chapter 3 after the run: Winnie is already at Parade, and so are you */
function placeWinnie() { const w = P.winnie3; if (w) { w.x = 29; w.m.position.x = 29; w.running = false; animate(w.m, 'Idle'); } state.x = 25.5; state.z = 0; }
function startChapter2() { whenRest(chapter2Now); }
function chapter2Now() {
  closeAll(); setCast(2); setLight('noon'); setPlace('lane'); resetRipple(); claims.length = 0; renderBoard(); state.x = LANE.spots.start[0]; state.z = LANE.spots.start[1]; state.yaw = -Math.PI / 2; state.pitch = 0; setStage(20); chapterTitle(1);
}
/* who is where in each chapter: place, and (where it differs from CAST) the spot and the way they face. Everyone not listed is out of the scene. */
const ROAD4 = { dell: [6, 4.4], hinds: [-3, -4.4], cecil: [11.5, -4.2], dawn: [19.4, 2.2] };   /* by the kerbs of the wider road (5 December 2026) */
const SPOT6 = { hinds: [[2.4, -2.3], Math.PI * 1.1], dawn: [[2.6, 0.7], -Math.PI * 0.55] };
const CH = { 1: { winnie: 'yard', lyn: 'yard', ivy: 'yard' }, 2: { dell: 'lane', hinds: 'lane', cecil: 'lane', dawn: 'lane', winnie2: 'lane' }, 3: { winnie3: 'parade' }, 4: { dell: 'parade', hinds: 'parade', cecil: 'parade', dawn: 'parade' }, 5: { tiny: 'yard', wint: 'yard', ivy: 'yard', lyn: 'yard' }, 6: { hinds: 'lane', dawn: 'lane' } };
const chapterOfStage = (st) => (st >= 60 ? 6 : st >= 50 ? 5 : st >= 40 ? 4 : st >= 30 ? 3 : st >= 20 ? 2 : 1);
function setCast(ch) {
  for (const p of Object.values(P)) {
    const pl = CH[ch][p.id]; p.place = pl || 'none'; if (!pl) continue;
    const c = CAST[p.id], at = ch === 4 ? ROAD4[p.id] : ch === 6 ? SPOT6[p.id][0] : c.at, face = ch === 4 ? Math.PI * (p.id === 'hinds' ? 0.9 : p.id === 'dawn' ? 1.1 : 0.1) : ch === 6 ? SPOT6[p.id][1] : c.face;
    p.x = at[0]; p.z = at[1]; p.m.position.set(at[0], 0, at[1]); p.m.rotation.y = face || 0;
  }
}
/* put everyone back where the cast list first has them (dev tests use this after trying each chapter) */
function resetCast() { for (const p of Object.values(P)) { const c = CAST[p.id]; p.place = c.place || 'yard'; p.x = c.at[0]; p.z = c.at[1]; p.m.position.set(c.at[0], 0, c.at[1]); p.m.rotation.y = c.face || 0; } }
function startChapter5() { whenRest(chapter5Now); }
function chapter5Now() {
  closeAll(); setCast(5); setLight('morning'); Y.setNews(true); setPlace('yard'); state.x = Y.spots.start[0]; state.z = Y.spots.start[1]; state.yaw = 0; state.pitch = 0; Y.reveal.paper(0); setStage(50); chapterTitle(4);
}
function startChapter6() { whenRest(chapter6Now); }
function chapter6Now() {
  closeAll(); setCast(6); setLight('noon'); Y.setNews(false); setPlace('lane'); state.x = LANE.spots.start[0] + 12; state.z = 0; state.yaw = Math.PI / 2 + 0.2; state.pitch = 0; LANE.reveal.radio(0); resetRipple(); setStage(60); chapterTitle(5);
}
/* a short original reggae-style riff for the shop radio (bass walk and offbeat chops): it is NOT the real song and is not made from it */
function riff(far = false) {
  if (!AU.ctx || !AU.on || AU.ctx.state !== 'running') return; const c = AU.ctx, t0 = c.currentTime + 0.05, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = far ? 520 : 1100; g.gain.value = far ? 0.045 : 0.16; lp.connect(g); g.connect(AU.master || c.destination);   /* through the audio master, so the sound button and the voice ducking reach it (10 December 2026) */
  const note = (f, t, d, type, v) => { const o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.value = f; e.gain.setValueAtTime(0, t0 + t); e.gain.linearRampToValueAtTime(v, t0 + t + 0.02); e.gain.exponentialRampToValueAtTime(0.0001, t0 + t + d); o.connect(e); e.connect(lp); o.start(t0 + t); o.stop(t0 + t + d + 0.05); };
  const bass = [55, 55, 65.41, 73.42, 55, 55, 82.41, 73.42], beat = 0.62;
  bass.forEach((f, i) => { note(f, i * beat, beat * 0.9, 'sine', 0.9); note(f * 2, i * beat, 0.1, 'triangle', 0.25); });
  for (let i = 0; i < 8; i++) for (const f of [220, 261.63, 329.63]) note(f, i * beat + beat * 0.5, 0.14, 'square', 0.07);   /* the offbeat chop */
  for (let i = 0; i < 8; i++) note(i % 2 ? 180 : 90, i * beat, 0.08, 'sine', 0.5);   /* a soft drum */
}
async function skyLook() {
  const L = LOOKS.sky; busy = true;
  await LS.play({ view: L.view, bed: L.bed, reveal: Y.reveal.sky, sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L) });
  await LS.back(); busy = false; setStage(54);
}
function songCard() {
  card('A song is made', ['A musician named Glen Adams heard the story of the coffin and wrote a song. Lee Perry produced it, and The Wailers recorded it at Randy\'s in Kingston in 1970.', 'It is reported to have sold about 15,000 copies in Jamaica.', 'The music you heard is original. It is not the real song.'], [['Go on', () => setStage(62)]]);
}
function chapterEnd5() {
  setTimeout(() => card('Chapter 5 is finished!', ['The paper has its coffin now, and the school says nothing happened.', 'One more chapter to go.'], [['Chapter 6: The Record', startChapter6], ['Read the journal', showJournal], ['Chapters', showChapters], ['Keep looking around', () => {}]]), 1200);
}
function chapterEnd6() {
  setTimeout(() => theEnd(() => card('Mr Brown is finished!', ['Nobody ever found Mr Brown, and nobody has shown there was a coffin.', 'But the story travelled all over Kingston, and it became a song.', 'What do you think the crows wanted?'], [['Read the journal', showJournal], ['Chapters', showChapters], ['Start again', erase]]), { quick: AUTO }), 1200);
}
function startChapter4() { whenRest(chapter4Now); }
function chapter4Now() {
  closeAll(); setCast(4); setPlace('parade'); setDusk(true); showLitter(true); state.x = -8; state.z = 0; state.yaw = -Math.PI / 2; state.pitch = 0; setStage(40); chapterTitle(3);
}
function runSort() {
  keys.clear(); const items = sortItems({ ...WHY, pick: WHY.pick });
  runQuiz({ title: WHY.title, items, sound: uiSound, fast: AUTO }).then(() => {
    card('Why did it spread so fast?', ['Auntie Dell has a Mr Brown at number nine. Cecil, Mr Hinds and Winnie each know one too.', 'A rumour about someone you know travels quickly.', 'This is the game\'s own guess. Nobody has ever shown why this one ran so far.'], [['Go on', () => setStage(42)]]);
  });
}
async function duskLook() {
  const L = LOOKS.dusk; busy = true;
  await LS.play({ view: L.view, bed: L.bed, reveal: PAR.reveal.dusk, sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L) });
  await LS.back(); busy = false; setStage(44);
}
function chapterEnd4() {
  setTimeout(() => card('Chapter 4 is finished!', ['Nobody saw it. Everybody has a story.', 'Now it is morning, and the story is in print.'], [['Chapter 5: The Morning Paper', startChapter5], ['Read the journal', showJournal], ['Chapters', showChapters], ['Keep looking around', () => {}]]), 1200);
}
function startChapter3() { whenRest(chapter3Now); }
function chapter3Now() {
  closeAll(); setCast(3); setLight('noon'); setPlace('parade'); showLitter(false); state.x = PAR.spots.start[0]; state.z = PAR.spots.start[1]; state.yaw = -Math.PI / 2; state.pitch = 0; const w = P.winnie3; if (w) { w.x = CAST.winnie3.at[0]; w.m.position.x = w.x; w.running = false; } setStage(30); chapterTitle(2);
}
function chapterEnd3() {
  setTimeout(() => card('Chapter 3 is finished!', ['The crowd has gone. The road is quiet, and nobody saw a thing.', 'Now you find out what people really saw.'], [['Chapter 4: Nobody Saw It', startChapter4], ['Read the journal', showJournal], ['Chapters', showChapters], ['Keep looking around', () => {}]]), 1200);
}
function chapterEnd2() {
  setTimeout(() => card('Chapter 2 is finished!', ['The word has travelled all down the lane, and it has changed.', 'Now you follow it to Parade.'], [['Chapter 3: The Chase', startChapter3], ['Read the journal', showJournal], ['Chapters', showChapters], ['Keep looking around', () => {}]]), 1200);
}
function chapterEnd() {
  setTimeout(() => card('Chapter 1 is finished!', ['The word is out, and it is already running down the road.', 'Now you help it travel.'], [['Chapter 2: Pass the Word', startChapter2], ['Read the journal', showJournal], ['Chapters', showChapters], ['Keep looking around', () => {}]]), 1200);
}
$('jbtn').onclick = showJournal; $('jchap').onclick = showChapters; $('tchap').onclick = showChapters;
$('reset').onclick = () => card('Start again?', ['This wipes everything, even your journal.'], [['Yes, start again', erase], ['No, keep playing', () => {}]]);
function syncSound() { $('snd').setAttribute('aria-pressed', AU.on); $('snd').setAttribute('aria-label', AU.on ? 'Sound on. Tap to turn off.' : 'Sound off. Tap to turn on.'); $('sndon').hidden = !AU.on; $('sndoff').hidden = AU.on; }
$('snd').onclick = () => { setSound(!AU.on); syncSound(); };
goalSetup({ started: () => state.started && !busy, tap: null });
addExit({ url: '../../../menu/', save, key: SAVE });   /* Exit, right of the Journal button, with an "are you sure" (engine/exit.js) */
addRecap({ restart: erase, items: [{ icon: '📰', label: 'What the record says', page: 'record', img: 'recap/record.jpg' }, { icon: '🐦', label: 'John Crows', page: 'crows', img: 'recap/crows.jpg' }, { icon: '🎵', label: 'The song', page: 'song', img: 'recap/song.jpg' }], open: () => { closeAll(); showJournal(); }, title: 'Mr Brown is finished!' });   /* the shared end screen, as in every game (engine/recap.js): three journal pages, Read your journey, Chapters, Start The Story Over, Exit */

/* ---------- loading ---------- */
const BG_KIDS = ['sel_girl66_crowd', 'sel_boy66_crowd', 'sel_girl66_b_crowd', 'sel_boy66_b_crowd'];   /* the crowd's own children keep Selassie's clothes; only Winnie and the two boys in the school yard wear the school shirt (mb_schoolboy70) */
const CROWD_BASES = ['sel_crowdman66_crowd', 'sel_crowdman66_b_crowd', 'sel_crowdman66_c_crowd', 'sel_crowdman66_d_crowd', 'sel_crowdwoman66_crowd', 'sel_crowdwoman66_b_crowd', 'sel_crowdwoman66_c_crowd', 'sel_crowdwoman66_d_crowd'];   /* eight different people from Selassie's crowd, each with their own clothes */
const BASES = [...new Set([...Object.values(CAST).map((c) => c.base), ...CROWD_BASES, ...BG_KIDS, 'mb_schoolboy70_crowd', 'mb_schoolboy70_b_crowd'])];
/* Before Start only the title's people (the Parade watchers) and chapter 1's (the yard: Winnie, Miss Lyn, Granny Ivy and the children) are loaded: the
   lane's people, the running crowd and the neighbours at their doors come once the title is up (engine/loader.js queued), and a later chapter waits for
   them (whenRest). About half of the 13.5 MB that came before Start (7 December 2026). Dev tests, shots and the autoplayer load everything first, as before. */
const ALL_FIRST = DEV && /[?&](test|shot|auto)\b/.test(location.search);
const FIRST_BASES = ALL_FIRST ? BASES : [...new Set([...['winnie', 'lyn', 'ivy'].map((id) => CAST[id].base), ...BG_SPEC.yard.who.map((w) => w.base), ...BG_SPEC.parade.who.map((w) => w.base)])];
const REST_BASES = BASES.filter((b) => !FIRST_BASES.includes(b));
const byBase = {}, placed = new Set();
let restDone = false, restReady = null;
function placeLoaded() {   /* everyone whose body is here and who is not yet in the scene */
  for (const id of Object.keys(CAST)) if (!placed.has(id) && byBase[CAST[id].base]) { addPerson(id, byBase[CAST[id].base]); placed.add(id); }
  const lifeNow = Object.keys(BG_SPEC).filter((pl) => !LIFE[pl] && BG_SPEC[pl].who.every((w) => byBase[w.base]));
  if (lifeNow.length) makeLife(byBase, lifeNow);
  if (!crowd && [...CROWD_BASES, ...BG_KIDS].every((b) => byBase[b])) { makeCrowd(byBase); makeDoorFolk(byBase); makeTaleBoy(byBase); }
  SH.prepare(scene);   /* every mesh casts and receives, except faces (people never receive, rule 9) */
}
function loadRest() {
  if (!restReady) restReady = Promise.all(REST_BASES.filter((b) => !byBase[b]).map((b) => queued(b, 1).then((g) => { byBase[b] = g; }))).then(() => { placeLoaded(); restDone = true; }, (e) => { restReady = null; throw e; });   /* a failure is forgotten, so Try again loads again (only what is still missing) */
  return restReady;
}
/* run fn now if the later people are here, or once they are (a short "Loading" note meanwhile) */
function whenRest(fn) {
  if (restDone || !REST_BASES.length) { restDone = true; return fn(); }
  toast('Loading', 4000); loadRest().then(fn).catch((e) => { console.error(e); card('This chapter could not load', ['Check your connection and try again.'], [['Try again', () => whenRest(fn)], ['Chapters', showChapters]]); });
}
Promise.all([model('anims'), model('mb_vulture'), model('mb_coffin'), model('mb_radio'), model('mb_bike'), ...FIRST_BASES.map((b) => model(b))]).then(([anims, vult, cof, rad, bik, ...bodies]) => {
  setCrowModel(vult.scene); setPropModels({ coffin: cof.scene, radio: rad.scene, bike: bik.scene });   /* the real vulture, coffin, radio and bicycle (CC BY models, src/props.js) */
  loadClips(anims);
  FIRST_BASES.forEach((b, i) => { byBase[b] = bodies[i]; });
  placeLoaded(); if (!REST_BASES.length) restDone = true;
  if (!/[?&](test|shot|auto)\b/.test(location.search)) { TITLE.on = true; setPlace('parade'); setLight('noon'); PAR.reveal.tale(0.4); }   /* (dev tests, shots and the autoplayer keep the yard) */
  $('bar').style.width = '100%'; $('start').disabled = false; $('start').textContent = canResume(saved) ? 'Continue' : 'Start'; $('loadnote').textContent = ''; $('tchap').hidden = false;
  if (!restDone) loadRest().catch((e) => console.warn('later people', e));   /* the later chapters' people, one or two at a time while the title is up */
  releaseCars();   /* the four real cars come now, while the title is on screen (engine/carmodels.js holdCars): Start did not wait for them */
  if (DEV) { window.__mb = { scene, P, Y, setLight, setDusk, at: (x, z, yaw, pitch = 0) => { state.x = x; state.z = z; state.yaw = yaw; state.pitch = pitch; }, dusk: (k) => PAR.reveal.dusk(k), clothFix: (id, poses, extra = 0.003) => {   /* dev: which skin points poke through a cover in these poses, and the way and amount to push each one in (in the model's own units), for engine/clothfix.js */
      const m = P[id].m, marks = []; auditCloth(id, m, { poses, played: poses.map((q) => q[0]), marks }); const want = {};
      for (const k of marks) if ((k[3] === 'Body' && k[4] === 'Shirt') || (/^(Skirt|Breeches)$/.test(k[3]) && k[4] === 'Belt')) for (const vi of new Set([k[6], k[7], k[8]])) { const key = k[5].name + ':' + vi; want[key] = Math.max(want[key] || 0, k[9] + extra); }
      const out = {}; for (const [key, d] of Object.entries(want)) { const [name, vi] = [key.slice(0, key.lastIndexOf(':')), +key.slice(key.lastIndexOf(':') + 1)];
        let mesh = null; m.traverse((o) => { if (o.isSkinnedMesh && o.name === name) mesh = o; }); const g = mesh.geometry, pa = g.attributes.position, na = g.attributes.normal, rest = g.userData.clRest;
        let f = 1; { const idx = g.index.array; let a = idx[0], b = idx[1]; const da = Math.hypot(pa.getX(a) - pa.getX(b), pa.getY(a) - pa.getY(b), pa.getZ(a) - pa.getZ(b)), dr = Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]); f = dr / da; }
        const nx = na.getX(vi), ny = na.getY(vi), nz = na.getZ(vi), nl = Math.hypot(nx, ny, nz) || 1, k = d / f / nl;
        (out[name] = out[name] || {})[vi] = [+(-nx * k).toFixed(6), +(-ny * k).toFixed(6), +(-nz * k).toFixed(6)]; }
      return out; }, body: (id) => (P[id] || Object.values(LIFE).flatMap((l) => l.people).find((q) => q.id === id)).m, clothHits: (id, poses, where = false) => { const pp = P[id] || Object.values(LIFE).flatMap((l) => l.people).find((q) => q.id === id), m = pp.m; m.visible = true; const marks = []; const r = auditCloth(id, m, { poses, played: poses.map((q) => q[0]), marks, where }); return { lines: r.lines, marks: marks.map((k) => [k[0], k[1], k[2], k[3], k[4], k[5].name, k[6], k[7], k[8], k[9]]) }; }, renderInfo: () => ({ ...renderer.info.render, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }), state, STORY, P, PAR, Y, scene, renderer, camera, THREE, LIFE, mixers, strideOf, groundFeet, auditWalk, startTalk: (id) => startTalk(P[id]), crowdInfo: () => ({ n: (crowd || []).length, vis: PAR.crowdRoot.visible, p: (crowd || []).slice(0, 4).map((m) => [m.position.x.toFixed(1), m.position.z.toFixed(1), m.visible, m.scale.x.toFixed(2), m.children.length]) }), setStage, setPlace, startChapter2, startChapter3, startChapter4, startChapter5, startChapter6, get stage() { return stage; }, guide, S, autoplay, surgeAt, crowd: () => crowd, LS, LANE, doorFolk: () => doorFolk }; devTests(); if (AUTO) runAuto(); if (new URLSearchParams(location.search).has('review')) reviewHooks(); }
});
/* leave the title for play: from Start, Continue or a chapter picked on the title screen */
function begin() { if (state.started) return; if (TITLE.on) { TITLE.on = false; PAR.reveal.tale(0); } audioInit(); $('title').hidden = true; $('hud').hidden = false; state.started = true; syncSound(); startHint(); showCount(S.seen); canvas.focus(); }
$('start').onclick = () => { const p = canResume(saved) ? saved : null; begin(); if (p) resumeFrom(p); else startChapter1(); };

/* ---------- dev builds only: the autoplayer, a scripted playthrough (docs/TESTING.md, section 3). ?auto=N plays from chapter N, &one stops after it.
   It clicks through cards, dialogue and the sort, stands at each need and does it (a talk, a look, the walk to Parade), logs every stage and any
   error, and writes STALL if nothing changes for 20 seconds. The looks are skipped (quick), as every game's autoplayer does. ---------- */
async function autoplay({ first = 1, one = false, log = [] } = {}) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), vis = (id) => { const e = $(id); return !!e && !e.hidden; };
  const errs = []; addEventListener('error', (e) => errs.push(String(e.message))); addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
  $('start').click(); await sleep(300);
  if (first > 1) { closeAll(); [null, null, startChapter2, startChapter3, startChapter4, startChapter5, startChapter6][first](); }
  let last = -1, still = 0, ch = first;
  for (;;) {
    await sleep(120);
    if (errs.length) { log.push(...errs.map((e) => 'ERROR ' + e)); errs.length = 0; }
    if (stage !== last) { log.push(`stage ${stage} (${place}): ${$('goal').textContent.trim()}`); last = stage; still = 0; } else if ((still += 120) > 20000) { log.push('STALL at stage ' + stage); return { ok: false, why: 'stall at stage ' + stage, stalls: ['stage ' + stage] }; }
    const qn = $('quiznext'), qp = $('quizpanel');
    if (qp && !qp.hidden) { const b = [...document.querySelectorAll('#quizopts button:not(:disabled)')][0]; if (b) b.click(); else if (qn && !qn.hidden) qn.click(); still = 0; continue; }
    if (vis('card')) {
      const t = $('ctitle').textContent, b = $('cbtns').querySelector('button'); log.push('card: ' + t);
      if (/^Mr Brown is finished/.test(t)) return { ok: true };
      if (/is finished!$/.test(t)) { if (one) return { ok: true }; ch++; }
      b.click(); still = 0; continue;
    }
    if (vis('dialogue')) { $('next').click(); continue; }
    if (busy || LS.on || talking) continue;
    const pk = STORY.pick(); if (!pk) continue;
    if (P[pk.id]) { const p = P[pk.id]; state.x = p.x + 1.2; state.z = p.z; startTalk(p); }
    else if (ACTS[pk.id]) { [state.x, state.z] = ACTS[pk.id].at; lookAt(pk.id); }
    else if (pk.id === 'parade') { state.x = 27; state.z = 0; }
  }
}
/* dev builds only, ?review=1: the shared review hooks for tools/review/story-shots.mjs (chapters, openChapter, step, next, busy, chapterDone, flicker),
   in real time (docs/TESTING.md, section 7). next() does what the autoplayer does at each need, but the looks play in full: you stand in front of the
   person (the shared standSpot rule) facing them, or at the look's spot; the tool clicks the cards, the dialogue and the quiz itself. */
function reviewHooks() {
  const starts = [startChapter1, startChapter2, startChapter3, startChapter4, startChapter5, startChapter6], last = CHAPTERS.length - 1;
  let ended = false;
  const face = (x, z) => { state.yaw = Math.atan2(-(x - state.x), -(z - state.z)); state.pitch = 0; };
  window.__adapter = {
    flicker: (o) => flickerProbe(undefined, o),   /* surfaces that flicker in the view now (engine/flicker.js), for story-shots.mjs --flicker */
    chapters: () => CHAPTERS.map((c) => ({ name: c.name, first: c.first })),
    openChapter: (i) => { ended = false; begin(); closeAll(); starts[i](); },
    /* the last chapter ends on the "Mr Brown is finished" card; the others when the next chapter's first step is reached */
    chapterDone: (i) => { if (i === last && !$('card').hidden && /^Mr Brown is finished/.test($('ctitle').textContent)) ended = true; return i === last ? ended : stage >= CHAPTERS[i + 1].first; },
    step: () => stage,
    busy: () => !!(busy || LS.on || screenBusy()),
    next: () => {
      if (busy || LS.on || talking) return '';
      const pk = STORY.pick(); if (!pk) return '';
      if (P[pk.id]) { const p = P[pk.id], at = standSpot({ x: p.x, z: p.z, ry: p.m.rotation.y }, () => false) || [p.x + 1.2, p.z]; [state.x, state.z] = at; face(p.x, p.z); startTalk(p); return 'talk ' + pk.id; }
      if (ACTS[pk.id]) { [state.x, state.z] = ACTS[pk.id].at; const v = LOOKS[pk.id] && LOOKS[pk.id].view; if (v) face(v.look[0], v.look[2]); lookAt(pk.id); return 'look ' + pk.id; }   /* face the thing, as a player who walked up to it does, so the glide does not start on a wall */
      if (pk.id === 'parade') { state.x = 27; state.z = 0; return 'walk to Parade'; }
      return '';
    },
  };
}
async function runAuto() {
  const q = new URLSearchParams(location.search), log = [], t0 = performance.now();
  const r = await autoplay({ first: Math.max(1, Math.min(6, Number(q.get('auto')) || 1)), one: q.has('one'), log });
  log.push(`AUTO ${r.ok ? 'END' : 'FAILED: ' + r.why} at stage ${stage} after ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  const el = $('autolog'); el.hidden = false; el.textContent = log.join('\n'); document.title = r.ok ? 'AUTO END' : 'AUTO STALL';
}

/* ---------- dev builds only: the automatic checks (CLAUDE.md rule 8; docs/TESTING.md, section 5). ?test=audit, ?test=flow. Each prints its lines in #autolog and its count in the title. ---------- */
async function devTests() {
  const test = new URLSearchParams(location.search).get('test'); if (!test) return;
  const out = []; let n = 0; const all = test === 'all';
  const W = innerWidth, Hh = innerHeight;
  if (test === 'audit' || all) {   /* every chapter's place with that chapter's people standing where they stand in it */
    const pp = (p) => ({ id: p.id, x: p.x, z: p.z, m: p.m, anim: 'Idle', ground: 0, h: 1.75 * p.scale, r: p.scale < 0.9 ? 0.2 : 0.25 });
    const PL = { yard: { g: Y.group, walls: Y.WALLS, b: { x0: -34, x1: 34, z0: -30, z1: 32 }, start: Y.spots.start, acts: [{ label: 'crow look', x: 5.5, z: 9.2, r: 3.4 }, { label: 'paper look', x: -0.6, z: 3.4, r: 3.2 }] }, lane: { g: LANE.group, walls: LANE.WALLS, b: { x0: -22, x1: 22, z0: -3.5, z1: 3.5 }, start: LANE.spots.start, acts: [{ label: 'radio look', x: -0.4, z: -0.2, r: 3.4 }] }, parade: { g: PAR.group, walls: PAR.WALLS, b: { x0: -40, x1: 42, z0: -4, z1: 4 }, start: PAR.spots.start, acts: [{ label: 'shoe look', x: 21.6, z: 1.5, r: 3.4 }, { label: 'tracks look', x: 10, z: 1.6, r: 3.4 }] } };
    const PLACE_OF = { 1: 'yard', 2: 'lane', 3: 'parade', 4: 'parade', 5: 'yard', 6: 'lane' };
    for (const ch of [1, 2, 3, 4, 5, 6]) {
      setCast(ch); Y.setNews(ch === 5); const name = PLACE_OF[ch], sp = PL[name]; setPlace(name);
      const people = Object.values(P).filter((p) => p.place === name).map(pp);
      const r = auditPlace({ passage: false, props: false, id: name, snap: snapMeshes(sp.g, { shown: true }), npcs: people, people, walls: sp.walls, groundAt: () => 0, bounds: sp.b, start: { x: sp.start[0], z: sp.start[1] }, actions: [...sp.acts, ...people.map((p) => ({ label: 'talk ' + p.id, x: p.x, z: p.z, r: 2.6 }))] });
      /* no two people with one face or one outfit side by side (docs/PEOPLE.md 5b): the story people and the place's background people, each over where it goes */
      const W = Object.fromEntries(BG_SPEC[name].who.map((w) => [w.id, w]));
      const faces = faceCheck([...Object.values(P).filter((p) => p.place === name && p.m.visible).map((p) => ({ id: p.id, face: CAST[p.id].base, x: p.m.position.x, z: p.m.position.z, m: p.m, story: true, who: CAST[p.id].who })),
        ...(LIFE[name] ? LIFE[name].people : []).filter((q) => W[q.id]).map((q) => ({ id: q.id, face: W[q.id].base, x: W[q.id].at[0], z: W[q.id].at[1], m: q.m, life: W[q.id].spec }))]);
      /* the running crowd of the surge: each runner wears its own cloth tint, so only two runners in one body AND one tint (the same outfit) are reported */
      if (name === 'parade' && crowd) faces.push(...faceCheck(crowd.map((m, i) => { const rn = m.userData.run; return { id: 'runner ' + i, face: m.userData.base || String(i), x: rn.x0, z: rn.z0, path: [[rn.x0, rn.z0], [rn.x0 - rn.dist, rn.z0]], m }; })).filter((l) => l.startsWith('lookalike')));
      const errs = [...r.floating, ...r.inside, ...r.stuck, ...faces]; n += errs.length; out.push('AUDIT chapter ' + ch + ' (' + name + ') ' + errs.length, ...errs);
    }
    resetCast(); Y.setNews(false); setPlace('yard');
  }
  if (test === 'flow' || all) {
    const r = flowTest(STORY, { place: (st) => { setCast(chapterOfStage(st)); setPlace(st >= 60 ? 'lane' : st >= 50 ? 'yard' : st >= 30 ? 'parade' : st >= 20 ? 'lane' : 'yard'); }, start: (st) => (st >= 60 ? [LANE.spots.start[0] + 12, 0] : st >= 50 ? Y.spots.start : st >= 40 ? [-8, 0] : st >= 30 ? PAR.spots.start : st >= 20 ? LANE.spots.start : Y.spots.start) }); resetCast(); setPlace('yard'); const c = r.issues ? r.issues.length : 0; n += c; out.push('FLOW ' + c);
  }
  if (test === 'resume' || all) {   /* every step saved and reloaded: the right chapter, place and step, and the goal shown (docs/STANDARD.md, ?test=resume) */
    const bad = [], PL = (st) => (st >= 60 ? 'lane' : st >= 50 ? 'yard' : st >= 30 ? 'parade' : st >= 20 ? 'lane' : 'yard'); state.started = true;
    for (const k of Object.keys(STEPS).map(Number).sort((a, b) => a - b)) {
      if (STEPS[k].wait && !NEXT_AFTER[k]) continue;   /* a timed scene replays itself on Continue; the autoplayer covers it */
      const need = Object.values(STEPS[k].needs || {}).flat()[0], got = need ? { [typeof need === 'string' ? need : need.id]: 1 } : {};
      resumeFrom({ stage: k, got, met: [] }); const want = NEXT_AFTER[k] || k;
      if (stage !== want) bad.push(`saved at ${k}: came back at stage ${stage}, not ${want}`);
      if (place !== PL(want)) bad.push(`saved at ${k}: came back in ${place}, not ${PL(want)}`);
      if (!$('goal').textContent.trim()) bad.push(`saved at ${k}: no goal shown`);
      closeAll();
    }
    state.started = false; n += bad.length; out.push('RESUME ' + bad.length, ...bad); resetCast(); setPlace('yard');
  }
  /* held items: this chapter has nothing to carry, so there is nothing to check yet */
  if (test === 'held' || all) out.push('HELD 0 (nothing is carried in Chapter 1)');
  if (test === 'cloth' || all) {   /* an under layer showing through its cover, jagged edges, fingers in the body: each person in the poses they play (engine/audit.js auditCloth) */
    let bad = 0, pts = 0; const lines = []; for (const p of Object.values(P)) p.m.visible = true;   /* a hidden body is skipped by the audit, so show everyone for this run */
    for (const p of [...Object.values(P), ...Object.values(LIFE).flatMap((l) => l.people)]) {
      const male = (CAST[p.id] ? CAST[p.id].sex : p.sex) === 'm', poses = [['Idle', 0.3], ['Walk', 0.25], ['Walk', 0.75], [male ? 'TalkM1' : 'Talk1', 0.4]];
      const r = auditCloth(p.id, p.m, { poses, played: poses.map((q) => q[0]) }); bad += r.lines.length; pts += r.points; lines.push(p.id + ': ' + r.lines.length + ' faults, ' + r.points + ' points, worst ' + r.worst.toFixed(1) + ' mm', ...r.lines.map((l) => '  ' + l));
    }
    n += bad; out.push('CLOTH ' + bad + ' (' + pts + ' points)', ...lines);
  }
  if (test === 'walkers' || all) {   /* every full body walks whole loops at the speed the game moves it: feet must not slide, sink or float (engine/audit.js auditWalk). The light crowd copies are left out: their shoes are not a separate material, so the audit cannot measure them. */
    let bad = 0; const lines = [];
    for (const p of Object.values(P)) {
      const run = p.id === 'winnie3', was = p.m.visible; p.m.visible = true; animate(p.m, run ? 'RunSprint' : 'Walk');
      const sp = run ? WINNIE_RUN : p.scale < 0.9 ? 1.0 : 1.3, r = auditWalk(p.id, p.m, sp); bad += r.lines.length;   /* a child walks slower than an adult */
      lines.push(p.id + (run ? ' (running at ' + WINNIE_RUN + ' m/s)' : '') + ': stride ' + r.stride.toFixed(2) + ' m, slide ' + r.slide.toFixed(1) + ' cm, sink ' + r.sink.toFixed(1) + ' cm, float ' + r.float.toFixed(1) + ' cm', ...r.lines.map((l) => '  ' + l));
      animate(p.m, 'Idle'); p.m.visible = was;
    }
    if (crowd && crowd.length) {   /* the running crowd of the surge film: each runner's ground speed (from where surgeAt puts them) against what the legs keep time with; the crowd once ran 26 to 37 m a second on legs matching 4 */
      const dk = 0.02, dtk = dk * LOOKS.surge.act; surgeAt(0.2); const p0 = crowd.map((m) => m.position.x); surgeAt(0.2 + dk); const p1 = crowd.map((m) => m.position.x); let worst = 0;
      crowd.forEach((m, i) => { const ac = m.userData.anim, act = ac && ac.cur; if (!act) return; const v = Math.abs(p1[i] - p0[i]) / dtk, sd = strideOf(m, act.getClip()), legs = sd * act.timeScale / act.getClip().duration; if (m.userData.run.role !== 'trip' && Math.abs(v - legs) > 0.1 + legs * 0.12) { bad++; lines.push('  crowd runner ' + i + ' moves ' + v.toFixed(1) + ' m/s on legs that keep time with ' + legs.toFixed(1)); } worst = Math.max(worst, Math.abs(v - legs)); });
      lines.push('crowd (' + crowd.length + ' runners): worst gap between ground speed and legs ' + worst.toFixed(2) + ' m/s'); surgeAt(0);
    }
    n += bad; out.push('WALKERS ' + bad, ...lines);
  }
  if (test === 'ambient' || all) {   /* every place's background people (the yard's children, the lane's neighbours, the parade's watchers) run for a minute: nobody inside a solid or each other, nobody whose feet slide (speed against the clip's pace), nobody frozen (engine/ambient.js ambientTest). Expect AMBIENT 0. */
    let bad = 0; const lines = [];
    for (const pl of Object.keys(LIFE)) { setPlace(pl); const L = LIFE[pl], txt = ambientTest(L.life, { seconds: 60, story: () => Object.values(P).filter((p) => p.place === pl && p.m.visible), place: pl === 'yard' ? Y.group : pl === 'lane' ? LANE.group : PAR.group, view: () => ({ x: state.x, z: state.z, yaw: state.yaw }) }), c = +txt.split('\n')[0].split(' ')[1]; bad += c; lines.push(pl + ': ' + txt.split('\n').filter((l, i) => i === 0 || (l)).join('\n  ')); }
    n += bad; out.push('AMBIENT ' + bad, ...lines);
  }
  if (test === 'skin' || all) {   /* how dark each face really looks in this game's light, from four headings (engine/skinprobe.js); target in docs/PIPELINE.md, "Skin" */
    for (const p of Object.values(P)) { const x = p.m.position.x, z = p.m.position.z; p.m.position.set(4000, 0, 4000); scene.add(p.m); p.m.visible = true; if (p.m.userData.anim) p.m.userData.anim.mx.update(0.3); const r = skinProbe(renderer, scene, p.m); p.m.position.set(x, 0, z); out.push('SKIN ' + p.id + ' (' + CAST[p.id].base + '): mean ' + r.rgb.join(',') + '  darkest ' + r.lo.join(',') + '  lightest ' + r.hi.join(',')); }
  }
  if (test === 'layout' || all) {   /* open each UI state and check no two visible things overlap, nothing is cut off or off the screen (docs/TESTING.md). Run at 390x800, 667x375, 800x500 and 1280x720. */
    const st = document.createElement('style'); st.textContent = '*{transition:none!important;animation:none!important}'; document.head.appendChild(st);
    $('title').hidden = true; $('hud').hidden = false; state.started = true;
    const IDS = ['goal', 'topr', 'talk', 'act', 'hint', 'toast', 'sub', 'dialogue', 'cinner', 'place', 'rboard'];
    const rect = (id) => { const e = id === 'cinner' ? document.querySelector('#card .cardin') : $(id); if (!e || e.hidden) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || +cs.opacity < 0.05 || cs.visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? { id, r, e } : null; };
    const found = [];
    const check = (name) => { const L = IDS.map(rect).filter(Boolean);
      for (const a of L) { if (a.r.left < -1 || a.r.top < -1 || a.r.right > W + 1 || a.r.bottom > Hh + 1) found.push(`${W}x${Hh} ${name}: ${a.id} is off the screen`); if (a.e.scrollWidth > a.e.clientWidth + 2 && getComputedStyle(a.e).overflow !== 'visible' && a.id !== 'dialogue') found.push(`${W}x${Hh} ${name}: ${a.id} text is cut off`); }
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].r, b = L[j].r, ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 4 && oy > 4) found.push(`${W}x${Hh} ${name}: ${L[i].id} overlaps ${L[j].id} by ${ox | 0}x${oy | 0}`); } };
    const reset = () => { closeAll(); for (const id of ['talk', 'act', 'toast', 'rboard']) $(id).hidden = true; $('hint').hidden = true; cineBars(false); document.body.classList.remove('subbing', 'talking'); $('sub').classList.add('dim'); $('sub').textContent = ''; };
    const settle = () => new Promise((r) => setTimeout(r, 600));
    reset(); setGoal('Talk to Winnie, Miss Lyn and Granny Ivy: 1 of 3.'); showHint(); toast('New journal page: The Three-Foot Horse'); $('act').hidden = false; $('act').textContent = LOOKS.crow.label; await settle(); check('play: goal, hint, toast, look button');
    reset(); setPlace('lane'); claims.splice(0, claims.length, ...Object.values(CLAIMS).slice(0, 4)); renderBoard(); setGoal('Tell five people the word: 4 of 5.'); showHint(); toast('New journal page: How the story changed'); await settle(); check('lane: board, goal, hint, toast'); claims.length = 0; setPlace('yard');
    reset(); $('talk').hidden = false; $('talk').textContent = 'Talk to Granny Ivy'; setGoal('Talk to Winnie, Miss Lyn and Granny Ivy: 2 of 3.'); showHint(); await settle(); check('play: talk button and hint');
    reset(); dialogue('Granny Ivy', [{ who: 'Granny Ivy', text: 'True is for the newspaper. Stories are for the night.', mood: 'explain' }], () => {}, () => {}); await settle(); check('dialogue');
    reset(); cineBars(true); $('sub').textContent = 'The school bell rings. Every head turns to the road.'; $('sub').classList.remove('dim'); await settle(); await new Promise((r) => setTimeout(r, 1100)); check('look inside the bars');
    reset(); card('Chapter 1 is finished!', ['This is the first part of Mr Brown.', 'The next chapters are still being made.'], [['Read the journal', () => {}], ['Chapters', () => {}], ['Keep looking around', () => {}]]); await settle(); check('card');
    const covered = (name, panel, ids) => { for (const id of ids) { const e = $(id), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!t || !$(panel).contains(t)) found.push(`${W}x${Hh} ${name}: ${id} is covered by ${t ? (t.id || t.className || t.tagName) : 'nothing'}`); } };
    reset(); setGoal('Talk to Winnie, Miss Lyn and Granny Ivy.'); await settle();
    showChapters(); await settle(); covered('chapters panel in play', 'chapters', ['chtitle', 'chclose']); closeAll();
    showJournal(); await settle(); covered('journal panel in play', 'journal', ['jtitle', 'jclose']); closeAll();
    $('chcred').onclick && showChapters(); $('chcred').click(); await settle(); covered('credits panel in play', 'credits', ['crtitle', 'crclose']); closeAll();
    n += found.length; out.push('LAYOUT ' + W + 'x' + Hh + ' ' + found.length, ...found);
  }
  const el = $('autolog'); el.hidden = false; el.textContent = (el.textContent ? el.textContent + '\n' : '') + out.join('\n'); document.title = test.toUpperCase() + ' ' + n;
}

/* ---------- sound with a place (engine/audio.js beds and one-shots, rule: every place has sound under it) ---------- */
/* each place and hour has its own steady bed (wind, traffic, crowd, crickets) and now and then a far-off sound: birds by day, a dog or a car or a horn, crickets at dusk */
const BEDS_BY = { yard: { wind: 0.14, traffic: 0.08 }, lane: { wind: 0.1, traffic: 0.07, crowd: 0.04 }, parade: { traffic: 0.2, crowd: 0.1, wind: 0.06 } };
let nextSound = 4, bedT = 0;
function ambientSound(now, dt) {
  bedT -= dt; if (bedT <= 0) { bedT = 0.6; const b = { ...BEDS_BY[place] }; if (lightMode === 'dusk') { b.cricket = 0.3; b.traffic = (b.traffic || 0) * 0.5; } if (surging) b.crowd = 0.4; mixBeds(b, { tc: 0.6 });
    bedLoop('kids', 'children_play', place === 'yard' && lightMode !== 'dusk' && !LS.on ? 0.1 : 0, 0.8);   /* children at play across the school yard by day, low (kit: Gold Tape, CC0) */
    bedLoop('wheels', 'cart_wheels', taleRolling ? 0.45 : 0, 0.3); }   /* the coffin's three wheels on the road, only while it rolls in the tale */
  if (now < nextSound || !state.started || !AU.ctx || !AU.on || AU.ctx.state !== 'running') return; nextSound = now + 5 + Math.random() * 9;   /* only when sound is on and running */
  const r = Math.random();
  if (lightMode === 'dusk' && place !== 'yard' && r < 0.3) { sfx('radio_static', { far: 0.9, vol: 0.25 }); riff(true); }   /* a shop radio, far off along the road, low and muffled, a crackle as it comes on */
  else if (lightMode !== 'dusk' && r < 0.45) chirp(); else if ((place === 'lane' || place === 'parade') && r < 0.6) dogFar(); else if (place === 'parade' && r < 0.75) carFar(); else if (r < 0.85) hornFar();
}
const FLOOR = { yard: 'dirt', lane: 'stone', parade: 'stone' };   /* the school yard is earth, the lane and Parade are road */
let surging = false;   /* true while the Surge look plays: the crowd bed swells */
let taleRolling = false;   /* true while the coffin rolls in the crowd's tale: its wheels sound */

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
      // Winnie leads east. Ease off as we catch him, leaving side steps and retreat free.
      let vx = (fx * f - fz * r) / Math.max(1, len) * sp;
      if (stage === 30 && P.winnie3 && vx > 0) {
        const gap = P.winnie3.x - state.x;
        vx = Math.min(vx, Math.max(0, WINNIE_RUN + (gap - 4) * 0.8));
      }
      [state.x, state.z] = clampPos(state.x + vx * dt, state.z + (fz * f + fx * r) / Math.max(1, len) * sp * dt);
      stepT -= dt * sp; if (stepT <= 0) { stepT = 1.4; stepSound(groundStep(FLOOR[place] || 'sand', state.x, state.z)); }
    }
  }
  /* the nearest person you can talk to (the talk bubble with their name shows over them: src/ui.js) */
  nearP = null; let nd = 2.6;
  if (quiet) for (const p of Object.values(P)) { if (!p.m.visible) continue; const d = Math.hypot(state.x - p.x, state.z - p.z); if (d < nd) { nd = d; nearP = p; } }
  /* people turn to face the player when near or talking, and are grounded; their clips advance */
  for (const p of Object.values(P)) {
    const want = Math.atan2(state.x - p.x, state.z - p.z);
    if (turnRoad) p.m.rotation.y += angleDiff(p.m.rotation.y, 0) * Math.min(1, dt * 2.2);
    else if (!p.pose && !(DEV && window.__noTurn) && (nearP === p || talking === p)) p.m.rotation.y += angleDiff(p.m.rotation.y, want) * Math.min(1, dt * 5);
    groundFeet(p.m); if (p.m.userData.anim) p.m.userData.anim.tick(dt);
  }
  if (LIFE[place]) { const story = Object.values(P).filter((p) => p.place === place && p.m.visible); LIFE[place].life.tick(dt, { px: state.x, pz: state.z, story, talking: talking || null, view: { x: state.x, z: state.z, yaw: state.yaw } }); for (const n of LIFE[place].people) { n.m.position.y = 0; } }   /* the background people of this place live, the others rest */
  for (const mx of mixers) mx.update(dt);
  for (const p of Object.values(P)) if (p.reach) p.reach();   /* a held thing, after every clip has set the bones */
  if (place === 'yard') flagWave(t / 1000);   /* the flag stirs in the breeze */
  if (place === 'lane' && LANE.dog.userData.tick) LANE.dog.userData.tick(t / 1000, dt);
  if (place === 'parade' && PAR.dog.userData.tick) PAR.dog.userData.tick(t / 1000, dt);   /* the street dog wanders the west end of the road */   /* the yard dog wanders the east end of the lane */
  const sh = talking ? speakerHead(talking.m) : null, camY = TC.eye(1.6, sh, dt);
  if (talking) TC.step(state, { x: state.x, y: camY, z: state.z }, sh, dt);
  MARKS.tick(t / 1000, { people: Object.values(P), show: quiet, marked: (n) => STORY.marked(n.id), near: nearP, px: state.x, pz: state.z });
  const actId = quiet ? Object.keys(ACTS).find((id) => ACTS[id].place === place && STORY.needs(id) && Math.hypot(state.x - ACTS[id].at[0], state.z - ACTS[id].at[1]) < ACTS[id].r) : null; $('act').hidden = !actId; if (actId) $('act').textContent = LOOKS[actId].label;
  autoLook(state, camera, scene, $('act'), actId && (LOOKS[actId] || { ...ACTS[actId], manual: true }), actId, actId && ACTS[actId].at);
  /* Chapter 3: Winnie runs ahead along the road, staying about nine metres in front of you, and waits at Parade; arriving there is the goal */
  if (stage === 30 && P.winnie3) { const w = P.winnie3, tx = Math.min(state.x + 9, 29), run = w.x < tx - 0.2; if (run) w.x += WINNIE_RUN * dt; w.m.position.x = w.x; if (run !== w.running) { w.running = run; animate(w.m, run ? 'RunSprint' : 'Idle'); if (run && w.m.userData.anim && w.m.userData.anim.pace) w.m.userData.anim.pace(WINNIE_RUN); }   /* the run clip is paced to the speed he moves, so his feet do not slide (engine/anim.js pace) */ if (STORY.needs('parade') && Math.hypot(state.x - 27, state.z) < 3) STORY.done('parade'); }
  /* Chapter 4: the four people on the quiet road at dusk do not stand like posts: now and then each shifts a foot or turns the head (a short clip, then back to the idle), never while you talk to them */
  if (stage >= 40 && stage < 50 && quiet) for (const p of Object.values(P)) { if (p.place !== place || !p.m.visible || !p.m.userData.anim || !TALKS4[p.id] || (talking && talking.id === p.id)) continue;
    p.fidgetAt = p.fidgetAt || t / 1000 + 2 + Math.random() * 5; if (t / 1000 < p.fidgetAt) continue; p.fidgetAt = t / 1000 + 6 + Math.random() * 8; const c = ['WeightShift', 'HeadTurn', 'WeightShift', 'Nod'][Math.floor(Math.random() * 4)]; p.m.userData.anim.play(c, true); }
  hintTick(quiet); ambientSound(t / 1000, dt);
  /* the gold arrow on the ground, 2.5 s after a new goal, pointing at what the step still needs */
  const a = STORY.tick(t, quiet);
  if (a.show) guide.point(t, { x: state.x, z: state.z, tx: a.x, tz: a.z, final: a.final }); else guide.hide(t);
  if (LS.tick(dt)) { SH.follow(camera); if (FAST) renderer.render(scene, camera); else renderFramed(renderer, scene, camera, true); return; }   /* a look drives the camera */
  if (TITLE.on && state.started) { TITLE.on = false; PAR.reveal.tale(0); }
  if (TITLE.on) {   /* the title's view: the coffin rocks a little and the camera drifts slowly */
    const ts = t / 1000; PAR.reveal.tale(0.4 + 0.035 * Math.sin(ts * 0.45));
    camera.position.set(TITLE.p[0] + Math.sin(ts * 0.11) * 0.45, TITLE.p[1], TITLE.p[2]); camera.lookAt(TITLE.look[0] + Math.sin(ts * 0.11) * 0.2, TITLE.look[1], TITLE.look[2]);
  } else { camera.position.set(state.x, camY, state.z); camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ'); }
  SH.follow(camera); if (FAST) renderer.render(scene, camera); else renderFramed(renderer, scene, camera, false);   /* the shared graded picture (engine/look.js) through the shared frame draw */
}
requestAnimationFrame(frame);
hudTidy();   /* the toast keeps clear of the action button and wraps its words (engine/hud.js) */
