/* engine/preload.js: the next chapter is ready before the player gets there, and the last one lets go of its memory (18 November 2026).
   Three steps, each where it disturbs the player least:
   1. download early: ahead(names) asks the browser for the next chapter's model files as soon as this chapter starts (engine/loader.js prefetch,
      skipped on a slow or data-saving connection). Downloading does not slow the frame.
   2. unpack while reading: work(fn) queues the heavy part (unpacking a model, building a place) and runs one piece at a time while the game is
      quiet: a conversation, a card or the chapter-end page is on screen (the game says so with quiet()), or the browser is idle. A stutter there is not seen.
   3. warm(renderer, object, camera, scene): compiles the shaders and sends the textures of a place that is about to be shown, so it does not
      hitch on its first frame. Run it from work(), on a place built but still hidden.
   release(object, scene) frees the graphics memory of a place the player has left (geometries, materials, textures), keeping anything still drawn
   elsewhere in the scene. Nothing is lost: three.js sends a freed thing again if the place is shown again. Phones (iPhones above all) reload the page
   when graphics memory runs out, and players see that as a crash. See docs/ENGINE.md, "engine/preload.js". */
import { prefetch } from './loader.js';
import { VIEW } from './perf.js';
import { forgetBodies } from './anim.js';
import { forgetSkin } from './skin.js';
import { forgetLOD } from './lod.js';
import { forgetBatched } from './batch.js';

const TEST_VIEW = typeof location !== 'undefined' && /[?&]test=/.test(location.search);   /* a dev test view (?test=audit and the rest) */
let quietFn = () => false; const Q = []; let busy = false, timer = 0;
export const PRELOAD = { queued: 0, ran: 0, warmed: 0, released: 0, unloaded: 0 };
/* tell the engine how to see that the player is reading, not moving: a conversation or a card is open */
export function setQuiet(fn) { quietFn = fn || (() => false); }
export function ahead(names) { if (names && names.length) prefetch([...new Set(names)]); }
/* queue fn (it may return a promise); it runs while the game is quiet (a conversation or card is open), or once the camera has been still for 1.2 s, never while the player walks */
export function work(fn) { Q.push({ fn }); PRELOAD.queued++; pump(); }
function idle(cb) { if (typeof requestIdleCallback === 'function') requestIdleCallback(cb, { timeout: 400 }); else setTimeout(cb, 60); }
/* the camera has not moved or turned for 1.2 s (engine/perf.js keeps the camera each game draws with; no camera yet counts as still) */
const _cm = new Float64Array(16); let stillSince = 0;
function cameraStill(now) { const c = VIEW.camera; if (!c) return true; const e = c.matrixWorld.elements; let moved = false;
  for (let i = 0; i < 16; i++) if (Math.abs(e[i] - _cm[i]) > 1e-3) { moved = true; _cm[i] = e[i]; } if (moved) stillSince = now; return now - stillSince > 1200; }
function canWork() { return !document.hidden && (quietFn() || cameraStill(performance.now())); }
function pump() {
  if (busy || !Q.length) return; clearTimeout(timer);
  if (!canWork()) { timer = setTimeout(pump, 250); return; }   /* never while the player walks or turns: a job there made walking choppy (19 November 2026) */
  busy = true;
  idle(async () => {
    if (canWork()) {
      const job = Q.shift();
      try { await job.fn(); } catch (e) { console.warn('preload', e); }
      PRELOAD.ran++;
    }
    busy = false;
    setTimeout(pump, 30);
  });
}
/* compile and upload a place before it is first drawn. Its hidden parts (the place itself, people not yet in the scene) are shown to the
   compiler only: three.js picks what to compile at the start of compileAsync, so everything is hidden again before the first await, and no
   frame can draw the place early (a flash on a phone that compiles in parallel). The await then only waits for the shaders to finish. */
export async function warm(renderer, object, camera, scene) {
  if (!renderer || !object) return;
  const hidden = []; object.traverse((o) => { if (!o.visible) hidden.push(o); }); for (const o of hidden) o.visible = true;
  let done = null; try { done = renderer.compileAsync ? renderer.compileAsync(object, camera, scene) : (renderer.compile(object, camera, scene), null); } catch (e) { /* a context that cannot compile ahead: the first frame will */ }
  for (const o of hidden) o.visible = false;
  if (done) try { await done; } catch (e) { /* as above */ }
  const textures = new Set();
  object.traverse((o) => { for (const m of mats(o)) for (const t of texs(m)) textures.add(t); });
  let batchStart = performance.now(), uploads = 0;
  for (const texture of textures) {
    if (!canWork() || object.visible) return;
    try { renderer.initTexture(texture); } catch { /* a texture still loading */ }
    if (++uploads >= 3 || performance.now() - batchStart >= 4) {
      await new Promise((resolve) => setTimeout(resolve, 16));
      batchStart = performance.now();
      uploads = 0;
    }
  }
  PRELOAD.warmed++;
}
const mats = (o) => (o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []);
const texs = (m) => { const out = []; for (const k in m) { const v = m[k]; if (v && v.isTexture) out.push(v); } if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k] && m.uniforms[k].value; if (v && v.isTexture) out.push(v); } return out; };
/* free the graphics memory of a place that is no longer drawn. scene: what stays (anything it still uses is kept). Returns how many things were freed. */
export function release(object, scene) {
  if (!object) return 0; const keep = new Set();
  if (scene) { const walk = (o) => { if (o === object) return; if (o.geometry) keep.add(o.geometry); for (const m of mats(o)) { keep.add(m); for (const t of texs(m)) keep.add(t); } for (const c of o.children) walk(c); }; walk(scene); }
  const geos = new Set(), ms = new Set(), ts = new Set();
  object.traverse((o) => { if (o.geometry && !keep.has(o.geometry)) geos.add(o.geometry); for (const m of mats(o)) { if (!keep.has(m)) ms.add(m); for (const t of texs(m)) if (!keep.has(t)) ts.add(t); } });
  for (const g of geos) g.dispose(); for (const m of ms) m.dispose(); for (const t of ts) t.dispose();
  const n = geos.size + ms.size + ts.size; PRELOAD.released += n; return n;
}
/* unload(object, scene): a place the game has finished with goes completely (7 December 2026). release() frees only the graphics chip's copy; a place stays
   built in memory, and a game that kept every place it ever built grew past 400 MB on an iPhone, which reloads the page when memory runs short (Kendal).
   This takes the place out of the scene, takes its people out of the engine's lists (animation, feet on the ground, skin light, far detail) and its merged scenery out of engine/batch.js's watch list (which had kept every place alive) and frees its
   graphics memory, so nothing holds it and the browser can free it. The game then forgets it too (drops it from its own table) and builds it again if the
   player goes back. Returns how many graphics objects were freed. */
export function unload(object, scene) {
  if (!object) return 0; const objs = new Set(); object.traverse((o) => objs.add(o));
  forgetBodies(objs); forgetSkin(objs); forgetLOD(objs); forgetBatched(objs);
  if (object.parent) object.parent.remove(object);
  { const sk = new Set(); for (const o of objs) if (o.isSkinnedMesh && o.skeleton) sk.add(o.skeleton);   /* the people's bone textures: each body built again on return makes new ones */
    if (sk.size && scene) scene.traverse((o) => { if (o.isSkinnedMesh && o.skeleton) sk.delete(o.skeleton); });   /* a skeleton still used by anything left in the scene stays */
    for (const s of sk) s.dispose(); }
  PRELOAD.unloaded = (PRELOAD.unloaded || 0) + 1; return release(object, scene);
}
/* placeKeeper: the glue for a game whose places are kept in a table (Kendal, Bog Walk, Melissa, Nanny): places = { id: { group, populated } },
   ensure(id) builds and peoples a place (cached), current() is the place shown now. The game keeps only its own list of which places a chapter uses.
   - ready(ids): each place built, peopled and warmed in a quiet moment, one at a time, once.
   - tidy(keep): free the graphics memory of every place not in keep, not shown and not current (it stays built, and comes back if shown).
   - background(order, gap): the old background load, one place at a time in quiet moments; order() is asked again before each place, so the next chapter's places can go first. */
export function placeKeeper({ places, ensure, renderer, camera, scene, current = () => null, forget = null }) {   /* forget(id): the game drops the place from its own table (and anything else it keeps for it); with it, drop() can unload places */
  if (TEST_VIEW) forget = null;   /* as stepPlaces: a test view reads every place */
  const readied = new Set(); let bg = false;
  return {
    ready(ids) { for (const id of new Set(ids)) { if (readied.has(id)) continue; readied.add(id); work(async () => { const P = await ensure(id); if (P && P.group && !P.group.visible) await warm(renderer, P.group, camera, scene); }); } },
    tidy(keepIds) { const keep = new Set(keepIds); for (const [id, P] of Object.entries(places)) if (P && P.group && !keep.has(id) && id !== current() && !P.group.visible) { release(P.group, scene); readied.delete(id); } },
    /* drop(keep): unload every built place not in keep, not current and not shown (unload above), then let the game forget it. Only with forget. */
    drop(keepIds) { if (!forget) return; const keep = new Set(keepIds); for (const [id, P] of Object.entries(places)) if (P && P.group && P.populated && !keep.has(id) && id !== current() && !P.group.visible) { unload(P.group, scene); readied.delete(id); forget(id, P); } },   /* only a place that has finished filling: one still being peopled would keep adding people to a place already gone */
    background(order, gap = 400) { if (bg) return; bg = true; const step = () => { const id = order().find((k) => !places[k] || !places[k].populated); if (id) work(async () => { await ensure(id); await new Promise((r) => setTimeout(r, gap)); step(); }); }; step(); },
  };
}
/* stepPlaces: the glue for a game driven by a STEPS table where each stage names its place and places are built on arrival (Windrush, Selassie).
   steps = { stage: { place } }, chapters = [{ first, last }], worlds = { id: { group } } (built places), ensure(id) builds one (cached, the same
   promise the game's go() awaits, so nothing is built twice), current() is the place shown now.
   - nextPlace(stage): the next place, in stage order, that differs from this stage's.
   - prepare(id): build it and warm it in quiet moments (again after a release), unless it is shown or already warm.
   - releaseFar(stage): free the graphics memory of built places neither this chapter nor the next uses (they stay built); with forget, unload them for good (7 December 2026).
   - shown(id): call on arrival; the place is drawn, so it is warm again. */
export function stepPlaces({ steps, chapters, chapterOf, worlds, ensure, current, renderer, camera, scene, forget = null }) {   /* forget(id, place): the game drops a place from its own tables (and its people from its lists, such as the talk marks); with it, releaseFar unloads places for good (unload above) instead of only freeing their graphics memory */
  if (TEST_VIEW) forget = null;   /* a test view reads every place: it keeps them all (the autoplayer, ?auto, unloads as a player's game does) */
  const ORDER = Object.keys(steps).map(Number).sort((a, b) => a - b), queued = new Set(), cold = new Set();
  const nextPlace = (stage) => { const here = steps[stage] && steps[stage].place; for (const s of ORDER) if (s > stage && steps[s].place !== here) return steps[s].place; return null; };
  const chapterPlaces = (i) => { const c = chapters[i]; return c ? ORDER.filter((s) => s >= c.first && s <= c.last).map((s) => steps[s].place) : []; };
  function prepare(id) {
    if (!id || id === current() || queued.has(id) || (worlds[id] && !cold.has(id))) return; queued.add(id);
    if (!worlds[id]) work(() => ensure(id).catch(() => {}));   /* a failed build is tried again by the game's own arrival, which shows its "could not load" card */
    work(async () => { const Q = worlds[id]; if (Q) { cold.delete(id); if (id !== current()) await warm(renderer, Q.group, camera, scene); } queued.delete(id); });
  }
  function releaseFar(stage) { const i = chapterOf(stage), keep = new Set([...chapterPlaces(i), ...chapterPlaces(i + 1)]);
    for (const [id, Q] of Object.entries(worlds)) if (Q && Q.group && !keep.has(id) && !queued.has(id) && id !== current()) { if (forget) { unload(Q.group, scene); cold.delete(id); forget(id, Q); } else if (!cold.has(id)) { release(Q.group, scene); cold.add(id); } } }
  const shown = (id) => { cold.delete(id); };   /* the game drew it on arrival, so it is on the graphics chip again */
  return { nextPlace, prepare, releaseFar, shown };
}
if (typeof window !== 'undefined') window.__preload = PRELOAD;
