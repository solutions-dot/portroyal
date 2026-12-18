/* engine/oarhands.js: hands that hold an oar or a paddle through every stroke, and a body that leans into it, for every game (owner, 30 November 2026:
   The Shark Papers' oarsmen and Xaymaca's paddlers "dont grip and move with both arms for the oars"; there is no rowing or paddling clip, so the stroke
   is made here, on top of a seated or kneeling clip).

     pull(model, points, { lean })   after the mixer, every frame:
       lean    radians the trunk bends forward (+) or back (-) this frame, spread over the spine (a rower reaches forward for the catch, then lies back as he pulls)
       points  world positions the hands may hold (an oarsman: his two oars' grips; a paddler: the top of the shaft and a point lower down); each hand takes
               the nearest one, so the same call serves a right- or left-sided paddler
   strokeLean(phase, k)   the lean for a stroke phase in radians (forward at the catch, back at the finish), k its size */
import * as THREE from 'three';
import { reachTo, palmNormal, relaxHand } from './grip.js';

export const strokeLean = (phase, k = 0.32) => k * Math.cos(phase);
const SPINE = ['mixamorigSpine', 'mixamorigSpine1', 'mixamorigSpine2'];
export function pull(model, points, { lean = 0, twist = 0, tilt = 0, dirs = null } = {}) {   /* dirs: the shaft's direction at each point (an oar's handle): the hand closes round it (fistOn) */
  if (!model) return;
  /* lean on top of the clip. A clip that does not move the spine (a seated idle) leaves it as we left it last frame, so the last lean is taken off first,
     or it builds up frame by frame until the rower folds over his knees (seen in the gig, 30 November 2026).
     twist: radians the trunk turns about the spine (+ toward the body's left), tilt: radians it bends to the side (+ toward the left), both spread over the
     spine as the lean is: a paddler winds the trunk to bring the top shoulder forward for the catch and leans a little out over the side he paddles on */
  for (const n of SPINE) { const b = model.getObjectByName(n); if (!b) continue; const u = b.userData;
    if (u.leanQ && b.quaternion.angleTo(u.leanQ) < 1e-5) { if (u.leanDQ) b.quaternion.multiply(u.leanDQ.clone().invert()); else b.rotateX(-(u.leanD || 0)); }
    const k = 1 / SPINE.length, dq = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean * k, twist * k, -tilt * k, 'YXZ'));
    b.quaternion.multiply(dq); u.leanDQ = dq; u.leanD = 0; (u.leanQ || (u.leanQ = b.quaternion.clone())).copy(b.quaternion); }
  model.updateMatrixWorld(true);
  const used = new Set();
  for (const side of ['Left', 'Right']) {
    const hand = model.getObjectByName('mixamorig' + side + 'Hand'); if (!hand) continue;
    const h = hand.getWorldPosition(hand.position.clone()); let best = null, bd = 1e9;
    for (const p of points) { if (!p || used.has(p)) continue; const d = p.distanceTo(h); if (d < bd) { bd = d; best = p; } }
    if (best) { used.add(best); const d = dirs && dirs[points.indexOf(best)]; if (d) fistOn(model, side, best, d); else reachTo(model, side, best); model.updateMatrixWorld(true); }
  }
}

/* holdShaft(model, top, dir, { want, bend }): both hands on a paddle or pole, for every game. top: the world point of the grip; dir: the unit direction
   down the shaft (the game keeps the shaft clear of its boat). The hand nearer the grip takes the grip; the other goes round the shaft `want` metres
   further down (0.45: a forearm and a hand), or the nearest point on it, between 0.2 and 0.85 m down, that the arm can reach. When none is in reach from
   where the clip holds the shoulder, the paddler leans the trunk toward the paddle (up to `bend` radians, over the spine), as a paddler leans out over
   the side, until the hand closes on the shaft. Returns the gap left in metres (0 when both hands hold it; owner, 30 November 2026: "I dont want to
   accept any issues on this"). move: false keeps the paddle where the game put it (a shaft set to clear a boat's side). Call after the mixer, every frame. */
const _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Vector3(), _hh = new THREE.Vector3(), _q = new THREE.Vector3(), _b = new THREE.Vector3();
const _m4 = new THREE.Matrix4(), _dq = new THREE.Quaternion();
const BEND = ['mixamorigSpine1', 'mixamorigSpine2'];
function unbend(model) { for (const n of BEND) { const b = model.getObjectByName(n); if (!b) continue; const u = b.userData; if (u.bendQ && b.quaternion.angleTo(u.bendQ) < 1e-5) b.quaternion.premultiply(u.bendD.clone().invert()); u.bendQ = null; } }
function bendToward(model, from, to, angle) {   /* turn the upper body about the spine so `from` (a shoulder) swings toward `to` */
  const sp = model.getObjectByName('mixamorigSpine1'); if (!sp) return; sp.getWorldPosition(_b);
  const ax = new THREE.Vector3().crossVectors(_q.copy(from).sub(_b), _e.copy(to).sub(_b)); if (ax.lengthSq() < 1e-8) return; ax.normalize();
  for (const n of BEND) { const b = model.getObjectByName(n); if (!b) continue; _m4.copy(b.parent.matrixWorld).invert(); const la = ax.clone().transformDirection(_m4);
    const d = _dq.setFromAxisAngle(la, angle / BEND.length).clone(), u = b.userData, same = u.bendQ && b.quaternion.angleTo(u.bendQ) < 1e-5;
    b.quaternion.premultiply(d); u.bendD = same && u.bendD ? d.multiply(u.bendD) : d; u.bendQ = b.quaternion.clone(); b.updateMatrixWorld(true); }   /* bends in one frame add up, and unbend() takes them all off together */
}
export function holdShaft(model, top, dir, { want = 0.45, bend = 0.7, move = true, fist = true } = {}) {
  if (!model) return 1;
  unbend(model); model.updateMatrixWorld(true);
  const hand = (s) => model.getObjectByName('mixamorig' + s + 'Hand');
  if (!hand('Left') || !hand('Right')) { pull(model, [top]); return 1; }
  /* the lower hand is the one on the paddle's side of the body: the shoulder nearer the blade (a paddler on the right side holds the grip with the left hand) */
  const blade = _q.copy(top).addScaledVector(dir, 1.1).clone(), sd = (s) => model.getObjectByName('mixamorig' + s + 'Arm').getWorldPosition(_hh).distanceTo(blade);
  const lower = sd('Left') < sd('Right') ? 'Left' : 'Right', upper = lower === 'Left' ? 'Right' : 'Left';
  const sh = model.getObjectByName('mixamorig' + lower + 'Arm'), el = model.getObjectByName('mixamorig' + lower + 'ForeArm'), hd = hand(lower);
  sh.getWorldPosition(_s); el.getWorldPosition(_e); hd.getWorldPosition(_hh);
  const armLen = _s.distanceTo(_e) + _e.distanceTo(_hh); let reach = armLen * 0.95;   /* a little short of straight: a locked arm looks wrong */
  const pick = () => { sh.getWorldPosition(_s); for (const t of [want, want - 0.08, want + 0.08, want - 0.16, want + 0.16, want + 0.25, want + 0.4, 0.2]) { _p.copy(top).addScaledVector(dir, t); if (_p.distanceTo(_s) <= reach) return true; }
    _p.copy(top).addScaledVector(dir, Math.max(0.2, Math.min(0.85, _q.copy(_s).sub(top).dot(dir)))); return false; };
  /* the top hand first: if the grip is beyond its reach (a grip set high to clear a boat's side), the paddler leans toward it */
  const shU = model.getObjectByName('mixamorig' + upper + 'Arm'), elU = model.getObjectByName('mixamorig' + upper + 'ForeArm'), hdU = hand(upper);
  const reachU = (shU.getWorldPosition(_q).distanceTo(elU.getWorldPosition(_e)) + _e.distanceTo(hdU.getWorldPosition(_hh))) * 0.98;
  let leanedU = 0;
  for (let k = 0; k < 6 && shU.getWorldPosition(_q).distanceTo(top) > reachU && leanedU < bend * 0.6 - 1e-3; k++) {
    const sp = model.getObjectByName('mixamorigSpine1'); sp.getWorldPosition(_b); const armB = _q.distanceTo(_b) || 0.4, gapU = _q.distanceTo(top) - reachU;
    const a = Math.min(bend * 0.6 - leanedU, Math.max(0.03, Math.asin(Math.min(1, (gapU + 0.02) / armB)))); leanedU += a; bendToward(model, _q.clone(), top.clone(), a); model.updateMatrixWorld(true);
  }
  /* lean toward the paddle, a step at a time, until the shoulder is within reach of the shaft (at most `bend` in all) */
  let leaned = leanedU;   /* one lean in all, shared by the two hands (at most `bend`) */ const s0 = (sh.getWorldPosition(new THREE.Vector3()));
  for (let k = 0; k < 6 && !pick() && leaned < bend - 1e-3; k++) {
    const sp = model.getObjectByName('mixamorigSpine1'); sp.getWorldPosition(_b); const arm = _s.distanceTo(_b) || 0.4, gap = _s.distanceTo(_p) - reach;
    const a = Math.min(bend - leaned, Math.max(0.03, Math.asin(Math.min(1, (gap + 0.025) / arm)))); leaned += a; bendToward(model, _s.clone(), _p.clone(), a); model.updateMatrixWorld(true);
  }
  if (!pick()) { reach = armLen * 0.995; }   /* the lower arm of a paddler in the pull is near straight: let it straighten rather than miss */
  const picked = pick();
  /* still a little out of reach at the full lean: the paddle comes the last few centimetres to the hand (the whole paddle, its angle kept, so the top hand
     follows it); `top` is moved in place, so the game draws the paddle from it */
  if (!picked && move) { sh.getWorldPosition(_s); const need = _s.distanceTo(_p) - reach; if (need > 0) { const mv = _q.copy(_s).sub(_p).setLength(Math.min(need + 0.005, 0.25)); top.add(mv); _p.add(mv); } } model.__shaftDbg = { moved: +sh.getWorldPosition(new THREE.Vector3()).distanceTo(s0).toFixed(3), sp1: !!model.getObjectByName('mixamorigSpine1'), sp2: !!model.getObjectByName('mixamorigSpine2'), leaned: +leaned.toFixed(2), picked, reach: +reach.toFixed(2), dist: +_p.distanceTo(_s).toFixed(2) };
  const P = _p.clone();
  for (let k = 0; k < 3; k++) { reachTo(model, upper, top); model.updateMatrixWorld(true); reachTo(model, lower, P); model.updateMatrixWorld(true); }   /* a second pass settles a bent elbow */
  if (fist) { fistOn(model, upper, top, dir); fistOn(model, lower, P, dir); }   /* both hands closed round the shaft */
  model.__shaftGap = hd.getWorldPosition(_hh).distanceTo(P);
  return model.__shaftGap;
}


/* elbowDown(model, side, out): the arm turned about the line from shoulder to hand, so the hand stays where it is and the elbow hangs down and a little
   out from the body, as a paddler's or an oarsman's does (owner, 30 November 2026: "the whole grip and arm is wrong here": a reach kept the clip's elbow,
   cocked up beside the head). out: the world direction away from the body on that side. */
export function elbowDown(model, side, out) {
  const up = model.getObjectByName('mixamorig' + side + 'Arm'), el = model.getObjectByName('mixamorig' + side + 'ForeArm'), hd = model.getObjectByName('mixamorig' + side + 'Hand'); if (!up || !el || !hd) return;
  model.updateMatrixWorld(true);
  const S = up.getWorldPosition(new THREE.Vector3()), E = el.getWorldPosition(new THREE.Vector3()), W = hd.getWorldPosition(new THREE.Vector3()), a = W.clone().sub(S).normalize();
  const e = E.clone().sub(S); e.sub(a.clone().multiplyScalar(e.dot(a))); if (e.lengthSq() < 1e-6) return;
  const want = new THREE.Vector3(0, -1, 0).addScaledVector(out, 0.45); want.sub(a.clone().multiplyScalar(want.dot(a))); if (want.lengthSq() < 1e-6) return;
  e.normalize(); want.normalize(); let ang = Math.acos(Math.max(-1, Math.min(1, e.dot(want)))); if (new THREE.Vector3().crossVectors(e, want).dot(a) < 0) ang = -ang;
  turnW(up, new THREE.Quaternion().setFromAxisAngle(a, ang)); model.updateMatrixWorld(true);
}

/* fistOn(model, side, P, dir): the hand closes round a shaft (owner, 30 November 2026: "ensure the hand grips correctly on it.. and looks correct").
   The hand turns so the shaft runs across the palm, from the index knuckle to the little finger's; the fingers and thumb curl round it; then the arm
   moves the hand so the shaft passes through the middle of the closed fingers, not the wrist. P: a world point on the shaft; dir: the shaft's direction.
   Fingers are curled from the clip's own pose each frame (a finger left curled from the last frame is not curled again). */
const _f1 = new THREE.Vector3(), _f2 = new THREE.Vector3(), _f3 = new THREE.Vector3(), _fq = new THREE.Quaternion(), _fp = new THREE.Quaternion();
const wpos = (b, v = new THREE.Vector3()) => b.getWorldPosition(v);
function turnW(bone, q) { bone.parent.getWorldQuaternion(_fp); const l = _fp.clone().invert().multiply(q).multiply(_fp); bone.quaternion.premultiply(l); bone.updateMatrixWorld(true); }
/* armTo(model, side, T, pole): two-bone arm with the elbow aimed (owner, 30 November 2026: "these hands are also really all twisted"). The wrist goes to T
   (or as near as the arm reaches, never locked straight) and the elbow lies in the plane of shoulder, T and pole, on pole's side: pole is a world direction
   from the shoulder (a paddler's top elbow out to his own side and down; the lower elbow down and back). Each bone turns the least it can, so the clip's
   own twist of the arm is kept. */
export function armTo(model, side, T, pole) {
  const up = model.getObjectByName('mixamorig' + side + 'Arm'), el = model.getObjectByName('mixamorig' + side + 'ForeArm'), hd = model.getObjectByName('mixamorig' + side + 'Hand'); if (!up || !el || !hd) return;
  model.updateMatrixWorld(true);
  const S = up.getWorldPosition(new THREE.Vector3()), E = el.getWorldPosition(new THREE.Vector3()), W = hd.getWorldPosition(new THREE.Vector3());
  const a = S.distanceTo(E), b = E.distanceTo(W), toT = T.clone().sub(S), d = Math.min(a + b - 0.004, Math.max(Math.abs(a - b) + 0.01, toT.length())); toT.normalize();
  const p = pole.clone().sub(toT.clone().multiplyScalar(pole.dot(toT))); if (p.lengthSq() < 1e-8) return reachTo(model, side, T); p.normalize();
  const ca = (a * a + d * d - b * b) / (2 * a * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const E2 = S.clone().addScaledVector(toT, a * ca).addScaledVector(p, a * sa), W2 = S.clone().addScaledVector(toT, d);
  turnW(up, new THREE.Quaternion().setFromUnitVectors(E.clone().sub(S).normalize(), E2.clone().sub(S).normalize())); model.updateMatrixWorld(true);
  const E1 = el.getWorldPosition(new THREE.Vector3()), W1 = hd.getWorldPosition(new THREE.Vector3());
  turnW(el, new THREE.Quaternion().setFromUnitVectors(W1.sub(E1).normalize(), W2.sub(E1).normalize())); model.updateMatrixWorld(true);
}
/* Where a shaft sits in a closed hand (owner, 5 December 2026: "this is not a good grip"). The middle of the fist used to be taken as half way from the middle
   knuckle to the finger's joint: that put the oar through the thumb and the finger (over half of the hand's surface inside the shaft, and from outside the fist
   hung beside or under it). A hand closed round a shaft has the joints of its four fingers on a ring round it, as wide as the shaft and half a finger. So each
   hand is fitted once: the fingers are closed to a few depths, and for each the centre that keeps every finger joint nearest to that ring is found; the depth and
   centre with the smallest misfit win. The centre is a point in the hand's own frame, the same for every pose, kept for the hand and the shaft's radius. */
const FIST_FIT = new WeakMap();
function fitFist(model, side, radius) {
  const B = (n) => model.getObjectByName('mixamorig' + side + n), hand = B('Hand'), idx = B('HandIndex1'), pky = B('HandPinky1'), mid = B('HandMiddle1');
  if (!hand || !idx || !pky || !mid) return null;
  const joints = []; for (const fn of ['Index', 'Middle', 'Ring', 'Pinky']) for (const j of [1, 2, 3, 4]) { const b = B('Hand' + fn + j); if (b) joints.push(b); }
  if (joints.length < 8) return null;
  const loc = (b) => hand.worldToLocal(wpos(b, new THREE.Vector3()));
  const U = loc(idx).sub(loc(pky)).normalize(), e1 = new THREE.Vector3(0, 1, 0); if (Math.abs(U.y) > 0.9) e1.set(1, 0, 0);
  e1.addScaledVector(U, -e1.dot(U)).normalize(); const e2 = new THREE.Vector3().crossVectors(U, e1), want = radius + 0.009;
  let best = null;
  for (const k of [0.8, 0.65, 0.5, 0.4, 0.3, 0.2, 0.1, 0]) {
    relaxHand(model, side, k, { fist: true }); model.updateMatrixWorld(true); const P = []; for (const b of joints) { const v = loc(b); P.push(v.dot(e1), v.dot(e2)); }
    const M = loc(mid), mx = M.dot(e1), my = M.dot(e2);
    for (let a = -0.08; a <= 0.0801; a += 0.002) for (let c = -0.08; c <= 0.0801; c += 0.002) {
      let cost = 0; for (let j = 0; j < P.length; j += 2) { const d = Math.hypot(P[j] - (mx + a), P[j + 1] - (my + c)) - want; cost += d * d; }
      if (!best || cost < best.cost - 1e-9) best = { cost, k, cx: mx + a, cy: my + c, al: M.dot(U) }; } }
  best.local = new THREE.Vector3().addScaledVector(e1, best.cx).addScaledVector(e2, best.cy).addScaledVector(U, best.al);
  return best;
}
export function fistFit(model, side, radius) {
  const hand = model.getObjectByName('mixamorig' + side + 'Hand'); let m = FIST_FIT.get(hand); if (!m) FIST_FIT.set(hand, (m = new Map()));
  if (!m.has(radius)) m.set(radius, fitFist(model, side, radius)); return m.get(radius);
}
/* fistClose(model, side, radius): close the hand to the depth fitted for a shaft of that radius (as fistOn does) and return the middle of the fist, in the world */
export function fistClose(model, side, radius = 0.017, curl = 1) {
  const hand = model.getObjectByName('mixamorig' + side + 'Hand'), fit = hand && fistFit(model, side, radius); if (!fit) return null;
  relaxHand(model, side, curl * fit.k, { fist: true }); model.updateMatrixWorld(true); return hand.localToWorld(fit.local.clone());
}
export function fistOn(model, side, P, dir, { curl = 1, maxTurn = 0.9, pole = null, radius = 0.017, rollMax = 1.3 } = {}) {
  const B = (n) => model.getObjectByName('mixamorig' + side + n), hand = B('Hand'), idx = B('HandIndex1'), mid = B('HandMiddle1'), pky = B('HandPinky1'), tip = B('HandMiddle3');
  if (!hand || !idx || !mid || !pky) return reachTo(model, side, P);
  palmNormal(model, side);   /* the palm's side is read once, here, from the clip's own natural pose, before the arm is moved */
  for (let it = 0; it < 5; it++) {
    if (pole) armTo(model, side, it === 0 ? P : _f3.clone(), pole);   /* the elbow where the game aims it */
    else { reachTo(model, side, it === 0 ? P : _f3.clone()); model.updateMatrixWorld(true);
    { const hips = model.getObjectByName('mixamorigHips'), sh = model.getObjectByName('mixamorig' + side + 'Arm'); if (hips && sh) { const o = sh.getWorldPosition(new THREE.Vector3()).sub(hips.getWorldPosition(new THREE.Vector3())); o.y = 0; if (o.lengthSq() > 1e-6) elbowDown(model, side, o.normalize()); } } }   /* the elbow hangs down and out */
    /* turn the hand: the line of the knuckles along the shaft (whichever way round turns the wrist less) */
    const w = wpos(idx, _f1).sub(wpos(pky, _f2)).normalize(), want = dir.clone().normalize(); if (w.dot(want) < 0) want.negate();
    if (it === 0) { const full = new THREE.Quaternion().setFromUnitVectors(w, want), ang = 2 * Math.acos(Math.min(1, Math.abs(full.w))); turnW(hand, ang > maxTurn ? new THREE.Quaternion().slerp(full, maxTurn / ang) : full); }   /* a wrist turns only so far */
    /* the fingers and thumb round it, made from their rest pose every call with the palm's side kept in the hand's own frame (engine/grip.js relaxHand). This block
       used to find the palm's side from the thumb every frame, so for one hand it flipped from frame to frame and the fingers curled one way, then the other,
       the splayed, twisted hands of the Shark Papers' oarsmen (owner, 3 December 2026: "the hands on the grip are all messed up"). */
    const fit = fistFit(model, side, radius); let gc;
    if (fit) { relaxHand(model, side, curl * fit.k, { fist: true }); model.updateMatrixWorld(true); gc = hand.localToWorld(fit.local.clone()); }   /* the shaft through the best place in this hand's fist */
    else { relaxHand(model, side, curl, { fist: true }); model.updateMatrixWorld(true); gc = tip ? wpos(mid, new THREE.Vector3()).lerp(wpos(tip, new THREE.Vector3()), 0.5) : wpos(mid, new THREE.Vector3()); }
    /* the wrist on the shoulder's side of the shaft (owner, 5 December 2026: nothing held the roll of the hand round the shaft). Seen from along the shaft, the wrist
       may lie at most rollMax (75 degrees) round from the shoulder; beyond that the hand would be hooked under or over the far side, palm turned the wrong way. The hand
       turns about its wrist, which moves the fist off the shaft; the wrist is then moved by the same (below), so the hand has in effect rolled round the shaft, and the
       next pass reaches the arm to it. Measured on the Shark Papers' oarsmen through the stroke and the toss: 12 to 48 degrees in the drive, up to 69 at the finish, where the forearm runs
       nearly along the handle; a hand hooked under the far side is 90 or more. */
    let rolled = false;
    if (it < 4) { const shb = model.getObjectByName('mixamorig' + side + 'Arm');   /* not in the last pass, which only reaches the wrist to where this put it */
      if (shb) { const flat = (v) => v.addScaledVector(want, -v.dot(want)), wv = flat(wpos(hand, new THREE.Vector3()).sub(gc)), sv = flat(wpos(shb, new THREE.Vector3()).sub(gc));
        if (wv.lengthSq() > 1e-6 && sv.lengthSq() > 1e-6) { wv.normalize(); sv.normalize(); let a = Math.acos(Math.max(-1, Math.min(1, wv.dot(sv)))); if (new THREE.Vector3().crossVectors(sv, wv).dot(want) < 0) a = -a;
          if (Math.abs(a) > rollMax) { turnW(hand, new THREE.Quaternion().setFromAxisAngle(want, Math.sign(a) * rollMax - a)); model.updateMatrixWorld(true); if (fit) gc = hand.localToWorld(fit.local.clone()); rolled = true; } } } }
    const off = P.clone().sub(gc); off.sub(want.clone().multiplyScalar(off.dot(want)));   /* only across the shaft: along it the hand may slide */
    if (off.length() < 0.004 && !rolled) break;   /* a pass that rolled the hand is followed by one that reaches the arm to it */
    _f3.copy(wpos(hand, new THREE.Vector3())).add(off);   /* the wrist moves by the same: next pass reaches it there */
  }
  model.updateMatrixWorld(true);
}

/* feetInside(model, toLocal, inside): a seated person's feet brought in to where they fit, for every game's boats (owner, 30 November 2026: nothing through
   anything solid). A dugout narrows toward its bottom; the feet of a paddler sat near its side went out through the hull. toLocal(v) turns a world point into
   the boat's frame and back (toLocal.back); inside(x, y) is the half width the inside of the hull has at that height. Each foot out of that width (with a
   margin) is moved in toward the keel at its own height, and the leg bends to put it there (two-bone reach at the knee). Call after the mixer. */
const _l0 = new THREE.Vector3(), _l1 = new THREE.Vector3(), _l2 = new THREE.Vector3();
function twoBone(up, mid, end, T) {
  up.updateMatrixWorld(true);
  const S = up.getWorldPosition(_l0), E = mid.getWorldPosition(_l1), W = end.getWorldPosition(_l2), a = S.distanceTo(E), b = E.distanceTo(W), c0 = S.distanceTo(W), c1 = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, S.distanceTo(T)));
  const ang = (c) => Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - c * c) / (2 * a * b))));
  const ax = E.clone().sub(S).cross(W.clone().sub(E)); if (ax.lengthSq() > 1e-10) { ax.normalize(); turnW(mid, _fq.setFromAxisAngle(ax, -(ang(c1) - ang(c0)))); }
  const W2 = end.getWorldPosition(new THREE.Vector3()); turnW(up, _fq.setFromUnitVectors(W2.sub(S).normalize(), T.clone().sub(S).normalize()));
}
export function feetInside(model, toLocal, inside, { margin = 0.07 } = {}) {
  if (!model) return 0; model.updateMatrixWorld(true); let worst = 0;
  for (const side of ['Left', 'Right']) {
    const up = model.getObjectByName('mixamorig' + side + 'UpLeg'), mid = model.getObjectByName('mixamorig' + side + 'Leg'), foot = model.getObjectByName('mixamorig' + side + 'Foot'); if (!up || !mid || !foot) continue;
    const toe = model.getObjectByName('mixamorig' + side + 'ToeBase');
    for (let it = 0; it < 3; it++) {
      let need = 0, T = null;
      let lift = 0;
      for (const b of [foot, toe, mid].filter(Boolean)) { const q = toLocal(b.getWorldPosition(new THREE.Vector3())), w = inside(q.x, q.y) - margin;
        if (Math.abs(q.z) > w) { need = Math.max(need, Math.abs(q.z) - Math.max(0.04, w), 0.004);   /* out to the side, or (on the keel line) too low */
          let y = q.y; for (let k = 0; k < 30 && inside(q.x, y) < Math.min(Math.abs(q.z), 0.04) + margin; k++) y += 0.015; lift = Math.max(lift, y - q.y); } }
      if (need < 0.003) break;
      const fq = toLocal(foot.getWorldPosition(new THREE.Vector3())), sz = Math.sign(fq.z) || 1;
      fq.z -= sz * Math.min(Math.abs(fq.z), Math.max(0, need - 0.004) + 0.01); fq.y += lift;
      for (let k = 0; k < 30 && inside(fq.x, fq.y) < Math.abs(fq.z) + margin * 0.7; k++) fq.y += 0.015;   /* below the inside of the bottom (where the hull narrows to its keel): up as well as in */
      T = toLocal.back(fq);
      twoBone(up, mid, foot, T); model.updateMatrixWorld(true); worst = Math.max(worst, need);
    }
  }
  return worst;
}
