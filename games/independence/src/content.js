/* Independence, 1962: the people, what they say, and the story steps (engine/story.js). Chapters 1 to 8 of the story in docs/games/independence/script.md;
   the dialogue of chapters 1 to 3 is the draft in docs/games/independence/dialogue-1-3.md, and chapters 4 to 8 follow the script (written 9 December 2026). Standard English, short lines, one idea each (rule 2). Everyone who speaks is
   fictional except the real people marked [R], whose words are only the sourced ones in the script's "Words we may use" table. */

/* the people: base is the packed body (reused from Selassie 1966, Air Jamaica 1969 and Mr Brown 1970, docs/games/independence/models.md), at is where they stand [x, z] in their first place,
   face the yaw they face, idle the clip they stand in, scale the body scale. Cliff's Boy Scout uniform is still to be made (he wears a plain shirt for now). */
export const CAST = {
  pboy: { who: 'The paper boy', base: 'sel_boy66_b_crowd', at: [-14.6, 0.3], face: -Math.PI * 0.5, idle: 'Idle', scale: 0.86, sex: 'm' },
  dacres: { who: 'Mr Dacres', base: 'sel_crowdman66', at: [-8.6, 1.5], face: Math.PI * 0.35, idle: 'IdleM', scale: 1, sex: 'm' },
  ivy: { who: 'Miss Ivy', base: 'sel_crowdwoman66', at: [-7.0, 1.9], face: -Math.PI * 0.4, idle: 'Idle', scale: 1, sex: 'f' },
  cissie: { who: 'Grandma Cissie', base: 'sel_adina66', at: [8.6, -3.8], face: 0, idle: 'OldIdle', scale: 1, sex: 'f' },
  roy: { who: 'Uncle Roy', base: 'aj_hines', at: [0.5, -3.95], face: 0, idle: 'IdleM', scale: 1, sex: 'm' },
  mum: { who: 'Mum', base: 'sel_mum66', at: [-11.0, -1.6], face: Math.PI * 0.2, idle: 'Idle', scale: 1, sex: 'f' },
  cliff: { who: 'Cliff', base: 'sel_boy66', at: [11.6, 1.0], face: -Math.PI * 0.5, idle: 'Idle', scale: 1.08, sex: 'm' },
  /* downtown (chapter 2): the other Kingston, and the bank clerk. Both are fictional. */
  pearl: { who: 'Aunty Pearl', base: 'sel_crowdwoman66_d_crowd', at: [-8.6, 3.5], face: Math.PI * 0.9, idle: 'Idle', scale: 1, sex: 'f' },
  vera: { who: 'Miss Vera', base: 'sel_crowdwoman66_c_crowd', at: [-1.0, -1.8], face: 0.4, idle: 'Idle', scale: 1, sex: 'f' },   /* the yard in West Kingston (chapter 3): fictional, a laundress */
  gayle: { who: 'Mr Gayle', base: 'sel_crowdman66_d_crowd', at: [6.6, 3.5], face: Math.PI * 0.85, idle: 'IdleM', scale: 1, sex: 'm' },
  /* chapters 4 to 8: Miss Vera's grandson, the Scout leader, the teacher of 6 August 1962, and Trevor and his grandchild in 2027. All fictional. The Scout uniform, the school
     uniform and the 2027 clothes are stand-ins (docs/games/independence/models.md); the bodies are the packed ones of Selassie 1966 and Hurricane Melissa. */
  winston: { who: 'Winston', base: 'sel_boy66_c_crowd', at: [-2.4, -1.3], face: -0.2, idle: 'Idle', scale: 0.84, sex: 'm', late: true },
  leader: { who: 'The Scout leader', base: 'sel_crowdman66_b_crowd', at: [14.0, 15.0], face: Math.PI * 0.3, idle: 'IdleM', scale: 1.02, sex: 'm', late: true },
  teacher: { who: 'Miss Campbell', base: 'sel_crowdwoman66_crowd', at: [1.4, 3.4], face: 0, idle: 'Idle', scale: 1, sex: 'f', late: true },
  oldtrev: { who: 'Grandpa Trevor', base: 'elderman2025', at: [4.4, 2.6], face: Math.PI * 0.5, idle: 'IdleM', scale: 0.97, sex: 'm', late: true, hide: ['Cap'] },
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
  winston: ['Winston hopes for a place at a big school.', 'He worries his Gran works too hard.'],
  leader: ['The Scout leader hopes every Scout is in his place.', 'He worries the wet track will spoil the march.'],
  teacher: ['Miss Campbell hopes every child stays in school.', 'She worries there are never enough desks and books.'],
  oldtrev: ['Grandpa Trevor hopes you will keep asking questions.', 'He worries that people stop asking.'],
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

/* Chapter 4, "The Boxing Night, and the Lights": the yard round the radio (4 August 1962), then the National Stadium (5 August) */
export const TALKS4 = {
  vera: [
    { who: 'Miss Vera', text: 'Roy\'s boy! Come, sit. The whole yard is here.', mood: 'happy' },
    { who: 'You', text: 'Is the fight on the radio?' },
    { who: 'Miss Vera', text: 'Bunny Grant, against the Englishman. Hush now.', mood: 'explain' },
    { who: 'You', text: 'Who will win?', mood: 'question' },
    { who: 'Miss Vera', text: 'Jamaica. It must. A present for the week.', mood: 'happy' },
  ],
  winston: [
    { who: 'Winston', text: 'Gran says sit down. I cannot sit down!', mood: 'happy' },
    { who: 'You', text: 'What do you hope for, Winston?' },
    { who: 'Winston', text: 'A place at a big school.', mood: 'calm' },
    { who: 'You', text: 'And what worries you?' },
    { who: 'Winston', text: 'That Gran works too hard for it.', mood: 'sad' },
  ],
  cliff: [
    { who: 'Cliff', text: 'You came! Hold these programmes. Do not drop one.', mood: 'explain' },
    { who: 'You', text: 'It is so full, Cliff. Everyone is here.' },
    { who: 'Cliff', text: 'Here is your ticket. Do not lose it.', mood: 'calm' },
  ],
  leader: [
    { who: 'The Scout leader', text: 'Cliff\'s cousin? Good. Bring those to the front.', mood: 'explain' },
    { who: 'You', text: 'Where are all these people from?' },
    { who: 'The Scout leader', text: 'All over the island. All over the world.', mood: 'happy' },
    { who: 'You', text: 'What do you hope for tonight, sir?' },
    { who: 'The Scout leader', text: 'That every Scout is in his place.', mood: 'calm' },
    { who: 'You', text: 'And what worries you?' },
    { who: 'The Scout leader', text: 'It rained all morning. The track is wet.', mood: 'explain' },
  ],
};
/* Chapter 6, "Monday Morning": the school (6 August 1962), then the street at night */
export const TALKS6 = {
  teacher: [
    { who: 'Miss Campbell', text: 'Good morning, Trevor! Line up with your class.', mood: 'greet' },
    { who: 'You', text: 'Why are we at school? It is the holidays.' },
    { who: 'Miss Campbell', text: 'Every school in Jamaica is doing this today.', mood: 'happy' },
    { who: 'You', text: 'What do you hope for, Miss Campbell?' },
    { who: 'Miss Campbell', text: 'That every child here stays in school.', mood: 'calm' },
    { who: 'You', text: 'And what worries you?' },
    { who: 'Miss Campbell', text: 'Desks, books, chalk. We never have enough.', mood: 'sad' },
    { who: 'Miss Campbell', text: 'But today we plant a tree. Come, Trevor.', mood: 'happy' },
  ],
  cissie: [
    { who: 'Grandma Cissie', text: 'Come and sit. Did you hear what Miss Lou said?', mood: 'calm' },
    { who: 'You', text: 'What did she say, Grandma?' },
    { who: 'Grandma Cissie', text: 'Jamaica start grow beard. Ah hope we chin can tan de strain.', mood: 'explain' },
    { who: 'You', text: 'What does that mean?' },
    { who: 'Grandma Cissie', text: 'We are grown now. Can our chin stand the strain?', mood: 'calm' },
  ],
  ivy: [
    { who: 'Miss Ivy', text: 'Lloyd leaves for England on Friday. He says there is work.', mood: 'sad' },
    { who: 'You', text: 'Will he come back?' },
    { who: 'Miss Ivy', text: 'He says yes. I only ask.', mood: 'sad' },
    { who: 'Miss Ivy', text: 'I hoped for work for every child. Lloyd needs it now.', mood: 'calm' },
  ],
};
/* Chapter 7, "Seven Years": Changeover Day, 8 September 1969, downtown (Trevor is seventeen) */
export const TALKS7 = {
  mum: [
    { who: 'Mum', text: 'Seventeen already! You got that school place, you know.', mood: 'happy' },
    { who: 'You', text: 'You hoped for it, Mum.' },
    { who: 'Mum', text: 'Seven years ago I only hoped. The money stretched, just.', mood: 'calm' },
    { who: 'You', text: 'And now? What worries you?' },
    { who: 'Mum', text: 'Today. Dollars and cents. I will count it twice.', mood: 'explain' },
  ],
  roy: [
    { who: 'Uncle Roy', text: 'Today the pounds are finished, Trevor. Dollars and cents.', mood: 'explain' },
    { who: 'You', text: 'Is it hard to learn?' },
    { who: 'Uncle Roy', text: 'They made a film to teach us. Miss Lou is in it.', mood: 'happy' },
    { who: 'Uncle Roy', text: 'And Mass Ran. Come and see what I kept for you.', mood: 'yes' },
  ],
};
/* Chapter 8, "Still Here": a school yard in 2027, the sixty-fifth year. You are Jada, Trevor's grandchild. */
export const TALKS8 = {
  oldtrev: [
    { who: 'Grandpa Trevor', text: 'Jada! Come and see this tree.', mood: 'happy' },
    { who: 'You', text: 'It is huge, Grandpa. Who planted it?' },
    { who: 'Grandpa Trevor', text: 'I did. The Monday after independence. I was ten.', mood: 'happy' },
    { who: 'You', text: 'What stayed the same since then?' },
    { who: 'Grandpa Trevor', text: 'The flag. The anthem. The sixth of August.', mood: 'explain' },
    { who: 'You', text: 'And the stadium?' },
    { who: 'Grandpa Trevor', text: 'Still there. They still fill it for the big shows.', mood: 'yes' },
    { who: 'Grandpa Trevor', text: 'Everyone hoped for something. Some got it. Some still wait.', mood: 'calm' },
  ],
};
export const TALKS8b = {
  oldtrev: [
    { who: 'You', text: 'Grandpa, the radio says "referendum". What is that?', mood: 'question' },
    { who: 'Grandpa Trevor', text: 'A vote where everyone has a say. I remember one.', mood: 'explain' },
    { who: 'You', text: 'When?' },
    { who: 'Grandpa Trevor', text: 'The night of the bells, 1961. Bells from end to end.', mood: 'happy' },
    { who: 'You', text: 'Is there another one coming?' },
    { who: 'Grandpa Trevor', text: 'People talk of a Jamaican head of state. Nobody has voted yet.', mood: 'calm' },
    { who: 'Grandpa Trevor', text: 'That one is yours to decide, Jada.', mood: 'calm' },
  ],
};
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
  winston: ['Bunny Grant! Bunny Grant!', 'Gran says I must be quiet. I cannot.'],
  leader: ['Eyes up, Scouts. Stand tall.', 'A Scout is never late.'],
  teacher: ['Line up, line up. Every class together.', 'Today we plant a tree.'],
  oldtrev: ['Sit with me under the tree.', 'Ask me anything, Jada.'],
};
/* people whose voice is not recorded yet (owner, 9 December 2026: he is choosing them). Their lines show on screen and stay silent; take a name out when its clip is added (tools/audio/independence-cast.mjs) */
export const SILENT = [];
/* what the same people say in 1969 (chapter 7): the short lines when they are not needed for the story */
export const FLAVOUR7 = {
  pearl: ['Dollars and cents now. Learn it quick!', 'I have a proper stall now. Steady work.'],
  roy: ['Pounds, shillings and pence. Finished today.', 'Everything is backwards before it is right.'],
  mum: ['Count it twice, Trevor. Count it twice.', 'Seventeen already. Where did the time go?'],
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
  35: { goal: 'Chapter 3 is done: the street has sung.', wait: true, end: true },
  /* Chapter 4, "The Boxing Night, and the Lights" */
  40: { goal: 'Join Miss Vera and Winston round the radio.', needs: { talk: ['vera', 'winston'] }, next: 41 },
  41: { goal: 'Listen to the fight.', wait: true, next: 42 },     /* a film plays (the yard round the radio, 4 August), then stage 42 */
  42: { goal: 'Find Cliff at the stadium gate.', needs: { talk: ['cliff'] }, next: 43 },     /* a short fade to the stadium, 5 August */
  43: { goal: 'Look at the ticket Cliff gave you.', needs: { do: ['ticket'] }, next: 44 },
  44: { goal: 'Take the programmes to the Scout leader.', needs: { talk: ['leader'] }, next: 45 },
  45: { goal: 'Watch from the rail.', needs: { do: ['lights'] }, next: 46 },
  46: { goal: 'Chapter 4 is done: the lights, and the hour is near.', wait: true, end: true },
  /* Chapter 5, "Midnight" */
  50: { goal: 'Midnight.', wait: true, next: 51 },     /* a film plays (the Union Jack comes down, the dark minute, the flag rises), then stage 51 */
  51: { goal: 'Chapter 5 is done: Jamaica is independent.', wait: true, end: true },
  /* Chapter 6, "Monday Morning" */
  60: { goal: 'Find Miss Campbell in the school yard.', needs: { talk: ['teacher'] }, next: 61 },
  61: { goal: 'Plant the blue mahoe.', needs: { do: ['plant'] }, next: 62 },
  62: { goal: 'Talk to Grandma and Miss Ivy tonight.', needs: { talk: ['cissie', 'ivy'] }, next: 63 },     /* a short fade to the street at night */
  63: { goal: 'Watch the bonfire.', needs: { do: ['bonfire'] }, next: 64 },
  64: { goal: 'Chapter 6 is done: Jamaica is a day old.', wait: true, end: true },
  /* Chapter 7, "Seven Years" */
  70: { goal: 'The years go by.', wait: true, next: 71 },     /* a film plays (the yard and its first television, 1963), then stage 71 */
  71: { goal: 'Talk to Mum and Uncle Roy downtown.', needs: { talk: ['mum', 'roy'] }, next: 72 },     /* a short fade to the town, 8 September 1969 */
  72: { goal: 'Look at the old note and the new dollar.', needs: { do: ['dollar'] }, next: 73 },
  73: { goal: 'Chapter 7 is done: the pounds are finished.', wait: true, end: true },
  /* Chapter 8, "Still Here" */
  80: { goal: 'A school yard, sixty-five years on.', wait: true, next: 81 },     /* a film plays (the great tree, an old man and a child), then stage 81 */
  81: { goal: 'Talk to Grandpa Trevor under the tree.', needs: { talk: ['oldtrev'] }, next: 82 },
  82: { goal: 'Look at the plaque at the foot of the tree.', needs: { do: ['plaque'] }, next: 83 },
  83: { goal: 'Ask Grandpa about the news.', needs: { talk: ['oldtrev'] }, next: 84 },
  84: { goal: 'Sing with the school.', needs: { do: ['sings'] }, next: 85 },
  85: { goal: 'The story is told: thank you for playing.', wait: true, end: true },
};

/* the looks (owner rule 13: a close-up action, engine/lookshot.js). view.p is the camera, view.look the point it looks at; say: the story lines while the thing moves;
   lines: what it means. The sounds are the shared ones (engine/look-sounds.js). */
export const LOOKS = {
  paper: { label: 'Read the paper', sound: 'paper', view: { p: [8.0, 1.5, -0.9], look: [8.6, 1.25, -4.0], fov: 44 }, act: 2.6, line: 3.2, cast: [{ who: 'cissie', clip: 'Nod', line: 1 }],
    say: ['Trevor unfolds the Gleaner for Grandma. The ink is still fresh.', 'The anthem is chosen. They will sing it at midnight, in three weeks.'],
    lines: ['This newspaper page is made up for the game. The real story of the anthem is in the journal.'], page: 'anthem' },
  memory: { bed: 'story', sound: 'murmur', view: { p: [6.2, 1.65, -1.4], look: [8.6, 1.35, -3.8], fov: 46 }, act: 7, line: 3.4, turn: [{ who: 'cissie', face: 'camera' }],
    cuts: [{ line: 1, p: [11.5, 1.7, 2.2], look: [1, 1.3, -0.3], fov: 46 }, { line: 2, p: [10.6, 1.55, -2.3], look: [5.5, 1.55, -0.8], fov: 44 }, { line: 2, after: 1.8, p: [12.2, 1.3, -6.85], look: [9.35, 1.0, -7.15], fov: 40 }, { line: 3, p: [6.2, 1.65, -1.4], look: [8.6, 1.35, -3.8], fov: 46, push: 0.06 }],   /* the 1938 street (src/memory.js), then today's again */
    say: ['Grandma looks out at the street. For a moment she is seeing another street.', 'May 1938. A street full of working people, dockworkers and street cleaners, and their children.', 'A handwritten sign. A song. Young Cissie hands water down from the veranda.', 'Then it is only the street again.'],
    lines: ['In May 1938 workers in Kingston went on strike for better pay. Cissie\'s memory is imagined.'], page: 'strike' },
  bells: { bed: 'dusk', sound: 'bell', view: { p: [-20, 9, 7], look: [4, 2, -1], fov: 56 }, act: 8, line: 3,
    cuts: [{ line: 1, p: [-6.3, 1.5, 2.1], look: [-8.2, 1.45, 3.9], fov: 44 }, { line: 2, p: [6.4, 1.35, 3.0], look: [3.6, 0.9, 1.0], fov: 42 }, { line: 3, p: [6.8, 2.1, 0.2], look: [-8, 1.2, 1.5], fov: 52 }],   /* the bell, the tins, the street awake (src/filmfolk.js) */
    say: ['19 September 1961. Night. The vote is counted: Jamaica will leave the Federation.', 'Bells begin to ring, from Negril Point to Morant Point.', 'Children beat tin cans with sticks. The whole island is making noise.', 'And downtown, the people who voted yes and the people who voted no are all awake.'],
    lines: ['Mr Dacres rang a bell that night. Miss Ivy did not.'], page: 'bells' },
  frontpage: { label: 'Look at the front page', sound: 'paper', view: { p: [0.9, 1.45, -2.3], look: [0.9, 1.1, -4.8], fov: 50 }, act: 3.0, line: 3.2, prop: 'gleaner', turn: [{ who: 'roy', yaw: Math.PI - 0.6 }],
    say: ['Uncle Roy keeps the Gleaner of 20 September 1961. The headline says: IT\'S JAMAICA ALONE.', 'More people said no to the Federation than said yes.', 'But only four parishes had voted yes.'],
    lines: ['The vote was 251,935 against the Federation and 216,400 for it.'], page: 'federation', cast: [{ who: 'roy', clip: 'Point', line: 1 }] },
  press: { label: 'Print the bunting', sound: 'wood', view: { p: [0.9, 1.45, -2.3], look: [0.9, 1.1, -4.8], fov: 50 }, act: 4.2, line: 2.8, prop: 'press', turn: [{ who: 'roy', yaw: Math.PI - 0.6 }],
    say: ['Uncle Roy inks the type. Trevor pulls the long handle, once.', 'A sheet comes off: black, gold and green.', 'By evening the street will be hung with flags.'],
    lines: [], page: 'press' },
  flagstory: { bed: 'story', sound: 'wind', view: { p: [0.5, 1.55, -1.6], look: [0.5, 1.4, -4.4], fov: 44 }, act: 9, line: 3.2, turn: [{ who: 'roy', face: 'camera' }],
    say: ['Uncle Roy tells it. 20 June 1962, the House of Representatives, midnight.', 'Twenty-three colours. They had to choose three.', '"Give me any flag, but put a little Union Jack in it," said Bustamante. "Our flag must represent all our races," said Manley.', 'The first design looked like another country\'s flag. They threw it out.', 'A diagonal cross went round the House. At midnight, they all shouted "aye".'],
    lines: ['Roy tells this as the lawyer Theodore Sealy told it in his memoir. Bustamante\'s and Manley\'s words are quoted from there.'], page: 'flag', cast: [{ who: 'roy', clip: 'TalkM1', line: 0 }, { who: 'roy', clip: 'TalkM2', line: 2 }, { who: 'roy', clip: 'Talk2', line: 4 }] },
  paintflag: { label: 'Paint the flag', sound: 'cloth', view: { p: [0.9, 1.45, -2.3], look: [0.9, 1.1, -4.8], fov: 50 }, act: 5.0, line: 2.8, prop: 'flagboard', turn: [{ who: 'roy', yaw: Math.PI - 0.6 }],
    say: ['Two strokes of gold, corner to corner.', 'Then the black triangles, and the green. "Steady," says Roy. "The angle is the whole flag."', 'Uncle Roy ties a little flag on a stick for Miss Vera.'],
    lines: [], page: 'colours', cast: [{ who: 'roy', clip: 'Point', line: 1 }] },
  anthem: { bed: 'dusk', sound: 'wind', view: { p: [-12, 1.6, 0.6], look: [-4.5, 1.7, 1.7], fov: 54 }, act: 9, line: 3.4,
    cuts: [{ line: 1, p: [-1.3, 1.45, 1.75], look: [-3.3, 1.3, 1.45], fov: 44 }, { line: 2, p: [-12, 1.6, 0.6], look: [-4.5, 1.7, 1.7], fov: 54 }], turn: [{ who: 'ivy', yaw: Math.PI * 0.5 }], cast: [{ who: 'ivy', clip: 'ListenMusic', line: 1 }],   /* Cliff's sheet held up in both hands (src/filmfolk.js sheetUp); Miss Ivy sways as she sings */
    say: ['Dusk. The bunting is up and the night lights come on.', 'Cliff holds up the Scouts\' sheet. Trevor and Miss Ivy sing the first lines, out of tune.', 'The anthem was chosen, then thrown out for being written by an Englishman, then chosen again.', 'That was three weeks before the day.'],
    lines: [], page: 'anthem2' },
  /* chapters 4 to 8 (written 9 December 2026). Every real fact here is in docs/games/independence.md, "Facts the game states". */
  fight: { bed: 'dusk', sound: 'fightwin', view: { p: [-1.3, 1.45, 1.9], look: [-1.3, 1.1, -2.0], fov: 66 }, act: 14.4, line: 3.6,
    say: ['Saturday night, 4 August 1962. The whole yard is round one radio.', 'At the new National Stadium, Jamaica\'s Bunny Grant fights Britain\'s Dave Charnley.', 'Fifteen rounds. Nobody sits down.', 'Bunny Grant wins! The yard erupts. Winston cannot stand still.'],
    lines: ['Bunny Grant won the Empire lightweight title over 15 rounds. Lance Neita called it Jamaica\'s first Independence present.'], page: 'fight', cast: [{ who: 'winston', clip: 'Cheer', line: 3 }, { who: 'vera', clip: 'Clap', line: 3 }] },
  ticket: { label: 'Look at the ticket', sound: 'paper', view: { p: [-30.45, 1.32, 15.15], look: [-29.55, 1.25, 15.2], fov: 44 }, act: 2.8, line: 3.4,
    say: ['"Jamaica\'s National Parade, Flag Raising Ceremony and Fireworks Display."', 'Sunday, 5 August 1962, at the National Stadium. Number 12956.'],
    lines: ['This ticket is drawn for the game, after a real ticket kept at the National Library of Jamaica.'], page: 'stadium', cast: [{ who: 'cliff', clip: 'Point', line: 0 }] },
  lights: { label: 'Watch from the rail', bed: 'dusk', sound: 'wind', view: { p: [0.2, 1.5, 14.0], look: [0.3, 1.9, 23.4], fov: 58 }, act: 17, line: 3.4,
    say: ['Trevor stands at the edge of the track. The stands are full.', 'Two men in good suits talk low and fast, right beside him.', 'The programme says the lights go out for one minute. One man asks: could they stay on?', 'The other, the committee chairman, will not hear of it.', '"If we can\'t trust our people with one minute without lights, we will never be able to trust them to take on Independence."'],
    lines: ['Lance Neita tells this in the Gleaner. The two men are Donald Sangster and Theodore Sealy. That Trevor overhears them is made up. The two men in the picture are stand-ins, with no faces of the real people.'], page: 'lights' },
  /* the midnight film: its lines are made when it plays (main.js midnightLines), from the hopes and worries Trevor kept */
  midnight: { bed: 'dusk', sound: 'wind', view: { p: [-1.6, 1.5, 17.6], look: [0, 5.0, 9.0], fov: 62 }, act: 70, line: 4.2, say: [], lines: [], page: 'midnight' },
  plant: { label: 'Plant the blue mahoe', sound: 'dig', view: { p: [8.9, 1.55, 4.4], look: [5.7, 1.3, 1.8], fov: 50 }, act: 11, line: 3.8,
    say: ['The flag is up and the new anthem has been sung, a little out of tune.', 'Miss Campbell hands Trevor a small blue mahoe. The whole school watches.', 'Trevor sets it in the hole and pats the earth round the roots.', 'Then come the biscuits, the drinks and the souvenir mug.'],
    lines: ['Every schoolchild in Jamaica was asked to gather at school on Monday, 6 August, for a flag, the anthem, a tree and a treat. The blue mahoe is the national tree.'], page: 'school', cast: [{ who: 'teacher', clip: 'Clap', line: 2 }] },
  bonfire: { label: 'Watch the bonfire', bed: 'dusk', sound: 'bonfire', view: { p: [5.4, 1.55, 0.0], look: [16.0, 1.9, 0.0], fov: 58 }, act: 11, line: 3.8,
    cuts: [{ line: 2, p: [10.4, 1.45, 1.4], look: [15.4, 1.1, 0], fov: 50 }],   /* closer, to see them dance */
    say: ['Night, Monday 6 August. The whole lane is out in the road.', 'All over the island, bonfires burn on the mountain peaks.', 'Here, they dance round the fire until late. Even Mr Dacres.'],
    lines: ['That night some two dozen Maroons danced in the square at Port Maria. Bonfires were lit on mountain peaks.'], page: 'bonfire', cast: [{ who: 'dacres', clip: 'Dance', line: 2 }, { who: 'ivy', clip: 'Dance', line: 2 }, { who: 'cliff', clip: 'HokeyPokey', line: 2 }, { who: 'mum', clip: 'Clap', line: 2 }] },   /* they dance, as the words say (the owner's dance clips, 12 December 2026) */
  years: { bed: 'dusk', sound: 'static', view: { p: [-1.3, 1.45, 1.9], look: [-1.3, 1.1, -2.0], fov: 66 }, act: 14.4, line: 3.6,
    say: ['August 1963. One year has gone by.', 'Miss Vera\'s yard has its first television. The whole yard crowds round it.', 'Even the dog comes to look.', 'Seven years pass like this: new songs, new dances, new schools.'],
    lines: ['Television began in Jamaica in August 1963. The sources differ on the exact day.'], page: 'tv', cast: [{ who: 'vera', clip: 'Clap', line: 1 }, { who: 'winston', clip: 'Cheer', line: 1 }] },
  dollar: { label: 'Look at the money', sound: 'coins', view: { p: [2.3, 1.6, -3.7], look: [0.98, 1.2, -4.55], fov: 50 }, act: 11, line: 3.8,
    cuts: [{ line: 2, p: [1.3, 1.5, -3.4], look: [1.3, 0.97, -4.8], fov: 38 }],   /* Uncle Roy at the sill, then close on the coins for the symbols */
    say: ['Monday, 8 September 1969. Changeover Day.', 'On the sill, Uncle Roy lays a five-shilling note from 1961 beside a new dollar.', 'The new coins carry the symbols chosen in 1962: ackee, crocodile, lignum vitae, blue mahoe, doctor bird.'],
    lines: ['The dollar shows Sir Alexander Bustamante. The notes in the game are plain stand-ins.'], page: 'money' },   /* Roy comes to the sill and lays the note down (main.js folkFor) */
  mahoe: { bed: 'story', sound: 'wind', view: { p: [0.4, 1.5, 6.2], look: [6.8, 2.8, 1.6], fov: 56 }, act: 14.4, line: 3.6,
    say: ['2027. A school yard in Kingston, sixty-five years after independence.', 'A great blue mahoe shades the yard. Someone planted it long ago.', 'An old man stops under it. His grandchild runs ahead.', 'You are Jada, his grandchild.'],
    lines: ['Jada and her grandfather are fictional.'], page: 'mahoe' },
  plaque: { label: 'Read the plaque', sound: 'wind', view: { p: [6.8, 0.8, 3.3], look: [6.8, 0.34, 2.35], fov: 34 }, act: 8, line: 3.6,
    say: ['At the foot of the tree there is a small stone. The letters are worn.', '"Planted by the children of this school, 6 August 1962."'],
    lines: ['The plaque is made up for the game.'], page: 'mahoe', cast: [{ who: 'oldtrev', clip: 'Point', line: 1 }] },
  sings: { label: 'Sing with the school', bed: 'dusk', sound: 'schoolbell', view: { p: [1.5, 1.5, 6.5], look: [6.5, 1.7, 2.0], fov: 62 }, act: 58, line: 9,
    cuts: [{ line: 1, p: [3.0, 1.3, 5.2], look: [6.0, 1.0, 2.6], fov: 44 }, { line: 2, p: [9.7, 1.55, 3.5], look: [7.2, 1.3, 1.95], fov: 44 }, { line: 3, p: [1.5, 1.5, 6.5], look: [6.5, 2.4, 2.0], fov: 62 }],   /* the school in its row, then Grandpa's hand on the trunk (src/filmfolk.js) */
    say: ['The bell rings. The whole school lines up under the tree.', 'They sing the anthem the way Trevor and Miss Ivy once did, a little out of tune.', 'Old and young, side by side. Grandpa has his hand on the trunk.', 'Sixty-five years. The flag, the song and the tree are all still here.', 'Everyone hoped for something that Monday morning. Some of it came.', 'Jamaica, land we love.'],
    lines: [], page: 'anthem2' },
};

/* ---------- what ui.js shows: the title, chapters, journal and sources (the same shapes as every game) ---------- */
export const TITLE = 'Independence, 1962';
export const GAME = { id: 'independence', fiction: 'You are Trevor, ten. You are fictional, and so are your family and neighbours. Jamaica\'s independence, the flag, the anthem and the vote of 1961 were real.' };
export const CHAPTERS = [
  { id: 'paper', name: 'The Paper on the Gate', year: 'July 1962', first: 10, last: 15, caption: 'A street in Kingston · July 1962', intro: 'Dawn on the street. A paper boy runs past with the news.' },
  { id: 'bells', name: 'The Night of the Bells', year: '1961 and 1962', first: 20, last: 24, caption: 'A print shop in Kingston · July 1962', intro: 'Uncle Roy has kept a front page. He wants you to see it.' },
  { id: 'colours', name: 'Twenty-Three Colours', year: 'July 1962', first: 30, last: 35, caption: 'A street in Kingston · July 1962', intro: 'Three weeks to go, and a flag still to paint.' },
  { id: 'boxing', name: 'The Boxing Night, and the Lights', year: 'August 1962', first: 40, last: 46, caption: 'A yard in West Kingston · 4 August 1962', intro: 'The whole yard is round one radio. Tomorrow is the stadium.' },
  { id: 'midnight', name: 'Midnight', year: '5 and 6 August 1962', first: 50, last: 51, caption: 'The National Stadium · 5 August 1962', intro: 'The flag changes at midnight.' },
  { id: 'monday', name: 'Monday Morning', year: '6 August 1962', first: 60, last: 64, caption: 'A school in Kingston · 6 August 1962', intro: 'Jamaica is a few hours old. The schools are open, in the holidays.' },
  { id: 'seven', name: 'Seven Years', year: '1963 to 1969', first: 70, last: 73, caption: 'West Kingston and downtown · 1963 to 1969', intro: 'Seven years go by. Then the money changes.' },
  { id: 'still', name: 'Still Here', year: '2027', first: 80, last: 85, caption: 'A school yard in Kingston · 2027', intro: 'Sixty-five years on. You are Jada, Trevor\'s grandchild.' },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const SOURCES = {
  nlj: { name: 'National Library of Jamaica Digital Collection, "Jamaica Independence 1962"', url: 'https://nljdigital.nlj.gov.jm/' },
  opm: { name: 'Office of the Prime Minister, "The National Flag"', url: 'https://opm.gov.jm/' },
  neita: { name: 'Lance Neita, Gleaner reflections on Independence Day 1962', url: 'https://jamaica-gleaner.com/' },
  observer: { name: 'Jamaica Observer, "Last-minute rush for national symbols" (2012)', url: 'https://www.jamaicaobserver.com/' },
  obsnight: { name: 'Jamaica Observer, "Memories of Independence night" (2022)', url: 'https://www.jamaicaobserver.com/' },
  gphoto: { name: 'Gleaner, "Photo flashback: Jamaica celebrates Independence 1962" (2021)', url: 'https://jamaica-gleaner.com/' },
  jis: { name: 'Jamaica Information Service, "Currency Changes Over the Years"', url: 'https://jis.gov.jm/' },
  ndtc: { name: 'Gleaner, the formation of the National Dance Theatre Company (2009)', url: 'https://jamaica-gleaner.com/' },
  crown: { name: 'Gleaner and Jamaica Information Service on the Republic Bill (June 2026)', url: 'https://jis.gov.jm/' },
  gleaner61: { name: 'Daily Gleaner, 20 September 1961, the referendum result, as reported in the Gleaner\'s later retellings', url: 'https://jamaica-gleaner.com/' },
};
/* journal pages: simple (short sentences) and deeper ("Dig deeper"). Fictional people are named as fictional (CLAUDE.md rule 3). The saved sources are in docs/games/independence/sources/. */
export const JOURNAL = [
  { id: 'trevor', title: 'Trevor and his family', simple: ['You are Trevor, ten, a boy in Kingston in 1962.', 'Uncle Roy paints signs and prints. Grandma Cissie remembers 1938.', 'Cousin Cliff is fifteen and a Boy Scout.'], deeper: ['Trevor, his family and the neighbours are fictional.', 'Mum in this game is fictional.', 'Cliff in this game is fictional.', 'Aunty Pearl in this game is fictional.', 'Mr Gayle in this game is fictional.', 'Chapter 2 is downtown, where shop workers, market women and bank clerks all crowd the same pavements.', 'The street is a general picture of a Kingston street, not a real one.', 'What the neighbours say is imagined. Their hopes and worries fit what people were saying in 1962.', 'Winston, Miss Vera, Miss Campbell, the Scout leader, Jada and Grandpa Trevor are fictional too.'] },
  { id: 'anthem', title: 'The anthem', simple: ['"Jamaica, Land We Love" was chosen as the national anthem in July 1962.', 'It was chosen, thrown out, and chosen again, three weeks before independence.'], deeper: ['A public song competition began in September 1961. A song by an English bandmaster of the West India Regiment, Edward Wade, was set aside, and in the end the House chose today\'s anthem on 19 July 1962 (National Library of Jamaica; Jamaica Observer, 2012).', 'The words are by the Rev. Hugh Sherlock. The Observer says the music is by Mr and Mrs Mapletoft Poulle. The National Library of Jamaica credits the music to Robert Lightbourne. The sources differ, and the game says so.'], source: 'observer' },
  { id: 'strike', title: 'May 1938', simple: ['In May 1938 workers in Kingston went on strike for better pay.', 'It was a time of labour unrest across the Caribbean.'], deeper: ['Dockworkers and street cleaners were among those who struck in Kingston in May 1938. This game has read only a general account, not a detailed one.', 'Grandma Cissie and her memory are fictional. No real leader is shown or named.'], source: 'nlj' },
  { id: 'bells', title: 'The night of the bells', simple: ['On 19 September 1961 Jamaicans voted to leave the West Indies Federation.', 'That night bells rang across the island and children beat tin cans.'], deeper: ['Bells rang "from Negril Point to Morant Point" the night the result came in (Gleaner retellings).', 'Mr Dacres and Miss Ivy are fictional. People on the same lane really did vote different ways.'], source: 'gleaner61' },
  { id: 'federation', title: 'The Federation vote', simple: ['The West Indies Federation was a union of British Caribbean territories. Jamaica was part of it.', 'On 19 September 1961 Jamaica voted to leave it.'], deeper: ['The vote was 251,935 against and 216,400 for. Only four parishes voted yes.', 'Manley said: "The people have decided finally." Bustamante said: "We told the people the truth about the dangers of Federation and they accepted it." (Daily Gleaner, 20 September 1961, reported in later retellings.)', 'The front page you read is the one Uncle Roy kept. Its words are the real headline: IT\'S JAMAICA ALONE.'], source: 'gleaner61' },
  { id: 'press', title: 'Printing the bunting', simple: ['Printers set type by hand, one letter at a time, backwards.', 'The bunting you printed is black, gold and green.'], deeper: ['The press in the game is a stand-in, not modelled on a particular 1962 press. It is on the list of work to do.', 'Uncle Roy is fictional.'] },
  { id: 'flag', title: 'How the flag was chosen', simple: ['The flag was chosen in the House of Representatives at midnight on 20 June 1962.', 'There were twenty-three colours at first. They kept three.'], deeper: ['A first design with stripes was dropped because another country had just chosen a flag like it.', 'Bustamante and Manley each said what they wanted. Their words here come from a memoir by Theodore Sealy, told in 2012 by Lance Neita (Observer). Read them as one man\'s memory.', 'Roy\'s retelling is a staged scene. What Roy and the people in the House say is quoted only where it is marked.'], source: 'observer' },
  { id: 'colours', title: 'The colours of the flag', simple: ['The flag is a gold cross with green above and below and black on each side.', 'Black is for the strength and creativity of the people, gold for the natural wealth and beauty of sunlight, and green for hope and farming.'], deeper: ['The Office of the Prime Minister says: "The sun shineth, the land is green and the people are strong and creative." Black depicts the strength and creativity of the people, gold the natural wealth and beauty of sunlight, and green hope and agricultural resources.', 'Some older books give black as the hardships faced. The game follows the Office of the Prime Minister.'], source: 'opm' },
  { id: 'yard', title: 'A yard in West Kingston', simple: ['Many Kingston families lived in a yard: small houses round one tap and one cooking place.', 'Miss Vera irons and washes for other families.'], deeper: ['The yard in the game is a general West Kingston yard, not a real one. It follows the look of a tenement yard in a National Library of Jamaica photograph, and of the tall zinc fences in an old slide of a West Kingston lane.', 'Miss Vera, her grandson and her words are fictional.'] },
  { id: 'fight', title: 'The Boxing Night', simple: ['On Saturday night, 4 August 1962, Jamaica\'s Bunny Grant beat Britain\'s Dave Charnley.', 'It was for the Empire lightweight title, over 15 rounds.'], deeper: ['The fight was at the new National Stadium, which Princess Margaret had opened that day. Lance Neita called it Jamaica\'s first Independence present (Gleaner, 2026).', 'The yard, Miss Vera, Winston and what they say are made up. No real radio commentary is used.'], source: 'neita' },
  { id: 'stadium', title: 'The National Stadium', simple: ['On Sunday evening, 5 August 1962, the stadium filled with people from all over the island and the world.', 'Boy Scouts helped as ushers.'], deeper: ['A ticket kept at the National Library of Jamaica is number 12956, to "Jamaica\'s National Parade, Flag Raising Ceremony and Fireworks Display". Trevor\'s ticket is drawn after it.', 'In the Royal Box stood Princess Margaret, Lord Snowdon, the Governor-General Sir Kenneth Blackburne, Prime Minister Sir Alexander Bustamante, the Opposition leader Norman Manley, and the US Vice-President Lyndon Johnson and Mrs Johnson (Gleaner photo caption). In the game they are shapes, not faces.', 'Three Scouts remembered the night in 2022. One said it rained heavily through the morning and the track was soaked.', 'The stadium in the game is a general picture, not a copy of the real one.'], source: 'obsnight' },
  { id: 'lights', title: 'One minute without lights', simple: ['The programme called for the stadium lights to go out for one minute while the flag was raised.', 'Someone asked if the lights could stay on. The chairman said no.'], deeper: ['Lance Neita tells it in the Gleaner in 2026. Donald Sangster quietly suggested to the committee chairman, Theodore Sealy, that the lights stay on. Sealy answered: "Mr. Sangster, if we can\'t trust our people with one minute without lights, we will never be able to trust them to take on Independence."', 'This is one columnist\'s telling. That Trevor overhears it is made up.'], source: 'neita' },
  { id: 'midnight', title: 'Midnight, 6 August 1962', simple: ['At midnight the Union Jack came down and the new flag went up.', 'The crowd sang the anthem for the first time, and cheered.'], deeper: ['The sources differ on the minutes. Lance Neita (Gleaner, 2026): the Union Jack was lowered at 11:58 pm; at 11:59 pm, in total darkness, the flag was hoisted; at midnight the lights came on. The National Library of Jamaica says the stadium went dark for one minute at 11:59 pm with only the flagstaff lit.', 'A Scout remembered in 2022 that the Union Jack was lowered, then the lights went out, then the Jamaican flag was raised and the anthem played. The game shows that order.', 'The anthem you hear is an instrumental recording. The hopes and worries in the dark are what Trevor heard in the story, in captions; they are imagined.'], source: 'neita' },
  { id: 'school', title: 'The schools on Monday', simple: ['On Monday, 6 August 1962, every schoolchild was asked to go to school.', 'They raised the flag, sang the anthem, planted a tree, and had biscuits and a souvenir mug.'], deeper: ['The Education Minister, Edwin Allen, called the children to their schools. The treats included soft drinks and ice (Lance Neita, Gleaner, 2026).', 'The blue mahoe is Jamaica\'s national tree, the lignum vitae its national flower, the ackee its national fruit and the doctor bird its national bird (National Library of Jamaica).', 'Miss Campbell and the school are made up.'], source: 'neita' },
  { id: 'bonfire', title: 'Bonfires and dancing', simple: ['On the night of 6 August, bonfires burned on mountain peaks and people danced in the streets.', 'Some Maroons danced in the square at Port Maria.'], deeper: ['Lance Neita (Gleaner, 2026) also names street dancing at Moneague and a community picnic at Above Rocks.', 'Louise Bennett, Miss Lou, said: "Jamaica start grow beard, ah hope we chin can tan de strain." Grandma Cissie\'s explanation of it is made up.'], source: 'neita' },
  { id: 'tv', title: 'The first television', simple: ['Television began in Jamaica in August 1963.', 'Before that people heard the news on the radio.'], deeper: ['The sources differ on the day: 4 August or 6 August 1963. The first television in Miss Vera\'s yard is made up.', 'The National Dance Theatre Company was formed in 1962, after the independence gala show "Roots and Rhythms".'], source: 'ndtc' },
  { id: 'money', title: 'Our new money', simple: ['On Monday, 8 September 1969, Jamaica changed to dollars and cents.', 'Before that it used pounds, shillings and pence.'], deeper: ['There were 20 shillings in a pound and 12 pence in a shilling.', 'The five new coins were 1, 5, 10, 20 and 25 cents. They carry the Jamaican coat of arms, and the five symbols chosen in 1962: ackee, crocodile, lignum vitae, blue mahoe and doctor bird.', 'The new notes were 50 cents, and 1, 2 and 10 dollars, with Garvey, Bustamante, Bogle and Gordon. The notes in the game are plain stand-ins.', 'Miss Lou, Eric Coverley and Ranny Williams (Mass Ran) helped people learn it, in a film called "Our New Money".'], source: 'jis' },
  { id: 'mahoe', title: 'The blue mahoe', simple: ['The blue mahoe is Jamaica\'s national tree.', 'In 1962 a committee chose it, along with the national flower, fruit and bird.'], deeper: ['The committee included Edna Manley (National Library of Jamaica).', 'The school, the plaque and the great tree of 2027 are made up.'], source: 'nlj' },
  { id: 'crown', title: 'Who is head of state?', simple: ['Jamaica is independent, but the King is still its head of state.', 'People have talked for years about a Jamaican head of state instead.'], deeper: ['No referendum on this has been held. The only national referendum so far was the Federation vote of 1961.', 'A bill to replace the monarch with a ceremonial president was tabled on 10 December 2024. It fell off the agenda in September 2025, when that Parliament ended. In June 2026 the Justice Minister asked MPs to revisit it.', 'It would need a two-thirds majority in both Houses, then a referendum. The parties differ on the final court: the Privy Council or the Caribbean Court of Justice.', 'This page was written in December 2026. It is still current news, so check a recent source. The game takes no side.'], source: 'crown' },
  { id: 'anthem2', title: 'Singing the anthem', simple: ['In July 1962 people learned the anthem from the radio and the sheet music.', 'Schools and Scouts taught it.'], deeper: ['The anthem you hear in the game is an instrumental recording, without singers.', 'In 1962 people heard the news on the radio. There was no television in Jamaica yet; it began in August 1963 (sources differ on the exact day).'] },
];

/* the optional Activities (engine/activities.js; owner, 5 December 2026: quizzes never stop the story). They open together when the story is finished. Every answer is in docs/games/independence.md, "Facts the game states". */
export const QUIZZES = [
  { id: 'flag', title: 'The flag and the anthem', blurb: 'Four questions about the rush of 1962.', chapter: 2, items: [
    { q: 'How many colours were suggested for the flag before three were kept?', opts: [{ t: '23', ok: true }, { t: '3' }, { t: '12' }], why: 'Twenty-three colours were suggested. Only three were kept: black, gold and green.' },
    { q: 'Why was the first flag design dropped?', opts: [{ t: 'Another country had just chosen one like it', ok: true }, { t: 'Nobody liked green' }, { t: 'It cost too much' }], why: 'A flag with stripes was dropped because Tanganyika had just chosen a similar one.' },
    { q: 'Why was the first anthem choice set aside?', opts: [{ t: 'Its composer was English', ok: true }, { t: 'It was too long' }, { t: 'It was in Latin' }], why: 'A bandmaster of the West India Regiment wrote it. The House chose Hugh Sherlock\'s words in the end.' },
    { q: 'What does black stand for on the flag?', opts: [{ t: 'The strength and creativity of the people', ok: true }, { t: 'The night' }, { t: 'The soil' }], why: 'The Office of the Prime Minister says: black depicts the strength and creativity of the people.' },
  ] },
  { id: 'august', title: 'The week of independence', blurb: 'Four questions about 4 to 6 August 1962.', chapter: 5, items: [
    { q: 'Who won the boxing match on 4 August 1962?', opts: [{ t: 'Bunny Grant', ok: true }, { t: 'Dave Charnley' }, { t: 'It was a draw' }], why: 'Bunny Grant won over 15 rounds. It was called Jamaica\'s first Independence present.' },
    { q: 'What happened at the stadium just before midnight on 5 August?', opts: [{ t: 'The lights went out for a minute while the flag rose', ok: true }, { t: 'The anthem was sung twice' }, { t: 'The gates were shut' }], why: 'The stadium went dark with only the flagstaff lit. At midnight the lights came back.' },
    { q: 'What did schoolchildren do on Monday 6 August?', opts: [{ t: 'Raised the flag, sang the anthem and planted trees', ok: true }, { t: 'Took an exam' }, { t: 'Stayed at home' }], why: 'The Education Minister asked every child to gather at school.' },
    { q: 'Which is Jamaica\'s national tree?', opts: [{ t: 'The blue mahoe', ok: true }, { t: 'The mango' }, { t: 'The coconut palm' }], why: 'A committee chose it in 1962, with the lignum vitae, the ackee and the doctor bird.' },
  ] },
  { id: 'after', title: 'After independence', blurb: 'Four questions from 1969 to today.', chapter: 7, items: [
    { q: 'When did Jamaica change to dollars and cents?', opts: [{ t: '8 September 1969', ok: true }, { t: '6 August 1962' }, { t: '1 May 1961' }], why: 'Monday 8 September 1969 was called Changeover Day.' },
    { q: 'Which of these is on the new coins?', opts: [{ t: 'The ackee and the doctor bird', ok: true }, { t: 'The King\'s face' }, { t: 'A train' }], why: 'The coins carry the symbols chosen in 1962: ackee, crocodile, lignum vitae, blue mahoe and doctor bird.' },
    { q: 'What was the only national referendum in the sources?', opts: [{ t: 'Whether Jamaica should stay in the West Indies Federation', ok: true }, { t: 'Whether to have a new flag' }, { t: 'Whether to become a republic' }], why: 'It was held on 19 September 1961.' },
    { q: 'Has Jamaica held a referendum on its head of state?', opts: [{ t: 'Not yet', ok: true }, { t: 'Yes, in 1962' }, { t: 'Yes, in 1969' }], why: 'A bill was tabled in 2024 but fell off the agenda in 2025. The sources were read in December 2026, so check the news.' },
  ] },
];
