/* engine/cars.js: cars with real shapes, for every game (owner, 28 November 2026: "the cars look like crap.. they could look better and more accurate").
   engine/roadcars.js drew every saloon from one flat side outline pushed out to its width: slab sides, sharp edges, one car for a whole decade.
   Here each car is a NAMED model of its years. Its body is lofted: a row of cross-sections from nose to tail, each rounded at the roof, the shoulders
   and the sills, wider at the waist than at the roof (the glass leans in), narrowing in plan to a rounded nose and tail, and rising in two round arches
   over the wheels. The top line of each model (bonnet, windscreen, roof, back window, boot) is a list of points; so are its length, width, height,
   wheelbase and wheel size. Glass, pillars, door lines, bumpers, grille, lamps, handles and plates are laid on that same surface, so they follow its curves.

     car(model, { colour, seed })   model: a key of MODELS. Returns a Group facing +x on y = 0, centred; userData.size = [length, height, width],
                                     userData.model = the model's name and years (for a game's doc or credits).
     MODELS                         the table. carFor(era, seed) picks a model that was on Jamaica's (or Britain's) roads in that era.

   Sources (rule 3: a real vehicle is modelled on sources for that very thing). The sizes are the makers' published figures as commonly quoted (length,
   width, height, wheelbase, wheel size); the shapes follow the well-known side views of each model. They were drawn from memory of photographs, not
   traced from a plan in this session: docs/reviews/environment-20261128.md lists each model as "to check against photographs", and a model that is
   corrected is corrected here, for every game. No car carries a maker's badge or name; number plates are blank unless a game adds one it has a source for.
   Jamaica and Britain drive on the left: the driver sits on the right (+z).

   Cost: one painted mesh and one glass mesh a car (the two shared materials of engine/roadcars.js), about 2,600 triangles. */
import * as THREE from 'three';
import { vehicleKit } from './roadcars.js';
import { dressCar } from './carmodels.js';

const TYRE = 0x151617, DARK = 0x1c1d20, CHROME = 0xc9ccd0, STEEL = 0x8f9499, LAMP = 0xf6f0d4, AMBER = 0xe08a1a, RED = 0xb01c16, PLATE = 0xe9e6da, BLACK = 0x0e0f11;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

/* top: the top line from the nose, [metres back from the nose, height]. screen: [base, top] of the windscreen and back: [top, base] of the back window,
   metres back from the nose (where the glass goes). belt: the waist (bottom of the side glass). doors: 2 or 4. r: tyre radius. fx: front axle, metres back.
   plan: how square the car is seen from above (bigger is squarer). nose, tail: how much narrower than the middle the front and back are.
   lean: how far the side glass leans in at the roof (share of the half width). round: how soft the roof and wing shoulders are (smaller is rounder). */
export const MODELS = {
  morrisMinor: { name: 'Morris Minor 1000', years: '1956 to 1971', L: 3.76, W: 1.55, H: 1.52, wb: 2.18, fx: 0.62, r: 0.3, belt: 0.93, doors: 2, plan: 5, nose: 0.2, tail: 0.24, lean: 0.2, round: 2.4,
    top: [[0, 0.5], [0.06, 0.76], [0.28, 0.95], [0.8, 1.04], [1.2, 1.03], [1.5, 1.46], [1.95, 1.52], [2.5, 1.48], [2.95, 1.14], [3.35, 0.92], [3.68, 0.74], [3.76, 0.5]], screen: [1.2, 1.5], back: [2.52, 2.94],
    bumper: 'chrome', grille: { w: 0.62, h: 0.2, y: 0.6, bars: 6, chrome: true }, lamps: { kind: 'round', r: 0.085, y: 0.74, z: 0.56, pods: true }, tailLamps: { y: 0.72, h: 0.12, w: 0.07 }, split: false },
  austinCambridge: { name: 'Austin A60 Cambridge', years: '1961 to 1969', L: 4.43, W: 1.61, H: 1.47, wb: 2.54, fx: 0.76, r: 0.31, belt: 0.92, doors: 4, plan: 8, nose: 0.08, tail: 0.1, lean: 0.17, round: 3.6,
    top: [[0, 0.52], [0.04, 0.86], [0.5, 0.95], [1.36, 0.97], [1.7, 1.42], [2.1, 1.47], [2.95, 1.44], [3.28, 0.99], [4.0, 0.98], [4.4, 0.96], [4.43, 0.55]], screen: [1.36, 1.7], back: [2.96, 3.27],
    bumper: 'chrome', grille: { w: 0.98, h: 0.2, y: 0.66, bars: 5, chrome: true }, lamps: { kind: 'round', r: 0.09, y: 0.74, z: 0.62 }, tailLamps: { y: 0.8, h: 0.24, w: 0.07, fins: true }, strip: true },
  fordAnglia: { name: 'Ford Anglia 105E', years: '1959 to 1967', L: 3.9, W: 1.46, H: 1.42, wb: 2.3, fx: 0.62, r: 0.29, belt: 0.9, doors: 2, plan: 7, nose: 0.12, tail: 0.1, lean: 0.16, round: 3.4,
    top: [[0, 0.5], [0.05, 0.74], [0.3, 0.88], [1.16, 0.95], [1.62, 1.37], [1.95, 1.42], [2.7, 1.41], [2.74, 0.97], [3.5, 0.95], [3.86, 0.92], [3.9, 0.52]], screen: [1.16, 1.62], back: [2.71, 2.74], reverseRake: 0.17,
    bumper: 'chrome', grille: { w: 0.8, h: 0.13, y: 0.62, bars: 3, chrome: true }, lamps: { kind: 'round', r: 0.085, y: 0.78, z: 0.57, hooded: true }, tailLamps: { y: 0.78, h: 0.16, w: 0.07, fins: true } },
  vwBeetle: { name: 'Volkswagen Beetle 1200', years: '1960 to 1970', L: 4.07, W: 1.54, H: 1.5, wb: 2.4, fx: 0.66, r: 0.31, belt: 0.95, doors: 2, plan: 4, nose: 0.3, tail: 0.3, lean: 0.24, round: 2.2,
    top: [[0, 0.46], [0.1, 0.72], [0.5, 0.92], [1.0, 1.0], [1.28, 1.02], [1.62, 1.42], [2.1, 1.5], [2.6, 1.44], [3.1, 1.16], [3.6, 0.86], [3.95, 0.62], [4.07, 0.44]], screen: [1.3, 1.6], back: [2.7, 3.02],
    bumper: 'chrome', grille: null, lamps: { kind: 'round', r: 0.09, y: 0.76, z: 0.58, pods: true }, tailLamps: { y: 0.66, h: 0.12, w: 0.07 }, rearEngine: true },
  mini: { name: 'Austin and Morris Mini', years: '1959 to 1967', L: 3.05, W: 1.41, H: 1.35, wb: 2.04, fx: 0.5, r: 0.25, belt: 0.85, doors: 2, plan: 9, nose: 0.06, tail: 0.05, lean: 0.14, round: 4,
    top: [[0, 0.46], [0.04, 0.74], [0.3, 0.82], [0.86, 0.86], [1.2, 1.3], [1.5, 1.35], [2.6, 1.33], [2.82, 0.92], [3.0, 0.86], [3.05, 0.5]], screen: [0.88, 1.18], back: [2.62, 2.8],
    bumper: 'chrome', grille: { w: 0.7, h: 0.17, y: 0.6, bars: 5, chrome: true, oval: true }, lamps: { kind: 'round', r: 0.085, y: 0.68, z: 0.52 }, tailLamps: { y: 0.66, h: 0.16, w: 0.06 }, seams: true },
  lada: { name: 'Lada 1200 (VAZ-2101)', years: '1970 to 1988', L: 4.07, W: 1.61, H: 1.44, wb: 2.42, fx: 0.7, r: 0.3, belt: 0.9, doors: 4, plan: 12, nose: 0.04, tail: 0.04, lean: 0.15, round: 5,
    top: [[0, 0.52], [0.03, 0.86], [0.6, 0.9], [1.24, 0.92], [1.62, 1.38], [1.9, 1.44], [2.86, 1.43], [3.2, 0.95], [3.6, 0.93], [4.04, 0.9], [4.07, 0.55]], screen: [1.26, 1.6], back: [2.9, 3.18],
    bumper: 'chrome', grille: { w: 1.2, h: 0.17, y: 0.66, bars: 5, chrome: true, lampsIn: true }, lamps: { kind: 'round', r: 0.085, y: 0.67, z: 0.58 }, tailLamps: { y: 0.72, h: 0.1, w: 0.26, wide: true } },
  corolla1980: { name: 'Toyota Corolla (E70)', years: '1979 to 1983', L: 4.05, W: 1.61, H: 1.385, wb: 2.4, fx: 0.72, r: 0.29, belt: 0.88, doors: 4, plan: 13, nose: 0.05, tail: 0.04, lean: 0.17, round: 5.5,
    top: [[0, 0.5], [0.03, 0.8], [0.7, 0.86], [1.26, 0.9], [1.68, 1.33], [1.96, 1.385], [2.86, 1.37], [3.22, 0.94], [3.62, 0.92], [4.02, 0.9], [4.05, 0.55]], screen: [1.28, 1.66], back: [2.9, 3.2],
    bumper: 'black', grille: { w: 1.24, h: 0.14, y: 0.64, bars: 3, lampsIn: true }, lamps: { kind: 'rect', w: 0.26, h: 0.13, y: 0.65, z: 0.6 }, tailLamps: { y: 0.72, h: 0.12, w: 0.34, wide: true } },
  corolla2010: { name: 'Toyota Corolla (E140)', years: '2006 to 2013', L: 4.54, W: 1.76, H: 1.47, wb: 2.6, fx: 0.94, r: 0.31, belt: 0.98, doors: 4, plan: 7, nose: 0.14, tail: 0.1, lean: 0.2, round: 3.2,
    top: [[0, 0.5], [0.06, 0.72], [0.5, 0.86], [1.1, 0.95], [1.3, 0.99], [2.05, 1.43], [2.5, 1.47], [3.2, 1.4], [3.85, 1.08], [4.3, 1.06], [4.5, 0.98], [4.54, 0.6]], screen: [1.34, 2.02], back: [3.24, 3.82],
    bumper: 'body', grille: { w: 0.9, h: 0.1, y: 0.66, bars: 2, low: true }, lamps: { kind: 'swept', w: 0.44, h: 0.13, y: 0.72, z: 0.62 }, tailLamps: { y: 0.9, h: 0.16, w: 0.34, wide: true, corner: true } },
  probox: { name: 'Toyota Probox', years: '2002 to 2014', L: 4.2, W: 1.69, H: 1.5, wb: 2.55, fx: 0.86, r: 0.3, belt: 0.98, doors: 4, plan: 10, nose: 0.1, tail: 0.03, lean: 0.14, round: 4.5, estate: true,
    top: [[0, 0.5], [0.05, 0.74], [0.5, 0.88], [1.14, 0.98], [1.8, 1.44], [2.2, 1.5], [3.98, 1.48], [4.16, 1.0], [4.2, 0.6]], screen: [1.16, 1.78], back: [4.0, 4.15],
    bumper: 'black', grille: { w: 0.9, h: 0.1, y: 0.68, bars: 2, low: true }, lamps: { kind: 'rect', w: 0.34, h: 0.15, y: 0.74, z: 0.62 }, tailLamps: { y: 0.92, h: 0.34, w: 0.1, wide: false, corner: true } },
};
MODELS.hiace = { ...MODELS.probox, name: 'Toyota Hiace (H200) minibus', years: '2004 to 2019', L: 4.84, W: 1.7, H: 1.98, wb: 2.57, fx: 0.9, belt: 1.1, top: [[0, 0.6], [0.05, 0.9], [0.3, 1.1], [0.95, 1.9], [1.3, 1.98], [4.7, 1.96], [4.82, 1.1], [4.84, 0.6]], screen: [0.32, 0.93], back: [4.72, 4.8] };
MODELS.hiaceVan = { ...MODELS.hiace, name: 'Toyota Hiace (H200) van', L: 4.7 };
/* real British saloons (engine/carmodels.js REAL): the Austin and Morris 1100, the family car of the 1960s and early 1970s, and the Rover 60 to 110 (P4) of the 1950s and 1960s */
MODELS.austin1100 = { ...MODELS.austinCambridge, name: 'Austin and Morris 1100', years: '1962 to 1971', L: 3.55, W: 1.5, H: 1.35, wb: 2.37, fx: 0.62, r: 0.28, doors: 4,
  top: [[0, 0.5], [0.05, 0.82], [0.5, 0.9], [1.1, 0.92], [1.45, 1.3], [1.8, 1.35], [2.6, 1.32], [3.0, 1.0], [3.5, 0.95], [3.55, 0.55]], screen: [1.1, 1.45], back: [2.62, 3.0] };
/* a Morris Oxford III shape (1956 to 1959), modelled from the Hindustan Ambassador, which is that car with its own grille: a BMC family saloon of the Cambridge's kind */
MODELS.morrisOxford = { ...MODELS.austinCambridge, name: 'Morris Oxford III', years: '1956 to 1959', L: 4.3, W: 1.62, H: 1.55, wb: 2.5, r: 0.31, doors: 4 };
MODELS.roverP4 = { ...MODELS.austinCambridge, name: 'Rover P4 (60 to 110)', years: '1954 to 1964', L: 4.7, W: 1.68, H: 1.55, wb: 2.78, fx: 0.85, r: 0.33, doors: 4,
  top: [[0, 0.55], [0.06, 0.9], [0.7, 1.0], [1.45, 1.02], [1.9, 1.5], [2.3, 1.55], [3.3, 1.5], [3.85, 1.12], [4.6, 1.08], [4.7, 0.6]], screen: [1.45, 1.9], back: [3.3, 3.85] };
/* the big American saloons that crossed to Jamaica in the 1950s and were still on Kingston's streets long after (the two-tone cars in the 1957 Kingston photograph,
   docs/games/mr-brown.md). Real models (engine/carmodels.js REAL); the shapes below are only the stand-in drawn while a model loads. */
MODELS.buick1950 = { name: 'American saloon of 1950 (a Buick of its years)', years: '1949 to 1952', L: 5.3, W: 1.95, H: 1.6, wb: 3.1, fx: 0.95, r: 0.35, belt: 0.95, doors: 4, plan: 6, nose: 0.1, tail: 0.1, lean: 0.15, round: 3,
  top: [[0, 0.58], [0.06, 0.92], [0.7, 1.04], [1.5, 1.08], [1.95, 1.5], [2.5, 1.6], [3.7, 1.55], [4.3, 1.22], [5.0, 1.1], [5.3, 0.62]], screen: [1.5, 1.95], back: [3.75, 4.3],
  bumper: 'chrome', grille: { w: 1.2, h: 0.24, y: 0.66, bars: 8, chrome: true }, lamps: { kind: 'round', r: 0.1, y: 0.8, z: 0.7 }, tailLamps: { y: 0.84, h: 0.22, w: 0.08 } };
MODELS.packard1956 = { ...MODELS.buick1950, name: 'American saloon of 1956 (a Packard of its years)', years: '1955 to 1956', L: 5.4, W: 1.98, H: 1.5, wb: 3.15, belt: 0.92,
  top: [[0, 0.6], [0.06, 0.95], [0.8, 1.02], [1.6, 1.04], [2.05, 1.4], [2.6, 1.5], [3.7, 1.46], [4.25, 1.15], [5.2, 1.1], [5.4, 0.64]], screen: [1.6, 2.05], back: [3.75, 4.25] };
/* the cars a street of that time would show (Jamaica took British cars into the 1970s, then Japanese ones and the Lada) */
const BY_ERA = { '1950s': ['morrisMinor', 'roverP4', 'buick1950', 'packard1956'], '1960s': ['morrisMinor', 'austin1100', 'roverP4', 'morrisOxford', 'fordAnglia', 'vwBeetle', 'mini', 'buick1950', 'packard1956'], '1970s': ['lada', 'austin1100', 'morrisOxford', 'vwBeetle', 'mini', 'packard1956'], '1980s': ['corolla1980', 'lada'], modern: ['corolla2010'] };   /* the Probox has no real model yet and its code-built shape read as a van (owner: "these vehicles in tivoli are off") */
export function carFor(era = '1970s', seed = 0) { const list = BY_ERA[era] || BY_ERA['1970s']; return list[Math.abs(Math.round(seed)) % list.length]; }

/* the top line as a smooth function of x (metres back from the nose): straight between the points, with the corners eased */
function topLine(M) {
  const P = M.top, N = 160, raw = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) { const x = i / N * M.L; let k = 0; while (k < P.length - 2 && x > P[k + 1][0]) k++; const a = P[k], b = P[k + 1]; raw[i] = lerp(a[1], b[1], clamp((x - a[0]) / ((b[0] - a[0]) || 1), 0, 1)); }
  const pass = (src) => { const out = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const a = src[Math.max(0, i - 1)], c = src[Math.min(N, i + 1)]; out[i] = i < 2 || i > N - 2 ? src[i] : (a + 2 * src[i] + c) / 4; } return out; };
  let s = raw; for (let k = 0; k < (M.round < 3 ? 5 : 2); k++) s = pass(s);
  return (x) => { const f = clamp(x / M.L, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)); return lerp(s[i], s[i + 1], f - i); };
}

export function car(model = 'morrisMinor', o = {}) {
  for (const [k, v] of Object.entries(MODELS)) v.key = k;
  const M = typeof model === 'string' ? (MODELS[model] || MODELS.morrisMinor) : model, K = vehicleKit(), c = o.colour !== undefined ? o.colour : 0x8a2a2a;
  const { L, W, H, r } = M, F = L / 2, top = topLine(M), xf = M.fx, xr = M.fx + M.wb, R = r + 0.055, clear = 0.19;
  const trim = M.bumper === 'chrome' ? CHROME : DARK;
  /* all in "metres back from the nose" (u); the car faces +x, so x = F - u */
  const plan = (u) => { const t = Math.abs(u / F - 1), k = Math.pow(Math.max(0, 1 - Math.pow(t, M.plan)), 1 / M.plan), taper = u < F ? M.nose * Math.pow(1 - u / F, 1.6) : M.tail * Math.pow(u / F - 1, 1.6); return (W / 2) * k * (1 - taper); };
  const sill = (u) => { let y = clear; for (const a of [xf, xr]) { const d = Math.abs(u - a); if (d < R) y = Math.max(y, r + Math.sqrt(R * R - d * d)); } const e = Math.min(u, L - u); return Math.max(y, clear + 0.07 * (1 - sm(e / 0.22))); };   /* the nose and tail tuck up under the bumpers */
  const beltAt = (u) => Math.min(M.belt, top(u) - 0.1);
  /* half the width of the body at height y, at station u: straight (a little barrelled) up to the belt, then leaning in and rounding over to the roof */
  const half = (u, y) => {
    const w = plan(u), yb = sill(u), yt = top(u), b = beltAt(u); if (y <= yb) return w * 0.9;
    if (y <= b) { const s = (y - yb) / ((b - yb) || 1), low = Math.min(1, (y - yb) / 0.09); return w * (0.9 + 0.1 * Math.sin(low * Math.PI / 2)) * (1 + 0.018 * Math.sin(s * Math.PI)); }
    const v = clamp((y - b) / ((yt - b) || 1), 0, 1), tall = clamp((yt - b) / (H - M.belt), 0, 1); return w * (1 - M.lean * tall * v) * Math.pow(Math.max(0, 1 - Math.pow(v, M.round)), 1 / M.round);
  };
  /* the stations: even steps, plus points round each wheel arch so the arches are round, plus the ends of the glass */
  const us = new Set(); for (let i = 0; i <= 44; i++) us.add(+(i / 44 * L).toFixed(4));
  for (const a of [xf, xr]) for (let k = 0; k <= 8; k++) us.add(+(a + R * Math.cos(k / 8 * Math.PI)).toFixed(4));
  const a1 = M.screen[1], b1 = M.back[0], gy0 = M.belt + 0.035;
  const pillars = M.estate ? [lerp(a1, b1, 0.3), lerp(a1, b1, 0.6)] : M.doors === 4 ? [lerp(a1, b1, 0.5)] : [lerp(a1, b1, 0.56)];
  const spans = [], edges = [a1 + 0.02, ...pillars, b1 - 0.02]; for (let i = 0; i < edges.length - 1; i++) spans.push([edges[i] + (i ? 0.035 : 0), edges[i + 1] - (i < edges.length - 2 ? 0.035 : 0)]);
  const scr = [M.screen[0] + 0.07, M.screen[1] - 0.07], bck = [M.back[0] + 0.08, M.back[1] - 0.09];
  for (const u of [0.012, 0.04, L - 0.04, L - 0.012, ...M.screen, ...M.back, ...scr, ...bck, ...spans.flat()]) us.add(+u.toFixed(4));
  for (const [p, q] of [scr, bck, ...spans]) for (let k = 1; k < 3; k++) us.add(+lerp(p, q, k / 3).toFixed(4));
  for (const u of [scr[0] + (scr[1] - scr[0]) * 0.34, a1 + 0.02, b1 - 0.02, bck[0] + (bck[1] - bck[0]) * 0.6]) us.add(+u.toFixed(4));
  const U = [...us].filter((u) => u >= 0 && u <= L).sort((a, b) => a - b);
  /* each ring: bottom middle, out to the sill, up the side to the belt, over the shoulder to the top middle; then mirrored */
  const VS = [0.12, 0.26, 0.42, 0.58, 0.72, 0.84, 0.93, 0.98, 1], LS = [0, 0.045, 0.09, 0.3, 0.62, 1];
  const ringOf = (u) => { const yb = sill(u), yt = top(u), b = beltAt(u), pts = [[0, yb], [plan(u) * 0.62, yb]]; for (const s of LS) { const y = lerp(yb, b, s); pts.push([half(u, y), y]); } for (const v of VS) { const y = lerp(b, yt, v); pts.push([v === 1 ? 0 : half(u, y), y]); } return pts; };
  const NH = 2 + LS.length + VS.length, NR = NH * 2 - 2, pos = [], idx = [];
  for (const u of U) { const h = ringOf(u); for (let k = 0; k < NH; k++) pos.push(F - u, h[k][1], h[k][0]); for (let k = NH - 2; k >= 1; k--) pos.push(F - u, h[k][1], -h[k][0]); }
  for (let i = 0; i < U.length - 1; i++) for (let k = 0; k < NR; k++) { const a = i * NR + k, b = i * NR + (k + 1) % NR, a2 = a + NR, b2 = b + NR; idx.push(a, b, a2, b, b2, a2); }
  { const a = pos.length / 3; pos.push(F, lerp(sill(0), top(0), 0.5), 0); for (let k = 0; k < NR; k++) idx.push(a, (k + 1) % NR, k); const b = a + 1, o2 = (U.length - 1) * NR; pos.push(-F, lerp(sill(L), top(L), 0.5), 0); for (let k = 0; k < NR; k++) idx.push(b, o2 + k, o2 + (k + 1) % NR); }   /* close the nose and the tail */
  const body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); body.setIndex(idx); body.computeVertexNormals();
  /* paint: the body colour, darker underneath and inside the arches */
  { const p = body.attributes.position, col = new Float32Array(p.count * 3), C = new THREE.Color(c), D = new THREE.Color(0x101113); for (let i = 0; i < p.count; i++) { const u = F - p.getX(i), y = p.getY(i), under = y <= sill(u) + 0.004 && Math.abs(p.getZ(i)) < plan(u) * 0.86 ? 1 : 0, k = under ? D : C; col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; } body.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  K.add(body.toNonIndexed ? keepNormals(body) : body);

  /* a point on the body's side at station u and height y, pushed out by `out` */
  const S = (u, y, side, out = 0.006) => [F - u, y, side * (half(u, y) + out)];
  /* ---- glass: laid on the body's own points (the same stations and the same steps round each ring), lifted 5 mm, so it follows every curve ---- */
  const jOf = (v) => 2 + LS.length + VS.indexOf(v), EPS = 1e-4;
  const lift = (p, u) => { const ym = lerp(sill(u), top(u), 0.55), dz = p[0], dy = p[1] - ym, l = Math.hypot(dz, dy) || 1; return [p[0] + dz / l * 0.005, p[1] + dy / l * 0.005]; };
  const patch = (u0, u1, vLo, vHi, sides) => { for (let i = 0; i < U.length - 1; i++) { if (U[i] < u0 - EPS || U[i + 1] > u1 + EPS) continue; const A = ringOf(U[i]).map((p) => lift(p, U[i])), B = ringOf(U[i + 1]).map((p) => lift(p, U[i + 1])), xa = F - U[i], xb = F - U[i + 1];
    for (let j = jOf(vLo); j < jOf(vHi); j++) for (const sd of sides) K.pane([xa, A[j][1], sd * A[j][0]], [xa, A[j + 1][1], sd * A[j + 1][0]], [xb, B[j + 1][1], sd * B[j + 1][0]], [xb, B[j][1], sd * B[j][0]]); } };
  for (const [u0, u1] of spans) patch(u0, u1, 0.12, 0.72, [1, -1]);   /* the side windows, under the roof, between the pillars */
  /* the front corner of the door glass runs forward under the screen pillar, and the back corner under the rear pillar, as on the real cars (checked
     against photographs, 28 November 2026: the first version stopped the side glass at the roof and wrapped the windscreen right round the pillars) */
  patch(scr[0] + (scr[1] - scr[0]) * 0.34, a1 + 0.02, 0.12, 0.42, [1, -1]);
  if (M.back[1] - M.back[0] > 0.2) patch(b1 - 0.02, bck[0] + (bck[1] - bck[0]) * 0.6, 0.12, 0.42, [1, -1]);
  patch(scr[0], scr[1], 0.72, 1, [1, -1]);   /* the windscreen: the middle of the body's top where it slopes up to the roof, between the two pillars, under a header rail */
  if (M.back[1] - M.back[0] > 0.2) patch(bck[0], bck[1], 0.72, 1, [1, -1]);
  else if (M.reverseRake) { const ub = M.back[0], yr = top(ub - 0.05), zr = half(ub - 0.05, yr - 0.12), ext = M.reverseRake, zb = half(M.back[1] + 0.03, M.belt + 0.05);   /* the Ford Anglia 105E: the roof runs on over a back window that leans backward at the top */
    K.box(ext + 0.04, 0.035, zr * 2, F - ub - ext / 2 + 0.02, yr - 0.03, 0, c); for (const sd of [1, -1]) K.pane([F - ub - ext, yr - 0.045, sd * zr], [F - ub - ext, yr - 0.045, sd * (zr - 0.05)], [F - M.back[1] - 0.02, M.belt + 0.03, sd * (zb - 0.05)], [F - M.back[1] - 0.02, M.belt + 0.03, sd * zb], c);
    for (let k = 0; k < 4; k++) { const a = lerp(-1, 1, k / 4), b = lerp(-1, 1, (k + 1) / 4), zt = (zr - 0.06), zl = (zb - 0.06); K.pane([F - ub - ext + 0.01, yr - 0.06, b * zt], [F - ub - ext + 0.01, yr - 0.06, a * zt], [F - M.back[1] - 0.03, M.belt + 0.05, a * zl], [F - M.back[1] - 0.03, M.belt + 0.05, b * zl]); } }
  else for (let k = 0; k < 4; k++) { const zw = half(M.back[1] + 0.02, M.belt + 0.2) * 0.8, z0 = lerp(-1, 1, k / 4) * zw, z1 = lerp(-1, 1, (k + 1) / 4) * zw, ux = F - M.back[1] - 0.014, y0 = M.belt + 0.07, y1 = top(M.back[0]) - 0.1; K.pane([ux, y0, z1], [ux, y0, z0], [ux + 0.02, y1, z0 * 0.92], [ux + 0.02, y1, z1 * 0.92]); }   /* an upright back window (Anglia, Mini, estate) */
  const strip = (u0, u1, yLo, yHi, side, hex, out = 0.007, n = 5) => {   /* a band on the side between two stations, its top and bottom edges given as functions of u */
    for (let i = 0; i < n; i++) { const ua = lerp(u0, u1, i / n), ub = lerp(u0, u1, (i + 1) / n), A = S(ua, yLo(ua), side, out), B = S(ub, yLo(ub), side, out), C2 = S(ub, yHi(ub), side, out), D2 = S(ua, yHi(ua), side, out); if (side > 0) K.pane(B, A, D2, C2, hex); else K.pane(A, B, C2, D2, hex); } };
  /* ---- door lines, handles, sill, a waist strip ---- */
  const doorXs = M.doors === 4 ? [M.screen[0] + 0.02, pillars[0], M.estate ? pillars[1] : Math.min(xr - R - 0.03, M.back[1] - 0.2)] : [M.screen[0] + 0.02, pillars[0]];
  for (const side of [1, -1]) {
    for (const u of doorXs) { const y0 = Math.max(sill(u) + 0.03, 0.28), y1 = beltAt(u) - 0.005; const p = S(u, (y0 + y1) / 2, side, 0.002); K.box(0.012, y1 - y0, 0.008, p[0], p[1], p[2], BLACK); }
    for (let i = 0; i < doorXs.length - 1; i++) { const u = doorXs[i + 1] - 0.16, p = S(u, M.belt - 0.09, side, 0.012); K.box(0.11, 0.022, 0.022, p[0], p[1], p[2], M.bumper === 'body' ? c : M.bumper === 'black' ? DARK : CHROME); }
    if (M.strip) strip(0.35, L - 0.3, () => M.belt - 0.2, () => M.belt - 0.178, side, CHROME, 0.006, 10);
    if (M.bumper === 'black') strip(xf + R + 0.03, xr - R - 0.03, () => 0.46, () => 0.5, side, DARK, 0.007, 4);
    for (const a of [xf, xr]) K.wheel(r, 0.16, F - a, side * (plan(a) * 0.99 - 0.09), side, M.bumper === 'chrome' ? 0xd8d4c6 : 0xa9adb2, M.bumper === 'chrome' ? CHROME : 0x8d9196);
    /* a door mirror on the driver's side always, both sides on later cars */
    if (side > 0 || M.bumper !== 'chrome') { const p = S(M.screen[0] + 0.12, M.belt + 0.06, side, 0.05); K.box(0.05, 0.07, 0.09, p[0], p[1], p[2], M.bumper === 'body' ? c : trim); }
  }
  /* ---- bumpers ---- */
  const bumper = (front) => { const u = front ? 0 : L, x = front ? F : -F, s = front ? 1 : -1, y = front ? 0.4 : 0.42, w = plan(front ? 0.12 : L - 0.12) * 2 + 0.06;
    if (M.bumper === 'chrome') { K.box(0.05, 0.085, w * 0.86, x + s * 0.045, y, 0, CHROME); for (const z of [1, -1]) { K.cylY(0.043, 0.085, x + s * 0.02, y, z * w * 0.43, CHROME, 8); K.box(0.16, 0.085, 0.035, x - s * 0.06, y, z * (w * 0.43 + 0.022), CHROME); K.box(0.045, 0.16, 0.05, x + s * 0.075, y + 0.02, z * w * 0.22, CHROME); } }
    else if (M.bumper === 'black') { K.box(0.09, 0.13, w * 0.94, x + s * 0.03, y + 0.02, 0, DARK); for (const z of [1, -1]) K.box(0.24, 0.13, 0.04, x - s * 0.09, y + 0.02, z * (w * 0.47 + 0.01), DARK); }
    else { K.box(0.03, 0.1, w * 0.55, x + s * 0.004, 0.36, 0, DARK); }   /* a painted bumper is part of the body: only the dark intake shows */
    void u; };
  bumper(true); bumper(false);
  /* ---- the nose: grille and lamps ---- */
  const noseX = (z, y) => { let u = 0; while (u < 0.6 && half(u, y) < Math.abs(z) + 0.02) u += 0.01; return F - u; };   /* how far forward the body reaches at that width and height */
  if (M.grille) { const g = M.grille, x = noseX(g.w * 0.3, g.y) + 0.008; K.box(0.02, g.h, g.w, x, g.y, 0, BLACK); for (let i = 0; i < g.bars; i++) K.box(0.026, 0.012, g.w * (g.oval ? 0.9 : 1), x + 0.004, g.y - g.h / 2 + (i + 0.5) * g.h / g.bars, 0, g.chrome ? CHROME : 0x3a3d40);
    if (g.chrome) { K.box(0.026, 0.014, g.w + 0.02, x + 0.004, g.y + g.h / 2, 0, CHROME); K.box(0.026, 0.014, g.w + 0.02, x + 0.004, g.y - g.h / 2, 0, CHROME); } }
  for (const z of [1, -1]) { const lp = M.lamps, zz = z * lp.z, x = noseX(lp.z + (lp.kind === 'round' ? lp.r * 0.5 : 0), lp.y);
    if (lp.kind === 'round') { K.cylX(lp.r, 0.05, x + 0.012, lp.y, zz, LAMP, 14); K.cylX(lp.r + 0.016, 0.04, x + 0.002, lp.y, zz, CHROME, 14); if (lp.pods) K.cylX(lp.r + 0.03, 0.3, x - 0.15, lp.y, zz, c, 14, lp.r + 0.07); if (lp.hooded) K.box(0.1, 0.02, lp.r * 2.3, x + 0.02, lp.y + lp.r + 0.012, zz, c);
      K.box(0.02, 0.045, 0.09, noseX(lp.z, lp.y - 0.17) + 0.008, lp.y - 0.17, zz, AMBER); }
    else if (lp.kind === 'rect') { K.box(0.03, lp.h, lp.w, x + 0.012, lp.y, zz, LAMP); K.box(0.03, lp.h, 0.07, x + 0.008, lp.y, z * (lp.z + lp.w / 2 + 0.035), AMBER); }
    else { const xs = noseX(lp.z + lp.w * 0.3, lp.y); K.box(0.04, lp.h, lp.w * 0.62, xs + 0.004, lp.y, z * (lp.z - lp.w * 0.12), LAMP, 0, -z * 0.3); K.box(0.04, lp.h * 0.8, lp.w * 0.34, xs - 0.06, lp.y + 0.01, z * (lp.z + lp.w * 0.3), AMBER, 0, -z * 0.75); }   /* swept back round the corner */
    /* the tail */
    const t = M.tailLamps, tz = z * (plan(L - 0.1) - (t.wide ? t.w / 2 + 0.05 : 0.07)), tx = -F + (L - (() => { let u = L; while (u > L - 0.6 && half(u, t.y) < Math.abs(tz) + 0.02) u -= 0.01; return u; })()) - 0.01;
    K.box(0.03, t.h, t.w, tx, t.y, tz, RED); if (t.wide) K.box(0.03, t.h, t.w * 0.3, tx - 0.001, t.y, tz - z * t.w * 0.36, AMBER);
  }
  K.box(0.014, 0.1, 0.32, noseX(0.16, 0.42) + (M.bumper === 'chrome' ? 0.075 : 0.012), M.bumper === 'chrome' ? 0.34 : 0.44, 0, PLATE);
  K.box(0.014, 0.1, 0.32, -F - (M.bumper === 'chrome' ? 0.074 : 0.01), M.bumper === 'body' ? 0.62 : 0.5, 0, PLATE);
  if (M.seams) for (const z of [1, -1]) strip(0.1, L - 0.1, (u) => top(u) - 0.1, (u) => top(u) - 0.085, z, c, 0.014, 10);   /* the Mini's outside roof gutter */
  for (const z of [0.3, -0.22]) { const u = scr[0] + 0.02, sl = Math.atan2(top(u + 0.16) - top(u), 0.16); K.box(0.26, 0.01, 0.014, F - u - 0.1 * Math.cos(sl), top(u) + 0.1 * Math.sin(sl) + 0.016, z, BLACK, sl); }   /* wipers, lying on the glass */
  K.cylX(0.02, 0.14, -F + 0.02, 0.24, -plan(L - 0.3) + 0.28, STEEL, 8);
  const g = K.done(L, H, W); g.userData.model = M.name + ', ' + M.years; g.name = 'car'; return dressCar(g, typeof model === 'string' ? model : M.key, c);   /* a real model of this car takes the place of this shape when it arrives (engine/carmodels.js) */
}
/* the kit takes flat-shaded copies; the lofted body keeps its smooth normals */
function keepNormals(geo) { const n = geo.toNonIndexed(); return n; }
