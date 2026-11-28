/* tools/flora/preview.src.js: every kind of shared tree in a row, in plain daylight, to look at (see tools/flora/preview.mjs) */
import * as THREE from 'three';
import { makeTree } from '../../engine/flora.js';
import { hillRange, woodedHill } from '../../engine/hills.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9cc8e8); scene.fog = new THREE.Fog(0xb8d4e8, 60, 220);
scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x6a7a4a, 1.5)); const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.position.set(30, 50, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 150 }); sun.shadow.bias = -0.0005; scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x6f8f4a, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const kinds = (q.get('kinds') || 'broad,mango,poinciana,cotton,plane,palm,bush').split(','), seeds = +(q.get('seeds') || 2), gap = +(q.get('gap') || 11);
let tris = 0;
kinds.forEach((kind, i) => { for (let s = 0; s < seeds; s++) { const h = kind === 'bush' ? 1.2 : kind === 'cotton' ? 13 : kind === 'palm' ? 6.5 + s : +(q.get('h') || 6) + s, t = makeTree({ kind, h, seed: 3 + s * 5 + i }); t.position.set((i - (kinds.length - 1) / 2) * gap, 0, -s * 13); scene.add(t); t.traverse((o) => { if (o.isMesh) tris += o.geometry.index.count / 3; });
  const man = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.7, 0.25), new THREE.MeshStandardMaterial({ color: 0xb04030 })); man.position.set(t.position.x + 1.6, 0.85, t.position.z + 1); man.castShadow = true; scene.add(man); } });
if (q.has('hills')) { scene.add(hillRange({ radius: +(q.get('hr') || 150), depth: 110, height: +(q.get('hh') || 55), seed: 5, gaps: [Math.PI / 2] })); for (let i = 0; i < 4; i++) { const h = woodedHill(18 + i * 5, 16 + i * 4, 3 + i); h.position.set(-60 + i * 40, 0, -55); scene.add(h); } }
const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 50), W / H, 0.1, 500), c = (q.get('c') || '0,7,34').split(',').map(Number), l = (q.get('l') || '0,5,0').split(',').map(Number); cam.position.set(...c); cam.lookAt(...l);
document.title = 'tris ' + tris;
const draw = () => { renderer.render(scene, cam); requestAnimationFrame(draw); }; draw();
