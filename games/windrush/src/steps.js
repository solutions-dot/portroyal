/* Shared story data, with every carry/place task declared visibly. */
const t = (place, goal, ids, next, journal) => ({
  place,
  goal,
  needs: { talk: ids },
  next,
  journal,
});
const d = (place, goal, ids, next, journal) => ({
  place,
  goal,
  needs: { do: ids.map((id) => ({ id, carry: id })) },
  next,
  journal,
});
const g = (place, goal, id, next) => ({
  place,
  goal,
  needs: { go: [id] },
  next,
});
const w = (place, goal, card, next, extra = {}) => ({
  place,
  goal,
  wait: true,
  card,
  next,
  ...extra,
});
export const STEPS = {
  10: t("yard48", "Talk to May.", ["may"], 13, "family"),   /* 11 "Bring water to the washing stand" was cut (owner, 30 November 2026: "too much busy work with back and forth"), as "Peg the clean cloth" was before it */
  13: t(
    "yard48",
    "Hear from Samuel and Pearl.",
    ["sam", "pearl"],
    15,
    "jamaica",
  ),
  /* 14 "Fit the wooden slat to the crate" was cut (owner rule 14): the packing is step 21 */
  15: w("yard48", "Keep one small memory.", "firstMemory", 20),
  20: t(
    "yard48",
    "Hear the family’s reasons for travelling.",
    ["may", "sam"],
    21,
    "rights",
  ),
  21: d("yard48", "Pack the family photo in the suitcase.", ["packPhoto"], 23),   /* the book and the folded cloth are packed already: three trips across the yard became one (owner, 30 November 2026) */
  /* 22 "Leave the family’s address with Pearl" was cut (owner rule 14): a carry just before saying goodbye to her, who has it in the talk */
  23: t("yard48", "Say goodbye to Pearl.", ["pearl"], 24),
  24: w("harbour48", "A goodbye at the harbour.", "film", 30, {
    film: "departure",
  }),
  25: w("harbour48", "Watch the harbour goodbye.", "playing", 30, {
    film: "departure",
  }),
  30: t(
    "deck48",
    "Hear two stories on the deck.",
    ["lionel", "may"],
    33,
    "passage",
  ),
  /* 31 "Bring a cup of water to the family" and 32 "Lay the route card by the map" were cut (owner rule 14; 30 November 2026: a 19 m walk the length of the deck and back) */
  33: t("deck48", "Talk to Samuel by the rail.", ["sam"], 34),
  34: w("tilbury48", "The other shore is ahead.", "film", 41, {
    film: "arrival",
  }),
  35: w("tilbury48", "Watch the arrival at Tilbury.", "playing", 41, {
    film: "arrival",
  }),
  /* 40 "Bring the suitcase to your family" was cut (owner, 30 November 2026): a 20 m carry along the landing stage before the porter */
  41: t(
    "tilbury48",
    "Stay with your family and ask the porter where to go.",
    ["porter"],
    42,
    "passage",
  ),
  42: g("tilbury48", "Walk to the station entrance.", "station", 43),
  43: w("tilbury48", "Travel onward to London.", "train", 50),
  50: t("brixton48", "Talk to May about finding a room.", ["may"], 51),
  51: t("brixton48", "Ask about the advertised room.", ["gray"], 52),
  52: t("brixton48", "Talk with Samuel.", ["sam"], 55, "welcome"),
  /* 53 "Find Celia by the green door" was cut (owner, 30 November 2026: the talk with Celia finds her), and 54 "Bring the suitcase to Celia’s table" before it (owner rule 14) */
  55: t("brixton48", "Talk to Celia at the table.", ["celia"], 56),
  56: w("brixton48", "The first evening in a new home.", "firstNight", 60),
  60: t(
    "brixton62",
    "Hear about May and Samuel’s work.",
    ["may", "sam"],
    62,
    "work",
  ),
  /* 61 "Prepare a letter and a postal order" was cut (owner rule 14): three pickups to an envelope beside them; the envelope is posted ready */
  62: d(
    "brixton62",
    "Post the letter and postal order to Jamaica.",
    ["post"],
    63,
    "twohomes",
  ),
  63: w("brixton62", "Follow the letter to Jamaica.", "jamaicaCut", 64),
  64: { ...t("yard62", "Read the letter with Pearl.", ["pearl"], 67, "twohomes"), closeup: "letter62" },   /* 65 "Bring the repair board" (owner rule 14) and 66 "Put the new book in the school bag" (owner, 30 November 2026) were cut */
  67: t("yard62", "Tell Pearl what you will write.", ["pearl"], 68),
  68: w("yard62", "Years pass. The family keeps its letters.", "years", 70),
  70: t("home18", "Listen to Grandma Iris.", ["iris"], 72, "family"),
  /* 71 "Bring the letter to the low table" was cut (owner, 30 November 2026): the letter lies there, and reading it (72) is the moment */
  72: { ...t("home18", "Read the letter with Iris.", ["iris"], 73, "scandal"), closeup: "letter18" },
  73: d("home18", "Bring Iris her old work record.", ["workRecord"], 74),   /* the school record and her mother's letter are in the folder already: three trips became one (owner, 30 November 2026) */
  74: t(
    "home18",
    "Talk to Anita about getting help.",
    ["anita"],
    75,
    "support",
  ),
  75: g("home18", "Walk with Iris to the front gate.", "frontGate", 76),
  76: w("home18", "Go together to the advice centre.", "centre", 80),
  80: t(
    "centre18",
    "Listen to Asha and Iris.",
    ["asha", "iris"],
    82,
    "support",
  ),
  /* 81 "Put the folder on the advice table" was cut (owner, 30 November 2026): the folder is on the table, beside Asha */
  82: t("centre18", "Listen to Iris tell her own story.", ["iris"], 83),
  83: d(
    "centre18",
    "Add the family photo to the memory table.",
    ["memoryPhoto"],
    84,
  ),
  84: w("centre18", "Choose what the journal will keep.", "lastMemory", 85),
  85: w("centre18", "The family’s story continues.", "end", null, {
    end: true,
  }),
};
/* Things the player carries and where they go. start: where the item lies at first [x, y, z]; from: where you stand to pick it up;
   to: where you stand to put it down; at: where it is left [x, y, z]. */
export const TASKS = {
  washWater: { place: "yard48", item: "bucket", start: [-3.4, 0.835, 3.5], from: [-3.4, 4.7], to: [2.4, 3.2], at: [2.55, 0, 2.1], label: "Bring water", put: "Set the water by the tub" },
  cleanCloth: { place: "yard48", item: "cloth", start: [4.15, 0.56, 1.95], from: [4.7, 3.1], to: [6.4, -0.9], at: [6.4, 1.04, -2], label: "Pick up the clean cloth", put: "Peg the cloth on the line" },
  crateSlat: { place: "yard48", item: "slat", start: [-4.5, 0.835, 3.3], from: [-4.5, 4.7], to: [-5.4, -0.2], at: [-6, 0.5, -1.4], label: "Pick up the wooden slat", put: "Fit the slat to the crate" },
  packBook: { place: "yard48", item: "book", start: [-0.28, 0.88, -4.5], from: [-4.6, 4.7], to: [0, -3.3], at: [-0.28, 0.88, -4.5], label: "Pack the book", put: "Put the book in the suitcase" },
  packPhoto: { place: "yard48", item: "photo", start: [-3.9, 0.835, 3.75], from: [-3.9, 4.7], to: [0, -3.3], at: [0, 0.88, -4.5], label: "Pack the photo", put: "Put the photo in the suitcase" },
  packCloth: { place: "yard48", item: "packCloth", start: [0.28, 0.88, -4.5], from: [4.7, 3.1], to: [0, -3.3], at: [0.28, 0.88, -4.5], label: "Pack the folded cloth", put: "Put the cloth in the suitcase" },
  address: { place: "yard48", item: "address", start: [-3.2, 0.835, 3.3], from: [-3.2, 4.7], to: [6.6, 4.6], at: [6.5, 0.835, 3.6], label: "Pick up the address card", put: "Leave the address for Pearl" },
  shipWater: { place: "deck48", item: "cup", start: [-3.3, 0.835, 9], from: [-3.0, 10.2], to: [3.6, -5.0], at: [4.6, 0.485, -5.2], label: "Pick up the water cup", put: "Set the cup by the family" },
  route: { place: "deck48", item: "route", start: [-3.9, 0.835, 9], from: [-3.9, 10.2], to: [3.6, -9.2], at: [3.8, 0.835, -10.4], label: "Pick up the route card", put: "Lay the card beside the map" },
  dockCase: { place: "tilbury48", item: "case", start: [12.8, 0.04, 7.4], from: [12.8, 8.7], to: [-6.6, 12.3], at: [-6.7, 0.04, 11.2], label: "Pick up the suitcase", put: "Set the suitcase by the family" },
  roomCase: { place: "brixton48", item: "case", start: [10.8, 0, 3.0], from: [10.8, 4.2], to: [-14.6, -7.1], at: [-15.2, 0, -7.85], label: "Pick up the suitcase", put: "Set the suitcase by the family table" },
  homeLetter: { place: "brixton62", item: "letter", start: [-5.3, 0.795, -3.45], from: [-5.2, -2.3], to: [-4.6, -2.3], at: [-4.6, 0.81, -3.35], label: "Pick up the letter", put: "Place the letter in the envelope" },
  postalOrder: { place: "brixton62", item: "order", start: [-5.0, 0.795, -3.3], from: [-5.2, -2.3], to: [-4.6, -2.3], at: [-4.5, 0.82, -3.35], label: "Pick up the postal order", put: "Place the order in the envelope" },
  post: { place: "brixton62", item: "envelope", start: [-4.55, 0.795, -3.4], from: [-4.6, -2.3], to: [8, -2.6], at: [8, 1.12, -3.35], label: "Pick up the envelope", put: "Post the family letter", hideAfter: true },
  roofBoard: { place: "yard62", item: "board", start: [-4.4, 0.835, 3.4], from: [-4.4, 4.7], to: [-5.4, -0.2], at: [-6, 0.5, -1.4], label: "Pick up the repair board", put: "Leave the board by the crate" },
  schoolBook: { place: "yard62", item: "book", start: [0, 0.88, -4.5], from: [-3.6, 4.7], to: [0, -3.3], at: [0, 0.88, -4.5], label: "Pick up the school book", put: "Put the book in the school bag" },
  brownLetter: { place: "home18", item: "brownLetter", start: [-2.55, 0.46, -1.45], from: [2.5, 0.2], to: [-2.0, -0.6], at: [-2.55, 0.46, -1.45], label: "Pick up the letter", put: "Lay the letter beside Iris" },
  schoolRecord: { place: "home18", item: "schoolRecord", start: [-3.1, 0.48, -1.6], from: [0.0, -3.2], to: [-2.0, -0.6], at: [-3.1, 0.48, -1.6], label: "Pick up the school record", put: "Add the school record to the folder" },
  workRecord: { place: "home18", item: "workRecord", start: [0.92, 0.81, -3.2], from: [0.0, -3.2], to: [-2.0, -0.6], at: [-2.95, 0.49, -1.62], label: "Pick up the work record", put: "Add the work record to the folder" },
  oldLetter: { place: "home18", item: "oldLetter", start: [-2.8, 0.5, -1.58], from: [0.0, -3.2], to: [-2.0, -0.6], at: [-2.8, 0.5, -1.58], label: "Pick up the old letter", put: "Add the old letter to the folder" },
  folder: { place: "centre18", item: "folder", start: [1.75, 0.775, -2.4], from: [-2.7, 4.8], to: [2.1, -0.9], at: [1.75, 0.775, -2.4], label: "Pick up the family folder", put: "Set the folder on the advice table" },
  memoryPhoto: { place: "centre18", item: "photo", start: [-2.25, 0.795, 5.8], from: [-2.3, 4.8], to: [-5, -3.4], at: [-4.4, 0.78, -4.5], label: "Pick up the family photo", put: "Place the photo on the memory table" },
};
for (const row of Object.values(STEPS))
  for (const n of row.needs?.do || []) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
