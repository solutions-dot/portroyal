// Make a small pack of a few clips out of a bigger pack, so a game that needs one clip does not ship the whole set.
//   node tools/anims/extract-clips.mjs <in.js> <packName> <out.js> <Clip,Clip,...>
// The input is a pack written by packJs() (clean_clips.mjs): a base64 glb on one line. Every other animation is dropped.
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { packJs } from './clean_clips.mjs';
const [inp, name, out, list] = process.argv.slice(2), keep = new Set(list.split(','));
const b64 = /="([A-Za-z0-9+/=]+)";?\s*$/.exec(fs.readFileSync(inp, 'utf8'))[1];
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), doc = await io.readBinary(new Uint8Array(Buffer.from(b64, 'base64')));
for (const a of doc.getRoot().listAnimations()) if (!keep.has(a.getName())) a.dispose();
await doc.transform(prune({ keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
const names = doc.getRoot().listAnimations().map((a) => a.getName()), bin = await io.writeBinary(doc);
fs.writeFileSync(out, packJs(name, bin));
console.log(out + ':', names.join(', '), (bin.length / 1024 | 0) + ' KB');
