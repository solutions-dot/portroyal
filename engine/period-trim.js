import * as T from 'three';

// Millimetres in the exported rest pose. Each family uses a different
// neckline. Fit all LODs from the same pattern so the trim doesn't jump.
const fits = {
  boy: [[1495,1],[1557,1.04],[1310,.88]],
  girl: [[1344,1],[1405,1.05],[1230,.93]],
  crowdman: [[1377,.88],[1406,.9],[1354,.86],[1460,.92]]
};
const fabric = new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide});
fabric.name = 'Tailoring';
fabric.forceSinglePass = true;

export function dressPeriodCast({scene}, name) {
  const match = /^sel_(boy|girl|crowdman)66(?:_([bcd]))?(?:_crowd|_phone|_lo|_focus)?$/.exec(name);
  if (!match || scene.userData.tailored) return;
  const family = match[1], style = 'abcd'.indexOf(match[2] || 'a');
  const fit = fits[family][style];
  if (!fit) return;
  scene.updateMatrixWorld(true);
  if (family !== 'crowdman') tuckWaist(scene, family === 'girl');
  let body;
  scene.traverse(o => {if (o.isSkinnedMesh && !body) body = o;});
  if (!body) return;
  const sk = body.skeleton, head = sk.bones.findIndex(b=>b.name==='mixamorigHead');
  const chest = sk.bones.findIndex(b=>b.name==='mixamorigSpine2');
  if (head < 0 || chest < 0) return;
  const [top,scale] = fit, girl = family==='girl';
  const pos=[], col=[], joints=[], weights=[], idx=[];
  const v=new T.Vector3(), color=new T.Color();
  // Undo the packed skeleton's rest transform once, never per frame.
  const bind = i => new T.Matrix4().multiplyMatrices(sk.bones[i].matrixWorld, sk.boneInverses[i]).invert();
  const chestBind=bind(chest), headBind=bind(head);
  function vertex(x,y,z,tint,bone=chest) {
    v.set(x,y,z).multiplyScalar(.001).applyMatrix4(bone===head?headBind:chestBind);
    pos.push(v.x,v.y,v.z);
    color.setHex(tint); col.push(color.r,color.g,color.b);
    joints.push(bone,0,0,0); weights.push(1,0,0,0);
  }
  // Inner and outer edges from centre front, around the shoulder to centre back.
  const pattern = girl ? [
    [0,-43,86, 0,-52,96],[14,-42,85, 9,-79,110],[32,-37,79, 36,-89,114],
    [53,-29,71, 70,-82,110],[76,-17,52, 104,-61,91],[84,-4,17, 128,-35,66],
    [78,4,-10, 126,-15,4],[48,4,-37, 78,-22,-70],[0,-2,-50, 0,-27,-76]
  ] : [
    [0,-21,102, 0,-29,110],[25,-18,98, 35,-62,119],[45,-11,91, 65,-91,128],
    [65,-4,77, 94,-52,106],[84,3,55, 118,-22,78],[90,7,16, 128,-12,26],
    [78,6,-17, 118,-13,-46],[42,5,-38, 68,-19,-63],[0,5,-41, 0,-21,-65]
  ];
  const ivory=style===1?0xeadbbb:0xe8dfc8;
  const accent=girl?[0x923748,0x22596a,0xad5734][style]:0x546876;
  for (const side of [-1,1]) {
    const start=pos.length/3;
    for (let i=0;i<pattern.length;i++) {
      const [x,y,z,X,Y,Z]=pattern[i];
      for(const t of [0,.82,.9,1]) {
        const f=1-Math.abs(i-4)/4;
        vertex(side*(x+(X-x)*t)*scale,top+(y+(Y-y)*t+(girl?9:4)*f)*scale,
          (z+(Z-z)*t+(girl?9:3)*Math.sin(Math.PI*t)*(1-i/4))*scale,
          t===.9 && style!==0?accent:ivory);
      }
      if(i) for(let j=0;j<3;j++){
        const k=start+4*i+j;
        if(side===1) idx.push(k-4,k-3,k,k,k-3,k+1);
        else idx.push(k-4,k,k-3,k,k+1,k-3);
      }
    }
  }
  const h=sk.bones[head].getWorldPosition(new T.Vector3()).multiplyScalar(1000);
  function oval(x,y,z,w,d,l,tint,tilt=0,segments=8) {
    const off=pos.length/3;
    const rows=segments<=6?4:6;
    for(let j=0;j<=rows;j++)for(let i=0;i<segments;i++){
      const a=i*Math.PI*2/segments,b=j*Math.PI/rows;
      const u=w*Math.sin(b)*Math.cos(a),v=d*Math.cos(b);
      vertex(h.x+x+u*Math.cos(tilt)-v*Math.sin(tilt),h.y+y+v*Math.cos(tilt)+u*Math.sin(tilt),h.z+z+l*Math.sin(b)*Math.sin(a),tint,head);
      if(j){
        const k=off+j*segments+i,n=off+j*segments+(i+1)%segments;
        if(j>1) idx.push(k-segments,n-segments,k);
        if(j<rows) idx.push(k,n-segments,n);
      }
    }
  }
  if(girl){
    const y=[205,194,179][style],x=[92,99,91][style];
    if(style===2){
      // A broad headband crossing the crown.
      const start=pos.length/3;
      for(let i=0;i<=20;i++){
        const a=i*Math.PI/20;
        for(const d of [-1,1]) vertex(h.x+96*Math.cos(a),h.y+118+60*Math.sin(a)+d*8,
          h.z+38+84*Math.sin(a)-d*7,accent,head);
        const k=start+2*i;
        if(i)idx.push(k-2,k,k-1,k,k+1,k-1);
      }
    }
    for(const side of [-1,1]){
      const centre=side*x;
      if(style===1){
        for(let j=0;j<5;j++) oval(centre+side*(16+j*2),y-36-j*22,1,25-j*2,23,25-j*2,0x211b18,0,6);
        oval(centre+side*24,y-125,1,20,9,21,accent);
      } else {
        for(let j=0;j<9;j++){
          const a=j*Math.PI*2/9;
          oval(centre+37*Math.cos(a),y+37*Math.sin(a),-9,22,22,39,0x211b18,0,6);
        }
      }
      const bx=side*(x-18),by=y-22;
      for(const t of [-1,1])oval(bx+t*16,by+4,55,19,13,10,accent,t*.36);
      oval(bx,by,63,8,9,6,ivory);
    }
  } else if(family==='boy'){
    if(style===2){
      oval(0,189,35,122,59,142,0x405671,.08,16);
      oval(0,165,133,101,9,65,0x293e55,.08,16);
      oval(0,245,28,10,7,10,0x243752);
    } else {
      if(style===1){
        // One rounded Afro, with the front hairline swept above the brow.
        const start=pos.length/3, rings=16, segments=32;
        for(let row=0;row<=rings;row++){
          const b=row*Math.PI/rings, radial=Math.sin(b);
          for(let i=0;i<segments;i++){
            const a=2*Math.PI*i/segments;
            const curl=radial*Math.cos(11*a+row*3)*Math.sin(5*a-row*2);
            const r=radial*(1+.014*curl), front=r*Math.sin(a);
            vertex(h.x+141*r*Math.cos(a),h.y+178+114*Math.cos(b)+34*front,
              h.z+21+146*front, curl>.23?0x29201b:curl<-.25?0x191311:0x211a16, head);
            if(row){
              const k=start+row*segments+i,next=start+row*segments+(i+1)%segments;
              if(row>1) idx.push(k-segments,next-segments,k);
              if(row<rings) idx.push(k,next-segments,next);
            }
          }
        }
      } else {
        oval(0,207,37,97,42,114,0x201a17,0,16);
        for(let j=0;j<18;j++){
          const a=j*Math.PI/9;
          oval(76*Math.cos(a),196+8*Math.sin(a)+5*Math.sin(j*4),40+88*Math.sin(a),24,22,27,0x221c19,a,6);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',pos,3],['color',col,3],['skinWeight',weights,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  g.setIndex(idx);g.computeVertexNormals();
  const extra=new T.SkinnedMesh(g,fabric);
  extra.name='PeriodTrim';extra.bind(sk,new T.Matrix4());
  (body.parent||scene).add(extra);   // beside the body's other pieces, so engine/joinbody.js draws it with them (16 December 2026: at the root it was a draw of its own for every crowd member)scene.userData.tailored=true;
}

// Keep the overlap inside the belt through the waist bend. The exported
// belt spans 82–114 mm above the hips on boys and 70–95 mm on girls.
function tuckWaist(scene, girl) {
  const v=new T.Vector3(), hips=scene.getObjectByName('mixamorigHips');
  if (!hips) return;
  const y=hips.getWorldPosition(v).y, mid=girl ? .083 : .098;
  scene.traverse(o=>{
    if (!o.isSkinnedMesh || !/^(base|Shirt|Breeches|Skirt|Placket)$/.test(o.name)) return;
    const g=o.geometry, {position:p,_tint:mask}=g.attributes;
    if (!mask && o.name==='base') return;
    const sk=o.skeleton;
    const world=new T.Matrix4().multiplyMatrices(sk.bones[0].matrixWorld,sk.boneInverses[0]);
    const local=world.clone().invert();
    for(let i=0;i<p.count;i++){
      const region=mask ? mask.getX(i) : /^(Shirt|Placket)$/.test(o.name)?1:.5;
      if(region<.25) continue;
      v.fromBufferAttribute(p,i).applyMatrix4(world);
      const dy=v.y-y;
      if(Math.abs(dy-mid)>.065 || Math.abs(v.x)>.21) continue;
      if(region<.75) {
        if(girl) v.y+=.007*T.MathUtils.smoothstep(dy,.05,.082);
        else if(dy>.084) v.y=y+.084+(dy-.084)*.43;
      }
      const tuck=1-.018*(1-T.MathUtils.smoothstep(Math.abs(v.y-y-mid),.009,.042));
      v.x*=tuck; v.z*=tuck;
      v.applyMatrix4(local);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    p.needsUpdate=true;
    g.boundingBox=g.boundingSphere=null;
  });
}

// Grade the sleeve cap in bind space, including the arm beneath the cloth.
// Follow the sloping upper arm and fade out before the elbow and neckline.
export function fitBoyShoulders(scene,name){
  if(!/^(?:boy(?:1980)?|wr_[kb]boy(?:48|62)|hs_boy|maroon_boy|sel_boy66)(?:_[bc])?(?:_lo|_phone|_crowd|_focus)?$/.test(name))return;
  scene.updateMatrixWorld(true);
  const arm=scene.getObjectByName('mixamorigLeftArm');
  if(!arm)return;
  const pivot=arm.getWorldPosition(new T.Vector3()), scale=Math.abs(pivot.x)/.186;
  if(!(scale>.5&&scale<1.5))return;
  const smooth=T.MathUtils.smoothstep,v=new T.Vector3();
  scene.traverse(o=>{
    if(!o.isSkinnedMesh||o.geometry.userData.fittedSleeves)return;
    const sk=o.skeleton,geo=o.geometry,p=geo.attributes.position;
    const world=new T.Matrix4().multiplyMatrices(sk.bones[0].matrixWorld,sk.boneInverses[0]);
    const local=world.clone().invert();
    let changed=false;
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(world);
      const x=Math.abs(v.x)/scale,y=(v.y-pivot.y)/scale;
      if(x<.06||y<-.235||y>.13)continue;
      const fade=smooth(y,-.13,.049)*(1-smooth(y,.107,.13));
      const cap=fade*smooth(x,.06,.228);
      if(!cap&&x<.293)continue;
      v.y-=scale*.047*cap;
      v.x-=Math.sign(v.x)*scale*(.006*fade*smooth(x,.16,.26)+.021*smooth(x,.293,.37)*smooth(y,-.235,-.16));
      v.z+=(pivot.z-v.z)*.12*cap;
      v.applyMatrix4(local);
      p.setXYZ(i,v.x,v.y,v.z);
      changed=true;
    }
    geo.userData.fittedSleeves=true;
    if(changed){p.needsUpdate=true;geo.computeBoundingSphere();geo.computeBoundingBox();}
  });
}
