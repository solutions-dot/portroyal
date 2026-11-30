/* Every line a game's quizzes can say, and which have a recording (owner, 30 November 2026: quiz questions, replies and the score are read aloud, "in all
   games"; engine/quiz.js reads them through the game's Narrator, keyed by their words).
     node tools/audio/quiz-lines.mjs [game ...]            lists each game's quiz lines with no clip
     node tools/audio/quiz-lines.mjs [game ...] --shared   also copies the shared clips into each game that has a quiz (and its voices/index.json)
   The quiz data is found the same way for every game: any array of { q, opts } in its content.js, and the shared builders (engine/quiz.js sortItems,
   orderItems) over a game's sorting cards and steps. The lines are engine/quiz.js quizLines(), so this lists exactly what the quiz will say.
   Shared clips: "Correct.", "Not that one." and the score lines are the same words in every game, recorded once in tools/audio/shared-voice/ (index.json:
   words -> file) and copied into each game. Game lines are recorded through the Cartesia MCP in the Narrator voice, then fetched, balanced
   (tools/audio/balance-dir.mjs) and listed in the game's voice-lines.json, as docs/AUDIO.md says. tools/audio/coverage.mjs counts them too. */
import { readFileSync, writeFileSync, readdirSync, existsSync, copyFileSync } from "node:fs";
import { resolve } from "node:path";
import { quizLines, sortItems, orderItems, scoreLine, RIGHT, WRONG, QUIZ_MAX } from "../../engine/quiz.js";

const ROOT = resolve("games") + "/", SHARED = resolve("tools/audio/shared-voice") + "/";
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
/* the words every quiz can say, whatever its questions: the two openings and every score line for a quiz of 1 to 4 questions */
export function sharedLines() { const out = [RIGHT, WRONG]; for (let of = 1; of <= QUIZ_MAX; of++) for (let r = 0; r <= of; r++) out.push(scoreLine(r, of)); return out; }
const isQuiz = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => x && typeof x.q === "string" && Array.isArray(x.opts));
const isSort = (v) => v && typeof v === "object" && Array.isArray(v.bins) && Array.isArray(v.cards);
function findQuizzes(mod) {
  const quizzes = [], seen = new Set();
  const walk = (v) => { if (!v || typeof v !== "object" || seen.has(v)) return; seen.add(v); if (isQuiz(v)) { quizzes.push(v); return; } if (isSort(v)) { quizzes.push(sortItems({ ...v, pick: v.pick || [0, 1, 2, 3] })); return; } for (const k of Object.keys(v)) walk(v[k]); };
  walk(mod);
  /* Eventide's fact, opinion or rumour cards and its story in order */
  if (Array.isArray(mod.SORT) && Array.isArray(mod.SORT_KINDS)) quizzes.push(sortItems({ bins: mod.SORT_KINDS.map((t, j) => [j, t]), cards: mod.SORT.map((c) => [c.text, c.kind, c.why]) }));
  if (Array.isArray(mod.TIMELINE) && mod.TIMELINE.every((s) => s && s.year && s.text)) for (let k = 0; k < mod.TIMELINE.length - 2; k++) quizzes.push(orderItems(mod.TIMELINE, { from: k, count: 4 }));
  return quizzes;
}
/* each game's own quiz lines (the shared words left out) */
export async function gameQuizLines(game) {
  let mod = {}; try { mod = await import(`${ROOT}${game}/src/content.js`); } catch { return []; }
  const shared = new Set(sharedLines()), out = new Set();
  for (const q of findQuizzes(mod)) for (const t of quizLines(q)) if (!shared.has(t)) out.add(norm(t));   /* the first four questions, as runQuiz asks them */
  return [...out];
}
export const hasQuiz = (game) => { try { return /\brunQuiz\(/.test(readdirSync(`${ROOT}${game}/src`).filter((f) => f.endsWith(".js")).map((f) => readFileSync(`${ROOT}${game}/src/${f}`, "utf8")).join("\n")); } catch { return false; } };

if (/quiz-lines\.mjs$/.test(process.argv[1] || "")) {
  const args = process.argv.slice(2), copy = args.includes("--shared"), want = args.filter((a) => !a.startsWith("--"));
  const games = want.length ? want : readdirSync(ROOT).filter((g) => !g.startsWith("_") && existsSync(`${ROOT}${g}/site/voices/index.json`) && hasQuiz(g));
  const sidx = existsSync(SHARED + "index.json") ? JSON.parse(readFileSync(SHARED + "index.json", "utf8")) : {};
  let bad = 0;
  for (const g of games) {
    const ip = `${ROOT}${g}/site/voices/index.json`, idx = JSON.parse(readFileSync(ip, "utf8")), have = new Set(Object.keys(idx).map(norm));
    if (copy) { for (const t of sharedLines()) { const f = sidx[t]; if (!f || !existsSync(SHARED + f)) continue; copyFileSync(SHARED + f, `${ROOT}${g}/site/voices/${f}`); idx[t] = f; have.add(t); } writeFileSync(ip, JSON.stringify(idx, null, 1) + "\n"); }
    const lines = await gameQuizLines(g), miss = [...lines, ...sharedLines()].filter((t) => !have.has(norm(t)));
    bad += miss.length; console.log(`${g}: ${lines.length} quiz lines of its own, ${miss.length} lines with no clip`); for (const t of miss) console.log("   " + t);
  }
  process.exit(bad ? 1 : 0);
}
