# tools/people/facefield.py: the face field of a body (docs/TALKING_FACES.md). Run by tools/garvey/era.py (exec, like outfit.py) at the moment the
# body's own shape is final and before any cloth is cut: `h` is MakeHuman's mesh with every modelling target applied, `P` the recipe.
# It changes nothing on the body. It writes <NPC_OUT>/<name>.face.json: where every point of the bare head is, and how far each one moves for each
# of MakeHuman's expression units ("mouth-open", "eye-left-closure" ...), blended by the body's own african / caucasian / asian weights as MakeHuman
# does. tools/people/face.mjs reads it and puts the standard face shapes (tools/people/face-shapes.json) on the packed body, so a body's
# face can be given its shapes, or new shapes, without building the body again and without moving one point of it at rest.
# FACE_ONLY=1 in the environment stops era.py here: the field alone, in a few seconds (tools/people/face-all.mjs, for bodies already in a game).
import gzip as _gz
import bl_ext.user_default.mpfb as _MP
from bl_ext.user_default.mpfb.entities.objectproperties import GeneralObjectProperties as _GP
def _facefield():
    sf=_GP.get_value('scale_factor',entity_reference=h) or 0.1
    up=P.get('upscale') or 1.0
    udir=os.path.join(os.path.dirname(_MP.__file__),'data','targets','expression','units')
    eth=[(e,max(0.0,float(P['body'].get(e,0.0)))) for e in ('african','caucasian','asian')]; tot=sum(w for _,w in eth)
    if tot<=0: eth=[('african',1/3),('caucasian',1/3),('asian',1/3)]; tot=1.0
    me=h.data; me.update()
    gname={g.index:g.name for g in h.vertex_groups}
    KIND={'body':0,'helper-upper-teeth':1,'helper-lower-teeth':2,'helper-tongue':3,'helper-l-eye':4,'helper-r-eye':5,'helper-l-eyelashes-1':6,'helper-l-eyelashes-2':7,'helper-r-eyelashes-1':8,'helper-r-eyelashes-2':9}
    kind={}; lips=set(); neck=[]
    for v in me.vertices:
        for g in v.groups:
            n=gname.get(g.group)
            if n in KIND and (n!='body' or v.index not in kind): kind[v.index]=KIND[n]      # a helper's own group wins over "body"
            if n=='lips': lips.add(v.index)
            if n=='joint-neck': neck.append(v.co.z)
    zn=(sum(neck)/len(neck) if neck else max(v.co.z for v in me.vertices)*0.86)-0.09*up      # everything from a little under the neck joint up: the head, the jaw, the top of the neck
    keep=[v.index for v in me.vertices if v.index in kind and v.co.z>zn]
    num={i:k for k,i in enumerate(keep)}
    G=lambda c:[round(c[0],6),round(c[2],6),round(-c[1],6)]      # Blender (x, y, z) to the game's (x, up, -y)
    out={'name':P['name'],'upscale':up,'scale':sf,'gender':float(P['body'].get('gender',1.0)),'beard':bool(P.get('garments',{}).get('beard') or P.get('garments',{}).get('moustache')),'age':float(P['body'].get('age',0.5)),'ancestry':{e:round(w/tot,4) for e,w in eth},
         'pos':[G(me.vertices[i].co) for i in keep],'nor':[G(me.vertices[i].normal) for i in keep],'kind':[kind[i] for i in keep],
         'lips':[num[i] for i in keep if i in lips],'tris':[],'units':{}}
    for p in me.polygons:      # the faces that lie wholly in the head (fan triangles), for finding the nearest piece of skin to a point
        vs=[num.get(i) for i in p.vertices]
        if None in vs: continue
        for k in range(1,len(vs)-1): out['tris'].append([vs[0],vs[k],vs[k+1]])
    for fn in sorted(os.listdir(os.path.join(udir,'african'))):
        if not fn.endswith('.target.gz'): continue
        unit=fn[:-len('.target.gz')]; acc={}
        for e,w in eth:
            if w<=0: continue
            for line in _gz.open(os.path.join(udir,e,fn),'rt'):
                t=line.split()
                if len(t)<4 or t[0].startswith('#'): continue
                i=num.get(int(t[0]))
                if i is None: continue
                k=w/tot*sf*up; a=acc.setdefault(i,[0.0,0.0,0.0])
                a[0]+=float(t[1])*k; a[1]+=float(t[2])*k; a[2]+=float(t[3])*k      # a target is written x, up, forward: the game's own axes
        out['units'][unit]=[[i,round(d[0],6),round(d[1],6),round(d[2],6)] for i,d in sorted(acc.items()) if abs(d[0])+abs(d[1])+abs(d[2])>2e-6]
    fp=OUT+P['name']+'.face.json'; os.makedirs(os.path.dirname(os.path.abspath(fp)),exist_ok=True)
    with open(fp,'w') as f: json.dump(out,f,separators=(',',':'))
    print('FACEFIELD',P['name'],len(keep),'points',len(out['units']),'units ->',fp)
_facefield()
