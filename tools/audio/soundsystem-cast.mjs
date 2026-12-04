/* Wax and Bass's spoken lines and who says them: node tools/audio/soundsystem-cast.mjs [--write] [--list]
   Writes games/soundsystem/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, emotion, speed, stem }]. Docs: docs/audio/HANDOFF.md ("How to carry on").
   PROPOSED CAST (4 December 2026, NOT yet approved by the owner: do not record until it is). Voices already chosen for other games, so no auditions are needed. NOT to be used here (owner, 4 December 2026): Winston Stona, Samuel Buju, Miss Ivy (Shenseea), Iris Ms Lou.
     Uncle Aubrey  Harrison (library)     Cousin Lloyd  Rudy Spragga (young man)       Miss Vi  "woman (middle aged)" (Miss Grant)   The deejay  Gary (library)
     Mr Dodd  Hutton Benedict (library)          Mr Reid  Roy (library)    The shopkeeper  Martin (library)    Mr Khouri  Jasper (library)    Mr Tubby  Man generic (Bog Walk's conductor)
     The hall keeper  Jasper (library)           Zara  Jessica (young woman, library)         The plant worker  Woman generic
   "You" (Pearl, the player) is silent. Real people (Dodd, Reid, Khouri, Tubby) say imagined everyday words, flagged in their journal pages. */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/soundsystem/", import.meta.url).pathname;
const V = {
  aubrey: "df89f42f-f285-4613-adbf-14eedcec4c9e", lloyd: "824d2503-1dd4-4661-b657-8bc73d2fb274", vi: "ed788daa-b057-48f5-9b02-b2bd28179002", deejay: "dc52ada6-0e11-4684-a8fa-e0af5b7bdcb2",
  dodd: "3c0f09d6-e0d7-499c-a594-70c5b7b93048", reid: "f2ddbdca-59d9-4363-abeb-a197d65ea24a", shop: "dcddf1f4-b114-4b5d-9158-895cbba0e406", khouri: "3faa81ae-d3d8-4ab1-9e44-e50e46d33c30",
  tubby: null, keeper: "3faa81ae-d3d8-4ab1-9e44-e50e46d33c30", zara: "eb7ec554-c757-4377-8078-dd4617c5e99c", worker: "aa188bb9-72e0-47ab-9fc8-6b927aaf45cd",
};   /* tubby: the "Man generic" id is not in this repo's cast files: fill it from list_voices before recording */
export const CAST = {
  "Uncle Aubrey": ["aubrey", "content", 0.95], "Cousin Lloyd": ["lloyd", "content", 1.0], "Miss Vi": ["vi", "happy", 0.97], "The deejay": ["deejay", "excited", 1.03],
  "Mr Dodd": ["dodd", "neutral", 0.97], "Mr Reid": ["reid", "determined", 0.97], "The shopkeeper": ["shop", "neutral", 1.0], "Mr Khouri": ["khouri", "neutral", 0.97],
  "Mr Tubby": ["tubby", "content", 0.95], "The hall keeper": ["keeper", "neutral", 0.97], Zara: ["zara", "happy", 1.0], "The plant worker": ["worker", "neutral", 0.97],
};
const MOOD = (who, i, t) => (/!/.test(t) ? ["excited", Math.max(CAST[who][2], 1.03)] : null);
if (import.meta.url === `file://${process.argv[1]}`) {
  const s = readFileSync(root + "src/content.js", "utf8");
  const seen = new Set(), out = []; let i = 0;
  for (const m of [...s.matchAll(/\bL\(\s*"([^"]+)",\s*"((?:\\.|[^"\\])*)"\s*\)/g)].sort((a, b) => a.index - b.index)) {
    const who = m[1], text = m[2].replace(/\\(['"])/g, "$1").replace(/\s+/g, " ").trim();
    if (!CAST[who] || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
    const [v, emo, sp] = CAST[who], mood = MOOD(who, i, text), key = who + "|" + text;
    out.push({ key, who, text, spoken: speakText(text), voice: V[v], voiceName: v, emotion: mood ? mood[0] : emo, speed: mood ? mood[1] : sp, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) }); i++;
  }
  console.log(out.length, "lines;", out.filter((o) => o.voice).length, "with a voice");
  const per = {}; for (const o of out) per[o.who] = (per[o.who] || 0) + 1; console.log(JSON.stringify(per));
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n, o.who, o.emotion, o.speed, o.text));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n");
}
