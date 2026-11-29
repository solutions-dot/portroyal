/* The repeat lines of the eight older games (what a person says when you talk to them again), each with its speaker's voice and its
   direction: node tools/audio/later-cast.mjs <game> [--write]
   Owner, 29 November 2026: "Ok record them all with emotion and expression". The newer games keep these lines in FLAVOUR and use
   tools/audio/again-cast.mjs; the older games keep them in LATER (Kendal, Melissa, Eventide, Nanny Town, Bog Walk), in each person's
   `later` (Garvey) or in MORE (Port Royal), so this tool reads those. It writes the same two files as again-cast.mjs:
   games/<game>/voice-again.json (every such line and how it was said) and voice-again-todo.json (what to record now).
   - The speaker is the name the game shows (its person placements), so the clip's key "who|text" is the one the game asks for.
     Garvey's real people (Marcus Garvey, the two Amys) are told by the Narrator: those lines are keyed by their plain text (owner rule 3).
   - The face's mood is the game's own LINE_MOOD for the line; the voice's tone is TONE (below), chosen per line to fit the words and the mood.
   - A line built from data at run time, or said by someone the player cannot talk to, is listed and skipped. */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { speakText } from "./voice-script.mjs";
import { TONE_OF } from "./again-cast.mjs";
const NARRATOR = { voice: "06d22dff-4250-4f54-be10-a82700f8d924", voiceName: "narrator", speed: 0.95 };
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
const strs = (src) => [...src.matchAll(/`((?:\\.|[^`\\])*)`|'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g)].map((m) => m[1] ?? m[2] ?? m[3]).map((r) => { try { return norm(JSON.parse('"' + r.replace(/\\'/g, "'").replace(/"/g, '\\"') + '"')); } catch { return norm(r); } });
const prose = (t) => t.length >= 3 && /[a-z]/.test(t) && /[ .!?]/.test(t) && !t.includes("${") && /^[A-Z"“‘']/.test(t);
const PACE = { sad: 0.95, wistful: 0.95, nostalgic: 0.96, sympathetic: 0.96, calm: 0.98, excited: 1.03, happy: 1.01, scared: 1.02, anxious: 1.0 };

/* how each line is said, where its mood alone would not say it well (29 November 2026) */
export const TONE = {
  /* Kendal 1957 */
  "You think the railway will help. We shall see.": "skeptical", "Bess is stubborn today. Load her, child.": "content", "Fresh yams! Sweet potatoes!": "excited",
  "My head is strong. I am used to the weight.": "proud", "A railway! I will believe it when I see it.": "skeptical", "Flat and straight. That is the secret of a railway.": "proud",
  "Look at that smoke! Like a cloud on wheels.": "excited", "You ride, child. Tell me all about it.": "affectionate", "I cannot wait to get on!": "excited",
  "Isn't she beautiful, the Projector?": "excited", "Oh, my nerves!": "anxious", "The banana train never waits.": "determined", "Careful with those bunches!": "serious",
  "Bananas for the ship, in two days.": "determined", "Always check the brakes.": "serious", "Steep hill, careful train.": "serious", "I will be a driver one day!": "excited",
  "Can I blow the whistle? Father says no.": "curious", "Hold the hamper tight, my dear.": "affectionate", "Twelve coaches! I counted!": "excited", "Hurry up, let us find a window!": "excited",
  "Hold on tight when it goes downhill.": "serious", "Look after that lamp.": "affectionate", "All aboard!": "excited", "Bun and cheese!": "excited", "Coconut water, nice and cold!": "excited",
  "Sit still, my dear. The train is climbing.": "affectionate", "What a view!": "happy", "I can see all the lights!": "excited", "What a lovely day.": "happy", "Rest, my dear.": "affectionate",
  "Lean on me.": "affectionate", "I want to see all the stations!": "excited", "Look at the stars!": "excited", "Shh. Almost home.": "affectionate", "Everything is fine.": "calm", "Try to rest.": "sympathetic",
  "Stay close to me.": "anxious", "Keep that lamp high, my dear.": "anxious", "Everyone is helping. Thank God.": "grateful", "Water, please, child. The pipe is by the road.": "anxious",
  "Thank you, child. Keep it steady.": "grateful", "More water, if you can.": "anxious", "I want my mama.": "sad", "Call the names! Loud and clear!": "determined", "Go well, child.": "sympathetic",
  "Hold on to what we still have.": "wistful", "Take your time. There is no hurry here.": "calm", "My grandmother never talked much about that night. But she never forgot.": "wistful", "I will tell my friends.": "determined",
  /* Hurricane Melissa */
  "Hush, Winston. We are safe in here.": "sympathetic", "This house has stood a long time. It will stand tonight.": "determined", "Stay low, Pearl. Stay together.": "anxious", "Hush, Delroy. We are safe in here.": "sympathetic",
  "The wind is so loud, Pearl.": "scared", "Water and tins are going fast today!": "excited", "Everyone is buying early. That is wise.": "content", "I will go to the church when the time comes.": "calm",
  "I remember Gilbert. Oh yes.": "nostalgic", "The wind is so loud!": "scared", "Will you stay with me?": "scared", "I am not scared. Okay, a little.": "anxious", "We bring water and food. Stay safe.": "sympathetic",
  "We will check every house.": "determined", "I still have the old nails.": "nostalgic", "Mind the new roof. It is shiny.": "proud",
  /* Nanny Town */
  "Quiet now, child.": "anxious", "Walk where I walk.": "serious", "Watch for the lantern.": "serious", "The town is up there, in the mist.": "calm", "Not far now.": "affectionate",
  "My best helper! The yams are growing.": "happy", "The yams are growing well.": "content", "Everybody works here. Everybody eats.": "proud", "Hold the horn steady. Breathe slow.": "calm",
  "The path is steep. That is good for us.": "determined", "Race you to the cotton tree!": "excited", "Did you see the high rock?": "excited", "I am watching the river trail.": "serious",
  "Hours of warning. That is our gift.": "proud", "Eyes on the valley.": "serious", "Listen for the far horns.": "serious", "Stay low. I will see you after.": "anxious", "Keep that cloak on.": "affectionate",
  "Come here, child. Stay near me.": "affectionate", "You were brave today.": "proud", "Quickly, child!": "scared", "No time. Wake them!": "scared", "Please find her!": "scared", "By the cotton tree. Look there.": "anxious",
  "I am holding your hand.": "sympathetic", "Do not let go.": "scared", "We walk at first light.": "determined", "A new town. The same people.": "wistful", "The river sings here.": "content",
  "Peace has rules. Some are hard.": "wistful", "I still keep the horn.": "proud", "Come and see the paper!": "excited", "Do you want to play again? Ask me.": "happy",
  /* Port Royal */
  "You ate at Abba’s? Her stew is good. I eat later, if there is time.": "content", "Ned tells big stories. Not everyone on those ships was free.": "sad", "Ships come in every day. I carry what they bring.": "content",
  "Ned told you about Morgan? Ha! He tells it bigger every time.": "happy", "Did they fire a gun at the fort? You can hear it across the harbour!": "excited", "Abba’s turtle stew! Best food on the island.": "excited",
  "Did you eat off a pewter plate at Abba’s? Maybe one of mine!": "proud", "Look under any plate for the pineapple. Then you know it is ours.": "proud", "Pewter is mostly tin, with a little copper mixed in to make it strong.": "content",
  "Fresh mangoes today? No, not yet. Mangoes come much later to Jamaica!": "happy", "You ate Abba’s turtle stew? Peter caught that turtle, I bet.": "curious",
  "Come back in the cool of the evening. That is when the market is busy.": "content", "The turtles eat sea grass. We feed the pen every day.": "content", "Grace sends people to me. I send them to Grace!": "happy",
  "A turtle can live a long, long time, if nobody catches it.": "content", "Come in and see my cloth. It came from Holland.": "proud", "The goldsmith next door makes rings and buttons from Spanish silver.": "content",
  "The constable is fair. Mostly.": "skeptical", "No running in the market!": "serious", "Mister Mendes? An honest man. Pays his taxes, and more.": "content", "If you see a fight, come and tell me. Do not join in!": "serious",
  /* Hurricane Melissa, Eventide, Bog Walk */
  "Pull hard! Tie her to the palm.": "determined", "Fill every bucket you can find.": "determined", "Hold Winston tight.": "anxious", "Is the mango tree okay?": "anxious",
  "I am scared, but a little excited.": "excited", "Come early. Do not wait for the rain.": "serious", "Please keep away from the windows.": "serious", "Mind that wire. Do not touch it.": "serious",
  "Keep away from wires.": "serious", "Slow breaths. In and out.": "calm", "We are in good hands.": "calm", "I want to be a weather scientist.": "excited", "Good job today.": "proud",
  "Miss Iris will be glad to see you.": "affectionate", "What is nine and six? Quick!": "excited", "Good mules, mine. Good mules.": "proud", "I cannot wait to ride it!": "excited",
  "Listen to that hum. That is the power.": "excited", "Sit a while. You are safe now.": "sympathetic", "Only what you saw. That is what I will print.": "serious", "God bless, little one.": "affectionate",
  "Say goodnight to all four, now.": "content", "We must do better.": "determined", "They knew you cared.": "sympathetic",
  /* Garvey */
  "Look, the neighbours are coming!": "excited", "We have begun. I am so glad.": "happy", "I am writing the names of the new members.": "proud",
  "There is our ship. She is old, but she is ours.": "proud", "I must speak to the crowd now.": "determined", "I must speak with the delegates now.": "determined",
  "Welcome, neighbours. Thank you for coming.": "grateful", "Welcome. You have come so far to be here.": "grateful", "Look. People are coming in.": "excited",
  "You spoke up. I will remember that.": "proud", "Mind the type!": "serious", "Mind the ink. It stains!": "serious", "Come and join us.": "excited", "I am glad I came.": "content",
  "Friend|I bought five shares. I hope you were right.": "anxious", "Words are easy.": "skeptical", "We shall see.": "skeptical", "Shares, five dollars each!": "excited", "She is old, but she floats.": "happy",
  "I miss the sea at home.": "wistful", "My legs are tired from the journey.": "sad", "Where could those sheets be?": "anxious", "Fair pay. That is all I ask.": "determined",
};
/* voices for people who had none (29 November 2026; the owner: "I am ok with your choices"): each from the owner's saved voices, one their game does not use yet */
export const NEW_VOICES = {
  "melissa|Miss Bev": ["dorraine", "74a89262-c877-4580-af34-28b50a665413", 0.97], "melissa|Keisha": ["smallgirl", "7ea04cdd-1d37-49f1-b724-e07f36db60de", 1.0],
  "melissa|Marlon": ["aiden", "798de757-6d19-4033-af82-22b5805e7c2b", 1.0], "melissa|The soldier": ["msn3", "1f2d4cc3-5950-41a5-bfda-c9801fab8a75", 0.97],
  "garvey|Market seller": ["rosie", "dc27725f-d567-40fc-bbb7-ffd55445fe5d", 0.97], "garvey|Young man": ["malegeneric", "0a97a9a1-2320-40a8-a867-7925ca0d48d2", 1.0],
  /* owner, 29 November 2026: "give me a voice for amy and the other amy (one can be koffe).. no dorraine, no old lady", then "no shenssea" */
  /* then: "amy ashwood should be Amira"; Amy Jacques Garvey stays Shauna ("no leave as is") */
  "garvey|Amy Ashwood": ["amira", "dad7a35f-9f07-4f22-9834-5be3db014d36", 1.0], "garvey|Amy Jacques Garvey": ["shauna", "ed788daa-b057-48f5-9b02-b2bd28179002", 0.97],
  "garvey|Marcus Garvey": ["garvey", "98b523a0-0957-49a4-a1a8-ff3e9205ef59", 0.95],   /* his saved recreated voice (docs/games/garvey.md) */
};
/* the face's mood for a line that has none in its game (Port Royal's repeat lines, a few in Garvey) */
export const MOOD = {
  "You ate at Abba’s? Her stew is good. I eat later, if there is time.": "calm", "Ned tells big stories. Not everyone on those ships was free.": "sad", "Ships come in every day. I carry what they bring.": "explain",
  "Ned told you about Morgan? Ha! He tells it bigger every time.": "happy", "Did they fire a gun at the fort? You can hear it across the harbour!": "question", "Abba’s turtle stew! Best food on the island.": "happy",
  "Did you eat off a pewter plate at Abba’s? Maybe one of mine!": "question", "Look under any plate for the pineapple. Then you know it is ours.": "explain", "Pewter is mostly tin, with a little copper mixed in to make it strong.": "explain",
};
const TONE_OF_MOOD = { ...TONE_OF, calm: "content", greet: "happy", happy: "happy", speech: "excited", point: "content" };   /* a pointing line helps; it is not an order */

function namesOf(game, src) {   /* id -> the name the game shows */
  const m = {}, ev = game === "eventide";
  for (const x of src.matchAll(ev ? /person\('([a-zA-Z0-9]+)', *'([^']+)'/g : /person\('([a-zA-Z0-9]+)', *'[^']+', *'([^']+)'/g)) m[x[1]] ||= ev ? x[2][0].toUpperCase() + x[2].slice(1) : x[2];
  return m;
}
export async function laterLines(game) {
  const root = resolve("games", game) + "/", dir = root + "src/";
  const src = readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => readFileSync(dir + f, "utf8")).join("\n");
  const cast = JSON.parse(readFileSync(root + "voice-cast.json", "utf8")), index = JSON.parse(readFileSync(root + "site/voices/index.json", "utf8"));
  const made = existsSync(root + "voice-again.json") ? JSON.parse(readFileSync(root + "voice-again.json", "utf8")) : [];
  const voiced = new Set(Object.keys(index).map((k) => norm(k.includes("|") ? k.slice(k.indexOf("|") + 1) : k)));
  const voiceOf = {}; for (const c of cast) if (c.voice && !voiceOf[c.who]) voiceOf[c.who] = c;
  let moods = {}; const found = [], skipped = [];   /* found: { who, text, narrated } */
  if (existsSync(dir + "content.js") && /export const LATER/.test(readFileSync(dir + "content.js", "utf8"))) {
    const C = await import(dir + "content.js"); moods = C.LINE_MOOD || {}; const names = namesOf(game, src), P = new Proxy({}, { get: () => undefined });
    for (const [id, f] of Object.entries(C.LATER)) { let who = names[id];
      if (!who && C.TALK && C.TALK[id]) { try { const L = C.TALK[id](P, P) || []; who = (L.find((l) => l && l.who && !/^(You|Y)$/.test(l.who) && l.who !== C.YOU) || {}).who; } catch { /* a talk that needs the game */ } }
      for (const t of strs(String(f))) { if (!prose(t)) continue; if (!who) { skipped.push(`${id}: "${t}" (nobody the player can talk to)`); continue; } found.push({ who, text: t }); } }
  } else if (game === "garvey") {
    for (const m of src.matchAll(/\/\*[\s\S]*?\*\/|^\s*'((?:\\.|[^'\\])*)':\s*'([a-z]+)',?\s*$/gm)) if (m[1]) moods[norm(m[1].replace(/\\'/g, "'"))] = m[2];
    for (const m of src.matchAll(/later:/g)) { const head = src.lastIndexOf("{ id: '", m.index), obj = src.slice(head, m.index), who = (obj.match(/who: '([^']+)'/) || [])[1], real = /real: true/.test(obj.slice(0, 200));
      let line = src.slice(m.index, src.indexOf("\n", m.index));
      /* a real person's own imagined words ({ who: 'Marcus Garvey', imagined: true, text }) are theirs, spoken in their voice (owner, 29 November 2026) */
      for (const x of line.matchAll(/\{ who: '([^']+)', imagined: true, text: '((?:\\.|[^'\\])*)'/g)) found.push({ who: x[1], text: x[2].replace(/\\'/g, "'") });
      line = line.replace(/\{ who: '[^']+', imagined: true, text: '(?:\\.|[^'\\])*'[^}]*\}/g, "");
      for (const t of strs(line)) if (prose(t)) found.push({ who: real ? "" : who, text: t, narrated: real }); }
  } else if (game === "port-royal") {
    for (const m of src.matchAll(/"((?:\\.|[^"\\])*)":\s*"([a-z]+)"/g)) moods[norm(m[1])] = m[2];
    const who = Object.fromEntries([...src.matchAll(/\{ *id: *'(\w+)'[^\n]*?who: *'([^']+)'/g)].map((x) => [x[1], x[2]])); Object.assign(who, { kofi: "Kofi", sailor: "Sam", benning: "Symon Benning" });
    const a = src.indexOf("const MORE = {"), b = src.indexOf("\n};", a);
    for (const line of src.slice(a, b).split("\n")) { const id = (line.match(/^\s*(\w+):/) || [])[1]; if (who[id]) for (const t of strs(line)) if (prose(t)) found.push({ who: who[id], text: t }); }
  }
  const all = [], todo = [], novoice = [], seen = new Set();
  for (const f of found) { const key = f.narrated ? f.text : f.who + "|" + f.text; if (seen.has(key)) continue; seen.add(key);
    const was = made.find((m) => m.key === key); if (voiced.has(f.text) && !was) continue;   /* recorded already, with the story lines */
    const nv = NEW_VOICES[game + "|" + f.who], v = f.narrated ? NARRATOR : voiceOf[f.who] || (nv && { voiceName: nv[0], voice: nv[1], speed: nv[2] }); if (!v) { novoice.push(`${f.who}: ${f.text}`); continue; }
    const mood = moods[f.text] || MOOD[f.text] || "calm", emotion = TONE[f.who + "|" + f.text] || TONE[f.text] || (f.narrated ? "content" : TONE_OF_MOOD[mood] || "content");
    const o = { key, who: f.narrated ? "" : f.who, text: f.text, spoken: speakText(f.text), voice: v.voice, voiceName: v.voiceName, mood, emotion, speed: Math.round((v.speed || 1) * (PACE[emotion] || 1) * 100) / 100, stem: (f.narrated ? "n-" : "c-") + createHash("sha1").update(key).digest("hex").slice(0, 8) };
    if (was && index[key]) { all.push(was); continue; } all.push(o); todo.push(o); }
  return { root, all, todo, novoice, skipped };
}
if (/later-cast\.mjs$/.test(process.argv[1] || "")) {   /* run as a command, not when imported or bundled into the tests */
  const game = process.argv[2]; if (!game) { console.error("say which game: node tools/audio/later-cast.mjs <game> [--write]"); process.exit(1); }
  const { root, all, todo, novoice, skipped } = await laterLines(game);
  console.log(`${game}: ${all.length} repeat lines; ${todo.length} to record, ${novoice.length} whose speaker has no voice, ${skipped.length} skipped`);
  todo.forEach((o, n) => console.log(n, o.who || "(Narrator)", o.voice, o.mood, o.emotion, o.speed, "|", o.spoken)); novoice.forEach((x) => console.log("  no voice: " + x)); skipped.forEach((x) => console.log("  skipped: " + x));
  if (process.argv.includes("--write")) { const old = existsSync(root + "voice-again.json") ? JSON.parse(readFileSync(root + "voice-again.json", "utf8")) : []; const keep = old.filter((o) => !all.some((a) => a.key === o.key));
    writeFileSync(root + "voice-again.json", JSON.stringify([...keep, ...all], null, 1) + "\n"); writeFileSync(root + "voice-again-todo.json", JSON.stringify(todo, null, 1) + "\n"); }
}
