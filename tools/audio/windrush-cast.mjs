/* Windrush's spoken lines and who says them: node tools/audio/windrush-cast.mjs [--write] [--list]
   Reads L("Who", "text") in games/windrush/src/content.js. The player ("You": the child, Naomi/Maya) is silent.
   Writes games/windrush/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, voiceName, emotion, speed, stem }]. A speaker with no voice yet has voice null and is skipped by the recording tools.
   Voices (28 November 2026, owner's saved Cartesia voices unless marked library): May "Shauna", Samuel "jr cat" (owner, 30 November 2026; it was "Buju Male"), Iris (elderly, 2018) "Ms lou", Pearl "Old Jamaican lady", Lionel "Michael Sharpe",
   Mr Hart "Archie" and Mr Gray "Roy" (library, British: the owner said both are white men, give them British accents).
   Black British women (owner, 28 November 2026: "julia and saira can work", from Cartesia's British library voices; auditioned by ear): Celia "Julia", Anita "Saira", Asha "Courtney" (owner: "julia and saira can work ... and courtney", in the order Celia, Anita, Asha).
   Every line is directed (emotion and pace) because the games are for children: see mood(). */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/windrush/", import.meta.url).pathname;
const V = { may: "ed788daa-b057-48f5-9b02-b2bd28179002", samuel: "446ff704-529c-4aea-893d-5c8990a6bc14", iris: "91558192-531d-427d-84f4-51db27aa6b5c", pearl: "5ef0d4e8-2813-484b-b5c1-4327eaa74624", lionel: "5292be3e-f857-4a68-b239-e2f99c2bd93a", hart: "ef191366-f52f-447a-a398-ed8c0f2943a1", gray: "f2ddbdca-59d9-4363-abeb-a197d65ea24a", celia: "273f9ef7-9fc2-4def-88bb-ab108c6249ca", anita: "1e9b9b3d-d2ce-4cac-9d05-bc36a63fa28e", asha: "16a4052e-1f11-47ac-95f5-9330bee062f9" };
export const CAST = { May: "may", Samuel: "samuel", Iris: "iris", Pearl: "pearl", Lionel: "lionel", "Mr Hart": "hart", "Mr Gray": "gray", Celia: "celia", Anita: "anita", Asha: "asha" };
const OVR = { "Celia|It is small, but you will not be alone.": ["affectionate", 0.95], "Anita|An adviser can help us challenge what has happened.": ["proud", 0.95], "Anita|Missing papers do not make Grandma at fault.": ["affectionate", 0.95], "Anita|Yes, if Grandma would like that.": ["affectionate", 0.95], "Asha|We will work through it with you.": ["affectionate", 0.95], "Asha|You do not have to do this alone.": ["affectionate", 0.93], "Mr Gray|The room is not available to your family.": ["neutral", 0.93], "Mr Gray|I will not let it to you.": ["neutral", 0.9], "Mr Hart|The train is this way. Keep your bags beside you.": ["content", 1.0], "Mr Hart|This is Tilbury, in Essex. London is farther inland.": ["content", 0.97],
  "Pearl|Write when you can. Tell me the little things.": ["affectionate", 0.92], "Pearl|Especially that. A letter can bring someone close.": ["affectionate", 0.92], "May|We will keep a place for each other.": ["affectionate", 0.92], "May|Always. We can carry more than one home.": ["affectionate", 0.93],
  "Samuel|He turned us away because we are Black.": ["sad", 0.9], "Samuel|That is racism. It is unfair, and it hurts.": ["sad", 0.9], "Samuel|There is nothing wrong with you or our family.": ["affectionate", 0.92], "May|We will leave now. Stay beside me, Iris.": ["anxious", 0.97],
  "Iris|They want papers to show my right to be here.": ["sad", 0.92], "Iris|I came on my mother’s passport. This is my home.": ["proud", 0.93], "Iris|I worked here. I raised my family here.": ["proud", 0.93], "Iris|They turned me away when I asked for care.": ["sad", 0.9], "Iris|These papers show parts of my life.": ["content", 0.93], "Iris|They are not all of me.": ["proud", 0.92], "Iris|And we will keep telling our stories.": ["proud", 0.95] };
const mood = (who, t, base) => {
  const k = who + "|" + t; if (OVR[k]) return OVR[k];
  if (/\?$/.test(t)) return ["curious", 1.0];
  if (/!$/.test(t)) return ["excited", 1.05];
  if (/worried|alone|miss people|lonely|hurts|turned away|unfair/i.test(t)) return ["sad", 0.92];
  if (/together|family|home|love|care|close|friends|welcome|room at our table|not be alone/i.test(t)) return ["affectionate", 0.95];
  if (/hope|chances|new|work|life here|proud|choice|saved|learn/i.test(t)) return ["proud", 0.95];
  return ["content", 0.97];
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const src = readFileSync(root + "src/content.js", "utf8").split("\n");
  const seen = new Set(), out = [];
  src.forEach((line) => {
    for (const m of line.matchAll(/\bL\(\s*"([^"]+)",\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)')\s*\)/g)) {
      const who = m[1], text = (m[2] ?? m[3]).replace(/\\(['"])/g, "$1").replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\s+/g, " ").trim();
      if (!(who in CAST) || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
      const v = CAST[who], [emotion, speed] = mood(who, text), key = who + "|" + text;
      out.push({ key, who, text, spoken: speakText(text), voice: v ? V[v] : null, voiceName: v, emotion, speed, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) });
    }
  });
  const by = {}; out.forEach((o) => (by[o.who] = (by[o.who] || 0) + 1));
  console.log(out.length, "lines;", out.filter((o) => o.voice).length, "with a voice;", JSON.stringify(by));
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n + "|" + o.who + "|" + (o.voiceName || "NONE") + "|" + o.emotion + "|" + o.speed + "|" + o.spoken));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n");
}
