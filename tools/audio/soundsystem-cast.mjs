/* Wax and Bass's spoken lines and who says them: node tools/audio/soundsystem-cast.mjs [--write] [--list]
   Writes games/soundsystem/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, emotion, speed, stem }]. Docs: docs/audio/HANDOFF.md ("How to carry on").
   PROPOSED CAST (4 December 2026, NOT yet approved by the owner: do not record until it is). Every character is Jamaican, so only the OWNER'S OWN saved voices are used (no British
   library voices). NOT to be used here (owner, 4 December 2026): Winston Stona, Samuel Buju, Shenseea, Ms Lou. Accents were not heard by the assistant: the owner confirms them by ear.
     Uncle Aubrey  "Male generic"     Cousin Lloyd  Spragga (young man)       Miss Vi  Faye Ellington (older lady)     The deejay  "young man (expressive)"
     Mr Dodd  "generic male"          Mr Reid  "Man generic" (d4cd9717)        The shopkeeper  Don Topping            Mr Khouri  "msn generic3"
     Mr Tubby  "Man generic" (e09b6b48)   The hall keeper  Shauna (middle aged woman)   Zara  Amira (teenage girl)              The plant worker  Woman generic
   "You" (Pearl, the player) is silent. Real people (Dodd, Reid, Khouri, Tubby) say imagined everyday words, flagged in their journal pages. */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/soundsystem/", import.meta.url).pathname;
const V = {
  aubrey: "0a97a9a1-2320-40a8-a867-7925ca0d48d2", lloyd: "824d2503-1dd4-4661-b657-8bc73d2fb274", vi: "c6f27449-17f7-4ec6-afcc-fc4ea217b099", deejay: "9e0fa051-eaef-4108-b0fb-aa134d35044e",
  dodd: "54e2eb56-f80c-488b-8035-ca63bb19ab1d", reid: "d4cd9717-9a69-4127-87ba-3b8377b24ada", shop: "f8b95dbe-5d18-488f-acd3-e2fc7a993680", khouri: "1f2d4cc3-5950-41a5-bfda-c9801fab8a75",
  tubby: "e09b6b48-9904-49ed-9c67-6d4def9deda0", keeper: "ed788daa-b057-48f5-9b02-b2bd28179002", zara: "dad7a35f-9f07-4f22-9834-5be3db014d36", worker: "aa188bb9-72e0-47ab-9fc8-6b927aaf45cd",
};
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
