/* Every word the player reads. The Golden Table is a Folklore story (docs/games/folklore.md): the legend is told as a tale, never as fact, and the
   record is shown beside it. No real person speaks. Real people are named only as collectors and writers: Martha Beckwith (Black Roadways, 1929),
   R. Thomas Banbury (1894, not read), Clinton Black (1952, not read) and Mr Winston Blake (quoted in a 2020 newspaper). Fictional: Kemoy (you), Shanice,
   Mass Clarence, Mass Rupert, Miss Pearl, Miss Hyacinth and everyone in the tale (the ox-man, the planter, the Spaniards, the divers). Facts and
   sources: docs/games/golden-table.md. */
export const TITLE = "The Golden Table";
export const GAME = {
  id: "golden-table",
  eye: 1.58,
  title: { place: "river", pos: [-5.5, 1.7, 5.6], look: [4.5, 0.4, -4.5] },   /* the pool seen from the bank at noon: the same view as the menu card */
  fiction: "You are Kemoy, a boy of twelve. You are fictional. The tale of the golden table is told in many places, and no one can say it is true.",
  recap: [
    { icon: "🪑", label: "The tale", page: "tale", img: "recap/tale.jpg" },
    { icon: "🐂", label: "Twelve yoke", page: "yoke", img: "recap/yoke.jpg" },
    { icon: "📖", label: "The books", page: "beckwith", img: "recap/books.jpg" },
  ],
};
export const CHAPTERS = [
  { id: "noon", name: "Noon at the pool", year: "Today", first: 8, last: 14, place: "river", caption: "A pool on the Rio Cobre, St Catherine · today", intro: "At noon the river goes still. Something golden glints under the water." },
  { id: "oxen", name: "Twelve yoke", year: "Today", first: 20, last: 24, place: "farm", caption: "A cattle farm near Spanish Town · today", intro: "Mass Rupert keeps oxen. He knows what twelve yoke would take." },
  { id: "hole", name: "The blue hole", year: "Told at night", first: 30, last: 36, place: "hole", caption: "A blue hole · the Lucea tale, told by firelight", intro: "The oldest tale we can read is about a blue hole." },
  { id: "bank", name: "Noon on the Rio Cobre", year: "The tale", first: 40, last: 46, place: "bank", caption: "The Rio Cobre bank · the tale, as it is told", intro: "Now the Rio Cobre tale, as the old people tell it. It is a tale, not a record." },
  { id: "books", name: "What the books say", year: "Today", first: 50, last: 55, place: "library", caption: "A library · today", intro: "Where was the tale first written down? Let us read the books." },
  { id: "again", name: "Noon again", year: "Today", first: 60, last: 66, place: "river", caption: "The pool on the Rio Cobre · noon", intro: "You know the tales now. Noon is coming back to the pool." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { clarence: "Mass Clarence", shanice: "Shanice", rupert: "Mass Rupert", pearl: "Miss Pearl", oxman: "The ox-man", hyacinth: "Miss Hyacinth" };
const L = (who, text) => ({ who, text });
export const TALK = {
  10: { clarence: [L("Mass Clarence", "Good day, Kemoy. Sit with me. Mind the pool."), L("You", "Why is the water so still?"), L("Mass Clarence", "Noon does that here. The whole river holds its breath."), L("Mass Clarence", "Old people say a golden table sleeps down there."), L("You", "A table? Made of gold?"), L("Mass Clarence", "That is the tale. I have fished here sixty years."), L("Mass Clarence", "I have caught plenty of fish. No table yet.")] },
  12: { shanice: [L("Shanice", "Did you see it? A gold shape under the water!"), L("You", "I saw a glint. It could be the sun."), L("Shanice", "Is the table story true?"), L("You", "Nobody knows. Let us find out."), L("Shanice", "Then we ask everyone who tells it.")] },
  14: { clarence: [L("Mass Clarence", "The Rio Cobre tale is the one I know."), L("Mass Clarence", "A planter pulled with oxen, they say. Twelve yoke."), L("You", "What does twelve yoke mean?"), L("Mass Clarence", "Ask Mass Rupert. He keeps oxen."), L("Mass Clarence", "A man learns it best with his hands.")] },
  20: { rupert: [L("Mass Rupert", "Clarence sent you about the golden table."), L("Mass Rupert", "Here is the Rio Cobre tale, as I heard it."), L("Mass Rupert", "A planter wanted that table. He brought twelve yoke of oxen."), L("You", "What is a yoke?"), L("Mass Rupert", "A wooden bar across two necks. A pair pulls as one."), L("Mass Rupert", "Look at that one on the trestle.")] },
  24: { rupert: [L("Mass Rupert", "Now you know. One yoke is a pair."), L("Mass Rupert", "Twelve yoke is twenty four animals, and a long chain."), L("Mass Rupert", "Some tell it as twenty four steers. The same count."), L("Mass Rupert", "But hear me. I never saw this. My grandfather told it."), L("Mass Rupert", "For the Lucea tale, see Miss Pearl. She tells it at night.")] },
  30: { pearl: [L("Miss Pearl", "Come, sit by the fire. Mind the lamp."), L("Miss Pearl", "Lucea has a blue hole, they say. This tale is the oldest."), L("Miss Pearl", "Spaniards sank a table of gold there. Or so it is told."), L("Miss Pearl", "A man was left to guard it. His ghost keeps watch."), L("Miss Pearl", "Bring the lantern from the rock. Hang it on the post.")] },
  35: { pearl: [L("Miss Pearl", "That is the Lucea tale. The oldest we can read."), L("Miss Pearl", "A man wrote it down in 1894. A lady quoted him later."), L("Miss Pearl", "No planter in it. No oxen but one pair."), L("Miss Pearl", "The tale changed as it travelled."), L("Miss Pearl", "Nobody knows when.")] },
  36: { shanice: [L("Shanice", "So there are two tales? Lucea, and the Rio Cobre?"), L("You", "More. My journal says Flat Bridge and St Thomas too."), L("Shanice", "Which one is right?"), L("You", "Maybe none. Maybe each is only a tale."), L("Shanice", "Then let us hear the Rio Cobre one, properly.")] },
  40: { oxman: [L("The ox-man", "Twelve yoke, as the tale tells it."), L("The ox-man", "Steady them. Noon is near."), L("You", "Are the oxen afraid?"), L("The ox-man", "Oxen dislike deep water. So do I."), L("The ox-man", "The chain is long, and the irons are heavy.")] },
  46: { rupert: [L("Mass Rupert", "That is how it is told. The table sinks, oxen and all."), L("Mass Rupert", "I do not believe the oxen part. Where is the proof?"), L("Mass Rupert", "No paper says anyone drowned. The old people just tell it."), L("Mass Rupert", "A tale needs no proof to travel."), L("Mass Rupert", "Go to the library. Miss Hyacinth keeps the old books.")] },
  50: { hyacinth: [L("Miss Hyacinth", "Welcome. You want the golden table?"), L("Miss Hyacinth", "Everyone asks, sooner or later."), L("Miss Hyacinth", "The oldest version we can read is in this book."), L("Miss Hyacinth", "Black Roadways, by Martha Beckwith, 1929."), L("Miss Hyacinth", "Carry it with both hands. Lay it on the reading table.")] },
  55: { hyacinth: [L("Miss Hyacinth", "Beckwith took it from Banbury. His book is from 1894."), L("Miss Hyacinth", "I cannot find Banbury's book online. That is a gap."), L("Miss Hyacinth", "Clinton Black wrote of it in 1952. We cannot read that either."), L("Miss Hyacinth", "So we know what the oldest page says. Not where it began."), L("Miss Hyacinth", "Go back to the pool. It is nearly noon.")] },
  60: { clarence: [L("Mass Clarence", "You are back. Nearly noon."), L("Mass Clarence", "Did the books say the table is real?"), L("You", "They say it is a tale. Told in many places."), L("Mass Clarence", "That is what I always said."), L("Mass Clarence", "Sit, boy. Watch the water with me.")] },
  61: { shanice: [L("Shanice", "I want to see it again!"), L("Shanice", "If I see gold, I will shout."), L("Shanice", "But maybe it is only the sun."), L("Shanice", "Either way, I like the tale.")] },
  64: { clarence: [L("Mass Clarence", "Gold or sun, the pool is lovely."), L("Mass Clarence", "A tale is a gift. Pass it on. Say who told you."), L("You", "I will. And I will say it is a tale."), L("Mass Clarence", "Good. Now, who will you tell?")] },
};
export const FLAVOUR = {
  clarence: ["Quiet, now. The fish listen.", "Sixty years on this river."],
  shanice: ["Is it true? Is it?", "I saw gold. I really did."],
  rupert: ["Steady, now.", "An ox is patient. Be like an ox."],
  pearl: ["Mind the lamp.", "Sit close. The night is long."],
  oxman: ["Steady.", "Hold them, hold them."],
  hyacinth: ["Hush. Others are reading.", "Handle the pages gently."],
};
export const SOURCES = {
  beckwith: { name: "Martha Warren Beckwith, Black Roadways: A Study of Jamaican Folk Life (1929), page 102, on the Internet Archive", url: "https://archive.org/details/blackroadwaysstu03beck" },
  jamaica55: { name: "Jamaica 55, government of Jamaica page, St. Catherine popular legends (undated, no source given)", url: "https://www.jamaicaobserver.com" },
  neita: { name: "Lance Neita, Jamaica Observer, 30 December 2018 (citing Clinton Black, Tales of Old Jamaica, 1952)", url: "https://www.jamaicaobserver.com" },
  stabroek: { name: "Stabroek News, 9 October 2020, a reprint from the Jamaica Star on the Copper Hole, Georgia, St Thomas", url: "https://www.stabroeknews.com" },
  banbury: { name: "R. Thomas Banbury, Jamaica Superstitions; or, The Obeah Book (Kingston, 1894). Not read: cited by Beckwith.", url: "https://archive.org/details/blackroadwaysstu03beck" },
};
export const JOURNAL = [
  { id: "you", title: "Kemoy and the pool", simple: ["You are Kemoy, twelve, and you are visiting the Rio Cobre.", "Mass Clarence is an old fisherman.", "You will hear the tale of the golden table."], deeper: ["Kemoy, Shanice, Mass Clarence, Mass Rupert, Miss Pearl and Miss Hyacinth in this game are fictional.", "The pool is a general picture of a river pool in St Catherine. It is not one named pool."], source: "beckwith" },
  { id: "pool", title: "The still pool", simple: ["At noon, wind and birds can go quiet by a river.", "Sun can stand in the water in bright shafts.", "A glint under the water is often only light."], deeper: ["The game never says a table is in the pool.", "The first scene is made to look like gold and like sunlight, on purpose."], source: "jamaica55" },
  { id: "maid", title: "The Fair Maids", simple: ["People told a collector that Fair Maids comb their hair at midday.", "They live in deep pools, cannot talk, and vanish when seen."], deeper: ["This comes from Beckwith's informants in the 1920s. We do not know how old the belief is.", "Beckwith says the Lucea tale has no link to the Fair Maids. The link in later tellings is newer."], source: "beckwith" },
  { id: "tale", title: "A tale told in many places", simple: ["The golden table is told at the Rio Cobre, at a blue hole in Hanover, at Flat Bridge and in St Thomas.", "No one knows where it began."], deeper: ["The government page itself says the table rises from Jamaican rivers and ponds.", "Wandering tales change as they travel. This one changed from Spaniards to a planter."], source: "jamaica55" },
  { id: "rupert", title: "Mass Rupert and his oxen", simple: ["Mass Rupert keeps oxen on a small farm.", "He is fictional. His skills are real.", "Oxen pulled carts and ploughs in Jamaica for centuries."], deeper: ["Mass Rupert says he heard the tale from his grandfather. That is imagined.", "A teller always says who told them. It is how a tale keeps its trail."], source: "jamaica55" },
  { id: "yoke", title: "What a yoke is", simple: ["A yoke is a bar of wood across the necks of two oxen.", "One yoke means two animals.", "Twelve yoke means twenty four."], deeper: ["The Rio Cobre tellings give twelve yoke (the government page) or twenty four steers (Lance Neita, citing Clinton Black). These match.", "The oldest version we can read, from Lucea, has one yoke only."], source: "neita" },
  { id: "chain", title: "The chain and the irons", simple: ["The Rio Cobre tale says a chain with grappling irons was made ready.", "Grappling irons are hooks to catch on something under water."], deeper: ["The tale says this, and gives no maker or place.", "No chain from the tale has ever been found."], source: "jamaica55" },
  { id: "pearl", title: "Miss Pearl, the teller", simple: ["Miss Pearl is a storyteller.", "She is fictional.", "She tells the oldest tale we can read."], deeper: ["Storytellers say where a tale came from. Miss Pearl names her sources, as a good teller does.", "Her words in this game are imagined, and the tale she tells follows Beckwith's page."], source: "beckwith" },
  { id: "bluehole", title: "A blue hole", simple: ["A blue hole is a deep round pool in limestone.", "The water looks deep blue because it is deep and clear.", "Jamaica has many."], deeper: ["The hole in the game is a general picture. It is not the Lucea hole, and no picture of that hole is known.", "Beckwith writes only: a blue hole near Lucea."], source: "beckwith" },
  { id: "spaniards", title: "The Spaniards and the guard", simple: ["The oldest tale says Spaniards sank a table of gold and left a murdered man's ghost to guard it.", "Spanish settlers came to Jamaica in 1509. The English took the island in 1655."], deeper: ["No record of a Spanish table of gold has been found. Spanish Jamaica was not known for gold, so this is a guess.", "The guard is a ghost in the tale. The game shows him still and quiet, and cuts away from how he died."], source: "beckwith" },
  { id: "rio", title: "The Rio Cobre tale", simple: ["The Rio Cobre tale is about a planter in St Catherine.", "He tried to pull the table out with twelve yoke of oxen."], deeper: ["This version is on a Jamaica 55 government page. It gives no source or date.", "Another telling gives the place as between Angels and the river dam near Spanish Town."], source: "jamaica55" },
  { id: "twentyfour", title: "Counting the oxen", simple: ["One telling says twelve yoke. Another says twenty four steers.", "Both mean twenty four animals."], deeper: ["The numbers of enslaved men differ too: three in one telling, six in another. So the game does not give one.", "The people in the tale were real people in an untrue-or-unknown story. They are not props."], source: "neita" },
  { id: "told", title: "Noon and twelve seconds", simple: ["Some tellers say the table rises exactly at noon for twelve seconds.", "Then it sinks."], deeper: ["The noon and twelve seconds are from a modern page. They look like storytelling polish, and are not in the oldest version.", "No record of a drowning in the river has been found. The game cuts away before any is shown."], source: "jamaica55" },
  { id: "books", title: "The library", simple: ["Folklore is written down by collectors.", "Their books are how a tale reaches a library."], deeper: ["The library in the game is a general picture. Miss Hyacinth is fictional.", "Two sources, Banbury (1894) and Black (1952), could not be read for this game."], source: "banbury" },
  { id: "beckwith", title: "Martha Beckwith, 1929", simple: ["Martha Beckwith was a folklorist.", "She wrote down what Jamaicans told her.", "Her book Black Roadways has the oldest version of the Lucea tale we can read."], deeper: ["The words on the page are hers, from page 102.", "She says Banbury, in 1894, wrote that a yoke of oxen was drawn into the hole.", "She adds that she does not think the tale has any link to the Mermaids."], source: "beckwith" },
  { id: "four", title: "Four places, one table", simple: ["Lucea. The Rio Cobre. Flat Bridge. The Copper Hole.", "The same golden table is told in each."], deeper: ["Flat Bridge, at Bog Walk, is a one-lane bridge that floods.", "The Copper Hole is in Georgia, St Thomas. A 2020 newspaper tells it with cows, not oxen."], source: "stabroek" },
  { id: "star", title: "A newspaper cutting, 2020", simple: ["A Jamaica Star article told the tale of the Copper Hole in St Thomas.", "Mr Winston Blake, the source, said he cannot confirm the stories are true."], deeper: ["The article says men tried to will the table from the water with the help of cows.", "It also says people call the river haunted. It mentions no planters or Spaniards."], source: "stabroek" },
  { id: "unknown", title: "What we know, and what we do not", simple: ["We know the oldest page we can read.", "We do not know where the tale began.", "We do not know if a table ever existed."], deeper: ["Banbury and Black are still to be read. A Jamaican folklorist could tell us more.", "The Activities list has a sorting game: We know it, A guess, Nobody knows."], source: "beckwith" },
  { id: "today", title: "The Golden Table today", simple: ["Tales like this travel by mouth, books and newspapers.", "A good teller says where a tale came from."], deeper: ["Tell it as a tale, and say who told you.", "Nobody here can say the table is real. Nobody can say it is not."], source: "jamaica55" },
];
export const CARDS = {
  noon: { title: "Noon at the pool", lines: ["The river goes still.", "Something glints under the water."], scary: false },
  hole: { title: "The blue hole", lines: ["Miss Pearl tells the oldest tale we can read.", "A table of gold, a guard and a deep blue hole."], scary: false },
  rise: { title: "The Rio Cobre tale", lines: ["This is the tale as it is told.", "It is not a record. The scene cuts away before anyone is hurt."], scary: false },
  end: { title: "The Golden Table", lines: ["A table of gold is told in four places.", "The oldest page we can read is from Lucea.", "No one can say a table was ever there.", "Which tale would you tell?"] },
};
export const QUIZ = {
  title: "What do you remember?",
  items: [
    { q: "How many animals are twelve yoke of oxen?", opts: [{ t: "Twelve" }, { t: "Twenty four", ok: true }, { t: "Thirty six" }], why: "A yoke goes across two oxen, so twelve yoke is twenty four." },
    { q: "Where does the oldest tale we can read put the table?", opts: [{ t: "A blue hole near Lucea", ok: true }, { t: "Under Flat Bridge" }, { t: "In the sea at Port Royal" }], why: "Beckwith, in 1929, says a blue hole near Lucea." },
    { q: "Who sank the table in the oldest tale?", opts: [{ t: "A planter" }, { t: "Spaniards", ok: true }, { t: "Pirates" }], why: "The Spaniards sank it, and a murdered man's ghost guards it." },
    { q: "Has a record of anyone drowning in the tale been found?", opts: [{ t: "Yes, in a court paper" }, { t: "No, none has been found", ok: true }, { t: "Yes, in a newspaper of 1900" }], why: "No record has been found. It is told as a tale." },
  ],
};
export const SORT = {
  title: "We know it, a guess, or nobody knows?",
  prompt: "Where does each thing belong?",
  bins: [["know", "We know it"], ["guess", "A guess"], ["nobody", "Nobody knows"]],
  cards: [
    ["Martha Beckwith printed the Lucea tale in 1929.", "know", "Yes. The page is on the Internet Archive."],
    ["Twelve yoke of oxen is twenty four animals.", "know", "Yes. A yoke is a pair."],
    ["The tale is told in St Thomas too.", "know", "Yes. A 2020 Jamaica Star article tells it."],
    ["Spaniards in Jamaica had a table of gold.", "guess", "A guess. Spanish Jamaica is not known for gold."],
    ["The table rises at exactly noon for twelve seconds.", "guess", "A guess. It is a modern storytelling detail."],
    ["The tale began in Hanover.", "nobody", "Nobody knows where it began."],
    ["A golden table was ever sunk in a Jamaican river.", "nobody", "Nobody knows. No one has found it."],
    ["Real oxen and men once drowned at a real pool.", "nobody", "Nobody knows. No record of it has been found."],
  ],
};
export const LINE_MOOD = {
  "Quiet, now. The fish listen.": "no", "Sixty years on this river.": "calm", "Is it true? Is it?": "ask", "I saw gold. I really did.": "happy",
  "Steady, now.": "point", "An ox is patient. Be like an ox.": "explain", "Mind the lamp.": "point", "Sit close. The night is long.": "calm",
  "Steady.": "point", "Hold them, hold them.": "point", "Hush. Others are reading.": "no", "Handle the pages gently.": "point",
};
export const LINE_TONE = Object.fromEntries(Object.keys(LINE_MOOD).map((k) => [k, "neutral"]));
export const FILMS = {
  /* The hook (chapter 1): noon at the pool. Shot as sunlight and as gold at once: nothing says it is a table. */
  noon: {
    place: "river", next: 10, journal: "pool", title: "Noon at the pool",
    read: ["It is noon on the Rio Cobre. The wind drops and the birds stop.", "Sun shafts stand in the water. Under them something deep glints like gold. It could be a table, or only the sun."],
    captions: [[0.5, "Noon on the Rio Cobre.", "noon-0_5"], [6, "The river slows. The birds stop.", "noon-6"], [12, "Under the sun shafts, something glints.", "noon-12"], [18, "A table of gold? Or only the sun on the water?", "noon-18"], [24, "No one knows. This is the tale.", "noon-24"]],
    /* the close shots stand on the beach east of Mass Clarence's boat (owner, 17 December 2026: "one of the camera views cuts through the boat to show the table") */
    shots: [{ t: 0, p: [-2, 26, 14], look: [3, -1, -3] }, { t: 6, p: [-1, 8, 7], look: [3, -0.6, -3] }, { t: 12, p: [5.8, 2.3, 1.4], look: [3.2, -0.4, -3.4] }, { t: 18, p: [5.0, 2.0, 0.0], look: [3.2, -0.5, -3.4] }, { t: 24, p: [3.2, 3.5, 3.4], look: [3.2, -0.8, -3] }, { t: 28, p: [3.2, 7.5, 6.0], look: [3.2, -0.8, -3] }],
    fov: [[0, 60], [6, 50], [12, 44], [18, 36], [24, 50], [28, 56]],
    acts: [],
    sounds: [[0.3, "begin"], [6, "stream"], [18, "bell"]],
    duration: 28,
  },
  /* The Lucea tale in tale-light (Beckwith 1929, p. 102): Spaniards lower a table of gold into a blue hole; a man is left to guard it. The death is not shown. */
  hole: {
    place: "hole", next: 35, journal: "spaniards", title: "The Lucea tale",
    read: ["Miss Pearl tells the oldest tale we can read. Long ago, she says, Spaniards came to a blue hole with a table of gold.", "They sank it in the water and left a murdered man's ghost to guard it. No one has drawn it out since."],
    captions: [[0.5, "Miss Pearl tells the Lucea tale.", "hole-0_5"], [6, "Long ago, the old people say, Spaniards came to a blue hole.", "hole-6"], [13, "They carried a table of gold. They sank it in the water.", "hole-13"], [21, "A man was left to guard it. His ghost keeps watch still.", "hole-21"], [29, "No one has drawn it out since.", "hole-29"]],
    shots: [{ t: 0, p: [1.0, 1.45, 6.3], look: [3.0, 1.3, 4.8] }, { t: 6, p: [1.5, 8, 5], look: [0, -2.6, -1.5] }, { t: 13, p: [0.4, 2.6, 4.2], look: [0, 0.8, -1.5] }, { t: 20, p: [-0.4, 0.9, 1.4], look: [0, -0.9, -1.5] }, { t: 21, p: [1.0, 1.6, 0.2], look: [-4.9, 1.3, -5.4] }, { t: 32, p: [-1.5, 3.2, 4.4], look: [-2.4, 0.6, -3.6] }],
    fov: [[0, 46], [6, 62], [13, 44], [20, 52], [26, 40], [32, 42]],
    acts: [],
    sounds: [[0.3, "begin"], [9, "creak"], [11.5, "creak"], [13, "splash"], [20, "bell"], [25, "page"]],
    duration: 33,
  },
  /* The Rio Cobre tale (Jamaica 55, undated and unsourced): a planter, twelve yoke, a chain with grappling irons; the table rises at noon for about twelve seconds. The pull-under is cut away. */
  rise: {
    place: "bank", next: 45, journal: "told", title: "The Rio Cobre tale",
    read: ["A planter wants the golden table. Twelve yoke of oxen wait on the bank, and a long chain with iron hooks.", "At noon, the tale says, the river goes still and the table rises for twelve seconds. Then it sinks. The film cuts away. No one can say it was ever so."],
    captions: [[0.5, "The Rio Cobre tale, as it is told.", "rise-0_5"], [5.5, "A planter wants the golden table. Twelve yoke of oxen wait.", "rise-5_5"], [12.5, "A chain with iron hooks is made ready.", "rise-12_5"], [19, "At noon, the tale says, the river goes still.", "rise-19"], [24, "The table rises. Twelve seconds, say the tellers.", "rise-24"], [33, "Then it sinks, and the chain runs out.", "rise-33"], [39, "The river is calm. No one can say it happened.", "rise-39"]],
    shots: [{ t: 0, p: [-6.5, 7.5, 14], look: [0, 1.0, 5] }, { t: 6, p: [-10.8, 1.7, -5.0], look: [-3.4, 1.2, 3.2] }, { t: 12.5, p: [0.0, 1.0, 1.4], look: [0, 0.4, -4.4] }, { t: 19, p: [-2.4, 0.7, -1.2], look: [2.5, 0.2, -9] }, { t: 24, p: [2.2, 0.55, -3.2], look: [3.2, 0.9, -9.5] }, { t: 30, p: [1.0, 2.3, -3.4], look: [3.2, 0.9, -9.2] }, { t: 34, p: [0.2, 1.3, 4.5], look: [0, 0.6, 12] }, { t: 41, p: [-4, 3.0, 2.0], look: [4, -0.2, -9] }, { t: 44, p: [-4, 6.5, 6.0], look: [4, -0.2, -9] }],
    fov: [[0, 50], [6, 40], [12.5, 46], [19, 38], [24, 52], [30, 34], [34, 46], [41, 46], [44, 54]],
    acts: [],
    sounds: [[0.3, "begin"], [12.5, "iron"], [19, "bell"], [24, "bell"], [33, "splash"], [33.5, "oxen"]],
    duration: 44,
  },
  /* The close (chapter 6): noon at the pool again, with nothing but light. */
  end: {
    place: "river", next: 64, journal: "today", title: "Noon again",
    read: ["It is noon at the pool once more. The river holds its breath.", "A glint, a shape, then only sun on the water. The tale keeps its secret."],
    captions: [[0.5, "Noon again at the pool.", "end-0_5"], [6, "The river slows. The light stands in the water.", "end-6"], [12, "A glint. A shape. Gold?", "end-12"], [18, "Or only the sun. The tale keeps its secret.", "end-18"]],
    shots: [{ t: 0, p: [-3, 1.7, 5.4], look: [3.2, -0.4, -3] }, { t: 7, p: [2.4, 1.9, 2.6], look: [3.2, -0.6, -3] }, { t: 13, p: [5.2, 2.1, 0.2], look: [3.2, -0.5, -3.4] }, { t: 19, p: [3.2, 4.5, 4.0], look: [3.2, -0.8, -3] }, { t: 23, p: [3.2, 9, 8.5], look: [3.2, -0.8, -3] }],
    fov: [[0, 54], [7, 46], [13, 36], [19, 46], [23, 54]],
    acts: [],
    sounds: [[0.3, "begin"], [6, "stream"], [12, "bell"]],
    duration: 23,
  },
};
