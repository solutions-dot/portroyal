/* The people of 1760. These are STAND-IN bodies: the bodies made for Morant Bay (1865) are reused until bodies are built for 1760
   (docs/games/tacky/looks.md, every row marked X). The clothes are therefore wrong for the year and the game's doc says so.
   Real people: Tacky (a few imagined words, said so in his journal page; his face and body are stand-ins, no picture of him is known).
   Everyone else who speaks is fictional and the journal says so. Never use mb_bogle here: that body is a real man's face. */
export const CAST = {
  mother: { base: "mb_mother", sex: "f", who: "Mama" },
  yaa: { base: "mb_gran", sex: "f", who: "Yaa", idle: "OldIdle" },
  kofi: { base: "mb_father", sex: "m", who: "Kofi", idle: "IdleM" },
  kwabena: { base: "mb_brother", sex: "m", who: "Kwabena", idle: "Idle", scale: 1 / 1.2 },   /* a boy of ten: the body is built big so every clip fits (the recipe's upscale), and shrunk back here */
  tacky: { base: "mb_man2", sex: "m", who: "Tacky", idle: "IdleM" },   /* real; stand-in face and body */
  overseer: { base: "mb_vestryman", sex: "m", who: "The overseer", idle: "IdleM" },
  clerk: { base: "mb_townman", sex: "m", who: "The clerk", idle: "IdleM" },
};
/* background people: one body per kind of person */
export const CROWD = {
  mb_man: { sex: "m", idle: "IdleM" },
  mb_woman: { sex: "f" },
  mb_man2: { sex: "m", idle: "IdleM" },
  mb_woman2: { sex: "f" },
  mb_oldman: { sex: "m", idle: "OldIdle" },
  mb_townman: { sex: "m", idle: "IdleM" },
  mb_soldier: { sex: "m", idle: "IdleM", held: "musket" },
  mb_constable: { sex: "m", idle: "IdleM" },
  mb_vestryman: { sex: "m", idle: "IdleM" },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
