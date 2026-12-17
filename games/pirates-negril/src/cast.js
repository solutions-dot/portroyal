/* The people of 1720. OWN BODIES (tools/pirates-negril/people, `pn_`): every named person, built for 1720 as far as the builder allows (the coats are the 1690 cut, a stand-in). STAND-INS, still to build: the 1690 coat cut stands in for 1720, and the judge wears a scarlet coat and white hair for his robe and wig.
   Real: Captain Thomas Dillon, John Rackam, George Fetherston, Anne Bonny, John Eaton, Captain Jonathan Barnet, Dorothy Thomas, William Norris (the court's
   Register) and Mary Read. Fictional: Uncle Abel the shipwright, Hosea the mate, Tam (you) and everyone in the background. */
export const CAST = {
  uncle: { base: "pn_uncle", sex: "m", who: "Uncle Abel", idle: "IdleM" },
  dillon: { base: "pn_dillon", sex: "m", who: "Captain Dillon", idle: "IdleM" },
  hosea: { base: "pn_hosea", sex: "m", who: "Hosea", idle: "IdleM" },
  fetherston: { base: "pn_fetherston", sex: "m", who: "Mr Fetherston", idle: "IdleM" },
  rackam: { base: "pn_rackam", sex: "m", who: "Captain Rackam", idle: "IdleM" },
  bonny: { base: "pn_bonny", sex: "f", who: "Anne Bonny" },
  eaton: { base: "pn_eaton", sex: "m", who: "John Eaton", idle: "IdleM" },
  barnet: { base: "pn_barnet", sex: "m", who: "Captain Barnet", idle: "IdleM" },
  clerk: { base: "pn_norris", sex: "m", who: "Mr Norris", idle: "IdleM" },
  dorothy: { base: "pn_dorothy", sex: "f", who: "Dorothy Thomas" },
};
export const CROWD = {
  pn_judge: { sex: "m", idle: "IdleM" },
  pn_seaman1: { sex: "m", idle: "IdleM" },
  pn_seaman2: { sex: "m", idle: "IdleM" },
  pn_seaman3: { sex: "m", idle: "IdleM" },
  pn_seaman4: { sex: "m", idle: "IdleM" },
  pn_docker: { sex: "m", idle: "IdleM" },
  pn_merchant1: { sex: "m", idle: "IdleM" },
  pn_merchant2: { sex: "m", idle: "IdleM" },
  pn_merchant3: { sex: "m", idle: "IdleM" },
  pn_crew1: { sex: "m", idle: "IdleM" },
  pn_crew2: { sex: "m", idle: "IdleM" },
  pn_read: { sex: "f" },
  /* the two women at the bar in court, in women's dress (the 1721 record: men's clothes only in a chase or attack, "at other Times ... Women's Cloaths") */
  pn_bonny_court: { sex: "f" },
  pn_read_court: { sex: "f" },
  pn_rackam: { sex: "m", idle: "IdleM" },   /* the copies that stand on their own sloops' decks (places.js aboard) */
  pn_barnet: { sex: "m", idle: "IdleM" },
};
export const BASES = [...new Set([...Object.values(CAST).map((x) => x.base), ...Object.keys(CROWD)])];
