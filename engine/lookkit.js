/* engine/lookkit.js: engine/lookshot.js wired the way the Kendal-pattern games need it (Kendal, Melissa, Eventide, Nanny Town, Bog Walk),
   so each game does not carry its own copy of the adapter (CLAUDE.md rule 10). 22 November 2026, owner rule 13.

   const LOOK = makeLooks({ camera, eye, bars, say, freeze, sounds, quick, reduced });
     eye()        where the player's eye is now: { x, y, z, yaw, pitch } (the camera eases back to it, read every frame)
     bars, say, freeze, quick, reduced: as engine/lookshot.js; sounds: { name: () => {} } the game's look sounds (played only while sound runs)
     fov()        optional, the play lens (default: 76 upright, 66 wide, as these games set it in resize())
   await LOOK.look({ at: [x, y, z], dist, lift, fov, reveal: (k) => {}, sound: 'name', lines: ['...'], act });   eases in, the thing acts, the lines show
     (or view: { p, look, fov } for a framing of its own); then the game's card, and LOOK.back() on its button. LOOK.cancel() on a change of step.
   o.fill: a warm light from the camera while the look plays (2 is a soft fill), for a thing in shade or at night.
   LOOK.tick(dt) in the frame loop before the game's own camera; true while the look drives the camera.
   Dev: ?look=<id>&k=0.5 pauses the moment when the thing is half way (LOOK.pauseAt), for a screenshot; the title becomes "LOOK <id>". */
import * as THREE from 'three';
import { AU } from './audio.js';
import { createLookShot, frameOf } from './lookshot.js';
import { sharedVoice } from './filmvoice.js';

/* voiceBusy: each look line waits for its narration to finish (and a breath) before the next. These games speak a look line inside their own say()
   through engine/storyvoice.js, which plays on the shared voice channel, so the default asks that channel (review of PR 212, 30 November 2026: the
   look moved on every 2.4 s and cut each recording off) */
export function makeLooks({ scene, camera, eye, bars, say, freeze, sounds = {}, quick = () => false, reduced = false, fov = null, level = null, voiceBusy = () => sharedVoice().active() }) {
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  const playFov = fov || (() => (innerWidth / innerHeight < 0.8 ? 76 : 66));
  const live = () => AU.ctx && AU.on && AU.ctx.state === 'running';
  /* while a look plays, the top buttons go as they do in a cinematic (engine/cine.js): only the picture, the bars and the words */
  if (typeof document !== 'undefined' && !document.getElementById('lookkit-style')) { const st = document.createElement('style'); st.id = 'lookkit-style';
    st.textContent = 'body.look-on #jbtn,body.look-on #exitbtn,body.look-on #jrow,body.look-on #snd,body.look-on #reset,body.look-on #view,body.look-on #topr,body.look-on #topright,body.look-on #goal,body.look-on #hint,body.look-on #talk,body.look-on #stick,body.look-on .tbub{visibility:hidden!important}'; document.head.append(st); }
  const LS = createLookShot({ scene,
    camera, fov: playFov, say, freeze, quick, reduced, level, voiceBusy,
    bars: (on) => { bars(on); document.body.classList.toggle('look-on', on); },
    setFov: (f) => { if (Math.abs(camera.fov - f) < 0.01) return; camera.fov = f; camera.updateProjectionMatrix(); },
    sound: (n) => { if (!live()) return; const f = typeof n === 'function' ? n : sounds[n]; if (f) f(); },
    home: () => { const E = eye(); return { pos: new THREE.Vector3(E.x, E.y, E.z), quat: q.setFromEuler(e.set(E.pitch, E.yaw, 0, 'YXZ')) }; },
  });
  /* fill: a soft warm light from just above the camera while a look plays (o.fill, its strength), so a thing in shade or at night still reads close up */
  const fillLight = new THREE.PointLight(0xffe0b8, 0, 4.5, 1.6); fillLight.position.set(0.15, 0.25, 0.1); fillLight.visible = false; camera.add(fillLight);   /* the camera must be in the scene for its children to light it: the Kendal-pattern games add theirs */
  const unfill = () => { fillLight.intensity = 0; fillLight.visible = false; };   /* off and out of the light list between looks: no cost to every pixel in play */
  const K = {
    LS, pauseAt: null, id: null,
    get on() { return LS.on; },
    tick: (dt) => LS.tick(dt),
    back: () => LS.back().then(unfill),
    cancel: () => { LS.cancel(); unfill(); },
    look: async (o) => {
      const E = eye(), v0 = o.view || frameOf([E.x, E.z], o.at, { dist: o.dist ?? 1.6, lift: o.lift ?? 0.3, fov: o.fov ?? 42 });
      /* a framing is set for a wide screen; on a phone held upright the same width is kept (a taller lens, up to 90 degrees), so a board or a plaque still fits across */
      const asp = innerWidth / innerHeight, wide = 1.6, f = v0.fov || 40, view = asp >= 0.95 ? v0 : { ...v0, fov: Math.min(90, 2 * Math.atan(Math.tan((f * Math.PI) / 360) * wide / asp) * 180 / Math.PI) };
      const rev = o.reveal || (() => {});
      const reveal = K.pauseAt === null ? rev : (k) => { rev(k); if (k >= K.pauseAt && k < 1 && !LS.paused) { LS.paused = true; document.title = 'LOOK ' + (o.id || K.id || ''); } };
      fillLight.intensity = o.fill || 0; fillLight.visible = !!o.fill; await LS.play({ ...o, view, reveal });
    },
  };
  return K;
}
