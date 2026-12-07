/* Stone, timber and rock: the builders the places are made from. Each returns a THREE.Group standing on y = 0 at its own origin.
   What each is modelled on, and what is a general picture, is in docs/games/hutchinson.md ("Places"). */
import * as THREE from "three";
import { shutterWindow as engineShutterWindow } from "../../../engine/house-detail.js";
import { leafCrownGeo, leafMat } from "../../../engine/flora.js";
import { T, cv, grain, std, solid, flat, mesh, box, cyl, plane, grp, rng } from "./gfx.js";
import { makeDoor } from "../../../engine/door.js";

export const LIME = [176, 168, 148],   /* cut white limestone, weathered */
  LIME_DARK = [128, 122, 108];
/* rubble limestone: rough stones of many sizes laid in pale lime mortar, as the ruin's walls are (Cundall; the JNHT photographs) */
const RUB = new Map();
export function rubble(rgb = LIME, repeat = [2, 2]) {
  const key = rgb + "|" + repeat;
  if (!RUB.has(key))
    RUB.set(
      key,
      cv(
        256,
        256,
        (x, w, h) => {
          const r = rng(rgb[0] * 7 + rgb[1]);
          x.fillStyle = `rgb(${Math.min(255, rgb[0] + 26)},${Math.min(255, rgb[1] + 24)},${Math.min(255, rgb[2] + 18)})`;
          x.fillRect(0, 0, w, h);
          let y = 0;
          while (y < h) {
            const rh = Math.min(h - y, 20 + r() * 20);
            let xx = -r() * 30;
            while (xx < w) {
              const sw = 22 + r() * 44,
                k = 0.78 + r() * 0.34,
                warm = (r() - 0.5) * 14;
              x.fillStyle = `rgb(${(rgb[0] * k + warm) | 0},${(rgb[1] * k + warm * 0.6) | 0},${(rgb[2] * k) | 0})`;
              for (const o of [0, w]) {
                x.beginPath();
                x.roundRect(xx + 1.5 - o + (xx < 0 ? w : 0) * 0, y + 1.5, sw - 3, rh - 3, 4 + r() * 4);
                x.fill();
              }
              xx += sw;
            }
            y += rh;
          }
          grain(x, w, h, 16);
        },
        repeat,
      ),
    );
  return RUB.get(key);
}
const stoneMat = (rgb, rx, ry) => std(rubble(rgb, [Math.max(1, Math.round(rx)), Math.max(1, Math.round(ry))]), 1);
export const rubbleMat = stoneMat;
export const WM = {
  wood: solid(0x6e5238, 0.95),
  woodDark: solid(0x3b2a1e, 0.95),
  shingle: solid(0x5d5347, 1),
  iron: solid(0x2b2d31, 0.6, 0.3),
  dark: new THREE.MeshBasicMaterial({ color: 0x050505 }),
  pit: new THREE.MeshBasicMaterial({ color: 0x020202, side: THREE.BackSide }),
  rope: solid(0xb59a6a, 1),
  plaster: solid(0xd8cfb8, 1),
  cloth: solid(0x7a2f2a, 1),
  linen: solid(0xd9d0b8, 1),
  glass: solid(0x4f6468, 0.25, 0.1),
};
/* a block of masonry: the stone texture repeats about every 1.4 m, whatever the size */
export function stoneBox(w, h, d, rgb = LIME, x = 0, y = h / 2, z = 0, parent) {
  return box(w, h, d, stoneMat(rgb, Math.max(w, d) / 1.4, h / 1.4), x, y, z, parent);
}
/* a dry-stone field wall, as round every pen in the limestone hills: len along x, a row of rough capstones on top */
export function fieldWall(len, h = 1.1, seed = 3) {
  const g = grp(),
    r = rng(seed);
  stoneBox(len, h, 0.55, LIME_DARK, 0, h / 2, 0, g);
  for (let x = -len / 2 + 0.25; x < len / 2 - 0.1; x += 0.46) {
    const s = mesh(new THREE.IcosahedronGeometry(0.2, 0), flat([0x8f897c, 0x9a9486, 0x857f73][(r() * 3) | 0]), x + (r() - 0.5) * 0.06, h + 0.04, (r() - 0.5) * 0.06, g);
    s.scale.set(1.15, 0.5, 1.2);
  }
  return g;
}
/* a small shuttered window in a thick stone wall, facing +z: the engine's (engine/house-detail.js shutterWindow: a frame and sill, a dark opening,
   board shutters on ledges with strap hinges and pintles), in this game's materials. userData.leaves and swing(k) open the shutters. */
export function shutterWindow(w = 0.8, h = 1.0, open = 0, o = {}) {
  return engineShutterWindow(w, h, { open, wood: WM.wood, frame: WM.woodDark, dark: WM.dark, iron: WM.iron, ...o });
}
/* a hipped roof of wooden shingles over a w by d block, its eaves a little wider than the walls */
export function hipRoof(w, d, rise = 1.9, over = 0.35) {
  const g = grp(),
    W = w / 2 + over,
    D = d / 2 + over,
    ridge = Math.max(0.4, W - D),
    v = [-W, 0, -D, W, 0, -D, W, 0, D, -W, 0, D, -ridge, rise, 0, ridge, rise, 0],
    idx = [0, 4, 5, 0, 5, 1, 2, 5, 4, 2, 4, 3, 3, 4, 0, 1, 5, 2];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo.toNonIndexed(), new THREE.MeshStandardMaterial({ color: 0x5d5347, roughness: 1, side: THREE.DoubleSide, flatShading: true }));
  g.add(m);
  box(2 * W, 0.08, 2 * D, WM.woodDark, 0, -0.04, 0, g);
  return g;
}
/* a stone well: a ring of cut stone, a timber frame, a windlass with its rope, and a pail on the rim */
export function well() {
  const g = grp();
  const ring = mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.85, 18, 1, true), stoneMat(LIME, 4, 1), 0, 0.425, 0, g);
  ring.material = ring.material.clone();
  ring.material.side = THREE.DoubleSide;
  const top = mesh(new THREE.RingGeometry(0.72, 1.0, 18), stoneMat(LIME_DARK, 3, 1), 0, 0.85, 0, g);
  top.rotation.x = -Math.PI / 2;
  const water = mesh(new THREE.CircleGeometry(0.74, 18), solid(0x10202a, 0.2), 0, 0.3, 0, g);
  water.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) box(0.14, 2.1, 0.14, WM.woodDark, s * 1.0, 1.05, 0, g);
  box(2.3, 0.14, 0.14, WM.woodDark, 0, 2.1, 0, g);
  const roller = cyl(0.09, 0.09, 1.9, WM.wood, 0, 1.55, 0, g, 8);
  roller.rotation.z = Math.PI / 2;
  cyl(0.012, 0.012, 0.75, WM.rope, 0.2, 1.17, 0, g, 5);
  /* the crank turns on the roller's axis: userData.turn(a) winds it (a in radians) */
  const crank = grp(g, 1.12, 1.55, 0);
  box(0.05, 0.36, 0.05, WM.iron, 0, 0, 0.0, crank);
  box(0.05, 0.05, 0.3, WM.iron, 0, 0.16, 0.15, crank);
  for (const o of [roller, crank]) o.traverse((m) => (m.userData.noBatch = true));
  g.userData.turn = (a) => {
    crank.rotation.x = a;
    roller.rotation.x = a;
  };
  return g;
}
/* a sea chest or strongbox with a lid that lifts (userData.open(k)) */
export function chest(w = 0.95, d = 0.5, h = 0.5, fill = 0) {
  /* a real box: a floor and four boards 2.5 cm thick, open at the top under the lid, iron straps round the outside only. fill: how high
     (0 to 1 of the body) it is packed inside, with a dark cloth over what is in it */
  const g = grp(),
    H = h * 0.68,
    t = 0.025;
  box(w, t, d, WM.woodDark, 0, t / 2, 0, g);
  for (const z of [-1, 1]) box(w, H, t, WM.woodDark, 0, H / 2, z * (d / 2 - t / 2), g);
  for (const x of [-1, 1]) box(t, H, d - 2 * t, WM.woodDark, x * (w / 2 - t / 2), H / 2, 0, g);
  if (fill) box(w - 2 * t - 0.004, H * fill - t, d - 2 * t - 0.004, solid(0x2e2420, 1), 0, t + (H * fill - t) / 2, 0, g);
  for (const x of [-w * 0.32, w * 0.32]) {
    for (const z of [-1, 1]) box(0.05, H + 0.01, 0.008, WM.iron, x, H / 2, z * (d / 2 + 0.004), g);
    box(0.05, 0.008, d + 0.016, WM.iron, x, 0.004, 0, g);
  }
  const hinge = grp(g, 0, H, -d / 2);
  box(w, h * 0.3, d, WM.woodDark, 0, h * 0.15, d / 2, hinge);
  for (const x of [-w * 0.32, w * 0.32]) {
    box(0.05, 0.008, d + 0.016, WM.iron, x, h * 0.3 + 0.004, d / 2, hinge);
    for (const z of [0, d]) box(0.05, h * 0.3, 0.008, WM.iron, x, h * 0.15, z + (z ? 0.004 : -0.004), hinge);
  }
  hinge.traverse((o) => (o.userData.noBatch = true));
  g.userData.open = (k) => (hinge.rotation.x = -k * 1.25);
  return g;
}
export function chair(c = WM.woodDark) {
  const g = grp();
  for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) box(0.045, 0.45, 0.045, c, x, 0.225, z, g);
  box(0.46, 0.04, 0.46, c, 0, 0.47, 0, g);
  for (const x of [-0.2, 0.2]) box(0.045, 0.55, 0.045, c, x, 0.76, -0.2, g);
  box(0.44, 0.16, 0.035, c, 0, 0.92, -0.2, g);
  return g;
}
/* a bench: L long, the seat 0.45 m high */
export function bench(L = 2, c = WM.woodDark) {
  const g = grp();
  box(L, 0.05, 0.36, c, 0, 0.45, 0, g);
  for (const x of [-L / 2 + 0.15, L / 2 - 0.15]) box(0.06, 0.45, 0.32, c, x, 0.225, 0, g);
  return g;
}
/* a candle in a brass stick; userData.light(on) lights or snuffs it */
export function candle(lit = true) {
  const g = grp();
  cyl(0.05, 0.065, 0.02, solid(0xb8963c, 0.35, 0.8), 0, 0.01, 0, g, 10);
  cyl(0.012, 0.014, 0.1, solid(0xb8963c, 0.35, 0.8), 0, 0.07, 0, g, 8);
  cyl(0.014, 0.014, 0.14, solid(0xe9e2cc, 0.6), 0, 0.19, 0, g, 8);
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.flame(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  f.scale.set(0.16, 0.2, 1);
  f.position.y = 0.32;
  f.visible = lit;
  f.userData.noBatch = true;
  f.userData.noAudit = true;   /* a candle flame sprite */
  g.add(f);
  g.userData.light = (on) => (f.visible = on);
  return g;
}
/* a coat on a wall peg: a traveller's coat with no traveller in it. kind: 'riding' (the default: long and full in the skirt, a short cape over the
   shoulders, deep turned cuffs and a muddy hem), 'merchant' (a fitted coat of good cloth, narrower, with pocket flaps, small close buttons, plain
   cuffs and a white neckcloth showing at the collar) or 'boy' (a short jacket, two thirds the size, ending at the hip with small cuffs). The hall's
   searchers found "riding coats, a merchant's coat, a boy's jacket" (the look text in steps.js), so the pegs hold a mix, not six of one coat. */
export function hungCoat(c = 0x5a3a2a, kind = "riding") {
  /* hung by its collar on a peg: a body with some depth that widens to the skirts, sleeves hanging at the sides, a collar, cuffs and a row of
     buttons. Faces +z, its back to the wall. The peg is at y = 1.6; the boy's jacket is built in a smaller group hung from the same peg. */
  const g = grp(),
    m = solid(c, 1),
    dark = solid(new THREE.Color(c).multiplyScalar(0.7).getHex(), 1),
    mud = solid(new THREE.Color(c).multiplyScalar(0.45).getHex(), 1),
    light = solid(new THREE.Color(c).multiplyScalar(1.25).getHex(), 1),
    brass = solid(0xb8963c, 0.4, 0.7);
  box(0.5, 0.05, 0.06, WM.woodDark, 0, 1.62, 0.03, g);
  cyl(0.012, 0.012, 0.1, WM.iron, 0, 1.6, 0.08, g, 6).rotation.x = Math.PI / 2;
  const boy = kind === "boy",
    merchant = kind === "merchant",
    f = boy ? 0.64 : 1,   /* the boy's jacket: everything about two thirds */
    len = boy ? 0.62 : merchant ? 0.88 : 0.98,   /* shoulders to hem */
    top = 1.6,
    rTop = merchant ? 0.15 : 0.17,
    rHem = boy ? 0.2 : merchant ? 0.21 : 0.3;
  const k = grp(g, 0, top * (1 - f), 0);   /* a group scaled about the peg's height */
  k.scale.setScalar(f);
  const body = cyl(rTop, rHem, len, m, 0, top - len / 2, 0.1, k, 14);   /* shoulders to hem, flattened to a hung coat's depth */
  body.scale.z = 0.3;
  const yoke = mesh(new THREE.SphereGeometry(rTop, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, top - 0.02, 0.1, k);
  yoke.scale.set(1.05, 0.25, 0.3);
  const collar = mesh(new THREE.TorusGeometry(merchant ? 0.06 : 0.075, merchant ? 0.016 : 0.024, 6, 14, Math.PI), dark, 0, top, 0.11, k);
  collar.rotation.x = -Math.PI / 2 + 0.4;
  if (merchant) box(0.07, 0.05, 0.012, WM.linen, 0, top - 0.07, 0.17, k);   /* the neckcloth */
  if (kind === "riding") {
    const cape = cyl(0.19, 0.25, 0.15, dark, 0, top - 0.1, 0.1, k, 14);   /* a short cape over the shoulders, for the rain */
    cape.scale.z = 0.34;
    const hem = cyl(rHem + 0.004, rHem + 0.006, 0.1, mud, 0, top - len + 0.05, 0.1, k, 14);   /* splashed with the road */
    hem.scale.z = 0.3;
  }
  const arm = boy ? 0.4 : 0.6,
    cuffH = kind === "riding" ? 0.14 : boy ? 0.07 : 0.08;
  for (const s of [-1, 1]) {
    const sl = cyl(0.05, 0.062, arm, m, s * 0.21, top - 0.05 - arm / 2, 0.1, k, 10);
    sl.rotation.z = s * 0.08;
    cyl(0.066, 0.066, cuffH, kind === "riding" ? dark : merchant ? light : dark, s * (0.21 + arm * 0.065), top - 0.05 - arm + cuffH / 2 - 0.02, 0.1, k, 10).rotation.z = s * 0.08;   /* the cuff */
  }
  const n = boy ? 4 : merchant ? 9 : 6,
    step = (len - 0.12) / n;
  for (let i = 0; i < n; i++) mesh(new THREE.SphereGeometry(merchant ? 0.009 : 0.012, 6, 4), brass, 0.03, top - 0.1 - i * step, 0.1 + (rTop + ((rHem - rTop) * (0.1 + i * step)) / len) * 0.3, k);
  if (merchant) for (const s of [-1, 1]) box(0.09, 0.03, 0.02, dark, s * 0.1, top - 0.62, 0.1 + (rTop + (rHem - rTop) * 0.7) * 0.3 + 0.005, k).rotation.z = s * 0.1;   /* the pocket flaps */
  return g;
}
/* a plain room: floor, four walls with openings, a boarded ceiling on beams. walls: [{ line: [ax, az, bx, bz], gaps: [{ at, w, h, sill }] }] */
export function room({ x0, z0, x1, z1, h = 3, floor, wall, beams = true, t = 0.5, ceiling = WM.woodDark }) {
  const g = grp();
  box(x1 - x0, 0.06, z1 - z0, floor, (x0 + x1) / 2, -0.03, (z0 + z1) / 2, g).name = "terrain";
  if (ceiling) box(x1 - x0, 0.1, z1 - z0, ceiling, (x0 + x1) / 2, h + 0.05, (z0 + z1) / 2, g);
  if (beams) for (let x = x0 + 1; x < x1 - 0.6; x += 1.4) box(0.16, 0.2, z1 - z0 - 0.52, WM.woodDark, x, h - 0.1, (z0 + z1) / 2, g);
  return g;
}
/* a wall with openings, from (ax, az) to (bx, bz): solid pieces round each gap (a door from the floor, a window above its sill) */
export function wallRun(parent, [ax, az, bx, bz], h, mat, gaps = [], t = 0.5) {
  const len = Math.hypot(bx - ax, bz - az),
    seg = grp(parent, ax, 0, az);
  seg.rotation.y = -Math.atan2(bz - az, bx - ax);
  let s = 0;
  const piece = (a, b, y0, y1) => b - a > 0.01 && y1 - y0 > 0.01 && box(b - a, y1 - y0, t, mat, (a + b) / 2, (y0 + y1) / 2, 0, seg);
  for (const gp of gaps.slice().sort((a, b) => a.at - b.at)) {
    const a = gp.at - gp.w / 2,
      b = gp.at + gp.w / 2,
      sill = gp.sill || 0,
      top = sill + (gp.h || 2.1);
    piece(s, a, 0, h);
    piece(a, b, 0, sill);
    piece(a, b, top, h);
    s = b;
  }
  piece(s, len, 0, h);
  return seg;
}
/* limestone rocks: karst boulders, pale and pitted. n lumps in a rough pile about s across */
export function rocks(s = 1, seed = 1, n = 3) {   /* a weathered limestone outcrop: one low main stone, smaller ones leaning on it, sunk into the ground (it was three pale blobs piled up: owner, 29 November 2026) */
  const g = grp(),
    r = rng(seed),
    cols = [0x8f8878, 0x7d776a, 0x9a9384, 0x6f6a5e];
  for (let i = 0; i < n + 2; i++) {
    const main = i === 0, k = s * (main ? 0.7 + r() * 0.15 : 0.22 + r() * 0.3), a = r() * 6.283, d = main ? 0 : s * (0.45 + r() * 0.35),
      o = mesh(new THREE.IcosahedronGeometry(k, 0), flat(cols[(r() * cols.length) | 0]), Math.cos(a) * d, k * (main ? 0.2 : 0.15), Math.sin(a) * d * 0.8, g);
    o.scale.set(1.15 + r() * 0.3, main ? 0.5 + r() * 0.12 : 0.45 + r() * 0.2, 0.85 + r() * 0.3);
    o.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3);
  }
  return g;
}
/* dry scrub: logwood and thorn, grey-green, low. Leaves from the engine's photographed leaf cards (it was four faceted green balls: rule "never build
   leaves from balls", owner, 29 November 2026) */
export function scrub(seed = 1, s = 1) {
  const g = grp(),
    r = rng(seed);
  cyl(0.035, 0.06, 0.5 * s, solid(0x4a3a2a, 1), 0, 0.25 * s, 0, g, 5);
  const list = [];
  for (let i = 0; i < 4; i++) list.push([(r() - 0.5) * s * 0.6, 0.5 * s + r() * 0.35 * s, (r() - 0.5) * s * 0.6, s * (0.34 + r() * 0.22), 0.7]);
  const m = new THREE.Mesh(leafCrownGeo(list, { seed, tint: [0.62, 0.7, 0.46] }), leafMat());
  m.name = "scrub leaves"; m.castShadow = true; m.userData.leaves = m.userData.floraPart = m.userData.veg = true; g.add(m);
  return g;
}
export { makeDoor, cv, plane };
