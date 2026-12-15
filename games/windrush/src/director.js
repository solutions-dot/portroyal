import { showCinematicSkip } from "../../../engine/cine.js";
import { sharedVoice } from "../../../engine/filmvoice.js";
/* Game-only camera scenes: the departure from Kingston and the arrival at Tilbury. The timing and compression are a reconstruction.
   The camera follows a smooth curve through each film's shots (a Catmull-Rom spline in time, eased at the start and end), looks at a second
   curve, and can change its lens. The ship can move along keyframes (she leaves her berth, or comes alongside), with her wake strengthening
   with her speed, and people can be given a clip at a time (a wave, a hug). Pause, sound and read instead stay available throughout. */
import * as THREE from "three";
import { AU, chan, setG, tone, cue, gullCry } from "../../../engine/audio.js";
import { sfxCue, shipSound } from "../../../engine/sfx.js";   /* recorded sound effects for the film's cues (engine/sfx.js); a cue it does not know falls through to the code-made sounds below */
import { $ } from "./ui.js";
import { FILMS } from "./content.js";
const ease = (k) => k * k * (3 - 2 * k);
function sampleKeys(keys, t) {
  // keys: [[t, ...values]]: smooth interpolation between neighbours, held at the ends
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i],
      b = keys[i + 1];
    if (t <= b[0]) {
      const k = ease((t - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
    }
  }
  return keys[keys.length - 1].slice(1);
}
export function createDirector({ camera, world, finish, read, fast = false, reduced = false }) {
  const D = { on: false, paused: false, time: 0, key: null, fast };
  const FV = sharedVoice();   /* the narrator: engine/filmvoice.js */
  let rumble = null,
    curve = null,
    lookCurve = null,
    fired = new Set();
  const build = (F) => {
    const P = F.shots.map((s) => new THREE.Vector3(...s.p)),
      L = F.shots.map((s) => new THREE.Vector3(...s.look));
    curve = new THREE.CatmullRomCurve3(P, false, "centripetal");
    lookCurve = new THREE.CatmullRomCurve3(L, false, "centripetal");
  };
  /* where along the curves at time t: the shot times map to equal steps along the spline, eased at both ends */
  const along = (F, t) => {
    const S = F.shots,
      n = S.length - 1;
    if (t <= S[0].t) return 0;
    if (t >= S[n].t) return 1;
    let i = 0;
    while (i < n - 1 && t >= S[i + 1].t) i++;
    let k = (t - S[i].t) / (S[i + 1].t - S[i].t);
    if (i === 0) k = k * k * (2 - k) * 0.5 + k * 0.5; // ease in
    if (i === n - 1) k = 1 - (1 - k) * (1 - k) * 0.5 - (1 - k) * 0.5; // ease out
    return (i + k) / n;
  };
  D.moves = (Q) => D.on && !!FILMS[D.key]?.ship && FILMS[D.key].place === Q.id;
  D.start = (key) => {
    D.key = key;
    D.time = 0;
    D.paused = false;
    D.on = true;
    if (!D.fast) FV.preload(FILMS[key].captions, key);
    fired = new Set();
    build(FILMS[key]);
    walkers = [];
    const Q0 = world && world(), F0 = FILMS[key];
    if (Q0 && F0.walks && Q0.props.gangwayEnds)
      for (const w of F0.walks) {
        const n = Q0.extras.find((o) => o.id === w.id);
        if (!n) continue;
        const [top, foot] = Q0.props.gangwayEnds,
          path = [top, foot, [n.x, 0, n.z]],
          lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]));
        Q0.life.hold(n, true);
        Q0.life.pin(n, true);
        walkers.push({ n, w, path, lens, home: [n.x, n.z, n.m.rotation.y], clip: null, life: Q0.life });
      }
    $("cineControls").hidden = false;
    hideSkip = showCinematicSkip(() => $("readCine").click());
    $("pauseCine").textContent = "Pause";
    document.body.classList.add("cine");
    D.apply(0);
  };
  let hideSkip, walkers = [];
  /* film walkers (F.walks: { t, id, speed }): hidden until their moment, then down the gangway and on to their own place (owner's review, 14 December 2026:
     "Passengers come ashore" over an empty gangway). They stand where play expects them when the film ends. */
  const walk = (t) => {
    for (const W of walkers) {
      const { n, w, path, lens } = W, m = n.m;
      if (t < w.t) { W.life.hide(n, true); continue; }
      W.life.hide(n, false);
      let s = (t - w.t) * (w.speed || 1.2), i = 0;
      while (i < lens.length - 1 && s > lens[i]) s -= lens[i++];
      const k = Math.min(1, s / lens[i]), a = path[i], b = path[i + 1], end = i === lens.length - 1 && k >= 1;
      const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      n.x = x; n.z = z; m.position.set(x, y, z); m.userData.ground = y;
      m.rotation.y = end ? W.home[2] : Math.atan2(b[0] - a[0], b[2] - a[2]);
      const clip = end ? n.idle || "Idle" : n.sex === "m" ? "WalkM" : "Walk";
      if (clip !== W.clip) { W.clip = clip; n.ctl.play(clip); }
    }
  };
  const unwalk = () => {
    for (const W of walkers) {
      const { n } = W;
      n.x = W.home[0]; n.z = W.home[1];
      n.m.position.set(n.x, 0, n.z); n.m.rotation.y = W.home[2]; delete n.m.userData.ground;
      W.life.hide(n, false); W.life.pin(n, false); W.life.hold(n, false);
      n.ctl.play(n.idle || "Idle");
    }
    walkers = [];
  };
  D.hideSkip = () => hideSkip?.();
  D.stop = () => {
    FV.stop();
    D.hideSkip();
    const Q = world && world();
    if (D.on && Q) {
      // put the place back as play expects it: the ship at her berth, the gangway down, the lens back
      if (Q.props.shipHome) {
        const h = Q.props.shipHome;
        Q.props.ship.position.x = h.x;
        Q.props.ship.position.z = h.z;
        Q.props.ship.rotation.y = h.ry;
      }
      if (Q.props.gangway) Q.props.gangway.visible = true;
      unwalk();
      if (Q.props.wake && Q.id !== "deck48") Q.props.wake.visible = false;
    }
    D.on = false;
    D.paused = false;
    $("cineControls").hidden = true;
    document.body.classList.remove("cine");
    $("sub").textContent = "";
    camera.fov = innerWidth / innerHeight < 0.8 ? 76 : 66;
    camera.updateProjectionMatrix();
    if (rumble) setG(rumble, 0, 0.2);
    shipSound(0);
  };
  $("pauseCine").onclick = () => {
    D.paused = !D.paused;
    if (D.paused) FV.stop();
    $("pauseCine").textContent = D.paused ? "Continue" : "Pause";
    $("pauseCine").setAttribute("aria-pressed", D.paused);
    if (D.paused && rumble) setG(rumble, 0, 0.1);
    if (D.paused) shipSound(0);
  };
  $("readCine").onclick = () => {
    const key = D.key;
    D.stop();
    read(key);
  };
  /* pose the scene at time t: camera, lens, ship, people's moments, captions */
  D.apply = (t) => {
    const F = FILMS[D.key],
      Q = world && world();
    const k = reduced ? 0 : along(F, t);
    camera.position.copy(curve.getPoint(k));
    camera.lookAt(lookCurve.getPoint(k));
    const tall = innerWidth / innerHeight < 0.8,
      fov = (F.fov ? sampleKeys(F.fov, t)[0] : 50) * (tall ? 1.35 : 1);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (Q && F.ship && Q.props.ship) {
      const [x, z, ry] = sampleKeys(F.ship, t),
        [x2, z2] = sampleKeys(F.ship, t + 0.5),
        speed = Math.hypot(x2 - x, z2 - z) / 0.5;
      const s = Q.props.ship;
      s.position.x = x;
      s.position.z = z;
      /* her bow follows her course while she moves (owner, 30 November 2026: "the ship docking and redocking is not angled well": the keyed headings
         turned her the opposite way to her track, so she slid sideways out of Kingston and into Tilbury). The bow is +x (ship.js), so the heading of a
         course (dx, dz) is atan2(-dz, dx). Near the berth, slow, the keyed heading holds, so she lies along the quay. */
      const course = Math.atan2(-(z2 - z), x2 - x), w = Math.min(1, Math.max(0, (speed - 0.15) / 1.2));
      let dr = course - ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      s.rotation.y = ry + (Math.abs(dr) < Math.PI / 2 ? dr * w : 0);   /* going astern, she keeps the keyed heading */
      Q.sea?.ride(s, 152, 20);
      if (Q.props.wake) Q.props.wake.userData.tick(t, Math.min(1, speed / 3));
      shipSound(Math.min(1, speed / 3));   /* the engine beat and the wash of her wake (engine/sfx.js) */
      if (Q.props.gangway) Q.props.gangway.visible = speed < 0.05 && Math.hypot(x - Q.props.shipHome.x, z - Q.props.shipHome.z) < 0.5;
    }
    walk(t);
    if (Q && F.acts)
      for (const [at, id, clip] of F.acts) {
        const key = at + id + clip;
        if (t >= at && !fired.has(key)) {
          fired.add(key);
          const n = [...Q.people, ...Q.extras].find((p) => p.id === id);
          if (n) n.ctl.play(clip, true);
        }
      }
    const caption = [...F.captions].reverse().find((c) => t >= c[0]);
    $("sub").textContent = caption?.[1] || "";
    if (!D.fast) {
      FV.syncScore(D.key, () => D.time);
      FV.sync(caption, () => Math.max(0, D.time - caption[0]), D.key);
    }
  };
  D.tick = (dt) => {
    if (!D.on || D.paused) return;
    const F = FILMS[D.key],
      before = D.time;
    D.time += dt * (D.fast ? 30 : 1);
    if (!D.fast) D.time = FV.hold(before, D.time, F.captions, F.duration);
    const t = D.time;
    D.apply(Math.min(t, F.duration));
    if (AU.ctx && AU.on && AU.ctx.state === "running") {
      if (!rumble) rumble = chan("brown", "lowpass", 150, 1);
      setG(rumble, 0.014, 0.4);
      for (const [at, what] of F.sounds || [])
        if (before < at && t >= at) {
          if (sfxCue(what)) {
            /* played from the recorded kit */
          } else if (what === "horn") {
            tone(110, 108, 2.6, "sawtooth", 0.035, 0);
            tone(138.6, 137, 2.6, "sawtooth", 0.02, 0);
          } else if (what === "gull") gullCry();
          else cue(what);
        }
    } else if (rumble) setG(rumble, 0, 0.1);
    if (t >= F.duration) {
      const key = D.key;
      D.stop();
      finish(key);
    }
  };
  return D;
}
