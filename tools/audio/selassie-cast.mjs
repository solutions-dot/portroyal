/* The Emperor's Arrival: spoken lines and who says them: node tools/audio/selassie-cast.mjs [--write] [--list]
   Writes games/selassie/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, emotion, speed, stem }]. Ruth is the player and is silent. Haile Selassie I and Mortimo Planno have no invented words, so they have no lines and no voice.
   Voices (owner approved the table, 28 November 2026): Grandma Adina "Old Jamaican lady", Mum "woman (middle aged)", Uncle Levi "Sizzla" (was "Buju Male" until 6 December 2026), Mr. Brown "Man generic", Young Adina "Small girl child". */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/selassie/", import.meta.url).pathname;
export const V = { teddy: "798de757-6d19-4033-af82-22b5805e7c2b", pearl: "8a0755f0-e939-4228-bf16-81d141498320", adina: "5ef0d4e8-2813-484b-b5c1-4327eaa74624", mum: "ed788daa-b057-48f5-9b02-b2bd28179002", levi: "6d19c8ed-0ab5-465b-92fd-c6287c4fe82e", brown: "e09b6b48-9904-49ed-9c67-6d4def9deda0", young: "7ea04cdd-1d37-49f1-b724-e07f36db60de" };
/* owner, 6 December 2026: Teddy is now the "Aiden" voice (was "Young jamaican boy" on 29 November 2026) and Miss Pearl "Other old jamaican lady" (talk-again lines only, tools/audio/again-cast.mjs) */
export const CAST = { Teddy: ["teddy", "content", 1.0], "Miss Pearl": ["pearl", "content", 0.95], "Grandma Adina": ["adina", "content", 0.95], Mum: ["mum", "content", 0.97], "Uncle Levi": ["levi", "content", 0.95], "Mr. Brown": ["brown", "neutral", 0.97], "Young Adina": ["young", "content", 1.0] };
/* Directed delivery for the second half (lines 20 to 39, owner: "bring the sentences alive, this is for children"); the first 20 were recorded in the plain pass (content/neutral) and are the ones to redo first if they sound flat. */
const LIVE = { "Remember this meeting place, by the striped post.": ["affectionate", 0.97], "Stay beside us. We have plenty of time.": ["affectionate", 0.95], "We can wait here, away from the aircraft.": ["content", 0.97], "Each person has a story of their own.": ["curious", 0.95], "Some people have travelled a long way.": ["content", 0.9], "A little. I am glad we came together.": ["affectionate", 0.95], "People have not always treated Rastafari fairly.": ["sad", 0.92], "Yes. I still know who I am.": ["proud", 0.95], "Today I stand here with hope.": ["proud", 0.93], "Yes.": ["excited", 0.88], "I have carried it a long way.": ["affectionate", 0.9], "What a day we have had.": ["excited", 1.0], "No. But I can listen.": ["affectionate", 0.95], "Today I understood why this mattered to him.": ["content", 0.93], "Your bus ticket is on the veranda rail.": ["affectionate", 1.0], "The picture has another memory beside it now.": ["affectionate", 0.95], "And you have your own story to tell.": ["excited", 1.0], "I will remember the welcome.": ["proud", 0.95], "There is still work to do.": ["content", 0.93], "We can carry this hope into tomorrow.": ["excited", 0.98] };
const MOOD = (who, t) => LIVE[t] || (/!$/.test(t) ? ["excited", Math.max(CAST[who][2], 1.03)] : /\b(hard years|not always treated|fairly|tired|long way)\b/i.test(t) ? ["sad", Math.min(CAST[who][2], 0.93)] : null);
if (import.meta.url === `file://${process.argv[1]}`) {
  const s = readFileSync(root + "src/content.js", "utf8");
  const seen = new Set(), out = [];
  for (const m of s.matchAll(/\bL\(\s*"([^"]+)",\s*"((?:\\.|[^"\\])*)"\s*\)/g)) {
    const who = m[1], text = m[2].replace(/\\(['"])/g, "$1").replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\s+/g, " ").trim();
    if (!CAST[who] || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
    const [v, emo, sp] = CAST[who], mood = MOOD(who, text), key = who + "|" + text;
    out.push({ key, who, text, spoken: speakText(text), voice: V[v], voiceName: v, emotion: mood ? mood[0] : emo, speed: mood ? mood[1] : sp, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) });
  }
  console.log(out.length, "lines;", out.filter((o) => o.voice).length, "with a voice");
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n, o.who, o.emotion, o.speed, o.spoken));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n");
}
