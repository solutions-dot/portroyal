/* engine/oarcheck.js: a paddle or oar that passes through something solid, for every game's checks (owner, 30 November 2026: "are you also ensuring the
   paddle doesnt go through the boat or other solid object too"). Pure geometry on world points; the game hands it what to test.

     paddleClashes({ boat, paddles, bodies })   a list of faults, empty when clean
       boat:    the canoe or boat group, whose userData gives halfIn(x, y), halfOut(x, y) (the inside and outside of its side at height y, in its own
                frame), sheer(x) (the top of the side) and floor
       paddles: [{ id, top, dir, len, holder }]   top: world point of the grip end; dir: unit vector down the shaft; len: to the blade tip; holder: the body
       bodies:  [model]   every person in or by the boat (the holder's own hands and forearms are allowed to touch the shaft; nothing else is)
   A fault: the shaft or blade inside the wood of the side or under the bottom, through a body (torso, head, legs, upper arms), or through another paddle. */
import * as THREE from 'three';

const R = { Hips: 0.13, Spine: 0.13, Spine1: 0.14, Spine2: 0.14, Neck: 0.06, Head: 0.1, LeftArm: 0.05, RightArm: 0.05, LeftForeArm: 0.04, RightForeArm: 0.04, LeftUpLeg: 0.075, RightUpLeg: 0.075, LeftLeg: 0.055, RightLeg: 0.055 };
const NEXT = { Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head', LeftArm: 'LeftForeArm', RightArm: 'RightForeArm', LeftForeArm: 'LeftHand', RightForeArm: 'RightHand', LeftUpLeg: 'LeftLeg', RightUpLeg: 'RightLeg', LeftLeg: 'LeftFoot', RightLeg: 'RightFoot', Head: 'HeadTop_End' };
const segDist = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
function capsules(model, own) {
  const out = []; const w = (n) => { const b = model.getObjectByName('mixamorig' + n); return b ? b.getWorldPosition(new THREE.Vector3()) : null; };
  for (const [n, r] of Object.entries(R)) { if (own && /ForeArm/.test(n)) continue; const a = w(n), b = w(NEXT[n]) || (n === 'Head' && a ? a.clone().add(new THREE.Vector3(0, 0.18, 0)) : null); if (a && b) out.push({ n, a, b, r }); }
  return out;
}
export function paddleClashes({ boat, paddles = [], bodies = [] }) {
  const faults = [], U = boat && boat.userData; if (boat) boat.updateMatrixWorld(true);
  const caps = bodies.map((m) => ({ m, list: null }));
  for (const P of paddles) {
    const pts = [], N = Math.max(24, Math.ceil(P.len / 0.01)); for (let k = 0; k <= N; k++) pts.push(P.top.clone().addScaledVector(P.dir, (P.len * k) / N));   /* every centimetre: a boat's side is only a few centimetres thick */
    /* the boat: inside the wood of its side, or below its bottom inside the hull */
    if (U && U.halfOut && U.sheer) for (const p of pts) { const l = boat.worldToLocal(p.clone()); if (Math.abs(l.x) > (U.L || 99) / 2 || l.y > U.sheer(l.x) + 0.01) continue;
      const az = Math.abs(l.z), hi = U.halfIn(l.x, l.y), ho = U.halfOut(l.x, l.y);
      const plan = U.halfOut(l.x, U.sheer(l.x));   /* the boat's outline from above at this point along her */
      if ((az > hi - 0.01 && az < ho + 0.015) || (az <= hi && l.y < (U.floor || 0) + 0.01) || (hi === 0 && az < ho + 0.015) || (ho === 0 && az < plan)) { faults.push(P.id + ': through the ' + (ho === 0 && az < plan ? 'bottom of' : 'side of') + ' the boat at ' + [l.x, l.y, l.z].map((v) => v.toFixed(2)).join(',')); break; } }
    /* bodies */
    for (const c of caps) { if (!c.m.visible) continue; const own = c.m === P.holder; c.list = c.list || capsules(c.m, false); const list = own ? capsules(c.m, true) : c.list;
      let hit = null, hitAt = null; for (const s of list) { const r0 = own && /^(Left|Right)Arm$/.test(s.n) ? 0.035 : s.r; for (const p of pts) if (segDist(p, s.a, s.b) < r0 + 0.012) { hit = s.n; hitAt = p; break; } if (hit) break; }   /* his own upper arms too (slimmer): the shaft passes beside them, not through */
      if (hit) faults.push(P.id + ': through ' + (own ? 'the paddler\'s own ' : 'another person\'s ') + hit + (P.debug ? ' ' + P.debug(hitAt) : '')); }
  }
  /* paddles through each other */
  for (let i = 0; i < paddles.length; i++) for (let j = i + 1; j < paddles.length; j++) { const A = paddles[i], B = paddles[j], a1 = A.top.clone().addScaledVector(A.dir, A.len), b1 = B.top.clone().addScaledVector(B.dir, B.len);
    let d = 9; for (let k = 0; k <= 20; k++) d = Math.min(d, segDist(A.top.clone().lerp(a1, k / 20), B.top, b1)); if (d < 0.035) faults.push(A.id + ' and ' + B.id + ': paddles through each other'); }
  return faults;
}

/* Oars through a ship, in a camera scene (owner, 5 December 2026: "they are rowing through the side of the boat": the Sparrow's gig came alongside the brig
   with its oars resting out to both sides, and the ones on the ship's side went into her hull). Every rowing boat in the place (a boat group whose
   userData.oars and rowers are set, engine/boats.js rowBoat) is followed through each camera scene (Q.films[id](t, Q), t from `from` to `to`); at each step
   a point inside a solid is a fault: either `inside(worldPoint)` from the game (fast: a ship's outline, a quay wall) or, without it, a line drawn from each oar's pivot
   to points along it that meets any of the `solids` first (any group or mesh drawn from the outside; slow on a merged hull, so use `inside` for a ship). Reports each oar once per scene. Each scene is reset with t = -1 after. Returns lines, empty when clean. */
export function auditOarSolids(Q, { solids = [], inside = null, films = null, from = 0, to = 40, step = 0.5 } = {}) {
  const out = []; if (!solids.length && !inside) return out;
  const boats = []; Q.group.traverse((o) => { if (o.userData && o.userData.rowers && (o.userData.oars || []).length) boats.push(o); });
  if (!boats.length) return out;
  const meshes = [], mine = new Set(); for (const bt of boats) bt.traverse((o) => mine.add(o));   /* a place merges its still scenery (batchStatic), so the hull may no longer be a group of its own: pass the place's group and every solid in it counts, except the boats themselves, the sea, the sky and far scenery, glass and people */
  for (const s of solids) s.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || mine.has(o) || o.userData.water || o.userData.far || o.userData.noShadow) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.transparent || m.side === THREE.BackSide || m.isShaderMaterial || m.isMeshBasicMaterial) return; meshes.push(o); });
  const ray = new THREE.Raycaster(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), hidden = [];
  for (const o of boats) for (let q = o; q && q !== Q.group; q = q.parent) if (!q.visible) { hidden.push(q); q.visible = true; }
  for (const [id, film] of Object.entries(films || Q.films || {})) {
    if (typeof film !== 'function') continue;
    const seen = new Set();
    for (let t = from; t <= to; t += step) {
      film(t, Q); Q.group.updateMatrixWorld(true);
      for (const boat of boats) boat.userData.oars.forEach((m, i) => {
        const key = boat.name + i; if (seen.has(key)) return;
        m.localToWorld(a.set(0, 0, 0));
        const out2 = m.userData.out || 2.4;
        if (inside) { for (let z = -(m.userData.IN || 0); z <= out2; z += 0.05) { m.localToWorld(b.set(0, 0, z)); if (inside(b)) { seen.add(key); out.push(`oars: in the scene "${id}" at ${t} s, an oar of ${boat.name || 'a boat'} (${m.userData.side > 0 ? 'starboard' : 'port'}) is inside a solid at (${b.x.toFixed(1)}, ${b.y.toFixed(1)}, ${b.z.toFixed(1)})`); break; } } return; }
        for (let z = 0.1; z <= out2; z += 0.05) {
          m.localToWorld(b.set(0, 0, z)); d.subVectors(b, a); const L = d.length(); if (L < 1e-3) continue;
          ray.set(a, d.divideScalar(L)); ray.far = L;
          const hit = ray.intersectObjects(meshes, false)[0];
          if (hit) { seen.add(key); out.push(`oars: in the scene "${id}" at ${t} s, an oar of ${boat.name || 'a boat'} (${m.userData.side > 0 ? 'starboard' : 'port'}) goes through ${hit.object.name || 'a solid'} at (${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)})`); break; }
        }
      });
    }
    film(-1, Q);
  }
  for (const q of hidden) q.visible = false;
  return out;
}

/* A rowing boat's oars against the people in it, through a camera scene (engine/boats.js rowBoat; 5 December 2026, with tossOars). Each oar is tested as a shaft
   from its handle to its blade tip against every body (its own rower's hands and forearms excepted) and against the other oars, at each time in `times` of each
   scene in `films` (every scene by default, 0 to 40 s in steps of 1 s). boat: the boat group; holderOf(i): the model of whoever holds oar i (boat.userData.oars[i]); bodies(): every
   model in or by the boat. Returns lines, empty when clean. Each scene is reset with t = -1 after. */
/* Grips (owner, 5 December 2026: "check the grips as well", then "this is not a good grip"): whoever holds an oar has a hand closed round its shaft, and a rower with
   two oars has a different hand on each. Measured on the hand's own surface, not on a bone: the hand's vertices that lie within a finger's width of the shaft (r + 0.02 m),
   along the first 0.9 m from the handle's end (a rower holds the handle; a tossed oar stands held at the height of his lap), must be found on at least 8 of the 12 sides of it. A fist hanging beside or under the shaft, or an open hand, is on 4 or fewer.
   (The first check measured the middle of the fist as engine/oarhands.js had placed it, so a fist sunk into the wrong place of the shaft passed.) */
const HAND_V = new WeakMap(), _gv = new THREE.Vector3(), _gq = new THREE.Vector3();
function handVertices(model, side) {
  let l = HAND_V.get(model); if (!l) HAND_V.set(model, (l = {})); if (l[side]) return l[side];
  const out = []; model.traverse((m) => { if (!m.isSkinnedMesh || !m.getVertexPosition) return; const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, bones = m.skeleton.bones;
    for (let i = 0; i < si.count; i++) { let bi = -1, bw = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } } const nm = bones[bi] && bones[bi].name; if (nm && nm.startsWith('mixamorig' + side + 'Hand') && bw > 0.5) out.push([m, i]); } });
  return (l[side] = out);
}
function sidesOf(model, side, top, dir, r = 0.02) {   /* how many of 12 sides of the shaft the hand is found on */
  const sec = new Array(12).fill(0), e1 = new THREE.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).normalize(), e2 = new THREE.Vector3().crossVectors(dir, e1);
  if (e1.lengthSq() < 0.5) { e1.set(1, 0, 0).addScaledVector(dir, -dir.x).normalize(); e2.crossVectors(dir, e1); }
  for (const [m, i] of handVertices(model, side)) { m.getVertexPosition(i, _gv); _gv.applyMatrix4(m.matrixWorld); _gq.copy(_gv).sub(top); const al = _gq.dot(dir); if (al < 0 || al > 0.9) continue;
    _gq.addScaledVector(dir, -al); const d = _gq.length(); if (d > r + 0.02) continue; sec[Math.min(11, Math.floor((Math.atan2(_gq.dot(e2), _gq.dot(e1)) + Math.PI) / (2 * Math.PI) * 12))] = 1; }
  return sec.reduce((t, v) => t + v, 0);
}
/* The hand's roll round the shaft (engine/oarhands.js fistOn rollMax): seen along the shaft, the wrist more than 85 degrees round from the shoulder is a hand hooked
   under (or over) the far side, palm the wrong way. Only judged where the forearm crosses the shaft at 45 degrees or more: when it runs along it, as at the finish of
   a stroke, the wrist is almost on the shaft's line and its side means nothing. Returns the angle in degrees, or 0. */
function rollOf(model, side, top, dir) {
  const W = model.getObjectByName('mixamorig' + side + 'Hand'), E = model.getObjectByName('mixamorig' + side + 'ForeArm'), S = model.getObjectByName('mixamorig' + side + 'Arm'); if (!W || !E || !S) return 0;
  const w = W.getWorldPosition(new THREE.Vector3()), e = E.getWorldPosition(new THREE.Vector3()), sh = S.getWorldPosition(new THREE.Vector3());
  if (Math.acos(Math.min(1, Math.abs(w.clone().sub(e).normalize().dot(dir)))) < Math.PI / 4) return 0;
  const ax = top.clone().addScaledVector(dir, w.clone().sub(top).dot(dir)), flat = (v) => v.addScaledVector(dir, -v.dot(dir)), a = flat(w.clone().sub(ax)), b = flat(sh.sub(ax));
  if (a.lengthSq() < 1e-6 || b.lengthSq() < 1e-6) return 0;
  const deg = Math.acos(Math.max(-1, Math.min(1, a.normalize().dot(b.normalize())))) * 180 / Math.PI; return deg > 85 ? Math.round(deg) : 0;
}
function gripFaults(paddles, need = 8) {
  const out = [], by = new Map();
  for (const P of paddles) if (P.holder) { (by.get(P.holder) || by.set(P.holder, []).get(P.holder)).push(P); }
  for (const [model, list] of by) {
    model.updateMatrixWorld(true); const taken = new Set();
    for (const P of list) {
      let best = null, bc = -1; for (const side of ['Left', 'Right']) { if (taken.has(side)) continue; const c = sidesOf(model, side, P.top, P.dir); if (c > bc) { bc = c; best = side; } }
      if (best && bc >= need) { taken.add(best); const r = rollOf(model, best, P.top, P.dir); if (r) out.push({ id: P.id, roll: r }); }
      else out.push({ id: P.id, gap: need - Math.max(0, bc), sides: Math.max(0, bc) });
    }
  }
  return out;
}
export function auditOarCrew(Q, { boat, holderOf = () => null, bodies = () => [], films = null, times = null } = {}) {
  const out = []; if (!boat || !(boat.userData.oars || []).length) return out;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), seen = new Set(), worst = new Map(), N = (times || Array.from({ length: 41 }, (_, i) => i)).length;
  for (const [id, film] of Object.entries(films || Q.films || {})) {
    if (typeof film !== 'function') continue;
    for (const t of times || Array.from({ length: 41 }, (_, i) => i)) {
      film(t, Q); Q.group.updateMatrixWorld(true); boat.updateMatrixWorld(true);
      const paddles = boat.userData.oars.map((m, i) => { const IN = m.userData.IN || 0.7; m.localToWorld(a.set(0, 0, -IN)); m.localToWorld(b.set(0, 0, 1)); const top = a.clone(), dir = b.clone().sub(m.localToWorld(new THREE.Vector3())).normalize();
        return { id: `oar ${i} (${m.userData.side > 0 ? 'starboard' : 'port'})`, top, dir, len: IN + (m.userData.out || 2.4), holder: holderOf(i) }; });
      for (const g of gripFaults(paddles)) { if (g.roll) { const k = 'roll' + id + g.id; if (!seen.has(k)) { seen.add(k); out.push(`oars: in the scene "${id}" at ${t} s, ${boat.name || 'a boat'}: ${g.id} is held with the hand turned under it (the wrist ${g.roll} degrees round from the shoulder, seen along the shaft)`); } continue; } const k = id + g.id, w = worst.get(k) || { id, oar: g.id, n: 0, gap: 0, sides: 12, t }; w.n++; if (g.gap > w.gap) { w.gap = g.gap; w.sides = g.sides; w.t = t; } worst.set(k, w); }
      for (const f of paddleClashes({ paddles, bodies: bodies().filter((m) => m && m.visible) })) { const k = id + f.replace(/ at .*/, ''); if (seen.has(k)) continue; seen.add(k); out.push(`oars: in the scene "${id}" at ${t} s, ${boat.name || 'a boat'}: ${f}`); }
    }
    film(-1, Q);
  }
  for (const w of worst.values()) out.push(`oars: in the scene "${w.id}", ${boat.name || 'a boat'}: ${w.oar} has no hand closed round it at ${w.n} of ${N} times, worst: a hand on only ${w.sides} of 12 sides of the shaft at ${w.t} s`);
  return out;
}
