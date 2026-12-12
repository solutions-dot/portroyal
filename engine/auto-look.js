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
  return (id, player, now, allowed) => {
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
    fired.add(id);
    return true;
  };
}

const dwell = createDwell();
export function autoLook(player, camera, scene, button, item, id, at) {
  const now = performance.now();
  if (!enabled || !item || !at || item.game || item.manual || button.hidden || button.disabled ||
      !/^(Look|Read|Watch|Examine|Observe)\b/i.test(button.textContent.trim()) ||
      document.hidden || Array.from(document.querySelectorAll('[role="dialog"]:not([hidden])')).some(el => el.getClientRects().length) ||
      document.body.matches('.cine,.ls-cine,.talking')) return dwell(null, player, now, false);
  const dx = at[0] - player.x, dz = at[1] - player.z, d = Math.hypot(dx, dz);
  const facing = -Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz;
  if (!dwell(id, player, now, d <= 2.5 && facing >= d * .82 && Math.abs(player.pitch) < .95)) return;
  // Check the path to the interaction point once, after settling. If blocked,
  // the manual button stays available.
  const target = new Vector3(at[0], camera.position.y - .25, at[1]).sub(camera.position);
  const blocked = firstHit(camera.position, target.clone().normalize(), Math.max(0, target.length() - .2), scene);
  if (!blocked && button.getClientRects().length) button.click();
}
