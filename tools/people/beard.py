"""Beards for every game (moved here from tools/selassie/imperial_face.py, 15 December 2026, so any game can use them; the owner: "i like the
beard on selassie.. i would like to give it to a few random characters in our games"). A recipe asks for one with a top-level "beard":
  {"style": "full"}   the Emperor's shape: round the mouth, the chin and the whole jaw, under the jaw, rising as a sideburn to meet the hair
                      in front of the ear; extra keys: "grey" (0 to 1, grey at the chin, as an older man's), "color" [r, g, b] (else the hair's)
  {"len", "thick", "under"}   (no style) the shorter Rastafari beard of The Emperor's Arrival, in metres
The shared builder (tools/garvey/era.py) runs this for a "full" beard in any game; The Emperor's Arrival runs it from its own finish step.

Compact upper-lip moustache and close grey beard, fitted to facial landmarks.
The exposed lips separate the moustache from the beard. The beard follows the
chin surface instead of lifting into a crescent over the cheeks.

Haile Selassie (kind 'emperor', November 2026 review): in the 1960s photographs his
beard is a short, full beard over the jaw and the lower cheeks, joined to the
moustache at the corners of the mouth, grey with darker hair at the sides. It is
taken from the face's own surface, so it cannot float. Under the chin it stops in
front of the throat, so the tunic collar never has beard inside it (the cloth
check reported "Beard shows through Collar" up to 30 mm).
"""
from mathutils import noise
kind=P.get('kit')
BEARD=P.get('beard') or {}
FULL=kind=='emperor' or BEARD.get('style')=='full'      # the Emperor's shape
hy=J('Head').y
BEARD_UNDER=.05   # metres behind the chin tip that the beard may reach under the chin
lip_group=GI['lips']
lips=[v.co for v in h.data.vertices if any(g.group==lip_group and g.weight>0 for g in v.groups)]
lower_lip=min(v.z for v in lips)
lip_width=max(abs(v.x) for v in lips)
COL['Moustache']=srgb([54,51,48] if kind=='emperor' else BEARD.get('color') or P['colors']['Hair']);COL['Beard']=srgb([66,62,58] if kind=='emperor' else BEARD.get('color') or P['colors']['Hair'])      # the Emperor in April 1966 (the owner's photographs): a dark beard, greying at the chin, not a pale grey one
moustache=bpy.data.objects.get('Moustache')
if moustache and (kind=='emperor' or BEARD.get('color')):      # only when it is not the hair's own colour: repainted flat, a grey moustache lost its feathered edge and read as a block
    moustache.data.materials[0]=colmat('Moustache')
    # Recolour the existing feathered upper-lip geometry without stacking layers.
    colours=moustache.data.color_attributes.get('Col')
    if colours:
        for c in colours.data:
            c.color=(*COL['Moustache'],1)
# Take the beard surface from the actual face. Every vertex stays attached to
# the jaw; there are no fallback points or free tips projecting off the cheek.
bm=bmesh.new();bm.from_mesh(h.data)
_dl=bm.verts.layers.deform.active; _ear=GI.get('ears')
remove=[]
for f in bm.faces:
    c=f.calc_center_median()
    if _dl is not None and _ear is not None and any(v[_dl].get(_ear,0)>.05 for v in f.verts):remove.append(f);continue      # never over the ear: the beard runs up to it and stops in front of it
    if not (HEAD-.045<c.z<lower_lip+.085 and abs(c.x)<.090 and c.y<hy-(.012 if FULL else .040)):remove.append(f)      # the Emperor's beard runs back to the ear and up into his sideburns
bmesh.ops.delete(bm,geom=remove,context='FACES')
bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=2,use_grid_fill=True)
remove=[]
front=min(v.co.y for v in bm.verts)   # the tip of the chin (the face looks along -y)
for f in bm.faces:
    c=f.calc_center_median()
    if FULL:
        # Up the cheeks to just under the cheekbone at the sides, down to the lower lip in the middle,
        # joining the moustache at the mouth corners; under the chin only the front half, clear of the throat.
        top=lower_lip-.004+.042*sstep(lip_width*.55,lip_width*1.5,abs(c.x))      # full round the mouth and chin and along the jaw; it does not climb to the cheekbones (at 62 mm it read as a mask)
        top+=.066*sstep(hy-.075,hy-.024,c.y)      # in front of the ear it rises into the sideburn and meets the hair, as in the 1963 profile beside Kennedy (15 December 2026: it stopped short on a straight line)
        under=c.z<lower_lip-.032 and c.y>front+BEARD_UNDER
        if c.z>top or c.z<HEAD-.030 or abs(c.x)>.088 or under:remove.append(f)      # down round the jaw (it ended on a flat cut under the jaw, a slab from the side)
    else:
        # The Rastafari men (16 November 2026, after the owner's note): the beard follows the jaw and the chin and stops in front of the throat.
        # It reached 35 mm down the neck and 78 mm out, and read as a black bib with a ragged edge.
        top=lower_lip-.006+.040*sstep(lip_width*.6,lip_width*1.55,abs(c.x))
        under=c.z<lower_lip-.030 and c.y>front+BEARD.get('under',.060)      # it goes a little way under the chin (owner, 16 November 2026), and stops before the throat
        if c.z>top or c.z<HEAD-.030 or abs(c.x)>.072 or under:remove.append(f)
bmesh.ops.delete(bm,geom=remove,context='FACES')
bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
bm.normal_update()
smooth_edge(bm,iters=24)      # a clean outline: cut face by face, the edge ran in steps
_r1={v for v in bm.verts if not v.is_boundary and any(e.other_vert(v).is_boundary for e in v.link_edges)};_r2={v for v in bm.verts if not v.is_boundary and v not in _r1 and any(e.other_vert(v) in _r1 for e in v.link_edges)}
_r3={v for v in bm.verts if not v.is_boundary and v not in _r1 and v not in _r2 and any(e.other_vert(v) in _r2 for e in v.link_edges)}
_r4={v for v in bm.verts if not v.is_boundary and v not in _r1 and v not in _r2 and v not in _r3 and any(e.other_vert(v) in _r3 for e in v.link_edges)}
EDGE={v.index:(0. if v.is_boundary else .12 if v in _r1 else .32 if v in _r2 else .58 if v in _r3 else .82 if v in _r4 else 1.) for v in bm.verts}      # 0 on the outline, 1 well inside: thickness and colour feather into the skin over four rows (owner, 15 December 2026: "where the beards meet the face need to be smoothed out")
_thin=lambda e: .40+.60*min(1.,e/.58)      # thickness: a beard narrow enough to be all edge rows must still stand clear of the skin (laid flatter, the skin showed through it in speckles)
for v in bm.verts:
    # a short full beard: a little thicker over the chin than on the cheeks
    if FULL:
        chin=sstep(lip_width*1.6,lip_width*.25,abs(v.co.x))*sstep(lower_lip-.010,lower_lip-.045,v.co.z)      # 1 on the chin, 0 on the cheeks
        v.co+=v.normal*(.0034+.0030*sstep(lip_width*1.3,lip_width*.2,abs(v.co.x))+.0030*chin)*_thin(EDGE[v.index])+Vector((0,-.20,-1))*.009*chin*EDGE[v.index]      # the outline lies on the skin; over the chin it is fuller and rounds a little below it
    else:
        chin=sstep(lip_width*1.7,lip_width*.3,abs(v.co.x))*sstep(lower_lip-.012,lower_lip-.045,v.co.z)      # 1 on the chin, 0 on the cheeks
        v.co+=v.normal*(BEARD.get('thick',.004)*_thin(EDGE[v.index])*(1+.8*chin))+Vector((0,-.12,-1))*BEARD.get('len',.012)*chin*EDGE[v.index]      # fuller and longer at the chin (recipe key "beard": len, thick, under, in metres)
# A copied skin surface still carries deform weights. Clear them before
# binding the hair to Head, so no hidden helper group can move the beard.
dl=bm.verts.layers.deform.active
if dl:
    for v in bm.verts:v[dl].clear()
for _ in range(2):bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if not v.is_boundary],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)      # one soft mass, no ridges
beard=rigid('Beard',bm,'Beard','Head');paint(beard)
_fa=beard.data.attributes.get('_FACE')      # the beard is cut from the face's skin and carried its face mark: only the skin itself is the face (tools/people/pack.mjs)
if _fa:beard.data.attributes.remove(_fa)
# Fine salt-and-pepper variation stays in vertex colours, with no image texture.
colours=beard.data.color_attributes.get('Col')
for f in beard.data.polygons:
    for li in f.loop_indices:
        v=beard.data.vertices[beard.data.loops[li].vertex_index].co
        grain=.92+.12*noise.noise(v*260)
        c=COL['Beard']*grain
        if FULL and (kind=='emperor' or BEARD.get('grey')):c=c.lerp(srgb([128,123,116]),(.55 if kind=='emperor' else BEARD.get('grey'))*sstep(lip_width*1.2,lip_width*.3,abs(v.x))*sstep(lower_lip-.006,lower_lip-.030,v.z))*(1-.35*sstep(lip_width*.9,lip_width*1.6,abs(v.x)))   # grey at the chin, darker at the sides and in the sideburns (1963 and 1967 photographs)
        c=(COL['Skin']*1.15).lerp(c,(.30+.70*EDGE.get(beard.data.loops[li].vertex_index,1.)) if FULL else (.30+.70*EDGE.get(beard.data.loops[li].vertex_index,1.)))      # the Emperor's outline fades right out into the skin over four rows (owner, 21 November 2026: a hard line on the cheek)   # the outline feathers into the skin (drawn 1.55 times lighter in the game)
        colours.data[li].color=(*c,1)
print('FITTED FACIAL HAIR',round(lower_lip,4),round(lip_width,4),'beard below mouth, moustache separate')
