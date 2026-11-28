/* engine/carryload.js: a load carried by a background worker is put down and taken up with the body (owner, 28 November 2026: "when carrying we need to
   ensure hands position properly, and if they are dropping off they are placed down at the end of a clip so it looks realistic").

   Before this, engine/ambient.js hid the load at the bottom of the bend: in Kendal a basket tipped forward on a bending head, vanished, and nothing was left
   on the ground. Now the load moves with the bend, and both hands hold it (engine/grip.js handsOn, run after the mixer):
     put down   both hands take the load off the head (or from in front), it stays upright and comes forward, held about half a metre in front of the face
                so it clears the head and body, and is set on its spot on the ground by the lowest point of the bend. It STAYS there (a pile of six, the
                oldest spot reused); the hands let go as the carrier straightens.
     take up    a load waits on the ground ahead; the hands come to it at the bottom of the bend, it rises in front of the face and goes up onto the head
                (or into the carrying place), ending exactly where the game first put it.
   One object shows the load in every frame: a copy takes over on the ground in the very place the load reached.

   A game builds one rig per carrier after it has parented the load to the body (hold(), grip()), and gives the hooks to the person's life spec:

     const rig = carryLoad({ obj: load, make: () => hamper(0x9a7a48) });
     spec.life.show = rig.show; spec.life.put = rig.put; spec.life.hand = rig.hand;

   obj     the carried load, as the game parented it (its local position, rotation and scale are kept and restored exactly)
   make    returns a new copy of the load for the ground, built the same way as obj (same origin, same wrapper)
   pose    optional (item, yaw, k): how a copy lies on the ground; default upright, turned by yaw
   lift    how high above the ground a copy's origin sits (default 0: the origin is the base)
   front   how far in front of the face the load is held on the way down and up (default 0.5 m)
   engine/ambient.js calls rig.hand.start / step / land / end during the bend (spec.hand), and rig.show / rig.put where a person has no bend clip.
   tests/carryload.mjs checks it. */
import * as THREE from 'three';
import { handsOn, armBones } from './grip.js';

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _a = new THREE.Vector3(), _f = new THREE.Vector3(), _t = new THREE.Vector3(), _hd = new THREE.Vector3();
const _cp = new THREE.Vector3(), _cs = new THREE.Vector3(), _cq = new THREE.Quaternion(), _gp = new THREE.Vector3(), _gs = new THREE.Vector3(), _gq = new THREE.Quaternion(), _q = new THREE.Quaternion();

/* when, through a bend clip (0 to 1), the hands are lowest: read once per clip by posing the body at 41 moments and putting it back. The engine's own bend
   point is the hips' lowest, which in PickUp comes late, as the knees bend to rise again: the basket was held out at waist height for four seconds and set
   down as he straightened (Kendal, 28 November 2026). Null when the body has no hands or the clip no tracks. */
const _low = new WeakMap();
export function handsLowAt(m, clip) {
  if (!clip || !clip.tracks) return null; if (_low.has(clip)) return _low.get(clip);
  const L = m.getObjectByName('mixamorigLeftHand'), R = m.getObjectByName('mixamorigRightHand'); if (!L || !R) return null;
  const tr = clip.tracks.map((t) => { const [bn, prop] = t.name.split('.'); const bone = m.getObjectByName(bn); return bone && (prop === 'quaternion' || prop === 'position') ? { bone, prop, it: t.createInterpolant() } : null; }).filter(Boolean);
  if (!tr.length) { _low.set(clip, null); return null; }
  const saved = tr.map((x) => x.bone[x.prop].clone()); let best = Infinity, at = null;
  for (let i = 0; i <= 40; i++) { const t = (clip.duration * i) / 40; for (const x of tr) x.bone[x.prop].fromArray(x.it.evaluate(t)); m.updateMatrixWorld(true);
    const y = L.getWorldPosition(_a).y + R.getWorldPosition(_t).y; if (y < best - 1e-4) { best = y; at = i / 40; } }
  tr.forEach((x, i) => x.bone[x.prop].copy(saved[i])); m.updateMatrixWorld(true); if (at !== null && (at < 0.1 || at > 0.85)) at = null;   /* a clip that is lowest at an end is no bend */
  _low.set(clip, at); return at;
}

export function carryLoad({ obj, make, max = 6, ahead = 0.7, spread = 0.3, rows = 0.38, lift = 0, front = 0.5, pose = null }) {
  const rec = { p: obj.position.clone(), q: obj.quaternion.clone(), s: obj.scale.clone() };   /* where the game put it, in the carrier's hands or on the head */
  const slots = {}, pile = [], stock = [];   /* slots: where copies lie, fixed from where the carrier first stood; pile: copies at the put-down end; stock: copies for the pick-up end */
  let cursor = 0, ground = null, putting = false, active = false, landed = false, model = null, low = null, ready = null;   /* low: when the hands are lowest in this bend; ready: the next load, waiting at the pick-up spot */
  const start0 = { p: new THREE.Vector3(), q: new THREE.Quaternion() };   /* the load's place when the bend began */
  const reach = { item: null, w: 0 };   /* what the hands hold now, and how firmly (0 to 1): read by gripTick after the mixer */

  const restore = () => { obj.position.copy(rec.p); obj.quaternion.copy(rec.q); obj.scale.copy(rec.s); obj.updateMatrix(); };
  const show = (n, on) => { active = false; ground = null; reach.w = 0; restore(); obj.visible = !!on; };
  /* the load's carrying place and size now, in world space (_cp, _cq, _cs) */
  function carryPlace() { obj.parent.updateWorldMatrix(true, false); _m.compose(rec.p, rec.q, rec.s); _m2.multiplyMatrices(obj.parent.matrixWorld, _m).decompose(_cp, _cq, _cs); }
  function setWorld(o, pos, quat, scale) {   /* put o at a world position, turn and size, whatever it hangs from */
    o.parent.updateWorldMatrix(true, false); _m.compose(pos, quat, scale); _m2.copy(o.parent.matrixWorld).invert().multiply(_m).decompose(o.position, o.quaternion, o.scale); o.updateMatrix();
  }
  function worldOf(o) { o.updateWorldMatrix(true, false); o.matrixWorld.decompose(_gp, _gq, _gs); }   /* o's world place and turn (_gp, _gq) */
  const baseY = (n) => (n.m.userData.ground !== undefined ? n.m.userData.ground : n.m.position.y);
  /* where the load is held on the way: in front of the face, a little below it, whatever the bend is doing (the head is read each frame) */
  function infront(n, out) {
    const h = n.m.getObjectByName('mixamorigHead'), ry = n.m.rotation.y; _f.set(Math.sin(ry), 0, Math.cos(ry));
    if (h) h.getWorldPosition(_hd); else _hd.set(n.m.position.x, n.m.position.y + 1.5, n.m.position.z);
    return out.copy(_hd).addScaledVector(_f, front).add(_t.set(0, -0.18 * (_cs.x || 1), 0));
  }
  /* a copy on the ground in slot `key`: straight ahead for the first load, then beside it, then a row further on (the hands reach the first three).
     Its spot is fixed the first time the carrier stands there. */
  function copyAt(n, k, key, reuse) {
    const host = n.m.parent, ry = n.m.rotation.y; let sl = slots[key];
    if (!sl) { const fx = Math.sin(ry), fz = Math.cos(ry), side = [0, 1, -1][k % 3] * spread, back = Math.floor(k / 3) * rows;
      sl = slots[key] = { x: n.x + fx * (ahead + back) + fz * side, z: n.z + fz * (ahead + back) - fx * side, y: baseY(n) + lift, yaw: ry + k * 0.4 }; }
    let g = reuse; if (!g) { g = make(); g.userData.noBatch = true; carryPlace(); g.userData.size = _cs.x; }
    if (g.parent !== host) host.add(g);
    g.scale.setScalar(g.userData.size); g.rotation.set(0, sl.yaw, 0); if (pose) pose(g, sl.yaw, k); g.position.set(sl.x, sl.y, sl.z); g.updateMatrix(); return g;
  }
  const spot = () => (pile.length < max ? pile.length : cursor++ % max);   /* the next place on the pile; the oldest when it is full */
  function putNow(n) { if (!n.m || !n.m.parent || !obj.parent) return null; const k = spot(), g = copyAt(n, k, 'pile' + k, pile[k]); g.visible = true; pile[k] = g; return g; }
  function hookHands(m) {   /* once per body: gripTick calls this after the mixer, so the arms reach the load in the pose that is drawn */
    if (model === m) return; model = m; (m.userData.grips = m.userData.grips || []).push({ reach: (mm) => handsOn(mm, reach.item, reach.w), bones: armBones(m) });
  }

  const hand = {
    /* the bend begins: putting down (carrying nothing afterwards) or taking up */
    start(n, carryingAfter) {
      if (!n.m || !n.m.parent || !obj.parent) { active = false; return; }
      active = true; landed = false; putting = !carryingAfter; hookHands(n.m); carryPlace(); start0.p.copy(_cp); start0.q.copy(_cq);
      const c = n.m.userData.anim, cl = c && c.cur && c.cur.getClip && c.cur.getClip(); low = handsLowAt(n.m, cl);
      if (putting) { const k = spot(), fresh = !pile[k]; ground = copyAt(n, k, 'pile' + k, pile[k]); if (fresh) ground.visible = false; pile[k] = ground; obj.visible = true; reach.item = obj; }
      else { const waiting = ready; ready = null; ground = waiting || copyAt(n, 0, 'stock', stock.pop()); ground.userData.grown = !!waiting; ground.visible = true; obj.visible = false; reach.item = ground; }
      reach.w = 0;
    },
    /* during the bend: p of the clip gone (0 to about 0.95), pb where the body is lowest (0 to 1) */
    step(n, p, pb) {
      if (!active || !ground) return; const mid = low !== null ? low : pb > 0.05 ? pb : 0.5;
      if (!landed && low !== null && p >= low) settle(n);   /* the hands are lowest now: set it down, or take it up */
      n.m.updateMatrixWorld(true); carryPlace(); worldOf(ground);
      if (putting) {
        if (landed) { reach.item = ground; reach.w = 1 - ease((p - mid) / 0.1); return; }   /* down: the hands let go as they straighten */
        const s = clamp01(p / mid); infront(n, _a);
        _a.lerp(start0.p, 1 - ease(s / 0.2)).lerp(_gp, ease((s - 0.55) / 0.45));   /* off the head and forward before the head comes down (it brushed the hat brim when slower), held in front, then down onto its spot */
        _q.copy(start0.q).slerp(_gq, ease(s / 0.2)); setWorld(obj, _a, _q, _cs); reach.item = obj; reach.w = ease(s / 0.15);
      } else if (!landed) {   /* bending down: the load waits on the ground and grows in; the hands come to it */
        if (!ground.userData.grown) { ground.scale.setScalar(ground.userData.size * (0.4 + 0.6 * ease(p / (0.6 * mid)))); ground.updateMatrix(); }   /* only the very first time: after that the next load is already waiting */
        reach.item = ground; reach.w = ease((p - (mid - 0.15)) / 0.15);
      } else {   /* rising: from the ground, up in front of the face, onto the head */
        const s = clamp01((p - mid) / (Math.min(0.85, mid + 0.3) - mid)); infront(n, _a);   /* onto the head as they come upright (held out at head height for four seconds when it waited for the clip's end); the hands keep it there, then let go */
        _a.lerp(_gp, 1 - ease(s / 0.45)).lerp(_cp, ease((s - 0.65) / 0.35)); _q.copy(_gq).slerp(_cq, ease((s - 0.6) / 0.4)); setWorld(obj, _a, _q, _cs);
        reach.item = obj; reach.w = 1 - ease((p - 0.85) / 0.1);
      }
    },
    land(n, carryingAfter) { if (low === null) settle(n); },   /* the engine's lowest point (the hips'); the rig keeps its own (the hands') when it has one */
    /* the bend is over: a load taken up is back exactly where the game first held it; a load put down is on the ground, and the next one waits at the other end */
    end(n) { if (!active) return; if (!landed) settle(n); active = false; reach.w = 0; reach.item = null; restore(); obj.visible = !putting;
      if (putting && slots.stock) { ready = copyAt(n, 0, 'stock', stock.pop()); ready.userData.grown = true; ready.visible = true; }   /* full size, where they will take it up */
      ground = null; },
  };
  /* the lowest point: put down, the copy takes over in the very place the load reached; taken up, the load leaves the ground and rises */
  function settle(n) {
      if (!active || !ground || landed) return; landed = true;
      if (putting) { worldOf(ground); carryPlace(); setWorld(obj, _gp, _gq, _cs); ground.visible = true; obj.visible = false; restore(); reach.item = ground; return; }
      ground.scale.setScalar(ground.userData.size); ground.updateMatrix(); worldOf(ground); carryPlace(); _a.copy(_gp); _q.copy(_gq); setWorld(obj, _a, _q, _cs);
      ground.visible = false; stock.push(ground); obj.visible = true; reach.item = obj;
  }
  return { show, put: putNow, hand, pile: () => pile.slice(), reach: () => ({ ...reach }) };
}
