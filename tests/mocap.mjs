/* tools/anims/mocap: the motion capture importer's checks, made on small takes written here (no download, no Blender).
   A take with the 100STYLE skeleton (rounded bone lengths) is generated with a chosen movement, so each refusal and each measure can be tested on its own. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBvh, pose, jointIndex, qmul, qinv, qangle } from '../tools/anims/mocap/bvh.mjs';
import { rigProblems } from '../tools/anims/mocap/rigs.mjs';
import { manifestProblems } from '../tools/anims/mocap/manifest.mjs';
import { checkClip, prepClip } from '../tools/anims/mocap/prep.mjs';
import { clearTurns, turnArm } from '../tools/anims/mocap/clear.mjs';

/* the skeleton: [name, parent, offset in cm, end site] */
const SK = [['Hips', -1, [0, 0, 0]], ['Chest', 0, [0, 13, 0]], ['Chest2', 1, [0, 10, 0]], ['Chest3', 2, [0, 9, 0]], ['Chest4', 3, [0, 9, 0]], ['Neck', 4, [0, 13, 0]], ['Head', 5, [0, 9, 0], [0, 17, 0]]];
for (const [S, x] of [['Right', -1], ['Left', 1]]) { const c = SK.length; SK.push([S + 'Collar', 4, [3 * x, 7, 0]], [S + 'Shoulder', c, [16 * x, 0, 0]], [S + 'Elbow', c + 1, [31 * x, 0, 0]], [S + 'Wrist', c + 2, [25 * x, 0, 0], [19 * x, 0, 0]]); }
for (const [S, x] of [['Right', -1], ['Left', 1]]) { const h = SK.length; SK.push([S + 'Hip', 0, [11 * x, 0, 0]], [S + 'Knee', h, [0, -44, 0]], [S + 'Ankle', h + 1, [0, -43, 0]], [S + 'Toe', h + 2, [0, -10, 19], [0, -1, 5]]); }
/* write a take: rot(f, name) -> [Y, X, Z] degrees for each joint, pos(f) -> the root's [x, y, z] in cm; noPos leaves the root without a position track */
function take({ frames = 120, rot = () => [0, 0, 0], pos = () => [0, 97, 0], names = SK.map((s) => s[0]), noPos = false, fps = 60 } = {}) {
  const kids = (i) => SK.map((s, k) => [s, k]).filter(([s]) => s[1] === i).map(([, k]) => k), lines = ['HIERARCHY'];
  const emit = (i, d) => { const [, p, o, end] = SK[i], pad = ' '.repeat(d); lines.push(`${pad}${p < 0 ? 'ROOT' : 'JOINT'} ${names[i]}`, `${pad}{`, `${pad} OFFSET ${o.join(' ')}`, `${pad} CHANNELS ${p < 0 && !noPos ? '6 Xposition Yposition Zposition ' : '3 '}Yrotation Xrotation Zrotation`);
    for (const k of kids(i)) emit(k, d + 1); if (end) lines.push(`${pad} End Site`, `${pad} {`, `${pad}  OFFSET ${end.join(' ')}`, `${pad} }`); lines.push(`${pad}}`); };
  emit(0, 0); lines.push('MOTION', `Frames: ${frames}`, `Frame Time: ${1 / fps}`);
  for (let f = 0; f < frames; f++) lines.push(SK.map((s, i) => [...(i === 0 && !noPos ? pos(f) : []), ...rot(f, s[0])].map((v) => v.toFixed(5)).join(' ')).join(' '));
  return lines.join('\n') + '\n';
}
const SRC = { id: 'T', path: 't.bvh', sha256: 'a'.repeat(64), rig: '100style', fps: 60, units: 'cm', licence: 'CC BY 4.0', credit: 'test', provenance: 'written by tests/mocap.mjs' };
const clip = (o) => ({ name: 'McTest', source: 'T', frames: [20, 100], action: 'idle', loop: false, translation: 'game', yaw: 'game', status: 'candidate', ...o });
/* arms hanging straight down by the thighs (the T-pose arms turned 80 degrees down), and a little breathing in the chest so nothing is frozen */
const hang = (f, n) => (/LeftShoulder/.test(n) ? [0, 0, -80] : /RightShoulder/.test(n) ? [0, 0, 80] : n === 'Chest' ? [0, 2 * Math.sin(f / 9), 0] : [0, 0, 0]);
/* a walk on the spot: legs swinging with a period of 60 frames, so frame 20 and frame 80 are one pose */
const stride = (f, n) => { const s = Math.sin(2 * Math.PI * f / 60) * 25; return /LeftHip/.test(n) ? [0, s, 0] : /RightHip/.test(n) ? [0, -s, 0] : hang(f, n); };

test('mocap: a malformed file is refused with a plain reason', () => {
  assert.throws(() => parseBvh('hello'), /not.*BVH|HIERARCHY/i);
  assert.throws(() => parseBvh(take({ names: SK.map((s, i) => (i === 3 ? 'Chest2' : s[0])) })), /duplicate|twice|two joints/i);
  assert.throws(() => parseBvh(take({ frames: 5 }).replace('Frames: 5', 'Frames: 9')), /9 frames/);
  assert.throws(() => parseBvh(take({ frames: 3 }).replace(/\n([-0-9.]+) /, '\nNaN ')), /not a number/);
  assert.equal(parseBvh(take({ frames: 4 })).joints.length, 23);
});

test('mocap: an unsupported rig and a skeleton missing joints are named', () => {
  const t = parseBvh(take({ frames: 4 }));
  assert.deepEqual(rigProblems(t, '100style'), []);
  assert.match(rigProblems(t, 'vicon-x')[0], /unsupported rig "vicon-x"/);
  const odd = parseBvh(take({ frames: 4, names: SK.map((s) => s[0].replace('Wrist', 'Hand')) }));
  assert.match(rigProblems(odd, '100style')[0], /unsupported rig: .*no joint .*Wrist/);
  assert.match(checkClip(odd, SRC, clip())[0], /unsupported rig/);
});

test('mocap: the manifest refuses duplicate names, library clashes, bad hashes and clips the engine could not play', () => {
  const M = (clips, s = SRC) => ({ version: 1, sources: [s], clips });
  assert.deepEqual(manifestProblems(M([clip()])), []);
  assert.ok(manifestProblems(M([clip(), clip()])).some((l) => /duplicate clip name McTest/.test(l)));
  assert.ok(manifestProblems(M([clip({ name: 'Walk' })]), { library: ['Walk'] }).some((l) => /already has a clip of that name/.test(l)));
  assert.deepEqual(manifestProblems(M([clip({ name: 'Walk', replaces: true })]), { library: ['Walk'] }), []);
  assert.ok(manifestProblems(M([clip()], { ...SRC, sha256: '' })).some((l) => /sha256/.test(l)));
  assert.ok(manifestProblems(M([clip()], { ...SRC, credit: '' })).some((l) => /no credit/.test(l)));
  assert.ok(manifestProblems(M([clip({ action: 'review' })])).some((l) => /fixture/.test(l)));
  assert.ok(manifestProblems(M([clip({ action: 'turn', turn: { dir: 'left' } })])).some((l) => /"yaw": "clip"/.test(l)));
  assert.ok(manifestProblems(M([clip({ action: 'walk', loop: true, translation: 'clip' })])).some((l) => /moved and turned by the game/.test(l)));
  assert.ok(manifestProblems(M([clip({ action: 'turn', loop: true, yaw: 'clip', turn: { dir: 'left' } })])).some((l) => /played once/.test(l)));
  assert.ok(manifestProblems(M([clip({ clear: { thigh: 2 } })])).some((l) => /"clear"/.test(l)));
  assert.deepEqual(manifestProblems(M([clip({ clear: { thigh: 0.17, jacket: true } })])), []);
});

test('mocap: out-of-range slices, missing hip tracks, frozen clips and loops with no lead-in are refused', () => {
  const t = parseBvh(take({ rot: hang }));
  assert.deepEqual(checkClip(t, SRC, clip()), []);
  assert.match(checkClip(t, SRC, clip({ frames: [20, 500] })).join(), /out of range: T has frames 0 to 119/);
  assert.match(checkClip(parseBvh(take({ rot: hang, noPos: true })), SRC, clip({ action: 'walk', translation: 'game', yaw: 'game' })).join(), /no hip position track/);
  assert.deepEqual(checkClip(parseBvh(take({ rot: hang, noPos: true })), SRC, clip()), [], 'an idle in place needs no root track');
  assert.match(checkClip(parseBvh(take()), SRC, clip()).join(), /frozen/);
  assert.match(checkClip(t, SRC, clip({ loop: true, frames: [5, 100] })).join(), /needs 12 frames of take before frame 5/);
  assert.match(checkClip(t, { ...SRC, fps: 30 }, clip()).join(), /says 30 frames a second/);
});

test('mocap: preparing a clip gives the same result every time, joins a loop exactly and keeps a turn its own way', () => {
  const t = parseBvh(take({ rot: stride, pos: (f) => [0, 97, f * 1.5] })), c = clip({ action: 'walk', loop: true, frames: [20, 80] });
  const a = JSON.stringify(prepClip(t, SRC, c)), b = JSON.stringify(prepClip(parseBvh(take({ rot: stride, pos: (f) => [0, 97, f * 1.5] })), SRC, c));
  assert.equal(a, b, 'the same input makes the same clip, to the last digit');
  const p = JSON.parse(a); assert.ok(p.info.seam < 0.5, `loop seam ${p.info.seam}`); assert.ok(Math.abs(p.info.speed - 0.9) < 0.05, `speed ${p.info.speed}`);
  const yawing = (f, n) => (n === 'Hips' ? [f * 0.75, 0, 0] : stride(f, n));   /* the root turns 0.75 degrees a frame to the body's left (+y) */
  const tt = prepClip(parseBvh(take({ rot: yawing })), SRC, clip({ action: 'turn', yaw: 'clip', translation: 'clip', turn: { dir: 'left' }, frames: [20, 80] }));
  assert.equal(tt.info.turn.dir, 'left'); assert.ok(Math.abs(tt.info.turn.angle - 45) < 1, `turned ${tt.info.turn.angle}`);
  const tr = prepClip(parseBvh(take({ rot: (f, n) => (n === 'Hips' ? [-f * 0.75, 0, 0] : stride(f, n)) })), SRC, clip({ action: 'turn', yaw: 'clip', translation: 'clip', turn: { dir: 'right' }, frames: [20, 80] }));
  assert.equal(tr.info.turn.dir, 'right');
});

test('mocap: hands that hang into the clothes are turned out at the shoulder, and the elbow and palm keep their own turn', () => {
  const t = parseBvh(take({ rot: (f, n) => (/Elbow/.test(n) ? [0, 0, /Left/.test(n) ? 10 : -10] : hang(f, n)) })), S = 0.01, frames = [...Array(60).keys()].map((i) => 20 + i);
  const deg = (v) => Math.hypot(...v) * 180 / Math.PI, sw = clearTurns(t, frames, S, 0.97, { thigh: 0.25, jacket: true }, (f) => pose(t, f, S));
  assert.ok(deg(sw.Left[10]) > 3 && deg(sw.Right[10]) > 3, `turned ${deg(sw.Left[10])} ${deg(sw.Right[10])}`);
  assert.ok(Math.abs(deg(sw.Left[10]) - deg(sw.Right[10])) < 0.5, 'a body standing straight is turned the same on both sides');
  assert.ok(sw.residual.Left < 0.003 && sw.residual.Right < 0.003, `left inside by ${sw.residual.Left} m`);
  const W1 = pose(t, 30, S), wr = jointIndex(t, 'LeftWrist'), x0 = W1.p[wr][0]; turnArm(W1, t, 'Left', sw.Left[10]); assert.ok(W1.p[wr][0] > x0 + 0.02, 'the left hand moves out to the left');
  const none = clearTurns(t, frames, S, 0.97, { thigh: 0.06, body: false }, (f) => pose(t, f, S));   /* a thin line round the thigh: the hands already clear it */
  assert.equal(Math.max(...none.Left.map(deg)), 0);
  const W = pose(t, 30, S), sh = jointIndex(t, 'LeftShoulder'), el = jointIndex(t, 'LeftElbow');
  const before = [qmul(qinv(W.q[sh]), W.q[el]), qmul(qinv(W.q[el]), W.q[wr])], hips = W.q[0];
  turnArm(W, t, 'Left', [0.1, 0.05, 0.15]);
  assert.ok(qangle(before[0], qmul(qinv(W.q[sh]), W.q[el])) < 1e-3 && qangle(before[1], qmul(qinv(W.q[el]), W.q[wr])) < 1e-3, 'the elbow and wrist keep their bend and turn');
  assert.deepEqual(W.q[0], hips, 'nothing above the shoulder moves');
});

test('mocap: an idle from a take with no hip position track stands at the take\'s standing height, not on the floor', () => {
  const p = prepClip(parseBvh(take({ rot: hang, noPos: true })), SRC, clip());
  assert.ok(Math.abs(p.hips[0][1] - p.stand) < 0.02 && p.stand > 0.9, `hips at ${p.hips[0][1]}, standing height ${p.stand}`);
});

test('mocap: the palm is turned to face the body, shared between the forearm and the hand', async () => {
  const { palmTwist, twistForearm, FORE } = await import('../tools/anims/mocap/clear.mjs');
  const t = parseBvh(take({ rot: (f, n) => (/LeftWrist/.test(n) ? [0, 50, 0] : hang(f, n)) })), W = pose(t, 30, 0.01), el = jointIndex(t, 'LeftElbow'), wr = jointIndex(t, 'LeftWrist');
  const a = palmTwist(W, t, 'Left'), before = qangle(W.q[el], [0, 0, 0, 1]); assert.ok(Math.abs(a) > 0.3, `twist needed ${a}`);
  twistForearm(W, t, 'Left', a); assert.ok(Math.abs(palmTwist(W, t, 'Left')) < 0.02, 'the palm now faces the body');
  assert.ok(Math.abs(qangle(W.q[el], pose(t, 30, 0.01).q[el]) - Math.abs(a) * FORE * 180 / Math.PI) < 1, 'the forearm takes its share of the twist'); assert.ok(before >= 0);
});

test('mocap: forearm twist past the kept amount moves up into the upper arm, and a straight arm\'s hand stays where it was', async () => {
  const { unwindForearm } = await import('../tools/anims/mocap/clear.mjs');
  /* a hanging left arm, straight at the elbow, its forearm twisted 60 degrees about its own line (the bone runs along x in the rest pose) */
  const t = parseBvh(take({ rot: (f, n) => (/LeftElbow/.test(n) ? [0, 60, 0] : hang(f, n)) })), W = pose(t, 30, 0.01), wr = jointIndex(t, 'LeftWrist'), hand = W.q[wr].slice();
  const moved = unwindForearm(W, t, 'Left', 20);
  assert.ok(Math.abs(Math.abs(moved) - 40) < 1, `moved ${moved} degrees, not 40`);
  assert.ok(qangle(W.q[wr], hand) < 1, 'the hand ends as it was');
  assert.equal(unwindForearm(W, t, 'Left', 20), 0, 'run again, there is nothing left to move');
});

test('mocap: upright takes away the asked share of a forward lean, and only that', async () => {
  const { uprightTurns, straighten } = await import('../tools/anims/mocap/clear.mjs');
  /* the back bent forward 30 degrees at the first chest joint (x is the body's left-right line in this skeleton) */
  const t = parseBvh(take({ rot: (f, n) => (n === 'Chest' ? [0, 30, 0] : hang(f, n)) })), frames = [20, 40, 60], P = (f) => pose(t, f, 0.01);
  const lean = uprightTurns(t, frames, P, 0).leanDeg, U = uprightTurns(t, frames, P, 0.7);
  assert.ok(Math.abs(lean) > 20, `the test pose leans ${lean} degrees`);
  const after = uprightTurns(t, frames, (f) => { const W = P(f); straighten(W, t, U); return W; }, 0).leanDeg;
  assert.ok(Math.abs(after - lean * 0.3) < 1.5, `lean ${lean.toFixed(1)} became ${after.toFixed(1)}, not ${(lean * 0.3).toFixed(1)}`);
});

test('mocap: a CMU take is renamed to the 100STYLE joints and kept at 60 frames a second', () => {
  const names = ['Hips', 'LHipJoint', 'LowerBack', 'Spine', 'Spine1', 'Neck', 'Neck1', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase'];
  const lines = ['HIERARCHY', 'ROOT Hips', '{', ' OFFSET 0 0 0', ' CHANNELS 6 Xposition Yposition Zposition Zrotation Yrotation Xrotation'];
  let d = 0; for (const n of names.slice(1)) { lines.push(`${' '.repeat(++d)}JOINT ${n}`, `${' '.repeat(d)}{`, `${' '.repeat(d)} OFFSET 0 1 0`, `${' '.repeat(d)} CHANNELS 3 Zrotation Yrotation Xrotation`); }
  lines.push(' End Site', ' {', '  OFFSET 0 1 0', ' }'); for (let i = 0; i < names.length; i++) lines.push('}');
  lines.push('MOTION', 'Frames: 10', 'Frame Time: .0083333'); for (let f = 0; f < 10; f++) lines.push(Array(6 + 3 * (names.length - 1)).fill(f).join(' '));
  const t = parseBvh(lines.join('\n') + '\n', { name: 'cmu', rig: 'cmu' });
  assert.equal(t.frames, 5); assert.ok(Math.abs(t.fps - 60) < 0.1);
  for (const n of ['Chest', 'Chest2', 'Chest4', 'LeftCollar', 'LeftShoulder', 'LeftElbow', 'LeftWrist', 'LeftHip', 'LeftKnee', 'LeftAnkle', 'LeftToe']) assert.ok(jointIndex(t, n) >= 0, n);
});
