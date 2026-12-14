/* Uncle Roy's print and sign shop, now in the town centre (src/town.js). Modelled on NLJ 222 "Burrows Printery" (a Kingston printery: a two-storey timber building, louvred and block
   ground floor, painted boards and sash windows with shutters above, a hipped corrugated-iron roof). A shop hatch with a propped louvre flap and a deep sill takes the place of a counter. */
import * as THREE from 'three';
import { buildingMat, worldUV } from '../../../engine/building-tex.js';
import { paintedBoards } from '../../../engine/house-detail.js';
import { radioHolder } from '../../../engine/prop-models.js';
import { louvreWindow, panelDoor, solid, tradeSign } from './details.js';
import { hipGeo } from './street.js';

const mat = (c, r = 0.9, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export function zincTex() {   /* corrugated iron, ribs running down the slope: a ribbed canvas */
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); for (let k = 0; k < 8; k++) { const g2 = x.createLinearGradient(k * 16, 0, k * 16 + 16, 0); g2.addColorStop(0, '#8d9396'); g2.addColorStop(0.5, '#c4c9cb'); g2.addColorStop(1, '#7c8184'); x.fillStyle = g2; x.fillRect(k * 16, 0, 16, 128); }
  for (let q = 0; q < 40; q++) { x.fillStyle = `rgba(110,70,40,${Math.random() * 0.15})`; x.fillRect(Math.random() * 128, Math.random() * 128, 3, 12); }   /* rust streaks */
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/* the inside of the shop, painted for the hatch: a dim back wall, a rack of type cases with brass pulls, reams of paper and a hanging lamp's warm pool.
   It is a picture on the hatch, not a room (the hatch is seen from the street and in the two close looks at the sill), so it glows a little on its own. */
function hatchInside() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 248; const x = c.getContext('2d');
  const bg = x.createRadialGradient(300, 30, 10, 300, 90, 330); bg.addColorStop(0, '#6a5034'); bg.addColorStop(0.5, '#3a2b1d'); bg.addColorStop(1, '#1e1610'); x.fillStyle = bg; x.fillRect(0, 0, 512, 248);
  x.fillStyle = '#2a1d12'; x.fillRect(0, 196, 512, 52);   /* the far bench */
  for (let col = 0; col < 3; col++) for (let row = 0; row < 6; row++) {   /* the type case rack: shallow drawers with brass pulls */
    const X = 26 + col * 70, Y = 40 + row * 25; x.fillStyle = row % 2 ? '#5a3f26' : '#634529'; x.fillRect(X, Y, 64, 21); x.strokeStyle = '#2a1c10'; x.lineWidth = 2; x.strokeRect(X, Y, 64, 21);
    x.fillStyle = '#c9a24e'; x.fillRect(X + 26, Y + 8, 12, 4);
  }
  for (let k = 0; k < 4; k++) { x.fillStyle = ['#e9e2cf', '#ddd4bd', '#efe8d6', '#d6cdb4'][k]; x.fillRect(270 + k * 4, 168 - k * 14, 90, 13); }   /* reams of paper on the bench */
  x.fillStyle = '#1a140e'; x.fillRect(400, 60, 70, 136); x.fillStyle = '#2c241b'; x.fillRect(408, 70, 54, 40);   /* a tall press in the corner */
  x.strokeStyle = '#3a2c1e'; x.lineWidth = 3; x.beginPath(); x.moveTo(320, 0); x.lineTo(320, 22); x.stroke();
  const lamp = x.createRadialGradient(320, 30, 2, 320, 30, 46); lamp.addColorStop(0, 'rgba(255,214,140,0.95)'); lamp.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = lamp; x.fillRect(270, 0, 100, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 });
}
export function printery(g, face, wall) {
  const box = (w, h, d, x, y, z, m, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const sh = new THREE.Group(), SW = 7.4, SD = 7.0, H1 = 2.9, H2 = 2.4, blue = 0x2f5f86;
    const lo = box(SW, H1, SD, 0, H1 / 2, -SD / 2, buildingMat('render', { tint: 0xe4dcc4 }), sh); lo.geometry = worldUV(lo.geometry, 2);
    box(SW + 0.12, 0.14, 0.1, 0, H1 + 0.02, 0.01, solid(0xf2ecd8, 0.8), sh);   /* the band between the floors */
    box(SW, H2, SD, 0, H1 + H2 / 2, -SD / 2, paintedBoards({ paint: [196, 212, 196], boards: 14, wear: 0.2, seed: 11 }), sh);   /* the upper floor, painted boards */
    const zinc = new THREE.MeshStandardMaterial({ map: zincTex(), roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide }), roof = new THREE.Mesh(hipGeo(SW, SD, 1.6, 0.5), zinc); roof.position.set(0, H1 + H2, -SD / 2); sh.add(roof);
    for (const wx of [-2.4, 0, 2.4]) { const wn = louvreWindow(0.95, 1.25, { frame: 0xf2ecd8 }); wn.position.set(wx, H1 + 1.25, 0.05); sh.add(wn); }   /* sash-height windows with their shutters */
    const dr = panelDoor(0.95, 2.1, blue); dr.position.set(-2.75, 1.15, 0.04); sh.add(dr);
    const wn2 = louvreWindow(0.9, 1.3, { frame: blue }); wn2.position.set(3.05, 1.7, 0.05); sh.add(wn2);
    /* the hatch: a dark opening in the wall, a deep sill on two timber brackets, and the louvre flap propped up on iron stays */
    const hx = 0.8, hw = 2.8; box(hw, 1.35, 0.02, hx, 0.95 + 0.675, 0.011, hatchInside(), sh);   /* the shop seen through the hatch: type cases, paper and a lamp (12 December 2026: a flat black panel read as a hole in every close look) */
    for (const s2 of [-1, 1]) box(0.08, 1.45, 0.05, hx + s2 * (hw / 2 + 0.04), 1.65, 0.03, solid(0xf2ecd8, 0.8), sh);
    box(hw + 0.2, 0.08, 0.05, hx, 2.34, 0.03, solid(0xf2ecd8, 0.8), sh);
    box(hw + 0.3, 0.07, 0.36, hx, 0.93, 0.18, solid(0x8a6c48, 0.85), sh);   /* the sill */
    for (const s2 of [-1, 1]) { const br = box(0.06, 0.3, 0.06, hx + s2 * (hw / 2 - 0.25), 0.74, 0.1, solid(0x6a4a2a, 0.85), sh); }
    const flap = louvreWindow(hw, 0.95, { frame: blue, open: 0.2 }); const hinge = new THREE.Group(); hinge.position.set(hx, 2.3, 0.04); hinge.rotation.x = -1.25; flap.position.set(0, -0.475, 0); hinge.add(flap); sh.add(hinge);
    for (const s2 of [-1, 1]) box(0.02, 0.02, 0.84, hx + s2 * (hw / 2 - 0.12), 2.04, 0.45, solid(0x1d1d1f, 0.6), sh);   /* iron stays from the wall to the flap */
    const sg = tradeSign(3.4, 0.5, 0xd9c27a, 'PRINTING & SIGNS'); sg.position.set(hx, 2.62, 0.07); sh.add(sg);
    sh.position.set(0, 0, face); sh.rotation.y = 0; g.add(sh); wall(-SW / 2, face - SD, SW / 2, face);   /* north side: its front faces +z (the street) */
    wall(hx - hw / 2 - 0.15, face - 0.1, hx + hw / 2 + 0.15, face + 0.4);   /* the sill */
    const radioSpot = new THREE.Group(); radioSpot.position.set(0.4, 0.97, face + 0.2); g.add(radioSpot);

  /* the shop radio on the sill: a real 1950s wooden radio (a CC BY model, src/props.js); its dial glows when it plays */
  const radio = radioSpot, glow = []; const light = new THREE.PointLight(0xffc060, 0, 1.6); light.position.set(0.1, 0.2, 0.3); radio.add(light);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.2), mat(0x6a4a2a, 0.7)); stand.position.y = 0.11; radio.add(stand);
  radioHolder(radio, (o) => { stand.visible = false; o.traverse((m) => { if (m.isMesh && m.material && m.material.map) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(0xffd890); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0; glow.push(m.material); } }); });
  return { shop: sh, radio: (k) => { const u = Math.min(1, k * 3); for (const m of glow) m.emissiveIntensity = 0.55 * u; light.intensity = 1.4 * u; }, keep: [radioSpot] };
}
