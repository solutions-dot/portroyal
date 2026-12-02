/* The lane (Chapter 2, "Pass the Word"): a Kingston lane between two rows of small houses with zinc roofs, a shop front, a standpipe and a
   washing line. A first stand-in built from boxes, NOT modelled on a real lane or a 1970 photograph (CLAUDE.md rule 3); docs/games/mr-brown.md
   lists that as work to do. Nothing political: no slogans, no party colours. x east, z south, y up. */
import * as THREE from 'three';
import { buildingMat, worldUV, roofUV } from '../../../engine/building-tex.js';
import { weatherZinc, paintedBoards } from '../../../engine/house-detail.js';
import { groundTex } from '../../../engine/ground.js';
import { mangoTree, palm, bush } from '../../../engine/flora.js';
import { yardDog } from '../../../engine/dogs.js';
import { hangLine } from '../../../engine/laundry.js';
import { radioHolder, bikeHolder } from './props.js';
import { louvreWindow, panelDoor, jamaicaFlag, gutter, fretValance, utilityPole, wire, waterDrum, rollShutter, shopSign, shopWindow, solid } from './details.js';
const mat = (c, r = 0.95, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export function buildLane(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [24, 12], [201, 179, 137]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(44, 7), new THREE.MeshStandardMaterial({ map: groundTex('dirt', [9, 1.5], [196, 172, 126], { ruts: true }), roughness: 1 })); lane.rotation.x = -Math.PI / 2; lane.position.y = 0.01; g.add(lane);
  const zinc = weatherZinc({ tint: [156, 160, 156], rust: 0.6, seed: 3 }), door = mat(0x3f7a4f);
  const PAINTS = [[226, 214, 184], [206, 190, 150], [186, 205, 184], [220, 196, 150], [200, 214, 214]];   /* wooden board houses, painted and weathered (engine/house-detail.js paintedBoards) */
  const house = (x, side, w, i) => {
    const z = side * 6.4, h = 3.0, c = paintedBoards({ paint: PAINTS[i % PAINTS.length], boards: 7, wear: 0.5, seed: i + 1 });
    const bd = box(w, h, 5.6, x, h / 2, z, c); bd.geometry = worldUV(bd.geometry, 7 * 0.15); wall(x - w / 2, z - 2.8, x + w / 2, z + 2.8);
    const r = box(w + 0.6, 0.18, 6.4, x, h + 0.1, z, zinc); r.rotation.x = side * 0.06; r.geometry = roofUV(r.geometry, 0.8, 1.2);
    const fz = z - side * 2.8;   /* the face toward the lane */
    const dcol = [0x3f6b4a, 0x7a3a2f, 0x2f4f73, 0x3f6b4a, 0x8a6a2f][i % 5], dr = panelDoor(0.95, 2.1, dcol), wn = louvreWindow(1.0, 0.9, { frame: dcol }), ry = side > 0 ? Math.PI : 0;
    dr.position.set(x - w * 0.2, 1.05, fz - side * 0.06); dr.rotation.y = ry; g.add(dr); wn.position.set(x + w * 0.22, 1.7, fz - side * 0.05); wn.rotation.y = ry; g.add(wn);
    box(1.3, 0.16, 0.5, x - w * 0.2, 0.08, fz - side * 0.3, mat(0xb9b2a0, 0.95));   /* a concrete step at the door */
    if (side < 0 && x !== 0.5) {   /* the north houses have a small porch: a zinc roof on two posts with fretwork */
      const px = x - w * 0.2, pz = fz + 1.05, proof = box(1.9, 0.07, 1.25, px, 2.55, pz - 0.05, zinc); proof.geometry = roofUV(proof.geometry, 0.8, 1.2);
      for (const dx of [-0.85, 0.85]) { box(0.1, 2.5, 0.1, px + dx, 1.25, pz + 0.5, mat(0xece3c8)); }
      const fv = fretValance(1.8, '#f1ead6', 'cross'); fv.position.set(px, 2.38, pz + 0.55); g.add(fv);
    }
    if (i % 2 === 0) { const wd = waterDrum(i % 4 === 0 ? 0x2f5f86 : 0x7a2f2a); wd.position.set(x + w * 0.4, 0, fz - side * 0.42); g.add(wd); }
    const gu = gutter(w + 0.6, 0.01, { x, y: h - 0.02, z: fz - side * 0.35 }); g.add(gu);
  };
  [[-15.5, 1], [-7.5, 1], [0.5, 1], [8.5, 1], [16.5, 1]].forEach(([x, s], i) => house(x, -1, 7, i));
  [[-15.5], [-7.5], [0.5], [8.5], [16.5]].forEach(([x], i) => house(x, 1, 7, i + 2));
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
  /* a washing line between two poles across the lane's west end, with a few cloths */
  box(0.12, 2.6, 0.12, -11, 1.3, -2.6, mat(0x5b4a38)); wall(-11.1, -2.7, -10.9, -2.5); box(0.12, 2.6, 0.12, -11, 1.3, 2.6, mat(0x5b4a38)); wall(-11.1, 2.5, -10.9, 2.7);
  box(0.02, 0.02, 5.2, -11, 2.5, 0, mat(0xdddddd));
  hangLine(g, { x: -11, y: 2.46, z: -2.3, length: 4.6, along: 'z', seed: 3 });   /* real washing, from the shared builder (engine/laundry.js) */
  /* the shop radio on the counter: a real 1950s wooden radio (a CC BY model, src/props.js); its dial glows when it plays */
  const radio = new THREE.Group(); radio.position.set(0.5, 0.98, -3.3); g.add(radio);
  const glow = []; const light = new THREE.PointLight(0xffc060, 0, 1.6); light.position.set(0.1, 0.2, 0.3); radio.add(light);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.2), mat(0x6a4a2a, 0.7)); stand.position.y = 0.11; radio.add(stand);   /* a plain box until the model arrives */
  radioHolder(radio, (o) => { stand.visible = false; o.traverse((m) => { if (m.isMesh && m.material && m.material.map) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(0xffd890); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0; glow.push(m.material); } }); });
  const reveal = { radio: (k) => { const u = Math.min(1, k * 3); for (const m of glow) m.emissiveIntensity = 0.55 * u; light.intensity = 1.4 * u; radio.rotation.z = Math.sin(k * 40) * 0.004 * u; } };
  /* Cecil's bicycle, a real roadster (a CC BY model), leaning at the south wall of the lane near where he stands; Cecil is a bicycle courier */
  bikeHolder(g, 6.4, 3.05, Math.PI / 2); wall(5.5, 2.85, 7.3, 3.25);
  /* one brown yard dog that wanders the east end of the lane (engine/dogs.js; the model needs a credit, in the Credits panel) */
  const dog = yardDog({ points: [[16, 2.3], [19, 1.4], [17.5, -1.6]], seed: 3 }); g.add(dog);
  const spots = { start: [-14.5, 0], dell: [-9.2, 1.4], hinds: [-1.6, -1.6], cecil: [4.2, 1.4], dawn: [9.4, -1.0], winnie2: [13.4, 1.0] };
  reveal.radio(0);
  return { group: g, ground, WALLS, spots, reveal, dog };
}
