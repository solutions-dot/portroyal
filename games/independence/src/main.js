import { dressHistoricalChild } from '../../../engine/child-looks.js';
import { theEnd } from '../../../engine/the-end.js';   /* the last moment held, then "The End", then the card */
import { grassOnGround, LAWN, groundStep } from '../../../engine/grass.js';
import { sceneWarning } from '../../../engine/scene-warning.js';   /* every film starts through the shared scene card (off: it plays at once) */
import { autoLook } from "../../../engine/auto-look.js";
import '../../../engine/textfit.js';   // first: every sign's words fit their board (engine/textfit.js)
import { releaseOnBlur, useInteractionKey } from '../../../engine/input.js';
import { hudTidy } from '../../../engine/hud.js';
import { titleFade, afterTitle } from '../../../engine/chapter-end.js';
import { screenBusy } from '../../../engine/story-next.js';
import { flickerProbe } from '../../../engine/flicker.js';
import { standSpot } from '../../../engine/placement.js';
/* games/independence/src/main.js: Independence, 1962. First playable build: chapters 1 to 3 in one Kingston lane (July 1962).
   Script and rules: docs/games/independence.md, docs/games/independence/script.md. The page, panels and many patterns are the shared ones every game uses
   (site/index.html and src/ui.js, copied from Mr Brown, 1970: the goal, hint, toasts, talk bubble, dialogue, cards, Journal, Chapters, credits).
   Chapters 4 to 8 (the boxing night in the yard, the stadium, midnight, Monday morning at school, seven years, 2027) were added on 9 December 2026: the stadium and the
   schools are built the first time the story goes there (src/stadium.js, src/school.js), and the bodies and clips only these chapters need load in a quiet moment
   (engine/loader.js queued, engine/laterclips.js). STILL TO DO (docs/games/independence.md, "Build status"): voices, the island map of the bells, the audits of
   CLAUDE.md rule 8 other than ?test=audit and ?test=flow. */
import * as THREE from 'three';
import { treeBox } from '../../../engine/flora.js';
import { mixers, loadClips, animate, groundFeet } from '../../../engine/anim.js';
import { soundPref, setSound, audioInit, stepSound, uiSound, mixBeds, bedLoop, chirp, dogFar, hornFar, AU } from '../../../engine/audio.js';
import { model, onLoadFail, queued } from '../../../engine/loader.js';
import { laterClips } from '../../../engine/laterclips.js';   /* the clips only chapters 4 to 8 play (engine/laterclips.js) */
import { registerActivities, openActivities, hasActivities } from '../../../engine/activities.js';   /* the optional quizzes, off the story (owner, 5 December 2026) */
import { createDialogueCast } from '../../../engine/gesture.js';
import { holdCars, releaseCars } from '../../../engine/carmodels.js';
import { createStory, createCarry } from '../../../engine/story.js';
import { createGuide } from '../../../engine/guide.js';
import { walkRoute } from '../../../engine/placement.js';
import { createTalkCam, speakerHead, angleDiff, easeAngle } from '../../../engine/talk-cam.js';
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
import { createAmbient } from '../../../engine/ambient.js';
import { hillRange } from '../../../engine/hills.js';
import { snapMeshes, auditPlace, hiddenWith, hatIssue } from '../../../engine/audit.js';
import { faceCheck } from '../../../engine/faces.js';
import { flowTest } from '../../../engine/story.js';
import { $, SV, dialogue, card, journal, chapters, closeAll, toast, showCount, newPage, goalSetup, setGoal, showHint, startHint, hintTick, createMarks, openPanel } from './ui.js';
import { jamaicaFlag } from './details.js';
import { buildTown } from './town.js';
import { buildStreet } from './street.js';
import { filmFolk, sheetUp, handOn, jcfBand, MEMORY_1938, BELLS_1961, SCHOOL_2027 } from './filmfolk.js';
import { buildYard } from './yard.js';
import { buildStadium } from './stadium.js';
import { buildSchool } from './school.js';
import { playAnthem, playBand, playSong, stopAnthem, preloadAnthem, VERSE2, LENGTH } from './anthem.js';
import { setPropModels } from '../../../engine/prop-models.js';
import { clone as cloneBody } from 'three/addons/utils/SkeletonUtils.js';
import { CAST, HOPES, TALKS1, TALKS2, TALKS3, TALKS4, TALKS6, TALKS7, TALKS8, TALKS8b, FLAVOUR, FLAVOUR7, STEPS, NAMES, LOOKS, JOURNAL, CHAPTERS, GAME, QUIZZES, chapterOf } from './content.js';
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
let saved = null; try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && d.prog && Number.isFinite(d.prog.stage) && !freshStart(d)) saved = d.prog; }   /* freshStart: left from the end screen, so the story starts again; the journal and the chapters stay (engine/exit.js) */  catch (e) { /* no storage: play on */ }   /* where the story was left: the chapter and the step in it, so Start becomes Continue */
let progress = () => null;   /* set once the story exists */
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify({ journal: S.journal, prog: progress(), board, best: bestNow() })); } catch (e) { /* ignore */ } };
function unlock(id) { if (!id || S.journal.includes(id)) return; S.journal.push(id); S.seen++; showCount(S.seen); newPage(id); save(); }

/* ---------- renderer, camera, light ---------- */
const canvas = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
tunePixels(renderer); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fd0ea); scene.fog = new THREE.Fog(0xd6e6e8, 70, 430);
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 900);   /* the sky dome is 520 m across */
scene.add(camera);   /* the camera is in the scene so what Trevor holds can ride in front of it (engine/story.js createCarry) */
const sky = makeSky(); scene.add(...sky.objects);   /* one sky for every game (engine/sky.js) */
scene.add(hillRange({ radius: 190, depth: 90, height: 62, seed: 4 }));   /* wooded hills round Kingston: the Blue Mountains rise behind the city (engine/hills.js) */
const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x9a8458, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.set(-14, 34, 10); scene.add(sun);
const FAST = DEV && new URLSearchParams(location.search).has('fast');   /* dev only: ?fast skips shadows and the graded picture, for the automated runs in a browser with no graphics card */
const SH = sunShadow(renderer, sun, { phone: touchFirst() || FAST });   /* real sun shadows on computers; a phone pays nothing (engine/sunshadow.js) */
let lightMode = 'noon';
function setLight(mode) {   /* morning for the first chapter, noon for the print shop, dusk for the bunting and the anthem, night for the yard and the stadium, dark for the minute of 11.59 pm */
  lightMode = mode;
  const L = { noon: [0xeaf4ff, 0x9a8458, 1.5, 0xfff0d0, 2.6, [-14, 34, 10], 0x9fd0ea, 0xd6e6e8], dusk: [0xc9b8d8, 0x6a4a3a, 1.05, 0xff9a55, 1.5, [40, 9, -4], 0xd98c6a, 0xc99a82], morning: [0xfff0d8, 0xa88a60, 1.35, 0xffd9a0, 2.2, [30, 14, 8], 0xbcd9ea, 0xe6dcc8],
    night: [0x6a7aa8, 0x2a2438, 0.95, 0x9ab0e0, 0.55, [-20, 30, 12], 0x0b1330, 0x141c3a], dark: [0x2a3050, 0x14121c, 0.2, 0x6a7aa0, 0.08, [-20, 30, 12], 0x03060f, 0x070b18] }[mode];
  hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4]; sun.position.set(...L[5]); scene.background.set(L[6]); scene.fog.color.set(L[7]);
  SH.relight();
  const K = { noon: [0x3f86c9, 0xcfe3ee, 0, 0, 1], morning: [0x6aa5d6, 0xf3dfc4, 0, 0, 1], dusk: [0x3d3a6a, 0xf0a273, 0.25, 0.3, 0.7], night: [0x050a1c, 0x1a2548, 1, 0.9, 0.15], dark: [0x02040c, 0x0c1228, 1, 0.8, 0.05] }[mode]; sky.setSky(...K);
}
setLight('morning');
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- the places: the middle-class street (src/street.js), downtown (src/town.js) and the tenement yard (src/yard.js) are built at the start; the stadium and the school
   (src/stadium.js, src/school.js) the first time the story goes there. One is shown at a time (owner, 8 December 2026: "i need variety of locations"). The yard by night and the school
   in 2027 are the same group dressed again, so they have keys of their own. ---------- */
const LANE = buildStreet(scene), TOWN = buildTown(scene), YARD = buildYard(scene);
for (const P0 of [LANE, TOWN, YARD]) grassOnGround(P0.group, { h: 0.3 });   /* blades on the grass ground only, nothing moved (engine/grass.js) */
const PLACES = { street: LANE, town: TOWN, yard: YARD, yardn: YARD };
const BUILD = { stadium: () => buildStadium(scene), school: () => buildSchool(scene) };
let BY = {};   /* the packed bodies, by base name (early ones at the start, late ones when they arrive) */
function ensure(pl) {
  if (PLACES[pl]) return PLACES[pl];
  const base = pl === 'school27' ? 'school' : pl;
  if (!PLACES[base]) { PLACES[base] = BUILD[base](); grassOnGround(PLACES[base].group, LAWN); PLACES[base].group.visible = false; SH.prepare(PLACES[base].group); makeLifeFor(base); }
  if (pl !== base) { PLACES[pl] = PLACES[base]; makeLifeFor(pl); }
  return PLACES[pl];
}
let place = 'street', lifeOn = true;
function setPlace(pl) {
  ensure(pl); place = pl; const g = PLACES[pl];
  for (const v of new Set(Object.values(PLACES))) v.group.visible = v === g;
  for (const [k, L] of Object.entries(LIFES)) for (const n of L.people) n.m.visible = k === pl && lifeOn;   /* each place's background people show only there */
}
const here = () => PLACES[place];
const board = [];   /* a hope and a worry for each person who has told you theirs, in the talk itself: kept quietly (no panel) for the night at the stadium */
try { const d = JSON.parse(localStorage.getItem('independence-save-v1') || 'null'); if (d && Array.isArray(d.board)) board.push(...d.board.filter((x) => typeof x === 'string').slice(0, 40)); } catch (e) { /* no storage: play on */ }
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
yardn: { bounds: { x0: -8.2, x1: 8.2, z0: -2.7, z1: 6.6 }, who: [   /* the same yard at night: the neighbours crowd round the one radio (4 August 1962) and, in 1963, the television */
  { id: 'yn1', base: 'sel_crowdman66_c_crowd', sex: 'm', scale: 1.0, at: [-3.8, -1.9], spec: { kind: 'watch', at: [-1.2, -3.15], react: ['Cheer', 'Clap'] } },
  { id: 'yn2', base: 'sel_crowdwoman66_crowd', sex: 'f', scale: 0.98, at: [1.0, -1.9], spec: { kind: 'watch', at: [-1.2, -3.15], react: ['Cheer', 'Clap'] } },
  { id: 'yn3', base: 'sel_crowdman66_crowd', sex: 'm', scale: 1.02, at: [2.2, -0.8], spec: { kind: 'watch', at: [-1.2, -3.15], react: ['Cheer', 'Clap'] } },
  { id: 'yn4', base: 'sel_girl66_crowd', sex: 'f', scale: 0.78, at: [-4.6, -0.6], spec: { kind: 'watch', at: [-1.2, -3.15], react: ['Cheer'] } },
  { id: 'yn5', base: 'sel_crowdwoman66_b_crowd', sex: 'f', scale: 0.96, at: [3.4, -2.2], spec: { kind: 'watch', at: [-1.2, -3.15], react: ['Clap'] } },
] },
town: { bounds: { x0: -22, x1: 22, z0: -4.3, z1: 4.3 }, who: [   /* downtown: clerks, shoppers, a boy with a message; the market woman and the bank clerk are in the story (content.js) */
  { id: 'tw1', base: 'sel_crowdwoman66_b_crowd', sex: 'f', scale: 0.96, at: [11.0, 3.7], spec: { kind: 'chat', group: 'corner', at: [11.4, 3.7] } },
  { id: 'tw2', base: 'sel_crowdman66_c_crowd', sex: 'm', scale: 1.0, at: [12.0, 3.4], spec: { kind: 'chat', group: 'corner', at: [11.4, 3.7] } },
  { id: 'tw3', base: 'sel_crowdman66_crowd', sex: 'm', scale: 1.02, at: [-16, 3.6], spec: { kind: 'wander', area: [-21, 3.0, -11, 4.2] } },
  { id: 'tw4', base: 'sel_crowdwoman66_crowd', sex: 'f', scale: 0.98, at: [14, -3.5], spec: { kind: 'wander', area: [8, -4.2, 21, -3.0] } },
  { id: 'tw5', base: 'sel_boy66_crowd', sex: 'm', scale: 0.82, at: [-13, -3.6], spec: { kind: 'wander', area: [-21, -4.2, -8, -3.0] } },
  { id: 'tw6', base: 'sel_crowdman66_b_crowd', sex: 'm', scale: 1.0, at: [3.2, -3.4], spec: { kind: 'watch', at: [0.8, -5.0], react: ['Point'] } },
] },
stadium: { bounds: { x0: -35, x1: 35, z0: 11.7, z1: 18.2 }, who: [   /* the track in front of the main stand: Scouts, a family, an usher (the crowd in the stands is the stadium's own instanced mesh) */
  { id: 'st1', base: 'sel_boy66_crowd', sex: 'm', scale: 1.0, at: [-20, 14.2], spec: { kind: 'watch', at: [0, 6], react: ['Point'] } },
  { id: 'st2', base: 'sel_boy66_b_crowd', sex: 'm', scale: 1.0, at: [-17.6, 16.9], spec: { kind: 'chat', group: 'sc', at: [-17.2, 16.6] } },
  { id: 'st3', base: 'sel_boy66_crowd', sex: 'm', scale: 1.0, at: [-16.6, 16.4], spec: { kind: 'chat', group: 'sc', at: [-17.2, 16.6] } },
  { id: 'st4', base: 'sg_mp63a_crowd', sex: 'm', scale: 1.0, at: [-0.2, 16.5], spec: { kind: 'chat', group: 'g2', at: [0.3, 16.5] } },   /* the two men who talk about the lights (the lights look, chapter 4): "two men in good suits", so two of Sangster's suited MPs of 1963 (stand-ins, no real faces) */
  { id: 'st5', base: 'sg_mp63b_crowd', sex: 'm', scale: 1.0, at: [0.8, 16.5], spec: { kind: 'chat', group: 'g2', at: [0.3, 16.5] } },
  { id: 'st7', base: 'sel_crowdwoman66_crowd', sex: 'f', scale: 0.98, at: [10.0, 15.0], spec: { kind: 'chat', group: 'g3', at: [10.5, 15.1] } },
  { id: 'st8', base: 'sel_crowdman66_crowd', sex: 'm', scale: 1.0, at: [11.1, 15.3], spec: { kind: 'chat', group: 'g3', at: [10.5, 15.1] } },
  { id: 'st6', base: 'sel_crowdman66_crowd', sex: 'm', scale: 1.02, at: [20, 15.4], spec: { kind: 'wander', area: [17, 13, 30, 17.6] } },
] },
school: { bounds: { x0: -10.4, x1: 10.4, z0: -0.4, z1: 6.6 }, who: [   /* 6 August 1962: children in their best, waiting for the flag */
  { id: 'sc1', base: 'sel_girl66_crowd', sex: 'f', scale: 0.78, at: [-6.5, 4.0], spec: { kind: 'chat', group: 'bell', at: [-6.2, 4.2] } },
  { id: 'sc2', base: 'girl_small_b_lo', sex: 'f', scale: 0.8, at: [-5.6, 4.5], spec: { kind: 'chat', group: 'bell', at: [-6.2, 4.2] } },
  { id: 'sc3', base: 'sel_boy66_crowd', sex: 'm', scale: 0.8, at: [-8.4, 2.4], spec: { kind: 'play', area: [-9.6, 1.4, -7.0, 3.6], joy: ['Cheer', 'Laugh'] } },
  { id: 'sc4', base: 'sel_boy66_b_crowd', sex: 'm', scale: 0.84, at: [8.2, 0.6], spec: { kind: 'watch', at: [6.8, 1.6], react: ['Clap'] } },
] },
school27: { bounds: { x0: -10.4, x1: 10.4, z0: -0.4, z1: 6.6 }, who: [   /* 2027: two girls of today's school play in the yard */
  { id: 'sg1', base: 'girl_small', sex: 'f', scale: 0.82, at: [3.2, 4.6], spec: { kind: 'play', area: [2.6, 4.0, 5.6, 5.3], joy: ['Cheer', 'Laugh'] } },   /* no Clap: girl_small's shirt shows the body in it (full-check, 12 December 2026) */
  { id: 'sg2', base: 'girl_small_c_lo', sex: 'f', scale: 0.78, at: [5.2, 4.8], spec: { kind: 'play', area: [2.6, 4.0, 5.6, 5.3], joy: ['Cheer', 'Laugh'] } },
] } };
const LIFES = {};   /* the background people of each place, made once the bodies are here */
function makeLifeFor(pl) {
  const sp = BG_SPEC[pl]; if (!sp || LIFES[pl] || !PLACES[pl] || sp.who.some((w) => !BY[w.base])) return;   /* waits for the bodies */
  const life = createAmbient({ walls: PLACES[pl].WALLS, bounds: sp.bounds, blocked: () => false, keepOff: () => [], seed: pl.length * 7 + 4, phone: false }), people = [];
  for (const w of sp.who) {
    const m = makeBody(cloneBody(BY[w.base].scene)); dressHistoricalChild(m, w, 'independence'); m.scale.setScalar((w.scale) * (m.userData.childHeight || 1)); m.position.set(w.at[0], 0, w.at[1]); m.visible = false; PLACES[pl].group.add(m); animate(m, 'Idle');
    const n = { id: w.id, x: w.at[0], z: w.at[1], m, ctl: m.userData.anim, sex: w.sex, scale: w.scale, who: 'someone', place: pl }; life.add(n, w.spec); people.push(n);
  }
  LIFES[pl] = { life, people };
}
setPlace('street');
const state = { x: LANE.spots.start[0], z: LANE.spots.start[1], yaw: -Math.PI / 2, pitch: 0, started: false };   // yaw 0 looks toward -z; -PI/2 looks east, down the lane
const TITLE = { on: false, p: [-17.5, 1.7, 2.6], look: [-2, 1.9, -0.6] };   /* the title's picture: the lane in the morning, with the flag pole and the bunting still to come */
const keys = new Set(); let busy = false, nearP = null;
let autoTurn = null;
const TC = createTalkCam({ cameraOf: () => camera });
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); if (!openPanel()) keys.add(k);
  useInteractionKey(e, () => { if (!$('dialogue').hidden) { $('next').click(); return; } if (state.started && !busy && !openPanel()) { if (nearP) { startTalk(nearP); return; } if (!$('act').hidden) { $('act').click(); return; } } return false; });
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
const BOUNDS = { x0: -22, x1: 22, z0: -4.4, z1: 4.4 };
function clampPos(x, z) {   /* inside the place (each has its own bounds) and out of solid boxes (slide along walls) */
  const B = here().bounds || BOUNDS; x = Math.max(B.x0, Math.min(B.x1, x)); z = Math.max(B.z0, Math.min(B.z1, z));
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
  if (c.hide) m.traverse((o) => { if (o.isMesh && o.material && hiddenWith(o.material.name, c.hide)) o.visible = false; });   /* a borrowed body carries more than this person wears (elderman2025 has a straw hat and a cap: both showed on Grandpa Trevor, owner 15 December 2026) */
  m.scale.setScalar(c.scale || 1); m.position.set(c.at[0], 0, c.at[1]); m.rotation.y = c.face || 0; scene.add(m);
  animate(m, c.idle || 'Idle'); P[id] = { id, m, x: c.at[0], z: c.at[1], who: c.who, scale: c.scale || 1, ground: 0, place: c.late ? 'none' : place }; m.visible = !c.late;   /* a late person waits for setCast */
  MARKS.add(P[id]);
}
/* who is where in each part of the story: the place, and the people in it. 3 is the print shop (chapter 3's first half), 'h' the street at dusk (its second half). */
const STAD_RESET = () => { const R = PLACES.stadium.reveal; R.union(1); R.jamaica(0); R.lamps(1); R.spot(0); R.crowd(0); R.fireworks(false); };
const YARD_SET = (night, tv) => () => { const R = YARD.reveal; R.bunting(night ? 1 : 0); R.flag(night ? 1 : 0); R.night(night ? 1 : 0); R.tv(tv ? 1 : 0); R.radio(night && !tv ? 1 : 0); };
const TOWN_SET = () => TOWN.reveal.money(0);
const STREET_SET = (dressed) => () => { LANE.reveal.fire(0); if (dressed) { LANE.reveal.bunting(1); LANE.reveal.flag(1); } };
const CASTS = {
  1: { place: 'street', who: ['pboy', 'dacres', 'ivy', 'cissie', 'mum', 'cliff'], at: {}, setup: STREET_SET(false) }   /* Roy is downtown at his shop all day */,
  2: { place: 'town', who: ['roy', 'mum', 'pearl', 'gayle'], at: { roy: [0.5, -3.95, 0], mum: [-3.4, 3.7, Math.PI * 0.8] }, setup: TOWN_SET },
  3: { place: 'town', who: ['roy', 'mum'], at: { roy: [0.5, -3.95, 0], mum: [-3.4, 3.7, Math.PI * 0.8] }, setup: TOWN_SET },
  y: { place: 'yard', who: ['vera'], at: { vera: [-1.0, -1.8, 0.4] }, setup: YARD_SET(false, false) },   /* the yard visit of chapter 3 */
  h: { place: 'street', who: ['roy', 'mum', 'cliff', 'ivy', 'dacres', 'cissie'], at: { roy: [-3.0, 2.6, -Math.PI * 0.5], mum: [-5.4, 1.4, -Math.PI * 0.5], cliff: [-3.4, 1.2, Math.PI * 0.5], ivy: [-4.4, 2.5, 0], dacres: [-7.6, 1.8, Math.PI * 0.4], cissie: [8.6, -3.8, 0] } },
  /* chapter 4: the yard at night, round the radio (4 August); the stadium on 5 August */
  n: { place: 'yardn', who: ['vera', 'winston'], at: { vera: [-0.2, -1.5, -0.54], winston: [-2.4, -1.3, 2.57] }, setup: YARD_SET(true, false) },
  s: { place: 'stadium', who: ['cliff', 'leader'], at: { cliff: [-29.0, 15.2, -Math.PI / 2], leader: [-6.0, 15.4, -Math.PI / 2] }, setup: STAD_RESET },
  /* chapter 5: the rail at midnight */
  m: { place: 'stadium', who: ['cliff', 'leader'], at: { cliff: [-3.4, 16.5, Math.PI], leader: [0.4, 16.7, Math.PI] }, setup: STAD_RESET },
  /* chapter 6: the school on Monday morning, then the lane at night round the bonfire */
  k: { place: 'school', who: ['teacher'], at: { teacher: [5.5, 2.4, 1.95] }, setup: () => { const R = PLACES.school.reveal; R.era(0); R.flag(1); R.tree(0); R.table(1); } },
  b: { place: 'street', who: ['cissie', 'ivy', 'dacres', 'mum', 'cliff'], at: { cissie: [13.0, -1.6, 1.08], ivy: [13.2, 1.6, 2.1], dacres: [14.2, -2.6, 0.61], mum: [18.6, 2.2, -2.27], cliff: [18.4, -2.2, -0.83] }, setup: STREET_SET(true), life: false },
  /* chapter 7: the same yard in 1963, with a television; downtown on Changeover Day, 1969 */
  v: { place: 'yardn', who: ['vera', 'winston'], at: { vera: [-0.2, -1.5, -0.54], winston: [-2.4, -1.3, 2.57] }, setup: YARD_SET(true, true) },
  t: { place: 'town', who: ['roy', 'mum', 'pearl'], at: { roy: [0.5, -3.95, 0], mum: [-3.4, 3.7, Math.PI * 0.8], pearl: [-8.6, 3.5, Math.PI * 0.9] }, setup: TOWN_SET },
  /* chapter 8: the school in 2027 */
  w: { place: 'school27', who: ['oldtrev'], at: { oldtrev: [4.4, 3.0, -0.97] }, setup: () => { const R = PLACES.school.reveal; R.era(1); R.flag(1); } },
};
function setCast(key) {
  const C = CASTS[key]; lifeOn = C.life !== false; setPlace(C.place);
  for (const p of Object.values(P)) {
    const here = C.who.includes(p.id); p.m.visible = here; p.place = here ? place : 'none'; if (!here) continue;
    const c = CAST[p.id], sp = C.at[p.id], at = sp || [...c.at, c.face || 0];
    p.x = at[0]; p.z = at[1]; p.m.position.set(at[0], 0, at[1]); p.m.rotation.y = at[2] || 0;
  }
  if (C.setup) C.setup();
}
/* which cast each stage of the story is in (for the checks) */
const castOf = (s) => (s >= 80 ? 'w' : s >= 71 ? 't' : s >= 70 ? 'v' : s >= 62 ? 'b' : s >= 60 ? 'k' : s >= 50 ? 'm' : s >= 42 ? 's' : s >= 40 ? 'n' : s >= 33 ? 'h' : s >= 32 ? 'y' : s >= 30 ? 3 : s >= 20 ? 2 : 1);

/* ---------- the story (engine/story.js): who moves it, the goal with its count, the gold arrow ---------- */
let stage = 0, restoring = false;
const STORY = createStory({
  steps: STEPS, names: NAMES, flavour: FLAVOUR, near: 2.2,
  where: (id) => (P[id] ? (P[id].m.visible ? [P[id].x, P[id].z] : null) : ACTS[id] ? ACTS[id].at : null),
  player: () => [state.x, state.z],
  route: (to, from) => { const Pl = here(); return walkRoute(from, to, Pl.WALLS || [], 0.3, Pl.bounds)[0] || to; },   /* the arrow leads round fences and walls, through the gate (engine/placement.js, as Hutchinson and Air Jamaica do) */
  advance: (n) => setStage(n), onGoal: setGoal,
});
progress = () => (state.started ? STORY.save() : saved);
STORY.shows('paper', () => {});
STORY.shows('frontpage', () => {});
STORY.shows('press', () => { LANE.reveal.bunting(1); });
STORY.shows('paintflag', () => { LANE.reveal.flag(1); });   /* the visible change of each look (also on restore) */
STORY.shows('ticket', () => {});   /* Cliff's ticket goes in a pocket: nothing stays out */
STORY.shows('lights', () => {});
STORY.shows('plant', () => { if (PLACES.school) { PLACES.school.reveal.flag(1); PLACES.school.reveal.tree(1); } });
STORY.shows('bonfire', () => { LANE.reveal.fire(1); });
STORY.shows('dollar', () => { TOWN.reveal.money(1); });
STORY.shows('plaque', () => {});
STORY.shows('sings', () => {});
/* turn Trevor toward the goal's first person or thing (engine/story.js faceYaw, owner 23 November 2026: "face the action"), so a phone's narrow view shows it */
function faceFirst() { const fy = STORY.faceYaw(); if (fy !== null) state.yaw = fy; }
/* where the story moves to inside a chapter: the cast, the place, where Trevor stands, and the light (a short fade, like going home). The chapters' own first places are made by startChapterN. */
const MOVE = { 42: ['s', -31.5, 15.0, -Math.PI / 2, 'night'], 62: ['b', 8.4, 0.4, -Math.PI / 2, 'night'], 71: ['t', -5.5, 1.0, -1.1, 'noon'] };
function enter(n, instant = false) {
  const [cast, x, z, yaw, light] = MOVE[n];
  fadeTo(() => { if (light) setLight(light); setCast(cast); state.x = x; state.z = z; state.yaw = yaw; state.pitch = 0; faceFirst(); }, instant);
}
function setStage(n) {
  stage = n; STORY.sync(n); handSync(n); if (state.started) save();
  if (P.cissie) animate(P.cissie.m, n === 12 ? 'WaveSlow' : (CAST.cissie.idle || 'Idle'));   /* when the paper is to go to her, Grandma waves from her gate so you can see where she is */
  const film1 = (fn) => { if (!restoring) setTimeout(() => afterTitle(() => sceneWarning(card, { what: [], scary: false, watch: fn })), 600); };   /* a chapter's opening film waits for its title card (engine/chapter-end.js afterTitle) */
  if (n === 14) film1(() => film('memory', 15)); if (n === 15) { unlock('trevor'); chapterEnd(1); }
  if (n === 20) { setLight('night'); film1(() => film('bells', 21, 'noon')); }   /* "Night", the words say */
  if (n === 24) chapterEnd(2);
  if (n === 30) film1(() => film('flagstory', 31));
  if (n === 32) goYard();
  if (n === 33) { unlock('yard'); goHome(); }
  if (n === 34) { setLight('dusk'); film1(() => film('anthem', 35)); }
  if (n === 35) chapterEnd(3);
  if (n === 41) film1(() => film('fight', 42));
  if (n === 42) enter(42);
  if (n === 46) chapterEnd(4);
  if (n === 50) film1(() => midnight());
  if (n === 51) chapterEnd(5);
  if (n === 62) enter(62);
  if (n === 64) chapterEnd(6);
  if (n === 70) film1(() => film('years', 71));
  if (n === 71) enter(71);
  if (n === 73) chapterEnd(7);
  if (n === 80) film1(() => film('mahoe', 81));
  if (n === 84) unlock('crown');
  if (n === 85) chapterEnd(8);
}
const guide = createGuide({ scene, camera, ground: () => 0, eye: 1.6 });

/* ---------- the looks: a close-up action with bars, sound and short story lines (engine/lookshot.js, rule 13) ---------- */
const homeEye = () => ({ pos: new THREE.Vector3(state.x, 1.6, state.z), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(state.pitch, state.yaw, 0, 'YXZ')) });
/* look sounds this game adds on the kit (names not in engine/look-sounds.js): a loop under a look fades in and out through the engine's bedLoop */
const underLoop = (key, name, gain, secs) => { bedLoop(key, name, gain, 0.6); setTimeout(() => bedLoop(key, name, 0, 0.8), secs * 1000); };
const OWN = {
  murmur: () => { lookSound('wind'); underLoop('ind-murmur', 'crowd_murmur', 0.5, 7); },   /* Grandma's 1938 street: a murmur of working people and wind, nothing loud */
  schoolbell: () => { [0, 0.45, 0.9, 1.35].forEach((d) => sfx('bell_small', { delay: d, vol: 0.9 })); },   /* a school hand bell */
  coins: () => { sfx('coins', { vol: 1 }); sfx('coins', { delay: 1.2, vol: 0.8, rate: 0.95 }); },   /* a note and coins laid on the sill */
  bonfire: () => { lookSound('fire'); underLoop('ind-bonfire', 'fire_loop', 0.5, 11); },
  fightwin: () => { setTimeout(() => { if (LS.on) lookSound('cheer'); }, 10600); },   /* only if the look is still playing: a skip cancels it */   /* the yard erupts when Bunny Grant wins (the fourth line), not at the start */
};
const LS = createLookShot({ scene,
  camera, fov: () => camera.fov, setFov: (f) => { camera.fov = f; camera.updateProjectionMatrix(); },
  bars: (on) => { cineBars(on); if (!on) { $('sub').textContent = ''; $('sub').classList.add('dim'); } },
  say: (t) => { $('sub').textContent = t || ''; $('sub').classList.toggle('dim', !t); },
  ...SV.look, freeze: (on) => { busy = on; if (on) keys.clear(); },
  sound: (n) => (OWN[n] ? OWN[n]() : lookSound(n)), quick: () => AUTO, reduced: false, home: homeEye,
  level: (face) => { state.pitch = 0; if (face && Number.isFinite(face.yaw)) state.yaw = face.yaw; },
});
let singing = false;
/* the Gleaner Trevor unfolds in the "Read the paper" look: a made-up front page (the look says so) that rises into the bottom of the picture, held in front of the camera */
const PAPER = (() => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const x = c.getContext('2d');
  x.fillStyle = '#ece4cb'; x.fillRect(0, 0, 512, 640); x.fillStyle = '#1b1812'; x.textAlign = 'center';
  x.font = 'bold 54px Georgia, serif'; x.fillText('THE DAILY GLEANER', 256, 70); x.fillRect(28, 88, 456, 4); x.fillRect(28, 96, 456, 1.5);
  x.font = 'bold 66px Georgia, serif'; x.fillText('OUR OWN', 256, 190); x.fillText('ANTHEM', 256, 262);
  x.font = 'italic 28px Georgia, serif'; x.fillText('The song for Independence is chosen', 256, 312); x.fillRect(28, 330, 456, 2);
  x.fillStyle = '#6e6a5c'; x.fillRect(40, 352, 190, 150); x.fillStyle = '#8d887a'; x.fillRect(48, 360, 174, 134);   /* a picture */
  x.fillStyle = '#3a372f'; for (let r = 0; r < 14; r++) x.fillRect(250, 352 + r * 11, r === 13 ? 90 : 222, 5);   /* the words, as grey bars */
  for (let r = 0; r < 12; r++) x.fillRect(40, 514 + r * 10, r === 11 ? 150 : 430, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.35), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, toneMapped: false, depthTest: false, transparent: true })); m.renderOrder = 50;
  m.visible = false; m.frustumCulled = false; scene.add(m);
  return { m, k: 0, tex: t };
})();
const _fw = new THREE.Vector3(), _up = new THREE.Vector3();
function placePaper() {
  if (!PAPER.m.visible) return; const k = Math.min(1, PAPER.k), e = k * k * (3 - 2 * k);
  _fw.set(0, 0, -1).applyQuaternion(camera.quaternion); _up.set(0, 1, 0).applyQuaternion(camera.quaternion);
  PAPER.m.position.copy(camera.position).addScaledVector(_fw, 0.85).addScaledVector(_up, -0.52 + 0.35 * e);
  PAPER.m.quaternion.copy(camera.quaternion); PAPER.m.rotateX(-0.12);
}
const showPaper = (on, k = 1) => { PAPER.m.visible = on; PAPER.k = k; placePaper(); };
/* The newspaper Trevor carries to Grandma: folded, front page out, in his right hand from the paper boy (steps 10 to 12) until he unfolds it for her (step 13). */
const HAND = createCarry({ camera, fit: true, slot: [0.2, -0.27, -0.5] });
const NEWS = (() => {
  const g = new THREE.Group(); g.name = 'the newspaper';
  const edge = new THREE.MeshBasicMaterial({ color: 0xcfc8b4, toneMapped: false });
  const face = new THREE.MeshBasicMaterial({ map: PAPER.tex, toneMapped: false });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.015), [edge, edge, edge, edge, face, edge]); g.add(box);
  g.userData.weight = 0.1; return g;
})();
/* the little paper flag Trevor painted with Uncle Roy: carried to Miss Vera (step 32) */
const LITTLE = (() => { const f = jamaicaFlag(1, 0.5); f.scale.setScalar(0.5); f.name = 'the little flag'; f.userData.weight = 0.1; return f; })();
/* the programmes Cliff hands over at the stadium gate: carried until the Scout leader takes them (steps 43 and 44). A plain stand-in cover. */
const PROGS = (() => {
  const g = new THREE.Group(); g.name = 'the programmes';
  const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d');
  x.fillStyle = '#e8dfc4'; x.fillRect(0, 0, 256, 340); x.fillStyle = '#009b3a'; x.fillRect(0, 0, 256, 56); x.fillStyle = '#fed100'; x.fillRect(0, 56, 256, 10);
  x.fillStyle = '#1b1b1b'; x.textAlign = 'center'; x.font = 'bold 30px Georgia, serif'; x.fillText('PROGRAMME', 128, 120); x.font = '22px Georgia, serif'; x.fillText('National Stadium', 128, 160); x.fillText('Kingston', 128, 190); x.fillText('August 1962', 128, 240);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const edge = new THREE.MeshBasicMaterial({ color: 0xd8cfb4, toneMapped: false }), face = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.21, 0.012), [edge, edge, edge, edge, face, edge]); b.position.set(i * 0.004, -i * 0.004, -i * 0.013); b.rotation.z = (i - 1.5) * 0.04; g.add(b); }
  g.userData.weight = 0.2; return g;
})();
function handSync(n) {
  const [it, o] = n >= 11 && n <= 13 ? [NEWS, { yaw: -0.35, roll: 0.12 }] : n === 32 ? [LITTLE, { slot: [0.3, -0.62, -0.7], roll: -0.22, yaw: 0.25 }] : n >= 43 && n <= 44 ? [PROGS, { yaw: -0.3, roll: 0.1 }] : [null];
  if (it && HAND.holding() !== it) HAND.carry(it, { ...o, sound: !restoring });
  else if (!it && HAND.holding()) HAND.drop();
}

const REVEAL = {   /* what each look moves (0 as found, 1 changed) */
  paper: (k) => showPaper(k > 0.005, k), frontpage: (k) => TOWN.reveal.gleaner(k), press: (k) => { TOWN.reveal.press(k); LANE.reveal.bunting(k > 0.5 ? 1 : 0); }, paintflag: (k) => { TOWN.reveal.flagboard(k); LANE.reveal.flag(k); },
  ticket: (k) => PLACES.stadium.reveal.ticket(k > 0.01 && k <= 1 ? 1 : 0),   /* held out for every line of the look (it went back in the pocket after 2.8 s, while the words still read it: 12 December 2026); lookAt puts it away (k 2) */
  lights: () => {},
  plant: (k) => { PLACES.school.reveal.tree(Math.max(0, (k - 0.3) / 0.5)); },   /* the sapling goes into the hole (the flag is already up) */
  bonfire: (k) => LANE.reveal.fire(Math.min(1, k * 3)),
  dollar: (k) => TOWN.reveal.money(k),
  plaque: () => {},
  sings: (k) => { if (k > 0.02 && !singing) { singing = true; playAnthem(VERSE2, LENGTH, { gain: 0.9, fadeIn: 1.5, fadeOut: 4 }); } },   /* the second verse of the owner's recording */
};
/* who turns to the thing, or to the camera (Roy to the hatch, Grandma to the player), for the length of a look or film, so people are seen doing it and never staring away (owner, 9 December 2026) */
function turnCast(L) {
  return (L.turn || []).filter((t) => P[t.who]).map((t) => {
    const q = P[t.who], prev = q.m.rotation.y, yaw = t.face === 'camera' ? Math.atan2(L.view.p[0] - q.m.position.x, L.view.p[2] - q.m.position.z) : t.yaw;
    q.hold = true; q.m.rotation.y = yaw; return () => { q.hold = false; q.m.rotation.y = prev; };
  });
}
async function lookAt(id) {
  const L = LOOKS[id]; $('act').hidden = true; singing = false;
  const cast = (L.cast || []).filter((c) => P[c.who] && P[c.who].m.visible).map((c) => ({ body: P[c.who].m, clip: c.clip, line: c.line }));   /* who does the thing (a person in the shot) */
  await needFolk(id); const turned = turnCast(L), H = folkFor(id);   /* a look's own people (the 2027 school lined up: src/filmfolk.js) */
  if (L.prop) REVEAL[id](0);   /* the thing is on the sill from the first frame */
  try { await LS.play({ view: L.view, bed: L.bed, reveal: (k) => REVEAL[id](k), sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L), cast, cuts: L.cuts, onLine: H && ((i) => H.line(i)) }); } finally { H?.end(); }
  turned.forEach((f) => f());
  if (id === 'ticket') REVEAL.ticket(2);
  if (L.prop) REVEAL[id](2);   /* the printery prop goes back off the sill only now the look is over (also when it was skipped) */
  if (id === 'sings') stopAnthem(2);
  if (id === 'paper') showPaper(false);   /* the paper goes away with the look */
  await LS.back(); unlock(L.page); STORY.done(id); save();
}
/* a film is a look with no thing to do: the memory of 1938, the bells, Roy's flag story, the lane's anthem, the radio fight, the years, the great tree. It ends on the next stage. */
async function film(id, next, lightAfter) {
  const L = LOOKS[id]; busy = true; await needFolk(id); const turned = turnCast(L), H = folkFor(id);   /* the people only a film has: Grandma's 1938 street, the bells night of 1961 (src/filmfolk.js) */
  if (id === 'anthem') playAnthem(0, 14, { gain: 0.5, fadeIn: 1, fadeOut: 4 });   /* the owner's recording, as if from the radio down the lane (verse 1) */
  try { await LS.play({ view: L.view, bed: L.bed, reveal: () => {}, sound: L.sound, act: L.act, line: L.line, lines: SV.lookLines(L), cast: filmCast(L), cuts: L.cuts, onLine: H && ((i) => H.line(i)) }); } finally { H?.end(); }
  if (id === 'anthem') stopAnthem(1.5);
  turned.forEach((f) => f());
  await LS.back(); busy = false; if (lightAfter) setLight(lightAfter); unlock(L.page); setStage(next);
}
/* the period bodies of the two memory films (1938 and 1961, src/filmfolk.js) come in their own small pack: asked for in a quiet moment after the
   late pack, and waited for (with the Loading note) only if a film starts before they have come */
const FOLK_BG = { memory: ['br_man33a_crowd', 'br_man33b_crowd', 'man_work_lo', 'br_woman33_crowd', 'wr_kman48_crowd', 'wr_kwoman48_crowd', 'wr_kboy48_crowd', 'wr_kgirl48_crowd', 'wr_kelder48_crowd'], bells: ['man_elder_lo', 'man_work_lo', 'man_shirt_b_lo', 'woman57_lo', 'woman57_b_lo', 'boy_b_lo', 'girl_b_lo', 'girl_small_b_lo'] };
let folkP = null;
function loadFolk(when = 2) {
  if (folkP && when >= 1) return folkP;
  const bases = [...new Set(Object.values(FOLK_BG).flat())];
  const p = Promise.all(bases.map((b) => queued(b, when).catch(() => null))).then((gs) => { gs.forEach((g, i) => { if (g) BY[bases[i]] = g; }); });
  return (folkP = folkP || p);
}
async function needFolk(id) { if (!FOLK_BG[id] || FOLK_BG[id].every((b) => BY[b])) return; toast('Loading', 3000); await loadFolk(0); }
const FOLK = {}, FOLK_SPEC = { memory: [MEMORY_1938, 'street', () => [LANE.kerbCar]], bells: [BELLS_1961, 'town', () => []], sings: [SCHOOL_2027, 'school27', () => []] };
let MEM = null;   /* the film folk playing now */
function folkFor(id) {
  if (id === 'anthem' && P.cliff) { const H = sheetUp(P.cliff.m); MEM = H; return { line: (i) => H.line(i), end: () => { H.end(); if (MEM === H) MEM = null; } }; }   /* Cliff's song sheet */
  if (id === 'years') {   /* "Even the dog comes to look": the yard dog waits out of the shot, then walks in on that line and stands looking at the set (engine/dogs.js goTo) */
    const d = here() && here().dog; if (!d || !d.userData.goTo) return null;
    const H = { line: (i) => { if (i === 0) { d.userData.goTo(1.0, 1.3); d.position.set(1.0, 0, 1.3); } if (i === 2) d.userData.goTo(-1.45, -1.95, Math.atan2(-1.2 + 1.45, -3.15 + 1.95), 1.3); }, tick: () => {}, end: () => d.userData.release() };
    MEM = H; return { line: H.line, end: () => { H.end(); if (MEM === H) MEM = null; } };
  }
  if (id === 'dollar' && P.roy) {   /* "Uncle Roy lays a five-shilling note from 1961 beside a new dollar": he comes to the sill, his right hand reaches down to it and the note comes down from his hand */
    const R = handOn(P.roy.m, { at: [0.84, -4.24], face: Math.PI, hand: [1.12, 1.12, -4.8], from: 0 }); let line = -1, t = 0;
    TOWN.reveal.lay(0);
    const H = { line: (i) => { if (i !== line) t = 0; line = i; R.line(i); },
      tick: (dt) => { t += dt; if (line < 1) return; const k = line === 1 ? Math.min(1, Math.max(0, (t - 0.6) / 1.1)) : 1; R.target.y = 1.12 - 0.12 * k; R.tick(dt); TOWN.reveal.lay(Math.max(0.01, k)); },   /* from the second line: the hand reaches, the note in it comes down */
      end: () => { R.end(); TOWN.reveal.lay(1); } };
    MEM = H; return { line: H.line, end: () => { H.end(); if (MEM === H) MEM = null; } };
  }
  const f = FOLK_SPEC[id]; if (!f) return null; const [spec, pl, extra] = f;
  FOLK[id] = FOLK[id] || filmFolk(spec, { group: PLACES[pl].group, BY, makeBody, cloneBody, animate, canvas, present: () => [...extra(), ...Object.values(P).filter((p) => !(spec.keep || []).includes(p.id)).map((p) => p.m), ...(LIFES[pl] ? LIFES[pl].people.map((n) => n.m) : [])] });
  const F = FOLK[id], parts = [F];
  if (id === 'memory') { let on = false; parts.push({ line: (i) => { if (i === 2 && !on) { on = true; playSong({ gain: 0.5, fadeIn: 1.4, fadeOut: 2 }); } if (i === 3 && on) stopAnthem(2.2); }, tick: () => {}, end: () => { if (on) stopAnthem(1.2); } }); }   /* "A song.": a far crowd singing (an original tune, no words heard; anthem.js playSong) */
  if (id === 'sings' && P.oldtrev) parts.push(handOn(P.oldtrev.m, { at: [7.35, 1.22], face: 0.8, hand: [7.14, 1.3, 1.36], from: 0 }));   /* Grandpa by the trunk from the start (where he stood is in the children's row), his hand on it */
  const H = { line: (i) => parts.forEach((q) => q.line(i)), tick: (dt) => parts.forEach((q) => q.tick(dt)), end: () => parts.forEach((q) => q.end()) };
  MEM = H; return { line: H.line, end: () => { H.end(); if (MEM === H) MEM = null; } };
}
const filmCast = (L) => (L.cast || []).filter((c) => P[c.who] && P[c.who].m.visible).map((c) => ({ body: P[c.who].m, clip: c.clip, line: c.line }));
/* Midnight, 5 to 6 August 1962 (chapter 5): the film is made when it plays, because the dark minute holds the hopes and worries Trevor has kept. Facts and sources: docs/games/independence.md. */
let BAND = null;   /* the JCF Band in front of the main stand, only in the midnight film (src/filmfolk.js jcfBand) */
async function midnight() {
  const L = LOOKS.midnight, R = PLACES.stadium.reveal, line = L.line; busy = true;
  BAND = BAND || jcfBand(PLACES.stadium.group, { BY, makeBody, cloneBody, animate }); if (BAND) { BAND.show(true); MEM = BAND; }
  let bandOn = false;
  const before = ['Sunday night, 5 August 1962. The National Stadium is full to the top.', 'Scouts line the track. At 11:58 the Union Jack starts to come down.', 'The band plays the British anthem as it falls.'];
  const dark = ['At 11:59 every light goes out. One whole minute of dark.', 'Only the flagstaff is lit.'];
  if (board.length) dark.push('In the dark, Trevor thinks of everyone he has met.', board[0], ...(board.length > 2 ? [board[board.length - 1]] : []));
  const after = ['At midnight the lights come back. Black, gold and green is at the top of the pole.', 'The guests rise. The Princess and the Earl of Snowdon stand with them.', 'For the first time, the whole stadium sings the new anthem.', 'Fireworks burst over the stadium. The crowd erupts.', 'It is 6 August 1962. Jamaica is independent.'];
  const tDark = before.length * line, tOn = (before.length + dark.length) * line, act = (before.length + dark.length + after.length) * line + 1.5;
  let ph = -1, crowdK = -1, nextFw = 0;
  const enterPhase = (p, live) => {
    if (p === 1) { setLight('dark'); R.lamps(0); R.spot(1); if (live) { stopAnthem(1.8); lookSound('wind'); } }   /* the band has stopped: one minute of dark */
    if (p === 2) { setLight('night'); R.lamps(1); R.spot(0); R.crowd(1); crowdK = 1; R.fireworks(true); if (live) { playAnthem(0, 24, { gain: 0.9, fadeIn: 0.6, fadeOut: 4 }); lookSound('cheer'); } }
  };
  const FW = [[-12, 24, -10], [9, 28, -14], [-3, 21, -8], [14, 25, -9], [-15, 27, -16], [4, 30, -12], [-8, 22, -11], [11, 29, -10]];
  const reveal = (k) => {
    const t = k * act, live = k < 0.999;
    R.union(1 - Math.min(1, Math.max(0, (t - line) / (1.9 * line))));
    R.jamaica(Math.min(1, Math.max(0, (t - tDark - 1) / Math.max(1, tOn - tDark - 1.5))));
    if (live && !bandOn && t >= line) { bandOn = true; playBand({ gain: 0.6, fadeIn: 0.6, fadeOut: 1.5 }); }   /* the band strikes up as the Union Jack starts down (11:58) */
    const phase = t >= tOn ? 2 : t >= tDark ? 1 : 0;
    if (phase !== ph) { for (let q = Math.max(1, ph + 1); q <= phase; q++) enterPhase(q, live); ph = phase; }
    if (phase === 1) { const ck = Math.min(1, (t - tDark) / 3); if (Math.abs(ck - crowdK) > 0.03) { R.crowd(ck); crowdK = ck; } }
    if (phase === 2 && live) { const tf = tOn + 2.4 * line + nextFw * 2.6;   /* the bursts fill the singing, the fireworks line and the last line, when the wide shot sees them */ if (t >= tf && nextFw < FW.length) { const f = FW[nextFw++]; PLACES.stadium.launch(f[0], f[1], f[2]); lookSound('boom'); } }
    if (!live) { R.union(0); R.jamaica(1); R.fireworks(false); }
  };
  /* more angles (12 December 2026: one fixed shot of the pole against the sky told of Scouts, guests, a singing stadium and fireworks it never showed) */
  const iA = before.length + dark.length, V = L.view, back = { p: V.p, look: V.look, fov: V.fov };
  const cuts = [{ line: 1, p: [-10, 1.5, 17.2], look: [0, 3.2, 10], fov: 56 }, { line: 2, p: [5.2, 1.55, 7.2], look: [-1.6, 2.9, 12.6], fov: 54 }, { line: 3, ...back },   /* line 2: the band in front of the main stand, the flag coming down beside them */ { line: iA + 1, p: [-3, 3.2, 9], look: [0, 3.0, 24], fov: 46, push: 0.05 }, { line: iA + 2, p: [4, 1.6, 13.0], look: [-14, 3.6, 24], fov: 56 }, { line: iA + 3, p: [-6, 12, 30], look: [0, 17, -10], fov: 62, push: 0.04 }];
  await LS.play({ view: L.view, bed: L.bed, reveal, sound: L.sound, act, line, cuts, lines: SV.lookLines({ say: [...before, ...dark, ...after], lines: ['The Union Jack came down at 11:58 and the stadium was dark for a minute at 11:59. What Trevor thinks of in the dark is made up.'] }), cast: [] });
  stopAnthem(1.5); R.fireworks(false); R.lamps(1); R.spot(0); R.jamaica(1); R.union(0); R.crowd(1); setLight('night'); if (BAND) { BAND.show(false); if (MEM === BAND) MEM = null; }
  await LS.back(); busy = false; unlock(L.page); setStage(51);
}
/* the things you look at by pressing the look button: where you must stand, and in which place */
const ACTS = {
  paper: { at: [7.2, -2.0], r: 3.4, pl: ['street'] }, frontpage: { at: [0, -2.4], r: 3.2, pl: ['town'] }, press: { at: [0.6, -2.4], r: 3.2, pl: ['town'] }, paintflag: { at: [0, -2.4], r: 3.2, pl: ['town'] },
  ticket: { at: [-31.0, 15.2], r: 3, pl: ['stadium'] }, lights: { at: [-3.4, 17.4], r: 3.4, pl: ['stadium'] },
  plant: { at: [5.0, 3.0], r: 3.4, pl: ['school'] }, bonfire: { at: [9.0, 1.4], r: 3.4, pl: ['street'] },
  dollar: { at: [0.6, -3.4], r: 3.2, pl: ['town'] }, plaque: { at: [6.8, 3.4], r: 2.6, pl: ['school27'] }, sings: { at: [3.2, 3.4], r: 4, pl: ['school27'] },
};
$('act').onclick = () => { for (const id of Object.keys(ACTS)) if (STORY.needs(id) && ACTS[id].pl.includes(place)) { lookAt(id); return; } };

/* ---------- talking (src/ui.js dialogue box; engine/gesture.js gestures; engine/talk-cam.js camera) ---------- */
let talking = null;   /* the person now talking */
const TABLES = [[83, TALKS8b], [80, TALKS8], [70, TALKS7], [60, TALKS6], [40, TALKS4], [30, TALKS3], [20, TALKS2], [0, TALKS1]];
const linesFor = (id) => { for (const [from, t] of TABLES) if (stage >= from && t[id]) return t[id]; return TALKS1[id]; };
function startTalk(n) {
  const id = n.id, t = STORY.talk(id), c = CAST[id]; if (!c || talking || LS.on) return;
  let lines, story = false;
  if (t && t.kind === 'story') { lines = linesFor(id); story = true; }
  else { const fl = (stage >= 70 && stage < 80 && FLAVOUR7[id]) || FLAVOUR[id], text = (t && t.line) || fl[0]; lines = [{ who: c.who, text, mood: 'calm' }]; }
  talking = n; busy = true; keys.clear(); TC.begin();
  dialogue(c.who, lines, () => { if (story) { if (HOPES[id] && !board.includes(HOPES[id][0])) board.push(...HOPES[id]); STORY.done(id); save(); } },   /* the talk itself says the hope and the worry; the board only remembers them for the night at the stadium */
    () => { talking = null; busy = false; TC.end(); DC.end(); if (story) autoTurn = { t: performance.now(), yaw: null }; },   /* after a story talk, ease round to face where the goal goes next (cancelled the moment you move or look) */
    (l, i, me) => DC.line(l, { body: n.m, isMe: me }));
}
$('talk').onclick = () => { if (nearP) startTalk(nearP); };

/* ---------- the Journal, Chapters and the end of the chapter ---------- */
function showJournal() { journal(S.journal, '', () => { S.seen = 0; showCount(0); }); }
const erase = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* ignore */ } location.reload(); };
const END = [15, 24, 35, 46, 51, 64, 73, 85];
const STARTS = [null, startChapter1, startChapter2, startChapter3, startChapter4, startChapter5, startChapter6, startChapter7, startChapter8];
/* Unlock All (the chapters screen) is remembered on this device, like Kendal's; the furthest chapter reached is remembered too, so playing chapter 1 again never locks the later ones */
let teacherMode = false; try { teacherMode = localStorage.getItem('independence-teacher') === '1'; } catch (e) { /* no storage: play on */ }
let bestCh = 0; try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d && Number.isFinite(d.best)) bestCh = Math.max(0, Math.min(8, d.best)); } catch (e) { /* no storage: play on */ }
function bestNow() { bestCh = Math.max(bestCh, END.filter((e) => stage >= e).length); return bestCh; }
function showChapters() {
  chapters({ best: bestNow(), done: (i) => bestNow() > i, teacher: teacherMode,
    choose: (c) => { closeAll(); begin(); STARTS[CHAPTERS.findIndex((x) => x.id === c.id) + 1](); },
    toggle: () => { teacherMode = !teacherMode; try { localStorage.setItem('independence-teacher', teacherMode ? '1' : '0'); } catch (e) { /* ignore */ } showChapters(); }, erase });
}
/* every chapter opens on the shared title card (engine/chapter-end.js titleFade, rule 26): its name and its first line, written as they are read (owner, 15 December 2026: Independence had the card in its page but never showed it) */
function chapterTitle(i) { if (AUTO) return; const c = CHAPTERS[i]; titleFade($('fade'), c.name, c.intro, () => {}); }
function place1(ch, x, z, yaw) { closeAll(); setCast(ch); state.x = x; state.z = z; state.yaw = yaw; state.pitch = 0; }
function startChapter1() { board.length = 0; place1(1, LANE.spots.start[0], LANE.spots.start[1], -Math.PI / 2); setLight('morning'); dress(1); setStage(10); faceFirst(); chapterTitle(0); }
function startChapter2() { place1(2, -5.5, 1.0, -1.1); setLight('noon'); dress(2); setStage(20); faceFirst(); chapterTitle(1); }   /* the town centre */
function startChapter3() { place1(3, -5.5, 1.0, -1.1); setLight('noon'); dress(3); LANE.reveal.flag(0); setStage(30); faceFirst(); chapterTitle(2); }
/* chapters 4 to 8 need the people and clips only they use: they are loaded in a quiet moment after the first place, and awaited here (usually long arrived) */
async function needLate() { if (!lateDone) toast('Loading', 3000); await Promise.all([loadLate(0), laterClips(0).catch(() => {})]); }
async function startChapter4() { await needLate(); place1('n', 1.5, 2.6, 0.39); setLight('night'); setStage(40); faceFirst(); chapterTitle(3); }
async function startChapter5() { await needLate(); place1('m', -1.6, 17.0, 0); setLight('night'); setStage(50); chapterTitle(4); }
async function startChapter6() { await needLate(); place1('k', 0, 6.0, 0); setLight('morning'); setStage(60); faceFirst(); chapterTitle(5); }
async function startChapter7() { await needLate(); place1('v', 1.5, 2.6, 0.39); setLight('night'); setStage(70); chapterTitle(6); }
async function startChapter8() { await needLate(); place1('w', 0, 6.0, 0); setLight('noon'); setStage(80); faceFirst(); chapterTitle(7); }
/* the end of the afternoon: Roy shuts the shop and everyone goes home to the street, where the bunting is up (a short fade) */
let fading = false;
function fadeTo(go, instant = false) {
  const el = $('fade') || Object.assign(document.createElement('div'), { id: 'fade' }); if (!el.parentNode) { el.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;transition:opacity .5s;pointer-events:none;z-index:40'; document.body.append(el); }
  if (instant || AUTO || !state.started || fading) { go(); return; }
  fading = true; busy = true; el.style.opacity = 1; setTimeout(() => { go(); el.style.opacity = 0; busy = false; fading = false; }, 600);
}
/* Roy sends Trevor with the little painted flag to Miss Vera's yard, in West Kingston (a short fade, like going home) */
function goYard(instant = false) { fadeTo(() => { setCast('y'); state.x = 0; state.z = 5.6; state.yaw = 0; state.pitch = 0; }, instant); }
function goHome(instant = false) { fadeTo(() => { setCast('h'); state.x = -6.4; state.z = 0.2; state.yaw = -Math.PI / 2; state.pitch = 0; dress(3, 2); LANE.reveal.flag(stage >= 33 ? 1 : 0); }, instant); }
/* Continue: back to the chapter you were in, at the step you reached; a chapter's end goes on to the next chapter; a timed scene plays again from its start */
const NEXT_AFTER = { 15: 20, 24: 30, 35: 40, 46: 50, 51: 60, 64: 70, 73: 80 };
const HOPS = { 32: () => goYard(true), 33: () => goHome(true), 42: () => enter(42, true), 62: () => enter(62, true), 71: () => enter(71, true) };
const begun = (p) => !!p && !!p.got && Object.keys(p.got).length > 0;
const canResume = (p) => !!p && Number.isFinite(p.stage) && (p.stage !== 10 || begun(p)) && p.stage !== 85 && !!STEPS[p.stage];
async function resumeFrom(p) {
  const st = NEXT_AFTER[p.stage] || p.stage, ci = chapterOf(st), C = CHAPTERS[ci];
  restoring = true; await STARTS[ci + 1](); restoring = false;   /* the chapter's first stage, without its film */
  if (st > C.first) setLight(lightOf(st));
  if (st === C.first && !(st === p.stage && begun(p))) { if (STEPS[st].wait) setStage(st); return; }
  const hop = Object.keys(HOPS).map(Number).filter((h) => h > C.first && h <= st).pop(); if (hop) HOPS[hop]();
  if (STEPS[st].wait) { setStage(st); return; }   /* a timed scene: play it again */
  stage = st; STORY.restore(p); handSync(st); if (st >= 23) LANE.reveal.bunting(1); if (st >= 33) LANE.reveal.flag(1); if (st >= 63 && st < 70) LANE.reveal.fire(st >= 64 ? 1 : 0); save();
}
const lightOf = (s) => (s >= 80 ? 'noon' : s >= 71 ? 'noon' : s >= 62 ? 'night' : s >= 60 ? 'morning' : s >= 40 ? 'night' : s >= 34 ? 'dusk' : s >= 20 ? 'noon' : 'morning');
const ENDS = [
  ['Grandma has remembered, and Trevor has listened.', 'Now Uncle Roy has work for you.'],
  ['The street is hung with bunting in black, gold and green.', 'Next: the flag itself.'],
  ['The street has sung, and a flag flies at the end of it.', 'Next: the boxing night, and the stadium.'],
  ['The stadium is full, and the lights are about to go out.', 'Next: midnight.'],
  ['The Union Jack came down, and black, gold and green went up.', 'Next: Monday morning, at school.'],
  ['Jamaica is one day old. A tree is in the ground, and a fire burns in the lane.', 'Next: seven years on.'],
  ['The pounds are finished. Dollars and cents begin.', 'Next: sixty-five years on.'],
  ['The flag, the song and the tree are all still here.', 'Thank you for playing. Everyone hoped for something. What do you hope for?'],
];
function chapterEnd(ch) {
  const next = CHAPTERS[ch];
  setTimeout(() => next ? card(`Chapter ${ch} is finished!`, ENDS[ch - 1], [...(next ? [[`Chapter ${ch + 1}: ${next.name}`, STARTS[ch + 1]]] : []), ['Read the journal', showJournal], ...(ch === 8 && hasActivities() ? [['Activities', () => openActivities()]] : []), ['Chapters', showChapters], ['Keep looking around', () => {}]]) : theEnd(() => card(`Chapter ${ch} is finished!`, ENDS[ch - 1], [...(next ? [[`Chapter ${ch + 1}: ${next.name}`, STARTS[ch + 1]]] : []), ['Read the journal', showJournal], ...(ch === 8 && hasActivities() ? [['Activities', () => openActivities()]] : []), ['Chapters', showChapters], ['Keep looking around', () => {}]]), { quick: AUTO }), 1200);
}
$('jbtn').onclick = showJournal; $('jchap').onclick = showChapters; $('tchap').onclick = showChapters;
$('reset').onclick = () => card('Start again?', ['This wipes everything, even your journal.'], [['Yes, start again', erase], ['No, keep playing', () => {}]]);
function syncSound() { $('snd').setAttribute('aria-pressed', AU.on); $('snd').setAttribute('aria-label', AU.on ? 'Sound on. Tap to turn off.' : 'Sound off. Tap to turn on.'); $('sndon').hidden = !AU.on; $('sndoff').hidden = AU.on; }
$('snd').onclick = () => { setSound(!AU.on); syncSound(); };
goalSetup({ started: () => state.started && !busy, tap: null });
addExit({ url: '../../../menu/', save, key: SAVE });   /* Exit, right of the Journal button, with an "are you sure" (engine/exit.js) */
addRecap({ restart: erase, items: [{ icon: '🕛', label: 'Midnight, 6 August 1962', page: 'midnight', img: 'recap/midnight.jpg' }, { icon: '🏳️', label: 'How the flag was chosen', page: 'flag', img: 'recap/flag.jpg' }, { icon: '📖', label: 'After independence', page: 'after', img: 'recap/after.jpg' }], open: () => { closeAll(); showJournal(); }, title: 'Chapter 8 is finished!' });   /* the shared end screen, as in every game (engine/recap.js): three journal pages, Read your journey, Chapters, Start The Story Over, Exit */

/* ---------- loading: the first place's bodies and clips first; chapters 4 to 8's people, clips and places later, in quiet moments (docs/ENGINE.md, "Loading in turn") ---------- */
const LATE_BG = new Set(['sel_police66_lo', 'girl_small', 'girl_small_b_lo', 'girl_small_c_lo', 'girl_b_lo', 'sel_boy66_c_crowd', 'sg_mp63a_crowd', 'sg_mp63b_crowd']);   /* the 2027 school's girls; the two suited men at the stadium (chapter 4) */
const EARLY_BASES = [...new Set([...Object.values(CAST).filter((c) => !c.late).map((c) => c.base), ...Object.values(BG_SPEC).flatMap((sp) => sp.who.map((w) => w.base))])].filter((b) => !LATE_BG.has(b));
const LATE_BASES = [...new Set([...Object.values(CAST).filter((c) => c.late).map((c) => c.base), ...LATE_BG])].filter((b) => !EARLY_BASES.includes(b));
let lateP = null, lateDone = false;
function loadLate(when = 2) {   /* the same promise every time, asked sooner it moves up the line (engine/loader.js queued) */
  if (lateP && when >= 1) return lateP;
  const p = Promise.all(LATE_BASES.map((b) => queued(b, when))).then((gs) => {
    gs.forEach((g, i) => { BY[LATE_BASES[i]] = g; });
    for (const id of Object.keys(CAST)) if (CAST[id].late && !P[id]) addPerson(id, BY[CAST[id].base]);
    for (const pl of Object.keys(PLACES)) makeLifeFor(pl);   /* a place built before its late bodies came gets its people now */
    SH.prepare(scene); lateDone = true;
  });
  return (lateP = lateP || p);
}
Promise.all([model('anims'), model('mb_radio'), model('mb_bike'), ...EARLY_BASES.map((b) => model(b))]).then(([anims, rad, bik, ...bodies]) => {
  setPropModels({ radio: rad.scene, bike: bik.scene });   /* the real radio and bicycle (CC BY models, src/props.js) */
  loadClips(anims);
  BY = Object.fromEntries(EARLY_BASES.map((b, i) => [b, bodies[i]]));
  for (const id of Object.keys(CAST)) if (!CAST[id].late) addPerson(id, BY[CAST[id].base]);
  for (const pl of ['street', 'yard', 'yardn', 'town']) makeLifeFor(pl);
  setCast(1); dress(1); SH.prepare(scene);   /* every mesh casts and receives, except faces (people never receive, rule 9) */
  if (!/[?&](test|shot|auto)\b/.test(location.search)) TITLE.on = true;   /* (dev tests, shots and the autoplayer skip the title picture) */
  releaseCars();   /* the real cars come now, while the title is up (engine/carmodels.js holdCars) */
  $('bar').style.width = '100%'; $('start').disabled = false; $('start').textContent = canResume(saved) ? 'Continue' : 'Start'; $('loadnote').textContent = ''; $('tchap').hidden = false;
  if (DEV) window.__in = { renderer, THREE, setLight, YARD, at: (x, z, yaw, pitch = 0) => { state.x = x; state.z = z; state.yaw = yaw; state.pitch = pitch; }, setStage, setCast, dress, LANE, TOWN, here, P, state, PLACES, loadLate, laterClips, ensure, playAnthem, lookAt, film, LOOKS, camera, STORY, ACTS, STEPS, walkRoute, startTalk, STARTS: () => STARTS, closeAll: () => closeAll(), LS, stage: () => stage, busy: () => busy, talking: () => talking, dbg: () => ({ autoTurn, busy, talking: !!talking, keys: keys.size, stick: stick.id, look: look.id, ls: LS.on }) };
  devTests();
  if (!/[?&](test|shot|auto)\b/.test(location.search)) { loadLate(2); laterClips(1); loadFolk(2); }   /* the later chapters' people and clips, in a quiet moment */
});
/* leave the title for play: from Start, Continue or a chapter picked on the title screen */
function begin() { if (state.started) return; TITLE.on = false; audioInit(); preloadAnthem(); $('title').hidden = true; $('hud').hidden = false; state.started = true; syncSound(); startHint(); showCount(S.seen); canvas.focus(); }
$('start').onclick = () => { const p = canResume(saved) ? saved : null; begin(); if (p) resumeFrom(p); else startChapter1(); };
registerActivities({ game: GAME.id, list: QUIZZES, progress: () => ({ best: 0, teacher: teacherMode, finished: stage === 85 }), sound: uiSound, quick: AUTO, chapterNames: CHAPTERS.map((c) => c.name) });   /* optional quizzes, all open at the end of the story (rule 20) */

/* ---------- dev builds only: the autoplayer, a scripted playthrough (docs/TESTING.md, section 3). ?auto=N plays from chapter N, &one stops after it. ---------- */
async function autoplay({ first = 1, one = false, log = [] } = {}) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), vis = (id) => { const e = $(id); return !!e && !e.hidden; };
  const errs = []; addEventListener('error', (e) => errs.push(String(e.message))); addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
  $('start').click(); await sleep(300);
  if (first > 1) { closeAll(); await STARTS[first](); }
  let last = -1, still = 0, ch = first;
  for (;;) {
    await sleep(120);
    if (errs.length) { log.push(...errs.map((e) => 'ERROR ' + e)); errs.length = 0; }
    if (stage !== last) { log.push(`stage ${stage}: ${$('goal').textContent.trim()}`); last = stage; still = 0; } else if ((still += 120) > 20000) { log.push('STALL at stage ' + stage); return { ok: false, why: 'stall at stage ' + stage, stalls: ['stage ' + stage] }; }
    if (vis('card')) {
      const t = $('ctitle').textContent, b = $('cbtns').querySelector('button'); log.push('card: ' + t);
      if (/is finished!$/.test(t)) { if (one || ch >= 8) return { ok: true }; ch++; }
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
  const r = await autoplay({ first: Math.max(1, Math.min(8, Number(q.get('auto')) || 1)), one: q.has('one'), log });
  log.push(`AUTO ${r.ok ? 'END' : 'FAILED: ' + r.why} at stage ${stage} after ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  const el = $('autolog'); el.hidden = false; el.textContent = log.join('\n'); document.title = r.ok ? 'AUTO END' : 'AUTO STALL';
}

/* ---------- dev builds only: the shared review hook (engine/checks.js; tools/review/story-shots.mjs, ?review=1), the same as every game's (owner, 15 December 2026:
   "Independence needs its testing hook"). next() does what the autoplayer does at each need, but the looks play in full: you stand in front of the person (the
   shared standSpot rule) facing them, or at the look's spot; the tool clicks the cards and the dialogue itself. ---------- */
function reviewHooks() {
  const last = CHAPTERS.length - 1, face = (x, z) => { state.yaw = Math.atan2(-(x - state.x), -(z - state.z)); state.pitch = 0; };
  const finishedCard = () => !$('card').hidden && /is finished!$/.test($('ctitle').textContent);
  window.__adapter = {
    flicker: (o) => flickerProbe(undefined, o),   /* surfaces that flicker in the view now (engine/flicker.js), for story-shots.mjs --flicker */
    chapters: () => CHAPTERS.map((c) => c.name),
    openChapter: async (i) => { begin(); closeAll(); await STARTS[i + 1](); },
    /* a chapter is done on its "... is finished!" card, or once the story has gone past it */
    chapterDone: (i) => chapterOf(stage) > i || (stage >= END[i] && (finishedCard() || i === last)),
    step: () => stage,
    busy: () => !!(busy || LS.on || talking || screenBusy()),
    next: () => {
      if (busy || LS.on || talking) return '';
      const pk = STORY.pick(); if (!pk) return '';
      if (P[pk.id]) { const p = P[pk.id], at = standSpot({ x: p.x, z: p.z, ry: p.m.rotation.y }, () => false) || [p.x + 1.2, p.z]; [state.x, state.z] = at; face(p.x, p.z); startTalk(p); return 'talk ' + pk.id; }
      if (ACTS[pk.id]) { [state.x, state.z] = ACTS[pk.id].at; const v = LOOKS[pk.id] && LOOKS[pk.id].view; if (v && v.look) face(v.look[0], v.look[2]); lookAt(pk.id); return 'look ' + pk.id; }
      return '';
    },
  };
}
/* ---------- dev builds only: the automatic checks (CLAUDE.md rule 8; docs/TESTING.md, section 5). ?test=audit, ?test=flow. Each prints its lines in #autolog and its count in the title. ---------- */
async function devTests() {
  if (!DEV) return;
  const q = new URLSearchParams(location.search);
  if (q.has('auto')) { runAuto(); return; }
  if (q.has('review')) reviewHooks();   /* the review tools' hook (engine/checks.js), as every game has */
  const test = q.get('test'); if (!test) return;
  const out = []; let n = 0; const all = test === 'all';
  if (test === 'audit' || all) {   /* every chapter's place with that chapter's people standing where they stand in it */
    await Promise.all([loadLate(0), laterClips(0)]);
    const pp = (p) => ({ id: p.id, x: p.x, z: p.z, m: p.m, anim: 'Idle', ground: 0, h: 1.75 * p.scale, r: p.scale < 0.9 ? 0.2 : 0.25 });
    for (const ch of [1, 2, 3, 'y', 'h', 'n', 's', 'm', 'k', 'b', 'v', 't', 'w']) {
      setCast(ch); dress(ch === 'h' || ch === 'b' ? 3 : typeof ch === 'number' ? ch : 3, 3); const PL = here();
      if (ch === 'b') PL.reveal.fire(1);
      const people = Object.values(P).filter((p) => p.m.visible).map(pp);
      const acts = Object.entries(ACTS).filter(([, a]) => a.pl.includes(place)).map(([k, a]) => ({ label: k + ' look', x: a.at[0], z: a.at[1], r: a.r }));
      const r = auditPlace({ passage: false, props: false, id: place + (ch === 'w' || ch === 'n' || ch === 'v' || ch === 'm' || ch === 'b' ? '/' + ch : ''), snap: snapMeshes(PL.group, { shown: true }), npcs: people, people, walls: PL.WALLS, groundAt: () => 0, bounds: PL.bounds || BOUNDS, start: { x: PL.spots.start[0], z: PL.spots.start[1] }, actions: [...acts, ...people.map((p) => ({ label: 'talk ' + p.id, x: p.x, z: p.z, r: 2.6 }))] });
      PL.group.updateMatrixWorld(true);   /* a tree must never touch a power line (owner, 8 December 2026): every wire point against every tree's box, with a 0.4 m margin */
      const touch = []; for (const tr of PL.trees) { const bb = treeBox(tr).expandByScalar(0.4);   /* treeBox: the tree's own box, kept before its meshes were batched (engine/flora.js) */ for (const wl of PL.wires) { const a = wl.geometry.attributes.position; for (let q = 0; q < a.count; q++) if (bb.containsPoint(new THREE.Vector3().fromBufferAttribute(a, q).applyMatrix4(wl.matrixWorld))) { touch.push('a tree at ' + tr.position.x.toFixed(1) + ',' + tr.position.z.toFixed(1) + ' touches a power line'); q = a.count; break; } } }
      /* no two people with one face or one outfit side by side (docs/PEOPLE.md 5b): the story people and the place's background people, each over where it goes */
      const W = Object.fromEntries((BG_SPEC[place] ? BG_SPEC[place].who : []).map((w) => [w.id, w]));
      const faces = faceCheck([...Object.values(P).filter((p) => p.m.visible).map((p) => ({ id: p.id, face: CAST[p.id].base, x: p.m.position.x, z: p.m.position.z, m: p.m, story: true, who: CAST[p.id].who })),
        ...(LIFES[place] ? LIFES[place].people : []).filter((q) => q.m.visible && W[q.id]).map((q) => ({ id: q.id, face: W[q.id].base, x: W[q.id].at[0], z: W[q.id].at[1], m: q.m, life: W[q.id].spec }))]);
      const hats = [...Object.values(P).filter((p) => p.m.visible), ...(LIFES[place] ? LIFES[place].people : []).filter((q) => q.m.visible)].map((p) => { const l = hatIssue(p.m); return l && p.id + ' ' + l; }).filter(Boolean);   /* nobody wears two hats (engine/audit.js hatIssue) */
      const errs = [...r.floating, ...r.inside, ...r.stuck, ...touch, ...faces, ...hats]; n += errs.length; out.push('AUDIT ' + place + ' ' + ch + ' ' + errs.length, ...errs);
    }
    setCast(1); dress(1);
    await loadFolk(0);   /* the films' own people (src/filmfolk.js): walkers measured over the street they walk (20 s), standers where they stand */
    for (const [fid, [spec]] of Object.entries(FOLK_SPEC)) {
      const pick = (want) => [].concat(want).find((b) => BY[b]) || [].concat(want)[0], ppl = [];
      (spec.walk || []).forEach(([b, sc, x, z, v], i) => ppl.push({ id: `walker ${i} (${pick(b)})`, face: pick(b), x, z, path: [[x, z], [x + v * 20, z]], scale: sc }));
      (spec.stand || []).forEach(([b, sc, x, , z], i) => ppl.push({ id: `stander ${i} (${pick(b)})`, face: pick(b), x, z, scale: sc }));
      const L = faceCheck(ppl); n += L.length; out.push('AUDIT film ' + fid + ' ' + L.length, ...L);
    }
  }
  if (test === 'flow' || all) {
    await Promise.all([loadLate(0), laterClips(0)]);
    const r = flowTest(STORY, { place: (st) => setCast(castOf(st)), start: () => ({ x: here().spots.start[0], z: here().spots.start[1] }) });
    const lines = Array.isArray(r) ? r : (r && r.lines) || [];
    for (const [k, st] of Object.entries(STEPS)) {   /* a goal that says Take, Bring or Give must show the thing in Trevor's hand (owner, 9 December 2026: "it says take newspaper to grandma.. there is no paper in hand") */
      if (!/^(Take|Bring|Give|Carry) /.test(st.goal)) continue; handSync(+k);
      if (!HAND.holding()) lines.push('step ' + k + ' "' + st.goal + '": nothing is in the hand'); else lines.push(...HAND.issues().map((x) => 'step ' + k + ': ' + x));
    }
    handSync(0);
    n += lines.length; out.push('FLOW ' + lines.length, ...lines);
  }
  const el = $('autolog'); el.hidden = false; el.textContent = out.join('\n'); document.title = test.toUpperCase() + ' ' + n;
}

/* ---------- sound with a place (engine/audio.js beds and one-shots) ---------- */
let nextSound = 4, bedT = 0;
const FLOOR = { town: 'stone', stadium: 'stone', school: 'grass', school27: 'grass' };   /* pavement and the track, the school yard grass; the lane and the yards stay earth */
function ambientSound(now, dt) {
  bedT -= dt; if (bedT <= 0) { bedT = 0.6; const b = { wind: 0.1, traffic: 0.06, crowd: 0.03 }; if (lightMode === 'dusk' || lightMode === 'night' || lightMode === 'dark') { b.cricket = 0.3; b.traffic = 0.03; } if (place === 'stadium') b.crowd = lightMode === 'dark' ? 0.02 : 0.22; mixBeds(b, { }); const day = lightMode !== 'dusk' && lightMode !== 'night' && lightMode !== 'dark'; bedLoop('ind-market', 'crowd_market', place === 'town' && day ? 0.3 : 0, 1.2); }
  if (now < nextSound || !state.started || !AU.ctx || !AU.on || AU.ctx.state !== 'running') return; nextSound = now + 5 + Math.random() * 9;   /* only when sound is on and running */
  const r = Math.random();
  if (lightMode !== 'dusk' && lightMode !== 'night' && lightMode !== 'dark' && r < 0.45) chirp(); else if (r < 0.65) dogFar(); else if (r < 0.8) hornFar();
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
      stepT -= dt * sp; if (stepT <= 0) { stepT = 1.4; stepSound(groundStep(FLOOR[place] || 'sand', state.x, state.z)); }
    }
  }
  /* the nearest person you can talk to (the talk bubble with their name shows over them: src/ui.js) */
  nearP = null; let nd = 2.6;
  if (quiet) for (const p of Object.values(P)) { if (!p.m.visible) continue; const d = Math.hypot(state.x - p.x, state.z - p.z); if (d < nd) { nd = d; nearP = p; } }
  /* people turn to face the player when near or talking, and are grounded; their clips advance */
  for (const p of Object.values(P)) {
    const want = Math.atan2(state.x - p.x, state.z - p.z);
    if (!(DEV && window.__noTurn) && (nearP === p || talking === p) && !p.hold) p.m.rotation.y += angleDiff(p.m.rotation.y, want) * Math.min(1, dt * 5);
    groundFeet(p.m); if (p.m.userData.anim) p.m.userData.anim.tick(dt);
  }
  const LIFE = lifeOn ? LIFES[place] : null; if (LIFE) { const story = Object.values(P).filter((p) => p.m.visible); LIFE.life.tick(dt, { px: state.x, pz: state.z, story, talking: talking || null, view: { x: state.x, z: state.z, yaw: state.yaw } }); for (const n of LIFE.people) { n.m.position.y = 0; } }
  for (const mx of mixers) mx.update(dt);
  if (MEM) MEM.tick(dt);   /* the 1938 street of Grandma's memory, while it plays */
  const PL = here(); PL.flagWave(t / 1000);   /* the flag stirs in the breeze, the fire flickers, the television flickers */
  if (PL.dog && PL.dog.userData.tick) PL.dog.userData.tick(t / 1000, dt);   /* the dog of the lane or the yard wanders */
  const sh = talking ? speakerHead(talking.m) : null, camY = TC.eye(1.6, sh, dt);
  if (talking) TC.step(state, { x: state.x, y: camY, z: state.z }, sh, dt);
  if (autoTurn) {   /* a moment after a story talk (the step has moved on), ease round to face where the goal goes next; any move or look cancels it */
    if (quiet && (keys.size || stick.id !== null || look.id !== null || talking)) autoTurn = null;
    else if (quiet) {
      if (autoTurn.yaw === null && performance.now() - autoTurn.t > 700) { autoTurn.yaw = STORY.faceYaw(); if (autoTurn.yaw === null) autoTurn = null; }
      if (autoTurn && autoTurn.yaw !== null) { state.yaw = easeAngle(state.yaw, autoTurn.yaw, Math.min(1, dt * 2.5)); if (Math.abs(angleDiff(state.yaw, autoTurn.yaw)) < 0.02) autoTurn = null; }
    }
  }
  MARKS.tick(t / 1000, { people: Object.values(P), show: quiet, marked: (n) => STORY.marked(n.id), near: nearP, px: state.x, pz: state.z });
  const actId = quiet ? Object.keys(ACTS).find((id) => STORY.needs(id) && Math.hypot(state.x - ACTS[id].at[0], state.z - ACTS[id].at[1]) < ACTS[id].r && ACTS[id].pl.includes(place)) : null; $('act').hidden = !actId; if (actId) $('act').textContent = LOOKS[actId].label;
  autoLook(state, camera, scene, $('act'), actId && (LOOKS[actId] || { ...ACTS[actId], manual: true }), actId, actId && ACTS[actId].at);
  hintTick(quiet); ambientSound(t / 1000, dt);
  /* the gold arrow on the ground, 2.5 s after a new goal, pointing at what the step still needs */
  const a = STORY.tick(t, quiet);
  if (a.show) guide.point(t, { x: state.x, z: state.z, tx: a.x, tz: a.z, final: a.final }); else guide.hide(t);
  if (HAND.holding()) HAND.holding().visible = !LS.on && !busy;   /* out of sight in a close-up or a film */
  if (LS.tick(dt)) { placePaper(); SH.follow(camera); if (FAST) renderer.render(scene, camera); else renderFramed(renderer, scene, camera, true); return; }   /* a look drives the camera */
  if (TITLE.on && state.started) TITLE.on = false;
  if (TITLE.on) {   /* the title's view: the camera drifts slowly down the morning lane */
    const ts = t / 1000;
    camera.position.set(TITLE.p[0] + Math.sin(ts * 0.11) * 0.45, TITLE.p[1], TITLE.p[2]); camera.lookAt(TITLE.look[0] + Math.sin(ts * 0.11) * 0.2, TITLE.look[1], TITLE.look[2]);
  } else { camera.position.set(state.x, camY, state.z); camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ'); }
  SH.follow(camera); if (FAST) renderer.render(scene, camera); else renderFramed(renderer, scene, camera, false);   /* the shared graded picture (engine/look.js) through the shared frame draw */
}
requestAnimationFrame(frame);
hudTidy();   /* the toast keeps clear of the action button and wraps its words (engine/hud.js) */
