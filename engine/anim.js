import { anchorSeat } from './placement.js';
import { joinTick } from './joinbody.js';
import { beginPoseCorrection, endPoseCorrection, clearPoseCorrection, jointTurnLimiter } from './bone-pose.js';
/* engine/anim.js: one Mixamo clip library shared by every character (same skeleton).
   loadClips(gltf) fills CL; animate(model, clipName) gives each person a controller. See docs/ENGINE.md. */
import * as THREE from 'three';
import { RIG_REST } from './rig-rest.js';
export const CL = {};          /* clip name -> AnimationClip, from shared/anims */
export const mixers = [];      /* every mixer made by animate(); the game updates the visible ones each frame */
let peopleClip = null; export function setFallbackClip(c) { peopleClip = c; }   /* used when a named clip is missing */
export function loadClips(gltf) { for (const a of gltf.animations) CL[a.name] = a; }
const _gp = new THREE.Vector3();
export const HIPS_Y = /^(Sit|Injured|StumbleBack|FallBack|JogStumble|Terrified|Pray|Sad|Sword|Slash|Block|Punch|Laugh|Sheathe|Draw|Write|Kneel|Crawl|Scared|Duck|Hurt|PlayGuitar|PlayPiano|TalkM3$|AskQuestion$)/;   /* clips whose hips go low (sitting, kneeling, crouching, a sore stoop): keep their hips height, or a kneeling body would stand at full height on bent legs */
/* seated clips: the hips stay over the spot the game put the person, and face the way the game turned them. Most are named Sit*, but some seated clips are not. */
export const SEATED = /^(Sit|TalkM3$|AskQuestion$|PlayPiano$|Pray4$)/;
export const isSeated = (name) => SEATED.test(name || '');
/* every animated body, in a dev build only (the place audit's hand check, engine/audit.js auditReach, finds the people of any game here; a public build keeps no list) */
export const BODIES = new Set();
/* Clips never used to fill idle time (owner, 19 November 2026: a person standing about and looking around "looks silly"). Every idle, reaction and
   background-life choice in the engine skips them (idleOK), a body never rests on one (animate), and the controller will not play one (play)
   unless a scene asks for it on purpose with ctl.cue(name) (Nanny Town: the soldiers look up into the trees when they hear something). */
export const NOT_IDLE = new Set(['LookAround', 'LookOverShoulder', 'FallBack']);   /* FallBack: Morant Bay's fall at the volley, only ever cued by its film */
export const idleOK = (k) => !NOT_IDLE.has(k);
/* walking clips (played in place, paced to the ground speed by ctl.pace) and the looping clips whose ends are joined so they never snap */
export const WALKS = /^(Walk|WalkM|WalkM2|Run|RunM2|RunSprint|Carry|SadWalk|CarryBagWalk|CarryHeadWalk2?|HoldWalk|HurtWalk|InjuredWalk|RifleWalk2?|RifleCrouchWalk)$/;
export const MAX_WALK_RATE = 1.9;
/* a run may be played faster than a walk before it looks wrong (3 December 2026): after the stride fix (2 December) a runner moved at the game's speed
   with the walk's 1.9 ceiling slid (Port Royal's Abba 63 cm a loop, Kendal's Dawn 19 cm). A runner is now paced up to 2.4, and topSpeed() says how
   fast the game may move a body on a clip before its feet slide, so a game moves its runner no faster than that. */
export const MAX_RUN_RATE = 2.4, RUNS = /^(Run|RunM2|RunSprint)$/;
export const rateCap = (clip) => (RUNS.test(clip.name) ? MAX_RUN_RATE : MAX_WALK_RATE);
/* the fastest ground speed (metres a second) this body can be moved on this clip with its feet keeping time: want, or less */
export function topSpeed(m, clip, want = Infinity) { if (!clip) return want; const s = strideOf(m, clip); return s > 0.05 ? Math.min(want, rateCap(clip) * s / clip.duration) : want; }
const SEAM = /^(Walk|WalkM|WalkM2|Run|RunM2|RunSprint|Carry|Tread|SadWalk|CarryBagWalk|CarryHeadWalk2?|HoldWalk|HurtWalk|InjuredWalk|RifleWalk2?|RifleCrouchWalk|Terrified|Pray)$/;
/* the idles, talks and seated loops are joined too (owner, 30 November 2026, The Shark Papers: Mr Fitton's idle "has a glitch in the loop": IdleM
   ended 14 degrees from where it began at the left leg, so the leg snapped back every four seconds). Every game, every such clip. */
const IDLE_SEAM = /^(Idle|IdleM\d?|OldIdle|HappyIdle|Sad\d|Cry|SitIdle\d*|SitTalk\d?|Talk\d|TalkM\d?|Carry(Head|Bag)?Idle|BarrowIdle|Listen\d?|Thinking|Bored)$/;
export function seamLoop(c, only = null) {   /* make a looping clip end exactly where it starts, spreading the gap over the cycle so it never snaps; only: a RegExp of the tracks to join (all if none) */
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), err = new THREE.Quaternion(), part = new THREE.Quaternion(), id = new THREE.Quaternion();
  for (const t of c.tracks) { if (only && !only.test(t.name)) continue; const v = t.values, tm = t.times, n = tm.length; if (!n) continue; const T0 = tm[0], T = tm[n - 1] - T0 || 1;
    if (/quaternion$/.test(t.name)) { qa.fromArray(v, 0).normalize(); qb.fromArray(v, (n - 1) * 4).normalize(); err.copy(qb).invert().premultiply(qa).normalize(); qa.toArray(v, 0);   /* err * last = first */
      for (let i = 1; i < n; i++) { part.copy(id).slerp(err, (tm[i] - T0) / T); qb.fromArray(v, i * 4).normalize().premultiply(part).normalize(); qb.toArray(v, i * 4); } }
    else { const k = v.length / n; for (let j = 0; j < k; j++) { const d = v[j] - v[(n - 1) * k + j]; for (let i = 1; i < n; i++) v[i * k + j] += d * (tm[i] - T0) / T; } } }
  return c; }
export function walkM() {   /* a steadier man's walk from the shared clip: damp the hip and spine twist and the swing of the arms */
  if (CL._wm || !CL.Walk) return CL._wm; const c = CL.Walk.clone(); c.name = 'WalkM'; const q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ');
  const K = { Hips: [0.25, 0.6, 0.35], Spine: [0.3, 0.7, 0.4], Spine1: [0.3, 0.7, 0.4], Spine2: [0.35, 0.8, 0.5], LeftArm: [0.7, 0.75, 1], RightArm: [0.7, 0.75, 1], LeftLeg: [1, 0.72, 1], RightLeg: [1, 0.72, 1] };
  for (const t of c.tracks) { const m = t.name.match(/mixamorig(\w+)\.quaternion$/); if (!m || !K[m[1]]) continue; const [ky, kx, kz] = K[m[1]], v = t.values;
    const avg = new THREE.Euler(0, 0, 0, 'YXZ'); let n = 0, sx = 0, sy = 0, sz = 0; for (let i = 0; i < v.length; i += 4) { e.setFromQuaternion(q.set(v[i], v[i + 1], v[i + 2], v[i + 3])); sx += e.x; sy += e.y; sz += e.z; n++; } avg.set(sx / n, sy / n, sz / n);
    for (let i = 0; i < v.length; i += 4) { e.setFromQuaternion(q.set(v[i], v[i + 1], v[i + 2], v[i + 3])); e.set(avg.x + (e.x - avg.x) * kx, avg.y + (e.y - avg.y) * ky, avg.z + (e.z - avg.z) * kz); if (m[1] === 'Hips' || /Spine/.test(m[1])) e.x = avg.x * 0.4 + (e.x - avg.x);   /* less forward lean */
      q.setFromEuler(e); v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w; } }
  CL._wm = c; return c; }
/* clips that tip the head down so far that the jaw goes into a shirt collar (the full check, 29 November 2026: Garvey 1916, the 1919 engineer, 11 to 28 mm in ShakeNo and NervousLook).
   Only the forward tip of the neck and head is cut to this share of the clip's, measured from the Idle; the shake and the look round are kept whole. */
export const CHIN_UP = { '^(ShakeNo|NervousLook)$': { Neck: 0.4, Head: 0.4 } };
export const BOW = { '^Kneel': { Neck: 0.35, Head: 0.8, Spine2: 0.7, LeftShoulder: 0.3, RightShoulder: 0.3 }, '^ShakeNo$': { LeftShoulder: 0.35, RightShoulder: 0.35 } };   /* Kneel: keep 35% of the neck's bow, 80% of the head's and 70% of the upper chest's (a flat collar lies on the upper back; bowed fully, the neck pulled away and the collar stood up like a wing). ShakeNo: a third of its shrug (the full shrug pushed the throat and shoulder blades through a shirt by 12 to 16 mm, 29 November 2026) */
/* Posture. From 16 to 21 November 2026 three trunk bones were turned by fixed amounts here for every clip (POSTURE), to undo a tipped ribcage. The real cause was that the
   clips force every body's bones to one skeleton's rest angles; fitRig() below now puts that right for every bone of every body, so POSTURE is no longer applied. It is kept
   only so a review can draw the old stance beside the new one: a dev page that sets globalThis.__noFit before the clips load gets the old behaviour (people-sheet g_noFit=1). */
export const POSTURE = { Spine1: -18, Spine2: 38, Neck: -20 };
/* Standing clips (idles, talking, gestures) were made with the hips back and the knees bent about 30 degrees, so everyone stood in a slump, like a zombie (owner, 17 November 2026).
   For those clips the thigh is turned back, the knee straightened and the foot set flat again. Walking, running, carrying, kneeling and seated clips are left as they are: they do not have the slump. */
/* (21 November 2026: STANCE is no longer applied. It was set while every man's hips were held 13 to 15 degrees back by the skeleton fault that fitRig() now puts
   right; with the hips where they belong, it pushed the knee behind the line from hip to ankle and the legs bowed backwards (owner: "this curve at the foot should
   be fixed"), and at half strength some clips stood with bent knees and others did not. restLegs() below does the job clip by clip. STANCE is kept for the g_noFit review view.) */
export const STANCE = { LeftUpLeg: 14, RightUpLeg: 14, LeftLeg: 28, RightLeg: 28, LeftFoot: -14, RightFoot: -14 };
export const STANDING = /^(Angry|NervousLook|ShakeNo|NodYes|LanternIdle|Handshake2?|NodYes2|NodHard|NodLong|ShakeNo2|ShakeAnnoyed|ShakeThink|AngryGesture|Dismiss|HappyHands|ReliefSigh|LookAway|WeightShift|Thankful|Greet|LookOverShoulder|HappyIdle2|StandPoseM|Agree|Argue|BriefcaseIdle|Cheer|Clap|Comfort\w*|Cry|Drink|HappyIdle|HeadTurn|HurtIdle|Idle|IdleM|Laugh|ListenMusic|LookAround|Nod|OldIdle|Point|ReachOut|Sad\d|Salute|Scared|Shrug|Speech|Talk\d|TalkM\d|Wave|WaveSlow|Write|Yell|TorchIdle|RifleIdle|CarryIdle|CarryHeadIdle)$/;   /* turning the shoulders back as well was tried: it helped four poses but made the full every-clip gate (tools/review/people-check.mjs) worse in Garvey and Nanny Town, so the arms are left as the clips have them */
function posture(c, name) { const q = new THREE.Quaternion(), r = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), st = STANDING.test(name || '');
  for (const t of c.tracks) { const m = t.name.match(/mixamorig:?(\w+)\.quaternion$/); const deg = m ? ((globalThis.__noFit ? POSTURE[m[1]] : 0) || (st && globalThis.__noFit ? STANCE[m[1]] : undefined)) : undefined; if (!deg) continue; r.setFromAxisAngle(X, deg * Math.PI / 180); const v = t.values;
    for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i).premultiply(r).toArray(v, i); } } }
/* Standing level (owner, 21 November 2026: "why does everyone still have this crooked lean?"). The standing clips rest the weight on one leg: the hips tip 4 to 10 degrees
   to one side, the chest tips back the other way and the trunk turns a few degrees, sometimes for the whole clip (Speech: hips 10 degrees on average; Talk1: the whole trunk 5
   to 7), sometimes for many seconds at a time (the plain Idle shifts from one leg to the other). On a body in a suit that reads as a crooked man, in every game. For every
   standing clip the hips and the three spine bones lose their average sideways tip and average turn, and what is left of the tip and turn (the weight shifts, the sway) is
   kept at LEVEL of its size, so people stand level and face the way they are set, and still move. Their average lean forward or back comes out too (the plain Idle held
   the chest 6 to 7 degrees back, which from the side read as a belly pushed forward); every bend forward and back round that average is kept whole. The neck loses only its average
   tip and keeps its own movement on top of the chest (a look to the side is meant); the head follows it. The legs keep the directions the clip gave them, so the feet stay
   where they were.
   tools/review/posture-probe.mjs prints the tip and turn of any body in any clip. */
const TRUNK = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'], LEGS = ['LeftUpLeg', 'RightUpLeg'], LEVEL = { tip: 0.35, turn: 0.5 };
function levelStance(c, O = LEVEL) { if (globalThis.__noFit) return; const T = {}; for (const t of c.tracks) { const m = t.name.match(/^mixamorig:?(\w+)\.quaternion$/); if (m) T[m[1]] = t; } if (TRUNK.some((n) => !T[n])) return;
  const rest = TRUNK.map((n) => new THREE.Quaternion().fromArray(RIG_REST[n])), inv = rest.map((r) => r.clone().invert()), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), N = 48, mean = TRUNK.map(() => [0, 0, 0]);
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const lean = (t) => { const w = new THREE.Quaternion(), out = []; for (let k = 0; k < TRUNK.length; k++) { w.multiply(sampleQ(T[TRUNK[k]], t, q)); e.setFromQuaternion(q.copy(w).multiply(inv[k])); out.push([e.x, e.y, e.z]); } return out; };   /* each trunk bone against its rest: pitch, turn, tip */
  for (let i = 0; i < N; i++) { const L = lean(c.duration * (i + 0.5) / N); for (let k = 0; k < TRUNK.length; k++) { mean[k][0] += wrap(L[k][1] - L[0][1]) / N; mean[k][1] += L[k][2] / N; mean[k][2] += L[k][0] / N; } }
  const NK = TRUNK.length - 1, turnOf = (L, k) => k ? L[0][1] + (wrap(L[k][1] - L[0][1]) - mean[k][0]) * O.turn : L[0][1];
  const keep = O.keep || 0; for (const m of mean) m[2] -= Math.max(-keep, Math.min(keep, m[2]));   /* O.keep: an average lean up to this size stays (a walk leans a little into its stride) */
  const level = (t) => lean(t).map(([x, y, z], k, L) => new THREE.Quaternion().setFromEuler(k < NK ? e.set(x - mean[k][2], turnOf(L, k), (z - mean[k][1]) * O.tip) : e.set(x, turnOf(L, NK - 1) + wrap(y - L[NK - 1][1]), z - mean[k][1])).multiply(rest[k]));   /* the same bones, level, in the skeleton's space; the neck keeps its own turn and sway on the chest and loses only its average tip */
  const a = new THREE.Quaternion(), vals = {};
  for (let k = 0; k < TRUNK.length; k++) { const tr = T[TRUNK[k]], v = new Float32Array(tr.values.length); for (let i = 0; i < tr.times.length; i++) { const W = level(tr.times[i]); (k ? a.copy(W[k - 1]).invert().multiply(W[k]) : a.copy(W[0])).normalize().toArray(v, i * 4); } vals[TRUNK[k]] = v; }
  for (const n of LEGS) { const tr = T[n]; if (!tr) continue; const v = new Float32Array(tr.values.length); for (let i = 0; i < tr.times.length; i++) { const t = tr.times[i]; a.copy(level(t)[0]).invert().multiply(sampleQ(T.Hips, t, q)).multiply(q.fromArray(tr.values, i * 4)).normalize().toArray(v, i * 4); } vals[n] = v; }
  for (const n in vals) T[n].values.set(vals[n]); }
/* Walking upright (owner, 17 December 2026, of Donald Sangster: "his character is badly built ... his body is not"). The plain walks are made on a body that leans
   into its stride, and one of them (WalkFormal) far too much: the hips 16 degrees forward, the chest 17, the shoulders hunched 25 degrees and the head 12 cm ahead
   of the hips, a stooped man (rule 12). For the plain walks the trunk loses any average lean forward or back beyond UPRIGHT_KEEP (4 degrees: Walk and WalkM lean 2
   to 4, so they hardly change), and each shoulder loses its average hunch; the stride's own sway, turn and bob are kept whole (tip and turn at full size), and the
   legs keep the directions the clip gave them. Sad, hurt, carrying, rifle and running walks lean on purpose and are left alone. */
export const UPRIGHT = /^(Walk|WalkM|WalkFormal)$/;
const UPRIGHT_KEEP = 3 * Math.PI / 180;
function uprightWalk(c) { if (globalThis.__noFit) return; levelStance(c, { tip: 1, turn: 1, keep: UPRIGHT_KEEP });
  const q = new THREE.Quaternion(), d = new THREE.Quaternion(), N = 48;
  for (const side of ['Left', 'Right']) { const tr = c.tracks.find((t) => new RegExp('^mixamorig:?' + side + 'Shoulder\\.quaternion$').test(t.name)), rest = RIG_REST[side + 'Shoulder']; if (!tr || !rest) continue;
    const r = new THREE.Quaternion().fromArray(rest), ri = r.clone().invert(), acc = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) { d.copy(ri).multiply(sampleQ(tr, c.duration * (i + 0.5) / N, q)); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w); acc[0] += d.x; acc[1] += d.y; acc[2] += d.z; acc[3] += d.w; }   /* the shoulder's average turn away from its rest */
    const avg = new THREE.Quaternion(...acc).normalize(), mean = avg.clone().invert(), v = tr.values;
    for (let i = 0; i < v.length; i += 4) q.fromArray(v, i).multiply(mean).normalize().toArray(v, i);
    const arm = c.tracks.find((t) => new RegExp('^mixamorig:?' + side + 'Arm\\.quaternion$').test(t.name));   /* the arm hangs where the clip had it: it turns back by what its shoulder lost */
    if (arm) { const a = arm.values; for (let i = 0; i < a.length; i += 4) q.fromArray(a, i).premultiply(avg).normalize().toArray(a, i); } } }
/* Standing legs (21 November 2026). Each standing clip holds the legs its own way: the plain Idle with the knees bent about 25 degrees, a wave with them nearly straight.
   One fixed correction (STANCE) could only be right for one of them. For every standing clip, each leg's thigh, shin and foot are turned, forward or back, by one fixed
   amount for the whole clip, so that on average over the clip they point as the body's own legs do at rest: a person stands on straight legs with flat feet, as the body
   was built, and the clip's own movement of the legs (a weight shift, a step) is kept whole. Clips that are meant to crouch are left alone (BENT). */
const BENT = /^(HurtIdle|Scared|Cry|Sad\d|TorchIdle|RifleIdle|CarryIdle|CarryHeadIdle)$/, _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0);
function restLegs(c) { if (globalThis.__noFit || BENT.test(c.name)) return; const T = {}; for (const t of c.tracks) { const m = t.name.match(/^mixamorig:?(\w+)\.quaternion$/); if (m) T[m[1]] = t; } if (!T.Hips) return;
  const q = new THREE.Quaternion(), w = new THREE.Quaternion(), d = new THREE.Vector3(), e = new THREE.Euler(0, 0, 0, 'YXZ'), N = 32;
  const pitch = (W, yaw) => { d.copy(_Y).applyQuaternion(W).applyAxisAngle(_Y, -yaw); return Math.atan2(d.z, -d.y); };   /* how far forward of straight down a leg bone points, seen in the way the hips face */
  for (const S of ['Left', 'Right']) { const names = [S + 'UpLeg', S + 'Leg', S + 'Foot']; if (names.some((n) => !T[n])) continue;
    const rest = names.map((n) => pitch(q.fromArray(RIG_REST[n]), 0)), mean = [0, 0, 0];
    const chain = (t) => { const out = [sampleQ(T.Hips, t, new THREE.Quaternion())]; for (const n of names) out.push(out[out.length - 1].clone().multiply(sampleQ(T[n], t, q))); return out; };   /* hips, thigh, shin, foot in the skeleton's space */
    const yawOf = (W) => e.setFromQuaternion(w.copy(W).multiply(q.fromArray(RIG_REST.Hips).invert())).y;
    for (let i = 0; i < N; i++) { const W = chain(c.duration * (i + 0.5) / N), yaw = yawOf(W[0]); for (let k = 0; k < 3; k++) mean[k] += pitch(W[k + 1], yaw) / N; }
    const fixed = (t) => { const W = chain(t), yaw = yawOf(W[0]), ax = d.copy(_X).applyAxisAngle(_Y, yaw).clone(); return [W[0], ...[0, 1, 2].map((k) => new THREE.Quaternion().setFromAxisAngle(ax, -(rest[k] - mean[k])).multiply(W[k + 1]))]; };
    const vals = names.map((n) => new Float32Array(T[n].values.length));
    names.forEach((n, k) => { const tr = T[n]; for (let i = 0; i < tr.times.length; i++) { const F = fixed(tr.times[i]); q.copy(F[k]).invert().multiply(F[k + 1]).normalize().toArray(vals[k], i * 4); } });
    names.forEach((n, k) => T[n].values.set(vals[k])); } }
const QUIET_IDLE = /^(Idle|IdleM|HappyIdle2?|HeadTurn|StandPoseM)$/;
const idlePoses = new WeakMap();
function idlePosture(c, source) {
  const idle = CL.Idle;
  if (!idle) return;
  const stored = idlePoses.get(source);
  if (stored?.idle === idle) {
    for (const track of c.tracks) if (stored.values.has(track.name)) track.values.set(stored.values.get(track.name));
    return;
  }
  const values = new Map();
  const bonesOf = clip => new Map(clip.tracks.flatMap(t => {
    const match = t.name.match(/^mixamorig:?(\w+)\.quaternion$/);
    return match ? [[match[1], t]] : [];
  }));
  if (!idle._level) { idle._level = idle.clone(); levelStance(idle._level); restLegs(idle._level); }   /* with straight legs too: IdleM is eased 87% toward it, and took the plain Idle's bent knees (owner, 17 December 2026: the men of Sangster stood with their knees bent) */   /* the plain Idle, standing level: what the other quiet idles are eased toward */
  const bones = bonesOf(c), rest = bonesOf(idle._level);
  const x = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), turn = new THREE.Quaternion(), parent = new THREE.Quaternion(), sample = new THREE.Quaternion();
  const change = (track, fn) => {
    if (!track) return;
    for (let i = 0; i < track.times.length; i++) fn(q.fromArray(track.values, i * 4), track.times[i]).normalize().toArray(track.values, i * 4);
    values.set(track.name, track.values.slice());
  };
  if (c.name === 'IdleM') {
    // This clip has a broad lean and swing. Keep a small weight shift around the standing idle.
    for (const [name, track] of bones) {
      const neutral = rest.get(name);
      if (neutral) change(track, (q, t) => q.slerp(sampleQ(neutral, t % idle.duration, sample), .87));
    }
  }
  // (Until 21 November 2026 the spine was pitched forward 5 degrees here and the arms swung 17 degrees forward, to stack a stooped trunk over the pelvis. With fitRig()
  // the trunk stands as the body was built, so the spine is left alone and the arms only settle a little back, beside the thighs.)
  if (globalThis.__noFit) { turn.setFromAxisAngle(x, 0.09); change(bones.get('Spine'), q => q.premultiply(turn)); }
  for (const side of ['Left', 'Right']) {
    if (source !== idle && c.name !== 'IdleM') for (const joint of ['Shoulder', 'Arm', 'ForeArm', 'Hand']) {
      const neutral = rest.get(side + joint);
      if (neutral) change(bones.get(side + joint), q => q.slerp(sample.fromArray(neutral.values), .8));
    }
    const chain = ['Hips', 'Spine', 'Spine1', 'Spine2', side + 'Shoulder'].map(name => bones.get(name));
    if (chain.some(track => !track)) continue;
    // Turn the arms in the body frame so both hang beside the thighs.
    turn.setFromAxisAngle(x, globalThis.__noFit ? -0.29 : 0.1);
    change(bones.get(side + 'Arm'), (q, t) => {
      parent.identity();
      for (const track of chain) parent.multiply(sampleQ(track, t, sample));
      return q.premultiply(sample.copy(parent).invert().multiply(turn).multiply(parent));
    });
  }
  idlePoses.set(source, { idle, values });
}
/* clips taken out of use (owner, 6 December 2026, of Mass Ezra in Kendal: "this idle pose where they are holding their hands like that looks stupid"). OldIdle is a
   stooped old man with his hands held together at his chest, which rule 12 (people stand straight) already rules out. Every game that asks for it gets the plain
   standing idle instead, so no list in any game has to change. */
export const RETIRED = { OldIdle: 'Idle', WalkM2: 'WalkM', ListenMusic: 'HappyIdle2' };   /* ListenMusic's feet slide about 12 cm a loop (owner, 6 December 2026: Gran "sliding around and dancing" on the beach): a cheerful standing idle in its place, in every game */   /* WalkM2: a man's walk with the arms held high and bent, which reads as carrying something (owner, 6 December 2026: "many people are walking and carrying nothing") */
export function clipFor(name, keepHips) { if (RETIRED[name]) name = RETIRED[name]; let src = name === 'WalkM' ? walkM() : CL[name]; if (!src) return null; if (name === 'SitDrink' && !CL._sd) { CL._sd = THREE.AnimationUtils.subclip(src, 'SitDrink', 140, 455, 30); } if (name === 'SitDrink') src = CL._sd; const c = src.clone(); keepHips = keepHips || HIPS_Y.test(name);
  c.tracks = c.tracks.filter((t) => { if (t.name.endsWith('.scale')) return false; if (!t.name.endsWith('.position')) return true; if (!keepHips || !/Hips/.test(t.name)) return false;
    const v = t.values; let x0 = v[0], z0 = v[2]; if (SEATED.test(name) && CL.Idle) { const it = CL.Idle.tracks.find((k) => k.name === t.name); if (it) { x0 = it.values[0]; z0 = it.values[2]; } }   /* seated clips: keep the hips over the spot we put him, not where the clip wandered to */
 for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } return true; });   /* running stays in place; the game moves her */
  if (STANDING.test(name) && !SEATED.test(name)) { levelStance(c); restLegs(c); }
  if (!SEATED.test(name)) posture(c, name);
  if (QUIET_IDLE.test(name)) idlePosture(c, src);
  if (STANDING.test(name) && name !== 'Idle' && !GRIPS.test(name)) relaxHands(c);
  if (!GRIPS.test(name) && !SEATED.test(name)) restFingers(c);   /* the knuckles gently bent and the fingers together (below) */   /* seated clips keep the pose they were tuned in: their hands rest on the lap, and moving the chest pushed the fingers into the thighs (the cloth check, Garvey, 16 November 2026) */
  if (SEAM.test(name)) seamLoop(c);
  if (IDLE_SEAM.test(name) && !SEATED.test(name)) { seamLoop(c, /^(?!.*(Hips|Spine\d?)\.).*quaternion$/); }
  if (QUIET_IDLE.test(name) && STANDING.test(name)) restLegs(c);   /* the idle easing and the seam move the legs again (IdleM stood 3 to 15 degrees bent at the knee, owner, 17 December 2026): stand them straight once more. One fixed turn a bone, so the joined ends stay joined */   /* the leg rest, posture and hands above are set frame by frame and can part the ends again: join every bone once more but the levelled hips and spine */
  if (UPRIGHT.test(name)) uprightWalk(c);   /* plain walks stand upright (rule 12), after the seam, which moved WalkM's average turn 5 degrees */   /* (TalkM3 is a seated clip whose name also fits the standing list: its legs must stay bent on the seat) */
  const damp = BOW[Object.keys(BOW).find((k) => new RegExp(k).test(name)) || ''];   /* clips whose neck bows so far that a collar stands off the nape: the neck and head turn only part of the way from standing */
  if (damp && CL.Idle) for (const t of c.tracks) { const m = t.name.match(/mixamorig:?(\w+)\.quaternion$/); const k = m ? damp[m[1]] : undefined; if (k === undefined) continue; const it = CL.Idle.tracks.find((x) => x.name === t.name); if (!it) continue;
    const q0 = new THREE.Quaternion().fromArray(it.values, 0), q = new THREE.Quaternion(), v = t.values; for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i); q0.clone().slerp(q, k).toArray(v, i); } }
  const chin = CHIN_UP[Object.keys(CHIN_UP).find((k) => new RegExp(k).test(name)) || ''];
  if (chin && CL.Idle) for (const t of c.tracks) { const m = t.name.match(/mixamorig:?(\w+)\.quaternion$/); const k = m ? chin[m[1]] : undefined; if (k === undefined) continue; const it = CL.Idle.tracks.find((x) => x.name === t.name); if (!it) continue;
    const q0 = new THREE.Quaternion().fromArray(it.values, 0), i0 = q0.clone().invert(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), v = t.values;
    for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i).premultiply(i0); e.setFromQuaternion(q); if (e.x > 0) e.x *= k; q.setFromEuler(e).premultiply(q0).toArray(v, i); } }   /* the delta from the Idle, its forward pitch (x) cut */
  if (SEATED.test(name)) { const t = c.tracks.find((k) => /Hips\.quaternion$/.test(k.name)); if (t) { const v = t.values, q0 = new THREE.Quaternion(v[0], v[1], v[2], v[3]), f = new THREE.Vector3(0, 0, 1).applyQuaternion(q0), fix = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(f.x, f.z)), q = new THREE.Quaternion();
    for (let i = 0; i < v.length; i += 4) { q.set(v[i], v[i + 1], v[i + 2], v[i + 3]).premultiply(fix); v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w; } } }   /* seated clips face the way we set the person, not the way the clip turned */
  return c; }
/* strideOf(model, clip): how many metres of ground one loop of a walking clip covers on THIS body (its leg length and its scale are included).
   Worked out from the clip itself: the foot that is lower is the one on the ground, and how far it travels backwards under the hips is how far the body goes forwards.
   A walker whose ground speed is v must play the clip at v * duration / stride, or the feet slide. ctl.pace(v) below does that.
   The foot's travel is a signed sum (2 December 2026): a foot that is down also slips forward a little as it lands and pushes off, and counting only its backward
   travel made every Run stride about 20% too long, so runners' feet slid 25 to 45 cm a loop in every game. Sampled 96 times a loop, as auditWalk does. */
const STRIDES = new WeakMap(), _q = [0, 1, 2, 3].map(() => new THREE.Quaternion()), _qb = new THREE.Quaternion(), _p = new THREE.Vector3(), _m3 = new THREE.Matrix3(), _fw = new THREE.Vector3(), _wq = new THREE.Quaternion();
function sampleQ(track, t, out) { const tm = track.times, v = track.values; let i = 1; while (i < tm.length - 1 && tm[i] < t) i++; const a = (t - tm[i - 1]) / ((tm[i] - tm[i - 1]) || 1); out.fromArray(v, (i - 1) * 4); _qb.fromArray(v, i * 4); return out.slerp(_qb, Math.max(0, Math.min(1, a))); }
function stridePosed(m, clip) {   /* the same measure, read off the body really posed by the clip on a mixer of its own, with the knee hold a standing skirt puts on a stride; every bone is put back afterwards */
  const keep = []; m.traverse((o) => { if (o.isBone) keep.push([o, o.position.clone(), o.quaternion.clone()]); });
  const B = (n) => m.getObjectByName('mixamorig' + n), feet = [B('LeftFoot'), B('RightFoot')]; if (feet.some((f) => !f)) return 0;
  const mx2 = new THREE.AnimationMixer(m), act = mx2.clipAction(clip); act.play(); const S = SEAT.get(m), skirt = S && STRIDE.test(clip.name);
  m.updateMatrixWorld(true); const o0 = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld), fw = new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).normalize(), P = new THREE.Vector3();
  const N = 96, D = clip.duration, pos = [[], []];
  for (let i = 0; i <= N; i++) { act.time = D * i / N; mx2.update(0); if (skirt) kneeHold(m, S); m.updateMatrixWorld(true); feet.forEach((f, k) => { f.getWorldPosition(P).sub(o0); pos[k].push([P.dot(fw), P.y]); }); }
  act.stop(); mx2.uncacheRoot(m); for (const [b, p, q] of keep) { b.position.copy(p); b.quaternion.copy(q); } m.updateMatrixWorld(true);
  let dist = 0, on = 0, lo = 1e9, hi = -1e9; for (const l of pos) for (const q of l) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); } const band = /Run/.test(clip.name) ? lo + (hi - lo) * 0.2 : 1e9;
  for (let i = 0; i < N; i++) { const k = (pos[0][i][1] + pos[0][i + 1][1] < pos[1][i][1] + pos[1][i + 1][1]) ? 0 : 1; if (pos[k][i][1] > band || pos[k][i + 1][1] > band) continue; dist += pos[k][i][0] - pos[k][i + 1][0]; on++; }
  return on ? dist * N / on : 0; }
export function strideOf(m, clip) {
  fitRig(m);   /* the joint offsets below must be the fitted ones: measured on a body that had not been animated yet, the stride came out wrong (79 cm for a woman) and her feet slid */
  let per = STRIDES.get(m); if (!per) STRIDES.set(m, per = {}); const key = clip.name + '|' + m.scale.y.toFixed(3); if (per[key] !== undefined) return per[key];
  const B = (n) => m.getObjectByName('mixamorig' + n), T = (n) => clip.tracks.find((t) => t.name === 'mixamorig' + n + '.quaternion'), hips = B('Hips'), tH = T('Hips'); if (!hips || !tH) return (per[key] = 0);
  if (SEAT.get(m) && STRIDE.test(clip.name)) return (per[key] = stridePosed(m, clip));   /* a standing skirt holds the knee in a stride, which shortens it: measure the real pose */
  m.updateMatrixWorld(true); _m3.setFromMatrix4(hips.parent.matrixWorld); _fw.set(0, 0, 1).applyQuaternion(m.getWorldQuaternion(_wq)).normalize();
  const legs = ['Left', 'Right'].map((s) => ({ b: [B(s + 'UpLeg'), B(s + 'Leg'), B(s + 'Foot')], t: [T(s + 'UpLeg'), T(s + 'Leg')] })); if (legs.some((l) => l.b.some((b) => !b) || l.t.some((t) => !t))) return (per[key] = 0);
  const N = 96, D = clip.duration, pos = legs.map(() => []);
  for (let i = 0; i <= N; i++) { const t = D * i / N; sampleQ(tH, t, _q[0]);
    legs.forEach((l, k) => { sampleQ(l.t[0], t, _q[1]); sampleQ(l.t[1], t, _q[2]); _p.copy(l.b[2].position).applyQuaternion(_q[2]).add(l.b[1].position).applyQuaternion(_q[1]).add(l.b[0].position).applyQuaternion(_q[0]).applyMatrix3(_m3); pos[k].push([_p.dot(_fw), _p.y]); }); }
  let dist = 0, on = 0, lo = 1e9, hi = -1e9; for (const l of pos) for (const q of l) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); } const band = /Run/.test(clip.name) ? lo + (hi - lo) * 0.2 : 1e9;   /* a run has moments with both feet in the air: count a foot only while it is down */
  for (let i = 0; i < N; i++) { const k = (pos[0][i][1] + pos[0][i + 1][1] < pos[1][i][1] + pos[1][i + 1][1]) ? 0 : 1; if (pos[k][i][1] > band || pos[k][i + 1][1] > band) continue; dist += pos[k][i][0] - pos[k][i + 1][0]; on++; }
  return (per[key] = on ? Math.max(0, dist * N / on) : 0); }
/* Seated skirt (tools/garvey/era.py, SkirtSeat): a later skirt body carries a second skirt cut close round both thighs. It shows only while a seated or kneeling
   clip plays, and the standing skirt is hidden then, so a lap is covered without the standing skirt's flare tearing. Checked after each mixer update. */
export const LOW_SKIRT = /^(Kneel|Crawl|Pray|DigPlant|PlantPlant|FixKneel)/;   /* DigPlant, PlantPlant, FixKneel: kneeling work (29 November 2026, Codex review of PR 202) */
const LAP = new WeakMap(), SEAT = new WeakMap();   /* kept outside userData: a game that clones a body copies userData as plain data, and bone references there became empty objects */
export function seatSkirt(m) {
  if (SEAT.has(m)) return SEAT.get(m);
  const seat = [], stand = [], aprons = { seat: [], stand: [] }; m.traverse((o) => { if (!o.isMesh) return; if (/^SkirtSeat/.test(o.name)) seat.push(o); else if (/^Skirt(_|\d|$)/.test(o.name)) stand.push(o); else if (o.visible && /^ApronSeat/.test(o.name)) aprons.seat.push(o); else if (o.visible && /^Apron(_|\d|$)/.test(o.name)) aprons.stand.push(o); });
  if (!seat.length) return (SEAT.set(m, null), null);
  if (aprons.seat.length) { seat.push(...aprons.seat); stand.push(...aprons.stand); }   /* an apron worn over a skirt has a seated piece too (ApronSeat, cut from the seated skirt): it changes with the skirt. One the game has hidden stays hidden. */
  for (const o of seat) o.visible = false;
  { const S0 = { seat, stand, on: false }; SEAT.set(m, S0); return S0; }
}
/* A long skirt and a high heel kick (owner, 23 November 2026, Abba running in Port Royal): the shared Run clip bends the back knee so far that the heel comes up to
   the seat. Tied to the shin, the skirt's hem was flung up and torn; tied to the thigh, the shin came out through the back of the skirt. A woman in a long skirt
   cannot kick that high, so while she wears the standing skirt each knee bends at most KNEE_MAX (the back of the skirt follows the shins in part, tools/garvey/era.py, so it lifts with the leg). */
export const KNEE_MAX = 60 * Math.PI / 180, STRIDE = /Run|Jog|Walk|Sprint/;
const _k1 = new THREE.Vector3(), _k2 = new THREE.Vector3(), _k3 = new THREE.Vector3(), _kax = new THREE.Vector3(), _kq = new THREE.Quaternion(), _kp = new THREE.Quaternion(), _kw = new THREE.Quaternion();
function kneeHold(m, S) {
  if (S.legs === undefined) { const bone = (n) => { let b = null; m.traverse((o) => { if (!b && o.isBone && o.name.replace(/[^A-Za-z0-9]/g, '').endsWith(n)) b = o; }); return b; };
    S.legs = ['Left', 'Right'].map((sd) => ({ up: bone(sd + 'UpLeg'), kn: bone(sd + 'Leg'), ft: bone(sd + 'Foot') })).filter((l) => l.up && l.kn && l.ft && l.kn.parent === l.up); }
  if (!S.legs.length) return; S.legs[0].up.parent.updateMatrixWorld(true);
  for (const L of S.legs) {
    L.up.getWorldPosition(_k1); L.kn.getWorldPosition(_k2); L.ft.getWorldPosition(_k3);
    const th = _k2.clone().sub(_k1), sh = _k3.clone().sub(_k2), bend = th.angleTo(sh); if (bend <= KNEE_MAX || th.lengthSq() < 1e-8 || sh.lengthSq() < 1e-8) continue;
    _kax.crossVectors(sh, th).normalize(); _kq.setFromAxisAngle(_kax, bend - KNEE_MAX);   /* the turn, in world space, that brings the shin back toward the thigh's line */
    L.up.getWorldQuaternion(_kp); _kw.copy(_kp).multiply(L.kn.quaternion); _kw.premultiply(_kq); L.kn.quaternion.copy(_kp.invert().multiply(_kw)); L.kn.updateMatrixWorld(true);
  }
}
export function skirtTick(m) { const S = SEAT.get(m), a = m.userData.anim; if (!S || !a) return;
  if (!S.on) { let bx = null, bw0 = 0; for (const x of a.mx._actions) { const w = x.isRunning() ? x.getEffectiveWeight() : 0; if (w > bw0) { bw0 = w; bx = x; } } if (bx && STRIDE.test(bx.getClip().name)) kneeHold(m, S); }   /* only in a stride: a crouch or a pick-up keeps its own knees, or the feet would leave the ground */
  let best = null, bw = 0; for (const x of a.mx._actions) { const w = x.isRunning() ? x.getEffectiveWeight() : 0; if (w > bw) { bw = w; best = x; } }   /* the clip with the most weight now (a.cur lags while a clip fades in, and a tool may play one directly) */
  const c = (best || a.cur) && (best || a.cur).getClip(), n = c ? c.name : '', on = isSeated(n) || LOW_SKIRT.test(n);
  if (on === S.on) return; S.on = on; for (const o of S.seat) o.visible = on; for (const o of S.stand) o.visible = !on; }
/* Hands clear of the cloth: seated and kneeling clips rest the hands on the thighs, and standing ones let them hang by the thighs; but a skirt or an apron makes the lap thicker than the body the clip was made on,
   and the fingers sank into the cloth. After each mixer update, while such a clip plays, each fingertip and wrist is kept outside the lap (the thigh's line plus
   the cloth's own thickness, measured once on this body) by turning the forearm at the elbow. */
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _hq = new THREE.Quaternion(), _hq2 = new THREE.Quaternion();
function lapSetup(m) { if (LAP.has(m)) return LAP.get(m);
  const bone = (n) => { let b = null; m.traverse((o) => { if (!b && o.isBone && o.name.replace(/[^A-Za-z0-9]/g, '').endsWith(n)) b = o; }); return b; };
  const cloth = []; m.traverse((o) => { if (o.isSkinnedMesh && /^(SkirtSeat|Skirt|Breeches|Apron|JacketSkirt|CoatSkirt)/.test(o.name)) cloth.push(o); });
  const sides = []; for (const S of ['Left', 'Right']) { const up = bone(S + 'UpLeg'), kn = bone(S + 'Leg'), fa = bone(S + 'ForeArm'), hd = bone(S + 'Hand'), tip = bone(S + 'HandMiddle3') || bone(S + 'HandMiddle2') || hd; const tips = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].map((f) => bone(S + 'Hand' + f + '3') || bone(S + 'Hand' + f + '2')).filter(Boolean); if (up && kn && fa && hd) sides.push({ S, up, kn, fa, hd, tip, tips, R: 0 }); }
  if (!sides.length) return (LAP.set(m, null), LAP.get(m));
  m.updateMatrixWorld(true); const v = new THREE.Vector3();
  for (const sd of sides) { const A = sd.up.getWorldPosition(new THREE.Vector3()), K = sd.kn.getWorldPosition(new THREE.Vector3()), ax = K.clone().sub(A), L2 = ax.lengthSq(); const ds = [], dl = [], other0 = sides.find((x) => x !== sd), lat = other0 ? A.clone().sub(other0.up.getWorldPosition(new THREE.Vector3())).normalize() : null;
    for (const o of cloth) { const n = o.geometry.attributes.position.count, step = Math.max(1, n >> 11); for (let i = 0; i < n; i += step) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); const t = v.clone().sub(A).dot(ax) / L2; if (t < 0.25 || t > 0.9) continue; const c = A.clone().addScaledVector(ax, t), d = v.distanceTo(c); const other = sides.find((x) => x !== sd); if (other) { const A2 = other.up.getWorldPosition(new THREE.Vector3()); if (v.distanceTo(A2) < v.distanceTo(A) - 0.02) continue; } ds.push(d); if (lat) { const w = v.clone().sub(c), wl = w.dot(lat); if (wl > 0.75 * w.length()) dl.push(d); } } }
    ds.sort((a, b) => a - b); const ws = m.getWorldScale(new THREE.Vector3()).x || 1; const q = (f) => ds[Math.min(ds.length - 1, Math.floor(ds.length * f))]; sd.flare = ds.length && q(0.85) - q(0.6) > 0.025; sd.R = (ds.length ? (cloth.some((o) => /^Apron/.test(o.name)) || sd.flare ? q(0.85) : q(0.6)) : 0.09) / ws;   /* an apron over the lap, a 1690 coat skirt or wide slops flare well out from the thigh: measure out to the flare */ sd.foot = bone(sd.S + 'Foot');
    /* Rl: how far the cloth stands out SIDEWAYS from the thigh, from the vertices within about 40 degrees of straight out. A hand that hangs at the side only has to clear that: R reaches round the front and out to a hem that flares like a bell, and keeping a hanging hand outside it swung both arms out from the body (owner, 10 December 2026: "his posture needs to be fixed.... this pose is not natural", Symon Benning's apron). */
    dl.sort((a, b) => a - b); sd.Rl = dl.length > 8 ? Math.min(sd.R, dl[Math.min(dl.length - 1, Math.floor(dl.length * 0.85))] / ws) : sd.R; }
  { const hips = bone('Hips'), sp = bone('Spine1') || bone('Spine'); if (hips && sp) { const A = hips.getWorldPosition(new THREE.Vector3()), B = sp.getWorldPosition(new THREE.Vector3()), ax = B.clone().sub(A), L2 = ax.lengthSq(), ds = []; const waist = []; m.traverse((o) => { if (o.isSkinnedMesh && /^(Belt|Skirt|Breeches|Waistband)/.test(o.name)) waist.push(o); });   /* the belt and the skirt or trouser top (a blouse's sleeves hang at this height too, and made the waist too wide) */
      for (const o of waist) { const n = o.geometry.attributes.position.count, step = Math.max(1, n >> 11); for (let i = 0; i < n; i += step) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); const t = v.clone().sub(A).dot(ax) / L2; if (t < 0.3 || t > 1.0) continue; ds.push(v.distanceTo(A.clone().addScaledVector(ax, t))); } }
      ds.sort((a, b) => a - b); const ws = m.getWorldScale(new THREE.Vector3()).x || 1; sides.waist = { hips, sp, R: (ds.length ? ds[Math.floor(ds.length * 0.6)] : 0.14) / ws }; } }   /* a hand on the hip rests on the belt and skirt top, not in them */
  sides.skirt = cloth.some((o) => /^(SkirtSeat|Skirt)/.test(o.name)); sides.jacket = cloth.some((o) => /^(JacketSkirt|CoatSkirt)/.test(o.name));
  return (LAP.set(m, sides), LAP.get(m)); }
/* read from the world matrices lapHands keeps up to date itself (the whole body once at the start, the forearm and hand after each push): getWorldPosition()
   worked the whole bone chain out again for every fingertip, and with a crowd that was most of a frame (the Emperor's Arrival audit ran past ten minutes) */
const _lwm = new THREE.Vector3(), _lwp = (o) => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), _lwq = (o, q) => (o.matrixWorld.decompose(_lwm, q, _v4), q), _lws = (m) => (m.matrixWorld.decompose(_lwm, new THREE.Quaternion(), _v4), _v4);
export function lapHands(m, name) { const L = LAP.get(m); if (!L) return; if (!L.root) { let r = L[0].fa; while (r.parent && r.parent.isBone) r = r.parent; L.root = r; } m.updateWorldMatrix(true, false); L.root.updateWorldMatrix(true, true);   /* the skeleton, wherever it hangs */   /* every clip: standing, a hand hanging by a skirt or trousers is kept outside them too */
  const sc = _lws(m).x || 1;
  /* standing, with both thighs and shins near vertical: a hanging hand is kept clear of the cloth at the side only (Rl), not of the whole flare (R) */
  const upright = L.every((sd) => { if (!sd.foot) return false; const a = _lwp(sd.up), k = _lwp(sd.kn), f = _lwp(sd.foot); return (a.y - k.y) > 0.85 * a.distanceTo(k) && (k.y - f.y) > 0.8 * k.distanceTo(f); });
  const push = (sd, T, P, R) => { const off = T.clone().sub(P), d = off.length(); if (d >= R || d < 1e-4) return; const E = _lwp(sd.fa), from = T.clone().sub(E), to = T.clone().addScaledVector(off.normalize(), R - d).sub(E);
    _hq.setFromUnitVectors(from.normalize(), to.normalize()); _lwq(sd.fa, _hq2); const pq = _lwq(sd.fa.parent, new THREE.Quaternion()).invert(); sd.fa.quaternion.copy(pq.multiply(_hq.multiply(_hq2))); sd.fa.updateMatrixWorld(true); };
  if (L.length === 2 && L.skirt) for (let it = 0; it < 2; it++) for (const sd of L) { const A = _lwp(L[0].up).add(_lwp(L[1].up)).multiplyScalar(0.5), K = _lwp(L[0].kn).add(_lwp(L[1].kn)).multiplyScalar(0.5), ax = K.clone().sub(A), L2 = ax.lengthSq(), R = ((L[0].R + L[1].R) / 2 + 0.012) * sc;   /* a skirt spans the gap between the thighs: a hand resting in the middle of the lap lies on that bridge */
    for (const pt of [...sd.tips, sd.hd]) { const T = _lwp(pt), t = T.clone().sub(A).dot(ax) / L2; if (t < 0.05 || t > 1.0) continue; push(sd, T, A.clone().addScaledVector(ax, t), R); } }
  for (let it = 0; it < 2; it++) for (const sd of L) for (const leg of L) { const K = _lwp(leg.kn), R = (L.skirt || leg.flare ? leg.R + 0.035 : leg.R * 0.95 + 0.02) * sc;   /* full 1690 breeches gather round the knee as thickly as a skirt drapes over it */   /* a skirt drapes thicker over a raised knee */ for (const pt of [...sd.tips, sd.hd]) push(sd, _lwp(pt), K, R); }   /* the knee as a ball: fingertips that curl over a bent knee rest on the kneecap, which stands out past the thigh's line */
  for (let it = 0; it < 3; it++) for (const sd of L) for (const leg of (L.waist ? [...L, L.waist] : L)) for (const seg of (leg === L.waist ? [2] : [0, 1])) { if (seg === 1 && !leg.foot) continue; const Ab = seg === 2 ? leg.hips : seg ? leg.kn : leg.up, Kb = seg === 2 ? leg.sp : seg ? leg.foot : leg.kn; if (!Ab || !Kb || !Ab.getWorldPosition || !Kb.getWorldPosition) continue; const A = _v1.setFromMatrixPosition(Ab.matrixWorld), K = _v2.setFromMatrixPosition(Kb.matrixWorld), ax = _v3.copy(K).sub(A), L2 = ax.lengthSq(), R = ((seg === 1 ? leg.R * 0.75 : seg === 0 && upright && leg.Rl ? leg.Rl : leg.R) + (seg === 2 ? 0.008 : seg === 0 && L.skirt ? 0.024 : 0.012)) * sc;   /* a seated skirt lies looser over the thigh than trousers */   /* the thigh, then the shin (a kneeling hand rests on the knee) */
    for (const pt of [...sd.tips, sd.hd]) {   /* every fingertip and the wrist */ const T = _lwp(pt), t0 = T.clone().sub(A).dot(ax) / L2, lo = seg === 0 ? -0.3 : seg === 2 ? -0.2 : 0, hi = seg === 2 ? 1.2 : 1.05, t = Math.min(hi, Math.max(lo, t0)); if (t0 <= lo || t0 >= hi) continue;   /* the thigh's line runs on a little above the hip joint, where a hand rests on the hip */
      const Rt = seg === 0 ? R * (1 + 0.35 * Math.min(1, Math.max(0, (0.35 - t) / 0.65))) + (L.jacket ? 0.02 * sc * Math.min(1, Math.max(0, (0.4 - t) / 0.7)) : 0) : R,   /* a jacket's skirt stands out from the hip */ C = A.clone().addScaledVector(ax, t), off = T.clone().sub(C), d = off.length(); if (d >= Rt || d < 1e-4) continue;   /* the top of the thigh widens into the hip */
      const E = _lwp(sd.fa), from = T.clone().sub(E), to = T.clone().addScaledVector(off.normalize(), Rt - d).sub(E);
      _hq.setFromUnitVectors(from.normalize(), to.normalize()); _lwq(sd.fa, _hq2); const pq = _lwq(sd.fa.parent, new THREE.Quaternion()).invert();
      sd.fa.quaternion.copy(pq.multiply(_hq.multiply(_hq2))); sd.fa.updateMatrixWorld(true); } } }
// Read the fade at mixer time, including when two play calls land before the next mixer update.
/* Every body keeps its own shape (21 November 2026). Each body has a skeleton fitted to its own build, so its bones rest at their own angles: a stout man's neck bone
   leans one way, a slim woman's another. The clips were made on one skeleton (shared/rig/char.blend) and say where each bone points, not how far it has turned. Played as
   they are, they forced every body's bones to that one skeleton's angles, and the body bent by the difference: Marcus Garvey's neck 23 degrees forward, his hips 13 back and
   his shoulders 7 down before any clip had moved him (owner: "his posture is horrible", "a curve in his spine"). POSTURE, an earlier fix, turned two chest bones by one fixed
   amount for everyone, which was right for no one. fitRig() gives every bone that a clip drives the reference skeleton's rest angle (engine/rig-rest.js) and folds the
   difference into the body's bind matrices and joint offsets. Nothing moves when it runs, in any pose: it is only a change of each bone's own axes. After it, a clip turns
   each bone from the body's own rest shape by exactly as much as it turned the reference skeleton's, so a body at rest in a clip is the body as it was built.
   Finger joints 2 and 3, which no clip drives, keep their own axes (curlFingers bends them about those). Runs once per body, from animate(); a body it does not know
   (no Hips, or a skeleton that rests far from ours) is left alone and listed in fitRig.unknown for the audit. */
const FITTED = new WeakSet(), _fm = new THREE.Matrix4(), _fq = new THREE.Quaternion();
const DRIVEN = (n) => RIG_REST[n] && !/Hand(Thumb|Index|Middle|Ring|Pinky)[234]$/.test(n);
/* The measuring copies of a skirt or trousers that a crowd or phone body carries (named ...Measure, userData.measureOnly: every game's finish_person.py keeps them
   so hand clearance and the cloth checks still find the garment after the visible pieces are joined into one). They were written as "invisible" but nothing hid
   them, so every crowd and phone person drew its skirt or trousers twice, the second copy a full-detail one poking through the simplified hem (the audit's
   "Skirt shows through base" and "base shows through BreechesMeasure"), and paid for it in draw calls and triangles (3 December 2026). They stay in the body
   for every check and are kept off the camera, as engine/joinbody.js does for the pieces it joins. Safe to call on every body, every time. */
export function hideMeasure(m) { m.traverse((o) => { if (o.isMesh && (o.userData.measureOnly || /Measure$/.test(o.name)) && o.layers.mask !== 0) { o.layers.mask = 0; o.castShadow = false; } }); }
export function fitRig(m) { hideMeasure(m); if (globalThis.__noFit) return false;
  let hips = null; const skels = new Set(); m.traverse((o) => { if (o.isBone && !hips && /^mixamorig:?Hips$/.test(o.name)) hips = o; if (o.isSkinnedMesh && o.skeleton) skels.add(o.skeleton); });
  if (!hips || !skels.size || FITTED.has(hips)) return false; FITTED.add(hips);
  /* each bone's rest rotation, read from an inverse bind matrix: true in any pose, and whatever box a packed piece was squeezed into (its columns are scaled, never skewed) */
  const rest = new Map(); for (const s of skels) s.bones.forEach((b, i) => { if (!b || rest.has(b) || !s.boneInverses[i]) return; const e = s.boneInverses[i].elements, c = [0, 4, 8].map((k) => new THREE.Vector3(e[k], e[k + 1], e[k + 2]).normalize());
    rest.set(b, new THREE.Quaternion().setFromRotationMatrix(_fm.makeBasis(c[0], c[1], c[2])).invert()); });
  const name = (b) => b.name.replace(/^mixamorig:?/, ''), hq = rest.get(hips); let known = 0; for (const b of rest.keys()) if (DRIVEN(name(b))) known++; if (known < 20) return false;   /* not one of our bodies (a test rig, a prop with a few bones): leave it as it is */
  if (!hq || 2 * Math.acos(Math.min(1, Math.abs(hq.dot(_fq.fromArray(RIG_REST.Hips))))) > 0.7) { (fitRig.unknown || (fitRig.unknown = [])).push(m.name || '?'); return false; }
  const K = new Map(); for (const [b, q] of rest) { const n = name(b); if (DRIVEN(n)) K.set(b, new THREE.Quaternion().fromArray(RIG_REST[n]).invert().multiply(q)); }   /* K: from the body's own rest axes to the reference's */
  hips.traverse((b) => { if (!b.isBone) return; const kp = K.get(b.parent), k = K.get(b); if (kp) { b.position.applyQuaternion(kp); b.quaternion.premultiply(kp); } if (k) b.quaternion.multiply(_fq.copy(k).invert()); });
  for (const s of skels) s.boneInverses = s.boneInverses.map((inv, i) => { const k = K.get(s.bones[i]); return k ? new THREE.Matrix4().makeRotationFromQuaternion(k).multiply(inv) : inv; });   /* a new list each: clones made earlier share the old one, and are fitted on their own */
  m.updateMatrixWorld(true); return true; }
function fadeFraction(a, time) {
  return a.isScheduled() && a.enabled ? (a._weightInterpolant?.evaluate(time)[0] ?? 1) : 0;
}
/* A pointing hand (29 November 2026; owner: the cousin's "Point" has "his finger twisted"). Mixamo's Point clip leaves all four fingers loosely curled, so
   the hand read as a half-closed, twisted fist. While a Point clip plays, the pointing hand (the one farther from the chest) has its index finger straight,
   as the body's bind pose has it, blended by the clip's own weight so it eases in and out with the clip. Every game, through ctl.tick. */
const POINT = /^Point/, _pa = new THREE.Vector3(), _pb = new THREE.Vector3(), _pc = new THREE.Vector3(), _pq = new THREE.Quaternion();
/* No clip drives finger joints 2 and 3 (they keep the gentle curl curlFingers gave them once), so the mixer never puts them back: they are set from their
   own rest every frame, and given back their rest when the pointing stops. The rest is read the first time a body points, after animate() has curled it. */
const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'], PREST = new WeakMap();
function pointRest(m) {
  if (PREST.has(m)) return PREST.get(m);
  const out = {}; for (const side of ['Left', 'Right']) { const f = {}; for (const n of FINGERS) { const js = [1, 2, 3].map((k) => m.getObjectByName('mixamorig' + side + 'Hand' + n + k)); if (js.every(Boolean)) f[n] = js.map((b) => [b, b.quaternion.clone()]); } if (f.Index) out[side] = f; }
  const r = Object.keys(out).length ? { hands: out, bent: false } : null; PREST.set(m, r); return r;
}
function unpoint(R) { for (const side in R.hands) for (const n in R.hands[side]) for (let j = 1; j < 3; j++) { const [b, q] = R.hands[side][n][j]; b.quaternion.copy(q); b.scale.setScalar(1); } R.bent = false; }
function pointHand(m, w) {
  const R = pointRest(m); if (!R) return; if (w <= 0.01) { if (R.bent) { unpoint(R); m.updateMatrixWorld(true); } return; }
  const chest = m.getObjectByName('mixamorigSpine2') || m.getObjectByName('mixamorigSpine'); if (!chest) return;
  unpoint(R); m.updateMatrixWorld(true); chest.getWorldPosition(_pc);
  let best = null, far = -1; for (const side of ['Left', 'Right']) { const h = m.getObjectByName('mixamorig' + side + 'Hand'); if (!h || !R.hands[side]) continue; const d = h.getWorldPosition(_pa).distanceTo(_pc); if (d > far) { far = d; best = side; } }
  if (!best) return; const F = R.hands[best], hand = m.getObjectByName('mixamorig' + best + 'Hand'), k = Math.min(1, w); R.bent = true;
  curlPoint(F, hand, k); m.updateMatrixWorld(true);
}
/* the other three fingers of a pointing hand fold firmly into the palm (owner, 30 November 2026: "fingers looks odd"). The clip left them half bent, each
   at its own angle, so they hung loose under the straight index finger. The fold axis is the hand's own: the way its relaxed fingers already bend
   (knuckle to middle joint), so it is right for either hand and any body. Each joint is set to a fixed bend from the joint before it, from the
   wrist-to-knuckle line: about 83, 97 and 57 degrees, tips tucked into the palm, as a real pointing hand has them (the owner's reference photograph,
   30 November 2026). The thumb is laid across the folded middle finger, out of the index finger's way: lying along the index it read from behind as a
   second, stubby finger ("it looks malformed"). */
const CURL = [1.45, 1.7, 1.0], THUMB_OUT = 0.022, _ca = new THREE.Vector3(), _cd = new THREE.Vector3(), _ce = new THREE.Vector3(), _cq = new THREE.Quaternion(), _cr = new THREE.Quaternion();
const boneDir = (b, out) => out.set(0, 1, 0).transformDirection(b.matrixWorld).normalize();
/* The index finger points straight, on the line from the wrist to the knuckle, in line with the back of the hand (the reference photograph), and its two
   outer segments are drawn at POINT_LEN of their length (owner, 30 November 2026: "the finger looks too long.. shorten it"). */
const POINT_BEND = [0, 0.04, 0.03], POINT_LEN = 0.86, _ct = new THREE.Vector3();
function curlPoint(F, hand, k) {
  const fingers = ['Middle', 'Ring', 'Pinky'].filter((n) => F[n]).map((n) => F[n].map(([b]) => b)); if (!hand || !fingers.length || !F.Index) return;
  _ca.set(0, 0, 0); for (const [a, b, c] of fingers) { _ca.add(_cd.crossVectors(boneDir(a, _cd), boneDir(b, _ce))); _ca.add(_cd.crossVectors(boneDir(b, _cd), boneDir(c, _ce))); }
  if (_ca.lengthSq() < 1e-6) return; _ca.normalize();   /* the fold axis: a joint's direction turned about it by a positive angle bends toward the palm */
  const idx = F.Index.map(([b]) => b); idx[1].scale.setScalar(1 + (POINT_LEN - 1) * k);
  for (const js of [idx, ...fingers]) {
    const base = js[0].getWorldPosition(_cd).sub(hand.getWorldPosition(_ce)).normalize().clone(), A = js === idx ? POINT_BEND : CURL;
    for (let j = 0; j < 3; j++) {
      const b = js[j], want = base.applyAxisAngle(_ca, A[j]), cur = boneDir(b, _ce);
      const turn = _cq.setFromUnitVectors(cur, want), pq = b.parent.getWorldQuaternion(_cr), local = pq.clone().invert().multiply(turn).multiply(pq).multiply(b.quaternion);
      b.quaternion.slerp(local, k); b.updateMatrixWorld(true); boneDir(b, base);
    }
  }
  /* the thumb lies across the outside of the folded middle finger: its joints aim at a point just outside that finger's middle segment, on the palm
     side, so it rests on the fingers rather than sinking into them (a target inside the fold left only a knob of thumb showing) */
  const th = F.Thumb && F.Thumb.map(([b]) => b), mid = F.Middle && F.Middle.map(([b]) => b); if (!th || !mid) return;
  const hd = mid[0].getWorldPosition(_ct).sub(hand.getWorldPosition(_cd)).normalize().clone(), palm = new THREE.Vector3().crossVectors(_ca, hd).normalize();
  if (palm.dot(mid[2].getWorldPosition(_cd).sub(mid[0].getWorldPosition(_ce))) < 0) palm.negate();   /* the side the fingers fold to */
  mid[1].getWorldPosition(_ct).lerp(mid[2].getWorldPosition(_cd), 0.6).addScaledVector(palm, THUMB_OUT * (mid[0].getWorldPosition(_ce).distanceTo(hand.getWorldPosition(_cd)) / 0.09));
  th.forEach((b, j) => {
    const from = b.getWorldPosition(_cd), want = _ce.copy(_ct).sub(from); if (want.lengthSq() < 1e-6) return; want.normalize();
    const cur = boneDir(b, _pb), turn = _cq.setFromUnitVectors(cur, want), pq = b.parent.getWorldQuaternion(_cr), local = pq.clone().invert().multiply(turn).multiply(pq).multiply(b.quaternion);
    b.quaternion.slerp(local, k * (j === 0 ? 0.7 : 1)); b.updateMatrixWorld(true);   /* the base of the thumb goes most of the way; its two joints follow */
  });
}
/* handPose(m, clipName, weight): the same hand corrections a playing clip gets each frame (ctl.tick), for a body posed by hand (tools/review sheets) */
export function handPose(m, clipName, w = 1) { pointHand(m, POINT.test(clipName || '') ? w : 0); }
/* A skinned body is always drawn (7 December 2026, from Windrush's "grandma goes invisible" of 30 November 2026 and Morant Bay's Gran with only a head). Three takes a skinned
   mesh's culling bounds once, in the pose it had then (a person seated, or in the rest pose), and then culls the body by them as it walks and bends: close to the camera the body
   went missing and only the face, a separate piece, drew. Every game that moves a person through animate() gets this, so no game keeps its own copy of the fix. */
function drawWholeBody(m) { m.traverse((o) => { if (o.isSkinnedMesh) o.frustumCulled = false; }); }
export function animate(m, name, mixerIn, baseAct) { fitRig(m); drawWholeBody(m); if (name && NOT_IDLE.has(name)) name = 'Idle'; if (m.userData.musket && !MUSKET_OK.test(name || 'Idle')) { const r = /Walk/.test(name || '') ? 'RifleWalk' : 'RifleIdle'; if (clipFor(r)) name = r; }   /* a musket carrier starts in a rifle clip too (MUSKET_OK) */ const clip = (name && clipFor(name)) || clipFor('Idle') || peopleClip; if (!clip && !baseAct) return;
  const mx = mixerIn || new THREE.AnimationMixer(m), base = baseAct || mx.clipAction(clip); if (!baseAct) { base.play(); base.time = 0; const at = Math.random() * clip.duration; queueMicrotask(() => { if (base.time === 0) base.time = at; }); base.timeScale = 0.92 + Math.random() * 0.16; }   /* the body is built on the clip's first frame, so everything a game attaches (a basket on the head, a case in the hand) is measured on the same pose every load; the random start comes a moment later, once the build is done (Kendal's Miss Cleo: her basket sat differently each load and cut her arm on about half, 28 November 2026) */   /* each body at its own pace: two people on one clip never move in step */ if (!mixerIn) mixers.push(mx);
  const acts = {}, fading = new Set(), ctl = { mx, base, cur: base, timer: 0,
    get(n) { if (!acts[n]) { const c = clipFor(n); if (!c) return null; acts[n] = mx.clipAction(c); } return acts[n]; },
    cue(n, once, hold) { this.cued = n; try { this.play(n, once, hold); } finally { this.cued = null; } },   /* a clip from NOT_IDLE, played because the story asks for it */
    play(n, once, hold) { if (n && NOT_IDLE.has(n) && this.cued !== n) return;   /* never as filler (see NOT_IDLE) */
      if (n && HAND_TALK.test(n) && holdsInHand(m) && clipFor('Idle')) n = 'Idle';   /* a hand that holds a case or a basket does not wave it about */
      if (m.userData.musket && !(n && this.cued === n)) { const nm = n || this.base.getClip().name; if (!MUSKET_OK.test(nm)) n = /Walk/.test(nm) && clipFor('RifleWalk') ? 'RifleWalk' : clipFor('RifleIdle') ? 'RifleIdle' : n; }   /* a body with a shouldered musket (engine/firing.js) stands and walks in the rifle clips: a talk, a nod or a plain idle bends the left arm under the gun and pushed the shirt through the coat sleeve (10 to 25 mm, Kemp's Hill, 9 December 2026); a clip the story cues (a fall) still plays */
      const a = n ? this.get(n) : this.base; if (!a || a === this.cur) return;
      const weight = fadeFraction(a, mx.time), restarting = weight === 0, duration = a.getClip().duration;
      fading.delete(a);
      fading.add(this.cur);
      for (const out of fading) {
        const from = fadeFraction(out, mx.time);
        if (from > 0) out._scheduleFading(0.35, from, 0);
        else { out.stop(); fading.delete(out); }
      }
      // Three's fadeIn/fadeOut start at 0/1. An interrupted blend must keep its current weights and pose.
      if (restarting) {
        a.reset();
        if (!once) a.time = Math.random() * duration;
        if (!n) a.timeScale = 0.9 + Math.random() * 0.2;
        if (!once) offStep(a, mx);   /* two people put on one looping clip together (Port Royal's buccaneers laughing at the end of their argument) never fall in step */
      }
      a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat);
      a.clampWhenFinished = !!once;
      a._scheduleFading(0.35, weight, 1).play();
      this.cur = a;
      this.timer = once ? Math.max(0.5, duration - a.time - 0.35) : (hold || 0);
      return restarting;
    },
    rest() { return this.play(null); },
    /* snap(n): straight into a clip, no blend (29 November 2026). For someone put straight into a pose they are already in, such as a paddler seated in a
       canoe as a scene starts: blended over 0.35 s from standing, the owner saw "the men drop in to the canoe". */
    snap(n, once) { this.play(n, once); const a = this.cur; for (const out of fading) { if (out !== a) out.stop(); } fading.clear(); if (a) { a.stopFading(); a.setEffectiveWeight(1); } },
    pace(v, lo = 0.55, hi = null) { const a = this.cur, c = a.getClip(); if (!WALKS.test(c.name)) return 1; if (hi == null) hi = rateCap(c); const s = strideOf(m, c); if (s > 0.05) a.timeScale = Math.max(lo, Math.min(hi, v * c.duration / s)); return a.timeScale; },   /* play the walk at the pace that fits ground speed v (metres a second) on this body, so the feet do not slide */
    tick(dt) { anchorSeat(m); { const a = this.cur, c = a && a.getClip && a.getClip(); if (c && POINT.test(c.name)) pointHand(m, a.getEffectiveWeight()); } if (this.timer > 0) { this.timer -= dt; if (this.timer <= 0 && this.cur !== this.base) { const h = this.home; this.home = null;
        const restarting = h ? this.play(h) : this.rest(); if (this.fid) { this.fid = false; const a = this.cur; if (restarting) a.time = Math.random() * a.getClip().duration; a.timeScale = 0.9 + Math.random() * 0.2; } } }   /* back from a moment of variety: to the clip they were on, at a random moment, so two people never fall into step */
      else fidget(this, m, dt); } };
  lapSetup(m); if (LAP.get(m)) { (mx._laps || (mx._laps = [])).push(m); if (!mx._lapHook) { const up2 = mx.update.bind(mx); mx.update = (dt) => { const r = up2(dt); for (const s of mx._laps) { const a = s.userData.anim; let best = null, bw = 0; if (a) for (const x of mx._actions) { const w = x.isRunning() ? x.getEffectiveWeight() : 0; if (w > bw) { bw = w; best = x; } } if (best) lapHands(s, best.getClip().name); } return r; }; mx._lapHook = true; } }
  if (seatSkirt(m)) { (mx._skirts || (mx._skirts = [])).push(m); if (!mx._skirtHook) { const up = mx.update.bind(mx); mx.update = (dt) => { const r = up(dt); for (const s of mx._skirts) skirtTick(s); return r; }; mx._skirtHook = true; } }
  if (!m.userData.noJoin) { (mx._joins || (mx._joins = [])).push(m); if (!mx._joinHook) { const up3 = mx.update.bind(mx); mx.update = (dt) => { const r = up3(dt); for (const s of mx._joins) joinTick(s); return r; }; mx._joinHook = true; } }   /* fewer draw calls, same look (engine/joinbody.js) */
  curlFingers(m); m.userData.anim = ctl; if (typeof __DEV__ !== 'undefined' && __DEV__) BODIES.add(m); return ctl; }
/* Fingers at rest (owner, 17 November 2026: spiky, claw-like fingers). The clips keep only each finger's knuckle (tools/anims/clean_clips.mjs drops joints 2 to 4 to
   save space), so the knuckle bent with the clip while the rest of the finger stayed dead straight. No clip moves those joints, so each body gets a gentle curl in
   them once, here, for every game. FINGER_AXIS and FINGER_CURL are the bend (checked by eye on a hand close up). */
export const FINGER_CURL = { 2: 0.32, 3: 0.24 }, FINGER_AXIS = new THREE.Vector3(+(globalThis.__fingerAxis || 'z') === 'x' ? 1 : 0, 0, 0);
const CURLED = new WeakSet();
function curlFingers(m) { if (CURLED.has(m)) return; CURLED.add(m); const ax = (globalThis.__fingerAxisV || null), q = new THREE.Quaternion();
  m.traverse((b) => { if (!b.isBone) return; const k = /Hand(Index|Middle|Ring|Pinky)([23])$/.exec(b.name); if (!k || b.userData.curled) return; b.userData.curled = true;   /* the mark is on the bone, which a clone copies: a clone of an animated body was curled a second time */
    const a = FINGER_CURL[k[2]] * (globalThis.__fingerSign || 1);
    q.setFromAxisAngle(ax || new THREE.Vector3(0, 0, 1), /Left/.test(b.name) ? -a : a); b.quaternion.multiply(q); }); }
/* A hand that holds something does not gesture (17 November 2026). A man in Eventide's crowd stood on Talk2 with a suitcase in his hand, and the gesture swung the case into
   his thigh. Eventide already kept people with a thing in the hand off the talking clips when you spoke to them; the rule now lives here for every game (rule 10):
   - play() gives the plain Idle when it is asked for a clip that waves the hands (HAND_TALK) and the body holds something by engine/grip.js;
   - calmHands(m), which grip() calls, moves a body whose standing clip is one of those onto the Idle.
   Only for a thing that hangs below the hand (grip() works that out from the handle's height, or takes hangs: true or false). A flag or a palm frond held up by its stick is
   waved on purpose (The Emperor's Arrival). Walking, carrying, sitting and weapon clips are not touched. */
export const MUSKET_OK = /^(Rifle|Fire|Shoot|Run|Sprint|Crouch|Kneel|Fall|Death|Dying|Die|Hit|Lie|Sit)/;   /* the clips a body that carries a musket may play as they are (anything else becomes RifleIdle or RifleWalk) */
export const HAND_TALK = /^(Talk|SitTalk|Wave|Clap|Cheer|Point|Yell|Laugh|Greet|Angry|Thankful|Argue|HappyHands|Dismiss|ReliefSigh|Handshake)/;   /* AngryGesture matches Angry; the Mixamo hand gestures added 29 November 2026 (Codex review of PR 202) */
/* clips that show something carried in the hands, and what an empty-handed body plays instead (head loads are not here: CarryHead* is played only with a load) */
export const EMPTY_HANDS = { Carry: 'Walk', CarryBagWalk: 'Walk', CarryIdle: 'Idle', HoldWalk: 'Walk', CarryHeadWalk: 'Walk', CarryHeadIdle: 'Idle', BriefcaseIdle: 'Idle' };
export function holdsAnything(m) {   /* only what is shown counts: a basket hidden on the walk back leaves the hands empty (owner, 6 December 2026: navvies and banana carriers walking back with carry arms) */
  const u = m.userData, shown = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === m) break; } return true; };
  if (u.grips && u.grips.some((g) => g.steady ? shown(g.steady) : g.wrap ? shown(g.wrap) && g.wrap.children.some((c) => c.visible) : !!g.reach)) return true;   /* spreadArms entries (no wrap, no load) hold nothing */
  if (u.held && u.held.some((h) => (h.obj ? shown(h.obj) : true))) return true;
  if (u.steady && (!u.steady.isObject3D || shown(u.steady))) return true;
  let f = false; m.traverse((o) => { if (!f && o.isBone && /(Hand|Head)$/.test(o.name)) for (const c of o.children) if (!c.isBone && c.visible) { f = true; break; } }); return f;
}
export const holdsInHand = (m) => !!(m.userData.grips && m.userData.grips.some((g) => g.wrap && g.hangs && !g.wave));   /* a thing that hangs from the hand (a case, a basket, a bucket, a lamp, a bag); a flag, a palm frond or a cup held upright may be waved, and so may a hand bell gripped with wave: true (engine/grip.js) */
export function calmHands(m) { const c = m.userData.anim; if (!c || !c.base || !HAND_TALK.test(c.base.getClip().name)) return; const a = c.get('Idle'); if (!a || a === c.base) return;
  a.reset().play(); a.time = Math.random() * a.getClip().duration; c.base.stop(); if (c.cur === c.base) c.cur = a; c.base = a; c.mx.update(0); }
/* Anyone standing on a plain idle now and then looks round or turns the head, once, and goes back to the idle (owner, 17 November 2026: "ensure variety in idle animation,
   across all games ... they have this zombie look ... including old people"). Every game gets it from here (rule 10). Not for people the crowd code runs (it has its own
   idles, engine/ambient.js), people holding something (the item must stay in the hand), or a body marked userData.still. An old person (userData.elder, set by the crowd
   code from the body's name) uses the old idle too. The clips must be in the game's anim-clips.json; a missing one is skipped. */
const FIDGET_BASE = /^(Idle|IdleM|OldIdle|Sad1|Sad2|Cry|HappyIdle|SitIdle\d?|SitDisbelief)$/;
/* a sad person stays sad and a seated person stays seated (Port Royal's ?test=life, 17 November 2026: the camp after the earthquake and Abba in the boat stood
   with nothing changing): their variety is another sad clip, or another way of sitting, never a look round on a standing clip */
const SAD = ['Sad1', 'Sad2', 'Cry'], SITS = ['SitIdle', 'SitIdle2', 'SitIdle3', 'SitIdle5'], KNEELS = /^(Pray\d?|Kneel\d?)$/;
function fidget(c, m, dt) {
  if (m.userData.ambOwned || m.userData.still || m.userData.grips) return;
  const own = Array.isArray(m.userData.idles) ? m.userData.idles : null;   /* a game may give a body its own list (a gesture that fits who they are: Port Royal's sailor points and laughs) */
  const on = c.cur !== c.base ? c.cur : null; if (on && (on.loop === THREE.LoopOnce || (!FIDGET_BASE.test(on.getClip().name) && !(own && own.includes(on.getClip().name))))) return;   /* a clip the story put them on (Bog Walk's Rudy waving while the goal says so) is not swapped for idle variety; only a rest clip or one of their own idles is (29 November 2026: with a list of its own, fidget used to cut any loop short) */   /* a looping rest clip the game put them on (Abba sitting in the boat) counts as their base */
  if (c.idleT === undefined) c.idleT = 3 + Math.random() * 8; c.idleT -= dt; if (c.idleT > 0) return; c.idleT = 4 + Math.random() * 5;   /* never more than about 9 s on one clip: the life checks call 12 s with nothing changing frozen */
  const bn = (on || c.base).getClip().name; if (!own && !FIDGET_BASE.test(bn)) return;
  const sit = /^Sit(Idle|Disbelief)/.test(bn); if (m.userData.seatAnchor && !sit) return;   /* a seated person only ever gets another sitting clip, even from a game's own list (Abba in the boat was given a standing wave as the place changed) */   /* LookOverShoulder is left out: it turns the head about 85 degrees, past what the head check allows */   /* a seated person on another clip (a talk) is left alone */
  if (KNEELS.test(bn) && !(own || []).some((k) => KNEELS.test(k) && k !== bn)) return;   /* a kneeling person stays kneeling: a standing clip of variety stood the praying minister in Port Royal's camp up with his feet in the sand (owner, 17 December 2026) */
  const ownSit = own && (sit || m.userData.seatAnchor) ? own.filter((k) => /^Sit/.test(k)) : null;
  const list = (own ? (ownSit ? (ownSit.length ? ownSit : SITS) : KNEELS.test(bn) ? own.filter((k) => KNEELS.test(k)) : own) : sit ? SITS : SAD.includes(bn) ? SAD : m.userData.elder ? ['OldIdle', 'HeadTurn'] : ['HeadTurn', 'Idle']).filter((k) => k !== bn && CL[k] && idleOK(k));
  if (!list.length) return; const k = list[(Math.random() * list.length) | 0];
  c.fid = true; const loop = !own && (sit || SAD.includes(bn)); const restarting = loop ? c.play(k, false, 5 + Math.random() * 5) : c.play(k, true); c.home = on ? bn : null;   /* from the base clip, nothing to go back to but the base: a home left over from an earlier clip (Abba's seat in the boat) sat her down on nothing in the camp (owner, 17 December 2026) */
  if (loop || (c.cur && c.cur.getClip().duration > 12)) c.timer = Math.min(c.timer || 99, 4 + Math.random() * 4);   /* a moment, not the whole clip: Mixamo's SitTalk runs 42 s. A short look round plays to its end: cut short, the head swung back faster than a person's can (Selassie's head check) */
  const a = c.cur; if (a && a.getClip().name === k) { a.timeScale = loop ? 0.8 + Math.random() * 0.4 : 0.9 + Math.random() * 0.15; if (loop && restarting) a.time = Math.random() * a.getClip().duration; offStep(a, c.mx); } }   /* a look round plays from its start and no faster than 1.05: sped up, a head turned faster than a person can (Selassie's head check) */   /* each at its own speed, and a looping one from its own moment: two people side by side never move in step (Port Royal's camp) */   /* a sad or seated variant is held a few seconds (it loops), then back to the base clip */
/* offStep(a, mx): a clip just started for idle variety never runs at the same moment and speed as someone else already on that clip (Port Royal's camp, 6 December
   2026: two sad survivors fell into step when one's look round landed on the other's clip, and ?test=life calls that in step). Its speed moves 0.07 away from theirs. */
function offStep(a, mx) { const name = a.getClip().name, D = a.getClip().duration;
  for (let tries = 0; tries < 3; tries++) { let hit = null;
    for (const o of mixers) { if (o === mx) continue; for (const b of o._actions) { if (b === a || !b.isRunning() || b.getClip().name !== name) continue; const d = Math.abs((a.time % D) - (b.time % D)) / D; if (Math.abs(b.timeScale - a.timeScale) < 0.04 && Math.min(d, 1 - d) < 0.06) { hit = b; break; } } if (hit) break; }
    if (!hit) return; a.timeScale = hit.timeScale > 0.97 ? hit.timeScale - 0.07 : hit.timeScale + 0.07; } }
/* tickVisible(dt): one call a frame for a game that lets the engine run its people. It updates every mixer whose body is shown and ticks that body's controller
   (idle variety, seats, one-shot clips ending), so nobody is left out because the game's own list missed them (Port Royal's 1670 buccaneers were never ticked). */
export function tickVisible(dt) { for (const mx of mixers) { const r = mx.getRoot(); let v = r.visible, o = r.parent; while (v && o) { v = o.visible; o = o.parent; } if (!v) continue; mx.update(dt); const c = r.userData && r.userData.anim; if (c && c.mx === mx && c.tick) c.tick(dt); } }
/* Hands at rest (owner, 17 November 2026: hands like claws on a talking woman). Mixamo's talking and gesture clips curl and spread the fingers hard; the plain Idle's hand
   hangs relaxed. Each finger of a standing clip is eased 60 per cent of the way to the Idle's hand, so a gesture still moves the hand but never makes a claw.
   Clips that hold something (GRIPS) keep their own fingers. One place for every game. */
const GRIPS = /Carry|Briefcase|Torch|Rifle|Pistol|Shoot|Drink|Write|Guitar|Piano|Sword|Box|Pray|Clap/;
const HAND_REST = 0.6;
function relaxHands(c) { const idle = CL.Idle; if (!idle) return; const q = new THREE.Quaternion(), r = new THREE.Quaternion();
  for (const t of c.tracks) { const m = t.name.match(/mixamorig:?((Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)\d)\.quaternion$/); if (!m) continue;
    const it = idle.tracks.find((k) => k.name === t.name); if (!it) continue; r.fromArray(it.values, 0); const v = t.values;
    for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i).slerp(r, HAND_REST).toArray(v, i); } } }
/* Fingers together and gently bent at the knuckle (owner, 17 November 2026: the hands still looked ragged: the fingers hung straight, stiff and spread like a rake).
   A relaxed hand's fingers are held together and bend a little at every joint, a little more toward the little finger. The clips drive only the knuckle (joint 1), so the
   bend and the closing-up are put into those tracks once, when a clip is made; curlFingers bends joints 2 and 3. KNUCKLE: radians of bend; CLOSE: radians each finger
   turns toward the middle finger (index one way, ring and pinky the other). */
export const KNUCKLE = { Index: 0.18, Middle: 0.24, Ring: 0.3, Pinky: 0.36 }, CLOSE = { Index: -0.2, Middle: 0.0, Ring: 0.16, Pinky: 0.3 };   /* (about local x; minus brings the index toward the middle finger: checked by eye, 17 November 2026) */
function restFingers(c) { const g = globalThis, k1 = g.__k1 ?? 1, sp = g.__sp ?? 1, cax = new THREE.Vector3(0, 0, 1), sax = (g.__spax || 'x') === 'y' ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), a = new THREE.Quaternion(), b = new THREE.Quaternion();
  for (const t of c.tracks) { const m = t.name.match(/mixamorig:?(Left|Right)Hand(Index|Middle|Ring|Pinky)1\.quaternion$/); if (!m) continue; const side = m[1] === 'Left' ? -1 : 1;
    a.setFromAxisAngle(cax, side * KNUCKLE[m[2]] * k1 * (g.__fingerSign || 1)); b.setFromAxisAngle(sax, side * CLOSE[m[2]] * sp); const v = t.values;
    for (let i = 0; i < v.length; i += 4) q.fromArray(v, i).multiply(a).multiply(b).toArray(v, i); } }
export const grounded = [];
/* a place the game has finished with is unloaded (engine/preload.js unload): its people leave the engine's lists, or every frame would keep updating
   bodies nobody can see and memory would never be freed. objs: a Set of every object under the place. */
export function forgetBodies(objs) {
  for (let i = mixers.length - 1; i >= 0; i--) { const mx = mixers[i], r = mx.getRoot(); if (!objs.has(r)) continue; mx.stopAllAction(); mx.uncacheRoot(r); mixers.splice(i, 1); }
  for (let i = grounded.length - 1; i >= 0; i--) if (objs.has(grounded[i])) grounded.splice(i, 1);
}
const TOES = new WeakMap(), SOLES = new WeakMap();   /* not in userData: clones copy userData as plain JSON, which would break the bone references */
/* Where a foot touches the ground: the real lowest points of the shoe (or the bare foot), found once per body shape from its own vertices: the back of the heel, the ball of the foot and the tip of the toe.
   Pinning only the toe joint let the heel sink 3 to 5 cm into the ground at every heel strike. Each point is kept in its bone's own space, so it follows the foot through any animation and any body size. */
function solePoints(m) {
  const out = [], meshes = []; m.traverse((o) => { if (o.isSkinnedMesh && o.geometry.attributes.skinIndex) meshes.push(o); });
  let use = meshes.filter((o) => /Shoes|Sole|Boot/.test(o.material.name || '')); if (!use.length) use = meshes.filter((o) => /Skin|Body/.test(o.material.name || ''));
  const v = new THREE.Vector3(), best = {};   /* bone name -> { lowest y, the candidates near it } */
  for (const o of use) { let pts = SOLES.get(o.geometry);
    if (!pts) { pts = []; const g = o.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, bones = o.skeleton.bones;
      for (let i = 0; i < P.count; i++) { let k = 0, w = SW.getX(i); for (let c = 1; c < 4; c++) if (SW.getComponent(i, c) > w) { w = SW.getComponent(i, c); k = c; } const bi = SI.getComponent(i, k), nm = bones[bi] && bones[bi].name; if (!/mixamorig(Left|Right)(Foot|ToeBase|Toe_End)$/.test(nm || '')) continue;
        v.fromBufferAttribute(P, i).applyMatrix4(o.bindMatrix); pts.push([nm, bi, v.x, v.y, v.z]); }
      SOLES.set(g, pts); }
    for (const [nm, bi, x, y, z] of pts) { const b = best[nm] || (best[nm] = { low: 1e9, list: [] }); b.list.push([bi, x, y, z, o]); } }
  /* a foot tips forwards and backwards as it lands and pushes off, so keep the point that would touch first at each tilt: heel edge, flat sole, ball, toe tip */
  for (const nm in best) { const b = best[nm], seen = new Set(); for (let a = -70; a <= 70; a += 14) { const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180); let top = null, d = -1e9; for (const c of b.list) { const k = -c[2] * ca + c[3] * sa; if (k > d) { d = k; top = c; } }
      if (top && !seen.has(top)) { seen.add(top); out.push({ bone: top[4].skeleton.bones[top[0]], p: new THREE.Vector3(top[1], top[2], top[3]).applyMatrix4(top[4].skeleton.boneInverses[top[0]]) }); } } }
  return out; }
/* Raise the foot by d metres while keeping the knee in the plane it already bends in. */
const _ik = [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3()), _iq = new THREE.Quaternion(), _iq2 = new THREE.Quaternion(), _footAngle = new THREE.Quaternion();
function worldRotate(b, q) { b.getWorldQuaternion(_iq2); const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); b.quaternion.copy(pq.multiply(q.clone().multiply(_iq2))); b.updateMatrixWorld(true); }
function legIK([up, kn, ft], d) { if (!up || !kn || !ft) return;
  ft.getWorldQuaternion(_footAngle);
  const H = up.getWorldPosition(_ik[0]), K = kn.getWorldPosition(_ik[1]), A = ft.getWorldPosition(_ik[2]), T = _ik[3].copy(A).add(_ik[4].set(0, d, 0)), a = H.distanceTo(K), b = K.distanceTo(A), c0 = H.distanceTo(A), c1 = Math.min(a + b - 1e-4, H.distanceTo(T));
  const ang = (c) => Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - c * c) / (2 * a * b)))), bend = ang(c1) - ang(c0);
  const axis = _ik[5].copy(K).sub(H).cross(_ik[4].copy(A).sub(K)); if (axis.lengthSq() < 1e-10) axis.set(1, 0, 0).applyQuaternion(up.getWorldQuaternion(_iq)); axis.normalize();
  worldRotate(kn, _iq.setFromAxisAngle(axis, -bend));   /* a straighter or more bent knee, so hip to ankle is as long as hip to target */
  const A2 = ft.getWorldPosition(_ik[2]); worldRotate(up, _iq.setFromUnitVectors(A2.sub(H).normalize(), _ik[4].copy(T).sub(H).normalize()));   /* then the thigh swings the ankle onto the target */
  ft.parent.getWorldQuaternion(_iq2).invert();
  ft.quaternion.copy(_iq2.multiply(_footAngle));   /* bending the leg moves the ankle; only the slope tilt below turns the foot */
}
const FOOT_SIDES = ['Left', 'Right'];
function footTurns(model, feet) {
  const limit = feet.map(foot => jointTurnLimiter(foot, model, 16));
  let last, action, phase;
  return ({ mx, cur }) => {
    const dt = mx.time - last;
    // Pose previews can seek to a new frame without advancing the mixer.
    const seek = dt === 0 && (cur !== action || cur.time !== phase);
    for (const apply of limit) apply(seek ? Infinity : dt);
    last = mx.time;
    action = cur;
    phase = cur.time;
  };
}
export function groundFeet(m) {
  let t = TOES.get(m);
  const { seatAnchor, groundAt: gAt, anim } = m.userData;
  if ((seatAnchor || !gAt) && t?.slope) { clearPoseCorrection(t.slope.bones); t.slope = null; }
  if ((seatAnchor || gAt) && t?.flatTurns) { clearPoseCorrection(t.flatTurns.feet); t.flatTurns = null; }
  if (seatAnchor) { anchorSeat(m); return; }   /* a seated person stays on the seat (engine/placement.js) */
  if (!t) { t = { soles: solePoints(m), toes: FOOT_SIDES.map((s) => m.getObjectByName('mixamorig' + s + 'ToeBase')).filter(Boolean) }; TOES.set(m, t); }
  if (t.soles.length) {
    if (gAt) {
      if (!t.slope) {
        const legs = Object.fromEntries(FOOT_SIDES.map(side => [side, ['UpLeg', 'Leg', 'Foot', 'ToeBase'].map(joint => m.getObjectByName('mixamorig' + side + joint))]));
        const feet = Object.values(legs).map((leg) => leg[2]).filter(Boolean);
        t.slope = { legs, bones: Object.values(legs).flatMap(leg => leg.slice(0, 3).filter(Boolean)), tilt: {}, turn: footTurns(m, feet) };
      }
      beginPoseCorrection(t.slope.bones);
    } else if (anim && (t.flatTurns || WALKS.test(anim.cur.getClip().name))) {
      if (!t.flatTurns) {
        const feet = FOOT_SIDES.map(side => m.getObjectByName('mixamorig' + side + 'Foot')).filter(Boolean);
        t.flatTurns = { feet, turn: footTurns(m, feet) };
      }
      const { feet, turn } = t.flatTurns;
      beginPoseCorrection(feet);
      turn(anim);
      endPoseCorrection(feet);
    }
    m.updateMatrixWorld(true); let low = 1e9; const fy = { Left: 1e9, Right: 1e9 };
    for (const s of t.soles) { _gp.copy(s.p).applyMatrix4(s.bone.matrixWorld); low = Math.min(low, _gp.y); if (gAt) { const k = /Left/.test(s.bone.name) ? 'Left' : 'Right'; if (_gp.y < fy[k]) fy[k] = _gp.y; } }
    if (gAt) {   /* userData.groundAt(x, z): standing and walking on a slope (Nanny Town, 17 November 2026: soldiers, then Quamin and Mama, sank into the path).
      The clip was made on a flat floor. Here the floor is the lower of the two grounds under the feet while that foot is down, and it rises to the higher ground as
      that foot lifts, so the body climbs and settles smoothly through each step. The foot over higher ground bends its knee (legIK) to stand on it. Each foot on the
      ground also tips to the slope along its own length, so toe and heel both meet the hill. */
      const { legs, bones, tilt } = t.slope;
      const time = anim?.mx.time;
      const step = Math.max(0, time - t.slope.time);
      const tiltChange = Number.isFinite(step) ? 5 * step : Infinity;
      t.slope.time = time;
      const g = {}, w = {}; for (const k of FOOT_SIDES) { const [, , foot, toe] = legs[k]; const a = foot ? foot.getWorldPosition(_ik[0]) : m.position; w[k] = 1 - Math.min(1, Math.max(0, (fy[k] - low - 0.02) / 0.12)); g[k] = gAt(a.x, a.z); if (w[k] < 1 && toe) { const b = toe.getWorldPosition(_ik[1]); g[k] += Math.max(0, gAt(b.x, b.z) - g[k]) * (1 - w[k]); } }   /* g: the ground under each foot; w: 1 for a foot on the floor in the clip, 0 for one lifted 14 cm or more. A lifted foot also clears the ground under its toe, so it does not swing through a rising path. */
      const L = g.Left <= g.Right ? 'Left' : 'Right', H = L === 'Left' ? 'Right' : 'Left', G = g[L] + (g[H] - g[L]) * (1 - w[L]);   /* the floor the clip stands on: the lower ground while the foot over it is down, rising to the higher ground as that foot lifts. On flat ground both are the same, so nothing changes there. */
      const e = G - 0.008 - low, st = t.set ? Math.max(-0.08, Math.min(0.06, e * 0.7)) : e; m.position.y += st; t.set = true; m.updateMatrixWorld(true);   /* the body rises at most 6 cm and settles at most 8 cm a frame, so it climbs and settles instead of jumping */
      for (const k of FOOT_SIDES) { const lift = Math.min(0.32, g[k] - G + (e - st)); if (lift > 0.004) legIK(legs[k], lift); }   /* a foot over higher ground than the floor bends its knee to stand on it (a flat walk's foot cannot reach down, so the foot over lower ground stays in the air until the body comes down); what the body has not yet done, the knees do */
      for (const k of FOOT_SIDES) {
        const [, , foot, toe] = legs[k]; if (!foot || !toe) continue;
        const a = foot.getWorldPosition(_ik[0]), b = toe.getWorldPosition(_ik[1]);
        const dx = b.x - a.x, dz = b.z - a.z, length = Math.hypot(dx, dz);
        if (length <= 0.03) continue;
        const grade = Math.atan((gAt(b.x, b.z) - gAt(a.x, a.z)) / length);
        const desired = Math.max(-0.6, Math.min(0.6, grade)) * w[k];
        const prev = tilt[k] ?? desired;
        // Crossing a sharp ridge can swap the slope under a shoe in a single pose.
        const angle = prev + Math.max(-tiltChange, Math.min(tiltChange, desired - prev));
        tilt[k] = angle;
        if (Math.abs(angle) > 0.01) worldRotate(foot, _iq.setFromAxisAngle(_ik[2].set(-dz / length, 0, dx / length), angle));
      }
      if (anim) t.slope.turn(anim);
      endPoseCorrection(bones);
      return; }
    const e = (m.userData.ground || 0) - 0.008 - low;
    m.position.y += (t.set && Math.abs(e) < 0.06) ? e * (e > 0 ? 0.7 : 0.4) : e; t.set = true; return; }   /* small corrections are eased in over a few frames, so the body never jerks when the other heel lands; a big one (a new place to stand) is made at once */
  if (!t.toes.length) return; m.updateMatrixWorld(true); let low = 1e9; for (const b of t.toes) low = Math.min(low, b.getWorldPosition(_gp).y); m.position.y += ((m.userData.ground || 0) + 0.035 - low); }

/* ---------- a look added on top of a clip (shared by every game: owner, 17 November 2026, "always defer to the master engine") ----------
   A head that turns toward you is a turn added to the clip's pose after the mixer has run. The mixer only writes a bone again when its clip value changes, so on a
   still track (an Idle head) the pose is not set again, each frame's turn adds to the last, and the head goes right round (Selassie, Tivoli, then Port Royal).
   Every game that turns a bone on top of a clip does it between these two calls:
     lookBegin(bones)   before the turns: a bone found exactly as we left it is first put back to the clip's own pose
     lookEnd(bones)     after the turns: remember what we left
   bones is an array (null entries are skipped). One guard, in one place: do not copy it into a game. */
export { beginPoseCorrection as lookBegin, endPoseCorrection as lookEnd } from './bone-pose.js';
