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
export function talkAim(eye, head, { drop = 0.42, maxPitch = 0.85 } = {}) {   /* maxPitch 0.85: looking down at a child close by needs about 0.8 */
  const dx = head.x - eye.x, dz = head.z - eye.z, d = Math.hypot(dx, dz);
  const yaw = yawTo(eye.x, eye.z, head.x, head.z);
  const pitch = (eye.y === undefined || head.y === undefined) ? null : Math.max(-maxPitch, Math.min(maxPitch, Math.atan2(head.y - drop - eye.y, Math.max(0.5, d))));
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
export const talkFocus = () => FOCUS;
/* where to look for the focused speaker: their head, or, when they stand with their back to you (talking to the person you tapped), the point between
   the two heads, so the shot holds both and the listener's face, not the back of a head */
export const FOCUS_FAR = 4.5;   /* a line's speaker further than this from the person you tapped is not swung to: they are not in the scene (engine/cospeak.js) */
function focusHead(body, eye, tapped) {
  const h = speakerHead(body); if (h && tapped && Math.hypot(h.x - tapped.x, h.z - tapped.z) > FOCUS_FAR) return tapped;
  if (!h || !eye || !tapped || !body.rotation) return h;
  const fx = Math.sin(body.rotation.y), fz = Math.cos(body.rotation.y), tx = eye.x - h.x, tz = eye.z - h.z, d = Math.hypot(tx, tz) || 1;
  if ((fx * tx + fz * tz) / d > -0.3) return h;
  return { x: (h.x + tapped.x) / 2, y: (h.y + (tapped.y ?? h.y)) / 2, z: (h.z + tapped.z) / 2 };
}
export function createTalkCam({ rate = 4.5, drop = 0.42, minDist = 0.35 } = {}) {
  const T = { on: false, held: false };
  /* after the talk the view eases back to the height you were looking at before it (owner, 30 November 2026: "the auto look focus and return to
     normal view must be observed as well"): the pitch the first step found is kept, and for RELAX seconds after end() eye() eases the same state
     back to it, unless something else moves the view (you drag, a cut scene) */
  const RELAX = 1.8;
  T.begin = () => { T.on = true; T.held = false; FOCUS = null; T.pitch0 = null; T.relax = 0; };
  T.end = () => { const held = T.held; T.on = false; T.held = false; FOCUS = null; if (!held && T.state && T.pitch0 !== null && T.pitch0 !== undefined) { T.relax = RELAX; T.set = T.p1 = T.state.pitch; } };   /* you looked away yourself during the talk: your view stays where you put it */
  T.cancel = () => { if (T.on) T.held = true; };
  T.step = (state, eye, head, dt) => {
    if (dt === undefined) { const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; dt = T.lastStep === undefined ? 0 : Math.min(0.1, now - T.lastStep); T.lastStep = now; }   /* no step given: the engine's own clock */
    if (FOCUS) { const fh = focusHead(FOCUS, eye, head); if (fh) head = fh; }   /* the line's speaker, when it is not the person you tapped */
    if (!T.on || T.held || !state || !eye || !head) return false;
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
  const BELOW = 0.14, DOWN = 3.2, UP = 1.1;
  T.eye = (eyeY, head, dt) => {
    if (dt === undefined) { const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; dt = T.last === undefined ? 0 : Math.min(0.1, now - T.last); T.last = now; }   /* a frame(t) with no step: the engine keeps its own clock */
    /* only the talk's offset below your own eye is eased; the eye itself (it follows the ground on a hill, a seat, a ship's deck) passes straight through */
    if (FOCUS) { const fh = focusHead(FOCUS, null, head); if (fh) head = fh; }
    if (T.relax > 0 && !T.on && T.state) {
      if (Math.abs(T.state.pitch - T.set) > 1e-4) T.relax = 0;   /* the view was moved by something else: leave it */
      else { T.relax = Math.max(0, T.relax - Math.max(0, Math.min(dt, 0.1))); const u = 1 - T.relax / RELAX, k = u * u * (3 - 2 * u); T.state.pitch = T.p1 + (T.pitch0 - T.p1) * k; T.set = T.state.pitch; }   /* a smooth ease that ends exactly on the old pitch */
    }
    const talking = T.on && !T.held && head && Number.isFinite(head.y), want = talking ? Math.min(0, Math.max(0.85, head.y - BELOW) - eyeY) : 0;
    const k = 1 - Math.exp(-(want < (T.off || 0) ? DOWN : UP) * Math.max(0, Math.min(dt, 0.1)));
    T.off = (T.off || 0) + (want - (T.off || 0)) * k; if (Math.abs(T.off - want) < 0.001) T.off = want; return eyeY + T.off;
  };
  return T;
}
