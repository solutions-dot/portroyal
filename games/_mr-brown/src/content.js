/* Chapter 1, "The Word at the Gate": the people, what they say, and the story steps (engine/story.js).
   Standard English, short lines, one idea each (owner, 2 December 2026; docs/games/mr-brown/script.md). Everyone here is fictional.
   The coffin and the crows are only what people say: nothing in this chapter shows or confirms them. */

/* the people in this chapter: base is the packed body (reused from Selassie 1966 and Air Jamaica 1969, see docs/games/mr-brown.md "Bodies"),
   at is where they stand [x, z], face is the yaw they face, idle the clip they stand in, scale the body scale */
export const CAST = {
  /* Chapter 3, Parade: Winnie runs ahead of you and waits at the square. */
  winnie3: { place: 'parade', who: 'Winnie', base: 'sel_boy66', at: [-24, 0.5], face: Math.PI / 2, idle: 'Idle', scale: 0.8, sex: 'm' },
  /* Chapter 2, the lane: five people who each pass the rumour on with a change. Bodies reused from Selassie 1966 and Air Jamaica 1969. */
  dell: { place: 'lane', who: 'Auntie Dell', base: 'aj_mum', at: [-9.2, 1.4], face: Math.PI * 0.5, idle: 'Idle', scale: 1, sex: 'f' },
  hinds: { place: 'lane', who: 'Mr Hinds', base: 'aj_hines', at: [-1.6, -1.6], face: Math.PI * 0.1, idle: 'IdleM', scale: 1, sex: 'm' },
  cecil: { place: 'lane', who: 'Cecil', base: 'sel_crowdman66', at: [4.2, 1.4], face: -Math.PI * 0.6, idle: 'IdleM', scale: 1, sex: 'm' },
  dawn: { place: 'lane', who: 'Dawn', base: 'sel_girl66', at: [9.4, -1.0], face: Math.PI * 0.8, idle: 'Idle', scale: 0.8, sex: 'f' },
  winnie2: { place: 'lane', who: 'Winnie', base: 'sel_boy66', at: [13.4, 1.0], face: -Math.PI * 0.5, idle: 'Idle', scale: 0.8, sex: 'm' },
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
/* what each person adds when you pass the word on: it goes on the Rumour board (the order you tell people in does not matter) */
export const CLAIMS = {
  dell: 'Four John Crows. It is coming for Mr Brown.',
  hinds: 'It is not a coffin. It is a hearse.',
  cecil: 'A policeman shot at it.',
  dawn: 'A little crow in a red coat said sorry.',
  winnie2: 'Six wheels. And Joy saw it.',
};
Object.assign(TALKS, {
  dell: [
    { who: 'You', text: 'Auntie Dell, Winnie says a coffin has three wheels.' },
    { who: 'Auntie Dell', text: 'Three wheels? With John Crows? Four of them, I heard!', mood: 'afraid' },
    { who: 'Auntie Dell', text: 'It is coming for Mr Brown. Everyone knows a Mr Brown.', mood: 'explain' },
    { who: 'You', text: 'Who is Mr Brown, Auntie?' },
    { who: 'Auntie Dell', text: 'Mine is Mr Brown at number nine. Lord, protect him.', mood: 'sad' },
  ],
  hinds: [
    { who: 'You', text: 'Mr Hinds, have you heard about the coffin?' },
    { who: 'Mr Hinds', text: 'Coffin? No, no. A hearse. A great black hearse.', mood: 'explain' },
    { who: 'You', text: 'Winnie only said a coffin.' },
    { who: 'Mr Hinds', text: 'Coffin, hearse. Same trouble. Shutters up!', mood: 'afraid' },
  ],
  cecil: [
    { who: 'You', text: 'Cecil, did you see the coffin with three wheels?' },
    { who: 'Cecil', text: 'I saw it! Well. I saw where it had just been.', mood: 'happy' },
    { who: 'Cecil', text: 'A policeman shot at it, you know. Up in Spanish Town.', mood: 'explain' },
    { who: 'You', text: 'Who told you that?' },
    { who: 'Cecil', text: 'A man on a bicycle. A very honest man.', mood: 'yes' },
  ],
  dawn: [
    { who: 'You', text: 'Dawn, there is a coffin with three wheels and crows.' },
    { who: 'Dawn', text: 'I know! The little crow wears a red coat!', mood: 'happy' },
    { who: 'Dawn', text: 'It rolled over a boy\'s foot. Then it said sorry.', mood: 'explain' },
    { who: 'You', text: 'A crow said sorry?' },
    { who: 'Dawn', text: 'Very politely. Ask anybody.', mood: 'yes' },
  ],
  winnie2: [
    { who: 'You', text: 'Winnie! Everyone is telling it differently.' },
    { who: 'Winnie', text: 'Six wheels now. Joy, everyone says YOU saw it.', mood: 'happy' },
    { who: 'You', text: 'Me? I did not see anything!' },
    { who: 'Winnie', text: 'Then why is your name in the story?', mood: 'question' },
  ],
});
Object.assign(TALKS, {
  winnie3: [
    { who: 'Winnie', text: 'Did you see it? Did you SEE it?', mood: 'happy' },
    { who: 'You', text: 'I saw a lot of people running.' },
    { who: 'Winnie', text: 'That is the same thing! I am not afraid.', mood: 'explain' },
    { who: 'Winnie', text: 'I am just fast.', mood: 'yes' },
  ],
});
export const FLAVOUR = {
  winnie3: ['Fast. Not afraid. Fast.', 'Did you see its coat?'],
  dell: ['Mr Brown at number nine. Lord.', 'Everyone knows a Mr Brown.'],
  hinds: ['Shutters up, child.', 'Hearse, coffin. Same trouble.'],
  cecil: ['A very honest man, he was.', 'I saw where it had been.'],
  dawn: ['A red coat! Very polite.', 'Ask anybody.'],
  winnie2: ['Six wheels! At least.', 'Your name is in it now.'],
  winnie: ['Three! I counted!', 'Do not tell the teacher I said so.'],
  lyn: ['Mm. Your seat, please.', 'The bell rings soon.'],
  ivy: ['Sit, child. The shade is free.', 'Stories do change.'],
};

/* the story table: stage 10 is the first stage of the chapter. 12 is where this first slice stops. */
export const STEPS = {
  10: { goal: 'Talk to Winnie, Miss Lyn and Granny Ivy.', needs: { talk: ['winnie', 'lyn', 'ivy'] }, next: 11 },
  11: { goal: 'Look at the John Crow on the fence.', needs: { do: ['crow'] }, next: 13 },
  /* Chapter 2, "Pass the Word" */
  20: { goal: 'Tell five people the word.', needs: { talk: ['dell', 'hinds', 'cecil', 'dawn', 'winnie2'] }, next: 22 },
  22: { goal: 'Winnie runs for Parade. To be continued.', wait: true, end: true },
  /* Chapter 3, "The Chase" */
  30: { goal: 'Follow Winnie to Parade.', needs: { go: ['parade'] }, next: 31 },
  31: { goal: 'The crowd is coming.', wait: true, next: 33 },     /* two films play: the Surge, then the crowd's tale, then stage 33 */
  33: { goal: 'Talk to Winnie.', needs: { talk: ['winnie3'] }, next: 34 },
  34: { goal: 'Look at the shoe in the road.', needs: { do: ['shoe'] }, next: 36 },
  36: { goal: 'To be continued: the road goes quiet.', wait: true, end: true },
  13: { goal: 'The school bell rings.', wait: true, next: 14 },     /* a short film plays (the Bell look), then stage 14 */
  14: { goal: 'To be continued: chapter 1 goes on to the lane.', wait: true, end: true },
};
/* the looks (owner rule 13: a close-up action, engine/lookshot.js). view.p is the camera, view.look the point it looks at; say: the story lines while the
   thing moves; lines: what it means. The John Crow is a stand-in made of simple shapes (src/yard.js); nothing here says there is a coffin. */
export const LOOKS = {
  surge: { sound: 'steps', view: { p: [6, 1.3, 4.7], look: [-1, 1.3, -0.5], fov: 52 }, act: 4.5, line: 2.6,
    say: ['The whole crowd turns at once.', 'Down the road it rolls like water: shoes, hats, a barrow, a laughing bus conductor.', 'Then, for a moment, everything goes quiet.'], lines: [] },
  tale: { sound: 'wind', view: { p: [14, 1.5, 4.6], look: [14, 1.1, -0.4], fov: 46 }, act: 7, line: 3.2,
    say: ['This is how the crowd tells it.', 'A coffin on three wheels. Three John Crows in coats.', 'The little crow in red takes off his hat. "Excuse me. Do you know Mr Brown?"', 'A wheel rolls over a boy\'s foot. "Oh! So sorry."', 'Then the colour comes back. It is only a road.'], lines: [] },
  shoe: { label: 'Look at the shoe', sound: 'cloth', view: { p: [20.6, 0.9, 3.4], look: [21.6, 0.1, 1.5], fov: 40 }, act: 2.6,
    say: ['A single shoe lies in the road. Nobody came back for it.'], lines: ['Where the crowd went, it left shoes and a barrow of oranges.'], page: 'crowd' },
  crow: { label: 'Look at the John Crow', sound: 'cloth', view: { p: [5.5, 2.75, 7.9], look: [6.4, 2.55, 10], fov: 32 }, act: 2.6,
    say: ['A John Crow sits on the fence. It has been listening too.'], lines: ['John Crows are real birds. They keep towns clean.'] },
  bell: { sound: 'bell', view: { p: [-3.0, 2.6, 0.6], look: [-0.95, 2.5, -2], fov: 40 }, act: 3.4,
    say: ['The school bell rings. Every head turns to the road.', 'Far off, something low and heavy is rumbling.'], lines: [] },
};
export const NAMES = { winnie3: 'Winnie', winnie: 'Winnie', lyn: 'Miss Lyn', ivy: 'Granny Ivy', dell: 'Auntie Dell', hinds: 'Mr Hinds', cecil: 'Cecil', dawn: 'Dawn', winnie2: 'Winnie' };

/* ---------- what ui.js shows: the title, chapters, journal and sources (the same shapes as every game) ---------- */
export const TITLE = 'Mr Brown, 1970';
export const GAME = { id: 'mr-brown', fiction: 'You are Joy Clarke, twelve. You are fictional, and so are your friends and family. The rumour of the coffin was real.' };
export const CHAPTERS = [
  { id: 'gate', name: 'The Word at the Gate', year: 'October 1970', first: 10, last: 14, caption: 'A school in Kingston · October 1970', intro: 'It is a hot morning. A boy comes running through the school gate.' },
  { id: 'lane', name: 'Pass the Word', year: 'October 1970', first: 20, last: 22, caption: 'A lane in Kingston · October 1970', intro: 'The word is out. Now you help it travel.' },
  { id: 'chase', name: 'The Chase', year: 'October 1970', first: 30, last: 36, caption: 'Downtown Kingston · October 1970', intro: 'The crowd is running. So are you.' },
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
  { id: 'chain', title: 'How the story changed', simple: ['Each person you told changed the story a little.', 'Four crows. A hearse. A policeman. A crow that said sorry. Six wheels.'], deeper: ['Real tellings differed too: two, three or four crows, and a coffin on three wheels or none.', 'A crow in a red coat that said sorry after a wheel ran over a boy\'s foot was a witness claim reported in 2024. A rumour that a policeman was shot at in Spanish Town was denied by the Spanish Town police.', 'Auntie Dell, Mr Hinds, Cecil, Dawn and Winnie are fictional. What they say is imagined.'], source: 'gleaner' },
  { id: 'parade', title: 'The streets downtown', simple: ['Parade is a big square in downtown Kingston.', 'In 1970 people ran along the streets near it, looking for a coffin.'], deeper: ['The Daily Gleaner reported crowds chasing the coffin along King Street, Orange Street and Beckford Street, and thousands blocking Spanish Town Road near May Pen Cemetery (Williams, 2024).', 'A later column says shops closed and traffic stopped at Parade. It was written years afterwards, so treat it as a memory.', 'The road and shops in this game are a general picture, not those streets.'], source: 'gleaner' },
  { id: 'crowd', title: 'Why a crowd runs', simple: ['When many people run, others run too, even when they do not know why.', 'People dropped shoes. Fruit barrows tipped over.'], deeper: ['One writer who remembered the day called it a momentary mass hallucination, with overturned barrows of fruit and odd lonely shoes left behind (Woodley, 2004).', 'Nobody has shown that anything real was chasing the crowd. The coffin you saw in the tale was the crowd\'s picture, not a record.'], source: 'woodley' },
];
