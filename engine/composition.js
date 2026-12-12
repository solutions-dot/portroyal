import { firstHit, solids } from './lens-check.js';
import { Vector3, Box3, Ray } from 'three';

// The draw pass borrows the lens and position for one frame. Game physics,
// hit testing and authored shots keep their own camera.
const pending = new WeakMap();
// The scene each camera last drew, so the talk camera can look for a ceiling.
const scenes = new WeakMap();
export const sceneOf = (camera) => scenes.get(camera);
export function queueConversation(camera, shot) { pending.set(camera, shot); }

export function cancelConversation(camera) {
  const shot = pending.get(camera);
  if (shot) {
    shot.T.relax = 0;
    shot.T.back = 0;
    shot.T.direction = shot.T.probe = shot.T.lens = null;
  }
  pending.delete(camera);
}

export function panelTop() {
  if (typeof document === 'undefined') return 1;
  const panel = document.getElementById('dialogue');
  if (!panel || panel.hidden) return 1;
  const rect = panel.getBoundingClientRect();
  return rect.height ? Math.max(.25, Math.min(1, rect.top / innerHeight)) : 1;
}

export function composition(distance, top, aspect, base) {
  const eyes = Math.min(.33, top * .39);
  const target = aspect < .85 ? Math.max(60, base - 6) : 52;
  // Leave room below the eyes for gestures and above them for hair.
  const half = Math.max(.62 / Math.max(.1, top - eyes - .05), .22 / Math.max(.08, eyes - .07)) / 2;
  const fov = Math.min(88, Math.max(target, 2 * Math.atan2(half, distance) * 180 / Math.PI));
  return { eyes, fov, distance: Math.max(1.7, Math.min(2.3, half / Math.tan(target * Math.PI / 360))) };
}

// Sweep the lens footprint through scenery. Animated skeleton bounds are
// refreshed on each probe so a crossing bystander can shorten the camera move.
export function clearance(scene, origin, direction, length) {
  let room = length;
  const scenery = solids(scene);
  const side = new Vector3(direction.z, 0, -direction.x).normalize();
  const offsets = [[0,0],[-.22,0],[.22,0],[0,-.18],[0,.18],[-.22,-.18],[.22,-.18],[-.22,.18],[.22,.18]];
  for (const [x,y] of offsets) {
    const from = origin.clone().addScaledVector(side, x); from.y += y;
    const hit = firstHit(from, direction, length + .22, scene, scenery);
    if (hit) room = Math.min(room, Math.max(0, hit.distance - .22));
  }
  const skeletons = new Set(), box = new Box3(), v = new Vector3(), ray = new Ray(origin, direction);
  scene.traverseVisible(o => {
    if (!o.isSkinnedMesh || !o.skeleton || skeletons.has(o.skeleton)) return;
    for (let parent = o; parent; parent = parent.parent) {
      if (parent.isCamera || parent.userData.noAudit) return;
    }
    skeletons.add(o.skeleton); box.makeEmpty();
    for (const bone of o.skeleton.bones) {
      bone.updateWorldMatrix(true, false); box.expandByPoint(v.setFromMatrixPosition(bone.matrixWorld));
    }
    box.expandByScalar(.22);
    if (box.containsPoint(origin)) { room = 0; return; }
    const hit = ray.intersectBox(box, v);
    if (hit) room = Math.min(room, Math.max(0, hit.distanceTo(origin) - .2));
  });
  return room;
}

export function drawConversation(camera, scene, render) {
  scenes.set(camera, scene);
  const shot = pending.get(camera);
  if (!shot) return render();
  pending.delete(camera);
  const { head, T, dt } = shot;
  const returning = !T.on || T.held;
  if (returning && !T.direction) return render();
  const p = camera.position.clone(), fov = camera.fov;
  const dir = returning ? T.direction : new Vector3(p.x - head.x, 0, p.z - head.z);
  const d = dir.length();
  if (d < .05) return render();
  dir.normalize();
  T.direction = dir;
  const top = shot.top ?? 1, ideal = composition(d, top, camera.aspect, fov);
  const back = returning ? 0 : Math.max(0, ideal.distance - d);
  const k = 1 - Math.exp(-6 * Math.min(dt, .1));
  if ((back > 0 || T.back > .01) && (!T.probe || T.probe.length + .05 < back || T.probe.p.distanceTo(p) > .12 || T.probe.dir.dot(dir) < .998 || (T.probe.age += dt) > .1)) {
    T.probe = { p, dir, length: Math.max(back, T.back), age: 0, room: clearance(scene, p, dir, Math.max(back, T.back)) };
  }
  const room = T.probe?.room || 0;
  T.back = Math.min(room, T.back + (Math.min(back, room) - T.back) * k);
  const fit = composition(d + T.back, top, camera.aspect, fov);
  if (returning) fit.fov = fov;
  T.lens = (T.lens ?? fov) + (fit.fov - (T.lens ?? fov)) * k;
  try {
    camera.position.addScaledVector(dir, T.back);
    camera.fov = T.lens;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    return render();
  } finally {
    camera.position.copy(p);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}

// Keep the text readable on short displays by placing Next beside the line.
// Choices keep the full-width stacked layout.
if (typeof document !== 'undefined' && document.head) {
  const style = document.createElement('style');
  style.textContent = `
    @media (min-width: 620px) and (max-height: 650px) {
      #dialogue:not([hidden]):has(> #next:not([hidden])):has(> #choices:empty) {
        display:grid; grid-template-columns:minmax(0,1fr) auto; gap:.25rem .8rem;
        padding:.55rem 3.5rem .55rem 1rem; max-height:55vh; overflow:auto;
      }
      #dialogue > #next { grid-column:2; grid-row:1 / 3; align-self:center }
      #dialogue > #line { grid-column:1 }
    }`;
  document.head.appendChild(style);
}
