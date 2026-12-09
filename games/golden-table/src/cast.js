/* The people of The Golden Table. No body was made for this game but one: every person borrows a finished body from another game of the right period
   (owner, 8 December 2026: "borrow other bodies from the time period ... whatever assets we can re-use"), recoloured here. The river maid (gt_maid) is
   the one new body (tools/golden-table/people). Which body, from which game, and what still differs from the brief: docs/games/golden-table/people.md.
   Everyone is fictional. Today: Mass Clarence, Shanice, Mass Rupert, Miss Pearl, Miss Hyacinth and the people round them. In the tale (told as a tale,
   never as fact): the ox-man, the planter, the divers, the Spaniards, the guard, the river maid.
   hat: the one hat a body shows (HATS lists what it carries); hide: garments left off; tint: garment colours (hex). */
export const HATS = { elderman2025: ["Cap", "Hat"], elderwoman2025: ["Wrap", "Hat"], man2025: ["Cap", "Hat"], sp_docker2: ["Hat"], sp_ben: ["Hat"] };
const WORKBOOT = { Shoes: 0x2a2018, Sole: 0x2a2018 };
export const CAST = {
  clarence: { base: "elderman2025", sex: "m", who: "Mass Clarence", idle: "OldIdle", hat: "Hat", tint: { Hat: 0xcdb372, Shirt: 0x6a7f96, Collar: 0x6a7f96, Breeches: 0x4a4636, ...WORKBOOT } },
  shanice: { base: "rh_cousin", sex: "f", who: "Shanice", idle: "Idle", scale: 1 / 1.26 },
  rupert: { base: "aj_clarke04", sex: "m", who: "Mass Rupert", idle: "IdleM", tint: { Shirt: 0x8a7a5a, Collar: 0x8a7a5a, ...WORKBOOT } },
  pearl: { base: "elderwoman2025", sex: "f", who: "Miss Pearl", idle: "Idle", hat: "Wrap", hide: ["Hair"], tint: { Wrap: 0x8a3a3a, Shirt: 0xe8d8b0, Collar: 0xe8d8b0 } },
  oxman: { base: "sp_cato", sex: "m", who: "The ox-man", idle: "IdleM" },
  hyacinth: { base: "wr_iris79", sex: "f", who: "Miss Hyacinth", idle: "OldIdle", tint: { Shirt: 0xb8a0b8, Collar: 0xb8a0b8, Skirt: 0x4a4a5a } },
};
export const CROWD = {
  aj_dee04: { sex: "f", idle: "Idle" },   /* the woman washing at the rock */
  man2025: { sex: "m", idle: "IdleM", hat: "Hat", tint: { Hat: 0xcdb372, Shirt: 0x7a8a5a, ...WORKBOOT } },   /* the farmhand */
  aj_guest94c: { sex: "m", idle: "IdleM" },   /* a man reading in the library */
  girl_small: { sex: "f", idle: "Idle", scale: 0.66 },   /* a small girl in the library with her grandmother's book */
  /* the tale */
  sp_briggs: { sex: "m", idle: "IdleM" },   /* the planter */
  sp_docker: { sex: "m", idle: "IdleM" },   /* the divers, waiting on the bank */
  sp_docker2: { sex: "m", idle: "IdleM", hat: false },
  sp_ben: { sex: "m", idle: "IdleM", hat: false },
  xa_mendez: { sex: "m", idle: "IdleM" },   /* the Spaniards at the blue hole */
  xa_sailor: { sex: "m", idle: "IdleM" },   /* the guard, whose ghost keeps watch */
  xa_sailor_c: { sex: "m", idle: "IdleM" },
  xa_sailor2: { sex: "m", idle: "IdleM" },
  gt_maid: { sex: "f", idle: "Idle" },   /* the river maid, far off, combing her hair at noon */
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
