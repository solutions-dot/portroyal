/* The people of 1694 (9 December 2026). First build: every body is a stand-in made for Tacky's War (tk_*, 1760 dress: undyed osnaburg shirts, drawers and headwraps for the
   enslaved, coats and cocked hats for the planters and officers). They are the nearest dress the repo has; no picture of Clarendon in 1694 is known (docs/games/kemps-hill/looks.md).
   Real people who appear: Mr Hubbard (only the surname is known), Colonel Sutton, Major Richard Lloyd. Their words are imagined, and the journal says so.
   Fictional: Kwasi (you), Ama, Jack, Mother Yaa, the watchman and the French sailor. Du Casse is never given a body here: he is only named. */
export const CAST = {
  ama: { base: "tk_mother", sex: "f", who: "Ama" },
  yaa: { base: "tk_gran", sex: "f", who: "Mother Yaa", idle: "OldIdle" },
  jack: { base: "tk_father", sex: "m", who: "Jack", idle: "IdleM" },
  watchman: { base: "tk_oldman", sex: "m", who: "The watchman", idle: "OldIdle" },
  hubbard: { base: "tk_clerk", sex: "m", who: "Mr Hubbard", idle: "IdleM" },
  lloyd: { base: "tk_overseer", sex: "m", who: "Major Lloyd", idle: "IdleM" },
  sutton: { base: "tk_militia", sex: "m", who: "Colonel Sutton", idle: "RifleIdle" },   /* he carries a musket: the rifle idle (engine/anim.js MUSKET_OK) */
  /* the French sailor (the captive of chapter 4) is dressed apart from the men of the yard, who wear the same body in undyed osnaburg: a faded blue shirt
     and breeches of tarred canvas, the general look of a common seaman of the 1690s. No picture of what French seamen wore in 1694 has been read: a stand-in,
     listed in docs/games/kemps-hill.md (rule 15 full check, 9 December 2026: at a glance he could not be told from Kwasi's own people) */
  sailor: { base: "tk_man3", sex: "m", who: "The French sailor", idle: "IdleM", tint: { Shirt: 0x8c9cab, Breeches: 0x4a4a46 }, skin: [2.15, 1.98, 1.85] }   /* a Frenchman of Normandy or Brittany: fair, weathered skin (owner, 9 December 2026: "his complexion needs to change") */,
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
  tk_clerk: { sex: "m", idle: "IdleM" },
  tk_militia: { sex: "m", idle: "IdleM", held: "musket" },
  /* the French soldier (tools/kemps-hill/people/kh_french.json, built from the militia body): a greyish-white coat, blue breeches and a dark hat, so the French are not mistaken for the
     English militia in brown. The corps' coat is greyish white with blue lining in the source read (Wikipedia, Compagnies franches de la marine, from Chartrand) but that is for the 1750s: what the
     troops and flibustiers at Carlisle Bay wore in 1694 is not read. A stand-in, listed in docs/games/kemps-hill.md. */
  kh_french: { sex: "m", idle: "IdleM", held: "musket" },
  tk_overseer: { sex: "m", idle: "IdleM" },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
