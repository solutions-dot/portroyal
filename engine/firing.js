/* engine/firing.js: a soldier firing a flintlock musket with both hands on it (Kemp's Hill, 9 December 2026; the shared version of what Tivoli's
   games/tivoli/src/weapons.js and clips.js do for the M16, which Tivoli still carries itself until it is next touched: rule 10).

   - deriveFiringClips(): makes the clip FireStand out of the owner's Mixamo ShootRifle (the upper body: aim, recoil, cheek to the stock) laid on the
     still legs of RifleIdle. ShootRifle itself is a run-and-shoot clip whose feet travel 3.7 m a second, so it is never played as it is.
     Safe to call every step: it does nothing once the clip exists or while a source clip has not arrived.
   - armMusket(body): gives a person a flintlock musket (about 1.5 m: stock, lock with cock and frizzen, barrel, three bands, ramrod, brass butt plate).
     It is a child of the body, so it hides and moves with it. During FireStand both hands are on it, the butt in the shoulder and the cheek down
     to the stock. At any other time it is carried at the low ready, across the chest, both hands placed by IK (a soldier "at the port").
     The hook is a { reach, bones } entry on body.userData.grips, so it runs after the mixer wherever gripTick is already called (engine/ambient.js).
   No picture of the muskets of the French or the Jamaican militia of 1694 is known: this is the general flintlock "fusil" of the 1690s (no plug
   bayonet is shown), a stand-in listed in docs/games/kemps-hill/looks.md. The player is never given one (rule 4). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CL } from './anim.js';

export const FIRE_CLIPS = /^(FireStand|ShootRifle)$/;
const MAT_WOOD = new THREE.MeshStandardMaterial({ color: 0x6a4a2e, roughness: 0.8 }), MAT_IRON = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.5, metalness: 0.35 }), MAT_BRASS = new THREE.MeshStandardMaterial({ color: 0xa88838, roughness: 0.45, metalness: 0.5 });
/* where things are in the musket's own frame: +z the muzzle, +y up, origin the right palm on the small of the stock; the right of the gun is -x */
const SUPPORT = new THREE.Vector3(0, 0.03, 0.34), BUTT = new THREE.Vector3(0, -0.02, -0.36), EYE = new THREE.Vector3(0, 0.1, -0.2);
const bone = (body, n) => body.getObjectByName('mixamorig' + n);
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _u = V(), _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion();

const LOWER = /^mixamorig(Hips|LeftUpLeg|LeftLeg|LeftFoot|LeftToeBase|LeftToe_End|RightUpLeg|RightLeg|RightFoot|RightToeBase|RightToe_End)\.quaternion$/;
function qAt(track, t, out) { const tm = track.times, v = track.values; let i = 1; while (i < tm.length - 1 && tm[i] < t) i++; const a = Math.max(0, Math.min(1, (t - tm[i - 1]) / ((tm[i] - tm[i - 1]) || 1))); const b = new THREE.Quaternion().fromArray(v, i * 4); return out.fromArray(v, (i - 1) * 4).slerp(b, a); }
function meanQ(track) { const v = track.values, m = new THREE.Quaternion().fromArray(v, 0), q = new THREE.Quaternion(); let n = 1; for (let i = 4; i < v.length; i += 4) { q.fromArray(v, i); if (q.dot(m) < 0) q.set(-q.x, -q.y, -q.z, -q.w); n++; m.slerp(q, 1 / n); } return m.normalize(); }
function upperOnLegs(name, upper, legs, legT = 0) {
  if (!upper || !legs || CL[name]) return; const D = upper.duration, T = (c, n) => c.tracks.find((t) => t.name === 'mixamorig' + n + '.quaternion');
  const hU = meanQ(T(upper, 'Hips')), hL = qAt(T(legs, 'Hips'), legT, new THREE.Quaternion()), fix = hL.clone().invert().multiply(hU);   /* Spine(local) = inverse(new hips) * old hips * Spine */
  const tracks = [];
  for (const t of upper.tracks) {
    if (t.name.endsWith('.position') || t.name.endsWith('.scale')) continue;
    if (LOWER.test(t.name)) { const lt = legs.tracks.find((x) => x.name === t.name); if (!lt) continue; const q = qAt(lt, legT, new THREE.Quaternion()); tracks.push(new THREE.QuaternionKeyframeTrack(t.name, [0, D], [...q.toArray(), ...q.toArray()])); continue; }
    if (t.name === 'mixamorigSpine.quaternion') { const v = t.values.slice(), q = new THREE.Quaternion(); for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i).premultiply(fix).normalize(); q.toArray(v, i); } tracks.push(new THREE.QuaternionKeyframeTrack(t.name, t.times.slice(), v)); continue; }
    tracks.push(t.clone());
  }
  CL[name] = new THREE.AnimationClip(name, D, tracks);
}
export function deriveFiringClips() {
  if (CL.FireStand) return true;
  upperOnLegs('FireStand', CL.ShootRifle, CL.RifleIdle);
  return !!CL.FireStand;
}

const HOLD = { Right: { Index: [0.55, 0.75, 0.5], Middle: [1.0, 1.35, 0.9], Ring: [1.0, 1.35, 0.9], Pinky: [1.0, 1.35, 0.9], thumb: 0.7 },
  Left: { Index: [0.85, 1.1, 0.8], Middle: [0.9, 1.2, 0.85], Ring: [0.95, 1.25, 0.85], Pinky: [1.0, 1.3, 0.9], thumb: 0.6 } };
const wpos = (b) => b.getWorldPosition(new THREE.Vector3()), wquat = (o) => o.getWorldQuaternion(new THREE.Quaternion());
function turnWorld(b, axis, angle) { const pq = wquat(b.parent), r = new THREE.Quaternion().setFromAxisAngle(axis, angle); b.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); b.updateMatrixWorld(true); }
function closeHand(body, side) {
  const B = (n) => bone(body, side + n), hand = B('Hand'), idx = B('HandIndex1'), mid = B('HandMiddle1'), pky = B('HandPinky1'), th = B('HandThumb2') || B('HandThumb1'); if (!hand || !idx || !mid || !pky) return [];
  const joints = []; for (const fn of ['Index', 'Middle', 'Ring', 'Pinky']) for (let j = 1; j <= 3; j++) { const b = B('Hand' + fn + j); if (b) joints.push(b); } for (let j = 1; j <= 3; j++) { const b = B('HandThumb' + j); if (b) joints.push(b); }
  const open = joints.map((b) => b.quaternion.clone()); body.updateMatrixWorld(true);
  const M = wpos(mid), f = M.clone().sub(wpos(hand)).normalize(), w = wpos(idx).sub(wpos(pky)).normalize(), n = new THREE.Vector3().crossVectors(w, f).normalize();
  if (th && n.dot(wpos(th).sub(M)) < 0) n.negate();   /* n points out of the palm */
  const axis = new THREE.Vector3().crossVectors(f, n).normalize(), H = HOLD[side];
  for (const fn of ['Index', 'Middle', 'Ring', 'Pinky']) H[fn].forEach((a, j) => { const b = B('Hand' + fn + (j + 1)); if (b) turnWorld(b, axis, a); });
  const t1 = B('HandThumb1'), t3 = B('HandThumb3'), i2 = B('HandIndex2');
  if (t1 && t3 && i2) { const td = wpos(t3).sub(wpos(t1)).normalize(), want = wpos(i2).sub(wpos(t1)).normalize(), ax = new THREE.Vector3().crossVectors(td, want); if (ax.lengthSq() > 1e-6) turnWorld(t1, ax.normalize(), Math.min(H.thumb, td.angleTo(want) * 0.8)); }
  const closed = joints.map((b) => b.quaternion.clone()); joints.forEach((b, i) => b.quaternion.copy(open[i])); body.updateMatrixWorld(true);
  return joints.map((b, i) => ({ b, open: open[i], closed: closed[i] }));
}
function setHands(body, w, shut) {
  if (w.shut === shut) { if (!shut) return; } w.shut = shut;
  for (const j of w.fingers) j.b.quaternion.copy(shut ? j.closed : j.open);
}

/* two-bone IK: turn the upper arm and forearm so the wrist reaches T, keeping the elbow on the side the clip had it (the same plane) */
function reach(body, side, T, pole) {
  const A = bone(body, side + 'Arm'), B = bone(body, side + 'ForeArm'), C = bone(body, side + 'Hand'); if (!A || !B || !C) return;
  body.updateMatrixWorld(true); const a = wpos(A), b = wpos(B), c = wpos(C), lab = a.distanceTo(b), lcb = b.distanceTo(c), lat = Math.min(Math.max(a.distanceTo(T), 0.02), lab + lcb - 0.005);
  const ang = (u, v) => Math.acos(Math.max(-1, Math.min(1, u.clone().normalize().dot(v.clone().normalize()))));
  const acab = ang(c.clone().sub(a), b.clone().sub(a)), babc = ang(a.clone().sub(b), c.clone().sub(b));
  const acab1 = Math.acos(Math.max(-1, Math.min(1, (lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat)))), babc1 = Math.acos(Math.max(-1, Math.min(1, (lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb))));
  const ab = b.clone().sub(a), ac = c.clone().sub(a); let ax0 = new THREE.Vector3().crossVectors(ac, ab);
  if (pole && ax0.length() < 0.15 * ac.length() * ab.length()) ax0 = new THREE.Vector3().crossVectors(ac, ab.clone().addScaledVector(pole, 0.12));   /* an almost straight arm has no bend plane: use the side the elbow should bulge to */
  if (ax0.lengthSq() < 1e-10) return; ax0.normalize();
  turnWorld(A, ax0, acab1 - acab); turnWorld(B, ax0, babc1 - babc);
  const c2 = wpos(C), ax1 = new THREE.Vector3().crossVectors(c2.clone().sub(a), T.clone().sub(a)); if (ax1.lengthSq() > 1e-10) turnWorld(A, ax1.normalize(), ang(c2.clone().sub(a), T.clone().sub(a)));
}
/* turn a hand about its wrist so its palm faces dir (the palm's normal, as closeHand works it out) */
function palmTo(body, side, dir) {
  const B = (n) => bone(body, side + n), hand = B('Hand'), idx = B('HandIndex1'), mid = B('HandMiddle1'), pky = B('HandPinky1'), th = B('HandThumb2') || B('HandThumb1'); if (!hand || !idx || !mid || !pky) return;
  body.updateMatrixWorld(true); const M = wpos(mid), f = M.clone().sub(wpos(hand)).normalize(), w = wpos(idx).sub(wpos(pky)).normalize(), n = new THREE.Vector3().crossVectors(w, f).normalize();
  if (th && n.dot(wpos(th).sub(M)) < 0) n.negate();
  const ax = new THREE.Vector3().crossVectors(n, dir); if (ax.lengthSq() > 1e-8) turnWorld(hand, ax.normalize(), n.angleTo(dir));
}

/* Bones this file turns (arms, hands, neck, head) start each frame from the clip's pose. A clip that does not move a bone leaves our last turn
   in place, and turning it again would pile up frame after frame, so such a bone is first put back to how it was before we touched it. */
const ADJUST = ['RightHand', 'RightArm', 'RightForeArm', 'LeftHand', 'LeftArm', 'LeftForeArm', 'Neck', 'Head'];
function freshen(body, w) {
  w.base = w.base || new Map(); w.last = w.last || new Map();
  for (const n of ADJUST) { const b = bone(body, n); if (!b) continue; const l = w.last.get(b);
    if (l && b.quaternion.equals(l)) b.quaternion.copy(w.base.get(b)); else w.base.set(b, b.quaternion.clone()); }
}
function remember(body, w) { for (const n of ADJUST) { const b = bone(body, n); if (b) w.last.set(b, b.quaternion.clone()); } }
/* the rifle's direction from the shoulder pocket to the grip, but never pointing more than about 11 degrees above level (some clips lift the
   hands, and a rifle aimed at the sky reads badly) nor more than about 30 degrees below it: the grip stays in the palm and the butt gives a little at the shoulder */
const MAX_UP = 0.19, MAX_DOWN = 0.52;
function aimOf(R, pocket) {
  const d = R.clone().sub(pocket), flat = Math.hypot(d.x, d.z), e = Math.atan2(d.y, flat), e2 = Math.max(-MAX_DOWN, Math.min(MAX_UP, e));
  if (e2 !== e && flat > 1e-6) { const len = d.length(); d.set(d.x / flat * Math.cos(e2) * len, Math.sin(e2) * len, d.z / flat * Math.cos(e2) * len); }
  return d;
}

function palm(body, side, out) {   /* the middle of the palm: between the wrist and the knuckle of the middle finger */
  const h = bone(body, side + 'Hand'), k = bone(body, side + 'HandMiddle1'); h.getWorldPosition(out); if (k) out.lerp(k.getWorldPosition(_c), 0.55); return out;
}
/* turn and place obj so that its own direction fl (with its own up near ul) lies along world f (up near u), with its origin at p */
function place(obj, p, f, u, fl, ul) {
  const z = f.clone().normalize(), y = u.clone().addScaledVector(z, -u.dot(z)).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  const zl = fl.clone().normalize(), yl = ul.clone().addScaledVector(zl, -ul.dot(zl)).normalize(), xl = new THREE.Vector3().crossVectors(yl, zl);
  _m.makeBasis(x, y, z); _l.makeBasis(xl, yl, zl).invert(); _m.multiply(_l); _q.setFromRotationMatrix(_m);
  obj.matrix.compose(p, _q, obj.scale); obj.matrixWorldNeedsUpdate = true;
}
/* ---------- the musket ---------- */
const part = (geo, x, y, z) => { geo.translate(x, y, z); return geo; };
const bx = (w, h, l, x, y, z, rx = 0) => part(new THREE.BoxGeometry(w, h, l).rotateX(rx), x, y, z);
const tube = (r, l, x, y, z, seg = 10) => part(new THREE.CylinderGeometry(r, r, l, seg).rotateX(Math.PI / 2), x, y, z);
const flat = (gs) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)));
let GEO = null;
function geometry() {   /* wood, iron and brass, merged into three shapes: a crowd of musketeers costs three draws each */
  if (GEO) return GEO;
  const P = [[-0.36, 0.045], [-0.36, -0.085], [-0.22, -0.07], [-0.12, -0.04], [-0.05, -0.062], [0.0, -0.05], [0.07, -0.03], [0.7, -0.016], [0.72, 0.03], [0.62, 0.043], [0.06, 0.047], [-0.1, 0.075], [-0.22, 0.062]];
  const sh = new THREE.Shape(); P.forEach(([z, y], k) => (k ? sh.lineTo(z, y) : sh.moveTo(z, y))); sh.closePath();
  const stock = new THREE.ExtrudeGeometry(sh, { depth: 0.034, bevelEnabled: false, curveSegments: 1 }); stock.translate(0, 0, -0.017); stock.rotateY(-Math.PI / 2);
  const wood = flat([stock, tube(0.0045, 0.7, 0, 0.034, 0.46, 6)]);   /* the stock; the ramrod under the barrel */
  const iron = flat([tube(0.0125, 1.15, 0, 0.074, 0.53, 12), bx(0.012, 0.05, 0.16, -0.021, 0.07, 0.0), bx(0.012, 0.03, 0.025, -0.03, 0.115, -0.015, -0.5), bx(0.008, 0.06, 0.012, -0.027, 0.115, 0.075), bx(0.012, 0.007, 0.07, -0.01, -0.07, 0.045), bx(0.005, 0.03, 0.006, 0, -0.045, 0.03),
    ...[0.28, 0.5, 0.72].map((z) => tube(0.0185, 0.018, 0, 0.068, z, 12)), tube(0.0145, 0.012, 0, 0.074, 1.1, 12)]);   /* barrel, lock plate, cock, frizzen, trigger guard, trigger, bands, muzzle */
  const brass = flat([bx(0.036, 0.13, 0.008, 0, -0.02, -0.364), bx(0.004, 0.03, 0.05, -0.0175, -0.02, -0.08), bx(0.004, 0.03, 0.05, 0.0175, 0.04, 0.012)]);   /* butt plate, side plates */
  return (GEO = { wood, iron, brass });
}
export function musketModel() {
  const g = geometry(), root = new THREE.Group();
  for (const [geo, mat] of [[g.wood, MAT_WOOD], [g.iron, MAT_IRON], [g.brass, MAT_BRASS]]) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.frustumCulled = false; root.add(m); }
  return root;
}

/* ---------- giving a person a musket ---------- */
const GRIPS = new WeakMap();
export function armMusket(body) {
  if (body.userData.musket) return body.userData.musket;
  const mesh = musketModel(); mesh.matrixAutoUpdate = false; mesh.userData.noAudit = false; mesh.userData.noBatch = true;
  body.userData.anim && body.userData.anim.mx.update(0); body.updateMatrixWorld(true);
  const fingers = [...closeHand(body, 'Right'), ...closeHand(body, 'Left')];
  const w = { kind: 'musket', mesh, fingers, shut: false }; body.userData.musket = w;
  const bones = new Set(ADJUST.map((n) => bone(body, n)).filter(Boolean));
  (body.userData.grips = body.userData.grips || []).push({ reach: (b) => firingTick(b), bones, holds: true });   /* holds: the ambient audit counts it as something in the hand */
  return w;
}
export const modeOf = (body) => {
  const w = body.userData.musket, c = body.userData.anim && body.userData.anim.cur && body.userData.anim.cur.getClip().name; if (!w) return 'none';
  return FIRE_CLIPS.test(c || '') ? 'hands' : 'ready';
};
function hiddenIn(o) { for (; o; o = o.parent) if (o.visible === false) return true; return false; }
export function firingTick(body) {
  const w = body.userData.musket; if (!w) return; const m = w.mesh;
  if (body.parent && m.parent !== body.parent) body.parent.add(m);   /* a child of the place, as Tivoli's weapons are of the scene: its matrix is the world matrix */
  m.visible = !hiddenIn(body); if (!m.visible) return;
  const mode = modeOf(body); freshen(body, w); setHands(body, w, true); body.updateMatrixWorld(true);
  try { tickWeapon(body, w, mode, m); } finally { remember(body, w); }
}
function tickWeapon(body, w, mode, m) {
  const up = _u.set(0, 1, 0);
  if (mode === 'hands') {
    /* Shouldered and aiming, whatever the clip's own arms do (ShootRifle carries the gun low on the bodies it was made for): the butt in the shoulder pocket, the gun
       along the way the chest faces, a little above level, and both arms reached to it by IK. A kick (the clip's phase decides when) throws it back and up. */
    const sR = wpos(bone(body, 'RightArm')), sL = wpos(bone(body, 'LeftArm')), inward = sL.clone().sub(sR).normalize();
    const bodyUp = wpos(bone(body, 'Neck')).sub(wpos(bone(body, 'Spine'))).normalize(), bodyFwd = new THREE.Vector3().crossVectors(inward, bodyUp).normalize();
    const c = body.userData.anim.cur, ph = ((c.time % 0.9334) / 0.9334), kick = Math.exp(-ph * 9) * (0.6 + 0.4 * Math.sin(ph * 37));
    const pitch = 0.07 + 0.1 * kick, aim = (yaw) => bodyFwd.clone().multiplyScalar(Math.cos(yaw)).addScaledVector(inward, Math.sin(yaw)).multiplyScalar(Math.cos(pitch)).addScaledVector(bodyUp, Math.sin(pitch));
    const pocket = sR.clone().addScaledVector(bodyFwd, 0.05 - 0.03 * kick).addScaledVector(inward, 0.04).addScaledVector(bodyUp, -0.04);
    const lsh = wpos(bone(body, 'LeftArm')), lel = wpos(bone(body, 'LeftForeArm')), armL = lsh.distanceTo(lel) + lel.distanceTo(wpos(bone(body, 'LeftHand')));
    /* the gun points a little across to the left of the chest's own direction (11 to 34 degrees, as little as lets the left arm reach the fore-end): a broad-shouldered body needs more than a narrow one. With the gun dead ahead the left palm fell 12 cm short and hung beside the stock by the lock (musketThrough, 9 December 2026) */
    let dir, grip; for (let yaw = 0.2; yaw <= 0.6; yaw += 0.04) {
      dir = aim(yaw); grip = pocket.clone().addScaledVector(dir, 0.37).addScaledVector(bodyUp, -0.01);
      place(m, grip, dir, up, new THREE.Vector3(0, -BUTT.y, -BUTT.z), new THREE.Vector3(0, 1, 0)); m.updateMatrixWorld(true);
      if (new THREE.Vector3(0, SUPPORT.y - 0.03, 0.3).applyMatrix4(m.matrixWorld).distanceTo(lsh) <= 0.97 * armL) break;
    }
    const rpole = bodyUp.clone().multiplyScalar(-1).addScaledVector(inward, -0.7).normalize(), lpole = bodyUp.clone().multiplyScalar(-1).addScaledVector(inward, 0.5).normalize();
    const side = new THREE.Vector3(1, 0, 0).transformDirection(m.matrixWorld), gunUp = new THREE.Vector3(0, 1, 0).transformDirection(m.matrixWorld);
    /* the left hand holds the fore-end as far forward as that arm can reach (0.42 m ahead of the grip if it can; a body with short arms or broad shoulders gets less): the first version aimed at 0.42 always, the arm fell short and the palm hung 12 cm beside the stock by the lock (musketThrough, 9 December 2026) */
    let zl = 0.42; for (; zl > 0.2; zl -= 0.02) { if (new THREE.Vector3(0, SUPPORT.y - 0.03, zl).applyMatrix4(m.matrixWorld).distanceTo(lsh) <= 0.97 * armL) break; }
    const want = new THREE.Vector3(0, SUPPORT.y - 0.03, zl).applyMatrix4(m.matrixWorld);
    for (let k = 0; k < 3; k++) {
      palmTo(body, 'Right', side); reach(body, 'Right', grip.clone().sub(palm(body, 'Right', V()).sub(wpos(bone(body, 'RightHand')))), rpole);
      palmTo(body, 'Left', gunUp); reach(body, 'Left', want.clone().sub(palm(body, 'Left', V()).sub(wpos(bone(body, 'LeftHand')))), lpole);
    }
    palmTo(body, 'Right', side); palmTo(body, 'Left', gunUp);
    /* cheek to the stock: tip the neck and head (at most about 25 degrees each) so the eye comes down behind the lock */
    const eyeWant = EYE.clone().applyMatrix4(m.matrixWorld);
    for (const [n, lim] of [['Neck', 0.3], ['Head', 0.45]]) { const hb = bone(body, n), hd = bone(body, 'Head'); if (!hb || !hd) continue; body.updateMatrixWorld(true);
      const piv = wpos(hb), eye = wpos(hd).addScaledVector(bodyUp, 0.075).addScaledVector(bodyFwd, 0.085).addScaledVector(inward, -0.032);   /* the right eye */
      const u = eye.clone().sub(piv), v = eyeWant.clone().sub(piv), ax = new THREE.Vector3().crossVectors(u, v); if (ax.lengthSq() > 1e-10) turnWorld(hb, ax.normalize(), Math.min(lim, u.angleTo(v)) * 0.5); }
    return;
  }
  if (mode === 'ready') {   /* the carry at the port: the grip low at the right side, the gun slanting across the body (about 28 degrees to the left of ahead, 46 degrees up), so the butt hangs outside the right hip and the left hand holds the fore-end in front of the chest. The first carry (straight ahead, 29 degrees up) put the butt plate 20 cm inside the torso and out of the back of the coat (musketThrough, 9 December 2026). Both hands placed by IK */
    const sR = wpos(bone(body, 'RightArm')), sL = wpos(bone(body, 'LeftArm')), inward = sL.clone().sub(sR).normalize(), chest = wpos(bone(body, 'Spine1'));
    const bodyUp = wpos(bone(body, 'Neck')).sub(wpos(bone(body, 'Spine'))).normalize(), bodyFwd = new THREE.Vector3().crossVectors(inward, bodyUp).normalize();
    const YAW = 0.75, PITCH = 0.85, grip = chest.clone().addScaledVector(bodyFwd, 0.24).addScaledVector(bodyUp, -0.06).addScaledVector(inward, -0.25);
    const dir = bodyFwd.clone().multiplyScalar(Math.cos(YAW)).addScaledVector(inward, Math.sin(YAW)).multiplyScalar(Math.cos(PITCH)).addScaledVector(bodyUp, Math.sin(PITCH));
    const lsh = wpos(bone(body, 'LeftArm')), lel = wpos(bone(body, 'LeftForeArm')), armL = lsh.distanceTo(lel) + lel.distanceTo(wpos(bone(body, 'LeftHand')));
    for (let it = 0; it < 3; it++) {   /* the handguard must be within the left arm's reach: when the torso leans in a run, draw the whole rifle towards the left shoulder */
      place(m, grip, dir, bodyUp, new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)); m.updateMatrixWorld(true);
      const wn = new THREE.Vector3(0, SUPPORT.y - 0.028, 0.3).applyMatrix4(m.matrixWorld), d = wn.distanceTo(lsh); if (d <= 0.88 * armL) break; grip.addScaledVector(wn.sub(lsh).normalize(), -(d - 0.88 * armL));
    }
    place(m, grip, dir, bodyUp, new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)); m.updateMatrixWorld(true);
    const pole = bodyFwd.clone().negate().addScaledVector(bodyUp, -0.5).normalize(), rifleUp = new THREE.Vector3(0, 1, 0).transformDirection(m.matrixWorld), side = new THREE.Vector3(1, 0, 0).transformDirection(m.matrixWorld), want = new THREE.Vector3(0, SUPPORT.y - 0.024 - 0.004, 0.3).applyMatrix4(m.matrixWorld);
    for (let k = 0; k < 3; k++) {
      palmTo(body, 'Right', side); reach(body, 'Right', grip.clone().sub(palm(body, 'Right', V()).sub(wpos(bone(body, 'RightHand')))), pole);
      palmTo(body, 'Left', rifleUp); reach(body, 'Left', want.clone().sub(palm(body, 'Left', V()).sub(wpos(bone(body, 'LeftHand')))), pole);
    }
    palmTo(body, 'Right', side); palmTo(body, 'Left', rifleUp);
    const sh = wpos(bone(body, 'LeftArm')); w.dbg = { left: palm(body, 'Left', V()).distanceTo(want), right: palm(body, 'Right', V()).distanceTo(grip), reachL: sh.distanceTo(want), arm: wpos(bone(body, 'LeftArm')).distanceTo(wpos(bone(body, 'LeftForeArm'))) + wpos(bone(body, 'LeftForeArm')).distanceTo(wpos(bone(body, 'LeftHand'))) };
    return;
  }
}
/* how well the hands meet the musket, in cm: the right palm on the small of the stock and the left on the fore-end (?test=held) */
export function musketHeld(body) {
  const w = body.userData.musket, mode = modeOf(body), out = { mode, right: 0, left: 0 }; if (!w) return out;
  firingTick(body); w.mesh.updateMatrixWorld(true); const R = palm(body, 'Right', V()), L = palm(body, 'Left', V());
  out.right = R.distanceTo(V().setFromMatrixPosition(w.mesh.matrixWorld)) * 100;
  const p = L.clone().applyMatrix4(new THREE.Matrix4().copy(w.mesh.matrixWorld).invert()), z = Math.max(0.2, Math.min(0.72, p.z));   /* the fore-end runs to z 0.72, the end of the stock wood */
  out.left = Math.max(0, Math.hypot(p.x, p.y - 0.05, p.z - z) - 0.03) * 100; return out;
}

/* Does the musket go through the person carrying it? Points along the gun (butt plate to muzzle, a 3 cm stock) are tested against the same body
   segments engine/audit.js auditHeld uses (torso, chest, thighs, shins); a point within a segment's radius is inside the body. The stretch within
   14 cm of either palm is skipped, because the hands and forearms are meant to be there. Returns lines like "butt plate 6 cm inside the torso".
   (owner rule 15, 9 December 2026: the butt of the carried musket showed through the back of the coat in every walking and running clip.) */
export function musketThrough(body) {
  const w = body.userData.musket; if (!w) return [];
  firingTick(body); w.mesh.updateMatrixWorld(true); body.updateMatrixWorld(true);
  const sc = body.getWorldScale(V()).x || 1, P = (n) => { const b = bone(body, n); return b ? b.getWorldPosition(new THREE.Vector3()) : null; };
  const seg = (a, b, r, name) => { const A = P(a), B = P(b); return A && B ? { A, B, r: r * sc, name } : null; };
  const segs = [seg('Hips', 'Spine2', 0.2, 'torso'), seg('Spine2', 'Neck', 0.18, 'chest'), seg('LeftUpLeg', 'LeftLeg', 0.11, 'left thigh'), seg('RightUpLeg', 'RightLeg', 0.11, 'right thigh'), seg('LeftLeg', 'LeftFoot', 0.08, 'left shin'), seg('RightLeg', 'RightFoot', 0.08, 'right shin')].filter(Boolean);
  let wide = false; body.traverse((o) => { if (o.isMesh && o.visible && /^(CoatSkirt|Skirt|SkirtSeat|JacketSkirt|Apron)/.test(o.name)) wide = true; });   /* a coat skirt stands well out from the legs, as in auditHeld */
  if (wide) { const H = P('Hips'), LK = P('LeftLeg'), RK = P('RightLeg'); if (H && LK && RK) segs.push({ A: H, B: LK.clone().add(RK).multiplyScalar(0.5), r: 0.27 * sc, name: 'coat skirt' }); }
  const dist = (p, A, B) => { const ab = B.clone().sub(A), t = Math.max(0, Math.min(1, p.clone().sub(A).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(A.clone().addScaledVector(ab, t)); };
  const R = palm(body, 'Right', V()), L = palm(body, 'Left', V()), out = new Map(), hands = modeOf(body) === 'hands';
  for (let z = -0.37; z <= 1.1; z += 0.04) {
    const p = new THREE.Vector3(0, 0, z).applyMatrix4(w.mesh.matrixWorld); if (p.distanceTo(R) < 0.14 * sc || p.distanceTo(L) < 0.14 * sc || (hands && z < -0.2)) continue;   /* shouldered: the butt is in the shoulder pocket on purpose */
    for (const s of segs) { const d = s.r + 0.03 * sc - dist(p, s.A, s.B); if (d > 0.01 * sc) { const k = (z < -0.2 ? 'butt plate' : z < 0.3 ? 'stock' : 'barrel') + ' in the ' + s.name; out.set(k, Math.max(out.get(k) || 0, d)); } }
  }
  const lines = [...out].map(([k, d]) => `${k}: ${(d * 100).toFixed(0)} cm`), h = musketHeld(body);
  if (h.right > 4) lines.push(`right hand is ${h.right.toFixed(0)} cm off the small of the stock`);
  if (h.left > 6) { const q = L.clone().applyMatrix4(new THREE.Matrix4().copy(w.mesh.matrixWorld).invert()); lines.push(`left hand is ${h.left.toFixed(0)} cm off the fore-end (palm at ${(q.x * 100).toFixed(0)}, ${(q.y * 100).toFixed(0)}, ${(q.z * 100).toFixed(0)} cm in the gun frame)`); }
  return lines;
}
