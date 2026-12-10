// Build one game: node tools/build.mjs <game> [--dev]
//   1. copies shared runtime files (shared/models/*.js, e.g. the animation library) into games/<game>/site/models/
//      then, if games/<game>/anim-clips.json lists clip names, trims that game's copy of the animation library to those clips (tools/anim_subset.mjs)
//   2. bundles games/<game>/src/main.js (which imports from engine/) into games/<game>/site/app.js, with a fingerprint for each model file
//      (models are cached for a year and asked for as models/<name>.js?v=<fingerprint>, so a changed model is fetched again)
// --dev keeps the test views (?shot=...) and the autoplayer (?auto=N). See docs/TESTING.md.
import { build } from 'esbuild';
import { cpSync, readdirSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
export async function prepareGame(game) {
  const out = `games/${game}/site`;
  mkdirSync(`${out}/models`, { recursive: true });
  const sharedModels = new Set();
  function copyShared(src, file) {
    cpSync(src, `${out}/models/${file}`);
    sharedModels.add(file.slice(0, -3));
  }
  for (const f of readdirSync('shared/models')) copyShared(`shared/models/${f}`, f);
  /* Textures used by all games, plus any opt-in textures for this game. */
  const textureManifest = `games/${game}/shared-tex.json`;
  const textures = existsSync(textureManifest) ? JSON.parse(readFileSync(textureManifest, 'utf8')) : [];
  for (const n of new Set([...textures, 'tex_flora', 'tex_ground'])) {
    const src = `shared/textures/${n}.js`;
    if (!existsSync(src)) continue;
    copyShared(src, `${n}.js`);
    if (!['tex_ground', 'tex_flora', 'tex_1700'].includes(n)) continue;
    const packed = readFileSync(src, 'utf8').trim();
    const prefix = 'Object.assign(window.__tex=window.__tex||{},';
    if (!packed.startsWith(prefix) || !packed.endsWith(');')) throw new Error(`Unexpected texture pack: ${src}`);
    for (const [key, value] of Object.entries(JSON.parse(packed.slice(prefix.length, -2)))) {
      const name = `${n}_${key}`;
      writeFileSync(`${out}/models/${name}.js`, prefix + JSON.stringify({ [key]: value }) + ');\n');
      sharedModels.add(name);
    }
  }
  if (existsSync(`games/${game}/anim-clips.json`)) {
    /* a list of clip names, or { "start": [...], "later": [...] }: the clips only later chapters play go into anims_later.js, which the game unpacks after
       the first place is ready (engine/loader.js queued), so less is downloaded and unpacked before you can play (7 December 2026) */
    const spec = JSON.parse(readFileSync(`games/${game}/anim-clips.json`, 'utf8')), start = Array.isArray(spec) ? spec : spec.start, later = Array.isArray(spec) ? [] : spec.later || [];
    const { subsetAnims } = await import('./anim_subset.mjs');
    if (later.length) { cpSync(`${out}/models/anims.js`, `${out}/models/anims_later.js`); const rl = await subsetAnims(`${out}/models/anims_later.js`, later, 'anims_later'); console.log(`anims_later.js for ${game}: ${rl.kept} clips, ${Math.round(rl.after / 1024)} KB`); }
    const r = await subsetAnims(`${out}/models/anims.js`, start);
    sharedModels.delete('anims');
    console.log(`anims.js for ${game}: ${r.kept} of ${r.of} clips, ${Math.round(r.before / 1024)} KB -> ${Math.round(r.after / 1024)} KB`);
  }
  cpSync('shared/title.css', `${out}/title.css`);
  cpSync('shared/intro-audio.js', `${out}/intro-audio.js`);
  cpSync('shared/loadfade.js', `${out}/loadfade.js`);   /* no flicker on load: every game's <head> loads it */
  cpSync('shared/chapters.css', `${out}/chapters.css`);
  mkdirSync(`${out}/sfx`, { recursive: true });   /* the recorded sound effects (engine/sfx.js): one mp3 and its map, the same in every game */
  for (const f of ['sfx.mp3', 'sfx.json']) cpSync(`shared/sfx/${f}`, `${out}/sfx/${f}`);
  const versions = {};
  for (const file of readdirSync(`${out}/models`).sort()) {
    if (!file.endsWith('.js')) continue;
    versions[file.slice(0, -3)] = createHash('sha1').update(readFileSync(`${out}/models/${file}`)).digest('hex').slice(0, 10);
  }
  return { game, out, versions, sharedModels };
}

export async function bundleGame({ game, out, versions }, { dev = false, shared = {} } = {}) {
  await build({
    entryPoints: [`games/${game}/src/main.js`], bundle: true, minify: true, format: 'iife', target: 'es2020',
    define: { __DEV__: String(dev), __MODELV__: JSON.stringify(versions), __SHAREDMODELS__: JSON.stringify(shared) },
    outfile: `${out}/app.js`, logLevel: 'warning',
  });
  console.log(`built ${out}/app.js${dev ? ' (dev)' : ''}`);
}

export async function bundleDistribution(games, out, dev) {
  await build({
    entryPoints: Object.fromEntries(games.map(({ game, out: site }) => [`${site}/app`, `games/${game}/src/main.js`])),
    bundle: true, splitting: true, minify: true, format: 'esm', target: 'es2020',
    define: {
      __DEV__: String(dev),
      __MODELV__: 'window.__PASTPORT_MODELS.versions',
      __SHAREDMODELS__: 'window.__PASTPORT_MODELS.shared',
    },
    outdir: out, chunkNames: 'shared-code/[name]-[hash]', logLevel: 'warning',
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const game = process.argv[2];
  if (!game || !existsSync(`games/${game}/src/main.js`)) {
    console.error('usage: node tools/build.mjs <game> [--dev]   (games: ' + readdirSync('games').join(', ') + ')');
    process.exit(1);
  }
  await bundleGame(await prepareGame(game), { dev: process.argv.includes('--dev') });
}
