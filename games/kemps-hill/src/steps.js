/* The story table (engine/story.js). Each row: where, the goal, what it needs, what follows.
   t: talk to people. d: carry something and put it down (TASKS). l: look at something, which changes where you can see it (LOOKS).
   g: walk to a spot. w: a card, a camera scene or the quiz. show: the story people who are there in that step.
   Places: yard (Mr Hubbard's yard and brick house), hill (Kemp's Hill, the lookout), shore (Carlisle Bay: the breastwork, the river, the road and the cotton tree).
   Script: docs/games/kemps-hill/script.md. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const YARD1 = ["jack", "ama", "yaa"],
  HILL = ["watchman"],
  WALL = ["sutton", "jack"],
  CAMP = ["jack", "sailor", "lloyd"],
  HOUSE = ["hubbard", "jack"],
  AFTER = ["yaa", "hubbard"];
export const STEPS = {
  /* 1. The warning (31 May to the first weeks of the French in the east) */
  8: w("shore", "Night, 31 May 1694.", "film", 11, { film: "elliott", show: [] }),
  9: w("shore", "Watch the sea.", "playing", 11, { film: "elliott", show: [] }),
  11: t("yard", "Talk to Jack at the gate.", ["jack"], 12, { show: YARD1, journal: "east" }),
  12: d("yard", "Carry water to the people from the east.", ["water"], 13, { show: YARD1 }),
  13: t("yard", "Talk to Ama at the fire.", ["ama"], 14, { show: YARD1, journal: "you" }),
  14: l("yard", "Look at the shutters on the brick house.", ["wall"], 15, { show: YARD1, journal: "hubbard" }),
  15: t("yard", "Talk to Mr Hubbard.", ["hubbard"], 20, { show: [...YARD1, "hubbard"], journal: "warning" }),
  /* 2. The camp on the hill (17 and 18 July) */
  20: d("hill", "Carry water up to the watchman.", ["gourd"], 21, { show: HILL }),
  21: t("hill", "Talk to the watchman.", ["watchman"], 22, { show: HILL, journal: "kemp" }),
  22: l("hill", "Look through the watchman's glass.", ["glass"], 23, { show: HILL, journal: "fleet" }),
  23: w("hill", "Seventeen sails.", "film", 25, { film: "sails", show: HILL }),
  24: w("hill", "Watch the bay.", "playing", 25, { film: "sails", show: HILL }),
  25: t("hill", "Talk to the watchman. Then run.", ["watchman"], 30, { show: HILL, journal: "ducasse" }),
  /* 3. The breastwork (Thursday 19 July) */
  30: t("shore", "Talk to Colonel Sutton at the wall.", ["sutton"], 31, { show: WALL, journal: "breastwork" }),
  31: d("shore", "Carry cartridges behind the bank.", ["shot"], 32, { show: WALL }),
  32: w("shore", "The morning of the nineteenth.", "film", 34, { film: "wall", show: [] }),
  33: w("shore", "Watch the wall.", "playing", 34, { film: "wall", show: [] }),
  34: t("shore", "Talk to Jack.", ["jack"], 40, { show: ["jack"], journal: "wallfell" }),
  /* 4. Hungry days (20 and 21 July) */
  40: d("shore", "Carry bread to the men by the cotton tree.", ["meal"], 41, { show: CAMP, journal: "hunger" }),
  41: t("shore", "Talk to the French sailor under the tree.", ["sailor"], 42, { show: CAMP, journal: "sailor" }),
  42: l("shore", "Look up the cotton tree.", ["tree"], 43, { show: CAMP, journal: "tree" }),
  43: t("shore", "Talk to Major Lloyd.", ["lloyd"], 44, { show: CAMP, journal: "lloyd" }),
  44: w("shore", "Saturday night, 21 July.", "film", 50, { film: "fire", show: [] }),
  45: w("shore", "Watch the fire.", "playing", 50, { film: "fire", show: [] }),
  /* 5. The brick house (Sunday 22 July) */
  50: t("yard", "Talk to Mr Hubbard at the house.", ["hubbard"], 51, { show: HOUSE }),
  51: d("yard", "Carry cartridges to the house door.", ["cartridges"], 52, { show: HOUSE }),
  52: d("yard", "Carry water to the men inside.", ["pail"], 53, { show: HOUSE }),
  53: l("yard", "Look through the loophole.", ["loophole"], 54, { show: HOUSE, journal: "house" }),
  54: w("yard", "Sunday, 22 July.", "film", 56, { film: "attack", show: [] }),
  55: w("yard", "Watch the road.", "playing", 56, { film: "attack", show: [] }),
  56: t("yard", "Talk to Major Lloyd.", ["lloyd"], 57, { show: ["lloyd", "jack"], journal: "ambush" }),
  57: w("yard", "That night.", "film", 59, { film: "ambush", show: [] }),
  58: w("yard", "Watch the dark road.", "playing", 59, { film: "ambush", show: [] }),
  /* one small job between the night and the burning, so the two films do not run together (owner, 10 December 2026) */
  59: d("yard", "Carry bread to the men who kept watch.", ["watch"], 61, { show: ["lloyd", "jack"] }),
  61: w("yard", "Monday, 23 July.", "film", 72, { film: "burns", show: [] }),
  62: w("yard", "Watch Carlisle burn.", "playing", 72, { film: "burns", show: [] }),
  /* 6. What the fleet took (24 July, then today) */
  72: t("yard", "Talk to Mother Yaa.", ["yaa"], 73, { show: AFTER, journal: "enslaved" }),
  73: l("yard", "Look at the estate's list.", ["list"], 74, { show: AFTER, journal: "count" }),
  74: t("yard", "Talk to Mr Hubbard.", ["hubbard"], 75, { show: AFTER }),
  75: w("yard", "The count.", "film", 77, { film: "count", show: [] }),
  76: w("yard", "Watch the road.", "playing", 77, { film: "count", show: [] }),
  77: w("hill", "Back on Kemp's Hill, today.", "film", 79, { film: "today", show: [] }),
  78: w("hill", "Look at the bay today.", "playing", 79, { film: "today", show: [] }),
  79: l("hill", "Look at the old cannon.", ["cannon"], 80, { show: [], journal: "cannon" }),
  80: w("hill", "What do we really know?", "quiz", 81, { journal: "numbers", show: [] }),
  81: w("hill", "The story is told.", "end", null, { end: true, show: [] }),
};
/* Things the player carries. start: where the thing lies at first [x, y, z]; from: where you stand to pick it up; to: where you stand to
   put it down; at: where it is left [x, y, z]. */
export const TASKS = {
  water: { place: "yard", item: "jar", start: [5.6, 0.5, 3.6], from: [5.6, 4.7], to: [-12.4, 8.0], at: [-13.2, 0, 8.6], label: "Lift the water jar", put: "Set the jar down for the people from the east" },
  gourd: { place: "hill", item: "gourd", start: [-6.0, 0.5, 6.4], from: [-6.0, 5.4], to: [3.4, 1.2], at: [4.2, 0, 0.6], label: "Take the water gourd", put: "Give the gourd to the watchman" },
  shot: { place: "shore", item: "basket", start: [-8.0, 0.55, -12.0], from: [-8.0, -11.0], to: [4.0, -1.0], at: [4.6, 0.05, -1.6], label: "Lift the cartridge basket", put: "Set the cartridges behind the bank" },
  meal: { place: "shore", item: "bread", start: [-2.0, 0.5, -19.0], from: [-2.0, -18.0], to: [3.4, -20.4], at: [4.0, 0, -21.2], label: "Take the bread and meal", put: "Give the bread to the men by the tree" },
  cartridges: { place: "yard", item: "basket", start: [10.0, 0.5, -6.2], from: [10.0, -5.0], to: [4.4, -2.6], at: [4.6, 0, -3.1], label: "Lift the cartridge basket", put: "Leave the cartridges inside the house door" },
  watch: { place: "yard", item: "bread", start: [6.2, 0.02, 7.4], from: [6.2, 8.4], to: [8.2, 10.4], at: [8.8, 0, 11.0], label: "Take the bread and meal", put: "Leave the bread for the men who kept watch" },
  pail: { place: "yard", item: "pail", start: [8.0, 0.02, 4.2], from: [8.0, 5.0], to: [2.4, -2.6], at: [2.6, 0, -3.1], label: "Fill the pail", put: "Set the pail down for the men inside" },
};
/* Things the player looks at (owner rule 13: a close-up action). at: where you stand. view: the close framing the camera eases to
   (engine/lookshot.js); the place moves the thing while you watch (Q.reveal[id](k), k from 0 to 1, over act seconds) and plays sound; say: a
   short story line or two in the lower bar; then lines say what it means. */
const V = (p, look, fov = 42) => ({ p, look, fov });
export const LOOKS = {
  wall: { place: "yard", at: [4.1, -2.2], label: "Look at the shutters", title: "The shutters", view: V([2.95, 1.85, -1.2], [4.12, 1.95, -4.0], 46), act: 3.6, sound: "creak", say: ["Hot brick walls. A man swings the shutters shut.", "A slit is left between them, like a gap for a gun."], lines: ["The record says only that Mr Hubbard's house was walled and held by twenty men.", "How it was made ready is not known. This is a general picture."], page: "hubbard" },
  glass: { place: "hill", at: [2.2, 0.8], scope: true, label: "Look through the glass", title: "The bay below", view: V([2.2, 1.24, 0.12], [2.2, -7.0, 190.0], 22), act: 6, sound: "wind", say: ["The bay is wide and bright. Far off, small white shapes.", "They grow. They turn this way."], lines: ["A hill like this was a good place to watch from.", "The National Library of Jamaica says the lookout was used in 1694."], page: "fleet" },
  tree: { place: "shore", at: [3.0, -19.2], label: "Look up the cotton tree", title: "The cotton tree", view: V([1.9, 0.6, -19.5], [6.5, 1.3, -22.4], 50), act: 4.4, sound: "wind", say: ["The trunk is wide as a door. The roots spread like walls.", "Far above, the branches hold the evening light."],
    /* the angles, one idea each (engine/lookshot.js cuts; owner, 10 December 2026: "more camera angles ... showing trunk ... sleek cuts"): the road and the whole base, the buttress roots up close,
       the trunk from its foot, the crown against the dusk, the camp round it, the tree beside the horses, and the long view at the close */
    cuts: [
      { line: 0, after: 2.4, p: [3.5, 1.0, -19.2], look: [6.1, 0.9, -21.9], fov: 44 },
      { line: 1, after: 0, p: [5.6, 0.3, -21.5], look: [6.6, 9.0, -22.4], fov: 62, push: 0.06 },
      { line: 1, after: 2.3, p: [9.0, 0.4, -25.0], look: [6.8, 12.0, -22.4], fov: 66, push: 0.05 },
      { line: 2, after: 0, p: [-1.2, 1.5, -20.6], look: [6.4, 5.0, -22.4], fov: 46 },
      { line: 2, after: 2.6, p: [9.6, 1.1, -19.4], look: [6.5, 2.6, -22.6], fov: 48 },
      { line: 3, after: 0, p: [14.0, 2.4, -13.5], look: [6.6, 7.5, -22.4], fov: 50, push: 0.1 }], lines: ["A writer in 1828 said one cotton tree on the road to Carlisle Bay still marked where the English gathered.", "He also said it marked the grave of many soldiers."], page: "tree" },
  loophole: { place: "yard", at: [4.1, -2.9], label: "Look through the loophole", title: "The loophole", view: V([4.1, 1.95, -4.9], [4.1, 1.95, 8.0], 34), push: 0, act: 10.4, sound: "creak", say: ["Through the slit, the road. Dust. Many feet.", "A line of men, coming this way."], lines: ["Through a slit like this, a man could watch the road.", "The record does not say who stood at which window."], page: "house" },
  list: { place: "yard", at: [-1.0, -1.9], label: "Look at the estate's list", title: "The list", view: V([-1.0, 1.55, -2.7], [-1.0, 0.97, -3.45], 34), act: 3.6, sound: "paper", say: ["A page of names, and a number beside each.", "Some names are crossed through. Some are only gaps."], lines: ["Estates kept lists of the people they held.", "No list from Mr Hubbard's land is known. The record gives the people carried off as a number, not as names."], page: "count" },
  cannon: { place: "hill", at: [-3.6, -2.0], label: "Look at the old cannon", title: "The old cannon", view: V([-0.9, 1.2, -6.6], [-3.4, 0.65, -3.2], 34), act: 5.4, sound: "wind", say: ["An iron barrel in the grass, brown with rust.", "It points at the bay."], lines: ["Cannon lie on top of Kemp's Hill, the National Library of Jamaica says, and the hill was used in 1694.", "No one has shown that these cannon were here that year."], page: "cannon" },
};
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
