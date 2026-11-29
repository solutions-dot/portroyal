/* engine/mouth.js: the speaker's mouth opens with their voice (docs/TALKING_FACES.md; owner, 28 November 2026: movements, faces and talking as one).
   A body built with "mouth": true has a shape key MouthOpen (tools/garvey/era.py, kept by tools/people/pack.mjs). While a recorded line plays, the person
   speaking it opens their mouth with the loudness of the voice (engine/filmvoice.js level()); otherwise every mouth is shut. Only a real recording moves a
   mouth: a line with no clip, the sound off or blocked audio leave it closed, and the player's own text-only replies never move one.

     const M = createMouth({ level: () => sharedVoice().level() });
     M.speak(body)    this person is speaking the line now (their mouth follows the voice); M.speak(null) or M.stop(): nobody is, every mouth closes
     M.tick(dt)       each frame (it also runs itself with requestAnimationFrame where there is one)
   createDialogueCast (engine/gesture.js) makes one and calls it for every line, so a game does nothing of its own (rule 10). Someone who never speaks
   (userData.silent: Nanny) never moves their mouth. */
export const MOUTH_MAX = 0.5;   /* the widest a mouth opens in speech: the full MakeHuman "mouth-open" is a shout (looked at on Galdy, 29 November 2026) */
const shapesOf = (body) => { const list = []; body && body.traverse && body.traverse((o) => { const d = o.morphTargetDictionary; if (d && d.MouthOpen !== undefined) list.push([o, d.MouthOpen]); }); return list; };
export const hasMouth = (body) => shapesOf(body).length > 0;

export function createMouth({ level = () => 0, max = MOUTH_MAX, raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null, now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) } = {}) {
  const open = new Map();   /* body -> { shapes, v } : every mouth that is open or closing */
  let speaker = null, last = now();
  const set = (m, v) => { for (const [o, i] of m.shapes) o.morphTargetInfluences[i] = v; };
  const M = {
    speak(body) {
      speaker = body && !(body.userData && body.userData.silent) ? body : null;
      if (speaker && !open.has(speaker)) { const shapes = shapesOf(speaker); if (shapes.length) open.set(speaker, { shapes, v: 0 }); else speaker = null; }
    },
    stop() { speaker = null; },
    value(body) { const m = open.get(body); return m ? m.v : 0; },
    tick(dt) {
      for (const [body, m] of open) {
        const want = body === speaker ? Math.min(1, level()) * max : 0;
        const k = want > m.v ? Math.min(1, dt * 28) : Math.min(1, dt * 14);   /* opens quickly with a syllable, closes a little slower, so it does not flicker */
        m.v += (want - m.v) * k; if (m.v < 0.002 && body !== speaker) { set(m, 0); open.delete(body); continue; }
        set(m, m.v);
      }
    },
  };
  if (raf) { const loop = () => { const t = now(), dt = Math.min(0.1, (t - last) / 1000); last = t; M.tick(dt); raf(loop); }; raf(loop); }
  return M;
}
