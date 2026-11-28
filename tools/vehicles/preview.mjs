/* tools/vehicles/preview.mjs: look at every road vehicle on its own.
     node tools/vehicles/preview.mjs     builds build/vehicle-preview/
   then serve the repo root and open http://localhost:8765/build/vehicle-preview/?v=s60,kcar&cols=3&c=0,3,10&l=0,0.8,0&ry=0.6 */
import { build } from 'esbuild';
import { mkdirSync, writeFileSync, cpSync, readdirSync } from 'node:fs';
const out = 'build/vehicle-preview'; mkdirSync(out + '/models', { recursive: true });
for (const f of readdirSync('shared/models')) if (f.startsWith('car_')) cpSync('shared/models/' + f, out + '/models/' + f);
await build({ entryPoints: ['tools/vehicles/preview.src.js'], bundle: true, format: 'iife', target: 'es2020', define: { __DEV__: 'true', __MODELV__: '{}' }, outfile: out + '/app.js', logLevel: 'warning' });
writeFileSync(out + '/index.html', '<!doctype html><meta charset="utf-8"><title>vehicles</title><style>html,body{margin:0;height:100%;overflow:hidden}</style><body><script src="app.js"></script>');
console.log('built ' + out);
