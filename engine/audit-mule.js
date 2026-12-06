/* engine/audit-mule.js: a loaded mule's loads must sit in their panniers and on the pack frame (6 December 2026).
   The owner saw, on the loaded mule: the sack bulging out of its pannier with the rim cutting through it, the yam basket "cutting in and out" of the rim, and the
   bananas floating above the frame. The place audit only ever saw the loads lying on the mat, so none of it was found. auditMuleLoads(Q) puts a copy of each of the place's
   loads (Q.goods, in the order of Q.mule.userData.slots) where the game puts it (scaled and turned as userData.fit says), reads every vertex in the mule's own space and reports:
     pannier   a load's point outside the pannier wall (it cuts through), on the rim ring, below the floor, or hanging more than 4 cm out over the rim
     pad       the lowest point of the load on the pack frame more than 6 cm above the pad (it floats) or more than 4 cm below its surface (it sinks)
   Lines start "mule load". Wired into auditReveals (engine/audit-reveal.js), so every game's ?test=audit runs it for a place that has `mule` and `goods`. */
import * as THREE from 'three';

export function auditMuleLoads(Q, { names = [] } = {}) {
  const mu = Q && Q.mule, goods = Q && Q.goods, fit = mu && mu.userData.fit, back = mu && mu.userData.back; if (!fit || !goods || !back || back === mu) return [];
  const out = [], v = new THREE.Vector3(), inv = new THREE.Matrix4();
  goods.forEach((good, i) => {
    const slot = mu.userData.slots[i]; if (!slot) return;
    const c = good.clone(true), name = names[i] || good.name || ('load ' + (i + 1)); c.position.set(slot[0], slot[1], slot[2]); c.rotation.set(0, i * fit.slotSpin, 0); c.scale.setScalar(fit.slotScale[i] ?? 1); c.visible = true; back.add(c);
    back.updateWorldMatrix(true, false); c.updateWorldMatrix(true, true); inv.copy(back.matrixWorld).invert();
    const pts = [], m4 = new THREE.Matrix4(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    c.traverse((o) => {   /* every corner, edge middle and centre of every triangle: a coarse sphere has few corners near the rim */
      if (!o.isMesh || !o.visible) return; const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count; m4.multiplyMatrices(inv, o.matrixWorld);
      for (let k = 0; k + 2 < n; k += 3) { A.fromBufferAttribute(P, I ? I.getX(k) : k).applyMatrix4(m4); B.fromBufferAttribute(P, I ? I.getX(k + 1) : k + 1).applyMatrix4(m4); C.fromBufferAttribute(P, I ? I.getX(k + 2) : k + 2).applyMatrix4(m4);
        pts.push(A.clone(), B.clone(), C.clone(), A.clone().add(B).multiplyScalar(0.5), B.clone().add(C).multiplyScalar(0.5), C.clone().add(A).multiplyScalar(0.5), A.clone().add(B).add(C).multiplyScalar(1 / 3)); } });
    back.remove(c);
    if (i < 2 && fit.panniers[i]) {
      const [px, pz] = fit.panniers[i], bad = { wall: 0, rim: 0, floor: 0, over: 0 }, worst = { wall: -9, y: 0 };
      for (const p of pts) {
        const r = Math.hypot(p.x - px, p.z - pz), y = p.y;
        if (y < fit.floor - 0.01) { bad.floor++; continue; }
        if (y < fit.rim - fit.rimTube) { const w = fit.r0 + (fit.r1 - fit.r0) * (y - fit.bottom) / (fit.rim - fit.bottom); if (r > w - 0.01) { bad.wall++; if (r - w > worst.wall) { worst.wall = r - w; worst.y = y; } } }
        else if (y <= fit.rim + fit.rimTube) { if (r > fit.r1 - fit.rimTube - 0.005) bad.rim++; }
        else if (r > fit.r1 + 0.04) bad.over++;
      }
      const parts = []; if (bad.wall) parts.push(`${bad.wall} points are within 1 cm of the wall or through it (${worst.wall > 0 ? (worst.wall * 100).toFixed(1) + ' cm past it' : (-worst.wall * 100).toFixed(1) + ' cm inside it'} at ${worst.y.toFixed(2)} m up)`); if (bad.rim) parts.push(`${bad.rim} points are on the rim ring`); if (bad.floor) parts.push(`${bad.floor} points are below the floor`); if (bad.over) parts.push(`${bad.over} points hang out over the rim`);
      if (parts.length) out.push(`mule load ${name} (${i === 0 ? 'left' : 'right'} pannier): ${parts.join(', ')}`);
    } else if (pts.length) {
      let low = pts[0]; for (const p of pts) if (p.y < low.y) low = p; const gap = low.y - fit.padTop(low.z);
      if (gap > 0.06) out.push(`mule load ${name}: floats ${(gap * 100).toFixed(1)} cm above the pack frame's pad`);
      else if (gap < -0.04) out.push(`mule load ${name}: sinks ${(-gap * 100).toFixed(1)} cm into the pad`);
    }
  });
  return out;
}
