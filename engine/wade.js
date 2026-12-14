/* Wading: people who walk through shallow water stand IN it, with spray thrown up at their feet and rings spreading on the surface behind them (owner,
   14 December 2026, Tacky's valley film: "this water doesnt move.. they should be splashing as they walking along", then "they are walking on top of the water").

   createWading(parent, { points, width, y, depth, color }) -> { at(body, x, z, speed), tick(t), inWater(x, z, within) }
     points, width  the stream's centre line ([[x, z], ...] in the parent's frame) and its width, as given to createStream (engine/sea.js). Without them
                    every body passed to at() counts as wading (a pool, a flooded yard).
     y              the water's surface height (default 0.012, createStream's)
     depth          how far the feet go below the surface (default 0.26 m: the water at the shin). The ground under the water hides the feet, so the
                    legs go into the water there and do not walk on top of it.
     color          the spray's colour (default a pale water white; darker at dusk)

   Each frame, after a film or a walker has placed a body, call at(body, x, z, speed) for it (speed: its ground speed in metres a second, 0 when it
   stands). If (x, z) is in the water it lowers the body's floor (userData.ground, which engine/anim.js groundFeet stands the soles on) to the stream bed
   and makes it a splasher this frame, and returns true; otherwise it gives the body its own floor back and returns false. A body that is not passed to
   at() in a frame gets its floor back at the next tick. Call tick(t) once a frame, with the game clock in seconds: it throws the spray, spreads the
   rings and fades them.
   One draw call for all the spray (a pool of points) and a small pool of rings, so a crowd in a river costs little. */
import * as THREE from 'three';

let DOT = null;
function dot() {
  if (DOT) return DOT;
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.7)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  DOT = new THREE.CanvasTexture(c); DOT.colorSpace = THREE.SRGBColorSpace;
  return DOT;
}
let RING = null;
function ringTex() {
  if (RING) return RING;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 14, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,0.15)'); r.addColorStop(0.8, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  RING = new THREE.CanvasTexture(c); RING.colorSpace = THREE.SRGBColorSpace;
  return RING;
}

export function createWading(parent, { points = null, width = 1.3, y = 0.012, depth = 0.26, color = 0xf4fafa } = {}) {
  /* the centre line as segments, to tell whether a foot is in the water; the bank wanders in and out, so only the middle 80% counts */
  const segs = [];
  if (points) for (let i = 0; i < points.length - 1; i++) segs.push([...points[i], ...points[i + 1]]);
  const half = width * 0.4;
  const inWater = (x, z, within = half) => {   /* within: how far from the centre line counts (default the wading band) */
    if (!segs.length) return true;
    for (const [ax, az, bx, bz] of segs) {
      const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
      if (Math.hypot(x - ax - dx * k, z - az - dz * k) < within) return true;
    }
    return false;
  };
  const mark = (o, name) => { o.name = name; o.frustumCulled = false; o.userData.noBatch = true; o.userData.noAudit = true; o.userData.water = true; parent.add(o); return o; };

  /* the spray: a pool of drops thrown up and falling back */
  const N = 420, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), life = new Float32Array(N), age = new Float32Array(N);
  for (let i = 0; i < N; i++) pos[i * 3 + 1] = -100;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const spray = mark(new THREE.Points(geo, new THREE.PointsMaterial({ map: dot(), color, size: 0.17, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false })), 'wade spray');
  spray.renderOrder = 4;
  let next = 0;
  const throwDrop = (x, z, fx, fz, s) => {
    const i = next; next = (next + 1) % N;
    const a = Math.random() * Math.PI * 2, out = 0.25 + Math.random() * 0.55, up = 1.3 + Math.random() * (0.9 + s * 0.3);   /* a kick of 10 to 25 cm at a walk, higher at a run */
    pos[i * 3] = x + Math.cos(a) * 0.1; pos[i * 3 + 1] = y + 0.02; pos[i * 3 + 2] = z + Math.sin(a) * 0.1;
    vel[i * 3] = Math.cos(a) * out + fx * s * 0.35; vel[i * 3 + 1] = up; vel[i * 3 + 2] = Math.sin(a) * out + fz * s * 0.35;
    life[i] = 0.35 + Math.random() * 0.35; age[i] = 0;
  };

  /* the rings: one spreads from each step and fades */
  const RN = 36, rings = [];
  const rGeo = new THREE.PlaneGeometry(1, 1); rGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < RN; i++) {
    const m = mark(new THREE.Mesh(rGeo, new THREE.MeshBasicMaterial({ map: ringTex(), color, transparent: true, opacity: 0, depthWrite: false })), 'wade ring');
    m.renderOrder = 3; m.visible = false; m.position.y = y + 0.004;
    rings.push({ m, age: 9, life: 1 });
  }
  let rNext = 0;
  const ring = (x, z, s) => { const r = rings[rNext]; rNext = (rNext + 1) % RN; r.m.position.x = x; r.m.position.z = z; r.age = 0; r.life = 0.9 + Math.min(0.6, s * 0.12); r.big = 0.55 + s * 0.12; r.m.visible = true; };

  const was = new WeakMap(),   /* body -> { x, z, acc, step } */
    sunk = new Map();   /* body -> its own floor (userData.ground) before it went into the water */
  const dry = (body) => { if (!sunk.has(body)) return; const g = sunk.get(body); if (g === undefined) delete body.userData.ground; else body.userData.ground = g; sunk.delete(body); };
  let now = new Map(), last = null;   /* body -> [x, z, speed], the latest call this frame */
  return {
    inWater,
    at(body, x, z, speed = 0) {
      if (!inWater(x, z)) { dry(body); return false; }
      if (!sunk.has(body)) sunk.set(body, body.userData.ground);
      body.userData.ground = body.position.y = y - depth;   /* set outright each frame (a film puts the body back at 0 each frame, and its feet grounding may not run in that frame) */
      if (body.visible) now.set(body, [x, z, speed]);
      return true;
    },
    tick(t) {
      const dt = last === null ? 0 : Math.max(0, Math.min(0.1, t - last)); last = t;
      for (const b of [...sunk.keys()]) if (!now.has(b)) dry(b);
      for (const [body, [x, z, s]] of now) {
        const w = was.get(body) || { x, z, acc: 0, step: 0 };
        let fx = x - w.x, fz = z - w.z; const d = Math.hypot(fx, fz) || 1; fx /= d; fz /= d;
        const moving = s > 0.2;
        /* drops: a few a second standing (the water round the legs), many at a run */
        w.acc += dt * (moving ? 22 + s * 20 : 4);
        while (w.acc >= 1) { w.acc -= 1; throwDrop(x + fx * 0.15, z + fz * 0.15, fx, fz, s); }
        /* a ring from each step, about two steps a second at a walk and three at a run, and slowly round a body standing still */
        w.step += dt * (moving ? 1.6 + s * 0.35 : 0.5);
        if (w.step >= 1) { w.step -= 1; ring(x - fx * 0.1, z - fz * 0.1, s); }
        w.x = x; w.z = z; was.set(body, w);
      }
      now = new Map();
      if (dt > 0) {
        for (let i = 0; i < N; i++) {
          if (pos[i * 3 + 1] < -50) continue;
          age[i] += dt;
          vel[i * 3 + 1] -= 9.8 * dt;
          pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
          if (age[i] > life[i] || pos[i * 3 + 1] < y) pos[i * 3 + 1] = -100;   /* back in the water */
        }
        geo.attributes.position.needsUpdate = true;
        for (const r of rings) {
          if (!r.m.visible) continue;
          r.age += dt;
          const k = r.age / r.life;
          if (k >= 1) { r.m.visible = false; continue; }
          const sz = 0.25 + r.big * Math.sqrt(k) * 1.6;
          r.m.scale.set(sz, 1, sz);
          r.m.material.opacity = 0.95 * (1 - k);
        }
      }
    },
  };
}
