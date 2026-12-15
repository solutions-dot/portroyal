/* engine/sfx.js and the sound kit (docs/AUDIO.md, "Sound effects"): the kit is small, every name the engine asks for is in it, every game's film
   directors try the recorded cue first, and a missing kit leaves the old sounds (sfx() returns false). Run with npm test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { AU } from '../engine/audio.js';
import { sfx, sfxCue, sfxHas, musketVolley, cannonShot } from '../engine/sfx.js';

const KIT = JSON.parse(readFileSync('shared/sfx/sfx.json', 'utf8'));
const SPEC = JSON.parse(readFileSync('tools/audio/sfx-kit.json', 'utf8'));

test('the kit is one small mp3, with a map that fits inside it and a credit for every CC0 source', () => {
  const kb = statSync('shared/sfx/sfx.mp3').size / 1024;
  assert.ok(kb < 1950, `sfx.mp3 is ${kb | 0} KB: keep the kit small (the limit is 1950 KB)`);   /* raised from 1900 for the saw, sail and block (15 December 2026), kept to about 6 s between them */
  for (const [name, n] of Object.entries(KIT.names)) {
    assert.ok(n.vol > 0 && n.vol <= 1, `${name} has a level`);
    for (const [s, l] of n.v) assert.ok(s >= 0 && l > 0 && s + l <= KIT.length + 0.01, `${name}: a variant runs past the end of the file`);
  }
  const credits = readFileSync('shared/sfx/CREDITS.md', 'utf8');
  assert.ok(/CC0/.test(credits));
  const used = new Set(Object.values(SPEC.clips).flatMap((c) => c.v.map((x) => x.p)));
  for (const p of used) { const P = SPEC.packs[p]; assert.ok(P && P.by && (P.page || P.archive), `pack ${p} has an author and a page`); assert.ok(credits.includes(P.by) && credits.includes((P.page || P.archive).replace(/-/g, ' ')), `${p} is in CREDITS.md`); }
});

test('every sound the engine asks for by name is in the kit', () => {
  const src = ['engine/audio.js', 'engine/look-sounds.js', 'engine/sfx.js', 'engine/crowd-steps.js', 'games/nanny/src/sfx.js', 'games/port-royal/src/main.js'].map((f) => readFileSync(f, 'utf8')).join('\n');
  const asked = new Set([...src.matchAll(/\bsfx(?:Has)?\(\s*'([a-z_]+)'/g)].map((m) => m[1]));
  for (const k of ['sand', 'grass', 'wood', 'stone', 'water', 'dirt', 'gravel']) asked.add('step_' + k);
  asked.add('heli_loop');   /* sfxLoop('heli_loop') in engine/helicopter.js */
  asked.delete('step_');   /* crowd-steps.js builds step_ + a ground kind; every kind is checked below */
  assert.ok(asked.size > 15);
  for (const n of asked) assert.ok(KIT.names[n], `the engine asks for "${n}", which the kit does not have`);
});

test('every game that plays film sound cues tries the recorded kit first (rule 10: no private copies)', () => {
  for (const g of readdirSync('games')) {
    const f = `games/${g}/src/director.js`; if (!existsSync(f)) continue;
    const s = readFileSync(f, 'utf8'); if (!/what === "/.test(s)) continue;
    assert.ok(/sfxCue\(what\)/.test(s) && /engine\/sfx\.js/.test(s), `${g}/director.js must call sfxCue(what) before its own cue sounds`);
  }
});

test('the build copies the kit into every game', () => { assert.ok(/shared\/sfx\//.test(readFileSync('tools/build.mjs', 'utf8'))); });

test('sfx() plays a recorded sound and says so, and returns false when the kit is missing so the old sound plays', () => {
  const started = []; const node = () => ({ connect() {}, disconnect() {}, gain: { value: 1 }, pan: { value: 0 }, frequency: { value: 0 }, playbackRate: { value: 1 } });
  const ctx = { state: 'running', currentTime: 1, createGain: node, createStereoPanner: node, createBiquadFilter: node, destination: {}, createBufferSource() { const s = node(); s.start = (w, off, dur) => { started.push([off, dur]); }; return s; } };
  Object.assign(AU, { ctx, master: node(), on: true, sfx: null, voiceOn: false });
  assert.equal(sfx('step_dirt'), false, 'no kit yet: the caller plays its own sound');
  assert.equal(sfxCue('volley'), false);
  AU.sfx = { names: KIT.names, buf: {} };
  assert.equal(sfxHas('musket'), true);
  assert.equal(sfx('nonsense'), false);
  const seen = []; for (let i = 0; i < 12; i++) { started.length = 0; assert.equal(sfx('step_dirt', { jitter: 0 }), true); seen.push(started[0][0]); }
  for (let i = 1; i < seen.length; i++) assert.notEqual(seen[i], seen[i - 1], 'never the same footstep twice running');
  started.length = 0; assert.equal(musketVolley({ n: 5 }), true); assert.equal(started.length, 5);
  started.length = 0; assert.equal(sfxCue('hoof'), true); assert.equal(started.length, 1);
  started.length = 0; assert.equal(sfxCue('hear'), false, 'a cue the kit does not know is left to the game');
  started.length = 0; assert.equal(cannonShot(), true); assert.equal(started.length, 1);
  AU.on = false; assert.equal(sfx('step_dirt'), false, 'sound off: nothing plays');
  AU.ctx = null; AU.master = null; AU.sfx = null; AU.on = true;
});

test('a lift or set-down label plays the pick-up or put-down sound, for every game, from one engine file', async () => {
  const { actionKind } = await import('../engine/action-sound.js');
  for (const l of ['Pick up the next thing', 'Take a blanket', 'Take a plate of food', 'Lift the water jar', 'Get another crate', 'Pick up a forked stick']) assert.equal(actionKind(l), 'lift', l);
  for (const l of ['Set the forked stick', 'Put the crate down', 'Lay a flower', 'Place the lamp']) assert.equal(actionKind(l), 'set', l);
  for (const l of ['Talk', 'Take a seat', 'Take the train', 'Look out over the valley', 'Read the notice board', 'Scrape', '']) assert.equal(actionKind(l), null, l);
  const inp = readFileSync('engine/input.js', 'utf8');
  assert.ok(/actionSound\(label\)/.test(inp), 'the interaction key plays the same sound');
  assert.ok(/watchActionButtons\(\)/.test(readFileSync('engine/audio.js', 'utf8').split('export function audioInit')[1].slice(0, 300)), 'audioInit (called by every game) starts the button watcher');
});

test('recorded beds, engines and weather: the engine layers loops under the crowd, wind and sea beds and under the aircraft, and the new cues are in the kit', async () => {
  const names = ['cow_horn', 'train_brake', 'rail_clatter', 'steam_stop', 'birds_day', 'jungle_night', 'rooster', 'hens', 'owl', 'radio_static', 'radio_tuning', 'teletype', 'morse', 'bus_idle', 'bulldozer', 'old_car', 'old_car_horn', 'trolley', 'horse_wagon', 'quake_loop', 'jet_start', 'jet_land', 'buildings_fall', 'prop_idle', 'prop_cruise', 'jet_idle', 'jet_roar', 'wind_breeze', 'wind_storm', 'wind_gale', 'crowd_walla', 'crowd_murmur', 'crowd_market', 'press_machine', 'vinyl_crackle', 'needle_drop', 'thunder', 'tree_crash', 'bricks', 'glass_break', 'splinters', 'bins', 'pipes', 'rifle', 'rifle_far', 'pistol', 'burst'];
  for (const n of names) assert.ok(KIT.names[n], `the kit has ${n}`);
  for (const n of ['trolley', 'horse_wagon', 'quake_loop', 'prop_idle', 'prop_cruise', 'jet_idle', 'jet_roar', 'wind_breeze', 'wind_storm', 'wind_gale', 'crowd_walla', 'crowd_murmur', 'crowd_market', 'press_machine', 'vinyl_crackle']) assert.ok(KIT.names[n].loop, `${n} is a loop`);
  const au = readFileSync('engine/audio.js', 'utf8');
  assert.ok(/export function setG[^\n]*bedLayer/.test(au), 'setG drives the recorded layer under a bed, for every game');
  assert.ok(/export function bedLoop/.test(au) && /export function propEngines/.test(au) && /recEngine\('jet'/.test(au), 'bedLoop, propEngines and the recorded jet are in the engine');
  const sc = readFileSync('engine/sfx.js', 'utf8');
  for (const c of ['needle', 'crackle', 'machine', 'thunder', 'debris', 'wagon', 'tram', 'jetstart', 'touchdown', 'quake', 'collapse', 'abeng', 'brake', 'clatter', 'steamstop', 'birds', 'nightbirds', 'rooster', 'hens', 'owl', 'static', 'tuning', 'teletype', 'morse', 'bus', 'bulldozer', 'oldcar', 'carhorn', 'jet']) assert.ok(new RegExp(`case '${c}'`).test(sc), `sfxCue knows ${c}`);
  const { cue } = await import('../engine/audio.js');
  AU.ctx = { currentTime: 0 }; assert.doesNotThrow(() => cue('needle'), 'a cue name with no code-made sound is silent, not an error'); AU.ctx = null;
  /* the beds layer starts a loop when a bed is set, and stops it when the bed goes quiet */
  const { setG, bedLoop } = await import('../engine/audio.js');
  const made = []; const node = () => ({ connect() {}, disconnect() {}, gain: { value: 1, setTargetAtTime(v) { this.value = v; }, setValueAtTime() {}, linearRampToValueAtTime() {} }, playbackRate: { value: 1, setTargetAtTime() {} }, start() {}, stop() { this.stopped = true; } });
  const ctx = { state: 'running', currentTime: 1, createGain: node, createBufferSource() { const s = node(); made.push(s); return s; }, destination: {} };
  Object.assign(AU, { ctx, master: node(), on: true, bedBus: node(), sfx: { names: KIT.names, buf: {} }, rec: null });
  const bed = { gain: { setTargetAtTime() {} }, bed: 'crowd' };
  setG(bed, 0.2, 0.1); assert.equal(made.length, 1, 'a crowd bed above a whisper starts the recorded crowd');
  setG(bed, 0.25, 0.1); assert.equal(made.length, 1, 'turning it up does not start a second one');
  bedLoop('x', 'wind_storm', 0.3); assert.equal(made.length, 2, 'bedLoop starts a loop of its own by key');
  AU.ctx = null; AU.master = null; AU.sfx = null; AU.bedBus = null; AU.rec = null;
});

test('a new game is told to check the kit first: rule 24, the sound sheet template, the kit lister and the AUDIO.md steps all exist', () => {
  const claude = readFileSync('CLAUDE.md', 'utf8');
  assert.ok(/\n24\. \*\*A new game checks the shared effects kit first/.test(claude), 'CLAUDE.md has rule 24');
  assert.ok(/sfx-list\.mjs/.test(readFileSync('docs/NEW_GAME.md', 'utf8')) && /_sounds-template\.md/.test(readFileSync('docs/NEW_GAME.md', 'utf8')), 'NEW_GAME.md sends a new game to the lister and the sheet');
  assert.ok(/Starting a new game: the sound check/.test(readFileSync('docs/AUDIO.md', 'utf8')), 'AUDIO.md has the steps');
  const sheet = readFileSync('docs/games/_sounds-template.md', 'utf8');
  assert.ok(/MISSING/.test(sheet) && /Stand-ins/.test(sheet), 'the sheet has MISSING and stand-in lists');
  assert.ok(existsSync('tools/audio/sfx-list.mjs'));
});

test('engine fixes from the sound sheets: look sounds fall back to the engine, background walkers follow the ground, every place bed is driven, fires and Nyabinghi drums sound', async () => {
  const ls = readFileSync('engine/look-sounds.js', 'utf8');
  for (const n of ['door', 'drum', 'gull', 'hoof', 'iron', 'page', 'click', 'boil', 'rope', 'windlass', 'valve']) assert.ok(new RegExp(`\\n  ${n}: `).test(ls), `engine look sound ${n}`);
  assert.ok(/sfxHas\('wind'\)/.test(ls) && /sfxHas\('bell'\)/.test(ls), 'the look sounds wind and bell use the kit');
  const { readdirSync: rd } = await import('node:fs');
  for (const g of rd('games')) { const f = `games/${g}/src/main.js`; if (!existsSync(f)) continue; const t = readFileSync(f, 'utf8');
    if (/LOOK_SFX\[name\]/.test(t)) assert.ok(/\(LOOK_SFX\[name\] \|\| LOOK_SOUNDS\[name\]\)/.test(t) && /LOOK_SOUNDS/.test(t.split('LOOK_SFX = ')[0]), `${g}: its own look table falls back to the engine's`);
    assert.ok(!/for \(const ch of \["sea", "surf", "wind", "crowd", "room"\]\) if \(AU\.ch\[ch\]\)/.test(t), `${g}: uses placeBeds, so the cricket bed is driven`); }
  const au = readFileSync('engine/audio.js', 'utf8');
  assert.ok(/export function placeBeds/.test(au) && /'cricket'\]\) if \(AU\.ch\[ch\]\) setG/.test(au), 'placeBeds drives the cricket bed');
  assert.ok(/AU\.lastFloor/.test(readFileSync('engine/crowd-steps.js', 'utf8')) && /tile: 'step_stone'/.test(au), 'background walkers follow the last ground, and tile sounds like stone');
  assert.ok(/hearth-fire/.test(readFileSync('engine/flame.js', 'utf8')), 'engine fires play a recorded loop near the player');
  const dr = await import('../engine/drums.js');
  assert.equal(typeof dr.nyabinghi, 'function'); assert.equal(typeof dr.nyabinghiBed, 'function');
  assert.equal(dr.nyabinghi(0.5), false, 'silent with no audio context');
  assert.doesNotThrow(() => dr.nyabinghiBed(0.5));
});

test('sound: the shared cue words, positioned beds, clip sounds and the balance audit are in the engine (10 December 2026)', () => {
  const sf = readFileSync('engine/sfx.js', 'utf8'), au = readFileSync('engine/audio.js', 'utf8');
  for (const w of ['hearth', 'hearthlow', 'murmur', 'stream', 'paddle', 'thud']) assert.ok(new RegExp(`case '${w}':`).test(sf), `sfxCue has '${w}'`);
  assert.ok(/AU\.lastFloor/.test(sf), "the 'steps' cue follows the ground");
  assert.ok(/export function bedLoopAt/.test(au), 'bedLoopAt: a bed at a place');
  assert.ok(/bell_small/.test(au.match(/export function chapterChime[^\n]*/)[0]), 'the chapter chime uses the kit bell first');
  assert.ok(/kind === 'card'/.test(au) && /snd\('card'\)/.test(readFileSync('engine/quiz.js', 'utf8')), 'a quiz answer plays a card sound');
  assert.ok(/clipSound\(n, name\)/.test(readFileSync('engine/ambient.js', 'utf8')), 'ambient PickUp and Clap clips are heard');
  for (const g of ['tacky', 'kemps-hill', 'golden-table']) assert.ok(!/\n  (hearth|murmur|stream|paddle): \(\) =>/.test(readFileSync(`games/${g}/src/director.js`, 'utf8')), `${g}: no private copy of a shared cue word`);
  const ls = readFileSync('engine/look-sounds.js', 'utf8'); for (const n of ['static', 'morse', 'sky', 'book']) assert.ok(new RegExp(`\\n  ${n}: \\(\\)`).test(ls), `look sound ${n}`);
  assert.ok(existsSync('tools/audio/balance-audit.mjs'), 'the balance audit tool exists');
  assert.ok(/export function walkerSteps/.test(readFileSync('engine/crowd-steps.js', 'utf8')), 'walkerSteps: the shared footsteps for games that move their own people');
  for (const g of ['port-royal', 'melissa']) assert.ok(/walkerSteps\(n, dt/.test(readFileSync(`games/${g}/src/main.js`, 'utf8')), `${g}: its own walkers use walkerSteps`);
});
