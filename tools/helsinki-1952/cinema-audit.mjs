/* Cinematics and cutscenes audit for Gold in Helsinki: node tools/helsinki-1952/cinema-audit.mjs
   Prints (1) facts said in three or more places, (2) near-duplicate sentences, (3) film pacing and silent shots, (4) camera shots that reuse the same view.
   Reads src/content.js and the ENDS cards in src/main.js. Findings and what was done about them: docs/reviews/cinematics-helsinki-20261209.md */
import { readFileSync } from 'node:fs';
import * as C from '../../games/helsinki-1952/src/content.js';
const ENDS = new Function('return ' + /const ENDS = (\[[\s\S]*?\n\]);/.exec(readFileSync(new URL('../../games/helsinki-1952/src/main.js', import.meta.url), 'utf8'))[1])();
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9: .]/g, ' ').replace(/\s+/g, ' ').trim();
const units = [];   // {src, text}
const add = (src, text) => { if (text && text.trim()) units.push({ src, text }); };
for (const [id, F] of Object.entries(C.FILMS)) F.shots.forEach((sh, i) => sh.say.forEach((t, j) => add(`film:${id}#${i + 1}.${j + 1}`, t)));
for (const [id, L] of Object.entries(C.LOOKS)) { L.say.forEach((t, j) => add(`look:${id}.say${j + 1}`, t)); (L.lines || []).concat(L.note || []).forEach((t, j) => add(`look:${id}.note${j + 1}`, t)); }
C.CHAPTERS.forEach((c, i) => { add(`chapter${i + 1}.intro`, c.intro); });
ENDS.forEach((e, i) => add(`end${i + 1}`, e[0]));
for (const [id, arr] of Object.entries(C.TALK_LINES)) arr.forEach((l, j) => { if (l.who !== 'You') add(`talk:${id}.${j + 1}`, l.text); });
C.JOURNAL.forEach((p) => { p.simple.forEach((t, j) => add(`journal:${p.id}.s${j + 1}`, t)); p.deeper.forEach((t, j) => add(`journal:${p.id}.d${j + 1}`, t)); });
C.QUIZZES.forEach((q) => q.items.forEach((it, j) => add(`quiz.${j + 1}.why`, it.why)));
Object.entries(C.STEPS).forEach(([k, s]) => add(`goal${k}`, s.goal));
console.log('units', units.length);
// 1. fact tokens: numbers/times and names, who says them where
const facts = { '46.2': /46\.2/, '46.4': /46\.4/, '46.9': /46\.9/, '3:03.9': /3:03\.9/, '3:08.2': /3:08\.2/, '45.8': /45\.8/, '70,000': /70,000/, '17:20': /17:20|late afternoon/i, 'seven metres': /seven metres/, 'twenty metres': /twenty metres/, 'ten metres': /ten metres/, 'a tenth of a second': /tenth of a second/, 'four men ran first / because of them': /four men|because of them|ran first/i, 'first Olympic gold': /first olympic gold/i, 'pulled a muscle': /pulled a muscle|pulls a muscle/i, 'Whitfield': /whitfield/i, 'Eight Jamaicans': /eight jamaicans/i, 'colony': /colony/i, 'order Wint, Laing, McKenley, Rhoden': /wint, laing, mckenley,? (and )?rhoden/i, 'medical student': /medical student/i, 'High Commissioner': /high commissioner/i, 'coached': /coached/i, 'general picture': /general picture/i, 'world record': /world record/i, 'about 45 seconds': /45 seconds|45\.1|44\.6/ };
console.log('\n== FACTS repeated in 3+ places (player-visible text units)');
for (const [k, re] of Object.entries(facts)) { const hit = units.filter((u) => re.test(u.text)); if (hit.length >= 3) console.log(`${k}: ${hit.length}x\n   ${hit.map((h) => h.src).join(', ')}`); }
// 2. near-duplicate sentences by 4-gram jaccard
const grams = (t) => { const w = norm(t).split(' '); const s = new Set(); for (let i = 0; i + 3 < w.length; i++) s.add(w.slice(i, i + 4).join(' ')); return s; };
console.log('\n== NEAR-DUPLICATE TEXT (shared 4-word runs)');
const G = units.map((u) => grams(u.text));
const pairs = [];
for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) { let n = 0; for (const g of G[i]) if (G[j].has(g)) n++; if (n >= 2) pairs.push([n, units[i], units[j]]); }
pairs.sort((a, b) => b[0] - a[0]).slice(0, 30).forEach(([n, a, b]) => console.log(`${n}  ${a.src}  <->  ${b.src}\n     "${a.text.slice(0, 90)}"\n     "${b.text.slice(0, 90)}"`));
// 3. pacing
console.log('\n== FILM PACING');
let totalFilm = 0;
for (const [id, F] of Object.entries(C.FILMS)) {
  let silent = 0, silentSecs = 0, short = 0;
  F.shots.forEach((sh) => { const run = (sh.run[1] - sh.run[0]) * F.secs, need = sh.say.length * 2.6, dur = Math.max(run, need); if (!sh.say.length) { silent++; silentSecs += dur + 1.2; } if (need > run) short++; });
  totalFilm += F.duration;
  console.log(`${id.padEnd(8)} ${String(F.shots.length).padStart(2)} shots, ${F.duration}s total, lap ${F.secs}s, silent shots ${silent} (${silentSecs.toFixed(0)}s), shots stretched by lines ${short}, lines ${F.shots.reduce((n, s) => n + s.say.length, 0)}`);
}
console.log('all films:', totalFilm, 's; looks:', Object.values(C.LOOKS).reduce((n, L) => n + (L.act || 0) + L.say.length * (L.line || 3), 0).toFixed(0), 's');
// 4. camera repetition: same view reused
console.log('\n== CAMERA REUSE');
const views = []; for (const [id, F] of Object.entries(C.FILMS)) F.shots.forEach((sh, i) => views.push({ k: `film:${id}#${i + 1}`, v: sh.view, place: F.place })); for (const [id, L] of Object.entries(C.LOOKS)) views.push({ k: `look:${id}`, v: L.view });
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const near = [];
for (let i = 0; i < views.length; i++) for (let j = i + 1; j < views.length; j++) { const A = views[i], B = views[j]; const dp = d(A.v.p, B.v.p), dl = d(A.v.look, B.v.look); if (dp < 1.6 && dl < 2.5) near.push([dp.toFixed(1), dl.toFixed(1), A.k, B.k]); }
near.forEach((n) => console.log(`eye ${n[0]} m, target ${n[1]} m apart: ${n[2]}  ~  ${n[3]}`));
// lap films: shots rounded to a 'compass' sector of the track around the infield centre, per film
console.log('\n== LAP FILMS: where each shot stands (angle round the track, degrees)');
for (const id of ['school', 'e1948a', 'e1948b', 'home']) { const F = C.FILMS[id]; console.log(id.padEnd(7), F.shots.map((sh) => Math.round((Math.atan2(sh.view.p[2], sh.view.p[0]) * 180) / Math.PI)).join(' ')); }
