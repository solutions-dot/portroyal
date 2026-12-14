/* engine/sky.js: one sky for every game (owner, 28 November 2026: "lets improve the game details.. ground sky"; rule 10). Thirteen games each carried the
   same makeSky(): a dome in two colours and 22 clouds of one size in one band. This one keeps the same calls and return value, so a game only imports it:
     const sky = makeSky();  scene.add(...sky.objects);  sky.setSky(topHex, horizonHex, stars 0..1, moon 0..1, light 0..1)
   What is better: the dome is smoother and has three bands (a deeper zenith, the game's top colour, a paler glow low down by the horizon); the clouds
   are in two layers (small, flat, far ones low down; a few big soft ones higher), lit pale on top and greyer beneath by the hour's light, and they drift
   slowly round (still for people who ask for less motion, and in test views so a picture is the same every time). Stars and moon as before. */
import * as THREE from 'three';
import { roundDot } from './dot.js';
import { cloudTexture } from './cloud-tex.js';

const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export function makeSky() {
  const R = 520, g = new THREE.SphereGeometry(R, 40, 24), n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const dome = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -2; dome.frustumCulled = false; dome.name = 'sky';
  const sp = new Float32Array(500 * 3), r = rngOf(7); for (let i = 0; i < 500; i++) { const a = r() * Math.PI * 2, e = 0.08 + r() * 0.92, rr = Math.sqrt(1 - e * e) * (R - 20); sp[i * 3] = Math.cos(a) * rr; sp[i * 3 + 1] = e * (R - 20); sp[i * 3 + 2] = Math.sin(a) * rr; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: roundDot(), color: 0xfff6e0, size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); stars.frustumCulled = false; stars.renderOrder = -1;
  /* the moon: a soft disc made from numbers, as the clouds are (a canvas picture speckles in Safari) */
  const mw = 64, mp = new Uint8Array(mw * mw * 4); for (let y = 0; y < mw; y++) for (let x = 0; x < mw; x++) { const d = Math.hypot(x - 31.5, y - 31.5) / 31.5, a = d < 0.24 ? 1 : d < 0.32 ? 1 - (d - 0.24) / 0.08 * 0.75 : Math.max(0, 0.25 * (1 - (d - 0.32) / 0.68)); mp.set([255, 248, 226, Math.round(a * 255)], (y * mw + x) * 4); }
  const mt = new THREE.DataTexture(mp, mw, mw, THREE.RGBAFormat); mt.colorSpace = THREE.SRGBColorSpace; mt.magFilter = mt.minFilter = THREE.LinearFilter; mt.needsUpdate = true;
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, transparent: true, depthWrite: false, fog: false, opacity: 0 })); moon.scale.set(60, 60, 1); moon.position.set(-190, 230, -380); moon.renderOrder = -1;
  const clouds = new THREE.Group(), cr = rngOf(21), map = cloudTexture(); clouds.frustumCulled = false; clouds.name = 'clouds';
  /* the clouds are one mesh, not one sprite each (7 December 2026): 50 sprites were 50 draw calls in every game, and a phone feels each one. Every corner
     of a puff carries its puff's centre and its own offset, and the shader turns each puff to face the camera, exactly as a sprite does, wherever the
     camera stands. Its colour and its own strength sit in its corners' colours, and setSky changes them all at once. clouds stays a group, so games
     still show, hide, move and turn it as before. */
  const P = []; const puff = (a, e, sc, flat, base) => P.push({ a, e, sc, flat, base });
  for (let i = 0; i < 26; i++) puff(cr() * Math.PI * 2, 0.045 + cr() * 0.11, 90 + cr() * 110, 0.3, 0.6 + cr() * 0.25);     /* far, small and flat, low over the horizon */
  for (let i = 0; i < 12; i++) { const a = cr() * Math.PI * 2, e = 0.2 + cr() * 0.3, sc = 170 + cr() * 200; puff(a, e, sc, 0.42, 0.7 + cr() * 0.2); if (cr() < 0.6) puff(a + 0.12 + cr() * 0.1, e - 0.02, sc * 0.6, 0.4, 0.6); }   /* big soft ones higher, some with a smaller one beside */
  const cp = new Float32Array(P.length * 12), co = new Float32Array(P.length * 8), cu = new Float32Array(P.length * 8), cc = new Float32Array(P.length * 16), ci = [];
  P.forEach((q, k) => { const rr = R - 40, x = Math.cos(q.a) * Math.cos(q.e) * rr, y = Math.sin(q.e) * rr, z = Math.sin(q.a) * Math.cos(q.e) * rr;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], j) => { const n = k * 4 + j; cp.set([x, y, z], n * 3); co.set([u * q.sc / 2, v * q.sc * q.flat / 2], n * 2); cu.set([(u + 1) / 2, (v + 1) / 2], n * 2); });
    ci.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); });
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setAttribute('corner', new THREE.BufferAttribute(co, 2)); cg.setAttribute('uv', new THREE.BufferAttribute(cu, 2)); cg.setAttribute('color', new THREE.BufferAttribute(cc, 4)); cg.setIndex(ci);
  const cloudMat = new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, fog: false });
  cloudMat.onBeforeCompile = function (sh, r) { THREE.Material.prototype.onBeforeCompile.call(this, sh, r);   /* keep what engine/look.js gives every material */
    sh.vertexShader = 'attribute vec2 corner;\n' + sh.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );\nmvPosition.xy += corner;\ngl_Position = projectionMatrix * mvPosition;'); };
  cloudMat.customProgramCacheKey = () => 'cloudPuffs';
  const cloudMesh = new THREE.Mesh(cg, cloudMat); cloudMesh.frustumCulled = false; cloudMesh.renderOrder = -1; cloudMesh.name = 'cloudPuffs'; cloudMesh.userData.noBatch = true; cloudMesh.userData.noAO = true; cloudMesh.userData.noShadow = true; clouds.add(cloudMesh);
  const still = Q.has('shot') || Q.has('test') || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  dome.onBeforeRender = () => { if (!still) clouds.rotation.y = (performance.now() / 1000) * 0.0035; };   /* a full turn in half an hour */
  const top = new THREE.Color(), hor = new THREE.Color(), zen = new THREE.Color(), glow = new THREE.Color(), c = new THREE.Color(), W = new THREE.Color(0xffffff), pos = g.attributes.position, col = g.attributes.color;
  function setSky(topHex, horHex, starsOn = 0, moonOn = 0, light = 1) {
    top.set(topHex); hor.set(horHex); zen.copy(top).multiplyScalar(0.8); glow.copy(hor).lerp(W, 0.22 * light);
    for (let i = 0; i < n; i++) { const e = Math.max(0, pos.getY(i) / R); if (e < 0.1) c.copy(glow).lerp(hor, e / 0.1); else if (e < 0.55) c.copy(hor).lerp(top, Math.pow((e - 0.1) / 0.45, 0.6)); else c.copy(top).lerp(zen, (e - 0.55) / 0.45); col.setXYZ(i, c.r, c.g, c.b); }
    col.needsUpdate = true; stars.material.opacity = starsOn; moon.material.opacity = moonOn;
    P.forEach((q, k) => { c.copy(hor).lerp(W, 0.5 + 0.25 * Math.min(1, q.e * 2.5)).multiplyScalar(0.25 + 0.75 * light); for (let j = 0; j < 4; j++) cc.set([c.r, c.g, c.b, q.base], (k * 4 + j) * 4); }); cg.attributes.color.needsUpdate = true; cloudMat.opacity = 1 - starsOn * 0.75;
    stars.visible = starsOn > 0.01; moon.visible = moonOn > 0.01;
  }
  for (const o of [dome, stars, moon, clouds]) o.userData.sky = true;   /* engine/ar.js leaves the sky out of the town on a table */
  return { dome, stars, moon, clouds, setSky, objects: [dome, stars, moon, clouds] };
}
