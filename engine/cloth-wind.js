/* Cloth in the wind, for every game (owner, 6 December 2026: "the flags aren't blowing in the wind.. we need that").
   Flags, pennants and hung cloth moved nowhere: each game that waved one (Mr Brown, Port Royal) did it in its own code, on the CPU, and most did not at all.
   windCloth(material, opts) makes a cloth material stir on the graphics card with the same breeze as the leaves (engine/flora.js: still for ?shot, ?test and ?nowind,
   and for people who ask for less motion), so a flag costs nothing and every game's flags move the same way.

     windCloth(mat, { width, amp, speed, free })
        width: the cloth's length along its local x in metres (the hoist is at u = 0, the free end at u = 1: a PlaneGeometry's own uv, so a flag made with plane() works as is).
        amp:   how far the free end swings, as a share of the width (default 0.16: a flag fluttering in a steady breeze).
        speed: waves a second (default 2.4).
        free:  'u' (default) the free end is where uv.x is 1; '-u' the hoist is at uv.x = 1 (a flag whose pole is on the right); 'down' a pennant or a hung cloth swings from its top edge, so the free end is the lowest point (width = its height).
     The material is changed in place and returned. The hoist edge never moves. Normals follow the waves, so the cloth shades as it folds. */
import * as THREE from 'three';
import { lookHaze } from './look.js';
import { WIND, startWind } from './flora.js';

let n = 0;
export function windCloth(mat, { width = 1, amp = 0.16, speed = 2.4, free = 'u' } = {}) {
  if (mat.userData.windCloth) return mat; mat.userData.windCloth = true;
  const id = ++n, key = `wcloth-${free}-${width}-${amp}-${speed}`;
  mat.onBeforeCompile = (sh, r) => {
    lookHaze(sh, r, mat);   /* the haze and the colour conversion every material gets from engine/look.js: an own onBeforeCompile replaces that hook */
    sh.uniforms.uCw = WIND; sh.uniforms.uCa = { value: amp * width }; sh.uniforms.uCs = { value: speed }; sh.uniforms.uCl = { value: width };
    const f = free === 'down' ? 'clamp(-position.y / uCl, 0.0, 1.0)' : free === '-u' ? 'clamp(1.0 - uv.x, 0.0, 1.0)' : 'clamp(uv.x, 0.0, 1.0)';
    /* z(u) = A u gust sin(phase - 5.5 u): the wave runs from the hoist to the free end; dz/dx tilts the normal; the phase differs from flag to flag by where it hangs */
    const wave = `float cu = ${f}; vec4 cw0 = modelMatrix * vec4(position, 1.0);
      float cph = uCw * uCs * 2.2 + cw0.x * 0.61 + cw0.z * 0.83; cph += 0.38 * sin(uCw * 1.3 + cw0.y * 0.8); float cg = 0.78 + 0.22 * sin(uCw * 0.6 + cw0.x * 0.27 + cw0.z * 0.19);`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uCw; uniform float uCa; uniform float uCs; uniform float uCl;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        { ${wave} float dz = uCa * cg * (sin(cph - 5.5 * cu) - 5.5 * cu * cos(cph - 5.5 * cu) + 0.16 * cu * (2.0 * sin(1.7*cph - 12.0*cu) - 12.0*cu*cos(1.7*cph - 12.0*cu))) / uCl;
          objectNormal = normalize(vec3(-dz, 0.0, 1.0)); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { ${wave} transformed.z += uCa * cg * cu * (sin(cph - 5.5 * cu) + 0.16 * cu * sin(1.7*cph - 12.0*cu));
          transformed.y -= uCa * 0.18 * cu * cu * (0.6 + 0.4 * sin(cph * 0.7)); }`);
  };
  mat.customProgramCacheKey = () => key;
  mat.needsUpdate = true;
  startWind();
  return mat;
}

/* billowSail(material, opts): a sail full of wind moves too (owner, 9 December 2026: rule 22 left sails uncovered). A sail is a shaped mesh, not a flat plane, so it is not
   waved along its length like a flag: every point leans a little along its own normal in slow travelling swells, as canvas does in a steady breeze, on the same breeze as the
   flags (engine/flora.js WIND). amp is in the model's own units (default 0.05); speed is swells a second (default 0.9). The material is changed in place and returned. */
export function billowSail(mat, { amp = 0.05, speed = 0.9 } = {}) {
  if (mat.userData.windCloth || mat.userData.billow) return mat; mat.userData.billow = true;
  const key = `wsail-${amp}-${speed}`;
  mat.onBeforeCompile = (sh, r) => {
    lookHaze(sh, r, mat);
    sh.uniforms.uSw = WIND; sh.uniforms.uSa = { value: amp }; sh.uniforms.uSs = { value: speed };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSw; uniform float uSa; uniform float uSs;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 sw0 = modelMatrix * vec4(position, 1.0); float sp = uSw * uSs * 6.2832 + sw0.x * 0.9 + sw0.z * 0.7;
          float sg = 0.8 + 0.2 * sin(uSw * 0.5 + sw0.x * 0.2);
          transformed += normalize(objectNormal) * uSa * sg * (0.65 * sin(sp + sw0.y * 0.8) + 0.35 * sin(sp * 1.9 + sw0.y * 1.7 + 1.3)); }`);
  };
  mat.customProgramCacheKey = () => key;
  mat.needsUpdate = true;
  startWind();
  return mat;
}

/* flutter(mesh, opts): make any flat cloth mesh blow, with no change to how a game builds it (owner, 9 December 2026: "make a game wide rule so all flags, buntings etc blow in all games").
   Flags, pennants, bunting, banners and sails in every game call this once, where they are built. It
     - gives a plane with too few segments enough of them to ripple (the same size, the same uv);
     - gives a flat triangle or shape uv that run 0 to 1 across it, when it carries no texture;
     - clones the material (a material shared with something that is not cloth stays still) and runs windCloth on the clone;
     - marks the mesh userData.cloth so engine/cloth-audit.js knows it moves, and userData.noBatch so batching leaves it alone.
   opts: kind ('flag' | 'pennant' | 'bunting' | 'banner' | 'sail'), amp, speed, free (see windCloth), segs (default 16 across). Returns the mesh. */
export function flutter(mesh, { kind = 'flag', amp, speed, free = 'u', segs = 16 } = {}) {
  if (!mesh || !mesh.isMesh || mesh.userData.cloth) return mesh;
  let g = mesh.geometry;
  if (g.type === 'PlaneGeometry' && (g.parameters.widthSegments || 1) < 8) { const q = g.parameters; mesh.geometry = g = new THREE.PlaneGeometry(q.width, q.height, segs, Math.max(2, q.heightSegments || 1)); }
  g.computeBoundingBox(); let bb = g.boundingBox;
  if (free === 'down' && Math.abs(bb.max.y) > 1e-4) { const up = bb.max.y; g.translate(0, -up, 0); mesh.translateY(up * (mesh.scale.y || 1)); g.computeBoundingBox(); bb = g.boundingBox; }   /* a hung strip swings from its top edge: put that edge at y = 0 */
  const w = Math.max(0.01, free === 'down' ? bb.max.y - bb.min.y : bb.max.x - bb.min.x);
  if (g.type !== 'PlaneGeometry' && !(mesh.material && mesh.material.map) && g.attributes.uv) {   /* a plain triangle or shape: uv across it, so the hoist edge is u = 0 */
    const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - bb.min.x) / Math.max(0.01, bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / Math.max(0.01, bb.max.y - bb.min.y)); uv.needsUpdate = true;
  }
  const o = { width: w * Math.abs((free === 'down' ? mesh.scale.y : mesh.scale.x) || 1), free }; if (amp !== undefined) o.amp = amp; if (speed !== undefined) o.speed = speed;
  mesh.material = windCloth(mesh.material.clone(), o);
  mesh.userData.cloth = kind; mesh.userData.noBatch = true; return mesh;
}

export function rigSail(material, c, belly = 0.25, parent, n = 6) {
  // Square canvas fills toward the bow (-Z), fore-and-aft canvas across the deck.
  const P = c.map(a => new THREE.Vector3(...a));
  const square = Math.abs(P[0].x - P[1].x) > Math.abs(P[0].z - P[1].z);
  const axis = square ? 2 : 0, depth = square ? -belly : belly;
  n = Math.max(10, n);
  const
    wgt = [],
    pos = [],
    uv = [],
    idx = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const u = i / n,
        v = j / n,
        a = P[0].clone().lerp(P[1], u),
        b = P[3].clone().lerp(P[2], u),
        p = a.lerp(b, v);
      const pin = i === 0 || j === 0 || i === n || j === n ? 0 : Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
      // Canvas gathers beneath the yard. Keep the folds in the rest shape
      // so they ride with the billow without extra vertices or frame work.
      const fold = Math.cos(6*Math.PI*u + 1.3*v + .4*Math.sin(9*u));
      const fullness = 1 + .17*fold + .08*Math.sin(8*Math.PI*u - 2*v);
      p.setComponent(axis, p.getComponent(axis) + pin * depth * fullness);
      // A loose square foot hangs between the two taut clews.
      if (square && i && i < n && P[2].distanceToSquared(P[3]) > 0) {
        const foot = P[0].y < P[3].y ? 1-v : v;
        const drop = Math.min(.18, Math.abs(depth)*.4, P[2].distanceTo(P[3])*.028);
        p.y -= drop * foot*foot * Math.sin(Math.PI*u);
      }
      pos.push(p.x, p.y, p.z);
      wgt.push(pin);
      uv.push(u * Math.max(1, P[0].distanceTo(P[1]) / 2.4), v);
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const a = i * (n + 1) + j,
        b = a + n + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const o = new THREE.Mesh(g, material);
  /* userData.breathe(t, amount): the cloth fills and slackens a little, as a sail does in a near calm (the place calls it; it stays still otherwise) */
  const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const base = Float32Array.from(pos);
  o.userData.breathe = (t, amount = 0.12, phase = 0) => {
    const p = g.attributes.position;
    if (still) return;
    const surge = Math.sin(t * 0.87 + phase);
    for (let i = 0; i < wgt.length; i++) {
      const j = i * 3 + axis, v = uv[2*i+1], u = uv[2*i];
      const ripple = Math.sin(3.1*t - 5*v - 2*u + phase);
      p.array[j] = base[j] + wgt[i] * depth * amount * (surge + 0.48*ripple);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  if (parent) parent.add(o);
  return o;
}
