/* engine/rocks.js: stones that look like stones (owner, 28 November 2026, of a Kendal roadside: the grey rock was a twelve-sided die).
   Every game made its rocks from a DodecahedronGeometry or a low IcosahedronGeometry in a flat grey: hard facets, every rock the same shape.
   smoothRocks(root) finds them (grey or brown, not green: those are leaves, engine/flora.js leafify) and gives each, in place, a lumpy rounded shape of
   the same size with smooth shading, darker underneath and in its hollows, so it keeps its name, place, parent and scale. engine/batch.js calls it as each
   place is built. Mark a mesh userData.noRock to leave it alone (a cut gem, a die). About 320 triangles a rock, shared between rocks of one size. */
import * as THREE from 'three';
import { vnoise } from './ridges.js';
import { procMaps, procMean } from './building-tex.js';

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const geos = new Map(), mats = new Map();
function rockGeo(rad, variant) {
  const key = Math.round(rad * 25) + ':' + variant; if (geos.has(key)) return geos.get(key);
  const g = new THREE.IcosahedronGeometry(rad, 2), p = g.attributes.position, col = new Float32Array(p.count * 3), s = variant * 13.7;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / rad, y = p.getY(i) / rad, z = p.getZ(i) / rad;
    const k = 0.8 + 0.3 * vnoise(x * 1.3 + s, z * 1.3 + y * 1.1 + s, 5) + 0.1 * vnoise(x * 3.7 + s, z * 3.7 + y * 2.9, 9), flat = 1 - 0.14 * Math.max(0, vnoise(x * 2.1 + y * 2.3 + s, z * 2.1, 3) - 0.55) * 4;   /* a few flatter faces, as a broken stone has */
    p.setXYZ(i, x * rad * k * flat, y * rad * k * flat, z * rad * k * flat);
    const shade = (0.72 + 0.28 * (y * 0.5 + 0.5)) * (0.86 + 0.28 * vnoise(x * 5 + s, z * 5 + y * 4, 7)) * (0.8 + 0.25 * k); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = shade; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  /* an icosahedron's corners are not shared, so smooth normals come from the direction out of the middle, bent by the lumps */
  const n = g.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  g.computeBoundingBox(); g.computeBoundingSphere(); geos.set(key, g); return g;
}
/* one lumpy stone of radius 1, for a game that draws many at once as instances (rockField in each older game's detail.js): draw it with
   a material with vertexColors and smooth shading, so each instance's own colour still applies */
export const rockShape = (variant = 3) => rockGeo(1, variant);
function rockMat(m) {
  const key = m.color.getHexString() + ':' + (m.roughness ?? 1); if (mats.has(key)) return mats.get(key);
  const out = new THREE.MeshStandardMaterial({ color: m.color.clone(), roughness: Math.max(0.9, m.roughness ?? 1), metalness: 0, vertexColors: true, flatShading: false }); out.name = 'rock'; out.userData.noGrain = true;
  const pm = procMaps('rock'); if (pm.map) { const mean = procMean('rock'); out.map = pm.map; out.normalMap = pm.normalMap; out.normalScale = new THREE.Vector2(0.6, 0.6); out.color.setRGB(out.color.r / mean[0], out.color.g / mean[1], out.color.b / mean[2]); }   /* the stone's face, one picture shared by every rock (15 December 2026) */
  mats.set(key, out); return out;
}
/* stone colours: low in colour (grey, buff, brown), never clearly green, blue or red */
const stony = (c) => { const hi = Math.max(c.r, c.g, c.b), lo = Math.min(c.r, c.g, c.b); return hi > 0.03 && hi < 0.75 && (hi - lo) / hi < 0.5 && !(c.g > c.r * 1.1 && c.g > c.b * 1.15); };
export function smoothRocks(root) {
  if (!root || Q.has('norocks')) return 0; let n = 0;
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.noRock || o.userData.rock) return;
    const g = o.geometry, m = o.material; if (!g || !m || Array.isArray(m) || !m.color || m.map || m.transparent || m.isMeshBasicMaterial || (m.metalness || 0) > 0.2) return;
    const dod = g.type === 'DodecahedronGeometry', ico = g.type === 'IcosahedronGeometry' && (g.parameters?.detail || 0) <= 1; if (!dod && !ico) return;
    const rad = g.parameters?.radius || 0; if (rad < 0.1 || !stony(m.color)) return;
    if (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.02) return;
    o.geometry = rockGeo(rad, 1 + ((Math.abs(Math.round(o.position.x * 37 + o.position.z * 19 + o.position.y * 5)) + n) % 6)); o.material = rockMat(m); o.userData.rock = true; n++;
  });
  return n;
}
