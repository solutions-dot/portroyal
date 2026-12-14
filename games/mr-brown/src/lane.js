/* The lane (Chapter 2, "Pass the Word"): a Kingston lane between two rows of small houses with zinc roofs, a shop front, a standpipe and a
   washing line. A first stand-in built from boxes, NOT modelled on a real lane or a 1970 photograph (CLAUDE.md rule 3); docs/games/mr-brown.md
   lists that as work to do. Nothing political: no slogans, no party colours. x east, z south, y up. */
import * as THREE from 'three';
import { buildingMat, worldUV, roofUV } from '../../../engine/building-tex.js';
import { weatherZinc, paintedBoards } from '../../../engine/house-detail.js';
import { groundTex } from '../../../engine/ground.js';
import { mangoTree, palm, bush } from '../../../engine/flora.js';
import { yardDog } from '../../../engine/dogs.js';
import { clothesLine, thinClothShader } from '../../../engine/laundry.js';
import { radioHolder, bikeHolder } from '../../../engine/prop-models.js';
import { batchStill } from '../../../engine/batch.js';
import { louvreWindow, panelDoor, jamaicaFlag, gutter, fretValance, utilityPole, wire, waterDrum, rollShutter, shopSign, shopWindow, solid } from './details.js';
const mat = (c, r = 0.95, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export function buildLane(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [24, 12], [201, 179, 137]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(44, 7), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [9, 1.5], [196, 172, 126], { ruts: true }), roughness: 1 })); lane.rotation.x = -Math.PI / 2; lane.position.y = 0.01; g.add(lane);
  const zinc = weatherZinc({ tint: [156, 160, 156], rust: 0.6, seed: 3 }), door = mat(0x3f7a4f);
  const doors = [];   /* every front door: its hinge, and where a neighbour stands on the step */
  const PAINTS = [[238, 172, 184], [150, 206, 196], [244, 214, 120], [170, 196, 234], [236, 232, 220], [214, 120, 98], [172, 208, 150], [228, 170, 112], [196, 172, 226], [120, 178, 200]];   /* wooden board houses, painted and weathered (engine/house-detail.js paintedBoards) */
  const house = (x, side, w, i) => {
    const z = side * 6.4, h = 3.0, c = paintedBoards({ paint: PAINTS[(i * 3 + 1) % PAINTS.length], boards: 7, wear: 0.5, seed: i + 1 });
    const bd = box(w, h, 5.6, x, h / 2, z, c); bd.geometry = worldUV(bd.geometry, 7 * 0.15); wall(x - w / 2, z - 2.8, x + w / 2, z + 2.8);
    /* a gabled roof of corrugated zinc, its ridge along the lane, and a painted board gable at each end (the 1972 photograph of a Kingston tenement
       yard, National Library of Jamaica item 5396: low board houses under pitched zinc roofs, some hipped) */
    const pitch = 0.36, run = 3.4, rise = Math.tan(pitch) * 3.1;
    for (const s2 of [-1, 1]) { const r = box(w + 0.5, 0.06, run, x, h + rise / 2 + 0.03, z + s2 * 1.55, zinc); r.rotation.x = s2 * pitch; r.geometry = roofUV(r.geometry, 0.8, 1.2); }
    const tri = new THREE.Shape(); tri.moveTo(-2.85, 0); tri.lineTo(2.85, 0); tri.lineTo(0, rise); tri.closePath();
    for (const e of [-1, 1]) { const gb = new THREE.Mesh(new THREE.ShapeGeometry(tri), c); gb.position.set(x + e * w / 2, h, z); gb.rotation.y = e * Math.PI / 2; g.add(gb); }
    const ridge = box(w + 0.55, 0.08, 0.22, x, h + rise + 0.05, z, mat(0x8a8e8c, 0.6, { metalness: 0.4 }));   /* the ridge cap */
    const fz = z - side * 2.8;   /* the face toward the lane */
    const dcol = [0x3f6b4a, 0x7a3a2f, 0x2f4f73, 0x3f6b4a, 0x8a6a2f][i % 5], dr = panelDoor(0.95, 2.1, dcol), wn = louvreWindow(1.0, 0.9, { frame: dcol }), ry = side > 0 ? Math.PI : 0;
    /* the door hangs on a hinge at one edge, over a dark doorway, so it can swing open toward the lane in the Ripple (Chapter 2) */
    const dx = x - w * 0.2, hingeX = dx - 0.475 * Math.cos(ry), hinge = new THREE.Group(); hinge.position.set(hingeX, 1.05, fz - side * 0.06); hinge.rotation.y = ry; g.add(hinge);
    dr.position.set(0.475, 0, 0); hinge.add(dr);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.05), mat(0x1e1812, 1)); hole.position.set(dx, 1.04, fz - side * 0.012); hole.rotation.y = ry; g.add(hole);
    doors.push({ x: dx, z: fz, side, hinge, ry, step: [dx, fz - side * 0.8], shut: [dx, fz - side * 0.12] }); wn.position.set(x + w * 0.22, 1.7, fz - side * 0.05); wn.rotation.y = ry; g.add(wn);
    box(1.3, 0.16, 0.5, x - w * 0.2, 0.08, fz - side * 0.3, mat(0xb9b2a0, 0.95));   /* a concrete step at the door */
    if (side < 0 && x !== 0.5) {   /* the north houses have a small porch: a zinc roof on two posts with fretwork */
      const px = x - w * 0.2, pz = fz + 1.05, proof = box(1.9, 0.07, 1.25, px, 2.55, pz - 0.05, zinc); proof.geometry = roofUV(proof.geometry, 0.8, 1.2);
      for (const dx of [-0.85, 0.85]) { box(0.1, 2.5, 0.1, px + dx, 1.25, pz + 0.5, mat(0xece3c8)); }
      const fv = fretValance(1.8, '#f1ead6'); fv.position.set(px, 2.38, pz + 0.55); g.add(fv);
    }
    if (i % 2 === 0) { const wd = waterDrum(i % 4 === 0 ? 0x2f5f86 : 0x7a2f2a); wd.position.set(x + w * 0.4, 0, fz - side * 0.42); g.add(wd); }
    const gu = gutter(w + 0.6, 0.01, { x, y: h - 0.02, z: fz - side * 0.35 }); g.add(gu);
  };
  [[-15.5, 1], [-7.5, 1], [0.5, 1], [8.5, 1], [16.5, 1]].forEach(([x, s], i) => house(x, -1, 7, i));
  [[-15.5], [-7.5], [0.5], [8.5], [16.5]].forEach(([x], i) => house(x, 1, 7, i + 2));
  /* back-yard fences between the houses, as in the 1970s slide of a West Kingston lane (University of Central Florida, Bryant Slides Collection, item 17: tall zinc fences of mixed sheet, some dark and tarred, some flat and rusty, boards leaning, no two panels alike). Mixed panels, each its own height and lean. */
  { const mats = [weatherZinc({ tint: [150, 154, 150], rust: 0.7, seed: 11 }), weatherZinc({ tint: [176, 178, 172], rust: 0.25, seed: 12 }), mat(0x2f2822), paintedBoards({ paint: [120, 104, 86], boards: 4, wear: 0.85, seed: 13 })];
    let q = 7; const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (const fx of [-11.5, -3.5, 4.5, 12.5]) for (const sd of [-1, 1]) {
      const z0 = 8.4, z1 = 12.8; wall(fx - 0.1, sd > 0 ? z0 : -z1, fx + 0.1, sd > 0 ? z1 : -z0);
      for (let zz = z0 + 0.55; zz < z1; zz += 1.1) { const hh = 1.7 + rnd() * 0.55, pn = box(0.05, hh, 1.08, fx, hh / 2, sd * zz, mats[Math.floor(rnd() * mats.length)]); pn.rotation.x = (rnd() - 0.5) * 0.07; pn.rotation.z = (rnd() - 0.5) * 0.04; if (pn.material.map) pn.geometry = worldUV(pn.geometry, 0.8); }
      for (const zz of [z0, (z0 + z1) / 2, z1]) box(0.12, 2.1, 0.12, fx, 1.05, sd * zz, mat(0x4a3a2a));   /* posts */
    } }
  /* trees and bushes behind and between the houses, from the shared engine: mangoes rise above the roofs, a few palms stand at the lane's ends */
  for (const [x, z, h, seed] of [[-12, -13.5, 8, 2], [4.2, -14, 7.2, 7], [20, 12.5, 7, 4], [-4, 13.5, 7.5, 9]]) { const t = mangoTree(h, seed); t.position.set(x, 0, z); g.add(t); wall(x - 0.5, z - 0.5, x + 0.5, z + 0.5); }
  for (const [x, z, seed] of [[-23, -2.2, 3], [23, 2.4, 5]]) { const t = palm(8, seed); t.position.set(x, 0, z); g.add(t); }
  for (const [x, z, i] of [[-11.6, 3.9, 2], [4.4, -3.9, 3], [12.4, 3.9, 4]]) { const bh = bush(i, 1.1); bh.position.set(x, 0, z); g.add(bh); }
  /* utility poles along the north side of the lane with three wires between them (the wires are thin lines; no mesh) */
  const poles = [-20, -11.5, -3.5, 4.5, 12.5, 20.5].map((px) => { const pl = utilityPole(8.6); pl.position.set(px, 0, -3.0); pl.rotation.y = Math.PI / 2; g.add(pl); wall(px - 0.18, -3.2, px + 0.18, -2.8); pl.updateMatrixWorld(true); return pl; });
  for (let k = 0; k < poles.length - 1; k++) for (let w = 0; w < 3; w++) wire(g, poles[k].localToWorld(poles[k].userData.pts[w].clone()), poles[k + 1].localToWorld(poles[k + 1].userData.pts[w].clone()), 0.4);
  /* a standpipe against the north wall of the house at x -7.5 and a shop counter at the front of the house at x 0.5 */
  const post = box(0.16, 1.1, 0.16, -4.2, 0.55, -3.1, mat(0x5b5b5e)); wall(-4.3, -3.2, -4.1, -3.0); box(0.3, 0.1, 0.1, -4.2, 1.1, -3.05, mat(0x5b5b5e));
  box(3.0, 0.9, 0.7, 0.5, 0.45, -3.3, mat(0x7a5c3a)); wall(-1.1, -3.7, 2.1, -2.9); box(3.4, 0.08, 1.0, 0.5, 0.94, -3.3, mat(0x8a6c48));
  /* Auntie Dell's washing line across the lane's west end: galvanised T-posts and three sagging wires, the usual Jamaican yard line (engine/laundry.js clothesLine) */
  const CL = clothesLine(g, { x: -11, z: -2.6, length: 5.2, along: 'z', height: 2.4, sag: 0.13, wires: 3, bar: 0.8, seed: 3, hang: [2, 0] });
  for (const [px, pz] of CL.posts) wall(px - 0.12, pz - 0.12, px + 0.12, pz + 0.12);
  const cloths = CL.cloths.map((o) => ({ o, r0: o.rotation.clone() })), AX = new THREE.Vector3(0, 0, 1), AY = new THREE.Vector3(0, 1, 0);
  /* the shadow that crosses Auntie Dell's washing (the look "Look at the washing line"): a big bird's shadow, head first, wings spread, that falls ON the
     cloths only (painted in their own shader, so it never hangs in the air between them), as if a bird flew over between the sun and the line.
     It is only ever a shadow: nothing is in the sky when you look up. */
  const bc = document.createElement('canvas'); bc.width = 128; bc.height = 256; const bx2 = bc.getContext('2d'); bx2.filter = 'blur(3px)'; bx2.fillStyle = '#000';
  bx2.beginPath(); [[0.16, 0], [0.05, 0.07], [0.12, 0.42], [0.04, 0.85], [-0.03, 0.5], [-0.06, 0.12], [-0.26, 0.08], [-0.2, 0], [-0.26, -0.08], [-0.06, -0.12], [-0.03, -0.5], [0.04, -0.85], [0.12, -0.42], [0.05, -0.07]]
    .forEach(([u, v], n) => { const X = 64 + u * 210, Y = 128 - v * 140; n ? bx2.lineTo(X, Y) : bx2.moveTo(X, Y); }); bx2.closePath(); bx2.fill();   /* head toward +u (the way it flies), wings up and down */
  const SH = { uBird: { value: new THREE.CanvasTexture(bc) }, uAt: { value: new THREE.Vector3(0, 2.0, -9) }, uK: { value: 0 } };
  cloths.forEach(({ o }) => o.traverse((m) => {
    if (!m.isMesh || !m.userData.laundry) return; m.material = m.material.clone();
    m.material.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, SH); thinClothShader(sh);   /* keep the shared light through thin cloth (engine/laundry.js) */
      sh.vertexShader = 'varying vec3 vMbW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vMbW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vMbW; uniform sampler2D uBird; uniform vec3 uAt; uniform float uK;\n' + sh.fragmentShader.replace('#include <dithering_fragment>',
        '#include <dithering_fragment>\n vec2 bu = vec2((vMbW.z - uAt.z) / 0.95 + 0.5, (vMbW.y - uAt.y) / 1.7 + 0.5);\n if (bu.x > 0.0 && bu.x < 1.0 && bu.y > 0.0 && bu.y < 1.0) gl_FragColor.rgb *= 1.0 - uK * texture2D(uBird, bu).a;');
    };
    m.material.customProgramCacheKey = () => 'mb-bird-shadow';
  }));
  /* the Ripple's colour: a warm wash laid on the lane that spreads from the west end (where the word starts) to the east; its front is soft */
  const rc = document.createElement('canvas'); rc.width = 256; rc.height = 32; const rx = rc.getContext('2d');
  for (let i = 0; i < 256; i++) { const a = i < 200 ? 1 : 1 - (i - 200) / 56; for (let j = 0; j < 32; j++) { const e = Math.min(1, Math.min(j, 31 - j) / 8); rx.fillStyle = `rgba(255,150,40,${(a * e * (0.75 + 0.25 * Math.sin(i * 0.3 + j))).toFixed(3)})`; rx.fillRect(i, j, 1, 1); } }
  const rgeo = new THREE.PlaneGeometry(1, 7); rgeo.translate(0.5, 0, 0);
  const ripple = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rc), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  ripple.rotation.x = -Math.PI / 2; ripple.position.set(-21, 0.03, 0); ripple.visible = false; ripple.renderOrder = 1; g.add(ripple);
  /* the shop radio on the counter: a real 1950s wooden radio (a CC BY model, src/props.js); its dial glows when it plays */
  const radio = new THREE.Group(); radio.position.set(0.5, 0.98, -3.3); g.add(radio);
  const glow = []; const light = new THREE.PointLight(0xffc060, 0, 1.6); light.position.set(0.1, 0.2, 0.3); radio.add(light);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.2), mat(0x6a4a2a, 0.7)); stand.position.y = 0.11; radio.add(stand);   /* a plain box until the model arrives */
  radioHolder(radio, (o) => { stand.visible = false; o.traverse((m) => { if (m.isMesh && m.material && m.material.map) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(0xffd890); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0; glow.push(m.material); } }); });
  const RIP0 = -21, RIP1 = 22;   /* the Ripple runs along the lane from x -21 to x 22 */
  const reveal = {
    /* the washing line (k 0 to 1): a breath of wind lifts the cloths, the bird's shadow slides across them from north to south, then all is still */
    washing: (k) => {
      const gust = Math.sin(Math.PI * Math.min(1, k * 1.25));
      cloths.forEach((c, i) => { c.o.rotation.copy(c.r0); c.o.rotateOnWorldAxis(AX, gust * 0.42 * (0.6 + 0.4 * Math.sin(k * 18 + i * 1.7))); c.o.rotateOnWorldAxis(AY, gust * 0.06 * Math.sin(k * 11 + i)); });   /* each cloth swings out from the line (the line runs along z) */
      const t = Math.max(0, Math.min(1, (k - 0.18) / 0.5));   /* the shadow glides from north to south across the line, dipping a little */
      SH.uAt.value.set(0, 2.05 - 0.2 * t, -3.4 + 6.8 * t); SH.uK.value = 0.7 * Math.min(1, Math.sin(Math.PI * t) * 3);
    },
    /* the Ripple (k 0 to 1): the colour spreads east down the lane and each front door swings open as it arrives; front(k) is where it has got to */
    ripple: (k) => {
      const f = RIP0 + (RIP1 - RIP0) * Math.min(1, k * 1.15); ripple.visible = k > 0.001; ripple.scale.x = Math.max(0.01, f - RIP0);
      ripple.material.opacity = 0.7 * (k < 0.9 ? 1 : 1 - (k - 0.9) / 0.1 * 0.6);
      for (const d of doors) { const o = Math.max(0, Math.min(1, (f - d.x) / 1.6)); d.hinge.rotation.y = d.ry - 1.75 * (1 - (1 - o) * (1 - o)) * (o > 0 ? 1 : 0); }
      return f;
    },
    radio: (k) => { const u = Math.min(1, k * 3); for (const m of glow) m.emissiveIntensity = 0.55 * u; light.intensity = 1.4 * u; radio.rotation.z = Math.sin(k * 40) * 0.004 * u; },
  };
  /* Cecil's bicycle, a real roadster (a CC BY model), leaning at the south wall of the lane near where he stands; Cecil is a bicycle courier */
  const bike = bikeHolder(g, 6.4, 3.05, Math.PI / 2); wall(5.5, 2.85, 7.3, 3.25);
  /* one brown yard dog that wanders the east end of the lane (engine/dogs.js; the model needs a credit, in the Credits panel) */
  const dog = yardDog({ points: [[16, 2.3], [19, 1.4], [17.5, -1.6]], seed: 3 }); g.add(dog);
  const spots = { start: [-14.5, 0], dell: [-9.2, 1.4], hinds: [-1.6, -1.6], cecil: [4.2, 1.4], dawn: [9.4, -1.0], winnie2: [13.4, 1.0] };
  reveal.radio(0);
  /* still scenery drawn in few pieces for phones, the wires too (engine/batch.js, 8 December 2026); what moves or is filled in later stays apart; not in test views, so the audits still see each part */
  if (!/[?&](test|nobatch)\b/.test(location.search)) { g.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; }); batchStill(g, [radio, dog, ripple, bike, ...doors.map((d) => d.hinge), ...CL.cloths], { lines: true }); }
  return { group: g, ground, WALLS, spots, reveal, dog, doors, RIP0, RIP1 };
}
