/* The Avro Tudor IV of British South American Airways, drawn in code: a four-engined, pressurised airliner of 1948, built from the published sizes
   (the BSAA historians' table: span 120 ft = 36.6 m, length 85 ft 3 in = 26.0 m, height 20 ft 11 in = 6.4 m, fuselage 10 ft across, four Rolls-Royce
   Merlin engines, one fin, a tailwheel). Nothing about its looks is copied from a drawing of Star Ariel herself: this is a GENERAL PICTURE of a Tudor IV
   in bare metal with a thin dark line, black letters, a Union flag on the fin, the airline's letters and a row of round windows, as the photographs of sister ships (Star Olivia, 1949; Star Leopard, colour, seen 9 December 2026: polished metal, black "B.S.A.A." forward, black registration aft,
   a Union flag on the fin, a thin dark line along the windows) show (docs/games/star-ariel.md, "Stand-ins"). Only the registration the sources give for Star Ariel, G-AGRE, is ever painted on it.
   Local axes: the nose points along +x, the left (port) side is -z, the wheels stand on y = 0 when the gear is down.
   tudor({ gear, name, reg }) returns a group; g.userData.props is the list of propeller groups (spun by spinProps), g.userData.gear the legs and wheels. */
import * as THREE from "three";
import { loftSkin } from "../../../engine/loft.js";
import { cv, solid, grp, box, cyl, mesh, T as TEX } from "./gfx.js";

const own = (c, r = 0.5, m = 0) => {
  const x = solid(c, r, m, {});
  x.userData.noGrain = true;
  return x;
};
const M = {
  metal: own(0xb9bdbb, 0.34, 0.6),
  dark: own(0x1c2120, 0.6),
  steel: own(0x7d8280, 0.4, 0.6),
  tyre: own(0x1b1d1c, 0.92),
  glass: own(0x0f1a20, 0.12, 0.5),
  white: own(0xece9e0, 0.5, 0.05),
  blade: own(0x22201e, 0.6),
  tip: own(0xd8b020, 0.5),
};
const R = 1.52,   /* the body's radius (10 ft across) */
  AXIS = 2.65;   /* the body's axis above the ground, wheels down */
/* [x, radius] from the tail to the nose */
const PROFILE = [[-13, 0.1], [-12.4, 0.3], [-11, 0.55], [-8.5, 0.9], [-5.5, 1.3], [-3, 1.48], [-1, R], [6, R], [8.5, 1.45], [10.5, 1.28], [11.9, 1.0], [12.7, 0.6], [13, 0.22]];

function bodyTexture(name, reg) {
  /* u runs round the body, v along it from the tail (0) to the nose (1): bare metal all over, a blue cheat line and a row of round windows on each side.
     The lathe's seam is the top; the sides are at u 0.25 and 0.75. Letters are drawn only when given (the parked sister ship carries none). */
  const tex = cv(2048, 512, (x, W, H) => {
    x.fillStyle = "#aeb3b1";
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      x.fillStyle = "rgba(255,255,255," + (0.03 + Math.random() * 0.04) + ")";
      x.fillRect(Math.random() * W, Math.random() * H, 40 + Math.random() * 90, 2);
    }
    for (const u of [0.25, 0.75]) {
      /* a thin dark line along the windows, as the colour photograph of the sister ship Star Leopard shows (no wide band) */
      x.fillStyle = "#2a3140";
      x.fillRect(u * W - 26, 0, 4, H);
      x.fillStyle = "#18222a";
      for (let i = 0; i < 14; i++) {
        const py = (1 - (0.18 + i * 0.045)) * H;
        x.beginPath();
        x.arc(u * W - 4, py, 8, 0, 7);
        x.fill();
      }
      x.fillStyle = "#14161a";
      x.font = "bold 30px Arial, sans-serif";
      x.save();
      x.translate(u * W + 22, 0.9 * H);
      x.rotate(-Math.PI / 2);
      if (name) x.fillText("B.S.A.A.", 0, 0);
      x.restore();
      x.font = "italic bold 26px Georgia, serif";
      x.save();
      x.translate(u * W + 56, 0.9 * H);
      x.rotate(-Math.PI / 2);
      if (name) x.fillText(name, 0, 0);
      x.restore();
      x.font = "bold 28px Arial, sans-serif";
      x.save();
      x.translate(u * W + 22, 0.14 * H);
      x.rotate(-Math.PI / 2);
      if (reg) x.fillText(reg, 0, 0);
      x.restore();
    }
  });
  tex.offset.x = 0.25;   /* the lathe puts its seam on the right-hand side: shift so the livery bands fall on the two sides, not on top and below */
  return tex;
}

/* a wing or tailplane: rings along its length (z), each a flattened oval, swept back */
function wing(span, rootChord, tipChord, thick, sweep, dihedral = 0.02) {
  const rings = [],
    n = 6;
  for (let i = 0; i <= n; i++) {
    const k = i / n, ch = rootChord + (tipChord - rootChord) * k;
    rings.push([-sweep * k + (rootChord - ch) / 2 * 0 - (rootChord - ch) * 0.25, dihedral * span * k, span * k, ch / 2, thick * (1 - 0.55 * k) / 2, 0xe8e6de]);
  }
  const g = new THREE.Mesh(loftSkin(rings, 16, [0, 1, 0]), new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.45, metalness: 0.25 }));
  g.userData.noGrain = true;
  return g;
}
function nacelle(len, r) {
  const rings = [[len / 2, 0, 0, r * 0.35, r * 0.35, 0xc9ccc8], [len / 2 - 0.2, 0, 0, r * 0.82, r * 0.82, 0xc9ccc8], [len / 2 - 0.9, 0, 0, r, r, 0xc9ccc8], [-len / 4, 0, 0, r, r, 0xc9ccc8], [-len / 2, 0, 0, r * 0.45, r * 0.5, 0xc9ccc8]];
  const m = new THREE.Mesh(loftSkin(rings, 16, [0, 1, 0]), new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.4, metalness: 0.4 }));
  m.userData.noGrain = true;
  return m;
}
function finShape(w, h, sweep) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(w, 0);
  s.lineTo(w - sweep, h);
  s.lineTo(w - sweep - w * 0.45, h);
  s.closePath();
  return s;
}
function propeller(r = 1.7) {
  const g = grp();
  const hub = cyl(0.0, 0.2, 0.5, M.steel, 0.22, 0, 0, g, 12);
  hub.rotation.z = -Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const b = grp(g, 0.05, 0, 0);
    b.rotation.x = (i * Math.PI) / 2;
    box(0.09, r, 0.2, M.blade, 0, r / 2 + 0.14, 0, b);
    box(0.092, 0.2, 0.2, M.tip, 0, r - 0.06, 0, b);
  }
  g.userData.disc = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: 0x20201e, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  g.userData.disc.rotation.y = Math.PI / 2;
  g.add(g.userData.disc);
  return g;
}
function leg(parent, x, z, wheelR = 0.62, h = 1.5) {
  const g = grp(parent, x, 0, z);
  cyl(0.06, 0.06, h, M.steel, 0, wheelR + h / 2 - 0.1, 0, g, 8);
  const w = cyl(wheelR, wheelR, 0.42, M.tyre, 0, wheelR, 0, g, 18);
  w.rotation.x = Math.PI / 2;
  const hub = cyl(wheelR * 0.5, wheelR * 0.5, 0.44, M.steel, 0, wheelR, 0, g, 12);
  hub.rotation.x = Math.PI / 2;
  return g;
}

export function tudor({ gear = true, name = "STAR ARIEL", reg = "G-AGRE" } = {}) {
  const T = grp();
  const body = grp(T, 0, AXIS, 0);
  /* the fuselage: a lathe turned about the body's axis, then laid along x */
  const pts = PROFILE.map(([x, r]) => new THREE.Vector2(r, x));
  const geo = new THREE.LatheGeometry(pts, 48);
  geo.rotateZ(-Math.PI / 2);
  const hull = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: bodyTexture(name, reg), roughness: 0.5, metalness: 0.1 }));
  hull.name = "fuselage";
  hull.userData.noGrain = true;
  body.add(hull);
  /* the flight deck's glass, and the two small domes behind it that the photograph of a sister ship shows */
  for (const sg of [1, -1]) {
    const gl = box(0.9, 0.34, 0.04, M.glass, 11.2, 0.5, sg * 0.8, body);
    gl.rotation.y = sg * -0.62;
  }
  box(0.4, 0.28, 0.8, M.glass, 11.9, 0.62, 0, body).rotation.z = -0.35;
  for (const dx of [8.6, 7.2]) {
    const d = mesh(new THREE.SphereGeometry(0.34, 12, 8), M.glass, dx, R - 0.02, 0, body);
    d.scale.y = 0.55;
  }
  /* the wings: low, swept a little, their roots in the body's belly side; the tailplane */
  for (const s of [1, -1]) {
    const w = wing(18.3, 6.2, 2.2, 0.9, 2.0);
    w.scale.z = s;
    w.position.set(0.8, -0.85, 0);
    body.add(w);
    const tp = wing(4.6, 3.0, 1.2, 0.3, 1.4, 0.0);
    tp.scale.z = s;
    tp.position.set(-11.2, 0.1, 0);
    body.add(tp);
  }
  /* the single fin, 6.4 m above the ground at its tip, and a rudder with the airline's dark blue */
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape(3.9, 3.1, 1.8), { depth: 0.2, bevelEnabled: false }), M.white);
  fin.position.set(-12.2, 0.7, -0.1);
  fin.userData.noGrain = true;
  body.add(fin);
  /* the Union flag on the fin, as the sister ship Star Leopard carries it; painted on the metal, so it does not blow */
  if (name)
    for (const sd of [1, -1]) {
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshStandardMaterial({ map: TEX.unionJack(), roughness: 0.6 }));
      fl.position.set(-10.55, 2.0, sd * 0.102);
      fl.rotation.y = sd > 0 ? 0 : Math.PI;
      fl.userData.still = "painted on the fin";
      fl.userData.noGrain = true;
      body.add(fl);
    }
  /* four engines on the wing's leading edge: the inner two 5.2 m, the outer two 10.4 m from the body */
  T.userData.props = [];
  T.userData.gear = [];
  for (const s of [1, -1])
    for (const zz of [5.2, 10.4]) {
      const n = nacelle(5.0, 0.62);
      n.position.set(3.4 - zz * 0.11, -0.85 + zz * 0.02, s * zz);
      body.add(n);
      const p = propeller(1.75);
      p.position.set(3.4 - zz * 0.11 + 2.55, -0.85 + zz * 0.02, s * zz);
      body.add(p);
      T.userData.props.push(p);
    }
  if (gear) {
    /* two main legs under the inner engines, a tailwheel under the tail (a tailwheel layout, as the sources say) */
    const m1 = leg(T, 1.6, 5.2, 0.7, 1.0), m2 = leg(T, 1.6, -5.2, 0.7, 1.0);
    const tail = leg(T, -10.6, 0, 0.22, 1.6);
    T.userData.gear.push(m1, m2, tail);
  }
  T.traverse((n) => {
    if (n.isMesh) n.userData.noSurface = true;
  });
  return T;
}
export const TUDOR = { length: 26.0, span: 36.6, axis: AXIS };
export function spinProps(T, t, speed = 1) {
  T.userData.props?.forEach((p, i) => {
    p.rotation.x = t * 30 * speed + i;
    if (p.userData.disc) p.userData.disc.material.opacity = Math.min(0.18, 0.04 * speed * 3);
  });
}
void mesh;
