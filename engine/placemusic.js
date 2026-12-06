/* engine/placemusic.js: music that is played in a place, by people the player can walk up to (a band on a beach, a radio in a yard), for every game.
   Kendal 1957's mento band first (owner, 6 December 2026: "Give me something that sounds more like a real mento song"): an original recorded loop
   (tools/audio/make-mento.py) in place of a few synthesised plucks.

     const band = placeMusic(url, { gain })   loads the file the first time it is wanted and loops it with no seam, through the game's audio master
     band.level(k)                            every frame (or whenever it changes): 0 silent, 1 full (the game works it out from how near the player is).
                                              It eases to the new level, sinks to 0.4 while anyone speaks (AU.voiceOn, as the beds do), and the source
                                              is stopped after a few seconds at 0, so a place left behind costs nothing.
   Sound off, a missing file or blocked audio leaves the game playing in silence (owner rule 17). */
import { AU } from './audio.js';

export function placeMusic(url, { gain = 0.5, duck = 0.4 } = {}) {
  let buf = null, loading = null, src = null, g = null, want = 0, quietSince = 0;
  const load = () => loading || (loading = fetch(url).then((r) => { if (!r.ok) throw new Error('music unavailable'); return r.arrayBuffer(); }).then((b) => AU.ctx.decodeAudioData(b)).then((b) => { buf = b; }).catch(() => { buf = null; }));
  function start() {
    if (src || !buf || !AU.ctx || !AU.master) return;
    g = AU.ctx.createGain(); g.gain.value = 0; g.connect(AU.master);
    src = AU.ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g); src.start(0, Math.random() * buf.duration * 0.5);
  }
  function stop() { if (!src) return; try { src.stop(); } catch (e) { /* already stopped */ } src.disconnect(); g.disconnect(); src = g = null; }
  return {
    level(k) {
      want = Math.max(0, Math.min(1, k || 0));
      if (!AU.ctx || AU.ctx.state !== 'running') return;
      const now = AU.ctx.currentTime;
      if (want > 0) { quietSince = 0; if (!buf) { load(); return; } start(); }
      else if (src) { quietSince = quietSince || now; if (now - quietSince > 10) { stop(); return; } }   /* ten seconds at 0: stopped */
      if (g) g.gain.setTargetAtTime(want * gain * (AU.voiceOn ? duck : 1), AU.ctx.currentTime, 0.4);
    },
    stop,
    get playing() { return !!src; },
  };
}
