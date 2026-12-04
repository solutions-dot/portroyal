/* The people of the lane. STAND-IN BODIES (listed in docs/games/soundsystem.md): the 1948 Windrush bodies are borrowed for the first build,
   Aubrey (Samuel), Lloyd (Lionel) and Miss Vi (Celia). Own bodies for 1950 are still to be built (tools/soundsystem/people).
   Real, shown, no portrait source: Mr Dodd, Mr Reid and Mr Khouri (all dead; their faces are stand-ins). Stanley Motta and Count Machuki are NOT shown (no sourced death date, owner, 4 December 2026); the deejay is fictional and unnamed. */
export const CAST = {
  aubrey: { base: "ss_aubrey", sex: "m", who: "Uncle Aubrey", idle: "IdleM" },
  lloyd: { base: "ss_lloyd", sex: "m", who: "Cousin Lloyd", idle: "IdleM" },
  vi: { base: "ss_vi", sex: "f", who: "Miss Vi" },
  dodd: { base: "ss_dodd", sex: "m", who: "Mr Dodd", idle: "IdleM" },
  reid: { base: "ss_reid", sex: "m", who: "Mr Reid", idle: "IdleM" },
  deejay: { base: "ss_deejay", sex: "m", who: "The deejay", idle: "IdleM" },
  shop: { base: "ss_shop", sex: "f", who: "The shopkeeper" },
  tubby: { base: "ss_tubby", sex: "m", who: "Mr Tubby", idle: "IdleM" },
  keeper: { base: "ss_keeper", sex: "m", who: "The hall keeper", idle: "IdleM" },
  zara: { base: "ss_zara", sex: "f", who: "Zara" },
  worker: { base: "ss_worker", sex: "f", who: "The plant worker" },
  khouri: { base: "ss_khouri", sex: "m", who: "Mr Khouri", idle: "IdleM" },
};
export const CROWD = {
  wr_kman48: { sex: "m", idle: "IdleM" },
  wr_kwoman48: { sex: "f" },
  wr_kelder48: { sex: "f" },
  wr_kboy48: { sex: "m", scale: 0.8 },
  wr_kgirl48: { sex: "f", scale: 0.8 },
  wr_tman48b: { sex: "m", idle: "IdleM" },
  wr_lman48: { sex: "m", idle: "IdleM" },
  wr_lwoman48: { sex: "f" },
  wr_twoman48: { sex: "f" },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
