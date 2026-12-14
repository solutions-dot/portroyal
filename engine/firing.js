/* engine/firing.js: a soldier firing a flintlock musket with both hands on it (Kemp's Hill, 9 December 2026; the shared version of what Tivoli's
   games/tivoli/src/weapons.js and clips.js do for the M16, which Tivoli still carries itself until it is next touched: rule 10).

   - deriveFiringClips(): makes the clip FireStand out of the owner's Mixamo ShootRifle (the upper body: aim, recoil, cheek to the stock) laid on the
     still legs of RifleIdle. ShootRifle itself is a run-and-shoot clip whose feet travel 3.7 m a second, so it is never played as it is.
     Safe to call every step: it does nothing once the clip exists or while a source clip has not arrived.
   - armMusket(body, { kind }): gives a person a flintlock musket, 'english' (the Pattern 1690 infantry musket, 1.55 m) or 'french' (the fusil
     boucanier of the flibustiers, about 1.84 m), 'enfield' (the Pattern 1853 rifle-musket of the 1860s, 1.40 m) or 'stick' (a plain stick carried as a
     musket by men drilling without guns); see MUSKETS below for the sources. It is held as the drill of the 1690s holds it (modeOf): shouldered
     on the left shoulder when standing or walking (RifleIdle, RifleWalk; engine/anim.js gives a carrier those for any other stand, walk or talk), trailed in the right hand when running, and in both hands, butt to the shoulder and cheek
     to the stock, while firing. The gun is a child of the place, placed every frame; the hook is a { reach, bones } entry on body.userData.grips, so it
     runs after the mixer wherever gripTick is already called (engine/ambient.js). disarmMusket(body) takes it away again.
   - musketThrough(body): the audit. Lines for any part of the gun inside the torso, chest, head, legs or coat skirt, and for a hand off its grip.
   No plug bayonet is shown. The player is never given one (rule 4). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CL } from './anim.js';
import { fistClose } from './oarhands.js';
import { untwistWrist, wristSqueeze } from './wrist-squeeze.js';

export const FIRE_CLIPS = /^(FireStand|ShootRifle)$/;
const MAT_IRON = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.5, metalness: 0.35 });
/* where things are in the musket's own frame: +z the muzzle, +y up, origin the right palm on the small of the stock; the right of the gun is -x */
const SUPPORT = new THREE.Vector3(0, 0.03, 0.34), EYE = new THREE.Vector3(0, 0.1, -0.2);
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
function setHands(body, w, side, shut) {   /* shut: true closes the hand on the gun, false opens it as the clip had it, null leaves it to the clip */
  if (shut === null) { if (w.shut[side]) for (const j of w[side]) j.b.quaternion.copy(j.open); w.shut[side] = null; return; }
  if (w.shut[side] === shut && !shut) return; w.shut[side] = shut;
  for (const j of w[side]) j.b.quaternion.copy(shut ? j.closed : j.open);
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
/* the way the palm faces (out of the palm), as closeHand works it out */
function palmNormal(body, side) {
  const B = (n) => bone(body, side + n), hand = B('Hand'), idx = B('HandIndex1'), mid = B('HandMiddle1'), pky = B('HandPinky1'), th = B('HandThumb2') || B('HandThumb1'); if (!hand || !idx || !mid || !pky) return null;
  body.updateMatrixWorld(true); const M = wpos(mid), f = M.clone().sub(wpos(hand)).normalize(), w = wpos(idx).sub(wpos(pky)).normalize(), n = new THREE.Vector3().crossVectors(w, f).normalize();
  if (th && n.dot(wpos(th).sub(M)) < 0) n.negate();
  return n;
}
/* turn a hand about its wrist so its palm faces dir */
function palmTo(body, side, dir) {
  const hand = bone(body, side + 'Hand'), n = palmNormal(body, side); if (!hand || !n) return;
  const ax = new THREE.Vector3().crossVectors(n, dir); if (ax.lengthSq() > 1e-8) turnWorld(hand, ax.normalize(), n.angleTo(dir));
  untwistWrist(body, side);   /* the twist this gives the hand goes to the forearm, or the wrist thins (musketCheck measures it) */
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
/* ---------- the muskets ---------- */
/* Two muskets of 1694, each modelled on a source for that kind of gun (rule 3; the sources are listed in docs/games/kemps-hill/looks.md):
   english: the English infantry musket of William III, the "Pattern 1690" (Colonial Williamsburg collection record): a barrel of 45 5/8 in (1.16 m),
     1 3/8 in (35 mm) across at the breech, a .80 bore, 61 in (1.55 m) overall, a round-faced flintlock, the barrel pinned (not banded) into a stock
     that runs almost to the muzzle, and a wooden ramrod in pipes. The record as read does not say what the butt plate and trigger guard were made of:
     they are shown in iron.
   french: the fusil boucanier of the French Caribbean, the gun of the flibustiers of Saint-Domingue who sailed with du Casse: a contract of 7 November
     1696 asks for a barrel of 4 pieds 4 pouces (1.41 m) at 18 balls to the pound (about .70) and a round-faced lock; the gun had a large butt with a
     notch where the comb meets the wrist. About 1.84 m overall. No example survives: the shape of the butt is the best guess the sources allow.
   The gun's own frame: +z the muzzle, +y up (the barrel on top), origin the right palm on the small of the stock; the right (lock) side is -x. */
export const MUSKETS = {
  english: { butt: -0.38, muzzle: 1.17, foreEnd: 1.1, breechR: 0.0175, muzzleR: 0.0135, wood: 0x5c3d24, heel: 0.022, toe: -0.115, notch: false, balance: 0.22 },
  french: { butt: -0.42, muzzle: 1.42, foreEnd: 1.34, breechR: 0.017, muzzleR: 0.0125, wood: 0x6b4a2c, heel: 0.03, toe: -0.14, notch: true, balance: 0.3 },
  /* the Pattern 1853 Enfield rifle-musket, the British soldier's and the colonial Volunteer's long gun of the 1860s (Morant Bay, 13 December 2026):
     55 inches (1.40 m) long, a 39 inch barrel held by three bands, a percussion lock (a hammer striking a cap on the nipple, no flint, pan or frizzen),
     a ladder rear sight. */
  enfield: { butt: -0.36, muzzle: 1.04, foreEnd: 0.96, breechR: 0.0155, muzzleR: 0.0125, wood: 0x5a3b22, heel: 0.02, toe: -0.11, notch: false, balance: 0.24, percussion: true, bands: [0.4, 0.66, 0.9] },
  /* a plain wooden stick carried like a musket: men who drilled with sticks for want of guns (Morant Bay, 13 December 2026: the drill and the march to the
     Vestry Hall, Underhill 1895 "cutlasses and sticks"). 1.25 m, 4 cm thick at the butt. Shouldered and trailed as a musket is; never fired. */
  stick: { stick: true, butt: -0.42, muzzle: 0.83, foreEnd: 0.83, breechR: 0.02, muzzleR: 0.016, wood: 0x7a5a38, heel: 0.02, toe: -0.02, notch: false, balance: 0.2 },
};
const BY = 0.074, ROD = 0.049;   /* the barrel's axis and the ramrod, above the palm */
const part = (geo, x, y, z) => { geo.translate(x, y, z); return geo; };
const bx = (w, h, l, x, y, z, rx = 0) => part(new THREE.BoxGeometry(w, h, l).rotateX(rx), x, y, z);
const tube = (r, l, x, y, z, seg = 10, r2 = r) => part(new THREE.CylinderGeometry(r, r2, l, seg).rotateX(Math.PI / 2), x, y, z);   /* along z; r at the +z end */
const pin = (r, l, x, y, z) => part(new THREE.CylinderGeometry(r, r, l, 6).rotateZ(Math.PI / 2), x, y, z);   /* across the gun, along x */
const flat = (gs) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)));
const GEO = {}, MATS = {};
function geometry(kind) {   /* wood and iron, merged into two shapes: a crowd of musketeers costs two draws each */
  if (GEO[kind]) return GEO[kind]; const K = MUSKETS[kind], b = K.butt, fe = K.foreEnd, mz = K.muzzle;
  if (K.stick) {   /* a round stick along z, its axis at the palm's height, a little thinner at the top; its outline for the finger check is a thin band */
    const L = mz - b; return (GEO[kind] = { wood: tube(K.muzzleR, L, 0, 0, b + L / 2, 8, K.breechR), iron: null, prof: [[b, K.breechR], [mz, K.muzzleR], [mz, -K.muzzleR], [b, -K.breechR]] });
  }
  /* the stock in profile, round from the butt plate: the comb, the wrist where the right hand holds, the lock's flat, then the fore-end half up the
     barrel to just short of the muzzle; underneath, the fore-end, the trigger guard's step, the wrist and the belly of the butt down to the toe */
  const top = K.notch ? [[b, K.heel], [-0.17, K.heel + 0.008], [-0.15, 0.008], [-0.11, 0.022], [-0.04, 0.03]] : [[b, K.heel], [b + 0.2, K.heel + 0.008], [-0.06, 0.03]];
  const P = [...top, [0.04, 0.06], [0.07, BY], [fe, BY], [fe, 0.04], [0.36, 0.032], [0.17, -0.018], [0.03, -0.04], [-0.05, -0.034], [-0.2, (K.toe - 0.034) * 0.62], [b, K.toe]];
  const sh = new THREE.Shape(); P.forEach(([z, y], k) => (k ? sh.lineTo(z, y) : sh.moveTo(z, y))); sh.closePath();
  const stock = new THREE.ExtrudeGeometry(sh, { depth: 0.036, bevelEnabled: false, curveSegments: 1 }); stock.translate(0, 0, -0.018); stock.rotateY(-Math.PI / 2);
  const wood = flat([stock, tube(0.0045, mz - 0.01 - 0.4, 0, ROD, 0.4 + (mz - 0.01 - 0.4) / 2, 6)]);   /* the stock; the wooden ramrod in its channel, out past the fore-end */
  const L = mz, bow = new THREE.TorusGeometry(0.024, 0.0035, 5, 10, Math.PI).rotateY(Math.PI / 2).rotateX(Math.PI); bow.translate(0, -0.036, 0.075);
  const iron = flat([
    tube(K.muzzleR, L, 0, BY, L / 2, 12, K.breechR),   /* the barrel, 35 mm (or 34) at the breech, thinner at the muzzle */
    bx(0.012, 0.006, 0.09, 0, 0.042, -0.04),   /* the breech tang along the top of the wrist */
    bx(0.006, 0.032, 0.15, -0.02, 0.05, 0.06), tube(0.006, 0.15, -0.021, 0.05, 0.06, 6),   /* the lock plate, with its rounded face */
    ...(K.percussion
      ? [bx(0.008, 0.05, 0.014, -0.027, 0.08, -0.004, -0.6), bx(0.011, 0.014, 0.022, -0.026, 0.103, 0.018),   /* the hammer, its spur back, its head over the nipple */
         bx(0.012, 0.012, 0.022, -0.02, BY - 0.004, 0.03), part(new THREE.CylinderGeometry(0.003, 0.004, 0.014, 6), -0.022, BY + 0.008, 0.03)]   /* the bolster beside the breech and the nipple the cap sits on */
      : [bx(0.008, 0.045, 0.014, -0.027, 0.083, 0.0, -0.45), bx(0.01, 0.012, 0.024, -0.027, 0.105, 0.008),   /* the cock and its jaws */
         bx(0.009, 0.048, 0.012, -0.026, 0.096, 0.072), bx(0.012, 0.008, 0.026, -0.025, 0.07, 0.066), bx(0.004, 0.008, 0.05, -0.024, 0.048, 0.11)]),   /* frizzen, pan, frizzen spring */
    bx(0.004, 0.022, 0.12, 0.019, 0.045, 0.05),   /* the side plate opposite the lock */
    bow, bx(0.01, 0.005, 0.13, 0, -0.041, 0.075), bx(0.004, 0.026, 0.006, 0, -0.046, 0.06),   /* trigger guard and trigger */
    bx(0.04, K.heel - K.toe + 0.004, 0.008, 0, (K.heel + K.toe) / 2, b - 0.004), bx(0.012, 0.004, 0.07, 0, K.heel + 0.002, b + 0.03),   /* butt plate and its tang over the comb */
    ...[0.5, 0.78, fe - 0.06].map((z) => tube(0.0075, 0.035, 0, ROD, z, 8)), tube(0.0085, 0.06, 0, ROD - 0.002, 0.36, 8),   /* ramrod pipes and the tail pipe */
    ...(K.bands
      ? [...K.bands.map((z) => bx(0.042, BY + K.breechR + 0.004 - 0.028, 0.014, 0, (BY + K.breechR + 0.004 + 0.028) / 2, z)), bx(0.012, 0.012, 0.04, 0, BY + K.breechR + 0.006, 0.2)]   /* the three bands round stock and barrel; the ladder rear sight */
      : [0.35, 0.65, 0.95].filter((z) => z < fe - 0.1).map((z) => pin(0.0022, 0.04, 0, BY - 0.012, z))),   /* the pins that hold the barrel in the stock */
    bx(0.003, 0.006, 0.012, 0, BY + K.muzzleR + 0.003, mz - 0.03),   /* the foresight */
  ]);
  return (GEO[kind] = { wood, iron, prof: P });   /* prof: the stock's side outline as [z, y] points, for the hands-in-wood check */
}
export function musketModel(kind = 'english') {
  const g = geometry(kind), root = new THREE.Group(), K = MUSKETS[kind];
  const wood = MATS[kind] || (MATS[kind] = new THREE.MeshStandardMaterial({ color: K.wood, roughness: 0.75 }));
  for (const [geo, mat] of [[g.wood, wood], [g.iron, MAT_IRON]]) { if (!geo) continue; const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.frustumCulled = false; root.add(m); }
  return root;
}

/* ---------- giving a person a musket ---------- */
export function armMusket(body, { kind = 'english' } = {}) {
  if (body.userData.musket) return body.userData.musket;
  if (!MUSKETS[kind]) kind = 'english';
  const mesh = musketModel(kind); mesh.matrixAutoUpdate = false; mesh.userData.noAudit = false; mesh.userData.noBatch = true;
  body.userData.anim && body.userData.anim.mx.update(0); body.updateMatrixWorld(true);
  const w = { kind, K: MUSKETS[kind], mesh, R: closeHand(body, 'Right'), L: closeHand(body, 'Left'), shut: {} }; body.userData.musket = w;
  const bones = new Set(ADJUST.map((n) => bone(body, n)).filter(Boolean));
  (body.userData.grips = body.userData.grips || []).push({ reach: (b) => firingTick(b), bones, holds: true, musket: true });   /* holds: the ambient audit counts it as something in the hand */
  if (body.userData.anim && body.userData.anim.play) body.userData.anim.play();   /* armed after animate(): from a plain idle into RifleIdle (engine/anim.js MUSKET_OK) */
  return w;
}
/* How the musket is held, from the clip being played (the drill of the 1690s; owner, 9 December 2026: "fix them"):
   hands    firing (FireStand): shouldered, both hands on it, the cheek down to the stock.
   trail    running: carried in the right hand at its balance, the arm hanging, the gun almost level beside the right leg, the muzzle ahead and a little
            down; the left arm runs free. (The low ready of the first build swung the muzzle across the face in Run.)
   shoulder anything else (RifleIdle, RifleWalk: a carrier plays no other standing, walking or talking clip, engine/anim.js MUSKET_OK): "shoulder your musket", the butt in the left hand at the hip and the gun upright against the
            front of the left shoulder, lock outward, muzzle above and behind the head. It stands at the side of the body, so the face, the neck and
            the front of the coat are clear. The right arm hangs (and swings when walking) in the rifle clips, whose arms are posed for a gun across the
            chest; in any other clip (a talk, a nod) the right arm does what the clip does. */
export const RUN_CLIPS = /^(Run|RunM2|Sprint|RunScared)/, RIFLE_ARMS = /^(RifleIdle|RifleWalk)$/;
export const modeOf = (body) => {
  const w = body.userData.musket, c = body.userData.anim && body.userData.anim.cur && body.userData.anim.cur.getClip().name; if (!w) return 'none';
  return FIRE_CLIPS.test(c || '') ? 'hands' : RUN_CLIPS.test(c || '') ? 'trail' : 'shoulder';
};
const clipOf = (body) => (body.userData.anim && body.userData.anim.cur && body.userData.anim.cur.getClip().name) || '';
function hiddenIn(o) { for (; o; o = o.parent) if (o.visible === false) return true; return false; }
/* A closed fist is hollower than a 3.6 cm stock is thick, so the fingers closed on it would lie inside the wood. After the gun is placed, each finger of a
   holding hand is opened, a fifth at a time, until its middle and end joints are outside the stock (they rest on its face instead). The share found is kept
   and tried again from full every twentieth tick, so a swinging arm cannot trap a finger open for good. (owner, 9 December 2026: "bad grip") */
const FINGER_NAMES = ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'];
const inOutline = (P, z, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [zi, yi] = P[i], [zj, yj] = P[j]; if ((yi > y) !== (yj > y) && z < ((zj - zi) * (y - yi)) / (yj - yi) + zi) c = !c; } return c; };   /* is the point (z, y) inside the polygon of [z, y] points */
const stickR = (K, z) => K.breechR + ((K.muzzleR - K.breechR) * Math.max(0, Math.min(1, (z - K.butt) / (K.muzzle - K.butt))));   /* a stick's radius at z: it tapers from the end to the top */
function woodDepth(w, body, p, thr = 0.004) {   /* how far a world point is inside the stock's wood, m (0 if outside) */
  const sc = body.getWorldScale(V()).x || 1, q = p.clone().applyMatrix4(w.invGun), d = (w.K.stick ? stickR(w.K, q.z) - Math.hypot(q.x, q.y) : 0.018 - Math.abs(q.x)) * sc;
  return d > thr && inOutline(geometry(w.kind).prof, q.z, q.y) ? d : 0;
}
function fitFingers(body, w) {
  if (!w.at) return; w.mesh.updateMatrixWorld(true); w.invGun = w.mesh.matrixWorld.clone().invert(); w.fit = w.fit || { R: {}, L: {} }; w.fitN = (w.fitN || 0) + 1;
  const redo = w.fitN % 20 === 1;
  for (const side of ['R', 'L']) {
    if (!w.at[side] || !w.shut[side]) continue;
    for (const fn of FINGER_NAMES) {
      const js = w[side].filter((j) => new RegExp('Hand' + fn + '[123]$').test(j.b.name)).sort((a, b) => a.b.name.localeCompare(b.b.name)); if (js.length < 2) continue;
      const apply = (k) => { js.forEach((j) => j.b.quaternion.slerpQuaternions(j.open, j.closed, k)); js[0].b.updateMatrixWorld(true); };
      const clear = () => js.slice(1).every((j) => woodDepth(w, body, wpos(j.b), fn === 'Thumb' ? 0.008 : 0.0005) === 0);   /* a little stricter than the check, so a swing of the arm stays inside it */
      let k = redo || w.fit[side][fn] === undefined ? 1 : w.fit[side][fn]; apply(k);
      while (k > 0 && !clear()) { k = Math.max(0, k - 0.2); apply(k); }
      w.fit[side][fn] = k;
    }
  }
  body.updateMatrixWorld(true);
}
export function firingTick(body) {
  const w = body.userData.musket; if (!w) return; const m = w.mesh;
  if (body.parent && m.parent !== body.parent) body.parent.add(m);   /* a child of the place, as Tivoli's weapons are of the scene: its matrix is the world matrix */
  m.visible = !hiddenIn(body); if (!m.visible) return;
  const mode = modeOf(body); freshen(body, w);
  setHands(body, w, 'R', mode !== 'shoulder' || RIFLE_ARMS.test(clipOf(body)) ? mode !== 'shoulder' : null); setHands(body, w, 'L', mode !== 'trail' && !w.K.stick ? true : null);   /* a stick's fist is closed by fistClose (tickWeapon) */ body.updateMatrixWorld(true);
  try { tickWeapon(body, w, mode, m); fitFingers(body, w); } finally { remember(body, w); }
}
/* place obj so that its own point g (in its own frame) sits at world p, its +z along f and its +y near u */
function placeAt(obj, g, p, f, u) { place(obj, p, f, u, new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)); obj.updateMatrixWorld(true); const off = g.clone().applyMatrix4(obj.matrixWorld).sub(p); place(obj, p.clone().sub(off), f, u, new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)); obj.updateMatrixWorld(true); }
function frame(body) {
  const sR = wpos(bone(body, 'RightArm')), sL = wpos(bone(body, 'LeftArm')), inward = sL.clone().sub(sR).normalize();
  const bodyUp = wpos(bone(body, 'Neck')).sub(wpos(bone(body, 'Spine'))).normalize(), bodyFwd = new THREE.Vector3().crossVectors(inward, bodyUp).normalize();
  const len = (s) => wpos(bone(body, s + 'Arm')).distanceTo(wpos(bone(body, s + 'ForeArm'))) + wpos(bone(body, s + 'ForeArm')).distanceTo(wpos(bone(body, s + 'Hand')));
  return { sR, sL, inward, bodyUp, bodyFwd, armR: len('Right'), armL: len('Left') };
}
/* the right arm hangs at the side, swinging against the left leg as a walker's does, clear of the clothes (hangRoom) */
/* How far this body's clothes stand out past its own hips at the height where the right hand hangs, measured once on the bind shape (arm points left out):
   a coat of the 1690s or 1760s flares into a full skirt there, and a hand hung 5 cm out from the shoulder line had its fingers 25 to 29 mm into the skirt
   (Kemp's Hill's militiaman walking with the musket, 14 December 2026). A fitted suit stands out a centimetre or so. Measured on the posed shape the first time
   the hand is hung (the compressed positions of a packed body are each on their own scale, so its bind shapes cannot be compared). */
const HANG_ROOM = new Map();      /* one measure per kind of body: every copy of a body shares its geometry, so the soldiers of one look are measured once */
function hangRoom(body, F) {
  if (body.userData._hangRoom != null) return body.userData._hangRoom;
  let key = null; body.traverse((o) => { if (!key && o.isSkinnedMesh) key = o.geometry.uuid; });
  if (key && HANG_ROOM.has(key)) return (body.userData._hangRoom = HANG_ROOM.get(key));
  const t0 = performance.now(); let skin = 0, cloth = 0; const H = wpos(bone(body, 'Hips')), v = new THREE.Vector3();      /* skin: the legs' line, cloth: anything worn over it */
  body.traverse((o) => {
    if (!o.isSkinnedMesh || !o.geometry.attributes.skinIndex || !o.visible || /_joined$/.test(o.name)) return;      /* (a merged mesh repeats pieces measured on their own) */
    const bs = o.skeleton.bones, P = o.geometry.attributes.position, SI = o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight, isSkin = /^(Skin|Breeches|Trousers|Pants|Stockings?|Sock)$/.test((o.material && o.material.name) || '');      /* the line of the legs: the skin left showing and what is worn tight on the legs */
    for (let i = 0; i < P.count; i += 4) {      /* every fourth point is plenty to find the widest */
      let bw = 0, bn = 0; for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k); if (w > bw) { bw = w; bn = SI.getComponent(i, k); } }
      if (!/(Hips|UpLeg|Spine)$/.test((bs[bn] || {}).name || '')) continue;      /* only points that follow the hips, thighs or trunk (the arms, hands and the rest are left out before any sum) */
      v.fromBufferAttribute(P, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld).sub(H);
      const y = v.dot(F.bodyUp); if (y > -0.02 || y < -0.22) continue;
      const d = -v.dot(F.inward); if (isSkin) skin = Math.max(skin, d); else cloth = Math.max(cloth, d);
    }
  });
  const room = Math.max(0, Math.min(0.1, cloth - skin)); if (key) HANG_ROOM.set(key, room);
  return (body.userData._hangRoom = room);
}
function hangRight(body, F) {
  const hip = wpos(bone(body, 'LeftUpLeg')), knee = wpos(bone(body, 'LeftLeg')), swing = Math.max(-0.16, Math.min(0.16, knee.sub(hip).dot(F.bodyFwd) * 0.55));
  const T = F.sR.clone().addScaledVector(F.bodyUp, -0.9 * F.armR).addScaledVector(F.inward, -0.05 - hangRoom(body, F)).addScaledVector(F.bodyFwd, 0.02 + swing);
  const sq = () => { const ax = wpos(bone(body, 'RightHand')).sub(wpos(bone(body, 'RightForeArm'))).normalize(); return F.inward.clone().addScaledVector(ax, -F.inward.dot(ax)).normalize(); };      /* the palm toward the body, taken square to the forearm: hung out clear of a skirt, the forearm angles out, and turning the palm to face straight in bent the wrist sideways and pinched it 8 to 10 per cent thin */
  for (let k = 0; k < 2; k++) { palmTo(body, 'Right', sq()); reach(body, 'Right', T.clone().sub(palm(body, 'Right', V()).sub(wpos(bone(body, 'RightHand')))), F.bodyFwd.clone().negate()); }
  palmTo(body, 'Right', sq());
}
const GRIP_OFF = { R: 0.056, L: 0.03 };   /* how far a holding palm's centre stands off the middle of the wood: half the stock plus half a palm */
function tickWeapon(body, w, mode, m) {
  const up = _u.set(0, 1, 0), K = w.K, F = frame(body), { sR, sL, inward, bodyUp, bodyFwd } = F;
  if (mode === 'hands') {
    /* Shouldered and aiming, whatever the clip's own arms do (ShootRifle carries the gun low on the bodies it was made for): the butt in the shoulder pocket, the gun
       along the way the chest faces, a little above level, and both arms reached to it by IK. A kick (the clip's phase decides when) throws it back and up. */
    const c = body.userData.anim.cur, ph = ((c.time % 0.9334) / 0.9334), kick = Math.exp(-ph * 9) * (0.6 + 0.4 * Math.sin(ph * 37));
    const pitch = 0.07 + 0.1 * kick, aim = (yaw) => bodyFwd.clone().multiplyScalar(Math.cos(yaw)).addScaledVector(inward, Math.sin(yaw)).multiplyScalar(Math.cos(pitch)).addScaledVector(bodyUp, Math.sin(pitch));
    const pocket = sR.clone().addScaledVector(bodyFwd, 0.05 - 0.03 * kick).addScaledVector(inward, 0.04).addScaledVector(bodyUp, -0.04), lsh = sL, armL = F.armL;
    /* the gun points a little across to the left of the chest's own direction (11 to 34 degrees, as little as lets the left arm reach the fore-end): a broad-shouldered body needs more than a narrow one. With the gun dead ahead the left palm fell 12 cm short and hung beside the stock by the lock (musketThrough, 9 December 2026) */
    let dir, grip; for (let yaw = 0.2; yaw <= 0.6; yaw += 0.04) {
      dir = aim(yaw); grip = pocket.clone().addScaledVector(dir, -K.butt - 0.01).addScaledVector(bodyUp, -0.01);
      place(m, grip, dir, up, new THREE.Vector3(0, 0.02, -K.butt), new THREE.Vector3(0, 1, 0)); m.updateMatrixWorld(true);
      if (new THREE.Vector3(0, SUPPORT.y - 0.03, 0.3).applyMatrix4(m.matrixWorld).distanceTo(lsh) <= 0.97 * armL) break;
    }
    const rpole = bodyUp.clone().multiplyScalar(-1).addScaledVector(inward, -0.7).normalize(), lpole = bodyUp.clone().multiplyScalar(-1).addScaledVector(inward, 0.5).normalize();
    const side = new THREE.Vector3(1, 0, 0).transformDirection(m.matrixWorld), gunUp = new THREE.Vector3(0, 1, 0).transformDirection(m.matrixWorld);
    /* the left hand holds the fore-end as far forward as that arm can reach (0.42 m ahead of the grip if it can; a body with short arms or broad shoulders gets less): the first version aimed at 0.42 always, the arm fell short and the palm hung 12 cm beside the stock by the lock (musketThrough, 9 December 2026) */
    let zl = 0.42; for (; zl > 0.2; zl -= 0.02) { if (new THREE.Vector3(0, SUPPORT.y - 0.03, zl).applyMatrix4(m.matrixWorld).distanceTo(lsh) <= 0.97 * armL) break; }
    const gl = new THREE.Vector3(0, SUPPORT.y - 0.03, zl), want = gl.clone().applyMatrix4(m.matrixWorld);
    for (let k = 0; k < 3; k++) {
      palmTo(body, 'Right', side); reach(body, 'Right', grip.clone().addScaledVector(side, -GRIP_OFF.R).sub(palm(body, 'Right', V()).sub(wpos(bone(body, 'RightHand')))), rpole);   /* the palm on the right face of the wrist, not at its centre: the wood is 3.6 cm thick */
      palmTo(body, 'Left', gunUp); reach(body, 'Left', want.clone().addScaledVector(gunUp, -GRIP_OFF.L).sub(palm(body, 'Left', V()).sub(wpos(bone(body, 'LeftHand')))), lpole);
    }
    palmTo(body, 'Right', side); palmTo(body, 'Left', gunUp);
    w.at = { R: new THREE.Vector3(), L: gl };
    /* cheek to the stock: tip the neck and head (at most about 25 degrees each) so the eye comes down behind the lock */
    const eyeWant = EYE.clone().applyMatrix4(m.matrixWorld);
    for (const [n, lim] of [['Neck', 0.3], ['Head', 0.45]]) { const hb = bone(body, n), hd = bone(body, 'Head'); if (!hb || !hd) continue; body.updateMatrixWorld(true);
      const piv = wpos(hb), eye = wpos(hd).addScaledVector(bodyUp, 0.075).addScaledVector(bodyFwd, 0.085).addScaledVector(inward, -0.032);   /* the right eye */
      const u = eye.clone().sub(piv), v = eyeWant.clone().sub(piv), ax = new THREE.Vector3().crossVectors(u, v); if (ax.lengthSq() > 1e-10) turnWorld(hb, ax.normalize(), Math.min(lim, u.angleTo(v)) * 0.5); }
    return;
  }
  if (mode === 'trail') {
    /* in the right hand at its balance, the arm hanging a little forward of and outside the hip, the gun almost level beside the leg (3 degrees down: at 8 the long French barrel dipped to the knee), lock outward */
    const T = sR.clone().addScaledVector(bodyUp, -0.86 * F.armR).addScaledVector(inward, -0.134).addScaledVector(bodyFwd, 0.06);   /* the hand 2.4 cm further out than the gun's old line, so the palm stands off the wood by half a stock and the gun stays where it was */
    const dir = bodyFwd.clone().multiplyScalar(Math.cos(0.05)).addScaledVector(bodyUp, -Math.sin(0.05)).addScaledVector(inward, 0.1).normalize();   /* the muzzle a little in, so the butt swings out behind, clear of the coat skirt */
    for (let k = 0; k < 2; k++) { palmTo(body, 'Right', inward); reach(body, 'Right', T.clone().sub(palm(body, 'Right', V()).sub(wpos(bone(body, 'RightHand')))), bodyFwd.clone().negate()); }
    palmTo(body, 'Right', inward); body.updateMatrixWorld(true);
    const g = new THREE.Vector3(0.006, 0.026, K.balance);   /* the fore-end just ahead of the lock, in the palm */
    placeAt(m, g, palm(body, 'Right', V()).addScaledVector(inward, 0.046), dir, bodyUp);
    w.at = { R: g, L: null }; untwistWrist(body, 'Left');   /* the free left hand: the clip's own twist of it goes to the forearm too */
    return;
  }
  /* shoulder: the gun upright against the front of the left shoulder, the lock outward (the gun's right side to the body's left), held low in the left hand.
     How the hand meets it (owner, 13 December 2026: "the hands are twisting the wrong side holding the stick"): the first hold hung the arm straight with the
     fingers pointing down along the gun, so the butt stood on top of the curled fingers. Now the hand is turned to the thing it holds:
       a musket   the elbow a little bent, the palm under the butt plate, the fingers forward and curled up round its front (the heel), as "shoulder your
                  firelock" holds it;
       a stick    a fist round the shaft a few centimetres above its end, the palm toward the body, the thumb up. */
  const contact = sL.clone().addScaledVector(bodyUp, 0.06).addScaledVector(inward, 0.09).addScaledVector(bodyFwd, 0.1);   /* in front of the top of the left shoulder, far enough out to clear a broad hat brim */
  const stick = !!K.stick;
  const T = sL.clone().addScaledVector(bodyUp, -(stick ? 0.74 : 0.7) * F.armL).addScaledVector(inward, 0.07).addScaledVector(bodyFwd, stick ? 0.14 : 0.2);   /* the left hand, low and a little forward, the elbow a little bent */
  const pole = bodyFwd.clone().negate().addScaledVector(inward, 0.5).normalize();   /* the elbow back and a little out (inward runs from the right shoulder to the left: for the left arm it points out) */
  const hand = bone(body, 'LeftHand'), mid = bone(body, 'LeftHandMiddle1'), fore = bone(body, 'LeftForeArm');
  const ortho = (v, a) => v.clone().addScaledVector(a, -v.dot(a)).normalize();
  /* turn the hand at the wrist so its fingers point along f and its palm faces n (both world directions, f square to n) */
  const handTurn = (f, n) => {   /* the world turn that takes the hand from how it is now to fingers along f, palm toward n */
    body.updateMatrixWorld(true); const f0 = wpos(mid).sub(wpos(hand)).normalize(), n0 = palmNormal(body, 'Left'); if (!n0) return null;
    const a0 = ortho(n0, f0), m0 = new THREE.Matrix4().makeBasis(f0, a0, new THREE.Vector3().crossVectors(f0, a0)), m1 = new THREE.Matrix4().makeBasis(f, n, new THREE.Vector3().crossVectors(f, n));
    return new THREE.Quaternion().setFromRotationMatrix(m1.multiply(m0.transpose()));
  };
  const turnHand = (f, n) => {
    if (!hand || !mid || !fore) return;
    /* the roll about the forearm's length is made by the forearm (sleeve, cuff and hand turn together: turning only the hand bone pushed the shirt cuff through
       the coat sleeve), and only the bend that is left by the wrist */
    let r = handTurn(f, n); if (!r) return;
    const a = wpos(hand).sub(wpos(fore)).normalize(), d = a.x * r.x + a.y * r.y + a.z * r.z, ang = 2 * Math.atan2(d, r.w);   /* the twist part of r about a (swing-twist) */
    turnWorld(fore, a, Math.max(-1.3, Math.min(1.3, ang > Math.PI ? ang - 2 * Math.PI : ang)));
    r = handTurn(f, n); if (!r) return; const pq = wquat(hand.parent);
    hand.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); body.updateMatrixWorld(true);
    untwistWrist(body, 'Left');   /* what twist the hand still has goes to the forearm, or the wrist thins (the check: musketCheck) */
  };
  if (stick && mid && fore) {
    /* a stick: low in the hand, the wrist straight (owner, 14 December 2026: "looks thin here for the wrist", then "If the stick was a bit lower, the wrist could
       have been more relaxed"). The first hold hung the arm almost straight and still sent the stick up to the shoulder, so the stick ran nearly along the forearm
       and the hand was cocked up hard to meet it, and the wrist's skin pulled thin. Now the upper arm hangs and the elbow bends, so the forearm comes forward a
       little below level and the fist sits in front of the hip; the hand carries on the forearm's line, palm to the body, thumb up; the fist closes to the ring
       fitted for the shaft (engine/oarhands.js fistClose, as the oars are held); and the stick runs through the middle of the fist along its knuckles, the natural
       line across a closed hand, the hand tipped toward the shoulder by a small sideways bend of the wrist. The wrist is never twisted or cocked up to the stick. */
    const r = K.breechR + 0.002, idx = bone(body, 'LeftHandIndex1'), pky = bone(body, 'LeftHandPinky1'), el = bone(body, 'LeftForeArm');
    const up = wpos(bone(body, 'LeftArm')).distanceTo(wpos(el)), lo = wpos(el).distanceTo(wpos(hand)), dip = 0.08;
    const fd = bodyFwd.clone().multiplyScalar(Math.cos(dip)).addScaledVector(inward, 1.1).addScaledVector(bodyUp, -Math.sin(dip)).normalize();   /* the forearm forward and out to the side (the rifle clips turn the shoulders, so straight forward put the stick up in front of the face), a little down */
    const W = sL.clone().addScaledVector(bodyUp, -0.96 * up).addScaledVector(inward, 0.05).addScaledVector(bodyFwd, -0.03).addScaledVector(fd, lo);   /* the wrist, the elbow at the side */
    const elbowPole = bodyUp.clone().negate().addScaledVector(bodyFwd, -0.4).addScaledVector(inward, 0.25).normalize();   /* the elbow down, a little back and out */
    for (let k = 0; k < 2; k++) reach(body, 'Left', W, elbowPole);
    const a = wpos(hand).sub(wpos(fore)).normalize(); turnHand(a, ortho(inward.clone().negate(), a));   /* the wrist straight, the palm to the body, and the roll in the forearm, not the wrist */
    const knuckles = () => { const U = wpos(idx).sub(wpos(pky)).normalize(); return U.dot(bodyUp) < 0 ? U.negate() : U; };
    if (idx && pky) {   /* the hand tipped a little in its own plane toward the shoulder (at most 17 degrees: a sideways bend of the wrist, not a twist) */
      const n = palmNormal(body, 'Left'), U = knuckles(), S = contact.clone().sub(wpos(mid)).normalize();
      if (n) { const flat = (v) => v.clone().addScaledVector(n, -v.dot(n)).normalize(), u = flat(U), t = flat(S); let g = u.angleTo(t); if (new THREE.Vector3().crossVectors(u, t).dot(n) < 0) g = -g; turnWorld(hand, n, Math.max(-0.3, Math.min(0.3, g))); }
    }
    const c = fistClose(body, 'Left', r) || wpos(mid), U = idx && pky ? knuckles() : bodyUp.clone();
    const toSh = contact.clone().sub(c).normalize(), lean = U.angleTo(toSh), most = 0.04;   /* the stick along the knuckles: tipped off them, its ends go into the first and little fingers */
    const dir = lean <= most ? toSh : U.clone().applyAxisAngle(new THREE.Vector3().crossVectors(U, toSh).normalize(), most);
    const hold = new THREE.Vector3(0, 0, K.butt + 0.075);   /* the middle finger 7.5 cm above the end, so the whole fist is on the shaft */
    placeAt(m, hold, c, dir, new THREE.Vector3().crossVectors(dir, inward).normalize());
    w.at = { R: null, L: hold };
    if (RIFLE_ARMS.test(clipOf(body))) hangRight(body, F);
    return;
  }
  let dir = contact.clone().sub(T).normalize(), P = T.clone(), hold;
  for (let k = 0; k < 3; k++) {
    reach(body, 'Left', T.clone().sub(palm(body, 'Left', V()).sub(wpos(bone(body, 'LeftHand')))), pole);
    if (stick) { const n = ortho(inward.clone().negate(), dir); turnHand(ortho(bodyFwd, dir).addScaledVector(dir, -0.15).normalize(), n); }   /* fingers forward (a little down), the palm toward the body, so the left thumb is on top */
    else turnHand(ortho(bodyFwd, dir), dir.clone());   /* the palm up under the butt plate, the fingers forward */
    const n = palmNormal(body, 'Left') || inward.clone();
    const fh = mid ? wpos(mid).sub(wpos(hand)).normalize() : bodyFwd;
    P = stick && mid ? wpos(mid).addScaledVector(n, 0.024).addScaledVector(fh, -0.01) : palm(body, 'Left', V()).addScaledVector(n, 0.03);   /* a stick lies in the hollow of the fist, over the palm by the knuckles, where the closed fingers wrap round it; a butt plate rests on the palm */
    dir = contact.clone().sub(P).normalize();
  }
  const gunUp = new THREE.Vector3().crossVectors(dir, inward).normalize();   /* +y of the gun = dir x (-x of the gun = inward): the comb and the barrel forward */
  hold = stick ? new THREE.Vector3(0, 0, K.butt + 0.075) : new THREE.Vector3(0, K.heel - 0.05, K.butt - 0.004);   /* a stick: the middle finger 7.5 cm above its end, so the whole fist closes round the shaft (at 3.5 cm the ring finger curled over the end into the wood: sheet, 14 December 2026); a butt: the palm's middle 5 cm behind its front edge, so the fingers reach round it */
  placeAt(m, hold, P, dir, gunUp);
  w.at = { R: null, L: hold };
  if (RIFLE_ARMS.test(clipOf(body))) hangRight(body, F);
}
export function disarmMusket(body) {
  const w = body.userData.musket; if (!w) return;
  if (w.mesh.parent) w.mesh.parent.remove(w.mesh); setHands(body, w, 'R', null); setHands(body, w, 'L', null);
  body.userData.grips = (body.userData.grips || []).filter((g) => !g.musket); delete body.userData.musket;
}
/* how well the hands meet the musket, in cm: each hand that holds it, against the place on the gun it should hold (?test=held) */
export function musketHeld(body) {
  const w = body.userData.musket, mode = modeOf(body), out = { mode, right: 0, left: 0 }; if (!w) return out;
  firingTick(body); w.mesh.updateMatrixWorld(true); const at = w.at || {};
  /* a palm rests on the wood's face, not at its middle: up to 6.5 cm across the stock (and 4 cm under the fore-end for the left hand when aiming) is the grip, not a miss */
  const inv = w.mesh.matrixWorld.clone().invert(), miss = (p, g, side) => { const d = p.applyMatrix4(inv).sub(g), ey = mode === 'hands' && side === 'L' ? Math.max(0, Math.abs(d.y) - 0.04) : d.y, ex = Math.max(0, Math.abs(d.x) - 0.065); return Math.hypot(ex, ey, d.z) * (body.getWorldScale(V()).x || 1) * 100; };
  if (at.R) out.right = miss(palm(body, 'Right', V()), at.R, 'R');
  if (at.L) out.left = miss(palm(body, 'Left', V()), at.L, 'L');
  return out;
}

/* Does the musket go through the person carrying it? Points along the gun (butt plate to muzzle, a 3 cm stock) are tested against the same body
   segments engine/audit.js auditHeld uses (torso, chest, thighs, shins), and the head and face (the first carry swung the muzzle across the face
   in Run); a point within a segment's radius is inside the body. The stretch within 14 cm of a holding palm is skipped, because the hands and forearms
   are meant to be there. Returns lines like "butt plate in the torso: 6 cm".
   (owner rule 15, 9 December 2026: the butt of the carried musket showed through the back of the coat in every walking and running clip.) */
export function musketThrough(body) {
  const w = body.userData.musket; if (!w) return [];
  firingTick(body); w.mesh.updateMatrixWorld(true); body.updateMatrixWorld(true);
  const sc = body.getWorldScale(V()).x || 1, P = (n) => { const b = bone(body, n); return b ? b.getWorldPosition(new THREE.Vector3()) : null; };
  const seg = (a, b, r, name) => { const A = P(a), B = P(b); return A && B ? { A, B, r: r * sc, name } : null; };
  const mode = modeOf(body), hands = mode === 'hands', H = P('Head'), N = P('Neck');
  const segs = [seg('Hips', 'Spine2', 0.2, 'torso'), seg('Spine2', 'Neck', 0.18, 'chest'), seg('LeftUpLeg', 'LeftLeg', 0.11, 'left thigh'), seg('RightUpLeg', 'RightLeg', 0.11, 'right thigh'), seg('LeftLeg', 'LeftFoot', 0.08, 'left shin'), seg('RightLeg', 'RightFoot', 0.08, 'right shin')].filter(Boolean);
  if (!hands && H && N) { const top = H.clone().add(H.clone().sub(N).normalize().multiplyScalar(0.16 * sc)); segs.push({ A: N, B: top, r: 0.1 * sc, name: 'head' }); }   /* firing, the cheek is down to the stock on purpose */
  let wide = false; body.traverse((o) => { if (o.isMesh && o.visible && /^(CoatSkirt|Skirt|SkirtSeat|JacketSkirt|Apron)/.test(o.name)) wide = true; });   /* a coat skirt stands well out from the legs, as in auditHeld */
  if (wide) { const Hp = P('Hips'), LK = P('LeftLeg'), RK = P('RightLeg'); if (Hp && LK && RK) segs.push({ A: Hp, B: LK.clone().add(RK).multiplyScalar(0.5), r: 0.27 * sc, name: 'coat skirt' }); }
  const dist = (p, A, B) => { const ab = B.clone().sub(A), t = Math.max(0, Math.min(1, p.clone().sub(A).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(A.clone().addScaledVector(ab, t)); };
  const at = w.at || {}, near = []; if (at.R) near.push(palm(body, 'Right', V())); if (at.L) near.push(palm(body, 'Left', V()));
  const K = w.K, out = new Map();
  for (let z = K.butt; z <= K.muzzle; z += 0.04) {
    const p = new THREE.Vector3(0, z < 0.1 || K.stick ? 0 : BY, z).applyMatrix4(w.mesh.matrixWorld); if (near.some((q) => p.distanceTo(q) < 0.14 * sc) || (hands && z < K.butt + 0.16)) continue;   /* shouldered: the butt is in the shoulder pocket on purpose */
    for (const s of segs) { const d = s.r + 0.03 * sc - dist(p, s.A, s.B); if (d > 0.01 * sc) { const k = (z < K.butt + 0.16 ? 'butt plate' : z < 0.3 ? 'stock' : z > K.muzzle - 0.2 ? 'muzzle' : 'barrel') + ' in the ' + s.name; out.set(k, Math.max(out.get(k) || 0, d)); } }
  }
  const lines = [...out].map(([k, d]) => `${k}: ${(d * 100).toFixed(0)} cm`), h = musketHeld(body);
  for (const [side, on] of [['left', at.L], ['right', at.R]]) {   /* a holding hand: do its finger joints sit inside the 3.6 cm of the stock? (the closed fist wraps round the wood, it does not pass through it; owner, 9 December 2026: "bad grip") */
    if (!on) continue; const inv = w.mesh.matrixWorld.clone().invert(); let worst = 0, n = 0;
    for (const nm of ['Hand', 'HandIndex1', 'HandIndex2', 'HandMiddle1', 'HandMiddle2', 'HandRing1', 'HandRing2', 'HandPinky1', 'HandPinky2', 'HandThumb2']) {
      const b = bone(body, (side === 'left' ? 'Left' : 'Right') + nm); if (!b) continue;
      const q = b.getWorldPosition(V()).applyMatrix4(inv), d = (K.stick ? stickR(K, q.z) - Math.hypot(q.x, q.y) : 0.018 - Math.abs(q.x)) * sc;   /* depth inside the stock's face (a stick: inside its round surface), m */
      if (d > (nm === 'HandThumb2' ? 0.011 : 0.004) && inOutline(geometry(w.kind).prof, q.z, q.y))   /* a thumb pressed on the wood is half in it by its own thickness: 1.1 cm of its centre is the limit */ { n++; worst = Math.max(worst, d); if (globalThis.__HANDDBG) lines.push('  ' + nm + ' x' + (q.x * 100).toFixed(1) + ' y' + (q.y * 100).toFixed(1) + ' z' + (q.z * 100).toFixed(1)); }
    }
    if (n) lines.push(`${side} hand passes through the stock: ${n} finger joints, ${(worst * 100).toFixed(1)} cm deep`);
  }
  if (h.right > 4) lines.push(`right hand is ${h.right.toFixed(0)} cm off its grip`);
  if (h.left > 6) lines.push(`left hand is ${h.left.toFixed(0)} cm off its grip`);
  return lines;
}

/* musketCheck(body, ctl, kinds, after): the held test's sweep (?test=held, every game that arms people). For each kind the body carries it is armed,
   each clip a carrier plays is posed at thirty moments (twelve missed a finger in the stick at 0.4 of RifleIdle), each wrist is measured against the body standing at ease (engine/wrist-squeeze.js; more than 8 per cent thinner is a fault), after() (the game's gripTick) puts the hands back, and musketThrough lists what goes wrong.
   Returns lines like "enfield musket barrel in the chest: 3 cm (in RifleWalk)", and one line for a clip that is not loaded. The body is disarmed after. */
export function musketCheck(body, ctl, kinds, after, clips = ['RifleIdle', 'RifleWalk', 'FireStand', 'Run', 'Talk1', 'IdleM']) {
  deriveFiringClips(); const lines = [];
  /* each wrist against the same body standing at ease, unarmed (a hold that twists the hand thins it: owner, 14 December 2026) */
  const base = {}; if (CL.IdleM || CL.Idle) { disarmMusket(body); ctl.snap(CL.IdleM ? 'IdleM' : 'Idle'); ctl.cur.time = 0; ctl.mx.update(0); if (after) after(body); for (const sd of ['Left', 'Right']) base[sd] = wristSqueeze(body, sd); }
  for (const kind of kinds) {
    disarmMusket(body); armMusket(body, { kind });
    for (const clip of clips) {
      if (kind === 'stick' && FIRE_CLIPS.test(clip)) continue;   /* a stick is never fired */
      if (!CL[clip]) { lines.push('musket clip ' + clip + ' is not loaded, so it was not checked'); continue; }
      const own = [];   /* a clip made for everyone (a run, a talk) may bend the wrist by itself: the hold is judged against that, at the same moment, unarmed */
      if (!RIFLE_ARMS.test(clip) && !FIRE_CLIPS.test(clip)) { disarmMusket(body); ctl.snap(clip); for (let k = 0; k < 30; k++) { ctl.cur.time = (ctl.cur.getClip().duration * k) / 30; ctl.mx.update(0); if (after) after(body); own.push(['Left', 'Right'].map((sd) => wristSqueeze(body, sd))); } armMusket(body, { kind }); }
      ctl.snap(clip); const found = new Set();
      for (let k = 0; k < 30; k++) { ctl.cur.time = (ctl.cur.getClip().duration * k) / 30; ctl.mx.update(0); if (after) after(body); for (const l of musketThrough(body)) found.add(l);
        ['Left', 'Right'].forEach((sd, i) => { const x = wristSqueeze(body, sd), ref = Math.min(base[sd] || 1, own[k] && own[k][i] != null ? own[k][i] + 0.02 : 9); if (x != null && base[sd] && x < ref * 0.92) found.add(sd.toLowerCase() + ' wrist squeezed thin: ' + Math.round((1 - x / base[sd]) * 100) + ' per cent thinner than at ease'); }); }
      lines.push(...[...found].map((l) => kind + ' musket ' + l + ' (in ' + clip + ')'));
    }
  }
  disarmMusket(body);
  return lines;
}
