/* engine/oarhands.js: hands that hold an oar or a paddle through every stroke, and a body that leans into it, for every game (owner, 30 November 2026:
   The Shark Papers' oarsmen and Xaymaca's paddlers "dont grip and move with both arms for the oars"; there is no rowing or paddling clip, so the stroke
   is made here, on top of a seated or kneeling clip).

     pull(model, points, { lean })   after the mixer, every frame:
       lean    radians the trunk bends forward (+) or back (-) this frame, spread over the spine (a rower reaches forward for the catch, then lies back as he pulls)
       points  world positions the hands may hold (an oarsman: his two oars' grips; a paddler: the top of the shaft and a point lower down); each hand takes
               the nearest one, so the same call serves a right- or left-sided paddler
   strokeLean(phase, k)   the lean for a stroke phase in radians (forward at the catch, back at the finish), k its size */
import { reachTo } from './grip.js';

export const strokeLean = (phase, k = 0.32) => k * Math.cos(phase);
const SPINE = ['mixamorigSpine', 'mixamorigSpine1', 'mixamorigSpine2'];
export function pull(model, points, { lean = 0 } = {}) {
  if (!model) return;
  if (lean) for (const n of SPINE) { const b = model.getObjectByName(n); if (b) b.rotateX(lean / SPINE.length); }   /* the clip set the spine this frame: lean on top of it */
  model.updateMatrixWorld(true);
  const used = new Set();
  for (const side of ['Left', 'Right']) {
    const hand = model.getObjectByName('mixamorig' + side + 'Hand'); if (!hand) continue;
    const h = hand.getWorldPosition(hand.position.clone()); let best = null, bd = 1e9;
    for (const p of points) { if (!p || used.has(p)) continue; const d = p.distanceTo(h); if (d < bd) { bd = d; best = p; } }
    if (best) { used.add(best); reachTo(model, side, best); model.updateMatrixWorld(true); }
  }
}
