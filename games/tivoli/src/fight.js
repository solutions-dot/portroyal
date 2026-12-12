import { advanceFilmTime, sharedVoice } from '../../../engine/filmvoice.js';
import { cineBars } from '../../../engine/cinebars.js';
import { SHOW_CARD, addSceneWarningOptions, sceneIsCalm, endSceneWarning, centreCard } from '../../../engine/scene-warning.js';
import { showCinematicSkip } from '../../../engine/cine.js';
/* games/tivoli/src/fight.js: the May 2010 street scene (chapter 5, "the days"), a directed scene like the Kendal crash. CLAUDE.md rule 4 allows it for Tivoli only, with these limits,
   all kept here: it starts only from an opt-in card ("Read what happened instead" is the other choice); you watch from a window and never hold or fire a weapon; there is no blood;
   NOBODY IS HIT (dust only lands on walls and ground, never on a person); gunmen are shown only far away behind the barricade and unidentified; there are no numbers and no one is
   shown firing first (both sides open fire together); and straight after, a card says plainly that people died and that people disagree about what happened (docs/games/tivoli.md "The dispute").
   The street is made up (street.js). What the soldiers, police and gunmen do here is general (take cover, fire, duck, move up), not a record of any real event.
   Calm mode turns off flashes' glare, the shake and dust size, and makes the sound much quieter.

   How the people are directed (rewritten 16 November 2026 after the owner saw police aim back at their own men and soldiers "running in place and shooting"):
   - Each person has a plan: walk in, stand ready, react at the first shots, run to a cover spot, fight there until a set time, perhaps run on to a cover further up.
   - Moving and firing never mix. A person moves only in a walking or running clip, at the speed that clip's own stride gives (walk.js pace and strideOf), so the
     feet neither slide nor tread air; when they arrive they stop and change to a still clip. Firing uses still clips only: FireStand over a low wall or a car,
     FireKneel at a car's or van's corner, a kneeling pistol aim (clips.js). ShootRifle, a run-and-shoot clip, is never used here.
   - At cover a person rests crouched, then rises and fires a short burst, then drops back. Every burst first picks a target on the other side with a clear line:
     no one of their own side within CLEAR (13 degrees) of it and nearer than it. If no target is clear (a friend ran forward), they stay down. During a burst, if a
     friend comes within that cone, the burst stops at once.
   - Facing: the clips turn the body inside them (aim.js), so the body is turned by faceFor() until the WEAPON points at the target, not the hips.
   - ?test=scene (scenecheck.js) runs the whole scene several times and checks every armed person every quarter second: aim toward the other side, never at their
     own side, no running clip while standing still, no still clip while moving, and walking or running at the speed the clip's stride gives. */
import * as THREE from 'three';
import { groundFeet } from '../../../engine/anim.js';
import { LOOKS, BODIES, loadBase, makeBody } from './cast.js';
import { arm, disarm, modeOf, weaponTick, PISTOL_CLIPS } from './weapons.js';
import { pose, POSES } from './clips.js';
import { pace, strideOf } from './walk.js';
import { buildStreet } from './street.js';
import { release } from '../../../engine/preload.js';
import { aimDir, faceFor, wrap } from './aim.js';
import { FX, flash, puff, kick, updateFx, shakeOffset } from './fx.js';
import * as SFX from './sfx.js';
import { sfx } from '../../../engine/sfx.js';
import { cue, chapterChime } from '../../../engine/audio.js';
import { finishChapter } from './story.js';
import { makeHelicopter, loadHelicopter, spinRotors, flyAlong, rotorSound } from '../../../engine/helicopter.js';

export const FIGHT = { on: false, T: 0, contact: false, bodies: [], actors: [], hidden: [], env: null, street: null, cleanup: null };
const END = 46, W = -Math.PI / 2, E = Math.PI / 2;   /* the clock runs from -4 (the quiet start) to 46 s; a body faces +z, so facing west (-x) is -pi/2 */
export const CONTACT = 9, CLEAR = 13 * Math.PI / 180, WALK_V = 1.3, RUN_V = 3.0;
const TINTS = [{ Shirt: 0x3a3a40, Breeches: 0x39486c }, { Shirt: 0x6a2a2a, Breeches: 0x2c2c30 }, { Shirt: 0x2e4a3a, Breeches: 0x3c4660 }, { Shirt: 0x8a8a8e, Breeches: 0x30303a }, { Shirt: 0x24242a, Breeches: 0x4a5a7c }];
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- cover: which clip a person rests in and which they fire in, by the kind of cover ----------
   wall: crouched behind a low wall or a car (CrouchIdle, hidden), standing to fire over it (FireStand).
   kneel: on one knee at the corner of a car or van (KneelReady), firing round it (FireKneel). pistol: crouched, then a kneeling two-handed pistol aim.
   guard: on one knee at the back, watching a side street; never fires. */
const COVER = {
  wall: { rest: 'CrouchIdle', fire: 'StandFire' },
  kneel: { rest: 'KneelReady', fire: 'CrouchFire' },
  pistol: { rest: 'CrouchIdle', fire: 'PistolKneelFire' },
  guard: { rest: 'KneelReady', fire: null },
  gunman: { rest: 'CrouchIdle', fire: 'StandFire' },
  gunmanPistol: { rest: 'CrouchIdle', fire: 'PistolFire' },
};
/* cover spots (east, the soldiers' side, of each thing; street.js): the low wall A (x -2, z -4.5 to -0.3), the green car (x -0.2 to 4.2, z 1.05 to 2.75),
   the low wall B (x -11, z 0.8 to 4.4), the blue van (x -19.4 to -14.6, z -3.45 to -1.75), and the parked yellow minibus at the back (x 15.2 to 20, north kerb) */
const AROUND_A = [[-1.0, 0.3], [-2.8, 0.3]];   /* round the south end of wall A, which runs across the north half of the street */

/* ---------- people: who, where they start, and their plan ----------
   steps: { walk: [[x, z], ...] } | { ready: true } (stand until the shooting starts) | { react: true } (a moment's start at the first shots)
        | { burst: s } (fire from where they stand, at the first shots) | { run: [[x, z], ...], cover: kind } | { fight: untilT } (rest and fire at this cover until the scene clock reaches untilT) */
const FORCES = [
  { look: 'soldier', kind: 'rifle', from: [19, -3.6], plan: [{ walk: [[7.6, -3.6]] }, { ready: true }, { burst: 1.4 }, { run: [[-0.81, -3.7]], cover: 'wall' }, { fight: 21 }, { run: [...AROUND_A, [-14.0, -1.35]], cover: 'kneel' }, { fight: 99 }] },
  { look: 'policeCamo', kind: 'rifle', from: [21.5, -3.0], plan: [{ walk: [[9.2, -3.0]] }, { ready: true }, { react: true }, { run: [[-0.81, -2.6]], cover: 'wall' }, { fight: 99 }] },
  { look: 'soldier', kind: 'rifle', from: [24.5, -3.9], plan: [{ walk: [[11.0, -3.9]] }, { ready: true }, { react: true }, { run: [[-0.81, -1.5]], cover: 'wall' }, { fight: 25 }, { run: [...AROUND_A, [-13.6, -3.95]], cover: 'kneel' }, { fight: 99 }] },
  { look: 'police', kind: 'rifle', from: [27.5, -2.4], plan: [{ walk: [[13.6, -2.4]] }, { ready: true }, { react: true }, { run: [[-0.81, -0.65]], cover: 'wall' }, { fight: 99 }] },
  { look: 'soldier', kind: 'rifle', from: [19.5, 3.3], plan: [{ walk: [[8.0, 3.3]] }, { ready: true }, { burst: 1.2 }, { run: [[4.6, 3.2]], cover: 'kneel' }, { fight: 27 }, { run: [[-9.77, 3.7]], cover: 'wall' }, { fight: 99 }] },
  { look: 'soldier', kind: 'rifle', from: [22.5, 2.3], plan: [{ walk: [[9.8, 2.3]] }, { ready: true }, { react: true }, { run: [[5.09, 1.9]], cover: 'wall' }, { fight: 99 }] },
  { look: 'police', kind: 'pistol', from: [20.8, 0.9], plan: [{ walk: [[8.8, 0.9]] }, { ready: true }, { react: true }, { run: [[4.55, 0.6]], cover: 'pistol' }, { fight: 99 }] },
  { look: 'police', kind: 'pistol', from: [25.5, 1.2], plan: [{ walk: [[16.2, -1.6]] }, { ready: true }, { react: true }, { run: [[14.65, -3.8]], cover: 'pistol' }, { fight: 27.6 }, { run: [[-9.77, 2.5]], cover: 'pistol' }, { fight: 99 }] },
  { look: 'policeCamo', kind: 'rifle', from: [29.5, 3.6], plan: [{ walk: [[15.2, 3.6]] }, { ready: true }, { react: true }, { run: [[14.3, -2.3]], cover: 'guard', face: W + 0.75 }, { fight: 99 }] },
].map((s) => ({ ...s, side: 'forces' }));
const GUNMEN = [[-29.2, -3.0, true], [-29.6, -1.2, false], [-29.2, 0.8, true], [-29.8, 2.4, false], [-29.4, 3.8, true]].map(([x, z, rifle], i) => ({
  look: 'gunman', kind: rifle ? 'rifle' : 'pistol', from: [x, z], lo: true, tint: TINTS[i % TINTS.length], side: 'gunmen',
  plan: [{ hidden: true }, { cover: rifle ? 'gunman' : 'gunmanPistol' }, { fight: 99 }] }));
export const PEOPLE = [...FORCES, ...GUNMEN];

/* ---------- cards (the HTML is in index.html) ---------- */
const $ = (id) => document.getElementById(id);
let titleTimer, endTimer, hideSkip;
export function openCard() {
  /* the opt-in card is off in every game, Tivoli included (owner, 27 November 2026): the Mature 13+ label on the menu, and the game being hidden from the Kids profile, are the warning */
  if (!SHOW_CARD) { begin(); return; }
  $('fightcard').hidden = false; $('title').hidden = true;
  addSceneWarningOptions($('fightoptions'), $('fbegin'), $('fread'), begin, () => {
    show('readcard'); centreCard($('readcard')); finishChapter(5); $('freadnext').focus();   /* the standard What happened card: short paragraphs, Go on (engine/scene-warning.js) */
  });
}
/* leaving the scene from outside (a chapter change, the dev views): the voice stops, the street goes, no title */
export function leave() { if (FIGHT.env && FIGHT.env.stopVoice) FIGHT.env.stopVoice(); finish(false); }
function show(id) { for (const c of ['fightcard', 'readcard', 'aftercard']) $(c).hidden = c !== id; }

/* ---------- running it ---------- */
async function load() { await Promise.all([...BODIES, 'civilian2010'].flatMap((b) => [loadBase(b), loadBase(b + '_lo')])); }
export function wire(env) {
  FIGHT.env = env;
  $('fback').onclick = () => { show('fightcard'); openCard(); };
  $('freadexit').onclick = () => { $('readcard').hidden = true; $('title').hidden = false; };
  $('fnext').onclick = () => { if (env.stopVoice) env.stopVoice(); finish(false); if (env.next) env.next(); };   /* Next chapter, as at the end of every other chapter */
  $('freadnext').onclick = () => { $('readcard').hidden = true; if (env.next) env.next(); };
}
export async function begin() {
  const { scene, audioInit, renderer, camera } = FIGHT.env; const previousFov = camera.fov; audioInit(); show('none'); $('title').hidden = true; $('fightcard').hidden = true; $('fightload').hidden = false; await load(); $('fightload').hidden = true;
  FX.calm = sceneIsCalm(); FX.shake = 0; await loadHelicopter();   /* the real helicopter model, fetched before the street is built */
  FIGHT.hidden = scene.children.filter((c) => c.visible && !c.isLight); FIGHT.hidden.forEach((c) => (c.visible = false));
  FIGHT.fog = scene.fog; FIGHT.bg = scene.background; scene.background = new THREE.Color(0xdbe6ea); scene.fog = new THREE.Fog(0xcfdde4, 70, 270);
  const shadows = !matchMedia('(pointer: coarse)').matches, st = buildStreet({ shadows }); FIGHT.street = st; scene.add(st.group, FX.group); const H = FIGHT.heli || (FIGHT.heli = makeHelicopter({ model: true })); H.visible = false; scene.add(H); FIGHT.rotor = rotorSound();   /* a helicopter overhead (heli() below) */
  FIGHT.lights = scene.children.filter((c) => c.isLight && c !== st.sun).map((l) => [l, l.intensity]); FIGHT.lights.forEach(([l]) => (l.intensity = l.isDirectionalLight ? 0 : 1.9));   /* the street has its own sun */
  FIGHT.shadowWas = renderer.shadowMap.enabled; if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  FIGHT.actors = []; FIGHT.bodies = []; FIGHT.contact = false; FIGHT.T = -4; FIGHT.shot = -1; FIGHT.ended = false;
  for (const s of PEOPLE) {
    const look = LOOKS[s.look], bodyId = (s.look === 'gunman' ? 'civilian2010' : look.base) + (s.lo ? '_lo' : ''), b = makeBody({ ...look, bodyId, tint: s.tint, x: s.from[0], z: s.from[1], ry: s.side === 'gunmen' ? E : W, anim: s.side === 'gunmen' ? pose('CrouchIdle') : pose('AdvanceReady') });
    if (s.look !== 'gunman') b.traverse((o) => { if (o.isMesh && o.material.name === 'ArmBandText' && s.look !== 'policeCamo') o.visible = false; });
    b.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(b); arm(b, s.kind, scene); b.userData.weapon.carry = 'ready'; FIGHT.bodies.push(b);
    b.visible = s.side !== 'gunmen';   /* the gunmen are not seen until the shooting starts; the soldiers and police walk in from behind the camera */
    FIGHT.actors.push({ s, b, bodyId, side: s.side, kind: s.kind, plan: s.plan, i: 0, t: 0, cur: null, cover: null, st: 'rest', stT: rnd(0.4, 2.2), shotT: rnd(0.15, 0.6), target: null, react: rnd(0.05, 0.7), speed: 0, wp: 0 });
  }
  FIGHT.curtain = makeCurtain(); scene.add(FIGHT.curtain); FIGHT.said = -1;
  FIGHT.on = true; SFX.ambience(true, FX.calm); $('windowframe').hidden = false;
  const fade = $('fade'); fade.style.transition = 'none'; fade.style.opacity = 1; fade.hidden = false;
  fade.getBoundingClientRect();
  requestAnimationFrame(() => { if (FIGHT.on && !FIGHT.ended) { fade.style.transition = 'opacity 1.5s'; fade.style.opacity = 0; } });
  $('fighttitle').hidden = false; cineBars(true); hideSkip = showCinematicSkip(() => { sharedVoice().stopVoice(); complete(); }, { bed: 'event' }); $('hud').hidden = true;
  clearTimeout(titleTimer); titleTimer = setTimeout(function hideTitleWhenQuiet() { if (sharedVoice().active()) titleTimer = setTimeout(hideTitleWhenQuiet, 100); else $('fighttitle').hidden = true; }, 4200);
  FIGHT.cleanup = () => { hideSkip?.(); scene.remove(st.group, FX.group, FIGHT.curtain); FIGHT.curtain = null; for (const b of FIGHT.bodies) { disarm(b); scene.remove(b); } FIGHT.hidden.forEach((c) => (c.visible = true)); FIGHT.lights.forEach(([l, v]) => (l.intensity = v)); renderer.shadowMap.enabled = FIGHT.shadowWas; scene.fog = FIGHT.fog; scene.background = FIGHT.bg; camera.fov = previousFov; camera.updateProjectionMatrix(); FX.items.length = 0; FX.group.clear(); };
}
function finish(showTitle = true) {
  clearTimeout(titleTimer); clearTimeout(endTimer); clearTimeout(capTimer); cineBars(false);
  SFX.ambience(false); endSceneWarning();
  if (FIGHT.heli) { FIGHT.heli.visible = false; FIGHT.heli.removeFromParent(); } if (FIGHT.rotor) { FIGHT.rotor.stop(); FIGHT.rotor = null; }
  const gone = FIGHT.cleanup ? [FIGHT.street.group, ...FIGHT.bodies] : [];
  if (FIGHT.cleanup) FIGHT.cleanup(); FIGHT.cleanup = null; for (const o of gone) release(o, FIGHT.env.scene);   /* engine/preload.js: the street and its people are built afresh next time, so their graphics memory is let go */ FIGHT.on = false;
  for (const id of ['aftercard', 'windowframe', 'fighttitle', 'fade', 'fightcap']) $(id).hidden = true;
  $('title').hidden = !showTitle;
}
function complete() {
  if (!FIGHT.on) return;
  FIGHT.ended = true;
  finish(false);
  show('aftercard'); finishChapter(5); chapterChime('close'); cue('sad');   /* the bell every chapter end rings (engine/audio.js) */
  const card = $('aftercard'); if (FIGHT.env.readCard) FIGHT.env.readCard(card.querySelector('h2').textContent, [...card.querySelectorAll('p')].map((p) => p.textContent));   /* read aloud, as every card is (engine/storyvoice.js) */   /* a soft, sad phrase under the after card (about 70 civilians and one soldier died) */
  $('fnext').focus();
}

/* ---------- each person ---------- */
function play(a, name) { const clip = POSES[name] ? pose(name) : name; if (a.cur === clip) return clip; a.cur = clip; a.b.userData.anim.play(clip); return clip; }
function next(a) { a.i = Math.min(a.i + 1, a.plan.length - 1); a.t = 0; a.wp = 0; }
const others = (a, side) => FIGHT.actors.filter((o) => o !== a && o.b.visible && (side ? o.side === side : o.side !== a.side));
function turnTo(a, yaw, dt, rate = 5) { const b = a.b; let e = wrap(yaw - b.rotation.y); const m = rate * dt; b.rotation.y = wrap(b.rotation.y + Math.max(-m, Math.min(m, e))); return Math.abs(e); }
/* the targets for this side: the other side's people (the gunmen behind the barricade are targets even while crouched out of sight; their spot is known) */
function targets(a) { return a.side === 'forces' ? FIGHT.actors.filter((o) => o.side === 'gunmen') : FIGHT.actors.filter((o) => o.side === 'forces' && o.b.visible); }
/* how close a line from a to the point (x, z) passes a person of a's own side who is nearer than that point (radians; Infinity if no one is in front) */
function clearance(a, x, z) {
  const p = a.b.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz); let best = Infinity;
  for (const o of others(a, a.side)) { const ox = o.b.position.x - p.x, oz = o.b.position.z - p.z, od = Math.hypot(ox, oz); if (od < 0.01 || od > d) continue; if (ox * dx + oz * dz <= 0) continue; best = Math.min(best, Math.abs(wrap(Math.atan2(ox, oz) - yaw))); }
  return best;
}
/* Nobody fires through a vehicle (owner, 29 November 2026: "Don't want them shooting into the vehicle"). The line from where the weapon is held (its height
   in the cover's fire clip) to the target's chest must miss every car, van and minibus in the street (street.js solids, kind 'vehicle'). */
const FIRE_H = { StandFire: 1.5, CrouchFire: 1.08, PistolKneelFire: 1.05, PistolFire: 1.42 }, _ray = new THREE.Ray(), _box = new THREE.Box3(), _hit = new THREE.Vector3();
export function lineBlocked(a, x, z, from = null) {
  const sol = FIGHT.street && FIGHT.street.solids; if (!sol) return false;
  const p = a.b.position, C = COVER[a.cover], h = FIRE_H[C && C.fire] || 1.3, yaw = Math.atan2(x - p.x, z - p.z);
  const o = from || new THREE.Vector3(p.x + Math.sin(yaw) * 0.45, h, p.z + Math.cos(yaw) * 0.45), t = new THREE.Vector3(x, 1.15, z), d = t.clone().sub(o), L = d.length(); d.normalize(); _ray.set(o, d);
  for (const v of sol) { if (v.kind !== 'vehicle') continue; _box.min.set(v.x0 - 0.05, v.y0 ?? 0, v.z0 - 0.05); _box.max.set(v.x1 + 0.05, (v.y1 ?? 1.5) + 0.02, v.z1 + 0.05); if (_ray.intersectBox(_box, _hit) && _hit.distanceTo(o) < L) return true; }
  return false;
}
const lineOK = (a, o) => clearance(a, o.b.position.x, o.b.position.z) > CLEAR && !lineBlocked(a, o.b.position.x, o.b.position.z);
function pickTarget(a) {
  const ok = targets(a).map((o) => ({ o, c: clearance(a, o.b.position.x, o.b.position.z) })).filter((t) => t.c > CLEAR && !lineBlocked(a, t.o.b.position.x, t.o.b.position.z));
  return ok.length ? ok[(Math.random() * ok.length) | 0].o : null;
}
/* the way a person at cover looks between bursts: toward the target on the other side with the clearest line (kept while it stays clear), or the guard's side street */
function restYaw(a) {
  if (a.face !== undefined && a.cover === 'guard') return a.face;
  const p = a.b.position, opp = FIGHT.actors.filter((o) => o.side !== a.side); let mx = 0, mz = 0; for (const o of opp) { mx += o.b.position.x; mz += o.b.position.z; } mx /= opp.length || 1; mz /= opp.length || 1;
  const mid = Math.atan2(mx - p.x, mz - p.z), dirTo = (o) => Math.atan2(o.b.position.x - p.x, o.b.position.z - p.z), inArc = (o) => Math.abs(wrap(dirTo(o) - mid)) < 60 / 57.3, clear = (o) => lineOK(a, o);
  /* the target: kept while its line stays clear and it stays within 60 degrees of the middle of the other side (people move up and the middle moves);
     otherwise the clearest line among those in that arc, or among all if none there is clear */
  let best = a.next && clear(a.next) && inArc(a.next) ? a.next : null;
  if (!best) { const all = targets(a), near = all.filter((o) => inArc(o) && clear(o)); let bc = -1; for (const o of near.length ? near : all) { const c = clearance(a, o.b.position.x, o.b.position.z); if (c > bc) { bc = c; best = o; } } a.next = best; }
  if (!best) return mid;
  const off = wrap(dirTo(best) - mid); return wrap(mid + Math.max(-60 / 57.3, Math.min(60 / 57.3, off)));   /* at rest, never more than 60 degrees off the middle */
}
function moveAlong(a, pts, clipName, v, dt, camera) {
  const b = a.b, tgt = pts[a.wp]; if (!tgt) return true;
  const dx = tgt[0] - b.position.x, dz = tgt[1] - b.position.z, dist = Math.hypot(dx, dz);
  if (dist < 0.05) { a.wp++; return a.wp >= pts.length; }
  const clip = play(a, clipName), ctl = b.userData.anim, ts = pace(b, ctl, v), c = ctl.cur.getClip(), stride = strideOf(b, c), sp = stride > 0.05 ? ts * stride / c.duration : v;   /* the ground speed the clip's own stride gives at the pace it can play */
  a.speed = sp; const step = Math.min(dist, sp * dt); b.position.x += dx / dist * step; b.position.z += dz / dist * step;
  turnTo(a, Math.atan2(dx, dz), dt, 5.5);   /* at most 315 degrees a second while moving (Kendal's turn limit; it was 516, a spin at a corner: ?test=heads) */
  a.stepT = (a.stepT || 0) - dt; if (a.stepT <= 0 && camera) { a.stepT = clip === pose('AdvanceReady') ? 0.5 : 0.22; const dc = b.position.distanceTo(camera.position); if (dc < 40) SFX.step(Math.max(-0.9, Math.min(0.9, (b.position.clone().project(camera).x) * 0.8)), 0.16 * (1 - dc / 40), FX.calm); }   /* footsteps, louder when near */
  return false;
}
function muzzle(a) {
  const w = a.b.userData.weapon; w.mesh.updateWorldMatrix(true, false); return new THREE.Vector3(0, w.kind === 'rifle' ? 0.062 : 0.045, w.kind === 'rifle' ? 0.69 : 0.18).applyMatrix4(w.mesh.matrixWorld);
}
function fire(a, camera) {
  if (a.target && lineBlocked(a, a.target.b.position.x, a.target.b.position.z, muzzle(a))) { a.held = (a.held || 0) + 1; return; }   /* the last word: from the real muzzle, a shot that would pass through a vehicle is not fired */
  if (a.target) (FIGHT.shotLog || (FIGHT.shotLog = [])).push({ a, T: FIGHT.T, through: lineBlocked(a, a.target.b.position.x, a.target.b.position.z, muzzle(a)) });   /* ?test=scene: checked again from the real muzzle, so the test still fails if the guard above is ever lost */
  const p = muzzle(a), d = p.distanceTo(camera.position), ndc = p.clone().project(camera), rifle = a.kind === 'rifle';
  flash(p, rifle ? 0.55 : 0.4); SFX.shot(Math.max(-0.9, Math.min(0.9, ndc.x * 0.8)), Math.min(1, d / 55), FX.calm, rifle ? 'rifle' : 'pistol'); kick(d < 25 ? 1 : 0.4);
  if (Math.random() < 0.45) { const sp = FIGHT.street.spots, set = a.side === 'gunmen' ? sp.dust : sp.dustFar, q = set[(Math.random() * set.length) | 0]; puff(new THREE.Vector3(q[0] + rnd(-0.3, 0.3), q[1], q[2] + rnd(-0.3, 0.3)), rnd(0.7, 1.3)); }
}
/* turn so that what the check and the eye see (the weapon in the hands, or the chest) points along yaw: measured from the body itself, not
   worked out from the clip, so a pose's own twist never leaves the aim a few degrees off */
function aimAt(a, yaw, dt, rate = 3) { const b = a.b, d = aimDir(b); return turnTo(a, wrap(b.rotation.y + wrap(yaw - Math.atan2(d.x, d.z))), dt, rate); }
/* resting and firing at a cover spot: rest (crouched, facing the clearest target) -> rise (turn the last bit until the weapon will point at it) -> fire (a burst) -> rest */
function atCover(a, st, T, dt, camera) {
  const C = COVER[a.cover], endSoft = T > 43 ? Math.max(0, 1 - (T - 43) / 1.5) : 1, b = a.b, p = b.position; a.speed = 0; a.stT -= dt;
  const fireClip = C.fire ? pose(C.fire) : null, restClip = pose(C.rest);
  if (a.st === 'rest') {
    const y = restYaw(a), yr = faceFor(a.bodyId, a.kind, restClip, y), yf = fireClip ? faceFor(a.bodyId, a.kind, fireClip, y) : yr;
    if (a.kind === 'pistol' && PISTOL_CLIPS.test(restClip)) {   /* a rest that holds the pistol up: lower it to turn to a new target, raise it once facing it */
      const e = Math.abs(wrap(faceFor(a.bodyId, a.kind, restClip, a.next ? Math.atan2(a.next.b.position.x - p.x, a.next.b.position.z - p.z) : y) - b.rotation.y)); a.low = a.low ? e > 0.08 : e > 0.25;
      const ya = a.next ? Math.atan2(a.next.b.position.x - p.x, a.next.b.position.z - p.z) : y;   /* a raised pistol aims at the target itself */
      if (a.low) { play(a, 'CrouchIdle'); turnTo(a, faceFor(a.bodyId, a.kind, restClip, ya), dt, 3); } else { play(a, C.rest); aimAt(a, ya, dt); }
    } else { play(a, C.rest); aimAt(a, y, dt, FIGHT.T - (a.downAt ?? -9) < 1 ? 4.0 : 3); }   /* 4.0 rad/s is 229 degrees a second: under the 240 on-the-spot limit (it was 4.5, 258: ?test=heads found ten crouching people spinning faster than that) */   /* just down from a burst: turn back from the side-on firing stance a little faster. The chest faces where they look, measured (it was half way to the fire clip's facing, which could leave it 75 degrees off) */   /* a rest that holds the weapon up (the kneeling pistol) points it straight at the target; otherwise half way between the rest clip's facing and the fire clip's, so the chest faces the other side and the feet swivel little when they rise */
    if (a.stT > 0) return;
    if (a.low) return;   /* still turning with the pistol down */
    if (T >= st.fight) { next(a); return; }   /* time to move on: only from a rest, never in the middle of a burst */
    if (!fireClip || endSoft <= 0.05) { a.stT = rnd(1, 2); return; }
    const t = a.next; if (!t || !lineOK(a, t)) { a.stT = rnd(0.8, 1.6); return; }   /* no clear line (a friend, or a vehicle, in the way): stay down a little longer */   /* no clear line: stay down a little longer */
    a.target = t; a.st = 'rise'; a.stT = 1; return;
  }
  const tp = a.target.b.position, yaw = Math.atan2(tp.x - p.x, tp.z - p.z), blocked = clearance(a, tp.x, tp.z) <= CLEAR || lineBlocked(a, tp.x, tp.z);
  if (a.st === 'rise') {   /* still crouched: turn until the fire clip will point at the target, then stand and fire */
    /* turn, still crouched, until the FIRE clip will point the weapon at the target (owner, 29 November 2026: "the policeman in front looks like he is firing
       behind him"). Turning by the chest here, then standing after a one second timeout whatever the error, raised the weapon 65 to 70 degrees off (the fire
       clip has its own twist) and swung it across the street, away from the gunmen, before it came round. Now the weapon only comes up once it will be
       within about 6 degrees (20 after the second, longer wait); a rest that holds the weapon up turns by the weapon itself, as before. */
    play(a, C.rest); if (blocked) { a.st = 'rest'; a.stT = rnd(1, 2); return; }   /* no clear line: stay down, facing the other side; turn into the stance only for a shot that can be taken */
    const up = modeOf(a.b) === 'hands', err = up || !fireClip ? aimAt(a, yaw, dt) : turnTo(a, faceFor(a.bodyId, a.kind, fireClip, yaw), dt, 3);
    if (err < 0.1 || (a.stT <= 0 && err < 0.35)) { a.st = 'fire'; a.stT = rnd(1.6, 3.4); a.fireT = 0; a.shotT = rnd(0.35, 0.7); }
    else if (a.stT < -2) { a.st = 'rest'; a.downAt = FIGHT.T; a.stT = rnd(0.8, 1.6); }   /* could not come round (a wall, a car): stay down and choose again */
    return;
  }
  /* firing */
  if (blocked) { a.st = 'rest'; a.downAt = FIGHT.T; a.stT = rnd(1.2, 2); play(a, C.rest); return; }   /* a friend in the way: lower at once, before this frame's raise */
  play(a, C.fire); a.fireT += dt; const err = a.fireT > 0.35 ? aimAt(a, yaw, dt) : turnTo(a, faceFor(a.bodyId, a.kind, fireClip, yaw), dt, 3);   /* once the weapon is up, aim by the weapon itself */
  if (a.fireT > 0.35 && err > 0.45) { a.st = 'rise'; a.stT = 1; play(a, C.rest); return; }   /* a raised weapon well off the target never stays up: lower it and turn first */
  if (blocked || a.stT <= 0) { a.st = 'rest'; a.downAt = FIGHT.T; a.stT = blocked ? rnd(1.2, 2) : (T > 30 ? rnd(0.9, 2.4) : rnd(1.4, 3.8)); return; }   /* the last ten seconds are busier: shorter rests between bursts */   /* a friend in the way: stop at once */
  if (err < 0.08 && a.fireT > 0.45 && endSoft > 0) { a.shotT -= dt; if (a.shotT <= 0) { fire(a, camera); a.shotT = rnd(0.25, 0.75) / Math.max(0.35, endSoft); } }
}
export function tick(dt, holdVoice = true) {
  if (!FIGHT.on || FIGHT.freeze || FIGHT.ended) return; const { camera } = FIGHT.env; FIGHT.T = advanceFilmTime(FIGHT.T, FIGHT.T + dt, CAPS, END - 2, holdVoice && sharedVoice().active()); const T = FIGHT.T;
  if (!FIGHT.contact) SFX.quietLife(dt, FX.calm);
  narrate(T);
  if (!FIGHT.contact && T >= CONTACT) { FIGHT.contact = true; SFX.ambience(false); }   /* both sides open fire together: no one is shown firing first; the street's ordinary sounds stop */
  for (const a of FIGHT.actors) {
    const st = a.plan[a.i]; a.t += dt; const b = a.b;
    if (st.hidden) { b.visible = false; if (FIGHT.contact && a.t > 0) next(a); continue; }
    if (st.walk) { if (moveAlong(a, st.walk, 'AdvanceReady', WALK_V, dt, camera)) next(a); continue; }
    if (st.ready) { a.speed = 0; play(a, 'ReadyIdle'); turnTo(a, faceFor(a.bodyId, a.kind, pose('ReadyIdle'), W), dt, 2); if (FIGHT.contact) next(a); continue; }
    if (st.react) { a.speed = 0; if (a.t > a.react) next(a); continue; }   /* a moment's start before running (they keep the clip they had) */
    if (st.run) { if (moveAlong(a, st.run, 'RunLow', RUN_V, dt, camera)) { a.cover = st.cover; a.face = st.face; a.st = 'rest'; a.stT = rnd(0.8, 2.2); next(a); } continue; }
    if (st.burst) { a.speed = 0; if (!a.target) a.target = pickTarget(a); if (!a.target || a.t > st.burst) { next(a); continue; } const fc = pose('StandFire'), p = b.position, tp = a.target.b.position; if (clearance(a, tp.x, tp.z) <= CLEAR || lineBlocked(a, tp.x, tp.z)) { play(a, 'ReadyIdle'); next(a); continue; } const err = turnTo(a, faceFor(a.bodyId, a.kind, fc, Math.atan2(tp.x - p.x, tp.z - p.z)), dt, 4); play(a, err < 0.15 ? 'StandFire' : 'ReadyIdle'); if (a.cur === pose('StandFire') && a.t > 0.75) aimAt(a, Math.atan2(tp.x - p.x, tp.z - p.z), dt, 4);   /* the rifle comes up only once he faces the target (it used to rise while he was still turning) */ if (clearance(a, tp.x, tp.z) <= CLEAR || lineBlocked(a, tp.x, tp.z)) { next(a); continue; } if (err < 0.08 && a.t > 0.4) { a.shotT -= dt; if (a.shotT <= 0) { fire(a, camera); a.shotT = rnd(0.25, 0.5); } } continue; }   /* the first shots, from where they stand, then they run for cover */
    if (st.cover) { b.visible = true; a.cover = st.cover; a.st = 'rest'; a.stT = rnd(0.2, 1.6); next(a); continue; }
    if (st.fight !== undefined) atCover(a, st, T, dt, camera);
  }
  updateFx(dt);
  heli(dt, T);
  if (T > 12 && T < 38 && Math.random() < dt * 0.35) SFX.rattle(rnd(-0.8, 0.8), FX.calm);   /* more fighting, further off */
  if (T >= END - 2) { FIGHT.ended = true; SFX.ambience(false); $('fade').style.transition = 'opacity 2s'; $('fade').style.opacity = 1; SFX.ring(FX.calm); endTimer = setTimeout(complete, 2600); }
}
/* A helicopter overhead (22 November 2026, owner's request). The Security Minister said the troops that took the area were "backed by helicopters"
   (Voice of America, 25 May 2010; docs/games/tivoli.md). No source says how many, of what kind, or what they did, so the scene shows only one,
   high up, passing over: it never fires and nothing comes from it. The model is the shared stand-in shape (engine/helicopter.js). It crosses the
   sky as the soldiers walk in, and again far off at the end, where the wide shots can see it. Its sound grows as it comes nearer. */
const HELI = [
  { t0: -3, t1: 10, A: new THREE.Vector3(90, 34, -46), B: new THREE.Vector3(-170, 30, -22) },
  { t0: 36, t1: 47, A: new THREE.Vector3(-190, 30, 60), B: new THREE.Vector3(-80, 26, -70) },
];
const EAR = new THREE.Vector3(16.5, 4.8, 8.9);
/* the close shot of the helicopter (0 to 5 s) looks nearer than the 56 m it really is, so its rotor is turned up while that shot is on and eased back as it flies off */
const closeUp = (T) => 1 + 1.5 * Math.max(0, Math.min(1, (T + 0.5) / 1)) * Math.max(0, Math.min(1, (6 - T) / 2.5));
function heli(dt, T) {
  const H = FIGHT.heli; if (!H) return; const p = HELI.find((h) => T >= h.t0 && T <= h.t1);
  H.visible = !!p; let near = 0;
  if (p) { flyAlong(H, p.A, p.B, (T - p.t0) / (p.t1 - p.t0)); spinRotors(H, dt); near = Math.max(0, 1 - H.position.distanceTo(EAR) / 220); }
  if (FIGHT.rotor) { if (p) FIGHT.rotor.at(H.position, FIGHT.env.camera, dt, { gain: (FX.calm ? 0.35 : 1) * closeUp(T) }); else FIGHT.rotor.level(0, 0.6);   /* placed where it is and heard from the camera: louder, brighter, panned and pitched as it passes (engine/helicopter.js) */
    FIGHT.rotor.muffle(Math.max(0, Math.min(1, (T - 39.2) / 3.6))); }   /* muffled as the curtains close */
}
/* what runs after the mixers: feet on the ground, and the camera */
/* The camera (owner, 29 November 2026: "show a close up of the helicopter flying in.. something closer on ground to show the police and soldiers from street
   view. And only at the last part perhaps the pull back behind curtain scene"). It opens on the child's balcony (the first floor of the cream flats on the
   south side, x 16.5, y 4.8, z 8.9, looking west), follows the helicopter in close, goes down to the pavement as the soldiers and police come in and again
   behind the green car, returns to the balcony, and at the end pulls back through the balcony door as Gran Ivy's curtains close. Nobody is hit in any shot;
   the gunmen stay far off behind the barricade. */
const SHOTS = [
  { t: -4, pos: [16.5, 4.8, 8.9], look: [-12, 1.3, -0.6], fov: 58, drift: [-0.3, 0, -0.05] },
  { t: 0, pos: [16.5, 4.8, 8.9], track: 'heli', follow: 0.72, lead: 8, fov: 24 },   /* the helicopter, close, as it passes over: the camera turns with it but slower, so it crosses the picture from the first frame (owner, 11 December 2026: it hung still for a moment before moving off; a camera locked on it never shows it move) */
  { t: 5, pos: [1.2, 1.4, 6.9], look: [18, 1.2, -2.6], fov: 44, drift: [0, 0, 0] },   /* the south pavement: the soldiers and police come down the street */
  { t: 12, pos: [16.5, 4.8, 8.9], look: [2, 0.9, -0.6], fov: 34, drift: [-0.2, 0.02, 0] },
  { t: 18, pos: [10.5, 1.0, 3.6], look: [-12, 1.0, 0.5], fov: 42, drift: [-0.15, 0, 0] },   /* low, behind the green car where they took cover */
  { t: 24, pos: [16.5, 4.8, 8.9], look: [-8, 1.1, -0.4], fov: 26, drift: [-0.3, 0, -0.05] },
  { t: 31, pos: [16.5, 4.8, 8.9], look: [-26, 1.5, 0], fov: 16, drift: [-0.3, 0, 0] },
  { t: 37, pos: [16.5, 4.75, 8.9], to: [16.6, 4.75, 9.95], dur: 4.5, look: [11, 2.4, -5], fov: 60 },   /* out through the doorway, so the curtains close across the view */   /* back through the door, the curtains close */
];
/* the spoken lines, each also on screen (rule 17; engine/storyvoice.js through env.speak). From what the game and its sources already say. */
const CAPS = [
  [-3.5, 'A street in West Kingston. It is made up. The day was real.', 4.2, true],
  [0.6, 'A helicopter flies over Tivoli Gardens.'],
  [5.6, 'Soldiers and police come down the street.'],
  [9.6, 'Then the shooting starts. It is very loud.'],
  [37.4, 'Gran Ivy pulls you back inside.'],
];
let capTimer = null;
function narrate(T) {
  let k = -1; for (let i = 0; i < CAPS.length; i++) if (T >= CAPS[i][0]) k = i;
  if (k === FIGHT.said || k < 0) return; FIGHT.said = k; const [, text, , titled] = CAPS[k];
  if (FIGHT.env.speak) FIGHT.env.speak(text);
  if (titled) return;   /* the first line is the title text already on screen (#fighttitle) */
  const c = $('fightcap'); c.textContent = text; c.hidden = false; clearTimeout(capTimer); capTimer = setTimeout(function hideWhenQuiet() { if (sharedVoice().active()) capTimer = setTimeout(hideWhenQuiet, 100); else c.hidden = true; }, 4200);
}
/* Gran Ivy's curtains in the balcony doorway: two printed cotton panels on a rail between two door posts. They are only shown for the last shot. */
function makeCurtain() {
  const g = new THREE.Group(); g.visible = false; const X0 = 16.6, Z = 9.45, Y0 = 3.18, H = 2.3;
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, 128, 256); for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 128; x += 32) { c.fillStyle = 'rgba(70,110,140,0.55)'; c.beginPath(); c.arc(x + 8, y + 12, 6, 0, 6.283); c.fill(); c.fillStyle = 'rgba(200,120,80,0.5)'; c.beginPath(); c.arc(x + 8, y + 12, 2.5, 0, 6.283); c.fill(); }
  c.fillStyle = 'rgba(60,40,20,0.12)'; for (let x = 0; x < 128; x += 16) c.fillRect(x, 0, 6, 256);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 3);
  const cloth = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.95 }), wood = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.9 });
  const panel = () => { const geo = new THREE.PlaneGeometry(1.0, H, 16, 4), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 18) * 0.04); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, cloth); m.position.set(X0, Y0 + H / 2, Z + 0.06); g.add(m); return m; };
  g.userData.L = panel(); g.userData.R = panel(); g.userData.X0 = X0;
  for (const dx of [-0.88, 0.88]) { const j = new THREE.Mesh(new THREE.BoxGeometry(0.1, H + 0.15, 0.12), wood); j.position.set(X0 + dx, Y0 + (H + 0.15) / 2, Z); g.add(j); }
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 6), wood); rail.rotation.z = Math.PI / 2; rail.position.set(X0, Y0 + H + 0.02, Z + 0.06); g.add(rail);
  g.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; });
  return g;
}
const ease = (k) => k * k * (3 - 2 * k), _h0 = new THREE.Vector3(), _hd = new THREE.Vector3(), _hl = new THREE.Vector3(), _hv = new THREE.Vector3();
export function after(now) {
  if (!FIGHT.on) return; const { camera } = FIGHT.env; for (const b of FIGHT.bodies) if (b.visible) groundFeet(b);
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (FIGHT.T >= SHOTS[i].t) k = i; const sh = SHOTS[k], u = FIGHT.T - sh.t;
  if (FIGHT.shot !== k) { FIGHT.shot = k; camera.fov = sh.fov; camera.updateProjectionMatrix(); }
  const so = shakeOffset(now), H = FIGHT.heli;
  if (sh.track === 'heli' && H && H.visible) { camera.position.set(sh.pos[0] + so[0], sh.pos[1] + so[1], sh.pos[2] + so[2]);
    const tall = camera.aspect < 1, f = tall ? Math.max(sh.follow ?? 1, 0.93) : (sh.follow ?? 1), p = HELI.find((h) => sh.t >= h.t0 && sh.t <= h.t1);
    if (f < 1 && p) { const k0 = (sh.t - p.t0) / (p.t1 - p.t0); _h0.lerpVectors(p.A, p.B, k0); _hd.subVectors(p.B, p.A).normalize();   /* aim a little ahead of where it started, then turn with a part of its flight (a tall phone screen sees so little sideways that it follows it almost fully, or it would leave the picture) */
      _hl.copy(_h0).addScaledVector(_hd, tall ? 0 : sh.lead || 0).addScaledVector(_hv.subVectors(H.position, _h0), f); camera.lookAt(_hl); }
    else camera.lookAt(H.position); }
  else if (sh.to) { const e = ease(Math.min(1, Math.max(0, u / sh.dur))); camera.position.set(sh.pos[0] + (sh.to[0] - sh.pos[0]) * e + so[0], sh.pos[1] + (sh.to[1] - sh.pos[1]) * e + so[1], sh.pos[2] + (sh.to[2] - sh.pos[2]) * e + so[2]); camera.lookAt(sh.look[0], sh.look[1], sh.look[2]); }
  else { const d = sh.drift || [0, 0, 0], L = sh.look || [-12, 1.3, -0.6]; camera.position.set(sh.pos[0] + d[0] * u * 0.4 + so[0], sh.pos[1] + d[1] * u + so[1], sh.pos[2] + d[2] * u * 0.4 + so[2]); camera.lookAt(L[0], L[1], L[2]); }
  /* the curtains: open at first, drawn across from both sides as the camera comes back through the door */
  const C = FIGHT.curtain; if (C) { C.visible = FIGHT.T >= 36.5; if (FIGHT.T >= 39.2 && !C.userData.slid) { C.userData.slid = true; sfx('cloth', { pan: 0.2, vol: 0.9 }); }   /* the cloth slides on its rail as the curtains close (kit) */ const c = ease(Math.min(1, Math.max(0, (FIGHT.T - 39.2) / 3.6))), gap = 1.5 * (1 - c), X0 = C.userData.X0;
    C.userData.L.position.x = X0 - gap / 2 - 0.5; C.userData.R.position.x = X0 + gap / 2 + 0.5; const sw = Math.sin(now / 600) * 0.03; C.userData.L.rotation.y = sw; C.userData.R.rotation.y = -sw; }
}

/* dev only (?scene=fight&at=22): jump the scene forward to a moment, playing it quickly, so a picture can be taken there */
/* jump the scene on (the player skips ahead, or a dev view): every step poses the bodies AND their weapons, as the frame loop does. Without weaponTick here
   the aim (aimDir reads where the weapon points) was measured from weapons left where they were, so after a skip people faced 60 to 70 degrees off their
   targets with their weapons raised (owner, 29 November 2026: "the policeman in front looks like he is firing behind him"). */
export function skip(to) { while (FIGHT.on && !FIGHT.freeze && !FIGHT.ended && FIGHT.T < to) { tick(0.05, false); for (const b of FIGHT.bodies) { b.userData.anim.mx.update(0.05); if (b.visible) groundFeet(b); weaponTick(b); } } }

/* for the place audit: every spot a person stands at (their start and the end of each walk or run, where they stop or take cover), and every walk and run as a route
   (auditPlace checks a body every 30 cm along each route, so nobody runs through a car or a wall) */
export function positions() {
  const out = []; PEOPLE.forEach((a, n) => { out.push({ id: a.look + n + ' start', x: a.from[0], z: a.from[1], anim: 'Idle' }); a.plan.forEach((st, i) => { const pts = st.walk || st.run; if (pts) { const q = pts[pts.length - 1]; out.push({ id: a.look + n + ' step ' + i, x: q[0], z: q[1], anim: 'Idle' }); } }); });
  return out;
}
export function routes() {
  const out = []; PEOPLE.forEach((a, n) => { let at = a.from; a.plan.forEach((st, i) => { const pts = st.walk || st.run; if (!pts) return; out.push({ id: a.look + n + (st.run ? ' runs' : ' walks') + ' (step ' + i + ')', pts: [at, ...pts], what: st.run ? 'runs' : 'walks' }); at = pts[pts.length - 1]; }); });
  return out;
}
