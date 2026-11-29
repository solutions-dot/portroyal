/* engine/dot.js: the round soft dot every point light uses (fireflies, sparks, stars). A THREE.Points with no map draws each point as a square
   (owner, 29 November 2026: "the fireflies in nanny town also look like little squares"); give its PointsMaterial map: roundDot(). */
import * as THREE from 'three';
let tex = null;
export function roundDot() {
  if (tex) return tex;
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); tex = new THREE.CanvasTexture(c); return tex;
}
