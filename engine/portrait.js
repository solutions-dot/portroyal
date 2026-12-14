import { Box3, Matrix4, Vector3, MathUtils } from 'three';

// Pilot only. Widths are fractions, chin length in normalized mm.
const profiles = {
  soldier: { jaw:.21, cheek:.09, chin:3, nose:.22, lip:.12, brow:-3, beard:.46 },
  redcoat: { jaw:-.19, cheek:-.06, chin:8, nose:-.17, lip:-.12, brow:4, beard:0 },
  sp_judge: { jaw:.14, cheek:.17, chin:-3, nose:.21, lip:-.08, brow:-2, beard:0 },
  mb_vestryman: { jaw:-.13, cheek:.09, chin:5, nose:-.09, lip:.16, brow:3, beard:.34 }
};
const done = new WeakSet();
const smooth = MathUtils.smoothstep;
const falloff = (x, width) => Math.max(0, 1 - (x/width)**2)**2;

// The animated patches meet along independently quantized edges.
// Pin open borders so a change in profile cannot split a seam.
function borders(g) {
  const n=g.attributes.position.count, edges=new Set(), pinned=new Uint8Array(n);
  const idx=g.index.array;
  for(let i=0;i<idx.length;i++) {
    const a=idx[i], b=idx[i%3===2 ? i-2 : i+1];
    const key=Math.min(a,b)*n+Math.max(a,b);
    if (!edges.delete(key)) edges.add(key);
  }
  for(const key of edges) pinned[Math.floor(key/n)]=pinned[key%n]=1;
  return pinned;
}

// Fit the detailed exports once, before cloning. Coordinates below are mm
// relative to the eyes, normalized to an 88 mm outer eye span.
export function portrait(scene, id) {
  const eyes = scene.getObjectByName('Humanlow-poly') || scene.getObjectByName('Eyes');
  const face = scene.getObjectByName('Face_2');
  if (!eyes?.isSkinnedMesh || !face?.geometry.morphTargetsRelative || done.has(face.geometry)) return;
  scene.updateMatrixWorld(true);
  const box = new Box3().setFromObject(eyes), centre = box.getCenter(new Vector3());
  const unit = (box.max.x-box.min.x)/88;
  if (!(unit > .00065 && unit < .0015)) return;
  done.add(face.geometry);
  const name = (id || '').replace(/_(focus|phone|crowd|lo)$/, '');
  const style=profiles[name];
  const older = /^(sp_judge|pn_judge|benning)$/.test(name);
  let seed = 17;
  for (const ch of name) seed = Math.imul(seed ^ ch.charCodeAt(0),16777619);
  const trait = () => ((seed = Math.imul(seed,1664525)+1013904223 | 0) / 2147483648);
  const nose=trait(), lips=trait(), jaw=trait(), tilt=trait(), arch=trait(), hairline=trait();
  const v = new Vector3();
  scene.traverse(o => {
    if (!o.isSkinnedMesh || !/^(base|Face_1|Face_2|Hair)$/.test(o.name)) return;
    const g=o.geometry, {position:p,color:c}=g.attributes;
    if (!c) return;
    const sk=o.skeleton, world=new Matrix4().multiplyMatrices(sk.bones[0].matrixWorld,sk.boneInverses[0]);
    const local=world.clone().invert(), hair=o.name==='Hair';
    const pinned = !hair && g.index ? borders(g) : null;
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(world).sub(centre).divideScalar(unit);
      const {x,y,z}=v, a=Math.abs(x);
      if (y < -135 || y > 144) continue;
      let shade=1, warm=0;
      if (hair) {
        const grain=Math.sin(x*.66+z*.34+y*.16+hairline*3)*Math.cos(y*.24-z*.17);
        shade+=.17*grain;
        v.y+=smooth(z,-60,0)*falloff(y-48,40)*(hairline*5+grain*1.1);
      } else {
        if (z < -100 || y > 65) continue;
        const front=smooth(z,-45,0);
        const bridge=falloff(x,34)*falloff(y+35,32)*smooth(z,-55,-12);
        const mouth=falloff(x,32)*falloff(y+67,16)*front;
        const brow=falloff(a-32,23)*falloff(y-17,10)*front;
        v.x+=bridge*(nose*x*.095+tilt*.8)+mouth*lips*x*.09;
        v.x+=jaw*x*.05*falloff(y+77,36)*smooth(z,-65,-15);
        v.z+=bridge*nose*2.6+mouth*(1.4+lips*1.4);
        v.y+=mouth*x*tilt*.062+brow*(arch*2.7+Math.sign(x)*tilt*1.65);
        const lid=falloff(a-31,17)*falloff(y-5,5);
        shade-=.19*brow+front*(.22*lid+.12*mouth);
        if (older) {
          const crease=falloff(a-24+(y+54)*.32,5)*falloff(y+54,20);
          const under=falloff(a-32,19)*falloff(y+10,6);
          shade-=front*(.18*crease+.17*under+.07*falloff(x,43)*falloff(y-32,4));
          v.z-=front*(1.6*crease+under);
        }
      }
      if (style && !hair && y < 42 && y > -135) {
        // Apply the broad silhouette to both sides of the patch seams.
        // The smaller changes above stay confined to interior vertices.
        if (pinned?.[i]) v.set(x,y,z);
        const front=smooth(z,-64,-8);
        const side=smooth(z,-88,-45)*smooth(-y,24,71);
        const cheek=falloff(y+30,61), jaw=falloff(y+80,55);
        const chin=falloff(y+91,44)*smooth(z,-88,-18);
        const lip=falloff(y+66,14)*falloff(x,35)*front;
        const nose=falloff(y+34,26)*falloff(x,29)*front;
        const brow=falloff(y-17,12)*falloff(a-32,26)*front;
        v.x+=x*side*(style.jaw*jaw*.62+style.cheek*cheek*.45);
        v.y-=style.chin*chin*.56;
        if (!pinned?.[i]) {
          v.x+=x*(style.nose*nose*.75+style.lip*lip*.55);
          v.y+=style.brow*brow;
          v.z+=nose*style.nose*12+lip*style.lip*6;
        }
        const beard=smooth(-y,38,70)*(1-smooth(-y,100,134));
        const grain=.94+.06*Math.sin(x*7+y*3);
        const stubble=style.beard*smooth(z,-68,-20)*grain*beard*(1-falloff(y+66,13)*falloff(x,36));
        const hollow=falloff(a-42,21)*falloff(y+46,20);
        shade*=1-stubble-.26*brow-.10*hollow*front;
        warm=lip*.22+cheek*falloff(a-40,22)*front*.11;
      }
      v.multiplyScalar(unit).add(centre).applyMatrix4(local);
      if (style && y < -24 || !pinned?.[i]) p.setXYZ(i,v.x,v.y,v.z);
      if (shade!==1 || warm) c.setXYZ(i,Math.min(1,c.getX(i)*shade),Math.min(1,c.getY(i)*shade*(1-warm)),Math.min(1,c.getZ(i)*shade*(1-warm*.7)));
    }
    p.needsUpdate=c.needsUpdate=true;
    g.boundingBox=g.boundingSphere=null;
  });
}
