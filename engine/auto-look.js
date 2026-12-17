import { placeActionButton } from './action-button.js';
import { firstHit, sceneSolids } from './lens-check.js';
import { Vector3, Box3 } from 'three';

const key = 'pastport.autoLook';
let enabled = true;
function install() {
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  const title = document.getElementById('jtitle');
  if (!title) return;
  const label = document.createElement('label'), box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = enabled;
  /* a 44 x 44 px tap target for phones (rule 5, engine/ui-audit.js), drawn as a normal-sized tick box in its middle */
  const tick = (on) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 22'><rect x='1' y='1' width='20' height='20' rx='3' fill='${on ? '#c9a227' : '#fff'}' stroke='#5a4a2a' stroke-width='2'/>${on ? "<path d='M5 11.5l4 4 8-9' fill='none' stroke='#2a1e08' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/>" : ''}</svg>`)}")`;
  const draw = () => { box.style.backgroundImage = tick(box.checked); };
  box.style.cssText = 'appearance:none;-webkit-appearance:none;width:44px;height:44px;margin:0;flex:none;cursor:pointer;background:center / 22px 22px no-repeat';
  draw();
  box.addEventListener('change', () => {
    draw();
    enabled = box.checked;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
  });
  label.style.cssText = 'display:flex;align-items:center;gap:.25em;padding:0 .5em;font:inherit;cursor:pointer';
  label.append(box, 'Automatic Look actions');
  (title.closest('header') || title).after(label);
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
}

export function createDwell() {
  let start;
  const fired = new Set();
  const dwell = (id, player, now, allowed, commit = true) => {
    if (!allowed || !id) { start = null; return false; }
    const { x, z, yaw, pitch } = player;
    if (!start || start.id !== id || now - start.last > 250 || now < start.last ||
        Math.hypot(x - start.x, z - start.z) > .055 ||
        Math.abs(yaw - start.yaw) > .06 || Math.abs(pitch - start.pitch) > .06) {
      start = { id, x, z, yaw, pitch, now, last: now };
      return false;
    }
    start.last = now;
    if (now - start.now < 550 || fired.has(id)) return false;
    if (commit) fired.add(id);
    return true;
  };
  dwell.forget = (id) => fired.delete(id);
  return dwell;
}

const dwell = createDwell();
const retry = new Map(), _box = new Box3();
// A Look fires once while its objective is on offer, but comes back to life when the
// objective returns after being gone a while: a chapter started again in the same page
// (owner, 12 December 2026: it needed the button after a restart).
const seen = new Map(), REARM = 2000;
/* While Automatic Look is on, the Look button keeps out of sight: the goal already says what to look at, and the look starts by itself (owner,
   13 December 2026: "if look is automatic now, do we really need to show the look prompt again? seems like one less onscreen text"; the goal line and
   the button said nearly the same words). It fades in as the manual way only when the look has not started after WAIT_MS within reach (facing away,
   or something in the way), and always when Automatic Look is off. It stays clickable underneath (opacity only), so a key or a tap still works. */
const WAIT_MS = 2000, near = new Map(), blockedAt = new Map(), lastCall = new Map();
function waitStyle() {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function' || !document.head || document.getElementById('autoLookCss')) return;
  const st = document.createElement('style'); st.id = 'autoLookCss'; st.textContent = '.auto-wait{opacity:0!important;pointer-events:none!important;transition:opacity .4s}'; document.head.appendChild(st);
}
export function autoLook(player, camera, scene, button, item, id, at, view) {
  const now = performance.now();
  if (item && id) {
    const last = seen.get(id);
    if (last !== undefined && now - last > REARM) dwell.forget(id);
    seen.set(id, now);
  }
  const lookish = !!(enabled && item && at && !item.game && !item.manual && button && !button.hidden && !button.disabled &&
      /^(Look|Read|Watch|Examine|Observe|Listen)\b/i.test(button.textContent.trim()));
  if (button) {
    if (!lookish) { button.classList?.remove('auto-wait'); if (id) near.delete(id); }
    else {
      waitStyle();
      const reach = Math.hypot(at[0] - player.x, at[1] - player.z) <= 2.5;   /* at: where the player stands, [x, z], as below */
      if (!reach) near.delete(id); else if (!near.has(id)) near.set(id, now);
      /* a look that is playing, or a film or talk, starts the wait again, so the button stays out of sight for WAIT_MS after the close-up ends
         (owner, 17 December 2026: "at the end, it seems to still flash the look button momentarily that looks like a glitch": the wait had long
         run out, so the button showed between the close-up's end and the next goal) */
      if (document.body?.matches?.('.cine,.ls-cine,.talking') || now - (lastCall.get(id) ?? now) > 300) near.set(id, now);   /* (a game that stops calling this while its close-up runs counts too) */
      lastCall.set(id, now);
      const since = near.get(id), blocked = blockedAt.has(id) && now - blockedAt.get(id) < 1500;
      const hide = !blocked && (since === undefined || now - since < WAIT_MS);
      button.classList?.toggle('auto-wait', hide);
      /* the class belongs to this Look's words: when a game reuses the button for anything else (an exit, an optional action) without calling
         autoLook again, the class goes the moment the words change, so the new button is never left invisible (PR 292 review) */
      button._awText = button.textContent.trim();
      if (hide && !button._awObs && typeof MutationObserver !== 'undefined') {
        button._awObs = new MutationObserver(() => { if (button.textContent.trim() !== button._awText || button.hidden) button.classList.remove('auto-wait'); });
        button._awObs.observe(button, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
      }
    }
  }
  if (!lookish) faceTake(player, camera, button, item, id, at, now);   /* a Look has its own start when faced (above); every other action turns the view */
  if (!lookish ||
      document.hidden || Array.from(document.querySelectorAll('[role="dialog"]:not([hidden])')).some(el => el.getClientRects().length) ||
      document.body.matches('.cine,.ls-cine,.talking')) return dwell(null, player, now, false);
  // Authored shots use [x, y, z]; queued requests can supply [x, z] and focusY.
  // `at` is where the player stands, not the thing: aim at the Look's own close-up
  // (item.view.look) or the place's (view.look) so the player must face the subject
  // and the scenery check reaches it (12 December 2026, Xaymaca review).
  const focus = item.focus || item.view?.look || view?.look || at;
  const z = focus[2] ?? focus[1];
  const y = item.focusY ?? (focus.length >= 3 ? focus[1] : camera.position.y - .25);
  const dx = focus[0] - player.x, dz = z - player.z, d = Math.hypot(dx, dz);
  const distance = Math.hypot(at[0] - player.x, at[1] - player.z);
  const facing = -Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz;
  if (!dwell(id, player, now, distance <= 2.5 && facing >= d * .82 && Math.abs(player.pitch) < .95, false)) return;
  // Check the path to the subject, after settling. If blocked, the manual button
  // stays available, and the path is checked again only once the camera has moved
  // or 0.6 s has gone by (12 December 2026: every 300 ms, a ray
  // against the whole scene, was part of what made the camera feel heavy).
  const last = retry.get(id), cam = camera.position;
  if (last && now < last.at + 600 && cam.distanceTo(last.p) < .05) return;
  retry.set(id, { at: now, p: cam.clone() });
  const subject = new Vector3(focus[0], y, z), target = subject.clone().sub(cam), dir = target.clone().normalize(), far = Math.max(0, target.length() - .2);
  // A mesh whose box holds the subject is the thing looked at (a house's wall, the
  // ground under a ship at sea), not something in front of it: set it aside and look again.
  let candidates = sceneSolids(scene), blocked = null;
  for (let k = 0; k < 6; k++) {
    blocked = firstHit(cam, dir, far, scene, candidates);
    if (!blocked || !_box.setFromObject(blocked.object).expandByScalar(.3).containsPoint(subject)) break;
    const skip = blocked.object; candidates = candidates.filter(o => o !== skip); blocked = null;
  }
  if (blocked) blockedAt.set(id, now); else blockedAt.delete(id);
  if (!blocked && button.getClientRects().length) {
    dwell(id, player, now, true);
    retry.delete(id);
    button.classList?.remove('auto-wait');
    button.click();
  }
}


// Story observations use the same manual button, dwell, preference and obstruction
// rules as proximity objectives. Keep the request valid only in its story context.
export function createLookRequest({ player, camera, scene, quiet }) {
  let pending, button;
  const clear = () => { if (button) button.hidden = true; };
  const cancel = () => { if (pending) pending.resolve(false); pending = null; clear(); };
  return {
    get pending() { return !!pending; },
    activate() {
      if (!pending || !button || button.hidden || !quiet() || !pending.valid()) return false;
      const p = player();
      if (Math.hypot(p.x - pending.at[0], p.z - pending.at[1]) > 2.5) return false;
      button.click();
      return true;
    },
    request(o) {
      cancel();
      return new Promise(resolve => { pending = { ...o, resolve }; });
    },
    cancel,
    tick() {
      if (!pending) return;
      if (!pending.valid()) return cancel();
      if (!button) {
        button = document.createElement('button');
        placeActionButton();
        button.className = 'btn look-request';
        button.style.zIndex = '55';
        button.addEventListener('click', async () => {
          const o = pending;
          if (!o || !o.valid() || !quiet()) return;
          pending = null; clear();
          try { o.resolve(await o.play()); } catch (error) { o.resolve(false); console.error(error); }
        });
        document.body.appendChild(button);
      }
      const o = pending, p = player();
      button.textContent = o.label || 'Look';
      button.hidden = !quiet() || Math.hypot(p.x - o.at[0], p.z - o.at[1]) > 2.5;
      autoLook(p, camera, scene, button, o, o.id, o.at);
    }
  };
}

/* A thing to pick up: when the player comes within reach and its button shows, the view turns to it by itself, so the thing the button names is on
   screen (owner, 17 December 2026: "many times, the thing to be picked up is not visible when the player is standing or looking, but we see the
   button.. I would want, when we are close, for it to automatically look at the thing.. but picking it up still the button press"). It never presses
   the button. It turns once per approach, eases over FACE.ms, gives way the moment the player turns the view themselves, and leaves a thing that is
   already in front alone. One way for every game ("standardize for all games so its a easy change"): every setting is in FACE below, and a game only
   says where the thing lies, on the item it already gives autoLook:
     item.focus   [x, y, z] or [x, z], an Object3D, or a function returning either (a thing that moves, or one of a pile);
                  else item.start ([x, y, z, ry] as the template games' steps.js gives it), else item.view.look
     item.noFace  true for an action that should never turn the view
   Since 17 December 2026 it is every action with a button, not only pick-ups (owner: "isnt that we discussed for all the action items like the
   look? ... many times the user doesnt see it based on where the item is and their viewing angle"): a task, a put (which turns to where the thing
   goes, at) and a pick-up all turn the view to their thing as the button shows. A Look keeps its own way: it starts by itself when faced. */
export const FACE = {
  reach: 2.6,          /* metres from where the player stands for it */
  ms: 700,             /* how long the turn takes */
  tilt: 0.55,          /* how much of the way down it tips: a little short, so the thing sits just under the button in the middle */
  tiltMax: [-0.55, 0.4],
  front: 0.3,          /* a thing within this (radians, either way) is already in front: no turn */
};
const faced = new Map(), _fv = new Vector3();
let lastTurn = -1e9;
if (typeof addEventListener !== 'undefined') for (const ev of ['pointermove', 'touchmove']) addEventListener(ev, (e) => { if (e.buttons || e.touches) lastTurn = performance.now(); }, { capture: true, passive: true });
if (typeof addEventListener !== 'undefined') addEventListener('keydown', (e) => { if (/Arrow(Left|Right|Up|Down)|^[qe]$/i.test(e.key)) lastTurn = performance.now(); }, { capture: true, passive: true });
function focusOf(item) {
  let f = item.focus ?? item.start ?? item.view?.look;
  if (typeof f === 'function') f = f();
  if (f && f.isObject3D) { if (!f.visible && f.parent) return null; f.getWorldPosition(_fv); return [_fv.x, _fv.y, _fv.z]; }
  return Array.isArray(f) && f.length >= 2 ? f : null;
}
function faceTake(player, camera, button, item, id, at, now) {
  const key = id || 'take';
  const shown = button && !button.hidden && !button.disabled && !item?.noFace;   /* every action with a button: a pick-up, a put, a look, a task */
  const text = shown ? button.textContent.trim() : '', putting = !!(item?.put && text === item.put);
  const own = enabled && item && at && shown ? (putting ? (Array.isArray(item.at) ? item.at : null) : focusOf(item)) : null;
  const f = own || (enabled && item && at && shown ? at : null);   /* a put turns to where it goes (item.at), anything else to its thing; else to the action's spot */
  const ok = f && Number.isFinite(player?.yaw) && Number.isFinite(player?.pitch) && !(typeof document !== 'undefined' && document.body?.matches?.('.cine,.ls-cine,.talking'));
  const st = faced.get(key);
  if (!ok || Math.hypot(at[0] - player.x, at[1] - player.z) > FACE.reach) { if (st && (!ok || now - st.t0 > FACE.ms + 500)) faced.delete(key); return; }   /* out of reach: the next approach turns again */
  const fx = f[0], fy = f.length >= 3 ? f[1] : null, fz = f.length >= 3 ? f[2] : f[1];
  if (st) {
    if (st.done) return;
    if (lastTurn > st.t0) { st.done = true; return; }   /* the player turned the view: theirs from here */
    const k = Math.min(1, (now - st.t0) / FACE.ms), e = k * k * (3 - 2 * k);
    player.yaw = st.y0 + st.dy * e; player.pitch = st.p0 + (st.p1 - st.p0) * e;
    if (k >= 1) st.done = true;
    return;
  }
  const dx = fx - player.x, dz = fz - player.z, d = Math.hypot(dx, dz);
  if (d < 0.05 || (!own && d < 0.8)) { faced.set(key, { t0: now, done: true }); return; }   /* standing on the action's own spot with no thing named: no turn to a random side */
  const eye = camera?.getWorldPosition ? camera.getWorldPosition(_fv).y : 1.6;
  const yaw = Math.atan2(-dx, -dz), pitch = Math.max(FACE.tiltMax[0], Math.min(FACE.tiltMax[1], Math.atan2((fy ?? eye - 0.6) - eye, d) * FACE.tilt));
  let dy = yaw - player.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  if (Math.abs(dy) < FACE.front && Math.abs(pitch - player.pitch) < FACE.front) { faced.set(key, { t0: now, done: true }); return; }   /* already in front */
  faced.set(key, { t0: now, y0: player.yaw, dy, p0: player.pitch, p1: pitch, done: false });
}
