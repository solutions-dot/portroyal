/* engine/kitmarks.js: lettering and race numbers on a vest, for every game with athletes (owner, 9 December 2026: the Helsinki runners wore a plain vest, and the Official Reports and
   the National Library of Jamaica photographs say the 1948 and 1952 teams wore the country's name and a race number on the front and a number on the back).

     const marks = chestMarks(body, { label: 'JAMAICA', number: 22, ink: '#1c1c22' });   // body: a person from the game's cast, with a SkinnedMesh whose material is called "Shirt"
     marks.set({ label, number, ink })                                                   // change the words, the number or the ink later (a new race)
     marks.remove()

   The marks are curved cloth, not stickers: each is a strip bent round the chest or back along the ellipse measured from the shirt's own points at that height, 3 mm
   off the cloth, so it never floats at the edges. They ride the Spine2 bone, so they follow the body in every clip. The body's own materials are not touched. If the body
   has no Shirt or no Spine2, nothing is added and chestMarks returns null (a game never breaks for want of lettering). */
import * as THREE from 'three';

const OFF = 0.003, SEG = 14;

/* the canvas is half the size the lettering is laid out at (texture memory: sixteen full-size canvases were about 10 MB of a phone's graphics memory); paint() scales the drawing back up */
const KIT_Q = 0.5;
function inkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.round(w * KIT_Q); c.height = Math.round(h * KIT_Q); return c; }

function paint(canvas, tex, lines, ink) {
  const g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(KIT_Q, 0, 0, KIT_Q, 0, 0); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const l of lines) {
    g.font = `800 ${l.size}px "Arial Narrow", Arial, Helvetica, sans-serif`;
    if ('letterSpacing' in g) g.letterSpacing = `${l.space || 0}px`;
    g.fillText(l.text, canvas.width / KIT_Q / 2 + (l.space || 0) / 2, l.y);
  }
  tex.needsUpdate = true;
}

export function chestMarks(root, { label = '', number = '', ink = '#1c1c22' } = {}) {
  let shirt = null, bone = null;
  root.traverse((o) => { if (o.isSkinnedMesh && o.material && o.material.name === 'Shirt' && (!shirt || o.geometry.attributes.position.count > shirt.geometry.attributes.position.count)) shirt = o; });   /* the biggest piece of Shirt cloth: the collar is one too */
  if (!shirt || !shirt.skeleton) return null;
  const sk = shirt.skeleton, bi = sk.bones.findIndex((b) => /Spine2$/.test(b.name)); if (bi < 0) return null;
  bone = sk.bones[bi]; const inv = sk.boneInverses[bi], bind = inv.clone().invert();   /* the bone's place in the shirt's own (bind) space */
  const pos = shirt.geometry.attributes.position, yc = new THREE.Vector3().setFromMatrixPosition(bind).y;
  /* the model's own unit: a body's hips to head are about 0.62 m, whatever scale the file was saved at (some are in centimetres) */
  const hipsI = sk.bones.findIndex((b) => /Hips$/.test(b.name)), headI = sk.bones.findIndex((b) => /Head$/.test(b.name));
  const U = hipsI >= 0 && headI >= 0 ? new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[hipsI].clone().invert()).distanceTo(new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[headI].clone().invert())) / 0.62 : 1;
  const band = (y0, y1) => {   /* the torso's shape at this height: its half width, and its front and back */
    let x0 = 1e9, x1 = -1e9, zf = -1e9, zb = 1e9;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y < y0 || y > y1) continue; const x = pos.getX(i), z = pos.getZ(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); zf = Math.max(zf, z); zb = Math.min(zb, z); }
    return x1 > x0 ? { xc: (x0 + x1) / 2, a: (x1 - x0) / 2, zc: (zf + zb) / 2, b: (zf - zb) / 2 } : null;
  };
  const sh = band(yc - 0.05 * U, yc + 0.05 * U); if (!sh) return null;
  const strip = (front, w, h, y) => {   /* a strip bent round the chest (front) or the back, w wide and h tall, centred at height y */
    const geo = new THREE.PlaneGeometry(w * U, h * U, SEG, 1), p = geo.attributes.position, s = front ? 1 : -1;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = Math.sqrt(Math.max(0.05, 1 - ((x) / sh.a) ** 2)); p.setXYZ(i, sh.xc + x, y * 1 + p.getY(i), sh.zc + s * (sh.b * k + OFF * U)); }
    geo.computeVertexNormals(); if (!front) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }   /* seen from behind, the strip's left is the body's +x: the number would read backwards */
    if (!front) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } geo.computeVertexNormals(); }
    return geo;
  };
  const mk = (front, cw, ch, w, h, y) => {
    const canvas = inkCanvas(cw, ch), tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.35, roughness: 0.95, metalness: 0, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.Mesh(strip(front, w, h, y), mat); mesh.matrixAutoUpdate = false; mesh.matrix.copy(inv); mesh.frustumCulled = false; mesh.userData.kitmark = true; mesh.userData.still = 'lettering on a vest';
    bone.add(mesh); return { mesh, canvas, tex, mat };
  };
  const front = mk(true, 512, 256, 0.23, 0.115, yc + 0.045 * U), back = mk(false, 384, 256, 0.18, 0.12, yc + 0.02 * U);
  const state = { label, number, ink };
  const draw = () => {
    const lab = state.label || '', num = String(state.number ?? '');
    paint(front.canvas, front.tex, [
      ...(lab ? [{ text: lab, size: lab.length > 5 ? 66 : 84, y: num ? 58 : 128, space: lab.length > 5 ? 4 : 8 }] : []),
      ...(num ? [{ text: num, size: lab ? 128 : 190, y: lab ? 176 : 128, space: 0 }] : [])], state.ink);
    paint(back.canvas, back.tex, num ? [{ text: num, size: 200, y: 128, space: 0 }] : [], state.ink);
    front.mesh.visible = !!(lab || num); back.mesh.visible = !!num;
  };
  draw();
  return {
    set(o = {}) { Object.assign(state, o); draw(); },
    remove() { for (const m of [front, back]) { bone.remove(m.mesh); m.mesh.geometry.dispose(); m.mat.dispose(); m.tex.dispose(); } },
  };
}
