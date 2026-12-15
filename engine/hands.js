/* engine/hands.js: where the nails, palms and finger creases are on every body's skin, for every game (owner, 15 December 2026, a trial: "the hands and bodies").
   The skin has no texture coordinates, so nothing can be painted on the hands. Instead, once per body geometry, when a skinned mesh is bound to its skeleton,
   each point of the skin is given three numbers (the attribute handW), worked out from the finger bones in the rest pose:
     x  nail: on the last bone of a finger or thumb, on the back of the hand, toward the tip
     y  palm: the palm side of the hand and fingers (paler, as palms are)
     z  crease: where a finger bends, the points shared between two bones of one finger (lines across the joints, deeper on the palm side)
   engine/look.js (addSkin) draws them: nails a little paler, pinker and shinier, palms paler, creases a little darker. The back of the hand is found from the
   hand's own bones: the line from the index finger to the little finger and the line along the middle finger give the plane of the hand, and the thumb's root
   sits a little to the back of it in the rest pose. Only meshes with a material named Skin are given it; a body without finger bones is left alone. ?nohands to compare (in look.js). */
import * as THREE from 'three';

const DONE = new WeakSet();
const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
const short = (n) => n.replace(/^mixamorig[:_]?/i, '');
const isSkin = (m) => Array.isArray(m) ? m.some(isSkin) : !!(m && m.name === 'Skin');
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function handWeights(mesh) {
  const g = mesh.geometry, sk = mesh.skeleton;
  if (!g || !sk || DONE.has(g) || !isSkin(mesh.material)) return;
  const A = g.attributes; if (!A.position || !A.normal || !A.skinIndex || !A.skinWeight) return;
  DONE.add(g);
  const at = {}; sk.bones.forEach((b, i) => { at[short(b.name)] = i; });
  const bindPos = (i) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert());
  /* for each bone index: which side, which finger, which joint (0 the hand, 1 to 3 the finger bones) */
  const role = new Map(), sides = [];
  for (const S of ['Left', 'Right']) {
    const need = ['Hand', 'HandIndex1', 'HandPinky1', 'HandMiddle1', 'HandThumb1'].map((n) => at[S + n]);
    if (need.some((i) => i === undefined)) continue;
    const [H, I1, P1, M1, T1] = need.map(bindPos);
    const n = new THREE.Vector3().crossVectors(I1.clone().sub(P1), M1.clone().sub(H)).normalize();
    if (n.dot(T1.clone().sub(I1.clone().add(P1).multiplyScalar(0.5))) < 0) n.negate();      /* in MakeHuman's rest pose the thumb's root sits a little to the back of the line of the knuckles (checked by eye, ?handview) */
    const side = { dorsal: n, tips: [] }; sides.push(side);
    role.set(at[S + 'Hand'], { side, finger: -1, joint: 0 });
    FINGERS.forEach((F, f) => {
      for (let j = 1; j <= 3; j++) { const i = at[S + 'Hand' + F + j]; if (i !== undefined) role.set(i, { side, finger: f, joint: j }); }
      const b2 = at[S + 'Hand' + F + 2], b3 = at[S + 'Hand' + F + 3];
      if (b2 !== undefined && b3 !== undefined) { const p2 = bindPos(b2), p3 = bindPos(b3); side.tips[f] = { p3, dir: p3.clone().sub(p2).normalize(), len: p3.distanceTo(p2) }; }
    });
  }
  if (!sides.length) return;
  const nV = A.position.count, out = new Float32Array(nV * 3), p = new THREE.Vector3(), nr = new THREE.Vector3(), bm = mesh.bindMatrix, nm = new THREE.Matrix3().getNormalMatrix(bm);
  for (let v = 0; v < nV; v++) {
    let wHand = 0, side = null, best = null, bw = 0; const w = [], r = [];
    for (let k = 0; k < 4; k++) { const ww = A.skinWeight.getComponent(v, k), ro = role.get(A.skinIndex.getComponent(v, k)); w.push(ww); r.push(ro);
      if (ro && ww > 0) { wHand += ww; side = ro.side; if (ww > bw) { bw = ww; best = ro; } } }
    if (wHand < 0.3 || !best) continue;
    p.fromBufferAttribute(A.position, v).applyMatrix4(bm); nr.fromBufferAttribute(A.normal, v).applyMatrix3(nm).normalize();
    const d = nr.dot(side.dorsal);
    let nail = 0;
    if (best.joint === 3) { const t = side.tips[best.finger]; if (t) nail = bw * sstep(0.3, 0.7, d) * sstep(0.1, 0.4, p.clone().sub(t.p3).dot(t.dir) / Math.max(1e-4, t.len)); }
    const palm = wHand * sstep(0.05, 0.55, -d);
    let crease = 0;      /* two bones of one finger (or the hand and a finger's first bone) sharing a point: a joint */
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const A1 = r[a], B1 = r[b]; if (!A1 || !B1) continue;
      const same = A1.finger === B1.finger || A1.joint === 0 || B1.joint === 0; if (!same || Math.abs(A1.joint - B1.joint) !== 1) continue;
      crease = Math.max(crease, sstep(0.75, 0.99, 4 * w[a] * w[b]) * (A1.joint === 0 || B1.joint === 0 ? 0.45 : 1)); }      /* only the narrow band where the two bones share the point evenly: a line, not the whole palm */
    crease *= d < 0 ? 1 : 0.35;
    out[v * 3] = nail; out[v * 3 + 1] = palm; out[v * 3 + 2] = crease;
  }
  g.setAttribute('handW', new THREE.BufferAttribute(out, 3));
}

/* every skinned mesh, in every game, the moment it is bound to its skeleton (GLTFLoader, a clone, engine/joinbody.js) */
{ const bind = THREE.SkinnedMesh.prototype.bind; THREE.SkinnedMesh.prototype.bind = function (skeleton, bindMatrix) { bind.call(this, skeleton, bindMatrix); try { handWeights(this); } catch (e) { /* a body the finger test cannot read keeps plain hands */ } }; }
