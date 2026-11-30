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
