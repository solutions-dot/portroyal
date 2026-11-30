/* engine/oarhands.js: hands that hold an oar or a paddle through every stroke, and a body that leans into it, for every game (owner, 30 November 2026:
   The Shark Papers' oarsmen and Xaymaca's paddlers "dont grip and move with both arms for the oars"; there is no rowing or paddling clip, so the stroke
   is made here, on top of a seated or kneeling clip).

     pull(model, points, { lean })   after the mixer, every frame:
       lean    radians the trunk bends forward (+) or back (-) this frame, spread over the spine (a rower reaches forward for the catch, then lies back as he pulls)
       points  world positions the hands may hold (an oarsman: his two oars' grips; a paddler: the top of the shaft and a point lower down); each hand takes
               the nearest one, so the same call serves a right- or left-sided paddler
   strokeLean(phase, k)   the lean for a stroke phase in radians (forward at the catch, back at the finish), k its size */
import * as THREE from 'three';
import { reachTo } from './grip.js';

export const strokeLean = (phase, k = 0.32) => k * Math.cos(phase);
const SPINE = ['mixamorigSpine', 'mixamorigSpine1', 'mixamorigSpine2'];
export function pull(model, points, { lean = 0 } = {}) {
  if (!model) return;
  /* lean on top of the clip. A clip that does not move the spine (a seated idle) leaves it as we left it last frame, so the last lean is taken off first,
     or it builds up frame by frame until the rower folds over his knees (seen in the gig, 30 November 2026) */
  for (const n of SPINE) { const b = model.getObjectByName(n); if (!b) continue; const u = b.userData;
    if (u.leanQ && b.quaternion.angleTo(u.leanQ) < 1e-5) b.rotateX(-(u.leanD || 0));
    const d = lean / SPINE.length; if (d) b.rotateX(d); u.leanD = d; (u.leanQ || (u.leanQ = b.quaternion.clone())).copy(b.quaternion); }
  model.updateMatrixWorld(true);
  const used = new Set();
  for (const side of ['Left', 'Right']) {
    const hand = model.getObjectByName('mixamorig' + side + 'Hand'); if (!hand) continue;
    const h = hand.getWorldPosition(hand.position.clone()); let best = null, bd = 1e9;
    for (const p of points) { if (!p || used.has(p)) continue; const d = p.distanceTo(h); if (d < bd) { bd = d; best = p; } }
    if (best) { used.add(best); reachTo(model, side, best); model.updateMatrixWorld(true); }
  }
}

/* holdShaft(model, top, dir, { want }): both hands on a paddle or pole, for every game. top: the world point of the grip; dir: the unit direction down the
   shaft. The hand nearer the grip takes it; the other goes round the shaft `want` metres further down (0.45: a forearm and a hand), or, when that is out of
   its reach from where the clip holds the shoulder, the nearest point on the shaft it can reach (between 0.2 and 0.75 m down). Call after the mixer. */
const _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Vector3(), _hh = new THREE.Vector3();
export function holdShaft(model, top, dir, { want = 0.45 } = {}) {
  if (!model) return;
  model.updateMatrixWorld(true);
  const hand = (s) => model.getObjectByName('mixamorig' + s + 'Hand'), sides = ['Left', 'Right'].filter((s) => hand(s));
  if (sides.length < 2) return pull(model, [top]);
  const d = (s) => hand(s).getWorldPosition(_hh).distanceTo(top), upper = d('Left') <= d('Right') ? 'Left' : 'Right', lower = upper === 'Left' ? 'Right' : 'Left';
  reachTo(model, upper, top); model.updateMatrixWorld(true);
  const sh = model.getObjectByName('mixamorig' + lower + 'Arm'), el = model.getObjectByName('mixamorig' + lower + 'ForeArm'), hd = hand(lower);
  sh.getWorldPosition(_s); el.getWorldPosition(_e); hd.getWorldPosition(_hh);
  const reach = (_s.distanceTo(_e) + _e.distanceTo(_hh)) * 0.96;
  let best = null;
  for (const t of [want, want - 0.08, want + 0.08, want - 0.16, want + 0.16, 0.3, 0.6, 0.2, 0.75]) { _p.copy(top).addScaledVector(dir, t); if (_p.distanceTo(_s) <= reach) { best = _p.clone(); break; } }
  if (!best) { const t = Math.max(0.2, Math.min(0.75, _s.clone().sub(top).dot(dir))); best = top.clone().addScaledVector(dir, t); }   /* the point on the shaft nearest the shoulder */
  reachTo(model, lower, best); model.updateMatrixWorld(true);
}
