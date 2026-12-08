/* The story table (engine/story.js). t: talk. d: carry something and put it down (TASKS). l: look at or do something that changes where
   you can see it (LOOKS). w: a card or a camera scene. show: the story people who are there in that step.
   Chapter 1 (April 1963): three talks and two looks in the Ministry, one carry, a flashback film, then Budget Day at Gordon House. No busy work
   (owner rule 14): each step shows something real or moves the story on. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const OFFICE = ["dixon", "gayle", "sangster"],
  HOUSE = ["dixon", "sangster"];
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
  21: l("gordon", "Watch the Marshal lay the mace on the Table.", ["mace"], 22, { show: HOUSE, journal: "mace" }),
  22: w("gordon", "The Minister of Finance stands.", "film", 23, { film: "budget", show: HOUSE }),
  23: w("gordon", "The Minister of Finance stands.", "playing", 24, { film: "budget", show: HOUSE }),
  24: t("gordon", "Talk to Mr Sangster by the Table.", ["sangster"], 25, { show: HOUSE, journal: "budget" }),
  25: w("gordon", "The chapter is told.", "end", null, { end: true, show: HOUSE }),
};
/* the speech: three typed copies in a buff folder, from Miss Gayle's desk to the Minister's desk in the inner office */
export const TASKS = {
  speech: { place: "ministry", item: "speech", start: [-2.95, 0.762, -2.1, 0.15], from: [-2.6, -1.4], to: [3.4, -3.25], at: [3.55, 0.766, -4.05], ry: 0.1, label: "Pick up the speech", put: "Put it on the Minister's desk" },
};
/* Things the player looks at (owner rule 13: a close-up action, engine/lookshot.js). at: where you stand. view: the close framing the camera
   eases to. act: how long the thing moves (Q.reveal[id](k), k from 0 to 1). say: the story line while it moves. lines: what it means. */
const V = (p, look, fov) => ({ p, look, fov });
export const LOOKS = {
  adder: { place: "ministry", at: [-0.2, -0.6], label: "Use the adding machine", title: "The adding machine", view: V([-0.35, 1.32, -1.0], [-0.75, 0.88, -1.95], 36), sound: "crank", act: 3.2,
    say: ["You key in the figures and pull the crank.", "The wheels turn and click. The total comes up."],
    lines: ["Money in 1963 was pounds, shillings and pence.", "Twelve pence made a shilling. Twenty shillings made a pound.", "Jamaica changed to dollars in 1969."], page: "money" },
  typing: { place: "ministry", at: [-2.6, -1.3], label: "Watch Miss Gayle type", title: "The last page", view: V([-3.05, 1.42, -3.62], [-3.45, 0.9, -2.42], 38), sound: "type", act: 3.6,
    say: ["Clack, clack, clack. Ding! The carriage slides back.", "The last lines come up on the page."],
    lines: ["Farming and the countryside come first.", "New factories get help, so more is made at home.", "Carbon paper makes the copies as she types."], page: "typing" },
  mace: { place: "gordon", at: [0.6, 5.0], label: "Watch the mace", title: "The mace", view: V([-1.1, 1.8, -1.8], [0.5, 1.12, 0.5], 42), sound: "mace", act: 3.0,   /* the shot of the Table after the cut (places.js Q.lookFirst.mace) */
    say: ["The Marshal carries the mace to the Table.", "He lays it down. Now the House is sitting."],
    lines: ["The mace is silver, and about as tall as a man.", "It came to Jamaica in 1787.", "While it lies on the Table, the House can do its work."], page: "mace" },
};
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
