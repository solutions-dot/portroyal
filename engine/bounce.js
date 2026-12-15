/* engine/bounce.js: light that bounces off the place itself, and highlights that roll off instead of clipping, for every game (lighting pass, 15 December 2026).
   A TRIAL: off unless the page has ?newlight, so the live games are unchanged until the owner picks it from before-and-after pictures.
   engine/look.js calls it from draw(); no game sets anything up.

   1. Bounce light. Every place's soft light comes from its HemisphereLight (a sky colour above, a ground colour below) and engine/look.js's sky. Neither knows
      the place: a red brick arcade, white sand or a lamp-lit room all get the same two colours. Here a small picture of the place is taken all round the
      camera (a 24-pixel cube, one face a frame, people left out), turned into a light probe (nine numbers), and half of the soft light comes from that
      instead. So a wall beside sunlit sand takes a warm pale light from below, the side of a body turned to a brick wall picks up its red, and a tavern's
      plaster lit by its lamps lights the room back. The total amount of soft light stays what the game set (the probe is scaled to the same average), so
      no place gets brighter or darker overall: only its colour and direction change. A new picture is taken when the camera has moved 4 m, when the place's
      lights change, and every 3 seconds; it eases in over about half a second, so the light never jumps.
   2. Highlights that roll off. Most games draw with no tone mapping, so sunlit plaster, sand and sails above full white clip to one flat white and lose their
      shape. With the Khronos Neutral curve (three.js NeutralToneMapping) colours below about 0.76 are unchanged and only the brightest are eased toward white.
      A game that chose its own curve (Bog Walk in the tube) keeps it.
   ?newlight turns both on; ?newlight&nobounce and ?newlight&notone show each alone; ?bounceview draws the probe's light only. */
import * as THREE from 'three';

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export const BOUNCE = { on: Q.has('newlight') && !Q.has('nobounce'), tone: Q.has('newlight') && !Q.has('notone'), share: Q.has('bounceview') ? 1 : 0.5, size: 24, moved: 4, every: 3000, view: Q.has('bounceview') };
if (typeof window !== 'undefined') window.__BOUNCE = BOUNCE;
const ST = new WeakMap(), _p = new THREE.Vector3(), _c = new THREE.Color();
const lum = (v) => 0.2126 * v.x + 0.7152 * v.y + 0.0722 * v.z;

/* the tone curve: once a frame, only where the game left none */
/* The shoulder of the Khronos Neutral curve alone, as three.js's CustomToneMapping: below 0.8 every colour is left exactly as it was (the full Neutral curve
   also pulls the darkest colours down, and at night in Bog Walk the faces went nearly black, rule 9), above it the brightest are eased toward white and a
   little desaturated, so sunlit plaster, sand and lamp glass keep their shape instead of clipping flat. */
if (BOUNCE.tone) THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) {\n\tcolor *= toneMappingExposure;\n\tfloat peak = max( color.r, max( color.g, color.b ) );\n\tif ( peak < 0.8 ) return color;\n\tfloat newPeak = 1. - 0.04 / ( peak + 0.2 - 0.8 );\n\tcolor *= newPeak / peak;\n\tfloat g = 1. - 1. / ( 0.15 * ( peak - newPeak ) + 1. );\n\treturn mix( color, vec3( newPeak ), g );\n}');
export function bounceTone(renderer) {
  if (BOUNCE.tone && renderer.toneMapping === THREE.NoToneMapping) { renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1; }
}

function stateFor(renderer, scene) {
  let s = ST.get(renderer);
  if (!s) {
    const rt = new THREE.WebGLCubeRenderTarget(BOUNCE.size, { type: THREE.HalfFloatType, generateMipmaps: false });
    rt.__look = true;   /* drawn exactly as engine/look.js's extra pass draws (display colour, the game's tone curve), so the same shaders serve both: a picture
                           drawn in plain linear colour first compiled shaders the extra pass then reused, and the street lost its ground and sky */
    const cube = new THREE.CubeCamera(0.3, 220, rt);
    const probe = new THREE.LightProbe(); probe.name = 'bounce light'; probe.userData.noAudit = true; probe.intensity = 0;
    s = { rt, cube, probe, face: -1, at: -1e9, pos: new THREE.Vector3(1e9, 0, 0), sig: '', have: false, want: new THREE.SphericalHarmonics3(), acc: new THREE.SphericalHarmonics3(), busy: false, scene: null };
    ST.set(renderer, s);
  }
  if (s.probe.parent !== scene) { scene.add(s.probe); s.have = false; s.face = -1; s.probe.sh.zero(); }   /* a new scene: start again */
  return s;
}

/* one face of the cube, with people, glows and see-through things left out (the player's own body filled half the picture) */
function drawFace(renderer, scene, s, i) {
  const hidden = [];
  scene.traverseVisible((o) => {
    if (o.isSkinnedMesh || o.isSprite || o.isPoints || o.userData.noBounce) { hidden.push(o); return; }
    if (o.isMesh) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && (m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < 0.6))) hidden.push(o); }
  });
  for (const o of hidden) o.visible = false;
  const rt0 = renderer.getRenderTarget(), f0 = renderer.getActiveCubeFace(), l0 = renderer.getActiveMipmapLevel(), au = renderer.shadowMap.autoUpdate, xr = renderer.xr.enabled;
  renderer.shadowMap.autoUpdate = false; renderer.xr.enabled = false;   /* the sun's shadow map was drawn for the picture: used as it is */
  try {
    if (s.cube.coordinateSystem !== renderer.coordinateSystem) { s.cube.coordinateSystem = renderer.coordinateSystem; s.cube.updateCoordinateSystem(); }
    s.cube.updateMatrixWorld(true);
    renderer.setRenderTarget(s.rt, i, 0);
    renderer.render(scene, s.cube.children[i]);
  } finally {
    renderer.setRenderTarget(rt0, f0, l0); renderer.shadowMap.autoUpdate = au; renderer.xr.enabled = xr;
    for (const o of hidden) o.visible = true;
  }
  addFace(renderer, s, i);   /* read once the old target is back: three rebinds the current target after a read, and a cube's is a list, not one buffer (that broke the sand) */
}

/* each face is read back as soon as it is drawn (24 x 24 pixels, so the wait is tiny) and added to nine numbers (spherical harmonics), as three.js's
   LightProbeGenerator does, except that the pixels are display colour (above) and are turned back into linear light first. The game's tone curve is not
   undone: only the colour and the direction of the light are used, as the total is scaled after. (Read back the slow way, asynchronously, the street's
   sand lost its picture in Port Royal: found by turning each step off in turn, 15 December 2026.) */
const _d = new THREE.Vector3(), _q = new THREE.Vector3(), _b = new Array(9);
function addFace(renderer, s, f) {
  const n = s.rt.width, data = s.buf || (s.buf = new Uint16Array(n * n * 4)), co = s.acc.coefficients, flip = renderer.coordinateSystem === THREE.WebGLCoordinateSystem ? -1 : 1, px = 2 / n, hf = THREE.DataUtils.fromHalfFloat;
  if (f === 0) { s.acc.zero(); s.total = 0; }
  renderer.readRenderTargetPixels(s.rt, 0, 0, n, n, data, f);
  for (let i = 0; i < data.length; i += 4) {
    _c.setRGB(Math.min(1, hf(data[i])), Math.min(1, hf(data[i + 1])), Math.min(1, hf(data[i + 2])), THREE.SRGBColorSpace);   /* display colour back to linear */
    const k = i / 4, col = (1 - ((k % n) + 0.5) * px) * flip, row = 1 - (Math.floor(k / n) + 0.5) * px;
    if (f === 0) _q.set(-flip, row, col * flip); else if (f === 1) _q.set(flip, row, -col * flip); else if (f === 2) _q.set(col, 1, -row); else if (f === 3) _q.set(col, -1, row); else if (f === 4) _q.set(col, row, 1); else _q.set(-col, row, -1);
    const l2 = _q.lengthSq(), w = 4 / (Math.sqrt(l2) * l2); s.total += w;
    THREE.SphericalHarmonics3.getBasisAt(_d.copy(_q).normalize(), _b);
    for (let j = 0; j < 9; j++) { co[j].x += _b[j] * _c.r * w; co[j].y += _b[j] * _c.g * w; co[j].z += _b[j] * _c.b * w; }
  }
  if (f === 5) { const norm = (4 * Math.PI) / s.total; for (const c of co) c.multiplyScalar(norm); }
}

/* called by engine/look.js each frame, before the picture is drawn. hemi: the place's HemisphereLight, at the strength the game set (hi0).
   Returns the share of the soft light the probe now gives (0 until the first picture is in), which look.js takes off the hemisphere and the sky. */
export function bounce(renderer, scene, camera, hemi, hi0, sig, now) {
  if (!BOUNCE.on || !hemi || !(hi0 > 0) || !camera.isPerspectiveCamera) return 0;
  const s = stateFor(renderer, scene);
  camera.getWorldPosition(_p);
  if (s.face < 0 && (s.pos.distanceTo(_p) > BOUNCE.moved || sig !== s.sig || now - s.at > BOUNCE.every)) {
    s.face = 0; s.cube.position.copy(_p); s.pos.copy(_p); s.sig = sig; s.at = now;
  }
  if (s.face >= 0) {
    drawFace(renderer, scene, s, s.face++);
    if (s.face > 5) {
      s.face = -1;
      /* scaled to the soft light it stands in for: the hemisphere's average over every direction, times the share */
      _c.copy(hemi.color).add(hemi.groundColor).multiplyScalar(0.5 * hi0);
      const target = (0.2126 * _c.r + 0.7152 * _c.g + 0.0722 * _c.b) * BOUNCE.share, got = 0.886227 * lum(s.acc.coefficients[0]);
      if (got > 1e-5) {
        s.want.copy(s.acc).scale(target / got);
        /* never too one-sided: the side of a body turned away from the light keeps at least 40 per cent of the average (at night the bright station wall
           left everyone's front almost dark, rule 9) */
        const w = s.want.coefficients, l1 = 1.023328 * Math.hypot(lum(w[1]), lum(w[2]), lum(w[3])), r = l1 / (0.886227 * lum(w[0]));
        if (r > 0.6) for (let j = 1; j < 9; j++) w[j].multiplyScalar(0.6 / r);
        if (!s.have) { s.probe.sh.copy(s.want); s.have = true; }
        BOUNCE.pictures = (BOUNCE.pictures || 0) + 1; BOUNCE.scale = +(target / got).toFixed(3);   /* for a check: how many pictures, and how far each was scaled */
      }
    }
  }
  if (!s.have) { s.probe.intensity = 0; return 0; }
  s.probe.sh.lerp(s.want, 0.12);   /* eases in over about half a second */
  s.probe.intensity = 1;
  return BOUNCE.share;
}
/* after the picture: the probe is off, so any other drawing of the scene (portraits, look close-ups made outside draw) is as before */
export function bounceOff(renderer) { const s = ST.get(renderer); if (s) s.probe.intensity = 0; }
