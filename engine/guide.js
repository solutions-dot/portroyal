/* The helper guide on the ground (every game). When the player stands still or stalls, a gold arrow lies on the ground just in front of
   them and points the way to go, and a gold ring pulses on the ground round the person or place they need. No words on the screen.

   Every game has a first-person camera, so the arrow sits on the ground a few steps ahead, low in the view, where the player can see it
   whichever way they look. It turns to point at the next step on the way. When the goal is behind, it points back toward the player
   (turn round). The ring shows round the goal itself.

   const guide = createGuide({ scene, camera, ground: (x, z) => y, eye: 1.6 });   eye may be a function; with no ground, the ground is the camera's height less the eye
   every frame: guide.point(now, { x, z, tx, tz, final })   the next step on the way (x, z) and the goal (tx, tz), or
                guide.hide(now)                             nothing to show.
   guide.state() says what is shown (for tests). */
import * as THREE from 'three';
import { WATCHING } from './watch.js';

/* The guide's colours, and the rule they keep (owner, 6 December 2026: "the arrow disappears on the sand"): the mark is warm gold with a dark brown edge
   round it, so on ANY ground at least one of the two stands out, pale sand, green grass, a dark road, water or a night yard. tests/guide-contrast.mjs
   checks this against a list of typical grounds, so a change of colour that loses a ground fails the test. */
export const GUIDE_FILL = [255, 226, 140], GUIDE_EDGE = [48, 28, 8];
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function softTex(draw) {   /* a glowing gold mark with a dark edge, drawn on a small canvas: the edge first (wider), then the gold */
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.lineCap = x.lineJoin = 'round';
  x.strokeStyle = x.shadowColor = css(GUIDE_EDGE, 0.9); x.shadowBlur = 2; draw(x, 9, true);
  x.strokeStyle = x.shadowColor = css(GUIDE_FILL); x.shadowBlur = 10; draw(x, 0, false);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function plane(size, map) { const g = new THREE.PlaneGeometry(size, size); g.rotateX(-Math.PI / 2); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, depthTest: true, fog: false, toneMapped: false })); }

/* a big mesh (the ground, a merged street, a ship) is tested only where the ray passes: its triangles, in the mesh's own space, sorted once into a
   2 m grid; the ray is brought into that space, so a mesh that moves (a ship on the swell) is never sorted again, and every cell the ray crosses
   is visited (a 2D grid walk). A small mesh uses three.js's own raycast. */
const GRID = new WeakMap(), _box = new THREE.Box3(), CELL = 2, _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _h = new THREE.Vector3(), _hits = [], _inv = new THREE.Matrix4(), _lr = new THREE.Ray(), _e = new THREE.Vector3();
const key = (cx, cz) => (cx * 73856093) ^ (cz * 19349663);
function gridOf(o) {
  let g = GRID.get(o); if (g && g.geo === o.geometry) return g;
  const geo = o.geometry, p = geo.attributes.position, ix = geo.index, n = p ? ((ix ? ix.count : p.count) / 3) | 0 : 0; const bb = geo.boundingBox || (p ? _box.setFromBufferAttribute(p) : _box.makeEmpty())   /* measured here, not with computeBoundingBox, which logs an error for a shape whose points are gone: engine/copies.js's batches free them once they are on the graphics chip (Port Royal, 8 December 2026); the pieces they draw keep theirs and are tested instead */;
  if (!n || ![bb.min.x, bb.min.z, bb.max.x, bb.max.z].every(Number.isFinite)) { GRID.set(o, (g = { geo, none: true })); return g; }   /* no triangles, or no points left to test */
  const span = ((bb.max.x - bb.min.x) / CELL + 1) * ((bb.max.z - bb.min.z) / CELL + 1);
  if (n < 1500 || span > n * 8) { GRID.set(o, (g = { geo, small: true })); return g; }   /* a small mesh, or a wide one with few triangles (most cells would be empty lists): three.js's own raycast */
  const tri = new Float32Array(n * 9), cells = new Map(), at = (k) => (ix ? ix.getX(k) : k);
  for (let t = 0; t < n; t++) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let v = 0; v < 3; v++) { _a.fromBufferAttribute(p, at(t * 3 + v)); const q = t * 9 + v * 3; tri[q] = _a.x; tri[q + 1] = _a.y; tri[q + 2] = _a.z; x0 = Math.min(x0, _a.x); x1 = Math.max(x1, _a.x); z0 = Math.min(z0, _a.z); z1 = Math.max(z1, _a.z); }
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) { const k = key(cx, cz); let l = cells.get(k); if (!l) cells.set(k, (l = [])); l.push(t); } }
  GRID.set(o, (g = { geo, tri, cells, seen: new Uint32Array(n), stamp: 0 })); return g;
}
export function meshHit(o, ray, far) {   /* how far along the raycaster's ray this mesh first stands, in metres, or Infinity */
  const g = gridOf(o); if (g.none) return Infinity; if (g.small) { _hits.length = 0; o.raycast(ray, _hits); let d = Infinity; for (const h of _hits) if (h.distance < d) d = h.distance; return d; }
  const wr = ray.ray; _inv.copy(o.matrixWorld).invert(); _lr.copy(wr).applyMatrix4(_inv);   /* the ray in the mesh's own space */
  _e.copy(wr.direction).multiplyScalar(far).add(wr.origin).applyMatrix4(_inv);   /* the far end, in that space */
  let d = Infinity; g.stamp++; const T = g.tri;
  const test = (k) => { const l = g.cells.get(k); if (!l) return; for (const t of l) { if (g.seen[t] === g.stamp) continue; g.seen[t] = g.stamp; const q = t * 9;
    _a.set(T[q], T[q + 1], T[q + 2]); _b.set(T[q + 3], T[q + 4], T[q + 5]); _c.set(T[q + 6], T[q + 7], T[q + 8]);
    if (_lr.intersectTriangle(_a, _b, _c, false, _h)) { _h.applyMatrix4(o.matrixWorld); const e = _h.distanceTo(wr.origin); if (e < d && e <= far) d = e; } } };
  /* 2D grid walk (Amanatides and Woo) over x and z from the start to the far end */
  const ox = _lr.origin.x, oz = _lr.origin.z, dx = _e.x - ox, dz = _e.z - oz; let cx = Math.floor(ox / CELL), cz = Math.floor(oz / CELL); const ex = Math.floor(_e.x / CELL), ez = Math.floor(_e.z / CELL);
  const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, tdx = dx ? Math.abs(CELL / dx) : Infinity, tdz = dz ? Math.abs(CELL / dz) : Infinity;
  let tmx = dx ? ((sx > 0 ? (cx + 1) * CELL - ox : ox - cx * CELL) / Math.abs(dx)) : Infinity, tmz = dz ? ((sz > 0 ? (cz + 1) * CELL - oz : oz - cz * CELL) / Math.abs(dz)) : Infinity;
  test(key(cx, cz)); for (let i = 0; i < 64 && (cx !== ex || cz !== ez); i++) { if (tmx < tmz) { cx += sx; tmx += tdx; } else { cz += sz; tmz += tdz; } test(key(cx, cz)); }
  return d;
}
export function createGuide({ scene, camera, ground = null, eye = 1.6 } = {}) {
  /* two chevrons (pointing along +x) and a thin ring, warm gold and bright enough to see in daylight */
  const chev = softTex((x, extra, edge) => { x.lineWidth = 12 + extra; for (const o of [-22, 18]) { x.globalAlpha = edge ? 1 : o < 0 ? 0.8 : 1;   /* thicker and brighter (owner, 17 November 2026: the arrow needed to be a bit brighter) */ x.beginPath(); x.moveTo(44 + o, 30); x.lineTo(78 + o, 64); x.lineTo(44 + o, 98); x.stroke(); } x.globalAlpha = 1; });
  const loop = softTex((x, extra) => { x.lineWidth = 7 + extra; x.beginPath(); x.arc(64, 64, 50, 0, Math.PI * 2); x.stroke(); x.stroke(); });   /* a little brighter and fuller than at first (owner, 17 November 2026: the ring had become too dull) */
  const root = new THREE.Group(); root.name = 'GuideArrow'; root.visible = false;
  const body = plane(0.62, chev); body.renderOrder = 22; root.add(body); root.userData.noAudit = true;
  const ring = new THREE.Group(); ring.name = 'GuideRing'; ring.visible = false; ring.userData.noAudit = true;
  const band = plane(1.15, loop); band.renderOrder = 19; ring.add(band);
  for (const m of [body, band]) { m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.polygonOffsetUnits = -2; m.raycast = () => {}; m.frustumCulled = false; }
  scene.add(root, ring);
  const _d = new THREE.Vector3(), ray = new THREE.Raycaster(), _o = new THREE.Vector3(), _r = new THREE.Vector3();
  let room = 6, roomAt = -1e9, roomDir = 0;
  const seen = (o) => { for (let q = o; q; q = q.parent) if (!q.visible || q === root || q === ring) return false; return true; };
  /* what the arrow can be stopped by: still, solid scenery only, gathered once a second. People, forests and effects are never tested: a ray
     against a skinned body poses every point of it in JavaScript, and walking with the arrow showing was sluggish in Port Royal and Nanny Town
     (19 November 2026) while standing by a person, with the arrow hidden, was fine. */
  let cand = [], candAt = -1e9;
  function candidates(now) { if (now - candAt < 1000) return cand; candAt = now; cand = [];
    scene.traverseVisible((o) => { if (o === root || o === ring || !o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || (!o.layers.mask && !o.userData.drawnByCopies)) return;   /* a piece engine/copies.js draws is off the camera but still a wall: it is tested, its batch (no points kept) is not */
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && (m.transparent || m.depthWrite === false || m.side === THREE.BackSide)) return;   /* nothing solid: the sky dome, its glow, see-through effects (the sky's 2 m grid alone held about 200,000 lists, 16 MB, in Sound System: 8 December 2026) */
      cand.push(o); }); return cand; }
  /* a big still mesh (the ground, a merged street) is tested only where the ray passes: its triangles, in world space, sorted once into a 2 m grid.
     A small mesh, or one that has moved since, uses three.js's own raycast. */
  function clear(px, pz, dir, gy, now) {   /* how far the floor is open that way, so the arrow never lies inside a wall or a counter (a few times a second, at most every 80 ms while turning) */
    const turned = Math.abs(Math.atan2(Math.sin(dir - roomDir), Math.cos(dir - roomDir))) >= 0.15;
    if (now - roomAt < 80 || (now - roomAt < 200 && !turned)) return room;
    roomAt = now; roomDir = dir; room = 6;
    for (const h of [0.35, 0.9]) { _o.set(px, gy + h, pz); _r.set(Math.sin(dir), 0, Math.cos(dir)); ray.set(_o, _r); ray.far = 6.5; ray.camera = camera;
      for (const o of candidates(now)) { if (!seen(o)) continue; const d = meshHit(o, ray, 6.5); if (d < room) room = d; } }
    return room;
  }
  let fade = 0, last = null, shown = false, info = { show: false };
  const groundAt = (x, z) => { const y = ground ? ground(x, z) : null; return Number.isFinite(y) ? y : camera.position.y - (typeof eye === 'function' ? eye() : eye); };

  let want = 1, lx = null, lz = null, speed = 0;
  function tick(now) { const dt = last === null ? 0 : Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; fade += ((shown ? want : 0) - fade) * Math.min(1, dt * 3); return dt; }
  /* soft and quiet: at most half see-through, a slow gentle glow, and it fades right down while you walk the right way */
  function setFade(f, t) { const glow = 0.85 + 0.15 * Math.sin(t * 2.2); body.material.opacity = Math.min(1, 0.9 * f * glow); band.material.opacity = Math.min(1, 0.72 * f * glow); }

  const G = {
    root, ring,
    point(now, { x, z, tx = x, tz = z, final = true }) {
      shown = true; const dt0 = tick(now); const t = now / 1000;
      const px = camera.position.x, pz = camera.position.z, dx = x - px, dz = z - pz, dist = Math.hypot(dx, dz);
      camera.getWorldDirection(_d); const look = Math.atan2(_d.x, _d.z), pitch = Math.asin(Math.max(-1, Math.min(1, _d.y)));
      const way = Math.atan2(dx, dz); let rel = way - look; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      const step = lx === null ? 0 : Math.hypot(px - lx, pz - lz); lx = px; lz = pz; speed += (step / Math.max(1e-3, dt0) - speed) * 0.2;
      want = speed > 0.6 && Math.abs(rel) < 0.6 ? 0.25 : 1;   /* walking the right way: only a faint hint */
      /* how far ahead: low in the view, about half way down from the middle, whatever the pitch and the field of view */
      const half = THREE.MathUtils.degToRad(camera.fov) / 2, drop = Math.max(0.25, Math.min(1.15, half * 0.5 - pitch)), eyeH = Math.max(0.6, camera.position.y - groundAt(px, pz));
      let D = Math.max(1.6, Math.min(6, eyeH / Math.tan(drop)));
      const wide = Math.atan(Math.tan(half) * camera.aspect) * 0.38, side = Math.max(-wide, Math.min(wide, rel)), at = look + side;   /* in front, leaning toward the way to go, never off the side of a narrow phone screen */
      if (Math.abs(rel) < wide) D = Math.min(D, dist - 1.1);   /* never past the place it points to */
      D = Math.min(D, Math.max(Math.abs(rel) <= wide ? 0 : 1.6, clear(px, pz, at, groundAt(px, pz), now) - 0.55));   /* keep it on open floor in front of any wall or counter (it is hidden behind things like everything else); to turn round it never comes closer than 1.6 m */
      const showArrow = Math.abs(rel) > wide || (D > 1.2 && dist > 4.2);   /* near and in view: the ring is enough; near but out of view: still point the way to turn */
      root.visible = !WATCHING && showArrow && fade > 0.02;   /* Watch mode is a show: no arrow and no ring (owner, 13 December 2026) */
      if (showArrow) {
        const ax = px + Math.sin(at) * D, az = pz + Math.cos(at) * D, slide = (t * 0.9) % 1;
        const push = Math.sin(slide * Math.PI) * 0.14;   /* a gentle push toward the way to go */
        root.position.set(ax + Math.sin(way) * push, groundAt(ax, az) + 0.04, az + Math.cos(way) * push);
        root.rotation.set(0, way - Math.PI / 2, 0);   /* the arrow's +x along the way to go */
        const s = 0.9 + 0.2 * Math.min(1, D / 4); root.scale.setScalar(s);
      }
      const tdist = Math.hypot(tx - px, tz - pz);
      ring.visible = !WATCHING && fade > 0.02 && tdist < 40;
      if (ring.visible) { const p = 1 + 0.04 * Math.sin(t * 2); ring.position.set(tx, groundAt(tx, tz) + 0.03, tz); ring.scale.setScalar(p); }
      setFade(fade, t);
      info = { show: true, arrow: showArrow, ring: ring.visible, D: +D.toFixed(2), rel: +rel.toFixed(2), final, x, z, tx, tz };
      return info;
    },
    hide(now = performance.now()) {
      shown = false; tick(now); setFade(fade, now / 1000);
      if (fade < 0.02) { root.visible = false; ring.visible = false; }
      info = { show: false }; return info;
    },
    state: () => info,
    dispose() { scene.remove(root, ring); for (const m of [body, band]) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } },
  };
  if (__DEV__) window.__guide = G;   /* dev builds: tests read what the guide shows */
  return G;
}
