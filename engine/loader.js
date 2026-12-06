/* engine/loader.js: models are packed as base64 inside small .js files (models/<name>.js) so the game
   works on hosts that will not serve .glb. tools/pack_models.py makes them. See docs/PIPELINE.md. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { repairLegacyVertexColours } from './colours.js';
import { relaxRims, hideCovered, applyClothFixes } from './clothfix.js';
import HIDE from './clothfix-hide.json';   /* per body, the inner-layer points the cloth audit found coming out through their cover: not drawn (engine/clothfix.js hideCovered) */
import FIXES from './clothfix-bodies.json';   /* per body, skin points pulled back under a shirt (engine/clothfix.js applyClothFixes; was applied by Mr Brown and Selassie each on their own) */
import TEETH from './clothfix-teeth.json';   /* per body, the garment edge points the cloth audit still found jagged: smoothed at load as well (engine/clothfix.js) */   /* the open edges of garments are smoothed once at load (engine/clothfix.js) */
export const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
let onFail = () => {}; export function onLoadFail(fn) { onFail = fn; }
function fail(n) { onFail(n); }
const MV = typeof __MODELV__ !== 'undefined' ? __MODELV__ : {};   /* set by tools/build.mjs: a fingerprint per model file, so a model is fetched again only when it has changed and can be cached for a long time */
const shared = typeof __SHAREDMODELS__ !== 'undefined' ? __SHAREDMODELS__ : {};
export const modelUrl = (n) => Object.prototype.hasOwnProperty.call(shared, n)
  ? '../../../shared-models/' + MV[n] + '/' + n + '.js'
  : 'models/' + n + '.js' + (MV[n] ? '?v=' + MV[n] : '');
/* Select the first packed variant available on this build. */
export function modelVariant(base, ...suffixes) {
  for (const suffix of suffixes) if (Object.prototype.hasOwnProperty.call(MV, base + suffix)) return base + suffix;
  return base;
}
/* Ask the browser to fetch these models in the background, so they are already here when the next part of the game needs them. */
export function prefetch(names) { const c = navigator.connection; if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) return;   /* not on a slow or data-saving connection */
  for (const n of names) { if (document.querySelector('link[data-pf="' + n + '"]')) continue; const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = modelUrl(n); l.dataset.pf = n; document.head.appendChild(l); } }
export function script(n, plain) { return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = plain ? 'models/' + n + '.js' : modelUrl(n); sc.onload = res;
  sc.onerror = () => { sc.remove(); if (!plain && MV[n]) script(n, true).then(res, rej); else { fail(n); rej(n); } };   /* a host that refuses "?v=..." still gets the plain file */
  document.head.appendChild(sc); }); }
/* Each surface has its own URL in current builds. Older packs still work on their own. */
const textureLoads = new Map();
export function textureSource(pack, key) {
  const name = modelVariant(pack, '_' + key);
  if (!textureLoads.has(name)) textureLoads.set(name, script(name).catch(() => {}));
  return textureLoads.get(name).then(() => window.__tex?.[key]);
}
/* base64 to bytes: the browser's own decoder where it has one (Chrome 140, Safari 18.2, Firefox 133), several times quicker than a loop on a phone */
function unpack(s) { if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(s); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
/* a piece a body carries but does not show until it is needed (the teeth, hidden in a shut mouth: engine/face.js shows them when the mouth opens)
   is marked hidden in its file (tools/people/face.mjs) and starts hidden here, so it costs nothing to draw while nobody speaks */
function asleep(g) { g.scene.traverse((o) => { if (o.userData && o.userData.hidden) o.visible = false; }); return g; }
/* the garment repairs every body gets as it loads (engine/clothfix.js; docs/ENGINE.md, "Garment fixes at load"); the review sheets call it too */
export function repairGarments(g, n) { g.scene.traverse((o) => { if (o.isMesh) o.geometry.userData.model = n; }); applyClothFixes(g.scene, FIXES[n]); relaxRims(g.scene, 2, TEETH[n]); hideCovered(g.scene, HIDE[n]); return g; }
export function model(n) { return script(n).then(() => new Promise((res, rej) => { const u = unpack(window.__models[n]); delete window.__models[n];
  loader.parse(u.buffer, '', (g) => res(asleep(repairLegacyVertexColours(repairGarments(g, n)))), () => { fail(n); rej(n); }); })); }
export async function stage(names, onEach) { let done = 0; await Promise.all(names.map((n) => (n.startsWith('tex_') ? script(n) : model(n).then((g) => { window.__got = window.__got || {}; window.__got[n] = g; })).then(() => { done++; if (onEach) onEach(done / names.length); }))); }
