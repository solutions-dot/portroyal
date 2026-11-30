/* Air Jamaica's spoken lines and who says them: node tools/audio/air-jamaica-cast.mjs [--write] [--list]
   Writes games/air-jamaica/voice-cast.json: [{ key: "<who>|<text>", who, text, spoken, voice, emotion, speed, stem }]. The player ("You") is silent. Chef Louis Bailey's words are imagined (docs/games/air-jamaica.md).
   Voices (28 November 2026, from the owner's saved Cartesia voices): Mum "woman (middle aged)", Aunt Marcia "Ms lou" (owner, 28 November 2026: dorraine samuels sounds like a newscaster, use her very sparingly), Mr Hines Winston Stona, Captain Ross "Man generic" (second), Mr Grant "Don topping", Chef Bailey "Buju Male", Mr Clarke Michael Sharpe.
   Every line is directed (emotion and pace) because the games are for children (owner, 28 November 2026): see DIR. */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { speakText } from "./voice-script.mjs";
const root = new URL("../../games/air-jamaica/", import.meta.url).pathname;
const V = { mum: "ed788daa-b057-48f5-9b02-b2bd28179002", marcia: "91558192-531d-427d-84f4-51db27aa6b5c", hines: "e10a81c4-f597-4382-a675-5cb5d5db7170", ross: "d4cd9717-9a69-4127-87ba-3b8377b24ada", grant: "f8b95dbe-5d18-488f-acd3-e2fc7a993680", chef: "e09b6b48-9904-49ed-9c67-6d4def9deda0", clarke: "5292be3e-f857-4a68-b239-e2f99c2bd93a" };
export const CAST = { Mum: ["mum", "content", 0.97], "Aunt Marcia": ["marcia", "content", 0.97], "Mr Hines": ["hines", "content", 0.97], "Captain Ross": ["ross", "content", 0.97], "Mr Grant": ["grant", "content", 0.95], "Chef Bailey": ["chef", "content", 0.97], "Mr Clarke": ["clarke", "content", 0.95] };
const DIR = {
  "Dee! You came. Do I look all right?": ["excited", 1.03], "Yellow, pink and lime green. All the crew wear them.": ["excited", 1.0], "Fifty-eight of us start work today.": ["proud", 0.97], "Yes. It is a Douglas DC-8. A big jet.": ["proud", 0.97], "Air Jamaica is a Jamaican airline for Jamaican people.": ["proud", 0.95], "Mr Hines is by the steps. Say hello.": ["affectionate", 1.0],
  "Mind the steps, young lady. They are new.": ["proud", 0.97], "Blue and white, with the airline's name on them.": ["proud", 0.97], "Today planes fly from here to Miami and New York.": ["excited", 1.0], "I work on the ground. I put out the steps.": ["content", 0.95], "Now look along the line of crew. What a sight!": ["excited", 1.05],
  "Good morning, young lady. Come to see us off?": ["curious", 0.97], "I am the captain. I fly this jet.": ["proud", 0.95], "Air Canada lends the new airline some captains.": ["content", 0.97], "Jamaican pilots fly with us too.": ["proud", 0.97], "Up over the sea, and then north.": ["excited", 0.97], "Look at the bird on our tail on your way.": ["excited", 1.0], "Then go up to your Mum in the waving gallery.": ["affectionate", 0.97],
  "Dee, up here! Come to the rail.": ["excited", 1.05], "The waving gallery. Families come to wave.": ["content", 0.97], "We stand up high and watch the planes leave.": ["content", 0.95], "Maybe. Wave anyway. Here she goes!": ["excited", 1.05],
  "Tia, this is your first big flight!": ["excited", 1.05], "Some Air Jamaica flights have a chef.": ["curious", 1.0], "He serves Jamaican food, up in the sky.": ["excited", 1.0], "Yes! Read about it in the magazine.": ["excited", 1.03], "It is in the pocket in front of your seat.": ["content", 0.97],
  "Welcome, young lady. I am the flying chef.": ["excited", 1.03], "Only some. Today I am on yours!": ["excited", 1.05], "I ask the passengers how they like it.": ["curious", 1.0], "Come and see what is on my trolley.": ["excited", 1.03],
  "Ackee and saltfish? Thank you, little miss.": ["excited", 1.0], "Mmm. It tastes like my mother's kitchen.": ["affectionate", 0.93], "I am going to Toronto to see my daughter.": ["affectionate", 0.95], "Now I take a little Jamaica with me.": ["proud", 0.93],
  "Dee! Look at her. Isn't she lovely?": ["excited", 1.03], "New owners took over the airline this year.": ["content", 0.97], "They gave the planes a whole new look.": ["excited", 1.0], "You will see. Say hello to Mr Hines first.": ["affectionate", 1.0],
  "Dee! You were nine when the first jet flew.": ["excited", 1.0], "Twenty-five years. I look after the engines now.": ["proud", 0.95], "This is an Airbus. It has two engines.": ["content", 0.97], "The new owners want every flight on time.": ["content", 0.95], "Go round the front and read her name.": ["excited", 1.0],
  "Tia, come and sit with me. I have news.": ["sad", 0.93], "Yes. The airline owed a lot of money.": ["sad", 0.92], "Jamaica could not keep paying for it.": ["sad", 0.9], "So another airline will take over the planes.": ["sad", 0.92], "Caribbean Airlines, from Trinidad and Tobago.": ["content", 0.93], "Open my old box on the table. I kept something.": ["affectionate", 0.95],
  "Tia, I have a surprise for you.": ["excited", 1.0], "We are going to Florida to see Auntie Joy.": ["excited", 1.0], "We fly home on the thirtieth of April.": ["content", 0.95], "It is the last Air Jamaica flight home.": ["sad", 0.93], "Yes. Aunt Marcia flew on the first day.": ["affectionate", 0.95], "We fly on the last.": ["sad", 0.9],
  "Tia, this is it. The last Air Jamaica flight home.": ["sad", 0.93], "I wanted to fly on the Love Bird one more time.": ["affectionate", 0.92], "Say hello to Mr Grant across the aisle.": ["affectionate", 0.97],
  "Good evening, young lady.": ["affectionate", 0.95], "In 1969 I watched the first jet leave.": ["affectionate", 0.92], "I waved from the waving gallery.": ["affectionate", 0.95], "Then your family saw the first and the last.": ["proud", 0.93], "Look out of the window. We are nearly home.": ["excited", 0.97],
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const s = readFileSync(root + "src/content.js", "utf8");
  const seen = new Set(), out = [];
  for (const m of s.matchAll(/\bL\(\s*"([^"]+)",\s*"((?:\\.|[^"\\])*)"\s*\)/g)) {
    const who = m[1], text = m[2].replace(/\\(['"])/g, "$1").replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\s+/g, " ").trim();
    if (!CAST[who] || seen.has(who + "|" + text)) continue; seen.add(who + "|" + text);
    const [v, emo, sp] = CAST[who], d = DIR[text], key = who + "|" + text;
    if (!d) console.log("undirected:", who, text);
    out.push({ key, who, text, spoken: speakText(text), voice: V[v], voiceName: v, emotion: d ? d[0] : emo, speed: d ? d[1] : sp, stem: "c-" + createHash("sha1").update(key).digest("hex").slice(0, 8) });
  }
  console.log(out.length, "lines;", out.filter((o) => o.voice).length, "with a voice");
  if (process.argv.includes("--list")) out.forEach((o, n) => console.log(n, o.who, o.emotion, o.speed, o.spoken));
  if (process.argv.includes("--write")) writeFileSync(root + "voice-cast.json", JSON.stringify(out, null, 1) + "\n");
}
