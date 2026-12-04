/* The story table (engine/story.js). t: talk. d: carry something and put it down (TASKS). l: look at or do something that changes where
   you can see it (LOOKS). w: a card, a camera scene or the quiz. show: the story people who are there in that step.
   Tasks are only these four kinds, as in every other game. A listen-and-answer sound game (engine/soundgame.js) is part of a look: LOOKS.<id>.game. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const LANE = ["aubrey", "lloyd", "vi"],
  LAWN = ["aubrey", "dodd", "reid", "deejay"],
  SHOP = ["shop", "aubrey"],
  BACK = ["aubrey", "lloyd"],
  PLANT = ["khouri", "aubrey", "lloyd"];
export const STEPS = {
  /* 1. The lane (about 1950) */
  8: w("lane", "", "film", 9, { film: "lane", show: LANE }),
  9: w("lane", "", "playing", 10, { film: "lane", show: LANE }),
  10: t("lane", "Talk to your uncle Aubrey at his bench.", ["aubrey"], 11, { show: LANE, journal: "you" }),
  11: l("lane", "Look at the amplifier on the bench.", ["ampcheck"], 12, { show: LANE, journal: "amp" }),
  12: t("lane", "Talk to your cousin Lloyd.", ["lloyd"], 13, { show: LANE, journal: "soundsystem" }),
  13: d("lane", "Carry the amplifier to the speaker box.", ["amp"], 14, { show: LANE }),
  14: t("lane", "Talk to Miss Vi by the box.", ["vi"], 15, { show: LANE }),
  15: l("lane", "Look at the name on the box.", ["board"], 16, { show: LANE, journal: "lane" }),
  16: w("lane", "The box is switched on.", "film", 17, { film: "dance", show: LANE }),
  17: w("lane", "The box is switched on.", "playing", 20, { film: "dance", show: LANE }),
  /* 2. The big dogs (about 1955): a made-up night on a made-up lawn, then a record shop */
  20: t("lawn", "Talk to Uncle Aubrey at the gate.", ["aubrey"], 21, { show: LAWN, journal: "clash" }),
  21: l("lawn", "Look at the Downbeat sound.", ["downbeat"], 22, { show: LAWN, journal: "dodd" }),
  22: t("lawn", "Talk to Mr Dodd.", ["dodd"], 23, { show: LAWN }),
  23: l("lawn", "Look at the Trojan sound.", ["trojan"], 24, { show: LAWN, journal: "reid" }),
  24: t("lawn", "Talk to Mr Reid.", ["reid"], 25, { show: LAWN }),
  25: t("lawn", "Talk to the deejay at the microphone.", ["deejay"], 26, { show: LAWN, journal: "said" }),
  26: w("lawn", "The lawn decides.", "film", 27, { film: "clash", show: LAWN }),
  27: w("lawn", "The lawn decides.", "playing", 28, { film: "clash", show: LAWN }),
  28: t("shop", "At the record shop, talk to the shopkeeper.", ["shop"], 29, { show: SHOP }),
  29: l("shop", "Look at the record with no label.", ["blank"], 30, { show: SHOP, journal: "labels" }),
  30: t("shop", "Talk to Uncle Aubrey.", ["aubrey"], 40, { show: SHOP }),
  /* 3. A voice on a disc (the back room of an electronics shop, after closing). Its owner is not shown: no death date found (4 December 2026). */
  40: t("backroom", "Talk to Uncle Aubrey at the door.", ["aubrey"], 41, { show: BACK }),
  41: l("backroom", "Look at the cutting machine.", ["cutter"], 42, { show: BACK }),
  42: d("backroom", "Carry the blank disc to the machine.", ["blankdisc"], 43, { show: BACK }),
  43: t("backroom", "Talk to Lloyd at the microphone.", ["lloyd"], 44, { show: BACK }),
  44: w("backroom", "Lloyd sings.", "film", 45, { film: "voice", show: BACK }),
  45: w("backroom", "Lloyd sings.", "playing", 46, { film: "voice", show: BACK }),
  46: t("backroom", "Talk to Uncle Aubrey.", ["aubrey"], 50, { show: BACK }),
  /* 4. The press (about 1957) */
  50: t("plant", "Talk to Mr Khouri at the press.", ["khouri"], 51, { show: PLANT, journal: "press" }),
  51: l("plant", "Look at the pressing machine.", ["plantpress"], 52, { show: PLANT }),
  52: d("plant", "Carry Lloyd's master disc to the press.", ["master"], 53, { show: PLANT }),
  53: l("plant", "Listen to the test pressings.", ["testpress"], 54, { show: PLANT, journal: "testpress" }),
  54: t("plant", "Talk to Mr Khouri about the test.", ["khouri"], 55, { show: PLANT }),
  55: w("plant", "The presses run.", "film", 56, { film: "press", show: PLANT }),
  56: w("plant", "The presses run.", "playing", 57, { film: "press", show: PLANT }),
  57: t("plant", "Talk to Lloyd.", ["lloyd"], 58, { show: PLANT }),
  58: w("plant", "The story so far.", "end", null, { end: true, show: PLANT }),
};
export const TASKS = {
  amp: { place: "lane", item: "amp", start: [-6.4, 0.93, -4.1, 0.2], from: [-5.6, -3.0], to: [5.6, 2.0], at: [5.6, 0.86, 0.2], label: "Pick up the amplifier", put: "Put the amplifier on the box" },
  blankdisc: { place: "backroom", item: "disc", start: [-2.2, 0.86, 1.3, 0], from: [-1.6, 1.9], to: [0.3, 0.6], at: [0.0, 0.93, -1.0], label: "Pick up the blank disc", put: "Put the disc on the machine" },
  master: { place: "plant", item: "disc", start: [-3.2, 0.86, 2.2, 0], from: [-3.0, 3.0], to: [-1.0, 0.2], at: [-0.8, 0.98, -1.6], label: "Pick up the master disc", put: "Put the disc by the press" },
};
const V = (p, look, fov) => ({ p, look, fov });
export const LOOKS = {
  ampcheck: {
    place: "lane", at: [-5.7, -3.3], label: "Look at the amplifier", title: "Uncle Aubrey's amplifier", view: V([-5.4, 1.45, -2.9], [-6.4, 1.0, -4.1], 38), sound: "valve",
    say: ["The valves glow. A low hum starts."],
    lines: ["An amplifier makes a small sound big.", "Aubrey wants three sounds from it: low, middle and high.", "Listen. Then tell him which one he played."],
    game: "amp", page: "amp",
  },
  board: {
    place: "lane", at: [6.6, 3.0], label: "Look at the name", title: "Glorious Top Hi-Fi", view: V([6.6, 1.5, 3.4], [6.6, 1.0, 0.4], 42), sound: "tap",
    say: ["Aubrey painted it himself."],
    lines: ["The name is made up, like the lane.", "Real lanes and yards had sounds like this one, on a small scale."],
    page: "lane",
  },
};
Object.assign(LOOKS, {
  downbeat: { place: "lawn", at: [-6.2, 2.6], label: "Look at the Downbeat", title: "Sir Coxsone Downbeat", view: V([-6.2, 1.7, 3.2], [-9, 1.4, -1.5], 44), sound: "hum", say: ["A tall stack of speakers hums on the left."], lines: ["A sound system's name is its flag.", "Clement Dodd, called Coxsone, ran the Downbeat.", "Sources say it began about 1954."], page: "dodd" },
  trojan: { place: "lawn", at: [6.2, 2.6], label: "Look at the Trojan", title: "Duke Reid the Trojan", view: V([6.2, 1.7, 3.2], [9, 1.4, -1.5], 44), sound: "hum", say: ["Another stack of speakers answers on the right."], lines: ["Arthur Reid, called Duke, had a sound too.", "He had been a policeman before.", "Sources do not agree why it was called the Trojan."], page: "reid" },
  blank: { place: "shop", at: [0.4, 0.2], label: "Look at the record", title: "A record with no label", view: V([0.4, 1.5, 0.8], [0.4, 0.98, -1.5], 40), sound: "tap", say: ["The paper label has been rubbed off."], lines: ["A rare record could be kept secret this way.", "A rival could not read its name.", "The shop is made up. It has no name."], page: "labels" },
  cutter: { place: "backroom", at: [0.2, 0.9], label: "Look at the cutting machine", title: "A disc cutting machine", view: V([-0.6, 1.5, 0.8], [0.0, 0.95, -1.0], 40), sound: "valve", say: ["A heavy turntable, and a cutting arm above it."], lines: ["A needle cuts a groove into a soft disc as a voice sings.", "The first disc is one copy. It wears out fast.", "No photograph of a Kingston machine was found. This one is a general picture."], page: "cutter" },
  plantpress: { place: "plant", at: [0.2, 1.4], label: "Look at the press", title: "A record press", view: V([0.4, 1.8, 1.2], [0.0, 1.0, -2.0], 42), sound: "hum", say: ["Two hot plates close on a disc."], lines: ["Heat and pressure squeeze a disc into shape.", "Each stamp makes one record.", "This press is a general picture."], page: "press" },
  testpress: { place: "plant", at: [3.2, 0.4], label: "Listen to the test pressings", title: "The test pressings", view: V([3.0, 1.6, 0.8], [3.6, 0.95, -1.2], 40), sound: "valve", say: ["Three first copies on the table."], lines: ["A test pressing is the first copy of a batch.", "Listen for clicks and hiss. A bad one must not go out."], game: "press", page: "testpress" },
});
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
