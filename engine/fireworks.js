/* engine/fireworks.js: fireworks for any game (made 9 December 2026 for Independence, 1962, the midnight over the National Stadium; docs/ENGINE.md, "Fireworks").
   One THREE.Points object holds every spark of every burst, so a whole sky of fireworks is one draw call.

     const F = createFireworks({ seed, colours, bursts, sparks });   parent.add(F.group);
     F.launch(x, y, z, colour?)   a burst at that point (a ring of sparks that rise, spread, fall and fade over about 2.4 s); the oldest burst is reused when all are busy
     F.tick(t)                    every frame, with the clock in seconds; nothing is drawn while no burst is alive
     F.show(on)                   show or hide the whole effect

   Sparks are additive, so they glow on a dark sky and never darken a bright one; they are not lights and cost nothing to shade. */
import * as THREE from 'three';

const sprite = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); t = new THREE.CanvasTexture(c); return t; }; })();
const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };

export function createFireworks({ seed = 1, colours = [0xfed100, 0x30c060, 0xffffff, 0xff8a3a], bursts = 8, sparks = 48, size = 0.9, life = 2.4, speed = 9 } = {}) {
  const N = bursts * sparks, r = rngOf(seed * 7919 + 3), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = new Float32Array(N * 3), org = new Float32Array(bursts * 3), born = new Float32Array(bursts).fill(-1e9), tint = [];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size, map: sprite(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false });
  const group = new THREE.Group(); group.name = 'fireworks'; const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.userData.noBatch = true; group.add(pts);
  let next = 0, now = 0;
  const c3 = new THREE.Color();
  function launch(x, y, z, colour) {
    const b = next; next = (next + 1) % bursts; born[b] = now; org[b * 3] = x; org[b * 3 + 1] = y; org[b * 3 + 2] = z; c3.set(colour ?? colours[(r() * colours.length) | 0]); tint[b] = c3.clone();
    for (let k = 0; k < sparks; k++) { const i = b * sparks + k, th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), sp = speed * (0.55 + r() * 0.45);
      vel[i * 3] = Math.sin(ph) * Math.cos(th) * sp; vel[i * 3 + 1] = Math.cos(ph) * sp * 0.9; vel[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * sp; }
  }
  function tick(t) {
    now = t; let any = false;
    for (let b = 0; b < bursts; b++) {
      const a = t - born[b], live = a >= 0 && a < life;
      for (let k = 0; k < sparks; k++) { const i = b * sparks + k;
        if (!live) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0; continue; }
        any = true; const drag = 1 - Math.exp(-2.2 * a), s = (1 - Math.exp(-2.2 * a)) / 2.2;   /* sparks slow down as they spread */
        pos[i * 3] = org[b * 3] + vel[i * 3] * s; pos[i * 3 + 1] = org[b * 3 + 1] + vel[i * 3 + 1] * s - 0.5 * 3.2 * a * a; pos[i * 3 + 2] = org[b * 3 + 2] + vel[i * 3 + 2] * s;
        const f = Math.max(0, 1 - a / life) * (0.5 + 0.5 * Math.sin(a * 40 + k)) ** 0.3; col[i * 3] = tint[b].r * f; col[i * 3 + 1] = tint[b].g * f; col[i * 3 + 2] = tint[b].b * f; void drag; }
    }
    pts.visible = any; geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  }
  return { group, launch, tick, show: (on) => { group.visible = !!on; } };
}
