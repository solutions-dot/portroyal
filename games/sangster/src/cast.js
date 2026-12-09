/* The people of 1963. Each body has its own recipe (tools/sangster/people), built by tools/garvey/era.py.
   Real: Donald Sangster (the 1967 likeness, docs/games/sangster.md "Sangster's likeness"; imagined everyday words, flagged on his journal page).
   Fictional: Mr Dixon the senior clerk, Miss Gayle the typist, the clerks, and Everton Reid, the young clerk you play.
   Unnamed, with no words: the Marshal (his 1960s dress was not found: a dark suit is a stand-in) and the Members of the House.
   Black River, 1933: townspeople as general pictures, and Donald Sangster at 21, seen only far off and from behind. */
export const CAST = {
  sangster: { base: "sangster1967", sex: "m", who: "Mr Sangster", idle: "IdleM" },
  dixon: { base: "sg_dixon63", sex: "m", who: "Mr Dixon", idle: "IdleM" },
  gayle: { base: "sg_gayle63", sex: "f", who: "Miss Gayle", idle: "Idle" },
};
export const CROWD = {
  sg_clerk63: { sex: "m", idle: "IdleM" },
  sg_mp63a: { sex: "m", idle: "IdleM" },
  sg_mp63b: { sex: "m", idle: "IdleM" },
  sg_mp63c: { sex: "m", idle: "IdleM" },
  sg_marshal63: { sex: "m", idle: "IdleM" },
  br_man33a: { sex: "m", idle: "IdleM" },
  br_man33b: { sex: "m", idle: "IdleM" },
  br_woman33: { sex: "f" },
  sangster1933: { sex: "m", idle: "IdleM" },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
