# Retarget a glTF clip made on another skeleton onto our rig (shared/rig/char.blend). Called by retarget_clips.py for any
# clips.json entry that ends in .glb. Written 28 November 2026 for the ActionForge clips (actionforge.app, Quaternius, CC0),
# whose skeleton has Unreal-style names (pelvis, spine_01, upperarm_l) and rests in a T-pose, while ours is Mixamo's and rests
# in an A-pose. Copying world rotations bone for bone, as retarget_clips.py does for Mixamo FBX files, would twist every limb.
#
# How it works:
#   1. Our rig is posed, bone by bone from the hips out, so each bone points the same way as the source bone at the source's
#      rest pose (its T-pose). The hips, the top of the spine and each hand also match a side-to-side direction, so the
#      twist of the body and the turn of each palm match too.
#   2. For each bone, C = (source rest rotation)^-1 x (our matched rotation).
#   3. Each frame, our bone's world rotation is the source bone's world rotation x C, so every bone turns exactly as the
#      source bone turned away from the matched pose. The hips' position is the source's, scaled by hip height.
# The result is a plain action on our rig, so the NLA, export and packing steps are the same as for any other clip.
import bpy
from mathutils import Matrix, Vector, Quaternion

SIDE = {'l': 'Left', 'r': 'Right'}
MAP = {'pelvis': 'Hips', 'spine_01': 'Spine', 'spine_02': 'Spine1', 'spine_03': 'Spine2', 'neck_01': 'Neck', 'Head': 'Head'}
for s, S in SIDE.items():
    MAP.update({f'clavicle_{s}': f'{S}Shoulder', f'upperarm_{s}': f'{S}Arm', f'lowerarm_{s}': f'{S}ForeArm', f'hand_{s}': f'{S}Hand',
                f'thigh_{s}': f'{S}UpLeg', f'calf_{s}': f'{S}Leg', f'foot_{s}': f'{S}Foot', f'ball_{s}': f'{S}ToeBase'})
    for f, F in (('index', 'Index'), ('middle', 'Middle'), ('ring', 'Ring'), ('pinky', 'Pinky'), ('thumb', 'Thumb')):
        for k in (1, 2, 3): MAP[f'{f}_0{k}_{s}'] = f'{S}Hand{F}{k}'

# the source bone whose head gives each bone's direction (its "child" along the limb)
AIM = {'pelvis': 'spine_01', 'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck_01', 'neck_01': 'Head'}
for s in SIDE:
    AIM.update({f'clavicle_{s}': f'upperarm_{s}', f'upperarm_{s}': f'lowerarm_{s}', f'lowerarm_{s}': f'hand_{s}', f'hand_{s}': f'middle_01_{s}',
                f'thigh_{s}': f'calf_{s}', f'calf_{s}': f'foot_{s}', f'foot_{s}': f'ball_{s}', f'ball_{s}': f'ball_leaf_{s}'})
    for f in ('index', 'middle', 'ring', 'pinky', 'thumb'):
        AIM[f'{f}_01_{s}'] = f'{f}_02_{s}'; AIM[f'{f}_02_{s}'] = f'{f}_03_{s}'; AIM[f'{f}_03_{s}'] = f'{f}_04_leaf_{s}'
# a second, side-to-side direction (from the first bone's head to the second's) that fixes the twist about the aim
SIDEWAYS = {'pelvis': ('thigh_r', 'thigh_l'), 'spine_03': ('upperarm_r', 'upperarm_l'),
            'hand_l': ('pinky_01_l', 'index_01_l'), 'hand_r': ('index_01_r', 'pinky_01_r')}
OURS_OF = lambda n: 'mixamorig:' + MAP[n]


def _rot(m): return m.to_3x3().normalized().to_quaternion()


def bake(name, path, ours):
    sc = bpy.context.scene; sc.render.fps = 30
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    src = [o for o in new if o.type == 'ARMATURE'][0]
    act = src.animation_data.action; f0, f1 = int(round(act.frame_range[0])), int(round(act.frame_range[1]))
    SW = src.matrix_world; OW = ours.matrix_world; OWi = OW.inverted()
    sb = src.data.bones; ob = ours.data.bones
    rest_head = lambda n: SW @ sb[n].head_local
    pairs = [(n, OURS_OF(n)) for n in MAP if n in sb and OURS_OF(n) in ob]
    have = {o for _, o in pairs}; src_of = {o: n for n, o in pairs}

    # 1. our rig matched to the source's rest pose, in world space
    order = [b for b in ob]   # Blender lists bones parents first
    W = {}   # our bone name -> matched world matrix
    for b in order:
        local = (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local
        base = (W[b.parent.name] if b.parent else OW) @ local
        n = src_of.get(b.name)
        if n and AIM.get(n, '') in sb:
            aim_o = next((c for c in b.children if c.name == OURS_OF(AIM[n])), None) if AIM[n] in MAP else None
            if aim_o is None: aim_o = b.children[0] if b.children else None
            if aim_o is not None:
                head = base.to_translation()
                cur = (base @ (b.matrix_local.inverted() @ aim_o.matrix_local).to_translation()) - head
                want = rest_head(AIM[n]) - rest_head(n)
                q = cur.rotation_difference(want)
                if n in SIDEWAYS:
                    a, c = SIDEWAYS[n]; oa, oc = ob.get(OURS_OF(a)), ob.get(OURS_OF(c))
                    if oa and oc:
                        def flat(v, axis): v = v - axis * v.dot(axis); return v.normalized()
                        ax = want.normalized()
                        # where our two side points would be after the swing (they hang off this bone's subtree at rest)
                        rel = lambda bb: (b.matrix_local.inverted() @ bb.matrix_local).to_translation()
                        side_now = q @ (base.to_3x3() @ (rel(oc) - rel(oa)))
                        side_want = rest_head(c) - rest_head(a)
                        tw = flat(side_now, ax).rotation_difference(flat(side_want, ax))
                        q = tw @ q
                base = Matrix.Translation(head) @ (q.to_matrix() @ base.to_3x3()).to_4x4()
        W[b.name] = base
    C = {o: _rot(SW @ sb[n].matrix_local).inverted() @ _rot(W[o]) for n, o in pairs}

    # hips height ratio, for the hips' position
    k = (W['mixamorig:Hips'].to_translation().z / rest_head('pelvis').z) if rest_head('pelvis').z else 1.0

    # 2. bake each frame onto a new action
    ours.animation_data_create(); out = bpy.data.actions.new(name); ours.animation_data.action = out
    for pb in ours.pose.bones: pb.rotation_mode = 'QUATERNION'
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        P = {}   # our bone -> posed armature-space matrix
        for b in order:
            local = (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local
            parent = P[b.parent.name] if b.parent else Matrix.Identity(4)
            base = parent @ local
            pb = ours.pose.bones[b.name]
            if b.name in have:
                n = src_of[b.name]; sw = SW @ src.pose.bones[n].matrix
                rot_w = _rot(sw) @ C[b.name]
                rot_a = (OWi.to_3x3().normalized().to_quaternion() @ rot_w)
                head = base.to_translation()
                if b.name == 'mixamorig:Hips': head = OWi @ (sw.to_translation() * k)
                want = Matrix.Translation(head) @ rot_a.to_matrix().to_4x4()
                basis = base.inverted() @ want
                pb.rotation_quaternion = basis.to_quaternion(); pb.keyframe_insert('rotation_quaternion', frame=f)
                if b.name == 'mixamorig:Hips': pb.location = basis.to_translation(); pb.keyframe_insert('location', frame=f)
                P[b.name] = want
            else:
                P[b.name] = base
    for o in new: bpy.data.objects.remove(o)
    bpy.data.actions.remove(act)
    for pb in ours.pose.bones: pb.rotation_quaternion = Quaternion(); pb.location = Vector()
    return out, f0, f1
