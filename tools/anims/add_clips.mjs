// Add freshly retargeted clips to the packed library without rebuilding the whole of it:
//   ANIMS_OUT=build/anims_new.glb <python with bpy> tools/anims/retarget_clips.py new.json   # only the new clips
//   node tools/anims/add_clips.mjs build/anims_new.glb                                      # adds (or replaces) them in shared/models/anims.js
// Why (29 November 2026): a full retarget in a newer Blender read the oldest source files (the abba_*.fbx exports, saved with a skin) as a still
// pose, so every old clip came out frozen. The packed library already holds those clips correctly; this keeps them as they are and only adds
// the new ones, cleaned the same way as optimize_clips.mjs (tools/anims/clean_clips.mjs). Check afterwards with
//   node tools/anims/check_clips.mjs --vs <the old anims.js>   (old clips must show 0 or near 0 degrees against themselves).
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { cleanClips, packJs } from './clean_clips.mjs';

const [newGlb, lib = 'shared/models/anims.js'] = process.argv.slice(2);
if (!newGlb) { console.log('usage: node tools/anims/add_clips.mjs build/anims_new.glb [shared/models/anims.js]'); process.exit(1); }
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const b64 = fs.readFileSync(lib, 'utf8').match(/="([A-Za-z0-9+/=]+)";/)[1];
const base = await io.readBinary(new Uint8Array(Buffer.from(b64, 'base64')));
const { bin } = await cleanClips(newGlb);
const add = await io.readBinary(bin);

const R = base.getRoot(), nodes = new Map(R.listNodes().map((n) => [n.getName(), n])), buffer = R.listBuffers()[0];
const copy = (acc) => base.createAccessor().setArray(acc.getArray().slice()).setType(acc.getType()).setNormalized(acc.getNormalized()).setBuffer(buffer);
let added = 0, replaced = 0;
for (const a of add.getRoot().listAnimations()) {
  const name = a.getName(), old = R.listAnimations().find((x) => x.getName() === name);
  if (old) { for (const c of old.listChannels()) c.dispose(); for (const s of old.listSamplers()) s.dispose(); old.dispose(); replaced++; } else added++;
  const anim = base.createAnimation(name);
  for (const c of a.listChannels()) {
    const target = nodes.get(c.getTargetNode()?.getName()); if (!target) { console.warn(`${name}: no bone ${c.getTargetNode()?.getName()} in the library, channel left out`); continue; }
    const s = c.getSampler(), ns = base.createAnimationSampler().setInput(copy(s.getInput())).setOutput(copy(s.getOutput())).setInterpolation(s.getInterpolation());
    anim.addSampler(ns).addChannel(base.createAnimationChannel().setTargetNode(target).setTargetPath(c.getTargetPath()).setSampler(ns));
  }
}
fs.writeFileSync(lib, packJs('anims', await io.writeBinary(base)));
console.log(`${lib}: ${R.listAnimations().length} clips (${added} added, ${replaced} replaced), ${Math.round(fs.statSync(lib).size / 1024)} KB`);
