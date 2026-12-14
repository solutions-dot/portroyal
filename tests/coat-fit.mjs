import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AnimationMixer, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { fitCoats } from '../engine/coat-fit.js';
import { fitRig } from '../engine/anim.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function asset(name) {
  const file = new URL('../games/port-royal/site/models/' + name + '.js', import.meta.url);
  const data = readFileSync(file,'utf8').match(/Z2xU[A-Za-z0-9+/=]+/)[0];
  return loader.parseAsync(Uint8Array.from(Buffer.from(data,'base64')).buffer,'');
}

test('fitted collars stay near the neck, with unchanged head shading and a single shoulder adjustment', async (t) => {
  // Skip browser image decoding during this geometry-only test.
  for (const [key, value] of Object.entries({self:globalThis, createImageBitmap:async () => ({})})) {
    if (key in globalThis) continue;
    globalThis[key] = value;
    t.after(() => { delete globalThis[key]; });
  }
  const { animations } = await asset('anims');
  for (const name of ['soldier','heath']) {
    const { scene } = await asset(name);
    const body = scene.getObjectByName('base').geometry.attributes;
    const normals = body.normal.array.slice();
    const coat = scene.getObjectByName('Coat').geometry.attributes.position;
    const before = coat.array.slice();
    fitCoats(scene,name);
    assert.deepEqual(body.normal.array,normals);
    assert.notDeepEqual(coat.array,before);
    const after = coat.array.slice();
    fitCoats(scene,name);
    assert.deepEqual(coat.array,after);
    fitRig(scene);
    const mixer = new AnimationMixer(scene);
    const neck = scene.getObjectByName('mixamorigNeck');
    for (const key of ['Idle','Walk','Cheer','LookAround']) {
      const action = mixer.clipAction(animations.find(c=>c.name===key)).play();
      for (const t of [.1,.5,.8]) {
        mixer.setTime(t);
        scene.updateMatrixWorld(true);
        const centre = neck.getWorldPosition(new Vector3()), v = new Vector3();
        for (const part of ['Collar','CoatNeck']) {
          const mesh = scene.getObjectByName(part);
          for (let i=0;i<mesh.geometry.attributes.position.count;i++) {
            mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
            assert.ok(v.distanceTo(centre)<.16, name+' '+key+' '+part);
          }
        }
      }
      action.stop();
    }
  }
});
