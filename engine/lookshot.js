import { cancelConversation } from './composition.js';
import { firstHit } from './lens-check.js';
/* engine/lookshot.js: looking at something is a close-up action (owner rule 13, 22 November 2026: "It must feel like a cinematic story / story
   book"). Before this, a goal that sent the player to look at a thing flipped it to its changed state and covered the screen with a card a
   moment later: the view never moved and nothing happened. The pattern is Nanny Town's lookOut(): input is held, the letterbox bars come in,
   the camera eases (with a change of lens) from the player's eye to a close framing of the thing, the thing does something over a second or
   three with a sound, a short story line or two shows in the lower bar, the game's card says what it means, and the camera eases back.

   const LS = createLookShot({ camera, fov, setFov, bars, say, freeze, sound, quick, reduced, home });
     camera      the THREE camera
     fov()       the play lens now (degrees); setFov(f) sets the lens and updates the projection
     bars(on)    letterbox bars in or out (Hutchinson: document.body.classList.toggle('cine', on))
     say(text)   one short story line in the lower bar ('' clears it)
     freeze(on)  hold the player's input, the touch stick and the action button (the game's own busy flag)
     sound(name) a sound from the game's sfx; quick() true for the autoplayer and ?test runs: no camera, no waiting
     reduced     prefers-reduced-motion: the camera cuts instead of easing; the thing still moves
     home()      where the player's eye is now: { pos: Vector3, quat: Quaternion } (it is read every frame on the way back)

   await LS.play({ view: { p: [x, y, z], look: [x, y, z], fov: 40 }, reveal: (k) => {}, lines: ['...'], sound: 'name' });
   view.span (optional): the width in degrees the shot must hold; on a tall (phone upright) screen the lens opens to keep it, up to 80 (lensOf).
     eases in (about 0.8 s), then runs reveal(k) with k from 0 to 1 over `act` seconds (default 2.2) and plays the sound, shows each line in
     turn (`line` seconds each, default 2.4), and resolves while the camera still holds the close framing. reveal(1) is always the last call.
   await LS.back();   the game's card has been read: bars out, the camera eases back to the player, level (level()), input comes back
   read(lines, done)  optional: the game's What happened card for a skipped look (the X shows on every look; only a skip opens the card)
   LS.cancel();       a change of step or place mid-shot: everything put back at once (reveal(1) is called)
   LS.paused = true   holds the moment where it is (a dev screenshot mid-action)
   LS.tick(dt)        every frame; returns true while it is driving the camera, so the game skips its own camera that frame
   Two more options (25 November 2026, The Shark Papers' spyglass; owner: "looking through the glass.. nothing to look through"):
     first: { p, look, fov, hold = 1.4, share = 0.4 }   a close shot of the thing itself before the main view: the camera eases to it, holds
                 `hold` seconds while reveal runs from 0 to `share` (the glass lifts off the companion), then eases on to `view`, where reveal runs
                 from `share` to 1. Lines show in the main view.
     first.cut: true   cut straight from the first shot to the main view instead of easing (8 December 2026, Sangster's mace: the Marshal's hand-off
                 to the Table happens across the cut, out of sight, so no hand ever lets go of a thing in the air). Default false: nothing else changes.
     scope: true  a round eyepiece over the main view (a dark ring, the view seen through the glass); it fades in there and out on back().
   cast: [{ body, clip, line }]   who does the thing (29 November 2026; owner: "Actions are really done"): a person in the shot plays `clip` when the
                 action starts (or when story line number `line` shows), so "Grandmother lifts the cloth" is done by her, not by the cloth alone. They
                 settle back on their own idle when the camera has eased back (or on cancel). `body` is the person's model (userData.anim) or its
                 controller; a clip the game does not ship is skipped. The autoplayer (quick) does not play it. hold(on): for a person
                 run by background life, called true before the clip and false after it (life.hold), so their own idling does not cut it short.
   bed: 'tale'    a look that is a story film of its own (Mr Brown's crowd tale, 3 December 2026) plays scores/score-<bed>.mp3 under it, from the shared
                 player (engine/filmvoice.js syncScore: 0.40, ducked under a voice, stopped on skip and on back). A plain look has no bed.
   cuts: [{ line, after, p, look, fov, push }]   more angles (10 December 2026, Kemp's Hill's cotton tree: "give us more camera angles ... sleek cuts"): the camera CUTS
                 straight to p looking at `look` (lens fov, creep toward the thing `push`, default 0.12) `after` seconds (default 0) into story line number `line`
                 (0 is the first line; the main `view` is the angle before the first cut) and creeps on until the next cut or the pull back. A hard cut, never a
                 glide. A spoken line is about four seconds, so two or three cuts can sit in one line. The thing's own reveal clock is unchanged; the skip X
                 still ends the look on the main view.
   onLine(i)     called as story line number i starts (12 December 2026, Independence's memory of 1938: the 1938 street walks in on its own line and goes on
                 the last, in step with the voice however long each line is read). The game puts back whatever it changed when play() resolves.
   cut: true      a hard cut to view (no ease from the old camera): for the shots after the first in a film, with the game's change for the shot made just before play().
   view.dolly: (k) => [x, y, z]   the camera's own position over the action (10 December 2026, Gold in Helsinki: a camera that only turned on the spot made runners look like they ran in place;
                 a camera that travels with them lets the ground and the stands stream past). Set view.p to dolly(0) and pass push: 0 so the two do not fight; use it with view.track to keep the subject framed.
   view.track: (k) => [x, y, z]   a pan (9 December 2026, Gold in Helsinki's races): the camera keeps its place and turns each frame to the point track(k) gives, k from 0 to 1 over the action;
                 set view.look to track(0) so the move in has no jump. Without it the view is a static framing, as before.
   frameOf(stand, focus, { dist, lift, fov }) is a framing from where the player stands to the thing, for a look with no `view` of its own.

   How to adopt it in a game (Windrush, Rose Hall, The Shark Papers have the old lookAt copy):
   1. make one LS with the adapter above; call LS.tick(dt) before the game's own camera code and skip that code when it returns true;
   2. give each LOOKS entry a `view` (or let frameOf make one from `at` and a `focus`), and optional `say` lines and a `sound`;
   3. let the place's reveal take a number: Q.reveal[id](k) with k from 0 (as found) to 1 (changed), so the thing moves, not just shows;
   4. in lookAt: await LS.play(...), then the card, and LS.back() on its button; call LS.cancel() wherever the game changes step. */
import * as THREE from "three";
import { showCinematicSkip } from "./cine.js";   /* the skip X every cinematic shows (owner, 29 November 2026) */
import { sharedVoice } from "./filmvoice.js";
const stopVoice = () => { try { sharedVoice().stopVoice(); } catch (e) { /* no audio: nothing to stop */ } };

const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
export function frameOf(stand, focus, { dist = 1.5, lift = 0.35, fov = 42 } = {}) {
  const dx = stand[0] - focus[0],
    dz = stand[1] - focus[2],
    d = Math.hypot(dx, dz) || 1,
    r = Math.min(dist, d + 0.3);
  return { p: [focus[0] + (dx / d) * r, focus[1] + lift, focus[2] + (dz / d) * r], look: focus.slice(), fov };
}
/* the round eyepiece: one element for the page, under the letterbox bars (z-index 46 in the games) */
let scopeEl = null;
function scope(on) {
  if (typeof document === "undefined") return;
  if (!scopeEl) {
    if (!on) return;
    scopeEl = document.createElement("div");
    scopeEl.id = "lookscope";
    scopeEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:45;opacity:0;transition:opacity .5s ease;" +
      "background:radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 0,rgba(0,0,0,0) 29vmin,rgba(40,28,10,.9) 30.5vmin,#000 33vmin,#000 100%)";
    document.body.appendChild(scopeEl);
  }
  scopeEl.style.opacity = on ? "1" : "0";
}
const BREATH = 0.5;   /* seconds of quiet after a spoken look line, on top of the voice channel's own 0.6 s pause (engine/filmvoice.js PAUSE) */
/* the lens for a view: fov is the vertical angle, as everywhere. A view may also name span, the width in degrees the shot must hold (two
   people and the thing between them); on a screen taller than wide the lens is opened just enough to keep that width, up to 80 degrees,
   so a phone held upright still sees both people (Selassie's ticket look, 12 December 2026). A view without span is unchanged. */
function lensOf(v, aspect) {
  const f = v.fov || 40;
  if (!v.span || !(aspect > 0)) return f;
  const need = (2 * Math.atan(Math.tan((v.span * Math.PI) / 360) / aspect) * 180) / Math.PI;
  return Math.min(80, Math.max(f, need));
}
export { lensOf };
let ACTIVE = null;
/* the look shot the game made (one a page), or null: engine/story.js uses it to give a pick-up its close-up */
export const activeLookShot = () => ACTIVE;
export function createLookShot({ scene, camera, fov, setFov, read = null, bars = () => {}, say = () => {}, speak = () => {}, voiceBusy = () => false, freeze = () => {}, sound = () => {}, quick = () => false, reduced = false, home, level = null }) {
  /* level(): set the player's view back to the standard one (pitch 0): called as the camera eases back, so it never comes back looking down (owner, 29 November 2026) */
  const lensFor = (v) => lensOf(v, camera.aspect);
  const L = { on: false, paused: false };
  let S = null;
  const aim = (p, look) => {
    const m = new THREE.Matrix4().lookAt(p, look, new THREE.Vector3(0, 1, 0));
    return new THREE.Quaternion().setFromRotationMatrix(m);
  };
  // Cut across an obstructed transition instead of gliding through scenery.
  /* the player is turned away from the thing (more than 70 degrees off the middle of the view): a glide would open on whatever they face, a wall or a
     fence (14 December 2026, Mr Brown's washing line), so the look cuts straight to its first shot, as it does when a wall is in the way */
  function facingAway(target) {
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), d = target.clone().sub(camera.position); d.y = 0; f.y = 0;
    return d.lengthSq() > 0.01 && f.lengthSq() > 1e-6 && f.normalize().dot(d.normalize()) < Math.cos(70 * Math.PI / 180);
  }
  function obstructed(a, b) {
    if (!scene) return false;
    const v = b.clone().sub(a), length = v.length();
    return length > .15 && !!firstHit(a, v.normalize(), length - .08, scene);
  }
  /* nobody stands in front of the thing (14 December 2026, Rose Hall: Tia, following the player, stood between the camera and Rosa Palmer's monument
     for the whole look). A person (a body with its own animation), not one of the look's own cast, any part of whom (knees, hips, chest, head) shows
     in the close shot, in the nearer part of the way to the thing (a person standing at the thing, as a printer at his press, still shows), is hidden while the look plays and shown again when it ends. One test per person, once per look. */
  const _a = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function clearFrame(o, p, look) {
    if (!scene || o.clear === false) return [];   /* o.clear: false turns it off for any shot */
    const moving = !!(o.view && (o.view.track || o.view.dolly));   /* a shot that pans or travels with moving people films them: only someone in the nearer part of the way is hidden, never the people out at the subject (Gold in Helsinki: the runners went missing for the first frame of a shot, an empty track; owner, 15 December 2026) */
    const keep = new Set((o.cast || []).map((c) => c && (c.body?.isObject3D ? c.body : null)).filter(Boolean)), out = [];
    _d.subVectors(look, p); const len = _d.length(); if (len < 0.2) return out; _d.divideScalar(len);
    _r.crossVectors(_d, UP); if (_r.lengthSq() < 1e-6) _r.set(1, 0, 0); _r.normalize(); _u.crossVectors(_r, _d);
    const tv = Math.tan((lensFor(o.view || {}) * Math.PI) / 360) * 1.05, th = tv * (camera.aspect || 1);   /* the half-height and half-width of the shot, a metre out */
    /* in the nearer part of the way, anywhere in the shot; or anywhere in front of the thing, in the middle third of the shot (14 December 2026: Tia
       stood at the foot of Rosa Palmer's monument, over its words, and was beyond the nearer part, so she stayed) */
    /* a close shot (the thing under 2.5 m away): anyone standing beside it, in the shot, is hidden too, not left cut off at the frame's edge with no head
       (15 December 2026: a sailor stood by the Shark Papers' bell, beside it, not in front of it). The cast a look names is kept, as always. */
    const close = len < 2.5 && !moving;
    const inShot = (q) => { const t = _a.subVectors(q, p).dot(_d); const x = Math.abs(_a.dot(_r)), y = Math.abs(_a.dot(_u));
      if (close && t >= 0.15 && t <= len + 0.8) return y < t * tv && x < t * th;
      if (t < 0.15 || t > len - 0.1) return false;
      if (t <= Math.min(len * 0.6, len - 0.25)) return y < t * tv && x < t * th; return !moving && y < t * tv / 3 && x < t * th / 3; };
    /* a body marked userData.subject is what a look is about (Air Jamaica's line of crew, "Look along the line of crew": the rule above hid the whole
       line, and the shot showed empty bags; 15 December 2026), so it is never hidden */
    const bodies = []; scene.traverseVisible((m) => { if (m.userData && m.userData.anim && !m.userData.subject && !keep.has(m)) bodies.push(m); });
    for (const m of bodies) {
      m.getWorldPosition(_q); const k = m.getWorldScale(_a).y || 1, y0 = _q.y;
      if ([0.5, 1.0, 1.35, 1.6].some((h) => { _q.y = y0 + h * k; return inShot(_q); })) { m.visible = false; m.userData.lsHidden = true; out.push(m); }   /* lsHidden: a game that shows its own people each frame (Helsinki's runners) leaves this one hidden */
    }
    return out;
  }
  const unclear = (s) => { for (const m of s.hid || []) { m.visible = true; m.userData.lsHidden = false; } s.hid = null; };
  const ctlOf = (c) => (c && (c.play ? c : c.userData && c.userData.anim)) || null;
  const castGo = (o, line) => { for (const c of o.cast || []) { if (c.done || (c.line ?? -1) !== line) continue; const k = ctlOf(c.body); if (k && k.get && k.get(c.clip)) { c.hold?.(true); (k.cue || k.play).call(k, c.clip, !!c.once); c.done = true; c.k = k; } } };
  const castEnd = (o) => { for (const c of (o && o.cast) || []) { if (c.k) { c.k.rest(); c.hold?.(false); } c.done = false; c.k = null; } };
  L.play = (o) =>
    new Promise((resolve) => {
      if (quick()) {
        o.reveal?.(1);
        resolve();
        return;
      }
      L.cancel();
      /* a cut shot: cancel just put the old shot's end in place (reveal(1)); set the new
         shot's first moment now, in the same frame, so the cut never shows the old end state */
      if (o.cut) o.reveal?.(0);
      freeze(true);
      bars(true);
      const p = new THREE.Vector3(...o.view.p),
        look = new THREE.Vector3(...o.view.look),
        F = o.first ? { p: new THREE.Vector3(...o.first.p), look: new THREE.Vector3(...o.first.look), fov: o.first.fov || 40, hold: o.first.hold ?? 1.4, share: o.first.share ?? 0.4, cut: !!o.first.cut } : null,
        /* the camera creeps a little toward the thing while it acts, as a storybook page is leaned in to */
        push = p.clone().lerp(look, o.push ?? 0.12);
      S = {
        o, t: 0, at: 0, phase: "in", resolve,
        p0: camera.position.clone(), q0: camera.quaternion.clone(), f0: fov(),
        p, push, q: aim(p, look), qPush: aim(push, look), f1: lensFor(o.view),
        inT: reduced || obstructed(camera.position, F?.p || p) || facingAway(F?.look || look) ? 0.01 : o.ease ?? 0.8, act: o.act ?? 2.2, line: o.line ?? 2.4, lines: o.lines || [], said: -1,
        F, share: F ? F.share : 0, main: { p, q: aim(p, look), f: lensFor(o.view) },
        c0: 0, cLen: 0, lt: 0, ci: 0, cuts: (o.cuts || []).filter((c) => c && c.p && c.look).map((c) => ({ ...c, line: c.line | 0, after: c.after || 0 })).sort((a, b) => a.line - b.line || a.after - b.after),
      };
      S.hid = clearFrame(o, p, look); for (const c of S.cuts) for (const m of clearFrame({ ...o, view: c }, new THREE.Vector3(...c.p), new THREE.Vector3(...c.look))) if (!S.hid.includes(m)) S.hid.push(m);   /* the cut views are cleared too */
      if (F) for (const m of clearFrame({ ...o, view: o.first }, F.p, F.look)) if (!S.hid.includes(m)) S.hid.push(m);   /* and the close first shot (review, 15 December 2026: Hosea's shoulder filled Pirates of Negril's first shot of the spyglass) */
      if (F) F.cut ||= obstructed(F.p, p);
      if (F) Object.assign(S, { p: F.p, q: aim(F.p, F.look), f1: F.fov });   /* ease in to the close shot of the thing first */
      /* o.cut: a hard cut. The camera is at the new angle at once, in the same frame as whatever the game changed for the shot (Gold in Helsinki's films: an ease
         of even 0.05 s showed the old angle over the runners already moved to the next shot, an empty track: owner, 15 December 2026) */
      if (o.cut) { camera.position.copy(S.p); camera.quaternion.copy(S.q); S.p0 = S.p.clone(); S.q0 = S.q.clone(); S.f0 = S.f1; S.inT = 0.01; }
      L.on = true;
      /* the skip X, as on every cinematic (owner, 29 November 2026: the Look action "should also use the X to close with a pop up showing what it was
         (only if it was skipped)"). It goes when the look ends by itself. */
      if (typeof document !== "undefined") S.hideX = showCinematicSkip(() => L.skip(), o.bed ? { bed: o.bed } : { noBed: true });   /* bed: a look that is a story film of its own plays its quiet score under it (rule 16) */
    });
  L.back = () =>
    new Promise((resolve) => {
      /* the player comes back facing the thing they looked at (owner, 29 November 2026: the zemi look was "spinning me around"): the look eased back to
         wherever the player had faced before it, half a turn when they tapped facing away. level(face) sets the view level and, with face.yaw, turned to it. */
      { const h = home(), lk = S && S.o.view && S.o.view.look; level?.(lk && h ? { yaw: Math.atan2(-(lk[0] - h.pos.x), -(lk[2] - h.pos.z)) } : undefined); }
      if (!S || quick()) {
        L.cancel();
        resolve();
        return;
      }
      S.hideX?.(); S.hideX = null;
      bars(false);
      say("");
      scope(false);
      Object.assign(S, { phase: "out", t: 0, resolve, p0: camera.position.clone(), q0: camera.quaternion.clone(), f0: camera.fov, outT: reduced || obstructed(camera.position, home().pos) ? 0.01 : S.o.ease ?? 0.8 });
    });
  /* the X: the look ends at once. The thing finishes its change, the line stops, and, only because it was skipped, the game's What happened card
     shows the look's lines (read(lines, done): the game's own card through engine/scene-warning.js readWhatHappened). When it is closed the look
     resolves as if it had ended by itself, and the game eases the camera back as usual. A look with no lines, or a game with no read, just ends. */
  L.skip = () => {
    const s = S; if (!s || !s.resolve || s.phase === "out") return;
    s.hideX?.(); s.hideX = null; stopVoice(); say("");
    s.o.reveal?.(1); castGo(s.o, -1);
    const m = s.main; if (s.phase === "in" || s.phase === "first" || s.phase === "on") { camera.position.copy(m.p); camera.quaternion.copy(m.q); setFov(m.f); }
    Object.assign(s, { phase: "hold", p: m.p, q: m.q, f1: m.f, push: m.p.clone(), qPush: m.q.clone(), t: 0, at: s.act });
    const r = s.resolve; s.resolve = null; s.skipped = true;
    if (read && s.lines.length) { bars(false); read(s.lines.slice(), () => r()); } else r();   /* the letterbox goes first: in cinematic mode the games hide their cards */
  };
  L.cancel = () => {
    if (!S) return;
    const s = S;
    s.hideX?.();
    S = null;
    L.on = false;
    level?.();
    s.o.reveal?.(1);
    castEnd(s.o);
    unclear(s);
    bars(false);
    say("");
    scope(false);
    freeze(false);
    setFov(fov());
    s.resolve?.();
  };
  L.tick = (dt) => {
    if (L.on) cancelConversation(camera);
    if (!S) return false;
    if (!L.paused) S.t += Math.min(dt, 0.1);
    const s = S;
    if (s.phase === "in") {
      const k = ease(s.t / s.inT);
      camera.position.lerpVectors(s.p0, s.p, k);
      camera.quaternion.slerpQuaternions(s.q0, s.q, k);
      setFov(s.f0 + (s.f1 - s.f0) * k);
      if (s.t >= s.inT) {
        s.phase = s.F ? "first" : "act";
        s.t = 0;
        if (s.o.sound) sound(s.o.sound);
        castGo(s.o, -1);   /* who does the thing starts now */
        if (!s.F && s.o.scope) scope(true);
      }
    } else if (s.phase === "first") {
      /* the close shot of the thing: hold while it starts to act, then move on to the main view */
      s.o.reveal?.(s.share * Math.min(1, s.t / s.F.hold));
      if (s.t >= s.F.hold) {
        const m = s.main, look = new THREE.Vector3(...s.o.view.look);
        Object.assign(s, { phase: "on", t: 0, p0: camera.position.clone(), q0: camera.quaternion.clone(), f0: camera.fov, p: m.p, q: m.q, f1: m.f, push: m.p.clone().lerp(look, s.o.push ?? 0.12) });
        s.qPush = aim(s.push, look);
      }
    } else if (s.phase === "on") {
      const onT = reduced || s.F.cut ? 0.01 : 0.9;   /* first.cut: a hard cut to the main view, not a glide */
      const k = ease(s.t / onT);
      camera.position.lerpVectors(s.p0, s.p, k);
      camera.quaternion.slerpQuaternions(s.q0, s.q, k);
      setFov(s.f0 + (s.f1 - s.f0) * k);
      if (s.o.scope && s.t > 0.55) scope(true);
      if (s.t >= onT) {
        s.phase = "act";
        s.t = 0;
        s.at = 0;   /* the thing's own clock: it acts in one smooth movement, never held for a voice */
      }
    } else if (s.phase === "act" || s.phase === "hold") {
      const k = s.cuts.length && s.ci > 0 ? ease(Math.min(1, (s.ct || 0) / s.cLen)) : ease(s.t / Math.max(s.act, s.lines.length * s.line));   /* with cuts: the creep of the angle now showing, on its own clock (s.ct) */
      camera.position.lerpVectors(s.p, s.push, k);
      camera.quaternion.slerpQuaternions(s.q, s.qPush, k);
      setFov(s.f1);
      if (s.o.view.dolly) { const dd = s.o.view.dolly(s.phase === "hold" ? 1 : Math.min(1, (s.at || 0) / s.act)); camera.position.set(dd[0], dd[1], dd[2]); }   /* a dolly: the camera itself travels with the action (with track, it keeps the subject framed as it goes) */
      if (s.o.view.track) { const tt = s.o.view.track(s.phase === "hold" ? 1 : Math.min(1, (s.at || 0) / s.act)); camera.quaternion.copy(aim(camera.position, new THREE.Vector3(tt[0], tt[1], tt[2]))); }   /* a pan: the camera stays put and turns to follow a moving thing */
      if (s.phase === "act") {
        /* the action runs on its own clock (s.at). It used the lines' clock, which is held while a line is read aloud, so a 2.2 s action froze part
           way until the first line ended (owner, 29 November 2026: Xaymaca's cassava "gets interrupted in the flip") */
        if (!L.paused) s.at = (s.at || 0) + Math.min(dt, 0.1);
        s.o.reveal?.(s.share + (1 - s.share) * Math.min(1, s.at / s.act));
        /* each line waits for its narration, then a pause to breathe before the next line or the pull back (owner, 27 November 2026: the
           scenes cut through the voice with no space). BREATH seconds of quiet after every spoken line. */
        const busy = voiceBusy();
        s.quiet = busy ? 0 : (s.quiet || 0) + Math.min(dt, 0.1);
        const settled = !busy && s.quiet >= BREATH;
        if (s.said >= 0 && s.t >= (s.said + 1) * s.line - 0.001 && !settled) s.t = (s.said + 1) * s.line - 0.001;   /* held just short of the next line (held exactly on it, floor() below started the next line anyway: every look read over its own voice, owner, 28 November 2026) */
        const i = Math.min(s.lines.length - 1, Math.floor(s.t / s.line));
        if (i > s.said) {
          say(s.lines[(s.said = i)]); speak(s.lines[i]); s.quiet = 0; castGo(s.o, i); s.o.onLine?.(i);
          s.lt = 0;
        }
        if (!L.paused) { s.lt += Math.min(dt, 0.1); s.ct = (s.ct || 0) + Math.min(dt, 0.1); }
        const spoke = (s.spoke = s.said !== s.spokeLine ? (s.spokeLine = s.said, busy) : (s.spoke || busy));   /* has this line been read aloud? with no voice a line lasts only s.line, so a cut timed for a long spoken line is brought forward to land inside it (Codex review, 10 December 2026) */
        const early = (c) => (spoke ? c.after : Math.min(c.after, s.line * 0.6));
        for (let c; (c = s.cuts[s.ci]) && c.line <= s.said && (c.line < s.said || s.lt >= early(c)); s.ci++) {   /* the next angle is due: cut to it at once */
          const cp = new THREE.Vector3(...c.p), cl = new THREE.Vector3(...c.look), nx = s.cuts[s.ci + 1];
          const span = nx ? (nx.line === c.line ? nx.after - c.after : 4 - c.after) : 6;   /* seconds it creeps: to the next cut (a spoken line is about 4 s) */
          Object.assign(s, { p: cp, push: cp.clone().lerp(cl, c.push ?? 0.12), q: aim(cp, cl), f1: c.fov || 40, ct: 0, cLen: Math.max(1.2, span) });
          s.qPush = aim(s.push, cl);
          camera.position.copy(cp); camera.quaternion.copy(s.q); setFov(s.f1);
        }
        if (s.at >= s.act && s.t >= s.lines.length * s.line && settled) {
          s.o.reveal?.(1);
          s.phase = "hold";
          s.hideX?.(); s.hideX = null;
          const r = s.resolve;
          s.resolve = null;
          r();
        }
      }
    } else if (s.phase === "out") {
      const k = ease(s.t / s.outT),
        h = home();
      camera.position.lerpVectors(s.p0, h.pos, k);
      camera.quaternion.slerpQuaternions(s.q0, h.quat, k);
      setFov(s.f0 + (fov() - s.f0) * k);
      if (s.t >= s.outT) {
        castEnd(s.o);
        unclear(s);
        S = null;
        L.on = false;
        freeze(false);
        setFov(fov());
        s.resolve?.();
        return false;
      }
    }
    return true;
  };
  ACTIVE = L;   /* the page's look shot, for the hand's pick-up close-up (engine/story.js createCarry) */
  return L;
}

/* cineLayer(): the letterbox bars and the line in the lower bar, for a game that has none of its own (Garvey, Tivoli, 23 November 2026). Made
   once; returns { bars(on), say(text) } for createLookShot. The bars slide in from top and bottom; the goal, hint and toast step aside. */
let CL = null;
export function cineLayer() {
  if (CL) return CL;
  const st = document.createElement('style');
  st.textContent = '#ls-bars{position:fixed;inset:0;pointer-events:none;z-index:60}#ls-bars::before,#ls-bars::after{content:"";position:absolute;left:0;right:0;height:0;background:#000;transition:height .8s ease}#ls-bars::before{top:0}#ls-bars::after{bottom:0}body.ls-cine #ls-bars::before,body.ls-cine #ls-bars::after{height:13vh}#ls-sub{position:fixed;left:0;right:0;bottom:0;height:13vh;margin:0;display:flex;align-items:center;justify-content:center;z-index:61;color:#f3e6cc;font-family:Georgia,serif;font-style:italic;font-size:clamp(1rem,2.6vw,1.5rem);pointer-events:none;text-align:center;padding:0 16px;opacity:0;transition:opacity .4s}body.ls-cine #ls-sub{opacity:1}body.ls-cine #goal,body.ls-cine #hint,body.ls-cine #toast,body.ls-cine #nudge{opacity:0!important;pointer-events:none}';
  document.head.appendChild(st);
  const bars = document.createElement('div'); bars.id = 'ls-bars'; bars.setAttribute('aria-hidden', 'true'); document.body.appendChild(bars);
  const sub = document.createElement('p'); sub.id = 'ls-sub'; sub.setAttribute('aria-live', 'polite'); document.body.appendChild(sub);
  CL = { bars: (on) => document.body.classList.toggle('ls-cine', on), say: (t) => { sub.textContent = t || ''; } };
  return CL;
}
/* where a camera at (p) with yaw and pitch (YXZ, as most games turn their eye) is looking, d metres ahead */
export function lookFrom(p, yaw, pitch, d = 3) { return [p[0] - Math.sin(yaw) * Math.cos(pitch) * d, p[1] + Math.sin(pitch) * d, p[2] - Math.cos(yaw) * Math.cos(pitch) * d]; }
