/* engine/wall-shadow.js: a shadow thrown on a wall by one small flame (a candle, a lamp), for every game.

   wallShadow(draw, { h, aspect, tone, dark }) returns a flat mesh, its foot at y = 0, facing +z.
   draw(ctx, W, H) fills the shape in any colour inside a W x H box (the shape's own outline).

   What makes it read as a real shadow and not a black cut-out (owner, 14 December 2026:
   "make the wall shadows look more realistic"):
   - a soft edge that grows with height: a small flame low down gives a crisp foot and a blurred head,
     because the higher parts of the shape stand further from the wall;
   - a dark core inside a wider, paler fringe (the umbra and the penumbra);
   - warm dark brown, never black, and never fully dark, so the wall's own colour shows through;
   - a little wider at the top than the foot, as a flame below the shape throws it.
   The blur is made by scaling down and up, not with ctx.filter, so it is the same on every phone.
   It is drawn once, when the place is built, and costs one transparent quad on screen.

   mesh.userData.set(k, flick) shows it: k from 0 (sunk into the floor) to 1 (standing); flick, about -1 to 1,
   is the flame's flicker, which shakes and stretches it a little. */
import * as THREE from "three";

const PAD_X = 0.16, PAD_TOP = 0.08;   /* room round the shape for the soft edge (fractions of its size) */

const canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
/* a soft copy of src: scaled down to 1/f and back up, twice, which is close to a Gaussian blur of radius f */
function soft(src, f) {
  const W = src.width, H = src.height, out = canvas(W, H), o = out.getContext("2d");
  if (f < 1.2) {
    o.drawImage(src, 0, 0);
    return out;
  }
  const s = canvas(Math.max(2, Math.round(W / f)), Math.max(2, Math.round(H / f))), x = s.getContext("2d");
  x.imageSmoothingEnabled = o.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = o.imageSmoothingQuality = "high";
  x.drawImage(src, 0, 0, s.width, s.height);
  const s2 = canvas(Math.max(2, Math.round(s.width * 0.6)), Math.max(2, Math.round(s.height * 0.6)));
  s2.getContext("2d").drawImage(s, 0, 0, s2.width, s2.height);
  x.clearRect(0, 0, s.width, s.height);
  x.drawImage(s2, 0, 0, s.width, s.height);
  o.drawImage(s, 0, 0, W, H);
  return out;
}
/* src kept only where a vertical ramp lets it: alpha a0 at the foot to a1 at the top */
function ramp(src, a0, a1) {
  const out = canvas(src.width, src.height), o = out.getContext("2d");
  o.drawImage(src, 0, 0);
  const g = o.createLinearGradient(0, src.height, 0, 0);
  g.addColorStop(0, `rgba(0,0,0,${a0})`);
  g.addColorStop(1, `rgba(0,0,0,${a1})`);
  o.globalCompositeOperation = "destination-in";
  o.fillStyle = g;
  o.fillRect(0, 0, src.width, src.height);
  return out;
}

export function shadowTexture(draw, { aspect = 0.6, tone = "#1e140c", res = 512 } = {}) {
  const fw = aspect * (1 + 2 * PAD_X), fh = 1 + PAD_TOP,
    H = res, W = Math.max(32, Math.round((res * fw) / fh));
  const sw = W / (1 + 2 * PAD_X), sh = H / fh, ox = (W - sw) / 2, oy = H - sh;
  /* the shape, a little wider at the top than at the foot */
  const mask = canvas(W, H), m = mask.getContext("2d");
  const band = 8;
  const shape = canvas(Math.round(sw), Math.round(sh)), sx = shape.getContext("2d");
  sx.fillStyle = "#000";
  draw(sx, shape.width, shape.height);
  for (let i = 0; i < band; i++) {   /* drawn in strips, each a touch wider toward the top */
    const y0 = (i / band) * shape.height, y1 = ((i + 1) / band) * shape.height,
      grow = 1 + 0.06 * (1 - (i + 0.5) / band), w = sw * grow;
    m.drawImage(shape, 0, y0, shape.width, y1 - y0, ox - (w - sw) / 2, oy + y0, w, y1 - y0 + 0.5);
  }
  /* a crisp core that fades with height, a middle softness, and a wide pale fringe */
  const r = W / 100;
  const core = ramp(soft(mask, r * 0.7), 1, 0.4),
    mid = ramp(soft(mask, r * 2.0), 0.8, 0.8),
    fringe = soft(mask, r * 5);
  const out = canvas(W, H), o = out.getContext("2d");
  o.globalAlpha = 0.35;
  o.drawImage(fringe, 0, 0);
  o.globalAlpha = 0.6;
  o.drawImage(mid, 0, 0);
  o.globalAlpha = 0.85;
  o.drawImage(core, 0, 0);
  o.globalAlpha = 1;
  o.globalCompositeOperation = "source-in";
  o.fillStyle = tone;
  o.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(out);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;   /* no thin line from the far edge */
  t.needsUpdate = true;
  return { tex: t, w: fw, h: fh };
}

export function wallShadow(draw, { h = 2.6, aspect = 0.6, tone, dark = 0.8, res } = {}) {
  const { tex, w, h: fh } = shadowTexture(draw, { aspect, tone, res });
  const geo = new THREE.PlaneGeometry(h * w, h * fh);
  geo.translate(0, (h * fh) / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, fog: false, toneMapped: true }));
  m.userData.noBatch = true;
  m.renderOrder = 1;
  m.visible = false;
  m.userData.set = (k, flick = 0) => {
    m.visible = k > 0.01;
    m.material.opacity = Math.min(1, k * 1.6) * dark * (0.92 + flick * 0.08);
    m.scale.set(1 + flick * 0.03, Math.max(0.04, k) * (1 + flick * 0.025), 1);
    m.rotation.z = flick * 0.01;
  };
  return m;
}
