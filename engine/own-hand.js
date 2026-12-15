/* engine/own-hand.js: the player's own writing hand, for a close-up in which you write yourself (owner, 15 December 2026, from the Morant Bay
   review: "the pen writes with no hand"; then "the fingered are disfigured ... look at bog walk to see the hand holding the items").
   It is a real modelled hand, the same one as Bog Walk's torch hand: the shared character "hl_worker" with its joints turned in Blender to a
   writing grip (tools/hands/pen_hand_blender.py writes ./penhand-mesh.js; docs/ENGINE.md, "The writing hand", says how to remake it):
     - the pen lies under the pad of the index finger and on the side of the middle finger's end joint, and back across the web of the thumb;
     - the thumb's pad presses on it from the other side, just behind the index finger;
     - the ring and little fingers curl under the palm;
     - any skin that would be inside the pen is pressed out onto it, so the pen never passes through the hand;
     - a long sleeve with a cuff covers the forearm.
       const hand = ownHand({ skin: [150, 102, 74], sleeve: [222, 212, 186], arm: [0.5, 0.3, 0.8] });
       penGroup.add(hand);   // penGroup: the pen's own space, its nib at the origin and the pen up its +y axis
   `arm` is the direction, in the pen's space, the forearm should go (toward the writer); the hand is turned about the pen to point it there as
   nearly as it can. Skin keeps rule 9's range: pass the person's own Skin colour; it is lightened by `light` (the games' SKIN_LIGHT, 1.55 by
   default) so the hand reads in lamplight as a face does. A right hand only (the model's). */
import * as THREE from 'three';
import { PENHAND } from './penhand-mesh.js';
import { handParts } from './hand-mesh.js';

const srgb = (rgb, k = 1) => new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace).multiplyScalar(k);
let PARTS = null;   /* the smoothed parts are made once and shared by every hand */

export function ownHand({ skin = [150, 102, 74], sleeve = [222, 212, 186], arm = null, light = 1.55 } = {}) {
  const g = new THREE.Group(); g.name = 'ownHand';
  if (!PARTS) { const [r, k, from] = PENHAND.pen; PARTS = handParts(PENHAND, { keepOff: { r: r - 0.0002, k, from, y0: 0, y1: 0.2 } }); }
  const skinM = new THREE.MeshStandardMaterial({ color: srgb(skin, light), roughness: 0.58, metalness: 0, vertexColors: true });
  const nailM = new THREE.MeshStandardMaterial({ color: srgb([Math.min(255, skin[0] + 34), Math.min(255, skin[1] + 26), Math.min(255, skin[2] + 30)], light), roughness: 0.3, vertexColors: true });
  const clothM = new THREE.MeshStandardMaterial({ color: srgb(sleeve), roughness: 0.95, vertexColors: true });
  for (const [name, geo] of PARTS) {
    const m = new THREE.Mesh(geo, name === 'sleeve' || name === 'cuff' ? clothM : /nail$/.test(name) ? nailM : skinM);
    m.name = name; m.castShadow = true; g.add(m);
  }
  /* turn the hand about the pen so its forearm points along `arm`, seen down the pen (a turn about y adds to atan2(x, z)) */
  const fa = PENHAND.info.forearm;
  if (arm) g.rotation.y = Math.atan2(arm[0], arm[2]) - Math.atan2(fa[0], fa[2]);
  g.userData.pen = PENHAND.pen;   /* [radius at the fingertips, growth per metre, how far up from the nib that is]: the pen it was made round */
  return g;
}
