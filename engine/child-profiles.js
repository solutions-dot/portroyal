import {BufferGeometry,Float32BufferAttribute,Matrix4,MathUtils,Mesh,MeshStandardMaterial,Vector3,Color} from 'three';

// Height, build, jaw, cheek, nose, mouth, skin lightness. Keep eye sockets,
// neck seams, skeleton and expression targets aligned across detail levels.
const boys=[
  [.94,1.05,1.14,1.09,.86,1.08,.71],
  [1.04,.94,.87,.97,1.13,.91,1.23],
  [.98,1.02,1.06,1.04,1.18,1.12,.90],
  [1.06,.98,.94,.94,.92,1.03,.57],
  [.92,.97,.90,1.09,1.04,.94,1.40],
  [1,1.07,1.13,.99,.95,1.09,1.03]
];
const girls=[
  [1.03,.96,.89,.97,1.13,.93,1.16],
  [.94,1.06,1.10,1.09,.89,1.11,.65],
  [1,.98,.94,1.06,1.16,.95,1.39],
  [.92,1,1.12,1.07,.92,1.04,.89],
  [1.06,.95,.91,.94,1.04,1.11,.58],
  [.98,1.05,1.04,1.02,.86,.91,1.05]
];
const fitted=new WeakMap(), styles=new Map();
const material=new MeshStandardMaterial({vertexColors:true,roughness:.94});
material.name='ChildCurls';
const smooth=MathUtils.smoothstep;

// One indexed mesh per hairstyle, shared by every child wearing it.
function curls(girl,id){
  const key=id+(girl?6:0);
  if(styles.has(key))return styles.get(key);
  const pos=[],colors=[],indices=[];
  function tuft(x,y,z,w,h,d,n=10,dye=0x241c19){
    const start=pos.length/3,rows=n/2,c=new Color(dye);
    for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=j*Math.PI/rows,r=Math.sin(b);
      const noise=r*Math.sin(i*7+j*13)*.045;
      pos.push(x+w*r*Math.cos(a)*(1+noise),y+h*(Math.cos(b)+noise),z+d*r*Math.sin(a)*(1+noise));
      const light=1+noise*5;
      colors.push(c.r*light,c.g*light,c.b*light);
      const k=start+j*n+i,l=start+j*n+(i+1)%n;
      if(j<rows)indices.push(k,l,k+n,l,l+n,k+n);
    }
  }
  if(id===1||(!girl&&id===4)){
    // Rounded crown with a raised front edge.
    const big=id===1;
    tuft(0,big?.192:.194,.014,big?.139:.111,big?.118:.081,big?.149:.135,24);
    if(big)for(let i=0;i<20;i++){
      const a=Math.PI*i/10;
      tuft(.113*Math.cos(a),.19+.013*Math.sin(i*17),.02+.119*Math.sin(a),.032,.041,.032,8);
    }
  }else if(girl&&id===2){
    tuft(0,.254,-.011,.081,.078,.083,16);
    tuft(0,.217,-.012,.088,.022,.079,12,0xdba44e);
  }else if(girl&&id===3){
    for(const side of [-1,1])for(let j=0;j<7;j++){
      tuft(side*(.085+.006*j),.16-.026*j,.002+.009*(j%2),.028,.033,.038,8,j===6?0xae462a:0x241c19);
    }
  }else if(girl&&id===4){
    for(const side of [-1,1])tuft(side*.097,.165,-.02,.067,.069,.078,14);
  }else if(id===5){
    tuft(0,.193,.026,.104,.067,.116,16);
    for(const side of [-1,1])for(let j=0;j<4;j++)
      tuft(side*(.021+.017*j),.215-.014*j,.028+.021*j,.049,.033,.061,10);
  }else if(!girl&&id===2){
    for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
      tuft(.039*j,.224-.009*j*j-.016*k*k,.034+k*.064,.041,.045,.052,8);
    }
  }else if(!girl&&id===3){
    tuft(-.017,.204,.034,.094,.057,.115,16);
    tuft(.046,.186,.053,.055,.043,.078,12);
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();styles.set(key,geo);
  return geo;
}

export function profileChild(root,model,seed){
  const id=((seed%6)+6)%6;
  if(root.userData.childProfile!=null)return;
  const head=root.getObjectByName('mixamorigHead');
  if(!head)return;
  root.updateMatrixWorld(true);
  const girl=model.includes('girl'),xa=model.startsWith('xa_');
  const [height,build,jaw,cheek,nose,lip,tone]=(girl?girls:boys)[id];
  root.userData.childProfile=id;
  root.userData.childHeight=height;
  const origin=head.getWorldPosition(new Vector3()),scale=origin.y/1.53;
  const v=new Vector3(),local=new Matrix4(),bind=new Matrix4();
  let hat=false;
  root.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    if(o.visible&&/^Hat|^Cap/.test(o.material.name))hat=true;
    const src=o.geometry,p=src.attributes.position,c=src.attributes.color;
    let cache=fitted.get(src);
    if(!cache)fitted.set(src,cache=[]);
    if(cache[id]){o.geometry=cache[id];return;}
    const sk=o.skeleton;
    bind.multiplyMatrices(sk.bones[0].matrixWorld,sk.boneInverses[0]);
    local.copy(bind).invert();
    const joined=o.material.name==='Crowd', skin=o.material.name==='Skin';
    const pos=new Float32BufferAttribute(new Float32Array(p.count*3),3);
    let tint;
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(bind);
      const x=(v.x-origin.x)/scale,y=(v.y-origin.y)/scale,z=(v.z-origin.z)/scale;
      const r=c?.getX(i),g=c?.getY(i),b=c?.getZ(i);
      const flesh=skin||(joined&&r>.072&&g/r>.29&&g/r<.56&&b/r>.10&&b/r<.31);
      if(flesh&&c&&r>.045&&g<r*.75){
        tint??=c.clone();
        tint.setXYZ(i,Math.min(1,r*tone),Math.min(1,g*tone),Math.min(1,b*tone));
      }
      // Tuck baked puffs into the crown when another hairstyle replaces them.
      if(id&&girl&&model.startsWith('sel_')&&joined&&r<.06&&y>.12){
        const t=smooth(y,.12,.19)*smooth(Math.abs(x),.052,.094);
        v.x*=1-.53*t;
        v.y-=scale*.063*t;
      }
      if(y>-.054&&y<.13&&z>.012){
        const front=smooth(z,.012,.083);
        const chin=smooth(y,-.054,.005)*(1-smooth(y,.018,.077));
        const mid=smooth(y,.013,.066)*(1-smooth(y,.067,.11));
        const centre=1-smooth(Math.abs(x),.012,.045);
        const mouth=centre*chin*smooth(z,.095,.138);
        v.x+=scale*x*front*((jaw-1)*chin+(cheek-1)*mid+(nose-1)*centre*mid+(lip-1)*mouth);
        v.z+=scale*((nose-1)*.049*mid*centre*smooth(z,.106,.144)+(lip-1)*.034*mouth);
      }
      // Ease the upper edge of the Windrush blouse over the shoulder seam.
      if(model.startsWith('wr_kgirl48')&&y<-.037&&y>-.17&&Math.abs(x)<.175){
        const edge=smooth(y,-.17,-.102)*(1-smooth(y,-.068,-.037))*smooth(Math.abs(x),.058,.103);
        if(o.material.name==='Shirt'||(joined&&g>r*.64&&r>.18))v.y+=scale*.011*edge;
        else if(flesh)v.y-=scale*.006*edge;
      }
      const body=smooth(y,-1.04,-.76)*(1-smooth(y,-.24,-.075))*(1-smooth(Math.abs(x),.15,.26));
      v.x*=1+(build-1)*body;
      if(xa&&Math.abs(x)<.208&&v.y>.81&&v.y<1.104){
        const cloth=joined?!flesh&&r>.18:/^(Breeches|Skirt)$/.test(o.material.name);
        if(girl&&cloth&&v.y<.94)v.y+=.036*smooth(v.y,.83,.92);
        if(!girl){
          const waist=smooth(v.y,.855,.95)*(1-smooth(v.y,1.043,1.104));
          const stretch=1+waist*(cloth?.036:flesh?-.095:0);
          v.x*=stretch;v.z=.046+(v.z-.046)*stretch;
        }
      }
      v.applyMatrix4(local);pos.setXYZ(i,v.x,v.y,v.z);
    }
    const geo=new BufferGeometry();
    geo.attributes={...src.attributes,position:pos};
    if(tint)geo.setAttribute('color',tint);
    geo.index=src.index;geo.groups=src.groups.slice();geo.userData={...src.userData};
    geo.morphAttributes=src.morphAttributes;geo.morphTargetsRelative=src.morphTargetsRelative;
    o.geometry=cache[id]=geo;
  });
  if(xa||hat||!id||/sel_boy66_[bc]_/.test(model))return;
  // Replace only the head-bound part of the older collar-and-hair mesh.
  const trim=root.getObjectByName('PeriodTrim');
  if(trim){
    const geo=trim.geometry,j=geo.attributes.skinIndex,headIndex=trim.skeleton.bones.indexOf(head);
    geo.setIndex(Array.from(geo.index.array).filter(i=>j.getX(i)!==headIndex));
  }
  const hair=new Mesh(curls(girl,id),material);
  hair.name='ChildCurls';
  hair.matrix.copy(head.matrixWorld).invert().multiply(new Matrix4().makeTranslation(...origin.toArray())).scale(new Vector3(scale,scale,scale));
  hair.matrixAutoUpdate=false;
  head.add(hair);
}
