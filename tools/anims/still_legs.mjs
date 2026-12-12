// Give a clip the still legs of another clip (its first frame), keeping everything above the hips:
//   node tools/anims/still_legs.mjs SitType SitIdle [shared/models/anims.js]
// Why (owner, 12 December 2026): Mixamo's "Typing" was made on a character with longer legs on a higher seat, so on our bodies her
// feet hung 13 to 20 cm off the floor. The typing is all in the arms, hands, back and head; the legs of a seated clip that reaches the
// floor (SitIdle) are held still under her instead. Run it again after add_clips.mjs replaces the clip.
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { packJs } from './clean_clips.mjs';

const [clip, from, lib = 'shared/models/anims.js'] = process.argv.slice(2);
if (!clip || !from) { console.log('usage: node tools/anims/still_legs.mjs <clip> <from clip> [shared/models/anims.js]'); process.exit(1); }
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.readBinary(new Uint8Array(Buffer.from(fs.readFileSync(lib, 'utf8').match(/="([A-Za-z0-9+/=]+)";/)[1], 'base64')));
const R = doc.getRoot(), buffer = R.listBuffers()[0];
const A = R.listAnimations().find((a) => a.getName() === clip), F = R.listAnimations().find((a) => a.getName() === from);
if (!A || !F) { console.log(`no clip ${A ? from : clip}`); process.exit(1); }
const LEG = /(UpLeg|Leg|Foot|ToeBase|Toe_End)$/;
const first = new Map(F.listChannels().filter((c) => LEG.test(c.getTargetNode().getName()) && c.getTargetPath() === 'rotation').map((c) => [c.getTargetNode().getName(), c.getSampler().getOutput().getElement(0, [])]));
let n = 0;
for (const c of A.listChannels()) {
  const bone = c.getTargetNode().getName(); if (!LEG.test(bone) || c.getTargetPath() !== 'rotation' || !first.has(bone)) continue;
  const s = c.getSampler(), inp = s.getInput(), out = s.getOutput(), q = first.get(bone), end = inp.getElement(inp.getCount() - 1, [])[0];
  s.setInput(doc.createAccessor().setArray(new Float32Array([0, end])).setType('SCALAR').setBuffer(buffer));
  s.setOutput(doc.createAccessor().setArray(new Float32Array([...q, ...q])).setType('VEC4').setBuffer(buffer)).setInterpolation('LINEAR');
  if (!inp.listParents().some((p) => p !== R && p !== s)) inp.dispose();
  if (!out.listParents().some((p) => p !== R && p !== s)) out.dispose();
  n++;
}
fs.writeFileSync(lib, packJs('anims', await io.writeBinary(doc)));
console.log(`${clip}: ${n} leg channels held at ${from}'s first frame -> ${lib} (${Math.round(fs.statSync(lib).size / 1024)} KB)`);
