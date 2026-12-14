import { queueConversation, composition, panelTop, sceneOf } from './composition.js';
import { firstHit, sceneSolids } from './lens-check.js';
import { Vector3 } from 'three';
/* each body's head bone, found once and kept, but checked on every use: a body whose skeleton loads late, or whose model is swapped (a costume
   change, a body put in after the stand-in), is searched again rather than keeping the fallback height or a bone that is no longer part of it
   (12 December 2026). A body with no head bone is searched again at most once a second. */
const bones = new WeakMap();
const inside = (bone, m) => { for (let p = bone; p; p = p.parent) if (p === m) return true; return false; };
function eyeHeight(m) {
  if (!m?.traverse) return;
  let c = bones.get(m);
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!c || (c.bone ? !inside(c.bone, m) : now - c.at > 1000)) {
    let bone;
    m.traverse(o => { if (!bone && o.isBone && /(^|[:_]|mixamorig)Head$/i.test(o.name)) bone = o; });
    bones.set(m, c = { bone, at: now });
  }
  if (!c.bone) return;
  c.bone.updateWorldMatrix(true, false);
  return c.bone.matrixWorld.elements[13] + .08;
}
/* engine/talk-cam.js: when a talk starts, the view turns to the person talking (21 November 2026). Before this, the person turned to face you but
   your view stayed where it was, and on a phone the speaker could sit cut off at the edge while the dialogue box covered the rest.
   Every game uses yaw 0 = looking toward -z, forward = (-sin yaw, -cos yaw), and pitch > 0 = looking up (camera.rotation 'YXZ').

   const TC = createTalkCam({ cameraOf: () => camera });
   TC.begin()               when a conversation opens (openConvo / startTalk)
   TC.end()                 when it closes
   TC.cancel()              when the player drags to look during the talk: the player wins, the view stops turning
   TC.eye(eyeY, head, dt)  every frame: the camera height, matched to the active speaker during a talk
   TC.step(state, eye, head, dt)   every frame while talking: eases state.yaw and state.pitch so the head sits a little above the middle of the
                            screen, clear of the dialogue box. eye and head are { x, y, z } (y may be omitted: then pitch is left alone).
   Pure helpers (yawTo, angleDiff, easeAngle, talkAim) are tested in node by tests/talk-cam.mjs. */

export const yawTo = (px, pz, tx, tz) => Math.atan2(-(tx - px), -(tz - pz));
export const angleDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const easeAngle = (a, b, k) => a + angleDiff(a, b) * k;
/* where to look: the yaw toward the speaker, and a pitch at their upper chest, `drop` metres below the head (owner, 29 November 2026: "we could bring
   more of them into focus by bringing the camera height down.. there is space above the head.. but the narration card hides their hand expressions").
   Aimed at the head (less a fixed angle) the head sat near the middle and the dialogue box covered the hands; aimed at the chest the head sits high,
   in the empty space, and the hands show above the box. */
export function talkAim(eye, head, { drop = 0.42, maxPitch = 0.85, vfov = 1.1 } = {}) {   /* maxPitch 0.85: looking down at a child close by needs about 0.8 */
  const dx = head.x - eye.x, dz = head.z - eye.z, d = Math.hypot(dx, dz);
  const yaw = yawTo(eye.x, eye.z, head.x, head.z);
  let pitch = null;
  if (eye.y !== undefined && head.y !== undefined) {
    const run = Math.max(0.5, d);
    const chest = Math.atan2(head.y - drop - eye.y, run);
    /* Close up, aimed at the chest, the head left the top of the frame (owner, 1 December 2026, Marcus Garvey: "the camera position needs work",
       a view of a jacket and a tie from 0.7 m). The head must stay in view: the top of it sits no higher than the upper part of the frame, which
       raises the aim only when the speaker is near. At a normal talking distance the chest aim is the larger and nothing changes. */
    const headTop = Math.atan2(head.y + 0.4 - eye.y, run) - 0.68 * (vfov / 2);
    pitch = Math.max(-maxPitch, Math.min(maxPitch, Math.max(chest, headTop)));
  }
  return { yaw, pitch, d };
}

/* Use the animated head for height, with a scaled estimate for unrigged bodies. */
export function speakerHead(n, { height = 1.62 } = {}) {
  if (!n) return null; const m = n.isObject3D ? n : (n.m || n.body || n.mesh || n.model || null), p = m && m.position ? m.position : n;   /* a game may pass the model itself (Port Royal's speaker) */
  const h = n.h || n.height || height * ((typeof n.scale === 'number' ? n.scale : 0) || (m && m.scale && m.scale.y) || 1);   /* a model's scale is a vector: use its height */
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return null;   /* a voice with no body (a radio, a letter): leave the view alone */
  return { x: p.x, y: eyeHeight(m) ?? ((p.y || 0) + h * 0.93), z: p.z };
}

/* the speaker of the line now showing (owner, 30 November 2026, The Shark Papers: Mr Fitton and Mr Wylie talk together, "camera not switching between
   them properly"): engine/gesture.js sets it for every line said by someone with a body; the talk camera turns to them, and back to the person you
   tapped when the line is theirs. Your own lines leave it where it is. */
let FOCUS = null;
export const setTalkFocus = (body) => { FOCUS = body || null; };
let EYE = null;   /* where you stand in this talk, once the camera has stepped: engine/gesture.js places the other speakers in sight of it */
export const talkEye = () => EYE;
export const talkFocus = () => FOCUS;
/* where to look for the focused speaker: their head, or, when they stand with their back to you (talking to the person you tapped), the point between
   the two heads, so the shot holds both and the listener's face, not the back of a head */
export const FOCUS_FAR = 4.5;   /* a line's speaker further than this from the person you tapped is not swung to: they are not in the scene (engine/cospeak.js) */
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* A hard "facing them or not" test made the view jump: a speaker who turns on the spot (they turn to face you while they speak) crossed the threshold
   and the shot flipped between their head and the midpoint, again and again (owner, 1 December 2026, Marcus Garvey's press room: "the camera glitches
   continuously"). The two are now blended: the midpoint only while their back is to us (smooth over the turn), and only while both heads fit the
   frame together. Two people far apart (the midpoint is empty wall between them) are never averaged: the view goes to the one who speaks. */
const MID_SEP = [0.55, 0.9];   /* radians between the two heads, seen from the eye: fully the midpoint below the first, not at all above the second */
export const FOCUS_NEAR = 1.0;   /* a line's speaker nearer your eye than this is not swung to either: the lens would fill with the side of their head
   (13 December 2026, Garvey's press room: you stood by the pressman to talk to Marcus Garvey, and the pressman's line was a frame of his neck). The view
   stays on the person you tapped; the speaker's voice and gesture still play. */
function focusHead(body, eye, tapped) {
  const h = speakerHead(body); if (h && tapped && Math.hypot(h.x - tapped.x, h.z - tapped.z) > FOCUS_FAR) return tapped;
  if (h && tapped && eye && Math.hypot(h.x - eye.x, h.z - eye.z) < FOCUS_NEAR) return tapped;
  if (!h || !eye || !tapped || !body.rotation) return h;
  const fx = Math.sin(body.rotation.y), fz = Math.cos(body.rotation.y), tx = eye.x - h.x, tz = eye.z - h.z, d = Math.hypot(tx, tz) || 1;
  const away = 1 - smooth(-0.45, -0.15, (fx * tx + fz * tz) / d);   /* 1 with their back to us, 0 facing us, eased between */
  const sep = Math.abs(angleDiff(yawTo(eye.x, eye.z, h.x, h.z), yawTo(eye.x, eye.z, tapped.x, tapped.z)));
  const k = away * (1 - smooth(MID_SEP[0], MID_SEP[1], sep));   /* how much of the midpoint */
  if (k <= 0.001) return h;
  const ty = tapped.y ?? h.y;
  return { x: h.x + ((h.x + tapped.x) / 2 - h.x) * k, y: h.y + ((h.y + ty) / 2 - h.y) * k, z: h.z + ((h.z + tapped.z) / 2 - h.z) * k };
}
/* The coverage of a talk, opt-in (createTalkCam({ drama: true }), owner, 7 December 2026: "the camera angles for this dialogue need to be adjusted for dramatic effect
   and variety"). Until now the view only turned on the spot. With drama on, each line is cut to its own set-up: the listener steps a little to one side for a
   three-quarter view, pushes in as the talk goes on, and the horizon tilts a hair, then a line later the other side. T.cut(index, isMe) is called as each line
   shows; T.frame(dt) gives { side, push, roll } in metres and radians to add to the camera this frame (it eases in, and back to nothing after the talk), so
   the game only has to add it to the camera position (right = (cos yaw, -sin yaw), forward = (-sin yaw, -cos yaw)) and to camera.rotation.z. The game checks
   that the moved camera is not inside a wall or a person (and drops the offset that frame if it is). Your own lines (isMe) pull back to the wide set-up. */
export const COVERAGE = [
  { side: 0, push: 0.05, roll: 0 },          /* the opening: where you stand */
  { side: 0.55, push: 0.3, roll: 0.025 },     /* over the right shoulder, closer, a little tilt */
  { side: -0.5, push: 0.4, roll: -0.025 },    /* the other side, closer again */
  { side: 0.2, push: 0.6, roll: 0 },          /* the last beat: straight in */
];
/* where the coverage puts the camera this frame (12 December 2026, Wax and Bass: a side step of half a metre left Mr Reid at the frame's edge with his
   head under the buttons, and the push brought the lens within 0.9 m). The push stops COVER_NEAR short of the speaker, and the view turns by the
   angle the step moved them, so they stay where the talk framing put them on screen. ok(x, z) says the spot is clear (no wall, no person); if it is
   not, the offset is dropped for that frame. Returns { x, z, yaw, roll }. */
export const COVER_NEAR = 1.25;
export function coverageAt({ x, z, yaw }, head, cov, ok = () => true) {
  const out = { x, z, yaw, roll: 0 };
  if (!cov || (!cov.side && !cov.push)) return out;
  let push = cov.push;
  if (head) push = Math.min(push, Math.max(0, Math.hypot(head.x - x, head.z - z) - COVER_NEAR));
  const cx = x + Math.cos(yaw) * cov.side - Math.sin(yaw) * push, cz = z - Math.sin(yaw) * cov.side - Math.cos(yaw) * push;
  if (!ok(cx, cz)) return out;
  let turn = 0;
  if (head) { turn = Math.atan2(cx - head.x, cz - head.z) - Math.atan2(x - head.x, z - head.z); turn = Math.atan2(Math.sin(turn), Math.cos(turn)); }
  return { x: cx, z: cz, yaw: yaw + turn, roll: cov.roll || 0 };
}
export const RISE = 0.6, CLEAR = 0.15;   /* how far above your own eye a talk may lift the camera (a crouch to a standing speaker, not a rider), and the room it keeps under a ceiling */
const UP = new Vector3(0, 1, 0);
export function createTalkCam({ cameraOf, rate = 6, drop = 0.42, minDist = 0.35, drama = false } = {}) {
  const T = { on: false, held: false };
  /* the draw pass moved the camera back and widened the lens for the talk (engine/composition.js). Once the talk lets go (you drag the view, it ends,
     or something else turns the view after it), keep handing that move to the draw pass, which eases it back to nothing, so the view never snaps
     back in one frame (12 December 2026). */
  const release = (dt) => {
    const camera = cameraOf?.();
    if (camera && T.direction && (T.back > .005 || Math.abs((T.lens ?? camera.fov) - camera.fov) > .1)) queueConversation(camera, { T, dt });
  };
  /* the camera follows a speaker's eyes up as well as down, but no more than RISE above your own eye (a crouch to a standing speaker), never up to someone on a
     deck or a horse, and never into a ceiling: an upward ray from your eye, checked a few times a second while a rise is wanted (12 December 2026) */
  const ceiling = { at: -1, room: RISE, x: NaN, z: NaN, y: NaN };
  const roomAbove = (eyeY, dt) => {
    const camera = cameraOf?.(), scene = camera && sceneOf(camera);
    if (!scene) return RISE;
    ceiling.at -= Math.max(0, Math.min(dt, .1));
    const x = camera.position.x, z = camera.position.z;
    if (ceiling.at <= 0 || Math.hypot(x - ceiling.x, z - ceiling.z) > .3 || Math.abs(eyeY - ceiling.y) > .1) {   /* a ceiling does not move: ask again when you do, or every two seconds */
      const hit = firstHit(new Vector3(x, eyeY, z), UP, RISE + CLEAR, scene, sceneSolids(scene));
      ceiling.room = hit ? Math.max(0, hit.distance - CLEAR) : RISE;
      ceiling.at = 2; ceiling.x = x; ceiling.z = z; ceiling.y = eyeY;
    }
    return ceiling.room;
  };
  const cur = { side: 0, push: 0, roll: 0 }, want = { side: 0, push: 0, roll: 0 };
  T.cut = (index = 0, isMe = false) => { if (!drama) return; const c = isMe ? { side: 0, push: 0.1, roll: 0 } : COVERAGE[Math.max(0, index) % COVERAGE.length]; want.side = c.side; want.push = c.push; want.roll = c.roll; };
  T.frame = (dt = 0.016) => {
    if (!drama) return cur;
    if (!T.on || T.held) { want.side = want.push = want.roll = 0; }
    const k = 1 - Math.exp(-(T.on ? 1.7 : 1.1) * Math.max(0, Math.min(dt, 0.1)));
    for (const key of ['side', 'push', 'roll']) cur[key] += (want[key] - cur[key]) * k;
    return cur;
  };
  /* after the talk the view eases back to the height you were looking at before it (owner, 30 November 2026: "the auto look focus and return to
     normal view must be observed as well"): the pitch the first step found is kept, and for RELAX seconds after end() eye() eases the same state
     back to it, unless something else moves the view (you drag, a cut scene) */
  const RELAX = 1.8;
  /* A talk begun while the view is still easing back from the last one keeps the pitch that ease was going to. Taken afresh, the half-eased pitch
     became "where you were looking" and the view never came level again: two talks 1.2 s apart (the minister, then Kofi, in Port Royal's camp) left
     the walk after them looking at the sand (found by Watch mode, where nobody drags the view; 13 December 2026). */
  T.begin = () => { const easing = T.relax > 0 && T.state && typeof T.pitch0 === 'number' && Math.abs(T.state.pitch - T.set) <= 1e-4, keep = easing ? T.pitch0 : null;
    T.direction = T.probe = T.lens = T.sight = null; T.back = 0; T.on = true; T.held = false; FOCUS = null; EYE = null; T.pitch0 = keep; T.relax = 0; want.side = want.push = want.roll = 0; };
  T.end = () => { const held = T.held; T.on = false; T.held = false; FOCUS = null; if (!held && T.state && T.pitch0 !== null && T.pitch0 !== undefined) { T.relax = RELAX; T.set = T.p1 = T.state.pitch; } };   /* you looked away yourself during the talk: your view stays where you put it */
  T.cancel = () => { if (T.on) T.held = true; };
  T.step = (state, eye, head, dt) => {
    if (dt === undefined) { const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; dt = T.lastStep === undefined ? 0 : Math.min(0.1, now - T.lastStep); T.lastStep = now; }   /* no step given: the engine's own clock */
    if (FOCUS) { const fh = focusHead(FOCUS, eye, head); if (fh) head = fh; }   /* the line's speaker, when it is not the person you tapped */
    if (T.on && T.held) release(dt);
    if (!T.on || T.held || !state || !eye || !head) return false;
    if (Number.isFinite(eye.x) && Number.isFinite(eye.z)) EYE = { x: eye.x, z: eye.z };
    if (T.pitch0 === null || T.pitch0 === undefined || T.state !== state) { T.pitch0 = typeof state.pitch === 'number' ? state.pitch : null; T.state = state; }
    const a = talkAim(eye, head, { drop }); if (a.d < minDist) return false;
    const camera = cameraOf?.();
    if (camera && Number.isFinite(head.y) && Number.isFinite(eye.y)) {
      const top = panelTop(), fit = composition(a.d, top, camera.aspect, camera.fov);
      const lens = (T.lens ?? camera.fov) * Math.PI / 360;
      a.pitch = Math.atan2(head.y - eye.y, a.d + T.back) - Math.atan((1 - 2 * fit.eyes) * Math.tan(lens));
      queueConversation(camera, { T, head, dt, top });
    }
    const k = 1 - Math.exp(-rate * Math.max(0, Math.min(dt, 0.1)));
    state.yaw = easeAngle(state.yaw, a.yaw, k);
    if (a.pitch !== null && typeof state.pitch === 'number') state.pitch += (a.pitch - state.pitch) * k;
    return Math.abs(angleDiff(state.yaw, a.yaw)) > 0.01;
  };
  // Follow the speaking person's eyes in either direction, including seated poses.
  T.eye = (eyeY, head, dt) => {
    if (dt === undefined) { const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; dt = T.last === undefined ? 0 : Math.min(0.1, now - T.last); T.last = now; }   /* a frame(t) with no step: the engine keeps its own clock */
    /* only the talk's offset below your own eye is eased; the eye itself (it follows the ground on a hill, a seat, a ship's deck) passes straight through */
    if (FOCUS) { const fh = focusHead(FOCUS, null, head); if (fh) head = fh; }
    if (T.relax > 0 && !T.on && T.state) {
      if (Math.abs(T.state.pitch - T.set) > 1e-4) T.relax = 0;   /* the view was moved by something else: leave it */
      else { T.relax = Math.max(0, T.relax - Math.max(0, Math.min(dt, 0.1))); const u = 1 - T.relax / RELAX, k = u * u * (3 - 2 * u); T.state.pitch = T.p1 + (T.pitch0 - T.p1) * k; T.set = T.state.pitch; }   /* a smooth ease that ends exactly on the old pitch */
    }
    if (!T.on || T.held) release(dt);
    const target = T.on && !T.held && head && FOCUS ? focusHead(FOCUS, EYE, head) || head : head;
    const talking = T.on && !T.held && Number.isFinite(target?.y);
    const up = talking ? target.y - eyeY : 0, want = up > 0 ? Math.min(up, roomAbove(eyeY, dt)) : up;
    const k = 1 - Math.exp(-(talking ? 6 : 2.5) * Math.max(0, Math.min(dt, .1)));
    T.off = (T.off || 0) + (want - (T.off || 0)) * k; if (Math.abs(T.off - want) < 0.001) T.off = want; return eyeY + T.off;
  };
  return T;
}

/* createTalkLean(): a tall speaker leans a little toward a much shorter listener, as a grown-up does when talking to a child (owner, 30 November 2026, Air
   Jamaica: "it feels like you are a midget and the cast is looking over you.. perhaps make them lean forward a little"). The upper chest, the neck and the
   head turn forward over the hips, a few degrees each, more the bigger the difference in height, never more than about 12 degrees in all; it eases in when
   the talk starts and back out when it ends, so they stand straight again (rule 12). The hips and legs are left alone.
     const L = createTalkLean();
     every frame, first: L.undo(); then after the clips: L.tick(dt, speakingModelOrNull, eye)   (eye: the listener's eye, { x, y, z }) */
export function createTalkLean({ max = 0.21, from = 0.1, per = 0.6 } = {}) {
  const now = new Map();   /* model -> its lean now, radians */
  /* each turn is kept, and taken off again at the start of the next frame (undo), before the clips play: the spine, neck and head are not set by the clip
     on every frame, so a turn laid on the last one piled up and tipped the head right back (found 30 November 2026) */
  const applied = [];   /* [bone, its exact quaternion before the lean]: put back whole, never "turned back", so the head-look code (engine/ambient.js lookBegin) sees the pose it left */
  const turn = (bone, axis, a, Q) => { const was = bone.quaternion.clone(), pq = bone.parent.getWorldQuaternion(Q.a), r = Q.b.setFromAxisAngle(axis, a); bone.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); bone.updateMatrixWorld(true); applied.push([bone, was]); };
  let T = null;
  return {
    tick(dt, model, eye) {
      if (!T) return;   /* set up on first use below */
      const k = 1 - Math.exp(-Math.max(0, dt) * 3);
      if (model && !now.has(model)) now.set(model, 0);
      for (const [m, a] of now) {
        let want = 0;
        if (m === model && eye) { const head = m.getObjectByName('mixamorigHead'); if (head) { const hp = head.getWorldPosition(T.v); want = Math.min(max, Math.max(0, (hp.y - eye.y - from) * per)); } }
        const a1 = a + (want - a) * k; now.set(m, a1);
        if (a1 < 0.002) { if (m !== model) now.delete(m); continue; }   /* no lean to lay on: the bones are not touched at all */
        const axis = T.ax.set(1, 0, 0).applyQuaternion(m.getWorldQuaternion(T.q)).normalize();
        for (const [name, share] of [['mixamorigSpine2', 0.4], ['mixamorigNeck', 0.3], ['mixamorigHead', 0.3]]) { const b = m.getObjectByName(name); if (b) turn(b, axis, a1 * share, T.Q); }
      }
    },
    undo() { for (let i = applied.length - 1; i >= 0; i--) applied[i][0].quaternion.copy(applied[i][1]); applied.length = 0; },   /* call at the start of each frame, before the clips */
    use(THREE) { T = { v: new THREE.Vector3(), ax: new THREE.Vector3(), q: new THREE.Quaternion(), Q: { a: new THREE.Quaternion(), b: new THREE.Quaternion() } }; return this; },
  };
}
