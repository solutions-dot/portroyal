import {profileChild} from './child-profiles.js';
import { MathUtils, BufferGeometry, Color, Matrix4, Vector3 } from 'three';

// Shirt, shorts/skirt, trim. Each column also has a different cut or pattern.
const palettes = [
  [0xf1c358,0x284965,0xfff1cd],
  [0x23787b,0x764032,0xfde4a9],
  [0xf8e7ce,0x335f67,0xbd4336],
  [0xb84039,0x443b58,0xffdd86]
].map(row=>row.map(hex=>new Color(hex)));
const variants = new WeakMap();
const point = new Vector3();

export function dressChild(root, model, identity, colors = null) {   /* colors: { shirt, legs } (hex): the child's own clothes, in the style's cut and pattern (Selassie gives each extra its own; 15 December 2026: two styles wore one fixed palette, so every child in them was dressed alike) */
  if (!/^sel_(boy|girl)66(_[bc])?_(crowd|phone|focus)$/.test(model) || root.userData.childLook != null) return;
  let key=0;
  for (const ch of String(identity)) key=(Math.imul(key,31)+ch.charCodeAt(0))|0;
  profileChild(root,model,key);
  const style=key&3;
  root.userData.childLook=style;
  root.updateMatrixWorld(true);
  const head=root.getObjectByName('mixamorigHead');
  if (!head) return;
  const centre=head.getWorldPosition(new Vector3());
  const girl=model.startsWith('sel_girl');
  root.traverse(o=>{
    if (!o.isSkinnedMesh) return;
    const src=o.geometry, trim=o.name==='PeriodTrim', face=/^Face_[12]$/.test(o.name);
    const {position:p,color:c,_tint:mask,skinIndex:j}=src.attributes;
    if (!c || !(trim || face || (mask && /^base(_\d+)?$/.test(o.name)))) return;
    let cache=variants.get(src);
    if (!cache) variants.set(src,cache={});
    const ck=colors ? style+'|'+colors.shirt+'|'+colors.legs : style;
    if (cache[ck]) { o.geometry=cache[ck]; return; }
    // Share indices, normals, joint weights and expression targets across outfits.
    const g=new BufferGeometry();
    g.attributes={...src.attributes}; g.index=src.index; g.userData={...src.userData};
    g.groups=src.groups.slice(); g.morphAttributes=src.morphAttributes;
    g.morphTargetsRelative=src.morphTargetsRelative;
    const color=g.attributes.color=c.clone();
    const position=g.attributes.position=p.clone();
    const sk=o.skeleton, world=new Matrix4().multiplyMatrices(sk.bones[0].matrixWorld,sk.boneInverses[0]);
    const local=world.clone().invert(), headIndex=sk.bones.indexOf(head);
    const [ps,pl,accent]=palettes[style], cloth=new Color();
    const shirt=colors&&colors.shirt!=null ? new Color(colors.shirt) : ps, lower=colors&&colors.legs!=null ? new Color(colors.legs) : pl;
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(world).sub(centre);
      const {x,y,z}=point;
      const region=mask?.getX(i)||0;
      if (trim) {
        if(j.getX(i)!==headIndex) continue;
        const dark=Math.max(c.getX(i),c.getY(i),c.getZ(i))<.035;
        if(!dark) color.setXYZ(i,accent.r,accent.g,accent.b);
        // Adjust hair volume and move the ribbons with the puffs.
        if(girl) {
          point.x*=[1,1.08,.94,1.03][style];
          const outer=Math.min(1,Math.abs(x)/.08);
          point.y+=outer*[0,-.038,.012,-.015][style];
          if (style===3) point.y-=outer*.26*(point.y-.17);
        } else if(dark && !model.includes('boy66_b_')) {
          point.y+=Math.max(0,y-.15)*[0,.29,-.18,.12][style];
        }
      } else if (region>.25) {
        const top=region>.75, height=y/centre.y;
        // Broad fabric gradients survive decimation on mobile.
        const sleeve=MathUtils.smoothstep(Math.abs(x)/centre.y,.083,.145);
        cloth.copy(top ? shirt : lower);
        if (style===1 && top) cloth.lerp(accent,.68*MathUtils.smoothstep(-height,.13,.31));
        if (style===2 && top) cloth.lerp(accent,sleeve);
        const light=.78+.22*Math.min(1,c.getX(i)+c.getY(i)+c.getZ(i));
        color.setXYZ(i,cloth.r*light,cloth.g*light,cloth.b*light);
        continue;
      } else if(y>-.025 && y<.10 && z>.025) {
        // A common lower-face taper across the skin and mouth patches.
        const t=Math.sin(Math.PI*(y+.025)/.125)**2*Math.min(1,(z-.025)/.05);
        point.x*=1+t*[.09,-.09,.045,-.045][style];
      } else continue;
      point.add(centre).applyMatrix4(local);
      position.setXYZ(i,point.x,point.y,point.z);
    }
    o.geometry=cache[ck]=g;
  });
}

// Joined crowd meshes retain the original cloth dyes and their baked shading.
// Match only those dye ratios, never neutral highlights or dark hair.
const crowdDyes={
  xa_boy:[null,[165,143,99]], xa_girl:[[169,150,110],[165,143,99]],
  hs_boy:[[187,180,164],[194,187,170]],
  wr_kboy48:[[169,159,132],[19,21,14]], wr_kgirl48:[[181,136,42],[85,13,11]],
  wr_bboy62:[[121,141,166],[10,12,17]], wr_girl18:[[196,129,9],[13,17,42]]
};
const earth=[
  [0xead4a4,0x995538,0x723827],[0xc68a52,0x765039,0xf5dbac],
  [0xe8c58d,0xb57b45,0x853629],[0xad563b,0xe3c895,0xffdc92]
].map(row=>row.map(hex=>new Color(hex)));
const garments={Shirt:0,Skirt:1,Breeches:1,Ribbon:2,Pocket:2,Placket:2,Collar:2};
const wardrobe=new WeakMap();
// Vote by connected panel so shadows, creases and seam vertices stay together.
const panels=new WeakMap();
function clothPanels(geo,dyes){
  if(panels.has(geo))return panels.get(geo);
  const c=geo.attributes.color, a=geo.index.array;
  const parent=Int32Array.from({length:c.count},(_,i)=>i);
  function find(i){
    while(parent[i]!==i)i=parent[i]=parent[parent[i]];
    return i;
  }
  for(let i=0;i<a.length;i+=3){
    const root=find(a[i]);
    parent[find(a[i+1])]=root;
    parent[find(a[i+2])]=root;
  }
  const sums=[];
  for(let i=0;i<c.count;i++){
    const v=sums[find(i)]??=[0,0,0,0];
    v[0]+=c.getX(i)*255; v[1]+=c.getY(i)*255; v[2]+=c.getZ(i)*255; v[3]++;
  }
  const slots=sums.map(([r,g,b,count])=>{
    let best=Infinity, slot=-1;
    dyes.forEach((ref,j)=>{
      if(!ref)return;
      const k=r/count/ref[0];
      const diff=Math.hypot(g/count-k*ref[1],b/count-k*ref[2]);
      const score=diff+Math.abs(1-k)*4;
      if(k>.4&&k<1.3&&diff<3&&score<best){slot=j;best=score;}
    });
    return slot;
  });
  const result=Int8Array.from(parent,(_,i)=>slots[find(i)]);
  panels.set(geo,result);
  return result;
}
export function dressHistoricalChild(root,spec,game){
  const model=spec.bodyId||spec.base||'';
  const base=model.replace(/(_[bc])?(_lo|_crowd|_phone|_focus)?$/,'');
  const id=spec.cast??spec.id??spec.who??[spec.x,spec.z];
  if(base==='sel_boy66'||base==='sel_girl66')return dressChild(root,model,id);
  if(!/^(?:boy|girl)(?:1980|_small)?$|^maroon_(?:child|boy|girl)$/.test(base) && !Object.hasOwn(crowdDyes,base))return;
  let key=0;
  for(const ch of game+base+id)key=Math.imul(key,31)+ch.charCodeAt(0);
  profileChild(root,model,key);
  if(base.startsWith("xa_"))return; // Preserve the original clothing and dyes.
  const style=key&3, dyes=crowdDyes[base];
  const palette=(/^(xa_|maroon_)/.test(base)||game==='golden-table'?earth:palettes)[style];
  root.traverse(o=>{
    if(!o.isMesh || !o.visible || o.userData.measureOnly)return;
    const name=o.material.name, slot=garments[name], joined=name==='Crowd'&&dyes;
    if((slot==null&&!joined)||spec.tint?.[name]!=null)return;
    const src=o.geometry, c=src.attributes.color;
    if(!c||!o.material.vertexColors)return;
    let cache=wardrobe.get(src);
    if(!cache)wardrobe.set(src,cache=[]);
    if(cache[style]){o.geometry=cache[style];return;}
    const parts=joined&&src.index?clothPanels(src,dyes):null;
    // Use broad contrast sleeves and shoulder yokes that survive low-detail meshes.
    const cut=root.userData.childProfile;
    const head=root.getObjectByName('mixamorigHead');
    const sk=o.skeleton;
    const pattern=sk&&head&&(cut===2||cut===4)&&palette===palettes[style];
    const bind=pattern&&new Matrix4().multiplyMatrices(sk.bones[0].matrixWorld,sk.boneInverses[0]);
    const top=pattern&&head.getWorldPosition(new Vector3()).y;
    const panel=new Color();
    let color;
    for(let i=0;i<c.count;i++){
      const r=c.getX(i)*255,g=c.getY(i)*255,b=c.getZ(i)*255;
      let part=slot, light=Math.min(1.15,.63+Math.max(r,g,b)/480);
      if(joined){
        part=parts?.[i]??-1;
        if(part<0)continue;
        light=MathUtils.clamp(r/dyes[part][0],.48,1.12);
      }
      color??=c.clone();
      const dye=panel.copy(palette[part]);
      if(pattern&&part===0){
        point.fromBufferAttribute(src.attributes.position,i).applyMatrix4(bind);
        const mix=cut===2?MathUtils.smoothstep(Math.abs(point.x)/top,.099,.137):
          MathUtils.smoothstep(point.y/top,.813,.858);
        dye.lerp(palette[2],mix*.83);
      }
      light=Math.min(light,1/Math.max(dye.r,dye.g,dye.b));
      color.setXYZ(i,dye.r*light,dye.g*light,dye.b*light);
    }
    if(!color){cache[style]=src;return;}
    const geo=new BufferGeometry();
    geo.attributes={...src.attributes,color}; geo.index=src.index;
    geo.groups=src.groups.slice(); geo.morphAttributes=src.morphAttributes;
    geo.morphTargetsRelative=src.morphTargetsRelative; geo.userData={...src.userData};
    o.geometry=cache[style]=geo;
  });
}
