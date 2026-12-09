/* Independence, 1962: every spoken line and who says it. node tools/audio/independence-cast.mjs [--write] [--list]
   Writes games/independence/voice-cast.json (the people: key "<who>|<text>", stem c-<sha1 8>). Docs: docs/AUDIO.md, docs/games/independence.md.
   Voices (9 December 2026, the owner's own saved Cartesia voices, named by the owner in the chat):
     Trevor ("You", chapters 1 to 7) "Aiden"; Jada ("You", chapter 8) "Small girl child"; Grandma Cissie "Old Jamaican lady"; Uncle Roy "Bob Marley";
     Mum "Shauna (middle aged woman)"; Mr Dacres "Jr cat"; Miss Ivy "Mom"; Aunty Pearl "Rosie"; the Scout leader "Jimmy Cliff"; Mr Gayle "Don topping";
     Miss Vera "Old Jamaican lady"; Miss Campbell "Jessica (young lady)"; and, chosen by the owner on 9 December 2026 after he asked for no repeats:
     Cliff "Kofee", Winston "young child", Grandpa Trevor "Winston Stona", the paper boy "young man (expressive)".
   Also writes games/independence/voice-lines.json (the Narrator: every look and film line, the midnight film, the hope and worry lines it reads out, the
   reset card and the quiz lines; key = the exact words, stem n-<sha1 8>) and, with --batch, games/independence/record-batch.json: every clip still to record
   (new lines, and lines whose voice changed), in the order tools/audio/fetch-lines.mjs reads them.
   The player speaks in this game (owner, 9 December 2026): the story's lines for "You" are recorded under the key "You|<words>". */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/independence/", import.meta.url).pathname;
export const V = {
  "You": ["798de757-6d19-4033-af82-22b5805e7c2b", 1.04], "Jada": ["7ea04cdd-1d37-49f1-b724-e07f36db60de", 1.0], "Grandma Cissie": ["5ef0d4e8-2813-484b-b5c1-4327eaa74624", 0.92],
  "Uncle Roy": ["2bd626f2-4c0c-44f0-940b-034afd5701eb", 0.97], "Mum": ["ed788daa-b057-48f5-9b02-b2bd28179002", 1.0], "Mr Dacres": ["446ff704-529c-4aea-893d-5c8990a6bc14", 0.97],
  "Miss Ivy": ["94c16693-c1c0-4321-a4bb-70a41729cd0d", 0.93], "Aunty Pearl": ["dc27725f-d567-40fc-bbb7-ffd55445fe5d", 1.0], "Winston": ["b883942d-facf-4719-917d-b164d2f3d93b", 1.0],
  "Grandpa Trevor": ["e10a81c4-f597-4382-a675-5cb5d5db7170", 0.95], "The Scout leader": ["90543854-f1d7-4ed4-b265-44eeb96e4d80", 0.97],
  "Cliff": ["dac044c3-0e78-4d47-913b-6e47e80e8e3e", 1.0], "The paper boy": ["9e0fa051-eaef-4108-b0fb-aa134d35044e", 1.0], "Mr Gayle": ["f8b95dbe-5d18-488f-acd3-e2fc7a993680", 0.95], "Miss Vera": ["91558192-531d-427d-84f4-51db27aa6b5c", 0.94],
  "Miss Campbell": ["eb7ec554-c757-4377-8078-dd4617c5e99c", 1.0],
};
/* the voice follows the face (engine/gesture.js mood): a happy line is lifted, a sad or afraid one is slower and lower */
const TONE = { happy: ["excited", 1.06], afraid: ["sad", 0.98], sad: ["sad", 0.92], no: ["neutral", 0.95], question: ["content", 1.0], explain: ["content", 1.0], calm: ["content", 0.96], yes: ["content", 1.0] };
const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
if (import.meta.url === `file://${process.argv[1]}`) {
  const C = await import(root + "src/content.js");
  const out = [], seen = new Set();
  /* "You" is Trevor in chapters 1 to 7 and Jada (his grandchild) in chapter 8 (TALKS8 and TALKS8b) */
  const add = (who, text, mood, as = who) => { text = norm(text); const key = who + "|" + text; if (!V[as] || seen.has(key)) return; seen.add(key); const [emo, sp] = TONE[mood] || ["content", 1]; out.push({ key, who, text, spoken: speakText(text), voice: V[as][0], emotion: emo, speed: +(sp * V[as][1]).toFixed(2), stem: "c-" + sha(key) }); };
  for (const [name, T] of Object.entries({ TALKS1: C.TALKS1, TALKS2: C.TALKS2, TALKS3: C.TALKS3, TALKS4: C.TALKS4, TALKS6: C.TALKS6, TALKS7: C.TALKS7, TALKS8: C.TALKS8, TALKS8b: C.TALKS8b }))
    for (const lines of Object.values(T)) for (const l of lines) add(l.who, l.text, l.mood, l.who === "You" && /^TALKS8/.test(name) ? "Jada" : l.who);
  for (const T of [C.FLAVOUR, C.FLAVOUR7]) for (const [id, lines] of Object.entries(T)) for (const t of lines) add(C.NAMES[id], t, /!/.test(t) ? "happy" : "calm");
  /* the Narrator: what the look and film scenes say, the midnight film (built when it plays), the hopes and worries it reads, the reset card and the quiz */
  const NARRATOR = "06d22dff-4250-4f54-be10-a82700f8d924", nar = new Map();
  const addN = (t, emotion = "neutral", speed = 0.95) => { t = norm(t); if (t.length > 3 && !nar.has(t)) nar.set(t, { emotion, speed }); };
  for (const lk of Object.values(C.LOOKS)) for (const t of [...(lk.say || []), ...(lk.lines || [])]) addN(t);   /* notes are shown, not spoken (engine/storyvoice.js lookLines) */
  const main = readFileSync(root + "src/main.js", "utf8");
  const arr = (name) => { const m = main.match(new RegExp("const " + name + " = (\\[[^\\n]*\\]);")); return m ? new Function("return " + m[1])() : []; };
  for (const name of ["before", "dark", "after"]) for (const t of arr(name)) addN(t);
  const ml = main.match(/SV\.lookLines\(\{ say: \[\.\.\.before, \.\.\.dark, \.\.\.after\], lines: (\[[^\n]*?\]) \}\)/); if (ml) for (const t of new Function("return " + ml[1])()) addN(t);
  for (const pair of Object.values(C.HOPES)) for (const t of pair) addN(t);   /* the board's first hope and last worry are read in the dark minute */
  addN("Start again?. This wipes everything, even your journal.");
  const q = await (await import("./quiz-lines.mjs")).gameQuizLines("independence");
  for (const t of q) addN(t, /\?$/.test(norm(t)) ? "curious" : "content", 0.95);
  const narOut = [...nar].map(([key, v]) => ({ key, stem: "n-" + sha(key), text: speakText(key).replace(/\?\./g, "?").replace(/([a-z]):(?=[a-z])/gi, "$1 "), emotion: v.emotion, speed: v.speed }));
  console.log(out.length, "character lines,", narOut.length, "Narrator lines");
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n, o.who, o.emotion, o.speed, o.spoken));
  if (process.argv.includes("--batch")) {   /* before --write: compares with the saved voice-cast.json and the clips already in voices/index.json */
    const oldCast = new Map(JSON.parse(readFileSync(root + "voice-cast.json", "utf8")).map((o) => [o.key, o.voice]));
    let idx = {}; try { idx = JSON.parse(readFileSync(root + "site/voices/index.json", "utf8")); } catch { /* none */ }
    const batch = [];
    for (const o of out) if (oldCast.get(o.key) !== o.voice || !idx[o.key]) batch.push({ key: o.key, stem: o.stem, who: o.who, text: o.spoken, voice: o.voice, emotion: o.emotion, speed: o.speed });
    for (const n of narOut) if (!idx[n.key]) batch.push({ key: n.key, stem: n.stem, who: "Narrator", text: n.text, voice: NARRATOR, emotion: n.emotion, speed: n.speed });
    writeFileSync(root + "record-batch.json", JSON.stringify(batch, null, 1) + "\n"); console.log(batch.length, "clips to record -> games/independence/record-batch.json");
  }
  if (process.argv.includes("--write")) { writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n"); writeFileSync(root + "voice-lines.json", JSON.stringify(narOut, null, 1) + "\n"); }
}
