/* The Avro Tudor IV of British South American Airways, drawn in code: a four-engined, pressurised airliner of 1948, built from the published sizes
   (the BSAA historians' table: span 120 ft = 36.6 m, length 85 ft 3 in = 26.0 m, height 20 ft 11 in = 6.4 m, fuselage 10 ft across, four Rolls-Royce
   Merlin engines, one fin, a tailwheel). Nothing about its looks is copied from a drawing of Star Ariel herself: this is a GENERAL PICTURE of a Tudor IV
   in bare metal with a thin dark line, black letters, a Union flag on the fin, the airline's letters and a row of round windows, as the photographs of sister ships (Star Olivia, 1949; Star Leopard, colour, seen 9 December 2026: polished metal, black "B.S.A.A." forward, black registration aft,
   a Union flag on the fin, a thin dark line along the windows) show (docs/games/star-ariel.md, "Stand-ins"). Only the registration the sources give for Star Ariel, G-AGRE, is ever painted on it.
   Local axes: the nose points along +x, the left (port) side is -z, the wheels stand on y = 0 when the gear is down.
   tudor({ gear, name, reg }) returns a group; g.userData.props is the list of propeller groups (spun by spinProps), g.userData.gear the legs and wheels. */
import * as THREE from "three";
import { loftSkin } from "../../../engine/loft.js";
import { skinRoot } from "../../../engine/building-tex.js";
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
        /* round windows: the canvas is far longer round the body (9.5 m in 2048 px) than along it (26 m in 512 px), so a round window is an
           ellipse here about eleven times wider than tall (review, 13 December 2026: plain circles came out as long slits) */
        const py = (1 - (0.18 + i * 0.045)) * H;
        x.beginPath();
        x.ellipse(u * W - 4 + 40, py, 40, 3.7, 0, 0, 7);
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
  /* a Merlin power egg as the Tudor carried it: taller than wide, well ahead of the wing, a chin radiator under the front and six exhaust stubs a side
     (review, 13 December 2026: the old cowling was thin and the same colour as the wing, so the close-up "Each is a Rolls-Royce Merlin" showed a
     propeller stuck on a bare wing) */
  const g = grp(), c = 0xc4c8c4;
  const rings = [[len / 2, 0, 0, r * 0.32, r * 0.36, c], [len / 2 - 0.25, -0.02, 0, r * 0.86, r, c], [len / 2 - 1.0, -0.06, 0, r * 1.08, r * 1.32, c], [0, -0.1, 0, r * 1.06, r * 1.3, c], [-len / 4, -0.06, 0, r * 0.86, r * 1.0, c], [-len / 2, 0.08, 0, r * 0.3, r * 0.3, c]];
  const m = new THREE.Mesh(loftSkin(rings, 20, [0, 1, 0]), new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.3, metalness: 0.55 }));
  m.userData.noGrain = true;
  g.add(m);
  const rad = [[len / 2 - 0.55, -r * 1.05, 0, r * 0.42, r * 0.3, 0xb5b9b5], [len / 2 - 1.6, -r * 1.32, 0, r * 0.5, r * 0.36, 0xb5b9b5], [len / 2 - 2.9, -r * 1.05, 0, r * 0.18, r * 0.12, 0xb5b9b5]];
  const rm = new THREE.Mesh(loftSkin(rad, 14, [0, 1, 0]), m.material);
  rm.userData.noGrain = true;
  g.add(rm);
  const mouth = mesh(new THREE.CircleGeometry(1, 16), M.dark, len / 2 - 0.56, -r * 1.05, 0, g);
  mouth.scale.set(r * 0.38, r * 0.26, 1);
  mouth.rotation.y = Math.PI / 2;   /* the radiator's dark mouth */
  for (const sd of [1, -1]) for (let k = 0; k < 6; k++) box(0.16, 0.08, 0.1, M.dark, len / 2 - 1.15 - k * 0.24, r * 0.25, sd * r * 1.05, g);   /* exhaust stubs */
  box(len * 0.55, 0.02, 0.02, M.dark, 0.1, r * 0.6, r * 0.88, g); box(len * 0.55, 0.02, 0.02, M.dark, 0.1, r * 0.6, -r * 0.88, g);   /* cowling panel lines */
  return g;
}
function finShape(w, h, sweep, fillet = 0) {
  /* the Tudor's tall fin: a long curved leading edge running into a rounded tip, the rudder's edge almost upright. Its foot sits inside the body;
     a dorsal fillet (fillet m long) runs forward from the leading edge down onto the spine (review, 13 December 2026: there was a gap under the fin). */
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(w + fillet, 0);
  if (fillet) s.quadraticCurveTo(w + fillet * 0.15, h * 0.1, w - sweep * 0.12, h * 0.3);
  else s.quadraticCurveTo(w - sweep * 0.35, h * 0.35, w - sweep * 0.85, h * 0.85);
  if (fillet) s.quadraticCurveTo(w - sweep * 0.55, h * 0.62, w - sweep * 0.85, h * 0.85);
  s.quadraticCurveTo(w - sweep - 0.25, h + 0.12, w - sweep - w * 0.38, h * 0.97);
  s.quadraticCurveTo(w - sweep - w * 0.55, h * 0.9, w - sweep - w * 0.5, h * 0.65);
  s.lineTo(0.05, 0.1);
  s.closePath();
  return s;
}
function propeller(r = 1.7) {
  const g = grp();
  const hub = cyl(0.0, 0.3, 0.75, M.steel, 0.34, 0, 0, g, 16);   /* the pointed spinner */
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
  /* the flight deck's glazing (review, 13 December 2026: the old side patches looked stuck on): two upright panes and two corner panes over the front
     of the nose, and a long row of side windows each side, as the photographs of Tudors show. Glass and frames are built on the hull's own surface
     (the profile's radius at each x, a little out), so they sit flush with the metal. th is the angle from the top of the body toward one side. */
  {
    const rAt = (x) => { for (let k = 1; k < PROFILE.length; k++) { const [xa, ra] = PROFILE[k - 1], [xb, rb] = PROFILE[k]; if (x <= xb) return ra + ((x - xa) / (xb - xa)) * (rb - ra); } return 0; };
    const at = (x, th, out = 0.012) => { const r = rAt(x) + out; return new THREE.Vector3(x, r * Math.cos(th), r * Math.sin(th)); };
    const SIDE = 0.8, LOW = 1.25, sm = (e0, e1, v) => { const k = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    const xf = (th) => { const a = Math.abs(th); return a <= SIDE ? 12.15 - 0.1 * (a / SIDE) ** 2 : 12.05 - 0.25 * ((a - SIDE) / (LOW - SIDE)); };
    const xr = (th) => 11.72 - 1.12 * sm(SIDE, SIDE + 0.12, Math.abs(th));   /* behind the front panes the roof is metal; the side windows run back */
    const NT = 60, NX = 12, pos = [], uv = [], idx = [];
    for (let i = 0; i <= NT; i++) {
      const th = -LOW + (2 * LOW * i) / NT;
      for (let j = 0; j <= NX; j++) { const p = at(xr(th) + ((xf(th) - xr(th)) * j) / NX, th); pos.push(p.x, p.y, p.z); uv.push(i / NT, j / NX); }
    }
    for (let i = 0; i < NT; i++) for (let j = 0; j < NX; j++) { const a = i * (NX + 1) + j, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
    const glassTex = cv(256, 64, (x, W, H) => {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0b1419"); g.addColorStop(1, "#27404f");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = "rgba(200,225,240,.14)"; for (const u of [0.18, 0.41, 0.6, 0.83]) x.fillRect(W * u, 0, W * 0.025, H);   /* glints */
    });
    const glaze = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.12, metalness: 0.35, side: THREE.DoubleSide }));
    glaze.name = "windscreen"; glaze.userData.noGrain = true;
    body.add(glaze);
    /* the metal frames: thin strips laid on the surface, round the glass and between the panes */
    const fp = [], fi = [];
    const strip = (pts, w = 0.045) => {
      const P = pts.map(([x, th]) => at(x, th, 0.022)), base = fp.length / 3;
      P.forEach((p, k) => {
        const d = P[Math.min(k + 1, P.length - 1)].clone().sub(P[Math.max(k - 1, 0)]).normalize(), n = new THREE.Vector3(0, p.y, p.z).normalize();
        const sd = d.clone().cross(n).multiplyScalar(w / 2);
        fp.push(p.x + sd.x, p.y + sd.y, p.z + sd.z, p.x - sd.x, p.y - sd.y, p.z - sd.z);
      });
      for (let k = 0; k < P.length - 1; k++) { const a = base + k * 2; fi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    };
    const N = 40, along = (f) => Array.from({ length: N + 1 }, (_, k) => f(k / N));
    strip(along((k) => { const th = -LOW + 2 * LOW * k; return [xf(th), th]; }));   /* the front edge */
    strip(along((k) => { const th = -LOW + 2 * LOW * k; return [xr(th), th]; }));   /* the back edge */
    for (const sd of [1, -1]) {
      strip(along((k) => [xr(sd * LOW) + (xf(sd * LOW) - xr(sd * LOW)) * k, sd * LOW]));   /* the sill */
      for (const th of [0.4 * sd, SIDE * sd]) strip(along((k) => [xr(th) + (xf(th) - xr(th)) * k, th]));   /* the posts between the front panes */
      for (const x of [11.05, 11.5]) {   /* upright posts between the side windows */
        let t0 = SIDE; while (t0 < LOW && xr(t0) > x) t0 += 0.005;
        strip(along((k) => [x, sd * (t0 + (LOW - t0) * k)]));
      }
    }
    if (true) strip(along((k) => [xr(0) + (xf(0) - xr(0)) * k, 0]));   /* the centre post */
    const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3)); fg.setIndex(fi); fg.computeVertexNormals();
    const frames = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: 0x8a908e, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }));
    frames.userData.noGrain = true; body.add(frames);
  }
  /* the lathe leaves the nose and tail open: close them with small caps of the same metal */
  for (const [x0, r0, sd] of [[13, 0.22, 1], [-13, 0.1, -1]]) {
    const cap = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(r0, 0), new THREE.Vector2(r0 * 0.6, 0.05 * sd), new THREE.Vector2(0.001, 0.08 * sd)], 48), own(0xaeb3b1, 0.5, 0.1));
    cap.geometry.rotateZ(-Math.PI / 2); cap.position.x = x0; cap.material.side = THREE.DoubleSide; body.add(cap);
  }
  for (const dx of [8.6, 7.2]) {
    const d = mesh(new THREE.SphereGeometry(0.2, 12, 8), M.glass, dx, R - 0.03, 0, body);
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
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape(3.9, 3.55, 1.8, 2.2), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }), M.white);
  fin.position.set(-12.45, 0.25, -0.1);   /* its foot runs inside the tail cone all the way back, so no light shows under it */
  fin.userData.noGrain = true;
  body.add(fin);
  /* the Union flag on the fin, as the sister ship Star Leopard carries it; painted on the metal, so it does not blow */
  if (name)
    for (const sd of [1, -1]) {
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshStandardMaterial({ map: TEX.unionJack(), roughness: 0.6 }));
      fl.position.set(-10.55, 2.0, sd * 0.135);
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
      const n = nacelle(5.6, 0.6);
      n.position.set(3.7 - zz * 0.11, -0.95 + zz * 0.02, s * zz);
      body.add(n);
      const p = propeller(1.75);
      p.position.set(3.7 - zz * 0.11 + 2.85, -0.95 + zz * 0.02, s * zz);
      body.add(p);
      T.userData.props.push(p);
    }
  if (gear) {
    /* parked, she sits tail down on her tailwheel, nose high, as the photographs of Tudors on the ground show (it stood level before) */
    body.position.y = AXIS + 0.25;
    body.rotation.z = 0.08;
    /* two main legs under the inner engines, a tailwheel under the tail (a tailwheel layout, as the sources say) */
    const m1 = leg(T, 1.2, 5.2, 0.62, 1.0), m2 = leg(T, 1.2, -5.2, 0.62, 1.0);
    const tail = leg(T, -10.6, 0, 0.22, 1.1);
    T.userData.gear.push(m1, m2, tail);
  }
  skinRoot(T);   /* painted aluminium panels, the shared aircraft skin (engine/building-tex.js), as Air Jamaica's jets */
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
