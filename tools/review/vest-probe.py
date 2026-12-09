"""Vest probe: numbers for the faults a sleeveless vest ("singlet": true in a person's recipe, tools/garvey/era.py) can have.

    BPY_PYTHON=~/venv/bin/python3; $BPY_PYTHON tools/review/vest-probe.py build/helsinki-1952-people/hs_runner_a.glb [more.glb ...]

Added 9 December 2026 after the owner saw torn vests in Gold in Helsinki ("the shirts are torn, do a 15 point inspection"): a vest cut straight across the arm
had ragged flaps at the armhole, and the skin at the shoulder had been trimmed away under cloth that was not there. Both are measured here, on the raw body
(the .glb the builder writes, before packing), in rest pose. A vest is clean when every line below reads 0 (or "ok"):

  ARM WEIGHT      shirt points that follow an arm bone (the vest must follow the torso: a swung arm may not drag it)
  ARMHOLE SPIKES  boundary points of the shirt where the edge turns back on itself sharply (a saw-tooth or a flap), in the armhole and shoulder zone
  ARMHOLE ROUGH   the largest sideways step of that edge from the line through its two neighbours, in millimetres (the two corners of the armhole are about 23 mm; a ragged edge is over 30)
  SKIN HOLES      open edges of the body's skin on the shoulder and upper arm, outside the vest (skin trimmed away where no cloth covers it: teeth at the top of the arm)
  SHIRT OUT       shirt faces below the armpit that lie outside the torso's side (loose cloth that hangs off the body and can fold over)

It prints one block per file and exits 1 if any line fails. Run it for every person who wears a vest, with the full-check sheets (docs/PEOPLE.md, rule 15).
"""
import sys, math, re
import bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

paths = [a for a in sys.argv[sys.argv.index('--') + 1:] if a.endswith('.glb')] if '--' in sys.argv else [a for a in sys.argv[1:] if a.endswith('.glb')]
bad = 0
for path in paths:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    sh = bpy.data.objects.get('Shirt'); body = bpy.data.objects.get('Body')
    if sh is None or body is None:
        print(path, 'no Shirt or Body'); bad += 1; continue
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    J = lambda n: arm.matrix_world @ arm.data.bones['mixamorig:' + n].head_local
    SH = J('LeftArm'); SX = SH.x; HEAD = J('Head').z; s = HEAD / 1.449
    # ARM WEIGHT
    armg = {g.index for g in sh.vertex_groups if re.match(r'mixamorig:(Left|Right)(Arm|ForeArm|Hand)', g.name)}
    armw = sum(1 for v in sh.data.vertices if any(g.group in armg and g.weight > 0.01 for g in v.groups))
    # the shirt's open edge in the armhole and shoulder zone
    bm = bmesh.new(); bm.from_mesh(sh.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)      # the glTF export splits a vertex wherever the normal or the map changes: weld them, or every such seam reads as an open edge
    bm.verts.ensure_lookup_table()
    zone = lambda c: abs(c.x) > SX * 0.3 and c.z > SH.z - 0.20 * s
    spikes = 0; worst = 0.0
    for v in bm.verts:
        if not v.is_boundary or not zone(v.co): continue
        nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
        if len(nb) != 2: continue
        a = (nb[0].co - v.co); b = (nb[1].co - v.co)
        if a.length < 1e-6 or b.length < 1e-6: continue
        ang = math.degrees(a.angle(b))
        if ang < 60: spikes += 1       # the edge doubles back on itself: a tooth
        mid = (nb[0].co + nb[1].co) / 2; worst = max(worst, (v.co - mid).length * 1000)
    # SKIN HOLES: open edges of the body's skin in the shoulder and upper arm zone
    bb = bmesh.new(); bb.from_mesh(body.data)
    holes = 0
    for e in bb.edges:
        if e.is_boundary:
            c = (e.verts[0].co + e.verts[1].co) / 2
            if abs(c.x) > SX * 0.64 + 0.02 and SH.z - 0.04 * s < c.z < J('Neck').z + 0.02 and abs(c.x) < SX * 1.9: holes += 1
    # SHIRT OUT: shirt faces below the armpit outside the torso's side
    flaps = sum(1 for f in bm.faces if J('Hips').z + 0.12 < f.calc_center_median().z < SH.z - 0.10 * s and abs(f.calc_center_median().x) > SX * 0.80 + 0.03)
    ok = armw == 0 and spikes == 0 and holes == 0 and flaps == 0 and worst < 30
    bad += 0 if ok else 1
    print(f"{path.split('/')[-1]}: ARM WEIGHT {armw}  ARMHOLE SPIKES {spikes}  ARMHOLE ROUGH {worst:.1f} mm  SKIN HOLES {holes}  SHIRT OUT {flaps}  -> {'ok' if ok else 'FAIL'}")
sys.exit(1 if bad else 0)
