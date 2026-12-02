/* The Pirates of Negril's spoken lines and who says them: node tools/audio/pirates-negril-cast.mjs [--write] [--list]
   Writes games/pirates-negril/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, emotion, speed, stem }]. Docs: docs/audio/HANDOFF.md ("How to carry on").
   PROPOSED CAST (2 December 2026, not yet approved by the owner: do not record until it is). Black characters use the owner's saved voices, light-skinned men
   use Cartesia library voices already used by other games; Tam (the player) is silent.
     Uncle Abel  Winston Stona (older man)       Hosea  Bob Marley (as Mr Cato in Shark Papers)     Dorothy Thomas  Woman generic
     Captain Dillon  Hutton Benedict (library)   Mr Fetherston  Roy (library)    Captain Rackam  Gary (library)    John Eaton  Martin (library)
     Captain Barnet  Harrison (library)          Mr Norris  Jasper (library)    Anne Bonny  OPEN: a light-skinned young woman's library voice is needed;
     "Jessica (young lady, about 18 to 22)" is the stand-in until the owner chooses. */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/pirates-negril/", import.meta.url).pathname;
const V = {
  uncle: "e10a81c4-f597-4382-a675-5cb5d5db7170", hosea: "2bd626f2-4c0c-44f0-940b-034afd5701eb", dorothy: "aa188bb9-72e0-47ab-9fc8-6b927aaf45cd",
  dillon: "3c0f09d6-e0d7-499c-a594-70c5b7b93048", fetherston: "f2ddbdca-59d9-4363-abeb-a197d65ea24a", rackam: "dc52ada6-0e11-4684-a8fa-e0af5b7bdcb2",
  eaton: "dcddf1f4-b114-4b5d-9158-895cbba0e406", barnet: "df89f42f-f285-4613-adbf-14eedcec4c9e", norris: "3faa81ae-d3d8-4ab1-9e44-e50e46d33c30", bonny: "eb7ec554-c757-4377-8078-dd4617c5e99c",
};
export const CAST = {
  "Uncle Abel": ["uncle", "content", 0.95], Hosea: ["hosea", "content", 1.0], "Dorothy Thomas": ["dorothy", "neutral", 0.95], "Captain Dillon": ["dillon", "neutral", 0.97],
  "Mr Fetherston": ["fetherston", "content", 1.0], "Captain Rackam": ["rackam", "determined", 1.0], "John Eaton": ["eaton", "neutral", 1.0],
  "Captain Barnet": ["barnet", "determined", 1.02], "Mr Norris": ["norris", "neutral", 0.97], "Anne Bonny": ["bonny", "determined", 1.0],
};
const MOOD = (who, i, t) => (/!/.test(t) ? ["excited", Math.max(CAST[who][2], 1.03)] : /\b(thank god|free)\b/i.test(t) ? ["happy", 1.0] : null);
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
