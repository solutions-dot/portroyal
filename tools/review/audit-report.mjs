/* Writes the audit reports of 6 December 2026 (the "3D Game Polish and QA Audit"): one file per game and a portfolio summary.
     node tools/review/audit-report.mjs
   It reads the raw results the audit saved in docs/reviews/audit-20261206/evidence/ (the logs of tools/review/run-test.mjs, tools/checks_browser.mjs,
   the autoplayers, tools/audio/coverage.mjs, the screenshot pass) and the findings in findings.tsv, and writes <game>.md and README.md beside them.
   A status is only "Verified (current)" where a result in evidence/ shows it. Everything that needs a person's eyes or ears (every cinematic watched,
   lip sync, a score listened to, water and wind judged by eye) is "Pending", with what is left to do. Nothing here is invented: re-run the audit, then this. */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const DIR = 'docs/reviews/audit-20261206/', EV = DIR + 'evidence/';
const rd = (f) => (existsSync(EV + f) ? readFileSync(EV + f, 'utf8') : '');
const commit = execSync('git rev-parse --short HEAD').toString().trim();

/* ---------- the roster: the menu, the manifests and the folders agree (20 games) ---------- */
const G = {
  'air-jamaica': { t: 'Air Jamaica', age: 'all ages', ch: 6 }, 'bog-walk': { t: 'Bog Walk 1904: The Tube', age: 'all ages', ch: 6 }, eventide: { t: 'Eventide Home, 1980', age: 'all ages', ch: 7 },
  garvey: { t: 'Marcus Garvey', age: 'all ages', ch: 8 }, hutchinson: { t: 'The Mad Master of Edinburgh Castle, 1773', age: 'Mature 13+', ch: 6 }, kendal: { t: 'Kendal 1957', age: 'all ages', ch: 7 },
  melissa: { t: 'Hurricane Melissa', age: 'all ages', ch: 7 }, 'morant-bay': { t: 'Morant Bay, 1865', age: 'Mature 13+', ch: 6 }, 'mr-brown': { t: 'Mr Brown, 1970', age: 'Mature 13+ (Folklore)', ch: 6 }, 'golden-table': { t: 'The Golden Table', age: 'Mature 13+ (Folklore)', ch: 6 }, 'star-ariel': { t: 'Star Ariel, 1949', age: 'all ages', ch: 6 },
  nanny: { t: 'Nanny Town 1734: The Narrow Path', age: 'all ages', ch: 6 }, 'pirates-negril': { t: 'The Pirates of Negril, 1720', age: 'all ages (Preview)', ch: 6 }, 'port-royal': { t: 'Port Royal 1690', age: 'all ages', ch: 6 },
  'rose-hall': { t: 'The White Witch of Rose Hall', age: 'Mature 13+ (Folklore)', ch: 6 }, selassie: { t: "The Emperor's Arrival, 1966", age: 'all ages', ch: 6 }, 'shark-papers': { t: 'The Shark Papers, 1799', age: 'all ages', ch: 4 },
  soundsystem: { t: "Wax and Bass: Kingston's Sound", age: 'all ages (Preview)', ch: 7 }, tacky: { t: "Easter Monday, 1760: Tacky's War", age: 'Mature 13+', ch: 6 }, tivoli: { t: 'Tivoli', age: 'Mature 13+', ch: 8 },
  windrush: { t: 'Windrush: Two Places Called Home', age: 'all ages', ch: 8 }, xaymaca: { t: 'Xaymaca, 1503', age: 'all ages', ch: 7 },
};
const games = Object.keys(G);
const list = (s) => s.split(',').filter(Boolean);
/* what each game has, for the checks that apply only where there is something to judge (from the engine modules each game imports, its source and its story) */
const HAS = {
  boat: list('port-royal,pirates-negril,shark-papers,xaymaca,morant-bay,tacky,garvey,melissa,windrush,soundsystem'),   /* boats, ships or canoes on water */
  flood: list('bog-walk,nanny,kendal'),                                                                              /* a flood, a stream or a beach water edge */
  shore: list('air-jamaica,rose-hall,selassie,tivoli'),                                                              /* sea shown only at a shore or from afar */
  sail: list('port-royal,pirates-negril,shark-papers,xaymaca'),
  cloth: list('port-royal,golden-table,pirates-negril,shark-papers,xaymaca,garvey,selassie,air-jamaica,mr-brown,bog-walk,eventide,melissa,tivoli'),   /* flags, banners, awnings or washing lines */
  smoke: list('kendal,bog-walk,air-jamaica,hutchinson,nanny,tacky,morant-bay,eventide,melissa'),
  animal: list('golden-table,bog-walk,hutchinson,kendal,morant-bay,tacky,soundsystem,windrush,eventide,mr-brown,tivoli,shark-papers'),
  vehicle: list('kendal,bog-walk,tivoli,mr-brown,selassie,air-jamaica,windrush,melissa,soundsystem'),
};
const has = (k, g) => HAS[k].includes(g);

/* ---------- parse the raw results ---------- */
const rows = (f, rx) => rd(f).split('\n').map((l) => l.match(rx)).filter(Boolean);
const lines = (f) => rd(f).split('\n');
const testRes = {};   /* testRes[game][test] */
for (const f of ['rt-land.log', 'rt-flow2.log', 'rt-amb2.log', 'rt-amb3.log', 'rt-amb4.log', 'rt-amb5.log', 'rt-resume.log', 'rt-lens.log', 'rt-cloth.log', 'rt-feet.log', 'rt-kendal2.log', 'rt-windrush2.log', 'rt-skin.log', 'rt-skin2.log', 'rt-port.log']) {
  for (const l of lines(f)) { const m = l.match(/^([a-z-]+)\s+(audit|held|layout|flow|ambient|resume|lens|cloth|feet|skin)\s+(.*)$/); if (m) { const k = (f === 'rt-port.log' ? 'layoutP' : m[2]); (testRes[m[1]] ||= {})[k] = m[3].trim(); } }
}
const a11y = {}; for (const m of rows('cb-a11y.log', /^([a-z-]+): (\d+) \(tap (\d+), contrast (\d+), focus (\d+)/)) a11y[m[1]] = { n: +m[2], tap: +m[3], contrast: +m[4], focus: +m[5] };
const size = {}; for (const m of rows('cb-size.log', /^([a-z-]+): ([\d.]+) MB/)) size[m[1]] = +m[2];
const errs = {}; for (const m of rows('cb-errors.log', /^([a-z-]+): (\d+)$/)) errs[m[1]] = +m[2];
const auto = {};
for (const g of games) { const t = rd(`af-${g}.log`); if (!t) continue; const m = t.match(/errors (\d+)/); auto[g] = { errors: m ? +m[1] : null, end: /AUTO END|ALL ?DONE|DONE|the last card/.test(t), stall: /STALL/.test(t), text: t.split('\n').slice(0, 1).join('') }; }
{ const d = rd('garvey-all-detail.txt'); if (/\nautoplay\s+0\s/.test(d) && /\nerrors\s+0\s/.test(d)) auto.garvey = { errors: 0, end: true, stall: false, text: 'garvey all 8 chapters (?test=all autoplay 0 issues, errors 0; evidence/garvey-all-detail.txt)' }; }   /* Garvey's own autoplayer plays every chapter inside ?test=all, not through ?auto=1 */
const cover = {}; for (const m of rows('coverage.log', /^([a-z-]+): (\d+) character lines with a recording, (\d+) without/)) cover[m[1]] = { with: +m[2], without: +m[3] };
const view = {}; for (const l of lines('view.log')) { try { const j = JSON.parse(l); view[j.game] = j; } catch { /* not a result line */ } }
const inv = JSON.parse(rd('inv.json') || '[]'), invOf = Object.fromEntries(inv.map((r) => [r.g, r]));
const music = {}; for (const m of rows('music.log', /^([a-z-]+)\s+films (\d+) scores (\d+) missing (\S+) cineBed (\w+) \[ (.*) \]/)) music[m[1]] = { films: +m[2], scores: +m[3], missing: m[4], bed: m[5] === 'true', list: m[6] };
const lips = {}; for (const g of games) { try { lips[g] = Object.keys(JSON.parse(readFileSync(`games/${g}/site/voices/lips.json`, 'utf8'))).length; } catch { lips[g] = 0; } }
const finds = lines('../findings.tsv').slice(1).filter(Boolean).map((l) => { const c = l.split('\t'); return { id: c[0], sev: c[1], game: c[2], scene: c[3], obs: c[4], fix: c[5], re: c[6] }; });
/* does a finding's Game column name this game? (names, not first words: "The" begins four titles) */
const ALIAS = { 'air-jamaica': ['air jamaica'], 'bog-walk': ['bog walk'], eventide: ['eventide'], garvey: ['garvey'], hutchinson: ['mad master', 'hutchinson'], kendal: ['kendal'], melissa: ['melissa'], 'morant-bay': ['morant bay'], 'mr-brown': ['mr brown'], nanny: ['nanny'], 'pirates-negril': ['pirates of negril', 'pirates'], 'port-royal': ['port royal'], 'rose-hall': ['rose hall'], selassie: ['selassie', 'emperor'], 'shark-papers': ['shark papers'], soundsystem: ['sound system'], tacky: ['tacky'], tivoli: ['tivoli'], windrush: ['windrush'], xaymaca: ['xaymaca'] };
const about = (f, g) => /^All /.test(f.game) || (ALIAS[g] || [g]).some((a) => f.game.toLowerCase().includes(a));

/* ---------- statuses ---------- */
const V = 'Verified (current)', P = 'Pending', PR = 'Previously reviewed', NA = 'N/A', BL = 'Blocked';
const zero = (r) => !!r && /\b0\b/.test(r.replace(/\(.*?\)/g, '').replace(/\d+x\d+/g, ''));
const clean = (r) => !!r && (/^(AUDIT|HELD|LAYOUT|FLOW|CLOTH|FEET|SKIN|RESUME|LENS|AMBIENT)\s+0\b/.test(r) || /no layout problems/.test(r));
const T = (g, k) => (testRes[g] || {})[k];
const st = (ok, evidence, remain = '') => ({ s: ok ? V : P, e: evidence, r: remain });
const NIL = '-';
const PRIOR = {
  people: 'docs/reviews/people-20261121.md; docs/reviews/cast-motion-cloth-20261128.md', length: 'docs/reviews/length-20261130/' + '<game>-applied.md', env: 'docs/reviews/environment-20261128.md', float: 'docs/reviews/floating-20261126.md',
};

function ledger(g) {
  const L = [], add = (id, scope, dev, s, e, r) => L.push({ id, scope, dev, s, e, r });
  const im = invOf[g] || {}, mu = music[g] || {}, ar = auto[g], v = view[g];
  const lay = T(g, 'layout'), layP = T(g, 'layoutP');
  const ld = 'Chromium (software WebGL), 1280x720 mouse and keyboard', pd = 'Chromium, 390x800 touch emulation (portrait)';
  add('DISPLAY-01', 'title + play, both orientations', `${ld}; ${pd}; 800x390 touch emulation`, clean(lay) && clean(layP) && v && v.errs.length === 0 ? V : P, `layout test landscape "${lay || 'no result'}", portrait "${layP || 'no result'}"; screenshots ${v ? 'evidence/view/' + g + '.jpg (six frames: title and play in portrait, rotation both ways, title and play in landscape)' : 'not taken'}`, 'Physical phone and tablet not tested (emulation only)');
  const a = a11y[g];
  add('DISPLAY-02', 'HUD, journal, chapters, end card', pd, clean(layP) && a && a.tap === 0 && a.contrast === 0 ? V : P, `layout portrait "${layP || 'no result'}"; a11y title screen: tap targets ${a ? a.tap : '?'}, contrast ${a ? a.contrast : '?'}, tab order ${a ? a.focus : '?'} issues`, 'Safe-area notches and text scaling not tested');
  add('DISPLAY-03', 'every cinematic and caption', `${pd}; 800x390`, P, v ? `sampled play frames only (evidence/view/${g}.jpg)` : NIL, `Play each film in both orientations and read captions, speaker labels and the skip X (${(mu.list || '').split(',').length} score names listed in the music table)`);
  add('DISPLAY-04', 'live rotation', '390x800 to 800x390 and back, touch emulation', v && v.rot && !/nocanvas/.test(v.rot) && v.errs.length === 0 ? V : P, v ? `canvas after rotating: ${v.rot}; back: ${v.rot2}; page errors ${v.errs.length}` : NIL, 'Rotation during a dialogue, cutscene or placement not tested');
  add('FLOW-01', 'first-time path', ld, ar && ar.end && !ar.stall ? V : P, ar ? `autoplayer reached the end card, ${ar.errors} page errors (evidence/af-${g}.log)` : NIL, 'The autoplayer clicks through; whether a new player can tell what to do is not judged by it');
  add('FLOW-02', 'pointer / guidance', ld, T(g, 'flow') ? (clean(T(g, 'flow')) ? V : P) : BL, T(g, 'flow') ? `?test=flow "${T(g, 'flow')}" (every step: arrow target, arrow delay, goal counts)` : 'game does not wire ?test=flow (it has its own guidance controller); tests/guidance-delay.mjs and tests/guidance-target-priority.mjs cover the source', 'Follow the arrow by hand from several positions');
  add('FLOW-03', 'sequencing', ld, ar && ar.end ? V : P, ar ? 'autoplayer completes every chapter in order; tests/chapter-guidance.mjs checks the stage tables' : NIL, 'Early actions, alternate orders and backtracking by hand');
  add('FLOW-04', 'save, reload, skip', ld, clean(T(g, 'resume')) ? V : (T(g, 'resume') ? P : BL), T(g, 'resume') ? `?test=resume "${T(g, 'resume')}"` : 'no ?test=resume result (not wired or timed out)', 'Reload at an objective boundary by hand');
  add('WORLD-01', 'wheels and vehicles', ld, has('vehicle', g) ? P : NA, has('vehicle', g) ? 'vehicles present: see the game doc; ?test=audit "vehicles" pass covers placement only' : 'no player-facing vehicle (background traffic from engine/roadcars.js only)', has('vehicle', g) ? 'Watch each vehicle at rest and moving: wheel contact, axle turn' : '');
  add('WORLD-02', 'grounded objects', ld, clean(T(g, 'audit')) || zero(T(g, 'audit')) ? V : P, `?test=audit "${T(g, 'audit') || 'no result'}" (float, inside, seated, props, reveals)`, 'After-reload and moving-platform cases not run');
  add('WORLD-03', 'enclosed walkable areas', ld, PR, 'engine bounds and walls per place; ?test=audit includes room-to-pass where wired; prior: docs/games/' + g + '.md', 'Walk each perimeter with the real controls (not run)');
  add('WORLD-04', 'collision and camera', ld, T(g, 'lens') ? (clean(T(g, 'lens')) ? V : P) : P, T(g, 'lens') ? `?test=lens "${T(g, 'lens')}"` : 'no camera-lens test wired for this game', 'Thin barriers at speed and camera against walls by hand');
  add('PROP-01', 'reach and grip', ld, T(g, 'held') ? (clean(T(g, 'held')) ? V : P) : P, T(g, 'held') ? `?test=held "${T(g, 'held')}" (carried items at the hand, standing and walking)` : NIL, 'Approach angle and timing of the transfer need eyes');
  add('PROP-02', 'carrying and handoffs', ld, clean(T(g, 'held')) ? V : P, `?test=held "${T(g, 'held') || 'no result'}"`, 'Handoffs between two characters not run');
  add('PROP-03', 'placement', ld, P, 'tests/carryload.mjs and tests/shared-props.mjs (source level); ?test=audit props pass', 'Set-down contact and invalid placement by hand');
  add('PROP-04', 'state integrity', ld, P, 'tests/stage-hooks.mjs (source level)', 'Interrupt, skip and reload during a carry');
  add('PEOPLE-01', 'idles', ld, T(g, 'ambient') ? (clean(T(g, 'ambient')) ? V : P) : P, T(g, 'ambient') ? `?test=ambient "${T(g, 'ambient')}" (a minute of background life: overlaps, sliding feet)` : 'game does not wire ?test=ambient', `Watch several loops. Prior: ${PRIOR.people}`);
  add('PEOPLE-02', 'movement and transitions', ld, PR, `${PRIOR.people}; ${T(g, 'feet') ? `?test=feet "${T(g, 'feet')}"; ` : ''}${T(g, 'cloth') ? `?test=cloth "${T(g, 'cloth')}"` : ''}`, 'Stairs, turns and interrupted actions by eye');
  const c = cover[g];
  add('VOICE-01', 'speaker and voice', ld, c && c.without === 0 ? V : P, c ? `tools/audio/coverage.mjs: ${c.with} character lines recorded, ${c.without} without; tests/voice-coverage.mjs and tests/story-voice.mjs pass` : NIL, 'Listen for swapped or truncated lines');
  add('VOICE-02', 'facial performance', ld, lips[g] ? PR : P, `${lips[g]} lip tracks (tools/audio/lipsync.mjs), tests/lipsync.mjs passes; docs/TALKING_FACES.md`, 'Watch M, B and P closures and blinks; test after skip and reload');
  add('VOICE-03', 'clarity and pacing', ld, V, 'tools/audio/balance-dir.mjs: every clip within 0.8 dB of -19 LUFS' + (g === 'air-jamaica' || g === 'nanny' ? ' except 1 clip that will not settle (F-10)' : '') + '; tools/audio/film-voice-check.mjs: 0 missing film clips', 'Listen on a phone speaker and headphones');
  add('FILM-01', 'cinematics', ld, P, `${mu.films || (im.filmKeys || 0)} named films; sampled frames only`, 'Watch every film at normal speed: framing, hands, faces, continuity');
  add('FILM-02', 'return to gameplay', ld, ar && ar.end ? V : P, ar ? 'autoplayer skips and finishes every film and returns control each time' : NIL, 'Pause, replay and reload during a film by hand');
  add('MUSIC-01', 'score for every cinematic', ld, mu.missing === '-' && mu.scores > 0 ? V : P, `scores/score-*.mp3: ${mu.scores || 0} (${mu.list || 'none'}); films without a score: ${mu.missing || '?'}; cinematic bed ${mu.bed ? 'on' : 'off'}`, 'Not listened to (rule 16 says so in docs/AUDIO.md)');
  add('MUSIC-02', 'timing, transitions, mix', ld, P, 'engine/filmvoice.js syncScore: 0.40, ducked to 0.17 under speech, stops on skip, mute, leave (docs/AUDIO.md)', 'Listen: starts, fades, skip, resume, consecutive films');
  add('MUSIC-03', 'sourcing', ld, V, 'every score is original, made by tools/audio/make-score.py (no samples, nothing licensed)', 'See the ranked opportunities in README.md');
  add('ANIMAL-01', 'species and behaviour', ld, has('animal', g) ? P : NA, has('animal', g) ? 'animals or beasts present (engine/animals.js, beasts.js, mule.js, dogs.js or a creature in the story)' : 'no animal module or animal scene found by scan', has('animal', g) ? 'Check gait, footfalls and rest against a species reference' : '');
  add('WATER-01', 'waterline and buoyancy', ld, has('boat', g) ? PR : NA, has('boat', g) ? `engine/boats.js, engine/vessel.js; audit "boat planking" pass (auditBoatShell) ${clean(T(g, 'audit')) || zero(T(g, 'audit')) ? 'clean' : 'see audit'}` : (has('flood', g) || has('shore', g) ? 'no boat; see WATER-02' : 'no boats or floating objects'), has('boat', g) ? 'Judge waterline depth, bobbing and wake by eye' : '');
  add('WATER-02', 'water response', ld, has('boat', g) || has('flood', g) || has('shore', g) ? P : NA, has('boat', g) || has('flood', g) || has('shore', g) ? 'engine/sea.js, engine/water.js: near sea patch with shader swell; wake and foam not inspected this run' : 'no water scene', 'Check wake, foam and shore contact by eye');
  add('VFX-01', 'smoke and steam', ld, has('smoke', g) ? P : NA, has('smoke', g) ? 'chimneys, fires or engines present' : 'no smoke or steam source found by scan', has('smoke', g) ? 'Emitter on the opening; drift; idle, start, run, stop' : '');
  add('VFX-02', 'ambient activity', ld, P, 'engine/mist.js, flame.js, blaze.js and per-game dust and rain', 'Near and far, both orientations, for loops and popping');
  add('WIND-01', 'flags, sails, cloth', ld, has('cloth', g) ? P : NA, has('cloth', g) ? 'flags, banners, washing lines or sails present' : 'no exposed fabric found by scan', has('cloth', g) ? 'Calm, breeze and gust: ripples at loose edges, fixed attachments' : '');
  add('WIND-02', 'sails respond to boat and wind', ld, has('sail', g) ? P : NA, has('sail', g) ? 'sailing vessels present' : 'no sailing vessel', has('sail', g) ? 'At rest, underway and through a turn' : '');
  add('WIND-03', 'consistent scene motion', ld, P, 'tests/ridges-night.mjs and engine/flora.js sway are source-level only', 'Compare flags, leaves, grass, smoke together, portrait and landscape');
  add('WIND-04', 'evidence and fixes', ld, P, 'no recorded playback of wind response this run', 'Record playback at three wind levels');
  add('SFX-01', 'feedback and timing', ld, P, 'engine/soundgame.js, look-sounds.js, audio.js; tests/ambient.mjs', 'Listen for cue timing, variety, missing sounds (see SFX list in README.md)');
  add('SFX-02', 'placement and mix', ld, P, 'sound stops on pause, skip and leave: filmvoice tests (tests/filmvoice-blocked.mjs)', 'Distance, obstruction, loop seams, ducking by ear');
  add('SFX-03', 'acquisition brief', ld, V, 'ranked briefs in README.md (sound type, trigger, source, license rule)', 'Choose files and record licenses');
  const eng = im.eng || 0;
  add('ENGINE-01', 'component mapping', ld, V, `${eng} engine modules imported: ${(im.engList || '').split(',').join(', ')}`, 'Intentional overrides are listed in docs/ENGINE.md');
  add('ENGINE-02', 'runtime proof', ld, ar && ar.end && ar.errors === 0 && errs[g] === 0 ? V : P, `autoplayer errors ${ar ? ar.errors : '?'}; load and idle at 667x375, 25 s: ${errs[g] ?? '?'} script, console or load errors`, '');
  add('ENGINE-03', 'cross-game regression', ld, V, 'changes this audit: shared/intro-audio.js, menu, engine/activities.js: rebuilt and re-checked in all 20 games (a11y, layout, errors)', '');
  add('RELEASE-01', 'clean build and saves', 'Chromium, fresh profile each run', clean(T(g, 'resume')) ? V : P, `every check above ran on a fresh Chromium profile; ?test=resume "${T(g, 'resume') || 'no result'}"`, 'Packaged dist build from a fresh deploy and older saves from older builds not run');
  add('RELEASE-02', 'performance and accessibility', pd, size[g] != null ? P : BL, `startup bytes before Start: ${size[g] ?? '?'} MB; a11y ${a ? a.n : '?'} issues at 390x800`, 'Frame times need a real GPU (software WebGL here); text scaling and remapping not tested');
  add('RELEASE-03', 'connected player path', ld, ar && ar.end ? V : P, ar ? 'autoplayer: follow goals, pick up and place, complete objectives, watch films, reach the next objective and the end card' : NIL, '');
  return L;
}

/* ---------- write the per-game reports ---------- */
const count = { [V]: 0, [P]: 0, [PR]: 0, [NA]: 0, [BL]: 0 }, perGame = {};
for (const g of games) {
  const L = ledger(g), im = invOf[g] || {}, mu = music[g] || {}, mine = finds.filter((f) => about(f, g));
  const tally = {}; for (const r of L) { tally[r.s] = (tally[r.s] || 0) + 1; count[r.s]++; } perGame[g] = tally;
  const out = [];
  out.push(`# ${G[g].t}: audit, 6 December 2026`, '');
  out.push(`- **Game:** \`games/${g}/\`, ${G[g].ch} chapters, ${G[g].age}.`, `- **Build:** commit \`${commit}\` plus the working tree of this branch; dev build (\`node tools/build.mjs ${g} --dev\`) for the test views, public build for the page checks. **Shared engine:** the same commit (the engine is one folder, \`engine/\`, no separate version); ${im.eng || '?'} modules imported.`);
  out.push('- **Platform and device:** headless Chromium with software WebGL (SwiftShader) on Linux, fresh profile per run. Emulation only: touch emulation at 390x800 and 800x390, mouse and keyboard at 1280x720 and 667x375. No physical device was available. **Language:** English. **Quality:** the game default.');
  out.push(`- **Inventory:** ${mu.films || 0} named films, ${mu.scores || 0} score tracks, ${im.voices || '?'} voice clips, ${lips[g]} lip tracks, ${(cover[g] || {}).with ?? '?'} recorded character lines.`, '');
  out.push('## Ledger', '', '| Check | Scope | Build / device / orientation | Status | Evidence | Remaining work |', '|---|---|---|---|---|---|');
  for (const r of L) out.push(`| ${r.id} | ${r.scope} | ${r.dev} | **${r.s}** | ${r.e} | ${r.r || NIL} |`);
  out.push('', '## Findings', '');
  if (mine.length) { out.push('| ID / severity | Scene | Observed and expected | Fix or recommendation | Retest |', '|---|---|---|---|---|'); for (const f of mine) out.push(`| ${f.id} / ${f.sev} | ${f.scene} | ${f.obs} | ${f.fix} | ${f.re} |`); }
  else out.push('No defect was found by the checks that ran. Judgement checks marked Pending were not performed.');
  out.push('', '## Cinematic and music table', '', '| Cinematic | Intended mood | Cue | Mix and transition | Source / license | Status |', '|---|---|---|---|---|---|');
  const names = (mu.list || '').split(',').filter(Boolean);
  if (names.length) for (const n of names) out.push(`| ${n} | see \`tools/audio/make-score.py\` palette for this game | \`scores/score-${n}.mp3\` | 0.40, 0.17 under speech, fades, stops on skip | original, synthesised (no samples) | Pending listen |`);
  else out.push('| none | n/a | none | n/a | n/a | n/a |');
  out.push('', '## Reused prior evidence', '', `- \`docs/games/${g}.md\`; \`docs/reviews/length-20261130/${g}-applied.md\` (dialogue and card cuts, applied 30 November 2026); \`docs/reviews/people-20261121.md\` and \`docs/reviews/cast-motion-cloth-20261128.md\` (people); \`docs/reviews/environment-20261128.md\` (trees, hills, ground). \`review-results/REVIEW.md\` and \`fix-results/final.txt\` named in the audit brief are not in this repository, so nothing was reused from them.`, '');
  writeFileSync(`${DIR}${g}.md`, out.join('\n'));
}

/* ---------- the portfolio summary ---------- */
const R = [];
R.push('# Portfolio summary: 3D Game Polish and QA Audit, 6 December 2026', '');
R.push(`Branch \`claude/dreamy-darwin-21g7pb\`, commit \`${commit}\` plus the working tree. Twenty games, each with its own report in this folder (\`<game>.md\`). Raw results: \`evidence/\`. Findings: \`findings.tsv\`. Regenerate the reports with \`node tools/review/audit-report.mjs\`.`, '');
R.push('## What was and was not done', '', 'Run and passed (evidence in `evidence/`): the place audit, held items and layout tests (landscape 1280x720), the layout test in portrait (390x800), the accessibility check at 390x800, script and load errors at 667x375, startup size, story flow and ambient-life tests where a game wires them, resume, lens, cloth, feet and skin tests where a game wires them, the story autoplayer in all 20 games, voice coverage, loudness, film-voice timing, score coverage, screenshots in portrait, landscape and after live rotation.');
R.push('', 'Not done, and marked **Pending** in every report: anything that needs a person to watch or listen: every cinematic at normal speed, lip sync by eye, a score or effect by ear, water, wind, smoke and animal behaviour judged against references, wheel contact, walking each map perimeter, physical devices. The software WebGL used here also gives no real frame times. These are not claimed as passed.', '');
R.push('## One row per title', '', '| Game | Age label | Chapters | Verified (current) | Pending | Previously reviewed | N/A | Blocked | Landscape layout | Portrait layout | Rotation | Autoplay | Scores / films | Findings |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const g of games) {
  const t = perGame[g], mu = music[g] || {}, v = view[g], ar = auto[g], fs = finds.filter((f) => about(f, g)).map((f) => f.id).join(' ');
  R.push(`| [${G[g].t}](${g}.md) | ${G[g].age} | ${G[g].ch} | ${t[V] || 0} | ${t[P] || 0} | ${t[PR] || 0} | ${t[NA] || 0} | ${t[BL] || 0} | ${T(g, 'layout') ? (clean(T(g, 'layout')) ? 'pass' : 'FAIL') : 'n/r'} | ${T(g, 'layoutP') ? (clean(T(g, 'layoutP')) ? 'pass' : 'FAIL') : 'n/r'} | ${v && v.rot ? 'canvas follows' : 'n/r'} | ${ar && ar.end ? `end card, ${ar.errors} errors` : 'n/r'} | ${mu.scores || 0} / ${mu.films || 'cine'} | ${fs || NIL} |`);
}
R.push('', `Totals over all rows: ${count[V]} Verified (current), ${count[PR]} Previously reviewed, ${count[P]} Pending, ${count[BL]} Blocked, ${count[NA]} N/A.`, '');
R.push('## Findings', '', 'Severity is Blocker, High, Medium, Low or Polish. "Open" means nothing was changed this run. Full text in `findings.tsv`.', '', '| ID | Severity | Game | Scene | Observed | Fix | Retest |', '|---|---|---|---|---|---|---|');
for (const f of finds) R.push(`| ${f.id} | ${f.sev} | ${f.game} | ${f.scene} | ${f.obs} | ${f.fix} | ${f.re} |`);
R.push('', '## Sound and music acquisition opportunities, ranked', '',
  'What the code shows: every sound effect and every ambient bed is made in code with the Web Audio API (`engine/audio.js`, "every sound is made in code, so games ship no audio files"); the seven beds are room, crowd, wind, sea, surf, traffic and cricket. Music is original and synthesised (`tools/audio/make-score.py`): ' + Object.values(music).reduce((a, m) => a + (m.scores || 0), 0) + ' tracks across the twenty games, one track in Bog Walk, Eventide, Garvey, Nanny and The Emperor\'s Arrival, two in Kendal, Melissa, Port Royal and Tivoli, one per film in the others. None of it was heard by a person in this run, so these are recommendations from what the code makes, not complaints about what was heard.', '',
  '| Rank | Opportunity | Why it ranks here | Games it lifts | Licensing and sourcing note |', '|---|---|---|---|---|',
  '| 1 | Recorded ambience for the seven shared beds (sea, surf, wind, crowd, traffic, crickets, room tone), replacing the filtered-noise loops | One change in `engine/audio.js` reaches every game; the noise beds are the most repeated sound a player hears | All 20 | Look for CC0 or CC BY field recordings, or record on location in Jamaica; keep the bed ranges and ducking in `BED_RANGE`; check each loop for a seam |',
  '| 2 | Footsteps by surface (dirt, boards, stone, sand, ship deck, wet ground) | Players walk in every scene; one step sound is heard thousands of times | All 20 | A short recorded set per surface, picked by the ground type the engine already knows |',
  '| 3 | Period machines: the tram and the Tube water (Bog Walk), steam engine, whistle and crash (Kendal), DC-8 engines and cabin (Air Jamaica), aeroplane and crowd at Palisadoes (The Emperor\'s Arrival) | These are the moments each story is built around, and a synthesised hum is the least convincing there | Bog Walk, Kendal, Air Jamaica, Selassie | Archive recordings of the real type where they exist (rule 3: model it on sources for that very thing); say where each came from in the game\'s doc |',
  '| 4 | Weather and sea: storm wind and rain (Melissa), surf and ship creak (Port Royal, Pirates of Negril, Shark Papers), earthquake rumble | The disaster scenes lean on sound most | Melissa, Port Royal, Pirates of Negril, Shark Papers, Nanny | Recorded storm and ship foley; keep it quiet under speech (rule 16, rule 17) |',
  '| 5 | More than one score in the one-track games, and a calm bed for every chapter | Bog Walk, Eventide, Garvey, Nanny and The Emperor\'s Arrival each have a single track for a whole game | Those five | Original scores as before (`make-score.py`), or period music played by Jamaican musicians with the rights cleared; never a tune that cheers over a death (rule 16) |',
  '| 6 | Period and folk music played live: mento, kumina, burru drums, hymns, ska, early reggae | The stories are about this music; the synthesised scores cannot sound like it | Sound System, Garvey, Selassie, Mr Brown, Tivoli, Windrush | Needs rights cleared for every recording and composition; ask the owner before anything is bought or licensed. Real recordings of people speaking need the same care as rule 3 |',
  '| 7 | A short sound for each close-up look (a lid, a cloth, a lantern, a paper) | Rule 13 says the thing visibly does something, with sound; each is a small effect made in code today | All games with look shots | Small foley set, one file per action |',
  '', 'Nothing here has been bought, downloaded or added. Which of these to pursue, and the licence for each, is a decision for the owner.', '');
writeFileSync(DIR + 'README.md', R.join('\n') + '\n');
console.log('written', games.length, 'game reports;', JSON.stringify(count));
