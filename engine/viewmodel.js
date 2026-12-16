/* engine/viewmodel.js: a thing held in front of the camera (a lamp in your hand) never goes into a wall or a person (6 December 2026).
   The owner walked up to the end of the night coach in Kendal and the lamp went through the wall: the player stops at the wall's edge, but the lamp hangs
   60 cm in front of the eyes. Then, the same day: "lamp is cutting through people" (the seated passengers beside the aisle).
   keepHeldOut(obj, camera, walls, home, opts) runs each frame. walls are floor boxes [x0, z0, x1, z1] or [x0, z0, x1, z1, top]: with a top (a bench seat,
   a bench back) the box only reaches that high, and the lamp may hang above it. opts.people: [{ x, z, r, top }] upright cylinders round the people near
   you (a seated person's cylinder is centred a little in front of the hips, over the knees). The thing swings in toward the middle of the view and
   draws back toward the eyes, and a little down, until its ball (its centre lifted by opts.lift, radius opts.margin) is clear, at once, then eases back
   out when there is room. home: [x, y, z], where the thing hangs in the camera's frame when nothing is in the way. Cheap: at most 21 tries a frame. */
import * as THREE from 'three';
import { mergeProp } from './batch.js';
const v = new THREE.Vector3();
const posAt = (home, t, out) => out.set(home[0] * (1 - t), home[1] - t * 0.12, home[2] * (1 - 0.6 * t));   /* t 0: where it hangs; t 1: in front of the chest, in the middle */
export function keepHeldOut(obj, camera, walls, home, { margin = 0.1, lift = 0.12, people = null, dt = 1 / 60 } = {}) {
  if (!obj || !obj.visible) return;
  if (!obj.userData.merged) mergeProp(obj);   /* the thing in your hand draws as one piece per material (engine/batch.js), once */
  camera.updateMatrixWorld();
  const blocked = (t) => { posAt(home, t, v).applyMatrix4(camera.matrixWorld); const cy = v.y + lift;
    if (walls) for (const w of walls) if (v.x > w[0] - margin && v.x < w[2] + margin && v.z > w[1] - margin && v.z < w[3] + margin && (w.length < 5 || cy - margin < w[4])) return true;
    if (people) for (const p of people) { const dx = v.x - p.x, dz = v.z - p.z, rr = p.r + margin; if (dx * dx + dz * dz < rr * rr && cy - margin < p.top) return true; }
    return false; };
  let t = 0; while (t < 1 && blocked(t)) t = Math.min(1, t + 0.05);
  const cur = obj.userData.heldT ?? 0, next = t > cur ? t : cur - Math.min(cur - t, dt * 1.5);   /* in at once, out slowly */
  obj.userData.heldT = next;
  posAt(home, next, obj.position);
}
/* the cylinders for keepHeldOut from a game's people: list of { x, z, ry, h, seated } (h: standing height), only those within `near` metres of (px, pz) */
export function heldPeople(list, px, pz, near = 2.2, out = []) {
  out.length = 0;
  for (const n of list) { const dx = n.x - px, dz = n.z - pz; if (dx * dx + dz * dz > near * near) continue;
    if (n.seated) { const f = 0.18 * (n.h / 1.7); out.push({ x: n.x + Math.sin(n.ry || 0) * f, z: n.z + Math.cos(n.ry || 0) * f, r: 0.3 * Math.max(0.7, n.h / 1.7), top: n.h * 0.78 }); }
    else out.push({ x: n.x, z: n.z, r: 0.24 * Math.max(0.7, n.h / 1.7), top: n.h }); }
  return out;
}
