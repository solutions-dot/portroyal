/* Gold in Helsinki, 1952: the Narrator's lines (not the characters', which stay silent for now: owner, 9 December 2026, "do the narration recordings").
   node tools/audio/helsinki-1952-text.mjs [--write] [--list]   writes games/helsinki-1952/voice-lines.json: [{ key, stem, text, emotion, speed }]
   key = the exact words shown (voices/index.json maps key -> clip); stem = n-<sha1 of the key, 8>; text = the spoken form (numbers as words, hard names respelled).
   Sources: each chapter's opening card (name, intro, and the fiction note on the first), every look scene's `say` and `lines`, every film shot's `say`. The shared quiz and end
   lines are copied by tools/audio/shared-voice.mjs; the quiz's own lines are listed by tools/audio/quiz-lines.mjs. */
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText, words } from "./voice-script.mjs";
import { gameQuizLines } from "./quiz-lines.mjs";
/* this game's own spoken forms, applied before the shared ones: times with a decimal point, a clock time, and hard names */
const pre = (t) => t
  .replace(/\b(\d+)\.(\d+)(?= metres)/g, (_, m, d) => words(+m) + " point " + [...d].map((c) => words(+c)).join(" "))   /* 72.71 metres: "seventy-two point seven one" */
  .replace(/\b(\d+):(\d\d)\.(\d)\b/g, (_, m, s, d) => words(+m) + " minutes " + (+s ? words(+s) : "") + " point " + words(+d) + " seconds")
  .replace(/\b(\d+):(\d\d)\b/g, (_, h, m) => words(+h) + " " + words(+m))
  .replace(/\b(\d+)\.(\d)\b/g, (_, a, d) => words(+a) + " point " + words(+d))
  .replace(/\bAarne\b/g, "Arne").replace(/\bEskilstuna\b/g, "Eskilstoona").replace(/\bOlympedia\b/g, "Olympeedia").replace(/\bNCAA\b/g, "N C double A");
const root = new URL("../../games/helsinki-1952/", import.meta.url).pathname;
const c = await import(root + "src/content.js");
const norm = (t) => String(t).replace(/\s+/g, " ").trim(), keys = new Map();
const add = (t) => { t = norm(t); if (t.length > 3 && !keys.has(t)) keys.set(t, "n-" + createHash("sha1").update(t).digest("hex").slice(0, 8)); };
c.CHAPTERS.forEach((ch, i) => add(ch.name + ". " + ch.intro + (i === 0 && c.GAME?.fiction ? " " + c.GAME.fiction : "")));
if (c.CARDS?.end) add(c.CARDS.end.title + ". " + c.CARDS.end.lines.join(" "));   /* the last card (its title, a full stop, then its paragraphs) */
for (const lk of Object.values(c.LOOKS)) for (const l of [...(lk.say || []), ...(lk.lines || [])]) add(l);
for (const f of Object.values(c.FILMS)) for (const sh of f.shots) for (const l of sh.say || []) add(l);
for (const t of await gameQuizLines("helsinki-1952")) add(t);   /* the quiz's own questions and replies (the shared "Correct." and score lines come from tools/audio/shared-voice) */
export const lines = [...keys].map(([key, stem]) => ({ key, stem, text: speakText(pre(key)), emotion: "neutral", speed: 0.95 }));
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(lines.length, "lines,", lines.reduce((n, o) => n + o.text.split(" ").length, 0), "words");
  if (process.argv.includes("--list")) lines.forEach((l, i) => console.log(i + "|" + l.stem + "|" + l.text));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-lines.json", JSON.stringify(lines, null, 1) + "\n");
}
