/* engine/propmodels.js: real models of things on a building site (owner, 29 November 2026: "Look for models of bulldozers and not make one if possible that
   matches our art style", "Look for the cement mixer and other construction assets the same way"). Found and downloaded the way the cars were
   (engine/carmodels.js): Sketchfab, CC BY 4.0, credited (shared/sources/construction/LICENSE.md and the Credits of every game that shows them).
   tools/props/pack_props.mjs packs them into shared/models/prop_<key>.js: true size, standing on y = 0, centred, long side along +x.

     PROP_KEYS                   dozer, mixer, handcart, barrow, bags, sand, ship (a general cargo ship, its keel at y = 0: sink it to its waterline)
     loadProps(keys)             fetch them (returns a promise; a model that cannot be fetched gives null)
     propModel(key)              a copy now if it has arrived, else null
     placeProp(parent, key, x, z, ry = 0, y = 0)
                                 a group at once in its place (noBatch, so a baked place keeps it whole), filled with the model when it arrives.
                                 The group's userData.size is the model's [length, height, width] in metres, for walls and the audit. */
import * as THREE from 'three';
import { model } from './loader.js';

export const PROP_KEYS = ['dozer', 'mixer', 'handcart', 'barrow', 'bags', 'sand', 'ship'];
export const PROP_SIZE = { dozer: [5.2, 3.93, 3.0], mixer: [1.7, 1.63, 1.01], handcart: [2.3, 1.56, 1.39], barrow: [1.45, 0.49, 0.36], bags: [1.3, 0.65, 1.22], sand: [3.2, 0.7, 3.19], ship: [110, 34.3, 20.7] };
const got = {}, waiting = {};
function prepare(root) {
  root.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; const m = o.material; m.userData.noGrain = m.userData.noSurface = true;
    if (m.name === 'trim') { m.vertexColors = true; m.metalness = 0.05; m.roughness = 0.75; }
    if (m.map) { m.map.anisotropy = 4; m.metalness = 0; m.roughness = Math.max(0.6, m.roughness); } });
  return root;
}
export function loadProps(keys = PROP_KEYS) {
  return Promise.all(keys.map((k) => (waiting[k] ||= model('prop_' + k).then((g) => { got[k] = prepare(g.scene || g); return got[k]; }).catch(() => null))));
}
export function propModel(key) { return got[key] ? got[key].clone(true) : null; }
export function placeProp(parent, key, x, z, ry = 0, y = 0) {
  const g = new THREE.Group(); g.name = 'prop ' + key; g.position.set(x, y, z); g.rotation.y = ry; g.userData.noBatch = true; g.userData.liveSwap = true;   /* kept whole by engine/batch.js and Tivoli's bake, so the model can arrive later */ g.userData.size = PROP_SIZE[key]; parent.add(g);
  const fill = () => { const m = propModel(key); if (m) g.add(m); };
  if (got[key]) fill(); else loadProps([key]).then(fill);
  return g;
}
