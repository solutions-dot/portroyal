import {BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshStandardMaterial, Vector3, MathUtils} from 'three';

const timber=0x593321, gilt=0xdca75b, tar=0x34251e, hemp=0xc49964;
const finish=new MeshStandardMaterial({vertexColors:true,roughness:.87});
// Batch the fixed fittings together. All points are in the ship's local frame.
function fittings(parent){
  const pos=[],col=[],idx=[],c=new Color(),v=new Vector3(),a=new Vector3(),b=new Vector3(),d=new Vector3();
  function rod(p,q,r,tint){
    d.fromArray(q).sub(v.fromArray(p));
    if(d.lengthSq()<1e-9)return;
    d.normalize();
    a.set(0,Math.abs(d.y)<.95?1:0,Math.abs(d.y)<.95?0:1).cross(d).normalize().multiplyScalar(r);
    b.crossVectors(d,a);
    const base=pos.length/3;
    c.setHex(tint);
    for(const end of [p,q])for(const [u,w] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
      v.fromArray(end).addScaledVector(a,u).addScaledVector(b,w);
      pos.push(v.x,v.y,v.z); col.push(c.r,c.g,c.b);
    }
    for(let i=0;i<4;i++){
      const j=base+i,k=base+(i+1)%4;
      idx.push(j,k,j+4,k,k+4,j+4);
    }
  }
  function curve(fn,n,r,tint){
    let prev=fn(0);
    for(let i=1;i<=n;i++){
      const next=fn(i/n);
      rod(prev,next,r,tint);
      prev=next;
    }
  }
  function stripe(point,n,side,tint){
    c.setHex(tint);
    for(let i=0;i<=n;i++){
      const j=pos.length/3;
      for(const h of [0,1]){
        pos.push(...point(i,h)); col.push(c.r,c.g,c.b);
      }
      if(i) {
        if(side>0)idx.push(j-2,j,j-1,j-1,j,j+1);
        else idx.push(j-2,j-1,j,j-1,j+1,j);
      }
    }
  }
  function build(){
    if(!idx.length)return;
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(pos,3));
    g.setAttribute('color',new Float32BufferAttribute(col,3));
    g.setIndex(idx); g.computeVertexNormals();
    const m=new Mesh(g,finish); m.name='ShipTrim'; parent.add(m);
  }
  return {rod,curve,stripe,build};
}

// Raised rubbing strakes and a narrow ochre bead follow the builder's sheer.
export function timberRails(parent,F,width,zAt=(s)=>F.z(s)){
  if(F.L<7)return;
  const {curve,rod,build}=fittings(parent);
  for(const side of [-1,1]){
    function point(s,h){
      const y=F.sheer(s)+h;
      return [side*(width(s,y)+.022),y,zAt(s,y)];
    }
    for(const [h,r,tint] of [[F.bul-.065,.039,timber],[F.bul-.14,.018,gilt],[-F.fb*.54,.055,tar]]){
      curve(t=>point(.012+.95*t,h),26,r,tint);
    }
    for(let k=0;k<=12;k++){
      const s=.055+k*.068;
      rod(point(s,.02),point(s,F.bul-.09),.03,timber);
    }
  }
  build();
}

// Lanyards loop between the lower fittings. A light running line descends
// beside the outer stay with a little slack below the masthead.
export function runningRig(parent){
  const {rod,curve,build}=fittings(parent);
  function side(feet,heads){
    if(feet.length<2)return;
    for(const [i,p] of feet.entries()){
      const [x,y,z]=p;
      for(const offset of [-.035,.035])
        rod([x,y-.174,z+offset],[x,y-.045,z-offset],.009,hemp);
      if(i!==feet.length-1)continue;
      const h=heads[i];
      curve(t=>[x+(h[0]-x)*t,y+(h[1]-y)*t-.24*Math.sin(Math.PI*t),
        z+(h[2]-z)*t+.48*Math.sin(Math.PI*t)],8,.012,hemp);
    }
  }
  return {side,build};
}

// Port Royal's Blender hull stations run along X. Match tools/blender/ships.py.
export function harbourTrim(parent,kind){
  const big=kind==='merchant', length=big?27:16.5;
  const {rod,curve,stripe,build}=fittings(parent);
  const x=t=>length*(t-.5), smooth=MathUtils.smoothstep;
  function half(t){
    const aft=big?.3:.35, bow=big?.6:.48;
    if(t<aft)return (big?3.5:2.5)*(1-(big?.3:.26)*(1-smooth(t,0,aft)));
    return (big?3.5:2.5)*(1-Math.max(0,(t-bow)/(1-bow))**(big?2.6:2))**(big?.55:.7);
  }
  const sheer=t=>(big?2.5:1.45)+(big?1.3:.75)*Math.max(0,1-t/.4)**2+
    (big?1:.75)*Math.max(0,(t-.6)/.4)**2+(big?1.25*(1-smooth(t,.27,.29))+.85*smooth(t,.8,.82):.5*(1-smooth(t,.24,.26)));
  const riseAt=t=>(big?1.12:.78)*Math.max(0,1-t/.53)**2+
    (big?1.48:1.05)*Math.max(0,(t-.48)/.52)**2.6;
  const bandAt=(t,h)=>(big?.45:.24)+(big?.54:.31)*h+riseAt(t);
  // Recolour the prefab once, preserving the exporter’s baked timber shading.
  // Use the same swept line for the paint and the mouldings above it.
  parent.updateMatrixWorld(true);
  const v=new Vector3(),wood=new Color(),brown=new Color(0x754123),upper=new Color(big?0xe1a04b:0x993d28);
  parent.traverse(o=>{
    if(!o.isMesh||o.material.name!=='Hull')return;
    const {position:p,color:c}=o.geometry.attributes;
    if(!c)return;
    const paint=c.clone();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
      const t=MathUtils.clamp(v.x/length+.5,0,1), h=v.y-riseAt(t);
      const shade=MathUtils.clamp(.76+c.getX(i)*.33,.78,1.08);
      wood.setHex(0xe0cfac).lerp(brown,smooth(v.y,-.8,.32));
      wood.lerp(upper,smooth(h,big?.58:.28,big?1.34:.78));
      if(v.x< -length/2-.02||v.x>length/2+.02)wood.setHex(0x543322);
      paint.setXYZ(i,shade*wood.r,shade*wood.g,shade*wood.b);
    }
    o.geometry.setAttribute('color',paint);
  });
  if(big){
    const stern=x(0)-.065, sill=sheer(0)-2.85;
    for(const z of [-1.5,-.5,.5,1.5]){
      rod([stern,sill+.42,z],[stern,sill+1.39,z],.021,timber);
      for(const h of [.75,1.05])rod([stern,sill+h,z-.4],[stern,sill+h,z+.4],.018,gilt);
    }
  }
  for(const side of [-1,1]){
    function edge(t,drop){
      const y=sheer(t)-drop;
      const taper=big?1-.1*Math.max(0,1-drop/(.28*(sheer(t)+2.7))):1;
      return [x(t),y,side*(half(t)*taper+.028)];
    }
    const count=big?33:27;
    // Interpolate the same eleven waterline sections as the Blender hull.
    const draft=big?2.7:1.9;
    function paint(i,h){
      const t=i/count, keel=-draft+(draft+.9)*Math.max(0,(t-.86)/.14)**1.8;
      // Sweep the wales upward toward the stem and transom independently
      // of the raised quarterdeck. The stem rises above the waterline.
      const y=bandAt(t,h);
      const u=(y-keel)/(sheer(t)-keel), lo=Math.floor(u*10)/10;
      const widest=.34+.5*Math.max(0,1-t/.3)**1.5+.3*Math.max(0,(t-.6)/.4);
      const w=s=>Math.min(1,s/widest)**.62*(big&&s>.72?1-.1*(s-.72)/.28:1);
      return [x(t),y,side*(Math.max(.06,half(t)*MathUtils.lerp(w(lo),w(lo+.1),(u-lo)*10))+.046+.058*smooth(t,.76,.88)*(1-smooth(t,.91,1)))];
    }
    for(const [a,b,tint] of [[0,.13,tar],[.13,.87,big?0xad3923:0xbd502b],[.87,1,gilt]]){
      stripe((i,h)=>paint(i,h?b:a),count,side,tint);
      if(side===1)stripe((i,h)=>{
        const [,y,w]=paint(0,h?b:a);
        return [x(0)-.024,y,i?w:-w];
      },1,1,tint);
    }
    for(const [h,r,tint] of [[1.72,.057,tar],[1.52,.022,gilt]]){
      curve(t=>paint(t*count,h),count,r,tint);
    }
    for(const [drop,r,tint] of [[.07,.05,timber],[.19,.025,gilt]]){
      curve(t=>edge(t*(count-1)/count,drop),count-1,r,tint);
    }
    for(const [t,height,rake,n,gap] of big?[[.8,14.5,0,5,.5],[.5,16.5,.02,6,.5],[.19,11.5,.04,4,.45]]:[[.58,13.5,.07,4,.45]]){
      const head=[x(t)-Math.sin(rake)*(height-1.55),sheer(t)-(big?.95:.6)-.4+Math.cos(rake)*(height-1.55),side*.12];
      for(let i=0;i<n;i++){
        const s=t-(i*gap+.2)/length;
        const foot=[x(s),sheer(s)-.05,side*(half(s)*(big?.9:1)+.12)];
        rod(edge(s,big?.92:.54),foot,.028,tar);
        const at=u=>foot.map((v,j)=>v+(head[j]-v)*u);
        rod(at(.002),at(.012),.075,timber);
        rod(at(.012),at(.029),.032,hemp);
        rod(at(.029),at(.04),.069,timber);
        if(!i || i===n-1)curve(u=>{
          const p=at(u);
          p[0]+=(i?-.54:.54)*Math.sin(Math.PI*u);
          return p;
        },10,.016,hemp);
      }
    }
  }
  build();
}

export function linerTrim(parent,X,width,sheer){
  const {curve,rod,build}=fittings(parent);
  for(const side of [-1,1]){
    curve(t=>{
      const s=.025+t*.88,y=sheer(s)-2.16;
      return [X(s),y,side*(width(s,y)+.045)];
    },40,.07,0xad8343);
    for(const [s,h] of [[.84,34],[.12,30]]){
      const x=X(s), end=[x,h*.72,side*2.3];
      rod([x,h-.6,0],end,.034,tar);
      curve(t=>[x-.65*Math.sin(Math.PI*t),h*.72+(10-h*.72)*t,side*(2.3-1.6*t)],10,.024,tar);
    }
  }
  build();
}
