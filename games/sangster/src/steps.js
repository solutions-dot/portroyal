/* The story table (engine/story.js). t: talk. d: carry something and put it down (TASKS). l: look at or do something that changes where
   you can see it (LOOKS). w: a card or a camera scene. show: the story people who are there in that step.
   Chapter 1 (April 1963): three talks and two looks in the Ministry, one carry, a flashback film, then Budget Day at Gordon House.
   Chapters 2 to 7 (1965 to 1967, and today): each a film or a card, two or three talks and one look or carry. No busy work (owner rule 14): each step
   shows something real or moves the story on. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const OFFICE = ["dixon", "gayle", "sangster"],
  HOUSE = ["dixon", "sangster"],
  JH = ["patrick", "sangster", "neita"],
  VR = ["maud", "neita"];
export const STEPS = {
  /* 1. Budget week */
  8: w("ministry", "", "film", 9, { film: "ministry", show: OFFICE }),
  9: w("ministry", "", "playing", 10, { film: "ministry", show: OFFICE }),
  10: t("ministry", "Talk to Mr Dixon, the senior clerk.", ["dixon"], 11, { show: OFFICE, journal: "you" }),
  11: l("ministry", "Add up the column on the adding machine.", ["adder"], 12, { show: OFFICE, journal: "money" }),
  12: t("ministry", "Talk to Miss Gayle at her typewriter.", ["gayle"], 13, { show: OFFICE }),
  13: l("ministry", "Watch Miss Gayle type the last page.", ["typing"], 14, { show: OFFICE, journal: "typing" }),
  14: d("ministry", "Carry the Budget speech to the Minister's office.", ["speech"], 15, { show: OFFICE }),
  15: t("ministry", "Talk to Mr Sangster.", ["sangster"], 16, { show: OFFICE, journal: "sangster" }),
  16: t("ministry", "Tell Mr Dixon the speech is delivered.", ["dixon"], 17, { show: OFFICE }),
  17: w("blackriver", "Mr Dixon remembers.", "film", 18, { film: "blackriver", show: [] }),
  18: w("blackriver", "Mr Dixon remembers.", "playing", 20, { film: "blackriver", show: [] }),
  /* Budget Day: Wednesday 10 April 1963 */
  20: t("gordon", "In Gordon House, talk to Mr Dixon.", ["dixon"], 21, { show: HOUSE, journal: "gordon" }),
  21: l("gordon", "Watch the Marshal lay the mace on the Table.", ["mace"], 25, { show: HOUSE, journal: "mace" }),
  /* a walk between the two scenes (owner, 11 December 2026: "from one cinematic to another.. can feel a little jarring"): one copy of the speech
     Miss Gayle typed goes from the officials' box to the Minister's place, where he reads from it in the film */
  25: d("gordon", "Take the speech to Mr Sangster's desk.", ["speech63"], 22, { show: HOUSE }),
  22: w("gordon", "The Minister of Finance stands.", "film", 23, { film: "budget", show: HOUSE }),
  23: w("gordon", "The Minister of Finance stands.", "playing", 24, { film: "budget", show: HOUSE }),
  24: t("gordon", "Talk to Mr Sangster by the Table.", ["sangster"], 30, { show: HOUSE, journal: "budget" }),
  /* 2. Two Captains, 1965: Jamaica House */
  30: w("office", "", "film", 31, { film: "captain", show: JH }),
  31: w("office", "", "playing", 32, { film: "captain", show: JH }),
  32: t("office", "Talk to Miss Patrick, Mr Sangster's secretary.", ["patrick"], 33, { show: JH, journal: "patrick" }),
  33: d("office", "Carry the files in to Mr Sangster's desk.", ["files"], 34, { show: JH }),
  34: t("office", "Talk to Mr Sangster.", ["sangster"], 35, { show: JH }),
  35: l("office", "Look at the papers for the Commonwealth meeting.", ["cecc"], 36, { show: JH, journal: "commonwealth" }),
  36: t("office", "Talk to Mr Neita, the press secretary.", ["neita"], 40, { show: JH, journal: "neita" }),
  /* 3. The Quiet Builder, 1966: a new school, then the party conference */
  40: w("school", "", "film", 41, { film: "school", show: ["dixon", "clarke"] }),
  41: w("school", "", "playing", 42, { film: "school", show: ["dixon", "clarke"] }),
  42: t("school", "Talk to Mr Dixon.", ["dixon"], 43, { show: ["dixon", "clarke"] }),
  43: t("school", "Talk to Mrs Clarke, the head teacher.", ["clarke"], 44, { show: ["dixon", "clarke"] }),
  44: l("school", "Look inside a new classroom.", ["classroom"], 45, { show: ["dixon", "clarke"], journal: "schools" }),
  45: w("hall", "The party chooses a deputy leader.", "film", 46, { film: "deputy", show: ["sangster", "neita"] }),
  46: w("hall", "The party chooses a deputy leader.", "playing", 47, { film: "deputy", show: ["sangster", "neita"] }),
  47: t("hall", "Talk to Mr Neita.", ["neita"], 50, { show: ["sangster", "neita"], journal: "deputy" }),
  /* 4. Day 0, 21 and 22 February 1967: election night, then the evening at Vale Royal */
  50: w("hall", "", "film", 51, { film: "election", show: ["sangster", "neita"] }),
  51: w("hall", "", "playing", 52, { film: "election", show: ["sangster", "neita"] }),
  52: t("hall", "Talk to Mr Sangster.", ["sangster"], 53, { show: ["sangster", "neita"], journal: "election" }),
  53: w("valeroyal", "", "note", 54, { note: "oath", show: VR }),
  54: t("valeroyal", "Talk to Miss Maud, the cook.", ["maud"], 55, { show: VR }),
  55: w("valeroyal", "Mr Sangster comes home.", "film", 56, { film: "home", show: VR }),
  56: w("valeroyal", "Mr Sangster comes home.", "playing", 57, { film: "home", show: VR }),
  57: t("valeroyal", "Talk to Mr Neita.", ["neita"], 60, { show: VR, journal: "valeroyal" }),
  /* 5. Taken Ill, 18 to 20 March 1967: Vale Royal at night, then Montreal */
  60: w("valeroyal", "", "note", 61, { note: "newcastle", show: VR }),
  61: t("valeroyal", "Talk to Miss Maud.", ["maud"], 62, { show: VR }),
  62: l("valeroyal", "Look at his desk.", ["desk"], 63, { show: VR, journal: "illness" }),
  63: t("valeroyal", "Talk to Mr Neita.", ["neita"], 64, { show: VR }),
  64: w("ward", "Montreal.", "film", 65, { film: "neuro", show: [] }),
  65: w("ward", "Montreal.", "playing", 70, { film: "neuro", show: [] }),
  /* 6. The Vote, 5 to 11 April 1967: outside the members' meeting, then Jamaica House */
  70: t("hall", "Talk to Mr Dixon outside the meeting.", ["dixon"], 71, { show: ["dixon"], start: { x: -0.6, z: 9.2, yaw: 0 } }),
  71: l("hall", "Read the count.", ["count"], 72, { show: ["dixon"], start: { x: -0.6, z: 9.2, yaw: 0 }, journal: "vote" }),
  72: w("office", "", "note", 73, { note: "knight", show: ["patrick"], journal: "knight" }),
  73: w("office", "News from Montreal.", "film", 74, { film: "news", show: ["patrick"] }),
  74: w("office", "News from Montreal.", "playing", 75, { film: "news", show: ["patrick"] }),
  75: t("office", "Talk to Miss Patrick.", ["patrick"], 80, { show: ["patrick"] }),
  /* 7. The Long Goodbye, 17 April 1967, then today */
  80: w("church", "", "note", 81, { note: "homecoming", show: ["gayle"] }),
  81: t("church", "Talk to Miss Gayle in the crowd.", ["gayle"], 82, { show: ["gayle"] }),
  82: l("church", "Watch the gun carriage pass.", ["carriage"], 83, { show: ["gayle"] }),
  83: w("church", "The state funeral.", "film", 84, { film: "funeral", show: ["gayle"] }),
  84: w("church", "The state funeral.", "playing", 85, { film: "funeral", show: ["gayle"] }),
  85: w("today", "", "note", 86, { note: "today", show: ["shanice"], caption: "Kingston · today" }),
  86: t("today", "Talk to your granddaughter, Shanice.", ["shanice"], 87, { show: ["shanice"], caption: "Kingston · today" }),
  87: l("today", "Look at the hundred-dollar note.", ["note100"], 88, { show: ["shanice"], caption: "Kingston · today", journal: "note100" }),
  88: t("today", "Talk to Shanice.", ["shanice"], 89, { show: ["shanice"], caption: "Kingston · today" }),
  89: w("today", "The story is told.", "end", null, { end: true, show: ["shanice"], caption: "Kingston · today" }),
};
/* the speech: three typed copies in a buff folder, from Miss Gayle's desk to the Minister's desk in the inner office */
export const TASKS = {
  speech: { place: "ministry", item: "speech", start: [-2.95, 0.667, -2.1, 0.15], from: [-2.6, -1.4], to: [3.4, -3.25], at: [3.55, 0.766, -4.05], ry: 0.1, label: "Pick up the speech", put: "Put it on the Minister's desk" },
  /* Budget Day: a copy of the speech, from the officials' box to the Minister's bench desk (places.js gordon) */
  speech63: { place: "gordon", item: "speech", start: [3.95, 0.772, 5.25, 0.2], from: [3.35, 5.15], to: [-1.7, -1.55], at: [-2.35, 0.759, -1.55], ry: Math.PI / 2, label: "Pick up the speech", put: "Put it on his desk" },
  /* 1965: the files, from Miss Patrick's desk to Mr Sangster's, by his lamp (places.js office) */
  files: { place: "office", item: "files", start: [-3.55, 0.762, 1.75, 0.1], from: [-2.7, 1.6], to: [0.6, -2.4], at: [0.55, 0.766, -3.15], ry: 0.05, label: "Pick up the files", put: "Put them by his lamp" },
};
/* Things the player looks at (owner rule 13: a close-up action, engine/lookshot.js). at: where you stand. view: the close framing the camera
   eases to. act: how long the thing moves (Q.reveal[id](k), k from 0 to 1). say: the story line while it moves. lines: what it means. */
const V = (p, look, fov) => ({ p, look, fov });
export const LOOKS = {
  /* two close-ups with several angles (owner, 11 December 2026: "more interesting, smooth camera work"): each opens on a slow creep and cuts
     on the story lines (engine/lookshot.js cuts) */
  adder: { place: "ministry", at: [-0.2, -0.6], label: "Use the adding machine", title: "The adding machine", sound: "", act: 7.5,
    view: V([-0.5, 1.12, -1.48], [-0.78, 0.95, -1.9], 34),   /* the keys, from the front and a little to the right, as you set the figures */
    cuts: [
      { line: 1, p: [-0.02, 1.08, -1.58], look: [-0.64, 0.92, -1.93], fov: 38, push: 0.06 },   /* the crank, from its own side, as it goes round (back far enough that the handle does not fill the shot, 12 December 2026) */
      { line: 1, after: 1.1, p: [-0.75, 1.07, -1.66], look: [-0.75, 1.0, -1.98], fov: 26, push: 0.06 },   /* the wheels in the window, rolling up to the total */
      { line: 2, p: [0.25, 1.55, -0.85], look: [-0.75, 0.95, -1.95], fov: 40, push: 0.1 },   /* the desk and the ledgers, as the meaning is told */
    ],
    say: ["You key in the figures and pull the crank.", "The wheels turn and click. The total comes up."],
    lines: ["Money in 1963 was pounds, shillings and pence.", "Twelve pence made a shilling. Twenty shillings made a pound.", "Jamaica changed to dollars in 1969."], page: "money" },
  typing: { place: "ministry", at: [-2.6, -1.3], label: "Watch Miss Gayle type", title: "The last page", sound: "", act: 9,
    view: V([-2.6, 1.32, -1.95], [-3.45, 0.95, -2.75], 36),   /* three-quarter from the front: Miss Gayle at the machine, not a close look at her fingers (owner, 12 December 2026) */
    cuts: [
      { line: 1, p: [-3.74, 1.4, -2.98], look: [-3.42, 1.0, -2.3], fov: 26, push: 0.06 },   /* over her shoulder to the page at the roller: the new line comes up */
      { line: 2, p: [-3.02, 1.24, -1.8], look: [-3.45, 1.06, -2.85], fov: 34, push: 0.1 },   /* across the machine to her face, the page in front */
      { line: 4, p: [-2.25, 1.68, -1.55], look: [-3.45, 0.95, -2.5], fov: 40, push: 0.12 },   /* the desk and the office round it */
    ],
    cast: [{ who: "gayle", clip: "SitType" }],   /* Mixamo "Typing" (owner, 12 December 2026): her fingers on the keys from the first shot */
    say: ["Clack, clack, clack. Ding! The carriage slides back.", "The last lines come up on the page."],
    lines: ["Farming and the countryside come first.", "New factories get help, so more is made at home.", "Carbon paper makes the copies as she types."], page: "typing" },
  mace: { place: "gordon", at: [0.6, 5.0], label: "Watch the mace", title: "The mace", view: V([-1.1, 1.8, -1.8], [0.5, 1.12, 0.5], 42), sound: "mace", act: 3.0, cast: [{ who: "marshal" }],   /* view: the shot of the Table after the cut (places.js Q.lookFirst.mace). cast: the Marshal is what the look is about, so engine/lookshot.js keeps him in the shot (it hid him as someone in the way, 17 December 2026) */
    say: ["The Marshal carries the mace to the Table.", "He lays it down. Now the House is sitting."],
    lines: ["The mace is silver, and about as tall as a man.", "It came to Jamaica in 1787.", "While it lies on the Table, the House can do its work."], page: "mace" },
  cecc: { place: "office", at: [1.9, 0.0], label: "Look at the papers", title: "The Commonwealth meeting", view: V([2.35, 1.2, 0.05], [2.95, 0.46, 0.62], 34), sound: "page", act: 2.6,
    say: ["You lift the blue cover.", "The papers for the Commonwealth meeting, here in Kingston."],
    lines: ["In 1965 Commonwealth finance ministers met in Kingston.", "Donald Sangster chaired the meeting.", "Some writers called him Mr Commonwealth."], page: "commonwealth" },
  classroom: { place: "school", at: [-4, -4.3], label: "Look inside", title: "A new classroom", view: V([-4, 1.5, -4.9], [-4, 1.0, -10.5], 46), sound: "door", act: 2.8,
    say: ["The green door swings open.", "New desks in rows. A clean blackboard. New books."],
    lines: ["In the 1960s Jamaica built many new schools.", "More children could go to school near home.", "Mr Dixon counts the desks for the Ministry."], page: "schools",
    stage: [{ who: "dixon", at: [-3.75, -9.0], face: [-5.4, -7.9] }], cast: [{ who: "dixon", clip: "Point", line: 4 }] },   /* he stands in the aisle between the two rows of desks, seen through the door, and points along them on his line */
  desk: { place: "valeroyal", at: [3.6, -2.9], label: "Look at his desk", title: "His desk", view: V([4.25, 1.45, -3.2], [4.55, 0.8, -3.98], 36), sound: "click", act: 2.6,
    say: ["You switch on his lamp.", "The Budget papers for next year, his pen, his glasses."],
    lines: ["He was working on the 1967 to 1968 Budget.", "On Saturday 18 March he fell ill.", "Doctors came. He was very ill indeed."], page: "illness" },
  count: { place: "hall", at: [-3.2, 7.9], label: "Read the count", title: "The count", view: V([-3.2, 1.66, 7.6], [-3.2, 1.66, 6.6], 34), sound: "page", act: 2.4,
    say: ["A slip of paper is pinned up by the door.", "The members have voted twice."],
    lines: ["First count: Tavares 12, Shearer 10, Lightbourne 8.", "Second count: Shearer 16, Tavares 15.", "Hugh Shearer will lead, while Mr Sangster is ill."], page: "vote" },
  carriage: { place: "church", at: [3.6, 4.9], label: "Watch the carriage pass", title: "The gun carriage", view: V([3.0, 1.55, 4.6], [-1.0, 1.1, 0.2], 44), sound: "drum", act: 8.0,
    say: ["A drum beats slowly. The gun carriage comes.", "The coffin lies under Jamaica's flag."],
    lines: ["Men of the Jamaica Regiment wore scarlet tunics.", "About a quarter of a million people came, one paper said."], page: "funeral" },   /* only what is in view as it halts: Gordon House is not (it stays in the journal page and the What happened card) */
  note100: { place: "today", at: [0.6, 0.0], label: "Look at the note", title: "The hundred-dollar note", view: { ...V([-0.08, 0.98, -0.8], [-0.2, 0.643, -1.0], 23), span: 29 }, sound: "page", act: 2.4,
    say: ["Shanice unfolds a hundred-dollar note.", "His face is on it. Sir Donald Sangster."],
    lines: ["His face has been on the $100 note since 1986.", "Montego Bay's airport is named for him too.", "He was Prime Minister for just 48 days."], page: "note100" },
};
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
