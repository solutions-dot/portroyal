/* engine/collar.js: a shirt collar for a body whose recipe has none (3 December 2026).
   The shared bodies from tools/garvey/era.py are built with "collar": false (a round neck), but a khaki school shirt, a school blouse or a work shirt has a collar,
   and Blender is not needed to add one: addCollar(body, material) builds a low stand (a short open ring round the neck) and two pointed flaps that lie on the chest
   in front, from the size of the body's own neckline (its "Collar" piece), and hangs them on the chest bone (Spine2) so they move with the shirt.
   It also sets a row of buttons down the front. colour: the cloth colour (hex). Call it after the body is scaled and has played its first pose. material: the shirt's own material (colour and shading come with it). Returns the group, or null if
   the body has no neckline piece or chest bone (the light crowd copies). Documented in docs/ENGINE.md. */
import * as THREE from 'three';

export function addCollar(body, material, { colour = null, flap = 1, buttons = 0x5a4a30, count = 5 } = {}) {
  if (!body || body.userData.collar) return body && body.userData.collar || null;
  const neckline = body.getObjectByName('Collar'), chest = body.getObjectByName('mixamorigSpine2');
  if (!neckline || !neckline.isSkinnedMesh || !chest) return null;
  body.updateMatrixWorld(true); neckline.skeleton.update();
  const v = new THREE.Vector3(), mn = new THREE.Vector3(1e9, 1e9, 1e9), mx = new THREE.Vector3(-1e9, -1e9, -1e9), n = neckline.geometry.attributes.position.count;
  for (let i = 0; i < n; i++) { neckline.getVertexPosition(i, v); v.applyMatrix4(neckline.matrixWorld); body.worldToLocal(v); mn.min(v); mx.max(v); }
  const cx = (mn.x + mx.x) / 2, cz = (mn.z + mx.z) / 2, rx = (mx.x - mn.x) / 2, rz = (mx.z - mn.z) / 2, top = mx.y;   /* in the body's own units, y up, z forward */
  const g = new THREE.Group(); g.name = 'ShirtCollar'; g.position.set(cx, top - 0.006, cz); body.add(g);
  const m = material.clone(); m.side = THREE.DoubleSide; m.vertexColors = false; m.color.set(colour === null ? 0xffffff : colour).multiplyScalar(0.93);   /* the shirt's own cloth is shaded by vertex colours, which these new pieces do not have: give them the colour itself */
  /* one smooth collar, lofted round the neck: 64 steps from the back to the front, a band whose top edge stays level and whose lower edge dips from 1.4 cm at the back
     to a soft point 6 cm down at each side of the front opening (a shirt collar's two points), spreading outward as it dips so it lies on the chest and shoulders */
  const N = 64, GAP = 0.2, pos = [], idx = [], ex = rx * 0.86, ez = rz * 0.88;
  for (let k = 0; k <= N; k++) {
    const th = GAP + (Math.PI * 2 - 2 * GAP) * k / N, a = th, fr = Math.cos(th) * 0.5 + 0.5;   /* th 0 is the front; fr is 1 at the front, 0 at the back */
    const dip = 0.014 + 0.05 * Math.pow(Math.max(0, Math.min(1, fr * 1.1 - 0.02)), 2.2) * flap, out = 1 + 9 * dip;   /* the lower edge's outward spread */
    const sa = Math.sin(a), ca = Math.cos(a);
    pos.push(sa * ex, 0.016, ca * ez);                                          /* the top edge: level */
    pos.push(sa * ex * out, 0.016 - dip - 0.006, ca * ez * out + 0.004 * dip * 8);   /* the lower edge: down and out */
  }
  for (let k = 0; k < N; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setIndex(idx); cg.computeVertexNormals();
  const collar = new THREE.Mesh(cg, m); g.add(collar);
  /* the button row down the front: a small disc every 5.5 cm from just under the collar, each set on the shirt's own front (the highest point of the Shirt piece near the middle at that height) */
  const shirt = body.getObjectByName('Shirt'); const bm = new THREE.MeshStandardMaterial({ color: buttons, roughness: 0.5 }); const bg = new THREE.CylinderGeometry(0.0095, 0.0095, 0.004, 12); bg.rotateX(Math.PI / 2);
  if (shirt && shirt.isSkinnedMesh) {
    const sv = new THREE.Vector3(), pts = [], sn = shirt.geometry.attributes.position.count; shirt.skeleton.update();
    for (let i = 0; i < sn; i++) { shirt.getVertexPosition(i, sv); sv.applyMatrix4(shirt.matrixWorld); body.worldToLocal(sv); if (Math.abs(sv.x - cx) < 0.03) pts.push(sv.x, sv.y, sv.z); }
    for (let k = 0; k < count; k++) { const yt = top - 0.045 - k * 0.055; let z = -1e9, x = cx, hit = 0;
      for (let i = 0; i < pts.length; i += 3) if (Math.abs(pts[i + 1] - yt) < 0.014 && Math.abs(pts[i] - cx) < 0.02 && pts[i + 2] > z) { z = pts[i + 2]; x = pts[i]; hit++; }
      if (!hit) continue; const b = new THREE.Mesh(bg, bm); b.position.set(cx, yt - top, z + 0.0022 - cz); g.add(b); }
  }
  chest.attach(g);   /* keeps where it stands in the world, and from now on moves with the chest */
  g.traverse((o) => { o.userData.noAudit = true; });
  body.userData.collar = g; return g;
}
