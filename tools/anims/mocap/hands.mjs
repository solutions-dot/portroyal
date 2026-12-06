/* tools/anims/mocap/hands.mjs: give captured clips a hand.

   The captures have no fingers, so a baked clip holds every finger at the rig's rest: flat, straight and spread, which reads as a claw once the wrist bends (owner,
   6 December 2026, of the run: "makes the hands look broken"). Our library clips keep a pose for each finger's knuckle and the thumb's first joint, and the engine
   relaxes those for every clip it plays (engine/anim.js relaxHands, restFingers). So each captured clip takes its knuckles from a library clip that fits it: the plain
   Idle's relaxed hand for standing and walking, the Run's loose fist for a run. The pose is that clip's mean over its length, held still.

   setHands(glbPath, { McRunNeutral: 'Run', ... }, library = 'shared/models/anims.js') rewrites the baked file in place. */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { readFileSync } from 'node:fs';

export const HAND = /^mixamorig:?(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)1$/;
export const handFor = (c) => c.hands || (c.action === 'run' ? 'Run' : 'Idle');

async function io() { await MeshoptDecoder.ready; return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }); }
/* a library clip's mean knuckle rotations: { 'LeftHandIndex1': [x, y, z, w], ... } */
export async function libraryHand(name, library = 'shared/models/anims.js') {
  const m = readFileSync(library, 'utf8').match(/\["([^"]+)"\]="([A-Za-z0-9+/=]{200,})"/), doc = await (await io()).readBinary(new Uint8Array(Buffer.from(m[2], 'base64')));
  const a = doc.getRoot().listAnimations().find((x) => x.getName() === name); if (!a) throw new Error(`the library has no clip ${name} to take a hand from`);
  const out = {};
  for (const c of a.listChannels()) { const n = c.getTargetNode().getName(); if (!HAND.test(n) || c.getTargetPath() !== 'rotation') continue;
    const acc = c.getSampler().getOutput(), raw = acc.getArray(), div = acc.getNormalized() ? (raw instanceof Int16Array ? 32767 : raw instanceof Int8Array ? 127 : 1) : 1, s = [0, 0, 0, 0];
    let first = null; for (let i = 0; i < raw.length; i += 4) { const q = [0, 1, 2, 3].map((k) => Math.max(-1, raw[i + k] / div)); if (!first) first = q; const sg = q[0] * first[0] + q[1] * first[1] + q[2] * first[2] + q[3] * first[3] < 0 ? -1 : 1; for (let k = 0; k < 4; k++) s[k] += q[k] * sg; }
    const l = Math.hypot(...s) || 1; out[n.replace(/^mixamorig:?/, '')] = s.map((x) => x / l); }
  return out;
}
export async function setHands(glb, which, library) {
  const IO = await io(), doc = await IO.read(glb), cache = {}, said = [];
  for (const a of doc.getRoot().listAnimations()) { const src = which[a.getName()]; if (!src) continue; const pose = cache[src] || (cache[src] = await libraryHand(src, library));
    let n = 0; for (const c of a.listChannels()) { const name = c.getTargetNode().getName().replace(/^mixamorig:?/, ''), q = pose[name]; if (!q || c.getTargetPath() !== 'rotation') continue;
      const out = c.getSampler().getOutput(), v = new Float32Array(out.getCount() * 4); for (let i = 0; i < v.length; i += 4) v.set(q, i);
      c.getSampler().setOutput(doc.createAccessor().setType('VEC4').setArray(v).setBuffer(out.getBuffer())); n++; }   /* a new accessor each: an output may be shared with another channel */
    said.push(`${a.getName()}: hand from ${src} (${n} joints)`); }
  await IO.write(glb, doc); return said;
}
