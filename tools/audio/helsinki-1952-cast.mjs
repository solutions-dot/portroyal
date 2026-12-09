/* Gold in Helsinki, 1952: every spoken line and who says it. node tools/audio/helsinki-1952-cast.mjs [--write] [--list]
   Writes games/helsinki-1952/voice-cast.json (the people: key "<who>|<text>", stem c-<sha1 8>) and record-todo.json (the clips still to record: file, voice, emotion,
   speed, spoken words). The Narrator's clips are made by helsinki-1952-text.mjs and are not touched here. The player ("You") is silent.
   No word is added to the record: these are the plain imagined everyday words in games/helsinki-1952/src/content.js (the four runners say only imagined everyday words).
   Voices (owner, 9 December 2026, from the saved Cartesia voices): Mr Bennett "Jr cat", Lloyd "Aiden", Mr Hollis "Rupert" (a British library voice, picked for a London trainer),
   Mr Pryce "Jimmy Cliff", Arthur Wint "Bob Marley", Leslie Laing "Don topping", Herb McKenley "generic male", George Rhoden "Male generic", Aarne "Corey" (a cheerful young
   library voice: the library has no child voice, so he is a young adult speaking plainly), Jada "Amira", Mr Clarke "Sizzla". The owner may change any by ear. */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/helsinki-1952/", import.meta.url).pathname;
export const V = {
  "Jr cat": "446ff704-529c-4aea-893d-5c8990a6bc14", "Aiden": "798de757-6d19-4033-af82-22b5805e7c2b", "Rupert": "0ad65e7f-006c-47cf-bd31-52279d487913",
  "Jimmy Cliff": "90543854-f1d7-4ed4-b265-44eeb96e4d80", "Bob Marley": "2bd626f2-4c0c-44f0-940b-034afd5701eb", "Don topping": "f8b95dbe-5d18-488f-acd3-e2fc7a993680",
  "generic male": "54e2eb56-f80c-488b-8035-ca63bb19ab1d", "Male generic": "0a97a9a1-2320-40a8-a867-7925ca0d48d2", "Corey": "630ed21c-2c5c-41cf-9d82-10a7fd668370",
  "Amira": "dad7a35f-9f07-4f22-9834-5be3db014d36", "Sizzla": "6d19c8ed-0ab5-465b-92fd-c6287c4fe82e",
};
/* who -> [voice name, "", usual pace] (the shape tools/audio/again-cast.mjs reads) */
export const CAST = {
  "Mr Bennett": ["Jr cat", "", 0.95], "Lloyd": ["Aiden", "", 1], "Mr Hollis": ["Rupert", "", 0.95], "Mr Pryce": ["Jimmy Cliff", "", 0.95],
  "Arthur Wint": ["Bob Marley", "", 0.93], "Leslie Laing": ["Don topping", "", 0.95], "Herb McKenley": ["generic male", "", 0.97], "George Rhoden": ["Male generic", "", 0.95],
  "Aarne": ["Corey", "", 1], "Jada": ["Amira", "", 1], "Mr Clarke": ["Sizzla", "", 0.95],
};
const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
const TONE_OF = { calm: "content", explain: "content", happy: "happy", yes: "content" };
/* lines said with more life than their mood alone gives */
const OWN = { "Jada|It is Champs! The whole island is here.": ["excited", 1.02], "Aarne|So many flags! Which one is yours?": ["excited", 1.02], "Arthur Wint|Tell the team: we run for Jamaica.": ["proud", 0.93], "George Rhoden|Ask me at the tape.": ["determined", 0.95] };
if (import.meta.url === `file://${process.argv[1]}`) {
  const C = await import(root + "src/content.js");
  let have = {}; try { have = JSON.parse(readFileSync(root + "site/voices/index.json", "utf8")); } catch { /* none yet */ }
  const chars = [], todo = [], seen = new Set();
  const add = (who, text, mood) => {
    text = norm(text); const key = who + "|" + text; if (!CAST[who] || seen.has(key)) return; seen.add(key);
    const [vn, , base] = CAST[who], voice = V[vn], [own, ownSp] = OWN[key] || [], emotion = own || TONE_OF[mood] || "content", speed = ownSp || base, stem = "c-" + sha(key);
    chars.push({ key, who, text, spoken: speakText(text), voice, voiceName: vn, emotion, speed, stem });
    if (!have[key]) todo.push({ file: stem + ".mp3", voice, voiceName: vn, emotion, speed, text: speakText(text), who, key });
  };
  for (const lines of Object.values(C.TALK_LINES)) for (const l of lines) { if (l.who === "You") continue; add(l.who, l.text, l.mood); }
  console.log(chars.length, "character lines,", todo.length, "to record");
  if (process.argv.includes("--list")) todo.forEach((o, n) => console.log(n, o.who, o.voiceName, o.emotion, o.speed, o.file, "|", o.text));
  if (process.argv.includes("--write")) { writeFileSync(root + "voice-cast.json", JSON.stringify(chars, null, 1) + "\n"); writeFileSync(root + "record-todo.json", JSON.stringify(todo, null, 1) + "\n"); console.log("written voice-cast.json and record-todo.json"); }
}
