/* engine/bale.js: one bale of cloth or cotton for every game (owner, 15 December 2026, from the Pirates of Negril review: the hold's bales
   were plain cream boxes, two of them cutting into each other). A pressed bale is a block wrapped in coarse sacking: its sides bulge a
   little between the ropes, its edges are rounded, the weave shows, and two or three rope bands are pulled tight round it.
     const b = makeBale({ w: 0.8, h: 0.6, d: 0.6, seed: 2 });   // a group standing on y = 0, w along x
   colour: the sacking's colour; bands: how many ropes (2 or 3); rope: the rope's material.
   Every bale shares one weave texture and one rope material, so a hold full of bales costs little to draw. The rope bands are marked
   userData.rests (they sit on the bale's own skin) for the overlap audit. */
import * as THREE from 'three';

let weave = null;
export function weaveTex() {   /* also used by engine/laid-kit.js for folded cloth */
  if (weave || typeof document === 'undefined') return weave;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#d8ccb0'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 4) {   /* coarse warp and weft, each thread a little uneven */
    x.fillStyle = `rgba(90,70,40,${0.16 + 0.08 * Math.sin(i * 1.7)})`; x.fillRect(i, 0, 2, 128);
    x.fillStyle = `rgba(90,70,40,${0.13 + 0.07 * Math.cos(i * 2.3)})`; x.fillRect(0, i + 1, 128, 2);
  }
  for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(70,50,30,${0.05 + (k % 5) * 0.02})`; x.fillRect((k * 37) % 128, (k * 59) % 128, 6 + (k % 7), 2); }   /* slubs and stains */
  weave = new THREE.CanvasTexture(c); weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.colorSpace = THREE.SRGBColorSpace; weave.repeat.set(3, 3);
  return weave;
}
const mats = new Map();
function sackingMat(colour) {
  if (!mats.has(colour)) mats.set(colour, new THREE.MeshStandardMaterial({ color: colour, map: weaveTex(), roughness: 1 }));
  return mats.get(colour);
}
const ropeM = new THREE.MeshStandardMaterial({ color: 0x7a6040, roughness: 1 });

export function makeBale({ w = 0.8, h = 0.6, d = 0.6, seed = 1, colour = 0xffffff, bands = 2, rope = ropeM } = {}) {
  const geo = new THREE.BoxGeometry(w, h, d, 8, 5, 5), pos = geo.attributes.position, v = new THREE.Vector3();
  const bx = [], step = w / (bands + 1); for (let i = 1; i <= bands; i++) bx.push(-w / 2 + step * i);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const u = v.x / (w / 2), s = v.y / (h / 2), t = v.z / (d / 2);
    /* round the edges: pull each corner in, more where two faces meet */
    const ex = Math.abs(u), ey = Math.abs(s), ez = Math.abs(t);
    const edge = Math.max(0, Math.min(ex, ey) - 0.7) + Math.max(0, Math.min(ex, ez) - 0.7) + Math.max(0, Math.min(ey, ez) - 0.7);
    v.multiplyScalar(1 - edge * 0.09);
    /* the sides bulge between the ropes and are drawn in under each band */
    const near = Math.min(...bx.map((b) => Math.abs(v.x - b))), pinch = Math.max(0, 1 - near / 0.06);
    const bulge = (1 - ey * ey) * (0.035 + 0.012 * Math.sin(seed * 3 + v.x * 9)) * (1 - pinch * 0.9);
    v.z *= 1 + bulge * ez;   /* outward on both faces, most at the middle of the face */
    v.y *= 1 + (1 - ex * ex) * 0.02 * (1 - pinch);
    pos.setXYZ(i, v.x, v.y + h / 2, v.z);
  }
  geo.computeVertexNormals();
  const g = new THREE.Group(), body = new THREE.Mesh(geo, sackingMat(colour)); body.castShadow = true; body.receiveShadow = true; g.add(body);
  for (const x of bx) {   /* a rope band pulled tight round the bale, a little proud of the cloth */
    const sh = new THREE.Shape(), rw = d / 2 + 0.004, rh = h / 2 + 0.004, r = Math.min(rw, rh) * 0.18;
    sh.moveTo(-rw + r, -rh); sh.lineTo(rw - r, -rh); sh.quadraticCurveTo(rw, -rh, rw, -rh + r); sh.lineTo(rw, rh - r); sh.quadraticCurveTo(rw, rh, rw - r, rh);
    sh.lineTo(-rw + r, rh); sh.quadraticCurveTo(-rw, rh, -rw, rh - r); sh.lineTo(-rw, -rh + r); sh.quadraticCurveTo(-rw, -rh, -rw + r, -rh);
    const path = new THREE.CurvePath(); for (const c of sh.curves) path.add(new THREE.LineCurve3(new THREE.Vector3(0, c.getPoint(0).y, c.getPoint(0).x), new THREE.Vector3(0, c.getPoint(1).y, c.getPoint(1).x)));
    const band = new THREE.Mesh(new THREE.TubeGeometry(path, 32, 0.011, 5, true), rope);
    band.position.set(x, h / 2, 0); band.castShadow = true; band.userData.rests = true; g.add(band);
  }
  g.userData.bale = true; return g;
}
