/* engine/flicker.js: finds surfaces that flicker (z-fighting) from real renders (owner, 13 December 2026: "always check your model or scene
   for z-fighting, blinks on some surfaces under particular angle; it can be easily detected with scripts").
   engine/depthfight.js finds flat faces of still meshes that share a plane. This finds everything else that is drawn: people and their clothes,
   films, look close-ups, instanced copies and curved surfaces. It draws what the camera sees twice: first the nearest surface at each pixel
   (which mesh, how far), then the nearest surface of a different mesh behind it. Where the two lie within a few millimetres of each other over a
   patch of pixels (not just along an edge where they meet), they fight to be drawn on a phone or tablet. A pair already drawn at different
   polygon offsets (engine/depthfight.js settled it) does not fight. Pairs over at least `minPx` pixels are reported.
     flickerProbe(view = VIEW, { w, h, minPx, gap, slope }) -> [{ a, b, px, gapMm, at: [x, y] (0..1 on screen), where: [x, y, z] in the world }]
   Dev only: engine/checks.js gives every shared review adapter `flicker()`, tools/review/story-shots.mjs --flicker runs it on every frame,
   and the 'flicker' check in ?test=all runs it in every place. Nothing is changed: materials and the camera are put back after. */
import * as THREE from 'three';
import { VIEW } from './perf.js';

const label = (o) => {   /* the mesh itself: its own name or its shape and colour, then the named group it is part of */
  const m = Array.isArray(o.material) ? o.material[0] : o.material, own = o.name || ((o.geometry ? o.geometry.type.replace('Geometry', '') : o.type) + (m && m.color ? ' #' + m.color.getHexString() : '') + (m && m.map ? ' textured' : ''));
  const up = o.parent ? nameOf(o.parent) : ''; return up && up !== own ? own + ' (' + up + ')' : own;
};
const nameOf = (o) => { for (let p = o; p; p = p.parent) if (p.name && !/^(Scene|Group|Object3D)$/.test(p.name)) return p.name; return o.geometry ? o.geometry.type : o.type; };
const drawn = (o) => {
  if (!(o.isMesh || o.isSkinnedMesh || o.isInstancedMesh) || !o.visible) return false;
  for (let p = o.parent; p; p = p.parent) if (!p.visible) return false;
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  if (!m || m.isSpriteMaterial || m.colorWrite === false || m.blending === THREE.AdditiveBlending) return false;
  if (m.transparent && m.depthWrite === false) return false;   /* glows, haze and glass that do not write depth cannot fight */
  return true;
};

const VS = ['#include <project_vertex>', '#include <project_vertex>\nvViewZ = -mvPosition.z;'];
function idMaterial(src, id, front) {
  const m = new THREE.MeshBasicMaterial({ side: src.side, depthTest: src.depthTest !== false, depthWrite: true, fog: false, toneMapped: false });
  m.userData.fid = id; m.userData.front = front;
  m.onBeforeCompile = function (sh) {
    sh.uniforms.uId = { value: this.userData.fid }; sh.uniforms.uFront = { value: this.userData.front ? this.userData.front.texture : null }; sh.uniforms.uRes = { value: new THREE.Vector2(this.userData.front ? this.userData.front.width : 1, this.userData.front ? this.userData.front.height : 1) };
    sh.vertexShader = 'varying float vViewZ;\n' + sh.vertexShader.replace(VS[0], VS[1]);
    if (src.userData && src.userData.vertexHook) src.userData.vertexHook(sh);   /* a material that shapes its own vertices (engine/grass.js blades) keeps them in this draw */
    sh.fragmentShader = 'varying float vViewZ;\nuniform float uId;\nuniform sampler2D uFront;\nuniform vec2 uRes;\n' + sh.fragmentShader
      .replace('void main() {', 'void main() {\n' + (this.userData.front ? 'vec4 fr = texture2D(uFront, gl_FragCoord.xy / uRes); if (abs(fr.r - uId) < 0.5) discard;' : ''))
      .replace(/}\s*$/, 'gl_FragColor = vec4(uId, vViewZ, 0.0, 1.0);\n}');
  };
  m.customProgramCacheKey = () => 'flicker' + (front ? 2 : 1) + (src.userData && src.userData.vertexHook ? (src.customProgramCacheKey ? src.customProgramCacheKey() : 'hook') : '');
  return m;
}
const offsetOf = (o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return m && m.polygonOffset ? m.polygonOffsetUnits + ':' + m.polygonOffsetFactor : '0'; };

export function flickerProbe(view = VIEW, { w = 320, h = 180, minPx = 16, gap = 0.002, slope = 0.0005, raw = null } = {}) {
  const renderer = view.renderer, scene = view.scene, camera = view.camera;
  if (!renderer || !scene || !camera || !renderer.capabilities.isWebGL2) return [];
  const meshes = [], hidden = []; scene.traverse((o) => { if (drawn(o)) meshes.push(o); else if (o.visible && (o.isMesh || o.isSprite || o.isLine || o.isPoints)) hidden.push(o); });
  const keep = meshes.map((o) => o.material), offs = meshes.map(offsetOf), made = [];
  const opt = { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true };
  const rt1 = new THREE.WebGLRenderTarget(w, h, opt), rt2 = new THREE.WebGLRenderTarget(w, h, opt), A = new Float32Array(w * h * 4), B = new Float32Array(w * h * 4);
  const prevRT = renderer.getRenderTarget(), prevBg = scene.background, prevFog = scene.fog, prevCol = renderer.getClearColor(new THREE.Color()), prevA = renderer.getClearAlpha();
  const prevShadow = renderer.shadowMap.autoUpdate, aspect0 = camera.aspect, sort0 = renderer.sortObjects;
  const setAll = (front) => meshes.forEach((o, i) => { const src = Array.isArray(keep[i]) ? keep[i][0] : keep[i], m = idMaterial(src, i + 1, front); made.push(m); o.material = Array.isArray(keep[i]) ? keep[i].map(() => m) : m; });
  try {
    hidden.forEach((o) => { o.visible = false; });   /* glows, sprites, lines and haze are left out: they cannot fight, and would hide what is behind them */
    scene.background = null; scene.fog = null; renderer.setClearColor(0x000000, 0); renderer.shadowMap.autoUpdate = false;
    if (camera.isPerspectiveCamera) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    setAll(null); renderer.setRenderTarget(rt1); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt1, 0, 0, w, h, A);
    setAll(rt1); renderer.setRenderTarget(rt2); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt2, 0, 0, w, h, B);
  } finally {
    meshes.forEach((o, i) => { o.material = keep[i]; }); hidden.forEach((o) => { o.visible = true; }); made.forEach((m) => m.dispose());
    renderer.setRenderTarget(prevRT); rt1.dispose(); rt2.dispose(); scene.background = prevBg; scene.fog = prevFog; renderer.setClearColor(prevCol, prevA); renderer.shadowMap.autoUpdate = prevShadow; renderer.sortObjects = sort0;
    if (camera.isPerspectiveCamera) { camera.aspect = aspect0; camera.updateProjectionMatrix(); }
  }
  if (raw) { raw.A = A; raw.B = B; raw.n = meshes.length; }
  const R = 2, pairs = new Map(), near = (i) => { const a = A[i * 4], b = B[i * 4]; if (!a || !b || a === b) return 0; const d = B[i * 4 + 1] - A[i * 4 + 1]; return d >= 0 && d < gap + slope * A[i * 4 + 1] ? b : 0; };
  for (let y = R; y < h - R; y++) for (let x = R; x < w - R; x++) {
    const i = y * w + x, a = A[i * 4], b = near(i); if (!b) continue;
    let all = true;   /* the same two meshes, just as close, all round: a patch, not the line where a wall meets a floor */
    for (let dy = -R; dy <= R && all; dy++) for (let dx = -R; dx <= R; dx++) { const j = i + dy * w + dx; if (A[j * 4] !== a || near(j) !== b) { all = false; break; } }
    if (!all) continue;
    const ia = Math.round(a) - 1, ib = Math.round(b) - 1; if (!meshes[ia] || !meshes[ib] || offs[ia] !== offs[ib]) continue;
    const key = ia + ':' + ib; let e = pairs.get(key);
    if (!e) pairs.set(key, (e = { ia, ib, px: 0, sx: 0, sy: 0, g: 0 }));
    e.px++; e.sx += x; e.sy += y; e.g += B[i * 4 + 1] - A[i * 4 + 1];
  }
  return [...pairs.values()].filter((e) => e.px >= minPx).sort((p, q) => q.px - p.px)
    .map((e) => { const cx = e.sx / e.px, cy = e.sy / e.px, i = Math.round(cy) * w + Math.round(cx), d = A[i * 4 + 1];
      let where = null; if (camera.isPerspectiveCamera && d) { const ud = camera.userData; camera.userData = {}; const c2 = camera.clone(); camera.userData = ud;   /* clone without userData: three copies it through JSON, and a game may keep a link to its place there (Tacky's checkPlace held every body's mixer, and the probe crashed) */ c2.aspect = w / h; c2.updateProjectionMatrix(); c2.updateMatrixWorld(true);
        const dir = new THREE.Vector3((cx + 0.5) / w * 2 - 1, (cy + 0.5) / h * 2 - 1, 0.5).unproject(c2).sub(c2.position).normalize(), fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(c2.quaternion);
        where = c2.position.clone().addScaledVector(dir, d / Math.max(0.05, dir.dot(fwd))).toArray().map((v) => +v.toFixed(2)); }
      return { a: label(meshes[e.ia]), b: label(meshes[e.ib]), px: e.px, gapMm: +(e.g / e.px * 1000).toFixed(1), at: [+(cx / w).toFixed(2), +(1 - cy / h).toFixed(2)], where }; });
}
/* one line per pair, for an audit report */
export const flickerLines = (found) => found.map((f) => `flicker: ${f.a} and ${f.b} lie ${f.gapMm} mm apart over ${f.px} pixels (${f.where ? 'at ' + f.where.join(', ') + ', ' : ''}${Math.round(f.at[0] * 100)}% across, ${Math.round(f.at[1] * 100)}% down the view): give the front one a 1 cm gap or a polygonOffset`);
