/* engine/talk-cam.js: when a talk starts, the view turns to the person talking (21 November 2026). Before this, the person turned to face you but
   your view stayed where it was, and on a phone the speaker could sit cut off at the edge while the dialogue box covered the rest.
   Every game uses yaw 0 = looking toward -z, forward = (-sin yaw, -cos yaw), and pitch > 0 = looking up (camera.rotation 'YXZ').

   const TC = createTalkCam();
   TC.begin()               when a conversation opens (openConvo / startTalk)
   TC.end()                 when it closes
   TC.cancel()              when the player drags to look during the talk: the player wins, the view stops turning
   TC.eye(eyeY, head, dt)  every frame: the camera height, lowered to a short speaker's eye level during a talk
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
    const headTop = Math.atan2(head.y + 0.24 - eye.y, run) - 0.68 * (vfov / 2);
    pitch = Math.max(-maxPitch, Math.min(maxPitch, Math.max(chest, headTop)));
  }
  return { yaw, pitch, d };
}

/* where a person's head is: their model's position plus their height (n.h if the game set one, else an adult's, scaled) */
export function speakerHead(n, { height = 1.62 } = {}) {
  if (!n) return null; const m = n.isObject3D ? n : (n.m || n.body || n.mesh || n.model || null), p = m && m.position ? m.position : n;   /* a game may pass the model itself (Port Royal's speaker) */
  const h = n.h || n.height || height * ((typeof n.scale === 'number' ? n.scale : 0) || (m && m.scale && m.scale.y) || 1);   /* a model's scale is a vector: use its height */
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return null;   /* a voice with no body (a radio, a letter): leave the view alone */
  return { x: p.x, y: (p.y || 0) + h * 0.93, z: p.z };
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
function focusHead(body, eye, tapped) {
  const h = speakerHead(body); if (h && tapped && Math.hypot(h.x - tapped.x, h.z - tapped.z) > FOCUS_FAR) return tapped;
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
export function createTalkCam({ rate = 4.5, drop = 0.42, minDist = 0.35, drama = false } = {}) {
  const T = { on: false, held: false };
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
  T.begin = () => { T.on = true; T.held = false; FOCUS = null; EYE = null; T.pitch0 = null; T.relax = 0; want.side = want.push = want.roll = 0; };
  T.end = () => { const held = T.held; T.on = false; T.held = false; FOCUS = null; if (!held && T.state && T.pitch0 !== null && T.pitch0 !== undefined) { T.relax = RELAX; T.set = T.p1 = T.state.pitch; } };   /* you looked away yourself during the talk: your view stays where you put it */
  T.cancel = () => { if (T.on) T.held = true; };
  T.step = (state, eye, head, dt) => {
    if (dt === undefined) { const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; dt = T.lastStep === undefined ? 0 : Math.min(0.1, now - T.lastStep); T.lastStep = now; }   /* no step given: the engine's own clock */
    if (FOCUS) { const fh = focusHead(FOCUS, eye, head); if (fh) head = fh; }   /* the line's speaker, when it is not the person you tapped */
    if (!T.on || T.held || !state || !eye || !head) return false;
    if (Number.isFinite(eye.x) && Number.isFinite(eye.z)) EYE = { x: eye.x, z: eye.z };
    if (T.pitch0 === null || T.pitch0 === undefined) { T.pitch0 = typeof state.pitch === 'number' ? state.pitch : null; T.state = state; }
    const a = talkAim(eye, head, { drop }); if (a.d < minDist) return false;
    const k = 1 - Math.exp(-rate * Math.max(0, Math.min(dt, 0.1)));
    state.yaw = easeAngle(state.yaw, a.yaw, k);
    if (a.pitch !== null && typeof state.pitch === 'number') state.pitch += (a.pitch - state.pitch) * k;
    return Math.abs(angleDiff(state.yaw, a.yaw)) > 0.01;
  };
  /* T.eye(eyeY, head, dt): the camera's height this frame. During a talk the view comes down to just below the speaker's eyes (BELOW), and never above
     your own eye: a child's eye level for a child (owner, 29 November 2026: "lower the camera to be inline with Tia rather than tilt it"), a little
     lower than standing for a grown-up, so more of them is in the picture (owner, same day: "bring the camera height down"). It goes down fairly
     quickly as the talk opens, and comes back up slowly after it, easing out over about three seconds (owner: "moving it back to standard height
     should be smooth and barely noticeable"). Call it every frame with your normal eye height and use the result for camera.position.y; step()
     then aims from there. */
  const BELOW = 0.14, DOWN = 3.2, UP = 1.1, CLOSE = [0.9, 1.7];   /* metres: fully level with their eyes at or under the first, the usual lowering from the second */
  T.eye = (eyeY, head, dt) => {
    if (dt === undefined) { const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; dt = T.last === undefined ? 0 : Math.min(0.1, now - T.last); T.last = now; }   /* a frame(t) with no step: the engine keeps its own clock */
    /* only the talk's offset below your own eye is eased; the eye itself (it follows the ground on a hill, a seat, a ship's deck) passes straight through */
    if (FOCUS) { const fh = focusHead(FOCUS, null, head); if (fh) head = fh; }
    if (T.relax > 0 && !T.on && T.state) {
      if (Math.abs(T.state.pitch - T.set) > 1e-4) T.relax = 0;   /* the view was moved by something else: leave it */
      else { T.relax = Math.max(0, T.relax - Math.max(0, Math.min(dt, 0.1))); const u = 1 - T.relax / RELAX, k = u * u * (3 - 2 * u); T.state.pitch = T.p1 + (T.pitch0 - T.p1) * k; T.set = T.state.pitch; }   /* a smooth ease that ends exactly on the old pitch */
    }
    const talking = T.on && !T.held && head && Number.isFinite(head.y);
    /* standing close, the view is not lowered below their eyes: from 0.7 m that looks up under the chin (owner, 1 December 2026: "the camera position needs work").
       Within CLOSE metres it comes back to their eye level, so a close talk is a level one; at a talking distance nothing changes. */
    const st = T.state, dist = talking && st && Number.isFinite(st.x) && Number.isFinite(head.x) ? Math.hypot(head.x - st.x, head.z - st.z) : 99, near = 1 - Math.max(0, Math.min(1, (dist - CLOSE[0]) / (CLOSE[1] - CLOSE[0]))),
      want = talking ? Math.min(0, Math.max(0.85, head.y - BELOW * (1 - near)) - eyeY) : 0;
    const k = 1 - Math.exp(-(want < (T.off || 0) ? DOWN : UP) * Math.max(0, Math.min(dt, 0.1)));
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
