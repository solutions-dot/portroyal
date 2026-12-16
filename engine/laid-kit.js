/* engine/laid-kit.js: clothes and arms laid out on a table, a hatch or a bed, for close-up looks in every game (owner, 15 December 2026, from the
   Pirates of Negril review: the chest's jackets, trousers, kerchiefs, machete and pistol were plain boxes). Each maker returns a group lying on
   y = 0, its length along z, sized in metres, with soft folds, creases and a cloth weave, so it holds up in a close shot.
     foldedJacket({ colour, seed })   a short coat folded in three, sleeves across the front, a collar and a row of buttons
     foldedTrousers({ colour, seed }) long trousers folded in half and half again, a waistband at one end
     kerchief({ colour, seed })       a square of cloth folded to a soft triangle
     machete({ seed })                a broad, slightly curved blade with a wooden grip fixed by brass rivets
     pistol({ seed })                 a flintlock pistol: curved stock, brass butt cap, barrel, lock and cock, trigger guard, ramrod
   One weave texture is shared with engine/bale.js. Pieces that rest on another part of their own maker are marked userData.rests. */
import * as THREE from 'three';
import { weaveTex } from './bale.js';

const clothMats = new Map();
function clothMat(colour) {
  if (!clothMats.has(colour)) {
    const m = new THREE.MeshStandardMaterial({ color: colour, map: weaveTex(), roughness: 0.95 });
    if (m.map) { m.map = m.map.clone(); m.map.repeat.set(6, 6); m.map.needsUpdate = true; }
    clothMats.set(colour, m);
  }
  return clothMats.get(colour);
}
const steel = new THREE.MeshStandardMaterial({ color: 0xa8adb4, metalness: 0.75, roughness: 0.38 });
const darkSteel = new THREE.MeshStandardMaterial({ color: 0x3a3c40, metalness: 0.7, roughness: 0.45 });
const brass = new THREE.MeshStandardMaterial({ color: 0xb08a3c, metalness: 0.8, roughness: 0.35 });
const walnut = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.6 });
const grip = new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.8 });

/* a soft pad of folded cloth: a box with rounded edges, its top rippled a little, with creases pressed along x at the given fractions of its depth */
/* a folded pad of cloth, base at 0; its top rises up to about 1.1 h where the cloth lies unevenly, so a part laid on it sits at 1.1 h */
function pad(w, h, d, colour, seed, creases = []) {
  const geo = new THREE.BoxGeometry(w, h, d, 10, 2, 12), pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const u = v.x / (w / 2), s = v.y / (h / 2), t = v.z / (d / 2);
    const round = Math.max(0, Math.abs(u) - 0.75) * 0.5 + Math.max(0, Math.abs(t) - 0.8) * 0.45;   /* the folded edges are soft, never square */
    let y = v.y * (1 - round * (s > 0 ? 1 : 0.3));
    if (s > 0) {
      y += h * (0.12 * Math.sin(u * 3.1 + seed) * Math.cos(t * 2.3 + seed * 0.7) + 0.06 * Math.sin(u * 7 + t * 5 + seed * 2));   /* the cloth lies a little unevenly */
      for (const c of creases) { const z = -d / 2 + c * d, k = Math.max(0, 1 - Math.abs(v.z - z) / 0.014); y -= k * h * 0.35; }   /* a pressed fold line */
    }
    pos.setXYZ(i, v.x * (1 - Math.max(0, Math.abs(t) - 0.85) * 0.25), y + h / 2, v.z);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, clothMat(colour)); m.castShadow = true; m.receiveShadow = true; return m;
}

export function foldedJacket({ colour = 0x3a4a6a, seed = 1, buttons = brass } = {}) {
  const g = new THREE.Group(), W = 0.4, D = 0.34, H = 0.05;
  g.add(pad(W, H, D, colour, seed, [0.34, 0.68]));   /* the body, folded in three */
  for (const s of [-1, 1]) {   /* the sleeves folded across the front, cuffs turned up at the middle */
    const sl = pad(0.11, 0.022, 0.3, colour, seed + s * 3);
    sl.position.set(s * 0.09, H * 1.1, 0.01); sl.rotation.y = s * 0.55; sl.userData.rests = true; g.add(sl);
    const cuff = pad(0.115, 0.016, 0.05, colour, seed + 7);
    cuff.position.set(s * 0.015, H * 1.1 + 0.022, 0.12 * -s * 0.3 + 0.02); cuff.rotation.y = s * 0.55; cuff.userData.rests = true; g.add(cuff);
  }
  const collar = pad(0.3, 0.018, 0.06, colour, seed + 5);   /* the collar, standing a little at the top edge */
  collar.position.set(0, H * 1.1, -D / 2 + 0.035); collar.userData.rests = true; g.add(collar);
  for (let i = 0; i < 4; i++) {   /* a row of buttons down the front edge */
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 10), buttons);
    b.position.set(W / 2 - 0.035, H * 1.16, -D / 2 + 0.08 + i * 0.065); b.userData.rests = true; g.add(b);
  }
  g.userData.kit = 'jacket'; return g;
}

export function foldedTrousers({ colour = 0xd8cdb0, seed = 2 } = {}) {
  const g = new THREE.Group(), W = 0.2, D = 0.5, H = 0.045;
  g.add(pad(W, H, D, colour, seed, [0.5]));   /* folded in half along the legs and in half again */
  const band = pad(W + 0.006, 0.014, 0.05, colour, seed + 4);   /* the waistband at the top end, a double thickness */
  band.position.set(0, H * 1.1, -D / 2 + 0.03); band.userData.rests = true; g.add(band);
  g.userData.kit = 'trousers'; return g;
}

export function kerchief({ colour = 0xb02a2a, seed = 3 } = {}) {
  const sh = new THREE.Shape(); sh.moveTo(-0.17, -0.09); sh.lineTo(0.17, -0.09); sh.quadraticCurveTo(0.02, 0.06, 0, 0.13); sh.quadraticCurveTo(-0.02, 0.06, -0.17, -0.09);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.006, bevelSegments: 2, curveSegments: 8, steps: 1 });
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); v.y += 0.006 * Math.sin(v.x * 30 + seed) * Math.cos(v.z * 22 + seed); pos.setXYZ(i, v.x, v.y, v.z); }   /* soft ripples */
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, clothMat(colour)); m.castShadow = true; m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m); g.userData.kit = 'kerchief'; return g;
}

export function machete({ seed = 1 } = {}) {
  const g = new THREE.Group(), L = 0.46;
  /* the blade: a straight back, the edge swelling toward the tip and sweeping up to a point */
  const sh = new THREE.Shape(); sh.moveTo(0, -0.012); sh.lineTo(L * 0.55, -0.02); sh.quadraticCurveTo(L * 0.92, -0.045, L, -0.012); sh.quadraticCurveTo(L * 0.98, 0.014, L * 0.9, 0.022); sh.lineTo(0, 0.016); sh.lineTo(0, -0.012);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.002, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0015, bevelSegments: 1, curveSegments: 10 });
  bg.rotateX(-Math.PI / 2); bg.rotateY(-Math.PI / 2);
  const blade = new THREE.Mesh(bg, steel); blade.position.y = 0.004; blade.castShadow = true; g.add(blade);
  /* the grip: two wooden scales round the tang, a little swelled, held by three brass rivets */
  const hg = new THREE.CapsuleGeometry(0.014, 0.1, 4, 10); hg.rotateX(Math.PI / 2); hg.scale(1, 0.75, 1);
  const handle = new THREE.Mesh(hg, grip); handle.position.set(0, 0.012, -0.07); handle.castShadow = true; g.add(handle);
  for (const z of [-0.035, -0.07, -0.105]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.024, 8), brass); r.position.set(0, 0.012, z); r.userData.rests = true; g.add(r); }
  g.rotation.y = (seed % 3) * 0.02; g.userData.kit = 'machete'; return g;
}

export function pistol({ seed = 1 } = {}) {
  const g = new THREE.Group();
  /* the stock seen from the side: the fore-end under the barrel and a curved butt dropping down at the back */
  const sh = new THREE.Shape(); sh.moveTo(0.0, 0.0); sh.lineTo(0.2, 0.0); sh.lineTo(0.2, 0.016); sh.lineTo(0.02, 0.02);
  sh.quadraticCurveTo(-0.03, 0.022, -0.07, -0.03); sh.quadraticCurveTo(-0.085, -0.055, -0.07, -0.065); sh.lineTo(-0.045, -0.058); sh.quadraticCurveTo(-0.02, -0.02, 0.0, 0.0);
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 });
  sg.translate(0, 0, -0.012);
  const stock = new THREE.Mesh(sg, walnut); stock.castShadow = true;
  const side = new THREE.Group(); side.add(stock);   /* built standing on its side in x-y, then laid flat */
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.0105, 0.26, 12), darkSteel); barrel.rotation.z = Math.PI / 2; barrel.position.set(0.1, 0.028, 0); side.add(barrel);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.2, 6), walnut); rod.rotation.z = Math.PI / 2; rod.position.set(0.1, 0.006, 0); side.add(rod);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 0.004), darkSteel); lock.position.set(0.005, 0.016, 0.015); side.add(lock);
  const cock = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.026, 0.005), darkSteel); cock.position.set(-0.012, 0.034, 0.015); cock.rotation.z = 0.5; side.add(cock);
  const pan = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.02, 0.006), darkSteel); pan.position.set(0.022, 0.03, 0.016); side.add(pan);
  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0025, 6, 14, Math.PI), brass); guard.rotation.z = Math.PI; guard.position.set(-0.002, -0.004, 0); side.add(guard);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), brass); cap.scale.set(0.8, 1.1, 0.95); cap.position.set(-0.075, -0.06, 0); side.add(cap);
  for (const o of side.children) { if (o !== stock) o.userData.rests = true; o.castShadow = true; }
  side.rotation.x = -Math.PI / 2; side.position.y = 0.016;   /* laid flat, the lock side up */
  const flat = new THREE.Group(); flat.rotation.y = Math.PI / 2; flat.add(side);   /* its length along z */
  g.add(flat); g.rotation.y = (seed % 2) * 0.1; g.userData.kit = 'pistol'; return g;
}
