/* The street (all chapters of the first build): a tree-lined residential street in a middle-class part of Kingston in July 1962. Three kinds of house stand along it: a
   plastered bungalow under a hipped tile roof, a painted board house under a shingle roof with a fretwork veranda, and a flat-roofed block house of the 1950s with
   a breeze-block screen. Each has a low garden wall, a gate, a lawn, a flower bed and a hibiscus hedge. A car stands at the kerb, the print shop is at the corner and a
   dog wanders the pavement. A first stand-in built from simple shapes and the shared engine pieces, NOT modelled on a real street or a 1962 photograph (CLAUDE.md
   rule 3): docs/games/independence/models.md lists that as work to do. x east, z south, y up. The street replaces Mr Brown's zinc-fenced lane (owner, 8 December 2026:
   "i need a different set of houses for this one.. we have other communities beyond zinc fence etc"; "lets base this one perhaps on a middle class family"). */
import * as THREE from 'three';
import { buildingMat, worldUV, roofUV } from '../../../engine/building-tex.js';
import { paintedBoards } from '../../../engine/house-detail.js';
import { groundTex, pavementTex } from '../../../engine/ground.js';
import { mangoTree, palm, bush, poinciana } from '../../../engine/flora.js';
import { yardDog } from '../../../engine/dogs.js';
import { batchStill } from '../../../engine/batch.js';
import { car } from '../../../engine/cars.js';
import { bikeHolder } from './props.js';
import { louvreWindow, panelDoor, jamaicaFlag, fretValance, utilityPole, wire, solid, tradeSign } from './details.js';
const mat = (c, r = 0.9, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
const ROAD = 3.0, WALL_Z = 4.4;   /* the roadway is 6 m wide; the garden walls stand at 4.4 m from the middle; the player walks on the road and the pavements */

/* a hipped roof (four slopes and a short ridge along x): the eave rectangle w by d (centred, plus `over`), rising `rise` */
export function hipGeo(w, d, rise, over = 0.45) {
  const ex = w / 2 + over, ez = d / 2 + over, rl = Math.max(0.1, ex - ez), P = (x, y, z) => [x, y, z];
  const A = P(-ex, 0, -ez), B = P(ex, 0, -ez), C = P(ex, 0, ez), D = P(-ex, 0, ez), R1 = P(-rl, rise, 0), R2 = P(rl, rise, 0);
  const tris = [[D, C, R2], [D, R2, R1], [B, A, R1], [B, R1, R2], [A, D, R1], [C, B, R2]];   /* front, back, left, right slopes, wound to face outwards */
  const pos = new Float32Array(tris.length * 9); tris.forEach((t, i) => t.forEach((v, k) => pos.set(v, i * 9 + k * 3)));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeVertexNormals(); return roofUV(g, 0.9, 1.3);
}


/* railings drawn on a canvas and hung on a plane (a textured strip, as the bunting): iron pickets with spear tips and rails, a chain-link fence, a gate with a scroll (NLJ 165, 853) */
function railCanvas(kind) {
  const W = 256, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.clearRect(0, 0, W, H);
  const iron = '#1d1d1f';
  if (kind === 'chain') {
    x.strokeStyle = 'rgba(150,154,156,0.85)'; x.lineWidth = 3; const s = 26;
    for (let k = -H; k < W + H; k += s) { x.beginPath(); x.moveTo(k, 20); x.lineTo(k + H, 20 + H); x.stroke(); x.beginPath(); x.moveTo(k + H, 20); x.lineTo(k, 20 + H); x.stroke(); }
    x.fillStyle = '#6d7173'; x.fillRect(0, 0, W, 22); x.fillRect(0, H - 14, W, 14);
  } else {
    x.fillStyle = iron; const n = 5;
    for (let k = 0; k < n; k++) { const px = (k + 0.5) * W / n; x.fillRect(px - 4, 34, 8, H - 34); x.beginPath(); x.moveTo(px - 8, 34); x.lineTo(px, 0); x.lineTo(px + 8, 34); x.closePath(); x.fill(); }   /* pickets with spear tips */
    x.fillRect(0, 70, W, 12); x.fillRect(0, H - 40, W, 12);   /* top and bottom rails */
    if (kind === 'gate') { x.strokeStyle = iron; x.lineWidth = 7; for (let k = 0; k < n; k += 1) { const px = (k + 0.5) * W / n; x.beginPath(); x.arc(px, 140, 20, 0, Math.PI * 2 * 0.8); x.stroke(); } }   /* scrolls */
  }
  return c;
}
const RAIL_TEX = {};
const IRON = 'iron', CHAIN = 'chain', GATE = 'gate', GATE_PLAIN = 'iron';
function fenceMat(kind, len) {
  const t = (RAIL_TEX[kind] = RAIL_TEX[kind] || (() => { const tx = new THREE.CanvasTexture(railCanvas(kind)); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.anisotropy = 4; return tx; })()).clone();
  t.needsUpdate = true; t.repeat.set(kind === 'gate' ? 1 : len / 0.55, 1);
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.2 });
}

export function buildStreet(root) {
  const g = new THREE.Group(); root.add(g);
  const box = (w, h, d, x, y, z, m, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const WALLS = [], wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  /* ground: grass under everything, the asphalt road with its kerbs, and a concrete pavement each side */
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), new THREE.MeshStandardMaterial({ map: groundTex('grass', [28, 14], [92, 128, 64]), roughness: 1 })); grass.rotation.x = -Math.PI / 2; g.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(60, ROAD * 2), new THREE.MeshStandardMaterial({ map: groundTex('asphalt', [12, 1.2], [84, 83, 80]), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.y = 0.012; g.add(road);
  const slab = mat(0xffffff, 0.95, { map: pavementTex(60, 1.4) });   /* paving slabs (engine/ground.js) */
  for (const s of [-1, 1]) { box(60, 0.012, 1.4, 0, 0.012, s * (ROAD + 0.7), slab); box(60, 0.14, 0.14, 0, 0.07, s * ROAD, mat(0xcfc9ba, 0.9)); }
  const paintedPaler = [[244, 226, 196], [226, 236, 224], [240, 214, 214], [216, 230, 240], [242, 238, 214]];   /* the cream, mint, rose, pale blue and ivory of 1960s paint */
  const roofRed = buildingMat('clay', { tint: 0xd9b8a4, side: THREE.DoubleSide }), shingle = buildingMat('shingle', { tint: 0xa89a86, side: THREE.DoubleSide });
  const treeList = [], wireList = [];   /* every tree and every power-line wire, for the audit (a tree must never touch a wire) */
  const yards = [];   /* each house's gate, for the autoplayer and the tests */
  /* one house of a kind at x on a side (-1 north, +1 south). Built facing +z with its front face at z = 0 and its body behind it (z from -d to 0), then turned to face the street. */
  function house(x, side, kind, i) {
    const h = new THREE.Group(), W = kind === 'c' ? 7.8 : 7.2, D = 6.4, H = kind === 'c' ? 2.9 : 3.1, tint = paintedPaler[(i * 2 + (side > 0 ? 1 : 0)) % paintedPaler.length];
    const trim = solid(0xf4efe0, 0.8), door = [0x3f6b4a, 0x7a3a2f, 0x2f4f73, 0x8a6a2f][i % 4];
    let body;
    if (kind === 'b') { body = box(W, H, D, 0, H / 2, -D / 2, paintedBoards({ paint: tint, boards: 8, wear: 0.15, seed: i + 3 }), h); }
    else { body = box(W, H, D, 0, H / 2, -D / 2, buildingMat('render', { tint: new THREE.Color(tint[0] / 255, tint[1] / 255, tint[2] / 255).getHex() }), h); }
    body.geometry = worldUV(body.geometry, 2);
    /* roof */
    if (kind === 'a') { const r = new THREE.Mesh(hipGeo(W, D, 1.5), roofRed); r.position.set(0, H, -D / 2); h.add(r); }
    else if (kind === 'b') {   /* a shingle gable, its ridge along x, with board gable ends */
      const pitch = 0.5, run = D / 2 + 0.5, rise = Math.tan(pitch) * run;
      for (const s of [-1, 1]) { const r = box(W + 0.7, 0.07, run / Math.cos(pitch), 0, H + rise / 2, -D / 2 + s * run / 2, shingle, h); r.rotation.x = s * pitch; r.geometry = roofUV(r.geometry, 0.8, 1.2); }
      const tri = new THREE.Shape(); tri.moveTo(-D / 2, 0); tri.lineTo(D / 2, 0); tri.lineTo(0, rise); tri.closePath();
      for (const e of [-1, 1]) { const gb = new THREE.Mesh(new THREE.ShapeGeometry(tri), paintedBoards({ paint: tint, boards: 6, wear: 0.15, seed: i + 5 })); gb.position.set(e * (W / 2 + 0.01), H, -D / 2); gb.rotation.y = e * Math.PI / 2; h.add(gb); }
    } else { box(W + 0.5, 0.18, D + 0.5, 0, H + 0.09, -D / 2, mat(0xe9e4d4, 0.9), h); }   /* a flat concrete roof slab with a deep edge */
    /* the veranda or canopy in front */
    const vd = kind === 'c' ? 1.7 : 2.2;
    box(W, 0.2, vd, 0, 0.1, vd / 2, mat(0xc9c2b0, 0.95), h);   /* the floor slab */
    if (kind === 'c') {
      box(W + 0.4, 0.14, vd + 0.3, 0, H - 0.05, vd / 2, mat(0xf0ebdc, 0.9), h);   /* a flat canopy over the front */
      for (const px of [-W / 2 + 0.2, W / 2 - 0.2]) box(0.16, H - 0.2, 0.16, px, (H - 0.2) / 2 + 0.2, vd - 0.15, mat(0xf0ebdc, 0.85), h);
      /* a screen wall of breeze blocks (the open pierced blocks of the 1950s) along one side of the porch */
      const bw = box(2.6, 1.7, 0.2, W / 2 - 1.6, 1.05, vd - 0.05, mat(0xe6dfcc, 0.95), h);
      for (let u = 0; u < 6; u++) for (let v = 0; v < 4; v++) { const hole = box(0.2, 0.2, 0.22, W / 2 - 2.6 + 0.2 + u * 0.4, 0.4 + v * 0.4, vd - 0.05, mat(0x2c2a26, 1), h); hole.position.y += 0.0; }
      bw.userData.soft = true;
    } else {
      const roofV = box(W + 0.3, 0.07, vd + 0.5, 0, H - 0.25, vd / 2 + 0.1, kind === 'a' ? roofRed : shingle, h); roofV.rotation.x = 0.1; roofV.geometry = roofUV(roofV.geometry, 0.8, 1.2);
      for (const px of [-W / 2 + 0.15, 0, W / 2 - 0.15]) box(0.14, H - 0.55, 0.14, px, (H - 0.55) / 2 + 0.2, vd - 0.12, trim, h);   /* square posts */
      box(W, 0.5, 0.05, 0, 0.5, vd - 0.1, mat(tint.length ? 0xf6f2e4 : 0xffffff, 0.85), h);   /* a solid low rail */
      const fv = fretValance(W - 0.3, '#f6f2e4', kind === 'b' ? 'scallop' : 'diamond'); fv.position.set(0, H - 0.5, vd - 0.1); h.add(fv);   /* fretwork under the veranda eave */
    }
    /* front door and two louvre windows, a step to the door */
    const dr = panelDoor(0.95, 2.1, door); dr.position.set(kind === 'c' ? -W * 0.25 : 0, 1.35, 0.04); h.add(dr);
    for (const wx of kind === 'c' ? [W * 0.12, W * 0.34] : [-W * 0.3, W * 0.3]) { const wn = louvreWindow(1.0, 1.0, { frame: door }); wn.position.set(wx, 1.8, 0.05); h.add(wn); }
    box(1.5, 0.12, 0.5, kind === 'c' ? -W * 0.25 : 0, 0.06, vd + 0.25, mat(0xb9b2a0, 0.95), h);   /* steps */
    h.position.set(x, 0, side * (WALL_Z + 2.8 + vd)); h.rotation.y = side < 0 ? 0 : Math.PI; g.add(h);
    const zf = side * (WALL_Z + 2.8 + vd), zb = zf - side * (D + 0.2) * -1;   /* front face z, and the back of the body (away from the street) */
    const zb2 = side < 0 ? zf - D : zf + D; wall(x - W / 2, Math.min(zf, zb2), x + W / 2, Math.max(zf, zb2));
    /* the garden: a lawn, a low wall with a gate, a flower bed under the veranda, a hedge of hibiscus along the wall */
    const gz = side * WALL_Z, lawn = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 2.6 + vd - 2.2), new THREE.MeshStandardMaterial({ map: groundTex('grass', [2, 1], [104, 142, 70]), roughness: 1 }));
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(x, 0.02, side * (WALL_Z + 1.3)); g.add(lawn);
    /* the boundary, as in the photographs (NLJ 165 "A house in East Kingston": an iron railing on a low plastered base between tall square piers with caps, and a scrolled iron gate;
       NLJ 853 "Mona Heights, built around 1960": a chain-link fence on a low base between square concrete piers). Never a solid slab wall. */
    const wm = buildingMat('render', { tint: 0xf4efe0 }), cap = mat(0xe8e2d0, 0.85), fenceTex = kind === 'c' ? CHAIN : IRON;
    for (const [a, b] of [[x - 4.25, x - 0.8], [x + 0.8, x + 4.25]]) {
      const L = b - a - 0.34, mx = (a + b) / 2;
      const bw = box(L, 0.36, 0.2, mx, 0.18, gz, wm); bw.geometry = worldUV(bw.geometry, 1.5); box(L, 0.04, 0.26, mx, 0.38, gz, cap);   /* the low base and its coping */
      const rail = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.85), fenceMat(fenceTex, L)); rail.position.set(mx, 0.4 + 0.425, gz); g.add(rail);
      wall(a, gz - 0.1, b, gz + 0.1);
    }
    for (const px of kind === 'c' ? [x - 0.8, x + 0.8, x + 4.25] : [x - 0.8, x + 0.8, x + 4.25]) {   /* the tall square piers: capped, with a ball on the old houses */
      const ph = kind === 'c' ? 1.15 : 1.4, pw = box(0.34, ph, 0.34, px, ph / 2, gz, wm); pw.geometry = worldUV(pw.geometry, 1.5);
      box(0.44, 0.07, 0.44, px, ph + 0.035, gz, cap); if (kind !== 'c') { const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), cap); ball.position.set(px, ph + 0.14, gz); g.add(ball); }
      wall(px - 0.17, gz - 0.17, px + 0.17, gz + 0.17);
    }
    if (x === -17) { const px = x - 4.25, ph = kind === 'c' ? 1.15 : 1.4; const pw = box(0.34, ph, 0.34, px, ph / 2, gz, wm); box(0.44, 0.07, 0.44, px, ph + 0.035, gz, cap); wall(px - 0.17, gz - 0.17, px + 0.17, gz + 0.17); }
    const gate = new THREE.Group(), leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.85), fenceMat(kind === 'c' ? GATE_PLAIN : GATE, 0.78)); leaf.position.set(0.39, 0.0, 0); gate.add(leaf);   /* the gate, ajar: iron pickets and a scroll */
    gate.position.set(x - 0.62, 0.42 + 0.0, gz); leaf.position.y = 0.425; gate.position.y = 0.0; gate.rotation.y = side * 0.9; g.add(gate);
    /* flowers: a bed of red, yellow, pink and white blooms along the foot of the veranda, and a hibiscus hedge behind the wall */
    const bloom = [0xd9232d, 0xf4c20d, 0xf06292, 0xf6f2e4, 0xe8642c];
    for (let k = 0; k < 14; k++) {
      const fx = x - 3.2 + k * 0.46 + ((k * 37) % 5) * 0.03, fz = side * (WALL_Z + 2.3 + vd * 0.0 + (k % 2) * 0.28);
      const stem = box(0.04, 0.26, 0.04, fx, 0.16, fz, mat(0x3d7a3a, 0.9)); const flo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat(bloom[(k + i) % bloom.length], 0.8)); flo.position.set(fx, 0.34, fz); flo.scale.set(1, 0.7, 1); g.add(flo);
    }
    for (const hx of [x - 3.0, x + 3.0]) { const hb = bush(i * 3 + (hx > x ? 1 : 2), 1.0); hb.position.set(hx, 0, side * (WALL_Z + 0.55)); g.add(hb); wall(hx - 0.4, side * (WALL_Z + 0.55) - 0.4, hx + 0.4, side * (WALL_Z + 0.55) + 0.4); }
    yards.push({ x, z: gz, side, kind });
  }
  const KINDS = ['a', 'b', 'c', 'a', 'b'];
  [-17, -8.5, 0, 8.5, 17].forEach((x, i) => house(x, -1, KINDS[i], i));   /* the north side */
  [-17, -8.5, 0, 8.5, 17].forEach((x, i) => house(x, 1, KINDS[(i + 2) % 5], i + 5));   /* the south side */
  for (const [x, s, seed] of [[-14.4, 1, 2], [-5.9, -1, 6], [2.6, 1, 8], [11.1, -1, 3]]) { const tz = s * (WALL_Z + 1.3), t = poinciana(4.8, seed); t.position.set(x, 0, tz); g.add(t); treeList.push(t); wall(x - 0.3, tz - 0.3, x + 0.3, tz + 0.3); }   /* a flowering tree in four front gardens (owner, 8 December 2026: the trees belong in the yards, not on the pavements) */
  /* a 1960s car at the north kerb (engine/cars.js: a Morris Oxford, a family saloon of the years) */
  { const c = car('morrisOxford', { colour: 0x335e45 }); c.position.set(-14.4, 0, -ROAD + 0.95); c.rotation.y = 0; g.add(c); wall(-16.6, -ROAD + 0.1, -12.2, -ROAD + 1.8); }
  /* utility poles on the south pavement, three wires between them, and a street lamp at each pole */
  const poles = [-12.75, -4.2, 4.2, 12.75, 21].map((px) => { const pl = utilityPole(8.4); pl.position.set(px, 0, ROAD + 0.75); pl.rotation.y = Math.PI / 2; g.add(pl); wall(px - 0.18, ROAD + 0.55, px + 0.18, ROAD + 0.95); pl.updateMatrixWorld(true); return pl; });
  for (let k = 0; k < poles.length - 1; k++) for (let w = 0; w < 3; w++) wireList.push(wire(g, poles[k].localToWorld(poles[k].userData.pts[w].clone()), poles[k + 1].localToWorld(poles[k + 1].userData.pts[w].clone()), 0.4));
  /* the bunting of July 1962 (Chapter 2) and the national flag on a pole (Chapter 3). A textured strip, as Kendal's; the colours are the flag's: black, gold and green */
  const bunting = new THREE.Group(); bunting.visible = false; g.add(bunting);
  const bc2 = document.createElement('canvas'); bc2.width = 1024; bc2.height = 96; { const x = bc2.getContext('2d'), cols = ['#111111', '#fed100', '#009b3a'], sag = (u) => 8 + 22 * 4 * u * (1 - u);
    x.strokeStyle = '#2b2b2b'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 64; k++) { const u = k / 64; k ? x.lineTo(u * 1024, sag(u)) : x.moveTo(0, sag(u)); } x.stroke();
    for (let n = 0; n < 24; n++) { const u0 = (n + 0.15) / 24, u1 = (n + 0.85) / 24, um = (u0 + u1) / 2; x.fillStyle = cols[n % 3]; x.beginPath(); x.moveTo(u0 * 1024, sag(u0)); x.lineTo(u1 * 1024, sag(u1)); x.lineTo(um * 1024, sag(um) + 46); x.closePath(); x.fill(); } }
  const btex = new THREE.CanvasTexture(bc2); btex.colorSpace = THREE.SRGBColorSpace;
  for (const bx of [-15, -6, 4, 12.5]) { const strip = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.66), new THREE.MeshStandardMaterial({ map: btex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85 })); strip.position.set(bx, 3.7, 0); strip.rotation.y = Math.PI / 2; bunting.add(strip); }
  const flagPole = jamaicaFlag(6.2, 1.5); flagPole.position.set(-21.4, 0, ROAD + 0.7); flagPole.visible = false; g.add(flagPole); wall(-21.6, ROAD + 0.5, -21.2, ROAD + 0.9);
  const flagWave = (t) => { if (flagPole.visible) flagPole.userData.flag.userData.wave(t); fireTick(t); };
  /* the bonfire of 6 August 1962 (chapter 6, at night): a stack of wood and a flickering fire with its own light, at the east end of the lane. Hidden otherwise. */
  const fireG = new THREE.Group(); fireG.position.set(16, 0, 0); fireG.visible = false; g.add(fireG);
  const flames = []; { const lg = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 1 });
    for (let k = 0; k < 9; k++) { const lgm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.2, 7), lg); lgm.position.set(Math.cos(k * 0.7) * 0.28, 0.32, Math.sin(k * 0.7) * 0.28); lgm.rotation.set(Math.sin(k) * 0.5, k * 0.7, 0.9 - (k % 3) * 0.3); fireG.add(lgm); }
    for (const [h, r, c, ox, oz] of [[1.35, 0.46, 0xff5a14, 0, 0], [1.7, 0.2, 0xff6a1c, 0.22, 0.1], [1.45, 0.18, 0xff7a20, -0.2, 0.16], [1.55, 0.2, 0xff5a14, 0.05, -0.24], [1.1, 0.34, 0xffa21e, 0, 0], [0.9, 0.16, 0xffc040, -0.12, -0.1], [0.75, 0.22, 0xffe070, 0, 0]]) { const fl = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.88, depthWrite: false })); fl.position.set(ox, 0.5 + h / 2, oz); fl.userData.h = h; fireG.add(fl); flames.push(fl); } }
  const fireLight = new THREE.PointLight(0xff8a3a, 0, 15, 1.5); fireLight.position.set(0, 1.4, 0); fireG.add(fireLight);
  const fireTick = (t) => { if (!fireG.visible) return; flames.forEach((f, i) => { const s = 0.85 + 0.2 * Math.sin(t * (9 + i * 3) + i) + 0.08 * Math.sin(t * 23 + i * 2); f.scale.set(1 + 0.08 * Math.sin(t * 11 + i), s, 1 + 0.08 * Math.cos(t * 13 + i)); }); fireLight.intensity = 2.4 + 0.5 * Math.sin(t * 17) + 0.3 * Math.sin(t * 29); };
  const reveal = {
    fire: (k) => { fireG.visible = k > 0.001; fireG.scale.setScalar(Math.max(0.01, Math.min(1, k))); if (!fireG.visible) fireLight.intensity = 0; },
    bunting: (k) => { bunting.visible = k > 0.001; bunting.children.forEach((c, i) => { c.visible = k >= (i + 1) / bunting.children.length - 0.0001 || k >= 1; }); },
    flag: (k) => { flagPole.visible = k > 0.001; flagPole.userData.flag.position.y = 0.25 + 5.45 * Math.min(1, k); },
    paper: () => {},
  };
  /* Cliff's bicycle (a Scout's roadster, a CC BY model) leans on the south garden wall, and the family dog wanders the pavement at the east end */
  bikeHolder(g, 6.4, ROAD + 0.55, Math.PI / 2); wall(5.5, ROAD + 0.35, 7.3, ROAD + 0.75);
  const dog = yardDog({ points: [[14, ROAD + 0.8], [18, ROAD + 0.9], [16, 1.6]], seed: 3 }); g.add(dog);
  const spots = { start: [-17.5, 0] };
  /* the still scenery is joined into a few meshes by material (engine/batch.js; Mr Brown's lane went from 727 draw calls to 309 this way, 8 December 2026). What the game moves, shows or recolours stays apart; dev test views leave it alone, as Mr Brown's do. */
  if (!/[?&](test|nobatch)\b/.test(location.search)) { g.traverse((o) => { if (o.isMesh && !o.visible) o.userData.noBatch = true; }); batchStill(g, [dog, bunting, flagPole, fireG, ...yards.map((y) => y.gate).filter(Boolean)], { lines: true }); }
  return { group: g, trees: treeList, wires: wireList, ground: grass, WALLS, spots, reveal, dog, yards, flagWave, bounds: { x0: -22, x1: 22, z0: -4.4, z1: 4.4 }, ROAD, WALL_Z };
}
