/* A rope that hangs between two points, for every game (owner, 17 December 2026, Shark Papers' mooring lines: "The rope looks like sticks").
   sagRope(a, b, opts) -> Mesh: a tube along a hanging curve from a to b (a parabola, close to a real rope's curve over a short span), its lowest
   point `sag` metres below the straight line, with the twist of laid hemp drawn on it (three strands winding round) so it reads as rope, not a pole.
     a, b       [x, y, z] ends, in the parent's space
     r          radius in metres (default 0.03: a mooring line; 0.012 for a light line)
     sag        how far the middle hangs below the straight line (default: 4% of the span, at least 5 cm)
     colour     the hemp's colour (default a weathered tarred hemp, darker than new rope)
     seg        points along the rope (default from its length)
   The mesh is marked userData.rope so the audits treat it as a line (it may touch what it is made fast to). */
import * as THREE from 'three';

const _mats = new Map();
function laidMat(colour, r) {
  const key = colour + '|' + r;
  if (_mats.has(key)) return _mats.get(key);
  const c = document.createElement('canvas'); c.width = 32; c.height = 64;
  const x = c.getContext('2d'), col = new THREE.Color(colour), rgb = (k) => `rgb(${Math.round(col.r * 255 * k)},${Math.round(col.g * 255 * k)},${Math.round(col.b * 255 * k)})`;
  x.fillStyle = rgb(1); x.fillRect(0, 0, 32, 64);
  /* three strands laid right-handed: dark grooves running at a slant round the rope, a light crown on each strand */
  for (let i = -3; i < 6; i++) {
    const y = i * (64 / 3);
    x.strokeStyle = rgb(0.55); x.lineWidth = 5; x.beginPath(); x.moveTo(0, y); x.lineTo(32, y + 21); x.stroke();
    x.strokeStyle = rgb(1.18); x.lineWidth = 3; x.beginPath(); x.moveTo(0, y + 10); x.lineTo(32, y + 31); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.userData.lay = 2 * Math.PI * r * 3;   /* one turn of a strand in about three diameters of the rope's length */
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  _mats.set(key, m);
  return m;
}

export function sagRope(a, b, { r = 0.03, sag, colour = 0x8a7048, seg } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const s = sag ?? Math.max(0.05, L * 0.04), n = seg || Math.max(8, Math.round(L * 4));
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = A.clone().lerp(B, t); p.y -= 4 * s * t * (1 - t); pts.push(p); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, n * 2, r, 7, false);
  const mat = laidMat(colour, r).clone(); mat.map = mat.map.clone(); mat.map.needsUpdate = true;
  mat.map.repeat.set(Math.max(1, Math.round(L / mat.map.userData.lay)), 1);   /* the tube's u runs along it, v round it: the lay repeats along its length */
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.userData.rope = true;
  return m;
}
