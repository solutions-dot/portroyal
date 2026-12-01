/* Give packed bodies the standard face (docs/TALKING_FACES.md):
     node tools/people/face.mjs --game port-royal heath abba        the bodies games/port-royal/site/models/heath.js and abba.js, in place
     node tools/people/face.mjs --game xaymaca --all                every story person of that game, every copy (full, _focus, _crowd, _phone, _lo).
                                                                    Background bodies (a recipe with "crowd": true, and the _b/_c/_d face variants)
                                                                    never speak and keep no face; name one to give it one anyway. A STORY person who uses a variant body (Tivoli's Pastor Grant is man_elder_c) must be named,
                                                                    with its _lo copy: --all skips it, and the person talks with a closed mouth (tests/story-faces.mjs checks Tivoli's)
     ... --out build/facetest        write there instead of in place;  --shapes file.json   another shape list (for trying shapes out)
   Each body needs its face field, build/faces/<recipe>.face.json. It is made here when missing, from the body's recipe, by running the shared builder
   only as far as the bare head (FACE_ONLY=1, a few seconds; PYTHON=~/venv/bin/python3, MAKEHUMAN=~/mh/makehuman as for any build).
   The body is not rebuilt: nothing but the face's own skin is touched, and at rest no point of it moves. */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { graftFace } from './facelib.mjs';
import { recipeFor, storyPerson } from './recipes.mjs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = () => new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
const GAME = opt('--game'), DIR = opt('--dir', GAME ? `games/${GAME}/site/models` : null), OUT = opt('--out', DIR), FIELDS = opt('--fields', 'build/faces');
const standard = JSON.parse(fs.readFileSync(opt('--shapes', 'tools/people/face-shapes.json'), 'utf8'));
if (!DIR) { console.error('say which game: --game <name>'); process.exit(1); }
const COPY = /_(lo|crowd|phone|focus|mid|far)$/;
let names = A.filter((a, i) => !a.startsWith('--') && !['--game', '--dir', '--out', '--shapes', '--fields'].includes(A[i - 1]));
if (A.includes('--all')) names = fs.readdirSync(DIR).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).filter((n) => storyPerson(recipeFor(n.replace(COPY, ''), GAME)));
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(FIELDS, { recursive: true });
const read = (f) => { const m = fs.readFileSync(f, 'utf8').match(/="([A-Za-z0-9+/=]+)";?\s*$/); if (!m) throw new Error('not a packed model: ' + f); return io().readBinary(new Uint8Array(Buffer.from(m[1], 'base64'))); };
const write = async (name, doc) => fs.writeFileSync(`${OUT}/${name}.js`, `(window.__models=window.__models||{})["${name}"]="${Buffer.from(await io().writeBinary(doc)).toString('base64')}";`);
function fieldOf(recipe) {
  /* the field is kept beside a note of what it was made from: the recipe as built, the face list and the two scripts. Any of them changed: made again */
  const f = `${FIELDS}/${recipe.name}.face.json`, note = f + '.from', from = crypto.createHash('sha1').update(JSON.stringify(recipe.P)).update(fs.readFileSync('tools/people/faces.json')).update(fs.readFileSync('tools/people/facefield.py')).update(fs.readFileSync('tools/garvey/era.py', 'utf8').split('facefield.py')[0]).digest('hex');
  if (!fs.existsSync(f) || !fs.existsSync(note) || fs.readFileSync(note, 'utf8') !== from) {
    const r = spawnSync(process.env.PYTHON || 'python3', ['tools/garvey/era.py', JSON.stringify(recipe.P)], { env: { ...process.env, FACE_ONLY: '1', NPC_OUT: FIELDS + '/', MAKEHUMAN: process.env.MAKEHUMAN || '/tmp/mh/makehuman' }, encoding: 'utf8', maxBuffer: 64e6 });
    if (r.status !== 0 || !fs.existsSync(f)) throw new Error('could not make the face field of ' + recipe.name + ': ' + ((r.stderr || '') + (r.stdout || '')).slice(-600));
    fs.writeFileSync(note, from);
  }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
let failed = 0;
for (const name of names) {
  try {
    const base = name.replace(COPY, ''), recipe = recipeFor(base, GAME); if (!recipe) throw new Error('no recipe called ' + base);
    const doc = await read(`${DIR}/${name}.js`), root = doc.getRoot();
    const has = root.listNodes().some((n) => n.getName() === 'Face' && n.getMesh());
    if (has) { console.log(`${name}: already has a face (pack the body again to change it)`); continue; }
    const rep = graftFace(doc, fieldOf(recipe), standard);
    const before = fs.statSync(`${DIR}/${name}.js`).size; await write(name, doc); const after = fs.statSync(`${OUT}/${name}.js`).size;
    console.log(`${name}: face ${rep.face.points} points, ${rep.face.tris} triangles, ${rep.shapes} shapes; fit ${rep.fit.same}/${rep.fit.points} the same points, lips ${Math.round(rep.fit.lips * 100)}%, mouth lining ${Math.round(rep.lining * 100)}%, worst ${rep.fit.maxMm} mm${rep.riders.length ? '; rides: ' + rep.riders.join(', ') : ''}; teeth ${rep.teeth ? rep.teeth.tris + ' triangles, ' + (rep.teeth.clearMm < 0 ? -rep.teeth.clearMm + ' POINTS OUTSIDE THE SKIN' : rep.teeth.clearMm + ' mm behind the skin') + `, drawn in ${rep.teeth.fitMm.join('/')} mm${rep.teeth.dropped ? `, ${rep.teeth.dropped} back tooth a side left out` : ''}` + (rep.teeth.stillOut ? `, ${rep.teeth.stillOut} POINTS STILL IN FRONT OF THE LIPS in some face` : ', behind the lips in every face') : 'none'}; lashes ${rep.lashes}; eyes ${rep.eyes}; ${(before / 1024) | 0} -> ${(after / 1024) | 0} KB`);
  } catch (e) { failed++; console.log(`${name}: FAILED ${e.message}`); }
}
process.exit(failed ? 1 : 0);
