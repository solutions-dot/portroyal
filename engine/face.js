/* engine/face.js: a person's face while they talk and listen (docs/TALKING_FACES.md; owner, 29 November 2026: "Ensure, absolutely that the mouth looks
   realistic and the facial expressions match so it doesn't look fake" and "The expressiveness of the eyes to go with the emotion is important too").

   A body with the standard face (tools/people/face.mjs) has the shapes named in SHAPES on its Face piece, and LookX / LookY on its eyes. This module
   is the one place that moves them, for every game (rule 10). For each person it adds up four things, each eased so nothing snaps:
     the lips     while their recorded line plays, the mouth takes the shape of each sound in turn, from the clip's lip track (voices/lips.json, made by
                  tools/audio/lipsync.mjs from the recording and its words): closed on m, b and p, round on oo, wide on ee, teeth on f and v. A clip
                  with no track falls back to opening with the loudness of the voice. Only a real recording moves a mouth: no clip, sound off or
                  blocked audio leave it shut, and the player's own text-only replies never move one.
     the mood     brows, lids, cheeks and the corners of the mouth for the line's mood (the mood the dialogue model already chose for the gesture),
                  eased in as the line starts and let go after it; the person listening gets a quieter look that answers it.
     blinking     every face that is awake blinks now and then, more often when afraid, slower and heavier when sad.
     the eyes     small glances so nobody stares: down and away on a sad line, quick and wide when afraid, steady when calm.

     const F = createFaces({ voice: sharedVoice() });
     F.speak(body, { mood, scene })   this person is speaking the line now
     F.listen(body, { mood, scene })  this person is listening to it (the player's line, or someone else's)
     F.quiet()                        the line is over or it was a told line: every mouth closes, looks ease away
     F.stop()                         the talk is over: as quiet(), and the faces go back to sleep once they have settled
     F.tick(dt)                       each frame (it also runs itself with requestAnimationFrame where there is one)
   createDialogueCast (engine/gesture.js) makes one and calls it for every line, so a game does nothing of its own. Someone who never speaks
   (userData.silent: Nanny) never moves their mouth; their eyes and brows still live. tests/face.mjs checks it. */

export const SHAPES = ['JawOpen', 'Press', 'Round', 'Wide', 'Part', 'LipUp', 'Smile', 'Frown', 'BrowUp', 'BrowSad', 'BrowDown', 'Blink', 'EyesWide', 'Squint'];   /* tools/people/face-shapes.json, in its order */
const MOUTH = ['JawOpen', 'Press', 'Round', 'Wide', 'Part', 'LipUp'];

/* the mouth for each kind of sound, as weights on the standard shapes. The letters are the lip track's alphabet (tools/audio/lipsync.mjs writes them). */
export const VISEMES = {
  X: {},                                           /* silence: the mouth at rest */
  P: { Press: 0.95 },                              /* m b p: the lips shut and pressed */
  F: { LipUp: 0.45, Press: 0.3, JawOpen: 0.06 },   /* f v: the lower lip to the top teeth */
  T: { JawOpen: 0.22, Part: 0.55 },                /* th */
  D: { JawOpen: 0.2, Part: 0.6 },                  /* t d n l */
  K: { JawOpen: 0.3, Part: 0.3 },                  /* k g ng h */
  C: { Round: 0.5, Part: 0.6, JawOpen: 0.14 },     /* ch j sh zh: the lips pushed forward, teeth close */
  S: { Wide: 0.4, Part: 0.7, JawOpen: 0.06 },      /* s z */
  R: { Round: 0.45, JawOpen: 0.2 },                /* r */
  A: { JawOpen: 0.92 },                            /* ah, as in "father" */
  E: { JawOpen: 0.55, Wide: 0.4 },                 /* eh, a as in "cat", uh */
  I: { JawOpen: 0.24, Wide: 0.8, Part: 0.3 },      /* ee, i as in "sit", y */
  O: { JawOpen: 0.55, Round: 0.6 },                /* oh, aw */
  U: { JawOpen: 0.18, Round: 1.0 },                /* oo, w */
};

/* the look of each mood: on the one who speaks, and (quieter) on the one who listens. The moods are engine/gesture.js's. */
export const LOOKS = {
  calm:     { speak: {}, listen: {} },
  explain:  { speak: { BrowUp: 0.16 }, listen: { BrowUp: 0.06 } },
  question: { speak: { BrowUp: 0.55, EyesWide: 0.12 }, listen: { BrowUp: 0.2 } },
  yes:      { speak: { Smile: 0.28, BrowUp: 0.1 }, listen: { Smile: 0.2 } },
  no:       { speak: { BrowDown: 0.32, Frown: 0.16 }, listen: { BrowDown: 0.14 } },
  happy:    { speak: { Smile: 0.7, Squint: 0.3, BrowUp: 0.12 }, listen: { Smile: 0.48, Squint: 0.2 } },
  greet:    { speak: { Smile: 0.55, BrowUp: 0.3, Squint: 0.14 }, listen: { Smile: 0.4, BrowUp: 0.1 } },
  thanks:   { speak: { Smile: 0.5, BrowSad: 0.16, Squint: 0.2 }, listen: { Smile: 0.36 } },
  angry:    { speak: { BrowDown: 0.9, Squint: 0.34, Frown: 0.34, LipUp: 0.1 }, listen: { BrowSad: 0.3, BrowUp: 0.1 } },
  sad:      { speak: { BrowSad: 0.85, Frown: 0.5, Blink: 0.14 }, listen: { BrowSad: 0.6, Frown: 0.24 } },
  afraid:   { speak: { EyesWide: 0.8, BrowSad: 0.55, BrowUp: 0.35 }, listen: { EyesWide: 0.4, BrowSad: 0.3 } },
  speech:   { speak: { BrowUp: 0.2, EyesWide: 0.1 }, listen: { BrowUp: 0.08 } },
  point:    { speak: { BrowUp: 0.2 }, listen: { BrowUp: 0.1 } },
};
export const LEAD = 0.05;       /* the mouth is a twentieth of a second ahead of the sound, as a real mouth is */
function smoothLid(t) { t = Math.max(0, Math.min(1, t)); return t*t*(3-2*t); }
const LIP_RATE = 26, LOOK_IN = 3.2, LOOK_OUT = 1.1, GAZE_RATE = 9;   /* how fast (per second) the lips, a look coming, a look going and the eyes ease */

/* a lip track as written ("X0D12A20X64": a letter, then when it starts in hundredths of a second) to [[seconds, letter], ...] */
export function readTrack(s) { const out = []; if (typeof s !== 'string') return out; const re = /([A-Z])(\d+)/g; let m; while ((m = re.exec(s))) out.push([+m[2] / 100, m[1]]); return out; }
/* the sound at time t of a track: its letter, how far through it we are (0 to 1), and the letter before and after */
export function soundAt(track, t) {
  if (!track.length || t < track[0][0]) return { code: 'X', next: track.length ? track[0][1] : 'X', left: track.length ? track[0][0] - t : 1, into: 1 };
  let i = track.length - 1; while (i > 0 && track[i][0] > t) i--;
  const end = i + 1 < track.length ? track[i + 1][0] : track[i][0] + 0.2;
  return { code: track[i][1], next: i + 1 < track.length ? track[i + 1][1] : 'X', left: end - t, into: t - track[i][0] };
}
/* the mouth to aim for at time t: the sound's own shape, already leaning into the next one over its last 45 thousandths of a second. The lips' closed
   sounds (P, F) are never leaned out of early: a "b" that does not quite shut is the first thing that reads as false. */
export function mouthAt(track, t, out = {}) {
  for (const k of MOUTH) out[k] = 0; const s = soundAt(track, t), a = VISEMES[s.code] || VISEMES.X, b = VISEMES[s.next] || VISEMES.X;
  const blend = s.code === 'P' || s.code === 'F' ? 0 : Math.max(0, Math.min(1, 1 - s.left / 0.045)) * 0.5;
  for (const k of MOUTH) out[k] = (a[k] || 0) * (1 - blend) + (b[k] || 0) * blend;
  return out;
}

const pieces = (body) => { const face = [], eyes = [], teeth = []; body && body.traverse && body.traverse((o) => { const d = o.morphTargetDictionary; if (!d) return; if (d.JawOpen !== undefined) { face.push(o); if (/Teeth/.test((o.material && o.material.name) || o.name || '')) teeth.push(o); } else if (d.LookX !== undefined) eyes.push(o); }); return { face, eyes, teeth }; };
export const hasFace = (body) => pieces(body).face.length > 0;

export function createFaces({ voice = null, level = null, lips = null, dir = './voices/', rnd = Math.random, raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null, now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) } = {}) {
  const awake = new Map();   /* body -> its face's state */
  let speaker = null, last = now(), tracks = lips, asked = false;
  const lv = () => { try { return level ? level() : voice ? voice.level() : 0; } catch (e) { return 0; } };
  const playing = () => { try { return voice && voice.playing ? voice.playing() : null; } catch (e) { return null; } };
  /* the lip tracks of this game's recordings: { "<clip file>": "<track>" }, fetched once. Without the file every clip falls back to loudness. */
  const loadLips = () => { if (asked || tracks) return; asked = true; if (typeof fetch !== 'function') return; fetch(dir + 'lips.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((m) => { tracks = m || {}; }); };
  const parsed = new Map(), trackOf = (file) => { if (!tracks || !file) return null; const key = String(file).split('/').pop(); if (!parsed.has(key)) parsed.set(key, tracks[key] ? readTrack(tracks[key]) : null); return parsed.get(key); };
  function wake(body) {
    let f = awake.get(body); if (f) return f; const p = pieces(body); if (!p.face.length && !p.eyes.length) return null;
    f = { ...p, w: Object.fromEntries(SHAPES.map((k) => [k, 0])), look: {}, lookK: 0, mood: 'calm', role: null, blinkAt: 0.6 + rnd() * 2.5, blink: -1, gx: 0, gy: 0, tx: 0, ty: 0, glanceAt: 0.4 + rnd() * 1.5, t: 0, mouth: {}, silent: !!(body.userData && body.userData.silent), idle: 0 };
    awake.set(body, f); return f;
  }
  const setLook = (f, role, mood, scene) => { f.role = role; f.sleep = false; if (!isFinite(f.glanceAt)) f.glanceAt = f.t + 0.4 + rnd(); f.mood = LOOKS[mood] ? mood : 'calm'; const src = LOOKS[f.mood][role === 'speak' ? 'speak' : 'listen']; f.look = { ...src };
    if (scene === 'sad' && f.look.Smile) f.look.Smile = Math.min(f.look.Smile, 0.1);   /* no bright smile in a sad scene, whatever the line (rule 4's spirit) */
    f.idle = 0; if (f.mood === 'sad' && role === 'speak') { f.tx = (rnd() < 0.5 ? -1 : 1) * 0.3; f.ty = -0.45; f.glanceAt = f.t + 0.9 + rnd() * 0.6; } };   /* a sad line starts with the eyes down and away */
  const F = {
    speak(body, { mood = 'calm', scene = null } = {}) { loadLips(); const f = wake(body); speaker = f && !f.silent ? body : null; if (f) setLook(f, 'speak', mood, scene); for (const [b, o] of awake) if (b !== body && o.role === 'speak') o.role = 'rest'; },
    listen(body, { mood = 'calm', scene = null } = {}) { const f = wake(body); if (speaker === body) speaker = null; if (f) setLook(f, 'listen', mood, scene); },
    quiet() { speaker = null; for (const f of awake.values()) if (f.role !== 'rest') { f.role = 'rest'; f.idle = 0; } },
    stop() { F.quiet(); for (const f of awake.values()) { f.sleep = true; f.tx = f.ty = 0; f.glanceAt = Infinity; } },
    speaking: () => speaker,
    has: hasFace,
    /* for checks: the weights a body's face has now, and whether its mouth is open */
    state(body) { const f = awake.get(body); return f ? { ...f.w, LookX: f.gx, LookY: f.gy, role: f.role, mood: f.mood } : null; },
    mouthOpen(body) { const f = awake.get(body); return f ? Math.max(f.w.JawOpen, f.w.Part, f.w.Round * 0.5, f.w.LipUp) : 0; },
    tick(dt) {
      const p = playing(), loud = lv();
      for (const [body, f] of awake) { f.t += dt;
        /* the lips */
        const m = f.mouth; for (const k of MOUTH) m[k] = 0;
        if (body === speaker && p && p.file) { const tr = trackOf(p.file);
          if (tr && tr.length) { mouthAt(tr, p.t + LEAD, m); const k = 0.82 + 0.3 * Math.min(1, loud * 1.4); m.JawOpen *= k; }   /* a loud word opens a little wider than a quiet one */
          else m.JawOpen = Math.min(1, loud) * 0.75; }   /* no track for this clip: open with the loudness of the voice */
        for (const k of MOUTH) { const want = Math.min(1, m[k]), r = Math.min(1, dt * (want > f.w[k] ? LIP_RATE : LIP_RATE * 0.8)); f.w[k] += (want - f.w[k]) * r; }
        /* the mood's look, eased in while it is theirs and out when the line is over */
        const on = f.role === 'speak' || f.role === 'listen'; f.lookK += ((on ? 1 : 0) - f.lookK) * Math.min(1, dt * (on ? LOOK_IN : LOOK_OUT));
        const emph = body === speaker ? Math.max(0, loud - 0.45) * 0.3 : 0;   /* the brows lift a little on a word said with force */
        for (const k of SHAPES) { if (MOUTH.includes(k) || k === 'Blink') continue; let want = (f.look[k] || 0) * f.lookK; if (k === 'BrowUp') want += emph;
          if (k === 'Smile') want *= 1 - 0.6 * f.w.Round;   /* a round mouth cannot smile wide at the same time */
          f.w[k] += (Math.min(1, want) - f.w[k]) * Math.min(1, dt * 8); }
        /* blinking: quicker when afraid, slower and heavier when sad */
        const quick = f.mood === 'afraid' && on, slow = f.mood === 'sad' && on;
        if (f.blink < 0 && f.t >= f.blinkAt) f.blink = 0;
        let lid = (f.look.Blink || 0) * f.lookK;
        if (f.blink >= 0) { f.blink += dt; const d = slow ? 0.34 : 0.22, u = f.blink / d; lid = Math.max(lid, smoothLid(u < .4 ? u/.34 : (1-u)/.55)); if (u >= 1) { f.blink = -1; f.blinkAt = f.t + (quick ? 0.9 + rnd() * 1.6 : slow ? 3.5 + rnd() * 3.5 : 2.4 + rnd() * 3.6); } }
        /* the eyes: a new small glance now and then, and the lids go with them */
        if (f.t >= f.glanceAt) { const wide = quick ? 0.55 : f.mood === 'sad' && on ? 0.2 : 0.19; f.tx = (rnd() * 2 - 1) * wide; f.ty = (rnd() * 2 - 1) * wide * 0.5 + (slow ? -0.25 : 0); f.glanceAt = f.t + (quick ? 0.35 + rnd() * 0.7 : 1.4 + rnd() * 2.6); if (!quick && rnd() < 0.5) { f.tx *= 0.3; f.ty *= 0.3; } }
        f.gx += (f.tx - f.gx) * (1 - Math.exp(-dt * GAZE_RATE * 2.8)); f.gy += (f.ty - f.gy) * (1 - Math.exp(-dt * GAZE_RATE * 2.8));
        f.w.Blink = Math.min(1, lid + Math.max(0, -f.gy) * 0.3);   /* looking down, the top lid comes down too */
        /* onto the body */
        for (const o of f.face) { const d = o.morphTargetDictionary, inf = o.morphTargetInfluences; for (const k of SHAPES) { const i = d[k]; if (i !== undefined) inf[i] = f.w[k] < 0.002 ? 0 : f.w[k]; } }
        for (const o of f.eyes) { const d = o.morphTargetDictionary, inf = o.morphTargetInfluences; inf[d.LookX] = f.gx; if (d.LookY !== undefined) inf[d.LookY] = f.gy; }
        const open = Math.max(f.w.JawOpen, f.w.Part, f.w.LipUp, f.w.Round * 0.6, f.w.Smile * 0.5, f.w.Frown * 0.5) > 0.03; for (const o of f.teeth) o.visible = open;
        /* the face audit's timed part (dev builds): a mouth left open for half a second on someone who is not speaking (window.__FACE_ISSUES) */
        if (typeof __DEV__ !== 'undefined' && __DEV__ && typeof window !== 'undefined') { const gap = body !== speaker && Math.max(f.w.JawOpen, f.w.Part, f.w.LipUp) > 0.12; f.openT = gap ? (f.openT || 0) + dt : 0;
          if (f.openT > 0.5 && !f.told) { f.told = true; (window.__FACE_ISSUES ||= []).push(`${body.userData.id || body.userData.who || body.name || 'someone'}: the mouth stayed open while not speaking`); } if (!gap) f.told = false; }   /* the teeth are only drawn while they can be seen */
        /* a face nobody is talking with goes back to sleep once everything has settled and it has blinked its eyes open */
        if (f.sleep && !on) { f.idle += dt; if (f.idle > 2.5 && f.blink < 0 && Math.abs(f.gx) < 0.02 && Math.abs(f.gy) < 0.02) { let still = true; for (const k of SHAPES) if (f.w[k] > 0.004) still = false; if (still) { for (const o of f.face) o.morphTargetInfluences.fill(0); for (const o of f.eyes) o.morphTargetInfluences.fill(0); for (const o of f.teeth) o.visible = false; awake.delete(body); } } }
      }
    },
  };
  if (raf) { const loop = () => { const t = now(), dt = Math.min(0.1, (t - last) / 1000); last = t; if (awake.size) F.tick(dt); raf(loop); }; raf(loop); }
  return F;
}

/* The face audit (docs/TALKING_FACES.md, section 6): what is wrong with a person's face and body right now. createDialogueCast notes it for every line in dev
   builds (window.__DC_LOG, field face), so the autoplayer reads it back in every game with no code of the game's own. Returns a list of plain sentences. */
export function faceIssues(body, { speaking = false } = {}) {
  const out = []; if (!body || !body.traverse) return out; const p = pieces(body);
  if (speaking && !p.face.length) out.push('speaks with no face');
  let drawn = 0, other = 0; body.traverse((o) => { if (!o.isMesh || p.face.includes(o) || p.eyes.includes(o) || p.teeth.includes(o)) return; other++; if (o.visible !== false && o.layers && o.layers.mask !== 0) drawn++; });
  if (p.face.length && other && !drawn) out.push('the face is drawn but none of the body is (a floating head)');
  const w = (k) => { let v = 0; for (const o of p.face) { const i = o.morphTargetDictionary[k]; if (i !== undefined) v = Math.max(v, o.morphTargetInfluences[i]); } return v; };
  for (const o of p.teeth) if (o.visible && Math.max(w('JawOpen'), w('Part'), w('LipUp'), w('Round') * 0.6, w('Smile') * 0.5, w('Frown') * 0.5) < 0.01) out.push('the teeth are drawn in a shut mouth');
  return out;
}
