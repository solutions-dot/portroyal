/* tools/anims/mocap/rigs.mjs: how each capture skeleton maps onto ours (shared/rig/char.blend, the Mixamo names without the "mixamorig:" prefix).
   One entry a source rig. The importer refuses a file whose skeleton is not one of these (an unsupported rig) or lacks a joint the map names.
     map    our bone <- the source joint whose world rotation it copies
     aim    for each mapped source joint, the source joint its bone points at when at rest (null: its own End Site)
     side   a second rest direction that fixes the twist about the aim: [from, to] source joints, or a fixed [x, y, z] in the file's axes
     ankle, toe   the foot joints, for the contact and stride measures
   A joint the map leaves out (100STYLE's Chest3) still counts: world rotations are copied, so its turn reaches the bone above it.
   Our fingers have no source joint and stay on the rig's relaxed rest pose. */
const sides = (f) => Object.assign({}, f('Left'), f('Right'));
/* CMU Graphics Lab motion capture (http://mocap.cs.cmu.edu, free for all uses; BVH copies from github.com/una-dinosauria/cmu-mocap): y up, facing +z, left is +x, a T-pose, 120 frames a second,
   1 unit = 1/0.45 inch (0.05644 m). It is read as if it were the 100STYLE skeleton: `rename` gives its joints those names (so clear.mjs, prep.mjs and the review page work on it unchanged)
   and `decimate` keeps every second frame (60 a second, as 100STYLE). Frame numbers in a manifest are the decimated ones: CMU frame 2 n. */
const CMU_RENAME = Object.assign({ LowerBack: 'Chest', Spine: 'Chest2', Spine1: 'Chest4', Neck1: 'Neck1' },
  ...['Left', 'Right'].map((S) => ({ [S + 'Shoulder']: S + 'Collar', [S + 'Arm']: S + 'Shoulder', [S + 'ForeArm']: S + 'Elbow', [S + 'Hand']: S + 'Wrist', [S + 'UpLeg']: S + 'Hip', [S + 'Leg']: S + 'Knee', [S + 'Foot']: S + 'Ankle', [S + 'ToeBase']: S + 'Toe' })));
export const RIGS = {
  /* 100STYLE (Mason, Starke, Komura; CC BY 4.0): 23 joints, y up, facing +z at rest, left is +x, a T-pose with the palms down, centimetres, 60 frames a second */
  '100style': {
    units: 'cm', root: 'Hips', ankle: (s) => s + 'Ankle', toe: (s) => s + 'Toe',
    map: { Hips: 'Hips', Spine: 'Chest', Spine1: 'Chest2', Spine2: 'Chest4', Neck: 'Neck', Head: 'Head',
      ...sides((S) => ({ [S + 'Shoulder']: S + 'Collar', [S + 'Arm']: S + 'Shoulder', [S + 'ForeArm']: S + 'Elbow', [S + 'Hand']: S + 'Wrist', [S + 'UpLeg']: S + 'Hip', [S + 'Leg']: S + 'Knee', [S + 'Foot']: S + 'Ankle', [S + 'ToeBase']: S + 'Toe' })) },
    aim: { Hips: 'Chest', Chest: 'Chest2', Chest2: 'Chest4', Chest4: 'Neck', Neck: 'Head', Head: null,
      ...sides((S) => ({ [S + 'Collar']: S + 'Shoulder', [S + 'Shoulder']: S + 'Elbow', [S + 'Elbow']: S + 'Wrist', [S + 'Wrist']: null, [S + 'Hip']: S + 'Knee', [S + 'Knee']: S + 'Ankle', [S + 'Ankle']: S + 'Toe', [S + 'Toe']: null })) },
    /* hips and chest: right to left across the body. Hands: little finger to first finger, which in a palms-down T-pose is straight ahead for the left hand; the right
       hand's pair runs first finger to little finger (as tools/anims/retarget_gltf.py SIDEWAYS has it), which is straight back */
    side: { Hips: ['RightHip', 'LeftHip'], Chest4: ['RightShoulder', 'LeftShoulder'], LeftWrist: [0, 0, 1], RightWrist: [0, 0, -1] },
  },
  cmu: {
    units: 'cmu', decimate: 2, rename: CMU_RENAME, root: 'Hips', ankle: (s) => s + 'Ankle', toe: (s) => s + 'Toe',
    map: { Hips: 'Hips', Spine: 'Chest', Spine1: 'Chest2', Spine2: 'Chest4', Neck: 'Neck1', Head: 'Head',
      ...sides((S) => ({ [S + 'Shoulder']: S + 'Collar', [S + 'Arm']: S + 'Shoulder', [S + 'ForeArm']: S + 'Elbow', [S + 'Hand']: S + 'Wrist', [S + 'UpLeg']: S + 'Hip', [S + 'Leg']: S + 'Knee', [S + 'Foot']: S + 'Ankle', [S + 'ToeBase']: S + 'Toe' })) },
    aim: { Hips: 'Chest2', Chest: 'Chest2', Chest2: 'Chest4', Chest4: 'Neck1', Neck1: 'Head', Head: null,
      ...sides((S) => ({ [S + 'Collar']: S + 'Shoulder', [S + 'Shoulder']: S + 'Elbow', [S + 'Elbow']: S + 'Wrist', [S + 'Wrist']: S + 'HandIndex1', [S + 'Hip']: S + 'Knee', [S + 'Knee']: S + 'Ankle', [S + 'Ankle']: S + 'Toe', [S + 'Toe']: null })) },
    side: { Hips: ['RightHip', 'LeftHip'], Chest4: ['RightShoulder', 'LeftShoulder'], LeftWrist: [0, 0, 1], RightWrist: [0, 0, -1] },
  },
};
/* what is wrong with a take for a rig: a list of plain lines, empty when the skeleton fits */
export function rigProblems(take, rigName) {
  const R = RIGS[rigName]; if (!R) return [`unsupported rig "${rigName}": known rigs are ${Object.keys(RIGS).join(', ')}`];
  const have = new Set(take.joints.map((j) => j.name)), out = [];
  const need = new Set([...Object.values(R.map), ...Object.values(R.aim).filter(Boolean), ...Object.values(R.side).flat().filter((x) => typeof x === 'string'), R.ankle('Left'), R.ankle('Right'), R.toe('Left'), R.toe('Right')]);
  const missing = [...need].filter((n) => !have.has(n)); if (missing.length) out.push(`unsupported rig: the skeleton is not ${rigName} (no joint ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? ' and ' + (missing.length - 6) + ' more' : ''})`);
  if (!missing.length) { if (take.joints[0].name !== R.root) out.push(`unsupported rig: the root joint is ${take.joints[0].name}, ${rigName} has ${R.root}`);
    for (const [j, a] of Object.entries(R.aim)) if (a === null && !take.joints.find((x) => x.name === j).end) out.push(`unsupported rig: joint ${j} has no End Site to aim at`); }
  return out;
}
