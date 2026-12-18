import { portrait } from './portrait.js';
import { fitCoats, pinToCoat, markShoulderFolds } from './coat-fit.js';
import { dressPeriodCast, fitBoyShoulders } from './period-trim.js';
/* engine/loader.js: models are packed as base64 inside small .js files (models/<name>.js) so the game
   works on hosts that will not serve .glb. tools/pack_models.py makes them. See docs/PIPELINE.md. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { repairLegacyVertexColours } from './colours.js';
import { relaxRims, hideCovered, applyClothFixes } from './clothfix.js';
import HIDE from './clothfix-hide.json' with { type: 'json' };   /* per body, the inner-layer points the cloth audit found coming out through their cover: not drawn (engine/clothfix.js hideCovered) */
import FIXES from './clothfix-bodies.json' with { type: 'json' };   /* per body, skin points pulled back under a shirt (engine/clothfix.js applyClothFixes; was applied by Mr Brown and Selassie each on their own) */
import TEETH from './clothfix-teeth.json' with { type: 'json' };
import HAIRK from './hair-kinds.json' with { type: 'json' };   /* per body, the kind of hair (coil, straight, slick) the hair shader draws (engine/look.js addHair; tools/people/hair-kinds.mjs writes it from the recipes) */   /* per body, the garment edge points the cloth audit still found jagged: smoothed at load as well (engine/clothfix.js) */   /* the open edges of garments are smoothed once at load (engine/clothfix.js) */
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
const hairKindOf = (n) => { const b = String(n || '').split('/').pop().replace(/_(phone|focus|crowd|lo|mid|far)$/, ''); return HAIRK[b] || HAIRK[b.replace(/_[bcd]$/, '')]; };
export function repairGarments(g, n) { const hk = hairKindOf(n); g.scene.traverse((o) => { if (o.isMesh) { o.geometry.userData.model = n; for (const m of [].concat(o.material)) if (m && /^(Moustache|Beard|Brows)/.test(m.name)) m.userData.hairKind = 'beard'; else if (m && /^Locs/.test(m.name)) m.userData.hairKind = 'locs'; else if (hk && m && /^(Hair|HairLong|Bun|Puffs|Locs)/.test(m.name)) m.userData.hairKind = hk;   /* a beard is short, close hair whatever the hair on the head (the coiled kind gave beards an orange fuzzy rim, 15 December 2026) */ } }); applyClothFixes(g.scene, FIXES[n]); relaxRims(g.scene, 2, TEETH[n]); hideCovered(g.scene, HIDE[n]); fitCoats(g.scene, n); pinToCoat(g.scene); markShoulderFolds(g.scene); portrait(g.scene, n); fitBoyShoulders(g.scene, n); dressPeriodCast(g, n); return g; }
/* Glass that light passes through (a model's KHR_materials_transmission: Eventide's car windows and tail lights) makes three.js draw every solid thing
   in the place a second time each frame, into a picture the glass can show. On a phone that was 211 of Eventide's 504 calls (8 December 2026). Such
   glass is drawn as ordinary see-through glass instead: the same colour and shine, letting through as much as it did. */
export function plainGlass(root) {
  root.traverse((o) => { for (const m of o.material ? [].concat(o.material) : []) if (m.transmission > 0) {
    m.opacity = Math.min(m.opacity ?? 1, 1 - 0.6 * Math.min(1, m.transmission)); m.transmission = 0; m.transparent = true; m.depthWrite = false; m.needsUpdate = true; } });
  return root;
}
export function model(n) { return script(n).then(() => new Promise((res, rej) => { const u = unpack(window.__models[n]); delete window.__models[n];
  loader.parse(u.buffer, '', (g) => { plainGlass(g.scene); res(asleep(repairLegacyVertexColours(repairGarments(g, n)))); }, () => { fail(n); rej(n); }); })); }
export async function stage(names, onEach) { let done = 0; await Promise.all(names.map((n) => (n.startsWith('tex_') ? script(n) : model(n).then((g) => { window.__got = window.__got || {}; window.__got[n] = g; })).then(() => { done++; if (onEach) onEach(done / names.length); }))); }

/* ---------- one model at a time (7 December 2026) ----------
   On an iPhone 12, Port Royal froze a few seconds after Start: eleven bodies (about 7 MB) finished downloading together and were unpacked and set up back to back in
   one long stall, while the player was walking. queued(name, when) downloads ahead but unpacks one model at a time, with frames drawn in between, so the cost is
   spread into small steps instead of one freeze. It helps computers too. when: 0 = needed now (goes first), 1 = soon (the next place the player can reach),
   2 = later (a later chapter): unpacked only once nothing sooner is waiting and the browser is idle, or at once if it is asked for again with a sooner when.
   It returns the same promise as model(name); asking twice for one name gives the same promise (the sooner of the two whens wins). */
const LQ = new Map(); let lqLast = 0;
export const LOADQ = { done: 0, waiting: 0, slowest: 0 };
if (typeof window !== 'undefined') window.__loadq = { stats: LOADQ, list: () => [...LQ.values()].map((e) => e.n + ':' + e.when + (e.started ? '+' : '')) };   /* for ?perf and the checks: models unpacked, waiting, and the longest single unpack in ms */
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));   /* just past the next drawn frame, so a frame is shown between two jobs */
const whenIdle = () => new Promise((r) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => r(), { timeout: 2500 }) : setTimeout(r, 400)));
export function queued(n, when = 1) {
  let e = LQ.get(n);
  if (e) { if (when < e.when) { e.when = when; if (!e.fetching && when < 2) e.fetching = script(n).catch(() => {}); lqPump(); } return e.promise; }
  e = { n, when, fetching: null }; e.promise = new Promise((res, rej) => { e.res = res; e.rej = rej; }); LQ.set(n, e); LOADQ.waiting++;
  if (when < 2) e.fetching = script(n).catch(() => {});   /* the download starts at once; it does not hold up the frame */
  lqPump(); return e.promise;
}
/* two at a time: unpacking a model is mostly waiting between short steps, so one strictly after another made a slow frame (a phone that is already
   struggling) add up for every model in the line; two keep the line moving and still never stack the whole cast into one stall */
const LQ_WIDTH = 2; let lqActive = 0, lqWaiting = false;
function lqPick() { let e = null; for (const x of LQ.values()) if (!x.started && (!e || x.when < e.when)) e = x; return e; }
async function lqPump() {
  while (lqActive < LQ_WIDTH) {
    let e = lqPick(); if (!e) return;
    if (e.when >= 2) {   /* later work waits for a quiet moment, never straight after another job; then look again, in case something sooner came in */
      if (lqWaiting || lqActive) return; lqWaiting = true;
      await whenIdle(); const gap = 1500 - (performance.now() - lqLast); if (gap > 0) await new Promise((r) => setTimeout(r, gap));
      lqWaiting = false; e = lqPick(); if (!e || lqActive >= LQ_WIDTH) return;
    }
    e.started = true; LOADQ.waiting--; lqActive++;
    (async () => {
      try { await (e.fetching || script(e.n)); const t0 = performance.now(); const g = await model(e.n); e.res(g); LOADQ.slowest = Math.max(LOADQ.slowest, Math.round(performance.now() - t0)); }
      catch (err) { if (LQ.get(e.n) === e) LQ.delete(e.n); e.rej(err); }   /* a failed model leaves the line, so asking again (a "Try again" button) really tries again */
      LOADQ.done++; lqLast = performance.now();
      await nextFrame();   /* the caller's set-up (prep, animate) runs in the step just past; a frame is drawn before the next model starts */
      lqActive--; lqPump();
    })();
    await nextFrame();   /* the two never start in the same frame */
  }
}
