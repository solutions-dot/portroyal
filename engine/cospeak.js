/* engine/cospeak.js: everyone who speaks in a talk stands with the person you talk to, for every game (owner, 30 November 2026, Windrush: "the dialogue
   and camera focus on speaker is off in most scenes with two characters"; May said her line to Celia from 26 m away, behind two walls, and the
   talk camera swung out to her).

     coSpeakers(lines, partnerWho)            the names of the other people who speak in these lines (not "You", not the person you tapped)
     besideSpot(partner, toward, i, ok)       a free spot beside the partner, a little toward you, for the i-th other speaker: { x, z, ry }
                                              toward: { x, z } where you will stand (or the partner's front); ok(x, z) false where a body cannot stand
   A game calls these when a step with such a talk begins, places each other speaker there (still in their own clip), so the camera, which turns to
   each line's speaker (engine/talk-cam.js), only ever moves a little. engine/talk-cam.js also refuses to swing to a speaker far from the person
   you tapped (FOCUS_FAR), so a game that has not placed them yet keeps its view. */
export const coSpeakers = (lines, partnerWho) => [...new Set((lines || []).map((l) => l && l.who).filter((w) => w && w !== 'You' && w !== partnerWho))];
export function besideSpot(partner, toward, i = 0, ok = () => true) {
  const px = partner.x, pz = partner.z;
  let dx = (toward?.x ?? px + Math.sin(partner.ry || 0)) - px, dz = (toward?.z ?? pz + Math.cos(partner.ry || 0)) - pz; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  const sx = -dz, sz = dx;   /* the partner's side, as you face them */
  const tries = [];
  for (const side of i % 2 ? [-1, 1] : [1, -1]) for (const [a, f] of [[1.05, 0.35], [1.2, 0.0], [0.9, 0.7], [0.75, 0.9], [1.5, 0.2], [0.8, -0.3], [1.8, 0.6]]) tries.push([px + sx * side * a + dx * f, pz + sz * side * a + dz * f]);
  for (const [x, z] of tries) if (ok(x, z)) { const tx = (toward?.x ?? px) , tz = (toward?.z ?? pz); return { x, z, ry: Math.atan2(((px + tx) / 2) - x, ((pz + tz) / 2) - z) }; }   /* faces between you and the partner */
  return null;
}
