import * as THREE from 'three';
import { roundDot } from './dot.js';
/* engine/apparition.js: a spirit that comes and goes in a magical way (owner, 17 December 2026, of The Golden Table's river maid: "she needs to
   kind of fade in and out in a magical type of way"). For the folklore stories (docs/games/folklore.md): a river maid, a duppy, a ghost.

     const A = apparition(body, { parent, tint, rise, sparkle, height });
     A.set(k, t)   k from 0 (gone) to 1 (fully there), t the time in seconds; call it every frame while she is coming or going
   What it does as k moves:
     - she is see-through, and her light shimmers a little while she is half there (never a plain dissolve);
     - a pale glow (tint) runs over her while she comes and goes, strongest half way; fully there she keeps a soft glow,
       a slow shimmer and a little see-through (she is a spirit, not a person);
     - she rises `rise` metres into her place as she comes, and sinks back as she goes (out of water, out of mist);
     - motes of light drift up round her (sparkle), brightest half way, a few still there while she stays.
   body: the person's model (an Object3D). parent: where the motes go (the place's group); left out, no motes. */
const sin = Math.sin;
export function apparition(body, { parent = null, tint = 0xbfeaff, rise = 0.3, sparkle = 46, height = 1.7, radius = 0.45, seed = 7 } = {}) {
  const base = body.position.y, mats = [];
  body.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of list) if (!mats.some((e) => e.m === m)) mats.push({ m, op: m.opacity ?? 1, tr: !!m.transparent, dw: m.depthWrite !== false, em: m.emissive ? m.emissive.getHex() : null, ei: m.emissiveIntensity ?? 1 });
  });
  const glow = new THREE.Color(tint);
  let pts = null, pos = null, ph = null;
  if (parent && sparkle > 0) {
    pos = new Float32Array(sparkle * 3); ph = new Float32Array(sparkle * 3);
    let r = seed * 9301; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < sparkle; i++) { ph[i * 3] = rnd() * 6.283; ph[i * 3 + 1] = rnd(); ph[i * 3 + 2] = 0.3 + rnd() * 0.7; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: roundDot(), color: tint, size: 0.09, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false; pts.visible = false; pts.userData.noAudit = true; pts.userData.noBatch = true;
    parent.add(pts);
  }
  const set = (k, t = 0) => {
    k = Math.max(0, Math.min(1, +k || 0));
    const mid = Math.sin(Math.PI * k), there = k > 0.02;   /* mid: 0 at the ends, 1 half way */
    body.visible = there;
    body.position.y = base - rise * (1 - k) * (1 - k);
    /* even fully there she is not quite of this world: a little see-through, a soft glow and a slow shimmer stay on her */
    const shimmer = k < 0.99 ? 0.82 + 0.18 * sin(t * 9.0) * sin(t * 4.3 + 1.0) : 0.94 + 0.06 * sin(t * 2.1);
    const aura = there ? Math.max(mid, 0.12 * k) : 0;
    for (const e of mats) {
      const m = e.m;
      m.transparent = there || e.tr; m.opacity = e.op * k * shimmer * 0.95; m.depthWrite = k > 0.6 && e.dw;
      if (e.em !== null) { m.emissive.setHex(e.em).lerp(glow, Math.min(1, aura * 1.2)); m.emissiveIntensity = e.ei + aura * 0.6; }
    }
    if (pts) {
      const g = there ? mid * 0.9 + (k > 0.98 ? 0.25 : 0) : 0; pts.visible = g > 0.01; pts.material.opacity = g;
      if (pts.visible) {
        body.updateWorldMatrix(true, false); const c = new THREE.Vector3().setFromMatrixPosition(body.matrixWorld);
        for (let i = 0; i < sparkle; i++) {
          const a = ph[i * 3] + t * 0.35 * ph[i * 3 + 2], up = (ph[i * 3 + 1] + t * 0.12 * ph[i * 3 + 2]) % 1, rr = radius * (0.5 + 0.6 * ph[i * 3 + 2]) * (1 - 0.4 * up);
          pos[i * 3] = c.x + Math.cos(a) * rr; pos[i * 3 + 1] = base - 0.1 + up * height * 1.1; pos[i * 3 + 2] = c.z + Math.sin(a) * rr;
        }
        pts.geometry.attributes.position.needsUpdate = true;
      }
    }
  };
  set(0, 0);
  return { set, points: pts };
}
