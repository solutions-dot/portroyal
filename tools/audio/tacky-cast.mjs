/* Easter Monday, 1760: Tacky's War: every spoken line and who says it. node tools/audio/tacky-cast.mjs [--write] [--list]
   Writes games/tacky/voice-cast.json (the people: key "<who>|<text>", stem c-<sha1 8>), voice-lines.json (the Narrator: chapter cards, looks, the end card,
   quiz lines; key = the plain words, stem n-<sha1 8>) and record-todo.json (every clip to record: file name, voice, emotion, speed, spoken words, film captions included).
   Abena (the player, "You") is silent; Nanny-style rule: Tacky's words are the few imagined ones in content.js, nothing is added. Numbers are words in the spoken text only (speakText).
   Voices (4 December 2026, from the owner's saved Cartesia voices; the owner may change any by ear): Mama "Shauna (middle aged woman)", Yaa "Ms lou" (older lady),
   Kofi "Winston Stona" (older man), Tacky "Buju Male" (middle aged male), Kwabena "Aiden" (young boy voice), the overseer "generic male", the clerk (library clerk voice), the Narrator "Narrator". */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/tacky/", import.meta.url).pathname;
export const NARRATOR = "06d22dff-4250-4f54-be10-a82700f8d924";
export const V = { "Mama": ["ed788daa-b057-48f5-9b02-b2bd28179002", 0.97], "Yaa": ["91558192-531d-427d-84f4-51db27aa6b5c", 0.95], "Kofi": ["e10a81c4-f597-4382-a675-5cb5d5db7170", 0.95], "Tacky": ["5f2ecbd7-34e9-48b9-b5ac-9b543078d6e6", 0.92], "Kwabena": ["798de757-6d19-4033-af82-22b5805e7c2b", 1.02], "The overseer": ["54e2eb56-f80c-488b-8035-ca63bb19ab1d", 0.97], "The clerk": ["df89f42f-f285-4613-adbf-14eedcec4c9e", 0.95] };
const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
const GRAVE = /\b(afraid|frightened|soldiers|ship|do not look|stay|someone must|whatever happens|hold my hand)\b/i;
const FILM_TONE = { week: ["content", 0.95], torches: ["neutral", 0.92], night: ["neutral", 0.92], glade: ["neutral", 0.93], run: ["neutral", 0.93], valley: ["sad", 0.9], yard: ["sad", 0.9], parade: ["sad", 0.88], spring: ["sad", 0.88], today: ["content", 0.95] };
if (import.meta.url === `file://${process.argv[1]}`) {
  const C = await import(root + "src/content.js");
  const chars = [], seen = new Set(), todo = [];
  const addC = (who, text, emo, sp) => {
    text = norm(text); const key = who + "|" + text; if (!V[who] || seen.has(key)) return; seen.add(key);
    const [vid, base] = V[who]; const stem = "c-" + sha(key);
    chars.push({ key, who, text, spoken: speakText(text), voice: vid, emotion: emo, speed: +(sp * base).toFixed(2), stem });
    todo.push({ file: stem + ".mp3", voice: vid, emotion: emo, speed: +(sp * base).toFixed(2), text: speakText(text), who, key });
  };
  /* talks: every { who, text } the story's talks hold */
  for (const talk of Object.values(C.TALK)) for (const lines of Object.values(talk)) for (const l of lines) { if (l.who === "You") continue; const g = GRAVE.test(l.text); addC(l.who, l.text, g ? "sad" : /\?$/.test(l.text) ? "curious" : "content", g ? 0.97 : 1); }
  /* talk-again lines: the person's own tone */
  for (const [id, lines] of Object.entries(C.FLAVOUR)) for (const t of lines) addC(C.PEOPLE[id], t, C.LINE_TONE[t] || "neutral", 1);
  /* the Narrator: chapter cards, look lines, the end card, quiz lines (from card-text.mjs's voice-lines.json, kept) and the film captions */
  let nar = []; try { nar = JSON.parse(readFileSync(root + "voice-lines.json", "utf8")); } catch { /* run card-text.mjs first */ }
  const have = new Set(nar.map((n) => n.key));
  const q = await (await import("./quiz-lines.mjs")).gameQuizLines("tacky");
  for (const t of q) { const k = norm(t); if (!have.has(k)) { have.add(k); nar.push({ key: k, stem: "n-" + sha(k), text: speakText(k).replace(/\?\./g, "?"), emotion: "neutral", speed: 0.95 }); } }
  for (const n of nar) todo.push({ file: n.stem + ".mp3", voice: NARRATOR, emotion: n.emotion || "neutral", speed: n.speed || 0.95, text: n.text, who: "Narrator", key: n.key });
  const script = JSON.parse(readFileSync(root + "voice-script.json", "utf8"));
  for (const [stem, v] of Object.entries(script)) { const [emo, sp] = FILM_TONE[v.film] || ["neutral", 0.95]; v.emotion = emo; v.speed = sp; todo.push({ file: "narrator-" + stem + ".mp3", voice: NARRATOR, emotion: emo, speed: sp, text: v.text, who: "Narrator", key: v.caption }); }
  console.log(chars.length, "character lines,", nar.length, "narrator lines,", Object.keys(script).length, "film captions,", todo.length, "clips");
  if (process.argv.includes("--list")) todo.forEach((o, n) => console.log(n, o.who, o.emotion, o.speed, o.file, "|", o.text));
  if (process.argv.includes("--write")) { writeFileSync(root + "voice-cast.json", JSON.stringify(chars, null, 1) + "\n"); writeFileSync(root + "voice-lines.json", JSON.stringify(nar, null, 1) + "\n"); writeFileSync(root + "voice-script.json", JSON.stringify(script, null, 1) + "\n"); writeFileSync(root + "record-todo.json", JSON.stringify(todo, null, 1) + "\n"); }
}
