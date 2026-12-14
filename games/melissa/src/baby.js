import * as THREE from 'three';

/* baby Winston (13 December 2026: he was a capsule and a ball): swaddled in a cream blanket with a folded hood and a turned-down band, a small
   face with closed eyes, a nose, a mouth and ears, soft dark hair, and one hand out over the blanket. He lies along +x (his head at +x), face up. */
export function makeBaby(SKIN_LIGHT = 1.55) {
  const g = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: 0xefe6d2, roughness: 0.95 }), band = new THREE.MeshStandardMaterial({ color: 0xd9c9a4, roughness: 0.95 });
  const skin = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(150 / 255, 104 / 255, 76 / 255).convertSRGBToLinear().multiplyScalar(SKIN_LIGHT), roughness: 0.65 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.8 }), hair = new THREE.MeshStandardMaterial({ color: 0x1a120e, roughness: 0.9 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  /* the wrapped body, wider at the shoulders, tapering to the feet, a little flattened */
  const pts = [[0, -0.17], [0.03, -0.165], [0.05, -0.14], [0.062, -0.08], [0.068, 0], [0.07, 0.06], [0.064, 0.1], [0.04, 0.12], [0, 0.125]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(pts, 20), cloth, -0.02, 0, 0, 0, 0, -Math.PI / 2, 1, 1, 0.85);
  /* the blanket's top edge folded down under his chin: a soft roll hugging the wrap, and the tucked corner across his chest */
  add(new THREE.TorusGeometry(0.064, 0.009, 8, 24), band, 0.075, 0.004, 0, 0, Math.PI / 2, 0, 1, 1, 0.85);
  /* the head, cradled in the hood: a deep fold of blanket round the back and sides of his head, open to his face */
  const head = add(new THREE.SphereGeometry(0.052, 22, 18), skin, 0.15, 0.016, 0, 0, 0, 0, 1.05, 0.95, 1);
  const hoodM = cloth.clone(); hoodM.side = THREE.DoubleSide;
  /* the hood: a shell of blanket round the crown, the back and the sides of his head, open over his face and tipped a little towards his chest */
  add(new THREE.SphereGeometry(0.068, 24, 16, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7), hoodM, 0.152, 0.012, 0, 0, 0, 0.3, 1.04, 1, 1.03);
  add(new THREE.SphereGeometry(0.0535, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.2), hair, 0.152, 0.016, 0, 0, 0, -1.2, 1.05, 0.95, 1.01);   /* a little dark hair at the hairline */
  for (const z of [-0.017, 0.017]) { add(new THREE.BoxGeometry(0.0028, 0.002, 0.012), dark, 0.162, 0.064, z, 0, z > 0 ? 0.15 : -0.15, 0);   /* closed eyes: two short curved lashes */
    add(new THREE.SphereGeometry(0.009, 10, 8), skin, 0.147, 0.022, z * 3.0, 0, 0, 0, 0.55, 1, 0.45); }   /* ears */
  add(new THREE.SphereGeometry(0.0075, 10, 8), skin, 0.15, 0.066, 0, 0, 0, 0, 0.9, 0.7, 0.9);   /* nose */
  add(new THREE.BoxGeometry(0.0028, 0.0022, 0.011), new THREE.MeshStandardMaterial({ color: 0x7a4234, roughness: 0.6 }), 0.134, 0.064, 0);   /* mouth */
  for (const z of [-0.022, 0.022]) add(new THREE.SphereGeometry(0.01, 8, 6), skin, 0.142, 0.053, z, 0, 0, 0, 1, 0.55, 0.8);   /* round cheeks */
  /* one small hand out over the blanket, the fingers curled */
  const hand = add(new THREE.SphereGeometry(0.0125, 12, 10), skin, 0.088, 0.064, 0.02, 0, 0, 0, 1.25, 0.75, 1);
  for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.0042, 8, 6), skin, 0.101, 0.062, 0.011 + i * 0.006, 0, 0, 0, 1.2, 0.9, 1);
  head.userData.face = true; hand.userData.hand = true;
  return g;
}
