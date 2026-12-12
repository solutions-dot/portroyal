import { placeActionButton } from './action-button.js';
import { firstHit } from './lens-check.js';
import { Vector3 } from 'three';

const key = 'pastport.autoLook';
let enabled = true;
function install() {
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  const title = document.getElementById('jtitle');
  if (!title) return;
  const label = document.createElement('label'), box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = enabled;
  box.addEventListener('change', () => {
    enabled = box.checked;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
  });
  label.style.cssText = 'display:flex;align-items:center;gap:.5em;padding:.5em;font:inherit;cursor:pointer';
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
  return (id, player, now, allowed, commit = true) => {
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
}

const dwell = createDwell();
const retry = new Map();
export function autoLook(player, camera, scene, button, item, id, at) {
  const now = performance.now();
  if (!enabled || !item || !at || item.game || item.manual || button.hidden || button.disabled ||
      !/^(Look|Read|Watch|Examine|Observe)\b/i.test(button.textContent.trim()) ||
      document.hidden || Array.from(document.querySelectorAll('[role="dialog"]:not([hidden])')).some(el => el.getClientRects().length) ||
      document.body.matches('.cine,.ls-cine,.talking')) return dwell(null, player, now, false);
  // Authored shots use [x, y, z]; queued requests can supply [x, z] and focusY.
  const focus = item.focus || at;
  const z = focus[2] ?? focus[1];
  const y = item.focusY ?? (focus.length >= 3 ? focus[1] : camera.position.y - .25);
  const dx = focus[0] - player.x, dz = z - player.z, d = Math.hypot(dx, dz);
  const distance = Math.hypot(at[0] - player.x, at[1] - player.z);
  const facing = -Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz;
  if (!dwell(id, player, now, distance <= 2.5 && facing >= d * .82 && Math.abs(player.pitch) < .95, false)) return;
  // Check the path to the subject, after settling. If blocked,
  // the manual button stays available.
  if (now < (retry.get(id) || 0)) return;
  retry.set(id, now + 300);
  const target = new Vector3(focus[0], y, z).sub(camera.position);
  const blocked = firstHit(camera.position, target.clone().normalize(), Math.max(0, target.length() - .2), scene);
  if (!blocked && button.getClientRects().length) {
    dwell(id, player, now, true);
    retry.delete(id);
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
