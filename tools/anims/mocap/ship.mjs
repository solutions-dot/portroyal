/* tools/anims/mocap/ship.mjs: put chosen captured clips into the shared library, for a game to list in its anim-clips.json (docs/MOCAP_INGAME.md, step 3).
     node tools/anims/mocap/ship.mjs McWalkNeutral McIdleOld ...      (or --registry-walks-idles for the crowd set)
   Reads build/mocap/<run>/staged.glb of every run (made by import.mjs: candidates and approved only), keeps the named clips, and adds them to shared/models/anims.js with
   tools/anims/add_clips.mjs (cleaned the same way as every library clip). A clip that is already there is replaced, so a re-bake is shipped by running this again.
   A game still downloads only the clips its anim-clips.json lists (tools/anim_subset.mjs), so adding a clip here costs no game anything until a game lists it. */
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';

const want = new Set(process.argv.slice(2).filter((x) => !x.startsWith('--')));
if (!want.size) { console.log('usage: node tools/anims/mocap/ship.mjs <Clip> [<Clip> ...]'); process.exit(1); }
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
mkdirSync('build/mocap/ship', { recursive: true });
const found = new Set();
for (const run of readdirSync('build/mocap')) {
  const f = `build/mocap/${run}/staged.glb`; if (!existsSync(f)) continue;
  const doc = await io.read(f), names = doc.getRoot().listAnimations().map((a) => a.getName()), keep = names.filter((n) => want.has(n)); if (!keep.length) continue;
  for (const a of doc.getRoot().listAnimations()) if (!want.has(a.getName())) { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); }
  const out = `build/mocap/ship/${run}.glb`; await io.write(out, doc); keep.forEach((n) => found.add(n));
  const r = spawnSync('node', ['tools/anims/add_clips.mjs', out], { stdio: 'inherit' }); if (r.status !== 0) process.exit(1);
}
const missing = [...want].filter((n) => !found.has(n)); if (missing.length) { console.log('not staged in any run (not shipped): ' + missing.join(', ')); process.exit(1); }
console.log(`shipped ${found.size} clips`);
