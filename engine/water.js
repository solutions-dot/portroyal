/* engine/water.js: still water for any game (a pond, a fountain basin, a pool). 4 December 2026, owner: "ensure the water looks realistic in the pond".
   waterMaterial({ color, deep, repeat, radial, opacity }) returns a MeshPhysicalMaterial: a glossy surface (a clearcoat that catches the sun) with two
   tileable ripple normal maps that drift in different directions, and, with radial: true, a picture that is lighter and clearer at the edge and darker
   and deeper in the middle (use it on a CircleGeometry, whose coordinates run out from the centre). Nothing to load; one shared timer moves every
   water surface, so a game only makes the material and puts it on a flat mesh. Water is lit by the scene's sun and hemisphere light like everything else. */
import * as THREE from 'three';
const ALL = new Set(); let started = false;
function ripple(seed) {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
  let sd = seed; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const waves = Array.from({ length: 9 }, () => ({ fx: 1 + ((r() * 6) | 0), fy: 1 + ((r() * 6) | 0), ph: r() * 6.28, a: 0.4 + r() * 0.6 })).map((w, i) => ({ ...w, fx: i % 2 ? -w.fx : w.fx }));
  const h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let v = 0; for (const w of waves) v += w.a * Math.sin(6.2832 * (w.fx * i + w.fy * j) / N + w.ph) / Math.hypot(w.fx, w.fy); h[j * N + i] = v; }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dx = h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N], dy = h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i], l = Math.hypot(dx * 5, dy * 5, 1), o = (j * N + i) * 4;
    im.data[o] = 128 + 127 * (-dx * 5 / l); im.data[o + 1] = 128 + 127 * (-dy * 5 / l); im.data[o + 2] = 128 + 127 * (1 / l); im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = 4; return t;
}
function depthMap(shallow, deep) {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), g = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  const css = (v) => `rgb(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255})`;
  g.addColorStop(0, css(deep)); g.addColorStop(0.55, css(deep)); g.addColorStop(1, css(shallow)); x.fillStyle = g; x.fillRect(0, 0, N, N);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function loop(t) {
  const s = t / 1000; for (const m of ALL) { m.normalMap.offset.set(s * 0.012, s * 0.007); m.clearcoatNormalMap.offset.set(-s * 0.009, s * 0.015); }
  requestAnimationFrame(loop);
}
export function waterMaterial({ color = 0x4f7d86, deep = 0x24464f, repeat = [4, 4], radial = false, opacity = 0.92 } = {}) {
  if (typeof document === 'undefined') return new THREE.MeshStandardMaterial({ color, roughness: 0.1 });
  const n1 = ripple(11), n2 = ripple(97); for (const t of [n1, n2]) t.repeat.set(repeat[0], repeat[1]); n2.repeat.set(repeat[0] * 1.7, repeat[1] * 1.7);
  const m = new THREE.MeshPhysicalMaterial({ color: radial ? 0xffffff : color, map: radial ? depthMap(color, deep) : null, roughness: 0.06, metalness: 0.0, transparent: opacity < 1, opacity,
    normalMap: n1, normalScale: new THREE.Vector2(0.12, 0.12), clearcoat: 1, clearcoatRoughness: 0.03, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(0.22, 0.22), specularIntensity: 1, envMapIntensity: 1.2 });
  ALL.add(m); if (!started) { started = true; requestAnimationFrame(loop); } return m;
}
