/* engine/surfaces.js: real surface pictures on the big plain surfaces of every game (owner, 24 November 2026: "Real surface pictures. Wood, brick and stone").
   engine/batch.js calls dressSurfaces(place) as each place is batched, before anything is merged, so no game sets anything up.
     dressSurfaces(root)   large plain walls, building blocks, floors and ceilings get Port Royal's pictures (engine/building-tex.js: brick, plaster, cut
                           stone, wooden boards), each with its normal map, laid in metres so every wall shows bricks of one size
   What is a big surface: a slab at least 1.4 m across (a floor or ceiling 3 to 35 cm thick, a wall at least 1.6 m high and under 70 cm thick) or a block at
   least 1.8 m every way (a house). What it is made of comes from its colour, as the game chose it: red brown is brick, grey is stone, pale is plaster
   (limewash), brown is wooden boards, any other strong colour on a wall is a painted render. A floor is only boards or stone. The picture is tinted so the
   surface keeps the game's own colour on average; the picture adds the courses, joints, grain and wear.
   Left alone: doors, windows, shutters, gates and signs (by name), anything small, see-through, glowing, metal, already pictured or vertex-coloured (terrain, merged scenery), people, a flat sheet with no
   thickness (the ground, a road, a painted sign), and anything marked userData.noSurface (or a material marked userData.noSurface or noGrain).
   ?nosurf to compare. */
import * as THREE from 'three';
import { buildingMat, procMaps, procMean, kitMat } from './building-tex.js';
import { leafable } from './flora.js';
import { isPhone } from './perf.js';
import { lookHaze, lookKey } from './look.js';

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
/* each picture's mean colour (sRGB, measured from shared/textures/tex_1700.js) and how many metres one repeat covers */
const MEAN = { brick: [172, 99, 67], plaster: [209, 198, 173], stone: [171, 165, 149], wood: [105, 89, 73], render: [228, 228, 221], stucco: [224, 224, 217] };
const TILE = { brick: 1.6, plaster: 2.4, stone: 1.4, wood: 1.0, render: 2.4, stucco: 2.4 };
/* how strongly each picture shows: the plaster picture is a weathered, stained limewash, too blotchy at full strength for a kept room (Rose Hall's great hall) */
const SHOW = { brick: 0.7, plaster: 0.25, stone: 0.45, wood: 0.6, render: 0.85, stucco: 0.85 };      /* softer again (owner, 24 November 2026: "the walls can soften a bit more") */
/* a roof face (facing up, on a wall, house block or ceiling slab) shows its picture only faintly, almost the plain colour it had, so walls and roof never
   match (owner: "soften the roofs to almost look solid like the original"). It is marked by lifting its texture coordinates by ROOF, which survives merging. */
const ROOF = 4096, ROOF_SHOW = 0.08;   /* far above any place's own coordinates (a few hundred metres at most) */
const toLin = (c) => Math.pow(c / 255, 2.2);
export const SURF = { calls: 0, dressed: 0, skip: {}, kinds: {}, sample: [] };
if (typeof window !== 'undefined') window.__SURF = SURF;   /* for a check: how many surfaces were dressed, and why others were not */
const MATS = new Map(), _hsl = {}, _b = new THREE.Box3(), _s = new THREE.Vector3();

function plain(m) {
  return m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) && !m.map && !m.vertexColors && !m.transparent && m.opacity >= 1 &&
    !(m.userData && (m.userData.noSurface || m.userData.noGrain)) && !(m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.05) && !((m.metalness || 0) > 0.5) && m.side !== THREE.BackSide;
}
function kindOf(m, shape, thick = 1) {
  m.color.getHSL(_hsl, THREE.SRGBColorSpace); const { h, s, l } = _hsl;
  let k = null;
  if (l >= 0.66 && s < 0.45) k = 'plaster';
  else if (s < 0.16 && l > 0.2) k = 'stone';
  else if ((h < 0.055 || h > 0.96) && s > 0.28 && l > 0.15 && l < 0.6) k = 'brick';
  else if (h >= 0.04 && h < 0.15 && s > 0.18 && l > 0.08 && l < 0.58) k = 'wood';
  else if (s > 0.22 && l >= 0.28 && shape !== 'floor' && !(h > 0.18 && h < 0.5)) k = 'plaster';   /* a painted wall: a painted render (boards were wrong on Selassie's 1966 airport); never a green, hedges and crowns */
  if (shape === 'floor') k = k === 'stone' || (k === 'wood' && thick <= 0.13) ? k : null;   /* a floor is boards (thin: a thicker brown slab is a packed-earth yard, as at Stony Gut) or stone */
  if (shape === 'ceiling') k = k === 'plaster' || k === 'wood' ? k : null;   /* a ceiling: plaster or boards; a grey slab high up is a roof, left alone */
  return k;
}
function matFor(kind, m) {
  const key = kind + ':' + m.color.getHexString() + ':' + m.side + ':' + (m.polygonOffset ? m.polygonOffsetUnits : '');
  let out = MATS.get(key);
  if (!out) {
    const mean = MEAN[kind], c = new THREE.Color(), lin = [m.color.r, m.color.g, m.color.b];   /* the game's colour, in linear */
    c.setRGB(...lin.map((v, i) => Math.min(3, v / toLin(mean[i]))), THREE.LinearSRGBColorSpace);
    out = buildingMat(kind, { tint: c, side: m.side });
    out.name = (m.name || kind) + '_surface';
    if (m.polygonOffset) Object.assign(out, { polygonOffset: true, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
    out.userData = { ...m.userData, surface: kind };
    const meanL = new THREE.Vector3(...MEAN[kind].map(toLin)), show = SHOW[kind];
    out.onBeforeCompile = (sh, r) => {      /* the picture blended toward its own mean colour by SHOW; then the engine's haze and extra-pass handling, as for every material */
      sh.uniforms.surfMean = { value: meanL }; sh.uniforms.surfShow = { value: show }; sh.uniforms.surfRoof = { value: ROOF_SHOW };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 surfMean; uniform float surfShow; uniform float surfRoof;')
        .replace('#include <map_fragment>', `#ifdef USE_MAP\n\tvec4 sampledDiffuseColor = texture2D( map, vMapUv );\n\tsampledDiffuseColor.rgb = mix( surfMean, sampledDiffuseColor.rgb, vMapUv.y > ${ROOF / 2}.0 ? surfRoof : surfShow );\n\tdiffuseColor *= sampledDiffuseColor;\n#endif`);
      lookHaze(sh, r, out);
    };
    out.customProgramCacheKey = () => 'surface' + kind + show + lookKey();
    MATS.set(key, out);
  }
  return out;
}
/* texture coordinates in metres from the world position, each face by the axis it faces (as building-tex's worldUV, but for any scale and turn) */
/* the share of a mesh's surface that faces square along an axis: a wall, a floor or a house is nearly all (over 0.8), a tree crown, a rock or a hull is not */
function squareShare(geo, mw) {
  const p = geo.attributes.position, idx = geo.index, n = idx ? idx.count : p.count, step = Math.max(3, Math.floor(n / 3 / 1500) * 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let sq = 0, all = 0;
  for (let t = 0; t + 2 < n; t += step) {
    a.fromBufferAttribute(p, idx ? idx.getX(t) : t).applyMatrix4(mw); b.fromBufferAttribute(p, idx ? idx.getX(t + 1) : t + 1).applyMatrix4(mw); c.fromBufferAttribute(p, idx ? idx.getX(t + 2) : t + 2).applyMatrix4(mw);
    const nn = b.sub(a).cross(c.sub(a)), ar = nn.length(); if (ar < 1e-9) continue; nn.divideScalar(ar);
    all += ar; if (Math.max(Math.abs(nn.x), Math.abs(nn.y), Math.abs(nn.z)) > 0.97) sq += ar;
  }
  return all ? sq / all : 0;
}
function worldUVm(geo, mw, tile, roof = false) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  const nm = new THREE.Matrix3().getNormalMatrix(mw), v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(mw); w.fromBufferAttribute(n, i).applyMatrix3(nm);
    const ax = Math.abs(w.x), ay = Math.abs(w.y), az = Math.abs(w.z);
    /* laid so the picture's across and up, crossed, point out of the face (never mirrored): a normal map read on a mirrored face lights it from the
       wrong side, and a level floor came out dark (Selassie's red veranda, 14 December 2026) */
    const [a, b] = ay >= ax && ay >= az ? [v.x, -Math.sign(w.y) * v.z] : ax >= az ? [-Math.sign(w.x) * v.z, v.y] : [Math.sign(w.z) * v.x, v.y];
    uv[i * 2] = a / tile; uv[i * 2 + 1] = b / tile + (roof && w.y > 0.7 * w.length() ? ROOF : 0);   /* a face looking up on a wall, block or ceiling slab is its roof */
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
/* ---------- the second tier (14 December 2026, owner: "flat plain surfaces dont help with the realism of the game") ----------
   A big surface the first tier leaves alone (too small for a wall or a house, curved, a colour that is not brick, stone, plaster or wood, a board or a
   panel by its name, painted in vertex colours) still gets a picture when it is big enough to read as a surface where a person walks: at least 2.5 m by
   1.2 m across its two largest sides, in its own frame, made of broad triangles (bigPlain, the same test engine/plain-audit.js reports by). Its colour
   picks the picture: a wood brown gets wood grain, a flat-faced block gets painted render, anything else (a roof face, a hull, a curved or slanted
   shape) the faint finish, soft enough that a roof stays "almost solid" as the owner asked. Each picture is tinted by its own mean colour, so the surface
   keeps the game's colour on average, and the materials are plain ones that share their pictures, so engine/batch.js still merges them (one draw call
   for many pieces). Left alone: windows, glass, curtains and blinds, metal, glowing or see-through things, tree crowns, anything marked
   userData.plain, userData.far, noSurface or noGrain. ?nosurf turns both tiers off. */
const LIT2 = (m) => m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshPhysicalMaterial);
const _p2 = new THREE.Vector3(), _q2 = new THREE.Quaternion(), _k2 = new THREE.Vector3(), _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tc = new THREE.Vector3(), _sz = new THREE.Vector3();
/* the area of a mesh's triangles that are each at least 0.02 m² and 12 cm across at their narrowest, in world size: many small pieces in one mesh
   (fruit on a tree, a pile of stones) and the long thin quads of a rail or a rope are not a surface */
export function broadArea(o) {
  const g = o.geometry, P = g.attributes.position; if (!P) return 0; const I = g.index, n = I ? I.count : P.count, M = o.matrixWorld; let sum = 0;
  for (let i = 0; i + 2 < n; i += 3) {
    _ta.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(M); _tb.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(M); _tc.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(M);
    const e = Math.max(_ta.distanceTo(_tb), _tb.distanceTo(_tc), _tc.distanceTo(_ta)), t = _tb.sub(_ta).cross(_tc.sub(_ta)).length() / 2;
    if (t >= 0.02 && 2 * t / e >= 0.12) sum += t;
  }
  return sum;
}
/* its two largest sides in its own frame, scaled (a thin rope or spar at a slant is still thin), largest first */
export function ownSides(o) {
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const gb = o.geometry.boundingBox; if (!gb || !isFinite(gb.min.x)) return [0, 0, 0];
  o.updateWorldMatrix(true, false); o.matrixWorld.decompose(_p2, _q2, _k2); gb.getSize(_sz);
  return [Math.abs(_sz.x * _k2.x), Math.abs(_sz.y * _k2.y), Math.abs(_sz.z * _k2.z)].sort((p, q) => q - p);
}
export function bigPlain(o, min = 2.5, side = 1.2) { const d = ownSides(o); return d[0] >= min && d[1] >= side && broadArea(o) >= min * side * 0.6; }
export function saysPlain(o) { if ([].concat(o.material).some((m) => m && m.userData && m.userData.plain)) return true; for (let a = o; a; a = a.parent) if (a.userData && (a.userData.plain || a.userData.far)) return true; return false; }   /* the mesh, a parent or its material says why it is plain */
function softPlain(m) {
  return LIT2(m) && !m.map && !(m.transparent && m.opacity < 0.95) && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && !(m.userData && (m.userData.noSurface || m.userData.noGrain || m.userData.textured)) &&
    !(m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.05) && !((m.metalness || 0) > 0.5) && m.side !== THREE.BackSide;
}
/* the share of its area that faces up at a slant (a roof face: between 15 and 75 degrees from flat) */
function slopeShare(geo, mw) {
  const p = geo.attributes.position, idx = geo.index, n = idx ? idx.count : p.count, step = Math.max(3, Math.floor(n / 3 / 1500) * 3); let sl = 0, all = 0;
  for (let t = 0; t + 2 < n; t += step) {
    _ta.fromBufferAttribute(p, idx ? idx.getX(t) : t).applyMatrix4(mw); _tb.fromBufferAttribute(p, idx ? idx.getX(t + 1) : t + 1).applyMatrix4(mw); _tc.fromBufferAttribute(p, idx ? idx.getX(t + 2) : t + 2).applyMatrix4(mw);
    const nn = _tb.sub(_ta).cross(_tc.sub(_ta)), ar = nn.length(); if (ar < 1e-9) continue; const ny = Math.abs(nn.y / ar);
    all += ar; if (ny > 0.26 && ny < 0.97) sl += ar;
  }
  return all ? sl / all : 0;
}
const TILE2 = { grain: 1.2, render: 2.4, faint: 2.4 }, MATS2 = new Map();
function finishMat(kind, m) {
  const vc = !!m.vertexColors, key = kind + ':' + m.color.getHexString() + ':' + m.side + ':' + (m.roughness ?? 'x') + ':' + (m.metalness ?? 0) + ':' + vc + ':' + (m.flatShading ? 1 : 0) + ':' + (m.polygonOffset ? m.polygonOffsetFactor + ',' + m.polygonOffsetUnits : '');
  let out = MATS2.get(key); if (out) return out;
  const mean = procMean(kind), c = new THREE.Color(m.color.r / mean[0], m.color.g / mean[1], m.color.b / mean[2]);
  const pm = procMaps(kind);   /* on a phone the picture alone, no normal map: one texture read less on every pixel of these surfaces (owner: "performance is important ... mobile and desktop") */
  out = new THREE.MeshStandardMaterial({ map: pm.map, ...(isPhone() ? {} : { normalMap: pm.normalMap }), color: c, roughness: m.roughness ?? 0.85, metalness: m.metalness ?? 0, side: m.side, vertexColors: vc, flatShading: !!m.flatShading });
  if (m.polygonOffset) Object.assign(out, { polygonOffset: true, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
  out.name = (m.name || kind) + '_finish'; out.userData = { ...m.userData, surface: kind };
  MATS2.set(key, out); return out;
}
function finish(o) {
  if (Q.has('nosurf2')) return;   /* ?nosurf2: the second tier off, to compare before and after */
  const m = o.material; if (o.userData.batched || !softPlain(m) || !m.color || leafable(o) || saysPlain(o) || !bigPlain(o)) return;   /* a mesh batch.js already merged is many pieces */
  if (ownSides(o)[2] < 0.03 && squareShare(o.geometry, o.matrixWorld) >= 0.8 && slopeShare(o.geometry, o.matrixWorld) < 0.3) { _b.setFromObject(o); _b.getSize(_s); if (_s.y < 0.05) return; }   /* a flat sheet lying level (the ground, a road, a yard) needs its own ground picture, not a wall's: left for the audit to report */
  m.color.getHSL(_hsl, THREE.SRGBColorSpace); const { h, s, l } = _hsl;
  const kind = h >= 0.04 && h < 0.15 && s > 0.18 && l > 0.08 && l < 0.58 ? 'grain' : squareShare(o.geometry, o.matrixWorld) >= 0.8 && slopeShare(o.geometry, o.matrixWorld) < 0.3 ? 'render' : 'faint';
  o.geometry = worldUVm(o.geometry, o.matrixWorld, TILE2[kind]);
  o.material = finishMat(kind, m);
  o.userData.surfaced = kind; SURF.dressed++; const kk = kind + ' finish'; SURF.kinds[kk] = (SURF.kinds[kk] || 0) + 1;
  _b.setFromObject(o); (SURF.finished || (SURF.finished = [])).length < 200 && SURF.finished.push(kind + ' ' + (o.name || o.parent?.name || o.geometry.type) + ' #' + m.color.getHexString() + ' at ' + [_b.getCenter(_s).x, _b.min.y, _s.z].map((v) => v.toFixed(1)).join(','));   /* for a check: what the second tier dressed, and where */
}
/* finishSurfaces(root): the second tier alone, for a vehicle, a ship or anything else that is not a building (the first tier reads a thin slab as a
   floor and a big block as a house): an aircraft's wing, a coach's side, a boat's hull get the faint finish or the wood grain, never brick or stone */
export function finishSurfaces(root) {
  if (Q.has('nosurf') || !root || typeof document === 'undefined') return 0; root.updateMatrixWorld(true); const n0 = SURF.dressed;
  root.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.geometry || !o.geometry.attributes.normal || o.userData.noSurface || o.userData.surfaced) return;
    for (let q = o; q; q = q.parent) if (q.userData && (q.userData.noSurface || q.userData.water)) return;
    if (/door|window|shutter|glass|curtain|blind/i.test((o.name || '') + ' ' + (o.material.name || ''))) return; finish(o); });
  return SURF.dressed - n0;
}
/* a smooth painted wall or ceiling (gloss or flat paint, kept out of the pictures above by userData.noSurface on its material) still has a
   faint brush and roller texture, never a flat colour (owner, 14 December 2026: "flat plain surfaces dont help with the realism"). Mark the
   material userData.paint = true and dressSurfaces gives it the shared 'faint' kit picture, laid in world units, once per material. */
const PAINTED = new Map();
function paintFinish(o) {
  const m = o.material; if (!m || !m.userData || !m.userData.paint || m.map || o.userData.surfaced) return false;
  let pm = PAINTED.get(m); if (!pm) { pm = kitMat('faint', m.color.getHex(), { rough: m.roughness ?? 0.9, side: m.side, normal: 0.22 }); pm.userData.noSurface = true; PAINTED.set(m, pm); }
  o.geometry = worldUVm(o.geometry, o.matrixWorld, 2.5, false); o.material = pm; o.userData.surfaced = 'paint'; SURF.dressed++; return true;
}
export function dressSurfaces(root) {
  if (Q.has('nosurf') || !root || typeof document === 'undefined') return 0;   /* only in a browser: Node tests batch scenes too */
  SURF.calls++; const why = (r) => { SURF.skip[r] = (SURF.skip[r] || 0) + 1; };
  root.updateMatrixWorld(true);
  const base = new THREE.Box3().setFromObject(root).min.y;   /* the place's lowest point: a slab more than 1.8 m above it is a ceiling */
  let n = 0;
  root.traverse((o) => {
    if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.geometry && o.geometry.attributes.normal && paintFinish(o)) { n++; return; }
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.geometry || !o.geometry.attributes.normal || o.userData.noSurface || o.userData.surfaced) return;
    for (let q = o; q; q = q.parent) if (q.userData && (q.userData.noSurface || q.userData.water)) return;
    const nm = (o.name || '') + ' ' + (o.parent && o.parent.name || '') + ' ' + (o.material.name || '');
    if (/door|window|shutter|gate|sign|board|panel|glass|curtain|blind/i.test(nm)) { why('named part'); return /door|window|shutter|glass|curtain|blind/i.test(nm) ? undefined : finish(o); }   /* a door or a sign keeps its own look (Windrush's doors came out as stone) */
    const m = o.material; if (!plain(m)) { why(m && m.map ? 'has picture' : m && m.vertexColors ? 'vertex colours' : 'not plain'); return finish(o); }
    _b.setFromObject(o); _b.getSize(_s);
    const big = Math.max(_s.x, _s.z), small = Math.min(_s.x, _s.z);
    const shape = _s.y >= 0.03 && _s.y <= 0.35 && _s.x >= 1.4 && _s.z >= 1.4 && big <= 40 ? 'floor'
      : _s.y >= 1.6 && big >= 1.4 && big <= 40 && small <= 0.7 ? 'wall'
      : _s.y >= 1.8 && small >= 1.8 && big <= 40 ? 'block' : null;
    if (!shape) { why('small'); return finish(o); }
    if (squareShare(o.geometry, o.matrixWorld) < 0.8) { why('not flat-faced'); return finish(o); }
    const sh = shape === 'floor' && _b.min.y - base > 1.8 ? 'ceiling' : shape;   /* a slab high up is a ceiling */
    const pale = shape === 'floor' && sh === 'floor' && (m.color.getHSL(_hsl, THREE.SRGBColorSpace), _hsl.l >= 0.66);
    const kind = pale ? 'stone' : kindOf(m, sh, _s.y); if (!kind) { why('colour ' + sh + ' #' + m.color.getHexString()); return finish(o); }   /* a pale floor is stone flags */
    /* a painted or limewashed outside wall is not always the one stained limewash picture (4 December 2026, owner: "this look is used far too much"):
       by its colour, about a third stay limewash, a third are smooth cement render and a third rough sand stucco, so a street and a town differ */
    let kind2 = kind;
    if (kind === 'plaster' && sh === 'block') {   /* only a whole building block, which is always outside: a thin wall may be a room's wall, and a kept room keeps the soft limewash (owner, 24 November 2026; Rose Hall's entrance hall came out mottled with stucco before 5 December 2026) */ const v = parseInt(m.color.getHexString(), 16) % 3; kind2 = v === 0 ? 'plaster' : v === 1 ? 'render' : 'stucco'; }
    o.geometry = worldUVm(o.geometry, o.matrixWorld, TILE[kind2], sh !== 'floor');
    o.material = matFor(kind2, m);
    o.userData.surfaced = kind2; n++; SURF.dressed++; const kk = kind2 + ' ' + sh; SURF.kinds[kk] = (SURF.kinds[kk] || 0) + 1;
    if (SURF.sample.length < 40) SURF.sample.push(kk + ' ' + (o.name || o.parent?.name || '?') + ' ' + [_s.x, _s.y, _s.z].map((v) => v.toFixed(1)).join('x') + ' #' + m.color.getHexString() + ' at ' + [_b.min.x, _b.min.y, _b.min.z].map((v) => v.toFixed(0)).join(','));
  });
  return n;
}
