/* games/tivoli/src/ch1.js: the walking chapters (1, Back-o-Wall; 2, the new Tivoli; 3, politics; 4, the day before; 6, after; 7, the report; 8, today). Each has a place, three people to talk to in any order, and a spot to walk to at the end.
   The WALKS table says which place and which words each chapter uses. Chapter 1, Back-o-Wall. You walk through the memory of Ivy, a girl in Back-o-Wall about 1963 (in 2010 she is the grandmother). You talk to Ivy in her yard,
   to her gran, and to a neighbour in the lane, then walk to the end of the lane. Everyone is fictional and the place is imagined (backowall.js); the journal says so.
   Nothing frightening is shown: the chapter ends with a card, not with the clearing itself. Facts: docs/games/tivoli.md "Back-o-Wall and the clearance". */
import * as THREE from 'three';
import { buildBackOWall } from './backowall.js';
import { buildNewTivoli } from './newtivoli.js';
import { buildHall } from './hall.js';   /* the community centre inside: chapters 3 and 7 */
import { streetPlace } from './street.js';
import { addNpc, clearNpcs, Talk } from './talk.js';
import { CH1, CH2, CH3, CH4, CH6, CH7, CH8 } from './content.js';
import { unlock, finishChapter, saveProgress, savedTalked } from './story.js';
import { FX } from './fx.js';
import { addLife } from './life.js';
import { release } from '../../../engine/preload.js';
import { yardDog } from '../../../engine/dogs.js';   /* one brown yard dog in the open chapters (engine/dogs.js; CC BY, credited in the game's credits) */
import { goTo, tick as followTick, stop as stopFollow } from '../../../engine/follow.js';
import { callBack, comeOver } from '../../../engine/return-talk.js';   /* people come to you (docs/STANDARD.md, "Returning people come to you") */

/* the yard dog's walk: open ground well away from the story people and the neighbours' paths. Not on the day before the operation, the days after it or the report: never a dog in a scene of
   grief or threat (engine/dogs.js). Chapters 3 and 7 are indoors. */
const DOG = { 1: [[7.2, 1.5], [5.4, 2.6], [6, 0.4]], 2: [[-4.5, 4.8], [-5.2, 3.7], [-2.9, 3.1]], 8: [[-4.5, 4.8], [-5.2, 3.7], [-2.9, 3.1]] };   /* routes found by search: every step 0.7 m clear of walls and props, 3.2 m from the story people, 2.5 m from where you start */
export const CH = { on: false, talked: {}, ended: false, id: 1 };
export const WALKS = {
  1: { build: buildBackOWall, text: CH1, order: ['ivy', 'pearl', 'roy'], loading: 'Loading Back-o-Wall.', sky: [0xdbe6ea, 0xcfdde4] },
  4: { build: streetPlace, text: CH4, order: ['brown', 'dawn', 'gran'],   /* one way home: the bus stop, the shop, Gran at the gate (it was Gran, then 40 m west and 40 m back) */ mood: 'calm', loading: 'Loading Tivoli Gardens, 2010.', sky: [0xd8e4ec, 0xcfdbe2] },
  6: { build: (o) => buildNewTivoli({ ...o, year: 2010, cast: [
    { id: 'gran', name: 'Gran Ivy', look: 'ivyGran', x: -4.5, z: -2.6, ry: 0.4, anim: 'Idle' },
    { id: 'brown', name: 'Mr Brown', look: 'brown', x: 12, z: 7.6, ry: Math.PI, anim: 'Idle' },
    { id: 'pastor', name: 'Pastor Grant', look: 'pastor', x: 29.2, z: 3.8, ry: -Math.PI / 2, anim: 'Idle' }] }), text: CH6, look: { after: 'brown', goal: 'Look at the neighbours talking together.', view: { p: [6.6, 1.5, -1.0], look: [10.3, 1.1, -4.7], fov: 42 }, lines: ['Neighbours stand close and talk low.'], murmur: true }, order: ['gran', 'brown', 'pastor'], mood: 'sad', loading: 'Loading Tivoli Gardens, 2010.', sky: [0xd8e2ea, 0xcdd8e0] },
  3: { build: (o) => buildHall({ ...o, year: 1980, cast: [   /* about 1980, inside the community centre: the dance troupe and the football club (hall.js) */
    { id: 'ivy', name: 'Ivy', look: 'ivyMum', x: -4.4, z: 1.4, ry: 0, anim: 'Idle' },
    { id: 'roy', name: 'Mass Roy', look: 'roy', x: -0.6, z: -0.9, ry: Math.PI, anim: 'Idle' },
    { id: 'coach', name: 'Coach Davis', look: 'coach', x: 5.2, z: 1.0, ry: -Math.PI / 2, anim: 'Idle' }] }), text: CH3, order: ['ivy', 'roy', 'coach'], loading: 'Loading the community centre, about 1980.', sky: [0xd6e4ee, 0xcbdbe6] },
  7: { build: (o) => buildHall({ ...o, year: 2016, cast: [   /* June 2016, inside the community centre, set out to read the report together (hall.js) */
    { id: 'gran', name: 'Gran Ivy', look: 'ivyGran', x: -3.7, z: 0.4, ry: Math.PI / 2, anim: 'Idle' },
    { id: 'brown', name: 'Mr Brown', look: 'brown', x: 0.9, z: -0.9, ry: Math.PI, anim: 'Idle' },
    { id: 'pastor', name: 'Pastor Grant', look: 'pastor', x: 5.2, z: 1.0, ry: -Math.PI / 2, anim: 'Idle' }] }), text: CH7, order: ['gran', 'brown', 'pastor'], mood: 'calm', loading: 'Loading the community centre, 2016.', sky: [0xd8e2ea, 0xcdd8e0] },
  8: { build: (o) => buildNewTivoli({ ...o, year: 2025, cast: [
    { id: 'gran', name: 'Gran Ivy', look: 'ivyGran', x: -4.5, z: -2.6, ry: 0.4, anim: 'Idle' },
    { id: 'andre', name: 'Andre', look: 'andre', x: 2.5, z: -7.6, ry: Math.PI, anim: 'Idle' },
    { id: 'kemesha', name: 'Kemesha', look: 'kemesha', x: 29.2, z: 3.8, ry: -Math.PI / 2, anim: 'Idle' }] }), text: CH8, look: { after: 'andre', goal: 'Look at the sunrise mural.', view: { p: [3.78, 4.0, -12.8], look: [1.03, 4.0, -13.0], fov: 90 }, lines: ['A sunrise is painted across the wall.'] }, order: ['gran', 'andre', 'kemesha'], loading: 'Loading Tivoli Gardens today.', sky: [0xd4e4f0, 0xc8dbe8] },
  2: { build: (o) => buildNewTivoli({ ...o, moving: true }), text: CH2, order: ['ivy', 'pearl', 'clarke'], loading: 'Loading Tivoli Gardens.', sky: [0xd6e4ee, 0xcbdbe6] },
};
const $ = (id) => document.getElementById(id);
let ORDER = WALKS[1].order, TXT = CH1;
let E = null, saved = null;

export function setupCh1(env) {
  E = env;
}
const goalNow = () => { const i = ORDER.findIndex((id) => !CH.talked[id]); return TXT.goals[i < 0 ? 3 : i]; };

export async function begin(id = 1, opts = {}) {
  CH.lookPending = false;
  leaveChapter();   // Chapter selection can interrupt a walk; remove its people and scenery first.
  const W = WALKS[id]; CH.id = id; ORDER = W.order; TXT = W.text;
  const { scene, state, WALLS, renderer } = E; E.audioInit(); $('title').hidden = true; $('fightload').firstElementChild.textContent = W.loading; $('fightload').hidden = false;
  const shadows = !matchMedia('(pointer: coarse)').matches && !/[?&]noshadow/.test(location.search), pl = W.build({ shadows });   /* phones draw no shadows; &noshadow measures a computer as a phone draws (?test=all budget) */
  saved = { hidden: scene.children.filter((c) => c.visible && !c.isLight), fog: scene.fog, bg: scene.background, lights: scene.children.filter((c) => c.isLight).map((l) => [l, l.intensity]), shadow: renderer.shadowMap.enabled, wasWalls: WALLS.slice() };
  saved.hidden.forEach((c) => (c.visible = false)); saved.lights.forEach(([l]) => (l.intensity = l.isDirectionalLight ? 0 : pl.indoors ? 2.4 : 1.9));   /* indoors there is no sun, so a little more ambient keeps faces readable (?test=faces needs 75) */
  scene.background = new THREE.Color(W.sky[0]); scene.fog = new THREE.Fog(W.sky[1], 30, 190); if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  scene.add(pl.group); CH.place = pl; WALLS.length = 0; WALLS.push(...pl.walls);
  CH.talked = {}; CH.ended = false; for (const k of (opts.talked || savedTalked(id))) if (ORDER.includes(k)) CH.talked[k] = true;   /* a saved game: the people you had talked to stay talked to */
  for (const n of pl.npcs) { const npc = await addNpc({ ...n, ground: pl.groundAt ? pl.groundAt(n.x, n.z) : 0, lines: TXT.talk[n.id], later: TXT.later[n.id], mood: W.mood }); if (CH.talked[n.id]) npc.talked = 1; }
  saveProgress(id, Object.keys(CH.talked));
  CH.life = await addLife(id, pl, scene, { phone: matchMedia('(pointer: coarse)').matches || /[?&]noshadow/.test(location.search) });   /* &noshadow: measure as a phone (?test=all budget) */   /* the neighbours who are not in the story (life.js) */
  CH.story = Talk.npcs.map((n) => ({ x: n.x, z: n.z, m: n.body }));
  $('fightload').hidden = true;
  state.x = pl.start.x; state.z = pl.start.z; state.yaw = pl.start.yaw; state.pitch = 0; state.camY = 1.58; state.started = true; E.setBusy(!!opts.defer);   /* held still under the title card until reveal() */
  if (DOG[id]) { CH.dog = yardDog({ points: DOG[id], seed: 20 + id }); pl.group.add(CH.dog); } else CH.dog = null;
  CH.on = true;
  if (!opts.defer) reveal();   /* a chapter that came in under its title card (main.js startChapter) is revealed when the card has gone */
}
/* The chapter's opening words are on its black title card (main.js), read after the name and date, as in every game: nothing is written over the scene.
   The goal, the buttons and the tip come only when the card has gone, so the goal never shows on the same screen as the chapter title (owner, 30 November 2026). */
export function reveal() {
  if (!CH.on) return; E.setBusy(false);
  $('hud').hidden = false; E.setGoal(goalNow()); if (E.onStart) E.onStart(CH.id);
}
export function guideTarget() {
  if (CH.on && CH.lookPending) return CH.lookAt;   /* where the helper arrow points: the next person to talk to, then the place where the walk ends */
  if (!CH.on || CH.ended) return null; const id = ORDER.find((k) => !CH.talked[k]);
  if (!id) { const e = CH.place.endSpot; return [e.x, e.z]; } const n = Talk.npcs.find((x) => x.id === id); return n ? [n.x, n.z] : null;
}
export function onTalked(npc) {   /* each finished talk moves the goal on */
  CH.talked[npc.id] = true; saveProgress(CH.id, Object.keys(CH.talked)); E.setGoal(goalNow());
  const L = WALKS[CH.id].look;
  if (L && L.after === npc.id && E.look) {
    const chapter = CH.id;
    CH.lookPending = true;
    CH.lookAt = [E.state.x, E.state.z];
    E.setGoal(L.goal);
    Promise.resolve(E.look(L)).then(() => {
      if (CH.on && CH.id === chapter && !CH.ended) { CH.lookPending = false; E.setGoal(goalNow()); sendHome(npc); callNext(); }
    });
    return;
  }   /* a look moment after this talk (main.js playLook) */
  sendHome(npc); callNext();
}
/* After the talk, whoever came over to you walks back to where they were (owner, 1 December 2026: "after he finished speaking he can go back to where he was coming from").
   A moment later, so they stand facing you for a while first (engine/ambient.js afterTalk), by the same walk as coming over (engine/follow.js goTo, round walls, never into you). */
function sendHome(n) {
  const h = n.cameFrom, ch = CH.id; if (!h || !E.summon || n.fol) return; n.cameFrom = null;
  const go = (tries = 0) => {
    if (!CH.on || CH.id !== ch || CH.ended) return;
    if (Talk.open || !E.clear()) { if (tries < 60) setTimeout(() => go(tries + 1), 1000); return; }   /* another talk or a card is open: wait for it, then walk home (a review finding: it gave up for good) */
    if (Math.hypot(n.x - h.x, n.z - h.z) < 0.8) { if (n.amb) n.amb.held = false; return; }
    if (n.amb) n.amb.held = true;
    goTo(n, h.x, h.z, { speed: 1.2, space: 0, face: h.ry, done: () => { stopFollow(n); if (n.amb) n.amb.held = false; } });
  };
  setTimeout(go, 2600);
}
/* The second person comes to you (owner, 30 November 2026: "too repetitive going back and forth between people, and the rule about them coming to you doesn't seem to be used
   here"). When the next person in the story is across the place, they walk up to you and the talk starts where you stand (engine/return-talk.js comeOver, engine/follow.js
   goTo, round the walls), so you are not sent back and forth. The first person you walk to; the last stands where the chapter's walk ends, so that one is still a walk. Chapter 4 is
   a walk home and stays one. A test run does not do it (the autoplayer walks itself). */
const COMES = [1, 2, 3, 6, 7, 8], FAR = 8;
function callNext() {
  if (!E.summon || !COMES.includes(CH.id) || CH.ended) return; const i = ORDER.findIndex((k) => !CH.talked[k]); if (i < 1 || i >= ORDER.length - 1) return;
  const n = Talk.npcs.find((x) => x.id === ORDER[i]), { state } = E, ch = CH.id; if (!n || n.talked || Math.hypot(state.x - n.x, state.z - n.z) < FAR) return;
  E.setGoal(n.name + ' is coming over to talk to you.');
  const blocked = (x, z, r) => CH.place.walls.some((w) => x + r > w[0] && x - r < w[2] && z + r > w[1] && z - r < w[3]);
  if (!n.cameFrom) n.cameFrom = { x: n.x, z: n.z, ry: n.body.rotation.y };   /* where they came from: they walk back after the talk (sendHome) */
  const bring = () => comeOver(n, { px: state.x, pz: state.z, goTo: (m, x, z, o) => goTo(m, x, z, { ...o, speed: 1.5 }), talk: () => { stopFollow(n); if (!CH.on || CH.id !== ch || n.talked) return; if (Math.hypot(state.x - n.x, state.z - n.z) > 3.6) { bring(); return; } E.summon(n); } });
  CH.world = { blocked }; callBack({ still: () => CH.on && CH.id === ch && !CH.ended && !n.talked, clear: () => !Talk.open && E.clear(), talk: bring });
}
function walkers(dt) {   /* whoever is walking over to you (engine/follow.js): kept out of walls, stopped while a card or a talk is open */
  const { state } = E, blocked = CH.world && CH.world.blocked; if (!blocked) return;
  for (const n of Talk.npcs) if (n.fol) followTick(n, E.clear() ? dt : 0, { px: state.x, pz: state.z, walls: CH.place.walls, bounds: CH.place.bounds, blocked, others: [...Talk.npcs, ...(CH.life ? CH.life.people : [])], talking: Talk.open, place: (p) => { p.body.position.x = p.x; p.body.position.z = p.z; p.body.userData.ground = CH.place.groundAt ? CH.place.groundAt(p.x, p.z) : 0; } });   /* the ground under them as they walk: without it Andre sank into the kerb (owner, 1 Dec 2026) */
}
export function tick(dt) {
  if (CH.on) walkers(dt);
  if (!CH.on || CH.ended || Talk.open || CH.lookPending) return; const { state } = E, e = CH.place.endSpot;
  if (ORDER.every((id) => CH.talked[id]) && Math.hypot(state.x - e.x, state.z - e.z) < e.r) endChapter();
}
function endChapter() {
  CH.ended = true; finishChapter(CH.id); E.uiSound('goal'); E.setGoal('');
  E.chapterEnd(CH.id, TXT.end);   /* the end card with Next chapter (main.js), as in every game */
}

export function leaveChapter() {
  if (!CH.on) return;
  if (CH.dog) { CH.dog.removeFromParent(); CH.dog = null; }
  const { scene, state, WALLS, renderer } = E, gone = [CH.place.group, ...Talk.npcs.map((n) => n.body), ...(CH.life ? CH.life.people.map((n) => n.m) : [])];
  $('chcard').hidden = true; clearNpcs(); if (CH.life) CH.life.clear(); CH.life = null; scene.remove(CH.place.group); CH.on = false; CH.place = null;
  for (const o of gone) release(o, scene);   /* engine/preload.js: the place and its people are built afresh next time, so their graphics memory is let go now (phones reload the page when it runs out) */
  saved.hidden.forEach((c) => (c.visible = true)); saved.lights.forEach(([l, v]) => (l.intensity = v)); scene.fog = saved.fog; scene.background = saved.bg; renderer.shadowMap.enabled = saved.shadow; WALLS.length = 0; WALLS.push(...saved.wasWalls);
  state.started = false; state.camY = 0; E.setBusy(false); $('hud').hidden = true; $('title').hidden = false;
}
/* the background people, once a frame AFTER the game's mixers (the engine turns their heads on top of the clip): they keep clear of you and the story people */
export function lifeTick(dt) {
  if (CH.on && CH.dog) CH.dog.userData.tick(performance.now() / 1000, dt);
  if (!CH.on || !CH.life) return; const { state } = E;
  CH.life.life.tick(dt, { px: state.x, pz: state.z, story: CH.story, talking: null, view: { x: state.x, z: state.z, yaw: state.yaw } });
  const T = CH.place.traffic; if (__DEV__) window.__traffic = T; if (T) {   /* chapter 4's cars (street.js addTraffic): they wait for anyone in their lane, and you cannot walk through one */
    const who = [{ x: state.x, z: state.z }, ...Talk.npcs.map((n) => n.body.position), ...CH.life.people.map((n) => n.m.position)]; T.tick(dt, who);
    const { WALLS } = E; WALLS.length = CH.place.walls.length; for (const b of T.solids()) WALLS.push([b.x0 - 0.2, b.z0 - 0.2, b.x1 + 0.2, b.z1 + 0.2]);
  }
  turnLimit(CH.life.people, dt);
}
/* nobody spins: a body turns at most 200 degrees a second standing and 315 walking, whatever turned it (Kendal's turnLimit, games/kendal/src/main.js); a seated person keeps the seat's facing */
const WALKING = /^(Walk|WalkM|WalkM2|Run|RunM2|SadWalk|Carry)/;
function turnLimit(people, dt) {
  for (const n of people) { const m = n.m; if (!m.visible || m.userData.seatAnchor || !(dt > 0)) { n._ry = undefined; continue; } if (n._ry === undefined) { n._ry = m.rotation.y; continue; }
    const c = n.ctl || m.userData.anim, walk = c && c.cur && WALKING.test(c.cur.getClip().name), lim = (walk ? 5.5 : 3.5) * dt; let e = m.rotation.y - n._ry; e = Math.atan2(Math.sin(e), Math.cos(e));
    if (Math.abs(e) > lim) m.rotation.y = n._ry + Math.sign(e) * lim; n._ry = m.rotation.y; }
}
/* who you have talked to in this chapter, and the order of the people (for the test hooks and the save) */
/* the one person the story needs now: the next in ORDER not yet talked to. Only they get a talk sign (engine/marks.js) */
export const storyNeeds = (id) => CH.on && !CH.ended && !CH.lookPending && ORDER.find((k) => !CH.talked[k]) === id;
export const talkedNow = () => ORDER.filter((k) => CH.talked[k]), orderNow = () => ORDER.slice();
/* dev only (?chapter=1 or 2, &at=talked): start the chapter; &at=end jumps to the end card */
export function devSkip(what) { if (what === 'talked') for (const id of ORDER) CH.talked[id] = true; if (what === 'end') { for (const id of ORDER) CH.talked[id] = true; endChapter(); } }
