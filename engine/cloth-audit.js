/* engine/cloth-audit.js: finds flags, bunting, pennants and banners that do not blow (owner, 9 December 2026: "make a game wide rule so all flags, buntings etc blow in all games").
   engine/audit.js adds these lines to every place's report (snapMeshes), so each game's ?test=audit fails until every cloth moves.
   A mesh counts as cloth when it carries userData.cloth or userData.flag, or when it is flat (a plane, a shape, a circle or triangle) and it or a parent is named flag, bunting, pennant, banner or streamer.
   It passes when its material runs windCloth (engine/cloth-wind.js, flutter()) or the mesh says why it stays still: userData.still = 'a short reason' (a flag painted on a wall, a banner stretched on a frame). */
const NAMED = /(flag|bunting|pennant|banner|streamer)/i, NOT = /(pole|staff|stone|paving|pave|tile|path|floor)/i, FLAT = new Set(['PlaneGeometry', 'ShapeGeometry', 'CircleGeometry']);
export function clothLines(root) {
  const out = [];
  root.traverse((o) => {
    if (!o.isMesh || o.userData.still) return;
    let named = !!(o.userData.cloth || o.userData.flag);
    if (!named && FLAT.has(o.geometry.type)) for (let a = o; a && a !== root.parent; a = a.parent) if (a.name && NAMED.test(a.name) && !NOT.test(a.name)) { named = true; break; }
    if (!named) return;
    const m = [].concat(o.material)[0];
    if (m && m.userData && m.userData.windCloth) return;
    o.updateWorldMatrix(true, false); const p = o.matrixWorld.elements;
    out.push('cloth does not blow: ' + (o.name || o.parent?.name || o.geometry.type) + ' at ' + p[12].toFixed(1) + ', ' + p[13].toFixed(1) + ', ' + p[14].toFixed(1) + ' (call flutter(mesh) from engine/cloth-wind.js, or set userData.still with the reason)');
  });
  return out;
}
