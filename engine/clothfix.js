/* engine/clothfix.js: pull back the few skin points that poke through a garment (3 December 2026).
   The shared bodies were built with a handful of points of the body that show through the shirt at the armhole in some poses (a boy's armhole 25.7 mm, a man's 13.5 mm;
   found by engine/audit.js auditCloth). Rebuilding the bodies needs Blender and touches every game; this moves just those points inward at load time instead, by the
   amount the audit measured plus 3 mm. The list for a body is made once, in a dev build, and saved as JSON: { meshName: { vertexIndex: [dx, dy, dz] } }, offsets in the
   mesh's own units (the game's `__mb.clothFix(id, poses)` writes it). applyClothFixes(body, fixes) is safe to call on every copy of the body: copies share their geometry,
   so each shared geometry is changed once. The list for the Selassie 1966 bodies (the boy and the crowd man) is engine/clothfix-selassie-bodies.json, used by Mr Brown and Selassie. */
export function applyClothFixes(body, fixes) {
  if (!body || !fixes) return 0; let n = 0;
  body.traverse((o) => { if (!o.isSkinnedMesh || !fixes[o.name]) return; const g = o.geometry; if (g.userData.clFixed) return; g.userData.clFixed = true; const pa = g.attributes.position;
    for (const [vi, d] of Object.entries(fixes[o.name])) { const i = +vi; pa.setXYZ(i, pa.getX(i) + d[0], pa.getY(i) + d[1], pa.getZ(i) + d[2]); n++; }
    pa.needsUpdate = true; if (g.boundingSphere) g.computeBoundingSphere(); });
  return n;
}
