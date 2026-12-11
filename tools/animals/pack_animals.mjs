// Pack the shared animals from the Quaternius "Ultimate Animated Animal Pack" (CC0, quaternius.com): the donkey (our mule), the cow,
// the bull and the horse, from shared/sources/animals/quaternius-<name>.glb into shared/models/<model>.js, which tools/build.mjs copies
// into every game. Each keeps only the clips a farm animal plays (Walk, Idle, Idle_2, Idle_Headlow, Eating), drops the pack's second copy
// of a clip ("AnimalArmature|..."), and is resampled, welded, pruned and meshopt-compressed. engine/beasts.js smooths, colours and drives them.
// Run: node tools/animals/pack_animals.mjs
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, meshopt, prune, resample } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const KEEP = new Set(['Walk', 'Idle', 'Idle_2', 'Idle_Headlow', 'Eating']);
const LIST = { mule: 'donkey', cow: 'cow', bull: 'bull', horse: 'horse' };   /* model name: source name */
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const [name, src] of Object.entries(LIST)) {
  const doc = await io.read(`shared/sources/animals/quaternius-${src}.glb`);
  for (const a of doc.getRoot().listAnimations()) if (!KEEP.has(a.getName())) { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); }
  await doc.transform(resample(), weld(), prune({ keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const bytes = await io.writeBinary(doc);
  fs.writeFileSync(`shared/models/${name}.js`, `(window.__models=window.__models||{})["${name}"]="${Buffer.from(bytes).toString('base64')}";`);
  console.log(name, bytes.length, 'bytes,', doc.getRoot().listAnimations().map((a) => a.getName()).join(' '));
}

// The yard dog: "Dog animated" by MAXDESIGN-3D (Sketchfab, CC BY 4.0; shared/sources/animals/LICENSE.md). One clip, "Take 001": engine/dogs.js cuts
// the walk loop and the standing part out of it. Its two 1024 pixel pictures are shrunk to 512.
{ const { textureCompress } = await import('@gltf-transform/functions'); const sharp = (await import('sharp')).default;
  const doc = await io.read('shared/sources/animals/maxdesign-dog.glb');
  await doc.transform(resample(), weld(), prune({ keepLeaves: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const bytes = await io.writeBinary(doc);
  fs.writeFileSync('shared/models/dog.js', `(window.__models=window.__models||{})["dog"]="${Buffer.from(bytes).toString('base64')}";`);
  console.log('dog', bytes.length, 'bytes,', doc.getRoot().listAnimations().map((a) => a.getName()).join(' ')); }


// The hen: "Halva the Chicken" by Pia Heugel (Sketchfab, CC BY 4.0; shared/sources/animals/LICENSE.md), a painterly low-poly hen with one idle clip.
// Only her colour picture is kept (shrunk to 512): the games draw flat-lit, so the normal, specular and shadow pictures cost bytes and show nothing.
{ const { textureCompress } = await import('@gltf-transform/functions'); const sharp = (await import('sharp')).default;
  const doc = await io.read('shared/sources/animals/piaheugel-hen.glb');
  for (const m of doc.getRoot().listMaterials()) {
    const sg = m.getExtension('KHR_materials_pbrSpecularGlossiness');   /* her colour picture is the diffuse of a specular-glossiness material: make it the base colour */
    if (sg && sg.getDiffuseTexture() && !m.getBaseColorTexture()) { m.setBaseColorTexture(sg.getDiffuseTexture()); m.setBaseColorFactor(sg.getDiffuseFactor()); }
    m.setNormalTexture(null); m.setOcclusionTexture(null); m.setEmissiveTexture(null); m.setMetallicRoughnessTexture(null); m.setMetallicFactor(0); m.setRoughnessFactor(0.9); m.setName('hen');
    for (const e of m.listExtensions()) m.setExtension(e.extensionName, null); }
  await doc.transform(resample(), weld(), prune({ keepLeaves: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const bytes = await io.writeBinary(doc);
  fs.writeFileSync('shared/models/hen.js', `(window.__models=window.__models||{})["hen"]="${Buffer.from(bytes).toString('base64')}";`);
  console.log('hen', bytes.length, 'bytes,', doc.getRoot().listAnimations().map((a) => a.getName() + ' ' + a.listChannels().length).join(' ')); }
