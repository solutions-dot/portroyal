# Make the shared writing hand (a right hand holding a pen in a tripod grip), in Blender (bpy as a Python module, no GUI).
#
#   node tools/bog-walk/unpack_model.mjs hl_worker                     # build/bog-walk/hl_worker.glb, a plain glb Blender can read
#   ~/venv/bin/python3 -I tools/hands/pen_hand_blender.py -- [key=value ...]
#
# It uses the same real hand as Bog Walk's torch hand (tools/bog-walk/hand_blender.py: the MakeHuman body "hl_worker", posed with real joint
# turns and dual quaternion skinning), and the same first part of that tool, read from it, so the two hands never drift apart:
#   1. The index finger, middle finger, ring and little finger are bent to a writing grip (fingers= gives the twelve angles).
#   2. The pen's line is found from the hand: it lies under the pad of the index finger's end joint, on the thumb side of the middle finger's end
#      joint, and back across the web between the thumb and the index finger.
#   3. The thumb is turned by a search so its pad presses on the pen from the other side, just behind the index finger's pad.
#   4. Any skin inside the pen is pressed out onto its surface (soft skin), so the pen never goes through the hand.
#   5. A long sleeve with a cuff is built round the forearm, the mesh is smoothed, the creases are darkened (ambient occlusion), and
#      engine/penhand-mesh.js is written.
#
# Pen space (what the game gets): the pen is the y axis, its nib at the origin, +y up the pen toward its back end, +x toward the back of the hand.
# Options: scale= the hand's size against the model's (0.78: a woman's hand, about 18 cm), rpen= the pen's radius where it is held (m),
#   nib= how far the nib is ahead of the index finger's pad along the pen (m), sub=, ao=, render=1 (previews in build/hands/), out=.
import sys, os, math, json, base64
SRC = 'tools/bog-walk/hand_blender.py'
pre = open(SRC).read(); pre = pre[:pre.index('# ---------- where the handle goes')]
exec(compile(pre, SRC, 'exec'))
SUB = int(num('sub', 0))          # ship it coarse: the game smooths it once (engine/hand-mesh.js), which keeps the file small      # the shared part: imports, ARGS and num(), the model, take(), slim, forward kinematics, skin(), the hand's frame, pose_finger()

SCALE = num('scale', 0.78)
RP0 = num('rpen', 0.0036); RPK = num('rpenK', 0.0067)   # the pen's radius (m) at the nib end of the grip, and how much it grows per metre up the pen (a tapered holder)
RP = RP0 / SCALE                      # the radius in the model's own size where the fingertips hold it
rpAt = lambda t: (RP0 + RPK * max(0.0, t * SCALE)) / SCALE   # the radius t (model size) up the pen from the fingertips' point
NIB = num('nib', 0.024) / SCALE
OUT = ARGS.get('out', 'engine/penhand-mesh.js')
report = {'gapsMm': {}}

# ---------- 1. the fingers ----------
FA = [float(q) for q in ARGS.get('fingers', '18,28,8,28,46,22,70,95,55,75,95,55').split(',')]
ANG = {fn: FA[i * 3:i * 3 + 3] for i, fn in enumerate(FINGERS)}
for fn in FINGERS: pose_finger(fn, ANG[fn])
def nelder_mead(fn, x0, step=0.3, iters=500):
    n = len(x0); pts = [np.array(x0, float)] + [np.array(x0, float) + np.eye(n)[i] * step for i in range(n)]
    vals = [fn(q) for q in pts]
    for it in range(iters):
        o = np.argsort(vals); pts = [pts[i] for i in o]; vals = [vals[i] for i in o]
        c = np.mean(pts[:-1], 0); r = c + (c - pts[-1]); fr = fn(r)
        if fr < vals[0]:
            e = c + 2 * (c - pts[-1]); fe = fn(e)
            if fe < fr: pts[-1], vals[-1] = e, fe
            else: pts[-1], vals[-1] = r, fr
        elif fr < vals[-2]: pts[-1], vals[-1] = r, fr
        else:
            ct = c + 0.5 * (pts[-1] - c); fc = fn(ct)
            if fc < vals[-1]: pts[-1], vals[-1] = ct, fc
            else:
                pts = [pts[0]] + [pts[0] + 0.5 * (q - pts[0]) for q in pts[1:]]; vals = [vals[0]] + [fn(q) for q in pts[1:]]
    i = int(np.argmin(vals)); return pts[i], vals[i]
M = mats()
def at(n, u, M_=None):                 # a point u of the way along bone n, posed
    M_ = M if M_ is None else M_; return (M_[BI[n]] @ np.r_[HEAD(n) + (TAIL(n) - HEAD(n)) * u, 1])[:3]
def surf(n, u, d):                     # the skin point of bone n at u of its length, in posed direction d from its axis
    P = skin(SK, ids(SK, {n}), M); c = at(n, u); a = at(n, 1) - at(n, 0); a /= np.linalg.norm(a)
    q = P - c; t = q @ a; q2 = q - np.outer(t, a); r = np.linalg.norm(q2, axis=1)
    near = np.abs(t) < np.linalg.norm(TAIL(n) - HEAD(n)) * 0.25
    s = (q2 @ d) / np.maximum(1e-9, r); w = near & (s > 0.85)
    rr = r[w].mean() if w.any() else r[near].mean()
    return c + d * rr
R3 = lambda n: M[BI[n]][:3, :3]
# 2. the pen's line
dI = R3('RightHandIndex3') @ p; dI /= np.linalg.norm(dI)                       # out of the index finger's pad
dM = R3('RightHandMiddle3') @ (k * 0.8 + p * 0.6); dM /= np.linalg.norm(dM)     # the thumb side of the middle finger, a little toward its pad
cI = surf('RightHandIndex3', num('padAt', 0.45), dI) + dI * RP
cM = surf('RightHandMiddle3', num('midAt', 0.55), dM) + dM * RP
A = cI                                                                          # the pen runs right under the index finger's pad
# it rests on top of the web between the thumb and the index finger: the skin's highest point (toward the back of the hand) over a spot between their joints
WEBT = num('webT', 0.45)
Q = HEAD('RightHandIndex1') * (1 - WEBT) + HEAD('RightHandThumb2') * WEBT
P0r = skin(SK, None, M); lat = P0r - Q; lat -= np.outer(lat @ p, p)
nearQ = np.linalg.norm(lat, axis=1) < num('webR', 0.008)
up = ((P0r[nearQ] - Q) @ (-p)).max()
W = Q + (-p) * (up + RP + num('web', 0.0005))
AX = W - A; AX /= np.linalg.norm(AX)                                            # up the pen, from the nib toward its back end
NIBP = A - AX * NIB
log('pen line in the hand frame (along the fingers, toward the index side, out of the palm): %s' % np.round([AX @ f, AX @ k, AX @ p], 3))

def radial(P, C_=A, A_=None):
    A_ = AX if A_ is None else A_; d = P - C_; d -= np.outer(d @ A_, A_); return np.linalg.norm(d, axis=1)
def rpen(P): return np.array([rpAt(t) for t in (P - A) @ AX])
def gap(P): return radial(P) - rpen(P)

# the middle finger: its end joint's thumb side rests on the pen from below (a search over its three joints, kept near the angles given)
miI = ids(SK, {'RightHandMiddle2', 'RightHandMiddle3'}); mi3 = ids(SK, {'RightHandMiddle3'})
M0 = np.array(ANG['Middle'] + [0.0], float)             # three bends and a turn toward the index finger (degrees; negative is toward it)
MLO, MHI = np.array([0, 0, 0, -22]), np.array([90, 105, 80, 6])
def mid_pose(x): SPREAD['Middle'] = x[3]; pose_finger('Middle', x[:3])
def mid_cost(x):
    x = np.clip(x, MLO, MHI); mid_pose(x); P = skin(SK, miI, mats()); d = gap(P)
    pen_ = np.sum(np.minimum(0, d + 0.0005) ** 2) * 4e7
    d3 = gap(P[np.isin(miI, mi3)]); touch = (d3.min() + 0.0003) ** 2 * 4e5
    return pen_ + touch + np.sum(((x - M0) / np.array([25, 25, 25, 12])) ** 2)
best_ = None
for s0 in (M0, M0 + [15, 15, 10, -10], M0 + [-10, 20, 10, -15], M0 + [20, -10, 0, -5]):
    xm, vm = nelder_mead(mid_cost, s0, 8, 300)
    if best_ is None or vm < best_[1]: best_ = (xm, vm)
xm, vm = best_; xm = np.clip(xm, MLO, MHI); mid_pose(xm); ANG['Middle'] = list(xm[:3])
log('middle finger closed onto the pen: %s (cost %.3f)' % (np.round(xm, 1), vm))

# ---------- 3. the thumb ----------
thI = ids(SK, {'RightHandThumb2', 'RightHandThumb3'}); th3 = ids(SK, {'RightHandThumb3'})
M = mats(); fiP = skin(SK, ids(SK, {'RightHandIndex2', 'RightHandIndex3', 'RightHandMiddle3'}), M)
WANT = -(dI + dM); WANT -= AX * (WANT @ AX); WANT /= np.linalg.norm(WANT)   # the thumb comes at the pen from the side away from the two fingers
def pose_thumb(x):
    n1, n2, n3 = 'RightHandThumb1', 'RightHandThumb2', 'RightHandThumb3'
    LOCAL[n1] = rotm(f, x[0], HEAD(n1)) @ rotm(p, x[1], HEAD(n1)) @ rotm(k, x[2], HEAD(n1))
    for n, a, b in ((n2, x[3], x[4]), (n3, x[5], 0)):
        bd = TAIL(n) - HEAD(n); bd /= np.linalg.norm(bd); lat = np.cross(bd, p); lat /= np.linalg.norm(lat)
        LOCAL[n] = rotm(lat, a, HEAD(n)) @ (rotm(bd, b, HEAD(n)) if b else np.eye(4))
TLIM = np.array([0.9, 0.9, 0.9, 0.8, 0.25, 0.7])
PRESS = 0.0006
def thumb_cost(x, verbose=False):
    x = np.clip(x, -TLIM, TLIM); pose_thumb(x); M_ = mats()
    P = skin(SK, thI, M_); d = gap(P)
    pen = np.sum(np.minimum(0, d + PRESS) ** 2) * 4e7                      # nothing far into the pen
    P3 = P[np.isin(thI, th3)]; d3 = gap(P3)
    touch = (d3.min() + PRESS * 0.5) ** 2 * 4e5                            # but the thumb's end joint rests on it
    j = int(np.argmin(d3)); t = (P3[j] - A) @ AX
    where = (t - num('thumbAt', 0.004)) ** 2 * 3e4                         # just behind the index finger's pad, along the pen
    m3 = P3[j] - A; m3 -= AX * (m3 @ AX); m3 /= np.linalg.norm(m3)
    side = (1 - m3 @ WANT) * 10
    dd = np.sqrt(((P[:, None, :] - fiP[None, ::2, :]) ** 2).sum(-1)).min(1)
    clash = np.sum(np.minimum(0, dd - 0.003) ** 2) * 2e7
    reg = x[0] ** 2 * 0.5 + x[1] ** 2 * 0.5 + x[2] ** 2 * 0.5 + x[3] ** 2 * 1.0 + x[4] ** 2 * 60.0 + x[5] ** 2 * 2.0
    cost = pen + touch + where + side + clash + reg
    if verbose: log('thumb cost', {k_: round(float(v_), 3) for k_, v_ in dict(pen=pen, touch=touch, where=where, side=side, clash=clash, reg=reg).items()}, 'at %.1f mm' % (t * SCALE * 1000))
    return cost
best = None
for s0 in ([0, 0, 0, 0, 0, 0], [0.5, 0, 0, 0.3, 0, 0.3], [-0.5, 0, 0, 0.3, 0, 0.3], [0, 0.5, 0, 0.2, 0, 0.2], [0, -0.5, 0, 0.2, 0, 0.2], [0, 0, 0.5, 0.2, 0, 0.2], [0, 0, -0.5, 0.2, 0, 0.2]):
    x, v = nelder_mead(thumb_cost, s0, 0.35, 260)
    if best is None or v < best[1]: best = (x, v)
x, v = nelder_mead(thumb_cost, best[0], 0.08, 300)
x = np.clip(x, -TLIM, TLIM); thumb_cost(x, True); report['thumb'] = [round(float(q) / DEG, 1) for q in x]
log('thumb angles', report['thumb'])

# ---------- 4. soft skin: nothing inside the pen ----------
M = mats(); Pall = skin(SK, None, M)
nbr = [[] for _ in SK['co']]
for e in SK['bm'].edges: a_, b_ = e.verts[0].index, e.verts[1].index; nbr[a_].append(b_); nbr[b_].append(a_)
def press_out(P):
    r = radial(P); d = P - A; d -= np.outer(d @ AX, AX); u = d / np.maximum(1e-9, np.linalg.norm(d, axis=1, keepdims=True))
    t = (P - NIBP) @ AX; on = (t > -0.004) & (t < 0.2 / SCALE)               # only along the pen's length
    return u * (np.maximum(0, (rpen(P) - PRESS) - r) * on)[:, None]
for it in range(8):
    D = press_out(Pall)
    if not D.any(): break
    for _ in range(4):
        D2 = np.array([D[n_].mean(0) if n_ else D[i] for i, n_ in enumerate(nbr)]); big = np.linalg.norm(D, axis=1) >= np.linalg.norm(D2, axis=1); D = np.where(big[:, None], D, D2 * 0.8)
    Pall = Pall + D
log('soft skin: the most the pen still goes into the skin is %.2f mm' % max(0, -gap(Pall).min() * SCALE * 1000))

# ---------- pen space ----------
yv = AX; xv = -p - yv * ((-p) @ yv); xv /= np.linalg.norm(xv); zv = np.cross(xv, yv)
G = lambda P: np.c_[(P - NIBP) @ xv, (P - NIBP) @ yv, (P - NIBP) @ zv] * SCALE
fore = HEAD('RightForeArm') - HEAD('RightHand'); fore /= np.linalg.norm(fore)
report['forearm'] = [round(float(v_), 3) for v_ in (fore @ xv, fore @ yv, fore @ zv)]
log('forearm direction in pen space', report['forearm'])

# ---------- 5. one mesh: skin and a long sleeve, every face labelled with its part ----------
PARTS = ['palm', 'finger', 'finger', 'finger', 'finger', 'thumb', 'thenar', 'wrist', 'sleeve', 'fingernail', 'fingernail', 'fingernail', 'fingernail', 'thumbnail', 'cuff']
def part_of(d):
    if d == 'RightHand': return 0
    if d == 'RightForeArm': return 7
    for i, fn in enumerate(FINGERS):
        if d.startswith('RightHand' + fn): return 1 + i
    return 6 if d == 'RightHandThumb1' else 5
EL = HEAD('RightForeArm'); WR = HEAD('RightHand')
tfore = lambda P: (P - EL) @ (WR - EL) / np.dot(WR - EL, WR - EL)
FCUT = num('forecut', 0.8)        # a long sleeve: only the wrist end of the forearm shows
out = bmesh.new(); play = out.faces.layers.int.new('part')
vS = [out.verts.new(q) for q in G(Pall)]
for fc in SK['bm'].faces:
    if min(tfore(np.array(v.co)) for v in fc.verts) <= FCUT: continue
    nf = out.faces.new([vS[v.index] for v in fc.verts]); doms = [SK['dom'][v.index] for v in fc.verts]; nf[play] = part_of(max(set(doms), key=doms.count))
AXF = (WR - EL) / np.linalg.norm(WR - EL); uF = np.cross(AXF, [0, 0, 1.0]); uF /= np.linalg.norm(uF); vF = np.cross(AXF, uF)
ST = SK['co']; tS = tfore(ST); domF = np.array([d == 'RightForeArm' for d in SK['dom']])
def forearm_r(t):
    sel = domF & (np.abs(tS - t) < 0.04)
    if not sel.any(): sel = domF & (np.abs(tS - tS[domF].max()) < 0.06)
    d = ST[sel] - EL - np.outer((ST[sel] - EL) @ AXF, AXF); return float(np.median(np.linalg.norm(d, axis=1)))
RINGS = [(-0.7, 1.5, 8), (-0.3, 1.44, 8), (0.12, 1.36, 8), (0.35, 1.36, 8), (0.55, 1.34, 8), (0.72, 1.3, 8), (0.84, 1.26, 8), (0.86, 1.26, 14), (0.9, 1.3, 14), (0.93, 1.27, 14), (0.945, 1.14, 14), (0.95, 1.03, 14)]
NS = 22; rows = []
for t_, m_, lab_ in RINGS:
    r_ = forearm_r(min(t_, 0.9)) * m_; ctr = EL + (WR - EL) * t_
    pts = np.array([ctr + (uF * math.cos(2 * math.pi * j / NS) + vF * math.sin(2 * math.pi * j / NS)) * r_ for j in range(NS)])
    rows.append(([out.verts.new(q) for q in G(pts)], lab_))
cuffF = []
for (ra, la), (rb, lb) in zip(rows[:-1], rows[1:]):
    for j in range(NS):
        fc = out.faces.new([ra[j], ra[(j + 1) % NS], rb[(j + 1) % NS], rb[j]]); fc[play] = lb if lb == 14 else 8; cuffF.append(fc)
out.normal_update(); cen = np.mean([np.array(v.co) for v in rows[1][0]], axis=0)
if np.mean([np.array(fc.normal) @ (np.array(fc.calc_center_median()) - cen) for fc in cuffF[:NS]]) < 0:
    for fc in cuffF: fc.normal_flip()
# the nails: faces on the back of each end joint, toward its tip
out.verts.index_update(); out.faces.ensure_lookup_table(); out.normal_update()
for i, fn in enumerate(FINGERS + ['Thumb']):
    n = 'RightHand%s3' % fn; h, t = G(np.array([at(n, 0)]))[0], G(np.array([at(n, 1)]))[0]; bd = (t - h) / np.linalg.norm(t - h)
    back = M[BI[n]][:3, :3] @ (-p); back = np.array([back @ xv, back @ yv, back @ zv]); back -= bd * (back @ bd); back /= np.linalg.norm(back)
    lab = 5 if fn == 'Thumb' else 1 + i
    cand = [fc for fc in out.faces if fc[play] == lab]
    tipd = max(((np.array(v.co) - h) @ bd for fc in cand for v in fc.verts))
    for fc in cand:
        c = np.array(fc.calc_center_median()); tq = (c - h) @ bd
        if tq < tipd * 0.4 or tq > tipd * 0.97: continue
        rv = (c - h) - bd * tq; up = rv @ back
        if up > 0 and np.array(fc.normal) @ back > 0.7 and up > np.linalg.norm(rv) * 0.75: fc[play] = 13 if fn == 'Thumb' else 9 + i
bmesh.ops.delete(out, geom=[v for v in out.verts if not v.link_faces], context='VERTS')
for fc in out.faces: fc.material_index = fc[play]
bmesh.ops.dissolve_limit(out, angle_limit=num('dissolve', 0.06), use_dissolve_boundaries=False, verts=out.verts[:], edges=out.edges[:], delimit={'MATERIAL'})
bmesh.ops.triangulate(out, faces=out.faces[:], quad_method='BEAUTY', ngon_method='BEAUTY')
bmesh.ops.join_triangles(out, faces=out.faces[:], angle_face_threshold=math.pi, angle_shape_threshold=math.pi, cmp_seam=False, cmp_sharp=False, cmp_uvs=False, cmp_vcols=False, cmp_materials=False)
me = bpy.data.meshes.new('hand'); out.to_mesh(me)
for poly in me.polygons: poly.use_smooth = True
ob = bpy.data.objects.new('hand', me); bpy.context.scene.collection.objects.link(ob)
for o in list(bpy.data.objects):
    if o is not ob: o.hide_render = True
if SUB:
    md = ob.modifiers.new('sub', 'SUBSURF'); md.levels = md.render_levels = SUB; md.uv_smooth = 'NONE'; md.boundary_smooth = 'PRESERVE_CORNERS'
    dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    ob.modifiers.clear(); ob.data = me2; me = me2
    for poly in me.polygons: poly.use_smooth = True
# the subdivision can pull a vertex a little back into the pen: press again, on the final mesh
V = np.array([v.co[:] for v in me.vertices]); RPr = RP * SCALE
d = V.copy(); d[:, 1] = 0; r = np.linalg.norm(d, axis=1); on = (V[:, 1] > -0.002) & (V[:, 1] < 0.2)
RY_ = RP0 + RPK * np.maximum(0, V[:, 1] - NIB * SCALE) - PRESS * SCALE * 0.5
fix = on & (r < RY_)
V[fix, 0] *= RY_[fix] / np.maximum(1e-9, r[fix]); V[fix, 2] *= RY_[fix] / np.maximum(1e-9, r[fix])
for i_, v_ in enumerate(me.vertices): v_.co = V[i_]
log('pressed %d vertices back onto the pen after smoothing' % int(fix.sum()))
bpy.ops.mesh.primitive_cylinder_add(radius=RPr, depth=0.16, vertices=24, location=(0, 0.08, 0))
pencil = bpy.context.active_object; pencil.rotation_euler = (math.pi / 2, 0, 0)
ao = np.ones(len(me.vertices))
if num('ao', 1):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(num('aoSamples', 96))
    sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = num('aoDist', 0.02)
    me.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = me.color_attributes['bake']
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    mat = bpy.data.materials.new('bake'); me.materials.append(mat)
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    ao = np.array([c.color[0] for c in me.color_attributes['bake'].data])
    log('ambient occlusion: min %.2f mean %.2f' % (ao.min(), ao.mean()))

# ---------- write the module ----------
me.calc_loop_triangles()
V = np.array([v.co[:] for v in me.vertices]); pa = np.zeros(len(me.polygons), dtype=np.int32)
me.attributes['part'].data.foreach_get('value', pa)
tris = np.array([t.vertices[:] for t in me.loop_triangles]); tpart = pa[[t.polygon_index for t in me.loop_triangles]]
o_ = np.argsort(tpart, kind='stable'); tris = tris[o_]; tpart = tpart[o_]
ranges = []
for lab in range(len(PARTS)):
    w = np.nonzero(tpart == lab)[0]
    if len(w): ranges.append([PARTS[lab], int(w[0]), int(len(w))])
S = np.abs(V).max() / 32767
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
rad = np.hypot(V[:, 0], V[:, 2]) - RPr; along = (V[:, 1] > 0) & (V[:, 1] < 0.16)
for lab in range(len(PARTS)):
    vi = np.unique(tris[tpart == lab]); vi = vi[along[vi]]
    if len(vi): report['gapsMm'][PARTS[lab]] = round(float(rad[vi].min()) * 1000, 2)
report.update(penRadius=round(RPr, 4), scale=SCALE, fingers=FA, verts=int(len(V)), tris=int(len(tris)),
              box=[[round(float(q), 4) for q in V.min(0)], [round(float(q), 4) for q in V.max(0)]])
data = {'info': report, 'smooth': int(num('smooth', 0 if SUB else 1)), 'pen': [round(RP0, 5), round(RPK, 5), round(NIB * SCALE, 4)], 'scale': S, 'n': int(len(V)), 'pos': b64(np.round(V / S).astype('<i2')), 'ao': b64(np.round(np.clip(ao, 0, 1) * 255).astype('u1')),
        'idx': b64(tris.astype('<u2').ravel()), 'parts': ranges}
os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
with open(OUT, 'w') as fh:
    fh.write('/* Made by tools/hands/pen_hand_blender.py from the shared character model "hl_worker". Do not edit by hand: run the tool again (docs/ENGINE.md, "The writing hand").\n'
             '   A right hand holding a pen of radius %g m in a writing grip, with a long sleeve, in pen space (the pen is the y axis, its nib at the origin,\n'
             '   +y up the pen, +x toward the back of the hand). Positions are 16-bit numbers times "scale"; "ao" is how much light reaches each vertex\n'
             '   (0 to 255); "parts" lists [name, first triangle, triangle count]. */\n' % round(RPr, 4))
    fh.write('export const PENHAND = ' + json.dumps(data, separators=(',', ':')) + ';\n')
log(json.dumps(report)); log('wrote', OUT, os.path.getsize(OUT), 'bytes')

# ---------- previews (render=1) ----------
if num('render', 0):
    os.makedirs('build/hands', exist_ok=True)
    pencil.hide_render = False
    for o in (ob, pencil): o.rotation_euler = (math.pi / 2 + o.rotation_euler[0], 0, 0)
    pencil.location = (0, 0, 0.08)
    zup = lambda q: (q[0], -q[2], q[1])
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.resolution_x = 520; sc.render.resolution_y = 520
    sc.world = sc.world or bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[1].default_value = 1.2
    skinM = bpy.data.materials.new('skin'); skinM.use_nodes = True; nt = skinM.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = 0.55
    ca = nt.nodes.new('ShaderNodeAttribute'); ca.attribute_name = 'bake'; mul = nt.nodes.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = (0.55, 0.3, 0.18); nt.links.new(ca.outputs['Color'], mul.inputs[0]); nt.links.new(mul.outputs[0], bs.inputs['Base Color'])
    ob.data.materials.clear(); ob.data.materials.append(skinM)
    penM = bpy.data.materials.new('pen'); penM.use_nodes = True; penM.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.08, 0.06, 0.05, 1); pencil.data.materials.append(penM)
    L = bpy.data.lights.new('l', 'SUN'); L.energy = 3; lo_ = bpy.data.objects.new('l', L); sc.collection.objects.link(lo_); lo_.rotation_euler = (0.6, 0.3, 0.8)
    cam = bpy.data.cameras.new('c'); cam.lens = 50; co_ = bpy.data.objects.new('c', cam); sc.collection.objects.link(co_); sc.camera = co_
    tgt = Vector(zup((0, 0.05, 0)))
    views = [('a%d' % j, (0.33 * math.cos(j * math.pi / 4), 0.14, 0.33 * math.sin(j * math.pi / 4))) for j in range(8)]
    for name, pos in views:
        pos = Vector(zup(pos)) + Vector((0, 0, 0)); co_.location = pos; d = tgt - pos; co_.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.abspath('build/hands/pen_%s.png' % name); bpy.ops.render.render(write_still=True)
    log('rendered previews')
