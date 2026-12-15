/* Chapter 1, "The Word at the Gate": the people, what they say, and the story steps (engine/story.js).
   Standard English, short lines, one idea each (owner, 2 December 2026; docs/games/mr-brown/script.md). Everyone here is fictional.
   The coffin and the crows are only what people say: nothing in this chapter shows or confirms them. */

/* the people in this chapter: base is the packed body (reused from Selassie 1966 and Air Jamaica 1969, see docs/games/mr-brown.md "Bodies"),
   at is where they stand [x, z], face is the yaw they face, idle the clip they stand in, scale the body scale */
export const CAST = {
  /* Chapter 5, the school yard next morning, and Chapter 6, the lane weeks later. Everyone is fictional. */
  tiny: { place: 'none', who: 'Tiny', base: 'sel_boy66', at: [-2.4, 5.2], face: Math.PI * 0.6, idle: 'Idle', scale: 0.8, sex: 'm' },
  wint: { place: 'none', who: 'Mrs Wint', base: 'sel_crowdwoman66', at: [-4.8, -6.6], face: Math.PI * 0.1, idle: 'Idle', scale: 1, sex: 'f' },
  /* Chapter 3, Parade: Winnie runs ahead of you and waits at the square. */
  winnie3: { place: 'parade', who: 'Winnie', base: 'mb_schoolboy70', at: [-24, 0.5], face: Math.PI / 2, idle: 'Idle', scale: 0.8, sex: 'm' },
  /* Chapter 2, the lane: five people who each pass the rumour on with a change. Bodies reused from Selassie 1966 and Air Jamaica 1969. */
  dell: { place: 'lane', who: 'Auntie Dell', base: 'aj_mum', at: [-9.2, 1.4], face: Math.PI * 0.5, idle: 'Idle', scale: 1, sex: 'f' },
  hinds: { place: 'lane', who: 'Mr Hinds', base: 'aj_hines', at: [-1.6, -1.6], face: Math.PI * 0.1, idle: 'IdleM', scale: 1, sex: 'm' },
  cecil: { place: 'lane', who: 'Cecil', base: 'sel_crowdman66', at: [4.2, 1.4], face: -Math.PI * 0.6, idle: 'IdleM', scale: 1, sex: 'm' },
  dawn: { place: 'lane', who: 'Dawn', base: 'sel_girl66', at: [9.4, -1.0], face: Math.PI * 0.8, idle: 'Idle', scale: 0.8, sex: 'f' },
  winnie2: { place: 'lane', who: 'Winnie', base: 'mb_schoolboy70', at: [13.4, 1.0], face: -Math.PI * 0.5, idle: 'Idle', scale: 0.8, sex: 'm' },
  winnie: { who: 'Winnie', base: 'mb_schoolboy70', at: [-1.4, 4.6], face: Math.PI * 0.9, idle: 'Idle', scale: 0.8, sex: 'm' },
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
/* Chapter 4: the same four people, on the quiet road at dusk, each with a different story of what they saw (nobody saw it) */
export const TALKS4 = {
  dell: [
    { who: 'You', text: 'Auntie Dell, did you see the coffin?' },
    { who: 'Auntie Dell', text: 'Me? No. But Mrs Gray\'s cousin saw it.', mood: 'explain' },
    { who: 'You', text: 'How many crows were there?' },
    { who: 'Auntie Dell', text: 'Two. Or four. Someone was counting.', mood: 'explain' },
  ],
  hinds: [
    { who: 'You', text: 'Mr Hinds, did the hearse come by?' },
    { who: 'Mr Hinds', text: 'A hearse? I said coffin. Or did I?', mood: 'question' },
    { who: 'Mr Hinds', text: 'I closed my shutters. I saw nothing at all.', mood: 'no' },
  ],
  cecil: [
    { who: 'You', text: 'Cecil, where did you see it?' },
    { who: 'Cecil', text: 'By the school. Or the gate. Or a lamp post.', mood: 'explain' },
    { who: 'Cecil', text: 'The man on the bicycle saw it better.', mood: 'yes' },
  ],
  dawn: [
    { who: 'You', text: 'Dawn, was the coffin there?' },
    { who: 'Dawn', text: 'The crowd was there. The coffin was behind it.', mood: 'explain' },
    { who: 'Dawn', text: 'My teacher says nothing happened at school at all.', mood: 'no' },
  ],
};
export const WHY = { pick: [0, 2, 3, 4], title: "Let's sort what we know", prompt: 'Do we know it, is it a guess, or does nobody know?', bins: [['know', 'We know it'], ['guess', 'A guess'], ['none', 'Nobody knows']], cards: [
  ['Many people ran along the road looking for a coffin.', 'know', 'We know this. The newspaper reported crowds.'],
  ['The crowds blocked roads.', 'know', 'We know this. The Gleaner said thousands filled one road.'],
  ['There really was a coffin.', 'guess', 'This is a guess. Nobody ever showed there was one.'],
  ['There were three John Crows.', 'guess', 'This is a guess. People said two, three or four.'],
  ['Who Mr Brown is.', 'none', 'Nobody knows. Nobody has ever said.'],
  ['Who started the rumour.', 'none', 'Nobody knows that either.'],
] };
/* Chapter 5, the morning after (Tiny the newsboy, Mrs Wint the principal, Granny Ivy with an older tale) and Chapter 6 (the little girl at the end) */
export const TALKS5 = {
  tiny: [
    { who: 'Tiny', text: 'Paper! Morning paper! The coffin chase!', mood: 'happy' },
    { who: 'You', text: 'Is the coffin story true, Tiny?' },
    { who: 'Tiny', text: 'It is in the paper. So it is true.', mood: 'yes' },
    { who: 'Tiny', text: 'Have a look. The first one is free.', mood: 'happy' },
  ],
  wint: [
    { who: 'Mrs Wint', text: 'Joy Clarke. Nothing happened at my school yesterday.', mood: 'no' },
    { who: 'You', text: 'But the crowd came to the gate.' },
    { who: 'Mrs Wint', text: 'Nothing. Happened. At my school.', mood: 'no' },
    { who: 'Mrs Wint', text: 'Now, class is about to begin.', mood: 'calm' },
  ],
  ivy: [
    { who: 'Granny Ivy', text: 'So the newspaper has a coffin now. Hm.', mood: 'calm' },
    { who: 'Granny Ivy', text: 'My mother told me of the Rolling Calf.', mood: 'explain' },
    { who: 'Granny Ivy', text: 'It follows the sugar wagons. It loves molasses.', mood: 'explain' },
    { who: 'Granny Ivy', text: 'And it is afraid of the moon.', mood: 'happy' },
    { who: 'Granny Ivy', text: 'A coffin is new. The Rolling Calf is old.', mood: 'calm' },
  ],
};
export const TALKS6 = {
  dawn: [
    { who: 'Dawn', text: 'Joy! Tell the coffin story again!', mood: 'happy' },
    { who: 'You', text: 'Three crows. Three wheels. And a Mr Brown.' },
    { who: 'Dawn', text: 'But who was Mr Brown?', mood: 'question' },
    { who: 'You', text: 'Nobody knows.' },
  ],
};
export const FLAVOUR = {
  tiny: ['Paper! Free for you, Joy.', 'It is in the paper.'],
  wint: ['Your seat, please, Joy.', 'Nothing at all happened.'],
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
  20: { goal: 'Tell five people the word.', needs: { talk: ['dell', 'hinds', 'cecil', 'dawn', 'winnie2'] }, next: 21 },
  21: { goal: 'Look at Auntie Dell\'s washing line.', needs: { do: ['washing'] }, next: 23 },
  23: { goal: 'The word runs down the lane.', wait: true, next: 22 },     /* a film plays (the Ripple), then stage 22 */
  22: { goal: 'To be continued: Winnie runs for Parade.', wait: true, end: true },
  /* Chapter 3, "The Chase" */
  30: { goal: 'Follow Winnie to Parade.', needs: { go: ['parade'] }, next: 31 },
  31: { goal: 'The crowd is coming.', wait: true, next: 33 },     /* two films play: the Surge, then the crowd's tale, then stage 33 */
  33: { goal: 'Talk to Winnie.', needs: { talk: ['winnie3'] }, next: 34 },
  34: { goal: 'Look at the shoe in the road.', needs: { do: ['shoe'] }, next: 36 },
  36: { goal: 'To be continued: the road goes quiet.', wait: true, end: true },
  /* Chapter 4, "Nobody Saw It" */
  40: { goal: 'Ask four people what they saw.', needs: { talk: ['dell', 'hinds', 'cecil', 'dawn'] }, next: 41 },
  41: { goal: 'Let us sort what we know.', wait: true, next: 42 },     /* the sort card plays, then the twist card, then stage 42 */
  42: { goal: 'Look at the wheel marks in the dust.', needs: { do: ['tracks'] }, next: 43 },
  43: { goal: 'Dusk comes down.', wait: true, next: 44 },
  44: { goal: 'To be continued: the morning paper.', wait: true, end: true },
  /* Chapter 5, "The Morning Paper" */
  50: { goal: 'Talk to Tiny, the newsboy.', needs: { talk: ['tiny'] }, next: 51 },
  51: { goal: 'Read the paper.', needs: { do: ['paper'] }, next: 52 },
  52: { goal: 'Talk to Mrs Wint and Granny Ivy.', needs: { talk: ['wint', 'ivy'] }, next: 53 },
  53: { goal: 'The day begins.', wait: true, next: 54 },
  54: { goal: 'To be continued: the last chapter.', wait: true, end: true },
  /* Chapter 6, "The Record" */
  60: { goal: 'Listen to the shop radio.', needs: { do: ['radio'] }, next: 61 },
  61: { goal: 'A song is made.', wait: true, next: 62 },
  62: { goal: 'Talk to Dawn.', needs: { talk: ['dawn'] }, next: 63 },
  63: { goal: 'The story is told.', wait: true, end: true },
  13: { goal: 'The school bell rings.', wait: true, next: 14 },     /* a short film plays (the Bell look), then stage 14 */
  14: { goal: 'To be continued: chapter 1 goes on to the lane.', wait: true, end: true },
};
/* the looks (owner rule 13: a close-up action, engine/lookshot.js). view.p is the camera, view.look the point it looks at; say: the story lines while the
   thing moves; lines: what it means; bed: the quiet score under a look that is a story film of its own (rule 16; scores/score-<bed>.mp3). The John Crow is a stand-in made of simple shapes (src/yard.js); nothing here says there is a coffin. */
export const LOOKS = {
  paper: { label: 'Read the paper', sound: 'paper', view: { p: [-0.6, 1.22, 3.5], look: [-0.6, 1.05, 4.7], fov: 50 }, act: 2.6, line: 3,
    say: ['Tiny holds out the morning paper. The ink is still fresh.', 'THOUSANDS HUNT A COFFIN THAT NOBODY SAW.'], lines: ['This newspaper is made up for the game. The real reports are in the journal.'], page: 'paper' },
  sky: { bed: 'story', sound: 'wind', view: { p: [0, 1.6, 4.5], look: [0, 12.5, -2.5], fov: 58 }, act: 6, line: 3.4,
    say: ['The school day begins. Overhead, John Crows turn slowly over Kingston.', 'They are only birds. They are always only birds.'], lines: [] },
  radio: { label: 'Listen to the radio', sound: 'riff', view: { p: [-0.4, 1.55, -0.2], look: [0.5, 1.15, -3.3], fov: 34 }, act: 7, line: 3.4,
    say: ['Weeks later, a shop radio crackles. A bass line walks in, and a drum.', 'A musician heard the story and wrote a song about it.'], lines: [], page: 'song' },
  tracks: { label: 'Look at the wheel marks', sound: 'wind', view: { p: [8.6, 1.0, 2.3], look: [10.6, 0.05, 0], fov: 42 }, act: 3.2, line: 3,
    say: ['In the dust of the road there are wheel marks.', 'One line. Then three. Then none.'], lines: ['Wheel marks in a road can mean many things. A cart, a bicycle, a barrow.'], page: 'record' },
  dusk: { bed: 'dusk', sound: 'wind', view: { p: [9.9, 2.7, -3.0], look: [9.9, 3.9, 4.7], fov: 50 }, act: 5, line: 3.2,
    say: ['By dusk the road is quiet. The John Crows settle on a roof, very ordinary.', 'One of them turns and looks at you. It does not say a word.'], lines: [] },
  surge: { bed: 'chase', sound: 'surge', view: { p: [8.7, 1.8, 4.7], look: [3.7, 1.0, -1.3], fov: 52 }, act: 10, line: 2.2,
    say: ['The whole crowd turns at once.', 'Down the road it rolls like water: shoes, hats, a barrow, a laughing bus conductor.', 'Then, for a moment, everything goes quiet.'], lines: [] },
  tale: { bed: 'tale', sound: 'wind', view: { p: [12.2, 1.5, 4.6], look: [14, 1.1, -0.4], fov: 46 }, act: 7, line: 3.2,
    say: ['This is how the crowd tells it.', 'A coffin on three wheels. Three John Crows in coats.', 'The little crow in red takes off his hat. "Excuse me. Do you know Mr Brown?"', 'A wheel rolls over a boy\'s foot. "Oh! So sorry."', 'Then the colour comes back. It is only a road.'], lines: [] },
  shoe: { label: 'Look at the shoe', sound: 'wind', view: { p: [21.5, 0.8, 2.9], look: [21.55, 0.06, 1.5], fov: 42 }, act: 2.6,
    say: ['A single shoe lies in the road. Nobody came back for it.'], lines: ['Where the crowd went, it left shoes and a barrow of oranges.'], page: 'crowd' },
  crow: { label: 'Look at the John Crow', sound: 'wind', view: { p: [4.55, 2.05, 7.7], look: [5.5, 2.15, 10], fov: 36 }, act: 2.6,
    say: ['A John Crow sits on the fence. It has been listening too.'], lines: ['John Crows are real birds. They keep towns clean.'] },
  washing: { label: 'Look at the washing line', sound: 'cloth', view: { p: [-8.1, 1.75, -0.9], look: [-11, 2.0, 0.3], fov: 48 }, act: 4.2, line: 2.8,
    say: ['A breeze lifts Auntie Dell\'s washing.', 'A big black shape slides across the sheets.', 'You look up. Nothing is there.'], lines: ['When people are afraid, every shadow looks like something.'],
    cast: [{ who: 'dell', clip: 'LookAround', line: 2 }] },   /* Auntie Dell looks up and round with you */
  ripple: { bed: 'ripple', sound: 'doorsopen', first: { p: [-14.2, 1.55, -0.2], look: [-16.9, 1.15, 3.5], fov: 50, hold: 2.2, share: 0.17 }, view: { p: [-15.5, 3.6, 0.2], look: [4, 1.3, 0], fov: 52 }, act: 8, line: 2.7,   /* low down the lane, so the doors swinging open on both sides show (it was 14 m up, over the roofs) */
    say: ['Your word goes from door to door.', 'Doors swing open all along the lane.', 'By noon, the whole lane is talking about Mr Brown.'], lines: [] },
  bell: { bed: 'story', sound: 'schoolbell', view: { p: [-3.0, 2.6, 0.6], look: [-0.95, 2.5, -2], fov: 40 }, act: 3.4,
    say: ['The school bell rings. Every head turns to the road.', 'Far off, something low and heavy is rumbling.'], lines: [] },
};
export const NAMES = { tiny: 'Tiny', wint: 'Mrs Wint', winnie3: 'Winnie', winnie: 'Winnie', lyn: 'Miss Lyn', ivy: 'Granny Ivy', dell: 'Auntie Dell', hinds: 'Mr Hinds', cecil: 'Cecil', dawn: 'Dawn', winnie2: 'Winnie' };
export const PEOPLE = NAMES;   /* the speaker of each FLAVOUR line, for the voice tools (tools/audio/again-cast.mjs) */

/* ---------- what ui.js shows: the title, chapters, journal and sources (the same shapes as every game) ---------- */
export const TITLE = 'Mr Brown';
export const GAME = { id: 'mr-brown', fiction: 'You are Joy Clarke, twelve. You are fictional, and so are your friends and family. The rumour of the coffin was real.' };
export const CHAPTERS = [
  { id: 'gate', name: 'The Word at the Gate', year: 'October 1970', first: 10, last: 14, caption: 'A school in Kingston · October 1970', intro: 'It is a hot morning. A boy comes running through the school gate.' },
  { id: 'lane', name: 'Pass the Word', year: 'October 1970', first: 20, last: 22, caption: 'A lane in Kingston · October 1970', intro: 'The word is out. Now you help it travel.' },
  { id: 'chase', name: 'The Chase', year: 'October 1970', first: 30, last: 36, caption: 'Downtown Kingston · October 1970', intro: 'The crowd is running. So are you.' },
  { id: 'nobody', name: 'Nobody Saw It', year: 'October 1970', first: 40, last: 44, caption: 'Downtown Kingston · that evening, October 1970', intro: 'The road is empty. Everyone has a story, and none of them match.' },
  { id: 'morning', name: 'The Morning Paper', year: 'October 1970', first: 50, last: 54, caption: 'A school in Kingston · the next morning', intro: 'The newsboy is at the gate, and the story is in print.' },
  { id: 'song', name: 'The Record', year: 'November 1970', first: 60, last: 63, caption: 'A lane in Kingston · weeks later', intro: 'The rumour has become a song.' },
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
  { id: 'joy', title: 'Joy and her friends', simple: ['You are Joy Clarke, twelve, a schoolgirl in Kingston.', 'Winnie is your cousin. He loves a big story.'], deeper: ['Joy, Winnie, Miss Lyn and Granny Ivy are fictional.', 'Tiny the newsboy and Mrs Wint the principal are fictional too.', 'The school yard in this game is a general picture of a Kingston school, not a real school.', 'The words the people say are made up. The rumour they talk about was real.'] },
  { id: 'rumour', title: 'The rumour', simple: ['In late October 1970 a rumour ran through Kingston.', 'People said a coffin with three wheels was rolling about, with John Crows on it.', 'The crows were asking for a Mr Brown.'], deeper: ['The Daily Gleaner printed reports of crowds looking for the coffin on 28 and 29 October 1970.', 'Some writers say it happened in the 1960s. The earliest newspaper mention found is October 1970 (Williams, 2024).', 'Nobody has ever shown that the coffin was real. No one knows who Mr Brown was.'], source: 'gleaner' },
  { id: 'crows', title: 'John Crows', simple: ['John Crows are real birds. In English they are turkey vultures.', 'They eat dead animals, so they keep towns clean.', 'In the rumour, John Crows ride the coffin.'], deeper: ['The number of crows changes with who tells it: two, three or four.', 'One witness story had one crow in a red coat and two big ones in black coats. That is a story people told, not something anyone proved.'], source: 'gleaner' },
  { id: 'horse', title: 'The Three-Foot Horse', simple: ['Duppies are spirits in Jamaican stories.', 'The Three-Foot Horse is one of the duppies people told about long ago.'], deeper: ['The folklorist Martha Beckwith wrote about the Three-foot Horse and other duppies in her book Black Roadways (1929).', 'Granny Ivy is fictional. What she says about her mother is imagined.'], source: 'beckwith' },
  { id: 'passing', title: 'A rumour of a rumour', simple: ['A rumour is a story people pass on without proof.', 'Each person who passes it on can change it a little.'], deeper: ['One writer who remembered the day described it as a rumour, "or maybe even a rumour of a rumour" (Woodley, 2004).'], source: 'woodley' },
  { id: 'chain', title: 'How the story changed', simple: ['Each person you told changed the story a little.', 'Four crows. A hearse. A policeman. A crow that said sorry. Six wheels.'], deeper: ['Real tellings differed too: two, three or four crows, and a coffin on three wheels or none.', 'A crow in a red coat that said sorry after a wheel ran over a boy\'s foot was a witness claim reported in 2024. A rumour that a policeman was shot at in Spanish Town was denied by the Spanish Town police.', 'Auntie Dell, Mr Hinds, Cecil, Dawn and Winnie are fictional. What they say is imagined.'], source: 'gleaner' },
  { id: 'parade', title: 'The streets downtown', simple: ['Parade is a big square in downtown Kingston.', 'In 1970 people ran along the streets near it, looking for a coffin.'], deeper: ['The Daily Gleaner reported crowds chasing the coffin along King Street, Orange Street and Beckford Street, and thousands blocking Spanish Town Road near May Pen Cemetery (Williams, 2024).', 'A later column says shops closed and traffic stopped at Parade. It was written years afterwards, so treat it as a memory.', 'The road and shops in this game are a general picture, not those streets.'], source: 'gleaner' },
  { id: 'crowd', title: 'Why a crowd runs', simple: ['When many people run, others run too, even when they do not know why.', 'People dropped shoes. Fruit barrows tipped over.'], deeper: ['One writer who remembered the day called it a momentary mass hallucination, with overturned barrows of fruit and odd lonely shoes left behind (Woodley, 2004).', 'Nobody has shown that anything real was chasing the crowd. The coffin you saw in the tale was the crowd\'s picture, not a record.'], source: 'woodley' },
  { id: 'record', title: 'What the record says', simple: ['The Gleaner printed reports of crowds looking for the coffin.', 'It did not print any proof that a coffin was there.'], deeper: ['The Spanish Town police said a rumour that an officer was shot at there was not true.', 'A school principal said nothing like the story happened at her school.', 'So the crowds are on the record. The coffin is not.'], source: 'gleaner' },
  { id: 'brown', title: 'Who was Mr Brown?', simple: ['Nobody knows who Mr Brown was.', 'In the rumour, the crows only ever asked for him.'], deeper: ['The game\'s idea that everyone knows a Mr Brown, so the rumour felt close to everyone, is a guess. It is not a finding.', 'The Wailers recorded a song about the rumour in 1970. Glen Adams wrote the words and Lee Perry produced it (Wikipedia, citing Katz).'], source: 'song' },
  { id: 'paper', title: 'The newspaper', simple: ['The newspaper page you read is made up for the game.', 'It is called The Morning Post. It is not a real newspaper.'], deeper: ['The real Daily Gleaner printed reports on 28 and 29 October 1970. The game has not yet read those front pages, so it shows a made-up one rather than guess at real words.', 'Newspapers can print what people said without proving it was true.'], source: 'gleaner' },
  { id: 'calf', title: 'The Rolling Calf', simple: ['The Rolling Calf is a duppy in old Jamaican stories.', 'It follows the sugar wagons because it loves molasses.', 'It is afraid of the moon.'], deeper: ['Martha Beckwith wrote about the Rolling-calf in Black Roadways (1929): an animal form taken by especially dangerous duppies, drawn to the sugar wains for the molasses, and afraid of the moon.', 'Granny Ivy is fictional. What she says about her mother is imagined.'], source: 'beckwith' },
  { id: 'song', title: 'The song', simple: ['A musician heard the story of the coffin and wrote a song.', 'The song is called Mr. Brown.'], deeper: ['Glen Adams wrote it after hearing the story, Lee Perry produced it, and The Wailers recorded it at Randy\'s in 1970 (Wikipedia, citing David Katz). It is reported to have sold about 15,000 copies in Jamaica (the figure is cited to a 2021 edition of Katz that has not been seen).', 'The music you hear in this game is original. It is not the real song.'], source: 'song' },
];
