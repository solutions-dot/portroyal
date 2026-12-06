/* Cloth in the wind, for every game (owner, 6 December 2026: "the flags aren't blowing in the wind.. we need that").
   Flags, pennants and hung cloth moved nowhere: each game that waved one (Mr Brown, Port Royal) did it in its own code, on the CPU, and most did not at all.
   windCloth(material, opts) makes a cloth material stir on the graphics card with the same breeze as the leaves (engine/flora.js: still for ?shot, ?test and ?nowind,
   and for people who ask for less motion), so a flag costs nothing and every game's flags move the same way.

     windCloth(mat, { width, amp, speed, free })
        width: the cloth's length along its local x in metres (the hoist is at u = 0, the free end at u = 1: a PlaneGeometry's own uv, so a flag made with plane() works as is).
        amp:   how far the free end swings, as a share of the width (default 0.16: a flag fluttering in a steady breeze).
        speed: waves a second (default 2.4).
        free:  'u' (default) the free end is where uv.x is 1; 'down' a pennant or a hung cloth swings from its top edge, so the free end is the lowest point (width = its height).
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
    const f = free === 'down' ? 'clamp(-position.y / uCl, 0.0, 1.0)' : 'clamp(uv.x, 0.0, 1.0)';
    /* z(u) = A u gust sin(phase - 5.5 u): the wave runs from the hoist to the free end; dz/dx tilts the normal; the phase differs from flag to flag by where it hangs */
    const wave = `float cu = ${f}; vec4 cw0 = modelMatrix * vec4(position, 1.0);
      float cph = uCw * uCs * 2.2 + cw0.x * 0.61 + cw0.z * 0.83; float cg = 0.78 + 0.22 * sin(uCw * 0.6 + cw0.x * 0.27 + cw0.z * 0.19);`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uCw; uniform float uCa; uniform float uCs; uniform float uCl;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        { ${wave} float dz = uCa * cg * (sin(cph - 5.5 * cu) - 5.5 * cu * cos(cph - 5.5 * cu)) / uCl;
          objectNormal = normalize(vec3(-dz, 0.0, 1.0)); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { ${wave} transformed.z += uCa * cg * cu * sin(cph - 5.5 * cu);
          transformed.y -= uCa * 0.18 * cu * cu * (0.6 + 0.4 * sin(cph * 0.7)); }`);
  };
  mat.customProgramCacheKey = () => key;
  mat.needsUpdate = true;
  startWind();
  return mat;
}
