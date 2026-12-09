/* The people of Star Ariel, 1949. No body was made for this game: every person borrows a finished body from Kendal 1957 (a Kingston of the same
   decade: the bodies are plain mid-century clothes), recoloured here (owner, 8 December 2026: "borrow other bodies from the time period ... whatever
   assets we can re-use"). Which body, and what still differs from the brief: docs/games/star-ariel/people.md.
   Everyone in the game is fictional: Daphne (you, ten, in 1949 and again in the last chapter, grown old), Mum, Dad, Aunt Cora (never seen), Mr Sinclair,
   Mr Lawson and Tanya (today). Real people are never shown: the airline's crew and passengers are named nowhere, and the aircraft's captain, whom the
   record names, has no face and no words (docs/games/star-ariel.md, "People").
   hat: the one hat a body shows (HATS lists what it carries); hide: garments left off; tint: garment colours (hex). */
export const HATS = { man_work: ["Hat", "Cap"], man_suit: ["Hat", "TopHat", "Cap"], man_shirt: ["Hat", "Cap"], man_elder: ["Cap", "Hat"], woman57: ["Hat", "Cap"], woman_elder: ["Hat", "Wrap"], elderman2025: ["Cap", "Hat"] };
const KID = { girl_small: 0.66 };
const person = (base, sex, who, idle, tint, o = {}) => ({ base, sex, who, idle, tint, ...(KID[base] ? { scale: KID[base] } : {}), ...o });
const SHOES = 0x15110e;
export const CAST = {
  mum: person("woman57", "f", "Mum", "Idle", { Shirt: 0xf2eee0, Skirt: 0x3a6a8a, Belt: 0x2a3a50, Hat: 0xe8dcc0, Shoes: 0x2a2018 }, { hat: "Hat" }),
  dad: person("man_shirt", "m", "Dad", "IdleM", { Shirt: 0xe6e0cc, Breeches: 0x4a4a3a, Waistcoat: 0x4a3a2a, Hat: 0xcdb372, Shoes: 0x2a2018 }, { hat: "Hat", hide: ["Tie"] }),
  sinclair: person("man_suit", "m", "Mr Sinclair", "IdleM", { Shirt: 0xf4f0e6, Jacket: 0x3a4250, Waistcoat: 0x3a4250, Breeches: 0x3a4250, Tie: 0x7a2a2a, Hat: 0xd8d0b8, Shoes: SHOES }, { hat: "Hat" }),
  lawson: person("man_shirt", "m", "Mr Lawson", "IdleM", { Shirt: 0xf4f0e4, Breeches: 0x3a3a40, Waistcoat: 0x5a4a3a, Tie: 0x2a3a5a, Shoes: SHOES }, { hat: false }),
  /* Tanya is a girl of today: Golden Table's modern teenage body (Rose Hall, 2018), not a 1950s dress. She is built larger than the child bodies, so she is scaled down as Shanice is there. */
  tanya: { base: "rh_cousin", sex: "f", who: "Tanya", idle: "Idle", scale: 1 / 1.26 },
};
export const CROWD = {
  man_work: { sex: "m", idle: "IdleM", hat: "Cap", tint: { Shirt: 0xc8c0a4, Breeches: 0x4a4636, Cap: 0x3a4a6a, Shoes: 0x2a2018 }, hide: ["Waistcoat"] },   /* the porters and ground men */
  man_elder: { sex: "m", idle: "OldIdle", hat: "Hat", tint: { Shirt: 0xe8e4d4, Waistcoat: 0x2a3550, Breeches: 0x2a3550, Hat: 0x5a5248, Shoes: 0x1c1816 } },   /* an old man at the fence; a fisher at the sea wall */
  girl_small: { sex: "f", idle: "Idle", scale: 0.66, tint: { Shirt: 0xe9a0b8, Skirt: 0xe9a0b8, Shoes: 0xf0ece0 } },   /* a small girl at the fence */
  /* the sea wall is today (chapter 6), so the people there wear today's clothes: bodies from Melissa and Golden Table, as Tanya does */
  elderman2025: { sex: "m", idle: "OldIdle", hat: "Hat", tint: { Hat: 0xcdb372, Shirt: 0xc8d0d8, Collar: 0xc8d0d8, Breeches: 0x5a5040, Shoes: 0x2a2018, Sole: 0x2a2018 } },   /* the man fishing off the wall */
  rh_cousin: { sex: "f", idle: "Idle", scale: 1 / 1.26, tint: { Shirt: 0xc8d8e8, Skirt: 0x5a3a52 } },   /* a teenager on the bench */
  student2020: { sex: "m", idle: "IdleM", scale: 0.88, hat: false, tint: { Shirt: 0x2f6a8a, Breeches: 0x2a3a5a } },   /* a boy on the bench */
  woman_elder: { sex: "f", idle: "OldIdle", hat: "Wrap", tint: { Wrap: 0x7a2a3a, Shirt: 0xf2eee6, Skirt: 0x2a3a5a, Belt: 0x5a3a7a, Shoes: 0x1c1816 } },
  woman57: { sex: "f", idle: "Idle", hat: false, tint: { Shirt: 0xe8d0dc, Skirt: 0x5a3a52, Belt: 0x3a2434, Shoes: 0x2a2018 } },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
