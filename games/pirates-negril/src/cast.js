/* The people of 1720. OWN BODIES (tools/pirates-negril/people, `pn_`): Anne Bonny and Mary Read in men's jackets, long trousers and head handkerchiefs (Dorothy Thomas, 1721
   record), Captain Rackam, and two of his crew. STAND-INS, still to build: everyone else wears the men of 1799 (tools/shark-papers/people) and Dorothy Thomas the
   woman of 1773 (Hutchinson's hx_juba).
   Real: Captain Thomas Dillon, John Rackam, George Fetherston, Anne Bonny, John Eaton, Captain Jonathan Barnet, Dorothy Thomas, William Norris (the court's
   Register) and Mary Read. Fictional: Uncle Abel the shipwright, Hosea the mate, Tam (you) and everyone in the background. */
export const CAST = {
  uncle: { base: "sp_docker", sex: "m", who: "Uncle Abel", idle: "IdleM" },
  dillon: { base: "sp_merchant", sex: "m", who: "Captain Dillon", idle: "IdleM" },
  hosea: { base: "sp_ben", sex: "m", who: "Hosea", idle: "IdleM" },
  fetherston: { base: "sp_seaman2", sex: "m", who: "Mr Fetherston", idle: "IdleM" },
  rackam: { base: "pn_rackam", sex: "m", who: "Captain Rackam", idle: "IdleM" },
  bonny: { base: "pn_bonny", sex: "f", who: "Anne Bonny" },
  eaton: { base: "sp_seaman4", sex: "m", who: "John Eaton", idle: "IdleM" },
  barnet: { base: "sp_briggs", sex: "m", who: "Captain Barnet", idle: "IdleM" },
  clerk: { base: "sp_clerk", sex: "m", who: "Mr Norris", idle: "IdleM" },
  dorothy: { base: "hx_juba", sex: "f", who: "Dorothy Thomas" },
};
export const CROWD = {
  sp_judge: { sex: "m", idle: "IdleM" },
  sp_seaman: { sex: "m", idle: "IdleM" },
  sp_seaman2: { sex: "m", idle: "IdleM" },
  sp_seaman3: { sex: "m", idle: "IdleM" },
  sp_seaman4: { sex: "m", idle: "IdleM" },
  sp_docker: { sex: "m", idle: "IdleM" },
  sp_docker2: { sex: "m", idle: "IdleM" },
  sp_merchant: { sex: "m", idle: "IdleM" },
  sp_merchant2: { sex: "m", idle: "IdleM" },
  sp_briggs: { sex: "m", idle: "IdleM" },
  pn_read: { sex: "f" },
  pn_crew1: { sex: "m", idle: "IdleM" },
  pn_crew2: { sex: "m", idle: "IdleM" },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
