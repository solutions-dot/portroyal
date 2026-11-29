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
/* where to look: the yaw toward the speaker, and a pitch a little below their head so the head shows above the dialogue box */
export function talkAim(eye, head, { lift = 0.19, maxPitch = 0.85 } = {}) {   /* maxPitch 0.85 (was 0.45): looking down at a child close by needs about 0.8; the old cap held the view too high and sank her head behind the dialogue box */
  const dx = head.x - eye.x, dz = head.z - eye.z, d = Math.hypot(dx, dz);
  const yaw = yawTo(eye.x, eye.z, head.x, head.z);
  const pitch = (eye.y === undefined || head.y === undefined) ? null : Math.max(-maxPitch, Math.min(maxPitch, Math.atan2(head.y - eye.y, Math.max(0.5, d)) - lift));
  return { yaw, pitch, d };
}

/* where a person's head is: their model's position plus their height (n.h if the game set one, else an adult's, scaled) */
export function speakerHead(n, { height = 1.62 } = {}) {
  if (!n) return null; const m = n.m || n.body || n.mesh || n.model || null, p = m && m.position ? m.position : n;
  const h = n.h || n.height || height * (n.scale || (m && m.scale && m.scale.y) || 1);
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return null;   /* a voice with no body (a radio, a letter): leave the view alone */
  return { x: p.x, y: (p.y || 0) + h * 0.93, z: p.z };
}

export function createTalkCam({ rate = 4.5, lift = 0.19, minDist = 0.35 } = {}) {   /* lift 0.19 (was 0.1, 29 November 2026): a child standing close had her face at the dialogue box's top edge in Rose Hall; the head now sits about two thirds up the screen */
  const T = { on: false, held: false };
  T.begin = () => { T.on = true; T.held = false; };
  T.end = () => { T.on = false; T.held = false; };
  T.cancel = () => { if (T.on) T.held = true; };
  T.step = (state, eye, head, dt) => {
    if (!T.on || T.held || !state || !eye || !head) return false;
    const a = talkAim(eye, head, { lift }); if (a.d < minDist) return false;
    const k = 1 - Math.exp(-rate * Math.max(0, Math.min(dt, 0.1)));
    state.yaw = easeAngle(state.yaw, a.yaw, k);
    if (a.pitch !== null && typeof state.pitch === 'number') state.pitch += (a.pitch - state.pitch) * k;
    return Math.abs(angleDiff(state.yaw, a.yaw)) > 0.01;
  };
  /* T.eye(eyeY, head, dt): the camera's height this frame. While talking to someone shorter than you (a child), the view comes down to their eye
     level instead of tilting down at them (owner, 29 November 2026: "lower the camera to be inline with Tia rather than tilt it"), and eases back up
     when the talk ends. Call it every frame with your normal eye height and use the result for camera.position.y; step() then aims from there. */
  T.eye = (eyeY, head, dt) => {
    const want = T.on && !T.held && head && Number.isFinite(head.y) ? Math.max(0.85, Math.min(eyeY, head.y + 0.02)) : eyeY;
    const k = 1 - Math.exp(-3.2 * Math.max(0, Math.min(dt, 0.1)));
    T.y = T.y === undefined ? eyeY : T.y + (want - T.y) * k; if (Math.abs(T.y - want) < 0.002) T.y = want; return T.y;
  };
  return T;
}
