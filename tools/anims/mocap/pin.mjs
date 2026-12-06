/* tools/anims/mocap/pin.mjs: pin new sources in a manifest. For each source with "sha256": "" it fetches the file (fetch.mjs: a url, or one member of a zip),
   writes its SHA-256 into the manifest and prints it, so the exact input is fixed from then on. Sources already pinned are only checked.
     node tools/anims/mocap/pin.mjs <manifest.json> */
import { readFileSync, writeFileSync } from 'node:fs';
import { getSource } from './fetch.mjs';
const file = process.argv[2]; if (!file) { console.log('usage: node tools/anims/mocap/pin.mjs <manifest.json>'); process.exit(1); }
const M = JSON.parse(readFileSync(file, 'utf8')); let changed = 0;
for (const s of M.sources) {
  const pinned = /^[0-9a-f]{64}$/.test(s.sha256 || '');
  try { const g = getSource(pinned ? s : { ...s, sha256: 'unpinned' }); console.log(`${s.id}: ${pinned ? 'pinned, matches' : 'unpinned'} ${g.sha256} (${g.buf.length} bytes)`); }
  catch (e) { const m = /has SHA-256 ([0-9a-f]{64})/.exec(e.message); if (pinned || !m) { console.error(e.message); process.exitCode = 1; continue; } s.sha256 = m[1]; changed++; console.log(`${s.id}: pinned ${m[1]}`); }
}
if (changed) writeFileSync(file, JSON.stringify(M, null, 2) + '\n');
