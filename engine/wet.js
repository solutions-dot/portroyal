/* engine/wet.js: ground that looks wet in the rain (owner, 28 November 2026, of Hurricane Melissa: "is there rain and other environmental effects to
   illustrate the scenes"). wetGround(root, w), w from 0 (dry) to 1 (soaked): every surface under `root` that wears one of the engine's ground pictures
   (grass, earth, sand, tar: engine/ground.js) goes darker and a little glossy, as wet earth and a wet road do, and the same for anything a game marks
   userData.wets. Each material's own colour and roughness are kept and put back at w = 0. Call it when the wetness changes, not every frame.
   A game eases w itself: up over a minute as rain falls, slowly down after. */
const seen = new Map();   /* material -> its dry colour and roughness */
export function wetGround(root, w) {
  w = Math.min(1, Math.max(0, w));
  root.traverse((o) => {
    const m = o.isMesh && !Array.isArray(o.material) && o.material; if (!m || !m.color || m.roughness === undefined) return;
    const kind = m.map && m.map.userData && m.map.userData.groundKind; if (!kind && !o.userData.wets) return;
    let d = seen.get(m); if (!d) seen.set(m, (d = { c: m.color.clone(), r: m.roughness, kind }));
    const dark = d.kind === 'tar' || d.kind === 'asphalt' ? 0.4 : d.kind === 'grass' ? 0.16 : 0.32, gloss = d.kind === 'grass' ? 0.2 : 0.5;   /* a wet road goes darkest and shiniest; grass hardly changes */
    m.color.copy(d.c).multiplyScalar(1 - dark * w); m.roughness = Math.max(0.3, d.r - gloss * w);
  });
}
