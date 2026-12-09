/* tools/anims/mocap/manifest.mjs: the manifest that describes captured clips, and its checks. Format and fields: docs/MOCAP_LOCOMOTION.md.

   { "version": 1, "about": "...",
     "sources": [{ "id", "path", "url", "sha256", "rig", "fps", "units": "cm" | "m", "licence", "credit", "provenance" }],
     "clips":   [{ "name", "source", "frames": [first, last], "action", "loop", "translation": "game" | "clip", "yaw": "game" | "clip",
                   "turn": { "dir": "left" | "right" }, "blend": seconds, "clear": { "thigh", "jacket", "body", "margin" }, "status", "note" }] }

   action       review (a whole take, for side-by-side review only), idle, walk, run, turn, start, stop, act (a one-off action played once: sit down, pick up, dig, wave; it keeps its own travel and heading)
   translation  game: the game moves the body and the clip plays in place; clip: the clip's own travel is kept (review, starts, stops)
   yaw          game: the game turns the body, so the clip's change of heading is taken out; clip: the clip turns the body (turns, review)
   hands        the library clip whose finger pose the clip takes (default: Run for a run, Idle for the rest; hands.mjs)
   palm         how much of the turn that brings each palm round to face the body is given (default 1; false keeps the capture's twist, as for hands behind the back)
   upright      the share (0 to 1) of the back's mean forward lean taken away, for styles that stoop far (owner rule 12)
   unwind       the forearm twist (degrees) the forearm keeps; more is moved up into the upper arm (default 20; false keeps the capture's)
   wrist        the most a hand may bend from its forearm, in degrees (default 25; false keeps the capture's wrists)
   clear        hands kept out of the clothes by turning each arm at the shoulder (tools/anims/mocap/clear.mjs); left out, the arms are as captured
   status       fixture and rejected never leave review; candidate goes into the staged pack only; approved may go into the shared library
   Every check returns plain lines; an empty list means the manifest may be imported. */
export const ACTIONS = ['review', 'idle', 'walk', 'run', 'turn', 'start', 'stop', 'act'];
export const STATUS = ['fixture', 'candidate', 'approved', 'rejected'];
export const LOOPS = ['idle', 'walk', 'run'];
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

export function manifestProblems(M, { library = [] } = {}) {
  const out = []; if (!isObj(M)) return ['the manifest is not an object'];
  if (M.version !== 1) out.push(`version is ${JSON.stringify(M.version)}: this importer reads version 1`);
  if (!Array.isArray(M.sources) || !M.sources.length) out.push('no sources'); if (!Array.isArray(M.clips) || !M.clips.length) out.push('no clips');
  const src = new Map();
  for (const s of M.sources || []) {
    const id = s && s.id; if (!isObj(s) || typeof id !== 'string' || !id) { out.push('a source with no id'); continue; }
    if (src.has(id)) out.push(`two sources are called ${id}`); src.set(id, s);
    if (typeof s.path !== 'string' || !s.path) out.push(`source ${id}: no path`);
    if (!/^[0-9a-f]{64}$/.test(s.sha256 || '')) out.push(`source ${id}: sha256 must be the file's 64 hex digit hash, so the exact input is known`);
    if (typeof s.rig !== 'string' || !s.rig) out.push(`source ${id}: no rig`);
    if (!(s.fps > 0)) out.push(`source ${id}: no fps`); if (!['cm', 'm', 'cmu'].includes(s.units)) out.push(`source ${id}: units must be "cm", "m" or "cmu"`);
    for (const k of ['licence', 'credit', 'provenance']) if (typeof s[k] !== 'string' || !s[k].trim()) out.push(`source ${id}: no ${k} (the credit stays with every clip made from it)`);
  }
  const seen = new Set(), lib = new Set(library);
  for (const c of M.clips || []) {
    const n = c && c.name; if (!isObj(c) || typeof n !== 'string' || !n) { out.push('a clip with no name'); continue; }
    if (!/^[A-Z][A-Za-z0-9]{1,31}$/.test(n)) out.push(`clip ${n}: a name is a capital letter then letters and digits, 32 at most`);
    if (seen.has(n)) out.push(`duplicate clip name ${n}`); seen.add(n);
    if (lib.has(n) && !c.replaces) out.push(`clip ${n}: the library already has a clip of that name (rename it, or write "replaces": true to replace that one)`);
    if (!src.has(c.source)) out.push(`clip ${n}: unknown source ${JSON.stringify(c.source)}`);
    const f = c.frames; if (!Array.isArray(f) || f.length !== 2 || !f.every(Number.isInteger) || f[0] < 0 || f[1] <= f[0]) out.push(`clip ${n}: frames must be [first, last], whole numbers, first before last`);
    if (!ACTIONS.includes(c.action)) out.push(`clip ${n}: action must be one of ${ACTIONS.join(', ')}`);
    if (!STATUS.includes(c.status)) out.push(`clip ${n}: status must be one of ${STATUS.join(', ')}`);
    if (typeof c.loop !== 'boolean') out.push(`clip ${n}: loop must be true or false`); else if (c.loop && !LOOPS.includes(c.action)) out.push(`clip ${n}: a ${c.action} is played once, not looped`);
    for (const k of ['translation', 'yaw']) if (!['game', 'clip'].includes(c[k])) out.push(`clip ${n}: ${k} must be "game" or "clip"`);
    if (c.action === 'review' && c.status !== 'fixture' && c.status !== 'rejected') out.push(`clip ${n}: a review take is a fixture: it is never packed`);
    if (c.action === 'turn') { if (!isObj(c.turn) || !['left', 'right'].includes(c.turn.dir)) out.push(`clip ${n}: a turn says which way: "turn": { "dir": "left" } or "right"`); if (c.yaw !== 'clip') out.push(`clip ${n}: a turn keeps its own change of heading: "yaw": "clip"`); }
    else if (c.turn !== undefined) out.push(`clip ${n}: only a turn has "turn"`);
    if ((c.action === 'walk' || c.action === 'run') && c.loop && (c.translation !== 'game' || c.yaw !== 'game')) out.push(`clip ${n}: a looping ${c.action} is moved and turned by the game: "translation": "game", "yaw": "game"`);
    if (c.clear !== undefined) { const k = c.clear; if (!isObj(k) || !(k.thigh > 0.05 && k.thigh < 0.4) || (k.margin !== undefined && !(k.margin >= 0 && k.margin < 0.1)) || (k.window !== undefined && !(k.window >= 0 && k.window <= 1)) || (k.hands !== undefined && !(k.hands >= 0 && k.hands < 0.2)) || (k.max !== undefined && !(k.max > 0 && k.max <= 60)) || (k.rate !== undefined && !(k.rate >= 30 && k.rate <= 1000)) || (k.body !== undefined && k.body !== false && !(Array.isArray(k.body) && k.body.length === 3 && k.body.every((x) => x > 0.05 && x < 0.4)))) out.push(`clip ${n}: "clear" is { "thigh": metres 0.05 to 0.4, "jacket": true|false, "margin": metres under 0.1, "body": [half width, front, back] metres or false, "window": seconds 0 to 1, "max": degrees up to 60, "rate": degrees a second 30 to 1000 } (tools/anims/mocap/clear.mjs)`); }
    if (c.hands !== undefined && !(typeof c.hands === 'string' && (!library.length || lib.has(c.hands)))) out.push(`clip ${n}: "hands" names the library clip whose finger pose it takes (Idle, Run ...)`);
    if (c.palm !== undefined && c.palm !== false && !(c.palm >= 0 && c.palm <= 1)) out.push(`clip ${n}: "palm" is the share of the turn toward the body to give, 0 to 1, or false`);
    if (c.upright !== undefined && !(c.upright >= 0 && c.upright <= 1)) out.push(`clip ${n}: "upright" is the share of the back's mean forward lean taken away, 0 to 1`);
    if (c.unwind !== undefined && c.unwind !== false && !(c.unwind >= 0 && c.unwind <= 90)) out.push(`clip ${n}: "unwind" is the forearm twist kept, 0 to 90 degrees, or false`);
    if (c.wrist !== undefined && c.wrist !== false && !(c.wrist >= 5 && c.wrist <= 90)) out.push(`clip ${n}: "wrist" is the most the hand may bend from the forearm, 5 to 90 degrees, or false`);
    if (c.blend !== undefined && !(c.blend >= 0 && c.blend <= 1)) out.push(`clip ${n}: blend is the seconds of the loop join, 0 to 1`);
  }
  return out;
}
/* does this clip need the root's own movement over the floor? (a take with no hip position track cannot give it) */
export const needsRoot = (c) => c.action !== 'idle' || c.translation === 'clip';
export const packable = (c, { approvedOnly = false } = {}) => c.status === 'approved' || (!approvedOnly && c.status === 'candidate');
