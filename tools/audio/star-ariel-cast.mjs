/* Star Ariel, 1949: every spoken line and who says it. node tools/audio/star-ariel-cast.mjs [--write] [--list]
   Writes games/star-ariel/voice-cast.json (the people: key "<who>|<text>", stem c-<sha1 8>), voice-lines.json (the Narrator: chapter cards and
   title fades, look lines and the end card, key = the plain words, stem n-<sha1 8>) and voice-film.json (the four films' captions, played by
   engine/filmvoice.js from voices/narrator-<stem>.mp3). Daphne (the player, "You") is silent. Docs: docs/AUDIO.md, docs/games/star-ariel.md.
   NOT YET VOICED (owner, 9 December 2026: "do everything else but voice the characters"). This file only lists lines and writes the manifests;
   no audio has been made. The voices below are a PROPOSAL for the owner to confirm, taken from the saved Cartesia voices other games use:
   Mum "Mom", Dad "Male generic", Mr Sinclair "Jr cat" (a calm older office voice), Mr Lawson "Male generic" at a slower pace, Tanya "Amira (young
   teenage girl)", the Narrator "Narrator". The two radio messages are read in the Narrator's voice, flat and plain, never dramatic. */
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/star-ariel/", import.meta.url).pathname;
export const V = {
  "Mum": ["94c16693-c1c0-4321-a4bb-70a41729cd0d", 0.9], "Dad": ["0a97a9a1-2320-40a8-a867-7925ca0d48d2", 0.95],
  "Mr Sinclair": ["446ff704-529c-4aea-893d-5c8990a6bc14", 0.96], "Mr Lawson": ["0a97a9a1-2320-40a8-a867-7925ca0d48d2", 0.9],
  "Tanya": ["dad7a35f-9f07-4f22-9834-5be3db014d36", 1.0],
};
export const NARRATOR = "06d22dff-4250-4f54-be10-a82700f8d924";
/* the voice follows the face (engine/gesture.js mood) */
const TONE = { happy: ["excited", 1.05], no: ["neutral", 0.95], ask: ["curious", 1.0], explain: ["content", 1.0], calm: ["content", 0.96], point: ["content", 1.0] };
const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
const moodOf = (C, t) => C.LINE_MOOD[t] || (/!/.test(t) ? "happy" : /\?/.test(t) ? "ask" : "calm");
export async function starArielLines() {
  const C = await import(root + "src/content.js"), S = await import(root + "src/steps.js");
  const out = [], seen = new Set();
  const add = (who, text) => { text = norm(text); const key = who + "|" + text; if (!V[who] || seen.has(key)) return; seen.add(key); const [emo, sp] = TONE[moodOf(C, text)] || ["content", 1];
    out.push({ key, who, text, spoken: speakText(text), voice: V[who][0], emotion: emo, speed: +(V[who][1] * sp).toFixed(2), stem: "c-" + sha(key) }); };
  for (const talk of Object.values(C.TALK)) for (const lines of Object.values(talk)) for (const l of lines) add(l.who, l.text);
  for (const [id, lines] of Object.entries(C.FLAVOUR)) for (const t of lines) add(C.PEOPLE[id], t);
  const nar = new Map(), addN = (t) => { t = norm(t); if (t.length > 3 && !nar.has(t)) nar.set(t, "n-" + sha(t)); };
  /* chapter cards (main.js: the first carries the fiction line) and the title fade (engine/chapter-end.js titleFade reads title + ". " + intro) */
  C.CHAPTERS.forEach((c, i) => { addN(c.name + ". " + c.intro); if (!i) addN(c.name + ". " + c.intro + " " + C.GAME.fiction); });
  for (const lk of Object.values(S.LOOKS)) for (const l of [...(lk.say || []), ...(lk.lines || [])]) addN(l);
  addN(C.CARDS.end.title + ". " + C.CARDS.end.lines.join(" "));
  const lines = [...nar].map(([key, stem]) => ({ key, stem, text: speakText(key), voice: NARRATOR, emotion: "neutral", speed: 0.95 }));
  const film = [];
  for (const [id, f] of Object.entries(C.FILMS)) for (const [at, text, stem] of f.captions) if (stem) film.push({ film: id, at, key: norm(text), stem, text: speakText(text), voice: NARRATOR, emotion: "neutral", speed: 0.93 });
  return { out, lines, film };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const { out, lines, film } = await starArielLines();
  console.log(out.length, "character lines,", lines.length, "narrator lines,", film.length, "film captions");
  if (process.argv.includes("--list")) { out.forEach((o, n) => console.log(n, o.who, o.emotion, o.speed, o.spoken)); lines.forEach((o, n) => console.log("N" + n, o.text)); film.forEach((o, n) => console.log("F" + n, o.stem, o.text)); }
  if (process.argv.includes("--write")) for (const [f, v] of [["voice-cast.json", out], ["voice-lines.json", lines], ["voice-film.json", film]]) writeFileSync(root + f, JSON.stringify(v, null, 1) + "\n");
}
