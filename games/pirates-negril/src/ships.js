import { timberRails, runningRig } from '../../../engine/ship-trim.js';
import { rigSail, windCloth, flutter } from "../../../engine/cloth-wind.js";
import { model } from "../../../engine/loader.js";
/* Ships, their gear and the shark: the builders the three places share. Everything here is drawn in code.
   A hull is a set of lines (how wide she is and how high her rail stands, from stern to bow); the planking, the deck, the bulwarks and the
   stern are made from those lines, so a schooner, a cutter, a brig and a two-decker are the same builder with different numbers.
   Every ship lies along z with her bow toward -z; y = 0 is her deck amidships and her waterline is at y = -fb.
   What each ship is modelled on, and what is still a general picture, is in docs/games/shark-papers.md ("Places"). */
import * as THREE from "three";
import { cv, std, solid, mesh, box, cyl, grp } from "./gfx.js";
import { loftSkin } from "../../../engine/loft.js";

const DS = { side: THREE.DoubleSide };
export const SM = {
  spar: solid(0xa98654, 0.8),   /* pine spars, oiled */
  sparDark: solid(0x2a2522, 0.9),   /* mastheads, tops and yards, blacked */
  tar: solid(0x1b1a19, 0.95),   /* standing rigging, tarred */
  hemp: solid(0xbfa675, 1),   /* running rigging */
  iron: solid(0x26282b, 0.6, 0.35),
  gun: solid(0x1c1d1f, 0.5, 0.5),
  wood: solid(0x7a5a3c, 0.9),
  woodDark: solid(0x3a2a1f, 0.95),
  red: solid(0x8a2f24, 0.95),   /* red ochre, as inboard works were painted */
  ochre: solid(0xc49a45, 0.9),
  brass: solid(0xb8963c, 0.35, 0.8),
  bone: solid(0xe6dfcc, 0.6),
  lead: solid(0x8a8f92, 0.6, 0.3),
  white: solid(0xe8e2d0, 0.9),
};
let _sail, _grate, _hull;
const sailMat = () =>
  _sail ||
  (_sail = new THREE.MeshStandardMaterial({
    map: cv(256, 256, (x, W, H) => {
      x.fillStyle = "#ddd3b6";
      x.fillRect(0, 0, W, H);
      for (let i = 0; i < 8; i++) {
        x.fillStyle = `rgba(${150 + ((i * 37) % 30)},${138 + ((i * 53) % 24)},110,0.10)`;
        x.fillRect(i * 32, 0, 32, H);
        x.fillStyle = "rgba(96,84,60,0.32)";
        x.fillRect(i * 32, 0, 1.5, H);
      }
      for (let i = 0; i < 900; i++) {
        x.fillStyle = `rgba(110,98,70,${(Math.random() * 0.06).toFixed(3)})`;
        x.fillRect(Math.random() * W, Math.random() * H, 2, 6);
      }
    }),
    roughness: 1,
    side: THREE.DoubleSide,
  }));
const grateMat = () =>
  _grate ||
  (_grate = std(
    cv(128, 128, (x, W, H) => {
      x.fillStyle = "#1a1512";
      x.fillRect(0, 0, W, H);
      x.fillStyle = "#8a6a46";
      for (let i = 0; i < 8; i++) {
        x.fillRect(i * 16, 0, 9, H);
        x.fillRect(0, i * 16, W, 9);
      }
    }),
    0.9,
  ));
const hullMat = () => _hull || (_hull = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const UP = new THREE.Vector3(0, 1, 0);
/* a rope, stay or spar from a to b: r at a, r1 at b */
export function rope(a, b, r = 0.012, m = SM.tar, parent, seg = 5, r1 = r) {
  const A = V(a),
    d = V(b).sub(A),
    L = d.length(),
    o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r, L, seg, 1, seg < 7), m);
  o.position.copy(A).addScaledVector(d, 0.5);
  o.quaternion.setFromUnitVectors(UP, d.normalize());
  if (parent) parent.add(o);
  return o;
}
export const spar = (a, b, r0, r1, m = SM.spar, parent) => rope(a, b, r0, m, parent, 10, r1);
export function sail(c, belly = 0.25, parent, n = 6) {
  return rigSail(sailMat(), c, belly, parent, n);
}
/* a three-cornered sail (a jib or a staysail): the head corner doubled */
export const jib = (tack, clew, head, belly, parent) => sail([tack, clew, head, head], belly, parent, 5);

/* ---------- the hull ---------- */
const BLACK = 0x1d1c1b,
  OCHRE = 0xc49a45,
  PALE = 0xb9b29a;
/* the lines of a hull. s runs from the stern (0) to the bow (1). */
/* rake: how far the stem leans forward for each metre below the deck (0, upright), with a curved forefoot; transom: the same for the stern board,
   leaning aft; drag: how much deeper the keel is at the stern than at the bow (the Jamaica sloop's deep heel). All 0 keeps the old upright box ends.
   Read from the photographs of a model of Rackam's sloop William (modelshipmaster.com, "Pirate Sloop William") and the usual Jamaica and Bermuda sloop:
   low, long, a sheer rising to the bow, a raked stem, a raked mast and a long, steeved bowsprit (docs/games/pirates-negril.md). */
export function lines({ L, B, fb = 1.5, bul = 0.85, sheerF = 0, sheerA = 0, stern = 0.74, bowAt = 0.6, bluff = 2.4, rake = 0, transom = 0, drag = 0, vee = 0, tuck = 0 }) {
  const h = B / 2;
  return {
    L, B, fb, bul, rake, transom, drag, vee, tuck,
    z: (s) => (0.5 - s) * L,
    s: (z) => 0.5 - z / L,
    half: (s) => (s < 0.3 ? h * (stern + (1 - stern) * Math.sin((Math.max(0, s) / 0.3) * (Math.PI / 2))) : s < bowAt ? h : h * Math.pow(Math.max(0, 1 - Math.pow((s - bowAt) / (1 - bowAt), bluff)), 0.6)),
    sheer: (s) => sheerA * Math.pow(Math.max(0, (0.4 - s) / 0.4), 2) + sheerF * Math.pow(Math.max(0, (s - 0.5) / 0.5), 2),
  };
}
/* the planked hull, her deck, bulwarks and stern, from her lines.
   o: stripe (height of the ochre band below the deck edge, 0 for none), bands ([[y from the deck, height, colour]] for more),
      ports ([{ y, n, s0, s1, w, h, lid }] rows of gun ports), deck (a material, or false), inner (inboard bulwark colour), N stations */
export function hull(F, o = {}) {
  const g = grp(),
    N = o.N || 30,
    stripe = o.stripe ?? 0.3,
    pos = [],
    col = [],
    idx = [],
    c = new THREE.Color();
  const wAt = (s, y) => {
    const sh = F.sheer(s),
      k = (y + F.fb) / (sh + F.fb);   /* 0 at the waterline, 1 at the deck edge */
    /* vee: the sides close in toward the waterline (a sharp, deep hull rather than a box); tuck: and more so under the stern */
    const v = (F.vee || 0) + (F.tuck || 0) * Math.max(0, 1 - s / 0.22) ** 1.5,
      k1 = Math.min(1, Math.max(0, k));
    return Math.max(0.04, F.half(s) * (k >= 0 ? 0.9 + 0.1 * k1 - v * (1 - k1) ** 1.4 : Math.max(0.35, 0.9 - v + k * 0.5)));
  };
  /* the lean of the ends: below the deck the stem goes aft as it goes down (a raked stem) and the stern board goes forward (a raked transom) */
  const sm = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)),
    bowK = (s) => sm((s - 0.78) / 0.22) ** 1.3,
    sternK = (s) => sm((0.14 - s) / 0.14),
    zAt = (s, y) => { const d = Math.max(0, F.sheer(s) - y); return F.z(s) + d * ((F.rake || 0) * bowK(s) - (F.transom || 0) * sternK(s)); };
  /* the keel line: deeper aft (drag), and rising in a curve to the forefoot under the stem */
  const WL = -F.fb + 0.12,
    keelY = (s) => {
      const deep = -F.fb - 1.3 - (F.drag || 0) * (0.5 - s);
      if (!F.rake) return deep;
      const t = sm((s - 0.7) / 0.3);
      return Math.min(WL - 0.02, deep + (WL - 0.05 - deep) * t * t);
    };
  /* bands from the rail down: [top, bottom, colour], heights measured from the local deck edge */
  const B = [[F.bul, -0.04, BLACK]];
  if (stripe) B.push([-0.04, -0.04 - stripe, o.stripeColor || OCHRE]);
  for (const [y, hgt, colr] of o.bands || []) B.push([y, y - hgt, colr]);
  B.sort((a, b) => b[0] - a[0]);
  const full = [];
  let top = F.bul;
  for (const b of B) {
    if (b[0] < top - 0.001) full.push([top, b[0], BLACK]);
    full.push(b);
    top = b[1];
  }
  const strip = (yTop, yBot, colour, fixedBot) => {
    for (const side of [1, -1]) {
      const base = pos.length / 3;
      c.set(colour);
      for (let i = 0; i <= N; i++) {
        const s = i / N,
          sh = F.sheer(s),
          y0 = sh + yTop,
          y1 = fixedBot === undefined ? sh + yBot : fixedBot;
        pos.push(side * wAt(s, y0), y0, zAt(s, y0), side * wAt(s, y1), y1, zAt(s, y1));
        col.push(c.r, c.g, c.b, c.r, c.g, c.b);
      }
      for (let i = 0; i < N; i++) {
        const a = base + i * 2;
        idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }
  };
  for (const [a, b, colr] of full) strip(a, b, colr);
  strip(top, 0, BLACK, -F.fb + 0.12);   /* down to just above the water */
  /* below the waterline: pale "white stuff" over the bottom, as most hulls of the time were payed */
  const ROWS = F.rake || F.drag ? 5 : 1;
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    c.set(o.bottom || PALE);
    for (let i = 0; i <= N; i++) {
      const s = i / N,
        w0 = wAt(s, WL),
        yk = keelY(s);
      for (let r = 0; r <= ROWS; r++) {
        const u = r / ROWS,
          y = WL + (yk - WL) * u,
          w = ROWS > 1 ? Math.max(0.05, w0 * Math.pow(Math.max(0, 1 - u * u), 0.6)) : r ? wAt(s, y) : w0;   /* a round bilge, narrowing to the keel */
        pos.push(side * w, y, zAt(s, y));
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < N; i++)
      for (let r = 0; r < ROWS; r++) {
        const a = base + i * (ROWS + 1) + r,
          b = a + ROWS + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
  }
  /* the stern: a flat transom from the rail to below the water */
  {
    const ys = [F.sheer(0) + F.bul, F.sheer(0) - 0.04, F.sheer(0) - 0.04 - (stripe || 0.3), WL, keelY(0)],
      cs = [BLACK, stripe ? o.stripeColor || OCHRE : BLACK, BLACK, o.bottom || PALE],
      wT = (y) => (y >= WL || ROWS === 1 ? wAt(0, y) : Math.max(0.05, wAt(0, WL) * Math.pow(Math.max(0, 1 - ((y - WL) / (keelY(0) - WL)) ** 2), 0.6)));
    for (let k = 0; k < 4; k++) {
      c.set(cs[k]);
      const steps = k === 3 ? ROWS : 1;
      for (let j = 0; j < steps; j++) {
        const b = pos.length / 3,
          ya = ys[k] + ((ys[k + 1] - ys[k]) * j) / steps,
          yb = ys[k] + ((ys[k + 1] - ys[k]) * (j + 1)) / steps;
        for (const y of [ya, yb]) for (const sd of [-1, 1]) {
          pos.push(sd * wT(y), y, zAt(0, y) + 0.001);
          col.push(c.r, c.g, c.b);
        }
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const skin = new THREE.Mesh(geo, hullMat());
  skin.name = "hull";
  g.add(skin);
  /* the deck: planks running fore and aft, following the sheer */
  if (o.deck !== false) {
    const p = [],
      uv = [],
      ix = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N,
        w = Math.max(0.02, F.half(s) - 0.02),
        z = F.z(s),
        y = F.sheer(s);
      p.push(-w, y, z, w, y, z);
      uv.push(-w / 1.6, z / 3, w / 1.6, z / 3);
    }
    for (let i = 0; i < N; i++) {
      const a = i * 2;
      ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    dg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    dg.setIndex(ix);
    dg.computeVertexNormals();
    const dk = new THREE.Mesh(dg, o.deck || SM.wood);
    dk.name = "terrain";
    g.add(dk);
    g.userData.deck = dk;
  }
  /* the bulwark's inboard face and the rail on top of it */
  if (o.inner !== false) {
    const p = [],
      cl = [],
      ix = [],
      inC = new THREE.Color(o.inner || 0x6e4a34),
      capC = new THREE.Color(o.cap || 0x4a3626);
    for (const side of [1, -1]) {
      const base = p.length / 3;
      for (let i = 0; i <= N; i++) {
        const s = i / N,
          z = F.z(s),
          sh = F.sheer(s),
          wo = wAt(s, sh + F.bul),
          wi = Math.max(0.01, F.half(s) - 0.13);
        p.push(side * wi, sh, z, side * wi, sh + F.bul, z, side * (wi - 0.05), sh + F.bul + 0.035, z, side * (wo + 0.05), sh + F.bul + 0.035, z, side * (wo + 0.05), sh + F.bul - 0.03, z);
        cl.push(inC.r, inC.g, inC.b, inC.r, inC.g, inC.b, capC.r, capC.g, capC.b, capC.r, capC.g, capC.b, capC.r, capC.g, capC.b);
      }
      for (let i = 0; i < N; i++)
        for (let k = 0; k < 4; k++) {
          const a = base + i * 5 + k;
          ix.push(a, a + 1, a + 5, a + 1, a + 6, a + 5);
        }
    }
    /* across the stern */
    const b0 = p.length / 3,
      z = F.z(0),
      sh = F.sheer(0),
      w = F.half(0);
    p.push(-w, sh, z - 0.13, w, sh, z - 0.13, -w, sh + F.bul, z - 0.13, w, sh + F.bul, z - 0.13, -w - 0.05, sh + F.bul + 0.035, z - 0.2, w + 0.05, sh + F.bul + 0.035, z - 0.2, -w - 0.05, sh + F.bul + 0.035, z + 0.06, w + 0.05, sh + F.bul + 0.035, z + 0.06);
    for (let k = 0; k < 4; k++) cl.push(inC.r, inC.g, inC.b);
    for (let k = 0; k < 4; k++) cl.push(capC.r, capC.g, capC.b);
    ix.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2, b0 + 4, b0 + 5, b0 + 6, b0 + 5, b0 + 7, b0 + 6);
    const bg = new THREE.BufferGeometry();
    bg.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    bg.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3));
    bg.setIndex(ix);
    bg.computeVertexNormals();
    g.add(new THREE.Mesh(bg, hullMat()));
  }
  /* gun ports: a dark opening in the side, a lid lifted above it when lid is true */
  for (const R of o.ports || [])
    for (let k = 0; k < R.n; k++) {
      const s = R.s0 + ((R.s1 - R.s0) * (k + 0.5)) / R.n,
        y = F.sheer(s) + R.y,
        z = F.z(s),
        w = R.w || 0.7,
        hh = R.h || 0.6,
        ds = 0.01,
        ang = Math.atan2(wAt(s + ds, y) - wAt(s - ds, y), (2 * ds * F.L));
      for (const side of [1, -1]) {
        const x = side * (wAt(s, y) + 0.02),
          pt = box(0.06, hh, w, R.color ? solid(R.color, 0.9) : SM.tar, x, y, z, g);
        pt.rotation.y = side * ang;
        if (R.lid) {
          const ld = box(hh * 0.8, 0.05, w, SM.red, x + side * hh * 0.38, y + hh * 0.56, z, g);   /* the lid, triced up */
          ld.rotation.y = side * ang;
          ld.rotation.z = side * 0.25;
        }
      }
    }
  /* the stem and the rudder */
  if (F.rake || F.transom || F.drag) {
    /* the stem: along the forefoot's curve and up the raked bow to just above the rail */
    const pts = [];
    for (let i = 0; i <= 8; i++) { const s = 0.78 + (0.22 * i) / 8, y = keelY(s); pts.push([0, y, zAt(s, y)]); }
    for (let i = 1; i <= 5; i++) { const y = keelY(1) + ((F.sheer(1) + F.bul + 0.25 - keelY(1)) * i) / 5; pts.push([0, y, zAt(1, y) - 0.04]); }
    for (let i = 0; i < pts.length - 1; i++) spar(pts[i], pts[i + 1], 0.09, 0.08, SM.woodDark, g);
    /* the rudder, hung on the raked sternpost */
    const yb = keelY(0) + 0.1, yt = F.sheer(0) + 0.3, zb = zAt(0, yb) + 0.27, zt = zAt(0, yt) + 0.27,
      rd = box(0.09, Math.hypot(yt - yb, zt - zb), 0.5, SM.woodDark, 0, (yb + yt) / 2, (zb + zt) / 2, g);
    rd.rotation.x = -Math.atan2(zt - zb, yt - yb);
  } else {
    spar([0, -F.fb - 1.2, F.z(1) + 0.25], [0, F.sheer(1) + F.bul + 0.25, F.z(1) - 0.12], 0.09, 0.07, SM.woodDark, g);
    box(0.09, F.fb + 1.2 + F.sheer(0), 0.5, SM.woodDark, 0, (F.sheer(0) - F.fb - 1.2) / 2, F.z(0) + 0.26, g);
  }
  g.userData.lines = F;
  g.userData.wAt = wAt;
  timberRails(g,F,wAt,zAt);
  g.userData.zAt = zAt;
  return g;
}

/* ---------- masts and rigging ---------- */
/* shrouds on both sides of a mast: from the hounds down to the rail, with ratlines to climb and deadeyes at the foot.
   at(z) -> half the ship's width at the rail there; y0: the rail's height */
export function shrouds(g, { z, hounds, n = 3, gap = 0.42, first = 0.25, at, y0, rat = 0.4, r = 0.014, aft = 1, lean = 0 }) {
  const rig = runningRig(g);
  for (const side of [1, -1]) {
    const feet = [],
      heads = [];
    for (let k = 0; k < n; k++) {
      const zz = z + aft * (first + k * gap),
        x = side * (at(zz) + 0.06);
      feet.push([x, y0 + 0.24, zz]);
      heads.push([side * 0.1, hounds, z + lean + aft * 0.05 * k]);
      rope(feet[k], heads[k], r, SM.tar, g);
      /* the deadeyes and their lanyard, and the chain plate down the side */
      for (const dy of [0.06, 0.2]) cyl(0.05, 0.05, 0.035, SM.tar, x, y0 + dy, zz, g, 8).rotation.z = Math.PI / 2;
      rope([x, y0 + 0.06, zz], [x, y0 + 0.22, zz], 0.02, SM.hemp, g, 4);
      box(0.03, 0.34, 0.035, SM.iron, x, y0 - 0.14, zz, g);
    }
    rig.side(feet, heads);
    if (n > 1) {
      box(0.1, 0.03, (n - 1) * gap + 0.3, SM.woodDark, side * (at(z + aft * (first + ((n - 1) * gap) / 2)) + 0.07), y0 + 0.01, z + aft * (first + ((n - 1) * gap) / 2), g);   /* the channel the deadeyes stand on */
      const A = V(feet[0]),
        Bv = V(feet[n - 1]),
        HA = V(heads[0]),
        HB = V(heads[n - 1]),
        H = hounds - y0;
      for (let y = 0.55; y < H - 0.5; y += rat) {
        const k = y / H;
        rope(A.clone().lerp(HA, k).toArray(), Bv.clone().lerp(HB, k).toArray(), 0.007, SM.tar, g, 4);
      }
    }
  }
  rig.build();
}
/* a fore-and-aft mast with its gaff sail: the lower mast, a topmast above the cap, a boom (or none) and a gaff.
   o: z, h (hounds), top (topmast length), r (radius at the deck), boom (length), gaffL, boomY, swing (how far the boom is off the centre line),
      set: 'set' (hanging in the calm), 'brailed' (gathered to the mast and gaff) or 'furled' (stowed on the boom) */
export function gaffMast(g, o) {
  const { z, h, top = h * 0.55, r = 0.15, boom = 6, gaffL = boom * 0.62, boomY = 2.3, swing = 0, set = "set", deck = 0 } = o,
    m = grp(g);
  spar([0, deck - 1, z], [0, deck + h + 0.9, z], r, r * 0.72, SM.spar, m);
  /* the cap, the crosstrees and the topmast */
  box(0.34, 0.1, 0.5, SM.sparDark, 0, deck + h + 0.9, z - 0.12, m);
  box(1.1, 0.06, 0.09, SM.sparDark, 0, deck + h, z + 0.05, m);
  box(1.1, 0.06, 0.09, SM.sparDark, 0, deck + h, z - 0.3, m);
  box(0.09, 0.07, 0.7, SM.sparDark, 0.14, deck + h - 0.03, z - 0.12, m);
  box(0.09, 0.07, 0.7, SM.sparDark, -0.14, deck + h - 0.03, z - 0.12, m);
  spar([0, deck + h - 0.2, z - 0.24], [0, deck + h + top, z - 0.24], r * 0.5, r * 0.3, SM.spar, m);
  cyl(0.06, 0.06, 0.05, SM.sparDark, 0, deck + h + top + 0.02, z - 0.24, m, 8);   /* the truck */
  /* mast hoops and an iron band or two */
  for (let y = boomY + 0.6; y < h - 2; y += 0.55) mesh(new THREE.TorusGeometry(r * 0.98 + 0.012, 0.014, 4, 12), SM.wood, 0, deck + y, z, m).rotation.x = Math.PI / 2;
  const sx = Math.sin(swing),
    cz = Math.cos(swing),
    throat = [0, deck + h - 0.9, z + r + 0.08],
    peakR = gaffL,
    peak = [sx * peakR * 0.8, throat[1] + peakR * 0.52, z + r + cz * peakR * 0.85],
    tack = [0, deck + boomY + 0.08, z + r + 0.08],
    clew = [sx * boom, deck + boomY + 0.12, z + r + cz * boom];
  spar(throat, peak, 0.075, 0.05, SM.spar, m);
  box(0.26, 0.09, 0.2, SM.spar, 0, throat[1], z + r - 0.02, m);   /* the gaff's jaws round the mast */
  if (boom) {
    spar([0, deck + boomY, z + r + 0.02], [sx * (boom + 0.5), deck + boomY + 0.04, z + r + cz * (boom + 0.5)], 0.085, 0.06, SM.spar, m);
    box(0.28, 0.1, 0.22, SM.spar, 0, deck + boomY, z + r - 0.02, m);
    /* the topping lift from the masthead to the boom end, and the sheet from the boom to the deck */
    rope([0, deck + h + 0.4, z + 0.1], [sx * (boom + 0.4), deck + boomY + 0.1, z + r + cz * (boom + 0.4)], 0.009, SM.hemp, m, 4);
  }
  /* the peak and throat halyards */
  rope([0, deck + h + 0.6, z + 0.05], [peak[0] * 0.55, throat[1] + (peak[1] - throat[1]) * 0.55, z + r + cz * peakR * 0.47], 0.009, SM.hemp, m, 4);
  rope([0, deck + h + 0.5, z + 0.12], [0, throat[1] + 0.08, z + r + 0.1], 0.009, SM.hemp, m, 4);
  if (set === "set") sail([tack, clew, peak, throat], 0.22 + Math.abs(swing), m);
  else if (set === "brailed") {
    /* gathered in to the mast and up to the gaff: a heavy fold of canvas down the mast and along the spar */
    sail([tack, [sx * 0.5, tack[1] + 0.4, z + r + 0.7], [peak[0] * 0.5, throat[1] + (peak[1] - throat[1]) * 0.5 - 0.5, z + r + cz * peakR * 0.42], throat], 0.3, m, 5);
    const b = spar(throat, peak, 0.13, 0.1, sailMat(), m);
    b.position.y -= 0.13;
  } else if (boom) {
    const b = spar(tack, clew, 0.14, 0.11, sailMat(), m);
    b.position.y += 0.16;
    for (let k = 0.12; k < 1; k += 0.14) mesh(new THREE.TorusGeometry(0.17, 0.012, 4, 10), SM.hemp, sx * boom * k, deck + boomY + 0.19, z + r + cz * boom * k, m);   /* the gaskets */
  }
  m.userData = { throat, peak, tack, clew, head: [0, deck + h + top, z - 0.24], hounds: [0, deck + h, z] };
  return m;
}
/* a square-rigged mast: lower mast with a top, a topmast with crosstrees, a topgallant mast, and yards with the sails furled along them (in port)
   yards: [[height, length]] ; o.set: yards whose sails hang loose to dry are not modelled, every sail is furled */
export function squareMast(g, { z, h, r = 0.2, top = h * 0.62, tg = h * 0.34, yards = [], deck = 0, platform = true }) {
  const m = grp(g);
  spar([0, deck - 1, z], [0, deck + h + 1.1, z], r, r * 0.8, SM.spar, m);
  if (platform) {
    box(r * 9, 0.07, r * 6.5, SM.sparDark, 0, deck + h, z + 0.1, m);
    box(r * 7, 0.12, 0.1, SM.sparDark, 0, deck + h - 0.08, z + r + 0.2, m);
    box(r * 7, 0.12, 0.1, SM.sparDark, 0, deck + h - 0.08, z - r - 0.2, m);
  }
  box(r * 2.2, 0.12, r * 4, SM.sparDark, 0, deck + h + 1.1, z - r, m);   /* the cap */
  if (top) {
    spar([0, deck + h - 0.3, z - r * 1.9], [0, deck + h + top, z - r * 1.9], r * 0.62, r * 0.45, SM.spar, m);
    box(r * 6, 0.05, 0.08, SM.sparDark, 0, deck + h + top - 0.9, z - r * 1.9 + 0.2, m);
    box(r * 6, 0.05, 0.08, SM.sparDark, 0, deck + h + top - 0.9, z - r * 1.9 - 0.2, m);
    if (tg) {
      spar([0, deck + h + top - 1.1, z - r * 3.3], [0, deck + h + top + tg, z - r * 3.3], r * 0.38, r * 0.2, SM.spar, m);
      cyl(0.05, 0.05, 0.04, SM.sparDark, 0, deck + h + top + tg + 0.02, z - r * 3.3, m, 8);
    }
  }
  for (const [y, len] of yards) {
    const zz = z - r - 0.14 - (y > h ? r * 1.9 : 0) - (y > h + top ? r * 1.4 : 0),
      rr = Math.max(0.05, len * 0.012);
    spar([-len / 2, deck + y, zz], [0, deck + y, zz], rr * 0.55, rr, SM.sparDark, m);
    spar([0, deck + y, zz], [len / 2, deck + y, zz], rr, rr * 0.55, SM.sparDark, m);
    /* the sail furled on top of the yard, in its gaskets */
    const f = cyl(rr * 1.5, rr * 1.5, len * 0.9, sailMat(), 0, deck + y + rr * 1.9, zz, m, 8);
    f.rotation.z = Math.PI / 2;
    f.scale.x = 1.25;
    /* lifts from the mast above to the yard arms, and foot ropes under the yard */
    for (const s of [-1, 1]) {
      rope([0, deck + y + Math.min(2.2, len * 0.22), zz + 0.1], [s * len * 0.48, deck + y + 0.05, zz], 0.008, SM.hemp, m, 4);
      rope([s * len * 0.48, deck + y - 0.05, zz + 0.06], [s * 0.3, deck + y - 0.5, zz + 0.1], 0.008, SM.tar, m, 4);
    }
  }
  m.userData = { head: [0, deck + h + top + tg, z - r * 3.3], hounds: [0, deck + h, z], topHead: [0, deck + h + top - 0.9, z - r * 1.9] };
  return m;
}
/* a bowsprit and jib-boom running out over the stem, with its bobstay and gammoning */
export function bowsprit(g, { z, y, len, rise = 0.28, r = 0.13, jibboom = len * 0.55 }) {
  const m = grp(g),
    c = Math.cos(rise),
    s = Math.sin(rise),
    heel = [0, y, z + 1.6],
    cap = [0, y + s * (len + 1.6), z - c * len],
    end = [0, cap[1] + s * jibboom * 0.92, cap[2] - c * jibboom];
  spar(heel, cap, r, r * 0.8, SM.spar, m);
  if (jibboom) spar([0, cap[1] - s * 1.2 + 0.14, cap[2] + c * 1.2], [end[0], end[1] + 0.14, end[2]], r * 0.55, r * 0.35, SM.spar, m);
  box(0.2, 0.34, 0.1, SM.sparDark, 0, cap[1] + 0.07, cap[2], m);
  m.userData = { cap, end };
  return m;
}

/* ---------- deck gear ---------- */
/* guns: the engine cannon (engine/cannon.js). The copy that stood here was never used in this game and was taken out (5 December 2026) */
/* a rope coiled down flat on the deck, or (hang) hung from a pin */
export function coil(r = 0.26, turns = 4, hang = false, m = SM.hemp) {
  const g = grp();
  if (hang) {
    for (let i = 0; i < turns; i++) mesh(new THREE.TorusGeometry(r * (0.82 + i * 0.05), 0.018, 5, 14), m, 0, -r * 1.2, i * 0.014 - 0.02, g).scale.set(0.6, 1.3, 1);
    cyl(0.018, 0.018, 0.22, m, 0, -0.02, 0, g, 5);
  } else
    for (let i = 0; i < turns; i++) {
      const t = mesh(new THREE.TorusGeometry(r * (1 - i * 0.2) + 0.02, 0.022, 5, 16), m, 0, 0.022 + (i % 2) * 0.016, 0, g);
      t.rotation.x = Math.PI / 2;
    }
  return g;
}
/* a rope left in a heap: loops thrown down anyhow (what Jem tidies) */
export function tangle(m = SM.hemp) {
  const g = grp();
  for (const [x, z, r, a, b] of [[0, 0, 0.3, 0.2, 0], [0.16, 0.1, 0.22, -0.25, 1], [-0.14, 0.14, 0.26, 0.3, 2], [0.05, -0.18, 0.2, -0.15, 3], [-0.2, -0.1, 0.17, 0.35, 4]]) {
    const t = mesh(new THREE.TorusGeometry(r, 0.022, 5, 14), m, x, 0.03 + b * 0.012, z, g);
    t.rotation.x = Math.PI / 2 + a;
    t.rotation.z = b;
    t.scale.y = 0.7 + 0.1 * b;
  }
  rope([0.3, 0.025, 0.1], [0.75, 0.025, -0.2], 0.022, m, g, 5);
  return g;
}
/* a pin rail: a plank with belaying pins, and coils of rope hung on some of them. n pins along z. */
export function pinRail(n = 5, hung = [0, 2, 3]) {
  const g = grp();
  box(0.12, 0.05, n * 0.2 + 0.1, SM.woodDark, 0, 0, 0, g);
  for (let k = 0; k < n; k++) {
    const z = (k - (n - 1) / 2) * 0.2;
    cyl(0.014, 0.011, 0.26, SM.wood, 0, 0, z, g, 6);
    cyl(0.02, 0.016, 0.07, SM.wood, 0, 0.12, z, g, 6);
    if (hung.includes(k)) {
      const c = coil(0.17, 3, true);
      c.position.set(0, -0.04, z);
      c.rotation.y = Math.PI / 2;
      g.add(c);
    }
  }
  return g;
}
/* a hatch: a coaming with a grating let into it. w across, d along. */
export function hatch(w = 1.6, d = 1.3, h = 0.42, solidTop = false) {
  const g = grp();
  for (const s of [-1, 1]) {
    box(0.1, h, d, SM.woodDark, (s * (w - 0.1)) / 2, h / 2, 0, g);
    box(w, h, 0.1, SM.woodDark, 0, h / 2, (s * (d - 0.1)) / 2, g);
  }
  const top = box(w - 0.16, 0.05, d - 0.16, solidTop ? SM.wood : grateMat().clone(), 0, h - 0.01, 0, g);
  if (!solidTop) {
    top.material.map = top.material.map.clone();
    top.material.map.repeat.set(Math.round(w / 0.5), Math.round(d / 0.5));
    top.material.map.needsUpdate = true;
  } else for (let k = -1; k <= 1; k++) box(w - 0.1, 0.03, 0.07, SM.woodDark, 0, h + 0.03, k * d * 0.3, g);   /* battens over a closed hatch */
  box(w - 0.2, h - 0.08, d - 0.2, new THREE.MeshBasicMaterial({ color: 0x0a0807 }), 0, (h - 0.08) / 2, 0, g);
  return g;
}
/* the companionway: a low house over the cabin ladder, with a sliding top and two small doors facing aft (+z) */
export function companion(w = 1.0, d = 1.3, h = 0.95) {
  const g = grp();
  box(w, h, d, SM.wood, 0, h / 2, 0, g);
  const top = box(w + 0.1, 0.06, d * 0.62, SM.woodDark, 0, h + 0.03, -d * 0.2, g);
  top.rotation.x = 0.04;
  for (const s of [-1, 1]) box(0.05, 0.05, d + 0.04, SM.woodDark, s * (w / 2 + 0.01), h + 0.01, 0, g);
  box(w - 0.16, h - 0.16, 0.03, new THREE.MeshBasicMaterial({ color: 0x0b0908 }), 0, h / 2 + 0.04, d / 2 + 0.006, g);   /* the dark way down */
  for (const s of [-1, 1]) {
    const leaf = box(0.04, h - 0.14, w / 2 - 0.06, SM.woodDark, s * (w / 2 - 0.04), h / 2 + 0.04, d / 2 + w / 4, g);   /* the doors, folded back */
    leaf.rotation.y = s * 0.25;
    cyl(0.012, 0.012, 0.03, SM.brass, s * (w / 2 - 0.07), h / 2 + 0.05, d / 2 + w / 2 - 0.1, g, 6);
  }
  for (const x of [-0.25, 0, 0.25]) box(0.16, 0.1, 0.02, solid(0x6f8a90, 0.2, 0.2), x, h - 0.2, -d / 2 - 0.006, g);   /* small lights forward */
  return g;
}
/* the binnacle: a small cupboard lashed to the deck before the tiller, a compass each side and a lamp between */
export function binnacle() {
  const g = grp();
  box(0.9, 0.78, 0.42, SM.wood, 0, 0.45, 0, g);
  for (const x of [-0.42, 0.42]) for (const z of [-0.18, 0.18]) box(0.06, 0.1, 0.06, SM.woodDark, x, 0.05, z, g);
  box(0.96, 0.04, 0.48, SM.woodDark, 0, 0.86, 0, g);
  for (const x of [-0.28, 0.28]) {
    box(0.24, 0.26, 0.02, new THREE.MeshBasicMaterial({ color: 0x15110e }), x, 0.6, 0.212, g);
    cyl(0.085, 0.085, 0.03, SM.brass, x, 0.5, 0.2, g, 12);
    cyl(0.07, 0.07, 0.006, SM.white, x, 0.518, 0.2, g, 12);
  }
  box(0.14, 0.3, 0.02, solid(0xe2b458, 0.4, 0, { emissive: 0x5a3a10 }), 0, 0.6, 0.213, g);
  for (const s of [-1, 1]) rope([s * 0.48, 0.5, 0], [s * 0.78, 0.01, 0], 0.012, SM.hemp, g, 4);   /* lashings to ring bolts */
  return g;
}
/* the windlass: a barrel between two bitts, turned with handspikes, for the anchor cable */
export function windlass(w = 2.0) {
  const g = grp();
  for (const s of [-1, 1]) {
    box(0.2, 0.95, 0.24, SM.woodDark, (s * w) / 2, 0.475, 0, g);
    box(0.14, 0.5, 0.5, SM.woodDark, (s * w) / 2, 0.25, 0.2, g).rotation.x = 0.5;
  }
  const b = mesh(new THREE.CylinderGeometry(0.19, 0.19, w - 0.2, 8), SM.wood, 0, 0.5, 0, g);
  b.rotation.z = Math.PI / 2;
  for (const x of [-w * 0.3, w * 0.3]) {
    const p = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 8), SM.woodDark, x, 0.5, 0, g);
    p.rotation.z = Math.PI / 2;
  }
  /* turns of the cable round the barrel, and a handspike left in its hole */
  for (let k = -2; k <= 2; k++) mesh(new THREE.TorusGeometry(0.21, 0.035, 5, 12), SM.hemp, k * 0.075, 0.5, 0, g).rotation.y = Math.PI / 2;
  spar([w * 0.3, 0.6, 0], [w * 0.3, 1.25, -0.75], 0.03, 0.022, SM.wood, g);
  return g;
}
/* the ship's bell in its belfry: userData.bell swings (rotation.x) */
export function belfry() {
  const g = grp();
  for (const s of [-1, 1]) box(0.09, 1.2, 0.09, SM.woodDark, s * 0.24, 0.6, 0, g);
  box(0.66, 0.1, 0.16, SM.woodDark, 0, 1.24, 0, g);
  box(0.5, 0.05, 0.12, SM.woodDark, 0, 1.32, 0, g);
  const sw = grp(g, 0, 1.17, 0);
  const pr = [[0.012, 0], [0.05, -0.01], [0.075, -0.06], [0.082, -0.14], [0.1, -0.2], [0.125, -0.235], [0.118, -0.24], [0.09, -0.2]];
  mesh(new THREE.LatheGeometry(pr.map((p) => new THREE.Vector2(p[0], p[1])), 14), SM.brass, 0, 0, 0, sw).material.side = THREE.DoubleSide;
  cyl(0.008, 0.008, 0.2, SM.iron, 0, -0.15, 0, sw, 5);
  mesh(new THREE.SphereGeometry(0.022, 8, 6), SM.iron, 0, -0.25, 0, sw);
  rope([0, -0.26, 0], [0, -0.5, 0], 0.008, SM.hemp, sw, 4);
  sw.traverse((o) => (o.userData.noBatch = true));
  g.userData.bell = sw;
  return g;
}
/* a wooden-stocked anchor, lying on its side: shank along +z, about L long */
export function anchor(L = 2.2) {
  const g = grp(),
    r = L * 0.03;
  spar([0, r, 0], [0, r, L], r, r * 0.8, SM.iron, g);
  for (const s of [-1, 1]) {
    const arm = spar([0, r, 0.02], [s * L * 0.3, r, L * 0.2], r * 1.05, r * 0.7, SM.iron, g);
    void arm;
    const fl = mesh(new THREE.ConeGeometry(L * 0.075, L * 0.16, 3), SM.iron, s * L * 0.3, r, L * 0.2, g);
    fl.rotation.set(Math.PI / 2, 0, -s * 0.9);
    fl.scale.z = 0.35;
  }
  box(L * 0.09, L * 0.95, L * 0.07, SM.woodDark, 0, L * 0.4, L * 0.9, g);   /* the wooden stock, standing up as she lies */
  for (const y of [0.25, 0.6]) box(L * 0.1, 0.03, L * 0.08, SM.iron, 0, L * y, L * 0.9, g);
  mesh(new THREE.TorusGeometry(L * 0.07, r * 0.6, 5, 12), SM.iron, 0, r + L * 0.03, L + L * 0.06, g).rotation.y = Math.PI / 2;
  return g;
}
/* a capstan: a barrel on a spindle with holes for the bars, some bars shipped */
export function capstan(bars = 4) {
  const g = grp();
  cyl(0.5, 0.56, 0.1, SM.woodDark, 0, 0.05, 0, g, 12);
  mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.7, 10), SM.wood, 0, 0.45, 0, g);
  for (let k = 0; k < 6; k++) {
    const w = box(0.06, 0.6, 0.12, SM.woodDark, Math.sin((k * Math.PI) / 3) * 0.3, 0.42, Math.cos((k * Math.PI) / 3) * 0.3, g);   /* the whelps the rope grips */
    w.rotation.y = (k * Math.PI) / 3;
  }
  cyl(0.36, 0.34, 0.24, SM.woodDark, 0, 0.92, 0, g, 12);
  cyl(0.3, 0.36, 0.05, SM.wood, 0, 1.06, 0, g, 12);
  for (let k = 0; k < bars; k++) {
    const a = (k * Math.PI * 2) / bars + 0.3;
    spar([Math.sin(a) * 0.3, 0.92, Math.cos(a) * 0.3], [Math.sin(a) * 1.9, 0.94, Math.cos(a) * 1.9], 0.04, 0.03, SM.wood, g);
  }
  for (let k = -1; k <= 1; k++) mesh(new THREE.TorusGeometry(0.3, 0.03, 5, 14), SM.hemp, 0, 0.3 + k * 0.07, 0, g).rotation.x = Math.PI / 2;
  return g;
}
/* spare spars stacked on bearers: len long, lying along x */
export function sparStack(len = 9, n = 5) {
  const g = grp();
  for (const x of [-len * 0.32, len * 0.32]) box(0.2, 0.16, 1.5, SM.woodDark, x, 0.08, 0, g);
  let k = 0;
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < (row ? n - 3 : 3); i++, k++) {
      const r = 0.15 - k * 0.012,
        z = (i - (row ? (n - 4) / 2 : 1)) * 0.36,
        s = spar([-len / 2 + k * 0.3, 0.16 + r + row * 0.27, z], [len / 2 - k * 0.5, 0.16 + r + row * 0.27, z], r, r * 0.7, SM.spar, g);
      void s;
    }
  return g;
}
/* a pile of round shot in a wooden frame */
export function shotRack(n = 5, r = 0.04) {
  const g = grp();
  box(n * r * 2.3 + 0.06, 0.04, r * 2.6, SM.woodDark, 0, 0.02, 0, g);
  for (let k = 0; k < n; k++) mesh(new THREE.SphereGeometry(r, 8, 6), SM.gun, (k - (n - 1) / 2) * r * 2.3, 0.04 + r * 0.8, 0, g);
  return g;
}
/* a wooden pail with rope handle, a swab and a holystone beside it: what a ship's boy works with */
export function swab() {
  const g = grp();
  spar([0, 0.03, 0], [0, 0.05, 1.5], 0.018, 0.016, SM.wood, g);
  for (let k = -2; k <= 2; k++) rope([k * 0.02, 0.03, 0], [k * 0.07, 0.02, -0.4], 0.014, SM.hemp, g, 4);
  return g;
}
/* a brass spyglass on its side */
export function spyglass() {
  const g = grp();
  cyl(0.022, 0.026, 0.3, SM.brass, 0, 0.026, 0, g, 8).rotation.x = Math.PI / 2;
  cyl(0.018, 0.02, 0.22, SM.woodDark, 0, 0.026, -0.24, g, 8).rotation.x = Math.PI / 2;
  return g;
}
/* an officer's cocked hat of the 1790s, worn across the head: a low crown and a brim turned up before and behind, a black cockade and a loop of gold lace */
export function cockedHat() {
  const g = grp(),
    felt = solid(0x121214, 0.85, 0, DS),
    sh = new THREE.Shape();
  sh.moveTo(-0.23, 0);
  sh.quadraticCurveTo(-0.24, 0.07, -0.13, 0.12);
  sh.quadraticCurveTo(0, 0.19, 0.13, 0.12);
  sh.quadraticCurveTo(0.24, 0.07, 0.23, 0);
  sh.quadraticCurveTo(0, -0.035, -0.23, 0);
  const flap = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false, curveSegments: 6 });
  const crown = mesh(new THREE.SphereGeometry(0.098, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), felt, 0, 0, 0, g);
  crown.scale.set(1.0, 0.75, 1.12);
  for (const s of [-1, 1]) {
    const f = mesh(flap, felt, 0, -0.005, s * 0.085, g);
    f.rotation.x = -s * 0.16;
  }
  /* the brim's ends closing at each side */
  for (const s of [-1, 1]) box(0.05, 0.02, 0.17, felt, s * 0.2, 0.004, 0.005, g);
  cyl(0.03, 0.03, 0.006, solid(0x0a0a0b, 0.5), 0.07, 0.085, 0.108, g, 10).rotation.x = Math.PI / 2 - 0.16;   /* the cockade */
  box(0.012, 0.09, 0.004, SM.brass, 0.07, 0.05, 0.106, g).rotation.x = -0.16;
  g.traverse((o) => (o.userData.noBatch = true));
  return g;
}

/* ---------- whole ships ---------- */
/* the rig of a two-masted schooner on a hull: both gaff sails, a jib and a staysail, a square topsail yard on the fore, shrouds and stays.
   set: how the sails are ('set' hanging in a calm, or 'furled'). Returns { fore, main, sprit }. */
export function schoonerRig(g, F, { foreZ, mainZ, set = "set", foreH = 10.5, mainH = 11.5, swing = [0.1, -0.14], deck = 0, boomY = 2.3 } = {}) {
  const at = (z) => F.half(F.s(z)),
    y0 = F.bul,
    rake = 0.045,
    fore = gaffMast(g, { z: foreZ, h: foreH, boom: mainZ - foreZ - 0.9, gaffL: (mainZ - foreZ) * 0.56, swing: swing[0], set, deck, boomY, r: 0.15 }),
    main = gaffMast(g, { z: mainZ, h: mainH, boom: F.z(0) - mainZ + 1.3, gaffL: (F.z(0) - mainZ) * 0.72, swing: swing[1], set, deck, boomY: boomY + 0.1, r: 0.16 });
  for (const m of [fore, main]) {
    /* masts rake a little aft, as a schooner's did: turn each about its own foot */
    const z = m === fore ? foreZ : mainZ;
    m.position.set(0, 0, z);
    m.children.forEach((c) => (c.position.z -= z));
    m.rotation.x = rake;
  }
  const lean = (p, z) => [p[0], p[1] * Math.cos(rake) - (p[2] - z) * Math.sin(rake), z + (p[2] - z) * Math.cos(rake) + p[1] * Math.sin(rake)];
  const fh = lean(fore.userData.hounds, foreZ),
    mh = lean(main.userData.hounds, mainZ),
    fHead = lean(fore.userData.head, foreZ),
    mHead = lean(main.userData.head, mainZ);
  shrouds(g, { z: fh[2] + 0.1, hounds: fh[1] - 0.1, n: 3, at, y0, first: -0.05 });
  shrouds(g, { z: mh[2] + 0.1, hounds: mh[1] - 0.1, n: 3, at, y0, first: -0.05 });
  const sp = bowsprit(g, { z: F.z(1) + 0.1, y: F.bul + 0.25, len: F.L * 0.22, jibboom: F.L * 0.16 });
  /* stays: fore stay and jib stay to the bowsprit, the main stay to the fore masthead, topmast stays, and backstays to the quarters */
  rope(fh, sp.userData.cap, 0.016, SM.tar, g);
  rope([fHead[0], fHead[1] - 0.3, fHead[2]], sp.userData.end, 0.012, SM.tar, g);
  rope([mh[0], mh[1] + 0.5, mh[2]], [fh[0], fh[1] + 0.8, fh[2]], 0.014, SM.tar, g);
  rope([mHead[0], mHead[1] - 0.3, mHead[2]], [fHead[0], fHead[1] - 0.3, fHead[2]], 0.01, SM.tar, g);
  for (const s of [-1, 1]) {
    rope([0, fHead[1] - 0.5, fHead[2]], [s * (at(foreZ + 2.6) + 0.06), y0 + 0.05, foreZ + 2.6], 0.01, SM.tar, g);
    rope([0, mHead[1] - 0.5, mHead[2]], [s * (at(mainZ + 2.8) + 0.06), y0 + 0.05, mainZ + 2.8], 0.01, SM.tar, g);
    rope([s * 0.1, sp.userData.cap[1], sp.userData.cap[2] + 0.15], [s * (at(F.z(1) + 1.6) + 0.02), -0.3, F.z(1) + 1.6], 0.012, SM.tar, g);   /* bowsprit shrouds, from just inboard of the cap */
  }
  rope(sp.userData.cap, [0, -F.fb + 0.3, F.z(1) + 0.3], 0.018, SM.tar, g);   /* the bobstay */
  /* head sails: set and hanging in the calm, or furled along the bowsprit */
  if (set === "set") {
    jib([0, sp.userData.cap[1] + 0.25, sp.userData.cap[2] + 0.4], [0.3, F.bul + 1.4, foreZ - 0.7], [0, fh[1] - 0.6, fh[2] - 0.5], 0.2, g);
    jib([0, sp.userData.end[1] + 0.2, sp.userData.end[2] + 0.5], [-0.3, sp.userData.cap[1] + 1.3, sp.userData.cap[2] + 1.6], [0, fHead[1] - 1.6, fHead[2] - 0.6], -0.2, g);
  } else {
    const f = spar([0, sp.userData.cap[1] + 0.3, sp.userData.cap[2] + 2.4], [0, sp.userData.cap[1] + 0.22, sp.userData.cap[2] + 0.2], 0.13, 0.1, sailMat(), g);
    void f;
  }
  /* the square topsail yard on the fore topmast, its sail furled */
  const ty = fh[1] + 1.7,
    tz = fh[2] - 0.5;
  spar([-2.6, ty, tz], [0, ty, tz], 0.035, 0.06, SM.sparDark, g);
  spar([0, ty, tz], [2.6, ty, tz], 0.06, 0.035, SM.sparDark, g);
  const f = cyl(0.09, 0.09, 4.6, sailMat(), 0, ty + 0.11, tz, g, 8);
  f.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) rope([0, fHead[1] - 0.6, fHead[2]], [s * 2.5, ty + 0.03, tz], 0.008, SM.hemp, g, 4);
  /* sheets and halyards coming down to the deck */
  const ms = main.userData.clew;
  rope(lean(ms, mainZ), [0.5, 0.75, F.z(0) - 0.25], 0.012, SM.hemp, g, 4);
  rope(lean(fore.userData.clew, foreZ), [-0.3, 0.1, mainZ - 0.9], 0.012, SM.hemp, g, 4);
  for (const [m, z] of [[fh, foreZ], [mh, mainZ]]) for (const s of [-1, 1]) rope([s * 0.12, m[1] - 0.2, m[2] + 0.1], [s * (at(z - 0.5) - 0.2), y0 - 0.12, z - 0.5], 0.008, SM.hemp, g, 4);
  return { fore, main, sprit: sp, fh, mh, at };
}
/* HM cutter Sparrow, seen from another deck: one mast, a long bowsprit, a great gaff mainsail and two head sails (123 tons, about 66 feet) */
/* HM cutter Sparrow (123 tons, about 66 feet, 10 carronades and 2 six-pounders, 40 men: docs/games/shark-papers.md). Shaped after Royal Navy cutters of
   the 1790s as their draughts and paintings show them (owner, 25 November 2026: "the boat we see through the looking glass could be better"): a deep
   sheer rising to a high bow, gunports along the bulwark in a pale band, a long running bowsprit nearly level over the stem, the main boom reaching well
   past the stern, a square topsail set on the topmast above the gaff sail, and the navy's long pennant at the masthead with an ensign at the gaff peak.
   STAND-INS (no drawing of the Sparrow herself is known): the hull lines and paint; the colours of the pennant and ensign, which in 1799 followed the
   squadron of the admiral she served under (not checked: red is shown). In the calm every flag hangs straight down. */
export function cutter(set = "set") {
  const F = lines({ L: 20.2, B: 7.2, fb: 1.5, bul: 0.9, sheerF: 0.95, sheerA: 0.42, stern: 0.7, bowAt: 0.5, bluff: 2.2 }),
    g = hull(F, { stripe: 0.18, N: 22, bands: [[0.74, 0.3, 0xd8c08a]], ports: [{ y: 0.42, n: 6, s0: 0.14, s1: 0.74, w: 0.5, h: 0.36 }] }),
    mz = F.z(0.6),
    m = gaffMast(g, { z: mz, h: 14.5, top: 8, boom: F.z(0) - mz + 3.4, gaffL: 8.6, boomY: 2.5, swing: -0.1, set, r: 0.24 });
  shrouds(g, { z: mz + 0.1, hounds: 14.4, n: 4, at: (z) => F.half(F.s(z)), y0: F.bul + F.sheer(0.6), gap: 0.5, rat: 0.5 });
  const bowY = F.bul + F.sheer(1);
  const sp = bowsprit(g, { z: F.z(1) + 0.2, y: bowY + 0.25, len: 12.5, rise: 0.035, jibboom: 0, r: 0.17 });
  rope(m.userData.hounds, [0, bowY + 0.3, F.z(1) + 0.1], 0.02, SM.tar, g);
  rope([0, 15.5, mz], sp.userData.cap, 0.016, SM.tar, g);
  rope([0, 22, mz - 0.24], sp.userData.cap, 0.012, SM.tar, g);
  rope(sp.userData.cap, [0, F.sheer(1) - 1.2, F.z(1) + 0.2], 0.018, SM.tar, g);   /* the bobstay, from the bowsprit's end down to the stem */
  for (const s of [-1, 1]) rope([0, 21.5, mz - 0.24], [s * (F.half(0.3) + 0.06), F.bul + F.sheer(0.3), F.z(0.3)], 0.012, SM.tar, g);
  if (set === "set") {
    jib([0, bowY + 0.5, F.z(1) + 0.4], [0.3, bowY + 1.0, mz - 1], [0, 13.6, mz - 0.6], 0.25, g);
    jib([0, sp.userData.cap[1] + 0.3, sp.userData.cap[2] + 0.5], [-0.3, bowY + 1.8, F.z(1) + 1.4], [0, 15, mz - 0.5], -0.25, g);
  }
  /* the square topsail, set and hanging in the calm, between its yard and the crossjack yard below it */
  const ty = 19.6, cy = 15.6, tz = mz - 0.5;
  spar([-4.0, ty, tz], [4.0, ty, tz], 0.07, 0.06, SM.sparDark, g);
  spar([-5.2, cy, tz], [5.2, cy, tz], 0.09, 0.07, SM.sparDark, g);
  if (set === "set") sail([[-4.9, cy + 0.15, tz], [4.9, cy + 0.15, tz], [3.9, ty - 0.1, tz], [-3.9, ty - 0.1, tz]], 0.25, g, 6);
  else cyl(0.12, 0.12, 7.6, sailMat(), 0, ty + 0.16, tz, g, 8).rotation.z = Math.PI / 2;
  /* the long pennant from the masthead and the ensign from the gaff peak, both hanging limp in the calm (colours: a stand-in, see above) */
  const red = new THREE.MeshStandardMaterial({ color: 0xb8262a, roughness: 0.9, side: THREE.DoubleSide });
  const head = [0, 22.6, mz - 0.24];
  const pen = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 5.5, 1, 10), red);
  { const p = pen.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), t = (2.75 - y) / 5.5; p.setX(k, p.getX(k) * (1 - 0.7 * t) + Math.sin(t * 3) * 0.12); p.setZ(k, -t * 0.5); } pen.geometry.computeVertexNormals(); }
  pen.position.set(head[0], head[1] - 2.75, head[2]); pen.rotation.y = Math.PI / 2; g.add(pen);
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.5), new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.9, side: THREE.DoubleSide })); w.position.set(head[0], head[1] - 0.25, head[2] + 0.003); w.rotation.y = Math.PI / 2; g.add(w); }   /* its white hoist */
  const pk = m.userData.peak, ens = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0, 1, 6), red);
  { const p = ens.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const t = (1 - p.getY(k)) / 2; p.setZ(k, Math.sin(t * 4 + p.getX(k)) * 0.06); } ens.geometry.computeVertexNormals(); }
  ens.position.set(pk[0], pk[1] - 1.05, pk[2]); ens.rotation.y = Math.PI / 2; g.add(ens);
  const canton = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), new THREE.MeshStandardMaterial({ map: unionTexture(), roughness: 0.9, side: THREE.DoubleSide }));
  canton.position.set(pk[0] + 0.004, pk[1] - 0.24, pk[2] - 0.29); canton.rotation.y = Math.PI / 2; g.add(canton);   /* the union in the upper corner by the halyard */
  /* a low companion and a skylight, so her deck is not bare */
  const c = companion(1, 1.2, 0.8);
  c.position.set(0, F.sheer(0.25), F.z(0.25));
  g.add(c);
  return g;
}
/* A Jamaica sloop of 1720 (docs/games/pirates-negril.md, "Making it fun"): one raked mast, a great gaff mainsail, a long bowsprit and one or two head sails.
   Jamaica sloops were narrow and fast, built of cedar, with a shallow draught (Wikipedia "Bermuda sloop", citing Konstam 2007 and Evans 2007: to check against
   a ship-building source). STAND-INS (no drawing of the Mary, of Rackam's sloop or of Barnet's is known): the hull lines, the paint and the sail plan.
   o.pendant: the white pendant a witness saw at Rackam's masthead (the 1721 record), or none. o.lamps: lanterns lit at the stern and the masthead. */
/* a ship's horn lantern: a round tin frame with panes of scraped horn, a pierced cone on top and a ring to hang it by (about 1720; the glass
   hurricane lamp is a 19th-century thing). scale 1 is a hand lantern about 0.34 m tall; a stern lantern is bigger. The horn is marked to glow. */
const LTIN = solid(0x5e5a52, 0.55),
  LHORN = new THREE.MeshBasicMaterial({ color: 0xf2b45a, transparent: true, opacity: 0.9 });
export function hornLantern(scale = 1) {
  const o = grp(),
    g = grp(o);
  g.scale.setScalar(scale);
  cyl(0.085, 0.085, 0.022, LTIN, 0, 0.011, 0, g, 12);   /* the base */
  const horn = cyl(0.075, 0.075, 0.2, LHORN, 0, 0.122, 0, g, 12);   /* the horn panes, lit from inside */
  horn.userData.glow = true;
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; box(0.014, 0.21, 0.014, LTIN, Math.cos(a) * 0.078, 0.122, Math.sin(a) * 0.078, g); }   /* four tin uprights */
  cyl(0.085, 0.085, 0.014, LTIN, 0, 0.226, 0, g, 12);   /* the top rim */
  cyl(0.012, 0.082, 0.085, LTIN, 0, 0.275, 0, g, 12);   /* the pierced cone */
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.005, 6, 14), LTIN);
  ring.position.set(0, 0.338, 0);
  g.add(ring);
  o.userData.handleY = 0.34 * scale;
  o.traverse((n) => (n.userData.noBatch = true));
  return o;
}
/* tilt a mast (built upright at z) aft by a, about its foot on the deck, and its rigging points with it */
function rakeMast(m, z, a) {
  const M = new THREE.Matrix4().makeTranslation(0, 0, z).multiply(new THREE.Matrix4().makeRotationX(a)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -z));
  m.applyMatrix4(M);
  for (const k of Object.keys(m.userData)) if (Array.isArray(m.userData[k])) m.userData[k] = V(m.userData[k]).applyMatrix4(M).toArray();
  return M;
}
export function sloopShip({ L = 15, B = 4.6, pendant = null, lamps = false, set = "set", hullBand = 0xc8b07a } = {}) {
  /* a Jamaica sloop: low and long, the sheer rising to the bow, a raked stem with a cut-away forefoot, a raked stern board, a keel deeper aft,
     a mast raked aft about four degrees, and a long bowsprit steeved up (model photographs of the William; docs/games/pirates-negril.md) */
  const F = lines({ L, B, fb: 1.15, bul: 0.8, sheerF: 1.1, sheerA: 0.35, stern: 0.56, bowAt: 0.5, bluff: 1.9, rake: 0.55, transom: 0.42, drag: 0.9, vee: 0.22, tuck: 0.3 }),
    g = hull(F, { stripe: 0.2, N: 30, bands: [[0.72, 0.28, hullBand]] }),
    mz = F.z(0.6),
    RAKE = 0.07,
    m = gaffMast(g, { z: mz, h: 11.5, top: 4.5, boom: F.z(0) - mz + 2.6, gaffL: 6.8, boomY: 2.2, swing: -0.1, set, r: 0.2 });
  rakeMast(m, mz, RAKE);
  shrouds(g, { z: mz + 0.1, hounds: 11.4, n: 3, at: (z) => F.half(F.s(z)), y0: F.bul + F.sheer(0.6), gap: 0.5, rat: 0.5, lean: 11.4 * Math.sin(RAKE) });
  const bowY = F.bul + F.sheer(1);
  /* the bowsprit runs out through the bow bulwark beside the stem head, its heel down on the deck against a pair of bitts, and is lashed to the stem
     (the gammoning). Before 5 December 2026 its heel stopped in the air above the bow. */
  const RISE = 0.17,
    exitY = F.sheer(1) + 0.2,
    heelZ = F.z(1) + 2.6,
    heelY = F.sheer(F.s(heelZ)) + 0.14,
    rise = Math.atan2(exitY - heelY, heelZ - F.z(1)),
    sp = bowsprit(g, { z: heelZ - 1.6, y: heelY, len: L * 0.52 + 0.7, rise: Math.max(RISE * 0.6, rise), jibboom: 0, r: 0.14 });
  for (const sx of [-0.24, 0.24]) box(0.16, 0.7, 0.16, SM.woodDark, sx, heelY + 0.21, heelZ + 0.05, g);   /* the bitts */
  box(0.66, 0.12, 0.14, SM.woodDark, 0, heelY + 0.44, heelZ + 0.05, g);   /* their cross piece */
  for (let k = 0; k < 4; k++) { const z = F.z(1) + 0.1 - k * 0.07, t = (heelZ - z) / (heelZ - F.z(1)), y = heelY + (exitY - heelY) * t; mesh(new THREE.TorusGeometry(0.17, 0.022, 4, 12), SM.hemp, 0, y, z, g); }   /* the gammoning */
  rope(m.userData.hounds, [0, bowY + 0.3, F.z(1) + 0.1], 0.018, SM.tar, g);
  rope([0, 12.2, mz + 12.2 * Math.sin(RAKE)], sp.userData.cap, 0.014, SM.tar, g);   /* the stay from the mast cap to the bowsprit end */
  rope(sp.userData.cap, [0, F.sheer(1) - 1.0, g.userData.zAt(1, F.sheer(1) - 1.0) + 0.1], 0.016, SM.tar, g);   /* the bobstay, down to the raked stem */
  if (set === "set") {
    const up = (y) => mz + y * Math.sin(RAKE);   /* where the raked mast is at height y */
    jib([0, bowY + 0.4, F.z(1) + 0.4], [0.3, bowY + 0.9, mz - 1], [0, 10.6, up(10.6) - 0.5], 0.25, g);
    jib([0, sp.userData.cap[1] + 0.3, sp.userData.cap[2] + 0.5], [-0.3, bowY + 1.6, F.z(1) + 1.3], [0, 11.6, up(11.6) - 0.4], -0.25, g);
  }
  if (pendant) {
    const pm = new THREE.MeshStandardMaterial({ color: pendant, roughness: 0.9, side: THREE.DoubleSide });
    /* a long narrow pendant: its hoist edge made fast up the topmast just under the truck, the fly streaming aft and tapering to a point, blowing in
       the shared breeze (engine/cloth-wind.js flutter, rule 22). Before 17 December 2026 it hung beside the mast, clear of it (owner: "a type of flag
       that floats onto the top"). */
    const PL = 3.6, HO = 0.36, pg = new THREE.PlaneGeometry(PL, HO, 16, 2), p = pg.attributes.position;
    for (let k = 0; k < p.count; k++) { const t = (p.getX(k) + PL / 2) / PL; p.setY(k, p.getY(k) * (1 - 0.9 * t)); }
    pg.translate(PL / 2, 0, 0);   /* the hoist edge at x = 0 */
    pg.computeVertexNormals();
    const pen = new THREE.Mesh(pg, pm), hy = 15.55;
    /* in the mast's own group (so it rakes with it), on the after face of the topmast: the topmast stands 0.24 m abaft the lower mast and is
       about 0.064 m thick here (gaffMast), so the hoist sits 0.075 m behind its centre and never inside the wood (owner: "The material cuts through the pole") */
    pen.position.set(0, hy, mz - 0.24 - 0.075);
    pen.rotation.y = Math.PI / 2;   /* the fly runs aft (-z) */
    flutter(pen, { kind: "pennant" });
    pen.userData.noBatch = true;
    m.add(pen);
  }
  const c = companion(0.9, 1.1, 0.75);
  c.position.set(0, F.sheer(0.25), F.z(0.25));
  g.add(c);
  if (lamps) {
    /* her two lights: a big horn lantern on an iron crank at the middle of the taffrail, and a hand lantern hung in the starboard shrouds */
    const ty = F.sheer(0) + F.bul, tz = F.z(0) - 0.05;
    box(0.05, 0.9, 0.05, SM.iron, 0, ty + 0.45, tz, g);
    box(0.05, 0.05, 0.38, SM.iron, 0, ty + 0.88, tz + 0.17, g);
    const stern = hornLantern(1.9);
    stern.position.set(0, ty + 0.88 - stern.userData.handleY, tz + 0.34);
    g.add(stern);
    const sz = mz + 0.6, sx = F.half(F.s(sz)) + 0.12, sy = F.bul + F.sheer(0.6) + 2.4,
      hand = hornLantern(1.4);
    rope([sx - 0.02, sy + 0.55, sz], [sx, sy, sz], 0.008, SM.hemp, g, 4);
    hand.position.set(sx, sy - hand.userData.handleY, sz);
    g.add(hand);
  }
  g.userData.F = F;
  g.userData.mast = m;
  return g;
}
/* the union of 1707 to 1800 (before Ireland's saltire was added in 1801): the red cross of St George, edged white, over the white saltire of St Andrew on blue */
function unionTexture() {
  return cv(120, 100, (x, W, H) => {
    x.fillStyle = "#1f2f6b"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#f2efe6"; x.lineWidth = 16; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, H); x.moveTo(W, 0); x.lineTo(0, H); x.stroke();
    x.fillStyle = "#f2efe6"; x.fillRect(W / 2 - 16, 0, 32, H); x.fillRect(0, H / 2 - 16, W, 32);
    x.fillStyle = "#c8202a"; x.fillRect(W / 2 - 9, 0, 18, H); x.fillRect(0, H / 2 - 9, W, 18);
  });
}
/* a merchant brig of the 1790s, about 125 tons: two square-rigged masts, the sails furled in port, a boat on deck, a caboose, a windlass.
   A general picture: no drawing of the Nancy is known. userData.hatchAt: where her main hatch is. */
export function brig(deckMat, o = {}) {
  const F = lines({ L: 23.5, B: 6.9, fb: o.fb ?? 1.9, bul: o.bul ?? 1.0, sheerF: 0.55, sheerA: 0.5, stern: 0.78, bowAt: 0.66, bluff: 3 }),
    g = hull(F, { stripe: 0.3, N: 26, deck: deckMat, inner: 0x5c6a4c, bands: [[-0.7, 0.14, 0x3a2a1f]] }),
    at = (z) => F.half(F.s(z)),
    fz = F.z(0.74),
    mz = F.z(0.34);
  squareMast(g, { z: fz, h: 9.5, r: 0.2, yards: [[7.6, 10.5], [14, 8], [18.2, 5.6]] });
  squareMast(g, { z: mz, h: 10.5, r: 0.21, yards: [[8.4, 11.5], [15.3, 8.6], [19.8, 6]] });
  /* the spanker on the main mast: gaff and boom, the sail brailed in */
  const boom = F.z(0) - mz + 0.8;
  spar([0, 2.9, mz + 0.25], [0, 3.0, mz + boom], 0.09, 0.06, SM.spar, g);
  spar([0, 9.2, mz + 0.25], [0, 12.4, mz + boom * 0.7], 0.07, 0.05, SM.spar, g);
  sail([[0, 3.1, mz + 0.3], [0.2, 3.6, mz + 0.9], [0.1, 10.4, mz + boom * 0.3], [0, 9.1, mz + 0.3]], 0.2, g, 4);
  rope([0, 11.4, mz], [0, 12.4, mz + boom * 0.7], 0.009, SM.hemp, g, 4);
  rope([0, 11, mz], [0, 3.05, mz + boom], 0.009, SM.hemp, g, 4);
  for (const [z, hh] of [[fz, 9.4], [mz, 10.4]]) shrouds(g, { z: z + 0.15, hounds: hh, n: 4, at, y0: F.bul + F.sheer(F.s(z)), gap: 0.46, rat: 0.42 });
  const sp = bowsprit(g, { z: F.z(1) + 0.1, y: F.bul + F.sheer(1) + 0.3, len: 5.6, rise: 0.36, jibboom: 4.4, r: 0.16 });
  rope([0, 9.5, fz], sp.userData.cap, 0.02, SM.tar, g);
  rope([0, 15.4, fz - 0.4], sp.userData.end, 0.014, SM.tar, g);
  rope([0, 10.5, mz], [0, 3.6, fz + 0.3], 0.02, SM.tar, g);
  rope([0, 16.9, mz - 0.4], [0, 10.4, fz], 0.014, SM.tar, g);
  rope([0, 20.5, mz - 0.7], [0, 15.4, fz - 0.4], 0.01, SM.tar, g);
  rope(sp.userData.cap, [0, -F.fb + 0.4, F.z(1) + 0.4], 0.02, SM.tar, g);
  for (const s of [-1, 1]) {
    rope([0, 15.3, fz - 0.4], [s * (at(fz + 3) + 0.06), F.bul + 0.3, fz + 3], 0.012, SM.tar, g);
    rope([0, 16.8, mz - 0.4], [s * (at(mz + 3) + 0.06), F.bul + 0.4, mz + 3], 0.012, SM.tar, g);
  }
  const furl = spar([0, sp.userData.cap[1] + 0.2, sp.userData.cap[2] + 0.2], [0, sp.userData.cap[1] - 0.7, sp.userData.cap[2] + 2.8], 0.12, 0.14, sailMat(), g);
  void furl;
  /* on deck: the windlass, the caboose (the cook's small house) with its chimney, the main hatch, a boat on chocks, the wheel and a skylight */
  const put = (o, z, x = 0, ry = 0, dy = 0) => {
    o.position.set(x, F.sheer(F.s(z)) + dy, z);
    o.rotation.y = ry;
    g.add(o);
    return o;
  };
  put(windlass(2.4), F.z(0.9));
  const cab = grp();
  box(1.5, 1.5, 1.3, SM.wood, 0, 0.75, 0, cab);
  box(1.64, 0.06, 1.44, SM.woodDark, 0, 1.53, 0, cab);
  cyl(0.07, 0.07, 0.7, SM.iron, 0.4, 1.9, 0.3, cab, 8);
  box(0.5, 1.1, 0.03, SM.woodDark, 0, 0.6, 0.66, cab);
  put(cab, F.z(0.66));
  const hz = F.z(0.5);
  put(hatch(2.4, 2.2, 0.5, true), hz);
  put(hatch(1.2, 1.0, 0.4, true), F.z(0.8) + 0.2, 0);
  const wh = grp();
  box(0.5, 0.8, 0.26, SM.woodDark, 0, 0.4, 0, wh);
  mesh(new THREE.TorusGeometry(0.44, 0.035, 6, 16), SM.wood, 0, 0.95, 0.18, wh);
  for (let i = 0; i < 4; i++) box(1.04, 0.035, 0.035, SM.wood, 0, 0.95, 0.18, wh).rotation.z = (i * Math.PI) / 4;
  put(wh, F.z(0.08), 0, Math.PI);
  const sk = companion(1.3, 1.6, 0.9);
  put(sk, F.z(0.2));
  for (const s of [-1, 1]) {
    const pr = pinRail(6, [0, 1, 3, 5]);
    pr.position.set(s * (at(mz + 0.8) - 0.2), F.bul - 0.1, mz + 0.8);
    g.add(pr);
    const a = anchor(2.4);
    a.position.set(s * (at(F.z(0.93)) + 0.16), F.bul + F.sheer(0.93) - 0.5, F.z(0.93) + 1.4);
    a.rotation.set(0, Math.PI, s * 1.35);
    g.add(a);
    box(0.2, 0.2, 1.3, SM.woodDark, s * (at(F.z(0.95)) + 0.1), F.bul + F.sheer(0.95) + 0.1, F.z(0.95), g).rotation.y = s * 0.9;   /* the cat head */
  }
  /* stern windows and her name board */
  for (const x of [-1.2, 0, 1.2]) box(0.7, 0.5, 0.04, solid(0x56707a, 0.25, 0.2), x, F.sheer(0) - 0.55, F.z(0) + 0.02, g);
  g.userData.F = F;
  g.userData.hatchAt = [0, F.sheer(0.5) + 0.5, hz];
  return g;
}
/* a two-decked ship of the line, seen across the harbour: two rows of gun ports, three masts with lower yards and topsail yards, the sails furled,
   the topgallant masts sent down as a guard ship's were. A general picture of a two-decker of her time. */
/* A Navy two-decker of about 1720 (a general picture: no one ship is copied). What sets her apart from the later two-deckers of the Shark Papers kit, from
   ship models and paintings of the period (the Royal Museums Greenwich dockyard models of the 1710s and 1720s): sides of bright, varnished wood with black
   wales (the ochre bands came in about 1780), a higher stern with more sheer, and a lateen yard on the mizzen (square mizzen sails came in the 1740s). */
export function twoDecker() {
  const F = lines({ L: 50, B: 13.4, fb: 6.2, bul: 1.6, sheerF: 1.5, sheerA: 3.4, stern: 0.84, bowAt: 0.72, bluff: 3.2 }),
    g = hull(F, {
      stripe: 0, N: 26, inner: false, deck: solid(0x8a744e, 1),
      bands: [[-0.5, 1.25, 0x8f6a40], [-2.95, 1.25, 0x8f6a40]],   /* the strakes between the wales in bright wood; the wales stay black */
      ports: [{ y: -1.12, n: 13, s0: 0.1, s1: 0.86, w: 0.9, h: 0.8, lid: true }, { y: -3.57, n: 13, s0: 0.12, s1: 0.84, w: 0.9, h: 0.8, lid: true }, { y: 0.75, n: 5, s0: 0.08, s1: 0.32, w: 0.7, h: 0.6 }],
    }),
    at = (z) => F.half(F.s(z));
  const masts = [[F.z(0.8), 17, 0.42, [[13.5, 22], [24.5, 16]]], [F.z(0.46), 19.5, 0.46, [[15, 25], [27.5, 18]]], [F.z(0.14), 14, 0.3, [[21.2, 9]]]];   /* the mizzen: only its topsail yard is square; the lateen yard is added below */
  const heads = [];
  for (const [z, h, r, yards] of masts) {
    const d = F.sheer(F.s(z));
    const m = squareMast(g, { z, h, r, yards, deck: d, top: h * 0.62, tg: 0 });
    shrouds(g, { z: z + 0.3, hounds: d + h - 0.1, n: 5, at, y0: d + F.bul, gap: 0.8, rat: 0.7, r: 0.03 });
    heads.push([z, d + h, m.userData.topHead]);
  }
  {   /* the lateen yard on the mizzen: a long spar slung across the mast at a slant, its fore end low over the quarterdeck, its sail furled along it */
    const z = F.z(0.14), d = F.sheer(F.s(z)), a = [0, d + 4.0, z + 7.5], b = [0, d + 15.5, z - 6.5];
    spar(a, b, 0.2, 0.12, SM.sparDark, g);
    const fr = spar([0, a[1] + 0.3, a[2]], [0, b[1] + 0.3, b[2]], 0.26, 0.16, sailMat(), g);
    void fr;
  }
  const sp = bowsprit(g, { z: F.z(1) + 0.3, y: F.sheer(1) + 0.6, len: 12, rise: 0.42, jibboom: 9, r: 0.38 });
  rope([0, heads[0][1], heads[0][0]], sp.userData.cap, 0.05, SM.tar, g);
  rope(heads[0][2], sp.userData.end, 0.035, SM.tar, g);
  rope([0, heads[1][1], heads[1][0]], [0, F.sheer(0.8) + 2.5, heads[0][0] + 1], 0.05, SM.tar, g);
  rope(heads[1][2], [0, heads[0][1], heads[0][0]], 0.035, SM.tar, g);
  rope([0, heads[2][1], heads[2][0]], [0, F.sheer(0.46) + 6, heads[1][0] + 0.6], 0.04, SM.tar, g);
  rope(heads[2][2], [0, heads[1][1], heads[1][0]], 0.03, SM.tar, g);
  rope(sp.userData.cap, [0, -F.fb + 1, F.z(1) + 0.8], 0.05, SM.tar, g);
  /* the head: the beak under the bowsprit; the stern: two rows of windows and the quarter galleries */
  spar([0, F.sheer(1) - 1.2, F.z(1) + 0.6], [0, F.sheer(1) + 0.9, F.z(1) - 4.2], 0.5, 0.16, SM.woodDark, g);
  for (const y of [1.0, -1.3]) for (let k = -3; k <= 3; k++) box(0.95, 0.9, 0.06, solid(0x5a7480, 0.25, 0.2), k * 1.35, F.sheer(0) + y - 0.6, F.z(0) + 0.04, g);
  for (const y of [1.75, -0.35, -2.5]) box(11.4, 0.22, 0.2, SM.ochre, 0, F.sheer(0) + y - 0.6, F.z(0) + 0.06, g);
  for (const s of [-1, 1]) box(1.0, 3.6, 2.6, SM.ochre, s * (F.half(0.03) + 0.2), F.sheer(0.03) - 0.4, F.z(0.03), g);
  /* boats on the booms amidships and a poop rail */
  box(2.2, 0.9, 8, SM.woodDark, 0, F.sheer(0.6) + 0.5, F.z(0.6), g);
  g.userData.F = F;
  return g;
}
/* a sheer hulk: an old ship cut down to her lower masts, with a pair of sheer legs for lifting masts in and out of other ships */
export function sheerHulk() {
  const F = lines({ L: 36, B: 10, fb: 4.2, bul: 1.2, sheerF: 0.8, sheerA: 1.4, stern: 0.82, bowAt: 0.7, bluff: 3.2 }),
    g = hull(F, { stripe: 0, N: 20, inner: false, deck: solid(0x7d6a4a, 1), bands: [[-0.5, 1.0, 0x8a7444]], ports: [{ y: -1.0, n: 9, s0: 0.12, s1: 0.84, w: 0.8, h: 0.7 }] });
  spar([0, F.sheer(0.45) - 1, F.z(0.45)], [0, F.sheer(0.45) + 15, F.z(0.45)], 0.42, 0.34, SM.spar, g);
  box(3.4, 0.14, 2.6, SM.sparDark, 0, F.sheer(0.45) + 13, F.z(0.45), g);
  /* the sheers: two long spars lashed at the head, leaning out over the side, held back by guys to the mast */
  const head = [9.5, F.sheer(0.45) + 19, F.z(0.45) + 0.5];
  for (const dz of [-5, 5]) spar([F.half(0.45) - 0.6, F.sheer(0.45), F.z(0.45) + dz], head, 0.3, 0.2, SM.spar, g);
  rope(head, [0, F.sheer(0.45) + 14.6, F.z(0.45)], 0.05, SM.tar, g);
  rope(head, [-F.half(0.45) + 0.4, F.sheer(0.45) + 1, F.z(0.45) + 3], 0.05, SM.tar, g);
  rope(head, [head[0], F.sheer(0.45) + 9, head[2]], 0.05, SM.hemp, g);
  box(0.6, 0.9, 0.5, SM.woodDark, head[0], F.sheer(0.45) + 8.6, head[2], g);   /* the great block */
  box(6, 2.4, 5, solid(0x8a7a5a, 1), 0, F.sheer(0.2) + 1.2, F.z(0.2), g);   /* a deck house */
  const rf = box(6.6, 0.16, 5.6, SM.woodDark, 0, F.sheer(0.2) + 2.5, F.z(0.2), g);
  void rf;
  return g;
}
/* the dead bullock, far off: a dark shape low in the water. Nothing more is shown. */
export function bullock() {
  const g = grp(),
    m = solid(0x4a3a2e, 0.8);
  const b = mesh(new THREE.SphereGeometry(1, 12, 8), m, 0, 0, 0, g);
  b.scale.set(1.2, 0.34, 0.62);
  return g;
}
/* a shark's back fin cutting the water: userData.noBatch, moved by the place */
export function fin(s = 1) {
  const sh = new THREE.Shape();
  sh.moveTo(-0.3, 0);
  sh.quadraticCurveTo(-0.05, 0.3, 0.16, 0.5);
  sh.quadraticCurveTo(0.2, 0.2, 0.3, 0);
  sh.lineTo(-0.3, 0);
  const o = new THREE.Mesh(new THREE.ShapeGeometry(sh, 5), solid(0x4c565e, 0.5, 0, DS));
  o.scale.setScalar(s);
  o.userData.noBatch = true;
  o.userData.water = true;
  return o;
}

/* ---------- the shark ---------- */
/* A large shark, about 3.4 m, lying on its belly. No kind of shark is recorded, so it is a plain large shark: grey above, pale below,
   a blunt pointed snout, five gill slits, a tall back fin and a tail with a long upper lobe. Head toward -z. */
export function shark(L = 3.4) {
  const g = grp(),
    k = L / 3.4,
    top = 0x68737c,
    pale = 0xdcdfd8,
    R = (z, w, h, y = 0.3, x = 0) => [x * k, y * k, z * k, w * k, h * k, top, pale],
    rings = [R(-1.7, 0.02, 0.02, 0.26), R(-1.6, 0.1, 0.07, 0.27), R(-1.42, 0.19, 0.13, 0.28), R(-1.15, 0.27, 0.2, 0.3), R(-0.8, 0.32, 0.25, 0.31), R(-0.35, 0.33, 0.27, 0.32), R(0.15, 0.29, 0.25, 0.31), R(0.6, 0.22, 0.2, 0.29, 0.03), R(1.0, 0.14, 0.14, 0.27, 0.1), R(1.3, 0.08, 0.09, 0.26, 0.2), R(1.52, 0.045, 0.06, 0.26, 0.31)],
    skin = new THREE.Mesh(loftSkin(rings, 14), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })),
    grey = solid(0x5c676f, 0.55, 0, DS);
  g.add(skin);
  const finShape = (pts) => {
    const s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    return new THREE.ExtrudeGeometry(s, { depth: 0.03 * k, bevelEnabled: false, curveSegments: 5 });
  };
  /* fins are drawn in the z-y plane (x is the thickness), then turned into place */
  const put = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(geo, grey);
    o.position.set(x * k, y * k, z * k);
    o.rotation.set(rx, ry, rz);
    g.add(o);
    return o;
  };
  const S = (a) => a.map((p) => [p[0] * k, p[1] * k]);
  /* shapes in x-y (x back along the body); turned so x runs along +z */
  const dorsal = finShape(S([[0, 0], [0.12, 0.3], [0.42, 0.46], [0.4, 0.2], [0.5, 0], [0.25, -0.04], [0, 0]])),
    dorsal2 = finShape(S([[0, 0], [0.04, 0.08], [0.14, 0.12], [0.14, 0.05], [0.18, 0], [0.09, -0.02], [0, 0]])),
    pect = finShape(S([[0, 0], [0.16, 0.06], [0.62, -0.08], [0.36, -0.14], [0.16, -0.2], [0.04, -0.1], [0, 0]])),
    tailUp = finShape(S([[0, 0], [0.16, 0.26], [0.5, 0.62], [0.36, 0.3], [0.2, 0.02], [0.1, -0.02], [0, 0]])),
    tailLo = finShape(S([[0, 0], [0.1, -0.12], [0.2, -0.3], [0.16, -0.12], [0.18, 0], [0.1, 0.02], [0, 0]]));
  put(dorsal, 0.015, 0.54, -0.45, 0, -Math.PI / 2);
  put(dorsal2, 0.14, 0.34, 0.98, 0, -Math.PI / 2 - 0.25);
  put(tailUp, 0.3, 0.27, 1.44, 0, -Math.PI / 2 - 0.5);
  put(tailLo, 0.3, 0.27, 1.44, 0, -Math.PI / 2 - 0.5);
  /* the side fins lie out flat on the deck */
  const pl = put(pect, 0.24, 0.14, -0.86, Math.PI / 2 - 0.1, -Math.PI / 2 + 0.9, 0),
    prt = put(pect, -0.24, 0.17, -0.86, -Math.PI / 2 + 0.1, -Math.PI / 2 - 0.9, 0);
  void pl;
  void prt;
  /* eyes and gill slits */
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.022 * k, 8, 6), solid(0x0c0d0e, 0.3), s * 0.168 * k, 0.33 * k, -1.42 * k, g);
    for (let i = 0; i < 5; i++) {
      const sl = box(0.008 * k, 0.15 * k, 0.012 * k, solid(0x3a4248, 0.7), s * (0.285 + i * 0.008) * k, 0.3 * k, (-1.06 + i * 0.065) * k, g);
      sl.rotation.z = s * 0.25;
      sl.rotation.x = -0.15;
    }
  }
  g.traverse((o) => (o.userData.noBatch = true));
  /* The body can bend, so a caught shark thrashes (owner, 25 November 2026: "no wriggle or any kind of animation for the shark"). Every part is
     baked into the shark's own frame and keeps its rest shape; wriggle(a, ph) sweeps the body side to side in a wave that runs back along it, the
     head nearly still and the tail swinging most, and curls it up a little (b) as a hooked fish does. wriggle(0) puts it back straight. */
  g.updateMatrixWorld(true);
  const parts = [];
  for (const o of [...g.children]) {
    if (!o.isMesh) continue;
    o.updateMatrix();
    const geo = o.geometry.clone();
    geo.applyMatrix4(o.matrix);
    o.geometry = geo;
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
    parts.push({ geo, rest: Float32Array.from(geo.attributes.position.array) });
  }
  const head = -1.7 * k, len = 3.25 * k;
  g.userData.wriggle = (a = 0, ph = 0, b = 0) => {
    for (const { geo, rest } of parts) {
      const P = geo.attributes.position, arr = P.array;
      for (let i = 0; i < arr.length; i += 3) {
        const z = rest[i + 2], u = Math.max(0, Math.min(1, (z - head) / len)), w = 0.12 + 0.88 * u * u;
        arr[i] = rest[i] + a * k * w * Math.sin(ph - u * 4.2);
        arr[i + 1] = rest[i + 1] + b * k * (u - 0.35) * (u - 0.35);
        arr[i + 2] = z;
      }
      P.needsUpdate = true;
      geo.computeBoundingSphere();
    }
  };
  return g;
}

/* The Navy ship at her moorings (owner, 15 December 2026: "Use Poltava 1712"): "Russian ship of the line Poltava (1712)" by LakoGibibi (Sketchfab,
   CC BY 4.0), a 54-gun two-decker built on English lines, close in size and years to a Navy ship at Port Royal in 1720. tools/pirates-negril/pack_poltava.mjs
   takes off her set sails, grey pennants and ratline sheets, paints her blue black (the Admiralty's yellow-and-black order of 1715) and slims her for phones.
   Here her sails are furled on her yards (a ship at her moorings) and she flies the Navy's long pennant at the main masthead and a red ensign with the
   union of 1707 at her stern, both blowing (rule 22). STAND-IN: she is the look of a ship of her size and years, not any one Navy ship.
   The group is returned at once and the model drops in when it arrives. Her waterline is y = 0 and her bow points to -z, as every ship here. */
const POLTAVA = { K: 0.95, WATER: 5.05, MID: 0.6,
  /* where each sail's head lay on its yard (model units: x along her, bow at -x; y up; z across), measured by the packer */
  FURLS: [[-30.21, 20.6, -3.6, 3.66], [-27.38, 13.17, -5.07, 5.12], [1.14, 22.89, -11.39, 11.45], [1.72, 37.62, -7.93, 8.03], [-15.93, 35.66, -6.65, 6.74], [-16.06, 22.55, -10.08, 10.14], [13.11, 30.51, -3.75, 3.84]] };
function ensignTexture() {
  const u = unionTexture().image;
  return cv(240, 140, (x, W, H) => { x.fillStyle = "#b8262a"; x.fillRect(0, 0, W, H); x.drawImage(u, 0, 0, W * 0.42, H * 0.5); });
}
export function navyShip() {
  const { K, WATER, MID } = POLTAVA, g = grp(), pol = grp(), inner = grp();
  /* She shows at once as the complete ship built in code (twoDecker), and the detailed Poltava model (about 2.2 MB) loads in the
     background. The swap happens when she is out of view (or after 30 s), so nothing pops in, and a failed download simply keeps the
     complete code-built ship: her flags and furled sails sit in their own group with the model and never show without its hull. */
  const fb = twoDecker(); fb.position.y = 6.2; g.add(fb);   /* her keel line is her origin: 6.2 m up brings her to her waterline, as she was placed before */
  { const f = fb.userData.F, z = f.z(0.46); fb.userData.signal = new THREE.Vector3(8.2, 6.2 + f.sheer(f.s(z)) + 27.5, z - 0.46 * 2.9 - 0.14); }   /* the starboard arm of her main topgallant yard, as before */
  pol.visible = false; g.add(pol);
  inner.scale.setScalar(K); inner.rotation.y = -Math.PI / 2; inner.position.set(0, -K * WATER, -K * MID);
  pol.add(inner);
  /* model coords to this group's: x across = -z, y = (y - WATER), z along = x - MID */
  const at = (x, y, z) => new THREE.Vector3(-z * K, (y - WATER) * K, (x - MID) * K);
  const furl = sailMat();
  for (const [x, y, z0, z1] of POLTAVA.FURLS) {   /* each sail rolled up tight along the top of its yard */
    const L = (z1 - z0) * 0.86, r = Math.min(0.42, 0.12 + L * 0.016);
    const roll = cyl(r, r, L, furl, x + 0.05, y + 0.05, (z0 + z1) / 2, inner, 8);
    roll.rotation.x = Math.PI / 2;
  }
  /* the long pennant from the main masthead (red: a stand-in, as on the Sparrow) and the red ensign on a staff at her stern */
  const red = new THREE.MeshStandardMaterial({ color: 0xb8262a, roughness: 0.9, side: THREE.DoubleSide });
  const pen = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.5, 16, 1), red);
  { const p = pen.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const t = (p.getX(k) + 4.5) / 9; p.setY(k, p.getY(k) * (1 - 0.85 * t)); } }
  pen.geometry.translate(4.5, 0, 0);
  pen.position.copy(at(2.3, 45.6, 0)); pen.rotation.y = Math.PI / 2 + 0.5;
  flutter(pen, { kind: "pennant" }); pol.add(pen);
  const staffTop = at(23.4, 21.5, 0);
  cyl(0.06, 0.08, 6.0 * K, SM.sparDark, staffTop.x, staffTop.y - 3.0 * K, staffTop.z, pol, 6);
  const ens = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.5, 16, 4), new THREE.MeshStandardMaterial({ map: ensignTexture(), roughness: 0.9, side: THREE.DoubleSide }));
  ens.geometry.translate(2.1, 0, 0);
  ens.position.set(staffTop.x, staffTop.y - 1.4, staffTop.z + 0.06); ens.rotation.y = Math.PI / 2 + 0.3;
  flutter(ens, { kind: "flag" }); pol.add(ens);
  g.userData.F = { B: 12 * K, L: 45 * K };
  g.userData.parts = { fallback: fb, detailed: pol };
  g.userData.signal = fb.userData.signal;
  const polSignal = at(1.77, 37.67, 7.2);   /* the signal halyard: the port arm of her main topsail yard, the side the quay sees clear of her mizzen */
  let loaded = 0, seen = 0, t0 = 0;
  /* places.js calls watch() once the fallback is merged: every mesh of it notes the moment it is drawn */
  g.userData.watch = () => fb.traverse((o) => { if (o.isMesh) o.onBeforeRender = () => { seen = performance.now(); }; });
  /* called every frame: swaps to the detailed ship once it is loaded and the old one has not been drawn for half a second */
  g.userData.tick = () => {
    if (!loaded || !fb.parent) return;
    const now = performance.now();
    if (now - seen < 500 && now - t0 < 30000) return;
    pol.visible = true; g.remove(fb);
    fb.traverse((o) => { if (o.isMesh && o.userData.batched) o.geometry.dispose(); });   /* only the merged copies are its own; shared pieces stay */
    g.userData.signal = polSignal; g.userData.onSwap?.(polSignal);
  };
  g.userData.ready = model("poltava").then((m) => {
    m.scene.traverse((o) => { o.userData.far = true; o.userData.noBatch = true; if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    inner.add(m.scene);
    loaded = 1; t0 = performance.now();
  }).catch(() => {});   /* no model: the code-built ship stays, whole */
  return g;
}
