/* The people of 1963. Each body has its own recipe (tools/sangster/people), built by tools/garvey/era.py.
   Real: Donald Sangster (the 1967 likeness, docs/games/sangster.md "Sangster's likeness"; imagined everyday words, flagged on his journal page).
   Fictional: Mr Dixon the senior clerk, Miss Gayle the typist, the clerks, and Everton Reid, the young clerk you play.
   Unnamed, with no words: the Marshal (his 1960s dress was not found: a dark suit is a stand-in) and the Members of the House.
   Black River, 1933: townspeople as general pictures, and Donald Sangster at 21, seen only far off and from behind.
   1965 to 1967 and today: bodies borrowed from other games (owner, 10 December 2026: "if you can re-use other bodies, please do"), each a stand-in:
   Mr Neita (Kendal's suited man, no hat; no photograph of him used), Miss Patrick (Sound System's Vi), Mrs Clarke (Sound System's Zara), Miss Maud
   (Sound System's shopkeeper, in her apron), Joyce (Sound System's worker), Shanice (Hurricane Melissa's girl), the nurse (Kendal's woman in white with
   a nurse's cap), the schoolchildren and mourners (The Emperor's Arrival, 1966), and the men in scarlet tunics at the funeral (the 1966 uniform
   from The Emperor's Arrival, a stand-in for the Jamaica Regiment's bearers). */
export const CAST = {
  sangster: { base: "sangster1967", sex: "m", who: "Mr Sangster", idle: "IdleM" },
  dixon: { base: "sg_dixon63", sex: "m", who: "Mr Dixon", idle: "IdleM" },
  gayle: { base: "sg_gayle63", sex: "f", who: "Miss Gayle", idle: "Idle" },
  patrick: { base: "ss_vi", sex: "f", who: "Miss Patrick", idle: "Idle" },
  neita: { base: "man_suit", sex: "m", who: "Mr Neita", idle: "IdleM", hat: false },
  clarke: { base: "ss_zara", sex: "f", who: "Mrs Clarke", idle: "Idle" },
  maud: { base: "ss_shop", sex: "f", who: "Miss Maud", idle: "Idle" },
  shanice: { base: "girl", sex: "f", who: "Shanice", idle: "Idle", scale: 0.92 },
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
  sangster1967: { sex: "m", idle: "IdleM" },   /* only as the still man in the bed at Montreal (places2.js ward) */
  girl: { sex: "f", idle: "Idle", scale: 0.86 },   /* a schoolgirl of 1966 (Shanice's borrowed body, smaller) */
  ss_worker: { sex: "f", idle: "Idle" },
  ss_tubby: { sex: "m", idle: "IdleM" },
  woman57: { sex: "f", idle: "Idle", hat: "Cap", tint: { Shirt: "#eeeeea", Skirt: "#eeeeea", Cap: "#ffffff", Belt: "#e8e8e4" } },   /* the nurse at the Neuro: white dress and cap (its 1966 to 1967 report) */
  woman_elder: { sex: "f", idle: "Idle", hat: "Hat" },
  sel_boy66: { sex: "m", idle: "Idle", scale: 0.86 },
  sel_girl66: { sex: "f", idle: "Idle", scale: 0.86 },
  sel_police66: { sex: "m", idle: "IdleM" },
  sel_crowdman66: { sex: "m", idle: "IdleM" },
  sel_crowdman66_b: { sex: "m", idle: "IdleM" },
  sel_crowdman66_c: { sex: "m", idle: "IdleM" },
  sel_crowdman66_d: { sex: "m", idle: "IdleM" },
  sel_crowdwoman66: { sex: "f", idle: "Idle" },
  sel_crowdwoman66_b: { sex: "f", idle: "Idle" },
  sel_crowdwoman66_c: { sex: "f", idle: "Idle" },
  sel_crowdwoman66_d: { sex: "f", idle: "Idle" },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
