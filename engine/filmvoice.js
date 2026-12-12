/* engine/filmvoice.js: a narrator that speaks a film's captions (docs/AUDIO.md). A caption is [time, text, clip]; the third field is the
   clip name (when it is missing the clip is <film>-<second>), played from  voices/narrator-<clip>.mp3  next to the game's page. A caption with no third field stays silent. Clips play through the
   shared Web Audio master (engine/audio.js), so the sound button mutes them. Missing or blocked audio never stops a film: the caption still shows.

     const FV = createFilmVoice();
     FV.preload(captions, film)                     when a film starts (skip it in a fast test run)
     FV.sync(caption, () => seconds into caption, film)  every frame, with the caption showing now; starts a clip when the caption changes
     time = FV.hold(time, nextTime, captions, end)  every tick: while a clip speaks, and for PAUSE seconds after it, time never passes the next caption (or the end)
     FV.syncScore(film, () => film time)            every frame: a quiet music bed, scores/score-<film>.mp3, from the film's clock (owner rule 16)
     FV.say(path)                                   a character's recorded line (e.g. 'voices/gran-01.mp3') on the same voice channel, so it never overlaps a caption
     FV.play(stem, elapsed) / FV.preloadClip(stem) / FV.preloadLine(file) / FV.stopVoice() / FV.stopScore()   single clips and channels, for an ending or a dialogue
     FV.stop()                                      on pause, skip, stop, mute or leaving the page (stops the voice and the score)
     FV.shield(fn)                                  run fn with outside stopVoice() calls ignored (engine/cine.js: a chapter's setup, so it cannot cut the title)
     FV.active()                                    a clip is speaking now
     FV.playing() / FV.level()                      the clip speaking now and how far in ({ file, t, dur }), and its loudness: for the speaker's face (engine/face.js)

   The score plays at SCORE_GAIN and ducks to SCORE_DUCK while a voice speaks (Xaymaca's levels). A missing score or clip is simply silent.
   Used by every game with timed captions. Xaymaca's src/narration.js is a thin adapter over this module (moved 26 November 2026). */
import { AU } from './audio.js';

export const SCORE_GAIN = 0.4, SCORE_DUCK = 0.17;
/* a breath after every clip (owner, 27 November 2026: "the pause needs to be between each full said clip"): the channel counts as busy for PAUSE seconds after a
   clip ends by itself, so a film's next caption, a look's next line or a card waits for it; one that was due long after the last clip ends is not delayed */
export const PAUSE = 0.6;

// Visit each cue boundary even after a long frame. While a voice is pending
// or playing, stop just short of the next cue or the end of the film.
export function advanceFilmTime(time, nextTime, captions, end, speaking) {
  const next = captions.find(([at]) => at > time)?.[0];
  if (speaking) return Math.max(time, Math.min(nextTime, (next ?? end) - 0.0001));
  return next === undefined ? nextTime : Math.min(nextTime, next);
}

export function createFilmVoice({ dir = './voices/', prefix = 'narrator-', scoreDir = './scores/' } = {}) {
  const clips = new Map();
  let current = null, cue = null, score = null, endedAt = -1e9;
  const pendingVoice = () => ({ source: null, until: now() + 15000 });
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  /* blocked or suspended audio (a browser that has not been tapped yet, a phone that paused sound) never fires onended: a clip that has outlived its own
     length by the clock counts as finished, so a caption, a fade or a look never waits for it for ever (owner rule 17: missing or blocked audio never stops play) */
  const expired = () => { if (current && current.until && now() > current.until) { current = null; cue = null; endedAt = now(); AU.voiceOn = false; } };
  const busy = () => { expired(); return !!current || now() - endedAt < PAUSE * 1000; };
  /* a caption's clip: its third field, or <film>-<second> (a dot in the second becomes an underscore) */
  const stemOf = (c, film) => c[2] || (film ? film + '-' + String(c[0]).replace('.', '_') : null);
  const path = (stem) => dir + prefix + stem + '.mp3';
  function load(stem, direct, low) {
    const p = direct ? stem : path(stem);
    if (!clips.has(p)) {
      if (!AU.ctx) return Promise.resolve(null);
      clips.set(p, fetch(p, low ? { priority: 'low' } : undefined).then((r) => { if (!r.ok) throw new Error('clip unavailable'); return r.arrayBuffer(); }).then((b) => AU.ctx.decodeAudioData(b)).catch(() => null));
    }
    return clips.get(p);
  }
  function stopVoice() {
    const c = current; current = null; cue = null; AU.voiceOn = false;
    try { c && c.source && c.source.stop(); } catch (e) { /* already stopped */ }
  }
  function stopScore() {
    const c = score; score = null;
    try { c && c.source && c.source.stop(); } catch (e) { /* already stopped */ }
  }
  const stop = stopVoice;
  let shielded = 0;
  /* how loud the voice is right now, 0 to 1 (docs/TALKING_FACES.md: the speaker's mouth opens with it). One analyser on the voice channel; the score is not
     fed to it, so music never moves a mouth. 0 when nothing is speaking or the audio is blocked. */
  let analyser = null, buf = null;
  const tap = (src) => { try { if (!analyser) { analyser = AU.ctx.createAnalyser(); analyser.fftSize = 512; buf = new Float32Array(analyser.fftSize); } src.connect(analyser); } catch (e) { /* no analyser: the mouth stays still */ } };
  const level = () => { if (!analyser || !current || !current.source || !AU.ctx || AU.ctx.state !== 'running') return 0; analyser.getFloatTimeDomainData(buf); let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]; return Math.min(1, Math.sqrt(sum / buf.length) * 5); };
  const duck = () => { AU.voiceOn = !!current; if (score && score.gain) score.gain.gain.setTargetAtTime(current ? SCORE_DUCK : SCORE_GAIN, AU.ctx.currentTime, 0.09); };
  function play(stem, elapsed) {
    stop();
    if (!AU.on || !AU.ctx || !AU.master) return;
    const req = pendingVoice(); current = req; cue = stem;
    /* where to start: measured now, when the caption appears, not when the clip arrives. A line that is just beginning plays from its first word however
       long it took to download (the film waits for it at the caption's end: hold); only a line picked up again part way through (after a pause) is
       joined where it was. It was measured after the download, so a slow clip lost its opening words (owner, 29 November 2026, Xaymaca's films). */
    const at = elapsed(), from = at < 0.75 ? 0 : at;
    load(stem).then((buf) => {
      if (current !== req) return;
      if (!buf || !AU.on) { stop(); return; }
      const off = from;
      if (off >= buf.duration) { current = null; return; }
      const src = AU.ctx.createBufferSource();
      src.buffer = buf; req.source = src; src.connect(AU.master); tap(src);
      src.onended = () => { src.disconnect(); if (current === req) { current = null; endedAt = now(); } duck(); };
      src.start(0, Math.max(0, off)); req.until = now() + (buf.duration - Math.max(0, off)) * 1000 + 500; req.file = path(stem); req.dur = buf.duration; req.t0 = AU.ctx.currentTime - Math.max(0, off);
    });
  }
  const api = {
    say(file) {
      stop();
      if (!AU.on || !AU.ctx || !AU.master) return;
      const req = pendingVoice(); current = req; cue = file;
      load('./' + file, true).then((buf) => {
        if (current !== req) return;
        if (!buf || !AU.on) { stop(); return; }
        const src = AU.ctx.createBufferSource();
        src.buffer = buf; req.source = src; src.connect(AU.master); tap(src);
        src.onended = () => { src.disconnect(); if (current === req) { current = null; cue = null; endedAt = now(); } duck(); };
        src.start(0); req.until = now() + buf.duration * 1000 + 500; req.file = file; req.dur = buf.duration; req.t0 = AU.ctx.currentTime; duck();
      });
    },
    syncScore(film, elapsed) {
      if (!AU.on || !AU.ctx || !AU.master) { stopScore(); return; }
      if (score && score.film === film) { duck(); return; }
      stopScore();
      const req = { film, source: null, gain: null }; score = req;
      load(scoreDir + 'score-' + film + '.mp3', true).then((buf) => {
        if (score !== req || !buf) return;
        const off = elapsed();
        if (off >= buf.duration) return;
        const src = AU.ctx.createBufferSource(), g = AU.ctx.createGain();
        g.gain.value = current ? SCORE_DUCK : SCORE_GAIN;
        src.buffer = buf; req.source = src; req.gain = g; src.connect(g); g.connect(AU.master);
        src.onended = () => { src.disconnect(); g.disconnect(); };
        src.start(0, Math.max(0, off));
      });
    },
    preload(captions, film) { if (AU.ctx) { for (const c of captions || []) { const s = stemOf(c, film); if (s) load(s); } if (film) load(scoreDir + 'score-' + film + '.mp3', true); } },
    sync(caption, elapsed, film) {
      const stem = AU.on && caption ? stemOf(caption, film) : null;
      if (stem === cue) return;
      stop();
      if (stem) play(stem, elapsed);
      duck();
    },
    hold(time, nextTime, captions, end) {
      return advanceFilmTime(time, nextTime, captions, end, AU.on && busy());
    },
    play(stem, elapsed = () => 0) { play(stem, elapsed); duck(); },   // a named clip at once (e.g. an ending), on the voice channel
    preloadClip(stem) { if (AU.ctx) load(stem); },
    preloadLine(file) { if (AU.ctx) load('./' + file, true, true); },   /* ahead of need, at low priority, so the clip a line needs now is never queued behind the rest */
    stopVoice: () => { if (!shielded) stopVoice(); },   /* while shield(fn) runs, an outside stopVoice() does nothing (a chapter's setup must not cut its own title) */
    shield(fn) { shielded++; try { return fn(); } finally { shielded--; } },
    stopScore,
    stop() { stopVoice(); stopScore(); },
    active: busy,   /* speaking, or in the pause after a clip */
    level,   /* the voice's loudness now, 0 to 1 (engine/face.js) */
    /* the clip that is speaking now and how far into it the sound is: { file, t, dur } in seconds by the audio clock, or null. This is the one line
       timeline (docs/CAST_MOTION.md, step 1): the speaker's lips read the clip's lip track at t (engine/face.js), so mouth and voice cannot drift apart.
       While the audio is blocked or suspended the clock stands still and nothing is "playing", so no mouth moves to a voice nobody hears. */
    playing() { expired(); const c = current; if (!c || !c.source || c.t0 === undefined || !AU.ctx || AU.ctx.state !== 'running') return null; const t = AU.ctx.currentTime - c.t0; return t <= c.dur + 0.05 ? { file: c.file, t, dur: c.dur } : null; },
  };
  addEventListener('pagehide', () => { stopVoice(); stopScore(); });
  return api;
}

/* one shared voice channel for the page, for modules that have no game object (the cinematic bed in engine/cine.js, the text narrator in engine/narrator.js) */
let shared = null;
export const sharedVoice = () => (shared ||= createFilmVoice());
