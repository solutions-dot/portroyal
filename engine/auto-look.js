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
