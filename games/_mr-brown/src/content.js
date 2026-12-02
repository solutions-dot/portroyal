/* Chapter 1, "The Word at the Gate": the people, what they say, and the story steps (engine/story.js).
   Standard English, short lines, one idea each (owner, 2 December 2026; docs/games/mr-brown/script.md). Everyone here is fictional.
   The coffin and the crows are only what people say: nothing in this chapter shows or confirms them. */

/* the people in this chapter: base is the packed body (reused from Selassie 1966 and Air Jamaica 1969, see docs/games/mr-brown.md "Bodies"),
   at is where they stand [x, z], face is the yaw they face, idle the clip they stand in, scale the body scale */
export const CAST = {
  winnie: { who: 'Winnie', base: 'sel_boy66', at: [-1.4, 4.6], face: Math.PI * 0.9, idle: 'Idle', scale: 0.8, sex: 'm' },
  lyn: { who: 'Miss Lyn', base: 'sel_mum66', at: [3.6, -6.2], face: Math.PI * 0.2, idle: 'Idle', scale: 1, sex: 'f' },
  ivy: { who: 'Granny Ivy', base: 'sel_adina66', at: [7.0, -6.0], face: -Math.PI * 0.3, idle: 'OldIdle', scale: 1, sex: 'f' },
};

/* each talk: who speaks, the words, and the gesture that fits (engine/gesture.js). 'You' is Joy. */
export const TALKS = {
  winnie: [
    { who: 'Winnie', text: 'Joy! Joy! A coffin with three wheels!', mood: 'happy' },
    { who: 'You', text: 'A coffin? Where?' },
    { who: 'Winnie', text: 'Nobody knows where. But John Crows are driving it!', mood: 'explain' },
    { who: 'You', text: 'Winnie, that cannot be true.' },
    { who: 'Winnie', text: 'Three of them! In coats! Ask anybody!', mood: 'happy' },
  ],
  lyn: [
    { who: 'Miss Lyn', text: 'Joy, please ignore Winston. The bell rings soon.', mood: 'calm' },
    { who: 'You', text: 'He says a coffin has three wheels.' },
    { who: 'Miss Lyn', text: 'Foolishness. Total foolishness.', mood: 'no' },
    { who: 'Miss Lyn', text: 'Were the crows wearing coats? Not that I am asking.', mood: 'question' },
  ],
  ivy: [
    { who: 'Granny Ivy', text: 'Child, duppy stories are older than this road.', mood: 'calm' },
    { who: 'You', text: 'Is the coffin story true, Granny?' },
    { who: 'Granny Ivy', text: 'True is for the newspaper. Stories are for the night.', mood: 'explain' },
    { who: 'Granny Ivy', text: 'My own mother told me of a Three-Foot Horse.', mood: 'calm' },
    { who: 'Granny Ivy', text: 'Three feet, not three wheels. Stories do change.', mood: 'happy' },
  ],
};

/* short lines for anyone you have already heard, or who is not needed now: they never send you anywhere (docs/STANDARD.md, "Story flow") */
export const FLAVOUR = {
  winnie: ['Three! I counted!', 'Do not tell Miss Lyn I said so.'],
  lyn: ['Mm. Your seat, please.', 'The bell rings soon.'],
  ivy: ['Sit, child. The shade is free.', 'Stories do change.'],
};

/* the story table: stage 10 is the first stage of the chapter. 12 is where this first slice stops. */
export const STEPS = {
  10: { goal: 'Talk to Winnie, Miss Lyn and Granny Ivy.', needs: { talk: ['winnie', 'lyn', 'ivy'] }, next: 12 },
  12: { goal: 'The bell rings soon. To be continued.', wait: true, end: true },
};
export const NAMES = { winnie: 'Winnie', lyn: 'Miss Lyn', ivy: 'Granny Ivy' };
