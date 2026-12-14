import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {dressChild} from '../engine/child-looks.js';
import {dressPeriodCast,fitBoyShoulders} from '../engine/period-trim.js';

test('six child profiles preserve the template, rig and expression targets', async t=>{
  for (const [key,value] of Object.entries({self:globalThis,createImageBitmap:async()=>({})})) {
    if(key in globalThis) continue;
    globalThis[key]=value;
    t.after(()=>{delete globalThis[key];});
  }
  for(const name of ['sel_boy66_crowd','sel_girl66_crowd']){
    const file=new URL('../games/independence/site/models/'+name+'.js',import.meta.url);
    const raw=readFileSync(file,'utf8').match(/Z2xU[A-Za-z0-9+/=]+/)[0];
    const model=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(Uint8Array.from(Buffer.from(raw,'base64')).buffer,'');
    const body=model.scene.getObjectByName('base').geometry;
    const heights=()=>Array.from({length:body.attributes.position.count},(_,i)=>body.attributes.position.getY(i));
    const beforeFit=heights();
    fitBoyShoulders(model.scene,name);
    const afterFit=heights();
    if(name.includes('boy'))assert.notDeepEqual(afterFit,beforeFit);
    else assert.deepEqual(afterFit,beforeFit);
    fitBoyShoulders(model.scene,name);
    assert.deepEqual(heights(),afterFit);
    dressPeriodCast(model,name);
    const original=model.scene.getObjectByName('base').geometry;
    const {color,_tint}=original.attributes, before=color.array.slice();
    const children=[0,1,2,3,4,5,0].map(id=>{
      const child=clone(model.scene);
      dressChild(child,name,id);
      const g=child.getObjectByName('base').geometry;
      assert.equal(g.attributes.skinWeight,original.attributes.skinWeight);
      assert.equal(g.morphAttributes,original.morphAttributes);
      assert.equal(g.attributes._tint,_tint);
      return g;
    });
    assert.equal(children[0],children[6]);
    assert.equal(new Set(children.map(g=>Buffer.from(g.attributes.color.array.buffer).toString('base64'))).size,6);
    assert.equal(new Set(children.map(g=>Buffer.from(g.attributes.position.array.buffer).toString('base64'))).size,6);
    assert.deepEqual(color.array,before);
  }
});

import {BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial} from 'three';
import {dressHistoricalChild} from '../engine/child-looks.js';
import {harbourTrim,runningRig} from '../engine/ship-trim.js';

test('historical crowd clothing preserves skin, shadows and authored tints',()=>{
  const geo=new BufferGeometry();
  const colors=[169,159,132,130,125,102,170,160,133,107,46,22,108,47,23,99,43,22];
  const original=new Float32BufferAttribute(colors.map(v=>v/255),3);
  geo.setAttribute('color',original); geo.setIndex([0,1,2,3,4,5]);
  const mat=new MeshStandardMaterial({vertexColors:true}); mat.name='Crowd';
  function outfit(base,id,tint){
    const m=new Mesh(geo,mat);
    dressHistoricalChild(m,{base,id,tint},'windrush');
    return m.geometry;
  }
  const g=outfit('wr_kboy48_phone',1);
  assert.notEqual(g,geo);
  assert.equal(g,outfit('wr_kboy48_crowd',1));
  assert.notEqual(g,outfit('wr_kboy48_phone',2));
  assert.equal(outfit('wr_kboy48_phone',1,{Crowd:0}),geo);
  assert.equal(outfit('adult',1),geo);
  assert.deepEqual(g.attributes.color.array.slice(9),original.array.slice(9));
  assert.ok(g.attributes.color.getX(1)<g.attributes.color.getX(0));
});

test('fixed ship trim moves with its parent and batches both sides',()=>{
  for(const kind of ['merchant','sloop','mast']){
    const parent=new Group();
    if(kind==='mast'){
      const rig=runningRig(parent);
      for(const side of [1,-1])rig.side([[side,1,0],[side,1,1]],[[0,6,0],[0,6,1]]);
      rig.build();
    }else harbourTrim(parent,kind);
    assert.equal(parent.children.length,1);
    const mesh=parent.children[0], g=mesh.geometry;
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
    assert.ok(g.index.count>0 && g.index.array.every(i=>i<g.attributes.position.count));
    parent.rotation.z=.2; parent.position.y=.45; parent.updateMatrixWorld(true);
    assert.ok(mesh.matrixWorld.equals(parent.matrixWorld));
  }
});
