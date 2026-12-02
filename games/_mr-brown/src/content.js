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
  winnie: ['Three! I counted!', 'Do not tell the teacher I said so.'],
  lyn: ['Mm. Your seat, please.', 'The bell rings soon.'],
  ivy: ['Sit, child. The shade is free.', 'Stories do change.'],
};

/* the story table: stage 10 is the first stage of the chapter. 12 is where this first slice stops. */
export const STEPS = {
  10: { goal: 'Talk to Winnie, Miss Lyn and Granny Ivy.', needs: { talk: ['winnie', 'lyn', 'ivy'] }, next: 11 },
  11: { goal: 'Look at the John Crow on the fence.', needs: { do: ['crow'] }, next: 13 },
  13: { goal: 'The school bell rings.', wait: true, next: 14 },     /* a short film plays (the Bell look), then stage 14 */
  14: { goal: 'To be continued: chapter 1 goes on to the lane.', wait: true, end: true },
};
/* the looks (owner rule 13: a close-up action, engine/lookshot.js). view.p is the camera, view.look the point it looks at; say: the story lines while the
   thing moves; lines: what it means. The John Crow is a stand-in made of simple shapes (src/yard.js); nothing here says there is a coffin. */
export const LOOKS = {
  crow: { label: 'Look at the John Crow', sound: 'cloth', view: { p: [5.5, 2.75, 7.9], look: [6.4, 2.55, 10], fov: 32 }, act: 2.6,
    say: ['A John Crow sits on the fence. It has been listening too.'], lines: ['John Crows are real birds. They keep towns clean.'] },
  bell: { sound: 'bell', view: { p: [-3.0, 2.6, 0.6], look: [-0.95, 2.5, -2], fov: 40 }, act: 3.4,
    say: ['The school bell rings. Every head turns to the road.', 'Far off, something low and heavy is rumbling.'], lines: [] },
};
export const NAMES = { winnie: 'Winnie', lyn: 'Miss Lyn', ivy: 'Granny Ivy' };

/* ---------- what ui.js shows: the title, chapters, journal and sources (the same shapes as every game) ---------- */
export const TITLE = 'Mr Brown, 1970';
export const GAME = { id: 'mr-brown', fiction: 'You are Joy Clarke, twelve. You are fictional, and so are your friends and family. The rumour of the coffin was real.' };
export const CHAPTERS = [
  { id: 'gate', name: 'The Word at the Gate', year: 'October 1970', first: 10, last: 14, caption: 'A school in Kingston · October 1970', intro: 'It is a hot morning. A boy comes running through the school gate.' },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const SOURCES = {
  gleaner: { name: 'Paul H. Williams, "The John crows, the coffin, Mr Brown and The Wailers", Gleaner, 22 November 2024', url: 'http://past.jamaica-gleaner.com/article/news/20241122/john-crows-coffin-mr-brown-and-wailers' },
  woodley: { name: 'Glenn Woodley, "Jamaican Rumor", jamaicans.com (2004)', url: 'https://jamaicans.com/truestory/' },
  beckwith: { name: 'Martha Warren Beckwith, Black Roadways (1929), on duppies and the Three-foot Horse', url: 'https://archive.org/details/blackroadwaysstu03beck' },
  song: { name: 'Wikipedia, "Mr. Brown (song)", citing David Katz, People Funny Boy', url: 'https://en.wikipedia.org/wiki/Mr._Brown_(song)' },
};
/* journal pages: simple (short sentences) and deeper ("Dig deeper"). Fictional people are named as fictional (CLAUDE.md rule 3). */
export const JOURNAL = [
  { id: 'joy', title: 'Joy and her friends', simple: ['You are Joy Clarke, twelve, a schoolgirl in Kingston.', 'Winnie is your cousin. He loves a big story.'], deeper: ['Joy, Winnie, Miss Lyn and Granny Ivy are fictional.', 'The school yard in this game is a general picture of a Kingston school, not a real school.', 'The words the people say are made up. The rumour they talk about was real.'] },
  { id: 'rumour', title: 'The rumour', simple: ['In late October 1970 a rumour ran through Kingston.', 'People said a coffin with three wheels was rolling about, with John Crows on it.', 'The crows were asking for a Mr Brown.'], deeper: ['The Daily Gleaner printed reports of crowds looking for the coffin on 28 and 29 October 1970.', 'Some writers say it happened in the 1960s. The earliest newspaper mention found is October 1970 (Williams, 2024).', 'Nobody has ever shown that the coffin was real. No one knows who Mr Brown was.'], source: 'gleaner' },
  { id: 'crows', title: 'John Crows', simple: ['John Crows are real birds. In English they are turkey vultures.', 'They eat dead animals, so they keep towns clean.', 'In the rumour, John Crows ride the coffin.'], deeper: ['The number of crows changes with who tells it: two, three or four.', 'One witness story had one crow in a red coat and two big ones in black coats. That is a story people told, not something anyone proved.'], source: 'gleaner' },
  { id: 'horse', title: 'The Three-Foot Horse', simple: ['Duppies are spirits in Jamaican stories.', 'The Three-Foot Horse is one of the duppies people told about long ago.'], deeper: ['The folklorist Martha Beckwith wrote about the Three-foot Horse and other duppies in her book Black Roadways (1929).', 'Granny Ivy is fictional. What she says about her mother is imagined.'], source: 'beckwith' },
  { id: 'passing', title: 'A rumour of a rumour', simple: ['A rumour is a story people pass on without proof.', 'Each person who passes it on can change it a little.'], deeper: ['One writer who remembered the day described it as a rumour, "or maybe even a rumour of a rumour" (Woodley, 2004).'], source: 'woodley' },
];
