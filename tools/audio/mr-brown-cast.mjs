/* Mr Brown, 1970: every spoken line and who says it. node tools/audio/mr-brown-cast.mjs [--write] [--list]
   Writes games/mr-brown/voice-cast.json (the people: key "<who>|<text>", stem c-<sha1 8>) and voice-lines.json (the Narrator: look lines and the
   two cards that are read, key = the plain words, stem n-<sha1 8>). Joy (the player, "You") is silent. Docs: docs/AUDIO.md, docs/games/mr-brown.md.
   Voices (3 December 2026, from the owner's saved Cartesia voices, each speaker different): Winnie "Young jamaican boy", Miss Lyn "Woman generic",
   Granny Ivy "Mom" (older lady), Auntie Dell "Shauna (middle aged woman)", Mr Hinds "Winston Stona", Cecil "Spragga", Dawn "Small girl child",
   Tiny "Aiden" (young boy), Mrs Wint "Faye Ellington", the Narrator "Narrator". */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/mr-brown/", import.meta.url).pathname;
export const V = {
  "Winnie": ["bfbef678-1120-4061-84bc-46ed6033bec0", 1.05], "Miss Lyn": ["aa188bb9-72e0-47ab-9fc8-6b927aaf45cd", 0.97], "Granny Ivy": ["94c16693-c1c0-4321-a4bb-70a41729cd0d", 0.9],
  "Auntie Dell": ["ed788daa-b057-48f5-9b02-b2bd28179002", 1.0], "Mr Hinds": ["e10a81c4-f597-4382-a675-5cb5d5db7170", 0.95], "Cecil": ["824d2503-1dd4-4661-b657-8bc73d2fb274", 1.0],
  "Dawn": ["7ea04cdd-1d37-49f1-b724-e07f36db60de", 1.0], "Tiny": ["798de757-6d19-4033-af82-22b5805e7c2b", 1.05], "Mrs Wint": ["c6f27449-17f7-4ec6-afcc-fc4ea217b099", 0.95],
};
export const NARRATOR = "06d22dff-4250-4f54-be10-a82700f8d924";
/* the voice follows the face (engine/gesture.js mood): a happy line is lifted, a sad or afraid one is slower and lower */
const TONE = { happy: ["excited", 1.06], afraid: ["sad", 0.98], sad: ["sad", 0.92], no: ["neutral", 0.95], question: ["content", 1.0], explain: ["content", 1.0], calm: ["content", 0.96], yes: ["content", 1.0] };
const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
if (import.meta.url === `file://${process.argv[1]}`) {
  const C = await import(root + "src/content.js");
  const out = [], seen = new Set();
  const add = (who, text, mood) => { text = norm(text); const key = who + "|" + text; if (!V[who] || seen.has(key)) return; seen.add(key); const [emo, sp] = TONE[mood] || ["content", 1]; out.push({ key, who, text, spoken: speakText(text), voice: V[who][0], emotion: emo, speed: +(sp * V[who][1]).toFixed(2), stem: "c-" + sha(key) }); };
  for (const T of [C.TALKS, C.TALKS4, C.TALKS5, C.TALKS6]) for (const lines of Object.values(T)) for (const l of lines) add(l.who, l.text, l.mood);
  for (const [id, lines] of Object.entries(C.FLAVOUR)) for (const t of lines) add(C.NAMES[id], t, /!/.test(t) ? "happy" : "calm");
  /* the Narrator: what the looks show and mean, and the cards that are read (main.js songCard and the sort's answer card) */
  const nar = new Map(), addN = (t) => { t = norm(t); if (t.length > 3 && !nar.has(t)) nar.set(t, "n-" + sha(t)); };
  for (const lk of Object.values(C.LOOKS)) for (const l of [...(lk.say || []), ...(lk.lines || [])]) addN(l);
  const src = readFileSync(root + "src/main.js", "utf8");
  for (const m of src.matchAll(/card\('((?:\\.|[^'\\])+)', \[((?:'(?:\\.|[^'\\])*'(?:, )?)+)\], \[\['(?:Go on|Yes, start again)'/g)) {
    const paras = [...m[2].matchAll(/'((?:\\.|[^'\\])*)'/g)].map((x) => x[1].replace(/\\'/g, "'"));
    addN(m[1].replace(/\\'/g, "'") + ". " + paras.join(" "));
  }
  for (const t of (await import("./quiz-lines.mjs")).gameQuizLines ? await (await import("./quiz-lines.mjs")).gameQuizLines("mr-brown") : []) addN(t);
  const lines = [...nar].map(([key, stem]) => ({ key, stem, text: /^[A-Z ]+\.$/.test(key) ? key[0] + key.slice(1).toLowerCase() : speakText(key).replace(/\?\./g, "?"), voice: NARRATOR, emotion: "neutral", speed: 0.95 }));
  console.log(out.length, "character lines,", lines.length, "narrator lines");
  if (process.argv.includes("--list")) { out.forEach((o, n) => console.log(n, o.who, o.emotion, o.speed, o.spoken)); lines.forEach((o, n) => console.log("N" + n, o.text)); }
  if (process.argv.includes("--write")) { writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n"); writeFileSync(root + "voice-lines.json", JSON.stringify(lines, null, 1) + "\n"); }
}
