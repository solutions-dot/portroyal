/* engine/grip.js: a hand that really holds something.
   grip(model, 'Right', item, opts) closes the fingers of that hand into a fist, hangs the item from the middle of the fist by its handle,
   and lifts the arm a little away from the body so the item clears the hip and thigh. The item stays upright however the hand swings.
   Call gripTick(model) every frame AFTER the animation mixer has updated: the mixer resets the bones, and gripTick puts the grip back.
   The character must already be posed (its mixer updated once). The item's origin is its bottom centre; handleY is the height of its handle above that.
   engine/audit.js (auditHeld) checks the result: at the hand, upright, clear of the body. */
import * as THREE from 'three';
import { calmHands, fitRig } from './anim.js';
import { pickUp } from './audio.js';
import { beginPoseCorrection, clearPoseCorrection, endPoseCorrection, jointTurnLimiter } from './bone-pose.js';
import { mergeProp } from './batch.js';

const wp = (b) => b.getWorldPosition(new THREE.Vector3()), wq = (o) => o.getWorldQuaternion(new THREE.Quaternion());
function turnWorld(bone, axis, angle) {   /* turn a bone about an axis given in world space */
  const pq = wq(bone.parent), r = new THREE.Quaternion().setFromAxisAngle(axis, angle);
  bone.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); bone.updateMatrixWorld(true);
}
function bindQuaternion(model, bone) {
  let result = null;
  model.traverse((o) => {
    if (result || !o.isSkinnedMesh) return;
    const s = o.skeleton, i = s.bones.indexOf(bone), pi = s.bones.indexOf(bone.parent);
    if (i < 0 || pi < 0) return;
    const local = s.boneInverses[pi].clone().multiply(s.boneInverses[i].clone().invert());
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), scale = new THREE.Vector3();
    local.decompose(p, q, scale); result = q;
  });
  return result;
}
export function grip(model, side, obj, { handleY = 0.4, scale = 1, yaw = 0, lift = 0.2, curl = 1, straighten = 0, hangs = null, sound = false, wave = false } = {}) {   /* wave: a thing that hangs but is meant to be shaken (a hand bell, Independence 1962): a Wave or a Clap may still play with it */
  if (sound) pickUp(typeof sound === 'number' ? sound : 0.4);   /* opt in: only for the player's own pick-up (background holds are made silently at build time; engine/story.js createCarry plays its own) */
  fitRig(model);   /* the rest pose read from the bind matrices below must be the fitted one (engine/anim.js) */
  const B = (n) => model.getObjectByName('mixamorig' + side + n), hand = B('Hand'), arm = B('Arm'); if (!hand) return null;
  model.updateMatrixWorld(true);
  const idx = B('HandIndex1'), mid = B('HandMiddle1'), pky = B('HandPinky1'), th = B('HandThumb2') || B('HandThumb1'), g = { side, hand, arm, lift: 0, fingers: [], wrap: null, wave };
  // A heavy case hangs below the hand. Idle's bent elbow can pull it into the
  // upper arm; keep some of the straight bind pose while retaining its motion.
  g.elbow = B('ForeArm'); g.straighten = straighten;
  g.elbowRest = straighten && g.elbow ? bindQuaternion(model, g.elbow) : null;
  const bones = [arm, g.elbowRest && g.elbow].filter(Boolean);
  beginPoseCorrection(bones);
  if (g.elbowRest) g.elbow.quaternion.slerp(g.elbowRest, straighten);
  model.updateMatrixWorld(true);
  if (idx && mid && pky) {
    const M = wp(mid), f = M.clone().sub(wp(hand)).normalize(), w = wp(idx).sub(wp(pky)).normalize(), n = new THREE.Vector3().crossVectors(w, f).normalize();
    if (th && n.dot(wp(th).sub(M)) < 0) n.negate();   /* n points out of the palm */
    const axis = new THREE.Vector3().crossVectors(f, n).normalize();
    for (const fn of ['Index', 'Middle', 'Ring', 'Pinky']) [1.0, 1.35, 0.9].forEach((a, j) => { const b = B('Hand' + fn + (j + 1)); if (!b) return; turnWorld(b, axis, a * curl); g.fingers.push({ b, q: b.quaternion.clone() }); });
    const t1 = B('HandThumb1'), t2 = B('HandThumb2'), t3 = B('HandThumb3'), i2 = B('HandIndex2');
    if (t1 && t3 && i2) { const td = wp(t3).sub(wp(t1)).normalize(), want = wp(i2).sub(wp(t1)).normalize(), ax = new THREE.Vector3().crossVectors(td, want); if (ax.lengthSq() > 1e-6) { const ang = Math.min(0.7, td.angleTo(want) * 0.8); turnWorld(t1, ax.normalize(), ang); for (const b of [t1, t2, t3]) if (b) g.fingers.push({ b, q: b.quaternion.clone() }); } }
  }
  /* which way lifts the arm away from the body? try both and keep the one that moves the hand out from the hips */
  const hips = model.getObjectByName('mixamorigHips'), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(wq(model)).normalize();
  if (arm && hips && lift) { const H = wp(hips), far = (s) => { const q0 = arm.quaternion.clone(); turnWorld(arm, fwd, s * lift); const p = wp(hand); arm.quaternion.copy(q0); arm.updateMatrixWorld(true); return Math.hypot(p.x - H.x, p.z - H.z); }; g.lift = far(1) > far(-1) ? lift : -lift; }
  if (g.lift) turnWorld(arm, fwd, g.lift);
  /* the handle sits inside the closed fingers: half way between the knuckle and the fingertip of the middle finger */
  const tip = B('HandMiddle3'), gp = mid && tip ? wp(mid).lerp(wp(tip), 0.5) : wp(hand), bs = hand.getWorldScale(new THREE.Vector3()).x || 1;
  const wrap = new THREE.Group(); hand.add(wrap); wrap.position.copy(hand.worldToLocal(gp.clone())); wrap.scale.setScalar(scale / bs); wrap.quaternion.copy(wq(hand)).invert().multiply(wq(model));
  { const bx = new THREE.Box3().setFromObject(obj); g.hangs = hangs !== null ? !!hangs : (bx.isEmpty() ? false : handleY - bx.min.y > bx.max.y - handleY); }   /* more of it below the handle than above: it hangs from the hand */
  obj.userData.gripHandle=[0,handleY,0]; obj.position.set(0, -handleY, 0); obj.rotation.y = yaw; wrap.add(obj); g.wrap = wrap;
  mergeProp(obj);   /* drawn as one piece per material (engine/batch.js) */
  endPoseCorrection(bones);
  (model.userData.grips = model.userData.grips || []).push(g); model.updateMatrixWorld(true);
  calmHands(model);   /* someone who stood on a talking clip stands on the Idle now: the hand that holds this does not gesture (engine/anim.js) */
  return wrap;
}
/* spreadArms(model, angle): hold both arms a little further from the body than the animation does, so hands do not sink into a wide skirt or a jacket.
   Uses the same per-frame gripTick. */
export function spreadArms(model, angle = 0.1) {
  model.updateMatrixWorld(true); const hips = model.getObjectByName('mixamorigHips'), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(wq(model)).normalize(); if (!hips) return;
  for (const side of ['Left', 'Right']) { const arm = model.getObjectByName('mixamorig' + side + 'Arm'), hand = model.getObjectByName('mixamorig' + side + 'Hand'); if (!arm || !hand) continue;
    if ((model.userData.grips || []).some((g) => g.arm === arm)) continue;   /* a hand that carries something already has its own lift */
    const H = wp(hips), far = (s) => { const q0 = arm.quaternion.clone(); turnWorld(arm, fwd, s * angle); const p = wp(hand); arm.quaternion.copy(q0); arm.updateMatrixWorld(true); return Math.hypot(p.x - H.x, p.z - H.z); };
    const g = { side, hand, arm, lift: far(1) > far(-1) ? angle : -angle, fingers: [], wrap: null }; (model.userData.grips = model.userData.grips || []).push(g); }
}
const _f = new THREE.Vector3(), GRIP_BONES = new WeakMap();
export function gripTick(model) {
  const gs = model.userData.grips || [], last = GRIP_BONES.get(model);
  if (!gs.length && !last) return;
  const active = new Map(), bones = new Set();
  for (const g of gs) {
    if (g.steady || g.reach) { for (const bone of g.bones) bones.add(bone); }
    else if (!g.wrap || g.wrap.parent) {
      // Holding an item takes over from the arm's standing posture correction.
      if (!active.has(g.hand) || g.wrap) active.set(g.hand, g);
      if (g.arm) bones.add(g.arm);
      if (g.elbowRest) bones.add(g.elbow);
    }
  }
  if (last) clearPoseCorrection([...last].filter(bone => !bones.has(bone)));
  if (bones.size) GRIP_BONES.set(model, bones);
  else GRIP_BONES.delete(model);
  beginPoseCorrection(bones);
  const mq = wq(model);
  for (const g of active.values()) {
    if (g.elbowRest) g.elbow.quaternion.slerp(g.elbowRest, g.straighten);
    if (g.lift && g.arm) { _f.set(0, 0, 1).applyQuaternion(mq).normalize(); turnWorld(g.arm, _f, g.lift); }
    for (const f of g.fingers) f.b.quaternion.copy(f.q);
    if (g.wrap) { g.hand.updateWorldMatrix(true, false); g.wrap.quaternion.copy(wq(g.hand)).invert().multiply(mq); }
  }
  for (const g of gs) if (g.steady) steadyTick(model, g);
  for (const g of gs) if (g.reach) g.reach(model);   /* both hands on a load being put down or taken up (engine/carryload.js), after the mixer has posed the arms */
  endPoseCorrection(bones);
}

/* steadyLoad(model, item): a hand that steadies a load carried on the head (owner, 18 November 2026: "her hand is not touching the basket", Miss Cleo in Kendal).
   The carry-on-the-head clips (CarryHeadIdle, CarryHeadWalk) raise one hand to where their own load was; our baskets sit lower and nearer, so the hand
   waved in the air beside the basket. Each frame (gripTick), when a hand is up near the load, the arm is bent and turned (two bones, like a knee on a slope)
   so the palm rests on the load's rim on that side, a little below the top. A hand that is down (walking back empty, talking) is left alone.
   engine/audit.js (auditHeld) checks it: on a head-carry clip a raised hand must touch the load. */
const _s = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], _sq = new THREE.Quaternion(), _sb = new THREE.Box3();
function rotW(bone, q) { const pq = wq(bone.parent); bone.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); bone.updateMatrixWorld(true); }
const _pe = new THREE.Vector3(), _pd = new THREE.Vector3(), _pp = new THREE.Vector3(), _pq = new THREE.Quaternion();
/* reachTo(model, side, T, pole): with a pole (a world direction the elbow should point toward, such as down and back) the elbow is placed on the circle of
   positions that reach T, on the pole's side, so it bends the same way whatever the clip left (without it the bend plane comes from the arm's current
   pose, which is undefined for a nearly straight arm and swung the forearm to any side for a frame: owner, 30 November 2026, "the hands should not be spinning
   at all"). */
export function reachTo(model, side, T, pole) {
  if (pole) {
    const B = (n) => model.getObjectByName('mixamorig' + side + n), up = B('Arm'), el = B('ForeArm'), wr = B('Hand'); if (!up || !el || !wr) return false;
    model.updateMatrixWorld(true);
    palmNormal(model, side);   /* read the palm's side once from the clip's own natural pose, before the arm is moved: read after, from an unusual pose, the thumb could put it on the wrong side and the fingers curled backward */
    const S = wp(up), E = wp(el), W = wp(wr), a = S.distanceTo(E), b = E.distanceTo(W), D = S.distanceTo(T), d = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, D));
    const dir = _pd.copy(T).sub(S).normalize(), along = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - along * along));
    const perp = _pp.copy(pole).addScaledVector(dir, -pole.dot(dir)); if (perp.lengthSq() < 1e-8) perp.set(0, -1, 0).addScaledVector(dir, dir.y); perp.normalize();
    const En = _pe.copy(S).addScaledVector(dir, along).addScaledVector(perp, h), Wn = S.clone().addScaledVector(dir, d);
    rotW(up, _pq.setFromUnitVectors(E.clone().sub(S).normalize(), En.clone().sub(S).normalize()));
    const W2 = wp(wr), E2 = wp(el);
    rotW(el, _pq.setFromUnitVectors(W2.sub(E2).normalize(), Wn.clone().sub(E2).normalize()));
    model.updateMatrixWorld(true);
    return true;
  }   /* two-bone reach: shoulder, elbow, wrist; bends the elbow so the wrist can reach T, then swings the upper arm onto it */
  const B = (n) => model.getObjectByName('mixamorig' + side + n), up = B('Arm'), el = B('ForeArm'), wr = B('Hand'); if (!up || !el || !wr) return false;
  model.updateMatrixWorld(true); const S = up.getWorldPosition(_s[0]), E = el.getWorldPosition(_s[1]), W = wr.getWorldPosition(_s[2]), a = S.distanceTo(E), b = E.distanceTo(W), c0 = S.distanceTo(W), c1 = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, S.distanceTo(T)));
  const ang = (c) => Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - c * c) / (2 * a * b))));
  const ax = _s[3].copy(E).sub(S).cross(_s[4].copy(W).sub(E)); if (ax.lengthSq() > 1e-10) { ax.normalize(); rotW(el, _sq.setFromAxisAngle(ax, -(ang(c1) - ang(c0)))); }
  const W2 = wr.getWorldPosition(_s[2]); rotW(up, _sq.setFromUnitVectors(W2.sub(S).normalize(), _s[4].copy(T).sub(S).normalize())); return true;
}
/* handsOn(model, item, weight): both palms on the two sides of item, at its middle height (owner, 28 November 2026: "when carrying we need to ensure hands
   position properly"). engine/carryload.js gives it to gripTick as a { reach, bones } entry while a load is put down or taken up; weight 0 to 1 eases the arms
   from the clip's own pose onto the load and back. Two-bone reach per arm, as steadyContact does for the hand that steadies a head load. */
export const armBones = (model) => ['Left', 'Right'].flatMap((s) => [model.getObjectByName('mixamorig' + s + 'Arm'), model.getObjectByName('mixamorig' + s + 'ForeArm')]).filter(Boolean);
export function handsOn(model, item, weight) {
  if (!(weight > 0) || !item || !item.visible) return;
  model.updateMatrixWorld(true); _sb.setFromObject(item); if (_sb.isEmpty()) return;
  const ctr = _sb.getCenter(new THREE.Vector3()), size = _sb.getSize(new THREE.Vector3()), left = new THREE.Vector3(1, 0, 0).applyQuaternion(wq(model)); left.y = 0; left.normalize();
  const thin = Math.min(size.x, size.z), half = (thin < 0.03 ? Math.max(size.x, size.z) : thin) / 2, w = Math.min(1, weight);   /* a box is held either side of its narrower side; a flat sheet (a newspaper, a letter: under 3 cm deep) by its two side edges (14 December 2026, Mr Brown's newsboy) */
  for (const [side, sign] of [['Left', 1], ['Right', -1]]) {
    const arm = model.getObjectByName('mixamorig' + side + 'Arm'), elbow = model.getObjectByName('mixamorig' + side + 'ForeArm'), h = model.getObjectByName('mixamorig' + side + 'Hand'); if (!arm || !elbow || !h) continue;
    const P = ctr.clone().addScaledVector(left, sign * (half + 0.02)), k = model.getObjectByName('mixamorig' + side + 'HandMiddle1');
    const armBefore = arm.quaternion.clone(), elbowBefore = elbow.quaternion.clone();
    for (let it = 0; it < 2; it++) { const hw = wp(h), pm = k ? hw.clone().lerp(wp(k), 0.6) : hw; reachTo(model, side, P.clone().sub(pm.sub(hw))); }
    arm.quaternion.slerp(armBefore, 1 - w); elbow.quaternion.slerp(elbowBefore, 1 - w);
  }
  model.updateMatrixWorld(true);
}
/* toLips(model, side, item, weight, opts): a bugle, horn or trumpet held in a grip() hand, raised to the mouth and played (Sangster, 12 December 2026:
   "A bugle plays the Last Post" showed the bugler with it at his side, since no clip plays one). Each frame (as a gripTick reach entry, so after the
   mixer) the instrument is set level in front of the face with its mouthpiece at the lips and its bell forward, and the arm reaches to hold it by its
   loop. weight 0 to 1 eases it up and back down; at 0 the item returns to where grip() hung it. opts: mouthpiece and hold, two points in the item's own
   frame (the end that meets the lips, the place the fist closes on); tilt, the turn about its own x axis that brings the bell level; lips, [up, forward]
   from the head bone to the mouth. Use it as: (model.userData.grips ||= []).push({ reach: (m) => toLips(m, 'Right', obj, w()), bones: armBones(m) }). */
const _lm = new THREE.Matrix4(), _lq = new THREE.Quaternion(), _lv = new THREE.Vector3(), _lu = new THREE.Vector3(), _lx = new THREE.Vector3(1, 0, 0);
export function toLips(model, side, item, weight, { mouthpiece = [0, 0, -0.07], hold = [0.02, 0.075, 0], tilt = 0.57, lips = [0.03, 0.11] } = {}) {
  const rest = item.userData.lipsRest || (item.userData.lipsRest = { p: item.position.clone(), q: item.quaternion.clone() });
  const w = Math.max(0, Math.min(1, weight || 0)), ease = w * w * (3 - 2 * w);
  if (!(ease > 0) || !item.parent) { item.position.copy(rest.p); item.quaternion.copy(rest.q); return; }
  const head = model.getObjectByName('mixamorigHead'), arm = model.getObjectByName('mixamorig' + side + 'Arm'), elbow = model.getObjectByName('mixamorig' + side + 'ForeArm'), hand = model.getObjectByName('mixamorig' + side + 'Hand');
  if (!head || !arm || !elbow || !hand) return;
  model.updateMatrixWorld(true);
  const mq = wq(model), fwd = _lv.set(0, 0, 1).applyQuaternion(mq); fwd.y = 0; fwd.normalize();
  const yaw = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), fwd);
  const scl = new THREE.Vector3(); item.parent.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), scl);
  const s = scl.x || 1;
  /* where the instrument goes: level, facing the way the body faces, its mouthpiece at the lips */
  const Q = yaw.clone().multiply(_lq.setFromAxisAngle(_lx, tilt));
  const L = wp(head).addScaledVector(_lu.set(0, 1, 0), lips[0]).addScaledVector(fwd, lips[1]);
  const P = L.clone().sub(new THREE.Vector3(...mouthpiece).multiplyScalar(s).applyQuaternion(Q));
  const D = new THREE.Matrix4().compose(P, Q, new THREE.Vector3(s, s, s));
  /* the arm reaches so the fist closes on the loop, elbow down and out to the side */
  const T = new THREE.Vector3(...hold).applyMatrix4(D), out = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), fwd).multiplyScalar(side === 'Right' ? -1 : 1);
  const before = [arm.quaternion.clone(), elbow.quaternion.clone()], k = model.getObjectByName('mixamorig' + side + 'HandMiddle1');
  for (let it = 0; it < 2; it++) { const hw = wp(hand), pm = k ? hw.clone().lerp(wp(k), 0.6) : hw; reachTo(model, side, T.clone().sub(pm.sub(hw)), new THREE.Vector3(0, -1, 0).addScaledVector(out, 0.8).normalize()); }
  arm.quaternion.slerp(before[0], 1 - ease); elbow.quaternion.slerp(before[1], 1 - ease);
  model.updateMatrixWorld(true);
  /* then the instrument, placed in the hand's frame so it moves with the fist, eased from where it hung */
  _lm.copy(item.parent.matrixWorld).invert().multiply(D);
  const lp = new THREE.Vector3(), lq = new THREE.Quaternion(); _lm.decompose(lp, lq, new THREE.Vector3());
  item.position.copy(rest.p).lerp(lp, ease); item.quaternion.copy(rest.q).slerp(lq, ease);
}
/* crownY(model): the world height of the top of this person's head, or of the hat or wrap on it: the highest skin, hair or headwear vertex near the head bone,
   read from the posed, skinned body. A load carried on the head rests here. (Kendal, 6 December 2026: Miss Cleo's basket sat 7 cm down on her forehead, because
   each game set a head load by a number from the head bone.) */
const _cv = new THREE.Vector3(), HEADWEAR = /^(Skin|Hair|Hat|Wrap|Cap|Bun|Scarf|Kerchief|Bandana|Turban)/i;
export function crownY(model) {
  const head = model.getObjectByName('mixamorigHead'); if (!head) return null;
  model.updateMatrixWorld(true); let top = -Infinity;
  model.traverse((o) => {
    if (!o.isSkinnedMesh || !o.visible || !HEADWEAR.test((o.material && o.material.name) || '')) return;
    o.skeleton.update();   /* before the first frame is drawn the bone matrices are still empty and every vertex reads as if at the feet (Port Royal, 6 December 2026: Grace's basket, set on her crown as she was built, went round her waist) */
    const n = o.geometry.attributes.position.count, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, bones = o.skeleton.bones;
    const isHead = bones.map((b) => /^mixamorig(Head|HeadTop_End|Neck)$/.test(b.name) && !/Neck$/.test(b.name));   /* only vertices that follow the head bone: a hand raised beside the head is skin too */
    for (let i = 0; i < n; i++) {
      let w = 0; for (let k = 0; k < 4; k++) if (isHead[si.getComponent(i, k)]) w += sw.getComponent(i, k); if (w < 0.6) continue;
      o.getVertexPosition(i, _cv).applyMatrix4(o.matrixWorld); if (_cv.y > top) top = _cv.y; }
  });
  return Number.isFinite(top) ? top : null;
}
/* rimOf(item): where a hand rests on a round vessel: the widest ring of the item (its rim), as its radius and its height above the item's lowest point. A bail
   or handle arching over the top is narrower than the rim, so it does not raise the hand to where it waves in the air beside the basket. */
function rimOf(item) {
  item.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(item); if (box.isEmpty()) return null; const c = box.getCenter(new THREE.Vector3()), pts = [];
  item.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position) return; const a = o.geometry.attributes.position, step = Math.max(1, Math.floor(a.count / 400)); for (let i = 0; i < a.count; i += step) pts.push(new THREE.Vector3().fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)); });
  let rMax = 0; for (const q of pts) rMax = Math.max(rMax, Math.hypot(q.x - c.x, q.z - c.z)); if (rMax < 0.05) return null;
  let y = -Infinity; for (const q of pts) if (Math.hypot(q.x - c.x, q.z - c.z) >= rMax * 0.9 && q.y > y) y = q.y;
  return { r: rMax, up: y - box.min.y };
}
/* steadyLoad(model, item, { rest }): the load rests on the crown of the head, not in it (rest: false for a load that is meant to nest round the head, such as a bunch of bananas), and a hand steadies it. */
export function steadyLoad(model, item, { rest = true } = {}) {
  if (!rest && item.userData) item.userData.nests = true;   /* engine/audit.js: a load that nests round the head may sit lower than its crown */
  if (rest && item.parent) {
    const crown = crownY(model); model.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(item);
    if (crown !== null && !box.isEmpty()) { const dy = (crown - 0.01) - box.min.y; if (Math.abs(dy) > 0.004) { const w = wp(item); w.y += dy; item.position.copy(item.parent.worldToLocal(w)); model.updateMatrixWorld(true); } }
  }
  if (item.userData && !item.userData.steadyAt) item.userData.steadyRim = rimOf(item);
  const limbs = ['Left', 'Right'].map(side => {
    const arm = model.getObjectByName('mixamorig' + side + 'Arm');
    const elbow = model.getObjectByName('mixamorig' + side + 'ForeArm');
    return { side, arm, elbow, turn: arm ? jointTurnLimiter(arm, model, 14) : null };
  });
  const bones = limbs.flatMap(({ arm, elbow }) => [arm, elbow]).filter(Boolean);
  (model.userData.grips = model.userData.grips || []).push({ steady: item, limbs, bones, fingers: [], wrap: null });
}
function steadyTick(model, g) {
  const c = model.userData.anim, time = c?.mx.time, dt = time - g.time;
  const action = c?.cur, phase = action?.time;
  const seek = dt === 0 && (action !== g.action || phase !== g.phase);
  g.time = time;
  g.action = action;
  g.phase = phase;
  let weight = 0;
  if (c && g.steady.parent && g.steady.visible) for (const a of c.mx._actions) {
    if (a.isScheduled() && /^CarryHead/.test(a.getClip().name)) weight += a.getEffectiveWeight();
  }
  if (weight > 0) {
    model.updateMatrixWorld(true);
    _sb.setFromObject(g.steady);
    if (!_sb.isEmpty()) steadyContact(model, g.limbs, Math.min(1, weight), g.steady.userData.steadyAt, g.steady.userData.steadyRim);
  }
  for (const { turn } of g.limbs) turn?.(seek ? Infinity : dt);
}

function steadyContact(model, limbs, weight, at, rim) {   /* at { r, dy }: for a load that is not a tub (a bunch of bananas is a stalk with fruit round it, and its outer box reaches far past the fruit), the hand rests r from the load's middle, dy above or below it */
  const ctr = _sb.getCenter(new THREE.Vector3()), size = _sb.getSize(new THREE.Vector3());
  const head = model.getObjectByName('mixamorigHead'); if (!head) return;
  const headY = wp(head).y;
  for (const { side, arm, elbow } of limbs) {
    const h = model.getObjectByName('mixamorig' + side + 'Hand'); if (!h || !arm || !elbow) continue;
    const hp = wp(h);
    const blend = weight * THREE.MathUtils.smoothstep(hp.y - headY, -0.10, -0.025);
    if (blend <= 0) continue;
    const d = new THREE.Vector3(hp.x - ctr.x, 0, hp.z - ctr.z); if (d.lengthSq() < 1e-6) continue; d.normalize();
    const r = at ? at.r : rim ? rim.r : Math.max(size.x, size.z) / 2, P = ctr.clone().addScaledVector(d, r + (rim && !at ? 0.012 : 0.03)); P.y = at ? ctr.y + (at.dy || 0) : rim ? _sb.min.y + rim.up - 0.03 : _sb.max.y - Math.min(0.05, size.y * 0.25);   /* a vessel: the palm rests just under its rim, on the outside */   /* where the palm goes: on the rim, just below the top */
    const k = model.getObjectByName('mixamorig' + side + 'HandMiddle1');
    const armBefore = arm.quaternion.clone(), elbowBefore = elbow.quaternion.clone();
    for (let it = 0; it < 2; it++) { const w = wp(h), pm = k ? w.clone().lerp(wp(k), 0.6) : w; reachTo(model, side, P.clone().sub(pm.sub(w))); }
    arm.quaternion.slerp(armBefore, 1 - blend);
    elbow.quaternion.slerp(elbowBefore, 1 - blend);
  }
}

/* relaxHand(model, side, curl): the fingers of a free hand bend softly toward the palm, as a hand rests when the arm carries something folded over it (a
   scarf, a towel) rather than gripping it. A clip's open, flat hand read as a "stop" sign held out (owner, 29 November 2026, Air Jamaica: "they are not
   holding it properly"). The axis is found from the hand as grip() finds it, so it works whichever way the hand is turned. Call it every frame after
   the mixer (and after reachTo), as the clip resets the fingers. */
const PALMS = new WeakMap();   /* model -> { Left, Right: the palm's outward normal in the hand bone's own frame } */
/* The palm's outward normal, world space. Found once from the thumb (the side the fingers fold to) and then kept in the hand bone's own frame: deriving it from the
   thumb every frame made it flip as the arm moved, and the fingers curled one way, then the other, 40 degrees a frame (owner, 30 November 2026: "the fist is doing a
   weird spinning motion"). */
export function palmNormal(model, side) {
  const B = (n) => model.getObjectByName('mixamorig' + side + n), hand = B('Hand'), idx = B('HandIndex1'), mid = B('HandMiddle1'), pky = B('HandPinky1'), th = B('HandThumb2') || B('HandThumb1');
  if (!hand || !idx || !mid || !pky) return null;
  const hq = wq(hand); let rec = PALMS.get(model); if (!rec) PALMS.set(model, (rec = {}));
  if (!rec[side]) {
    const M = wp(mid), f = M.clone().sub(wp(hand)).normalize(), w = wp(idx).sub(wp(pky)).normalize(), n = new THREE.Vector3().crossVectors(w, f).normalize();
    if (th && n.dot(wp(th).sub(M)) < 0) n.negate();
    rec[side] = n.applyQuaternion(hq.clone().invert());
  }
  return rec[side].clone().applyQuaternion(hq);
}
const REST_J = new WeakMap(), WRIST = new WeakMap();   /* the hand bone -> its rest angle at the wrist */   /* a finger's middle or tip joint -> its rest pose, read once */
export function relaxHand(model, side, curl = 0.5, { fist = false } = {}) {   /* fist: close all three joints and the thumb round a handle (a pilot's wheel), every joint from its rest pose */
  const B = (n) => model.getObjectByName('mixamorig' + side + n), hand = B('Hand'), idx = B('HandIndex1'), mid = B('HandMiddle1'), pky = B('HandPinky1'), th = B('HandThumb2') || B('HandThumb1');
  if (!hand || !idx || !mid || !pky) return false;
  /* Repeatable, however often it is called (owner, 30 November 2026: "the fist is doing a weird spinning motion"). The curl is always made from the finger's
     own rest pose, never from what it was left as: it used to be laid on top of the last frame's curl, a little more each frame, and spun. Only the middle and
     tip joints (2 and 3) are curled: no clip drives them, and other code nudges them a little each frame, so each call sets them from their rest pose, read once.
     The knuckle (joint 1) is left to the clip, which also sets it again each time it plays, so the bend is taken up by the two joints beyond it. */
  const fingers = [];
  for (const fn of ['Index', 'Middle', 'Ring', 'Pinky']) (fist ? [0.95, 1.15, 0.7] : [0, 1.05, 0.75]).forEach((a, j) => { const b = B('Hand' + fn + (j + 1)); if (b && (j > 0 || fist)) fingers.push([b, a * curl * (fn === 'Index' && !fist ? 0.8 : 1)]); });
  for (const [b] of fingers) { let q = REST_J.get(b); if (!q) REST_J.set(b, (q = b.quaternion.clone())); b.quaternion.copy(q); }
  model.updateMatrixWorld(true);
  const f = wp(mid).sub(wp(hand)).normalize(), n = palmNormal(model, side);
  const axis = new THREE.Vector3().crossVectors(f, n).normalize();
  for (const [b, a] of fingers) turnWorld(b, axis, a);
  if (fist) {   /* the thumb closes across the front of the fingers: its joints turn about the hand's length, toward the palm */
    for (const [k, ang] of [[2, 0.5], [3, 0.45]]) { const b = B('HandThumb' + k); if (!b) continue; let q = REST_J.get(b); if (!q) REST_J.set(b, (q = b.quaternion.clone())); b.quaternion.copy(q); b.updateMatrixWorld(true); turnWorld(b, f, side === 'Left' ? -ang : ang); }
  }
  model.updateMatrixWorld(true);
  return true;
}
/* palmTo(model, side, dir): turn the forearm about its own length so the palm faces dir (a world direction), as far as the wrist can show it (owner, 30 November 2026:
   "the hands are twisted"). reachTo puts the wrist where it should be but leaves the hand turned however the clip had it, which after a big move is a twisted
   wrist. Call it after reachTo and before relaxHand. The palm is found as relaxHand finds it (the side the fingers fold to). */
export function palmTo(model, side, dir) {
  const B = (n) => model.getObjectByName('mixamorig' + side + n), el = B('ForeArm'), hand = B('Hand'), idx = B('HandIndex1'), mid = B('HandMiddle1'), pky = B('HandPinky1'), th = B('HandThumb2') || B('HandThumb1');
  if (!el || !hand || !idx || !mid || !pky) return false;
  /* the wrist is held at the angle it had at rest, whatever the clip does: a clip that starts or ends (a wave) turned the hand 30 degrees in one frame */
  let wr = WRIST.get(hand); if (!wr) WRIST.set(hand, (wr = hand.quaternion.clone())); hand.quaternion.copy(wr);
  model.updateMatrixWorld(true);
  const E = wp(el), H = wp(hand), a = H.clone().sub(E).normalize(), n = palmNormal(model, side);
  const flat = (v) => v.clone().addScaledVector(a, -v.dot(a)), n1 = flat(n), t1 = flat(new THREE.Vector3().copy(dir));
  if (n1.lengthSq() < 1e-8 || t1.lengthSq() < 1e-8) return false;
  n1.normalize(); t1.normalize();
  const ang = Math.atan2(a.dot(new THREE.Vector3().crossVectors(n1, t1)), n1.dot(t1));
  rotW(el, new THREE.Quaternion().setFromAxisAngle(a, ang));
  model.updateMatrixWorld(true);
  return true;
}

/* steadyBones(model, names, maxDeg): no bone in the list turns more than maxDeg in one frame (owner, 30 November 2026: "the hands should not be spinning at all").
   A clip that starts or ends with a hard cut (a wave) snapped the shoulder and the knuckles in one frame, and an arm set by reachTo and palmTo followed it. Call it
   last, after every other pose step, each frame. names: bone names without the "mixamorig" prefix. */
const STEADY = new WeakMap();
export function steadyBones(model, names, maxDeg = 2.5) {
  let prev = STEADY.get(model); if (!prev) STEADY.set(model, (prev = new Map()));
  const lim = (maxDeg * Math.PI) / 180;
  for (const nm of names) {
    const b = model.getObjectByName('mixamorig' + nm); if (!b) continue;
    const p = prev.get(b);
    if (p) { const ang = p.angleTo(b.quaternion); if (ang > lim) b.quaternion.copy(p.clone().slerp(b.quaternion, lim / ang)); }
    prev.set(b, b.quaternion.clone());
  }
  model.updateMatrixWorld(true);
}
