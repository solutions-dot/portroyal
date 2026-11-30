/* engine/exhaust.js: the exhaust of jet engines at work, for any game with a jet in a scene (owner, 30 November 2026, Air Jamaica: "i dont hear any engines
   roaring.. or fire or glow coming from engines"). In daylight a jet engine shows no flame; what people saw from the gallery was its exhaust: the 1960s
   engines (the DC-8's Pratt and Whitney JT3D) left a trail of dark smoke at take-off power, and a modern engine only a faint shimmer. So this is a trail of
   soft puffs left in the world behind each engine, growing and fading.
     const X = jetExhaust({ colour: 0x4e4d49, strength: 1 });   // strength: how thick the smoke is at full power (about 0.15 for a modern, clean engine)
     scene.add(X.group);
     every frame: X.emit(worldPos, worldBackDir, level, dt) for each engine (level 0 to 1, the engine's power), then X.tick(dt)
     X.clear() when the scene is put back */
import * as THREE from 'three';

let puffTex = null;
const puffMap = () => {
  if (puffTex) return puffTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(0.45, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  puffTex = new THREE.CanvasTexture(c); puffTex.colorSpace = THREE.SRGBColorSpace; return puffTex;
};
export function jetExhaust({ count = 420, colour = 0x4e4d49, strength = 1, life = 3.4, rate = 34 } = {}) {
  const group = new THREE.Group(); group.name = 'jet exhaust'; group.userData.noBatch = true;
  const P = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffMap(), color: colour, transparent: true, opacity: 0, depthWrite: false, fog: true }));
    m.visible = false; m.userData.noBatch = true; m.userData.noGlow = true; group.add(m);
    P.push({ m, age: 0, life, v: new THREE.Vector3(), a0: 0 });
  }
  let next = 0, acc = new Map(), seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return {
    group,
    emit(pos, back, level, dt) {
      if (!(level > 0.02) || !(dt > 0)) return;
      const key = pos.x.toFixed(0) + ',' + pos.z.toFixed(0); void key;
      let n = (acc.get(back) || 0) + rate * level * dt; acc.set(back, n % 1);
      for (; n >= 1; n--) {
        const p = P[next]; next = (next + 1) % P.length;
        p.age = 0; p.life = life * (0.8 + rnd() * 0.4); p.a0 = Math.min(0.4, 0.24 * strength * level * level);
        p.m.position.copy(pos).addScaledVector(back, rnd() * 1.5);
        p.v.copy(back).multiplyScalar(6 + rnd() * 4); p.v.y += 0.6 + rnd() * 0.5; p.v.x += (rnd() - 0.5) * 0.8; p.v.z += (rnd() - 0.5) * 0.8;
        p.m.visible = true;
      }
    },
    tick(dt) {
      if (!(dt > 0)) return;
      for (const p of P) {
        if (!p.m.visible) continue;
        p.age += dt; const k = p.age / p.life;
        if (k >= 1) { p.m.visible = false; p.m.material.opacity = 0; continue; }
        p.m.position.addScaledVector(p.v, dt); p.v.multiplyScalar(Math.max(0, 1 - 0.9 * dt));
        const s = 1.0 + 7 * Math.sqrt(k); p.m.scale.set(s, s, 1);
        p.m.material.opacity = p.a0 * (k < 0.1 ? k / 0.1 : 1 - (k - 0.1) / 0.9);
      }
    },
    clear() { for (const p of P) { p.m.visible = false; p.m.material.opacity = 0; } acc = new Map(); },
  };
}
