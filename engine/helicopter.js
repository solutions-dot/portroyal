/* engine/helicopter.js: one helicopter for every game (owner's rule 10). It began in Hurricane Melissa (a relief flight) and is shared with Tivoli
   (the May 2010 operation, where the Security Minister said the troops were "backed by helicopters"). A general shape of a twin-engine utility
   helicopter, olive with a pale band, about 15 m long with a 14 m rotor: it is not modelled on one aircraft, so each game that uses it lists it as
   a stand-in in its doc. It carries no weapons.
     const H = makeHelicopter();  scene.add(H);  H.visible = true;
     spinRotors(H, dt);           // each frame: the main rotor and the tail rotor turn
     flyAlong(H, A, B, k);        // put it k (0 to 1) of the way from A to B, nose toward B, a little nose-down
     const snd = rotorSound();    // rotor thump, blade slap and whine (engine/audio.js); snd.at(position, camera, dt) places it (distance, pan, Doppler); snd.muffle(0 to 1); snd.level(0 to 1); snd.stop()
   The nose points toward -x in the model. */
import * as THREE from 'three';
import { AU, noiseSrc } from './audio.js';
import { sfxLoop, sfxReady } from './sfx.js';   /* the recorded rotor loop (engine/sfx.js) */
import { loadProps, propModel } from './propmodels.js';

const PI = Math.PI;
export function makeHelicopter({ body: bodyCol = 0x4d5638, band = 0xc9c2a2 } = {}) {
  /* { model: true }: a real Bell 412 (the Jamaica Defence Force Air Wing flew them; CC BY 4.0 model, shared/sources/construction/LICENSE.md, packed as shared/models/prop_heli.js,
     12.9 m, nose toward -x like the stand-in). Its rotors turn in code over the model's hub. Call loadHelicopter() first (a game that does not wait still gets the model once it arrives).
     Tivoli uses it (owner, 1 December 2026: "helicopter looks like crap, find a real model"); Melissa keeps the stand-in shape until it asks for the model. */
  if (arguments[0] && arguments[0].model) return makeModelHelicopter();
  const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.3, metalness: 0.4 }), pale = new THREE.MeshStandardMaterial({ color: band, roughness: 0.7 });
  const M = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  M(new THREE.SphereGeometry(1, 16, 10), body, 0, 0, 0).scale.set(3.0, 1.15, 1.2); M(new THREE.SphereGeometry(1, 12, 8), dark, -2.2, 0.25, 0).scale.set(1.0, 0.7, 1.0);   /* the cabin and its windscreen (nose toward -x) */
  M(new THREE.BoxGeometry(2.4, 0.18, 2.42), pale, 0.4, -0.1, 0);
  const boom = M(new THREE.CylinderGeometry(0.22, 0.42, 6.2, 8), body, 5.6, 0.35, 0); boom.rotation.z = PI / 2;
  M(new THREE.BoxGeometry(0.9, 1.6, 0.12), body, 8.5, 1.0, 0).rotation.z = -0.35; M(new THREE.BoxGeometry(1.6, 0.08, 0.5), body, 8.0, 0.4, 0);
  M(new THREE.BoxGeometry(1.4, 0.5, 1.0), body, 0.4, 1.25, 0); M(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 6), dark, 0.4, 1.7, 0);
  for (const s of [-1, 1]) { M(new THREE.BoxGeometry(3.6, 0.08, 0.08), dark, 0, -1.45, s * 1.0); for (const x of [-0.9, 0.9]) M(new THREE.BoxGeometry(0.06, 0.4, 0.06), dark, x, -1.25, s * 1.0); }   /* skids */
  const rotor = new THREE.Group(); rotor.position.set(0.4, 2.0, 0); g.add(rotor);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.05, 0.42), dark); b.position.x = 3.45; const a = new THREE.Group(); a.rotation.y = i * PI / 2; a.add(b); rotor.add(a); }
  const tail = new THREE.Group(); tail.position.set(8.6, 1.2, 0.2); g.add(tail);
  for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.05), dark); b.rotation.x = i * PI / 2; tail.add(b); }
  g.userData = { rotor, tail, helicopter: true };
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.noBatch = true; } });
  g.name = 'helicopter'; g.visible = false; return g;
}
export const loadHelicopter = () => loadProps(['heli']);
/* the Bell 412 model (nose -x, skids at y = -1.6, hub at the top of the mast) with the two rotors as groups the existing spinRotors turns */
function makeModelHelicopter() {
  const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.3, metalness: 0.4 });
  const hold = new THREE.Group(); hold.position.y = -1.6; g.add(hold);
  const fill = () => { const m = propModel('heli'); if (m) hold.add(m); }; if (!propModel('heli')) loadProps(['heli']).then(fill); else fill();
  const rotor = new THREE.Group(); rotor.position.set(HUB[0], HUB[1] - 1.6, 0); g.add(rotor);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.04, 0.34), dark); b.position.x = 3.45; const a = new THREE.Group(); a.rotation.y = i * PI / 2; a.add(b); rotor.add(a); }
  const tail = new THREE.Group(); tail.position.set(TAIL[0], TAIL[1] - 1.6, TAIL[2]); g.add(tail);
  for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.04), dark); b.rotation.x = i * PI / 2; tail.add(b); }
  g.userData = { rotor, tail, helicopter: true };
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.noBatch = true; } });
  g.name = 'helicopter'; g.visible = false; return g;
}
const HUB = [-2.3, 3.62], TAIL = [6.1, 3.6, 0.3];   /* measured on the packed model: the top of the mast, and the tail rotor's centre (metres from the model's middle) */
/* the rotors turn at a steady rate, whatever the frame rate */
export function spinRotors(H, dt) { H.userData.rotor.rotation.y += 54 * dt; H.userData.tail.rotation.z += 78 * dt; }
const _v = new THREE.Vector3();
/* k of the way from A to B (THREE.Vector3s), nose toward B and a little nose-down, with a slight bank */
export function flyAlong(H, A, B, k, bank = 0.08) {
  H.position.lerpVectors(A, B, Math.max(0, Math.min(1, k)));
  _v.copy(B); H.lookAt(_v); H.rotateY(PI / 2); H.rotateZ(0.12); H.rotateX(bank);
}
/* a low rotor thump (about 10.5 beats a second) on soft brown noise. Returns { level(v, tc), stop() }; silent until level() is called. */
export function rotorSound() {
  /* A helicopter you can place (owner, 29 November 2026: "We need that effect for depth"). Three layers: the low rotor thump (brown noise chopped at the blade
     rate), the sharper blade slap (band-passed noise on the same chop, heard only when near), and a faint turbine whine. at(position, camera, dt) places it:
     louder and brighter as it nears (the low-pass opens), panned to where it is on screen, and pitched up as it comes in and down as it goes (Doppler).
     level(v) is still there for a sound with no place (it was the only control). */
  const c = AU.ctx; if (!c) return { level() {}, at() {}, muffle() {}, stop() {} };
  const lp = c.createBiquadFilter(), am = c.createGain(), lv = c.createGain(), o = c.createOscillator(), og = c.createGain(), src = noiseSrc('brown');
  const pan = c.createStereoPanner ? c.createStereoPanner() : null, out = c.createGain(), hush = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 420; am.gain.value = 0.5; lv.gain.value = 0; o.frequency.value = 10.5; og.gain.value = 0.5;
  hush.type = 'lowpass'; hush.frequency.value = 18000;   /* muffle(): through a closed curtain or a wall */
  o.connect(og); og.connect(am.gain); o.start(); src.connect(lp); lp.connect(am); am.connect(lv);
  /* blade slap: white noise round 1.4 kHz, on the same chop, faded in when near */
  const ws = noiseSrc('white'), bp = c.createBiquadFilter(), sam = c.createGain(), sg = c.createGain(), og2 = c.createGain(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 1.2;
  sam.gain.value = 0.3; og2.gain.value = 0.7; o.connect(og2); og2.connect(sam.gain); ws.connect(bp); bp.connect(sam); sam.connect(sg); sg.gain.value = 0; sg.connect(lv);
  /* turbine whine */
  const wh = c.createOscillator(), wg = c.createGain(); wh.type = 'triangle'; wh.frequency.value = 1150; wg.gain.value = 0; wh.connect(wg); wg.connect(lv); wh.start();
  lv.connect(hush); if (pan) { hush.connect(pan); pan.connect(out); } else hush.connect(out); out.connect(AU.master);
  /* a recorded rotor loop (CC0, engine/sfx.js) joins the code-made thump as soon as the kit has arrived, through its own low-pass that opens as the helicopter nears; level, at, muffle and the Doppler all work on it too */
  const slp = c.createBiquadFilter(); slp.type = 'lowpass'; slp.frequency.value = 600; slp.connect(lv); let samp = null;
  const attach = () => { if (samp || !sfxReady()) return; samp = sfxLoop('heli_loop', { dest: slp, vol: 1.8 }); if (samp) am.gain.value = 0.18; };
  let lastD = null; const v = new THREE.Vector3(), r = new THREE.Vector3();
  return {
    level(x, tc = 0.3) { attach(); lv.gain.setTargetAtTime(Math.max(0, x) * 0.45, c.currentTime, tc); },
    at(pos, cam, dt = 1 / 30, { far = 260, gain = 1 } = {}) {
      attach(); const t = c.currentTime, d = cam.position.distanceTo(pos), near = Math.max(0, 1 - d / far), k = near * near;
      lv.gain.setTargetAtTime(k * 0.55 * gain, t, 0.15); lp.frequency.setTargetAtTime(260 + 1100 * k, t, 0.2); sg.gain.setTargetAtTime(Math.pow(near, 3) * 0.5, t, 0.15); wg.gain.setTargetAtTime(Math.pow(near, 4) * 0.012, t, 0.2);
      if (pan) { v.copy(pos).sub(cam.position).normalize(); r.set(1, 0, 0).applyQuaternion(cam.quaternion); pan.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, v.dot(r))), t, 0.1); }
      const vr = lastD === null || dt <= 0 ? 0 : (d - lastD) / dt; lastD = d; const dop = Math.max(0.8, Math.min(1.25, 343 / (343 + vr)));   /* + going away, - coming in */
      o.frequency.setTargetAtTime(10.5 * dop, t, 0.1); wh.frequency.setTargetAtTime(1150 * dop, t, 0.1); bp.frequency.setTargetAtTime(1400 * dop, t, 0.1);
      if (samp) { samp.src.playbackRate.setTargetAtTime(dop, t, 0.1); slp.frequency.setTargetAtTime(500 + 5500 * k, t, 0.2); }
    },
    muffle(k, tc = 0.4) { hush.frequency.setTargetAtTime(18000 - 17400 * Math.max(0, Math.min(1, k)), c.currentTime, tc); },
    stop() { lv.gain.setTargetAtTime(0, c.currentTime, 0.4); setTimeout(() => { try { if (samp) samp.stop(); o.stop(); wh.stop(); src.disconnect(); ws.disconnect(); out.disconnect(); } catch (e) { /* already stopped */ } }, 1500); },
  };
}
