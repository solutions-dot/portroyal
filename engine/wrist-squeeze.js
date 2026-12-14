/* engine/wrist-squeeze.js: a wrist squeezed thin by a turn of the forearm or hand (owner, 14 December 2026: "looks thin here for the wrist", a stick carrier in
   Morant Bay). A skinned arm has no twist bones, so a forearm or hand turned far about the arm's length pulls the skin round the wrist into a thin neck.
   wristSqueeze(body, side) measures it: the skin points round the wrist joint (the last 3.5 cm of the forearm before the joint, in the rest pose) are posed as the
   body is now, and how far they lie from their own middle, across the forearm, is compared with the same in the rest pose. 1 is unchanged; 0.8 is a wrist a fifth thinner.
   Returns null for a body with no such bones. Used by the held test (engine/firing.js musketCheck) and free for any other check. */
import * as THREE from 'three';

const CACHE = new WeakMap();
/* how far the points lie from their own middle, across the axis (so it does not matter where the bone runs inside the wrist: the games fit the bones to each body) */
function spread(P, ax) {
  const c = new THREE.Vector3(); for (const p of P) c.add(p); c.divideScalar(P.length); let r = 0;
  for (const p of P) { const d = p.clone().sub(c); r += d.addScaledVector(ax, -d.dot(ax)).length(); } return r / P.length;
}
function restSet(mesh, side) {
  let m = CACHE.get(mesh); if (!m) CACHE.set(mesh, (m = {}));
  if (m[side] !== undefined) return m[side];
  const sk = mesh.skeleton, find = (n) => sk.bones.findIndex((b) => b.name === 'mixamorig' + side + n || b.name === 'mixamorig:' + side + n);
  const iF = find('ForeArm'), iH = find('Hand'); if (iF < 0 || iH < 0) return (m[side] = null);
  const at = (i) => new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[i].clone().invert()).applyMatrix4(mesh.bindMatrix.clone().invert());   /* (bindMatrixInverse follows the mesh each frame in three's attached mode: not the rest) the bone in the rest pose, in the mesh's own frame (where the points are) */
  const F = at(iF), H = at(iH), ax = H.clone().sub(F).normalize();
  const pos = mesh.geometry.attributes.position, si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight; if (!si || !sw) return (m[side] = null);
  const idx = []; let r0 = 0; const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    let w = 0; for (let k = 0; k < 4; k++) { const b = si.getComponent(i, k); if (b === iF || b === iH) w += sw.getComponent(i, k); } if (w < 0.5) continue;
    v.fromBufferAttribute(pos, i); const along = v.clone().sub(H).dot(ax); if (along > 0 || along < -0.035) continue;   /* the forearm side of the joint: a hand bent at the wrist moves its own points, not these */
    const r = v.clone().sub(H).addScaledVector(ax, -along).length(); if (r > 0.06) continue;   /* the wrist itself, not a finger or a sleeve point far off */
    idx.push(i);
  }
  if (idx.length < 12) return (m[side] = null);
  r0 = spread(idx.map((i) => new THREE.Vector3().fromBufferAttribute(pos, i)), ax);
  return (m[side] = { idx, r0, iF, iH });
}
export function wristSqueeze(body, side) {
  let mesh = null; body.traverse((o) => { if (!mesh && o.isSkinnedMesh && o.visible && /skin|body/i.test(o.name + ' ' + (o.material && o.material.name))) mesh = o; });
  if (!mesh) body.traverse((o) => { if (!mesh && o.isSkinnedMesh) mesh = o; });
  if (!mesh) return null; const R = restSet(mesh, side); if (!R) return null;
  body.updateMatrixWorld(true); mesh.skeleton.update();
  const sk = mesh.skeleton, F = sk.bones[R.iF].getWorldPosition(new THREE.Vector3()), H = sk.bones[R.iH].getWorldPosition(new THREE.Vector3()), ax = H.clone().sub(F).normalize();
  const sc = mesh.getWorldScale(new THREE.Vector3()).x || 1, pos = mesh.geometry.attributes.position;
  const P = R.idx.map((i) => { const v = new THREE.Vector3().fromBufferAttribute(pos, i); mesh.applyBoneTransform(i, v); return v.applyMatrix4(mesh.matrixWorld); });
  return spread(P, ax) / sc / R.r0;
}

/* untwistWrist(body, side): a hand twisted about its own length against the forearm is what pulls a wrist thin (Morant Bay's stick hold had the hand -116 degrees
   one way and the forearm +66 the other). The hand's twist is moved into the forearm, which is where a real arm rolls, and the hand keeps the way it points;
   the forearm takes at most maxFore (radians) in all: 2.1, about 120 degrees, within a real forearm's roll from palm down to palm up (160 to 180 degrees; 1.4 left Kemp's Hill's palm-up musket hand 12 per cent thin). Call after the hand has been turned. */
const _Y = new THREE.Vector3(0, 1, 0), _R = new THREE.Quaternion(), WRIST_BONES = new WeakMap();
const twistOf = (q) => { let t = 2 * Math.atan2(q.y, q.w); if (t > Math.PI) t -= 2 * Math.PI; if (t < -Math.PI) t += 2 * Math.PI; return t; };
export function untwistWrist(body, side, maxFore = 2.1) {
  let c = WRIST_BONES.get(body); if (!c) WRIST_BONES.set(body, (c = {}));      /* it runs every frame for every armed body: the bone is found once, not searched for by name each time (a WeakMap, not userData, which three.js copies as JSON when a body is cloned) */
  const hand = c[side] !== undefined ? c[side] : (c[side] = body.getObjectByName('mixamorig' + side + 'Hand') || body.getObjectByName('mixamorig:' + side + 'Hand') || null), fore = hand && hand.parent; if (!fore || !fore.isBone) return;
  let moved = false;
  for (let k = 0; k < 3; k++) {
    const t = twistOf(hand.quaternion), f0 = twistOf(fore.quaternion), give = Math.max(-maxFore, Math.min(maxFore, f0 + t)) - f0; if (Math.abs(give) < 0.01) break;
    _R.setFromAxisAngle(_Y, give);   /* about the forearm's own length: the hand sits on that line, so it does not move */
    fore.quaternion.multiply(_R); hand.quaternion.premultiply(_R.invert()); moved = true;
  }
  if (moved) fore.updateMatrixWorld(true);      /* only the forearm and what hangs from it changed */
}
