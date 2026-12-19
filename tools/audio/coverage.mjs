/* Every spoken line in every game, found one way, and whether it has a recording (owner, 29 November 2026: "please fix those discrepancies.. we
   need a unified platform"). The per-game cast tools each read their own game's way of writing lines, and some lines slipped through (one
   written across several source lines; repeat lines kept in FLAVOUR, LATER, `later` or MORE), so a mouth stayed still. This is the one check:
     node tools/audio/coverage.mjs [game ...]        lists every character line with no clip (exit 1 if any)
   tests/voice-coverage.mjs runs it for all sixteen games, so a new line without a recording fails the tests.
   A line is a character's when its speaker is named: { who: 'X', text: '...' } or L("X", "...") in a game's src (dev and test files left out),
   or a repeat line (tools/audio/again-cast.mjs for FLAVOUR, tools/audio/later-cast.mjs for LATER, `later` and MORE). Not spoken, so not
   counted: the player ("You", and the player's own name), a line the story tells (no speaker), Nanny (never speaks), and anything a game
   marks silent. A clip counts when voices/index.json has "<who>|<words>" or, for a told line, the plain words. */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { againLines } from "./again-cast.mjs";
import { laterLines } from "./later-cast.mjs";
import { gameQuizLines, sharedLines, hasQuiz } from "./quiz-lines.mjs";
import { END_LINE } from "../../engine/recap.js";
import { resolve } from "node:path";
const ROOT = resolve("games") + "/";   /* from the repository root, as every tool here is run (and as the bundled tests run) */
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
const unq = (s) => { try { return JSON.parse('"' + s.replace(/\\'/g, "'").replace(/\\`/g, "`").replace(/(^|[^\\])"/g, '$1\\"') + '"'); } catch { return s.replace(/\\(.)/g, "$1"); } };
const STR = String.raw`'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|\x60((?:\\.|[^\x60\\$])*)\x60`;
const SKIP_FILES = /^(dev|checks|checktables|test.*|autoplay.*)\.js$/;
const NEVER = new Set(["You", "Y", "Me", "I", "Nanny", "Haile Selassie I", "Mortimo Planno"]);
/* constants a game uses for a speaker's name (const QU = 'Quamin') */
function consts(src) { const m = {}; for (const x of src.matchAll(new RegExp(String.raw`\bconst\s+([A-Z][A-Z0-9_]*)\s*=\s*(?:${STR})\s*[;,]`, "g"))) m[x[1]] = unq(x[2] ?? x[3] ?? x[4]);
  /* a chained declaration names several speakers at once (Nanny Town: const Y = 'You', MA = 'Mama', QU = 'Quamin', ...); only the first was read, so those
     games' talk lines were never checked (18 December 2026, found when the abeng lines were rewritten) */
  for (const d of src.matchAll(new RegExp(String.raw`\bconst\s+[A-Z][A-Z0-9_]*\s*=\s*(?:${STR})(?:\s*,\s*[A-Z][A-Z0-9_]*\s*=\s*(?:${STR}))+\s*;`, "g")))
    for (const x of d[0].matchAll(new RegExp(String.raw`([A-Z][A-Z0-9_]*)\s*=\s*(?:${STR})`, "g"))) if (!(x[1] in m)) m[x[1]] = unq(x[2] ?? x[3] ?? x[4]);
  return m; }
export function storyLines(game) {
  const dir = `${ROOT}${game}/src/`; if (!existsSync(dir)) return [];
  const files = readdirSync(dir).filter((f) => f.endsWith(".js") && !SKIP_FILES.test(f)), out = [];
  for (const f of files) { const src = readFileSync(dir + f, "utf8"), K = consts(src);
    const who = (a, b, c, ident) => ident ? K[ident] : unq(a ?? b ?? c);
    /* { who: 'X', ..., text: '...' } with who first, on one line or several */
    for (const x of src.matchAll(new RegExp(String.raw`who:\s*(?:${STR}|([A-Z][A-Z0-9_]*))\s*,(?:\s*[a-z]+:\s*(?:true|false|\d+|'[^']*'|"[^"]*"),)*?\s*text:\s*(?:${STR})`, "g"))) {
      const w = who(x[1], x[2], x[3], x[4]); if (w === undefined) continue; out.push({ who: w, text: norm(unq(x[5] ?? x[6] ?? x[7] ?? "")), file: f, line: src.slice(0, x.index).split("\n").length, dynamic: x[7] !== undefined && /\$\{/.test(x[0]), sourced: /sourced:\s*true/.test(x[0]) }); }
    /* { who: 'X', text: cond ? '...' : '...' }: a line the story picks one of two ways; both need a clip (Nanny Town's Cubbenah, 30 November 2026: "this line wasnt read") */
    for (const x of src.matchAll(new RegExp(String.raw`who:\s*(?:${STR}|([A-Z][A-Z0-9_]*))\s*,\s*text:\s*[^?{}\n]{1,80}\?\s*(?:${STR})\s*:\s*(?:${STR})`, "g"))) {
      const w = who(x[1], x[2], x[3], x[4]); if (w === undefined) continue; const line = src.slice(0, x.index).split("\n").length;
      for (const t of [x[5] ?? x[6] ?? x[7], x[8] ?? x[9] ?? x[10]]) if (t !== undefined) out.push({ who: w, text: norm(unq(t)), file: f, line, dynamic: /\$\{/.test(t) }); }
    /* L("X", "...") across lines */
    for (const x of src.matchAll(new RegExp(String.raw`\bL\(\s*(?:${STR}|([A-Z][A-Z0-9_]*))\s*,\s*(?:${STR})`, "g"))) {
      const w = who(x[1], x[2], x[3], x[4]); if (w === undefined) continue; out.push({ who: w, text: norm(unq(x[5] ?? x[6] ?? x[7] ?? "")), file: f, line: src.slice(0, x.index).split("\n").length }); }
  }
  return out;
}
/* Captions the story tells, shown by a game's say(): its SAY table in content.js, and words written into say('...') or Bog Walk's say('', '...'). Each is read
   by the Narrator from its plain words, so each needs a clip (owner, 30 November 2026: Nanny Town's and Bog Walk's story captions had none, "these cinematics
   arent read either"). A game's own layout self-test (a say() on a line that also calls check()) is not play. */
export async function toldCaptions(game) {
  const dir = `${ROOT}${game}/src/`, out = []; if (!existsSync(dir)) return out;
  try { const C = await import(`${ROOT}${game}/src/content.js`); for (const [k, v] of Object.entries(C.SAY || {})) for (const t of [].concat(v)) if (typeof t === "string" && norm(t).length > 3) out.push({ text: norm(t), where: "SAY." + k });   /* a list of lines too (Nanny Town's yams, sticks and doors, 30 November 2026) */ } catch { /* no content module */ }
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".js") && !SKIP_FILES.test(f))) { const src = readFileSync(dir + f, "utf8");
    for (const x of src.matchAll(new RegExp(String.raw`\bsay\(\s*(?:''\s*,\s*)?(?:'((?:\\.|[^'\\])+)'|"((?:\\.|[^"\\])+)")\s*(?:\)|,(?!\s*['"\x60]))`, "g"))) {   /* a string followed by another string is Bog Walk's speaker, not the words */
      const ln = src.slice(src.lastIndexOf("\n", x.index) + 1, src.indexOf("\n", x.index)); if (/\bcheck\(/.test(ln)) continue;
      const t = norm(unq(x[1] ?? x[2])); if (t.length > 3 && /[a-z]/i.test(t)) out.push({ text: t, where: `${f}:${src.slice(0, x.index).split("\n").length}` }); } }
  return out;
}
function playerNames(game) { const n = new Set(NEVER); const dir = `${ROOT}${game}/src/`; if (!existsSync(dir)) return n;
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".js"))) { const s = readFileSync(dir + f, "utf8"); const me = s.match(/const ME = \[([^\]]*)\]/); if (me) for (const x of me[1].matchAll(/"([^"]+)"|'([^']+)'/g)) n.add(x[1] || x[2]); }
  return n; }
export async function coverage(game) {
  const idx = JSON.parse(readFileSync(`${ROOT}${game}/site/voices/index.json`, "utf8")), keys = new Set(Object.keys(idx).map(norm)), skip = playerNames(game);
  let silent = []; try { const C = await import(`${ROOT}${game}/src/content.js`); silent = [].concat(C.SILENT || []).flatMap((x) => typeof x === "string" ? [x] : Object.keys(x || {})); } catch { /* no content module */ }
  const missing = [], seen = new Set(); let voiced = 0;
  /* a one-letter lower-case speaker is a test fixture (convo([{ who: 'x', text: 'y' }]) in a game's self-test), not a person */
  const check = (who, text, where, plain = false) => { if (!text || !who || skip.has(who) || silent.includes(who) || /^[a-z]$/.test(who) || /\$\{/.test(text)) return; const k = plain ? text : who + "|" + text; if (seen.has(k)) return; seen.add(k); if (keys.has(norm(k))) voiced++; else missing.push({ who, text, where }); };
  /* a sourced line (a real person's own recorded words) is played by its plain words (Garvey's gramophone record) */
  for (const l of storyLines(game)) if (!l.dynamic) check(l.who, l.text, `${l.file}:${l.line}`, l.sourced);
  try { const C = await import(`${ROOT}${game}/src/content.js`); if (C.FLAVOUR) { const r = await againLines(game); for (const o of r.all) check(o.who, o.text, "repeat line"); for (const x of r.novoice) if (!silent.includes(x.split(":")[0])) missing.push({ who: x.split(":")[0], text: x.slice(x.indexOf(":") + 2), where: "repeat line, no voice" }); } }   /* a person the game marks SILENT (not yet cast) is not counted */ catch { /* not a FLAVOUR game */ }
  try { const r = await laterLines(game); for (const o of r.all) if (o.who) check(o.who, o.text, "repeat line"); else if (!keys.has(norm(o.text))) missing.push({ who: "(Narrator)", text: o.text, where: "repeat line" }); for (const x of r.novoice) missing.push({ who: x.split(":")[0], text: x.slice(x.indexOf(":") + 2), where: "repeat line, no voice" }); } catch { /* not a LATER game */ }
  for (const c of await toldCaptions(game)) if (!seen.has(c.text)) { seen.add(c.text); if (keys.has(c.text)) voiced++; else missing.push({ who: "(Narrator)", text: c.text, where: c.where }); }
  if (!keys.has(END_LINE)) missing.push({ who: "(Narrator)", text: END_LINE, where: "end screen (engine/recap.js; node tools/audio/shared-voice.mjs)" }); else voiced++;   /* every end screen closes on it */
  if (hasQuiz(game)) for (const t of [...await gameQuizLines(game), ...sharedLines()]) if (!seen.has(t)) { seen.add(t); if (keys.has(norm(t))) voiced++; else missing.push({ who: "(Narrator)", text: t, where: "quiz (tools/audio/quiz-lines.mjs)" }); }   /* every line the shared quiz reads aloud */
  /* a game whose narration is recorded but whose characters are not voiced yet says so in tools/checks/<game>.json (charactersNotVoicedYet: true);
     its Narrator lines still need clips. Remove the key when the characters are voiced. */
  let waiting = false; try { waiting = JSON.parse(readFileSync(`tools/checks/${game}.json`, "utf8")).charactersNotVoicedYet === true; } catch { /* no setting */ }
  return { game, voiced, missing: waiting ? missing.filter((m) => m.who === "(Narrator)") : missing };
}
if (/(^|\/)coverage\.mjs$/.test(process.argv[1] || "")) {   /* run as a command, not when imported or bundled into the tests */
  const games = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(ROOT).filter((g) => !g.startsWith("_") && existsSync(`${ROOT}${g}/site/voices/index.json`));
  let bad = 0;
  for (const g of games) { const r = await coverage(g); bad += r.missing.length; console.log(`${g}: ${r.voiced} character lines with a recording, ${r.missing.length} without`); for (const m of r.missing) console.log(`   ${m.who}: "${m.text}"  (${m.where})`); }
  process.exit(bad ? 1 : 0);
}
