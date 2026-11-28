/* engine/carryload.js: a load carried by a background worker is put down and taken up with the body (owner, 28 November 2026: "when carrying we need to
   ensure hands position properly, and if they are dropping off they are placed down at the end of a clip so it looks realistic").

   Before this, engine/ambient.js hid the load at the bottom of the bend, so a basket vanished off a head and a new one appeared from nothing. Now the load
   travels with the bend:
     put down   the load leaves its carrying place (head, hands) and goes between the two hands as they go down, then settles on its spot on the ground and
                STAYS there (a small pile, six at most, the oldest spot reused);
     take up    a load stands on the ground where the hands reach it (it grows in as they bend), then rises between the hands to its carrying place, and sits
                there exactly as the game first put it.
   The load is never switched on or off in mid-air: at every moment one object shows it.

   A game builds one rig per carrier, after it has parented the load to the body (hold(), grip()), and gives the three hooks to the person's life spec:

     const rig = carryLoad({ obj: load, make: () => hamper(0x9a7a48) });
     spec.life.show = rig.show; spec.life.put = rig.put; spec.life.hand = rig.hand;

   obj     the carried load, as the game parented it (its local position, rotation and scale are kept and restored exactly)
   make    returns a new copy of the load for the ground, built the same way as obj (same origin, same wrapper)
   pose    optional (item, yaw, k): how a copy lies on the ground; default upright, turned by yaw
   lift    how high above the ground a copy's origin sits (default 0: the origin is the base)
   held    how high above its origin the hands hold it, in the load's own size (default 0.15)
   engine/ambient.js calls rig.hand.start / step / land / end during the bend (spec.hand), and rig.show / rig.put where a person has no bend clip.
   tests/carryload.mjs checks it. */
import * as THREE from 'three';

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _h = new THREE.Vector3(), _t = new THREE.Vector3();
const _cp = new THREE.Vector3(), _cs = new THREE.Vector3(), _cq = new THREE.Quaternion(), _gp = new THREE.Vector3(), _gs = new THREE.Vector3(), _gq = new THREE.Quaternion(), _q = new THREE.Quaternion();

export function carryLoad({ obj, make, max = 6, ahead = 0.7, spread = 0.3, rows = 0.38, lift = 0, held = 0.15, pose = null }) {
  const rec = { p: obj.position.clone(), q: obj.quaternion.clone(), s: obj.scale.clone() };   /* where the game put it, in the carrier's hands or on the head */
  const slots = {}, pile = [], stock = [];   /* slots: where copies lie, fixed from where the carrier first stood; pile: copies at the put-down end; stock: copies for the pick-up end */
  let cursor = 0, ground = null, putting = false, active = false, landed = false;

  const restore = () => { obj.position.copy(rec.p); obj.quaternion.copy(rec.q); obj.scale.copy(rec.s); obj.updateMatrix(); };
  const show = (n, on) => { active = false; ground = null; restore(); obj.visible = !!on; };
  /* the load's carrying place and size now, in world space (_cp, _cq, _cs) */
  function carryPlace() { obj.parent.updateWorldMatrix(true, false); _m.compose(rec.p, rec.q, rec.s); _m2.multiplyMatrices(obj.parent.matrixWorld, _m).decompose(_cp, _cq, _cs); }
  function setWorld(o, pos, quat, scale) {   /* put o at a world position, turn and size, whatever it hangs from */
    o.parent.updateWorldMatrix(true, false); _m.compose(pos, quat, scale); _m2.copy(o.parent.matrixWorld).invert().multiply(_m).decompose(o.position, o.quaternion, o.scale); o.updateMatrix();
  }
  function worldOf(o) { o.updateWorldMatrix(true, false); o.matrixWorld.decompose(_gp, _gq, _gs); }   /* o's world place and turn (_gp, _gq) */
  const baseY = (n) => (n.m.userData.ground !== undefined ? n.m.userData.ground : n.m.position.y);
  /* the middle of the two hands, world space; false when the body has none (a stand-in) */
  function handsMid(m, out) {
    const l = m.getObjectByName('mixamorigLeftHand'), r = m.getObjectByName('mixamorigRightHand'); if (!l && !r) return false;
    (l || r).getWorldPosition(_a); (r || l).getWorldPosition(_b); out.copy(_a).add(_b).multiplyScalar(0.5); return true;
  }
  /* a copy on the ground in slot `key`: its spot is fixed the first time the carrier stands there, straight ahead of them for the first load, then beside it, then a row further on: the hands can reach the first three */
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

  const hand = {
    /* the bend begins: putting down (carrying nothing afterwards) or taking up */
    start(n, carryingAfter) {
      if (!n.m || !n.m.parent || !obj.parent) { active = false; return; }
      active = true; landed = false; putting = !carryingAfter;
      if (putting) { const k = spot(), fresh = !pile[k]; ground = copyAt(n, k, 'pile' + k, pile[k]); if (fresh) ground.visible = false; pile[k] = ground; obj.visible = true; }
      else { ground = copyAt(n, 0, 'stock', stock.pop()); ground.visible = true; obj.visible = false; }
    },
    /* during the bend: p of the clip gone (0 to about 0.95), pb where the body is lowest (0 to 1) */
    step(n, p, pb) {
      if (!active || !ground || (putting && landed)) return; const m = n.m; m.updateMatrixWorld(true); carryPlace(); worldOf(ground);
      const size = _cs.x || 1, mid = pb > 0.05 ? pb : 0.5;
      if (!handsMid(m, _h)) _h.copy(_cp).y -= 0.5 * size;   /* no hands to follow: lower it straight down */
      _h.y -= held * size;   /* the hands hold it a little above its base */
      if (putting) {
        const s = clamp01(p / mid), e = ease(s); _t.copy(_h).lerp(_gp, ease((s - 0.7) / 0.3));
        _a.copy(_cp).lerp(_t, e); _q.copy(_cq).slerp(_gq, e); setWorld(obj, _a, _q, _cs);
      } else if (!landed) {   /* still bending down: the load waits on the ground and grows in, as the hands come to it */
        const g = ground.userData.size * (0.4 + 0.6 * ease(p / (0.6 * mid))); ground.scale.setScalar(g); ground.updateMatrix();
      } else {   /* rising: from the ground, between the hands, up to its carrying place */
        const s = clamp01((p - mid) / (0.95 - mid)), e = ease(s); _t.copy(_gp).lerp(_h, clamp01(s * 3)); _a.copy(_t).lerp(_cp, e); _q.copy(_gq).slerp(_cq, e); setWorld(obj, _a, _q, _cs);
      }
    },
    /* the lowest point: put down, the copy takes over in the very place the load reached; taken up, the load leaves the ground and rises */
    land(n, carryingAfter) {
      if (!active || !ground) return; landed = true;
      if (putting) { ground.visible = true; obj.visible = false; restore(); return; }
      ground.scale.setScalar(ground.userData.size); ground.updateMatrix(); worldOf(ground); carryPlace(); _a.copy(_gp); _q.copy(_gq); setWorld(obj, _a, _q, _cs);
      ground.visible = false; stock.push(ground); obj.visible = true;
    },
    /* the bend is over: a load taken up is back exactly where the game first held it; a load put down is on the ground */
    end(n) { if (!active) return; active = false; restore(); obj.visible = !putting; ground = null; },
  };
  return { show, put: putNow, hand, pile: () => pile.slice() };
}
