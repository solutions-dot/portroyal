/* engine/crowd.js: a crowd of small people for stands and sidelines, for every game (owner, 9 December 2026: the Helsinki crowd was "blocks with diamond heads").
   A person is a rounded torso, a round head, hair or a cap, and for some a pair of raised arms that sway; each part is one InstancedMesh, so a stand of thousands
   of people costs four draws. The old crowd (a box and an octahedron) read as fake from any near camera, which is every race film.

     const crowd = makeCrowd(seats, { rng, cols, skins, hair, capShare, cheer });
     seats:  [[x, y, z, yaw], ...], the point a person sits at and the way the row faces (the old bowl() list; extra items are ignored)
     rng:    a () => 0..1 random (so a place always gets the same crowd)
     cols:   clothes colours; skins: skin colours; hair: hair colours (all hex numbers; each has a default)
     capShare: the share of people in flat caps or hats (0.3 for 1948, 0 for a summer crowd); cheer: the share with both arms up (0 to 1)
     returns { bodies, heads, hair, arms, meshes } and add crowd.meshes to a group.
   The arms sway on the graphics card with the same breeze as the leaves and flags (engine/flora.js: still for ?shot and ?test, so a picture is the same every run). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WIND, startWind } from './flora.js';

const SKINS = [0xe8c4a2, 0xd9ad8a, 0xefcfb0, 0xc99a78, 0xb98a68, 0x8a5a3c, 0x6a4430];
const HAIR = [0x15110e, 0x241810, 0x3a281a, 0x5a3e24, 0x8a6a3a, 0xc8a860, 0xa8a8a4, 0x15110e];
const COLS = [0x2d2a30, 0x3a3f4a, 0x5a4a40, 0x44505a, 0x6a6258];

function parts() {
  const torso = new THREE.CapsuleGeometry(0.12, 0.18, 3, 8); torso.scale(1.4, 1, 0.85); torso.translate(0, 0.43, 0);
  const head = new THREE.SphereGeometry(0.115, 9, 7); head.translate(0, 0.82, 0);
  const hair = new THREE.SphereGeometry(0.123, 9, 5, 0, Math.PI * 2, 0, 1.45); hair.translate(0, 0.835, 0);
  const arm = (sx) => { const a = new THREE.CapsuleGeometry(0.045, 0.26, 3, 6); a.rotateZ(sx * 0.28); a.translate(sx * 0.2, 0.78, 0); return a; };   /* a raised arm: shoulder to hand, leaning out */
  return { torso, head, hair, arms: mergeGeometries([arm(1), arm(-1)]) };
}

export function makeCrowd(seats, { rng = Math.random, cols = COLS, skins = SKINS, hair = HAIR, capShare = 0, cheer = 0.2 } = {}) {
  const G = parts(), n = seats.length, std = () => new THREE.MeshStandardMaterial({ roughness: 0.88 });
  const col = (list) => new THREE.Color(list[(rng() * list.length) | 0]);
  const bodies = new THREE.InstancedMesh(G.torso, std(), n), heads = new THREE.InstancedMesh(G.head, std(), n), hairs = new THREE.InstancedMesh(G.hair, std(), n);
  const up = []; seats.forEach((_, i) => { if (rng() < cheer) up.push(i); });
  const armMat = std();
  armMat.onBeforeCompile = (sh) => {   /* the raised arms sway and bob, each person on his own beat (from where he sits) */
    sh.uniforms.uCw = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uCw;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float ph = instanceMatrix[3].x * 1.9 + instanceMatrix[3].z * 2.7; float h = clamp((position.y - 0.62) / 0.4, 0.0, 1.0);
          transformed.x += sin(uCw * 5.0 + ph) * 0.09 * h; transformed.y += (0.5 + 0.5 * sin(uCw * 4.0 + ph * 1.3)) * 0.07 * h; }`);
  };
  armMat.customProgramCacheKey = () => 'crowd-arms';
  const arms = new THREE.InstancedMesh(G.arms, armMat, Math.max(1, up.length)); arms.count = up.length;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const place = (mesh, k, s, yawJit, sc) => { Q.setFromAxisAngle(Y, s[3] + yawJit); M.compose(P.set(s[0] + sc.dx, s[1] + sc.dy, s[2] + sc.dz), Q, S.set(sc.w, sc.h, sc.w)); mesh.setMatrixAt(k, M); };
  const keep = [];
  seats.forEach((s, i) => {
    const sc = { dx: (rng() - 0.5) * 0.14, dy: 0, dz: (rng() - 0.5) * 0.14, w: 0.9 + rng() * 0.22, h: 0.88 + rng() * 0.26 }, jit = (rng() - 0.5) * 0.7;
    const cap = rng() < capShare; keep.push([sc, jit]);
    place(bodies, i, s, jit, sc); place(heads, i, s, jit, sc); place(hairs, i, s, jit, cap ? { ...sc, w: sc.w * 1.16, h: sc.h * 0.85 } : sc);
    const c = col(cols); bodies.setColorAt(i, c); heads.setColorAt(i, col(skins)); hairs.setColorAt(i, cap ? col(cols).multiplyScalar(0.75) : col(hair));
  });
  up.forEach((i, k) => { const s = seats[i]; place(arms, k, s, keep[i][1], keep[i][0]); const c = new THREE.Color(); bodies.getColorAt(i, c); arms.setColorAt(k, c); });
  for (const m of [bodies, heads, hairs, arms]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; }
  startWind();
  /* soft: a person's hair or cap is meant to cover the head, and a packed stand's shoulders touch; the place audit must not read that as a cut (engine/audit.js leaves soft shapes out of the overlap check) */
  for (const m of [bodies, heads, hairs, arms]) m.userData.soft = true;
  return { bodies, heads, hair: hairs, arms, meshes: [bodies, heads, hairs, arms] };
}
