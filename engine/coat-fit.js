import * as T from 'three';

const ease = T.MathUtils.smoothstep;
const fitted = new WeakSet();
// Work in metres in the bind pose. Each packed mesh has its own scale.
function rest(mesh) {
  const s = mesh.skeleton;
  return new T.Matrix4().multiplyMatrices(s.bones[0].matrixWorld, s.boneInverses[0]);
}

export function fitCoats(scene, name) {
  const coat = scene.getObjectByName('CoatNeck');
  const late = scene.getObjectByName('CoatCollar');
  // Crowd exports merge garments into the body, so only reshape the
  // silhouette there. Keep the low-detail versions at one draw per mesh.
  const family = (name || "").replace(/_(phone|focus|crowd|lo)$/, '');
  const early = /^(tk_(redcoat|militia|overseer|clerk)|kh_french|pn_(judge|merchant[123]|barnet|dillon|fetherston|norris))$/.test(family);
  const later = /^(sp_(briggs|clerk|fitton|judge|merchant2?|wylie)|hx_(callendar|clerk|hutchinson|hutton|officer|townman))$/.test(family);
  const suit = /^mb_(vestryman|soldier|deacon|gordon|townman|bogle)$/.test(family) || /^(sangster(1933|1967)|br_man33b|sg_(clerk|dixon|marshal|mp)63[abc]?)$/.test(family);   /* Sangster's jackets had the same raised shoulder cap, a hump when the arms come forward (owner, 15 December 2026) */
  const bands = scene.getObjectByName('Collar');
  if (!(coat || late || suit || early || later) || fitted.has(scene)) return;
  const neck = scene.getObjectByName('mixamorigNeck');
  if (!neck) return;
  fitted.add(scene);
  scene.updateMatrixWorld(true);
  const pivot = neck.getWorldPosition(new T.Vector3()), scale = pivot.y / 1.46;
  const v = new T.Vector3();
  // Shape the sleeve cap and everything under it together. Fade to zero
  // before the elbow, neck and sternum. Keep all joint and hand positions.
  scene.traverse(o => {
    if (!o.isSkinnedMesh || !/^(base\d*|Coat|Lining|Jacket|Shirt|Lapels|Waistcoat|CollarYoke)(?:_\d+)?$/.test(o.name)) return;
    const g = o.geometry, p = g.attributes.position, world = rest(o), local = world.clone().invert();
    let touched = false;
    for (let i=0; i<p.count; i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(world);
      const x = Math.abs(v.x)/scale, y = (v.y-pivot.y)/scale;
      if (x < .054 || y < -.30 || y > .05) continue;
      const w = ease(x,.054,.238) * ease(y,-.30,-.036);
      const inset = o.material.name === "Skin" ? .024 : 0;
      v.y -= ((late || later ? .022 : .049)+inset)*w*scale;
      v.x *= 1-.036*w;
      v.applyMatrix4(local);
      p.setXYZ(i,v.x,v.y,v.z);
      touched = true;
    }
    if (touched) { p.needsUpdate=true; g.boundingBox=g.boundingSphere=null; }
  });
  if (!bands?.isSkinnedMesh || !(coat || late)?.isSkinnedMesh ||
      !scene.getObjectByName('CollarYoke') || !scene.getObjectByName('mixamorigSpine2')) return;
  // Two overlapping folds. The linen follows the neck at the top and
  // transitions to chest weights where it disappears inside the facing.
  fold(bands, pivot, scale, true, !!late);
  fold(coat || late, pivot, scale, false, !!late);
}

function fold(facing, pivot, scale, linen, late) {
  const v=new T.Vector3();
  const local=rest(facing).invert(), tint=facing.geometry.attributes.color;
  const chest=facing.skeleton.bones.findIndex(b=>b.name==='mixamorigSpine2');
  const pos=[], colours=[], joints=[], weights=[], indices=[];
  const neck=facing.skeleton.bones.findIndex(b=>b.name==='mixamorigNeck');
  const count=40, stride=7;
  const colour=new T.Vector3();
  for(let i=0;i<tint.count;i++) colour.add(v.fromBufferAttribute(tint,i));
  colour.multiplyScalar(1/tint.count);
  for (let i=0;i<count;i++) {
    const a=Math.PI*2*i/count, x=Math.sin(a), z=Math.cos(a);
    const front=Math.max(0,z), f=front**4;
    const back=Math.max(0,-z);
    const h=.012-.013*front-.045*f;
    const top=(late ? .027 : .033)-.013*front;
    const rows=linen ? [
      [.040,top-.005,.78,.78],[.061,top,1.12,.76],[.067,top-.003,1.1,.68],
      [.069,top-.012,.98,.42],[.068,top-.015,.88,.25],[.078,-.010-.007*f,1,0],
      [.055+.027*front,-.022-.058*f,.84,0]
    ] : [
      [.056,h-.014,.76],[.075,h+.001,1],[.088,h+.003,1.07],
      [.108,h-.006,1],[.119,h-.026,.99],[.118,h-.030,.82],[.081,h-.039,.64]
    ];
    for (const [radius,y,shade,t=0] of rows) {
      const r=radius+(linen ? 0 : -.018*f-.020*back-.031*front**16);
      v.set(x*r,y,z*(r+(linen ? .011*front : .007*f))).multiplyScalar(scale).add(pivot).applyMatrix4(local);
      pos.push(v.x,v.y,v.z);
      colours.push(colour.x*shade,colour.y*shade,colour.z*shade,1);
      joints.push(chest,neck,0,0); weights.push(1-t,t,0,0);
    }
    for(let k=0;k<stride-1;k++) {
      const j=i*stride+k, next=((i+1)%count)*stride+k;
      indices.push(j,j+1,next,next,j+1,next+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,4));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setIndex(indices); g.computeVertexNormals(); g.userData=facing.geometry.userData;
  facing.geometry=g;
}
