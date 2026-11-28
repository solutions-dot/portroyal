/* Hurricane Melissa's spoken lines and who says them: node tools/audio/melissa-cast.mjs [--write] [--list]
   Reads { who: '...', text: '...' } in games/melissa/src/content.js. The player ("You": Hattie, Pearl and today's child) is silent; "x" is a test line.
   Writes games/melissa/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, voiceName, emotion, speed, stem }].
   Voices (28 November 2026, from the owner's saved Cartesia voices; each speaker different): Papa "Buju Male", Mama (1951 and 1988) "Woman generic", Mass Cyril "Bob Marley", Miss Ivy "Ms lou", Dad "Michael Sharpe", Delroy "Young jamaican boy", Mass Clifford "Man generic" (first), Mum "Shauna", Grandpa "Winston Stona" (Dad grown old: baby Winston of 1951), Mr. Raymond "Man generic" (second), Pastor Gayle "generic male", Nurse Simone "Shenseea", Miss Hyacinth "Other old jamaican lady", Jordan "Spragga", Uncle Delroy "Male generic", Miss Campbell "Faye Ellington", Andre "Young jamaican boy" (28 November 2026: was "young man (expressive)", too old for a schoolchild; Delroy of 1988 shares it, in another chapter).
   Every line is directed (emotion and pace) because the games are for children (owner, 28 November 2026): see mood(). */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/melissa/", import.meta.url).pathname;
const V = { papa: "5f2ecbd7-34e9-48b9-b5ac-9b543078d6e6", mama: "aa188bb9-72e0-47ab-9fc8-6b927aaf45cd", cyril: "2bd626f2-4c0c-44f0-940b-034afd5701eb", ivy: "91558192-531d-427d-84f4-51db27aa6b5c", dad: "5292be3e-f857-4a68-b239-e2f99c2bd93a", delroy: "bfbef678-1120-4061-84bc-46ed6033bec0", clifford: "e09b6b48-9904-49ed-9c67-6d4def9deda0", mum: "ed788daa-b057-48f5-9b02-b2bd28179002", grandpa: "e10a81c4-f597-4382-a675-5cb5d5db7170", raymond: "d4cd9717-9a69-4127-87ba-3b8377b24ada", gayle: "54e2eb56-f80c-488b-8035-ca63bb19ab1d", simone: "04335f47-1c97-45ab-a42c-fab4145e52ef", hyacinth: "8a0755f0-e939-4228-bf16-81d141498320", jordan: "824d2503-1dd4-4661-b657-8bc73d2fb274", uncle: "0a97a9a1-2320-40a8-a867-7925ca0d48d2", campbell: "c6f27449-17f7-4ec6-afcc-fc4ea217b099", andre: "bfbef678-1120-4061-84bc-46ed6033bec0" };
export const CAST = { Papa: "papa", Mama: "mama", "Mass Cyril": "cyril", "Miss Ivy": "ivy", Dad: "dad", Delroy: "delroy", "Mass Clifford": "clifford", Mum: "mum", Grandpa: "grandpa", "Mr. Raymond": "raymond", "Pastor Gayle": "gayle", "Nurse Simone": "simone", "Miss Hyacinth": "hyacinth", Jordan: "jordan", "Uncle Delroy": "uncle", "Miss Campbell": "campbell", Andre: "andre" };
/* emotion and pace from the words and the scene (source line n: 1951 to 137, 1988 to 170, 2025 after) */
/* lines the rules miss: urgent or relieved (set by hand) */
const OVR = { "Miss says Gilbert and Melissa were both huge storms.": ["excited", 1.0], "Hattie! Bring everyone here.": ["anxious", 1.05], "Pearl! Tell your father to bring the family here.": ["anxious", 1.05], "Hattie, bring your little brother here.": ["anxious", 1.0], "He is only one year old. Keep him close.": ["affectionate", 0.95], "I am pulling my canoe up the beach.": ["anxious", 1.0], "The sea will rise. A canoe left on the water is lost.": ["anxious", 1.0], "Yes. It is called Gilbert.": ["anxious", 0.97], "We have not had a hurricane here for thirty-seven years.": ["anxious", 0.97], "The wind has gone, and the sun is out.": ["affectionate", 0.97], "Stay on the road. Keep away from wires.": ["anxious", 1.0] };
const mood = (n, who, t) => {
  if (OVR[t]) return OVR[t];
  const prep = (n >= 111 && n <= 133) || (n >= 142 && n <= 166) || (n >= 175 && n <= 195);
  const after = (n >= 134 && n <= 140) || (n >= 167 && n <= 172) || (n >= 213 && n <= 245);
  if (/Thank God|are safe|together|glad|neighbours are for|well\.?$/i.test(t) && !/!$/.test(t)) return ["affectionate", 0.95];
  if (/roof is gone|lost their homes|Half our roof|hole|wind took|alone|old, and/i.test(t)) return ["sad", 0.92];
  if (/\?$/.test(t)) return ["curious", 1.0];
  if (/!$/.test(t)) return prep && /Bring everyone|Help me|quickly/i.test(t) ? ["anxious", 1.05] : ["excited", 1.05];
  if (after && /remember it for ever|bit by bit|rebuild/i.test(t)) return ["proud", 0.93];
  if (prep && /must|quickly|storm is near|coming|get ready|loose|warning|slowly|strange|strong/i.test(t)) return ["anxious", 1.0];
  if (/remember|work is the same|proud|stronger|safe place|ready village|neighbours help/i.test(t)) return ["proud", 0.95];
  if (/^(good|welcome|come|take|read|say hello|want to)/i.test(t)) return ["affectionate", 0.97];
  return ["content", 0.97];
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const src = readFileSync(root + "src/content.js", "utf8").split("\n");
  const seen = new Set(), out = [];
  src.forEach((line, i) => {
    for (const m of line.matchAll(/who:\s*'([^']+)',\s*text:\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`([^`]*)`)/g)) {
      const who = m[1], text = (m[2] ?? m[3] ?? m[4]).replace(/\\(['"])/g, "$1").replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\s+/g, " ").trim();
      if (!CAST[who] || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
      const v = CAST[who], [emotion, speed] = mood(i + 1, who, text), key = who + "|" + text;
      out.push({ key, who, text, spoken: speakText(text), voice: V[v], voiceName: v, emotion, speed, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) });
    }
  });
  console.log(out.length, "lines;", out.filter((o) => o.voice).length, "with a voice");
  const by = {}; out.forEach((o) => (by[o.who] = (by[o.who] || 0) + 1)); console.log(JSON.stringify(by));
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n + "|" + o.who + "|" + o.emotion + "|" + o.speed + "|" + o.spoken));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n");
}
