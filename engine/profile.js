/* engine/profile.js: who a person is, and which clips suit them (docs/MOCAP_INGAME.md; owner, 6 December 2026).
   Every game picks a person's idle, walk, gesture and one-off action the same way, from one registry of tagged clips (engine/profile-clips.js), so a change is made in
   one place and every game has it (rule 10). A game no longer writes its own `isKid`, `isElder`, `isMan`, `idlesOf` or `walkOf` (Kendal's life.js did).

     const p = profileOf(person, { era: 1957, scene: 'lively', role: 'background', have: ['prop:case'] });
     choose(p, { kind: 'walk', has: (c) => ctl.get(c) });                 -> ['McWalkOld', ...] best first; only clips the game ships (`has`)
     choose(p, { kind: 'act', mood: 'greet', social: 'player', role: 'talk', has });
     why('McCry', p, { has });                                              -> '' when it may play, else the plain reason (dev logs and tests)

   profileOf reads any of the person shapes the engine has: a game's cast entry ({ base, scale, props, lamp, hat, uniform }), an ambient person ({ id, base, m, sex, kid, old }),
   a gesture speaker ({ sex, kid, old, seated, holds, uniform }) or a body (its userData). It never needs a game's own code.

   What a clip must pass, in order (the first failure is the reason `why` gives):
     rejected clips never; a clip the game does not ship (`has`); the role (a close talk takes only `talk` clips; the background takes either); the kind; a seat for seated
     people; age and sex; hands (a hand that holds a hanging thing plays no gesture); what the scene must give (`needs`: props, a seat, stairs, a partner); the trait;
     the scene mood (a sad scene gets no lively clip); sensitive clips only when allowed; a hat against the brim; the cloth measure for this body; the place; rule 4.
   Then they are ordered by how well the soft tags fit: energy, social setting, place, mood, and a clip made for this age, sex or trait first. */
import { CLIPS, VOCAB } from './profile-clips.js';
import { isBanned } from './rule4.js';
import { MEASURE } from './mocap-measure.js';
export { CLIPS, VOCAB, MEASURE };

/* the most a hand may go into the cloth (cm) before a clip is left out for that body; the owner judges the small ones (a thumb under a long cuff) in the game */
export const TOLERANCE = { talk: 4, background: 5 };
/* a take that ever gets further than this (metres) from where it started walks and then acts: it must be cut into an in-place piece, or the engine must move the body along it (needs 'cut') */
export const CUT_AT = 0.5;

const has = (list, v) => !!list && list.includes(v);
const toList = (v) => (v == null ? [] : Array.isArray(v) ? v : v instanceof Set ? [...v] : [v]);

/* ---------- who someone is ---------- */
const OLD_RE = /elder|old|gran/i, MAN_RE = /^(man|boy|student|galdy)/i, WOMAN_RE = /^(woman|girl)/i;
/* the bodies the cloth check knows something about: man_suit's long cuffs hide a thumb, Galdy's coat skirt meets the hands in a few clips */
const BODY = { man_suit: { sex: 'm', risks: ['cuff'] }, galdy: { sex: 'm', risks: ['skirt'] } };

export function profileOf(src = {}, ctx = {}) {
  const m = src.m || (src.userData ? src : null), u = (m && m.userData) || {};
  const body = String(src.base || src.bodyId || src.body || u.base || u.bodyId || src.model || src.id || '').trim();
  const scaleY = src.scale && typeof src.scale === 'object' ? src.scale.y : (typeof src.scale === 'number' ? src.scale : (m && m.scale ? m.scale.y : 1));
  const info = BODY[body] || {};
  const kid = src.kid !== undefined ? !!src.kid : (scaleY < 0.88 || /^(boy|girl)/.test(body) && scaleY < 0.9);
  const old = src.old !== undefined ? !!src.old : (OLD_RE.test(body) || !!u.elder);
  const sex = src.sex === 'm' || src.sex === 'f' ? src.sex : info.sex || (MAN_RE.test(body) ? 'm' : WOMAN_RE.test(body) ? 'f' : null);
  const grips = u.grips || [], props = toList(src.props), held = toList(u.held);
  const holding = new Set([...toList(src.holding), ...grips.map((g) => g.prop || g.kind).filter(Boolean), ...(src.cane || u.cane ? ['cane'] : [])]);
  const hangs = src.holds !== undefined ? !!src.holds : !!(props.length || src.lamp || held.length || grips.some((g) => g.wrap && g.hangs));
  const traits = new Set([...toList(src.traits), ...(src.uniform || u.uniform ? ['proud'] : []), ...(src.build === 'heavy' ? ['heavy'] : [])]);
  return {
    id: src.id || body, body, age: kid ? 'child' : old ? 'old' : 'adult', sex,
    role: ctx.role || src.role || 'background', scene: ctx.scene || null, era: ctx.era !== undefined ? ctx.era : null,
    hangs, holding, hat: !!(src.hat || u.hat), uniform: !!(src.uniform || u.uniform), seated: !!(src.seated || u.sits || u.seatAnchor), silent: !!(src.silent || u.silent),
    traits, risks: info.risks || [], have: new Set([...toList(ctx.have), ...[...holding].map((h) => 'prop:' + h)]),
  };
}

/* does the clip's hips height need keeping (engine/anim.js HIPS_Y)? A clip whose hips rise and fall by 12 cm or more (a bend, a sit, a duck, a jump, stairs) would stand at full height
   on bent legs without it. Measured from the baked path (the performer's own scale, so only the size of the rise counts, not the height). The registry's own `hipsY` true or false wins. */
export const RISE_AT = 0.12;
export function hipsYOf(name) {
  const c = CLIPS[name], k = MEASURE[name]; if (!c) return false; if (c.hipsY !== null) return c.hipsY;
  return !!k && k.rise >= RISE_AT;
}

/* what a clip needs from the scene, with the measured travel: a take that walks and then acts needs 'cut' (engine/profile.js CUT_AT) */
export function needsOf(name) {
  const c = CLIPS[name]; if (!c) return [];
  const n = [...c.needs], k = MEASURE[name];
  if (k && c.kind === 'act' && k.reach > CUT_AT && !n.includes('cut')) n.push('cut');
  return n;
}

/* ---------- may this clip play, and how well does it fit ---------- */
export function why(name, p, want = {}) {
  const c = CLIPS[name]; if (!c) return 'not in the registry';
  const status = toList(want.status).length ? toList(want.status) : ['candidate', 'approved'];
  if (!status.includes(c.status)) return c.status;
  if (c.role === 'none') return 'never used';
  if (want.has && !want.has(name)) return 'the game does not ship it';
  const role = want.role || p.role || 'background';
  if (role === 'talk' && c.role !== 'talk') return 'background only';
  if (want.voice && c.voice !== 'both' && c.voice !== want.voice) return 'a ' + c.voice + ' clip';
  const kinds = toList(want.kind); if (kinds.length && !kinds.includes(c.kind)) return 'kind ' + c.kind;
  const seatedWanted = want.posture ? want.posture === 'seated' : !!p.seated;
  if (seatedWanted !== (c.posture === 'seated')) return seatedWanted ? 'standing clip for a seated person' : 'seated clip';
  if (c.age && !has(c.age, p.age)) return 'not for ' + p.age;
  if (c.sex && p.sex && c.sex !== p.sex) return 'not for ' + (p.sex === 'm' ? 'a man' : 'a woman');
  if (p.hangs && c.hands !== 'free' && !(c.hands === 'hold' && p.holding.has(c.prop))) return 'a hand is full';
  if (p.holding.size && !p.hangs && ['gesture', 'hips', 'back', 'pockets', 'face', 'out'].includes(c.hands)) return 'a hand is full';
  const have = new Set([...p.have, ...toList(want.have)]);
  for (const need of needsOf(name)) { if (need === 'cut' && want.cut) continue; if (!have.has(need)) return 'needs ' + need; }
  if (c.trait && !p.traits.has(c.trait)) return 'for ' + c.trait + ' people only';
  const scene = want.scene || p.scene; if (c.scene.length && scene && !c.scene.includes(scene)) return 'not for a ' + scene + ' scene';
  if (scene === 'sad' && c.energy === 'lively' && c.kind !== 'idle') return 'too lively for a sad scene';
  if (c.sensitive && !toList(want.allow).includes(c.sensitive)) return 'sensitive (' + c.sensitive + '): not allowed here';
  if (c.hat && p.hat) return 'a hat is in the way';
  const tol = want.tolerance !== undefined ? want.tolerance : TOLERANCE[role] !== undefined ? TOLERANCE[role] : TOLERANCE.background, cm = c.cloth[p.body];
  if (cm !== undefined && cm > tol) return `the hands go ${cm} cm into ${p.body}`;
  const places = toList(want.place); if (places.length && c.place.length && !places.some((x) => c.place.includes(x))) return 'not for this place';
  if (want.mood && !toList(want.mood).some((x) => c.mood.includes(x))) return 'not for this mood';
  if (isBanned(name)) return 'rule 4';
  return '';
}
function score(c, p, want) {
  let s = 0;
  if (want.energy && c.energy === want.energy) s += 2;
  if (want.social && c.social.includes(want.social)) s += 2;
  if (toList(want.place).some((x) => c.place.includes(x))) s += 1;
  if (want.mood && toList(want.mood).some((x) => c.mood.includes(x))) s += 1;
  if (c.age && c.age.length === 1) s += 4;   /* made for exactly this age (the old walk, the child's skip): before the plain clip. A clip allowed for two ages only leaves the others out. */
  if (c.sex) s += 1; if (c.trait) s += 3;   /* made for this sex or trait */
  if (c.role === 'talk' && (want.role || p.role) === 'talk') s += 1;
  if (c.status === 'approved') s += 1;
  return s;
}
/* the clips this person may play, best first; ties by name, so the order is the same everywhere (a game picks from it with its own seeded random) */
export function choose(p, want = {}) {
  const out = []; for (const name of Object.keys(CLIPS)) if (!why(name, p, want)) out.push([score(CLIPS[name], p, want), name]);
  out.sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1)); return out.map((x) => x[1]);
}
/* The clip one background person keeps as their own walk or idle, so a crowd is not all in step and each stands and walks in a way that fits who they are (a heavy man, an old
   woman, a proud official, a child). Only the quiet clips (energy 'calm', or 'lively' in a lively scene, or 'tired' in a sad one: never a tense or hurt walk in a crowd), and only
   clips the game ships (`has`). The same person gets the same clip every time: `seed` is a number made from who they are, and the pick leans to the best fit (squared), so most
   people have the plain walk and a few have another. null when the game ships none of them (the game's own Walk and Idle stay). */
const QUIET = { calm: ['calm'], lively: ['calm', 'lively'], sad: ['calm', 'tired'] };
export function personal(p, kind, want = {}, seed = 0) {
  const scene = want.scene || p.scene || 'calm', ok = kind === 'walk' && scene === 'lively' ? QUIET.calm : QUIET[scene] || QUIET.calm;   /* a lively walk is a skip (McWalkHappy bobs 12 cm): kept for a celebration, not the crowd's everyday walk */
  const list = choose(p, { ...want, kind, role: 'background', scene }).filter((n) => ok.includes(CLIPS[n].energy) && !CLIPS[n].needs.length && CLIPS[n].hands !== 'hips');   /* hands on hips is a pose for one person, not what a crowd does */
  if (!list.length) return null; let h = (seed ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; const r = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  return list[Math.floor(r * r * list.length)];
}
/* one of them: usually the best, sometimes another, never `last` when there is a choice (the same rule as engine/gesture.js) */
export function pickOne(list, last = null, rnd = Math.random) {
  if (!list.length) return null; const fresh = list.length > 1 ? list.filter((c) => c !== last) : list; return rnd() < 0.6 ? fresh[0] : fresh[(rnd() * fresh.length) | 0];
}

/* ---------- the name lists engine/anim.js adds to its own (STANDING, SEATED, WALKS, RUNS, HIPS_Y, HAND_TALK) ---------- */
const names = (f) => Object.values(CLIPS).filter(f).map((c) => c.name);
export const NAMES = {
  walks: names((c) => c.pace),                                   /* the game moves the person and the clip is paced to the ground (WALKS) */
  runs: names((c) => c.pace && c.kind === 'run'),                /* paced up to MAX_RUN_RATE (RUNS) */
  hipsY: names((c) => hipsYOf(c.name)),                                 /* the hips go low or high: keep their height (HIPS_Y) */
  standing: names((c) => c.stance === 'level'),                  /* the standing level and leg rest (STANDING) */
  seated: names((c) => c.posture === 'seated'),                  /* locks to a seat (SEATED); none yet: only Sit* names do */
  gestures: names((c) => c.hands === 'gesture'),                 /* the hands move: not for a hand that holds a case or a basket (HAND_TALK) */
  props: names((c) => c.hands === 'hold'),                       /* a hand holds a prop: the clip needs one (ambient PROP) */
  loose: names((c) => c.role !== 'none' && c.hands !== 'hold'),  /* the captured hand is left loose: the engine curls each finger a little more than the one before (anim.js lazyHand) */
  all: Object.keys(CLIPS),
  shipped: names((c) => c.role !== 'none' && c.status !== 'rejected'),
};
/* a RegExp that matches exactly these names, to add to one of anim.js's own: `alt(NAMES.walks)` is `McWalkNeutral|McWalkProud|...` ('' when there are none) */
export const alt = (list) => list.join('|');
