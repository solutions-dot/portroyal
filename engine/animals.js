/* engine/animals.js: small animals any game can put in a yard (rule 10). The hen began in Windrush (games/windrush/src/scenery.js) and is
   shared with Morant Bay, 1865.
     const h = hen(seed);  group.add(h);  each frame: h.userData.tick(t)   (a game's own ticker list, as Windrush's Q.tickers)
   A hen is about 0.35 m to the top of its comb. Since 11 December 2026 (owner: "lets create better hen models for the engine for use in all the
   games") she is "Halva the Chicken" by Pia Heugel (Sketchfab, CC BY 4.0: credit it in each game that shows hens; shared/sources/animals/LICENSE.md),
   packed by tools/animals/pack_animals.mjs as shared/models/hen.js, with her own idle clip, each hen at her own point in it and a little faster or
   slower, and a shade of her own (seed). The hen made in code below shows until the model has arrived (and stays if it cannot be fetched):
   a round body, a head with a red comb and a beak, a tail, legs; it pecks now and then. */
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { model } from './loader.js';

/* the real hen: loaded once for every game; scaled so she stands H metres to her comb, turned so she looks along +z as the code hen does */
const HEN_H = 0.4;
let henTpl = null, henLoad = null;
function loadHen() {
  return (henLoad ||= model('hen').then((g) => {
    const sc = g.scene || g; sc.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(sc), k = HEN_H / Math.max(1e-6, b.max.y - b.min.y);
    sc.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    henTpl = { scene: sc, clip: g.animations[0] || null, k, lift: -b.min.y * k, cx: (b.min.x + b.max.x) / 2 * k, cz: (b.min.z + b.max.z) / 2 * k };
    return henTpl;
  }).catch(() => null));
}

const MATS = new Map();
const flat = (c) => MATS.get(c) || MATS.set(c, new THREE.MeshLambertMaterial({ color: c })).get(c);
function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
const mesh = (geo, m, x, y, z, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
const box = (w, h, d, m, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
export function hen(seed = 1) {
  const g = new THREE.Group(),
    r = rng(seed),
    c = [0x8a5a34, 0xe8e0cc, 0x2e2a26][(r() * 3) | 0];
  const b = mesh(new THREE.SphereGeometry(0.11, 8, 6), flat(c), 0, 0.17, 0, g);
  b.scale.set(0.85, 0.85, 1.2);
  const head = new THREE.Group(); head.position.set(0, 0.3, 0.12); g.add(head);
  mesh(new THREE.SphereGeometry(0.055, 6, 5), flat(c), 0, 0, 0, head);
  box(0.018, 0.04, 0.05, flat(0xc0302a), 0, 0.05, 0, head);
  mesh(new THREE.ConeGeometry(0.02, 0.05, 4), flat(0xd9a030), 0, -0.005, 0.06, head).rotation.x = Math.PI / 2;
  const tail = mesh(new THREE.ConeGeometry(0.07, 0.16, 5), flat(c), 0, 0.27, -0.14, g);
  tail.rotation.x = -0.9;
  for (const s of [-1, 1]) box(0.012, 0.11, 0.012, flat(0xd9a030), s * 0.04, 0.055, 0, g);
  g.scale.setScalar(0.88);
  g.userData.noBatch = true;
  g.traverse((o) => (o.userData.noBatch = true));
  const code = [...g.children];   /* the hen made in code, hidden when the real one comes */
  const S = { mx: null, last: null };
  loadHen().then((T) => {
    if (!T) return;
    const body = SkeletonUtils.clone(T.scene), holder = new THREE.Group();
    holder.scale.setScalar(T.k / 0.88); holder.position.set(-T.cx / 0.88, T.lift / 0.88, -T.cz / 0.88); holder.add(body);
    const shade = [1, 0.9, 1.08, 0.82][(r() * 4) | 0];   /* a hen of her own: lighter or darker */
    body.traverse((o) => { o.userData.noBatch = true; if (o.isMesh) { o.material = o.material.clone(); o.material.color.setScalar(shade); } });
    for (const c of code) c.visible = false;
    g.add(holder);
    if (T.clip) { S.mx = new THREE.AnimationMixer(body); const a = S.mx.clipAction(T.clip); a.time = r() * T.clip.duration; a.timeScale = 0.85 + r() * 0.3; a.play(); }
  });
  g.userData.tick = (t, dt) => {
    if (dt === undefined) dt = S.last === null ? 0.016 : Math.min(0.1, Math.max(0, t - S.last));
    S.last = t;
    if (S.mx) S.mx.update(dt);
    else { const k = Math.max(0, Math.sin(t * 1.3 + seed * 2.1)) ** 6; head.position.set(0, 0.3 - k * 0.2, 0.12 + k * 0.08); }
    g.rotation.y += Math.sin(t * 0.21 + seed) * 0.002;
  };
  return g;
}
