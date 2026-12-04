/* The story table (engine/story.js). t: talk. d: carry something and put it down (TASKS). l: look at or do something that changes where
   you can see it (LOOKS). w: a card, a camera scene or the quiz. show: the story people who are there in that step.
   Tasks are only these four kinds, as in every other game. A listen-and-answer sound game (engine/soundgame.js) is part of a look: LOOKS.<id>.game. */
const row = (place, goal, needs, next, extra = {}) => ({ place, goal, needs, next, ...extra });
const t = (place, goal, ids, next, extra) => row(place, goal, { talk: ids }, next, extra);
const d = (place, goal, ids, next, extra) => row(place, goal, { do: ids.map((id) => ({ id, carry: id })) }, next, extra);
const l = (place, goal, ids, next, extra) => row(place, goal, { do: ids }, next, extra);
const w = (place, goal, card, next, extra = {}) => ({ place, goal, wait: true, card, next, ...extra });
const LANE = ["aubrey", "lloyd", "vi"];
export const STEPS = {
  /* 1. The lane (about 1950) */
  8: w("lane", "", "film", 9, { film: "lane", show: LANE }),
  9: w("lane", "", "playing", 10, { film: "lane", show: LANE }),
  10: t("lane", "Talk to your uncle Aubrey at his bench.", ["aubrey"], 11, { show: LANE, journal: "you" }),
  11: l("lane", "Look at the amplifier on the bench.", ["ampcheck"], 12, { show: LANE, journal: "amp" }),
  12: t("lane", "Talk to your cousin Lloyd.", ["lloyd"], 13, { show: LANE, journal: "soundsystem" }),
  13: d("lane", "Carry the amplifier to the speaker box.", ["amp"], 14, { show: LANE }),
  14: t("lane", "Talk to Miss Vi by the box.", ["vi"], 15, { show: LANE }),
  15: l("lane", "Look at the name on the box.", ["board"], 16, { show: LANE, journal: "lane" }),
  16: w("lane", "The box is switched on.", "film", 17, { film: "dance", show: LANE }),
  17: w("lane", "The box is switched on.", "playing", 18, { film: "dance", show: LANE }),
  18: w("lane", "The story so far.", "end", null, { end: true, show: LANE }),
};
export const TASKS = {
  amp: { place: "lane", item: "amp", start: [-6.4, 0.93, -4.1, 0.2], from: [-5.6, -3.0], to: [5.6, 2.0], at: [5.6, 0.86, 0.2], label: "Pick up the amplifier", put: "Put the amplifier on the box" },
};
const V = (p, look, fov) => ({ p, look, fov });
export const LOOKS = {
  ampcheck: {
    place: "lane", at: [-5.7, -3.3], label: "Look at the amplifier", title: "Uncle Aubrey's amplifier", view: V([-5.4, 1.45, -2.9], [-6.4, 1.0, -4.1], 38), sound: "valve",
    say: ["The valves glow. A low hum starts."],
    lines: ["An amplifier makes a small sound big.", "Aubrey wants three sounds from it: low, middle and high.", "Listen. Then tell him which one he played."],
    game: "amp", page: "amp",
  },
  board: {
    place: "lane", at: [6.6, 3.0], label: "Look at the name", title: "Glorious Top Hi-Fi", view: V([6.6, 1.5, 3.4], [6.6, 1.0, 0.4], 42), sound: "tap",
    say: ["Aubrey painted it himself."],
    lines: ["The name is made up, like the lane.", "Real lanes and yards had sounds like this one, on a small scale."],
    page: "lane",
  },
};
for (const r of Object.values(STEPS)) for (const n of r.needs?.do || []) if (n.carry) n.carry = TASKS[n.id].item;
export const ITEMS = [...new Set(Object.values(TASKS).map((t) => t.item))];
export const TASK_IDS = Object.keys(TASKS);
