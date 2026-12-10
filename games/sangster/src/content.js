/* Every word the player reads. Real: Donald Sangster (imagined everyday words, flagged on his journal page; owner, 8 December 2026). Fictional:
   Everton Reid (you), Mr Dixon, Miss Gayle and the clerks. The Marshal and the Members of the House are unnamed and have no words.
   Facts and sources: docs/games/sangster.md. */
export const TITLE = "Sir Donald Sangster: 48 Days";
export const GAME = {
  id: "sangster",
  eye: 1.62,
  title: { place: "ministry", pos: [4.6, 2.2, 3.6], look: [-1.5, 1.2, -3] },
  fiction: "You are Everton Reid, a young clerk. You are fictional. Donald Sangster, the Ministry of Finance and Gordon House were real.",
  recap: [
    { icon: "📒", label: "The Budget", page: "budget", img: "recap/budget.jpg" },
    { icon: "🏛️", label: "Gordon House", page: "gordon", img: "recap/gordon.jpg" },
    { icon: "👓", label: "Donald Sangster", page: "sangster", img: "recap/sangster.jpg" },
  ],
};
export const CHAPTERS = [
  { id: "budget", name: "The Budget", year: "April 1963", first: 8, last: 25, place: "ministry", caption: "The Ministry of Finance, Kingston · April 1963", intro: "Jamaica has been independent for eight months. It is Budget week." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { sangster: "Mr Sangster", dixon: "Mr Dixon", gayle: "Miss Gayle" };
const L = (who, text) => ({ who, text });
export const TALK = {
  10: { dixon: [L("Mr Dixon", "Morning, Mr Reid. Welcome to the Ministry of Finance."), L("You", "Thank you, sir. What do I do first?"), L("Mr Dixon", "It is Budget week. Every figure must be right."), L("Mr Dixon", "On Wednesday the Minister reads the Budget in the House."), L("Mr Dixon", "It says how the country will spend its money."), L("Mr Dixon", "Add up this column for me. On the machine.")] },
  12: { gayle: [L("Miss Gayle", "So you are the new clerk. I am Miss Gayle."), L("You", "Are you typing the Budget speech?"), L("Miss Gayle", "The last page. Three copies, with carbon paper."), L("Miss Gayle", "Watch. Mind your fingers by the carriage.")] },
  15: { sangster: [L("Mr Sangster", "Thank you, Mr Reid. You are new here?"), L("You", "Yes, sir. This is my first week."), L("Mr Sangster", "Then you came in the busiest week of the year."), L("Mr Sangster", "Every penny in here belongs to the people."), L("Mr Sangster", "So we check each figure twice. Then once more."), L("Mr Sangster", "Farming comes first this year. So many live by the land.")] },
  16: { dixon: [L("You", "He is very quiet, Mr Dixon."), L("Mr Dixon", "Quiet, but sharp. He has done this a long time."), L("Mr Dixon", "He won a seat on a parish board at 21."), L("Mr Dixon", "In Black River, St Elizabeth, in 1933. The youngest ever.")] },
  20: { dixon: [L("Mr Dixon", "Budget Day. Gordon House is full."), L("Mr Dixon", "This is the House of Representatives. Our Parliament."), L("Mr Dixon", "It is named for George William Gordon."), L("Mr Dixon", "Watch now. The Marshal brings in the mace.")] },
  24: { sangster: [L("Mr Sangster", "Well, Mr Reid. Not a short speech, was it?"), L("You", "Everyone listened, sir. Even the other side."), L("Mr Sangster", "Their job is to ask hard questions. That is good."), L("Mr Sangster", "Now comes the debate. Then the real work.")] },
};
export const FLAVOUR = {
  dixon: ["Mind the figures, Mr Reid.", "Add it twice to be sure."],
  gayle: ["Nearly done.", "Mind the carbon. It smudges."],
  sangster: ["Thank you, Mr Reid.", "Every penny, Mr Reid."],
};
export const SOURCES = {
  jis: { name: "Jamaica Information Service, Sir Donald Burns Sangster 1911 to 1967 (Facts on Jamaica), National Library of Jamaica copy", url: "https://nlj.gov.jm/wp-content/uploads/2017/05/bn_sangster_db_035.pdf" },
  nlj: { name: "National Library of Jamaica, Rt Hon Sir Donald Sangster (1911 to 1967)", url: "https://nlj.gov.jm/project/rt-hon-sir-donald-sangster-1911-1967/" },
  neita2016: { name: "Jamaica Observer, Lance Neita, Sir Donald Sangster: from local government to Prime Minister (25 November 2016)", url: "https://jamaicaobserver.com/columns/sir-donald-sangster-from-local-government-to-prime-minister" },
  minna: { name: "Hartley Neita, Jamaica's Forgotten Prime Minister: Donald Sangster (Minna Press, 2012): sample pages", url: "https://www.minnapress.com/uploads/5/6/2/3/5623819/preview.pdf" },
  jnhtGordon: { name: "Jamaica National Heritage Trust, Gordon House", url: "https://jnht.com/site_gordon_house.php" },
  jisMace: { name: "Jamaica Information Service, the mace of the House", url: "https://jis.gov.jm/?p=150584" },
  numeria: { name: "The Gleaner, accounting in the 1950s: the mechanical calculator (1 June 2025)", url: "http://past.jamaica-gleaner.com/article/art-leisure/20250601/accounting-1950s-mechanical-calculator" },
};
export const JOURNAL = [
  { id: "you", title: "Everton Reid", simple: ["You are Everton Reid, a young clerk at the Ministry of Finance.", "Mr Dixon, Miss Gayle and the other clerks work with you.", "You are fictional. Mr Dixon, Miss Gayle and the other clerks are fictional too."], deeper: ["Donald Sangster, Gordon House and the Budget of April 1963 were real. Each page says what is known and what is imagined.", "Where the Ministry's offices were in 1963 was not found, so the office in this game is a general picture of a Kingston government office of the time."], source: "jis" },
  { id: "sangster", title: "Donald Sangster", simple: ["Donald Sangster was born in St Elizabeth on 26 October 1911.", "He trained as a lawyer, and he wore glasses all the time.", "In 1963 he was Minister of Finance. People said he was quiet and polite."], deeper: ["The words Mr Sangster says in this game are imagined everyday words. They are not quotes.", "His voice in this game is a recreated voice, made from a real recording of him in 1967.", "He was Minister of Finance from 1953 to 1955, and again from 1962.", "He never married. The Gleaner called him a bachelor when he died in 1967."], source: "jis" },
  { id: "budget", title: "The Budget", simple: ["Each year the Minister of Finance reads the Budget in Parliament.", "It says what the government will spend, and how it will get the money.", "Then the Members of the House debate it."], deeper: ["His first Budget, in 1962, was a short one: a stocktaking, while the new government looked at the books.", "On 10 April 1963 he read a bigger one, of more than 55 million pounds. One newspaper called it the biggest Budget yet.", "A later writer said his first Budget after Independence put farming and the countryside first, helped new factories, and wanted more made at home and less brought in."], source: "minna" },
  { id: "money", title: "Pounds, shillings and pence", simple: ["In 1963 Jamaica's money was pounds, shillings and pence.", "Twelve pence made a shilling. Twenty shillings made a pound.", "A sum was written like this: £3 7s 6d."], deeper: ["Jamaica changed to dollars and cents on 8 September 1969, two years after Sangster died.", "The adding machine in this game is drawn after the hand-cranked calculators that were common in Jamaican offices in the 1960s."], source: "numeria" },
  { id: "typing", title: "Three copies at once", simple: ["Miss Gayle types on a machine with keys and a sliding carriage.", "Sheets of carbon paper between the pages make copies as she types.", "A bell rings near the end of each line."], deeper: ["The typewriter in this game is a general picture of a 1960s office machine, not one known make."], source: "jis" },
  { id: "blackriver", title: "Black River, 1933", simple: ["On 22 June 1933 Donald Sangster won a seat on the St Elizabeth parish board.", "He was 21, the youngest member it had ever had.", "Politics ran in his family. An uncle sat in the island's law-making council."], deeper: ["At 16, still at school at Munro College, he helped his uncle campaign.", "The film is a general picture of the town. No photograph of that day was found."], source: "neita2016" },
  { id: "gordon", title: "Gordon House", simple: ["Gordon House on Duke Street is the home of Jamaica's Parliament.", "It opened on 26 October 1960.", "It is named for George William Gordon, a National Hero."], deeper: ["Gordon was hanged in 1865, after the Morant Bay rebellion. He was named a National Hero in 1969.", "The chamber in this game follows photographs of the 1960s: desks with light fronts and wood tops, chairs with steel arms, and a Table in the middle."], source: "jnhtGordon" },
  { id: "mace", title: "The mace", simple: ["The mace is a silver staff, about as tall as a man.", "The Marshal carries it in, ahead of the Speaker.", "While it lies on the Table, the House is sitting and can do its work."], deeper: ["It is 5 feet 6 inches long. The House of Assembly ordered it in 1786, and it reached Jamaica in 1787.", "When the House sits as a committee, the mace goes under the Table.", "What the Marshal wore in the 1960s was not found, so his dark suit in this game is a stand-in."], source: "jisMace" },
];
export const CARDS = {
  ministry: { title: "Budget week", lines: ["The Ministry of Finance, Kingston, April 1963.", "The Budget must be ready by Wednesday."], scary: false },
  blackriver: { title: "Black River, 1933", lines: ["A young man of 21 wins a seat on the parish board.", "His name is Donald Sangster."], scary: false },
  budget: { title: "Budget Day", lines: ["In Gordon House, Mr Sangster reads the Budget.", "Farming first, help for factories, more made at home."], scary: false },
  end: { title: "Sir Donald Sangster: 48 Days", lines: ["This is the first chapter of Donald Sangster's story.", "More chapters are being built."] },
};
export const FILMS = {
  /* a general picture of a Kingston government office in 1963 (docs/games/sangster.md, "Ministry of Finance"): its real address is not known */
  ministry: {
    place: "ministry", next: 10, journal: "you", title: "Budget week",
    read: ["Kingston, April 1963. Jamaica had been independent since 6 August 1962.", "At the Ministry of Finance, the clerks were getting the Budget ready."],
    captions: [[0.5, "Kingston, April 1963.", "ministry-0_5"], [5.5, "Jamaica has been independent for eight months.", "ministry-5_5"], [11, "At the Ministry of Finance, it is Budget week.", "ministry-11"], [16.5, "Today is your first week, Everton.", "ministry-16_5"]],
    shots: [{ t: 0, p: [4.9, 2.5, 3.8], look: [0, 1.4, -3.5] }, { t: 6, p: [2.6, 1.7, 1.6], look: [-1.0, 1.0, -2.0] }, { t: 12, p: [-1.6, 1.6, 0.4], look: [-3.45, 1.0, -2.8] }, { t: 18, p: [1.4, 1.8, 3.4], look: [-1.6, 1.4, -2.2] }],
    fov: [[0, 48], [6, 42], [12, 40], [18, 46]],
    acts: [],
    sounds: [[0.3, "begin"], [3, "type"], [9, "phone"], [14, "type"]],
    duration: 21,
  },
  /* 22 June 1933, Black River: a general picture of the town (no photograph of the day found). He is seen from behind and far off. */
  blackriver: {
    place: "blackriver", next: 20, journal: "blackriver", title: "Black River, 1933",
    read: ["On 22 June 1933, in St Elizabeth, Donald Sangster was elected to the parish board.", "He was 21, the youngest member it had ever had."],
    captions: [[0.5, "Black River, St Elizabeth, June 1933.", "blackriver-0_5"], [6, "Today the parish chooses its board.", "blackriver-6"], [12, "A young man of 21 stands for a seat.", "blackriver-12"], [18, "He wins. Nobody so young has sat on the board before.", "blackriver-18"], [25, "His name is Donald Sangster.", "blackriver-25"]],
    shots: [{ t: 0, p: [14, 7, 18], look: [0, 2.5, -5] }, { t: 7, p: [6, 2.2, 7], look: [0, 1.5, -1.5] }, { t: 13, p: [1.3, 2.3, -5.6], look: [-0.6, 1.3, 2.5] }, { t: 19, p: [-4.5, 1.8, 4.5], look: [0, 1.5, -1.5] }, { t: 26, p: [0, 4, 14], look: [0, 3.2, -6] }],
    fov: [[0, 46], [7, 40], [13, 38], [19, 36], [26, 44]],
    acts: [],   /* the crowd claps and cheers at 18 s: the place stages it (places.js Q.films.blackriver) */
    sounds: [[0.3, "begin"], [4, "gull"], [9, "hens"], [15, "wave"], [18, "cheer"], [22, "gull"]],
    duration: 30,
  },
  /* Gordon House, Wednesday 10 April 1963 (Gleaner "This Day in Our Past", 10 April: VERIFY in the 1963 paper). The aims: Olive Senior's foreword (Minna Press sample). */
  budget: {
    place: "gordon", next: 24, journal: "budget", title: "Budget Day",
    read: ["On 10 April 1963 Donald Sangster read the Budget in Gordon House.", "Its aims, a later writer said: farming and the countryside first, help for new factories, and more made at home."],
    captions: [[0.5, "Gordon House, Wednesday 10 April 1963.", "budget-0_5"], [6, "The Speaker calls the Minister of Finance.", "budget-6"], [12, "Mr Sangster stands to read the Budget.", "budget-12"], [18, "Farming and the countryside come first.", "budget-18"], [24, "Help for new factories. More made at home.", "budget-24"], [30, "Both sides listen. Then they will debate it.", "budget-30"]],
    shots: [{ t: 0, p: [0, 4.6, 6.6], look: [0, 1.4, -4] }, { t: 6, p: [0, 2.2, 2.6], look: [0, 1.8, -6.6] }, { t: 12, p: [1.6, 1.5, 0.4], look: [-2.97, 1.45, -1.27] }, { t: 18, p: [-1.0, 1.5, -0.7], look: [-2.97, 1.5, -1.3] }, { t: 24, p: [1.7, 2.4, 2.4], look: [-3.6, 1.1, -1.6] }, { t: 30, p: [-3.4, 3.8, 5.2], look: [2.4, 1.0, -2.6] }],
    fov: [[0, 50], [6, 40], [12, 36], [18, 30], [24, 44], [30, 48]],
    acts: [[11, "sangster", "Speech"], [30, "sangster", "IdleM"]],
    sounds: [[0.3, "begin"], [6, "gavel"], [31, "hear"]],
    duration: 36,
  },
};
export const QUIZ = {
  title: "Budget week",
  items: [
    { q: "How many pence made a shilling in 1963?", opts: [{ t: "Ten" }, { t: "Twelve", ok: true }, { t: "Twenty" }], why: "Twelve pence made a shilling, and twenty shillings made a pound." },
    { q: "What does the Budget say?", opts: [{ t: "How the country will spend its money", ok: true }, { t: "Who wins the election" }, { t: "The laws of the road" }], why: "The Minister of Finance reads it in Parliament each year." },
    { q: "What must lie on the Table for the House to sit?", opts: [{ t: "The mace", ok: true }, { t: "A flag" }, { t: "A bell" }], why: "The Marshal carries it in ahead of the Speaker." },
  ],
};
/* how each "talk again" line is said: the face and gesture (LINE_MOOD) and the voice (LINE_TONE), one direction per line */
export const LINE_MOOD = {
  "Mind the figures, Mr Reid.": "explain", "Add it twice to be sure.": "explain", "Nearly done.": "happy", "Mind the carbon. It smudges.": "point",
  "Thank you, Mr Reid.": "calm", "Every penny, Mr Reid.": "explain",
};
export const LINE_TONE = {
  "Mind the figures, Mr Reid.": "serious", "Add it twice to be sure.": "content", "Nearly done.": "happy", "Mind the carbon. It smudges.": "content",
  "Thank you, Mr Reid.": "calm", "Every penny, Mr Reid.": "serious",
};
