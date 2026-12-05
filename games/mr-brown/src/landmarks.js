/* The two landmarks round Parade, Kingston (Chapter 3 and 4), modelled on photographs held by the National Library of Jamaica (3 December 2026):
   - the Ward Theatre on North Parade: a plastered front with a deep portico of six tall columns with capitals under an entablature and a triangular pediment
     (item 884, the portico and pediment seen over a traffic kiosk, about 1965; the theatre's own page dates it to 1912);
   - Coke Methodist Church on East Parade: a grey stone church with a tall square corner tower, a crenellated top with corner pinnacles, pointed (lancet)
     windows and a low railing along the street (items 1341 and 1490).
   Both are first models from small photographs (the sources are 1965 or older, none is from 1970), so proportions are approximate. No signs or names are
   painted on them. x east, z south, y up. buildParade (src/parade.js) calls buildLandmarks(g, wall, { zinc, trim, conc }). */
import * as THREE from 'three';
import { buildingMat, worldUV, roofUV } from '../../../engine/building-tex.js';
import { jamaicaFlag } from './details.js';
import { palm } from '../../../engine/flora.js';
const mat = (c, r = 0.95, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export function buildLandmarks(g, wall, { zinc, trim, conc }) {
  const box = (w, h, d, x, y, z, m, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };
  const wallBox = (w, h, d, x, y, z, m) => { const o = box(w, h, d, x, y, z, m); o.geometry = worldUV(o.geometry, 2.4); return o; };
  /* ---- the Ward Theatre: its front faces south (+z) over the park ---- */
  {
    const cx = 33, front = -15.6, plaster = buildingMat('plaster', { tint: 0xf1ece0 }), dark = mat(0x2a2622, 0.9);
    wallBox(17, 10.5, 11, cx, 5.25, front - 6.5, plaster); wall(cx - 8.5, front - 12, cx + 8.5, front - 1);   /* the main body behind the portico */
    box(17.4, 0.4, 11.4, cx, 10.7, front - 6.5, trim);   /* its cornice */
    const r = box(16.6, 0.3, 10.6, cx, 11.0, front - 6.5, zinc); r.geometry = roofUV(r.geometry, 0.8, 1.2);
    box(15.4, 0.5, 4.4, cx, 0.25, front + 0.8, conc); box(14.4, 0.4, 3.6, cx, 0.7, front + 0.6, conc);   /* the steps up to the portico */
    for (let i = 0; i < 6; i++) {   /* six tall columns, each with a base, a shaft and a leafy capital block */
      const x = cx - 6.25 + i * 2.5, z = front - 0.2;
      box(1.1, 0.35, 1.1, x, 1.1, z, trim); const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5.6, 20), mat(0xf4efe4, 0.85)); shaft.position.set(x, 4.1, z); g.add(shaft);
      box(1.15, 0.5, 1.15, x, 7.1, z, trim); box(0.8, 0.25, 0.8, x, 6.75, z, trim);
      wall(x - 0.5, z - 0.5, x + 0.5, z + 0.5);
    }
    box(16.2, 0.9, 3.0, cx, 7.85, front - 1.4, trim);   /* the entablature across the columns */
    for (let d = 0; d < 33; d++) box(0.22, 0.2, 0.2, cx - 7.8 + d * 0.49, 7.3, front - 0.1, trim);   /* the row of small blocks (dentils) under the cornice */
    const tri = new THREE.Shape(); tri.moveTo(-8.1, 0); tri.lineTo(8.1, 0); tri.lineTo(0, 2.1); tri.closePath();
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 3.0, bevelEnabled: false }), plaster); ped.position.set(cx, 8.3, front - 2.9); g.add(ped);
    box(3.6, 1.1, 0.18, cx, 8.9, front + 0.1, mat(0xd9d2c0, 0.9));   /* a plain panel in the tympanum where the carved arms are (no carving is made up) */
    for (const dx of [-3.1, 0, 3.1]) { box(1.5, 3.0, 0.15, cx + dx, 2.2, front - 1.5 + 0.0, dark); }   /* three dark doorways behind the columns */
    for (const dx of [-7.2, 7.2]) { box(1.2, 2.2, 0.15, cx + dx, 3.4, front - 0.9, dark); }
  }
  /* ---- Coke Methodist Church: east of the park, its front facing west toward the road ---- */
  {
    const fx = 45, stone = buildingMat('stone', { tint: 0xc9c4b4 }), trimS = mat(0xe4dfd0, 0.9), dark = mat(0x1d1a18, 0.9);
    const lancet = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return new THREE.Mesh(new THREE.ShapeGeometry(s), dark); };
    wallBox(16, 8.4, 10, fx + 8, 4.2, 0, stone); wall(fx, -5, fx + 16, 5);   /* the nave */
    for (const sz of [-1, 1]) { const rf = box(16.4, 0.14, 5.5, fx + 8, 9.9, sz * 2.45, zinc); rf.rotation.x = sz * 0.5; rf.geometry = roofUV(rf.geometry, 0.8, 1.2); }   /* the pitched zinc roof */
    const gable = new THREE.Shape(); gable.moveTo(-5, 0); gable.lineTo(5, 0); gable.lineTo(0, 3.0); gable.closePath();
    const gb = new THREE.Mesh(new THREE.ShapeGeometry(gable), stone); gb.position.set(fx - 0.01, 8.4, 0); gb.rotation.y = -Math.PI / 2; g.add(gb);
    wallBox(3.6, 15, 3.6, fx + 1.6, 7.5, -3.2, stone); wall(fx - 0.2, -5, fx + 3.4, -1.4);   /* the square corner tower, taller than the nave */
    box(4.1, 0.3, 4.1, fx + 1.6, 15.1, -3.2, trimS);
    for (const [px, pz] of [[-0.25, -5.0], [3.45, -5.0], [-0.25, -1.4], [3.45, -1.4]]) { box(0.6, 1.6, 0.6, fx + px, 15.9, -3.2 + (pz + 3.2), stone); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 4), stone); cap.position.set(fx + px, 17.0, pz); cap.rotation.y = Math.PI / 4; g.add(cap); }   /* four corner pinnacles */
    for (let k = 0; k < 6; k++) { box(0.4, 0.5, 0.4, fx + 0.4 + k * 0.58, 15.55, -4.85, stone); box(0.4, 0.5, 0.4, fx + 0.4 + k * 0.58, 15.55, -1.55, stone); }   /* the crenellated parapet */
    for (const [wx, wz, ry] of [[fx - 0.02, -3.2, -Math.PI / 2], [fx + 1.6, -5.02, Math.PI], [fx + 1.6, -1.38, 0]]) for (const wy of [4.6, 9.4, 12.4]) { const l = lancet(0.7, wy > 9 ? 1.9 : 1.6); l.position.set(wx, wy, wz); l.rotation.y = ry; g.add(l); }   /* lancet windows up the tower */
    const big = lancet(2.0, 5.2); big.position.set(fx - 0.02, 2.0, 2.0); big.rotation.y = -Math.PI / 2; g.add(big);   /* the large pointed window in the front gable */
    const door = lancet(1.5, 3.2); door.position.set(fx - 0.02, 0.0, -0.3); door.rotation.y = -Math.PI / 2; g.add(door);
    for (const sz of [-1, 1]) for (let k = 0; k < 4; k++) { const l = lancet(0.9, 3.4); l.position.set(fx + 3.5 + k * 3.2, 2.3, sz * 5.02); l.rotation.y = sz > 0 ? 0 : Math.PI; g.add(l); }   /* four tall lancets down each side */
    /* the railing along the street: a low wall, a white rail and slim white pickets (the photographs show a white railing), with a gap for the gate */
    const wh = mat(0xf0ece2, 0.8), pg = new THREE.CylinderGeometry(0.025, 0.025, 0.9, 5); pg.translate(0, 0.75, 0);
    const pk = [], fenceX = 42.6;
    for (const [z0, z1] of [[-9, -1.2], [1.2, 9]]) { const len = z1 - z0; for (const ez of [z0, z1]) box(0.12, 0.9, 0.12, fenceX, 0.75, ez, conc);   /* a post at each end holds the rail */ box(0.2, 0.3, len, fenceX, 0.15, (z0 + z1) / 2, conc); box(0.06, 0.06, len, fenceX, 1.1, (z0 + z1) / 2, wh); wall(fenceX - 0.12, z0, fenceX + 0.12, z1); for (let b = 0; b <= Math.floor(len / 0.18); b++) pk.push([fenceX, z0 + b * 0.18]); }
    const im = new THREE.InstancedMesh(pg, wh, pk.length), M = new THREE.Matrix4(); pk.forEach(([x, z], n) => { M.makeTranslation(x, 0, z); im.setMatrixAt(n, M); }); im.userData.noAudit = true; g.add(im);
  }
  /* ---- the Bank of Jamaica: south of the park, its front facing north over the lawn (a 1960s Kingston film frame, 3 min 37 s, docs/games/mr-brown.md):
     a pale cream concrete building of three floors, the first floor an open loggia on tall square columns, a wide stair up to the doors, three
     flags on the roof, red-flowered beds and a palm in front. No lettering is painted (the real sign is not copied). First model from one small frame. ---- */
  {
    const cx = 33, zc = 13.6, zb = 15.3, cream = buildingMat('render', { tint: 0xf3ecd8 }), dark = mat(0x2a2622, 0.9), glass = mat(0x3a4650, 0.35, { metalness: 0.2 });
    wallBox(22, 8.0, 7.4, cx, 4.0, zb + 3.7, cream); wall(cx - 11, zb, cx + 11, zb + 7.4);   /* the main mass, behind the loggia */
    wallBox(22, 3.4, 9.4, cx, 9.3, zb + 2.7 - 0.0, cream);   /* the top floor, out over the loggia on the columns */
    box(22.6, 0.35, 9.9, cx, 11.15, zb + 2.7, trim); box(22.0, 0.5, 0.3, cx, 11.55, zc - 1.9, trim);   /* the roof slab and its parapet */
    box(14, 0.5, 2.4, cx, 0.25, zc - 1.2, conc); box(12, 0.4, 1.6, cx, 0.7, zc - 1.0, conc);   /* the wide stair to the doors */
    for (let i = 0; i < 6; i++) { const x = cx - 10 + i * 4; box(1.0, 0.3, 1.0, x, 0.15, zc, trim); box(0.8, 7.6, 0.8, x, 3.95, zc, cream); wall(x - 0.45, zc - 0.45, x + 0.45, zc + 0.45); }   /* tall square columns */
    box(22, 0.5, 1.3, cx, 7.85, zc, trim);   /* the beam across them */
    const arch = (w, h, m = dark) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - w / 2); sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); sh.lineTo(-w / 2, 0); return new THREE.Mesh(new THREE.ShapeGeometry(sh), m); };
    const wood = mat(0x4a3220, 0.8), bar = mat(0xf4eee0, 0.8);
    /* every opening is dressed: a moulded surround that stands out from the wall, a deep reveal, the leaves or sashes with their bars, and a sill (facing north, -z) */
    const doorway = (x) => {
      const fr = arch(2.5, 3.75, trim); fr.position.set(x, 0.9, zb - 0.02); fr.rotation.y = Math.PI; g.add(fr);   /* the surround */
      const dk = arch(1.9, 3.3); dk.position.set(x, 0.9, zb - 0.05); dk.rotation.y = Math.PI; g.add(dk);   /* the reveal */
      for (const dx of [-0.46, 0.46]) box(0.88, 2.3, 0.07, x + dx, 2.05, zb - 0.09, wood);   /* two door leaves */
      for (const dx of [-0.46, 0.46]) box(0.6, 1.4, 0.075, x + dx, 2.35, zb - 0.1, glass);   /* each with a glazed panel */
      box(2.0, 0.07, 0.09, x, 3.3, zb - 0.1, bar); box(0.07, 1.2, 0.09, x, 3.85, zb - 0.1, bar);   /* the transom and the fanlight's bar */
      box(0.22, 0.3, 0.12, x, 4.9, zb - 0.06, trim);   /* the keystone */
      box(2.3, 0.1, 0.5, x, 0.95, zb - 0.28, conc); };   /* the threshold */
    const sash = (x, y, z, w, h, rows = 3, cols2 = 2) => {
      box(w + 0.4, h + 0.4, 0.1, x, y, z + 0.03, trim);   /* the frame */
      box(w, h, 0.12, x, y, z - 0.01, glass);
      for (let i = 1; i < cols2; i++) box(0.05, h, 0.14, x - w / 2 + (w * i) / cols2, y, z - 0.03, bar);
      for (let j = 1; j < rows; j++) box(w, 0.05, 0.14, x, y - h / 2 + (h * j) / rows, z - 0.03, bar);
      box(w + 0.6, 0.12, 0.34, x, y - h / 2 - 0.26, z - 0.12, conc); };   /* the sill */
    box(22.0, 0.22, 0.34, cx, 4.45, zb - 0.1, trim);   /* a string course between the doors and the loggia windows */
    for (let i = 0; i < 5; i++) { const x = cx - 8 + i * 4; doorway(x); sash(x, 5.75, zb - 0.06, 1.7, 1.9, 3, 2); }
    box(22.0, 0.22, 0.34, cx, 7.55, zb - 0.1, trim);   /* the loggia's cornice line */
    for (let i = 0; i < 7; i++) sash(cx - 9 + i * 3, 9.5, zc - 0.34 - 0.06, 1.3, 1.5, 3, 2);   /* the top floor's windows */
    for (const dx of [-6, 0, 6]) { const f = jamaicaFlag(4.2, 1.2); f.position.set(cx + dx, 11.3, zc + 3.5); g.add(f); }   /* three flags on the roof */
    const beds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 5), mat(0xc4281f, 0.8), 160), M = new THREE.Matrix4(); let n = 0;
    for (const bx of [cx - 9.5, cx + 9.5]) { box(5.2, 0.25, 1.7, bx, 0.12, zc - 1.7, mat(0x4a3626, 1)); for (let k = 0; k < 80; k++) { M.makeTranslation(bx - 2.4 + (k % 20) * 0.25 + (k % 3) * 0.03, 0.34, zc - 2.4 + Math.floor(k / 20) * 0.4); beds.setMatrixAt(n++, M); } }   /* red-flowered beds */
    beds.userData.noAudit = true; g.add(beds);
    const pm = palm(8, 21); pm.position.set(cx + 12.5, 0, zc - 1.5); g.add(pm);
  }
}
