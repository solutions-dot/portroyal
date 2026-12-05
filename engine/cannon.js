import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* engine/cannon.js: a cast-iron muzzle-loading cannon on a wooden four-truck carriage, built in code, for every game that needs one.

   The kind of gun that stood in English forts and ships from the later 1600s to the early 1800s: a cast-iron barrel turned in rings
   (a cascabel with its button at the back, the base ring, a first and a second reinforce, the chase, the muzzle astragal and the
   swelling muzzle), trunnions on each side, a vent (touch hole) on top; iron guns had no lifting handles ("dolphins"), which were
   for bronze guns. The carriage is the "truck carriage": two stepped side pieces (cheeks or brackets) on two axletrees, four solid
   wooden wheels (trucks), a bed under the breech with a wedge (the quoin) that sets the height, iron caps (capsquares) over the
   trunnions, eye bolts for the side tackles, and the breeching rope passed round the cascabel that stopped the recoil.
   The shape follows the usual English iron gun and truck carriage of the time, measured in calibres as gunners did. It is a general
   picture of such a gun, not a copy of one recorded gun (not yet checked against a drawing of a dated gun): no maker's mark or royal
   cipher is drawn.

   The gun points along +z; y = 0 is the floor under the trucks; x = 0 is its middle.

     o.D        bore (calibre) in metres, default 0.11 (about a 9 to 12 pounder); every part of the barrel is measured in calibres
     o.cal      barrel length in calibres, default 21
     o.axis     height of the bore above the floor, default 0.62
     o.iron, o.wood, o.rope, o.fit   materials (defaults: black-grey cast iron, oiled oak, hemp, darker iron for the fittings)
     o.breeching  false leaves out the rope
     o.breechTo [x, y, z]: where the rope is made fast (a ring bolt in a ship's bulwark), on the +x side (the other side is mirrored);
                default: lying on the floor in front of the gun, toward the wall
     o.carriage false: the barrel alone (a spare gun lying on skids on a quay), its bore at o.axis
     o.seg      round segments, default 20

   Returns a Group of four meshes: the carriage (wood), its iron fittings, the rope, and userData.barrel, a Group holding the barrel
   (move barrel.position.z back and forth to run the gun in and out when it fires). userData: muzzle (local point at the mouth),
   barrel, trunnion (local point), D, length (barrel length in metres). */
export function cannon(o = {}) {
  const D = o.D || 0.11, CAL = o.cal || 21, H = o.axis || 0.62, SEG = o.seg || 20;
  const iron = o.iron || new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.55, metalness: 0.55, name: 'GunIron' });
  const wood = o.wood || new THREE.MeshStandardMaterial({ color: 0x6e4f33, roughness: 0.85, name: 'GunWood' });
  const rope = o.rope || new THREE.MeshStandardMaterial({ color: 0x7a6446, roughness: 1, name: 'GunRope' });
  const fit = o.fit || new THREE.MeshStandardMaterial({ color: 0x1e1e20, roughness: 0.6, metalness: 0.6, name: 'GunFit' });
  const bore = new THREE.MeshBasicMaterial({ color: 0x050505, name: 'GunBore' });
  const g = new THREE.Group(); g.name = 'cannon';

  /* ---- the barrel: one turned outline (radius, distance from the breech face, both in calibres) ---- */
  const TRU = CAL * 0.47;   /* trunnions a little before the middle, so the breech is a touch heavier (about 3/7 of the length) */
  const R1 = 1.5, R2 = 1.38, RC = 1.25, RN = 0.98;   /* outside radius at the first reinforce, the second, the start of the chase, the muzzle neck */
  const r1 = CAL * 0.33, r2 = TRU + 1.1, ast = CAL - 2.5;   /* where the reinforce rings and the muzzle astragal stand */
  const P = [
    [0, -1.55], [0.22, -1.52], [0.4, -1.42], [0.47, -1.27], [0.45, -1.1], [0.34, -0.97],        /* the button */
    [0.26, -0.9], [0.25, -0.8], [0.34, -0.72],                                                   /* its neck, where the breeching goes */
    [0.75, -0.6], [1.15, -0.42], [1.42, -0.2], [1.56, -0.04],                                   /* the rounded back (cascabel) */
    [1.64, 0], [1.64, 0.3], [1.56, 0.36], [1.56, 0.46], [1.5, 0.5],                             /* base ring and its ogee */
    [R1, 0.6], [R1 - 0.05, r1],                                                                  /* first reinforce */
    [R1 + 0.06, r1], [R1 + 0.06, r1 + 0.18], [R1 - 0.02, r1 + 0.22], [R2 + 0.02, r1 + 0.3],      /* its ring */
    [R2, r1 + 0.36], [R2 - 0.06, r2],                                                            /* second reinforce, past the trunnions */
    [R2 + 0.02, r2], [R2 + 0.02, r2 + 0.16], [RC + 0.04, r2 + 0.22], [RC, r2 + 0.3],             /* its ring */
    [RC - 0.02, r2 + 0.9], [RC + 0.06, r2 + 0.95], [RC + 0.06, r2 + 1.05], [RC - 0.03, r2 + 1.1], /* the chase girdle */
    [RN + 0.02, ast],                                                                            /* the chase narrows to the muzzle */
    [RN + 0.1, ast], [RN + 0.1, ast + 0.16], [RN, ast + 0.22],                                   /* muzzle astragal */
    [RN - 0.03, ast + 0.6], [RN + 0.1, ast + 1.3], [1.24, CAL - 0.45],                           /* the neck swelling out to the muzzle */
    [1.3, CAL - 0.4], [1.3, CAL - 0.18], [1.2, CAL - 0.12], [1.2, CAL],                          /* muzzle moulding and face */
    [0.5, CAL], [0.5, CAL - 0.04], [0.5, CAL - 1.6], [0, CAL - 1.6],                             /* into the bore */
  ];
  const lathe = new THREE.LatheGeometry(P.map(([r, u]) => new THREE.Vector2(r * D, u * D)), SEG);
  lathe.rotateX(Math.PI / 2);   /* the lathe turns round y; now the barrel runs along +z from the breech face */
  const parts = [lathe];
  const tr = (rad, len, x) => { const c = new THREE.CylinderGeometry(rad, rad, len, 14); c.rotateZ(Math.PI / 2); c.translate(x, -0.12 * D, TRU * D); return c; };
  for (const s of [-1, 1]) {
    parts.push(tr(0.5 * D, 1.0 * D, s * (R2 + 0.45) * D));      /* trunnion */
    parts.push(tr(0.72 * D, 0.24 * D, s * (R2 - 0.02) * D));    /* its rimbase (the shoulder where it joins the barrel) */
  }
  const vent = new THREE.CylinderGeometry(0.16 * D, 0.2 * D, 0.14 * D, 10); vent.translate(0, R1 * D - 0.02 * D, 0.9 * D); parts.push(vent);   /* raised vent field */
  const bGeo = mergeGeometries(parts.map((p) => p.index ? p.toNonIndexed() : p));
  const hole = new THREE.CircleGeometry(0.1 * D, 8); hole.rotateX(-Math.PI / 2); hole.translate(0, R1 * D + 0.052 * D, 0.9 * D);
  const plug = new THREE.CircleGeometry(0.49 * D, 16); plug.translate(0, 0, (CAL - 1.55) * D);   /* the dark bore, seen down the mouth */
  const barrelMesh = new THREE.Mesh(mergeGeometries([bGeo, mergeGeometries([hole.toNonIndexed(), plug.toNonIndexed()])], true), [iron, bore]);
  barrelMesh.name = 'barrel';
  const barrel = new THREE.Group(); barrel.add(barrelMesh);
  const Ztr = 0.3, z0 = Ztr - TRU * D;   /* trunnions at z 0.3 on the carriage; z0: the breech face */
  barrelMesh.position.set(0, H, z0);
  g.add(barrel);

  if (o.carriage === false) { barrelMesh.castShadow = barrelMesh.receiveShadow = true; Object.assign(g.userData, { barrel, D, length: (CAL + 1.55) * D, muzzle: new THREE.Vector3(0, H, z0 + CAL * D), trunnion: new THREE.Vector3(0, H - 0.12 * D, Ztr) }); return g; }
  /* ---- the carriage ---- */
  const W = [], F = [], Rp = [];   /* wood, iron fittings, rope */
  const tY = H - 0.12 * D, half = R2 * D + 0.004, th = Math.max(0.085, 0.8 * D), cx = half + th / 2;   /* trunnion height; the cheeks' inside faces just clear the barrel */
  const box = (w, h, d, x, y, z, arr = W) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); arr.push(b); return b; };
  const fz = Ztr + 0.28, bz = z0 - 0.04;   /* front and back of the cheeks */
  const rf = Math.min(0.22, H * 0.33), rb = rf * 0.85, axF = Ztr + 0.1, axB = bz + 0.22;   /* truck radii and axletree places */
  const foot = Math.min(rb + 0.04, H * 0.3), cap = 0.06;
  /* each cheek: stepped down toward the back (the steps take the handspikes that lever the gun), with a half-round seat for the trunnion and an arch underneath */
  const sh = new THREE.Shape(), stepH = (tY - foot) * 0.2, nStep = 3, stepL = (Ztr - 0.06 - bz) / nStep;
  sh.moveTo(fz, foot); sh.lineTo(fz, tY - 0.07); sh.lineTo(fz - 0.06, tY + 0.0);
  sh.lineTo(Ztr + 0.5 * D + 0.004, tY); sh.absarc(Ztr, tY, 0.5 * D + 0.004, 0, Math.PI, true);   /* the trunnion seat, open at the top */
  let zz = Ztr - 0.5 * D - 0.004, yy = tY; sh.lineTo(Ztr - 0.08, yy);
  zz = Ztr - 0.08; for (let i = 0; i < nStep; i++) { yy -= stepH; sh.lineTo(zz, yy); zz -= stepL; sh.lineTo(zz, yy); }
  sh.lineTo(bz, yy); sh.lineTo(bz, foot);
  const archA = axB + 0.13, archB = axF - 0.13; sh.lineTo(archA, foot); sh.quadraticCurveTo((archA + archB) / 2, foot + 0.09, archB, foot); sh.lineTo(fz, foot);
  for (const s of [-1, 1]) { const c = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1, curveSegments: 10 }); c.rotateY(-Math.PI / 2); c.translate(s * cx + th / 2, 0, 0); const uv = c.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i); uv.setXY(i, uv.getY(i) * 1.6, u * 0.6); } W.push(c); }   /* grain along the cheek, not up it */
  /* axletrees, a transom between the cheeks at the front, the bed and its quoin under the breech */
  const axW = 2 * (cx + th / 2) + 0.02;
  box(axW, 0.13, 0.15, 0, rf, axF); box(axW, 0.12, 0.14, 0, rb, axB);
  box(2 * half, 0.12, 0.1, 0, foot + 0.12, fz - 0.07);
  const bedTop = rb + 0.06 + 0.035; box(2 * half - 0.01, 0.05, Ztr - bz - 0.2, 0, bedTop - 0.025, (bz + Ztr - 0.2) / 2 + 0.0);
  const under = H - 1.62 * D;   /* the underside of the base ring */
  const qs = new THREE.Shape(), qL = 0.42, qz = bz + 0.03; qs.moveTo(0, 0); qs.lineTo(qL, 0); qs.lineTo(qL, Math.max(0.03, under - bedTop - 0.12)); qs.lineTo(0, under - bedTop + 0.004); qs.lineTo(0, 0);
  const q = new THREE.ExtrudeGeometry(qs, { depth: 0.2, bevelEnabled: false }); q.rotateY(-Math.PI / 2); q.translate(0.1, bedTop, qz); W.push(q);   /* the quoin: thickest under the breech */
  const peg = new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8); peg.rotateX(Math.PI / 2); peg.translate(0, bedTop + 0.05, qz - 0.06); W.push(peg);   /* its handle */
  /* trucks: solid wheels of two boards, on iron-capped axle arms with a linchpin */
  for (const s of [-1, 1]) for (const [r, z] of [[rf, axF], [rb, axB]]) {
    const xw = s * (cx + th / 2 + 0.06);
    const t = new THREE.CylinderGeometry(r, r, 0.08, 18); t.rotateZ(Math.PI / 2); t.translate(xw, r, z); W.push(t);
    const hub = new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10); hub.rotateZ(Math.PI / 2); hub.translate(xw + s * 0.01, r, z); F.push(hub);
    const pin = new THREE.BoxGeometry(0.012, 0.07, 0.02); pin.translate(xw + s * 0.065, r, z); F.push(pin);
  }
  /* capsquares over the trunnions, with their two bolts; eye bolts for the gun tackles; bolt heads through the cheeks */
  for (const s of [-1, 1]) {
    const x = s * cx;
    const cs = new THREE.TorusGeometry(0.5 * D + 0.012, 0.012, 6, 14, Math.PI); cs.scale(1, 1, 3.2); cs.rotateY(Math.PI / 2); cs.translate(x, tY, Ztr); F.push(cs);
    for (const dz of [-1, 1]) { const b = new THREE.CylinderGeometry(0.014, 0.014, 0.03, 8); b.translate(x, tY + 0.012, Ztr + dz * (0.5 * D + 0.03)); F.push(b); }
    for (const [z, y] of [[fz - 0.1, foot + 0.17], [bz + 0.14, foot + 0.12]]) { const e = new THREE.TorusGeometry(0.028, 0.008, 6, 12); e.rotateY(Math.PI / 2); e.translate(s * (cx + th / 2 + 0.03), y, z); F.push(e); const st = new THREE.CylinderGeometry(0.007, 0.007, 0.03, 6); st.rotateZ(Math.PI / 2); st.translate(s * (cx + th / 2 + 0.012), y - 0.028, z); F.push(st); }
    for (const [z, y] of [[axF, rf + 0.1], [axB, rb + 0.09], [(axF + axB) / 2, foot + 0.04], [Ztr - 0.2, tY - 0.08]]) { const b = new THREE.CylinderGeometry(0.014, 0.014, 0.012, 8); b.rotateZ(Math.PI / 2); b.translate(s * (cx + th / 2 + 0.006), y, z); F.push(b); }
  }
  /* the breeching: a thick rope from ring bolts in the wall in front, up over the front trucks, back along the outside of each cheek,
     and over the neck of the cascabel. It keeps above the trucks (their tops are at 2 x their radius) */
  if (o.breeching !== false) {
    const nz = z0 - 0.85 * D, ox = cx + th / 2 + 0.024, ry = Math.max(2 * rf + 0.05, tY - 0.1);
    const bt = o.breechTo, side = (s) => [bt ? [s * bt[0], bt[1], bt[2]] : [s * (ox + 0.12), 0.025, fz + 0.85], bt ? [s * (ox + 0.04 + (bt[0] - ox) * 0.25), (ry + bt[1]) / 2 - 0.06, fz + Math.max(0.06, (bt[2] - fz) * 0.3)] : [s * (ox + 0.04), ry - 0.12, fz + 0.12], [s * ox, ry, Ztr], [s * ox, ry - 0.01, bz + 0.25], [s * (ox - 0.02), H - 0.03, bz - 0.06], [s * 0.12, H + 0.02, nz], [s * 0.05, H + 0.045, nz]];
    const pts = [...side(-1), [0, H + 0.052, nz], ...side(1).reverse()];
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    Rp.push(new THREE.TubeGeometry(curve, 72, 0.02, 7, false));
  }
  const add = (arr, mat, name) => { if (!arr.length) return; const m = new THREE.Mesh(mergeGeometries(arr.map((p) => p.index ? p.toNonIndexed() : p)), mat); m.name = name; g.add(m); return m; };
  add(W, wood, 'gunCarriage'); add(F, fit, 'gunFittings'); add(Rp, rope, 'gunBreeching');
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData.barrel = barrel; g.userData.D = D; g.userData.length = (CAL + 1.55) * D;
  g.userData.muzzle = new THREE.Vector3(0, H, z0 + CAL * D); g.userData.trunnion = new THREE.Vector3(0, tY, Ztr);
  return g;
}
