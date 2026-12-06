# Bake prepared motion capture takes onto our rig (shared/rig/char.blend) and export them as one GLB of clips.
# Called by tools/anims/mocap/import.mjs:   <python with bpy> tools/anims/mocap/bake_takes.py <job.json>
#   job.json: { "out": "build/mocap/<name>/review.glb", "takes": ["build/mocap/<name>/takes/<Clip>.json", ...] }
# A take is what tools/anims/mocap/prep.mjs writes: for each of our bones the world rotation of its source joint in every frame, the hips' position in metres,
# and the source skeleton's rest directions. The axes are the capture file's: y up, facing +z, left +x.
#
# The method is the one tools/anims/retarget_gltf.py uses for the ActionForge clips (written there, 28 November 2026), with the source read from numbers instead
# of an imported armature:
#   1. Our rig is posed, bone by bone from the hips out, so each bone points the way its source joint points at the source's rest pose (a T-pose). The hips, the
#      top of the spine and each hand also match a side-to-side direction, so the twist of the body and the turn of each palm match too.
#   2. A BVH skeleton rests with every rotation zero, so C = (our matched world rotation) for each bone.
#   3. Each frame, our bone's world rotation is the source joint's world rotation x C. The hips' position is the source's, scaled by how high each skeleton's
#      hips stand on straight legs (the BVH's own rest hips sit at the origin, so its rest height says nothing).
# The export is the same as tools/anims/retarget_clips.py makes, so tools/anims/add_clips.mjs and check_clips.mjs take it unchanged.
import bpy, sys, os, json, math
from mathutils import Matrix, Vector, Quaternion

job = json.loads(open(sys.argv[-1]).read())
P = 'mixamorig:'
# our bone each mapped bone points at, and the pairs that give our side-to-side direction (from the first bone's head to the second's)
OUR_AIM = {'Hips': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Spine2': 'Neck', 'Neck': 'Head', 'Head': 'HeadTop_End'}
OUR_SIDE = {'Hips': ('RightUpLeg', 'LeftUpLeg'), 'Spine2': ('RightArm', 'LeftArm'), 'LeftHand': ('LeftHandPinky1', 'LeftHandIndex1'), 'RightHand': ('RightHandIndex1', 'RightHandPinky1')}
for S in ('Left', 'Right'):
    OUR_AIM.update({S + 'Shoulder': S + 'Arm', S + 'Arm': S + 'ForeArm', S + 'ForeArm': S + 'Hand', S + 'Hand': S + 'HandMiddle1', S + 'UpLeg': S + 'Leg', S + 'Leg': S + 'Foot', S + 'Foot': S + 'ToeBase', S + 'ToeBase': S + 'Toe_End'})

vec = lambda v: Vector((v[0], -v[2], v[1]))                 # the file's axes (y up, facing +z) to Blender's (z up, facing -y)
quat = lambda q: Quaternion((q[3], q[0], -q[2], q[1]))      # the same turn for a rotation [x, y, z, w]
_rot = lambda m: m.to_3x3().normalized().to_quaternion()

bpy.ops.wm.open_mainfile(filepath=os.path.abspath('shared/rig/char.blend'))   # every character shares this skeleton
ours = bpy.data.objects['Human.rig']
for pb in ours.pose.bones: pb.matrix_basis.identity()
ours.animation_data_create(); ours.animation_data.action = None
sc = bpy.context.scene
OW = ours.matrix_world; OWi = OW.inverted(); ob = ours.data.bones; order = [b for b in ob]   # Blender lists bones parents first
head = lambda n: OW @ ob[P + n].head_local

# the rig must stand the way the takes are turned to: facing -y, its left toward +x, the ground at z = 0
fwd = head('LeftToeBase') - head('LeftFoot'); left = head('LeftUpLeg') - head('RightUpLeg')
if not (fwd.y < -abs(fwd.x) and left.x > abs(left.y)): raise SystemExit('BAKE the rig does not face -y with its left toward +x: forward %s, left %s' % (tuple(fwd), tuple(left)))
our_stand = (head('LeftUpLeg') - head('LeftLeg')).length + (head('LeftLeg') - head('LeftFoot')).length + head('LeftFoot').z + (head('Hips').z - head('LeftUpLeg').z)

def bake(take):
    name = take['name']; sc.render.fps = int(round(take['fps'])); n = take['frames']
    bones = {P + o: v for o, v in take['bones'].items() if P + o in ob}
    missing = [o for o in take['bones'] if P + o not in ob]
    if missing: raise SystemExit('BAKE %s: our rig has no bone %s' % (name, ', '.join(missing)))
    # 1. our rig matched to the source's rest pose, in world space
    W = {}
    for b in order:
        local = (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local
        base = (W[b.parent.name] if b.parent else OW) @ local
        spec = bones.get(b.name)
        if spec:
            o = b.name[len(P):]; aim_o = ob.get(P + OUR_AIM.get(o, '')) or (b.children[0] if b.children else None)
            if aim_o is not None:
                at = base.to_translation(); rel = lambda bb: (b.matrix_local.inverted() @ bb.matrix_local).to_translation()
                cur = (base @ rel(aim_o)) - at; want = vec(spec['aim'])
                q = cur.rotation_difference(want)
                if spec.get('side') and o in OUR_SIDE:
                    oa, oc = ob.get(P + OUR_SIDE[o][0]), ob.get(P + OUR_SIDE[o][1])
                    if oa and oc:
                        flat = lambda v, axis: (v - axis * v.dot(axis)).normalized()
                        ax = want.normalized()
                        side_now = q @ (base.to_3x3() @ (rel(oc) - rel(oa))); side_want = vec(spec['side'])
                        q = flat(side_now, ax).rotation_difference(flat(side_want, ax)) @ q
                base = Matrix.Translation(at) @ (q.to_matrix() @ base.to_3x3()).to_4x4()
        W[b.name] = base
    C = {o: _rot(W[o]) for o in bones}
    k = our_stand / take['stand']
    # 2. bake each frame onto a new action
    ours.animation_data_create(); out = bpy.data.actions.new(name); ours.animation_data.action = out
    for pb in ours.pose.bones: pb.rotation_mode = 'QUATERNION'
    OWq = OWi.to_3x3().normalized().to_quaternion()
    rot = {P + o: v for o, v in take['rot'].items()}; hips = take['hips']
    for f in range(n):
        Pm = {}
        for b in order:
            local = (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local
            base = (Pm[b.parent.name] if b.parent else Matrix.Identity(4)) @ local
            if b.name in bones:
                pb = ours.pose.bones[b.name]
                rot_a = OWq @ (quat(rot[b.name][f]) @ C[b.name])
                at = base.to_translation()
                if b.name == P + 'Hips': at = OWi @ (vec(hips[f]) * k)
                want = Matrix.Translation(at) @ rot_a.to_matrix().to_4x4()
                basis = base.inverted() @ want
                pb.rotation_quaternion = basis.to_quaternion(); pb.keyframe_insert('rotation_quaternion', frame=f)
                if b.name == P + 'Hips': pb.location = basis.to_translation(); pb.keyframe_insert('location', frame=f)
                Pm[b.name] = want
            else:
                Pm[b.name] = base
    for pb in ours.pose.bones: pb.rotation_quaternion = Quaternion(); pb.location = Vector()
    out.use_fake_user = True; ours.animation_data.action = None
    tr = ours.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 0, out)
    try:
        if out.slots: st.action_slot = out.slots[0]
    except Exception as e: print('SLOT', repr(e))
    print('CLIP %s frames %d fps %d hips scale %.4f (ours stand %.4f m, source %.4f m)' % (name, n, sc.render.fps, k, our_stand, take['stand']))

rates = set()
for path in job['takes']:
    take = json.loads(open(path).read()); rates.add(int(round(take['fps']))); bake(take)
if len(rates) > 1: raise SystemExit('BAKE the takes of one job must share a frame rate, got %s' % sorted(rates))
for o in bpy.data.objects: o.select_set(o == ours)
bpy.context.view_layer.objects.active = ours
r = bpy.ops.export_scene.gltf(filepath=os.path.abspath(job['out']), use_selection=True, export_skins=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_frame_step=1, export_anim_slide_to_zero=True, export_force_sampling=True, export_optimize_animation_size=True, export_def_bones=True)
print('EXPORT', r)
