/* The story table (engine/story.js). t: talk. d: carry something and put it down (TASKS). l: look at or do something that changes where
   you can see it (LOOKS). w: a card, a camera scene or the quiz. show: the story people who are there in that step.
   Tasks are only these four kinds, as in every other game (owner, 2 December 2026). The flight and the search are camera scenes: nothing is shown
   after the last message, and no crash is ever shown.
   Six chapters: a Monday at the airport, the last message, overdue, the search, the report, and the sea wall today. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const FIELD = ["mum", "dad", "sinclair"],
  ROOM = ["lawson", "dad"],
  ROOM2 = ["lawson", "dad", "mum"],
  ROOM3 = ["sinclair", "lawson", "dad", "mum"],
  WALL = ["tanya"];
export const STEPS = {
  /* 1. A Monday at the airport (Palisadoes, 17 January 1949, morning) */
  8: w("apron", "", "film", 9, { film: "morning", show: FIELD }),
  9: w("apron", "", "playing", 10, { film: "morning", show: FIELD }),
  10: t("apron", "Talk to Mum by the fence.", ["mum"], 11, { show: FIELD, journal: "you" }),
  11: d("apron", "Fetch flowers from the stall for Aunt Cora.", ["flowers"], 12, { show: FIELD }),
  12: t("apron", "Talk to Dad.", ["dad"], 13, { show: FIELD, journal: "airport" }),
  13: l("apron", "Look at the engine of the airliner on the apron.", ["engine"], 14, { show: FIELD, journal: "tudor" }),
  14: l("apron", "Look at the arrivals board.", ["board"], 15, { show: FIELD, journal: "flight" }),
  15: t("apron", "Talk to Mr Sinclair at the terminal door.", ["sinclair"], 20, { show: FIELD }),
  /* 2. The last message (the radio room, a little before ten) */
  20: t("office", "Talk to Mr Lawson, the radio man.", ["lawson"], 21, { show: ROOM, journal: "radio" }),
  21: l("office", "Read the log book on the desk.", ["log"], 22, { show: ROOM, journal: "log" }),
  22: l("office", "Look at the chart on the wall.", ["chart"], 23, { show: ROOM, journal: "chart" }),
  23: t("office", "Talk to Dad.", ["dad"], 24, { show: ROOM }),
  24: w("office", "", "film", 25, { place: "sky", film: "flight", show: ROOM }),
  25: w("office", "", "playing", 26, { place: "sky", film: "flight", show: ROOM }),
  26: t("office", "Talk to Mr Lawson.", ["lawson"], 27, { show: ROOM, journal: "silence" }),
  27: t("office", "Talk to Dad.", ["dad"], 30, { show: ROOM }),
  /* 3. Overdue (the airport, afternoon) */
  30: t("apron", "Talk to Mum by the fence.", ["mum"], 31, { show: FIELD }),
  31: l("apron", "Look at the arrivals board.", ["overdue"], 32, { show: FIELD, journal: "late" }),
  32: l("apron", "Look at the empty sky.", ["sky"], 33, { show: FIELD }),
  33: t("apron", "Talk to Mr Sinclair.", ["sinclair"], 34, { show: FIELD }),
  34: t("apron", "Talk to Dad.", ["dad"], 40, { show: FIELD }),
  /* 4. The search (the radio room, evening, then the sea) */
  40: t("office", "Talk to Mr Lawson.", ["lawson"], 41, { show: ROOM2, journal: "wait" }),
  41: l("office", "Look at the key.", ["key"], 42, { show: ROOM2 }),
  42: l("office", "Listen to the receiver.", ["receiver"], 43, { show: ROOM2 }),
  43: w("office", "", "film", 44, { place: "sea", film: "search", show: ROOM2 }),
  44: w("office", "", "playing", 45, { place: "sea", film: "search", show: ROOM2 }),
  45: l("office", "Look at the chart on the wall.", ["area"], 46, { show: ROOM2, journal: "search" }),
  46: t("office", "Talk to Dad.", ["dad"], 47, { show: ROOM2 }),
  47: t("office", "Talk to Mum.", ["mum"], 50, { show: ROOM2 }),
  /* 5. The report (the radio room, December 1949) */
  50: t("office", "Talk to Mr Sinclair.", ["sinclair"], 51, { show: ROOM3, journal: "months" }),
  51: l("office", "Read the report on the side table.", ["report"], 52, { show: ROOM3, journal: "report" }),
  52: t("office", "Talk to Mr Lawson.", ["lawson"], 53, { show: ROOM3 }),
  53: t("office", "Talk to Dad.", ["dad"], 54, { show: ROOM3, journal: "after" }),
  54: t("office", "Talk to Mum.", ["mum"], 60, { show: ROOM3 }),
  /* 6. The sea wall, today */
  60: t("seawall", "Talk to Tanya, your granddaughter.", ["tanya"], 61, { show: WALL, journal: "today" }),
  61: d("seawall", "Carry the flowers to the sea wall.", ["flowers2"], 62, { show: WALL }),
  62: l("seawall", "Look out over the sea.", ["out"], 63, { show: WALL }),
  63: t("seawall", "Talk to Tanya.", ["tanya"], 64, { show: WALL, journal: "ideas" }),
  64: w("seawall", "", "film", 65, { film: "end", show: WALL }),
  65: w("seawall", "", "playing", 66, { film: "end", show: WALL }),
  66: t("seawall", "Talk to Tanya.", ["tanya"], 68, { show: WALL, journal: "unknown" }),
  68: w("seawall", "The story is told.", "end", null, { end: true, show: WALL }),
};
export const TASKS = {
  flowers: { place: "apron", item: "flowers", start: [-14.0, 0.92, 16.7, 0], from: [-14.0, 15.4], to: [8.0, 15.1], at: [8.0, 0.48, 13.9], label: "Take the flowers", put: "Lay the flowers on the bench" },
  flowers2: { place: "seawall", item: "flowers", start: [-1.2, 0.46, 0.2, 0], from: [-1.2, 1.5], to: [4.0, -1.5], at: [4.0, 1.02, -2.8], label: "Take the flowers", put: "Lay the flowers on the wall" },
};
const V = (p, look, fov) => ({ p, look, fov });
/* what each look shows. The real words (the radio messages, the report's finding) are in lines, never invented. */
export const LOOKS = {
  engine: { place: "apron", at: [9.6, 13.4], label: "Look at the engine", title: "A Merlin engine", view: V([9.4, 1.9, 11.6], [6.9, 1.9, 2.4], 48), sound: "wind", say: ["Four engines. This one has a big propeller."], lines: ["A Tudor has four engines, two on each wing.", "Each is a Rolls-Royce Merlin, the same engine as a Spitfire's.", "The propeller pulls the whole airliner through the air."], page: "tudor" },
  board: { place: "apron", at: [24.5, 15.4], label: "Look at the board", title: "The arrivals board", view: V([24.5, 1.5, 16.2], [24.5, 1.5, 13.7], 44), sound: "paper", say: ["Chalk on a board: Star Ariel, from Bermuda."], lines: ["The chalk says: Star Ariel, from Bermuda, due 2.10 pm.", "Star Ariel is a Tudor airliner of British South American Airways.", "She flies with seven crew and thirteen passengers."], page: "flight" },
  log: { place: "office", at: [-0.45, -0.7], label: "Read the log", title: "The log book", view: V([-0.45, 1.5, -1.15], [-0.45, 0.8, -1.9], 42), sound: "paper", say: ["Two messages from the airliner, copied in pencil."], lines: ["Message one: I DEPARTED FROM KINDLEY FIELD AT 8:41 A.M. HOURS. MY ETA AT KINGSTON 2:10 P.M. HOURS.", "I AM FLYING IN GOOD VISIBILITY AT 18,000 FT. WILL YOU ACCEPT CONTROL?", "Message two, 9.42: I WAS OVER 30° N AT 9:37 I AM CHANGING FREQUENCY TO MRX."], page: "log" },
  chart: { place: "office", at: [-2.3, 0.1], label: "Look at the chart", title: "Bermuda to Kingston", view: V([-2.0, 1.6, 0.1], [-3.4, 1.6, 0.1], 55), sound: "paper", say: ["Bermuda, far up here. Kingston, down here."], lines: ["More than twelve hundred miles of open sea.", "The dashed line is a straight track. It is a guess, not her path.", "She was over thirty degrees north at 9.37."], page: "chart" },
  overdue: { place: "apron", at: [24.5, 15.4], label: "Look at the board", title: "The arrivals board", view: V([24.5, 1.5, 16.2], [24.5, 1.5, 13.7], 44), sound: "paper", say: ["Someone has chalked one word under her name."], lines: ["Under Star Ariel, in new chalk: OVERDUE.", "Ten past two has gone by. No airliner has come."], page: "late" },
  sky: { place: "apron", at: [14.0, 15.0], label: "Look at the sky", title: "The empty sky", view: V([14.0, 1.6, 14.6], [16.0, 5.5, -60], 58), sound: "wind", say: ["Everyone looks up at every engine sound."], lines: ["A gull. A far-off plane. Not her.", "The sky over the sea is wide and empty."] },
  key: { place: "office", at: [-0.15, -0.8], label: "Look at the key", title: "The Morse key", view: V([-0.15, 1.3, -1.35], [-0.15, 0.82, -2.06], 36), sound: "wood", say: ["Mr Lawson taps out a call, again and again."], lines: ["He calls the airliner by name, on one frequency, then another.", "A key makes dots and dashes. The radio carries them far."] },
  receiver: { place: "office", at: [-1.1, -0.8], label: "Listen to the receiver", title: "The receiver", view: V([-1.1, 1.25, -1.55], [-1.1, 0.95, -2.38], 40), sound: "wind", say: ["Hiss. Crackle. Hiss."], lines: ["Only static comes from the speaker.", "No voice. No dots and dashes. Only hiss."] },
  area: { place: "office", at: [-2.3, 0.1], label: "Look at the chart", title: "Where they searched", view: V([-2.0, 1.6, 0.1], [-3.4, 1.6, 0.1], 55), sound: "paper", say: ["Now the chart has a red shape on it."], lines: ["The red shape is the search area, about.", "It grew to 55,000 square miles.", "Under it is only sea."], page: "search" },
  report: { place: "office", at: [2.7, -1.3], label: "Read the report", title: "The report, 1949", view: V([2.7, 1.5, -1.45], [2.7, 0.8, -2.35], 40), sound: "paper", say: ["A thin printed report from London."], lines: ["Through lack of evidence due to no wreckage having been found, the cause of the accident is unknown.", "It found no fault before the flight, and no bad weather.", "It found no evidence of a bomb, but could not rule one out completely."], page: "report" },
  out: { place: "seawall", at: [0.0, -1.4], label: "Look out to sea", title: "The sea", view: V([0.0, 1.55, -1.4], [4.0, 1.2, -40], 58), sound: "water", say: ["The sea is wide and quiet and empty."], lines: ["Bermuda is far away, over the mountains and the sea.", "Somewhere out there, Star Ariel never came down.", "Nobody has found her."] },
};
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
