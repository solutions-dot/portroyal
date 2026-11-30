/* The Narrator lines that are the same words in every game, recorded once (owner, 30 November 2026): the quiz's "Correct.", "Not that one." and score lines
   (engine/quiz.js), and the end screen's closing line, "You can read your journey in the Journal." (engine/recap.js END_LINE). They live in
   tools/audio/shared-voice/ (index.json: words -> file) and are copied into each game's site/voices with its index.json:
     node tools/audio/shared-voice.mjs [game ...]
   the quiz lines go to every game with a quiz (tools/audio/quiz-lines.mjs hasQuiz), the closing line to every game. Run it after recording a shared line
   and when a game is added; tools/audio/coverage.mjs fails while a game lacks one it needs. */
import { readFileSync, writeFileSync, readdirSync, existsSync, copyFileSync } from "node:fs";
import { resolve } from "node:path";
import { sharedLines, hasQuiz } from "./quiz-lines.mjs";
import { END_LINE } from "../../engine/recap.js";
const ROOT = resolve("games") + "/", SHARED = resolve("tools/audio/shared-voice") + "/";
export const linesFor = (game) => [END_LINE, ...(hasQuiz(game) ? sharedLines() : [])];
if (/shared-voice\.mjs$/.test(process.argv[1] || "")) {
  const sidx = JSON.parse(readFileSync(SHARED + "index.json", "utf8")), want = process.argv.slice(2);
  const games = want.length ? want : readdirSync(ROOT).filter((g) => !g.startsWith("_") && existsSync(`${ROOT}${g}/site/voices/index.json`));
  for (const g of games) {
    const ip = `${ROOT}${g}/site/voices/index.json`, idx = JSON.parse(readFileSync(ip, "utf8")); let n = 0;
    for (const t of linesFor(g)) { const f = sidx[t]; if (!f || !existsSync(SHARED + f)) { console.log(`${g}: no shared clip for "${t}"`); continue; } copyFileSync(SHARED + f, `${ROOT}${g}/site/voices/${f}`); idx[t] = f; n++; }
    writeFileSync(ip, JSON.stringify(idx, null, 1) + "\n"); console.log(`${g}: ${n} shared clips`);
  }
}
