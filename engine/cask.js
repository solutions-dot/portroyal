/* engine/cask.js: the cask (barrel) for every game (rule 10, owner, 2 December 2026: "of the one you built is better, make all games use the more detailed
   version"). Every game had its own plain cylinder with two hoops; the one built for The Pirates of Negril has curved staves with grain and seams, six iron
   hoops, a chime ring, a plank-lined head and a bung. It is five meshes (the belly, a head at each end, one merged piece of hoops, one merged bung) so a yard full of
   them stays light on a phone.

     import { buildCask } from "../../../engine/cask.js";
     buildCask({ h: 0.8, r: 0.3 })                        a barrel standing on y = 0, 0.8 m tall and 0.6 m across at the belly
     buildCask({ h: 0.9, r: 0.34, wood: 0x86643f, hoops: M.iron })   another wood and the game's own hoop material
     buildCask({ h: 0.56, r: 0.2, up: false })            lying on its side (turned a quarter about z, as the old games did)

   The foot and head are 80 per cent of the belly's radius at the ends, so a cask's footprint is a little smaller than the old straight cylinder, never larger. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const _wood = new Map(),
  _iron = new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.6, metalness: 0.35 });
let _head = null, _dark = null;
const canvasTex = (w, h, draw) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
/* twenty staves round the belly, each its own shade with grain, a dark seam between them, stains and scuffs */
function woodMat(color) {
  if (_wood.has(color)) return _wood.get(color);
  const R = (color >> 16) & 255, G = (color >> 8) & 255, B = color & 255, N = 20;
  const tex = canvasTex(512, 256, (x, W, H) => {
    x.fillStyle = `rgb(${R},${G},${B})`;
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < N; i++) {
      const k = 0.82 + (((i * 37) % 17) / 17) * 0.34;
      x.fillStyle = `rgb(${Math.min(255, R * k)},${Math.min(255, G * k)},${Math.min(255, B * k)})`;
      x.fillRect((i * W) / N, 0, W / N, H);
      for (let j = 0; j < 14; j++) {   /* grain running along the stave */
        x.fillStyle = `rgba(30,18,8,${0.05 + ((i * 7 + j * 13) % 10) / 90})`;
        x.fillRect((i * W) / N + ((j * 11 + i * 5) % 22), 0, 1 + (j % 2), H);
      }
      x.fillStyle = "rgba(20,12,6,0.7)";
      x.fillRect((i * W) / N - 1, 0, 3, H);   /* the seam between staves */
    }
    for (let i = 0; i < 26; i++) {   /* stains and scuffs */
      x.fillStyle = `rgba(20,14,8,${0.08 + (i % 4) * 0.04})`;
      x.beginPath();
      x.ellipse((i * 97) % W, (i * 53) % H, 8 + (i % 5) * 6, 3 + (i % 3) * 5, 0, 0, 7);
      x.fill();
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, bumpMap: tex, bumpScale: 1.2 });
  _wood.set(color, m);
  return m;
}
function headMat() {
  return (_head ||= new THREE.MeshStandardMaterial({
    roughness: 0.9,
    map: canvasTex(128, 128, (x, W, H) => {   /* six planks across the head, a darker rim */
      x.fillStyle = "#7a6044";
      x.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        x.fillStyle = `rgba(${30 + i * 6},20,10,0.5)`;
        x.fillRect(i * (W / 6) - 1, 0, 3, H);
        x.fillStyle = `rgba(255,230,190,${0.04 + (i % 3) * 0.03})`;
        x.fillRect(i * (W / 6) + 6, 0, 12, H);
      }
      x.strokeStyle = "rgba(20,12,6,0.6)";
      x.lineWidth = 6;
      x.beginPath();
      x.arc(W / 2, H / 2, W * 0.46, 0, 7);
      x.stroke();
    }),
  }));
}
export function buildCask({ h = 0.8, r = 0.3, wood = 0x7a5a3c, hoops = _iron, up = true } = {}) {
  const g = new THREE.Group(),
    rad = (k) => r * (0.8 + 0.2 * (1 - Math.pow(2 * k - 1, 2))),
    pts = [];
  for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector2(rad(i / 12), (h * i) / 12));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), woodMat(wood)));
  const head = new THREE.Mesh(new THREE.CylinderGeometry(rad(1) * 0.94, rad(1) * 0.94, 0.03, 24), headMat());
  head.position.y = h - 0.018;
  g.add(head);
  const foot = head.clone();   /* a second head at the foot: hidden when a cask stands, but both ends show when it lies on its side (Port Royal's tavern and quay casks) */
  foot.position.y = 0.018;
  g.add(foot);
  /* six hoops (two at each end, two on the belly) and the chime ring round the rim, as one piece */
  const rings = [];
  const ring = (rr, tube, y) => { const t = new THREE.TorusGeometry(rr, tube, 6, 28); t.rotateX(Math.PI / 2); t.translate(0, y, 0); rings.push(t); };
  for (const k of [0.045, 0.1, 0.3, 0.7, 0.9, 0.955]) ring(rad(k) + 0.004, 0.0125 + (k > 0.25 && k < 0.75 ? 0.004 : 0), h * k);
  ring(rad(1) * 0.97, 0.014, h - 0.006);
  g.add(new THREE.Mesh(mergeGeometries(rings, false), hoops));
  /* the bung: a dark plug in a ring, on the belly */
  const plug = new THREE.CylinderGeometry(0.028, 0.03, 0.02, 10);
  plug.rotateX(Math.PI / 2);
  plug.translate(0, h * 0.5, rad(0.5) + 0.002);
  const lip = new THREE.TorusGeometry(0.036, 0.007, 5, 12);
  lip.translate(0, h * 0.5, rad(0.5) + 0.004);
  g.add(new THREE.Mesh(mergeGeometries([plug, lip], false), (_dark ||= new THREE.MeshStandardMaterial({ color: 0x2a1c10, roughness: 0.8 }))));
  if (!up) g.rotation.z = Math.PI / 2;
  return g;
}
