/* engine/house-detail.js: close-up surfaces and parts for houses built in code (22 November 2026: the owner asked that the houses "wow" up
   close, "details matter (without sacrificing performance)"). Every picture is drawn once on a small canvas and cached, so a place with ten
   houses pays for one. Use with worldUV / roofUV from engine/building-tex.js, which lay a picture in metres.

   paintedBoards({ paint, boards, wear, seed, gap })   weathered painted boards, upright: grain showing where the paint has worn, dark gaps
                                                       between the boards, nail heads, rain stains at the foot. One picture is `boards` boards
                                                       across: lay it with worldUV(geo, boards * 0.15) for boards about 15 cm wide.
   weatherZinc({ tint, rust, seed })                   corrugated zinc: ridges (with a bump map), nail rows and rust streaks running down from
                                                       them, a rusty lower edge. One picture is one sheet, about 0.8 m: roofUV(geo, 0.8).
   wallpaper({ ground, ink, kind, seed })              a printed wallpaper of the 1940s to 1960s ("sprig": small flowers, "stripe": a regency
                                                       stripe with a sprig, "trellis", "woodchip": painted woodchip), slightly faded; one picture is about 0.5 m.
   fretMat({ color, kind })                            cut fretwork for a valance or a vent: an alpha-cut board ("scallop": a scalloped edge with
                                                       holes, "cross": crosses and holes). Lay it on a plane; one picture is 0.6 m long.
   jalousie(w, h, { color, open, frame })              a jalousie (louvred) window: a frame and level slats tipped open by `open` (radians);
                                                       one merged mesh for the slats.
   sashWindow(w, h, o)                                 a Georgian sash window of the later 1700s and after, in a stone or brick surround that
                                                       stands out from the wall, facing +z, its middle at the origin on the wall face: a box frame,
                                                       two sashes with glazing bars (o.panes [across, down] in each sash, default 3 by 2, "six over
                                                       six"), real glass, a dark room behind, the lower sash raised by o.lift (0 to 0.9), and louvred
                                                       shutters on strap hinges (o.mode 'open' with iron holdbacks, 'half', 'closed' or null).
                                                       o.paint, o.shutter (colours), o.lining (the surround's material), o.depth (how far the
                                                       surround stands out). About five meshes.
   shutterWindow(w, h, o)                              a window in a thick wall with two board shutters, facing +z, its middle on the wall face:
                                                       an oak frame with a projecting sill, a dark opening, shutters of three boards on two ledges
                                                       hung on long strap hinges with pintles. o.open (0 shut, 1 wide), o.glazing ('none', 'casement':
                                                       leaded panes in a mullioned frame, 'sash': glazing bars), o.bars (iron bars in the opening),
                                                       o.wood, o.frame, o.dark, o.iron (materials). userData.leaves (the two hinged leaves) and
                                                       userData.swing(k) open them, for a look that throws the shutters back.
   glassMat({ tint, opacity })                         window glass that reads as glass: dark, slightly see-through, glossy.
   lace({ ground })                                    net or lace curtain: a soft see-through pattern for a plane.
   sway(mesh, { amp, speed, seed })                    returns a tick(t) that moves a curtain plane's lower edge as if in a breeze (its
                                                       geometry needs some height segments). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const cache = new Map();
function rand(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const rgb = (c, k = 0) => `rgb(${Math.max(0, Math.min(255, c[0] + k)) | 0},${Math.max(0, Math.min(255, c[1] + k)) | 0},${Math.max(0, Math.min(255, c[2] + k)) | 0})`;
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function tex(c, color = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}
function once(key, make) { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); }

export function paintedBoards({ paint = [196, 176, 140], boards = 6, wear = 0.35, seed = 1, gap = true } = {}) {
  return once('boards' + paint + boards + wear + seed + gap, () => {
    const W = 512, H = 512, bw = W / boards, r = rand(seed * 977 + 13);
    const col = canvas(W, H, (x) => {
      for (let i = 0; i < boards; i++) {
        const x0 = i * bw, k = (r() - 0.5) * 18;
        /* the bare wood first, grain running up the board */
        x.fillStyle = rgb([128, 98, 70], k); x.fillRect(x0, 0, bw, H);
        for (let g = 0; g < 26; g++) { x.strokeStyle = `rgba(60,40,24,${0.12 + r() * 0.2})`; x.lineWidth = 0.6 + r() * 1.4; x.beginPath(); const gx = x0 + r() * bw; x.moveTo(gx, 0); for (let y = 0; y <= H; y += 32) x.lineTo(gx + Math.sin(y * 0.02 + g) * 2.2, y); x.stroke(); }
        /* the paint over it, worn through in thin streaks along the grain, most at the board's edges and its foot */
        x.fillStyle = rgb(paint, k * 0.6); x.fillRect(x0, 0, bw, H);
        for (let p = 0; p < 26 * wear; p++) {
          const edge = r() < 0.6, px = edge ? x0 + (r() < 0.5 ? 3 + r() * 6 : bw - 3 - r() * 6) : x0 + r() * bw, foot = r() < 0.4, py = foot ? H * (0.75 + r() * 0.25) : r() * H, ph = 8 + r() * 46;
          x.fillStyle = rgb([128, 98, 70], k + (r() - 0.5) * 20); x.globalAlpha = 0.25 + r() * 0.35; x.beginPath(); x.ellipse(px, py, 0.8 + r() * 2.2, ph, 0, 0, 7); x.fill(); x.globalAlpha = 1;
        }
        /* fine grain still showing through thin paint */
        for (let g = 0; g < 18; g++) { x.strokeStyle = `rgba(70,50,30,${0.04 + r() * 0.06})`; x.lineWidth = 0.8; x.beginPath(); const gx = x0 + r() * bw; x.moveTo(gx, 0); for (let y = 0; y <= H; y += 32) x.lineTo(gx + Math.sin(y * 0.02 + g) * 2.2, y); x.stroke(); }
        for (let g = 0; g < 10; g++) { x.strokeStyle = `rgba(40,30,20,${0.05 + r() * 0.08})`; x.lineWidth = 1; x.beginPath(); const gx = x0 + r() * bw; x.moveTo(gx, 0); x.lineTo(gx + (r() - 0.5) * 4, H); x.stroke(); }
        /* nail heads top and bottom, with a rust bloom */
        for (const ny of [18, H / 2, H - 18]) for (const nx of [x0 + bw * 0.25, x0 + bw * 0.75]) { x.fillStyle = 'rgba(120,70,40,0.35)'; x.beginPath(); x.ellipse(nx, ny + 6, 3, 10, 0, 0, 7); x.fill(); x.fillStyle = '#2a2622'; x.beginPath(); x.arc(nx, ny, 2.2, 0, 7); x.fill(); }
        if (gap) { x.fillStyle = 'rgba(16,12,8,0.9)'; x.fillRect(x0, 0, 3, H); x.fillStyle = 'rgba(255,255,240,0.12)'; x.fillRect(x0 + 3, 0, 2, H); }
      }
      /* rain stains: darker at the foot, drips running down */
      const g = x.createLinearGradient(0, H * 0.78, 0, H); g.addColorStop(0, 'rgba(50,40,30,0)'); g.addColorStop(1, 'rgba(50,40,30,0.35)'); x.fillStyle = g; x.fillRect(0, H * 0.78, W, H * 0.22);
      for (let d = 0; d < 14; d++) { const dx = r() * W, dy = r() * H * 0.5; const dg = x.createLinearGradient(0, dy, 0, dy + 120); dg.addColorStop(0, 'rgba(60,50,36,0.18)'); dg.addColorStop(1, 'rgba(60,50,36,0)'); x.fillStyle = dg; x.fillRect(dx, dy, 2 + r() * 3, 120); }
    });
    const bump = canvas(256, 256, (x) => {
      x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
      const b = 256 / boards;
      for (let i = 0; i < boards; i++) { const gg = x.createLinearGradient(i * b, 0, (i + 1) * b, 0); gg.addColorStop(0, '#606060'); gg.addColorStop(0.08, '#8a8a8a'); gg.addColorStop(0.9, '#848484'); gg.addColorStop(1, '#6a6a6a'); x.fillStyle = gg; x.fillRect(i * b, 0, b, 256); if (gap) { x.fillStyle = '#202020'; x.fillRect(i * b, 0, 2, 256); } }
    });
    return new THREE.MeshStandardMaterial({ map: tex(col), bumpMap: tex(bump, false), bumpScale: 1.6, roughness: 0.88 });
  });
}

export function weatherZinc({ tint = [150, 152, 146], rust = 0.5, seed = 1, side = THREE.DoubleSide } = {}) {
  return once('zinc' + tint + rust + seed + side, () => {
    const W = 512, H = 512, n = 12, r = rand(seed * 31 + 7);
    const col = canvas(W, H, (x) => {
      for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * W / n, 0, (i + 1) * W / n, 0); g.addColorStop(0, rgb(tint, -38)); g.addColorStop(0.35, rgb(tint, 22)); g.addColorStop(0.55, rgb(tint, 30)); g.addColorStop(1, rgb(tint, -38)); x.fillStyle = g; x.fillRect(i * W / n, 0, W / n + 1, H); }
      /* mottled galvanising */
      for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; x.fillRect(r() * W, r() * H, 2 + r() * 14, 2 + r() * 14); }
      /* nail rows at the top and the middle purlin, rust running down from each nail */
      for (const ny of [10, H * 0.5]) for (let i = 0; i < n; i += 2) {
        const nx = (i + 0.45) * W / n;
        if (r() < 0.85) { const len = 40 + r() * 160 * rust * 2, dg = x.createLinearGradient(0, ny, 0, ny + len); dg.addColorStop(0, `rgba(150,72,30,${0.35 + rust * 0.4})`); dg.addColorStop(1, 'rgba(150,72,30,0)'); x.fillStyle = dg; x.fillRect(nx - 3 - r() * 3, ny, 6 + r() * 6, len); }
        x.fillStyle = '#3a3836'; x.beginPath(); x.arc(nx, ny, 2.5, 0, 7); x.fill();
      }
      /* rust blooms and the rusty foot of the sheet */
      for (let i = 0; i < 18 * rust; i++) { x.fillStyle = `rgba(${130 + r() * 50 | 0},${60 + r() * 30 | 0},30,${0.12 + r() * 0.25})`; x.beginPath(); x.ellipse(r() * W, r() * H, 6 + r() * 26, 8 + r() * 40, 0, 0, 7); x.fill(); }
      const fg = x.createLinearGradient(0, H * 0.82, 0, H); fg.addColorStop(0, 'rgba(140,70,30,0)'); fg.addColorStop(1, `rgba(120,60,26,${0.3 + rust * 0.5})`); x.fillStyle = fg; x.fillRect(0, H * 0.82, W, H * 0.18);
    });
    const bump = canvas(256, 64, (x) => { for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * 256 / n, 0, (i + 1) * 256 / n, 0); g.addColorStop(0, '#000'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(i * 256 / n, 0, 256 / n + 1, 64); } });
    return new THREE.MeshStandardMaterial({ map: tex(col), bumpMap: tex(bump, false), bumpScale: 3, roughness: 0.55, metalness: 0.35, side });
  });
}

export function wallpaper({ ground = [226, 214, 184], ink = [150, 90, 80], kind = 'sprig', seed = 1 } = {}) {
  return once('paper' + ground + ink + kind + seed, () => {
    const S = 256, r = rand(seed * 7 + 3);
    const col = canvas(S, S, (x) => {
      x.fillStyle = rgb(ground); x.fillRect(0, 0, S, S);
      if (kind === 'stripe') for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${i % 2 ? 0.12 : 0.05})`; x.fillRect(i * 32, 0, 16, S); }
      if (kind === 'trellis') { x.strokeStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},0.25)`; x.lineWidth = 2; for (let i = -S; i < S * 2; i += 42) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S, S); x.moveTo(i, S); x.lineTo(i + S, 0); x.stroke(); } }
      const sprig = (cx, cy, s) => {
        x.strokeStyle = 'rgba(80,110,70,0.55)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx, cy + 9 * s); x.quadraticCurveTo(cx - 4 * s, cy, cx, cy - 6 * s); x.stroke();
        x.fillStyle = 'rgba(90,120,74,0.55)'; for (const a of [-1, 1]) { x.beginPath(); x.ellipse(cx + a * 4 * s, cy + 3 * s, 3 * s, 1.6 * s, a * 0.6, 0, 7); x.fill(); }
        x.fillStyle = rgb(ink); for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; x.beginPath(); x.arc(cx + Math.cos(a) * 3 * s, cy - 6 * s + Math.sin(a) * 3 * s, 2.2 * s, 0, 7); x.fill(); }
        x.fillStyle = 'rgba(230,200,90,0.9)'; x.beginPath(); x.arc(cx, cy - 6 * s, 1.4 * s, 0, 7); x.fill();
      };
      if (kind === 'woodchip') for (let i = 0; i < 1800; i++) { const l = r() < 0.5; x.fillStyle = l ? 'rgba(255,255,250,0.35)' : 'rgba(90,80,60,0.18)'; x.fillRect(r() * S, r() * S, 1 + r() * 2.5, 1 + r() * 2); }
      else for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) sprig(i * 64 + (j % 2) * 32 + 16, j * 64 + 28, 1.1);
      for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.03})`; x.fillRect(r() * S, r() * S, 2, 2); }
      const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(255,250,230,0.06)'); g.addColorStop(1, 'rgba(90,70,40,0.06)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    });
    return new THREE.MeshStandardMaterial({ map: tex(col), roughness: 0.95 });
  });
}

export function fretMat({ color = '#e8e0cc', kind = 'scallop' } = {}) {
  return once('fret' + color + kind, () => {
    const W = 256, H = 64;
    const c = canvas(W, H, (x) => {
      x.fillStyle = color;
      if (kind === 'scallop') {
        x.fillRect(0, 0, W, 30);
        for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(i * 64 + 32, 30, 32, 0, Math.PI); x.fill(); }
        x.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(i * 64 + 32, 30, 9, 0, 7); x.fill(); x.beginPath(); x.arc(i * 64, 14, 5, 0, 7); x.fill(); x.fillRect(i * 64 + 22, 6, 20, 5); }
      } else {
        x.fillRect(0, 0, W, H);
        x.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 4; i++) { const cx = i * 64 + 32; x.fillRect(cx - 4, 10, 8, 44); x.fillRect(cx - 18, 28, 36, 8); x.beginPath(); x.arc(i * 64, 32, 6, 0, 7); x.fill(); }
      }
    });
    const t = tex(c);
    return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 });
  });
}

const mats = new Map();
const solid = (color, rough = 0.85) => { const k = color + ':' + rough; if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough })); return mats.get(k); };
export function jalousie(w, h, { color = 0xe8e0cc, open = 0.6, frame = null } = {}) {
  const g = new THREE.Group(), fm = solid(frame ?? color, 0.8), sm = solid(color, 0.75), n = Math.max(4, Math.round(h / 0.11)), sh = h / n, parts = [];
  for (let i = 0; i < n; i++) { const b = new THREE.BoxGeometry(w - 0.06, sh * 1.15, 0.012); b.rotateX(open); b.translate(0, -h / 2 + sh * (i + 0.5), 0); parts.push(b); }
  g.add(new THREE.Mesh(mergeGeometries(parts), sm));
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.06, 0.06), fm); o.position.x = s * (w / 2 - 0.02); g.add(o); }
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.06), fm); o.position.y = s * (h / 2 + 0.01); g.add(o); }
  return g;
}
export function glassMat({ tint = 0x8fa6aa, opacity = 0.42 } = {}) {
  return once('glass' + tint + opacity, () => new THREE.MeshStandardMaterial({ color: tint, roughness: 0.04, metalness: 0.6, transparent: true, opacity, envMapIntensity: 1.4, depthWrite: false }));
}
export function lace({ ground = '#f4f0e4' } = {}) {
  return once('lace' + ground, () => {
    const c = canvas(128, 128, (x) => {
      x.fillStyle = ground; x.globalAlpha = 0.42; x.fillRect(0, 0, 128, 128); x.globalAlpha = 1;
      x.globalCompositeOperation = 'destination-out';
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(i * 16 + (j % 2) * 8 + 4, j * 16 + 8, 3.2, 0, 7); x.fill(); }
      x.globalCompositeOperation = 'source-over'; x.strokeStyle = ground; x.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(i * 32 + 16, 124, 14, Math.PI, 0); x.stroke(); }
    });
    return new THREE.MeshStandardMaterial({ map: tex(c), transparent: true, side: THREE.DoubleSide, roughness: 1, depthWrite: false });
  });
}
export function sway(m, { amp = 0.05, speed = 1.3, seed = 1 } = {}) {
  const p = m.geometry.attributes.position, base = Float32Array.from(p.array);
  m.geometry.computeBoundingBox();
  const top = m.geometry.boundingBox.max.y, hgt = top - m.geometry.boundingBox.min.y || 1;
  m.userData.noBatch = true;
  return (t) => {
    for (let i = 0; i < p.count; i++) {
      const y = base[i * 3 + 1], k = (top - y) / hgt, x = base[i * 3];
      p.array[i * 3 + 2] = base[i * 3 + 2] + Math.sin(t * speed + x * 3 + seed) * amp * k * k + Math.sin(t * speed * 2.3 + seed) * amp * 0.3 * k;
    }
    p.needsUpdate = true;
  };
}

/* daubTex(repeat): a wattle and daub wall, clay plastered over woven sticks (28 November 2026; it was 26 see-through blobs on a flat colour, which read
   as camouflage on the Stony Gut houses). An even clay colour with fine grit, soft level trowel marks, paler dry patches high up, a darker damp foot
   where rain splashes, and a few hairline cracks. Nothing bold: the picture repeats along a wall, so any strong mark would become a row of dots. One picture is about 2.4 m by 2.4 m. */
export function daubTex(repeat = [2, 1], { clay = [176, 150, 112], seed = 3 } = {}) {
  const key = 'daub|' + repeat + '|' + clay + '|' + seed; if (cache.has(key)) return cache.get(key);
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rand(seed * 977 + 5);
  x.fillStyle = rgb(clay); x.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) { const y = r() * S, k = (r() - 0.5) * 16; x.strokeStyle = `rgba(${k > 0 ? 255 : 60},${k > 0 ? 240 : 44},${k > 0 ? 210 : 26},${0.05 + r() * 0.06})`; x.lineWidth = 1 + r() * 3;   /* trowel marks: long, level, a little wavy; they wrap at the edges */
    const x0 = r() * S, len = 40 + r() * 120; x.beginPath(); for (let t = 0; t <= len; t += 8) { const px = (x0 + t) % S, py = y + Math.sin((x0 + t) * 0.05 + i) * 1.5; if (t === 0 || px < 8) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke(); }
  const im = x.getImageData(0, 0, S, S), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 22, y = ((i / 4) / S | 0) / S, foot = Math.max(0, (y - 0.8) / 0.2), dry = Math.max(0, (0.25 - y) / 0.25);   /* grit; the foot darker and damper; the top drier and paler */
    const k = n - foot * 34 + dry * 8; d[i] += k; d[i + 1] += k * 0.96 - foot * 2; d[i + 2] += k * 0.86 - foot * 4; }
  x.putImageData(im, 0, 0);
  x.lineWidth = 0.8; for (let i = 0; i < 7; i++) { let px = r() * S, py = r() * S * 0.8; x.strokeStyle = `rgba(74,56,38,${0.3 + r() * 0.25})`; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 5; k++) x.lineTo((px += (r() - 0.5) * 12), (py += 5 + r() * 10)); x.stroke(); }   /* hairline cracks running down */
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(repeat[0], repeat[1]); cache.set(key, t); return t;
}

/* thatch: dry grass or palm laid in courses, each course hanging over the one below it with a shaggy, uneven fringe and a shadow under it, a few
   grey weathered patches. v runs down the slope. It replaces the four games' own copies (Hutchinson, Kemp's Hill, Morant Bay, Tacky: straight
   strokes and a hard dark line every course, which read as boards from a few metres off; review, 13 December 2026). */
export function thatchTex(repeat = [3, 2], { straw = [160, 138, 88], seed = 7 } = {}) {
  const key = 'thatch|' + repeat + '|' + straw + '|' + seed; if (cache.has(key)) return cache.get(key);
  const S = 256, COURSE = 64, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rand(seed * 131 + 9);
  x.fillStyle = rgb(straw, -34); x.fillRect(0, 0, S, S);
  const strand = (px, py, len, k, a, w) => { x.strokeStyle = `rgba(${rgb(straw, k).slice(4, -1)},${a})`; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); const bend = (r() - 0.5) * 6; x.quadraticCurveTo(px + bend, py + len * 0.5, px + bend * 1.6 + (r() - 0.5) * 3, py + len); x.stroke(); };
  for (let y0 = 0; y0 < S; y0 += COURSE) {
    /* the shadow the course above throws on this one, darkest just under its fringe */
    const g = x.createLinearGradient(0, y0, 0, y0 + 22); g.addColorStop(0, 'rgba(28,20,10,0.55)'); g.addColorStop(1, 'rgba(28,20,10,0)'); x.fillStyle = g; x.fillRect(0, y0, S, 22);
    for (let i = 0; i < 520; i++) {   /* the body of the course: long strands, lighter toward its lower edge where the sun catches the ends */
      const px = r() * S, py = y0 - 6 + r() * COURSE * 0.7, len = 18 + r() * 34, k = -20 + r() * 52 + (py - y0) * 0.25;
      for (const dx of px > S - 8 ? [0, -S] : px < 8 ? [0, S] : [0]) strand(px + dx, py, len, k, 0.55 + r() * 0.35, 0.8 + r() * 1.1);
    }
  }
  for (let y0 = 0; y0 < S; y0 += COURSE) for (let i = 0; i < 260; i++) {   /* the fringe: ends hanging a little past the course line, uneven, drawn last so they lie over the next course's shadow */
    const px = r() * S, len = 6 + r() * 16, py = y0 + COURSE - 14 - r() * 6, k = 4 + r() * 40;
    for (const yy of py + len > S ? [py, py - S] : [py]) strand(px, yy, len, k, 0.7, 0.9 + r() * 0.9);
  }
  for (let i = 0; i < 9; i++) {   /* weathered grey patches and darker damp ones */
    const px = r() * S, py = r() * S, rad = 18 + r() * 40, grey = r() < 0.5, g = x.createRadialGradient(px, py, 0, px, py, rad);
    g.addColorStop(0, grey ? 'rgba(150,146,132,0.22)' : 'rgba(40,30,16,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) x.fillRect(px - rad + dx, py - rad + dy, rad * 2, rad * 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(repeat[0], repeat[1]); cache.set(key, t); return t;
}

/* a sash window in its surround, facing +z (see the list at the top). Everything of one material is merged, so a window is about five meshes. */
export function sashWindow(w = 0.9, h = 1.5, { paint = 0xe8e2d2, shutter = 0x4a5e44, mode = 'open', lift = 0, panes = [3, 2], lining = null, depth = 0.12, louvre = true, iron = 0x1c1c1e, room = true } = {}) {
  const g = new THREE.Group(), P = [], SH = [], IR = [], LN = [];
  const bx = (arr, sx, sy, sz, x, y, z, rx = 0) => { const b = new THREE.BoxGeometry(sx, sy, sz); if (rx) b.rotateX(rx); b.translate(x, y, z); arr.push(b); return b; };
  /* the surround: four linings standing out from the wall, so the window sits back in a reveal */
  const lw = 0.1;
  bx(LN, w + 2 * lw, lw, depth, 0, h / 2 + lw / 2, depth / 2); bx(LN, w + 2 * lw, lw, depth, 0, -h / 2 - lw / 2, depth / 2);
  for (const s of [-1, 1]) bx(LN, lw, h, depth, s * (w / 2 + lw / 2), 0, depth / 2);
  /* the box frame and the two sashes, set a little back from the surround's face */
  const fw = 0.06, fz = 0.035, iw = w - 2 * fw, ih = h - 2 * fw, sh = ih / 2;
  bx(P, w, fw, 0.07, 0, h / 2 - fw / 2, fz); bx(P, w, fw * 1.4, 0.09, 0, -h / 2 + fw * 0.7, fz + 0.01);   /* head, and a deeper sill */
  for (const s of [-1, 1]) bx(P, fw, h, 0.07, s * (w / 2 - fw / 2), 0, fz);
  const [nx, ny] = panes, rail = 0.045, bar = 0.018, glassG = [];
  const sash = (y0, z) => {   /* one sash: stiles, rails and glazing bars around nx by ny panes, its bottom at y0 */
    const yc = y0 + sh / 2;
    bx(P, iw, rail, 0.04, 0, y0 + rail / 2, z); bx(P, iw, rail, 0.04, 0, y0 + sh - rail / 2, z);
    for (const s of [-1, 1]) bx(P, rail, sh, 0.04, s * (iw / 2 - rail / 2), yc, z);
    for (let i = 1; i < nx; i++) bx(P, bar, sh - 2 * rail, 0.03, -iw / 2 + rail + (iw - 2 * rail) * i / nx, yc, z);
    for (let j = 1; j < ny; j++) bx(P, iw - 2 * rail, bar, 0.03, 0, y0 + rail + (sh - 2 * rail) * j / ny, z);
    const gl = new THREE.PlaneGeometry(iw - 2 * rail, sh - 2 * rail); gl.translate(0, yc, z - 0.004); glassG.push(gl);
  };
  const up = Math.max(0, Math.min(0.9, lift)) * sh;
  sash(-ih / 2 + sh, fz - 0.012);        /* the upper sash, behind */
  sash(-ih / 2 + up, fz + 0.03);         /* the lower sash, in front, raised by lift */
  /* the room behind */
  const back = new THREE.PlaneGeometry(w, h); back.translate(0, 0, 0.003);
  /* louvred shutters, each half the width, hung on the surround's face */
  if (mode) {
    const lwf = w / 2, sz = depth + 0.02, st = 0.05;
    for (const s of [-1, 1]) {
      const closed = mode === 'closed' || (mode === 'half' && s > 0);
      const cx = closed ? s * (w / 2 - lwf / 2) : s * (w / 2 + lw + lwf / 2 + 0.01), z = closed ? sz : 0.02 + 0.02;
      bx(SH, lwf, st, 0.035, cx, h / 2 - st / 2, z); bx(SH, lwf, st, 0.035, cx, -h / 2 + st / 2, z); bx(SH, lwf, st * 0.8, 0.035, cx, -h * 0.05, z);
      for (const k of [-1, 1]) bx(SH, st, h, 0.035, cx + k * (lwf / 2 - st / 2), 0, z);
      if (louvre) { const n = Math.max(5, Math.round((h - 2 * st) / 0.075)), ph = (h - 2 * st) / n; for (let i = 0; i < n; i++) bx(SH, lwf - 2 * st, ph * 1.2, 0.01, cx, -h / 2 + st + ph * (i + 0.5), z, 0.7); }
      else bx(SH, lwf - 2 * st, h - 2 * st, 0.022, cx, 0, z);
      const hx = s * (w / 2 + (closed ? 0 : lw)), dir = closed ? -s : s, ln = lwf * 0.55;
      for (const y of [h / 2 - 0.15, -h / 2 + 0.15]) bx(IR, ln, 0.035, 0.008, hx + dir * ln / 2, y, z + 0.022);   /* strap hinges */
      if (!closed) bx(IR, 0.02, 0.05, 0.08, s * (w / 2 + lw + lwf + 0.05), -h * 0.15, 0.04);   /* the holdback on the wall */
    }
  }
  const add = (arr, mat) => { if (!arr.length) return; const m = new THREE.Mesh(mergeGeometries(arr), mat); g.add(m); return m; };
  add(LN, lining || solid(0xd8d0bc, 0.9)); add(P, solid(paint, 0.6)); add(SH, solid(shutter, 0.75)); add(IR, solid(iron, 0.6));
  if (room) g.add(new THREE.Mesh(back, once('sashDark', () => new THREE.MeshBasicMaterial({ color: 0x0b0907 }))));   /* room: false for a window seen from inside, looking out (Sangster's Montreal room, 10 December 2026: the dark panel hid the snow) */
  const glass = new THREE.Mesh(mergeGeometries(glassG), glassMat({ tint: 0x6f8790, opacity: 0.55 })); glass.renderOrder = 1; g.add(glass);
  g.userData.surround = lw; g.userData.depth = depth;
  return g;
}

/* a window in a thick wall with two board shutters that swing (see the list at the top). Used by the games that had their own copy of
   shutterWindow in world.js (Hutchinson, The Pirates of Negril, The Shark Papers, Sound System, Xaymaca). */
export function shutterWindow(w = 0.8, h = 1.0, { open = 0, glazing = 'none', bars = false, wood = null, frame = null, dark = null, iron = null } = {}) {
  const g = new THREE.Group(), W_ = wood || solid(0x6e5238, 0.95), F_ = frame || solid(0x3b2a1e, 0.95), I_ = iron || solid(0x2b2d31, 0.6), D_ = dark || once('swDark', () => new THREE.MeshBasicMaterial({ color: 0x050505 }));
  const merged = (parts, mat, parent = g) => { const m = new THREE.Mesh(mergeGeometries(parts), mat); parent.add(m); return m; };
  const bx = (arr, sx, sy, sz, x, y, z) => { const b = new THREE.BoxGeometry(sx, sy, sz); b.translate(x, y, z); arr.push(b); };
  const dk = new THREE.BoxGeometry(w, h, 0.06); g.add(new THREE.Mesh(dk, D_));
  /* the frame: head and jambs standing proud of the wall, and a sill that sheds the rain */
  const FR = [];
  bx(FR, w + 0.16, 0.08, 0.09, 0, h / 2 + 0.04, 0.015); bx(FR, 0.08, h, 0.09, -w / 2 - 0.04, 0, 0.015); bx(FR, 0.08, h, 0.09, w / 2 + 0.04, 0, 0.015);
  bx(FR, w + 0.26, 0.06, 0.18, 0, -h / 2 - 0.03, 0.06);
  const GL = [], IR = [];
  if (glazing !== 'none') {   /* glass set back in the opening, behind its bars */
    const gl = new THREE.PlaneGeometry(w, h); gl.translate(0, 0, 0.035); GL.push(gl);
    if (glazing === 'casement') { bx(FR, 0.06, h, 0.05, 0, 0, 0.04); bx(FR, w, 0.05, 0.05, 0, h * 0.18, 0.04); for (let i = 1; i < 6; i++) bx(IR, w, 0.006, 0.01, 0, -h / 2 + h * i / 6, 0.042); for (let i = 1; i < 4; i++) bx(IR, 0.006, h, 0.01, -w / 2 + w * i / 4, 0, 0.042); }
    else { for (let i = 1; i < 3; i++) bx(FR, 0.02, h, 0.03, -w / 2 + w * i / 3, 0, 0.04); for (let j = 1; j < 4; j++) bx(FR, w, j === 2 ? 0.04 : 0.02, 0.03, 0, -h / 2 + h * j / 4, 0.04); }
  }
  if (bars) for (let i = 1; i < 4; i++) { const b = new THREE.CylinderGeometry(0.012, 0.012, h, 6); b.translate(-w / 2 + w * i / 4, 0, 0.06); IR.push(b); }
  for (const s of [-1, 1]) for (const y of [h / 2 - 0.15, -h / 2 + 0.15]) bx(IR, 0.03, 0.05, 0.03, s * (w / 2 + 0.06), y, 0.07);   /* the pintles the hinges turn on */
  merged(FR, F_); if (GL.length) { const gm = merged(GL, glassMat({ tint: 0x55666c, opacity: 0.6 })); gm.renderOrder = 1; } merged(IR, I_);
  /* the leaves: three boards with a gap between, two ledges behind, two long strap hinges in front */
  g.userData.leaves = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set((s * w) / 2, 0, 0.05); g.add(hinge);
    const lw = w / 2 - 0.01, cx = (-s * w) / 4, B = [], H = [], bw = lw / 3;
    for (let j = 0; j < 3; j++) bx(B, bw - 0.008, h - 0.02, 0.03, cx - lw / 2 + bw * (j + 0.5), 0, 0);
    for (const y of [h / 2 - 0.18, -h / 2 + 0.18]) { bx(B, lw - 0.03, 0.08, 0.02, cx, y, -0.024); bx(H, lw * 0.7, 0.035, 0.008, s * 0.0 + (-s) * lw * 0.35, y, 0.02); bx(H, 0.025, 0.025, 0.012, (-s) * lw * 0.68, y, 0.022); }
    merged(B, W_, hinge); merged(H, I_, hinge);
    hinge.rotation.y = s * open * 2.2; hinge.userData.side = s; g.userData.leaves.push(hinge);
  }
  g.userData.swing = (k) => { for (const l of g.userData.leaves) l.rotation.y = l.userData.side * k * 2.2; };
  return g;
}
