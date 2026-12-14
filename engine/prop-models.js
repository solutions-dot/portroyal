/* engine/prop-models.js (moved here from Mr Brown's and Independence's identical src/props.js, 14 December 2026, so every game uses one copy; Selassie's
   radios use it too). Real models for the props, packed by tools/mrbrown/pack_props.mjs (all CC BY 4.0, credits in the page and shared/sources/mr-brown/LICENSE.md):
   a wooden coffin, a 1950s wooden radio, and a roadster bicycle. They arrive after the places are built, so each place makes a holder now and the model is put in
   when it has loaded (a plain stand-in shows until then). */
import * as THREE from 'three';
const holders = { coffin: [], radio: [], bike: [] }, tpl = {};
function fill(kind) { if (!tpl[kind]) return; for (const h of holders[kind]) if (!h.userData.filled) { h.userData.filled = true; const o = tpl[kind].clone(true); h.add(o); if (h.userData.fit) h.userData.fit(o); } }
export const coffinHolder = (parent) => { const h = new THREE.Group(); h.name = 'coffin model'; h.position.y = 0.34; h.userData.fit = (o) => { o.scale.z = 0.72; o.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(0.42, 0.24, 0.15); m.material.roughness = 0.38; m.material.metalness = 0.05; } }); };   /* the model's raw pale pine, stained and varnished a dark mahogany like a funeral coffin */ parent.add(h); holders.coffin.push(h); fill('coffin'); return h; };
export const radioHolder = (parent, fit) => { parent.userData.noBatch = true;   /* the radio and its stand-in stay out of the place's merge (engine/batch.js), or the stand-in is merged away and still shows beside the model (Selassie, 14 December 2026) */
  const h = new THREE.Group(); h.name = 'radio model'; if (fit) h.userData.fit = fit; parent.add(h); holders.radio.push(h); fill('radio'); return h; };
export const bikeHolder = (parent, x, z, ry) => { const h = new THREE.Group(); h.name = 'bicycle model'; h.position.set(x, 0.012, z);   /* the road surface is at 0.012 */ h.rotation.y = ry; parent.add(h); holders.bike.push(h); fill('bike'); return h; };
export function setPropModels(m) { Object.assign(tpl, m); for (const k of Object.keys(holders)) fill(k); }
