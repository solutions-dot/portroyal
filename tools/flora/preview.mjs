/* tools/flora/preview.mjs: look at the shared trees (engine/flora.js) on their own.
     node tools/flora/preview.mjs            builds build/flora-preview/ (index.html, app.js, models/tex_flora.js)
   then serve the repo root and open http://localhost:8765/build/flora-preview/?kinds=broad,palm&seeds=2&c=0,7,34&l=0,5,0 */
import { build } from 'esbuild';
import { mkdirSync, cpSync, writeFileSync } from 'node:fs';
const out = 'build/flora-preview'; mkdirSync(out + '/models', { recursive: true });
cpSync('shared/textures/tex_flora.js', out + '/models/tex_flora.js');
await build({ entryPoints: ['tools/flora/preview.src.js'], bundle: true, format: 'iife', target: 'es2020', define: { __DEV__: 'true', __MODELV__: '{}' }, outfile: out + '/app.js', logLevel: 'warning' });
writeFileSync(out + '/index.html', '<!doctype html><meta charset="utf-8"><title>flora</title><style>html,body{margin:0;height:100%;overflow:hidden}</style><body><script src="app.js"></script>');
console.log('built ' + out);
