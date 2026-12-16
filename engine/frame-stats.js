/* engine/frame-stats.js: what one frame really costs, counted the same way in every game (15 December 2026).
   renderer.info resets at the start of every renderer.render() call. With post-processing on (engine/look.js: an ambient-light pass, glow, colour
   grading), the last call of a frame is a full-screen pass, so reading renderer.info after a frame said "1 draw call, 1 triangle" for a scene of
   hundreds. The budget check and ?perf read that number. Here each render() call is counted on its own and added into the frame:

     scene   the first draw of each whole scene in the frame (the game's scene, and a sky scene drawn before it): what a phone always pays
     extra   any further draw of a scene already drawn in the same frame (the ambient-light pass draws the scene again for its normals; a mirror or a second view)
     shadow  the sun-shadow pass, counted inside the scene draw and taken out of it (phones draw no sun shadows: engine/sunshadow.js)
     post    full-screen passes (glow, grading, the final copy): a draw of anything that is not a Scene

   installFrameStats(renderer)    once (it is idempotent); tunePixels calls it, so every game has it
   measureFrame(renderer, fn)     runs fn (which draws one frame) and returns { scene, extra, shadow, post, total }, each { calls, triangles, points, lines }
   await measureFrameAsync(renderer, fn) the same for a frame that is awaited
   gpuMemory(renderer, root)      { geometries, textures, geometryBytes, textureBytes } held for what root draws (each geometry and texture once)
   FRAME_STATS.last               the last finished frame (filled every animation frame), for ?perf and tools
   tests/frame-stats.mjs keeps it honest: a frame with a post pass must still report the scene's own calls. */

const zero = () => ({ calls: 0, triangles: 0, points: 0, lines: 0 });
const add = (a, b, k = 1) => { a.calls += k * b.calls; a.triangles += k * b.triangles; a.points += k * b.points; a.lines += k * b.lines; return a; };
const blank = () => ({ scene: zero(), extra: zero(), shadow: zero(), post: zero(), passes: 0, seen: new Set() });
export const FRAME_STATS = { last: null, installed: 0 };
const STATE = new WeakMap();

function snap(info) { const r = info.render; return { calls: r.calls, triangles: r.triangles, points: r.points, lines: r.lines }; }
function finish(f) { const total = add(add(add(add(zero(), f.scene), f.extra), f.shadow), f.post); return { scene: f.scene, extra: f.extra, shadow: f.shadow, post: f.post, passes: f.passes, total }; }

export function installFrameStats(renderer) {
  if (!renderer || STATE.has(renderer)) return renderer && STATE.get(renderer);
  const info = renderer.info, st = { cur: blank(), depth: 0, shadow: zero() };
  STATE.set(renderer, st); FRAME_STATS.installed++;
  const r0 = renderer.render.bind(renderer);
  renderer.render = function (scene, camera) {
    if (st.depth) return r0(scene, camera);   /* a render() inside a render() is counted by the outer one */
    const before = info.autoReset ? zero() : snap(info);
    st.shadow = zero(); st.depth++;
    try { return r0(scene, camera); }
    finally {
      st.depth--;
      const d = add(snap(info), before, -1), sh = st.shadow, f = st.cur; f.passes++;
      if (scene && scene.isScene) {
        const own = add(add(zero(), d), sh, -1); add(f.shadow, sh);
        if (!f.seen.has(scene)) { f.seen.add(scene); add(f.scene, own); } else add(f.extra, own);
      } else add(f.post, d);
    }
  };
  const sm = renderer.shadowMap;
  if (sm && sm.render) { const s0 = sm.render; sm.render = function (...a) { const c0 = snap(info); const r = s0.apply(this, a); add(st.shadow, add(snap(info), c0, -1)); return r; }; }
  if (typeof requestAnimationFrame !== 'undefined') {
    const tick = () => { requestAnimationFrame(tick); if (st.cur.passes) { FRAME_STATS.last = finish(st.cur); st.cur = blank(); } };
    requestAnimationFrame(tick);
  }
  return st;
}

export function measureFrame(renderer, fn) {
  const st = installFrameStats(renderer); st.cur = blank(); fn(); const out = finish(st.cur); st.cur = blank(); return out;
}
export async function measureFrameAsync(renderer, fn) {
  const st = installFrameStats(renderer); st.cur = blank(); await fn(); const out = finish(st.cur); st.cur = blank(); return out;
}

/* bytes held on the graphics chip for what root draws: each geometry's attributes and index once, each texture once (width x height x 4, a third more
   with mipmaps). An estimate (compressed textures and the driver's own padding are not known here), but the same estimate in every game. */
export function gpuMemory(renderer, root) {
  const geos = new Set(), texs = new Set();
  const visit = (m) => { if (!m) return; for (const k in m) { const v = m[k]; if (v && v.isTexture) texs.add(v); } if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u && u.value && u.value.isTexture) texs.add(u.value); };
  if (root) root.traverse((o) => { if (o.geometry) geos.add(o.geometry); const m = o.material; if (Array.isArray(m)) m.forEach(visit); else visit(m); });
  let gb = 0; for (const g of geos) { for (const a of Object.values(g.attributes || {})) gb += (a.array && a.array.byteLength) || 0; if (g.index && g.index.array) gb += g.index.array.byteLength; }
  let tb = 0; for (const t of texs) { const im = t.image || (t.source && t.source.data); const w = (im && (im.width || im.videoWidth)) || 0, h = (im && (im.height || im.videoHeight)) || 0; tb += w * h * 4 * (t.generateMipmaps !== false && !t.isDataTexture ? 4 / 3 : 1); }
  const held = renderer && renderer.info ? renderer.info.memory : null;
  return { geometries: geos.size, textures: texs.size, geometryBytes: gb, textureBytes: Math.round(tb), held: held ? { geometries: held.geometries, textures: held.textures } : null };
}

/* frame times: mean, 95th percentile and the stalls over 100 ms, from a list of milliseconds */
export function frameTimes(ms) {
  const s = [...ms].sort((a, b) => a - b), n = s.length; if (!n) return { mean: 0, p95: 0, worst: 0, stalls: 0, n: 0 };
  return { mean: s.reduce((a, b) => a + b, 0) / n, p95: s[Math.min(n - 1, Math.floor(n * 0.95))], worst: s[n - 1], stalls: s.filter((x) => x > 100).length, n };
}
if (typeof window !== 'undefined') window.__frameStats = { FRAME_STATS, gpuMemory, frameTimes };   /* for tools/review/perf-table.mjs, in every build */
