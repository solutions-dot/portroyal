/* engine/pit.js: a hole dug in the ground that you can look down into: a trench, a grave, a well head, a posthole. Shared by every game (rule 10).

     import { dugPit } from '../../../engine/pit.js';
     const g = dugPit({ rx: 0.75, rz: 0.5, depth: 1.2, hy, seed });   // a group: add it where the hole is, on the ground (y = the ground there)
     hy(lx, lz)  the ground's height at a point of the group's own (local) plane, against the ground at its middle; on a slope the rim and the spoil
                 follow the land instead of standing flat on it (default: flat)
     rx, rz      half the opening's length and width, metres;  depth  how deep it goes;  spoil  how far the dug earth reaches past the lip (x the opening)
     earth, dark the earth's colour at the top and at the bottom (hex);  lite  fewer triangles (phones)

   How the inside shows through the ground: the land is one solid mesh, so it covers any hole. The pit draws three things after everything ordinary in the
   scene (renderOrder): a flat mask across the opening that marks the screen where the opening can be seen (the stencil; anything standing in front of
   it, a person, a stick, the near rim, keeps its own pixels, because the mask is depth tested), then the inside walls and floor, drawn only there and
   through the land (no depth test). The inside is a convex cup seen from its open side, with only the faces toward its middle drawn, so every pixel
   of the opening meets one wall or the floor and no sorting is needed. Lit by the scene's light but darkening with depth.
   The game's renderer must have a stencil buffer: new THREE.WebGLRenderer({ ..., stencil: true }). Without one the inside turns into an ordinary
   mesh (hidden by the land) and only the rim shows, so nothing paints over the scene.
   The rim of dug earth is an ordinary mesh with soft lumps; the whole pit is one group with the rim marked as resting on the land. */
import * as THREE from 'three';

const rngOf = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
let MASK_REF = 1;   /* each pit its own stencil value (1..250), so two pits seen one behind the other never paint into each other's opening */

export function dugPit({ rx = 0.75, rz = 0.5, depth = 1.2, hy = () => 0, spoil = 1.6, earth = 0x7a4e30, dark = 0x1c130c, seed = 1, lite = false } = {}) {
  const r = rngOf(seed * 7919 + 13), g = new THREE.Group(), N = lite ? 22 : 36, ref = MASK_REF; MASK_REF = MASK_REF % 250 + 1;
  const ell = (u, a, k = 1) => [Math.cos(a) * rx * u * k, Math.sin(a) * rz * u * k];
  const lump = Array.from({ length: N }, () => 0.75 + r() * 0.5);   /* the rim is higher in some places: earth thrown out by the spade */
  const lumpAt = (i) => (lump[i % N] + lump[(i + 1) % N] * 0.5 + lump[(i + N - 1) % N] * 0.5) / 2;
  const cE = new THREE.Color(earth), cD = new THREE.Color(dark), cG = new THREE.Color(earth).multiplyScalar(0.82);

  /* the rim and the spoil: rings from the lip out to where the dug earth thins onto the grass */
  const RINGS = [[0.96, 0.03, 1.0], [1.06, 0.12, 1.0], [1.2, 0.2, 1.0], [1.38, 0.14, 0.95], [spoil * 0.92, 0.05, 0.9], [spoil, -0.02, 0.85]];   /* [x opening, height (x lump), colour] */
  const pos = [], col = [], idx = [];
  RINGS.forEach(([u, h, c], j) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, wob = 1 + (r() - 0.5) * 0.06 * (j > 0 && j < RINGS.length - 1 ? 1 : 0), [x, z] = ell(u, a, wob), lift = h * (j === 0 || j === RINGS.length - 1 ? 1 : lumpAt(i));
    pos.push(x, hy(x, z) + lift, z); const k = c * (0.9 + r() * 0.14); const cc = (j === RINGS.length - 1 ? cG : cE).clone().multiplyScalar(k); col.push(cc.r, cc.g, cc.b); } });
  for (let j = 0; j < RINGS.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); rg.setIndex(idx); rg.computeVertexNormals();
  const rim = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); rim.castShadow = false; rim.receiveShadow = true; rim.userData.rests = true; rim.name = 'pitRim'; g.add(rim);

  /* a few clods of earth lying on the spoil */
  const clodMat = new THREE.MeshStandardMaterial({ color: earth, roughness: 1 });
  for (let i = 0; i < (lite ? 4 : 9); i++) { const a = r() * Math.PI * 2, u = 1.25 + r() * (spoil - 1.3), [x, z] = ell(u, a), s = 0.035 + r() * 0.05;
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), clodMat); c.position.set(x, hy(x, z) + s * 0.4, z); c.scale.set(1.2, 0.7, 1); c.rotation.set(r() * 3, r() * 3, r() * 3); c.userData.rests = true; c.castShadow = false; g.add(c); }

  /* the mask across the opening, a little under the lip: depth tested, writes only the stencil. The rim starts at 0.96, just inside the mask edge, so no sliver of land shows between them. */
  const mg = new THREE.BufferGeometry(), mp = [0, hy(0, 0) + 0.02, 0], mi = [];
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, [x, z] = ell(1.0, a); mp.push(x, hy(x, z) + 0.02, z); }
  for (let i = 1; i <= N; i++) mi.push(0, i + 1, i);
  mg.setAttribute('position', new THREE.Float32BufferAttribute(mp, 3)); mg.setIndex(mi); mg.computeVertexNormals();
  const mask = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: ref, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
  mask.renderOrder = 20; mask.userData.noAudit = true; mask.name = 'pitMask'; g.add(mask);

  /* the inside: walls going down from the lip, narrowing a little, to a floor. Faces toward the middle only. */
  const W = [[1.0, 0.0], [0.97, -0.25], [0.93, -0.6], [0.88, -1.0]], ip = [], ic = [], ii = [];
  W.forEach(([u, f], j) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, [x, z] = ell(u, a), y = hy(x, z) * (1 + f) + f * depth;   /* the slope fades out going down: the floor is level */
    ip.push(x, j === 0 ? hy(x, z) + 0.03 : y, z); const t = -f, cc = cE.clone().lerp(cD, Math.min(1, 0.25 + t * 0.95)).multiplyScalar(0.85 + r() * 0.15); ic.push(cc.r, cc.g, cc.b); } });
  for (let j = 0; j < W.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; ii.push(a, c, b, b, c, d); }
  const fl = ip.length / 3; ip.push(0, -depth * 0.88 * 1.0 - 0.0, 0); ic.push(cD.r, cD.g, cD.b);   /* the floor's middle */
  const last = (W.length - 1) * (N + 1); for (let i = 0; i < N; i++) ii.push(fl, last + i + 1, last + i);
  ip[fl * 3 + 1] = -depth;
  const ig = new THREE.BufferGeometry(); ig.setAttribute('position', new THREE.Float32BufferAttribute(ip, 3)); ig.setAttribute('color', new THREE.Float32BufferAttribute(ic, 3)); ig.setIndex(ii); ig.computeVertexNormals();
  const inside = new THREE.Mesh(ig, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.FrontSide, depthTest: false, depthWrite: false,
    stencilWrite: true, stencilRef: ref, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp }));
  /* no stencil buffer: the inside would paint over the whole scene where its shape falls, so it goes back to an ordinary depth-tested mesh (hidden
     under the land) and the opening shows the land. Checked once, on its first draw. */
  inside.onBeforeRender = (renderer) => { const rt = renderer.getRenderTarget(), at = renderer.getContext().getContextAttributes(), has = rt ? !!rt.stencilBuffer : !!(at && at.stencil);   /* the target being drawn into now: a post-processing pass draws into its own (engine/look.js) */
    inside.material.depthTest = !has; inside.material.stencilWrite = has; };
  inside.renderOrder = 21; inside.castShadow = false; inside.receiveShadow = false; inside.userData.noAudit = true; inside.name = 'pitInside'; inside.frustumCulled = false; g.add(inside);
  g.userData.pit = { rx, rz, depth, rim, mask, inside };
  return g;
}
