import { Vector3, Quaternion, Box3 } from 'three';
import { beginPoseCorrection, endPoseCorrection, clearPoseCorrection } from './bone-pose.js';

// A seated animation is anchored by its pelvis, rather than by its toes.
// Coordinates belong to the model's parent, so a seat can travel with a train.
const hip = new Vector3(), delta = new Vector3();
const seatedLegs = new WeakMap();
function clearSeatLegs(model) {
  const legs = seatedLegs.get(model);
  if (!legs) return;
  clearPoseCorrection(legs.bones);
  seatedLegs.delete(model);
}
function getSeatLegs(model) {
  let legs = seatedLegs.get(model);
  if (!legs) {
    const pairs = ['Left', 'Right'].map(side => ({
      side,
      knee: model.getObjectByName('mixamorig' + side + 'Leg'),
      foot: model.getObjectByName('mixamorig' + side + 'Foot'),
    })).filter(({ knee, foot }) => knee && foot);
    legs = { pairs, bones: pairs.flatMap(({knee, foot}) => [knee, foot]) };
    seatedLegs.set(model, legs);
  }
  return legs;
}
export function anchorSeat(model) {
  const seat=model.userData.seatAnchor;
  if (!seat) { clearSeatLegs(model); return; }
  const bone=model.getObjectByName('mixamorigHips');
  if (!bone) return;
  const legs = model.userData.noKneeBend ? null : getSeatLegs(model);
  if (legs) beginPoseCorrection(legs.bones);
  else clearSeatLegs(model);
  const settle = seat.settle;
  let progress = 1;
  if (settle) {
    const t = Math.max(0, Math.min(1, (model.userData.anim.mx.time - settle.start) / settle.duration));
    progress = t * t * (3 - 2 * t);
    if (t === 1) delete seat.settle;
  }
  if (seat.ry !== undefined) {
    model.rotation.y = seat.ry;
    if (settle && progress < 1) {
      const turn = seat.ry - settle.yaw;
      model.rotation.y -= (1 - progress) * Math.atan2(Math.sin(turn), Math.cos(turn));
    }
  }
  model.updateMatrixWorld(true);bone.getWorldPosition(hip);
  if(model.parent)model.parent.worldToLocal(hip);
  let lift=seat.lift;
  if(lift===undefined){
    lift=.12*model.scale.y; const fwd=new Vector3(0,0,1).applyQuaternion(model.quaternion),pos=new Vector3();let pelvis=Infinity,feet=Infinity,cloth=Infinity;
    model.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;const mat=o.material.name||'';if(!/Skin|Breeches|Skirt|Shoes|Sole/.test(mat))return;o.skeleton.update();const a=o.geometry.attributes.position,step=Math.max(1,Math.floor(a.count/600));for(let i=0;i<a.count;i+=step){o.getVertexPosition(i,pos);pos.applyMatrix4(o.matrixWorld);if(model.parent)model.parent.worldToLocal(pos);const dx=pos.x-hip.x,dz=pos.z-hip.z,ahead=dx*fwd.x+dz*fwd.z,side=Math.abs(dx*fwd.z-dz*fwd.x);if(side<.22*model.scale.x&&ahead>-.18&&ahead<-.03&&pos.y>hip.y-.3*model.scale.y&&pos.y<hip.y-.04){if(/Breeches|Skirt/.test(mat))cloth=Math.min(cloth,pos.y);else pelvis=Math.min(pelvis,pos.y);}if(/Shoes|Sole/.test(mat))feet=Math.min(feet,pos.y);}});
    if(isFinite(cloth))pelvis=cloth;   /* the seat of the trousers or skirt: bare skin here was often a hand hanging beside the hips, which lifted people 30 cm (17 November 2026) */
    if(isFinite(pelvis))lift=Math.max(lift,hip.y-pelvis-.005);
    /* The pelvis rests on the seat. The feet used to lift the whole body too, when the clip's legs hang longer than the seat is high, and then people
       floated 12 cm over a bench (owner, 17 November 2026). Now the knees bend instead (bendKnees, below). */
    lift=Math.min(.29*model.scale.y,lift);
    const ac=model.userData.anim,cur=ac?.cur;if(cur?.time>.5&&!(cur.getEffectiveWeight&&cur.getEffectiveWeight()<.999)&&!ac.mx?._actions?.some(a=>a!==cur&&a.isRunning()&&a.getEffectiveWeight()>.001))seat.lift=lift;   /* kept only once the sit has fully taken over: measured in the middle of the blend from standing, it held people 30 cm up (17 November 2026) */
  }
  delta.set(seat.x===undefined?0:seat.x-hip.x,seat.top+lift-hip.y,seat.z===undefined?0:seat.z-hip.z);
  if (settle && progress < 1) model.position.lerpVectors(settle.from, delta.add(model.position), progress);
  else model.position.add(delta);
  model.updateMatrixWorld(true);
  if (legs) {
    bendKnees(model, legs.pairs);
    endPoseCorrection(legs.bones);
  }
}

/* A seated person whose clip hangs the feet below the floor bends each knee until the sole just reaches the floor.
   A seat with a solid base can request feetForward to put the shoes in the space ahead of it.
   The ankle-to-sole height is measured once per body. The pose guard prevents the correction piling up on unchanged mixer tracks. */
const kq=new Quaternion(),kA=new Vector3(),kK=new Vector3(),kAx=new Vector3(),kF=new Vector3(),kV=new Vector3();
function bendKnees(model, pairs){
  const U=model.userData;
  /* how far each foot's lowest point (toe or heel) lies below its ankle, measured once the sit has fully taken over (the seat lift is kept then):
     a standing foot gave 8 cm, but a sitting foot with its toes pointed lies lower, and the shoes went 5 cm into a carriage floor (17 November 2026) */
  let drop=U.soleDrop;
  if(!drop){const fb={Left:model.getObjectByName('mixamorigLeftFoot'),Right:model.getObjectByName('mixamorigRightFoot')},d={Left:.08*model.scale.y,Right:.08*model.scale.y};
    if(fb.Left&&fb.Right){const ank={Left:fb.Left.getWorldPosition(new Vector3()),Right:fb.Right.getWorldPosition(new Vector3())},lo={Left:Infinity,Right:Infinity};
      model.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||!/Shoes|Sole/.test(o.material.name||''))return;o.skeleton.update();const a=o.geometry.attributes.position,step=Math.max(1,Math.floor(a.count/500));for(let i=0;i<a.count;i+=step){o.getVertexPosition(i,kV);kV.applyMatrix4(o.matrixWorld);const sd=kV.distanceToSquared(ank.Left)<kV.distanceToSquared(ank.Right)?'Left':'Right';lo[sd]=Math.min(lo[sd],kV.y);}});
      for(const sd of['Left','Right'])if(isFinite(lo[sd])&&ank[sd].y-lo[sd]>0&&ank[sd].y-lo[sd]<.3)d[sd]=ank[sd].y-lo[sd];}
    if(model.userData.seatAnchor?.lift!==undefined)U.soleDrop=d;drop=d;}
  const fy=U.seatAnchor?.floor??(U.ground||0);   /* seat.floor: the height of a raised floor under the feet (a veranda slab), where it is not the ground */
  const floor=model.parent?model.parent.localToWorld(kV.set(0,fy,0)).y:fy;
  kF.set(0,0,1).transformDirection(model.matrixWorld);kF.y=0;kF.normalize();kAx.set(kF.z,0,-kF.x);   /* the axis across the body (to its left) */
  for(const { side, knee, foot } of pairs){
    knee.getWorldPosition(kK);foot.getWorldPosition(kA);const want=floor+drop[side]+.005;if(kA.y>=want)continue;
    const v=kA.clone().sub(kK),len=v.length();if(kK.y-want>len-.01)continue;   /* the floor is out of reach even with the shin straight down */
    /* Turn the shin about the axis across the body until the ankle clears the floor. */
    let best=0;const forward=!!U.seatAnchor.feetForward;
    for(const sg of[1,-1]){
      kq.setFromAxisAngle(kAx,sg*.3);
      if((kV.copy(v).applyQuaternion(kq).dot(kF)>v.dot(kF))!==forward)continue;
      kq.setFromAxisAngle(kAx,sg*1.6);
      if(kK.y+kV.copy(v).applyQuaternion(kq).y<want)continue;
      let a=0,b=1.6;
      for(let i=0;i<18;i++){const m=(a+b)/2;kq.setFromAxisAngle(kAx,sg*m);if(kK.y+kV.copy(v).applyQuaternion(kq).y<want)a=m;else b=m;}
      best=sg*b;break;
    }
    if(!best)continue;
    const pq=knee.parent.getWorldQuaternion(new Quaternion());kq.setFromAxisAngle(kAx,best);knee.quaternion.premultiply(pq.clone().invert().multiply(kq).multiply(pq));knee.updateMatrixWorld(true);
    const fq=foot.parent.getWorldQuaternion(new Quaternion()),kqi=kq.clone().invert();foot.quaternion.premultiply(fq.clone().invert().multiply(kqi).multiply(fq));foot.updateMatrixWorld(true);   /* the foot keeps its angle to the floor: turned with the shin, its toes went 5 cm through a carriage floor */
  }
}

// Test a swept disc against furniture rectangles, including segment interiors.
// Checking only the destination misses a thin obstacle or a long frame.
export function segmentHitsWall(a,b,w,r=0) {
  let lo=0,hi=1;
  for(const [p,d,min,max]of [[a[0],b[0]-a[0],w[0]-r,w[2]+r],[a[1],b[1]-a[1],w[1]-r,w[3]+r]]){
    if(Math.abs(d)<1e-9){if(p<=min||p>=max)return false;continue;}
    let t0=(min-p)/d,t1=(max-p)/d;if(t0>t1)[t0,t1]=[t1,t0];lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>=hi)return false;
  }
  return hi>0&&lo<1;
}
export function routeIssues(id,path,walls,r=.24,loop=true) {
  const out=[];for(let i=0;i<path.length-(loop?0:1);i++){const a=path[i],b=path[(i+1)%path.length];const w=walls.find(w=>segmentHitsWall(a,b,w,r));if(w)out.push(`${id} route ${i+1} crosses furniture [${w.join(',')}]`);}return out;
}
export function slideWalls(from,to,walls,r=.25) {
  const result=from.slice(),steps=Math.max(1,Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.1)),dx=(to[0]-from[0])/steps,dz=(to[1]-from[1])/steps;
  for(let i=0;i<steps;i++)for(const [axis,d]of [[0,dx],[1,dz]]){const next=result.slice();next[axis]+=d;if(!walls.some(w=>segmentHitsWall(result,next,w,r)))result[axis]=next[axis];}
  return result;
}

// Check actual furniture boxes as well as the walking walls. Otherwise an
// omitted collision rectangle makes the route check pass through a table.
export function furnitureRouteIssues(id,path,snap,ground=0,r=.22,loop=true) {
  const out=[];
  for(const m of snap){if(!m.lb||!m.inv)continue;const size=m.b.getSize(new Vector3());if(size.x>30||size.z>30||m.b.max.y<ground+.2||m.b.min.y>ground+1.45||size.y<.025)continue;
    if(!routeIssues(id,path,[[m.b.min.x,m.b.min.z,m.b.max.x,m.b.max.z]],r,loop).length)continue;
    const local=path.map(([x,z])=>new Vector3(x,ground+.6,z).applyMatrix4(m.inv)).map(q=>[q.x,q.z]);
    const wall=[m.lb.min.x,m.lb.min.z,m.lb.max.x,m.lb.max.z];
    if(routeIssues(id,local,[wall],r/m.sc,loop).length)out.push(`${id} crosses a ${size.x.toFixed(2)} x ${size.z.toFixed(2)} furniture box at (${m.b.min.x.toFixed(1)},${m.b.min.z.toFixed(1)})`);
  }
  return out;
}

// Visibility graph around nearby furniture. Followers use a short route rather
// than aiming straight through a table to reach the player on its other side.
export function walkRoute(a,b,walls,r=.22,bounds) {
  const clear=(p,q)=>!walls.some(w=>segmentHitsWall(p,q,w,r));if(clear(a,b))return [b.slice()];
  const near=walls.filter(w=>w[2]>Math.min(a[0],b[0])-3&&w[0]<Math.max(a[0],b[0])+3&&w[3]>Math.min(a[1],b[1])-3&&w[1]<Math.max(a[1],b[1])+3),pts=[a,b];
  const free=p=>(!bounds||(p[0]>=bounds.x0&&p[0]<=bounds.x1&&p[1]>=bounds.z0&&p[1]<=bounds.z1))&&!walls.some(w=>p[0]>w[0]-r&&p[0]<w[2]+r&&p[1]>w[1]-r&&p[1]<w[3]+r);
  for(const w of near)for(const x of [w[0]-r-.02,w[2]+r+.02])for(const z of [w[1]-r-.02,w[3]+r+.02])if(free([x,z]))pts.push([x,z]);
  const dist=pts.map(()=>Infinity),prev=pts.map(()=>-1),seen=new Set();dist[0]=0;
  for(let pass=0;pass<pts.length;pass++){let at=-1;for(let i=0;i<pts.length;i++)if(!seen.has(i)&&(at<0||dist[i]<dist[at]))at=i;if(at<0||!isFinite(dist[at]))break;if(at===1){const path=[];for(let i=1;i!==0;i=prev[i])path.unshift(pts[i]);return path;}seen.add(at);for(let j=0;j<pts.length;j++){if(seen.has(j)||j===at)continue;const next=dist[at]+Math.hypot(pts[j][0]-pts[at][0],pts[j][1]-pts[at][1]);if(next<dist[j]&&clear(pts[at],pts[j])){dist[j]=next;prev[j]=at;}}}
  return [];
}

/* A walking wall for a solid thing that stands on the ground (a crate, a barrel, a bush, a pile of goods), so you walk round it, not through it
   (engine/audit.js auditInTheWay reports one you can walk into). The wall is the thing's footprint in the parent's frame (the place, built at the origin)
   grown by the player's own width (pad, 0.2 m). The box is each piece's own box turned with it, as the audit's snapshot measures (snapMeshes), so a turned
   hamper's wall covers what the audit sees. Pass walls to add it there; it is returned too, so a thing that is later carried away can take its wall with it
   (unwall). Shared by every game, 6 December 2026 (Kendal's open places had 30 such things). */
export function propWall(obj, walls = null, pad = 0.2) {
  obj.updateWorldMatrix(true, true); const b = new Box3().setFromObject(obj), w = [b.min.x - pad, b.min.z - pad, b.max.x + pad, b.max.z + pad];
  if (walls) walls.push(w); return w;
}
export function unwall(walls, w) { const i = walls.indexOf(w); if (i >= 0) walls.splice(i, 1); }

/* standSpot(n, blocked, others): where a player stands to talk to n, as a child walks up: in front of them (their facing, n.ry or the model's turn),
   a step away, sweeping round in 30 degree steps and trying a few distances, never inside a wall or another person. `blocked(x, z, r)` is the game's
   own test; `others` are the people to keep clear of. Returns [x, z], or null when every spot is taken. Every game's talk checks and review scripts
   stand the player here (the checks adapter's talkTo, tools/review/story-shots.mjs), so one rule decides where a talk is seen from (12 December 2026). */
export function standSpot(n, blocked, others = [], radii = [1.3, 1.6, 1.0, 2.0]) {
  const ry = n.ry ?? n.m?.rotation?.y ?? 0;
  for (const r of radii) for (let k = 0; k < 12; k++) {
    const a = ry + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 6), x = n.x + Math.sin(a) * r, z = n.z + Math.cos(a) * r;
    if (!blocked(x, z, 0.4) && !others.some((o) => o !== n && Math.hypot(o.x - x, o.z - z) < 0.7)) return [x, z];
  }
  return null;
}

/* frontOf(n, player, d): a seated person cannot turn to face you, so a talk begun from behind them showed only the back of a head or a hat (Kendal's
   coach, 13 December 2026: Gran in the seat ahead of you, seen from the aisle behind). When the player is not in front of a seated speaker, this gives
   the place d metres in front of them, on the line they face; the game clamps it into its bounds (an aisle) and stands the player there as the talk
   opens. null when the player is already in front. */
export function frontOf(n, player, d = 0.95) {
  const ry = n.ry ?? n.m?.rotation?.y ?? 0, fx = Math.sin(ry), fz = Math.cos(ry);
  if ((player.x - n.x) * fx + (player.z - n.z) * fz > 0.3) return null;
  return [n.x + fx * d, n.z + fz * d];
}

/* useSpot(a, from, blocked): where a player stands to use a thing at (a.x, a.z) that answers within a.r metres (a table, a hatch, a notice): back from it
   toward where they came from, about two thirds of the way to the edge of its reach, sweeping round when that is inside a wall. Review scripts and the
   checks adapter stand the player here before they press the action, as a child walks up, so a close-up framed from the player (frameOf) has a real
   direction to come from (13 December 2026, Garvey: a review hook stood the player on the Declaration's own spot, and its close-up showed bare wood). */
export function useSpot(a, from, blocked = () => false) {
  const r = Math.max(0.7, (a.r || 1.2) * 0.65), a0 = from ? Math.atan2(from.x - a.x, from.z - a.z) : (a.ry ?? 0);
  for (const d of [r, r * 0.8, r * 1.15]) for (let k = 0; k < 12; k++) {
    const t = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 6), x = a.x + Math.sin(t) * d, z = a.z + Math.cos(t) * d;
    if (!blocked(x, z, 0.3)) return [x, z];
  }
  return [a.x, a.z];
}
