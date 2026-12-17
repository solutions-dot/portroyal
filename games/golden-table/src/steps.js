/* The story table (engine/story.js). t: talk. d: carry something and put it down (TASKS). l: look at or do something that changes where
   you can see it (LOOKS). w: a card, a camera scene or the quiz. show: the story people who are there in that step.
   Tasks are only these four kinds, as in every other game (owner, 2 December 2026). The tale itself is a camera scene.
   Six chapters: the pool at noon, the oxen, the blue hole, the tale on the Rio Cobre bank, the library, and noon again. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const POOL = ["clarence", "shanice"],
  FARM = ["rupert"],
  HOLE = ["pearl", "shanice"],
  BANK = ["rupert", "oxman"],
  LIB = ["hyacinth"],
  NOON = ["clarence", "shanice"];
export const STEPS = {
  /* 1. Noon at the pool (the Rio Cobre, today) */
  8: w("river", "", "film", 9, { film: "noon", show: POOL }),
  9: w("river", "", "playing", 10, { film: "noon", show: POOL }),
  10: t("river", "Talk to Mass Clarence by his boat.", ["clarence"], 11, { show: POOL, journal: "you" }),
  11: l("river", "Look at the still pool.", ["pool"], 12, { show: POOL, journal: "pool" }),
  12: t("river", "Talk to Shanice on the bank.", ["shanice"], 13, { show: POOL }),
  13: l("river", "Look at the flat rock where the washing is spread.", ["maidrock"], 14, { show: POOL, journal: "maid" }),
  14: t("river", "Talk to Mass Clarence again.", ["clarence"], 20, { show: POOL, journal: "tale" }),
  /* 2. Twelve yoke (a cattle farm) */
  20: t("farm", "Talk to Mass Rupert, the farmer.", ["rupert"], 21, { show: FARM, journal: "rupert" }),
  21: l("farm", "Look at the yoke on its trestle.", ["yokelook"], 22, { show: FARM, journal: "yoke" }),
  22: d("farm", "Carry the yoke to the pair of oxen.", ["yoke"], 23, { show: FARM }),
  23: l("farm", "Look at the chain and the iron hooks.", ["chain"], 24, { show: FARM, journal: "chain" }),
  24: t("farm", "Talk to Mass Rupert.", ["rupert"], 30, { show: FARM }),
  /* 3. The blue hole (the Lucea tale, told at night) */
  30: t("hole", "Talk to Miss Pearl by the fire.", ["pearl"], 31, { show: HOLE, journal: "pearl" }),
  31: d("hole", "Carry the lantern to the post at the rim.", ["lantern"], 32, { show: HOLE }),
  32: l("hole", "Look down into the blue hole.", ["hole"], 33, { show: HOLE, journal: "bluehole" }),
  33: w("hole", "Miss Pearl tells the tale.", "film", 34, { film: "hole", show: HOLE }),
  34: w("hole", "Miss Pearl tells the tale.", "playing", 35, { film: "hole", show: HOLE }),
  35: t("hole", "Talk to Miss Pearl.", ["pearl"], 36, { show: HOLE, journal: "spaniards" }),
  36: t("hole", "Talk to Shanice.", ["shanice"], 40, { show: HOLE }),
  /* 4. The tale on the Rio Cobre bank (told as it is told: the legend, never shown as fact) */
  40: t("bank", "Listen to the ox-man in the tale.", ["oxman"], 41, { show: BANK, journal: "rio" }),
  41: l("bank", "Count the oxen.", ["count"], 42, { show: BANK, journal: "twentyfour" }),
  42: l("bank", "Look at the river as noon comes.", ["noonwater"], 43, { show: BANK }),
  43: w("bank", "The table rises.", "film", 44, { film: "rise", show: BANK }),
  44: w("bank", "The table rises.", "playing", 45, { film: "rise", show: BANK }),
  45: l("bank", "Look at the river now.", ["after"], 46, { show: BANK, journal: "told" }),
  46: t("bank", "Talk to Mass Rupert.", ["rupert"], 50, { show: BANK }),
  /* 5. What the books say (the library, today) */
  50: t("library", "Talk to Miss Hyacinth, the librarian.", ["hyacinth"], 51, { show: LIB, journal: "books" }),
  51: d("library", "Carry the old book to the reading table.", ["book"], 52, { show: LIB }),
  52: l("library", "Read the page in the open book.", ["page"], 53, { show: LIB, journal: "beckwith" }),
  53: l("library", "Look at the map on the wall.", ["map"], 54, { show: LIB, journal: "four" }),
  54: l("library", "Read the newspaper cutting.", ["cutting"], 55, { show: LIB, journal: "star" }),
  55: t("library", "Talk to Miss Hyacinth.", ["hyacinth"], 60, { show: LIB, journal: "unknown" }),
  /* 6. Noon again */
  60: t("river", "Talk to Mass Clarence.", ["clarence"], 61, { show: NOON }),
  61: t("river", "Talk to Shanice.", ["shanice"], 62, { show: NOON }),
  62: w("river", "It is noon.", "film", 63, { film: "end", show: NOON }),
  63: w("river", "It is noon.", "playing", 64, { film: "end", show: NOON }),
  64: t("river", "Talk to Mass Clarence.", ["clarence"], 66, { show: NOON, journal: "today" }),
  66: w("river", "The story is told.", "end", null, { end: true, show: NOON }),
};
export const TASKS = {
  yoke: { place: "farm", item: "yoke", start: [7.15, 0.92, -4.1, 0], from: [7.15, -2.7], to: [2.0, -0.9], at: [2.0, 1.27, -2.4], label: "Pick up the yoke", put: "Lay the yoke across their necks" },
  lantern: { place: "hole", item: "lantern", start: [-5.0, 0.16, 6.2, 0], from: [-5.0, 5.3], to: [-3.4, 2.9], at: [-3.0, 0.98, 2.0], label: "Take the lantern", put: "Hang the lantern on the post" },
  book: { place: "library", item: "book", start: [-4.0, 1.02, -2.8, 0], from: [-4.0, -1.7], to: [0.9, 0.7], at: [2.0, 0.8, 0.1], label: "Take the old book", put: "Lay the book on the table" },
};
const V = (p, look, fov) => ({ p, look, fov });
export const LOOKS = {
  pool: { place: "river", at: [3.0, 0.7], label: "Look at the pool", title: "The still pool", view: V([3.9, 1.2, 0.9], [3.3, -0.2, -3.0], 52), sound: "river", say: ["The water goes still. The ripples stop."], lines: ["Sun shafts stand in the water like poles.", "Under them, something deep gives back a glint.", "It could be a stone, or a bottle, or the sun."], page: "pool" },
  maidrock: { place: "river", at: [9.6, 1.6], label: "Look at the flat rock", title: "The hair-combing rock", view: V([8.4, 1.6, 3.6], [10.9, 0.4, -0.5], 50), sound: "river", say: ["Washing is spread to dry on the warm rock."], lines: ["Some people say the Fair Maids comb their hair at midday.", "They are said to live in the deep pools and vanish when seen.", "That is what the old people told a collector in the 1920s."], page: "maid" },
  yokelook: { place: "farm", at: [7.15, -2.6], label: "Look at the yoke", title: "A yoke", view: V([6.4, 1.5, -2.5], [7.15, 0.95, -4.1], 40), sound: "wood", say: ["A heavy bar of wood, worn smooth by necks."], lines: ["One yoke goes across two oxen, side by side.", "So one yoke means a pair. Twelve yoke means twenty four animals."], page: "yoke" },
  chain: { place: "farm", at: [9.4, -2.2], label: "Look at the chain", title: "A chain and iron hooks", view: V([8.6, 1.6, -1.6], [9.7, 0.7, -3.5], 40), sound: "iron", say: ["Links as thick as a thumb. Hooks at the end."], lines: ["The tale says a chain with grappling irons was used.", "The tale does not say where the chain was made."], page: "chain" },
  hole: { place: "hole", at: [0.0, 3.4], label: "Look down", title: "The blue hole", view: V([0.0, 1.9, 3.5], [0.0, -2.0, -1.2], 62), sound: "river", say: ["Cold air rises. The water is the deepest blue."], lines: ["A blue hole is a round pool with no known bottom.", "People tell of one near Lucea. This is not that place.", "No one has proved a table is in any hole."], page: "bluehole" },
  count: { place: "bank", at: [-4.5, 5.0], label: "Count the oxen", title: "Twelve yoke", view: V([0.0, 5.2, -5.0], [0.0, 0.6, 10.0], 50), act: 6, sound: "oxen", say: ["Two columns of oxen, pair after pair."], lines: ["Six pairs on this side. Six pairs on that side.", "Twelve yoke. Twenty four oxen.", "Tellers do not agree on the number. Some say twenty four steers."], page: "twentyfour" },
  noonwater: { place: "bank", at: [-4.0, -1.0], label: "Look at the water", title: "Nearly noon", view: V([-3.0, 1.4, -1.5], [3.0, -0.3, -9.0], 50), sound: "river", say: ["The river slows. The air feels held."], lines: ["The tale says the table rises exactly at noon.", "No old source says noon. That detail comes from a modern page."], page: "told" },
  after: { place: "bank", at: [-4.0, -1.0], label: "Look at the river", title: "The river after", view: V([-3.0, 1.4, -1.5], [2.0, -0.3, -9.0], 50), sound: "river", say: ["The water is calm. Rings fade on it."], lines: ["The tale ends here, and no one saw more.", "No record of a drowning has been found.", "Nobody can say a table was ever here."], page: "told" },
  page: { place: "library", at: [2.0, 1.2], label: "Read the page", title: "Black Roadways, page 102", view: V([2.0, 1.55, 0.9], [2.0, 0.8, 0.1], 42), sound: "paper", say: ["The words are old and a little faded."], lines: ["\"There is a blue hole near Lucea in Jamaica where the Spaniards are supposed to have sunk a table of gold.\"", "\"... and then murdered a man whose ghost was set to guard it.\"", "Martha Beckwith wrote this in 1929. She did not see it herself."], page: "beckwith" },
  map: { place: "library", at: [-5.2, 0.0], label: "Look at the map", title: "Four pins on the map", view: V([-4.2, 1.7, 0.0], [-6.4, 1.7, 0.0], 60), sound: "paper", say: ["Four pins. Four places. One table."], lines: ["Lucea, in Hanover. The Rio Cobre, near Spanish Town.", "Flat Bridge, at Bog Walk. The Copper Hole, in St Thomas.", "It is a wandering tale. No one knows where it began."], page: "four" },
  cutting: { place: "library", at: [4.5, -3.3], label: "Read the cutting", title: "A newspaper cutting", view: V([4.5, 1.7, -2.4], [4.5, 1.65, -4.2], 40), sound: "paper", say: ["A cutting from a Weekend Star of 2020."], lines: ["It tells of the Copper Hole in Georgia, St Thomas.", "Mr Winston Blake says he cannot confirm the stories are true.", "A tale can be told for ages without anyone checking it."], page: "star" },
};
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
