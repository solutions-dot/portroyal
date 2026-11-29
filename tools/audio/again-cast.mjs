/* The "talk again" lines of a game (its FLAVOUR list) that have no recording yet, each with the voice its speaker already has:
     node tools/audio/again-cast.mjs <game> [--write]
   Owner, 29 November 2026: Sampson said "A mule knows a bad place before a man does." with no voice and a still mouth; "do a sweep ... to ensure
   that no character is missed". The cast tools (tools/audio/<game>-cast.mjs) read only the story lines, so the short lines a person says when
   you talk to them again were never recorded, and a mouth moves only on a recording. This is the one tool for those lines in every game:
   it takes the speaker's voice and usual pace from the game's own voice-cast.json, and how the line is said from the game's content.js:
   LINE_MOOD (the face and gesture) and LINE_TONE (the voice), so the voice and the face agree (owner, 29 November 2026: "I need them to be
   expressive, and appropriate for the lines they are speaking and facial expressions"). --write makes games/<game>/voice-again.json (every
   such line and how it was said) and voice-again-todo.json (what to record now), ready for
   tools/audio/fetch-lines.mjs <game> 0 voice-again-todo.json. A clip said the wrong way is listed to record again. A speaker with no voice in
   the cast is listed and left for the owner. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { speakText } from "./voice-script.mjs";
const most = (a) => { const n = new Map(); for (const x of a) n.set(x, (n.get(x) || 0) + 1); return [...n].sort((p, q) => q[1] - p[1])[0][0]; };
/* how a mood is said when the line has no tone of its own, and how a tone changes the speaker's usual pace */
export const TONE_OF = { calm: "content", explain: "content", question: "curious", yes: "content", no: "serious", happy: "happy", greet: "happy", thanks: "grateful", angry: "angry", sad: "sad", afraid: "anxious", speech: "proud", point: "determined" };
const PACE = { sad: 0.95, wistful: 0.95, nostalgic: 0.96, sympathetic: 0.96, calm: 0.98, excited: 1.03, happy: 1.01, scared: 1.02 };
/* tones that sound alike enough that a clip recorded in one may stand for the other; anything else is recorded again */
const FAMILY = [["content", "calm", "affectionate", "nostalgic", "grateful", "proud", "sympathetic", "neutral"], ["neutral", "serious", "determined"], ["excited", "happy", "curious"], ["sad", "wistful"], ["scared", "anxious"], ["angry"]];
export const alike = (a, b) => a === b || FAMILY.some((f) => f.includes(a) && f.includes(b));
export async function againLines(game) {
  const root = resolve("games", game) + "/";
  const C = await import(root + "src/content.js"), cast = JSON.parse(readFileSync(root + "voice-cast.json", "utf8"));
  const index = existsSync(root + "site/voices/index.json") ? JSON.parse(readFileSync(root + "site/voices/index.json", "utf8")) : {};
  const made = existsSync(root + "voice-again.json") ? JSON.parse(readFileSync(root + "voice-again.json", "utf8")) : [];
  const name = (id) => { const p = C.PEOPLE && (Array.isArray(C.PEOPLE) ? C.PEOPLE.find((x) => x.id === id) : C.PEOPLE[id]); return typeof p === "string" ? p : p && (p.who || p.name) || null; };
  const by = {}; for (const c of cast) if (c.voice) (by[c.who] ||= []).push(c);
  /* a person with talk-again lines only has no line in voice-cast.json: their voice comes from the game's cast tool (its CAST and V) */
  try { const T = await import("file://" + resolve("tools/audio", `${game}-cast.mjs`)); for (const [who, [v, , sp]] of Object.entries(T.CAST || {})) if (!by[who] && T.V && T.V[v]) by[who] = [{ voice: T.V[v], voiceName: v, speed: sp }]; } catch { /* no cast tool, or one that keeps its voices to itself */ }
  const all = [], todo = [], redo = [], novoice = [], seen = new Set();
  for (const [id, lines] of Object.entries(C.FLAVOUR || {})) for (const raw of typeof lines === "function" ? lines() : lines) {
    const text = String(raw).replace(/\s+/g, " ").trim(), who = name(id), key = who + "|" + text;
    if (!who) { novoice.push(`${id} (no name): ${text}`); continue; } if (seen.has(key)) continue; seen.add(key);
    const mine = by[who] || by[(C.VOICE_AS || {})[who]], was = made.find((m) => m.key === key);
    if (!mine) { if (!index[key]) novoice.push(`${who}: ${text}`); continue; }
    if (index[key] && !was) continue;   /* recorded with the story lines */
    const mood = (C.LINE_MOOD || {})[text] || "calm", emotion = (C.LINE_TONE || {})[text] || TONE_OF[mood] || "content", base = most(mine.map((c) => c.speed));
    const o = { key, who, text, spoken: speakText(text), voice: mine[0].voice, voiceName: mine[0].voiceName, mood, emotion, speed: Math.round(base * (PACE[emotion] || 1) * 100) / 100, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) };
    if (index[key] && was && alike(was.emotion, emotion)) { all.push({ ...o, emotion: was.emotion, speed: was.speed }); continue; }   /* the clip there already fits */
    all.push(o); (index[key] ? redo : todo).push(o);
  }
  return { root, all, todo, redo, novoice };
}
if (/again-cast\.mjs$/.test(process.argv[1] || "")) {   /* run as a command, not when imported or bundled into the tests */
  const game = process.argv[2]; if (!game) { console.error("say which game: node tools/audio/again-cast.mjs <game> [--write]"); process.exit(1); }
  const { root, all, todo, redo, novoice } = await againLines(game), list = [...redo, ...todo];
  console.log(`${game}: ${all.length} talk-again lines; ${todo.length} to record, ${redo.length} to record again (the clip there is said the wrong way), ${novoice.length} whose speaker has no voice yet`);
  list.forEach((o, n) => console.log(n, o.who, o.voice, o.emotion, o.speed, "|", o.spoken)); novoice.forEach((x) => console.log("  no voice: " + x));
  /* --write: voice-again.json holds every talk-again line (the record of how each was said); voice-again-todo.json holds only what to record now, in the printed order */
  if (process.argv.includes("--write")) { writeFileSync(root + "voice-again.json", JSON.stringify(all, null, 1) + "\n"); writeFileSync(root + "voice-again-todo.json", JSON.stringify(list, null, 1) + "\n"); }
}
