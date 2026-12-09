import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const f of process.argv.slice(2)) { const s = fs.readFileSync(f, 'utf8'); const b64 = s.slice(s.indexOf('="') + 2, s.lastIndexOf('"'));
const doc = await io.readBinary(Buffer.from(b64, 'base64')); let t = 0, per = {};
for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; for (const p of m.listPrimitives()) { const c = p.getIndices().getCount()/3; t += c; per[n.getName()] = (per[n.getName()]||0)+c; } }
console.log(f.split('/').slice(-2).join('/'), t, process.env.V ? JSON.stringify(per) : ''); }
