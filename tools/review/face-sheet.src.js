/* tools/review/face-sheet.src.js: faces close up, one cell for each set of face shapes (docs/TALKING_FACES.md). Driven by face-sheet.mjs.
   Each row is one body, or one view of it; each column one "cell": a list of standard shapes and their weights, e.g. JawOpen:0.5+Smile:0.3.
   Drawn as the games draw a person: the game's own standing clip, skin lightened by 1.55 (owner rule 9), the same lights as the people sheet. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { repairLegacyVertexColours } from '../../engine/colours.js';
import { loadClips, clipFor, animate } from '../../engine/anim.js';
import { lightTalk } from '../../engine/look.js';

const q = new URLSearchParams(location.search), game = q.get('game'), ids = q.get('ids').split(','), anim = q.get('anim') || 'Idle';
const cells = (q.get('cells') || 'rest').split('|'), views = (q.get('views') || 'face').split(','), skinK = +(q.get('skin') || 1.55), hide = (q.get('hide') || '').split(',').filter(Boolean);
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const script = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('missing ' + src)); document.head.appendChild(s); });
async function model(dir, n) { await script(dir + n + '.js'); const b = atob(window.__models[n]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Promise((res, rej) => loader.parse(u.buffer, '', (g) => res(repairLegacyVertexColours(g)), rej)); }
const W = +(q.get('w') || 260), H = +(q.get('h') || 300), rows = ids.length * views.length, cv = document.createElement('canvas'); document.body.style.margin = 0; document.body.style.position = 'relative'; document.body.appendChild(cv);
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W * cells.length, H * rows); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(q.get('bg') ? +q.get('bg') : 0xb9c2c4);
scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x8a8068, +(q.get('hemi') || 1.25))); const sun = new THREE.DirectionalLight(0xfff2dc, +(q.get('sun') || 1.9)); scene.add(sun, sun.target);
const cam = new THREE.PerspectiveCamera(20, W / H, 0.02, 50);
const dir = (id) => id.includes('/') ? id.slice(0, id.lastIndexOf('/') + 1) : `../../games/${game}/site/models/`, nameOf = (id) => id.slice(id.lastIndexOf('/') + 1);
const label = (x, y, t) => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = `position:absolute;left:${x + 4}px;top:${y + 3}px;font:11px/1.2 sans-serif;color:#111;background:rgba(255,255,255,.72);padding:1px 4px;border-radius:3px;max-width:${W - 12}px`; document.body.appendChild(d); };
const ANG = { faceback: Math.PI, faceback34: 2.5, face: 0, face34: 0.62, faceside: Math.PI / 2, face34l: -0.62, faceup: 0, facedown: 0 };
(async () => {
  const clips = (await model(`../../games/${game}/site/models/`, q.get('anims') || 'anims')).animations; loadClips({ animations: clips }); const clip = clipFor(anim);
  const report = [];
  for (let r = 0; r < ids.length; r++) {
    const g = await model(dir(ids[r]), nameOf(ids[r])), m = g.scene; scene.add(m);
    const morphs = []; m.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = false; const nm = o.material.name || ''; if (hide.includes(nm) || hide.includes(o.name)) o.visible = false; if (nm === 'Skin') { o.material = o.material.clone(); o.material.color.multiplyScalar(skinK); } if (o.morphTargetDictionary) morphs.push(o); });
    report.push(nameOf(ids[r]) + ': ' + morphs.map((o) => o.name + '[' + Object.keys(o.morphTargetDictionary).length + ']').join(' '));
    if (clip) { const ctl = animate(m, anim); m.userData.anim = ctl; ctl.base.time = 0; ctl.mx.update(+(q.get('at') || 0.4)); }
    m.updateMatrixWorld(true);
    const bone = (n) => { let b = null; m.traverse((o) => { if (o.isBone && o.name.replace(/[:_]/g, '').toLowerCase() === 'mixamorig' + n) b = o; }); return b; };
    const head = bone('head').getWorldPosition(new THREE.Vector3()), top = bone('headtopend') ? bone('headtopend').getWorldPosition(new THREE.Vector3()) : head.clone().setY(head.y + 0.2);
    const fq = bone('head').getWorldQuaternion(new THREE.Quaternion()), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(fq).setY(0).normalize(), yaw = Math.atan2(fwd.x, fwd.z);
    const fc = head.clone().lerp(top, +(q.get('fy') || 0.46)).addScaledVector(new THREE.Vector3(fwd.z, 0, -fwd.x), +(q.get('fx') || 0)).addScaledVector(fwd, +(q.get('fz') || 0)), span = +(q.get('fs') || 0.3), d = span / 2 / Math.tan((cam.fov / 2) * Math.PI / 180);
    views.forEach((v, vi) => { const row = r * views.length + vi;
      cells.forEach((cell, c) => {
        for (const o of morphs) o.morphTargetInfluences.fill(0);
        if (cell !== 'rest') for (const part of cell.split('+')) { const [nm, w] = part.split(':'); let hit = false; for (const o of morphs) { const i = o.morphTargetDictionary[nm]; if (i !== undefined) { o.morphTargetInfluences[i] = w === undefined ? 1 : +w; hit = true; } } if (!hit) report.push('no shape ' + nm + ' on ' + nameOf(ids[r])); }
        const a = yaw + (ANG[v] || 0), upk = v === 'faceup' ? -0.12 : v === 'facedown' ? 0.12 : 0;
        const sideK = /side/.test(v) ? 0.06 : /34/.test(v) ? 0.03 : 0, cc = fc.clone().addScaledVector(fwd, sideK);   /* a face seen from the side is centred on the face, not on the middle of the head */
        cam.position.set(cc.x + Math.sin(a) * d, cc.y + upk, cc.z + Math.cos(a) * d); cam.lookAt(cc); sun.position.set(fc.x + Math.sin(a + 0.7) * 5, fc.y + 4, fc.z + Math.cos(a + 0.7) * 5); sun.target.position.copy(fc); sun.target.updateMatrixWorld();
        if (q.get('talk')) lightTalk(cam, head, +q.get('talk'));   /* talk=0.6: the film light a talk gives (engine/look.js) */
        renderer.setScissorTest(true); renderer.setViewport(c * W, (rows - 1 - row) * H, W, H); renderer.setScissor(c * W, (rows - 1 - row) * H, W, H); renderer.render(scene, cam);
        label(c * W, row * H, (c === 0 ? nameOf(ids[r]) + ' ' + v + ': ' : '') + cell);
      }); });
    scene.remove(m);
  }
  document.body.dataset.report = report.join('\n'); document.title = 'SHEET done';
})().catch((e) => { document.title = 'SHEET error ' + e.message; });
