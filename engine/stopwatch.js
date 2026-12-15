/* A mechanical stopwatch of the 1930s to 1960s, the kind a coach or a judge held at a race: a chrome case about 5.5 cm across, a white dial marked
   in fifths of a second to 60 with a long sweep hand, a small dial for the minutes (to 30), and a winder on top with a loop for the cord.
   One model for every game (rule 10). makeStopwatch() returns a group lying face up (its dial faces +y), 5.5 cm across; scale it for other sizes.
   sw.userData.press(k): k 0..1 of a look; the winder goes down at the start and the sweep hand runs from then on, so the look shows the watch start.
   sw.userData.run(seconds): put the hands at that time (a film that keeps time with a race). */
import * as THREE from 'three';

let dialTex = null;
function dial() {
  if (dialTex || typeof document === 'undefined') return dialTex;
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), m = S / 2;
  g.fillStyle = '#f6f2e6'; g.beginPath(); g.arc(m, m, m, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1b1b1b'; g.lineCap = 'butt';
  for (let i = 0; i < 300; i++) {   /* fifths of a second: a short tick each, longer at each second, longest at each five */
    const a = (i / 300) * Math.PI * 2 - Math.PI / 2, five = i % 25 === 0, sec = i % 5 === 0, r0 = m * (five ? 0.8 : sec ? 0.85 : 0.89), r1 = m * 0.95;
    g.lineWidth = five ? 5 : sec ? 2.6 : 1.1; g.beginPath(); g.moveTo(m + Math.cos(a) * r0, m + Math.sin(a) * r0); g.lineTo(m + Math.cos(a) * r1, m + Math.sin(a) * r1); g.stroke();
  }
  g.fillStyle = '#1b1b1b'; g.font = `bold ${S * 0.07}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let s = 5; s <= 60; s += 5) { const a = (s / 60) * Math.PI * 2 - Math.PI / 2; g.fillText(String(s), m + Math.cos(a) * m * 0.68, m + Math.sin(a) * m * 0.68); }
  /* the minute dial, a little above the middle */
  const cy = m - m * 0.3, r = m * 0.17; g.lineWidth = 2; g.beginPath(); g.arc(m, cy, r, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2 - Math.PI / 2, r0 = r * (i % 5 ? 0.82 : 0.68); g.lineWidth = i % 5 ? 1 : 2; g.beginPath(); g.moveTo(m + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(m + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); }
  g.font = `${S * 0.035}px Georgia, serif`; for (const n of [10, 20, 30]) { const a = (n / 30) * Math.PI * 2 - Math.PI / 2; g.fillText(String(n), m + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45); }
  g.font = `${S * 0.032}px Georgia, serif`; g.fillText('1/5 SECOND', m, m + m * 0.3);
  dialTex = new THREE.CanvasTexture(c); dialTex.colorSpace = THREE.SRGBColorSpace; dialTex.anisotropy = 4; return dialTex;
}

export function makeStopwatch() {
  const g = new THREE.Group(); g.name = 'stopwatch';
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd4d7dc, metalness: 0.9, roughness: 0.22 }), dark = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.5 });
  const R = 0.0275;
  const lathe = (pts, mat) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40), mat); g.add(m); return m; };
  /* the case: a rounded back, a band and a bezel, lying face up */
  lathe([[0, 0], [R * 0.7, 0.0005], [R * 0.95, 0.003], [R, 0.007], [R, 0.010], [R * 0.97, 0.0125], [R * 0.9, 0.013]], chrome).userData.rests = true;
  const face = new THREE.Mesh(new THREE.CircleGeometry(R * 0.88, 48), new THREE.MeshStandardMaterial({ map: dial(), roughness: 0.55 }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.0122; g.add(face);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(R * 1.6, 32, 8, 0, Math.PI * 2, 0, 0.58), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.1, depthWrite: false }));
  glass.position.y = 0.0125 - R * 1.6 * Math.cos(0.58); g.add(glass); glass.userData.rests = true;
  /* the hands: a long sweep hand for the seconds, a short one on the minute dial */
  const hand = (len, w, mat, y) => { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.0006, len), mat); b.position.z = -len * 0.4; p.add(b); p.position.y = y; g.add(p); return p; };
  const sweep = hand(R * 1.0, 0.0011, dark, 0.0128), minute = hand(R * 0.17, 0.0009, dark, 0.0127);
  minute.position.z = -R * 0.88 * 0.3; const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.0013, 0.0013, 0.0012, 12), dark); hub.position.y = 0.013; g.add(hub);
  /* the winder on top (toward -z, the 12 o'clock side), its push button and the loop for the cord */
  const wind = new THREE.Group(); wind.position.set(0, 0.0065, -R); g.add(wind);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.004, 12), chrome); stem.rotation.x = Math.PI / 2; stem.position.z = -0.002; wind.add(stem);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0036, 0.0035, 18), chrome); crown.rotation.x = Math.PI / 2; crown.position.z = -0.0055; wind.add(crown);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.0055, 0.0009, 8, 24), chrome); loop.position.z = -0.0105; loop.rotation.x = Math.PI / 2; wind.add(loop);
  for (const o of [stem, crown, loop]) o.userData.rests = true;
  const at = (sec) => { sweep.rotation.y = -(sec / 60) * Math.PI * 2; minute.rotation.y = -((sec / 60) / 30) * Math.PI * 2; };
  g.userData.run = at;
  g.userData.press = (k) => {   /* the thumb presses the winder (down and back in a fifth of the look), then the hand sweeps */
    const p = Math.max(0, Math.min(1, k / 0.12)), down = p < 1 ? Math.sin(p * Math.PI) : 0; crown.position.z = -0.0055 + down * 0.0018; loop.position.z = -0.0105 + down * 0.0018;
    at(Math.max(0, k - 0.1) * 11);   /* about eleven seconds over a look: a 100-yard dash */
  };
  for (const o of g.children) { o.castShadow = o !== glass; o.receiveShadow = true; }
  at(0); return g;
}
