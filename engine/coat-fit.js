import * as T from 'three';
import COATK from './coat-kinds.json' with { type: 'json' };   /* every body whose jacket or coat has sleeves, found by tools/people/coat-kinds.mjs */

const ease = T.MathUtils.smoothstep;
const fitted = new WeakSet();
// Work in metres in the bind pose. Each packed mesh has its own scale.
function unpack(g) {
  const p = g.attributes.position, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { a[3*i] = p.getX(i); a[3*i+1] = p.getY(i); a[3*i+2] = p.getZ(i); }
  const f = new T.BufferAttribute(a, 3); g.setAttribute('position', f); return f;
}
function rest(mesh) {
  const s = mesh.skeleton;
  return new T.Matrix4().multiplyMatrices(s.bones[0].matrixWorld, s.boneInverses[0]);
}

/* the cloth of the coat and what lies on it: boards, straps, sashes, medals and buttons move with the shoulder, or the fit leaves them standing up off it (the Emperor's gold boards, 15 December 2026) */
const GARMENT = /^(base\d*|Coat|Lining|Jacket|Shirt|Lapels|Waistcoat|CollarYoke|Gorget\d*|Epaulet\w*|Regalia|Insignia|Ribbon\d*|Medal\w*|JButtons|Coat_buttons|\w*_?[Bb]elt|\w*[Ss]trap|Sash\w*)(?:_\d+)?$/;
const OFF = typeof location !== 'undefined' && /[?&]nocoatfit\b/.test(location.search);   /* ?nocoatfit shows the shoulders as packed, to compare */
export function fitCoats(scene, name) {
  if (OFF) return;
  const coat = scene.getObjectByName('CoatNeck');
  const late = scene.getObjectByName('CoatCollar');
  // Crowd exports merge garments into the body, so only reshape the
  // silhouette there. Keep the low-detail versions at one draw per mesh.
  const family = String(name || "").split("/").pop().replace(/_(phone|focus|crowd|lo|mid|far)$/, '');
  const early = /^(tk_(redcoat|militia|overseer|clerk)|kh_french|pn_(judge|merchant[123]|barnet|dillon|fetherston|norris))$/.test(family);
  const later = /^(sp_(briggs|clerk|fitton|judge|merchant2?|wylie)|hx_(callendar|clerk|hutchinson|hutton|officer|townman))$/.test(family);
  const suit = /^mb_(vestryman|soldier|deacon|gordon|townman|bogle)$/.test(family) || COATK[family] === 'suit' || COATK[family.replace(/_[bcd]$/, '')] === 'suit';   /* the old fitted suit's raised shoulder cap, a hump when the arms come forward (owner, 15 December 2026); a suit modelled square (coat-kinds.json 'square', the Sangster men in suit 2) is left as built: its shoulder is put right when the body is built (tools/garvey/era.py, "shoulderfix"; owner, 18 December 2026) */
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
    if (!o.isSkinnedMesh || !(GARMENT.test(o.name) || (o.name === 'Collar' && !(coat || late)))) return;
    const g = o.geometry, world = rest(o), local = world.clone().invert();
    let p = g.attributes.position, touched = false;
    for (let i=0; i<p.count; i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(world);
      const x = Math.abs(v.x)/scale, y = (v.y-pivot.y)/scale;
      if (x < .054 || y < -.30 || y > .05) continue;
      const w = ease(x,.054,.238) * ease(y,-.30,-.036);
      const inset = o.material.name === "Skin" ? .024 : 0;
      v.y -= ((late || later ? .022 : .049)+inset)*w*scale;
      v.x *= 1-.036*w;
      v.applyMatrix4(local);
      if (p.normalized && Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) > 1) p = unpack(g);   /* a small piece packed in its own tiny box would be clamped at the box's edge */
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

/* Medals and insignia pinned on a coat move with the coat under them. The Emperor's Regalia (sel_emperor66) had the medals on his chest tied
   to his right arm and his shoulder boards partly to both arms, so when he sat and raised his hands they lifted off the jacket (15 December
   2026). A small stiff piece (a board, a medal) takes the bones of the coat under its middle, so it does not bend; a long one (a cord) follows the
   nearest coat point by point, within 5 cm; a piece tied to the head or neck (a cap badge) is left alone. */
const PINNED = /^(Regalia|Insignia|Medal\w*)(?:_\d+)?$/, COATS = /^(Jacket|Coat)(?:_\d+)?$/;
export function pinToCoat(scene) {
  if (OFF) return;
  const pins = [], coats = []; scene.traverse((o) => { if (!o.isSkinnedMesh) return; if (PINNED.test(o.name)) pins.push(o); else if (COATS.test(o.name)) coats.push(o); });
  if (!pins.length || !coats.length) return;
  scene.updateMatrixWorld(true);
  const pts = []; for (const c of coats) { const p = c.geometry.attributes.position, m = rest(c); for (let i = 0; i < p.count; i++) pts.push([new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(m), c, i]); }
  const v = new T.Vector3();
  const near = (v) => { let best = null, d = 0.05 * 0.05; for (const q of pts) { const e = q[0].distanceToSquared(v); if (e < d) { d = e; best = q; } } return best; };
  for (const o of pins) {
    const g = o.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, m = rest(o), B = o.skeleton.bones;
    const W = []; for (let i = 0; i < p.count; i++) W.push(new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(m));
    /* the pieces of the mesh: points joined by a triangle, or lying on the same spot */
    const up = [...Array(p.count).keys()], find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, join = (a, b) => { up[find(a)] = find(b); };
    const ix = g.index; if (ix) for (let t = 0; t < ix.count; t += 3) { join(ix.getX(t), ix.getX(t + 1)); join(ix.getX(t), ix.getX(t + 2)); }
    const spot = new Map(); W.forEach((w, i) => { const k = `${Math.round(w.x * 1e4)},${Math.round(w.y * 1e4)},${Math.round(w.z * 1e4)}`; if (spot.has(k)) join(i, spot.get(k)); else spot.set(k, i); });
    const parts = new Map(); for (let i = 0; i < p.count; i++) { const r = find(i); if (!parts.has(r)) parts.set(r, []); parts.get(r).push(i); }
    const take = (i, q) => { const [, c, k] = q, ci = c.geometry.attributes.skinIndex, cw = c.geometry.attributes.skinWeight, idx = [], wts = [];
      for (let n = 0; n < 4; n++) { const w = cw.getComponent(k, n), jn = B.indexOf(c.skeleton.bones[ci.getComponent(k, n)]); if (w > 0 && jn < 0) return; idx.push(Math.max(0, jn)); wts.push(w); }
      for (let n = 0; n < 4; n++) { si.setComponent(i, n, idx[n]); sw.setComponent(i, n, wts[n]); } };
    for (const pts_ of parts.values()) {
      const head = pts_.some((i) => { let top = 0, tw = 0; for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (w > tw) { tw = w; top = si.getComponent(i, c); } } return /Head|Neck/.test(B[top]?.name || ''); });
      if (head) continue;      /* a cap badge stays with the head */
      const box = new T.Box3(); pts_.forEach((i) => box.expandByPoint(W[i]));
      if (box.getSize(new T.Vector3()).length() < 0.12) {      /* a small stiff piece (a board, a medal) moves as one, with the coat under its middle */
        const q = near(box.getCenter(new T.Vector3())) || near(W[pts_[0]]); if (q) pts_.forEach((i) => take(i, q));
      } else pts_.forEach((i) => { const q = near(W[i]); if (q) take(i, q); });      /* a long piece (a cord) follows the coat point by point */
    }
    si.needsUpdate = sw.needsUpdate = true;
  }
}

/* Where cloth bends at the shoulder joint, the fake folds of engine/look.js are left off (owner, 18 December 2026: the suit was "lumpy"). The rest pose
   holds the arms out, so a hanging arm reads as a deep bend at the shoulder, and the folds drew a crumpled patch over the top of every sleeve, where real
   cloth lies smooth. A point is marked (attribute foldOff = 1) when it follows the shoulder or the upper arm and not the forearm, in any of its four
   bones (the first try, the first two bones alone, left the patch: those points follow the collarbone and the chest as well); the elbow (upper arm and
   forearm together) and the knees keep their folds. A body without the mark keeps every fold. */
const UPPER = /(Left|Right)(Shoulder|Arm)$/, LOWER = /(Left|Right)ForeArm$/;
function markMesh(o) {
  const g = o.geometry, si = g && g.attributes.skinIndex, sw = g && g.attributes.skinWeight; if (!si || !sw || !o.skeleton || g.attributes.foldOff) return;
  const kind = o.skeleton.bones.map((b) => UPPER.test(b.name) ? 1 : LOWER.test(b.name) ? 2 : 0);
  const off = new Float32Array(si.count); let any = false;
  for (let i = 0; i < si.count; i++) { let up = false, low = false;
    for (let k = 0; k < 4; k++) { if (sw.getComponent(i, k) <= 0) continue; const c = kind[si.getComponent(i, k)]; if (c === 1) up = true; else if (c === 2) low = true; }
    if (up && !low) { off[i] = 1; any = true; } }
  if (any) g.setAttribute('foldOff', new T.BufferAttribute(off, 1));
}
export function markShoulderFolds(scene) { scene.traverse((o) => { if (o.isSkinnedMesh) markMesh(o); }); }
/* and every skinned mesh the moment it is bound to its skeleton, as engine/hands.js does: a body joined into one piece (engine/joinbody.js) is a new geometry */
{ const bind = T.SkinnedMesh.prototype.bind; T.SkinnedMesh.prototype.bind = function (skeleton, bindMatrix) { bind.call(this, skeleton, bindMatrix); try { markMesh(this); } catch (e) { /* a body that cannot be read keeps its folds */ } }; }
