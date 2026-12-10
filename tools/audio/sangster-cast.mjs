/* Sir Donald Sangster: 48 Days, spoken lines and who says them: node tools/audio/sangster-cast.mjs [--write] [--list]
   Writes games/sangster/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, emotion, speed, stem }]. 
   Voices: Mr Sangster speaks in the voice cloned from his own 1967 recording (owner, 8 December 2026: "Donald sangster" in the account),
   labelled as a recreated voice in his journal page. Mr Dixon "Man generic" (d4cd9717, the voice of clerks elsewhere) and Miss Gayle "Shauna (middle aged woman)" (owner, 8 December 2026).
   Chapters 2 to 7 (owner, 10 December 2026): Mr Neita "generic male", Miss Patrick "Woman generic", Mrs Clarke "Other old jamaican lady", Miss Maud "Old Jamaican lady", Shanice "8 year old girl". Everton (the player, "You") is silent. */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/sangster/", import.meta.url).pathname;
const V = { sangster: "4a23c7ec-8751-47a3-9e99-e41e3e42f7d2", dixon: "d4cd9717-9a69-4127-87ba-3b8377b24ada", gayle: "ed788daa-b057-48f5-9b02-b2bd28179002",
  neita: "54e2eb56-f80c-488b-8035-ca63bb19ab1d", patrick: "aa188bb9-72e0-47ab-9fc8-6b927aaf45cd", clarke: "8a0755f0-e939-4228-bf16-81d141498320", maud: "5ef0d4e8-2813-484b-b5c1-4327eaa74624", shanice: "48857062-97b1-42c0-836b-ac712c383667" };
export const CAST = { "Mr Sangster": ["sangster", "calm", 0.95], "Mr Dixon": ["dixon", "content", 0.98], "Miss Gayle": ["gayle", "content", 1.0],
  "Mr Neita": ["neita", "content", 0.98], "Miss Patrick": ["patrick", "content", 1.0], "Mrs Clarke": ["clarke", "content", 0.95], "Miss Maud": ["maud", "content", 0.95], "Shanice": ["shanice", "content", 1.0] };
const MOOD = (who, i, t) => null;   /* Mr Sangster is quiet and exact: one even delivery */
if (import.meta.url === `file://${process.argv[1]}`) {
  const s = readFileSync(root + "src/content.js", "utf8");
  const seen = new Set(), out = []; let i = 0;
  const found = [...s.matchAll(/\bL\(\s*"([^"]+)",\s*"((?:\\.|[^"\\])*)"\s*\)/g), ...s.matchAll(/who:\s*['"]([^'"]+)['"],\s*text:\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)")/g)].sort((a, b) => a.index - b.index);
  for (const m of found) {
    const who = m[1], text = (m[2] ?? m[3]).replace(/\\(['"])/g, "$1").replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\s+/g, " ").trim();
    if (!CAST[who] || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
    const [v, emo, sp] = CAST[who], mood = MOOD(who, i, text), key = who + "|" + text;
    out.push({ key, who, text, spoken: speakText(text), voice: v ? V[v] : null, voiceName: v, emotion: mood ? mood[0] : emo, speed: mood ? mood[1] : sp, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) }); i++;
  }
  /* repeat lines: FLAVOUR = { <person id>: ["text", ...] }, spoken by PEOPLE[id] */
  const people = Object.fromEntries([...(s.match(/export const PEOPLE = \{([^}]*)\}/)?.[1] ?? "").matchAll(/(\w+):\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const fl = s.match(/export const FLAVOUR = \{([\s\S]*?)\n\};/)?.[1] ?? "";
  for (const row of fl.matchAll(/^\s*(\w+):\s*\[(.*)\],?\s*$/gm)) for (const t of row[2].matchAll(/"((?:\\.|[^"\\])*)"/g)) {
    const who = people[row[1]], text = t[1]; if (!who || !CAST[who] || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
    const [v, emo, sp] = CAST[who], key = who + "|" + text;
    out.push({ key, who, text, spoken: speakText(text), voice: v ? V[v] : null, voiceName: v, emotion: emo, speed: sp, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) });
  }
  console.log(out.length, "lines;", out.filter((o) => o.voice).length, "with a voice");
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n, o.who, o.emotion, o.speed, o.text));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n");
}
