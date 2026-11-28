/* tools/vehicles/preview.src.js: every road vehicle in a row, in plain daylight, to look at (see tools/vehicles/preview.mjs) */
import * as THREE from 'three';
import * as RC from '../../engine/roadcars.js';
import * as KV from '../../games/selassie/src/kingston-vehicles.js';
import * as TV from '../../games/tivoli/src/vehicles.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.shadowMap.enabled = true; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xa8cce8);
scene.add(new THREE.HemisphereLight(0xdfeeff, 0x8a8a7a, 1.6)); const sun = new THREE.DirectionalLight(0xfff4e0, 2.2); sun.position.set(12, 20, 14); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); sun.shadow.mapSize.set(2048, 2048); scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x8a8a84, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const ALL = {
  s60: () => RC.saloonCar({ era: '1960s', colour: 0x6a8aa0 }), s70: () => RC.saloonCar({ era: '1970s', colour: 0x8a2a2a }), s80: () => RC.saloonCar({ era: '1980s', colour: 0xd8d2c0 }), smod: () => RC.saloonCar({ era: 'modern', colour: 0x9aa2a8 }),
  bus: () => RC.bus({}), van: () => RC.van({}), lorry: () => RC.lorry({}), decker: () => RC.deckerBus({}), bonnet: () => RC.bonnetLorry({}),
  kcar: () => KV.car(), ktruck: () => KV.truck(), kbus: () => KV.cityBus(),
  tsedan: () => TV.sedan(), tmini: () => TV.minibus(),
  ...Object.fromEntries(Object.keys(RC.MODELS || {}).map((k) => [k, () => RC.car(k)])),
};
const want = (q.get('v') || Object.keys(ALL).join(',')).split(','), cols = +(q.get('cols') || 5), gx = +(q.get('gx') || 7), gz = +(q.get('gz') || 6);
want.forEach((k, i) => { let v; try { v = ALL[k](); } catch (e) { console.error(k, e); return; } v.position.set((i % cols - (Math.min(cols, want.length) - 1) / 2) * gx, 0, -Math.floor(i / cols) * gz); v.rotation.y = +(q.get('ry') || 0.5); v.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(v);
  const man = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.7, 0.25), new THREE.MeshStandardMaterial({ color: 0x3a5a8a })); man.position.set(v.position.x - 2.6, 0.85, v.position.z + 1.6); scene.add(man); });
const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 40), W / H, 0.1, 500), c = (q.get('c') || '0,6,22').split(',').map(Number), l = (q.get('l') || '0,0.8,-4').split(',').map(Number); cam.position.set(...c); cam.lookAt(...l);
const draw = () => { renderer.render(scene, cam); requestAnimationFrame(draw); }; draw();
