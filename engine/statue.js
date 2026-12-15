/* engine/statue.js (14 December 2026, Rose Hall: Rosa Palmer's monument had a mourning woman built of tubes and balls; the owner asked whether it was accurate).
   A carved figure from a real body: a game's packed body is posed, baked into one still mesh in the pose and given one material (marble, bronze, stone).
   It is not a person: it has no animation, no skeleton and no talk, so the people audits pass it by, and the place's merge leaves its holder alone.

     statueHolder(parent, name, { pose, material, height, fit, extra })
       name      a packed model of the game's own that only the statue loads (a renamed copy of a body file, e.g. rh_statue.js), so the game's
                 own copy of that body is untouched (engine/loader.js unpacks each file once)
       pose      { boneSuffix: [x, y, z] }: radians added to each bone's own rest rotation, e.g. { Spine1: [0.3, 0, -0.2], Head: [0.5, 0, -0.3] };
                 or { boneSuffix: { to: [x, y, z] } }: the bone points at that spot in the body's own space (arms: aim the arm at the elbow, the
                 forearm at the hand). Bones are posed in the order given, so lean the spine before aiming the arms.
       material  the stone (one material for the whole figure)
       height    the figure's standing height in metres, before the pose (it is scaled to it); feet at y = 0, centred on x and z
       fit(o, scene)  called with the baked figure once it is in place (to hide a stand-in, add a veil, and so on), and the loaded body, so a part of
                 it can be baked too: bakePose(scene, pose, material, height, { part: 'Head' }) gives the head alone, centred, height metres tall
     A stand-in built by the game shows until the body has loaded.

   bakePose(scene, pose) does the work and can be used on its own (a body already loaded by the game, cloned first). */
import * as THREE from 'three';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { model } from './loader.js';

export function bakePose(scene, pose = {}, material, height, { part } = {}) {
  const root = skClone(scene); root.updateMatrixWorld(true);
  const rest = new THREE.Box3().setFromObject(root, true), restH = rest.max.y - rest.min.y;   /* the height is the body's standing height, before the pose */
  const bones = []; root.traverse((o) => { if (o.isBone) bones.push(o); });
  if (globalThis.__STATUE_BONES) console.log('STATUE BONES ' + bones.map((o) => o.name).join(','));
  for (const [k, r] of Object.entries(pose)) {
    const re = new RegExp('(^|[:_]|mixamorig)' + k + '$'), b = bones.find((o) => re.test(o.name));
    if (!b) continue;
    if (Array.isArray(r)) { b.rotation.x += r[0]; b.rotation.y += r[1]; b.rotation.z += r[2]; continue; }
    /* { to: [x, y, z] }: the bone is turned so it points at that spot, in the body's own space (feet at 0, facing +z, its left +x, its own scale) */
    root.updateMatrixWorld(true); const c = b.children.find((o) => o.isBone); if (!c) continue;
    const from = b.getWorldPosition(new THREE.Vector3()), now = c.getWorldPosition(new THREE.Vector3()).sub(from).normalize();
    const want = new THREE.Vector3(...r.to).applyMatrix4(root.matrixWorld).sub(from).normalize();
    const turn = new THREE.Quaternion().setFromUnitVectors(now, want), pq = b.parent.getWorldQuaternion(new THREE.Quaternion()), bq = b.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.copy(pq.invert().multiply(turn.multiply(bq)));
  }
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), geos = [], v = new THREE.Vector3(), m = new THREE.Matrix4();
  root.traverse((o) => {
    if (!o.isMesh || o.userData.measureOnly || /^SkirtSeat/.test(o.name) || !o.visible) return;
    let hid = false; for (let p = o; p; p = p.parent) if (p.visible === false) hid = true; if (hid) return;
    const src = o.geometry, pos = src.attributes.position, g = new THREE.BufferGeometry(), out = new Float32Array(pos.count * 3);
    m.multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      if (o.isSkinnedMesh) o.applyBoneTransform(i, v);   /* the posed place of the vertex in the mesh's own space */
      v.applyMatrix4(m);
      out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z;
    }
    g.setAttribute('position', new THREE.BufferAttribute(out, 3));
    if (src.index) g.setIndex(src.index.clone());
    if (part) {   /* only the faces that move with one bone (and the bones under it): a head for a carved head, a hand */
      const re = new RegExp('(^|[:_]|mixamorig)' + part + '$');
      if (!o.isSkinnedMesh || !src.attributes.skinIndex) { let under = false; for (let q = o.parent; q; q = q.parent) if (re.test(q.name)) under = true; if (!under) return; }   /* a rigid piece hung on the bone (hair, a hat) goes whole */
      else { const keep = new Set(); o.skeleton.bones.forEach((b, i) => { for (let q = b; q; q = q.parent) if (re.test(q.name)) { keep.add(i); break; } });
      const SI = src.attributes.skinIndex, SW = src.attributes.skinWeight, mine = (i) => { let w = 0; for (let c = 0; c < 4; c++) if (keep.has(SI.getComponent(i, c))) w += SW.getComponent(i, c); return w > 0.5; };
      const idx = src.index ? src.index.array : Array.from({ length: pos.count }, (_, i) => i), out2 = [];
      for (let t = 0; t < idx.length; t += 3) if (mine(idx[t]) && mine(idx[t + 1]) && mine(idx[t + 2])) out2.push(idx[t], idx[t + 1], idx[t + 2]);
      if (!out2.length) return; g.setIndex(out2); }
    }
    geos.push(g.index ? g.toNonIndexed() : g);
  });
  const geo = mergeVertices(mergeGeometries(geos, false), 1e-4); for (const g of geos) g.dispose();   /* welded, so the stone is smooth across the body's seams */
  geo.computeVertexNormals();
  geo.computeBoundingBox(); const bb = geo.boundingBox, k = height ? height / (part ? bb.max.y - bb.min.y : restH) : 1;
  const at = (n) => { const re = new RegExp('(^|[:_]|mixamorig)' + n + '$'), b = bones.find((o) => re.test(o.name)); return b ? b.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv) : null; };
  const hip = part ? bb.getCenter(new THREE.Vector3()) : at('Hips') || new THREE.Vector3(), shift = part ? hip.negate() : new THREE.Vector3(-hip.x, -bb.min.y, -hip.z);   /* a part is centred on itself */   /* centred on the hips, feet on y = 0, so reaching arms do not move her */
  geo.translate(shift.x, shift.y, shift.z); geo.scale(k, k, k);
  const out = new THREE.Mesh(geo, material); out.name = 'statue'; out.userData.statue = true; out.castShadow = out.receiveShadow = true;
  /* where the main bones ended up, in the statue's own space, to hang a veil, a garland or a mantle on it */
  out.userData.turns = {}; { const rq = root.getWorldQuaternion(new THREE.Quaternion()).invert(); for (const n of ['Head', 'Neck', 'Spine2', 'Hips', 'LeftHand', 'RightHand']) { const re = new RegExp('(^|[:_]|mixamorig)' + n + '$'), b = bones.find((o) => re.test(o.name)); if (b) out.userData.turns[n] = rq.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion())); } }   /* how each of these bones is turned, in the statue's space */
  out.userData.anchors = {}; for (const n of ['Hips', 'Spine2', 'Neck', 'Head', 'LeftHand', 'RightHand', 'LeftForeArm', 'RightForeArm', 'LeftShoulder', 'RightShoulder', 'LeftLeg', 'RightLeg']) { const p = at(n); if (p) out.userData.anchors[n] = p.add(shift).multiplyScalar(k); }
  return out;
}

export function statueHolder(parent, name, { pose = {}, material, height, fit } = {}) {
  if (globalThis.__STATUE_POSE) pose = globalThis.__STATUE_POSE;   /* dev: try a pose from the console or a review script */
  const h = new THREE.Group(); h.name = 'statue of ' + name; parent.add(h); parent.userData.noBatch = true;   /* the stand-in stays out of the place's merge, or it shows beside the statue */
  model(name).then((g) => { const s = bakePose(g.scene, pose, material, height); h.add(s); fit?.(s, g.scene); }, () => {});   /* fit gets the body too, to bake a part of it (a head for a medallion) */
  return h;
}
