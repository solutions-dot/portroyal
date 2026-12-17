/* The story table (engine/story.js). Each row: where, the goal, what it needs, what follows.
   t: talk to people. d: carry something and put it down (TASKS). l: look at something, which changes where you can see it (LOOKS).
   g: walk to a spot. w: a card, a camera scene or the quiz. show: the story people who are there in that step. danger: a watched stretch.
   Places: frontier (Frontier estate, St Mary), hills (the cane and rocks above Down's Cove), port (Port Maria, and again in 2026), kingston
   (films only: the Parade near Halfway Tree and Spring Path). Script: docs/games/tacky/script.md. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const g = (place, goal, id, next, extra) => row(place, goal, { go: [id] }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const WEEK = ["yaa", "kofi", "mother"],
  MEN = ["yaa", "kofi", "mother", "tacky"],
  EVE = ["kwabena", "mother"],
  CANE = ["tacky"],
  NIGHT = ["mother", "kwabena"],
  WORKS = ["yaa", "kofi", "mother"],
  WORKS_T = ["yaa", "kofi", "mother", "tacky"],
  RUN = ["mother", "kwabena"],
  YARD = ["clerk", "mother"];
export const STEPS = {
  /* 1. The week before (Frontier estate, Holy Week, early April 1760) */
  8: w("frontier", "Frontier estate, Holy Week.", "film", 10, { film: "week", show: WEEK }),
  9: w("frontier", "Watch the estate.", "playing", 11, { film: "week", show: WEEK }),
  11: t("frontier", "Talk to Yaa, the cook.", ["yaa"], 12, { show: WEEK, journal: "you" }),
  12: d("frontier", "Take Yaa's bread to Kofi.", ["bread"], 13, { show: WEEK }),
  13: t("frontier", "Talk to Kofi at the boiling house.", ["kofi"], 14, { show: WEEK, journal: "frontier" }),
  14: l("frontier", "Look into the boiling house.", ["pans"], 16, { show: WEEK, journal: "sugar" }),
  16: t("frontier", "Talk to the tall young man at the edge of the cane.", ["tacky"], 17, { show: MEN, journal: "tacky" }),
  17: t("frontier", "Talk to Mama.", ["mother"], 20, { show: MEN }),
  /* 2. The basket (Easter Monday, 7 April 1760) */
  20: t("frontier", "Talk to Kwabena at the yard gate.", ["kwabena"], 21, { show: EVE, journal: "easter" }),
  21: t("frontier", "Talk to Mama at the door.", ["mother"], 22, { show: EVE }),
  22: d("frontier", "Carry Mama's basket to the old man by the cane.", ["basket"], 23, { show: EVE }),
  23: l("frontier", "Lift the cloth.", ["powder"], 24, { show: EVE, journal: "powder" }),
  24: t("frontier", "Walk home through the cane.", ["tacky"], 25, { show: CANE }),
  25: w("frontier", "Easter Monday night.", "film", 30, { film: "torches", show: [] }),
  26: w("frontier", "Watch the cane.", "playing", 30, { film: "torches", show: [] }),
  /* 3. The night (after midnight, Tuesday 8 April) */
  30: w("frontier", "Past midnight.", "film", 32, { film: "night", show: NIGHT }),
  31: w("frontier", "Watch the road to Port Maria.", "playing", 32, { film: "night", show: NIGHT }),
  32: g("frontier", "Take Kwabena to the cane. Keep out of the lantern's light.", "cane", 33, { show: NIGHT, danger: "lantern", journal: "port", start: { x: -14.0, z: 3.0, yaw: 0 }, with: ["kwabena", "mother"] }),   /* with: they walk with you (engine/follow.js) */   /* you begin in cover by the houses, far from the man with the lamp (owner, 17 December 2026: "the scene starts by the man with the lamp") */
  33: g("frontier", "Crouch low in the cane track.", "hollow", 34, { show: NIGHT }),
  34: l("frontier", "Watch the track from the cane.", ["rider"], 35, { show: NIGHT, journal: "bayly" }),
  35: t("frontier", "Talk to Mama.", ["mother"], 40, { show: NIGHT }),
  /* 4. The morning turns (Tuesday 8 April) */
  40: w("frontier", "Tuesday morning.", "film", 42, { film: "glade", show: WORKS }),
  41: w("frontier", "Watch the glade.", "playing", 42, { film: "glade", show: WORKS }),
  42: d("frontier", "Carry water to the works, for the people sheltering.", ["works"], 43, { show: WORKS, journal: "glade" }),
  43: t("frontier", "Talk to Yaa.", ["yaa"], 44, { show: WORKS }),
  44: l("frontier", "Look through the gap in the fence.", ["hanged"], 45, { show: WORKS, journal: "oldman" }),
  45: t("frontier", "Talk to Kofi.", ["kofi"], 46, { show: WORKS }),
  46: t("frontier", "Talk to Tacky. He is tired.", ["tacky"], 50, { show: WORKS_T, journal: "tackyslast" }),
  /* 5. The run (Wednesday to Monday, 9 to 14 April) */
  50: w("hills", "Into the hills.", "film", 52, { film: "run", show: RUN }),
  51: w("hills", "Watch the hills.", "playing", 52, { film: "run", show: RUN }),
  52: t("hills", "Talk to Mama.", ["mother"], 53, { show: RUN, journal: "maroons" }),
  53: g("hills", "Follow Mama to the ridge. Keep out of the scout's sight.", "ridge", 54, { show: RUN, danger: "scout" }),
  54: g("hills", "Hide in the rocks. Be still.", "rocks", 55, { show: RUN }),
  55: w("hills", "Monday, the fourteenth of April.", "film", 57, { film: "valley", show: [] }),
  56: w("hills", "Watch from the rocks.", "playing", 57, { film: "valley", show: [] }),
  57: t("hills", "Talk to Mama.", ["mother"], 60, { show: RUN, journal: "death" }),
  /* 6. The quiet after (Port Maria, April and May 1760; Kingston; then today) */
  60: w("port", "Port Maria, after.", "film", 62, { film: "yard", show: YARD }),
  61: w("port", "Watch the yard.", "playing", 62, { film: "yard", show: YARD }),
  62: t("port", "Hear the clerk.", ["clerk"], 63, { show: YARD, journal: "yardwho" }),
  63: t("port", "Talk to Mama.", ["mother"], 64, { show: YARD }),
  64: w("kingston", "Kingston, the tenth of May.", "film", 66, { film: "parade", show: [] }),
  65: w("kingston", "Watch the Parade.", "playing", 66, { film: "parade", show: [] }),
  66: w("kingston", "Kingston, a June evening.", "film", 68, { film: "spring", show: [] }),
  67: w("kingston", "Watch Spring Path.", "playing", 68, { film: "spring", show: [] }),
  68: l("port", "Read the new law.", ["act"], 69, { show: [], journal: "act" }),
  69: w("port", "Back in 2026.", "film", 71, { film: "today", show: [] }),
  70: w("port", "Look at Port Maria today.", "playing", 71, { film: "today", show: [] }),
  71: l("port", "Read the plaque on the monument.", ["plaque"], 72, { show: [], journal: "plaque" }),
  72: w("port", "What do we really know?", "quiz", 73, { journal: "numbers", show: [] }),
  73: w("port", "The story is told.", "end", null, { end: true, show: [] }),
};
/* Things the player carries. start: where the thing lies at first [x, y, z]; from: where you stand to pick it up; to: where you stand to
   put it down; at: where it is left [x, y, z]. */
export const TASKS = {
  water: { place: "frontier", item: "jar", start: [-20.0, 0.02, 11.2], from: [-19.4, 10.4], to: [9.0, -1.0], at: [10.6, 0, -2.2], label: "Fill the water jar", put: "Set the jar by the boiling-house barrel" },
  bread: { place: "frontier", item: "bread", start: [-7.4, 0.5, 10.2], from: [-7.4, 9.2], to: [14.0, -3.0], at: [14.2, 0, -4.2], label: "Take Yaa's bread", put: "Give the bread to Kofi" },
  gourd: { place: "frontier", item: "gourd", start: [4.4, 0.5, 1.0], from: [4.4, 1.9], to: [-0.6, -9.4], at: [-1.2, 0, -10.4], label: "Take the water gourd", put: "Set the gourd down for the men" },
  basket: { place: "frontier", item: "basket", start: [-11.6, 0.72, 5.6], from: [-11.6, 6.4], to: [-17.0, -8.4], at: [-18.0, 0, -9.6], label: "Lift Mama's basket", put: "Set the basket by the old man" },
  works: { place: "frontier", item: "pail", start: [-18.6, 0.02, 11.8], from: [-18.2, 10.6], to: [10.4, -1.0], at: [12.2, 0, -2.0], label: "Fill the pail", put: "Set the pail down at the works" },
};
/* Things the player looks at (owner rule 13: a close-up action). at: where you stand. view: the close framing the camera eases to
   (engine/lookshot.js); the place moves the thing while you watch (Q.reveal[id](k), k from 0 to 1, over act seconds) and plays sound; say: a
   short story line or two in the lower bar; then lines say what it means. */
const V = (p, look, fov = 42) => ({ p, look, fov });
export const LOOKS = {
  pans: { place: "frontier", at: [12.0, -3.4], label: "Look into the boiling house", title: "The boiling house", view: V([12.0, 2.3, -5.4], [12.0, 1.05, -8.6], 50), act: 3.6, sound: "boil", cuts: [{ line: 1, p: [7.0, 1.6, -1.6], look: [11.0, 1.3, -7.4], fov: 46, push: 0.06 }, { line: 3, p: [9.4, 1.55, -2.4], look: [11.2, 1.4, -4.7], fov: 40, push: 0.05 }], say: ["The copper pans bubble. The air is thick and sweet.", "The work never stops."], lines: ["Cane juice is boiled down to sugar. Work at the boiling house went on day and night in crop time.", "Most of the people on Frontier were born in Africa."], page: "sugar" },
  powder: { place: "frontier", at: [-17.2, -7.8], label: "Lift the cloth", title: "The basket", view: V([-17.7, 0.9, -8.9], [-18.0, 0.25, -9.6], 34), act: 3.2, sound: "cloth", say: ["The cloth lifts. A small bag of grey powder, tied with a thread.", "You put the cloth back. You do not decide what it means."], lines: ["Planters wrote that some people believed a powder like this would keep a man from being hurt.", "Nobody knows if it was this powder. The game shows nothing more."], page: "powder" },
  rider: { place: "frontier", at: [-8.0, -19.8], label: "Watch the track", title: "The rider", view: V([-8.0, 0.95, -19.4], [4.0, 1.2, -17.6], 42), act: 7, sound: "hoof", say: ["Hooves, on the cane track. A rider, going fast.", "He does not look at the cane."], lines: ["Zachary Bayly, a planter, rode to warn his neighbours that night, Long wrote.", "No words of his are known. He does not speak in this game."], page: "bayly" },
  hanged: { place: "frontier", at: [22.4, 2.2], label: "Look through the gap", title: "Across the field", view: V([22.6, 1.9, 2.0], [54.0, 3.8, -1.0], 22), act: 3.6, sound: "wind", say: ["Far off across a field, a still shape in a tree.", "Feathers move in the wind."], lines: ["Long wrote that a man was caught in his feathers and teeth and hanged, and that his followers turned away.", "He is not named. Long wrote it about ten years later."], page: "oldman" },
  act: { place: "port", at: [-12.0, 6.0], label: "Read the Act", title: "The new law", view: V([-12.0, 1.5, 5.0], [-12.0, 1.0, 3.8], 34), act: 3.2, sound: "paper", say: ["A clerk's page. \"Passed 18th December 1760.\"", "You read the new law, one line at a time."], lines: ["\"any Negro or other Slave who shall pretend to any Supernatural Power ... shall suffer death or Transportation.\"", "The planters made a new law after the rising. It made obeah a crime for the first time."], page: "act" },
  plaque: { place: "port", at: [10.0, 2.2], label: "Read the plaque", title: "The monument", view: V([10.0, 1.35, 2.1], [10.0, 1.0, -0.5], 32), act: 3.2, sound: "paper", say: ["A pale stone, with red shrubs round it.", "A plaque, in the shade."], lines: ["The plaque says: \"TACKY of the EASTER REBELLION.\" Today people lay wreaths here.", "Its date is not quite the same as the 1760 letter. The journal says why."], page: "plaque" },
};
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
