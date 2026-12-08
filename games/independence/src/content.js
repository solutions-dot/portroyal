/* Independence, 1962: the people, what they say, and the story steps (engine/story.js). Chapters 1 to 3 of the story in docs/games/independence/script.md;
   the dialogue is the draft in docs/games/independence/dialogue-1-3.md. Standard English, short lines, one idea each (rule 2). Everyone who speaks is
   fictional except the real people marked [R], whose words are only the sourced ones in the script's "Words we may use" table. */

/* the people: base is the packed body (reused from Selassie 1966, Air Jamaica 1969 and Mr Brown 1970, docs/games/independence/models.md), at is where they stand [x, z] in their first place,
   face the yaw they face, idle the clip they stand in, scale the body scale. Cliff's Boy Scout uniform is still to be made (he wears a plain shirt for now). */
export const CAST = {
  pboy: { who: 'The paper boy', base: 'sel_boy66_b_crowd', at: [-16.4, 0.9], face: -Math.PI * 0.4, idle: 'Idle', scale: 0.86, sex: 'm' },
  dacres: { who: 'Mr Dacres', base: 'sel_crowdman66', at: [-8.6, 1.5], face: Math.PI * 0.35, idle: 'IdleM', scale: 1, sex: 'm' },
  ivy: { who: 'Miss Ivy', base: 'sel_crowdwoman66', at: [-7.0, 1.9], face: -Math.PI * 0.4, idle: 'Idle', scale: 1, sex: 'f' },
  cissie: { who: 'Grandma Cissie', base: 'sel_adina66', at: [8.6, -3.8], face: 0, idle: 'OldIdle', scale: 1, sex: 'f' },
  roy: { who: 'Uncle Roy', base: 'aj_hines', at: [-0.8, -3.4], face: 0, idle: 'IdleM', scale: 1, sex: 'm' },
  mum: { who: 'Mum', base: 'sel_mum66', at: [-11.0, -1.6], face: Math.PI * 0.2, idle: 'Idle', scale: 1, sex: 'f' },
  cliff: { who: 'Cliff', base: 'sel_boy66', at: [11.6, 1.0], face: -Math.PI * 0.5, idle: 'Idle', scale: 1.08, sex: 'm' },
  /* downtown (chapter 2): the other Kingston, and the bank clerk. Both are fictional. */
  pearl: { who: 'Aunty Pearl', base: 'sel_crowdwoman66_d_crowd', at: [-8.6, 3.5], face: Math.PI * 0.9, idle: 'Idle', scale: 1, sex: 'f' },
  vera: { who: 'Miss Vera', base: 'sel_crowdwoman66_c_crowd', at: [-1.0, -1.8], face: 0.4, idle: 'Idle', scale: 1, sex: 'f' },   /* the yard in West Kingston (chapter 3): fictional, a laundress */
  gayle: { who: 'Mr Gayle', base: 'sel_crowdman66_d_crowd', at: [6.6, 3.5], face: Math.PI * 0.85, idle: 'IdleM', scale: 1, sex: 'm' },
};
export const NAMES = Object.fromEntries(Object.entries(CAST).map(([k, c]) => [k, c.who]));
export const PEOPLE = NAMES;   /* the speaker of each line, for the voice tools */

/* what each neighbour hopes and worries about: the board shows the lines you have heard (the through-line of the story, docs/games/independence.md) */
export const HOPES = {
  dacres: ['Mr Dacres hopes for our own flag, on our own pole.', 'He worries who will pay for all of it.'],
  ivy: ['Miss Ivy hopes for work for every child on this street.', 'She worries England will stop buying our sugar and bananas.'],
  cissie: ['Grandma hopes nobody has to shout for a fair wage again.', 'She worries that children forget how it was.'],
  roy: ['Uncle Roy hopes for Jamaican signs, Jamaican names, Jamaican work.', 'He worries about the rush. Three weeks is not long.'],
  mum: ['Mum hopes for a school place for you, at any school.', 'She worries the money will not stretch.'],
  cliff: ['Cliff hopes to march in front of the whole world.', 'He worries he will do it wrong.'],
  pearl: ['Aunty Pearl hopes for steady work and a fair price at the market.', 'She worries that prices will rise and nothing will change for her.'],
  gayle: ['Mr Gayle hopes Jamaicans will run the banks and the offices.', 'He worries about his pension, and the prices in the shops.'],
  vera: ['Miss Vera hopes her grandson passes for a good school.', 'She worries a new flag will not put food in the pot.'],
};

/* each talk: who speaks, the words, and the gesture that fits (engine/gesture.js). 'You' is Trevor. */
export const TALKS1 = {
  pboy: [
    { who: 'The paper boy', text: 'Gleaner! Anthem news! Gleaner!', mood: 'happy' },
    { who: 'You', text: 'Is it about the anthem?' },
    { who: 'The paper boy', text: 'Everybody wants it. Take it to your grandma, quick.', mood: 'explain' },
  ],
  dacres: [
    { who: 'Mr Dacres', text: 'I rang that bell till my arm hurt.', mood: 'happy' },
    { who: 'Miss Ivy', text: 'And now we are alone, Mr Dacres.', mood: 'sad' },
    { who: 'Mr Dacres', text: 'Alone and free, Miss Ivy.', mood: 'explain' },
    { who: 'You', text: 'What do you hope for, Mr Dacres?' },
    { who: 'Mr Dacres', text: 'Our own flag, on our own pole. Before I die.', mood: 'calm' },
    { who: 'You', text: 'And what worries you?' },
    { who: 'Mr Dacres', text: 'Who pays for all of it.', mood: 'explain' },
  ],
  ivy: [
    { who: 'Miss Ivy', text: 'Free to do what? I only ask.', mood: 'question' },
    { who: 'You', text: 'What do you hope for, Miss Ivy?' },
    { who: 'Miss Ivy', text: 'Work for every child on this street.', mood: 'calm' },
    { who: 'You', text: 'And what worries you?' },
    { who: 'Miss Ivy', text: 'England bought our sugar and bananas. Will they still?', mood: 'sad' },
    { who: 'Mr Dacres', text: 'They will buy if it is good.', mood: 'yes' },
    { who: 'Miss Ivy', text: 'Hm.', mood: 'no' },
  ],
  cissie: [
    { who: 'Grandma Cissie', text: 'Come, come. Read it to me. My eyes are tired.', mood: 'calm' },
    { who: 'You', text: 'What did you hope for, Grandma, when you were young?' },
    { who: 'Grandma Cissie', text: 'That nobody would have to shout for a fair wage again.', mood: 'explain' },
    { who: 'You', text: 'And now? What do you worry about?' },
    { who: 'Grandma Cissie', text: 'That children forget how it was. That is why I tell you.', mood: 'calm' },
  ],
};
/* Chapter 2, "The Night of the Bells" */
export const TALKS2 = {
  roy: [
    { who: 'Uncle Roy', text: 'Come here, Trevor. Feel this.', mood: 'happy' },
    { who: 'You', text: 'It is cold.' },
    { who: 'Uncle Roy', text: 'Lead type. Each letter backwards. You read it in the ink.', mood: 'explain' },
    { who: 'You', text: 'Backwards?' },
    { who: 'Uncle Roy', text: 'Everything is backwards before it is right.', mood: 'yes' },
    { who: 'You', text: 'What do you hope for, Uncle Roy?' },
    { who: 'Uncle Roy', text: 'Jamaican signs. Jamaican names. Jamaican work.', mood: 'happy' },
    { who: 'You', text: 'And what worries you?' },
    { who: 'Uncle Roy', text: 'The rush. Three weeks is not long.', mood: 'explain' },
  ],
};
TALKS2.pearl = [
  { who: 'Aunty Pearl', text: 'Mind the baskets, Trevor. Mangoes, two for a penny.', mood: 'happy' },
  { who: 'You', text: 'What do you hope for, Aunty Pearl?' },
  { who: 'Aunty Pearl', text: 'Steady work. A fair price for what I carry.', mood: 'calm' },
  { who: 'You', text: 'And what worries you?' },
  { who: 'Aunty Pearl', text: 'That prices go up, and nothing changes for me.', mood: 'sad' },
];
TALKS2.gayle = [
  { who: 'Mr Gayle', text: 'Good morning, young man. Out with your mother?', mood: 'happy' },
  { who: 'You', text: 'What do you hope for, Mr Gayle?' },
  { who: 'Mr Gayle', text: 'Jamaicans running the banks and the offices.', mood: 'calm' },
  { who: 'You', text: 'And what worries you?' },
  { who: 'Mr Gayle', text: 'My pension, and what a loaf will cost.', mood: 'explain' },
];
/* Chapter 3, "Twenty-Three Colours" */
export const TALKS3 = {
  mum: [
    { who: 'Mum', text: 'Come in and sing before the radio finishes.', mood: 'calm' },
    { who: 'You', text: 'I do not know the words.' },
    { who: 'Mum', text: 'You will. Cliff has the sheet from the Scouts.', mood: 'yes' },
    { who: 'You', text: 'What do you hope for, Mum?' },
    { who: 'Mum', text: 'A school place for you. Any school.', mood: 'happy' },
    { who: 'You', text: 'And what worries you?' },
    { who: 'Mum', text: 'That the money will not stretch.', mood: 'sad' },
  ],
  cliff: [
    { who: 'Cliff', text: 'I have the sheet. Hold it up, I will start.', mood: 'happy' },
    { who: 'You', text: 'What do you hope for, Cliff?' },
    { who: 'Cliff', text: 'To march in front of the whole world.', mood: 'happy' },
    { who: 'You', text: 'And what worries you?' },
    { who: 'Cliff', text: 'That I will do it wrong.', mood: 'afraid' },
  ],
};

TALKS3.vera = [
  { who: 'Miss Vera', text: 'Ah, Roy\'s boy. You bring the little flag?', mood: 'happy' },
  { who: 'You', text: 'Uncle Roy painted it. Where shall I hang it?' },
  { who: 'Miss Vera', text: 'On the line, with the sheets. Colours and all.', mood: 'happy' },
  { who: 'You', text: 'What do you hope for, Miss Vera?' },
  { who: 'Miss Vera', text: 'That my grandson passes for a good school.', mood: 'calm' },
  { who: 'You', text: 'And what worries you?' },
  { who: 'Miss Vera', text: 'That a flag will not put food in the pot.', mood: 'sad' },
  { who: 'Miss Vera', text: 'But he will wave it. And so will I.', mood: 'happy' },
];
/* short lines for anyone you have already heard, or who is not needed now: they never send you anywhere (docs/STANDARD.md, "Story flow") */
export const FLAVOUR = {
  pboy: ['Gleaner! Anthem news!', 'Run, run! The paper will not wait.'],
  dacres: ['Our own flag. Before I die.', 'I rang that bell till my arm hurt.'],
  ivy: ['I only ask, Trevor. I only ask.', 'Work for every child. That is all.'],
  cissie: ['Alone is not the same as lost.', 'Tell it to your children, Trevor.'],
  roy: ['Everything is backwards before it is right.', 'Three weeks. Not long.'],
  mum: ['Wash your hands. Sing after.', 'Money, money. It must stretch.'],
  cliff: ['Scouts are never late.', 'Do not tell anyone I am nervous.'],
  pearl: ['Mangoes, two for a penny!', 'Nothing changes for me, Trevor. We will see.'],
  gayle: ['A bank is a serious place, young man.', 'My pension, you know. My pension.'],
  vera: ['Ironing waits for nobody, Trevor.', 'A flag is nice. A school place is nicer.'],
};

/* the story table: stage 10 is the first stage of chapter 1, 20 of chapter 2, 30 of chapter 3 */
export const STEPS = {
  /* Chapter 1, "The Paper on the Gate" */
  10: { goal: 'Get the paper from the paper boy.', needs: { talk: ['pboy'] }, next: 11 },
  11: { goal: 'Ask Mr Dacres and Miss Ivy what they hope for.', needs: { talk: ['dacres', 'ivy'] }, next: 12 },
  12: { goal: 'Take the paper to Grandma.', needs: { talk: ['cissie'] }, next: 13 },
  13: { goal: 'Read the paper to Grandma.', needs: { do: ['paper'] }, next: 14 },
  14: { goal: 'Grandma remembers.', wait: true, next: 15 },     /* a film plays (the memory of 1938), then stage 15 */
  15: { goal: 'To be continued: Uncle Roy has work for you.', wait: true, end: true },
  /* Chapter 2, "The Night of the Bells" */
  20: { goal: 'The night of the bells.', wait: true, next: 21 },     /* a film plays (the bells of 19 September 1961), then stage 21 */
  21: { goal: 'Talk to Uncle Roy at the print shop.', needs: { talk: ['roy'] }, next: 22 },
  22: { goal: 'Look at the front page from 20 September 1961.', needs: { do: ['frontpage'] }, next: 23 },
  23: { goal: 'Print the bunting with Uncle Roy.', needs: { do: ['press'] }, next: 24 },
  24: { goal: 'To be continued: twenty-three colours.', wait: true, end: true },
  /* Chapter 3, "Twenty-Three Colours" */
  30: { goal: 'Uncle Roy tells how the flag was chosen.', wait: true, next: 31 },     /* a film plays (the House at midnight, as Roy tells it), then stage 31 */
  31: { goal: 'Paint the flag with Uncle Roy.', needs: { do: ['paintflag'] }, next: 32 },
  32: { goal: 'Take the little flag to Miss Vera.', needs: { talk: ['vera'] }, next: 33 },     /* a short fade to her yard in West Kingston */
  33: { goal: 'Talk to Mum and Cliff.', needs: { talk: ['mum', 'cliff'] }, next: 34 },     /* back on the street */
  34: { goal: 'The street sings.', wait: true, next: 35 },     /* a film plays (the street at dusk, the anthem), then stage 35 */
  35: { goal: 'To be continued: the Boxing Night and the lights.', wait: true, end: true },
};

/* the looks (owner rule 13: a close-up action, engine/lookshot.js). view.p is the camera, view.look the point it looks at; say: the story lines while the thing moves;
   lines: what it means. The sounds are the shared ones (engine/look-sounds.js). */
export const LOOKS = {
  paper: { label: 'Read the paper', sound: 'paper', view: { p: [6.4, 1.5, -1.6], look: [8.6, 1.3, -3.8], fov: 42 }, act: 2.6, line: 3.2,
    say: ['Trevor unfolds the Gleaner on the veranda. The ink is still fresh.', 'The anthem is chosen. They will sing it at midnight, in three weeks.'],
    lines: ['This newspaper page is made up for the game. The real story of the anthem is in the journal.'], page: 'anthem' },
  memory: { bed: 'story', sound: 'wind', view: { p: [6.2, 1.65, -1.4], look: [8.6, 1.35, -3.8], fov: 46 }, act: 7, line: 3.4,
    say: ['Grandma looks out at the street. For a moment she is seeing another street.', 'May 1938. A street full of working people, dockworkers and street cleaners, and their children.', 'A handwritten sign. A song. Young Cissie hands water down from the veranda.', 'Then it is only the street again.'],
    lines: ['In May 1938 workers in Kingston went on strike for better pay. Cissie\'s memory is imagined.'], page: 'strike' },
  bells: { bed: 'dusk', sound: 'bell', view: { p: [-20, 9, 7], look: [4, 2, -1], fov: 56 }, act: 8, line: 3,
    say: ['19 September 1961. Night. The vote is counted: Jamaica will leave the Federation.', 'Bells begin to ring, from Negril Point to Morant Point.', 'Children beat tin cans with sticks. The whole island is making noise.', 'And downtown, the people who voted yes and the people who voted no are all awake.'],
    lines: ['Mr Dacres rang a bell that night. Miss Ivy did not.'], page: 'bells' },
  frontpage: { label: 'Look at the front page', sound: 'paper', view: { p: [-0.4, 1.5, -1.4], look: [0.2, 1.05, -4.4], fov: 40 }, act: 2.8, line: 3.2,
    say: ['Uncle Roy keeps the Gleaner of 20 September 1961. The headline says: IT\'S JAMAICA ALONE.', 'More people said no to the Federation than said yes.', 'But only four parishes had voted yes.'],
    lines: ['The vote was 251,935 against the Federation and 216,400 for it.'], page: 'federation', cast: [{ who: 'roy', clip: 'Point', line: 1 }] },
  press: { label: 'Print the bunting', sound: 'wood', view: { p: [0.2, 1.55, -1.4], look: [0.6, 1.0, -4.4], fov: 40 }, act: 3.4, line: 2.8,
    say: ['Uncle Roy inks the type. Trevor pulls the long handle, once.', 'A sheet comes off: black, gold and green.', 'By evening the street will be hung with flags.'],
    lines: [], page: 'press' },
  flagstory: { bed: 'story', sound: 'wind', view: { p: [-0.3, 1.6, -1.2], look: [0.4, 1.3, -4.4], fov: 44 }, act: 9, line: 3.2,
    say: ['Uncle Roy tells it. 20 June 1962, the House of Representatives, midnight.', 'Twenty-three colours. They had to choose three.', '"Give me any flag, but put a little Union Jack in it," said Bustamante. "Our flag must represent all our races," said Manley.', 'The first design looked like another country\'s flag. They threw it out.', 'A diagonal cross went round the House. At midnight, they all shouted "aye".'],
    lines: ['Roy tells this as the lawyer Theodore Sealy told it in his memoir. Bustamante\'s and Manley\'s words are quoted from there.'], page: 'flag' },
  paintflag: { label: 'Paint the flag', sound: 'cloth', view: { p: [0.0, 1.5, -1.4], look: [0.4, 1.1, -4.3], fov: 38 }, act: 4.4, line: 2.8,
    say: ['Two strokes of gold, corner to corner.', 'Then the black triangles, and the green. "Steady," says Roy. "The angle is the whole flag."', 'The flag goes up on the pole at the end of the street.'],
    lines: [], page: 'colours', cast: [{ who: 'roy', clip: 'Point', line: 1 }] },
  anthem: { bed: 'dusk', sound: 'wind', view: { p: [-8, 1.6, 1.8], look: [4, 2.6, -1], fov: 54 }, act: 9, line: 3.4,
    say: ['Dusk. The bunting is up and the night lights come on.', 'Cliff holds up the Scouts\' sheet. Trevor and Miss Ivy sing the first lines, out of tune.', 'The anthem was chosen, then thrown out for being written by an Englishman, then chosen again.', 'That was three weeks before the day.'],
    lines: [], page: 'anthem2' },
};

/* ---------- what ui.js shows: the title, chapters, journal and sources (the same shapes as every game) ---------- */
export const TITLE = 'Independence, 1962';
export const GAME = { id: 'independence', fiction: 'You are Trevor, ten. You are fictional, and so are your family and neighbours. Jamaica\'s independence, the flag, the anthem and the vote of 1961 were real.' };
export const CHAPTERS = [
  { id: 'paper', name: 'The Paper on the Gate', year: 'July 1962', first: 10, last: 15, caption: 'A street in Kingston · July 1962', intro: 'Dawn on the street. A paper boy runs past with the news.' },
  { id: 'bells', name: 'The Night of the Bells', year: '1961 and 1962', first: 20, last: 24, caption: 'A print shop in Kingston · July 1962', intro: 'Uncle Roy has kept a front page. He wants you to see it.' },
  { id: 'colours', name: 'Twenty-Three Colours', year: 'July 1962', first: 30, last: 35, caption: 'A street in Kingston · July 1962', intro: 'Three weeks to go, and a flag still to paint.' },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const SOURCES = {
  nlj: { name: 'National Library of Jamaica Digital Collection, "Jamaica Independence 1962"', url: 'https://nljdigital.nlj.gov.jm/' },
  opm: { name: 'Office of the Prime Minister, "The National Flag"', url: 'https://opm.gov.jm/' },
  neita: { name: 'Lance Neita, Gleaner reflections on Independence Day 1962', url: 'https://jamaica-gleaner.com/' },
  observer: { name: 'Jamaica Observer, "Last-minute rush for national symbols" (2012)', url: 'https://www.jamaicaobserver.com/' },
  gleaner61: { name: 'Daily Gleaner, 20 September 1961, the referendum result, as reported in the Gleaner\'s later retellings', url: 'https://jamaica-gleaner.com/' },
};
/* journal pages: simple (short sentences) and deeper ("Dig deeper"). Fictional people are named as fictional (CLAUDE.md rule 3). The saved sources are in docs/games/independence/sources/. */
export const JOURNAL = [
  { id: 'trevor', title: 'Trevor and his family', simple: ['You are Trevor, ten, a boy in Kingston in 1962.', 'Uncle Roy paints signs and prints. Grandma Cissie remembers 1938.', 'Cousin Cliff is fifteen and a Boy Scout.'], deeper: ['Trevor, his family and the neighbours are fictional.', 'Mum in this game is fictional.', 'Cliff in this game is fictional.', 'Aunty Pearl in this game is fictional.', 'Mr Gayle in this game is fictional.', 'Chapter 2 is downtown, where shop workers, market women and bank clerks all crowd the same pavements.', 'The street is a general picture of a Kingston street, not a real one.', 'What the neighbours say is imagined. Their hopes and worries fit what people were saying in 1962.'] },
  { id: 'anthem', title: 'The anthem', simple: ['"Jamaica, Land We Love" was chosen as the national anthem in July 1962.', 'It was chosen, thrown out, and chosen again, three weeks before independence.'], deeper: ['A public song competition began in September 1961. A song by an English bandmaster of the West India Regiment, Edward Wade, was set aside, and in the end the House chose today\'s anthem on 19 July 1962 (National Library of Jamaica; Jamaica Observer, 2012).', 'The words are by the Rev. Hugh Sherlock. The Observer says the music is by Mr and Mrs Mapletoft Poulle. The National Library of Jamaica credits the music to Robert Lightbourne. The sources differ, and the game says so.'], source: 'observer' },
  { id: 'strike', title: 'May 1938', simple: ['In May 1938 workers in Kingston went on strike for better pay.', 'It was a time of labour unrest across the Caribbean.'], deeper: ['Dockworkers and street cleaners were among those who struck in Kingston in May 1938. This game has read only a general account, not a detailed one.', 'Grandma Cissie and her memory are fictional. No real leader is shown or named.'], source: 'nlj' },
  { id: 'bells', title: 'The night of the bells', simple: ['On 19 September 1961 Jamaicans voted to leave the West Indies Federation.', 'That night bells rang across the island and children beat tin cans.'], deeper: ['Bells rang "from Negril Point to Morant Point" the night the result came in (Gleaner retellings).', 'Mr Dacres and Miss Ivy are fictional. People on the same lane really did vote different ways.'], source: 'gleaner61' },
  { id: 'federation', title: 'The Federation vote', simple: ['The West Indies Federation was a union of British Caribbean territories. Jamaica was part of it.', 'On 19 September 1961 Jamaica voted to leave it.'], deeper: ['The vote was 251,935 against and 216,400 for. Only four parishes voted yes.', 'Manley said: "The people have decided finally." Bustamante said: "We told the people the truth about the dangers of Federation and they accepted it." (Daily Gleaner, 20 September 1961, reported in later retellings.)', 'The front page you read is the one Uncle Roy kept. Its words are the real headline: IT\'S JAMAICA ALONE.'], source: 'gleaner61' },
  { id: 'press', title: 'Printing the bunting', simple: ['Printers set type by hand, one letter at a time, backwards.', 'The bunting you printed is black, gold and green.'], deeper: ['The press in the game is a stand-in, not modelled on a particular 1962 press. It is on the list of work to do.', 'Uncle Roy is fictional.'] },
  { id: 'flag', title: 'How the flag was chosen', simple: ['The flag was chosen in the House of Representatives at midnight on 20 June 1962.', 'There were twenty-three colours at first. They kept three.'], deeper: ['A first design with stripes was dropped because another country had just chosen a flag like it.', 'Bustamante and Manley each said what they wanted. Their words here come from a memoir by Theodore Sealy, told in 2012 by Lance Neita (Observer). Read them as one man\'s memory.', 'Roy\'s retelling is a staged scene. What Roy and the people in the House say is quoted only where it is marked.'], source: 'observer' },
  { id: 'colours', title: 'The colours of the flag', simple: ['The flag is a gold cross with green above and below and black on each side.', 'Black is for the strength and creativity of the people, gold for the natural wealth and beauty of sunlight, and green for hope and farming.'], deeper: ['The Office of the Prime Minister says: "The sun shineth, the land is green and the people are strong and creative." Black depicts the strength and creativity of the people, gold the natural wealth and beauty of sunlight, and green hope and agricultural resources.', 'Some older books give black as the hardships faced. The game follows the Office of the Prime Minister.'], source: 'opm' },
  { id: 'yard', title: 'A yard in West Kingston', simple: ['Many Kingston families lived in a yard: small houses round one tap and one cooking place.', 'Miss Vera irons and washes for other families.'], deeper: ['The yard in the game is a general West Kingston yard, not a real one. It follows the look of a tenement yard in a National Library of Jamaica photograph, and of the tall zinc fences in an old slide of a West Kingston lane.', 'Miss Vera, her grandson and her words are fictional.'] },
  { id: 'anthem2', title: 'Singing the anthem', simple: ['In July 1962 people learned the anthem from the radio and the sheet music.', 'Schools and Scouts taught it.'], deeper: ['The anthem you hear in the game is an instrumental recording, without singers.', 'In 1962 people heard the news on the radio. There was no television in Jamaica yet; it began in August 1963 (sources differ on the exact day).'] },
];
