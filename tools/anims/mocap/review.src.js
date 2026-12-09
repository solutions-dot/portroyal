/* tools/anims/mocap/review.src.js: the source and retarget review page. Bundled and driven by tools/anims/mocap/review.mjs; also opened by hand:
     http://localhost:8765/build/mocap/review/index.html?run=build/mocap/<name>&clip=<Clip>&game=port-royal&body=galdy
   Left: the captured skeleton, drawn from the BVH itself. Right: the dressed body playing the baked clip. One playhead, at 1x, a fixed ground grid and the
   capture's own travel and turns, so cropping or a speed change cannot hide a retarget problem. Modes:
     capture   the baked clip as it is, root motion included (the plain retarget)
     game      the engine's own player (engine/anim.js animate: hands kept clear of the clothes, its stance and finger fixes), moved along the clip's own path,
               feet set on the ground by groundFeet: what a game would show if it moved the body that way
   window.__seek(t) poses both at time t and draws; window.__review holds the clip's report. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { repairLegacyVertexColours } from '../../../engine/colours.js';
import { loadClips, animate, groundFeet, mixers, handPose } from '../../../engine/anim.js';
import { gripTick } from '../../../engine/grip.js';
import '../../../engine/look.js';
import { parseBvh, pose, localQ, localP, headingOf, qrot, qyaw, qmul } from './bvh.mjs';

const q = new URLSearchParams(location.search), run = q.get('run'), clipName = q.get('clip'), game = q.get('game') || 'port-royal', bodyId = q.get('body') || 'galdy';
/* hand experiments (6 December 2026, owner: "the hands lay lazy"): k1 scales the knuckle curl the engine gives every clip (engine/anim.js restFingers), c2 and c3 add a curl to each finger's second and third joint that grows from the index to the little finger (a relaxed hand curls in a cascade), th bends the thumb. Review only: nothing here reaches a game. */
globalThis.__k1 = +(q.get('k1') || 1); if (q.get('lx')) globalThis.__lazyX = q.get('lx').split('_').map(Number);
const CASCADE = { Index: 0.35, Middle: 0.7, Ring: 1.0, Pinky: 1.25 };
let mode = q.get('mode') || 'capture'; const W = +(q.get('w') || 1280), H = +(q.get('h') || 720), view = q.get('view') || 'side';
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const script = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('missing ' + src)); document.head.appendChild(s); });
const parse = (buf) => new Promise((res, rej) => loader.parse(buf, '', (g) => res(repairLegacyVertexColours(g)), rej));
async function packed(dir, n) { await script(dir + n + '.js'); const b = atob(window.__models[n]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return parse(u.buffer); }
const root = '../../../';

document.body.style.cssText = 'margin:0;background:#20262a;font:14px system-ui,sans-serif;color:#eee;overflow:hidden';
const cv = document.createElement('canvas'); document.body.appendChild(cv);
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace;
const ui = document.createElement('div'); ui.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`; document.body.appendChild(ui);
const label = (x, y, txt, size = 18) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:${size}px;font-weight:600;text-shadow:0 1px 3px #000`; d.textContent = txt; ui.appendChild(d); return d; };
const bar = document.createElement('div'); bar.style.cssText = `position:absolute;left:0;top:${H}px;width:${W}px;padding:6px;display:flex;gap:8px;align-items:center;background:#111`; document.body.appendChild(bar);

function world(bg) {
  const s = new THREE.Scene(); s.background = new THREE.Color(bg);
  s.add(new THREE.HemisphereLight(0xdfe8f2, 0x8a8068, 1.25)); const sun = new THREE.DirectionalLight(0xfff2dc, 1.9); sun.position.set(3, 6, 4); s.add(sun);
  const g = new THREE.GridHelper(40, 80, 0x55606a, 0x3c454c); s.add(g); const g2 = new THREE.GridHelper(40, 8, 0x8899aa, 0x8899aa); g2.position.y = 0.002; s.add(g2);
  const o = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.12, 24), new THREE.MeshBasicMaterial({ color: 0xffcc33 })); o.rotation.x = -Math.PI / 2; o.position.y = 0.004; s.add(o);   /* where the take starts */
  return s;
}
(async () => {
  const report = await (await fetch(`${root}${run}/report.json`)).json(), info = report.clips[clipName]; if (!info) throw new Error(`no clip ${clipName} in ${run}`);
  const takeJ = await (await fetch(`${root}${run}/takes/${clipName}.json`)).json();
  const srcInfo = report.inputs[info.source], bvh = parseBvh(await (await fetch(`${root}${srcInfo.file}`)).text(), { name: info.source, rig: srcInfo.rig });
  /* the captured skeleton, turned and moved the way the bake turned it (prep.mjs: the slice's first frame faces +z and stands on the origin) */
  const [a, b] = info.frames, S = srcInfo.units === 'm' ? 1 : srcInfo.units === 'cmu' ? 0.0254 / 0.45 : 0.01, yaw0 = headingOf(localQ(bvh, 0, a)), un = qyaw(-yaw0), r0 = localP(bvh, 0, a, S), dur = (b - a) / bvh.fps;
  const sceneL = world(0x2b3238), sceneR = world(0x2b3238), joints = bvh.joints;
  const segs = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff })); segs.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(joints.length * 6), 3)); segs.frustumCulled = false; sceneL.add(segs);
  const dots = joints.map((j) => { const m = new THREE.Mesh(new THREE.SphereGeometry(/Left/.test(j.name) ? 0.03 : 0.024, 10, 8), new THREE.MeshLambertMaterial({ color: /Left/.test(j.name) ? 0x4fa3ff : /Right/.test(j.name) ? 0xff6a4f : 0xdddddd })); sceneL.add(m); return m; });
  const srcAt = (t) => { const f = Math.min(b, Math.max(a, a + t * bvh.fps)), f0 = Math.floor(f), f1 = Math.min(b, f0 + 1), k = f - f0, P0 = pose(bvh, f0, S).p, P1 = pose(bvh, f1, S).p;
    return P0.map((p, i) => { const v = [p[0] + (P1[i][0] - p[0]) * k - r0[0], p[1] + (P1[i][1] - p[1]) * k, p[2] + (P1[i][2] - p[2]) * k - r0[2]], r = qrot(un, [v[0], 0, v[2]]); return [r[0], v[1], r[2]]; }); };
  /* the dressed body: the game's own model file and clip library, plus the baked clips */
  const lib = (await packed(`${root}shared/models/`, 'anims')).animations, baked = (await parse(await (await fetch(`${root}${run}/review.glb`)).arrayBuffer())).animations;
  const clip = baked.find((c) => c.name === clipName); if (!clip) throw new Error(`${clipName} is not in review.glb`); loadClips({ animations: [...lib, ...baked] });
  const g = await packed(`${root}games/${game}/site/models/`, bodyId), m = g.scene; sceneR.add(m);
  m.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = false; if ((o.material.name || '') === 'Skin') { o.material = o.material.clone(); o.material.color.multiplyScalar(1.55); } });
  /* capture mode: the raw clip on its own mixer. game mode: the engine's controller, in place, moved along the raw clip's own hips path */
  const raw = new THREE.AnimationMixer(m), rawAct = raw.clipAction(clip); rawAct.setLoop(THREE.LoopOnce); rawAct.clampWhenFinished = true;
  const REST = new Map(); m.traverse((o) => { if (o.isBone) REST.set(o, o.quaternion.clone()); });   /* the bones before any clip: taken again after animate() fits the rig (below) */
  const ctl = animate(m, clipName); m.traverse((o) => { if (o.isBone) REST.set(o, o.quaternion.clone()); }); { const k = mixers.indexOf(ctl.mx); if (k >= 0) mixers.splice(k, 1); } ctl.mx.stopAllAction(); const gameAct = ctl.get(clipName); gameAct.setLoop(THREE.LoopOnce); gameAct.clampWhenFinished = true;
  { const c2 = +(q.get('c2') || 0), c3 = +(q.get('c3') || 0), th = +(q.get('th') || 0), Z = new THREE.Vector3(0, 0, 1), r = new THREE.Quaternion();
    if (c2 || c3 || th) m.traverse((o) => { if (!o.isBone) return; const k = /Hand(Index|Middle|Ring|Pinky)([23])$/.exec(o.name), t = /Hand(Thumb)([23])$/.exec(o.name), side = /Left/.test(o.name) ? -1 : 1;
      if (k) { r.setFromAxisAngle(Z, side * CASCADE[k[1]] * (k[2] === '2' ? c2 : c3)); o.quaternion.multiply(r); REST.set(o, o.quaternion.clone()); }
      else if (t && th) { r.setFromAxisAngle(Z, side * th); o.quaternion.multiply(r); REST.set(o, o.quaternion.clone()); } }); }
  const hipsTrack = clip.tracks.find((t) => /Hips\.position$/.test(t.name)), hipsBone = m.getObjectByName('mixamorigHips') || m.getObjectByName('mixamorig:Hips');
  const hipsParent = hipsBone.parent, tmp = new THREE.Vector3();
  const hipsWorld = (t) => { const v = hipsTrack.values, tm = hipsTrack.times; let i = 1; while (i < tm.length - 1 && tm[i] < t) i++; const k = Math.max(0, Math.min(1, (t - tm[i - 1]) / ((tm[i] - tm[i - 1]) || 1)));
    tmp.set(v[(i - 1) * 3] + (v[i * 3] - v[(i - 1) * 3]) * k, v[(i - 1) * 3 + 1], v[(i - 1) * 3 + 2] + (v[i * 3 + 2] - v[(i - 1) * 3 + 2]) * k); hipsParent.updateWorldMatrix(true, false); return tmp.clone().applyMatrix4(hipsParent.matrixWorld).sub(m.position); };
  const h0 = hipsWorld(0);
  /* cameras: the same framing of each figure, following its hips with a fixed offset, so the grid shows the travel */
  const camL = new THREE.PerspectiveCamera(30, (W / 2) / H, 0.05, 100), camR = camL.clone(), off = view === 'front' ? [0, 0.35, 5.2] : view === 'back' ? [0, 0.35, -5.2] : view === 'top' ? [0, 9, 0.01] : view === 'three' ? [3.6, 1.2, 3.6] : [5.2, 0.35, 0];
  /* zoom (URL zoom=3, look=0.85): a close shot, e.g. of the hands by the hips */
  const zoom = +(q.get('zoom') || 1), lookY = +(q.get('look') || (view === 'top' ? 0 : 0.8));
  const aim = (cam, x, z) => { cam.position.set(x + off[0] / zoom, lookY + 0.15 + off[1] / zoom, z + off[2] / zoom); cam.lookAt(x, lookY, z); };
  label(14, 10, 'Source: ' + (srcInfo.rig === 'cmu' ? 'CMU mocap database' : '100STYLE capture (CC BY 4.0, Mason, Starke, Komura)')); label(W / 2 + 14, 10, `Retarget: ${bodyId}, ${game}`);
  const cap = label(14, H - 64, '', 16), time = label(14, H - 36, '', 16), mlab = label(W / 2 + 14, H - 36, '', 16);
  cap.textContent = `${clipName} (${info.action}, ${info.status}) | ${info.source} frames ${a} to ${b} at ${bvh.fps.toFixed(0)} fps | 1x | ${view} view`;
  let T = 0, playing = false, last = 0;
  function seek(t) {
    T = Math.max(0, Math.min(dur, t)); const P = srcAt(T), pos = segs.geometry.attributes.position.array;
    joints.forEach((j, i) => { dots[i].position.set(...P[i]); const p = j.parent < 0 ? P[i] : P[j.parent]; pos.set([...p, ...P[i]], i * 6); }); segs.geometry.attributes.position.needsUpdate = true;
    if (mode === 'capture') { m.position.set(0, 0, 0); rawAct.reset().play(); rawAct.time = T; raw.update(0); m.updateMatrixWorld(true); }
    else { ctl.mx.stopAllAction(); gameAct.reset().play(); ctl.cur = gameAct; gameAct.time = T; ctl.mx.update(0); if (ctl.tick) ctl.tick(0); handPose(m, clipName, 1); const hw = hipsWorld(T); m.position.set(hw.x - h0.x, 0, hw.z - h0.z); m.userData.ground = 0; gripTick(m); if (!q.get('ng')) for (let k = 0; k < 12; k++) groundFeet(m);   /* the engine eases the body onto the floor over several frames (m.position.y += e * 0.7), so a pose set once from y = 0 must be settled the same way */ m.updateMatrixWorld(true); }
    const hb = hipsBone.getWorldPosition(new THREE.Vector3()); aim(camL, P[0][0], P[0][2]); aim(camR, hb.x, hb.z);
    time.textContent = `${T.toFixed(2)} s of ${dur.toFixed(2)} s`; mlab.textContent = mode === 'capture' ? 'capture: the baked clip, its own root motion' : 'game: engine player, hands kept clear, moved along the clip path, feet grounded';
    renderer.setScissorTest(true); renderer.setViewport(0, 0, W / 2, H); renderer.setScissor(0, 0, W / 2, H); renderer.render(sceneL, camL);
    renderer.setViewport(W / 2, 0, W / 2, H); renderer.setScissor(W / 2, 0, W / 2, H); renderer.render(sceneR, camR);
    slider.value = String(T / dur);
  }
  const btn = (txt, fn) => { const e = document.createElement('button'); e.textContent = txt; e.onclick = fn; bar.appendChild(e); return e; };
  const play = btn('Play', () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; last = performance.now(); if (playing && T >= dur) T = 0; });
  btn('Replay', () => { T = 0; playing = true; play.textContent = 'Pause'; last = performance.now(); seek(0); });
  const slider = document.createElement('input'); slider.type = 'range'; slider.min = 0; slider.max = 1; slider.step = 0.0005; slider.style.flex = '1'; slider.oninput = () => { playing = false; play.textContent = 'Play'; seek(+slider.value * dur); }; bar.appendChild(slider);
  const sel = document.createElement('select'); for (const k of ['capture', 'game']) { const o = document.createElement('option'); o.value = o.textContent = k; o.selected = k === mode; sel.appendChild(o); } sel.onchange = () => { mode = sel.value; seek(T); }; bar.appendChild(sel);
  const loop = () => { if (playing) { const now = performance.now(); T += (now - last) / 1000; last = now; if (T >= dur) { T = dur; playing = false; play.textContent = 'Play'; } seek(T); } requestAnimationFrame(loop); };
  window.__seek = (t, md) => { if (md) mode = md; seek(t); return T; }; window.__review = { info, dur, takeInfo: takeJ.info };
  /* how far the engine's hand guard (lapHands) has to bend each elbow: the forearm as the clip poses it against the forearm after the game player, in degrees.
     A clip whose hands already hang clear of the clothes leaves it near 0, and the palms keep the turn the performer gave them. */
  window.__lap = (n = 120, t0 = 0, t1 = dur) => { const keep = mode, res = { Left: { max: 0, mean: 0, over5: 0 }, Right: { max: 0, mean: 0, over5: 0 }, samples: n + 1, worst: [] };
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n;
      mode = 'capture'; seek(t); const q0 = Object.fromEntries(['Left', 'Right'].map((S) => [S, bone(S + 'ForeArm').quaternion.clone()]));
      mode = 'game'; seek(t);
      for (const S of ['Left', 'Right']) { const d = 2 * Math.acos(Math.min(1, Math.abs(q0[S].dot(bone(S + 'ForeArm').quaternion)))) * 180 / Math.PI; res[S].max = Math.max(res[S].max, d); res[S].mean += d / (n + 1); if (d > 5) res[S].over5++; res.worst.push([+d.toFixed(1), S, +t.toFixed(2)]); } }
    for (const S of ['Left', 'Right']) { res[S].max = +res[S].max.toFixed(1); res[S].mean = +res[S].mean.toFixed(1); }
    res.worst = res.worst.sort((x, y) => y[0] - x[0]).slice(0, 6); mode = keep; seek(0); return res; };
  /* the thigh radius the engine's hand guard measures on this body (the same rule as lapSetup in engine/anim.js, read only), in metres */
  window.__lapR = () => { m.updateMatrixWorld(true); const cl = []; m.traverse((o) => { if (o.isSkinnedMesh && /^(SkirtSeat|Skirt|Breeches|Apron|JacketSkirt|CoatSkirt)/.test(o.name)) cl.push(o); }); const v = new THREE.Vector3(), out = {};
    for (const S of ['Left', 'Right']) { const O = S === 'Left' ? 'Right' : 'Left', A = bone(S + 'UpLeg').getWorldPosition(new THREE.Vector3()), K = bone(S + 'Leg').getWorldPosition(new THREE.Vector3()), A2 = bone(O + 'UpLeg').getWorldPosition(new THREE.Vector3()), ax = K.clone().sub(A), L2 = ax.lengthSq(), ds = [];
      for (const o of cl) { const n = o.geometry.attributes.position.count, step = Math.max(1, n >> 11); for (let i = 0; i < n; i += step) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); const t = v.clone().sub(A).dot(ax) / L2; if (t < 0.25 || t > 0.9) continue; if (v.distanceTo(A2) < v.distanceTo(A) - 0.02) continue; ds.push(v.distanceTo(A.clone().addScaledVector(ax, t))); } }
      ds.sort((a, b) => a - b); const q = (f) => ds[Math.min(ds.length - 1, Math.floor(ds.length * f))], flare = q(0.85) - q(0.6) > 0.025;
      out[S] = { R: +(cl.some((o) => /^Apron/.test(o.name)) || flare ? q(0.85) : q(0.6)).toFixed(4), flare, q60: +q(0.6).toFixed(4), q85: +q(0.85).toFixed(4), hipWidth: +A.distanceTo(A2).toFixed(4) }; }
    out.jacket = cl.some((o) => /^(JacketSkirt|CoatSkirt)/.test(o.name)); out.skirt = cl.some((o) => /^(SkirtSeat|Skirt)/.test(o.name)); return out; };
  window.__probe = () => { m.updateMatrixWorld(true); const V = skinned(), hips = bone('Hips'), inv = hips.matrixWorld.clone().invert(), loc = (x) => x.clone().applyMatrix4(inv), out = [];
    for (const S of ['Left', 'Right']) for (const b of handPts(S)) { const P = b.getWorldPosition(new THREE.Vector3()); let best = null, bd = 0.0064;
      for (const v of V) { const d = (v[0] - P.x) ** 2 + (v[1] - P.y) ** 2 + (v[2] - P.z) ** 2; if (d < bd) { bd = d; best = v; } } if (!best) continue;
      const nl = Math.hypot(best[3], best[4], best[5]), s = ((P.x - best[0]) * best[3] + (P.y - best[1]) * best[4] + (P.z - best[2]) * best[5]) / nl, f = (v) => v.toArray().map((x) => +x.toFixed(3));
      out.push(`${b.name.replace(/mixamorig:?/, '')} depth ${(-s * 100).toFixed(1)} cm, point ${f(loc(P))} vertex ${f(loc(new THREE.Vector3(best[0], best[1], best[2])))} of ${best[6]}, normal ${[best[3] / nl, best[4] / nl, best[5] / nl].map((x) => x.toFixed(2))}`); }
    return out.join('\n'); };
  /* the clothes round the body, in the hips' own frame at rest pose height bands: half-width, front and back, in metres (to size the body line in clear.mjs) */
  window.__torso = () => { const keep = mode; mode = 'capture'; seek(0); m.updateMatrixWorld(true); const V = skinned(), H = bone('Hips').getWorldPosition(new THREE.Vector3()), fw = new THREE.Vector3(0, 0, 1).applyQuaternion(bone('Hips').getWorldQuaternion(new THREE.Quaternion())); fw.y = 0; fw.normalize(); const rt = new THREE.Vector3().crossVectors(fw, new THREE.Vector3(0, 1, 0)), out = {};
    for (const [lo, hi] of [[-0.25, -0.1], [-0.1, 0], [0, 0.1], [0.1, 0.2], [0.2, 0.3]]) { let w = 0, f = 0, b = 0; for (const v of V) { if (!/^(Coat|Jacket|Shirt|Waistcoat|Vest|Dress|Gown|Skirt|Breeches|Trousers|Apron|Belt)/.test(v[6]) || /Skirt/.test(v[6]) && false) continue; const d = new THREE.Vector3(v[0] - H.x, v[1] - H.y, v[2] - H.z); if (d.y < lo || d.y > hi) continue; const x = d.dot(rt), z = d.dot(fw); if (Math.abs(x) > 0.3) continue; w = Math.max(w, Math.abs(x)); f = Math.max(f, z); b = Math.min(b, z); }
      out[`${lo}..${hi}`] = [+w.toFixed(3), +f.toFixed(3), +b.toFixed(3)]; } mode = keep; return out; };
  /* Arm and hand joints over a whole clip, on this body: each joint's turn from its rest split into swing and twist about the bone's own line (+y in our rig), how fast
     each hand and forearm turns, and how sharply that speed changes. Any clip: a baked one or one from the library (to see what a hand-made clip does on this rig).
     Returns per side the largest values and when they happen. */
  window.__joints = (name, fps = 60) => { const c = baked.find((x) => x.name === name) || lib.find((x) => x.name === name); if (!c) return { error: 'no clip ' + name };
    const mx = new THREE.AnimationMixer(m), act = mx.clipAction(c); act.setLoop(THREE.LoopOnce); act.clampWhenFinished = true; act.play();
    const Y = new THREE.Vector3(0, 1, 0), d = new THREE.Quaternion(), tw = new THREE.Quaternion(), sw = new THREE.Quaternion(), wq = new THREE.Quaternion();
    const split = (b) => { d.copy(REST.get(b)).invert().multiply(b.quaternion); const p = d.x * Y.x + d.y * Y.y + d.z * Y.z; tw.set(0, d.y * (p !== 0 ? 1 : 0), 0, d.w).normalize(); sw.copy(d).multiply(tw.clone().invert());
      const ang = (q) => 2 * Math.acos(Math.min(1, Math.abs(q.w))) * 180 / Math.PI, sAx = new THREE.Vector3(sw.x, sw.y, sw.z); if (sAx.lengthSq() > 1e-12) sAx.normalize(); return { swing: ang(sw), twist: ang(tw) * Math.sign(tw.y * tw.w || 1), axis: sAx }; };
    const N = Math.max(2, Math.round(c.duration * fps)), out = {}, prevQ = {}, prevV = {};
    const J = (S) => ({ arm: bone(S + 'Arm'), fore: bone(S + 'ForeArm'), hand: bone(S + 'Hand'), sh: bone(S + 'Shoulder') });
    for (const S of ['Left', 'Right']) out[S] = { wristSwing: [0, 0], wristTwist: [0, 0], foreTwist: [0, 0], armTwist: [0, 0], shrug: [0, 0], elbowBack: [0, 0], handSpeed: [0, 0], foreSpeed: [0, 0], handJerk: [0, 0], elbowAxis: null };
    const rows = [];
    for (let i = 0; i <= N; i++) { const t = Math.min(c.duration, i / fps); act.time = t; mx.update(0); m.updateMatrixWorld(true); const row = { t };
      for (const S of ['Left', 'Right']) { const j = J(S), o = out[S], put = (k, v) => { if (Math.abs(v) > Math.abs(o[k][0])) o[k] = [+v.toFixed(1), +t.toFixed(2)]; };
        const w = split(j.hand), f = split(j.fore), a = split(j.arm), sh = split(j.sh); put('wristSwing', w.swing); put('wristTwist', w.twist); put('foreTwist', f.twist); put('armTwist', a.twist); put('shrug', sh.swing);
        const pA = j.arm.getWorldPosition(new THREE.Vector3()), pF = j.fore.getWorldPosition(new THREE.Vector3()), pH = j.hand.getWorldPosition(new THREE.Vector3());
        row[S] = { f, w, ua: pF.clone().sub(pA).normalize(), fa: pH.clone().sub(pF).normalize() };
        for (const [k, b] of [['hand', j.hand], ['fore', j.fore]]) { b.getWorldQuaternion(wq); const key = S + k; if (prevQ[key]) { const v = 2 * Math.acos(Math.min(1, Math.abs(wq.dot(prevQ[key])))) * 180 / Math.PI * fps; put(k + 'Speed', v); if (k === 'hand' && prevV[key] !== undefined) put('handJerk', Math.abs(v - prevV[key]) * fps); prevV[key] = v; } prevQ[key] = wq.clone(); } } rows.push(row); }
    /* the elbow bends one way: the swing axis of its most bent moment is the way it bends; a moment whose axis points the other way, by more than 8 degrees, bends it backward */
    for (const S of ['Left', 'Right']) { let ref = null, big = 0; for (const r of rows) if (r[S].f.swing > big) { big = r[S].f.swing; ref = r[S].f.axis.clone(); }
      if (ref && big > 15) for (const r of rows) if (r[S].f.swing > 8 && r[S].f.axis.dot(ref) < -0.3 && r[S].f.swing > Math.abs(out[S].elbowBack[0])) out[S].elbowBack = [+r[S].f.swing.toFixed(1), +r.t.toFixed(2)];
      out[S].elbowMax = +big.toFixed(1);
      /* true hyperextension, from the bones' own lines: the bend's plane at the most bent moment, and any moment bent the other way through that plane */
      let n = null, nb = 0; for (const r of rows) { const c = new THREE.Vector3().crossVectors(r[S].ua, r[S].fa); if (c.length() > nb) { nb = c.length(); n = c.clone().normalize(); } }
      out[S].hyper = [0, 0]; if (n && nb > 0.25) for (const r of rows) { const c = new THREE.Vector3().crossVectors(r[S].ua, r[S].fa), a = Math.asin(Math.min(1, c.length())) * 180 / Math.PI; if (c.dot(n) < 0 && a > out[S].hyper[0]) out[S].hyper = [+a.toFixed(1), +r.t.toFixed(2)]; } }
    act.stop(); mx.uncacheRoot(m); seek(T); return { name, duration: +c.duration.toFixed(2), ...out }; };
  /* where the thumb's tip sits in the hand's own axes, averaged over a clip: along the hand (a share of wrist to middle fingertip), toward the thumb side and out of the
     palm, in cm (to set THUMB in clear.mjs from the hand the clip really wears) */
  window.__thumb = (name, S = 'Right') => { const c = baked.find((x) => x.name === name) || lib.find((x) => x.name === name), mx = new THREE.AnimationMixer(m), act = mx.clipAction(c); act.play();
    const P = (n) => bone(S + n).getWorldPosition(new THREE.Vector3()), acc = [0, 0, 0, 0]; let k = 0;
    for (let t = 0; t < c.duration; t += c.duration / 20) { act.time = t; mx.update(0); m.updateMatrixWorld(true);
      const w = P('Hand'), mid = P('HandMiddle3'), t3 = P('HandThumb3'), t2 = P('HandThumb2'), tip = t3.clone().addScaledVector(t3.clone().sub(t2), 0.8), L = mid.distanceTo(w) * 1.25;
      const al = mid.clone().sub(w).normalize(), side = P('HandIndex1').sub(P('HandPinky1')); side.addScaledVector(al, -side.dot(al)).normalize(); const nrm = new THREE.Vector3().crossVectors(al, side);
      const d = tip.sub(w); acc[0] += d.dot(al) / L; acc[1] += d.dot(side) * 100; acc[2] += d.dot(nrm) * 100; acc[3] += L * 100; k++; }
    act.stop(); mx.uncacheRoot(m); seek(T); return { name, along: +(acc[0] / k).toFixed(3), thumbSide: +(acc[1] / k).toFixed(2), normal: +(acc[2] / k).toFixed(2), handCm: +(acc[3] / k).toFixed(1) }; };
  /* which way each palm faces over a clip: `up` is how far the palm turns to the sky (1 straight up), `away` how far it turns from the body's middle (1 straight out),
     and `back` the wrist bent back (the back of the hand toward the forearm's back), in degrees. Worst moments, per hand. */
  window.__palm = (name, fps = 30) => { const c = baked.find((x) => x.name === name) || lib.find((x) => x.name === name); if (!c) return { error: 'no clip ' + name };
    const mx = new THREE.AnimationMixer(m), act = mx.clipAction(c); act.play(); const P = (n) => bone(n).getWorldPosition(new THREE.Vector3()), out = {};
    for (const S of ['Left', 'Right']) out[S] = { up: [-1, 0], away: [-1, 0], back: [0, 0] };
    for (let t = 0; t <= c.duration + 1e-6; t += 1 / fps) { act.time = Math.min(t, c.duration - 1e-4); mx.update(0); m.updateMatrixWorld(true);
      const hipsQ = bone('Hips').getWorldQuaternion(new THREE.Quaternion()), rt = new THREE.Vector3(-1, 0, 0).applyQuaternion(hipsQ);   /* toward the body's right */
      for (const S of ['Left', 'Right']) { const w = P(S + 'Hand'), al = P(S + 'HandMiddle1').sub(w).normalize(), side = P(S + 'HandIndex1').sub(P(S + 'HandPinky1')); side.addScaledVector(al, -side.dot(al)).normalize();
        const n = new THREE.Vector3().crossVectors(side, al).multiplyScalar(S === 'Left' ? -1 : 1), med = rt.clone().multiplyScalar(S === 'Left' ? 1 : -1), o = out[S], tt = +t.toFixed(2);
        if (n.y > o.up[0]) o.up = [+n.y.toFixed(2), tt]; if (-n.dot(med) > o.away[0]) o.away = [+(-n.dot(med)).toFixed(2), tt];
        const fa = w.clone().sub(P(S + 'ForeArm')).normalize(), b = Math.asin(Math.max(-1, Math.min(1, fa.dot(n)))) * 180 / Math.PI;   /* the hand's line against the forearm, toward the back of the hand */
        const back = Math.acos(Math.max(-1, Math.min(1, al.dot(fa)))) * 180 / Math.PI * (al.dot(n) < fa.dot(n) ? 1 : -1); if (back > o.back[0]) o.back = [+back.toFixed(1), tt]; void b; } }
    act.stop(); mx.uncacheRoot(m); seek(T); return { name, ...out }; };
  window.__meshes = () => { const l = []; m.traverse((o) => { if (o.isMesh) l.push(`${o.name}${o.isSkinnedMesh ? ' (skinned)' : ''} ${o.material.name || ''} ${o.geometry.attributes.position.count}`); }); return l; };
  /* hands inside the clothes, measured on the posed body: each hand's knuckles (the wrist bone sits inside the sleeve by design) and five fingertips against the posed cloth (skinned) around them.
     A point counts as inside when the nearest cloth vertex within 8 cm has its outward normal pointing away from the point by more than 3 mm.
     Returns, per side, the share of sampled moments with any point inside and the deepest point, and the worst moments. */
  const CLOTH = /^(Coat|CoatSkirt|Jacket|JacketSkirt|Skirt|SkirtSeat|Breeches|Trousers|Apron|Waistcoat|Vest|Shirt|Dress|Gown|Slops|Belt)/;
  const cloth = []; m.traverse((o) => { if (o.isSkinnedMesh && CLOTH.test(o.name) && o.visible !== false && o.layers.mask !== 0) cloth.push(o); });
  const handPts = (S) => ['HandMiddle1', 'HandThumb3', 'HandIndex3', 'HandMiddle3', 'HandRing3', 'HandPinky3'].map((n) => bone(S + n)).filter(Boolean);
  const _p = new THREE.Vector3(), _n = new THREE.Vector3(), _q2 = new THREE.Vector3();
  function skinned() { const out = []; for (const o of cloth) { const g = o.geometry, n = g.attributes.position.count, nr = g.attributes.normal, step = Math.max(1, Math.floor(n / 6000)); o.skeleton.update();
    for (let i = 0; i < n; i += step) { THREE.Mesh.prototype.getVertexPosition.call(o, i, _p); _q2.copy(_p).addScaledVector(_n.fromBufferAttribute(nr, i), 0.01); o.applyBoneTransform(i, _p); o.applyBoneTransform(i, _q2); _p.applyMatrix4(o.matrixWorld); _q2.applyMatrix4(o.matrixWorld); out.push([_p.x, _p.y, _p.z, _q2.x - _p.x, _q2.y - _p.y, _q2.z - _p.z, o.name]); } } return out; }
  window.__cloth = (n = 120, md = 'capture', t0 = 0, t1 = dur) => { const keep = mode; mode = md; const res = { Left: { hit: 0, deep: 0, where: '' }, Right: { hit: 0, deep: 0, where: '' }, samples: n + 1, cloth: cloth.map((o) => o.name) }, worst = [];
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; seek(t); m.updateMatrixWorld(true); const V = skinned();
      for (const S of ['Left', 'Right']) { let any = 0;
        const WR = bone(S + 'Hand').getWorldPosition(new THREE.Vector3()), EL = bone(S + 'ForeArm').getWorldPosition(new THREE.Vector3());   /* the hand's own sleeve: cloth along this forearm, up to its cuff, is not the body */
        const own = (v) => { const ax = WR.clone().sub(EL), t = Math.max(0, Math.min(1, new THREE.Vector3(v[0], v[1], v[2]).sub(EL).dot(ax) / ax.lengthSq())); return Math.hypot(v[0] - EL.x - ax.x * t, v[1] - EL.y - ax.y * t, v[2] - EL.z - ax.z * t) < 0.075 && t > 0.02 || Math.hypot(v[0] - WR.x, v[1] - WR.y, v[2] - WR.z) < 0.06; };
        for (const b of handPts(S)) { const P = b.getWorldPosition(new THREE.Vector3()); let best = null, bd = 0.08 * 0.08;
          for (const v of V) { const d = (v[0] - P.x) ** 2 + (v[1] - P.y) ** 2 + (v[2] - P.z) ** 2; if (d < bd && !own(v)) { bd = d; best = v; } }
          if (!best) continue; const nl = Math.hypot(best[3], best[4], best[5]) || 1, s = ((P.x - best[0]) * best[3] + (P.y - best[1]) * best[4] + (P.z - best[2]) * best[5]) / nl;
          if (s < -0.003) { any = Math.max(any, -s); if (-s > res[S].deep) { res[S].deep = -s; res[S].where = `${b.name.replace(/mixamorig:?/, '')} in ${best[6]} at ${t.toFixed(2)} s`; } } }
        if (any) { res[S].hit++; worst.push([+(any * 100).toFixed(1), S, +t.toFixed(2)]); } } }
    for (const S of ['Left', 'Right']) { res[S].share = +(res[S].hit / (n + 1)).toFixed(3); res[S].deep = +(res[S].deep * 100).toFixed(1); }
    res.worst = worst.sort((x, y) => y[0] - x[0]).slice(0, 8); mode = keep; seek(0); return res; };
  /* handedness, facing and turns, measured (capture mode): at n moments, each foot's place in the hips' own frame (forward, sideways) for the capture and for the body,
     and the hips' heading for both. A swapped side gives a negative match on that side; a body facing the wrong way gives a heading error near 180 degrees. */
  const bone = (n) => m.getObjectByName('mixamorig' + n) || m.getObjectByName('mixamorig:' + n), FEET = { Left: [joints.findIndex((j) => j.name === 'LeftAnkle'), bone('LeftFoot')], Right: [joints.findIndex((j) => j.name === 'RightAnkle'), bone('RightFoot')] };
  const hipsJ = 0, lhip = joints.findIndex((j) => j.name === 'LeftHip'), rhip = joints.findIndex((j) => j.name === 'RightHip');
  const across = (l, r) => { const x = l[0] - r[0], z = l[2] - r[2]; return Math.atan2(-z, x); };   /* the heading a body faces when its left hip is at l and right at r (+z when left is +x) */
  /* window.__feet(n): how far each foot is turned out from the way the body faces, in degrees (+ outward), over the clip, in the game body (dev only) */
  window.__feet = (n = 60) => { const keep = mode; mode = 'game'; const g = (nm) => m.getObjectByName('mixamorig' + nm), V = new THREE.Vector3(), out = { Left: [], Right: [] };
    for (let i = 0; i <= n; i++) { seek(dur * i / n); m.updateMatrixWorld(true); const lu = g('LeftUpLeg').getWorldPosition(new THREE.Vector3()), ru = g('RightUpLeg').getWorldPosition(new THREE.Vector3());
      const lat = ru.clone().sub(lu); lat.y = 0; lat.normalize(); const fwd = new THREE.Vector3(lat.z, 0, -lat.x);
      for (const side of ['Left', 'Right']) { const a = g(side + 'Foot').getWorldPosition(new THREE.Vector3()), b = g(side + 'ToeBase').getWorldPosition(new THREE.Vector3()); V.copy(b).sub(a); V.y = 0; V.normalize();
        const ang = Math.atan2(V.dot(lat), V.dot(fwd)) * 180 / Math.PI; out[side].push(+((side === 'Left' ? -1 : 1) * ang).toFixed(1)); } }
    mode = keep; return out; };
  /* window.__gait(n): hip height, pelvis tilt and sideways lean, torso lean and each foot's reach in front of the hips, over the clip, in the game body (dev only) */
  window.__gait = (n = 60) => { const keep = mode; mode = 'game'; const g = (nm) => m.getObjectByName('mixamorig' + nm), P = (nm) => g(nm).getWorldPosition(new THREE.Vector3()), o = { hy: [], tilt: [], lean: [], side: [], lf: [], rf: [], lh: [], rh: [] };
    for (let i = 0; i <= n; i++) { seek(dur * i / n); m.updateMatrixWorld(true); const hp = P('Hips'), lu = P('LeftUpLeg'), ru = P('RightUpLeg'), nk = P('Neck'), lat = ru.clone().sub(lu), L = Math.hypot(lat.x, lat.z) || 1, fx = lat.z / L, fz = -lat.x / L;
      o.hy.push(hp.y); o.tilt.push(Math.atan2(lat.y, L) * 180 / Math.PI); const up = nk.clone().sub(hp), h = Math.hypot(up.x, up.z); o.lean.push(Math.atan2(up.x * fx + up.z * fz, up.y) * 180 / Math.PI); o.side.push(Math.atan2(up.x * (lat.x / L) + up.z * (lat.z / L), up.y) * 180 / Math.PI);
      for (const [k, nm] of [['lf', 'LeftFoot'], ['rf', 'RightFoot']]) { const f = P(nm); o[k].push((f.x - hp.x) * fx + (f.z - hp.z) * fz); o[k === 'lf' ? 'lh' : 'rh'].push(f.y); } }
    mode = keep; return o; };
  /* window.__soles(n): the lowest point of each foot (a vertex weighted to its Foot or ToeBase bone), and the body's own height, per sample (dev only) */
  window.__soles = (n = 24) => { const keep = mode; mode = 'game'; const meshes = []; m.traverse((o) => { if (o.isSkinnedMesh && o.geometry.attributes.skinIndex) meshes.push(o); }); const use = meshes.filter((o) => /Shoes|Sole|Boot/.test(o.material.name || '')), M = use.length ? use : meshes.filter((o) => /Skin|Body/.test(o.material.name || ''));
    const idx = M.map((o) => { const g = o.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, out = []; for (let i = 0; i < g.attributes.position.count; i++) { let k = 0, w = SW.getX(i); for (let c = 1; c < 4; c++) if (SW.getComponent(i, c) > w) { w = SW.getComponent(i, c); k = c; } const nm = (o.skeleton.bones[SI.getComponent(i, k)] || {}).name || ''; const f = /mixamorig(Left|Right)(Foot|ToeBase)$/.exec(nm); if (f) out.push([i, f[1]]); } return out; });
    const res = { y: [], L: [], R: [], names: M.map((o) => o.material.name + ':' + idx[M.indexOf(o)].length) }, v = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { seek(dur * i / n); m.updateMatrixWorld(true); let lo = { Left: 1e9, Right: 1e9 }; M.forEach((o, j) => { for (const [vi, side] of idx[j]) { o.getVertexPosition(vi, v); v.applyMatrix4(o.matrixWorld); if (v.y < lo[side]) lo[side] = v.y; } }); res.y.push(m.position.y); res.L.push(lo.Left); res.R.push(lo.Right); }
    mode = keep; return res; };
  window.__verify = (n = 240) => {
    const keep = mode, rows = []; mode = 'capture';
    for (let i = 0; i <= n; i++) { const t = dur * i / n; seek(t); const P = srcAt(t), hs = across(P[lhip], P[rhip]), wp = (o) => o.getWorldPosition(new THREE.Vector3()), ht = across(wp(bone('LeftUpLeg')).toArray(), wp(bone('RightUpLeg')).toArray());
      const local = (p, h, c) => { const dx = p[0] - c[0], dz = p[2] - c[2]; return [dx * Math.sin(h) + dz * Math.cos(h), dx * Math.cos(h) - dz * Math.sin(h)]; };
      const row = { t, hs, ht }; for (const [s, [sj, tb]] of Object.entries(FEET)) { row[s] = { src: local(P[sj], hs, P[hipsJ]), tgt: local(wp(tb).toArray(), ht, wp(hipsBone).toArray()) }; } rows.push(row); }
    const corr = (a, b) => { const ma = a.reduce((s, x) => s + x, 0) / a.length, mb = b.reduce((s, x) => s + x, 0) / b.length; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < a.length; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; } return sab / Math.sqrt(saa * sbb || 1); };
    const out = { samples: rows.length };
    for (const s of ['Left', 'Right']) { out[s] = { forward: +corr(rows.map((r) => r[s].src[0]), rows.map((r) => r[s].tgt[0])).toFixed(3), sideways: +corr(rows.map((r) => r[s].src[1]), rows.map((r) => r[s].tgt[1])).toFixed(3),
      crossed: +corr(rows.map((r) => r[s].src[0]), rows.map((r) => r[s === 'Left' ? 'Right' : 'Left'].tgt[0])).toFixed(3) }; }
    let worst = 0, sum = 0, uS = 0, uT = 0, pS = rows[0].hs, pT = rows[0].ht; for (const r of rows) { const e = Math.abs(Math.atan2(Math.sin(r.hs - r.ht), Math.cos(r.hs - r.ht))) * 180 / Math.PI; worst = Math.max(worst, e); sum += e;
      uS += Math.atan2(Math.sin(r.hs - pS), Math.cos(r.hs - pS)); uT += Math.atan2(Math.sin(r.ht - pT), Math.cos(r.ht - pT)); pS = r.hs; pT = r.ht; }
    Object.assign(out, { headingErrorMean: +(sum / rows.length).toFixed(2), headingErrorMax: +worst.toFixed(2), turnedSource: +(uS * 180 / Math.PI).toFixed(1), turnedBody: +(uT * 180 / Math.PI).toFixed(1) });
    mode = keep; seek(0); return out;
  };
  seek(+(q.get('t') || 0)); if (!q.has('still')) requestAnimationFrame(loop);
  document.title = 'REVIEW ready';
})().catch((e) => { document.title = 'REVIEW error ' + e.message; console.error(e); });
