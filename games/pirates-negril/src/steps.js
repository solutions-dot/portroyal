/* The story table (engine/story.js). t: talk. d: carry something and put it down (TASKS). l: look at or do something that changes where
   you can see it (LOOKS). w: a card, a camera scene or the quiz. show: the story people who are there in that step.
   Owner, 2 December 2026: tasks are only these four kinds, as in every other game. A chase, a fight or a voyage is a camera scene. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const YARD = ["uncle", "dillon"],
  MARY = ["hosea"],
  PIRATES = ["hosea", "rackam", "bonny", "eaton", "fetherston"],
  NIGHT = ["hosea", "eaton"],
  COURT = ["clerk", "dillon", "dorothy"];
export const STEPS = {
  /* 1. The cedar sloop (Port Royal, October 1720) */
  8: w("quay", "", "film", 9, { film: "yard", show: YARD }),
  9: w("quay", "", "playing", 10, { film: "yard", show: YARD }),
  10: t("quay", "Talk to your uncle, the shipwright.", ["uncle"], 11, { show: YARD, journal: "you" }),
  11: l("quay", "Look at the hold of the trading sloop.", ["hatch"], 12, { show: YARD, journal: "sloop" }),
  12: t("quay", "Talk to Captain Dillon.", ["dillon"], 13, { show: YARD, journal: "dillon" }),
  13: d("quay", "Carry Captain Dillon's box to the boat at the steps.", ["box"], 14, { show: YARD }),
  14: l("quay", "Look at the Navy ship in the harbour.", ["abergavenny"], 20, { show: YARD, journal: "navy" }),
  /* 2. Dry Harbour (20 October 1720) */
  20: t("deck", "Talk to Hosea, the mate.", ["hosea"], 21, { show: MARY, journal: "drybay" }),
  21: l("deck", "Look at the strange sloop through the glass.", ["glass"], 22, { show: MARY, journal: "strange" }),
  22: w("deck", "A gun is fired.", "film", 23, { film: "drybay", show: MARY }),
  23: w("deck", "A gun is fired.", "playing", 24, { film: "drybay", show: MARY }),
  24: t("deck", "Someone is calling from the other sloop. Listen.", ["fetherston"], 25, { show: ["hosea", "fetherston"], journal: "fetherston" }),
  25: t("deck", "Talk to Hosea.", ["hosea"], 30, { show: ["hosea", "fetherston"] }),
  /* 3. Aboard (21 to 22 October) */
  30: t("deck", "Talk to Captain Rackam.", ["rackam"], 31, { show: PIRATES, journal: "rackam" }),
  31: l("deck", "Look at the clothes and arms laid on the hatch.", ["kit"], 32, { show: PIRATES, journal: "kit" }),
  32: t("deck", "Talk to Anne Bonny at the rail.", ["bonny"], 33, { show: PIRATES, journal: "women" }),
  33: d("deck", "Carry the bowl of punch to the turtlers.", ["punch"], 34, { show: PIRATES }),
  34: t("deck", "Talk to John Eaton.", ["eaton"], 35, { show: PIRATES, journal: "turtlers" }),
  35: l("deck", "Look across at Rackam's sloop.", ["pendant"], 36, { show: PIRATES, journal: "flag" }),
  36: t("deck", "Talk to Mr Fetherston.", ["fetherston"], 40, { show: PIRATES }),
  /* 4. Night off Negril Point (22 October) */
  40: t("night", "Talk to Hosea in the dark.", ["hosea"], 41, { show: NIGHT }),
  41: d("night", "Carry the lantern to the stern.", ["lantern"], 42, { show: NIGHT }),
  42: l("night", "Look out at the lights on the water.", ["lights"], 43, { show: NIGHT, journal: "negril" }),
  43: w("night", "A sloop is coming.", "film", 44, { film: "negril", show: NIGHT }),
  44: w("night", "A sloop is coming.", "playing", 45, { film: "negril", show: NIGHT }),
  45: t("night", "Talk to Captain Barnet.", ["barnet"], 50, { show: ["hosea", "barnet"], journal: "barnet" }),
  /* 5. Spanish Town (November 1720) */
  50: t("court", "Talk to Mr Norris, the court's Register.", ["clerk"], 51, { show: COURT, journal: "court" }),
  51: l("court", "Read the printed record of the trial.", ["record"], 52, { show: COURT, journal: "record" }),
  52: t("court", "Listen to Dorothy Thomas.", ["dorothy"], 53, { show: COURT, journal: "dorothy" }),
  53: l("court", "Read what Johnson wrote years later.", ["johnson"], 54, { show: COURT, journal: "johnson" }),
  54: t("court", "Talk to Captain Dillon.", ["dillon"], 55, { show: COURT }),
  55: w("court", "The court gives its sentence.", "film", 56, { film: "sentence", show: COURT }),
  56: w("court", "The court gives its sentence.", "playing", 57, { film: "sentence", show: COURT }),
  57: t("court", "Talk to Mr Norris.", ["clerk"], 60, { show: COURT }),
  /* 6. Port Royal, and after */
  60: t("quay", "Talk to your uncle.", ["uncle"], 61, { show: ["uncle"], journal: "after" }),
  61: l("quay", "Look out toward the harbour mouth.", ["cay"], 62, { show: ["uncle"], journal: "cay" }),
  62: d("quay", "Carry your uncle's adze back to the shed.", ["adze"], 63, { show: ["uncle"] }),
  63: w("quay", "What do you remember?", "quiz", 64, { show: ["uncle"], journal: "today" }),
  64: w("quay", "The story is told.", "end", null, { end: true, show: ["uncle"] }),
};
export const TASKS = {
  box: { place: "quay", item: "box", start: [6.5, 0, 4.7, 0.3], from: [6.0, 4.1], to: [-9.0, -1.0], at: [-10.0, -0.98, -3.7], label: "Pick up the box", put: "Put the box in the boat" },
  punch: { place: "deck", item: "bowl", start: [0.55, 1.0, 5.3, 0], from: [0.6, 4.9], to: [-1.6, 1.0], at: [-1.15, 0.86, 0.9], label: "Take the bowl of punch", put: "Set the bowl by the turtlers" },
  lantern: { place: "night", item: "lantern", start: [-1.0, 0.0, 2.2, 0], from: [-1.0, 1.8], to: [0.3, 7.2], at: [0.9, 0.98, 8.6], label: "Take the lantern", put: "Hang the lantern at the stern" },
  adze: { place: "quay", item: "adze", start: [7.0, 0.0, 6.0, 0.4], from: [7.0, 5.6], to: [-2.4, 6.3], at: [-2.4, 0.92, 7.95], label: "Pick up the adze", put: "Put the adze in the shed" },
};
const V = (p, look, fov) => ({ p, look, fov });
export const LOOKS = {
  hatch: { place: "quay", at: [0.9, -1.2], label: "Look at the hold", title: "A trading sloop's hold", sound: "canvas", say: ["The cover comes back. Casks, bales and sacks."], lines: ["She will carry goods along the north coast.", "A trading sloop like the Mary was not a warship."], page: "sloop" },
  abergavenny: { place: "quay", at: [-11.6, -0.9], label: "Look across the harbour", title: "A Navy ship at Port Royal", sound: "flags", lines: ["Port Royal was the Navy's base.", "A Navy ship lies at her moorings in the harbour.", "Pirates were hanged here as a warning."], page: "navy" },
  glass: { place: "deck", at: [1.5, 5.55], scope: true, label: "Look through the glass", title: "A strange sloop", sound: "glass", say: ["You pull the glass open and find her."], lines: ["A small sloop, low and fast, coming into the bay.", "Her sails are patched. She shows no flag."], page: "strange" },
  kit: { place: "deck", at: [0.6, 1.55], label: "Look at the kit", title: "Jackets, handkerchiefs, a machete", view: V([0.55, 1.55, 1.4], [0.0, 0.45, -0.1], 42), sound: "canvas", say: ["Short jackets. Long trousers. Handkerchiefs for the head."], lines: ["A woman at the trial said the two women wore just this.", "Each had a machete and a pistol in her hands."], page: "kit" },
  pendant: { place: "deck", at: [1.8, 1.4], label: "Look across", title: "Rackam's sloop", sound: "flags", say: ["A little white pennant flaps at her masthead."], lines: ["A witness named only one flag on Rackam's sloop: a white pendant.", "The skull and swords you see in books came much later."], page: "flag" },
  lights: { place: "night", at: [1.5, 7.6], label: "Look out", title: "Three sets of lights", sound: "glass", say: ["Two lanterns by the shore. One more, coming fast."], lines: ["It is about ten at night, and very dark.", "The third light belongs to Captain Barnet."], page: "negril" },
  record: { place: "court", at: [-1.2, 0.95], label: "Read the printed record", title: "The Tryals, printed in 1721", sound: "paper", say: ["The court's own words were printed in Jamaica."], lines: ["It names the witnesses and what each one said.", "It says nobody saw the women kept aboard by force."], page: "record" },
  johnson: { place: "court", at: [1.2, 0.95], label: "Read Johnson's book", title: "A book of 1724", sound: "paper", say: ["Captain Charles Johnson wrote this four years later."], lines: ["He tells of the two women fighting alone on deck.", "The court's record does not say that. His tale is a legend."], page: "johnson" },
  cay: { place: "quay", at: [11.0, 3.0], label: "Look out to sea", title: "A low sandy cay", sound: "gull", say: ["A low sandy cay lies at the harbour mouth."], lines: ["It is called Rackham's Cay.", "After he was hanged, Rackam's body was put in a gibbet near here, a warning to ships coming in.", "Pirates were hanged at Port Royal as a warning to others."], page: "cay" },
};
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
