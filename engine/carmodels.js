/* engine/carmodels.js: real 3D models of real cars, where we have them (owner, 28 November 2026: "did you check for models of some of these cars? and
   pics? some of the windshields dont look accurate"). A model made by someone who built that very car is more accurate than a shape drawn in code,
   as the DC-8 is in Air Jamaica. The models are CC BY (credit required): shared/sources/vehicles/LICENSE.md names each maker, and every game that
   shows one credits it. tools/vehicles/pack_cars.mjs packs them (true length, on the ground, nose along +x, three or four draws, 512 pixel pictures)
   into shared/models/car_<key>.js, which tools/build.mjs copies into every game; a game only downloads the ones it shows.

     REAL                         which of engine/cars.js MODELS have a real model, and what it may be asked to do (paint: its body takes a colour;
                                  tint: its picture is multiplied by a colour, for a white van)
     dressCar(group, key, colour) engine/cars.js calls this for every car it makes: the car is drawn at once as the shape made in code, and when
                                  the real model has arrived it takes its place, in the same group. The group is marked noBatch so the swap can happen.
     loadCars(keys)               fetch models early (optional). realCar(key, colour) gives a copy at once if the model is already here, else null.

   If a model cannot be fetched the car made in code simply stays. */
import * as THREE from 'three';
import { model } from './loader.js';

export const REAL = {
  fordAnglia: { file: 'car_anglia', paint: true },
  mini: { file: 'car_mini' },
  vwBeetle: { file: 'car_beetle', paint: true, lamps: [[1.7, 0.7, 0.55, 0.095], [1.7, 0.7, -0.55, 0.095]] },   /* lamps: [x, y, z, radius] headlamps added (the model's lenses are black glass) */
  morrisOxford: { file: 'car_oxford', vpaint: { body: [1, 0.97, 0.81], glass: [[0.81, 0.78, 0.65], [0.39, 0.35, 0.22]] } },
  austin1100: { file: 'car_austin1100', vpaint: true, band: [0.18, 0.345, 0.8] },   /* coloured by shape when packed (pack_cars.mjs classify); band = glass height in the packed model's own units (x -1..1, y centred) */
  roverP4: { file: 'car_roverp4', vpaint: true },   /* vpaint: the body is the most common vertex colour and is repainted; near greys become glass; tyres, chrome and lamps keep theirs */
  buick1950: { file: 'car_buick', paint: true },
  packard1956: { file: 'car_packard', paint: true },
  lada: { file: 'car_lada' },
  hiace: { file: 'car_hiace', tint: true },
  corolla2010: { file: 'car_corolla', paint: true },
  hiaceVan: { file: 'car_hiacevan', paint: true },
};
const got = {}, waiting = {}, mats = new Map();
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export function loadCars(keys = Object.keys(REAL)) { return Promise.all(keys.filter((k) => REAL[k]).map((k) => (waiting[k] ||= model(REAL[k].file).then((g) => { got[k] = prepare(g.scene || g, k); return got[k]; }).catch(() => null)))); }
function prepare(root, key) {
  root.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = false; const m = o.material; m.userData.noGrain = m.userData.noSurface = true;
    if (/plate|badge/i.test(m.name)) o.visible = false;
    if (/_rin$/.test(m.name)) { m.map = null; m.color.setHex(0xcfd2d4); m.metalness = 0.7; m.roughness = 0.35; }   /* the Beetle's hub caps carry the maker's emblem: plain chrome instead (no badges) */   /* no number plates, no maker's badges (engine/cars.js) */
    if (m.name === 'trim') { m.vertexColors = true; m.metalness = 0.15; m.roughness = 0.55; }
    if (m.name === 'glass') { m.color.setHex(0x18242c); m.roughness = 0.16; m.metalness = 0.45; }
    if (m.map) { m.map.anisotropy = 4; m.metalness = 0; m.roughness = Math.max(0.5, m.roughness); } });
  root.userData.key = key; return root;
}
/* a material in a colour: one per (material, colour), shared by every car of that colour */
function coloured(m, hex, mode) { const k = m.uuid + ':' + hex + ':' + mode; if (!mats.has(k)) { const c = m.clone(); c.color.set(hex); if (mode === 'tint') c.color.lerp(new THREE.Color(0xffffff), 0.25); mats.set(k, c); } return mats.get(k); }
let _lamp = null, _rim = null;
const lampMat = () => _lamp || (_lamp = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffe6a0, emissiveIntensity: 0.4, roughness: 0.2, metalness: 0.1 }));
const rimMat = () => _rim || (_rim = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.3, metalness: 0.8 }));
const vgeo = new Map();
/* a copy of a geometry whose body-coloured vertices are painted `hex` (one per geometry and colour, shared by every car of that colour). The body is the most
   common mid-grey at the points (tyres and rubber are darker, chrome and glass lighter); the light greys in the upper part of the car, above the sills, are the
   window glass and are made dark blue-grey; chrome, lamps and tyres keep their own colours. */
function vpainted(geo, hex, spec, band) {
  const k = geo.uuid + ':' + hex + (band ? 'b' : ''); if (vgeo.has(k)) return vgeo.get(k);
  const g = geo.clone(), a = g.attributes.color, P = g.attributes.position, c = new THREE.Color(hex), glass = new THREE.Color(0x1c2a33), n = new Float32Array(a.count * a.itemSize), gm = new Float32Array(a.count), hist = new Map();
  let y0 = 1e9, y1 = -1e9; for (let i = 0; i < a.count; i++) { const y = P.getY(i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); const r = a.getX(i); if (r > 0.15 && r < 0.6) { const key = Math.round(r * 200); hist.set(key, (hist.get(key) || 0) + 1); } }
  let body = 0.225, top = 0; for (const [key, v] of hist) if (v > top) { top = v; body = key / 200; }
  const sill = y0 + (y1 - y0) * 0.58, near = (r, gg, b, t) => Math.abs(r - t[0]) + Math.abs(gg - t[1]) + Math.abs(b - t[2]) < 0.06;   /* spec: { body: [r, g, b], glass: [[r, g, b], ...] }, the colours as the model has them */
  for (let i = 0; i < a.count; i++) {
    const r = a.getX(i), gg = a.getY(i), b = a.getZ(i), grey = Math.abs(r - gg) < 0.02 && Math.abs(gg - b) < 0.02;
    const src = spec && spec.body ? (near(r, gg, b, spec.body) ? c : spec.glass.some((t) => near(r, gg, b, t)) ? glass : null)
      : grey && Math.abs(r - body) < 0.012 ? c : grey && r > 0.28 && P.getY(i) > sill ? glass : null;
    const so = src === glass ? c : src; gm[i] = src === glass && !band ? 1 : 0;   /* glass points keep the body colour here; the shader darkens them with a sharp edge (no smear across a big triangle) */
    n[i * a.itemSize] = so ? so.r : r; n[i * a.itemSize + 1] = so ? so.g : gg; n[i * a.itemSize + 2] = so ? so.b : b; if (a.itemSize > 3) n[i * a.itemSize + 3] = 1;
  }
  g.setAttribute('color', new THREE.BufferAttribute(n, a.itemSize)); g.setAttribute('gm', new THREE.BufferAttribute(gm, 1)); vgeo.set(k, g); return g;
}
/* the glass points (attribute gm = 1) go dark at a sharp edge, whatever the triangle size */
function glassEdge(m, band) {   /* band [y0, y1, maxNormalY]: glass is any surface in that height band that is not roof-like, decided per pixel (a model whose windows are large triangles) */
  const b = band || [9, 9, 0];
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float gm;\nvarying float vGm;\nvarying vec3 vLP;\nvarying float vLN;').replace('#include <color_vertex>', '#include <color_vertex>\nvGm = gm; vLP = position; vLN = normal.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGm;\nvarying vec3 vLP;\nvarying float vLN;').replace('#include <color_fragment>', `#include <color_fragment>\nif (vGm > 0.5 || (vLP.y > ${b[0].toFixed(3)} && vLP.y < ${b[1].toFixed(3)} && abs(vLN) < ${b[2].toFixed(3)})) diffuseColor.rgb = vec3(0.04, 0.06, 0.08);`);
  };
  m.customProgramCacheKey = () => 'glassEdge' + b.join(',');
}
export function realCar(key, colour) {
  const src = got[key], R = REAL[key]; if (!src) return null; const g = src.clone(true);
  if (colour !== undefined && R.vpaint) g.traverse((o) => { if (o.isMesh && o.geometry.attributes.color) { o.geometry = vpainted(o.geometry, colour, R.vpaint, R.band); o.material = o.material.clone(); o.material.vertexColors = true; o.material.color.set(0xffffff); o.material.roughness = 0.38; o.material.metalness = 0.2; glassEdge(o.material, R.band); } });
  if (colour !== undefined && (R.paint || R.tint)) g.traverse((o) => { if (!o.isMesh) return; if (R.paint && o.material.name === 'paint') o.material = coloured(o.material, colour, 'paint'); else if (R.tint && (o.material.map || o.material.vertexColors)) o.material = coloured(o.material, colour, 'tint'); });
  if (R.lamps) for (const [x, y, z, r] of R.lamps) {   /* a round headlamp: a chrome rim and a pale lens that glows a little, facing the nose (+x) */
    const lens = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), lampMat()), rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.14, 8, 20), rimMat());
    lens.scale.set(0.5, 1, 1); lens.position.set(x, y, z); rim.rotation.y = Math.PI / 2; rim.position.set(x - r * 0.1, y, z); g.add(lens, rim); }
  g.name = 'car model'; return g;
}
export function dressCar(group, key, colour) {
  if (!REAL[key] || Q.has('nocarmodels') || typeof document === 'undefined') return group;
  group.userData.noBatch = true; group.userData.liveSwap = true;
  const swap = () => { const r = realCar(key, colour); if (!r) return; for (const c of [...group.children]) { if (c.userData.keepOnSwap) continue; group.remove(c); } group.add(r); group.userData.real = true; };
  if (got[key]) swap(); else loadCars([key]).then(swap);
  return group;
}
