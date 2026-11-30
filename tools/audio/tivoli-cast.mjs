/* Tivoli's spoken lines and who says them: node tools/audio/tivoli-cast.mjs [--write] [--list]
   Reads { who: '...', text: '...' } in games/tivoli/src/content.js. The player ("You") is silent. Every speaker is fictional; real people never speak (docs/games/tivoli.md). Pastor Grant reads the Prime Minister's real, sourced 2017 apology as a quotation, in his own voice.
   Writes games/tivoli/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, voiceName, emotion, speed, stem }].
   Voices (28 November 2026, owner's saved Cartesia voices): Gran Ivy "Ms lou", Miss Pearl "Old Jamaican lady" (owner's change), Mr Brown "Winston Stona", Ivy "Amira", Mass Roy "Bob Marley", Pastor Grant "Buju Male", Mr Clarke "Michael Sharpe", Miss Dawn "Woman generic", Coach Davis "Jr cat", Andre "Aiden", Kemesha "Jessica" (owner, 29 November 2026: was "Shenseea").
   Every line is directed (emotion and pace) because the games are for children (owner, 28 November 2026). Tivoli is Mature 13+ and its 2010 chapters are told gently and sadly, never with excitement: see mood(). */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/tivoli/", import.meta.url).pathname;
const V = { granivy: "91558192-531d-427d-84f4-51db27aa6b5c", pearl: "5ef0d4e8-2813-484b-b5c1-4327eaa74624", brown: "e10a81c4-f597-4382-a675-5cb5d5db7170", ivy: "dad7a35f-9f07-4f22-9834-5be3db014d36", roy: "2bd626f2-4c0c-44f0-940b-034afd5701eb", grant: "1f2d4cc3-5950-41a5-bfda-c9801fab8a75", clarke: "5292be3e-f857-4a68-b239-e2f99c2bd93a", dawn: "aa188bb9-72e0-47ab-9fc8-6b927aaf45cd", davis: "446ff704-529c-4aea-893d-5c8990a6bc14", andre: "798de757-6d19-4033-af82-22b5805e7c2b", kemesha: "eb7ec554-c757-4377-8078-dd4617c5e99c" };
export const CAST = { "Gran Ivy": "granivy", "Miss Pearl": "pearl", "Mr Brown": "brown", Ivy: "ivy", "Mass Roy": "roy", "Pastor Grant": "grant", "Mr Clarke": "clarke", "Miss Dawn": "dawn", "Coach Davis": "davis", Andre: "andre", Kemesha: "kemesha" };
const OVR = { "Ivy|Hello! I am Ivy. This is my yard.": ["excited", 1.05], "Ivy|Look! We live here now.": ["excited", 1.05], "Ivy|Tivoli Gardens. It is new.": ["excited", 1.0], "Ivy|Hello again! I am all grown up now.": ["excited", 1.05], "Coach Davis|Hello! We train for the next match today.": ["excited", 1.03], "Pastor Grant|His words were these.": ["content", 0.9], "Pastor Grant|“We are truly sorry for the pain and loss that occurred.”": ["sad", 0.88], "Pastor Grant|In December 2017 there was more news.": ["content", 0.93], "Gran Ivy|No, darling. Many people died.": ["sad", 0.88], "Gran Ivy|Some of them were our neighbours.": ["sad", 0.88], "Gran Ivy|We will remember them together.": ["sad", 0.9], "Gran Ivy|The noise has stopped now.": ["sad", 0.9] };
const mood = (who, t) => {
  const k = who + "|" + t; if (OVR[k]) return OVR[k];
  if (/died|funeral|lost|loss|killed|unlawfully|held for days|taken away|questioning|hurt|forget|remember them|nowhere to go|old neighbours|justice|waiting here for news|answers/i.test(t)) return ["sad", 0.9];
  if (/state of emergency|barricade|extra powers|clear Back-o-Wall|Government wants|Keep away|stay together|Stay close|frightening|trouble|garrison|argue about/i.test(t)) return ["anxious", 0.97];
  if (/\?$/.test(t)) return ["curious", 1.0];
  if (/!$/.test(t)) return ["excited", 1.05];
  if (/darling|child|youngster|safe and proud|hope|smile|look after each other|Welcome|Take care|Mind the step|Mind how/i.test(t)) return ["affectionate", 0.95];
  if (/started in|football|dance|band|music|mural|famous|strong|Commission|report|changed/i.test(t)) return ["proud", 0.97];
  return ["content", 0.97];
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const src = readFileSync(root + "src/content.js", "utf8").split("\n");
  const seen = new Set(), out = [];
  src.forEach((line) => {
    for (const m of line.matchAll(/who:\s*(?:'([^']+)'|"([^"]+)")\s*,\s*text:\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`([^`]*)`)/g)) {
      const who = m[1] ?? m[2], text = (m[3] ?? m[4] ?? m[5]).replace(/\\(['"])/g, "$1").replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\s+/g, " ").trim();
      if (!(who in CAST) || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
      const v = CAST[who], [emotion, speed] = mood(who, text), key = who + "|" + text;
      out.push({ key, who, text, spoken: speakText(text), voice: V[v], voiceName: v, emotion, speed, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) });
    }
  });
  const by = {}; out.forEach((o) => (by[o.who] = (by[o.who] || 0) + 1));
  console.log(out.length, "lines;", out.filter((o) => o.voice).length, "with a voice;", JSON.stringify(by));
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n + "|" + o.who + "|" + o.voiceName + "|" + o.emotion + "|" + o.speed + "|" + o.spoken));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n");
}
