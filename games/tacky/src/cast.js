/* The people of 1760 (4 December 2026): bodies made for the year, tk_* (recipes in tools/tacky/people): undyed osnaburg shirts, knee-length drawers, headwraps, bare feet for the
   enslaved; coats and cocked hats for planters (after the 1773 Jamaica bodies, the nearest dress the game has sourced). The Morant Bay bodies (1865) stay only for the 2026 park.
   Real people: Tacky (a few imagined words, said so in his journal page; his face and body are stand-ins, no picture of him is known).
   Everyone else who speaks is fictional and the journal says so. Never use mb_bogle here: that body is a real man's face. */
export const CAST = {
  mother: { base: "tk_mother", sex: "f", who: "Mama" },
  yaa: { base: "tk_gran", sex: "f", who: "Yaa", idle: "OldIdle" },
  kofi: { base: "tk_father", sex: "m", who: "Kofi", idle: "IdleM" },
  kwabena: { base: "tk_brother", sex: "m", who: "Kwabena", idle: "Idle", scale: 1 / 1.2 },   /* a boy of ten: the body is built big so every clip fits (the recipe's upscale), and shrunk back here */
  tacky: { base: "tk_tacky", sex: "m", who: "Tacky", idle: "IdleM" },   /* real; stand-in face and body */
  overseer: { base: "tk_overseer", sex: "m", who: "The overseer", idle: "IdleM" },
  clerk: { base: "tk_clerk", sex: "m", who: "The clerk", idle: "IdleM" },
};
/* background people: one body per kind of person */
export const CROWD = {
  tk_man: { sex: "m", idle: "IdleM" },
  tk_woman: { sex: "f" },
  tk_man2: { sex: "m", idle: "IdleM" },
  tk_woman2: { sex: "f" },
  tk_man3: { sex: "m", idle: "IdleM" },
  tk_woman3: { sex: "f" },
  tk_oldman: { sex: "m", idle: "OldIdle" },
  tk_militia: { sex: "m", idle: "IdleM", held: "musket" },
  tk_redcoat: { sex: "m", idle: "IdleM", held: "musket" },
  /* Port Maria in 2026: the same people as the park visitors, until bodies in modern clothes are made (docs/games/tacky/looks.md) */
  mb_man: { sex: "m", idle: "IdleM" },
  mb_woman: { sex: "f" },
  mb_woman2: { sex: "f" },
  mb_oldman: { sex: "m", idle: "OldIdle" },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
