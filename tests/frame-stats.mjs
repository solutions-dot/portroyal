/* engine/frame-stats.js: a frame with post-processing must report the scene's own draw calls, not the last full-screen pass (15 December 2026: the
   budget check said 1 call and 1 triangle for Air Jamaica's cabin of about 600). A stand-in renderer resets renderer.info on every render() call,
   as three.js does, and draws: a sky scene, the main scene (with a shadow pass inside), the main scene again (the ambient-light pass) and two
   full-screen quads (glow and the final copy). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { measureFrame, frameTimes, gpuMemory } from '../engine/frame-stats.js';

function fakeRenderer() {
  const info = { autoReset: true, render: { calls: 0, triangles: 0, points: 0, lines: 0 }, memory: { geometries: 3, textures: 2 } };
  const R = { info, shadowMap: {} };
  const draw = (c, t) => { info.render.calls += c; info.render.triangles += t; };
  R.shadowMap.render = () => draw(40, 90000);
  R.render = (obj) => { if (info.autoReset) { info.render.calls = 0; info.render.triangles = 0; }
    if (obj.isScene && obj.main) { R.shadowMap.render(); draw(obj.calls, obj.tris); } else draw(obj.calls, obj.tris); };
  return R;
}
const sky = { isScene: true, calls: 1, tris: 2 }, main = { isScene: true, main: true, calls: 600, tris: 250000 }, quad = { calls: 1, tris: 1 };

test('a frame with post passes still reports the scene', () => {
  const R = fakeRenderer();
  const f = measureFrame(R, () => { R.render(sky); R.render(main); R.render(main); R.render(quad); R.render(quad); });
  assert.equal(R.info.render.calls, 1, 'renderer.info alone says 1 call: the last full-screen pass');
  assert.deepEqual([f.scene.calls, f.scene.triangles], [601, 250002], 'the sky and the scene, once each, shadows left out');
  assert.equal(f.shadow.calls, 80, 'both shadow passes, counted apart');
  assert.equal(f.extra.calls, 600, 'the second draw of the same scene (the ambient-light pass)');
  assert.deepEqual([f.post.calls, f.post.triangles], [2, 2], 'the two full-screen passes');
  assert.equal(f.total.calls, 1283);
  assert.equal(f.passes, 5);
});

test('without autoReset the deltas are still per pass', () => {
  const R = fakeRenderer(); R.info.autoReset = false;
  const f = measureFrame(R, () => { R.render(main); R.render(quad); });
  assert.equal(f.scene.calls, 600); assert.equal(f.shadow.calls, 40); assert.equal(f.post.calls, 1);
});

test('frame times: mean, 95th percentile and stalls over 100 ms', () => {
  const t = frameTimes([16, 16, 17, 18, 16, 15, 120, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 250]);
  assert.equal(t.stalls, 2); assert.equal(t.worst, 250); assert.ok(t.p95 >= 120); assert.ok(t.mean > 16);
});

test('memory: each geometry and texture once', () => {
  const tex = { isTexture: true, image: { width: 256, height: 256 }, generateMipmaps: false };
  const geo = { attributes: { position: { array: new Float32Array(300) } }, index: { array: new Uint16Array(60) } };
  const mesh = (m) => ({ geometry: geo, material: m });
  const root = { traverse: (fn) => [mesh({ map: tex }), mesh({ map: tex, normalMap: tex })].forEach(fn) };
  const m = gpuMemory(null, root);
  assert.equal(m.geometries, 1); assert.equal(m.textures, 1); assert.equal(m.geometryBytes, 1200 + 120); assert.equal(m.textureBytes, 256 * 256 * 4);
});

test('no game or engine file reads a frame\'s counts from renderer.info itself', async () => {
  const { readdirSync, readFileSync, existsSync } = await import('node:fs');
  const files = [...readdirSync('engine').filter((f) => f.endsWith('.js') && f !== 'frame-stats.js').map((f) => 'engine/' + f)];
  for (const g of readdirSync('games')) { const d = `games/${g}/src`; if (existsSync(d)) for (const f of readdirSync(d)) if (f.endsWith('.js')) files.push(`${d}/${f}`); }
  const bad = files.filter((f) => /info\.render\.(calls|triangles)|JSON\.stringify\([\w.]*renderer\.info\.render\)/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(bad, [], 'use engine/frame-stats.js (measureFrame, FRAME_STATS.last): renderer.info shows only the last render() call');
});
