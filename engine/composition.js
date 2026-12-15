import { firstHit, solids, sceneSolids } from './lens-check.js';
import { Vector3, Box3, Ray } from 'three';

// The draw pass borrows the lens and position for one frame. Game physics,
// hit testing and authored shots keep their own camera.
const pending = new WeakMap();
// The scene each camera last drew, so the talk camera can look for a ceiling.
const scenes = new WeakMap();
export const sceneOf = (camera) => scenes.get(camera);
export function queueConversation(camera, shot) { pending.set(camera, shot); }
/* the talk this camera is about to draw, if any, without taking it (engine/look.js lights the speaker from it) */
export const talkShotOf = (camera) => pending.get(camera);

export function cancelConversation(camera) {
  const shot = pending.get(camera);
  if (shot) {
    shot.T.relax = 0;
    shot.T.back = 0;
    shot.T.direction = shot.T.probe = shot.T.lens = shot.T.sight = null;
    shot.T.aside?.set(0, 0, 0);
  }
  pending.delete(camera);
}

export function panelTop() {
  if (typeof document === 'undefined') return 1;
  const panel = document.getElementById('dialogue');
  if (!panel || panel.hidden) return 1;
  const rect = panel.getBoundingClientRect();
  return rect.height ? Math.max(.25, Math.min(1, rect.top / innerHeight)) : 1;
}

/* the bottom of the top button row (restart, sound, Journal, Exit), as a share of the screen's height, when it reaches over the middle of the screen where
   the speaker's head is framed; 0 when it does not (a wide screen, where the row sits off to the right). On a narrow landscape screen (640 by 360) the
   row runs to the middle and the head sat right under it (Kemp's Hill review, 13 December 2026: Ama's head close to the buttons). Any visible button in
   the HUD's top third counts, so every game's own row (#topr, Bog Walk's #topright) is found without naming it. */
let _hud = { at: -1e9, lo: 0 };
export function hudTop() {
  if (typeof document === 'undefined' || typeof innerHeight === 'undefined') return 0;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - _hud.at < 250) return _hud.lo;   /* read a few times a second, not on every frame's three framings */
  const W = innerWidth, H = innerHeight; let lo = 0;
  for (const b of document.querySelectorAll('#hud button')) {
    if (b.closest('#dialogue')) continue;
    const r = b.getBoundingClientRect();
    if (!r.width || !r.height || r.top > H * .3 || r.left > W * .6 || r.right < W * .4) continue;
    lo = Math.max(lo, r.bottom / H);
  }
  _hud = { at: now, lo: Math.min(.3, lo) };
  return _hud.lo;
}

export function composition(distance, top, aspect, base, lo = hudTop()) {
  let eyes = Math.min(.33, top * .39);
  if (lo) eyes = Math.min(top * .46, Math.max(eyes, lo + .13));   /* the eyes come down far enough that the hair clears the buttons, never so far that the hands meet the panel */
  const target = aspect < .85 ? Math.max(60, base - 6) : 52;
  // Leave room below the eyes for gestures and above them for hair.
  const half = Math.max(.62 / Math.max(.1, top - eyes - .05), .22 / Math.max(.08, eyes - .07), lo ? .16 / Math.max(.07, eyes - lo - .03) : 0) / 2;
  const fov = Math.min(88, Math.max(target, 2 * Math.atan2(half, distance) * 180 / Math.PI));
  return { eyes, fov, distance: Math.max(1.7, Math.min(2.3, half / Math.tan(target * Math.PI / 360))) };
}

// Sweep the lens footprint through scenery. Animated skeleton bounds are
// refreshed on each probe so a crossing bystander can shorten the camera move.
// The two halves are kept apart: scenery does not move, so drawConversation casts
// its nine rays only when the camera's move changes; people are boxes, cheap to
// check every tenth of a second (12 December 2026: the rays, cast ten times a
// second against every triangle of the ground, made talks feel heavy on desktop).
const OFFSETS = [[0,0],[-.22,0],[.22,0],[0,-.18],[0,.18],[-.22,-.18],[.22,-.18],[-.22,.18],[.22,.18]];
export function sceneryRoom(scene, origin, direction, length, scenery = sceneSolids(scene)) {
  let room = length;
  const side = new Vector3(direction.z, 0, -direction.x).normalize(), from = new Vector3();
  for (const [x,y] of OFFSETS) {
    from.copy(origin).addScaledVector(side, x); from.y += y;
    const hit = firstHit(from, direction, length + .22, scene, scenery);
    if (hit) room = Math.min(room, Math.max(0, hit.distance - .22));
  }
  return room;
}
const _box = new Box3(), _v = new Vector3(), _ray = new Ray();
export function peopleRoom(scene, origin, direction, length) {
  let room = length;
  const skeletons = new Set();
  _ray.set(origin, direction);
  scene.traverseVisible(o => {
    if (!o.isSkinnedMesh || !o.skeleton || skeletons.has(o.skeleton)) return;
    for (let parent = o; parent; parent = parent.parent) {
      if (parent.isCamera || parent.userData.noAudit) return;
    }
    skeletons.add(o.skeleton); _box.makeEmpty();
    const bones = o.skeleton.bones;
    for (const bone of bones) if (!bone.parent?.isBone) bone.updateWorldMatrix(true, true);   /* each root once, its bones with it */
    for (const bone of bones) _box.expandByPoint(_v.setFromMatrixPosition(bone.matrixWorld));
    _box.expandByScalar(.22);
    if (_box.containsPoint(origin)) { room = 0; return; }
    const hit = _ray.intersectBox(_box, _v);
    if (hit) room = Math.min(room, Math.max(0, hit.distanceTo(origin) - .2));
  });
  return room;
}
export function clearance(scene, origin, direction, length) {
  return Math.min(sceneryRoom(scene, origin, direction, length, solids(scene)), peopleRoom(scene, origin, direction, length));
}

/* a clear view of the speaker (12 December 2026, Sangster: "Right by Sangster's office door. Another conversation happens without framing the person
   in view"; the lens stood inside the open door leaf). The talk camera is your eye, wherever you stood when you tapped. If scenery stands between the lens
   and the speaker's face, or crowds the sides of the shot close by (within 0.9 m at 17 degrees off the line to the face, 0.6 m at 34 degrees: a door leaf, a post, a partition's edge), the camera steps to the nearest
   spot that sees the face clearly: sideways up to 0.9 m and in up to 0.8 m, never through a wall to get there, never nearer than COVER_NEAR to the speaker,
   and the view turns with it so the face stays where the framing put it. It eases there and back like the rest of the talk move. A person standing
   between you and the speaker counts as well (13 December 2026, Garvey: the pressman stood between you and Marcus Garvey, and the whole talk was the
   back of his head): each body is a box round its bones, the speaker's own box (the one round the face) is left out, and the camera is never put inside
   a body. A bystander walking through the camera's way back is handled by peopleRoom. */
export const SIGHT_NEAR = 0.45;
const SIDES = [0, .3, -.3, .6, -.6, .9, -.9], INS = [0, .4, .8];
function bodiesAround(scene, head) {   /* boxes round the bones of every body in sight but the speaker's (and the camera's own, if it has one) */
  const out = [], skeletons = new Set(), at = new Vector3(head.x, head.y, head.z);
  scene.traverseVisible(o => {
    if (!o.isSkinnedMesh || !o.skeleton || skeletons.has(o.skeleton)) return;
    for (let parent = o; parent; parent = parent.parent) if (parent.isCamera || parent.userData.noAudit) return;
    skeletons.add(o.skeleton);
    const box = new Box3();
    for (const bone of o.skeleton.bones) if (!bone.parent?.isBone) bone.updateWorldMatrix(true, true);
    for (const bone of o.skeleton.bones) box.expandByPoint(_v.setFromMatrixPosition(bone.matrixWorld));
    box.expandByScalar(.12);
    if (!box.isEmpty() && !box.containsPoint(at)) out.push(box);
  });
  return out;
}
function bodyInWay(bodies, c, head) {   /* the face, and the chest below it where the hands talk (rule 19), must both be clear */
  if (!bodies?.length) return false;
  const hit = new Vector3();
  for (const box of bodies) if (box.containsPoint(c)) return true;
  for (const dy of [0, -.4]) {
    const to = new Vector3(head.x - c.x, head.y + dy - c.y, head.z - c.z), L = to.length(); if (L < .4) continue;
    const ray = new Ray(c, to.normalize());
    for (const box of bodies) if (ray.intersectBox(box, hit) && hit.distanceTo(c) < L - .3) return true;
  }
  return false;
}
function seesFace(scene, c, head, scenery, bodies) {
  if (bodyInWay(bodies, c, head)) return false;
  for (const dy of [0, -.2]) {
    _v.set(head.x - c.x, head.y + dy - c.y, head.z - c.z); const L = _v.length(); if (L < .4) continue;
    if (firstHit(c, _v.clone().normalize(), L - .3, scene, scenery)) return false;
  }
  const yaw = Math.atan2(head.x - c.x, head.z - c.z);
  for (const [t, near] of [[-.3, SIGHT_NEAR * 2], [.3, SIGHT_NEAR * 2], [-.6, SIGHT_NEAR * 1.33], [.6, SIGHT_NEAR * 1.33]]) if (firstHit(c, new Vector3(Math.sin(yaw + t), 0, Math.cos(yaw + t)), near, scene, scenery)) return false;   /* nothing filling the sides of the shot close by */
  return true;
}
export function sightSpot(scene, p, head, scenery = sceneSolids(scene)) {
  if (!head || !Number.isFinite(head.y)) return new Vector3();
  const bodies = bodiesAround(scene, head);
  if (seesFace(scene, p, head, scenery, bodies)) return new Vector3();
  const to = new Vector3(head.x - p.x, 0, head.z - p.z), d = to.length(); if (d < .3) return new Vector3();
  to.normalize(); const side = new Vector3(to.z, 0, -to.x);
  for (const f of INS) for (const sx of SIDES) {
    if (!sx && !f) continue;
    if (d - f < 1.25) continue;   /* COVER_NEAR in engine/talk-cam.js */
    const off = new Vector3().addScaledVector(side, sx).addScaledVector(to, f), L = off.length(), c = p.clone().add(off);
    if (firstHit(p, off.clone().normalize(), L + .2, scene, scenery)) continue;   /* the way there is open */
    if (seesFace(scene, c, head, scenery, bodies)) return off;
  }
  return new Vector3();
}
const _UP = new Vector3(0, 1, 0);
export function drawConversation(camera, scene, render) {
  scenes.set(camera, scene);
  const shot = pending.get(camera);
  if (!shot) return render();
  pending.delete(camera);
  const { head, T, dt } = shot;
  const returning = !T.on || T.held;
  if (!returning && !head) return render();   /* a step-back shot was queued (no head) and a new talk began before it was drawn, in the same frame: the new talk frames itself next frame. It threw on head.x and stopped the game (found by Watch mode, 13 December 2026) */
  if (returning && !T.direction && !(T.aside?.lengthSq() > 1e-5)) return render();
  const eye = camera.position.clone(), fov = camera.fov, q0 = camera.quaternion.clone();
  /* the step to a clear view, asked again when you move or once a second, eased like the rest */
  if (!returning && head) {
    if (!T.sight || T.sight.p.distanceTo(eye) > .15 || (T.sight.age += Math.min(dt, .1)) > 1) T.sight = { p: eye.clone(), want: sightSpot(scene, eye, head), age: 0 };
  }
  const wantOff = returning || !T.sight ? new Vector3() : T.sight.want;
  T.aside = (T.aside || new Vector3()).lerp(wantOff, 1 - Math.exp(-4 * Math.min(dt, .1)));
  if (T.aside.lengthSq() < 1e-6 && !wantOff.lengthSq()) T.aside.set(0, 0, 0);
  const p = eye.clone().add(T.aside);
  if (returning && !T.direction) { try { camera.position.copy(p); camera.updateMatrixWorld(); return render(); } finally { camera.position.copy(eye); camera.updateMatrixWorld(); } }   /* only the step back to your eye is left to ease */
  const dir = returning ? T.direction : new Vector3(p.x - head.x, 0, p.z - head.z);
  const d = dir.length();
  if (d < .05) return render();
  dir.normalize();
  T.direction = dir;
  const top = shot.top ?? 1, ideal = composition(d, top, camera.aspect, fov);
  const back = returning ? 0 : Math.max(0, ideal.distance - d);
  const k = 1 - Math.exp(-6 * Math.min(dt, .1));
  if (back > 0 || T.back > .01) {
    const length = Math.max(back, T.back);
    if (!T.probe || T.probe.length + .05 < length || T.probe.p.distanceTo(p) > .12 || T.probe.dir.dot(dir) < .998 || (T.probe.old += Math.min(dt, .1)) > 1) {
      const L = Math.max(length, .5) + .3;   /* a little longer than asked, so a camera easing back does not ask again every few centimetres */
      T.probe = { p, dir, length: L, scenery: sceneryRoom(scene, p, dir, L), age: 1, old: 0 };   /* scenery again once a second: a cart or a door can move */
    }
    if ((T.probe.age += Math.min(dt, .1)) > .1) { T.probe.age = 0; T.probe.people = peopleRoom(scene, p, dir, T.probe.length); }
    T.probe.room = Math.min(T.probe.scenery, T.probe.people);
  }
  const room = T.probe?.room || 0;
  T.back = Math.min(room, T.back + (Math.min(back, room) - T.back) * k);
  const fit = composition(d + T.back, top, camera.aspect, fov);
  if (returning) fit.fov = fov;
  T.lens = (T.lens ?? fov) + (fit.fov - (T.lens ?? fov)) * k;
  try {
    camera.position.copy(p).addScaledVector(dir, T.back);
    const h = head || T.sightHead;
    if (head) T.sightHead = { x: head.x, z: head.z };
    if (h && T.aside.lengthSq() > 1e-6) {   /* stepped aside: turn by the angle the step moved the speaker, so the face stays where it was framed */
      let turn = Math.atan2(p.x - h.x, p.z - h.z) - Math.atan2(eye.x - h.x, eye.z - h.z); turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      camera.rotateOnWorldAxis(_UP, turn);
    }
    camera.fov = T.lens;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    return render();
  } finally {
    camera.position.copy(eye);
    camera.quaternion.copy(q0);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}

// Keep the text readable on short displays by placing Next beside the line.
// Choices keep the full-width stacked layout.
if (typeof document !== 'undefined' && document.head) {
  const style = document.createElement('style');
  style.textContent = `
    @media (min-width: 620px) and (max-height: 650px) {
      #dialogue:not([hidden]):has(> #next:not([hidden])):has(> #choices:empty) {
        display:grid; grid-template-columns:minmax(0,1fr) auto; gap:.25rem .8rem;
        padding:.55rem 3.5rem .55rem 1rem; max-height:55vh; overflow:auto;
      }
      #dialogue > #next { grid-column:2; grid-row:1 / 3; align-self:center }
      #dialogue > #line { grid-column:1 }
    }`;
  document.head.appendChild(style);
}
