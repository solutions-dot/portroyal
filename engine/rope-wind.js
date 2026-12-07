/* A rope that hangs and sways in the breeze, for every game (owner, 7 December 2026: "make the noose swing gently in the wind.. in this game and the other one
   that has a noose").
   hangingNoose({ drop, ... }) returns a group whose origin is the point the rope hangs from (tie it to a beam): one rope, a knot and a loop, nothing on it.
   The sway is done on the graphics card with the same breeze as the leaves and flags (engine/flora.js WIND), so it costs nothing, needs no ticker, runs inside a
   film as well as in play, and is still for ?shot, ?test and ?nowind and for people who ask for less motion, like every other thing that moves in the wind.
   The rope swings from its top like a pendulum: the lower a point hangs, the further it moves, by about six degrees, slowly, a little out of step from side to side.
   No game builds its own noose any more: a game that shows a gallows hangs this from its beam. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lookHaze } from './look.js';
import { WIND, startWind } from './flora.js';

/* windHang(material): makes anything built to hang below its own origin (a rope, a hanging shape) swing from that origin in the breeze. Build the parts in a group whose
   origin is the hang point and give their materials this. Returns the material (changed in place). */
export function windHang(m, { amp = 1 } = {}) {
  if (m.userData.windHang) return m; m.userData.windHang = true;
  const key = `wind-hang-${amp}`;
  m.onBeforeCompile = (sh, r) => {
    lookHaze(sh, r, m);   /* the haze and colour conversion every material gets from engine/look.js */
    sh.uniforms.uRw = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uRw;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 rw0 = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);   /* where this hangs from: each one sways out of step with the next */
          float rph = uRw * 0.85 + rw0.x * 0.37 + rw0.z * 0.53;
          float gust = 0.8 + 0.2 * sin(uRw * 0.31 + rw0.x * 0.2);
          float d = max(0.0, -position.y);   /* how far below the hang point this point is */
          transformed.x += d * ${(0.14 * amp).toFixed(4)} * gust * sin(rph);
          transformed.z += d * ${(0.085 * amp).toFixed(4)} * gust * sin(rph * 0.73 + 1.3); }`);
  };
  m.customProgramCacheKey = () => key;
  m.needsUpdate = true;
  startWind();
  return m;
}
let mat = null;
function ropeMaterial() {
  return mat || (mat = windHang(new THREE.MeshStandardMaterial({ color: 0x8a7656, roughness: 1 })));
}

export function hangingNoose({ drop = 1.3, ropeRadius = 0.018, loopRadius = 0.14 } = {}) {
  const parts = [], rm = ropeMaterial();
  const rope = new THREE.CylinderGeometry(ropeRadius, ropeRadius, drop - 0.12, 5);
  rope.translate(0, -(drop - 0.12) / 2, 0);
  parts.push(rope);
  const knot = new THREE.CylinderGeometry(0.03, 0.03, 0.12, 6);
  knot.translate(0, -(drop - 0.06), 0);
  parts.push(knot);
  const loop = new THREE.TorusGeometry(loopRadius, 0.02, 5, 14);
  loop.scale(1, 1.35, 1);
  loop.translate(0, -(drop + loopRadius * 1.35 - 0.02), 0);   /* the loop hangs below the knot, in the plane facing the camera */
  parts.push(loop);
  const g = new THREE.Group(), m = new THREE.Mesh(mergeGeometries(parts), rm);
  m.userData.noBatch = true;
  m.frustumCulled = false;   /* the swing moves the points on the card, past the box the geometry was measured with */
  g.add(m);
  g.userData.noBatch = true;
  startWind();
  return g;
}
