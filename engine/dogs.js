/* engine/dogs.js: a brown yard dog for any game (owner, 28 November 2026: "what about other animals like dogs.. roam sparingly and in appropriate places",
   "a dog you would have found common in jamaica (regular brown dog)").
   The body is "Dog animated" by MAXDESIGN-3D (Sketchfab, CC BY 4.0: credit it in each game that shows it; shared/sources/animals/LICENSE.md): a lean,
   short-coated tan mongrel, packed by tools/animals/pack_animals.mjs as shared/models/dog.js. Its one clip holds a walk and a standing pause; the walk
   loop (5.7 s to 7.067 s) and the standing part (1.6 s to 5.2 s, played forward and back) are cut out here.

     const d = yardDog({ points: [[x, z], ...], seed, scale, coat });   group.add(d);   each frame: d.userData.tick(t, dt)
   The dog walks from point to point (straight lines: choose points with open ground between them, away from where the story's people stand and walk),
   and stands a while at each, looking about. It is drawn when its model has arrived; if the model cannot be fetched there is simply no dog.
   A film can call the dog: d.userData.goTo(x, z, face, pace) walks it (pace: metres a second, a trot when it is faster than its walk) straight to (x, z) and keeps it standing there, turned to `face` (a yaw; the model
   faces +z), till d.userData.release() lets it wander again ("Even the dog comes to look", Independence 1962). Choose a spot with open ground.
   Use it sparingly: one dog in a yard or a lane. Never in a scene of grief or threat, and not in a place before its own sources are read (rule 3). */
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { model } from './loader.js';
import { AU } from './audio.js';
import { sfx } from './sfx.js';

const FPS = 30, WALK = [5.7, 7.0667], STAND = [1.6, 5.2], STRIDE = 0.66;   /* STRIDE: model units a planted paw sweeps back in one walk loop */
let tpl = null, loading = null;
export function loadDog() { return (loading ||= model('dog').then((g) => { const sc = g.scene || g, clip = g.animations[0]; sc.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material.metalness = 0; o.material.roughness = 0.85; o.material.userData.noGrain = true; } });
  tpl = { scene: sc, walk: THREE.AnimationUtils.subclip(clip, 'walk', Math.round(WALK[0] * FPS), Math.round(WALK[1] * FPS), FPS), stand: THREE.AnimationUtils.subclip(clip, 'stand', Math.round(STAND[0] * FPS), Math.round(STAND[1] * FPS), FPS) }; return tpl; }).catch(() => null)); }
const _p = new THREE.Vector3();
const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };

export function yardDog({ points = [[0, 0], [3, 0]], seed = 1, scale = 0.62, coat = null, speed = 0.75 } = {}) {
  const g = new THREE.Group(); g.name = 'yard dog'; g.userData.noBatch = true; g.userData.soft = true; g.position.set(points[0][0], 0, points[0][1]);
  const r = rngOf(seed * 9173 + 11), S = { i: 0, wait: 1 + r() * 3, mode: 'stand', mx: null, walk: null, stand: null, yaw: r() * 6.28, last: null };
  g.rotation.y = S.yaw;
  loadDog().then((T) => { if (!T) return; const body = SkeletonUtils.clone(T.scene); body.scale.setScalar(scale); g.add(body);
    if (coat !== null) body.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set(coat); } });
    S.mx = new THREE.AnimationMixer(body); S.walk = S.mx.clipAction(T.walk); S.stand = S.mx.clipAction(T.stand); S.stand.setLoop(THREE.LoopPingPong, Infinity); S.stand.play(); S.walk.play(); S.walk.setEffectiveWeight(0);
    S.walk.timeScale = S.walk0 = speed / (STRIDE * scale / T.walk.duration); });   /* one walk loop covers STRIDE x scale metres: the paws do not slide */
  g.userData.tick = (t, dt) => {
    if (S.last !== null && dt === undefined) dt = Math.min(0.1, t - S.last); S.last = t; dt = Math.min(0.1, dt || 0.016);
    /* a yard dog barks now and then, a recorded bark (engine/sfx.js) placed where the dog is, and only when you are within earshot (never a growl: this dog is no threat) */
    S.voice = (S.voice ?? 6 + r() * 12) - dt;
    if (S.voice <= 0) { S.voice = 18 + r() * 28; const cam = AU.listener; if (cam && g.visible && g.parent) { g.getWorldPosition(_p); if (_p.distanceTo(cam.position) < 22) { sfx('dog_bark', { at: _p, range: 26, vol: 1 }); if (r() < 0.5) sfx('dog_bark', { at: _p, range: 26, vol: 0.9, delay: 0.5 }); } } }
    const to = S.go ? S.go.to : points[(S.i + 1) % points.length], dx = to[0] - g.position.x, dz = to[1] - g.position.z, d = Math.hypot(dx, dz);
    if (S.go && S.mode === 'stand') { if (S.go.face !== undefined) { let da = S.go.face - S.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); S.yaw += Math.max(-2.2 * dt, Math.min(2.2 * dt, da)); g.rotation.y = S.yaw; } }   /* called: it stays, turning to look */
    else if (S.mode === 'stand') { S.wait -= dt; if (S.wait <= 0 && points.length > 1) S.mode = 'walk'; }
    else { const want = Math.atan2(dx, dz); let da = want - S.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); S.yaw += Math.max(-2.2 * dt, Math.min(2.2 * dt, da)); g.rotation.y = S.yaw;   /* the model faces +z */
      if (Math.abs(da) < 0.5) { const step = Math.min(d, (S.go && S.go.pace || speed) * dt); g.position.x += Math.sin(S.yaw) * step; g.position.z += Math.cos(S.yaw) * step; }
      if (d < 0.12) { if (S.go) S.mode = 'stand'; else { S.i = (S.i + 1) % points.length; S.mode = 'stand'; S.wait = 5 + r() * 9; } } }
    if (S.mx) { const w = S.walk.getEffectiveWeight(), aim = S.mode === 'walk' ? 1 : 0, k = Math.min(1, dt * 5); S.walk.setEffectiveWeight(w + (aim - w) * k); S.stand.setEffectiveWeight(1 - (w + (aim - w) * k)); S.mx.update(dt); }
  };
  g.userData.goTo = (x, z, face, pace) => { S.go = { to: [x, z], face, pace }; S.mode = 'walk'; if (S.walk) S.walk.timeScale = S.walk0 * (pace || speed) / speed; };
  g.userData.release = () => { if (!S.go) return; S.go = null; if (S.walk) S.walk.timeScale = S.walk0; S.mode = 'stand'; S.wait = 2 + r() * 3; };
  return g;
}
