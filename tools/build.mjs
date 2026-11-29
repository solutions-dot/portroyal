// Build one game: node tools/build.mjs <game> [--dev]
//   1. copies shared runtime files (shared/models/*.js, e.g. the animation library) into games/<game>/site/models/
//      then, if games/<game>/anim-clips.json lists clip names, trims that game's copy of the animation library to those clips (tools/anim_subset.mjs)
//   2. bundles games/<game>/src/main.js (which imports from engine/) into games/<game>/site/app.js, with a fingerprint for each model file
//      (models are cached for a year and asked for as models/<name>.js?v=<fingerprint>, so a changed model is fetched again)
// --dev keeps the test views (?shot=...) and the autoplayer (?auto=N). See docs/TESTING.md.
import { build } from 'esbuild';
import { cpSync, readdirSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const game = process.argv[2], dev = process.argv.includes('--dev');
if (!game || !existsSync(`games/${game}/src/main.js`)) { console.error('usage: node tools/build.mjs <game> [--dev]   (games: ' + readdirSync('games').join(', ') + ')'); process.exit(1); }
const out = `games/${game}/site`; mkdirSync(`${out}/models`, { recursive: true });
const sharedDir = process.argv.find((arg) => arg.startsWith('--shared-model-dir='))?.split('=', 2)[1];
const sharedFiles = new Set();
function copyShared(src, name) {
  cpSync(src, `${out}/models/${name}`);
  sharedFiles.add(name);
}
for (const f of readdirSync('shared/models')) copyShared(`shared/models/${f}`, f);
/* Textures used by all games, plus any opt-in textures for this game. */
const textureManifest = `games/${game}/shared-tex.json`;
const textures = existsSync(textureManifest) ? JSON.parse(readFileSync(textureManifest, 'utf8')) : [];
for (const n of new Set([...textures, 'tex_flora', 'tex_ground'])) {
  const src = `shared/textures/${n}.js`;
  if (existsSync(src)) copyShared(src, `${n}.js`);
}
if (existsSync(`games/${game}/anim-clips.json`)) {
  const { subsetAnims } = await import('./anim_subset.mjs'), r = await subsetAnims(`${out}/models/anims.js`, JSON.parse(readFileSync(`games/${game}/anim-clips.json`, 'utf8')));
  sharedFiles.delete('anims.js');
  console.log(`anims.js for ${game}: ${r.kept} of ${r.of} clips, ${Math.round(r.before / 1024)} KB -> ${Math.round(r.after / 1024)} KB`);
}
cpSync('shared/title.css', `${out}/title.css`);
cpSync('shared/intro-audio.js', `${out}/intro-audio.js`);
cpSync('shared/chapters.css', `${out}/chapters.css`);
const modelV = {}, sharedV = {};
for (const f of readdirSync(`${out}/models`).sort()) {
  if (!f.endsWith('.js')) continue;
  const src = `${out}/models/${f}`;
  const fingerprint = createHash('sha1').update(readFileSync(src)).digest('hex').slice(0, 10);
  const name = f.slice(0, -3);
  modelV[name] = fingerprint;
  if (sharedDir && sharedFiles.has(f)) {
    const dir = `${sharedDir}/${fingerprint}`;
    mkdirSync(dir, { recursive: true });
    const target = `${dir}/${f}`;
    if (!existsSync(target)) cpSync(src, target);
    sharedV[name] = true;
  }
}
await build({ entryPoints: [`games/${game}/src/main.js`], bundle: true, minify: true, format: 'iife', target: 'es2020', define: { __DEV__: dev ? 'true' : 'false', __MODELV__: JSON.stringify(modelV), __SHAREDMODELS__: JSON.stringify(sharedV) }, outfile: `${out}/app.js`, logLevel: 'warning' });
console.log(`built ${out}/app.js${dev ? ' (dev)' : ''}`);
