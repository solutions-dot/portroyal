/* engine/rule4.js: the clips rule 4 (CLAUDE.md) keeps out of sight. One list for the dev checks (engine/checks.js re-exports it) and for runtime code
   such as the gesture chooser (engine/gesture.js), which must never pick one of these for an ordinary line. `fight` clips may play in the background (further
   than `near` metres in the checks); the rest never in view. Each game's own doc may allow or forbid more (Tivoli, Morant Bay, the Mature 13+ games). */
export const BANNED = {
  fall: ['Defeated', 'StumbleBack', 'JogStumble', 'Stagger', 'InjuredStumble1', 'InjuredStumble2'],
  doubled: ['HurtHoldIdle'],
  fight: ['Punch', 'Block', 'Sword1', 'Sword2', 'SlashIn', 'SlashOut'],
  always: [/^Box/],   /* boxing: BoxIdle, BoxIdle2, BoxTurn */
};
/* true for any clip rule 4 bans as a gesture: falls, doubled over, fights, boxing */
export const isBanned = (clip) => !!clip && (BANNED.always.some((re) => re.test(clip)) || BANNED.fall.includes(clip) || BANNED.doubled.includes(clip) || BANNED.fight.includes(clip));
