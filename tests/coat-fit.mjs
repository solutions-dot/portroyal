import { portrait } from '../engine/portrait.js';
import { createFaces } from '../engine/face.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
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

function mockImages(t) {
  // Skip browser image decoding during this geometry-only test.
  for (const [key, value] of Object.entries({self:globalThis, createImageBitmap:async () => ({})})) {
    if (key in globalThis) continue;
    globalThis[key] = value;
    t.after(() => { delete globalThis[key]; });
  }
}

test('fitted collars stay near the neck, with unchanged head shading and a single shoulder adjustment', async (t) => {
  mockImages(t);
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

test('portrait fitting preserves the animated eyelids and gaze', async (t) => {
  mockImages(t);
  const { scene } = await asset('soldier');
  const face = scene.getObjectByName('Face_2').geometry;
  const rest = face.attributes.position.array.slice();
  portrait(scene, 'soldier');
  assert.notDeepEqual(face.attributes.position.array, rest);
  const fitted = face.attributes.position.array.slice();
  portrait(scene, 'soldier');
  assert.deepEqual(face.attributes.position.array, fitted);
  const faces = createFaces({raf:null, rnd:()=>.75});
  faces.listen(scene);
  let blink=0, gaze=0;
  for(let i=0;i<240;i++) {
    faces.tick(1/60);
    const s=faces.state(scene);
    blink=Math.max(blink,s.Blink);
    gaze=Math.max(gaze,Math.abs(s.LookX));
  }
  assert.ok(blink>.98 && gaze>.02 && faces.state(scene).Blink===0);
});

test('every body in a sleeved jacket is listed for the shoulder fit (engine/coat-kinds.json)', () => {
  /* the raised shoulder cap shows as a hump when the arms come forward, in any game: tools/people/coat-kinds.mjs lists them all */
  const kinds = JSON.parse(readFileSync(new URL('../engine/coat-kinds.json', import.meta.url), 'utf8'));
  const missing = [];
  for (const g of readdirSync(new URL('../games/', import.meta.url))) {
    const dir = new URL(`../games/${g}/site/models/`, import.meta.url); if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.js') || /^(anims|tex_)/.test(f) || /_(phone|crowd|lo|focus|mid|far)\.js$/.test(f)) continue;
      const m = readFileSync(new URL(f, dir), 'utf8').match(/Z2xU[A-Za-z0-9+/=]+/); if (!m) continue;
      const b = Buffer.from(m[0], 'base64'); if (b.readUInt32LE(0) !== 0x46546c67) continue;
      let names; try { names = JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString()).nodes.map((n) => n.name || ''); } catch { continue; }
      if (names.includes('Jacket') && !names.includes('CoatNeck') && !names.includes('CoatCollar') && !kinds[f.slice(0, -3)]) missing.push(`${g}/${f}`);
    }
  }
  assert.deepEqual(missing, [], 'run node tools/people/coat-kinds.mjs');
});
