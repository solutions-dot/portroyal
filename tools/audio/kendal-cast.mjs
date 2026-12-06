/* Kendal 1957's spoken lines and who says them: node tools/audio/kendal-cast.mjs [--write] [--list]
   Reads { who: '...', text: '...' } in games/kendal/src/content.js. The player ("You", `Y`) is silent.
   Writes games/kendal/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, voiceName, emotion, speed, stem }].
   Voices (28 November 2026, owner's saved Cartesia voices unless marked library; Kofee is retired, "woman (middle aged)" is retired):
   Gran "Old Jamaican lady", Mass Dudley "Winston Stona", Mr. Abel "Buju Male", Mr. Clive "Bob Marley", Mass Ezra "generic male", Mr. Gordon "Man generic" (first), Mr. Ellis "Jr cat", The traveller "Michael Sharpe",
   Miss Ruby "Ms lou", Miss Cleo and The lady "Woman generic" (shared: The lady has three lines in the 1840s), The mother "Shauna", Miss Pearl "Shenseea", Sister Louise "Other old jamaican lady", Nurse Gray "Faye Ellington", Miss Joy "Jessica" (owner, 29 November 2026: replaced dorraine samuels),
   Lloyd "very young jamaican boy", Ezra (the boy of the 1890s) "Aiden" (owner, 6 December 2026: he left "Young jamaican boy"; the old Mass Ezra of 1957 keeps his own voice), Andre "Aiden" (a teenager), The boy (the boy at the Kingston station in 1845 and on the open carriage, chapter 2) "Aiden" too (owner, 6 December 2026: he no longer shares Ezra's voice), Dawn "Small girl child",
   The surveyor "Don topping" and The clerk "Man generic" (second). Owner, 28 November 2026: no Kendal character is a white English person, so no library voices here.
   Every line is directed (emotion and pace) because the games are for children (owner, 28 November 2026): see mood().   Owner, 29 November 2026: Gran now speaks in the new "Mom" voice (older lady, 70s to 80s), so the grandmothers do not all sound the same.   Owner, 29 November 2026: Lloyd speaks in "young child" (his first voice, "very young jamaican boy", is no longer in the account). */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/kendal/", import.meta.url).pathname;
const V = { gran: "94c16693-c1c0-4321-a4bb-70a41729cd0d", dudley: "e10a81c4-f597-4382-a675-5cb5d5db7170", abel: "5f2ecbd7-34e9-48b9-b5ac-9b543078d6e6", clive: "2bd626f2-4c0c-44f0-940b-034afd5701eb", ezra57: "54e2eb56-f80c-488b-8035-ca63bb19ab1d", gordon: "e09b6b48-9904-49ed-9c67-6d4def9deda0", ellis: "446ff704-529c-4aea-893d-5c8990a6bc14", traveller: "5292be3e-f857-4a68-b239-e2f99c2bd93a", ruby: "91558192-531d-427d-84f4-51db27aa6b5c", cleo: "aa188bb9-72e0-47ab-9fc8-6b927aaf45cd", mother: "ed788daa-b057-48f5-9b02-b2bd28179002", pearl: "04335f47-1c97-45ab-a42c-fab4145e52ef", louise: "8a0755f0-e939-4228-bf16-81d141498320", gray: "c6f27449-17f7-4ec6-afcc-fc4ea217b099", joy: "eb7ec554-c757-4377-8078-dd4617c5e99c", lloyd: "b883942d-facf-4719-917d-b164d2f3d93b", boy: "bfbef678-1120-4061-84bc-46ed6033bec0", andre: "798de757-6d19-4033-af82-22b5805e7c2b", aiden: "798de757-6d19-4033-af82-22b5805e7c2b", dawn: "7ea04cdd-1d37-49f1-b724-e07f36db60de", surveyor: "f8b95dbe-5d18-488f-acd3-e2fc7a993680", clerk: "d4cd9717-9a69-4127-87ba-3b8377b24ada" };
/* speaker -> [voice, default emotion, default speed] */
export const CAST = { Gran: ["gran", "affectionate", 0.95], "Mass Dudley": ["dudley", "content", 0.95], "Mr. Abel": ["abel", "proud", 0.95], "Mr. Clive": ["clive", "content", 0.97], "Mass Ezra": ["ezra57", "proud", 0.95], "Mr. Gordon": ["gordon", "proud", 0.97], "Mr. Ellis": ["ellis", "excited", 1.0], "The traveller": ["traveller", "curious", 0.97], "Miss Ruby": ["ruby", "excited", 1.0], "Miss Cleo": ["cleo", "excited", 1.03], "The lady": ["cleo", "anxious", 1.0], "The mother": ["mother", "affectionate", 0.93], "Miss Pearl": ["pearl", "excited", 1.03], "Sister Louise": ["louise", "anxious", 1.0], "Nurse Gray": ["gray", "anxious", 1.0], "Miss Joy": ["joy", "affectionate", 0.97], Lloyd: ["lloyd", "excited", 1.05], "The boy": ["aiden", "excited", 1.0], Ezra: ["aiden", "proud", 1.03], Andre: ["andre", "curious", 1.0], Dawn: ["dawn", "sad", 0.9], "The surveyor": ["surveyor", "content", 0.97], "The clerk": ["clerk", "excited", 1.03] };
/* emotion and pace from the words and the scene (n is the source line: 1957 night and the crash, lines 221 to 262) */
/* lines the rules flatten or get wrong (set by hand) */
const OVR = {
  "Easy, Bess. Stand still, girl.": ["affectionate", 0.95], "When it rains, this road turns to mud. Carts get stuck.": ["content", 0.97], "Everyone is slow on this road. That is how it is.": ["content", 0.92], "Thank you, child. Bess feels lighter already.": ["affectionate", 0.97], "Come. Men are working down the road. Something new.": ["curious", 1.0], "Some say it will take our work.": ["sad", 0.93], "You see far, child. I worry too.": ["affectionate", 0.95],
  "My horse is lame today. This road is hard on everyone.": ["content", 0.97], "An hour to Spanish Town, they say. I have my doubts.": ["content", 0.95],
  "Mind the poles, child. I am measuring the land.": ["content", 1.0], "Look at the men digging. The ground must be flat and straight.": ["curious", 1.0], "Much faster. We hope to open next year.": ["excited", 1.0], "Come back for the first train. You will not forget it.": ["proud", 1.0],
  "First class rides in the closed carriage. It costs more.": ["content", 1.0], "Third class is the open carriage with benches. It costs less.": ["content", 1.0], "Today, the Governor rides in the company's own carriage.": ["proud", 1.0], "Please keep back from the engine. She is hot and loud.": ["anxious", 1.0],
  "Welcome to the hill station, child.": ["affectionate", 0.97], "So the banana train never waits.": ["excited", 1.03],
  "I cut them this morning. The train takes them to the port.": ["content", 1.0], "Then a ship takes them across the sea.": ["content", 0.97], "By mule, over rough tracks. It took much longer.": ["content", 0.97], "The train changed everything for farmers like me.": ["proud", 0.97], "Please carry four bunches to the wagon, child.": ["affectionate", 1.0],
  "It is a big train today. Please keep to your own coach.": ["content", 1.0], "Families with children, the back coaches are quieter.": ["content", 1.0], "Everything is fine back here. Try to rest.": ["content", 0.97], "We are climbing to Greenvale. After that, the long way down.": ["content", 0.97],
  "Thank you, child. Water, please. Slowly, do not spill.": ["affectionate", 0.97],
  "Welcome to Kendal. This is where it happened.": ["sad", 0.93], "My grandmother was one of the helpers that night.": ["sad", 0.95], "She ran down the hill with a lamp. Like you.": ["affectionate", 0.95],
  "Yes. Good brakes, and no crowding. Those lessons matter.": ["proud", 0.95],
};
const mood = (n, who, t, base) => {
  if (OVR[t]) return OVR[t];
  const night = n >= 221 && n <= 262;
  if (night) {
    if (/^Mama! Mama!/.test(t)) return ["excited", 1.08];
    if (who === "Dawn") return ["sad", 0.9];
    if (/remember|forget|did not make it|alive|Thank God|together|God bless/i.test(t)) return ["sad", 0.92];
    if (/\?$/.test(t)) return ["anxious", 1.03];
    if (/!$/.test(t)) return ["anxious", 1.05];
    if (/Good work|kind heart|Thank you, child/i.test(t)) return ["proud", 0.95];
    return who === "Gran" && n >= 259 ? ["affectionate", 0.92] : ["anxious", 1.0];
  }
  if (/\?$/.test(t)) return ["curious", 1.0];
  if (/!$/.test(t)) return ["excited", 1.05];
  if (/railway|steam|engine|iron|faster|fast\b/i.test(t) && /^(Lloyd|The boy|Ezra)$/.test(who)) return ["excited", 1.05];
  if (/never waits|without fail|always check|brakes/i.test(t) && who === "Mr. Abel") return ["proud", 0.93];
  if (/remember|Every September|They should be remembered|deserve thanks/i.test(t)) return ["sad", 0.93];
  if (/lovely day|sea was so blue|full|happy/i.test(t) && /^(Gran|The mother)$/.test(who)) return ["affectionate", 0.95];
  return [base[1], base[2]];
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const src = readFileSync(root + "src/content.js", "utf8").split("\n");
  const seen = new Set(), out = [];
  src.forEach((line, i) => {
    for (const m of line.matchAll(/who:\s*'([^']+)',\s*text:\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`([^`]*)`)/g)) {
      const who = m[1], text = (m[2] ?? m[3] ?? m[4]).replace(/\\(['"])/g, "$1").replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\s+/g, " ").trim();
      if (!CAST[who] || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
      const base = CAST[who], [emotion, speed] = mood(i + 1, who, text, base), key = who + "|" + text;
      out.push({ key, who, text, spoken: speakText(text), voice: V[base[0]], voiceName: base[0], emotion, speed, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) });
    }
  });
  /* lines whose text is chosen by the story: { who: 'X', text: cond ? `a` : cond ? `b` : `c` } (a first pass missed these: Mass Dudley's chapter 2 reply has three variants) */
  src.forEach((line, i) => {
    for (const m of line.matchAll(/who:\s*'([^']+)',\s*text:\s*([^`'"\s][^}]*?)\s*\}/g)) {
      const who = m[1]; if (!CAST[who] || !/\?/.test(m[2])) continue;
      for (const q of m[2].matchAll(/`([^`]*)`|'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g)) {
        const text = (q[1] ?? q[2] ?? q[3]).replace(/\\(['"])/g, "$1").replace(/\s+/g, " ").trim();
        if (!/\s/.test(text) || /^(help|worry)$/.test(text) || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
        const base = CAST[who], [emotion, speed] = mood(i + 1, who, text, base), key = who + "|" + text;
        out.push({ key, who, text, spoken: speakText(text), voice: V[base[0]], voiceName: base[0], emotion, speed, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) });
      }
    }
  });
  console.log(out.length, "lines;", out.filter((o) => o.voice).length, "with a voice");
  const by = {}; out.forEach((o) => (by[o.who] = (by[o.who] || 0) + 1)); console.log(JSON.stringify(by));
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n + "|" + o.who + "|" + o.emotion + "|" + o.speed + "|" + o.spoken));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n");
}
