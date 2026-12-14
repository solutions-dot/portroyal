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
      const high=style===1;
      oval(0,high?195:207,37,high?116:97,high?88:42,high?129:114,0x201a17,0,16);
      for(let j=0;j<18;j++){
        const a=j*Math.PI/9,r=high?86:76;
        oval(r*Math.cos(a), (high?186:196)+(high?16:8)*Math.sin(a)+5*Math.sin(j*4), 40+(r+12)*Math.sin(a),
          high?34:24, high?41:22, high?37:27,0x221c19,a,6);
      }
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',pos,3],['color',col,3],['skinWeight',weights,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  g.setIndex(idx);g.computeVertexNormals();
  const extra=new T.SkinnedMesh(g,fabric);
  extra.name='PeriodTrim';extra.bind(sk,new T.Matrix4());
  scene.add(extra);scene.userData.tailored=true;
}
