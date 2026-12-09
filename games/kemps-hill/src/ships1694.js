/* The French fleet of 1694 (owner, 9 December 2026: "The French ships are still stand-ins ... do that").
   The record: Beeston saw "three men-of-war and 23 transports" come in on 17 June 1694 and seventeen ships make for Carlisle Bay on 18 July; a French
   summary of the expedition gives the King's ships as three vaisseaux, two frigates and a flute, and the rest were the flibustiers' craft of
   Saint-Domingue. No ship of the fleet is named in the sources read, so these are the kinds of ship of those years, each built to what the sources say of
   its kind (docs/games/kemps-hill/looks.md lists them):
   - vaisseau: a fourth rate, a "fregate-vaisseau" of about 44 guns, two batteries (12-pounders below, 6- or 8-pounders above), about 37 m by 10 m: the
     proportions of the Bourbon of 1692 (140 by 38 French feet, Winfield and Roberts) brought down to a fourth rate.
   - fregate: a light frigate of one battery, about 24 guns, about 28 m.
   - flute: the King's storeship, a flute: a round, full hull with a narrow, high, pear-shaped stern and short masts.
   - barque: a barque longue of the flibustiers: long, narrow, low and open-decked, of shallow draught, with two masts (square sails, a small topsail).
   What all of them share, and what sets them apart from the ships of 1720 in The Pirates of Negril: a bowsprit steeved up steeply with no jib-boom,
   a spritsail under it and a sprit topsail on a small mast at its end (both went out early in the 18th century), a lateen sail on the mizzen, a tall
   stern with lanterns on the taffrail, and the King's ships painted blue with gilt above the wales. The King's ships fly the plain white ensign (the
   ordinance of 1661); the transports the merchant flag, blue with a white cross. Every flag blows and every set sail fills (rule 22).
   frenchShip(kind, sailsSet) -> a group whose origin is the waterline; the hull lies along z, bow toward -z. */
import * as THREE from "three";
import { cv, solid, mesh, box, cyl, grp } from "../../pirates-negril/src/gfx.js";
import { lines, hull, squareMast, shrouds, spar, rope, sail, SM } from "../../pirates-negril/src/ships.js";
import { flutter, billowSail } from "../../../engine/cloth-wind.js";

const BLUE = 0x2b3d66, GILT = solid(0xc9a240, 0.35, 0.7), BLUEM = solid(BLUE, 0.8), GLASS = solid(0x4c6470, 0.25, 0.2), LAMP = solid(0xe7d9a8, 0.4, 0.1);
let _white, _merchant, _pennant;
const flagMat = (k) => {
  if (k === "white") return (_white = _white || new THREE.MeshStandardMaterial({ color: 0xf1eee4, roughness: 0.95, side: THREE.DoubleSide }));
  if (k === "pennant") return (_pennant = _pennant || new THREE.MeshStandardMaterial({ color: 0xf1eee4, roughness: 0.95, side: THREE.DoubleSide }));
  return (_merchant = _merchant || new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95, map: cv(120, 80, (x, W, H) => { x.fillStyle = "#24408a"; x.fillRect(0, 0, W, H); x.fillStyle = "#f1eee4"; x.fillRect(W * 0.36, 0, 12, H); x.fillRect(0, H / 2 - 6, W, 12); }) }));
};
/* a flag hoisted at (x, y, z): its hoist edge there, flying aft (+z), blowing in the shared breeze */
function flag(g, kind, w, h, x, y, z) {
  const geo = new THREE.PlaneGeometry(w, h, 16, 3); geo.translate(w / 2, -h / 2, 0);
  if (kind === "pennant") {   /* a pennant tapers from the hoist to a point at the fly */
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, -h / 2 + (P.getY(i) + h / 2) * (1 - 0.9 * P.getX(i) / w));
    P.needsUpdate = true;
  }
  const f = mesh(geo, flagMat(kind), x, y, z, g); f.rotation.y = -Math.PI / 2;
  flutter(f, { kind: kind === "pennant" ? "pennant" : "flag" });
  return f;
}
/* the yard positions squareMast uses, so set sails hang on its yards */
const yardZ = (z, r, h, top, y) => z - r - 0.14 - (y > h ? r * 1.9 : 0) - (y > h + top ? r * 1.4 : 0);
/* square sails set on a mast's yards: each from its yard down to the yard below (the course to just above the rail) */
function setSquare(g, { z, r, h, top, deck, yards, foot }) {
  yards.forEach(([y, len], i) => {
    const below = i ? yards[i - 1] : null, zz = yardZ(z, r, h, top, y), top0 = deck + y - 0.1, bot = below ? deck + below[0] + 0.35 : deck + foot;
    const wT = len * 0.46, wB = below ? below[1] * 0.46 : len * 0.5, sg = grp(g); sg.position.z = zz; sg.rotation.y = Math.PI / 2;
    const s = sail([[0, bot, -wB], [0, bot, wB], [0, top0, wT], [0, top0, -wT]], 0.45 + 0.04 * len, sg, 6);
    s.material = billowSail(s.material.clone(), { amp: 0.06 });
  });
}
/* take away the furled rolls squareMast lays on its yards when the sails are set instead */
function unfurl(m) { const out = []; m.traverse((o) => { if (o.isMesh && o.geometry.type === "CylinderGeometry" && o.material.map && o.rotation.z) out.push(o); }); for (const o of out) o.parent.remove(o); }

/* the rig every ship here shares: square masts, a lateen mizzen, the steep bowsprit with its spritsail and sprit topmast, the stays */
function rig(g, F, { masts, mizzen, sprit, set, shroudN = 4 }) {
  const at = (z) => F.half(F.s(z)), heads = [];
  for (const M of masts) {
    const z = F.z(M.s), d = F.sheer(F.s(z)), top = M.h * 0.6, tg = M.tg ?? M.h * 0.3, r = M.r;
    const m = squareMast(g, { z, h: M.h, r, yards: M.yards, deck: d, top, tg });
    shrouds(g, { z: z + 0.3, hounds: d + M.h - 0.1, n: shroudN, at, y0: d + F.bul, gap: 0.6, rat: 0.6, r: 0.022 });
    if (set) { unfurl(m); setSquare(g, { z, r, h: M.h, top, deck: d, yards: M.yards, foot: F.bul + 1.2 }); }
    heads.push({ z, d, h: M.h, top: m.userData.topHead, truck: [0, d + M.h + top + tg, z - r * 3.3] });
  }
  if (mizzen) {   /* the mizzen: a pole with a lateen yard slung across it at a slant, its fore end low over the quarterdeck */
    const z = F.z(mizzen.s), d = F.sheer(F.s(z)), H = mizzen.h;
    spar([0, d - 1, z], [0, d + H, z], mizzen.r, mizzen.r * 0.6, SM.spar, g);
    box(mizzen.r * 7, 0.07, mizzen.r * 5, SM.sparDark, 0, d + H * 0.72, z, g);
    shrouds(g, { z: z + 0.2, hounds: d + H * 0.72, n: 3, at, y0: d + F.bul, gap: 0.5, rat: 0.5, r: 0.018 });
    const a = [0, d + H * 0.28, z - mizzen.yard * 0.42], b = [0, d + H * 1.02, z + mizzen.yard * 0.58];
    spar(a, b, 0.11, 0.06, SM.sparDark, g);
    if (set) { const s = sail([[0, a[1], a[2]], [0.3, d + F.bul + 0.9, z + mizzen.yard * 0.52], b, b], 0.5, g, 6); s.material = billowSail(s.material.clone(), { amp: 0.06 }); }
    else spar([0, a[1] + 0.18, a[2]], [0, b[1] + 0.18, b[2]], 0.17, 0.1, SM.spar, g).material = sailRoll();
  }
  /* the bowsprit, steeved up about 35 degrees, no jib-boom; at its end the sprit topmast stands upright with its yard; the spritsail yard is slung under it */
  const bz = F.z(1) + sprit.heel, by = F.sheer(1) + 0.4, rise = sprit.rise ?? 0.6, end = [0, by + Math.sin(rise) * sprit.len, bz - Math.cos(rise) * sprit.len];
  spar([0, by - 0.2, bz + 1.4], end, sprit.r, sprit.r * 0.6, SM.spar, g);
  const sy = by + Math.sin(rise) * sprit.len * 0.62, sz = bz - Math.cos(rise) * sprit.len * 0.62;   /* the spritsail yard */
  spar([-sprit.yard / 2, sy - 0.3, sz], [sprit.yard / 2, sy - 0.3, sz], 0.06, 0.06, SM.sparDark, g);
  if (sprit.top) {
    spar(end, [0, end[1] + sprit.top, end[2] - 0.2], sprit.r * 0.45, sprit.r * 0.3, SM.spar, g);
    box(sprit.r * 4, 0.06, sprit.r * 3, SM.sparDark, 0, end[1] + 0.05, end[2], g);
    spar([-sprit.top * 0.42, end[1] + sprit.top * 0.72, end[2] - 0.15], [sprit.top * 0.42, end[1] + sprit.top * 0.72, end[2] - 0.15], 0.04, 0.04, SM.sparDark, g);
  }
  if (set) {
    const sg = grp(g); sg.position.z = sz - 0.6; sg.rotation.y = Math.PI / 2;
    const s = sail([[0, sy - 0.3 - sprit.yard * 0.42, -sprit.yard * 0.46], [0, sy - 0.3 - sprit.yard * 0.42, sprit.yard * 0.46], [0, sy - 0.32, sprit.yard * 0.46], [0, sy - 0.32, -sprit.yard * 0.46]], 0.5, sg, 5);
    s.material = billowSail(s.material.clone(), { amp: 0.06 });
    if (sprit.top) { const tg = grp(g); tg.position.z = end[2] - 0.45; tg.rotation.y = Math.PI / 2; const w = sprit.top * 0.4, y1 = end[1] + sprit.top * 0.7, y0 = end[1] + 0.25; const t = sail([[0, y0, -w], [0, y0, w], [0, y1, w], [0, y1, -w]], 0.3, tg, 4); t.material = billowSail(t.material.clone(), { amp: 0.05 }); }
  } else spar([-sprit.yard * 0.42, sy - 0.18, sz], [sprit.yard * 0.42, sy - 0.18, sz], 0.1, 0.1, SM.spar, g).material = sailRoll();
  rope(end, [0, -F.fb + 0.6, F.z(1) + 0.4], 0.03, SM.tar, g);   /* the bobstay */
  /* the stays: fore to the bowsprit, main to the fore, mizzen to the main; topmast stays likewise */
  const [fore, main] = heads;
  rope([0, fore.d + fore.h, fore.z], [0, by + Math.sin(rise) * sprit.len * 0.85, bz - Math.cos(rise) * sprit.len * 0.85], 0.04, SM.tar, g);
  rope(fore.top, end, 0.025, SM.tar, g);
  if (main) { rope([0, main.d + main.h, main.z], [0, fore.d + 1.4, fore.z + 0.6], 0.04, SM.tar, g); rope(main.top, [0, fore.d + fore.h, fore.z], 0.025, SM.tar, g); }
  if (mizzen && main) { const z = F.z(mizzen.s), d = F.sheer(F.s(z)); rope([0, d + mizzen.h * 0.72, z], [0, main.d + 2.2, main.z + 0.5], 0.025, SM.tar, g); }
  return heads;
}
let _roll;
const sailRoll = () => _roll || (_roll = new THREE.MeshStandardMaterial({ color: 0xd9cfb2, roughness: 1 }));

/* the stern: a flat, tall stern with windows, gilt rails and three lanterns on the taffrail; quarter galleries on each side */
function stern(g, F, { rows = 2, w, galleries = true, king = true, lamps = 3 }) {
  const z = F.z(0) + 0.05, top = F.sheer(0) + F.bul, H = rows * 1.25 + 0.9;
  box(w, H, 0.16, king ? BLUEM : SM.woodDark, 0, top - H / 2, z, g);
  for (let r = 0; r < rows; r++) for (let k = -2; k <= 2; k++) box(w / 7, 0.62, 0.06, GLASS, k * w / 5.6, top - 0.95 - r * 1.25, z + 0.1, g);
  for (let r = 0; r <= rows; r++) box(w + 0.1, 0.1, 0.12, king ? GILT : SM.ochre, 0, top - 0.5 - r * 1.25, z + 0.12, g);
  box(w * 0.92, 0.45, 0.2, king ? GILT : SM.wood, 0, top + 0.2, z, g);   /* the taffrail */
  for (let k = 0; k < lamps; k++) {   /* the lanterns on their iron brackets */
    const x = lamps === 1 ? 0 : (k - (lamps - 1) / 2) * w * 0.38;
    box(0.05, 0.7, 0.05, SM.iron, x, top + 0.75, z + 0.25, g);
    cyl(0.2, 0.15, 0.55, LAMP, x, top + 1.35, z + 0.3, g, 8); cyl(0.05, 0.22, 0.25, GILT, x, top + 1.75, z + 0.3, g, 8);
  }
  if (galleries) for (const s of [-1, 1]) {
    const x = s * (F.half(0.04) + 0.25), y = top - 1.6;
    box(0.6, 2.2, 2.4, king ? BLUEM : SM.woodDark, x, y, F.z(0.04), g);
    box(0.06, 0.6, 1.6, GLASS, x + s * 0.31, y + 0.2, F.z(0.04), g);
    box(0.7, 0.12, 2.6, king ? GILT : SM.ochre, x, y + 1.15, F.z(0.04), g);
  }
  /* the ensign staff, raked aft over the taffrail */
  const sb = [0, top + 0.2, z - 0.3], st = [0, top + 5.6, z + 1.4]; spar(sb, st, 0.06, 0.04, SM.spar, g);
  return st;
}
/* the head: the beak under the bowsprit, a gilt figure (a lion, as on many French ships of the time) and the head rails */
function head(g, F, { len, king = true }) {
  const y = F.sheer(1) - 0.9, z0 = F.z(1) + 0.4;
  spar([0, y - 0.8, z0], [0, y + 0.2, z0 - len], 0.35, 0.12, SM.woodDark, g);
  const lion = grp(g, 0, y + 0.45, z0 - len + 0.1); lion.rotation.x = -0.5;
  cyl(0.22, 0.3, 1.0, king ? GILT : SM.wood, 0, 0, 0, lion, 8); mesh(new THREE.SphereGeometry(0.28, 8, 6), king ? GILT : SM.wood, 0, 0.6, -0.08, lion);
  for (const s of [-1, 1]) spar([s * 0.5, F.sheer(1) + 0.2, z0 + 0.4], [s * 0.12, y + 0.3, z0 - len * 0.8], 0.05, 0.04, king ? GILT : SM.woodDark, g);
}

export function vaisseau(set = false) {
  const F = lines({ L: 37, B: 10.1, fb: 4.6, bul: 1.3, sheerF: 1.2, sheerA: 3.0, stern: 0.82, bowAt: 0.72, bluff: 2.8, vee: 0.12 });
  const g = hull(F, { stripe: 0, N: 26, deck: solid(0x8a744e, 1), bands: [[0.05, 1.15, BLUE], [-0.42, 0.1, 0xc9a240], [-0.5, 0.85, 0x8f6a40], [-2.55, 1.1, 0x8f6a40]],
    ports: [{ y: -3.0, n: 11, s0: 0.12, s1: 0.84, w: 0.8, h: 0.72, lid: true }, { y: -0.9, n: 11, s0: 0.1, s1: 0.86, w: 0.72, h: 0.64, lid: true }, { y: 0.7, n: 3, s0: 0.08, s1: 0.28, w: 0.55, h: 0.5 }] });
  const heads = rig(g, F, { masts: [{ s: 0.79, h: 13, r: 0.34, yards: [[10.2, 16], [18.4, 11.5], [23.2, 6]] }, { s: 0.47, h: 15, r: 0.38, yards: [[11.8, 18.5], [21, 13], [26.4, 6.6]] }],
    mizzen: { s: 0.15, h: 12, r: 0.24, yard: 13 }, sprit: { heel: 1.6, len: 13, r: 0.32, yard: 11, top: 4.2 }, set, shroudN: 5 });
  const st = stern(g, F, { rows: 2, w: 7.4, king: true, lamps: 3 });
  head(g, F, { len: 4.2, king: true });
  flag(g, "white", 5.2, 3.4, st[0], st[1], st[2]);   /* the plain white ensign of the French navy */
  flag(g, "pennant", 9, 0.8, 0, heads[1].truck[1] - 0.1, heads[1].truck[2]);   /* the long pennant at the main truck */
  box(2.2, 0.9, 7, SM.woodDark, 0, F.sheer(0.6) + 0.5, F.z(0.6), g);   /* the boats on the booms */
  g.userData.F = F; return g;
}
export function fregate(set = false) {
  const F = lines({ L: 28, B: 7.6, fb: 2.7, bul: 1.1, sheerF: 1.0, sheerA: 2.0, stern: 0.8, bowAt: 0.7, bluff: 2.6, vee: 0.18 });
  const g = hull(F, { stripe: 0, N: 24, deck: solid(0x8a744e, 1), bands: [[0.05, 0.95, BLUE], [-0.42, 0.08, 0xc9a240], [-0.55, 0.85, 0x8f6a40]], ports: [{ y: -0.95, n: 11, s0: 0.12, s1: 0.86, w: 0.66, h: 0.6, lid: true }, { y: 0.55, n: 2, s0: 0.08, s1: 0.2, w: 0.45, h: 0.45 }] });
  const heads = rig(g, F, { masts: [{ s: 0.78, h: 11, r: 0.26, yards: [[8.6, 13], [15.6, 9.5], [19.8, 5]] }, { s: 0.47, h: 12.5, r: 0.29, yards: [[9.8, 15], [17.6, 10.8], [22.2, 5.6]] }],
    mizzen: { s: 0.15, h: 9.5, r: 0.18, yard: 10 }, sprit: { heel: 1.2, len: 10, r: 0.24, yard: 8.6, top: 3.2 }, set });
  const st = stern(g, F, { rows: 1, w: 5.4, king: true, lamps: 1 });
  head(g, F, { len: 3, king: true });
  flag(g, "white", 4, 2.6, st[0], st[1], st[2]);
  flag(g, "pennant", 7, 0.65, 0, heads[1].truck[1] - 0.1, heads[1].truck[2]);
  g.userData.F = F; return g;
}
export function flute(set = false) {
  /* the flute: very full and round, the sides falling in above the waterline, and a narrow, tall, rounded stern with only a small flat at the top */
  const F = lines({ L: 30, B: 7.6, fb: 2.6, bul: 1.0, sheerF: 0.9, sheerA: 2.4, stern: 0.42, bowAt: 0.62, bluff: 1.8, vee: 0.1 });
  const g = hull(F, { stripe: 0, N: 26, deck: solid(0x8a744e, 1), bands: [[-0.55, 0.22, 0x2a2522], [-1.4, 0.22, 0x2a2522]], ports: [{ y: -0.85, n: 4, s0: 0.2, s1: 0.75, w: 0.55, h: 0.5, lid: true }] });
  const top = F.sheer(0) + F.bul, z = F.z(0) + 0.3;   /* the high, narrow stern of a flute: a tall tapering board with one window and a little gilt */
  box(2.4, 2.8, 0.2, SM.woodDark, 0, top - 0.6, z, g); box(1.8, 0.5, 0.22, solid(0x2c4a6a, 0.8), 0, top + 0.6, z, g); box(0.7, 0.55, 0.06, GLASS, 0, top - 0.7, z + 0.12, g);
  const heads = rig(g, F, { masts: [{ s: 0.8, h: 11, r: 0.26, tg: 0, yards: [[8.6, 12.5], [15.6, 8.6]] }, { s: 0.48, h: 12, r: 0.28, tg: 0, yards: [[9.4, 14], [16.8, 9.6]] }],
    mizzen: { s: 0.14, h: 9, r: 0.17, yard: 9 }, sprit: { heel: 1.2, len: 9, r: 0.22, yard: 7.6, top: 2.6 }, set });
  const st = [0, top + 4.4, z + 1.0]; spar([0, top, z - 0.2], st, 0.05, 0.035, SM.spar, g);
  flag(g, "white", 3.6, 2.4, st[0], st[1], st[2]);   /* a King's flute: the white ensign */
  void heads; g.userData.F = F; return g;
}
export function barque(set = false) {
  /* a barque longue: long, narrow, low and open, two masts with square sails and a small topsail on each, a short steep bowsprit */
  const F = lines({ L: 19, B: 4.6, fb: 1.15, bul: 0.75, sheerF: 0.8, sheerA: 0.5, stern: 0.6, bowAt: 0.55, bluff: 2.0, rake: 0.4, transom: 0.3, vee: 0.25, tuck: 0.25 });
  const g = hull(F, { stripe: 0.18, N: 26, deck: solid(0x7d6a4a, 1), inner: 0x5a4a36, bands: [[0.55, 0.2, 0x8a5a2c]] });
  const heads = rig(g, F, { masts: [{ s: 0.74, h: 9, r: 0.18, tg: 0, yards: [[7.2, 9.6], [12, 6]] }, { s: 0.4, h: 10, r: 0.2, tg: 0, yards: [[8.0, 10.6], [13.4, 6.6]] }],
    sprit: { heel: 1.0, len: 6, r: 0.14, yard: 5, top: 0 }, set, shroudN: 3 });
  /* a sweep or two along the rail (the barques could row in a calm) and a flagstaff at the stern with the merchant flag */
  for (const s of [-1, 1]) spar([s * (F.half(0.5) + 0.05), F.sheer(0.5) + F.bul + 0.05, F.z(0.75)], [s * (F.half(0.5) + 0.05), F.sheer(0.5) + F.bul + 0.05, F.z(0.2)], 0.05, 0.04, SM.spar, g);
  const top = F.sheer(0) + F.bul, st = [0, top + 3.4, F.z(0) + 0.6]; spar([0, top - 0.2, F.z(0) - 0.2], st, 0.045, 0.03, SM.spar, g);
  flag(g, "merchant", 2.4, 1.6, st[0], st[1], st[2]);
  void heads; g.userData.F = F; return g;
}
const BUILD = { vaisseau, fregate, flute, barque };
export function frenchShip(kind = "vaisseau", sailsSet = false) {
  const hull0 = (BUILD[kind] || vaisseau)(sailsSet), F = hull0.userData.F, pivot = grp();
  hull0.position.y = F.fb; pivot.add(hull0);
  pivot.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; });
  pivot.userData.kind = kind;
  return pivot;
}
