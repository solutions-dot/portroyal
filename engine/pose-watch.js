/* engine/pose-watch.js: two faults that break a story and that a still place audit cannot see, because they come from what a person is playing at the moment
   (owner, 17 December 2026: "abba in port royal is not sitting on anything.. I need you to check for things like this. they break our story", and of the
   minister in the same camp: "his feet disappear into the ground"). Dev builds only: the shared runner (engine/checks.js, ?test=all) calls it every second
   of the autoplayer's run, and a game may call it from any review tool.

     seat  a person on a seated clip with nothing under the hips: no seat, bench, rock, step or floor within 32 cm below the hip joint (it sits about 12 cm
           above a seat). Abba was put back on her boat seat by idle variety, in the camp.
     sink  a person on a standing clip whose toes are more than 4 cm below the surface under them (the toe joint stands 2 to 7 cm above it). The minister
           knelt in the camp off the ground hold, and idle variety stood him up into the sand.

   The surface is whatever solid mesh is under the point (not people, not their clothes or what they hold, not a see-through card such as grass or water).
   poseFaults(scene) returns [{ kind, id, text, x, z }] for what is shown now. */
import * as THREE from 'three';
import { SEATED } from './anim.js';

const LYING = /^(Lie|Lying|Sleep|Dead|Fall|FallBack|Injured|Crawl|Tread|Swim|Float|Drown|Dive|Climb|Ride|Jump|Hang)/i;
const SEAT_GAP = 0.32, SINK = 0.04, RAY = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0), _v = new THREE.Vector3(), _s = new THREE.Sphere();

function shown(o) { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; }
function seeThrough(m) { return [].concat(m.material).some((x) => !x || x.visible === false || x.alphaTest > 0 || (x.transparent && x.opacity < 0.9) || x.colorWrite === false || x.isSpriteMaterial); }
function bodyOf(o) { for (let p = o; p; p = p.parent) if (p.userData && p.userData.anim) return p; return null; }
function nameOf(m) { const u = m.userData; return u.id || u.who || u.npc || u.base || u.look || (m.name && m.name !== 'Scene' ? m.name : 'a person'); }

/* the solid shapes near a body: meshes that are shown, not skinned, not part of any person, and not see-through */
function solids(scene) { const out = [];
  scene.updateMatrixWorld(true);
  scene.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || !o.geometry || o.userData.noPose || bodyOf(o) || seeThrough(o)) return; if (!shown(o)) return; out.push(o); });
  return out; }

function under(list, x, y, z, far) {
  RAY.set(_v.set(x, y, z), DOWN); RAY.far = far; RAY.near = 0;
  const near = list.filter((o) => { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); _s.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); return RAY.ray.intersectsSphere(_s); });
  const hit = RAY.intersectObjects(near, false)[0]; return hit ? hit.point.y : null; }

export function poseFaults(scene, { camera = null, range = 30 } = {}) {
  if (!scene) return []; const bodies = [];
  scene.traverse((o) => { if (o.userData && o.userData.anim && o.userData.anim.cur && o.isObject3D) bodies.push(o); });
  const live = bodies.filter((m) => shown(m) && !m.userData.noPose && !m.userData.lies && !m.userData.lying && !m.userData.riding && !m.userData.swims);   /* lies or lying: laid down on purpose (Sangster in his Montreal bed) */
  if (!live.length) return [];
  const cam = camera && camera.getWorldPosition(new THREE.Vector3());
  const list = solids(scene), out = [];
  for (const m of live) {
    const act = m.userData.anim.cur, clip = act.getClip && act.getClip(); if (!clip) continue;
    if (typeof act.getEffectiveWeight === 'function' && act.getEffectiveWeight() < 0.5) continue;   /* mid change of clip: judged once it leads (a settled clip reads about 0.86 beside the base) */
    const hips = m.getObjectByName('mixamorigHips'); if (!hips) continue;
    const H = hips.getWorldPosition(new THREE.Vector3()); if (cam && H.distanceTo(cam) > range) continue;
    const name = clip.name, id = nameOf(m);
    if (SEATED.test(name)) {
      const y = under(list, H.x, H.y + 0.05, H.z, SEAT_GAP + 0.05);
      if (y === null) out.push({ kind: 'seat', id, x: H.x, z: H.z, text: `seat: ${id} plays ${name} with nothing under the hips (no seat within ${SEAT_GAP * 100} cm) at ${H.x.toFixed(1)}, ${H.z.toFixed(1)}` });
      continue; }
    if (LYING.test(name)) continue;
    let worst = 0;
    for (const side of ['Left', 'Right']) { const t = m.getObjectByName('mixamorig' + side + 'ToeBase'); if (!t) continue; const T = t.getWorldPosition(new THREE.Vector3());
      const y = under(list, T.x, Math.max(H.y, T.y + 0.3), T.z, Math.max(H.y, T.y + 0.3) - T.y + 0.6); if (y === null) continue;
      worst = Math.max(worst, y - T.y); }
    if (worst > SINK) out.push({ kind: 'sink', id, x: H.x, z: H.z, text: `sink: ${id} plays ${name} with the toes ${(worst * 100).toFixed(0)} cm into the ground at ${H.x.toFixed(1)}, ${H.z.toFixed(1)}` });
  }
  return out; }

/* poseWatch(): gathers the faults over a run, the worst of each person and kind once */
export function poseWatch() { const seen = new Map();
  return {
    sample(scene, opts = {}) { for (const f of poseFaults(scene, opts)) { const k = f.kind + '|' + f.id; if (opts.where) f.text = opts.where + ': ' + f.text; if (!seen.has(k)) seen.set(k, f); } },
    lines() { return [...seen.values()].map((f) => f.text); } }; }
