/* engine/cane.js: sugar cane for every game (owner, 18 December 2026, of Nanny Town's estate at night: "this scene doesnt look good.. or rich").
   Cane was drawn as two crossed flat cards with stripes painted on them, which read as plain bars. ENGINE.md asks for a missing plant to be added
   to the engine, not to one game ("sugar cane" is named there): this is that plant, built as real shapes.

     caneClumpGeo({ seed, h, lite })        one clump standing on y = 0: three jointed stalks (two on a phone), each with arching strap leaves
                                            from its upper part and a dry, hanging "trash" leaf or two lower down, coloured in its vertices
     caneMat()                              the shared material: vertex colours, both sides lit, the leaves stir in the same breeze as trees
                                            and grass (engine/flora.js WIND), still for ?shot, ?test, ?nowind and reduced motion
     plantCaneField(parent, spots, opts)    spots: [{ x, y, z, ry, s, k }] (as a game's spotsOn gives them). One instanced mesh, one draw call.
                                            opts: { h (metres, default 2.9), seed, tint (hex, multiplies), vary (0..1 lightness spread), shadow }

   The shape is the plant's own: a clump (a "stool") of several jointed stalks from one root, a few metres tall when ripe, long narrow leaves that
   arch over, and dry brown lower leaves ("trash") that hang on the stalk. Not checked against a picture of 1730s Jamaican cane: a general picture.
   About 350 triangles a clump on a computer, about 100 on a phone. */
import * as THREE from 'three';
import { isPhone } from './perf.js';
import { lookHaze } from './look.js';
import { WIND, startWind } from './flora.js';

const rngOf = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const STALK = [0.52, 0.52, 0.27], NODE = [0.30, 0.29, 0.15], LEAF0 = [0.15, 0.27, 0.08], LEAF1 = [0.38, 0.55, 0.18], DRY = [0.50, 0.42, 0.26];
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export function caneClumpGeo({ seed = 1, h = 2.9, lite = isPhone() } = {}) {
  const r = rngOf(seed * 7919 + 13), pos = [], col = [], sway = [], idx = [];
  const vert = (x, y, z, c, w) => { pos.push(x, y, z); col.push(c[0], c[1], c[2]); sway.push(w); return pos.length / 3 - 1; };
  const stalks = lite ? 2 : 3, sides = lite ? 3 : 4, joints = lite ? 3 : 6, leafSegs = lite ? 3 : 5, leaves = lite ? 3 : 5;
  for (let s = 0; s < stalks; s++) {
    const a = (s / stalks) * Math.PI * 2 + r() * 1.2, d = 0.06 + r() * 0.14, bx = Math.cos(a) * d, bz = Math.sin(a) * d;
    const H = h * (0.78 + r() * 0.3), lx = Math.cos(a) * (0.05 + r() * 0.12), lz = Math.sin(a) * (0.05 + r() * 0.12), rad = 0.022 + r() * 0.008;
    const at = (t) => [bx + lx * t * t, H * t, bz + lz * t * t];   /* the stalk leans out a little from the root, more towards the top */
    /* the stalk: a ring of points at every joint, the joint itself darker (each joint is a hard knuckle with a ring on it) */
    const rows = [];
    for (let j = 0; j <= joints; j++) { const t = j / joints, [cx, cy, cz] = at(t * 0.86), rr = rad * (1 - t * 0.35), row = [], c = j % 2 ? NODE : mix(STALK, LEAF1, t * 0.6);
      for (let k = 0; k < sides; k++) { const b = (k / sides) * Math.PI * 2; row.push(vert(cx + Math.cos(b) * rr, cy, cz + Math.sin(b) * rr, c, t * 0.15)); } rows.push(row); }
    for (let j = 0; j < joints; j++) for (let k = 0; k < sides; k++) { const a0 = rows[j][k], a1 = rows[j][(k + 1) % sides], b0 = rows[j + 1][k], b1 = rows[j + 1][(k + 1) % sides]; idx.push(a0, b0, a1, a1, b0, b1); }
    /* the green leaves: long straps from the upper stalk that rise, arch over and droop, wider in the middle, dark at the root and lighter to the tip */
    const strap = (t0, L, wide, yaw, rise, droop, dry) => {
      const [ox, oy, oz] = at(t0), dx = Math.cos(yaw), dz = Math.sin(yaw), px = -dz, pz = dx; let prev = null;
      for (let i = 0; i <= leafSegs; i++) { const u = i / leafSegs, out = L * u, up = L * (rise * Math.sin(u * Math.PI * 0.7) - droop * u * u), w = wide * Math.sin(Math.PI * (0.15 + 0.85 * u)) * (1 - u * 0.5) + 0.004;
        const cx = ox + dx * out, cy = oy + up, cz = oz + dz * out, c = dry ? mix(DRY, [0.42, 0.34, 0.22], u) : mix(LEAF0, LEAF1, u * 0.9 + r() * 0.1), wv = dry ? 0.25 * u : 0.25 + 0.75 * u;
        const tw = u * 0.6, a0 = vert(cx - px * w, cy - tw * w, cz - pz * w, c, wv), a1 = vert(cx + px * w, cy + tw * w, cz + pz * w, c, wv);
        if (prev) idx.push(prev[0], a0, prev[1], prev[1], a0, a1); prev = [a0, a1]; } };
    for (let l = 0; l < leaves; l++) strap(0.58 + 0.32 * (l / leaves) + r() * 0.05, 1.0 + r() * 0.5, 0.04 + r() * 0.02, a + l * 2.4 + r() * 0.8, 0.55 + r() * 0.25, 0.7 + r() * 0.4, false);
    strap(0.88, 0.55 + r() * 0.25, 0.025, a + r() * 6.28, 1.1, 0.2, false);   /* the young spindle leaf at the top, nearly upright */
    if (!lite || s === 0) strap(0.3 + r() * 0.15, 0.7 + r() * 0.3, 0.03, a + r() * 6.28, 0.15, 1.4, true);   /* a dry trash leaf hanging down the stalk */
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('sway', new THREE.Float32BufferAttribute(sway, 1));
  g.setIndex(idx); g.computeVertexNormals();
  /* the leaves are lit as part of one mass, mostly from above, so a field is not a speckle of bright and black blades */
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const x = n.getX(i) * 0.45, y = n.getY(i) * 0.45 + 0.55, z = n.getZ(i) * 0.45, L = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / L, y / L, z / L); }
  return g;
}

let _mat = null;
export function caneMat() {
  if (_mat) return _mat;
  _mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
  _mat.name = 'cane'; _mat.userData.noGrain = _mat.userData.noSurface = true;
  _mat.onBeforeCompile = (sh, r) => {
    lookHaze(sh, r, _mat);
    sh.uniforms.uFloraWind = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uFloraWind;\nattribute float sway;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 cw = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          #ifdef USE_INSTANCING
            cw = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          #endif
          float ca = uFloraWind * 1.1 + cw.x * 0.31 + cw.z * 0.47;
          transformed += vec3(sin(ca) * 0.09, sin(ca * 1.7 + 0.6) * 0.03, cos(ca * 0.8) * 0.07) * sway; }`);
  };
  _mat.customProgramCacheKey = () => 'cane-1';
  startWind();
  return _mat;
}

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
export function plantCaneField(parent, spots, { h = 2.9, seed = 1, tint = 0xffffff, vary = 0.12, shadow = true, sink = 0.05, name = 'cane' } = {}) {
  if (!spots.length) return null;
  const im = new THREE.InstancedMesh(caneClumpGeo({ seed, h }), caneMat(), spots.length); im.name = name;
  spots.forEach((p, i) => { const s = p.s || 1, k = p.k ?? 0.5; M4.compose(V.set(p.x, p.y - sink * s, p.z), Q.setFromEuler(E.set(0, p.ry || 0, 0)), S.set(s, s * (0.9 + k * 0.25), s)); im.setMatrixAt(i, M4);
    C.set(tint).offsetHSL((k - 0.5) * 0.04, 0, (k - 0.5) * vary * 2); im.setColorAt(i, C); });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.userData.noBatch = true; im.userData.veg = true; im.frustumCulled = false; im.castShadow = shadow; im.receiveShadow = true; parent.add(im); return im;
}
