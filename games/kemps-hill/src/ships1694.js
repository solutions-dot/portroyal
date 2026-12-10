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
import { model } from "../../../engine/loader.js";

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

/* The men-of-war: the hull is a scan of a model of Le Soleil Royal, the French flagship of 1690 (built 1920 to 1923 by Leo Reiffenstein; scanned by the
   Deutsches Schifffahrtsmuseum, CC BY 4.0; owner, 9 December 2026: "Museum scan + our rig"). It is a three-decker, bigger than any ship du Casse
   brought, and its name is never shown: it stands for the look of a French King's ship of those years, carved and painted, which no hand-built hull
   here could match. tools/kemps-hill/pack_soleil.mjs cuts it at the waterline, takes away the stand, the broken masts and the old rigging, moves the
   paint onto the corners and slims it for phones (50,000 triangles; a lighter copy looked blotchy through the spyglass). The masts, yards, sails, stays and flags
   are ours (rig), so the sails fill and the flags blow (rule 22).
   The hull mesh is made at once with an empty shape that every copy shares, and the shape is filled when the scan arrives, so copies made before then
   show it too. */
const SCAN = { K: 17.4, WATER: 0.36, MID: -0.085, STERN: 0.98, BOW: -1.17 };
const scanGeo = { soleil_near: new THREE.BufferGeometry(), soleil_far: new THREE.BufferGeometry() };   /* the far one is the same scan at 12k triangles, for the ships a long way off */
/* until the shape arrives, its bounds are the scan's known ones (as cut), so a check or the camera's culling made before then still sees a hull there */
for (const G of Object.values(scanGeo)) { G.boundingBox = new THREE.Box3(new THREE.Vector3(-1.2, 0.3, -0.28), new THREE.Vector3(0.98, 0.88, 0.28)); G.boundingSphere = G.boundingBox.getBoundingSphere(new THREE.Sphere()); }
let scanMat = null, scanAsked = false;
function scanHull(name) {
  if (!scanMat) scanMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, flatShading: true, side: THREE.DoubleSide });
  /* the scan's port holes and shadow lines are near black, and from far off each is a pixel of black among the paint (a speckle that crawls as the ship moves):
     the darkest the paint may be is a deep brown, so a port still reads as a port close up and does not sparkle from a distance */
  if (!scanMat.userData.floor) { scanMat.userData.floor = true; scanMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb = max(diffuseColor.rgb, vec3(0.2, 0.15, 0.1));"); }; }
  if (!scanAsked) { scanAsked = true;
    for (const n of Object.keys(scanGeo)) model(n).then((g) => {
      let src = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !src) src = o; });
      if (!src) return;
      /* the packed points are small whole numbers with the scale and offset kept on the mesh (meshopt quantising): bring them back to the scan's own units */
      const P = src.geometry.attributes.position, out = new Float32Array(P.count * 3), v = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(src.matrixWorld); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; }
      const G = scanGeo[n]; G.setAttribute("position", new THREE.BufferAttribute(out, 3));
      if (src.geometry.attributes.color) G.setAttribute("color", src.geometry.attributes.color);
      G.setIndex(src.geometry.index); G.computeBoundingBox(); G.computeBoundingSphere();
    }).catch(() => {}); }
  const m = new THREE.Mesh(scanGeo[name], scanMat);
  /* the scan lies along x with its bow toward -x and y up; here the bow points to -z and the waterline is y = 0 */
  m.scale.setScalar(SCAN.K); m.rotation.y = -Math.PI / 2; m.position.set(0, -SCAN.K * SCAN.WATER, -SCAN.K * SCAN.MID);
  return m;
}
/* the scan's lines as rig() reads them (measured on the scan): deck heights above the waterline, the half breadth at the rail, along its length */
function scanLines() {
  const K = SCAN.K, zS = K * (SCAN.STERN - SCAN.MID), zB = K * (SCAN.BOW - SCAN.MID), L = zS - zB;
  const xOf = (s) => SCAN.STERN - s * (SCAN.STERN - SCAN.BOW);
  const deck = (x) => x > 0.11 ? 0.69 : x > -0.42 ? 0.575 : 0.615;
  return { L, fb: 0, bul: 0.6, z: (s) => zS - s * L, s: (z) => (zS - z) / L, sheer: (s) => K * (deck(xOf(s)) - SCAN.WATER),
    half: (s) => K * 0.275 * Math.sqrt(Math.max(0.12, 1 - Math.pow((xOf(s) + 0.1) / 1.12, 2))) };
}
export function vaisseau(set = false, far = false) {
  const F = scanLines(), g = grp();
  g.add(scanHull(far ? "soleil_far" : "soleil_near"));
  /* masts where the scan's own stood (fore, main and mizzen at 0.79, 0.45 and 0.21 of the length from the stern) */
  const heads = rig(g, F, { masts: [{ s: 0.794, h: 14, r: 0.36, yards: [[11, 17], [19.6, 12], [24.6, 6.4]] }, { s: 0.448, h: 16.5, r: 0.42, yards: [[12.8, 20], [22.6, 14], [28.4, 7.4]] }],
    mizzen: { s: 0.214, h: 12.5, r: 0.26, yard: 14 }, sprit: { heel: 2.6, len: 14, r: 0.34, yard: 12, top: 4.4, rise: 0.7 }, set, shroudN: 5 });
  /* the ensign staff over the carved taffrail, raked aft, and the plain white ensign of the French navy (the ordinance of 1661) */
  const sb = [0, 9.0, 17.2], st = [0, 14.6, 19.4]; spar(sb, st, 0.07, 0.045, SM.spar, g);
  flag(g, "white", 6, 3.9, st[0], st[1], st[2]);
  flag(g, "pennant", 10, 0.85, 0, heads[1].truck[1] - 0.1, heads[1].truck[2]);   /* the long pennant at the main truck */
  g.userData.F = F; return g;
}
/* ---------- the hand-built hulls: the frigates, the flute and the barques ----------
   (owner, 9 December 2026: "Rebuild them properly".) hull() from The Pirates of Negril gives the shape; dress() then makes it read as a wooden ship of
   the 1690s rather than a painted box: planks and their seams on every side (a texture over the paint), the tarred sides a dark brown rather than
   black, the wales standing out from the side as thick black rails, and a gun run out at every port of the King's ships, under its red lid. */
const TAR = 0x3e2c1f, WOOD = 0x9a7446, OCHRE = 0xb38a4a, REDLID = 0x8a2a1e;
let _planks = null;
function planks() {
  if (_planks) return _planks;
  _planks = cv(256, 256, (x, W, H) => {
    x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H);
    const rows = 8, rh = H / rows;
    for (let r = 0; r < rows; r++) {
      const tone = 222 + ((r * 37) % 7) * 4; x.fillStyle = `rgb(${tone},${tone - 4},${tone - 10})`; x.fillRect(0, r * rh, W, rh);
      for (let k = 0; k < 22; k++) { const yy = r * rh + 2 + ((k * 53 + r * 17) % (rh - 4)); x.fillStyle = `rgba(90,70,50,${0.05 + (k % 3) * 0.02})`; x.fillRect(0, yy, W, 1); }   /* the grain */
      x.fillStyle = "rgba(40,28,20,0.55)"; x.fillRect(0, r * rh + rh - 2, W, 2);   /* the seam under each plank */
      const butt = ((r * 3) % 4) * W / 4 + W / 8; x.fillRect(butt, r * rh, 2, rh);   /* the butt joints, staggered */
    }
  });
  _planks.wrapS = _planks.wrapT = THREE.RepeatWrapping; _planks.colorSpace = THREE.SRGBColorSpace;
  return _planks;
}
let _dressed = null, _wale = null, _iron = null, _red = null;
/* g: a group from hull(); o.wales: heights of the wales from the deck edge; o.guns: the port rows that get a gun */
function dress(g, F, { wales = [], guns = [], waleR = 0.12 } = {}) {
  const wAt = g.userData.wAt, zAt = g.userData.zAt, skin = g.getObjectByName("hull");
  if (skin) {
    const geo = skin.geometry, P = geo.attributes.position, C = geo.attributes.color, uv = new Float32Array(P.count * 2);
    const black = new THREE.Color(0x1d1c1b), tar = new THREE.Color(TAR), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) {
      uv[i * 2] = P.getZ(i) / 6; uv[i * 2 + 1] = P.getY(i) / (0.28 * 8);   /* planks about 28 cm wide, 6 m between butts */
      c.fromBufferAttribute(C, i); if (Math.abs(c.r - black.r) + Math.abs(c.g - black.g) + Math.abs(c.b - black.b) < 0.01) C.setXYZ(i, tar.r, tar.g, tar.b);
    }
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); C.needsUpdate = true;
    skin.material = _dressed || (_dressed = new THREE.MeshStandardMaterial({ vertexColors: true, map: planks(), roughness: 0.85, side: THREE.DoubleSide }));
  }
  _wale = _wale || new THREE.MeshStandardMaterial({ color: 0x231a13, roughness: 0.7 });
  for (const h of wales) for (const side of [1, -1]) {
    const pts = []; for (let i = 0; i <= 28; i++) { const s = 0.015 + 0.97 * i / 28, y = F.sheer(s) + h; pts.push(new THREE.Vector3(side * (wAt(s, y) + waleR * 0.4), y, zAt(s, y))); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, waleR, 5), _wale));
  }
  _iron = _iron || new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.45, metalness: 0.6 });
  for (const R of guns) for (let k = 0; k < R.n; k++) {   /* the same places hull() puts its ports */
    const s = R.s0 + ((R.s1 - R.s0) * (k + 0.5)) / R.n, y = F.sheer(s) + R.y - (R.h || 0.6) * 0.08;
    for (const side of [1, -1]) { const gun = cyl(0.1, 0.13, 0.9, _iron, side * (wAt(s, y) + 0.2), y, F.z(s), g, 8); gun.rotation.z = Math.PI / 2; }
  }
}
export function fregate(set = false) {
  /* a light frigate of the King: one battery under red lids between two black wales, ochre sides, blue at the rail with a gilt line, as on the scanned ship */
  const F = lines({ L: 28, B: 7.6, fb: 2.7, bul: 1.1, sheerF: 1.0, sheerA: 2.0, stern: 0.8, bowAt: 0.7, bluff: 2.6, vee: 0.18 });
  const ports = [{ y: -1.35, n: 11, s0: 0.12, s1: 0.86, w: 0.62, h: 0.56, lid: true }];
  const g = hull(F, { stripe: 0, N: 28, deck: solid(0x8a744e, 1), bands: [[-0.04, 0.6, BLUE], [-0.64, 0.08, 0xc9a240], [-0.72, 1.35, OCHRE]], ports: [...ports, { y: 0.55, n: 2, s0: 0.08, s1: 0.2, w: 0.45, h: 0.45 }] });
  dress(g, F, { wales: [-0.74, -2.12], guns: ports });
  const heads = rig(g, F, { masts: [{ s: 0.78, h: 11, r: 0.26, yards: [[8.6, 13], [15.6, 9.5], [19.8, 5]] }, { s: 0.47, h: 12.5, r: 0.29, yards: [[9.8, 15], [17.6, 10.8], [22.2, 5.6]] }],
    mizzen: { s: 0.15, h: 9.5, r: 0.18, yard: 10 }, sprit: { heel: 1.2, len: 10, r: 0.24, yard: 8.6, top: 3.2 }, set });
  const st = stern(g, F, { rows: 1, w: 5.4, king: true, lamps: 1 });
  head(g, F, { len: 3, king: true });
  flag(g, "white", 4, 2.6, st[0], st[1], st[2]);
  flag(g, "pennant", 7, 0.65, 0, heads[1].truck[1] - 0.1, heads[1].truck[2]);
  g.userData.F = F; return g;
}
export function flute(set = false) {
  /* the flute: very full and round, the sides falling in above the waterline, and a narrow, tall, rounded stern with only a small flat at the top;
     plain oiled wood with black wales, a few ports for light guns */
  const F = lines({ L: 30, B: 7.6, fb: 2.6, bul: 1.0, sheerF: 0.9, sheerA: 2.4, stern: 0.42, bowAt: 0.62, bluff: 1.8, vee: 0.1 });
  const ports = [{ y: -1.0, n: 4, s0: 0.2, s1: 0.75, w: 0.55, h: 0.5, lid: true }];
  const g = hull(F, { stripe: 0, N: 28, deck: solid(0x8a744e, 1), bands: [[-0.04, 2.0, WOOD]], ports });
  dress(g, F, { wales: [-0.45, -1.55, -2.15], guns: ports });
  const top = F.sheer(0) + F.bul, z = F.z(0) + 0.3;   /* the high, narrow stern of a flute: a tall tapering board with one window and a little gilt */
  box(2.4, 2.8, 0.2, SM.woodDark, 0, top - 0.6, z, g); box(1.8, 0.5, 0.22, solid(0x2c4a6a, 0.8), 0, top + 0.6, z, g); box(0.7, 0.55, 0.06, GLASS, 0, top - 0.7, z + 0.12, g);
  box(2.0, 0.12, 0.24, GILT, 0, top + 0.3, z, g);
  const heads = rig(g, F, { masts: [{ s: 0.8, h: 11, r: 0.26, tg: 0, yards: [[8.6, 12.5], [15.6, 8.6]] }, { s: 0.48, h: 12, r: 0.28, tg: 0, yards: [[9.4, 14], [16.8, 9.6]] }],
    mizzen: { s: 0.14, h: 9, r: 0.17, yard: 9 }, sprit: { heel: 1.2, len: 9, r: 0.22, yard: 7.6, top: 2.6 }, set });
  const st = [0, top + 4.4, z + 1.0]; spar([0, top, z - 0.2], st, 0.05, 0.035, SM.spar, g);
  flag(g, "white", 3.6, 2.4, st[0], st[1], st[2]);   /* a King's flute: the white ensign */
  box(2.0, 0.8, 5, SM.woodDark, 0, F.sheer(0.55) + 0.4, F.z(0.55), g);   /* the ship's boat on the deck */
  void heads; g.userData.F = F; return g;
}
export function barque(set = false) {
  /* a barque longue: long, narrow, low and open, two masts with square sails and a small topsail on each, a short steep bowsprit;
     plain wood above a black wale, a few swivel guns (pierriers) on the rail, sweeps stowed along the sides */
  const F = lines({ L: 19, B: 4.6, fb: 1.15, bul: 0.75, sheerF: 0.8, sheerA: 0.5, stern: 0.6, bowAt: 0.55, bluff: 2.0, rake: 0.4, transom: 0.3, vee: 0.25, tuck: 0.25 });
  const g = hull(F, { stripe: 0, N: 28, deck: solid(0x7d6a4a, 1), inner: 0x5a4a36, bands: [[-0.04, 0.38, WOOD], [-0.42, 0.07, 0xc49a45]] });   /* bands start below the black rail band hull() always lays (no overlap, no flicker) */
  dress(g, F, { wales: [-0.5, -0.95], waleR: 0.09 });
  const heads = rig(g, F, { masts: [{ s: 0.74, h: 9, r: 0.18, tg: 0, yards: [[7.2, 9.6], [12, 6]] }, { s: 0.4, h: 10, r: 0.2, tg: 0, yards: [[8.0, 10.6], [13.4, 6.6]] }],
    sprit: { heel: 1.0, len: 6, r: 0.14, yard: 5, top: 0 }, set, shroudN: 3 });
  /* the sweeps (the barques could row in a calm), four a side, stowed on crutches along the rail */
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
    const x = s * (F.half(0.5) + 0.05 + k * 0.07), y = F.sheer(0.5) + F.bul + 0.06 + k * 0.03;
    spar([x, y, F.z(0.8)], [x, y, F.z(0.16)], 0.045, 0.035, SM.spar, g);
  }
  _iron = _iron || new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.45, metalness: 0.6 });
  for (const s of [-1, 1]) for (const u of [0.25, 0.62, 0.9]) {   /* the swivel guns on their iron forks */
    const x = s * (F.half(u) - 0.05), y = F.sheer(u) + F.bul + 0.28;
    box(0.05, 0.3, 0.05, SM.iron, x, y - 0.16, F.z(u), g);
    const gun = cyl(0.05, 0.07, 0.8, _iron, x + s * 0.15, y, F.z(u), g, 8); gun.rotation.z = Math.PI / 2;
  }
  const top = F.sheer(0) + F.bul, st = [0, top + 3.4, F.z(0) + 0.6]; spar([0, top - 0.2, F.z(0) - 0.2], st, 0.045, 0.03, SM.spar, g);
  flag(g, "merchant", 2.4, 1.6, st[0], st[1], st[2]);
  void heads; g.userData.F = F; return g;
}
const BUILD = { vaisseau, fregate, flute, barque };
export function frenchShip(kind = "vaisseau", sailsSet = false, far = false) {
  const hull0 = (BUILD[kind] || vaisseau)(sailsSet, far), F = hull0.userData.F, pivot = grp();
  hull0.position.y = F.fb; pivot.add(hull0);
  pivot.traverse((o) => { o.userData.noBatch = true; o.userData.noAudit = true; });
  pivot.userData.kind = kind;
  return pivot;
}
