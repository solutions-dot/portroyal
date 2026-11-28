/* games/kendal/src/content.js: everything people read. Plain words for ages 6 and up; harder detail goes in "Dig deeper".
   Rules (see docs/CONTENT.md): lines of about 12 words or fewer, one idea each; no em dashes; fictional people are named as fictional
   in their journal pages; real people only say things they could have said; hard history is told gently and honestly. */

/* ---------- chapters: the title card and the place caption of each ---------- */
export const CHAPTERS = [
  { year: 'About 1844', name: 'The slow road', title: 'About 1844', sub: 'Mass Ezra tells how people travelled, before the trains.', caption: 'The Spanish Town road, about 1844' },
  { year: '21 November 1845', name: 'The iron horse', title: '21 November 1845', sub: 'The first train in Jamaica.', caption: 'Kingston, 21 November 1845' },
  { year: 'The 1890s', name: 'Up into the hills', title: 'The 1890s', sub: 'The railway climbs the mountains.', caption: 'A hill station on the line, 1890s' },
  { year: '1 September 1957', name: 'The Sunday excursion', title: 'Sunday, 1 September 1957', sub: 'A day at the sea.', caption: 'Kingston Railway Station, 1957' },
  { year: '1 September 1957', name: 'The night train', title: 'Sunday night', sub: 'The long way home.', caption: 'On the train home, 1957' },
  { year: 'Late that night', name: 'The long night', title: 'Kendal, Manchester', sub: 'About half past eleven at night.', caption: 'Kendal, 1 September 1957' },
  { year: 'Today', name: 'We remember Kendal', title: 'Today', sub: 'Kendal, Manchester.', caption: 'Kendal, today' },
];

/* ---------- goals, who moves each step and what must be done: see steps.js (engine/story.js) ---------- */
export const CHAPTER_END = { 14: 0, 25: 1, 35: 2, 45: 3 };   /* the last stage of each chapter but the final one, and the index of the chapter it ends */

/* ---------- conversations: TALK[id](story) gives the first, full conversation; LATER[id](story) gives short lines for later visits ---------- */
const Y = 'You';
export const TALK = {
  /* ===== chapter 1: the Spanish Town road, about 1844 ===== */
  dudley: () => [
    { who: 'Mass Dudley', text: `Easy, Bess. Stand still, girl.` },
    { who: Y, text: `Is she your mule?` },
    { who: 'Mass Dudley', text: `Yes. Bess and I walk to Spanish Town market.` },
    { who: Y, text: `Is it far?` },
    { who: 'Mass Dudley', text: `More than twelve miles. Most of a day, in good weather.` },
    { who: 'Mass Dudley', text: `When it rains, this road turns to mud. Carts get stuck.` },
    { who: 'Mass Dudley', text: `People go by mule, by cart, by horse, or on foot.`, unlock: 'slowroad' },
    { who: 'Mass Dudley', text: `Everyone is slow on this road. That is how it is.` },
  ],
  cleo: () => [
    { who: 'Miss Cleo', text: `Fresh yams! Sweet potatoes! Ripe bananas!` },
    { who: Y, text: `Do you sell at the market?` },
    { who: 'Miss Cleo', text: `I am a higgler. I buy from farmers and sell in town.` },
    { who: 'Miss Cleo', text: `I carry it all on my head. Twelve miles, with a smile.`, unlock: 'higglers' },
    { who: 'Miss Cleo', text: `Women have run the markets in Jamaica for a long time.` },
  ],
  traveller: () => [
    { who: 'The traveller', text: `Good day. I walk to Spanish Town on business.` },
    { who: 'The traveller', text: `My horse is lame today. This road is hard on everyone.` },
    { who: 'The traveller', text: `Have you heard? They plan to build a railway!` },
    { who: Y, text: `What is a railway?` },
    { who: 'The traveller', text: `Iron rails, and a steam engine to pull carriages along them.` },
    { who: 'The traveller', text: `An hour to Spanish Town, they say. I have my doubts.`, unlock: 'free' },
  ],
  muleDone: () => [
    { who: 'Mass Dudley', text: `Thank you, child. Bess feels lighter already.` },
    { who: 'Mass Dudley', text: `Come. Men are working down the road. Something new.` },
    { who: 'Mass Dudley', text: `Some say a railway will help us.` },
    { who: 'Mass Dudley', text: `Some say it will take our work.` },
    { who: 'Mass Dudley', text: `What do you think?`, choices: [
      { t: 'It will help people.', set: { road: 'help' }, then: [{ who: 'Mass Dudley', text: `Maybe so. It would be much faster.` }] },
      { t: 'It might take your work.', set: { road: 'worry' }, then: [{ who: 'Mass Dudley', text: `You see far, child. I worry too.` }] },
      { t: 'I do not know yet.', set: { road: 'ask' }, then: [{ who: 'Mass Dudley', text: `That is honest. Let us go and look.` }] }] },
    { who: 'Mass Dudley', text: `Walk to the end of the road. Ask the men with poles.` },
  ],
  surveyor: () => [
    { who: 'The surveyor', text: `Mind the poles, child. I am measuring the land.` },
    { who: Y, text: `What for?` },
    { who: 'The surveyor', text: `A railway. Iron rails, from Kingston to Spanish Town.` },
    { who: 'The surveyor', text: `A steam engine will pull carriages along them.` },
    { who: 'The surveyor', text: `Two brothers named Smith began the plan.`, unlock: 'railway-plan' },
    { who: 'The surveyor', text: `Look at the men digging. The ground must be flat and straight.` },
    { who: 'The surveyor', text: `An engine cannot climb a muddy hill.` },
    { who: Y, text: `Will it be faster than a mule?` },
    { who: 'The surveyor', text: `Much faster. We hope to open next year.` },
    { who: 'The surveyor', text: `Come back for the first train. You will not forget it.` },
  ],

  /* ===== chapter 2: Kingston, 21 November 1845 ===== */
  dudley2: (S) => [
    { who: 'Mass Dudley', text: `Well, child! I came to see the iron horse.` },
    { who: 'Mass Dudley', text: `Bess stayed home. She would run a mile from that smoke!` },
    { who: 'Mass Dudley', text: S.road === 'help' ? `You said it would help people. We will see today.` : S.road === 'worry' ? `You said it might take my work. I still worry.` : `You were not sure. Neither am I!` },
    { who: 'Mass Dudley', text: `Look at that crowd. Half of Kingston is here.` },
    { who: Y, text: `Will you ride it?` },
    { who: 'Mass Dudley', text: `Not today. Today I only watch. You ride, and tell me.` },
  ],
  boy: () => [
    { who: 'The boy', text: `I am going to ride! My mother said I may!` },
    { who: 'The boy', text: `The engine is called Projector. I know all about her.` },
    { who: 'The boy', text: `She was built in a city called Manchester, in England.` },
    { who: 'The boy', text: `Then she came here on a ship, across the sea!` },
    { who: 'The boy', text: `They say she is faster than a horse!` },
  ],
  clerk: () => [
    { who: 'The clerk', text: `Tickets here! Stand behind the line, please.` },
    { who: 'The clerk', text: `First class rides in the closed carriage. It costs more.` },
    { who: 'The clerk', text: `Third class is the open carriage with benches. It costs less.` },
    { who: 'The clerk', text: `Today, the Governor rides in the company's own carriage.` },
    { who: 'The clerk', text: `Please keep back from the engine. She is hot and loud.` },
  ],
  lady: () => [
    { who: 'The lady', text: `What a grand day for Jamaica!` },
    { who: 'The lady', text: `Is it safe? Oh, I do hope it is safe.` },
    { who: 'The lady', text: `Do keep away from the engine, dear.` },
  ],
  boyRide: () => [
    { who: 'The boy', text: `Look! The people are waving at us!` },
    { who: 'The boy', text: `We are going so fast! Faster than any horse!` },
  ],

  /* ===== chapter 3: a hill station, the 1890s ===== */
  gordon: () => [
    { who: 'Mr. Gordon', text: `Welcome to the hill station, child.` },
    { who: 'Mr. Gordon', text: `The railway has climbed high. Soon it reaches Montego Bay.`, unlock: 'hills' },
    { who: 'Mr. Gordon', text: `Trains carry people, letters, and bananas.` },
    { who: 'Mr. Gordon', text: `Bananas must reach the ship within two days, or they spoil.` },
    { who: 'Mr. Gordon', text: `So the banana train never waits.`, unlock: 'bananas' },
  ],
  ruby: () => [
    { who: 'Miss Ruby', text: `Careful with those bunches! They are my whole week.` },
    { who: 'Miss Ruby', text: `I cut them this morning. The train takes them to the port.` },
    { who: 'Miss Ruby', text: `Then a ship takes them across the sea.` },
    { who: Y, text: `How did bananas travel before the railway?` },
    { who: 'Miss Ruby', text: `By mule, over rough tracks. It took much longer.` },
    { who: 'Miss Ruby', text: `The train changed everything for farmers like me.` },
    { who: 'Miss Ruby', text: `Please carry four bunches to the wagon, child.` },
  ],
  abel: () => [
    { who: 'Mr. Abel', text: `I lead the gang that keeps these rails safe.` },
    { who: 'Mr. Abel', text: `Up here the line is steep. It is a hard hill.` },
    { who: 'Mr. Abel', text: `Going up is slow work for the engine.` },
    { who: 'Mr. Abel', text: `Coming down is the danger. A heavy train wants to run.` },
    { who: 'Mr. Abel', text: `So the brakes are the most important thing on a train.` },
    { who: Y, text: `Who checks the brakes?` },
    { who: 'Mr. Abel', text: `Everyone. Every time. Without fail.` },
  ],
  ezraboy: () => [
    { who: 'Ezra', text: `I am Ezra! My father is the foreman.` },
    { who: 'Ezra', text: `When I am big, I will work on the railway.` },
    { who: 'Ezra', text: `An engine driver! Or a guard with a whistle!` },
    { who: 'Ezra', text: `I will be on the railway all my life. You will see.` },
  ],
  abel2: () => [
    { who: 'Mr. Abel', text: `The train is in. Now, a lesson.` },
    { who: 'Mr. Abel', text: `Before a train goes down the hill, we test its brakes.` },
    { who: 'Mr. Abel', text: `Walk along the train. Check three places.` },
    { who: 'Mr. Abel', text: `Then tell me what you find.` },
  ],
  abel3: () => [
    { who: 'Mr. Abel', text: `Good. Brakes that hold mean everyone gets home.` },
    { who: 'Mr. Abel', text: `Remember that, child. Always check the brakes.`, unlock: 'brakes' },
    { who: 'Mr. Abel', text: `Now the train can go on to Montego Bay. Safe and sound.` },
  ],

  /* ===== chapter 4: Kingston Railway Station, Sunday 1 September 1957 ===== */
  gran: () => [
    { who: 'Gran', text: `Good morning, my dear. Did you eat your breakfast?` },
    { who: 'Gran', text: `Today we ride the train to Montego Bay, by the sea!` },
    { who: 'Gran', text: `Our whole church is going. More than a thousand people!`, unlock: 'excursion' },
    { who: 'Gran', text: `Hold the hamper. It has our dinner. Do not drop it.` },
    { who: 'Gran', text: `Stay close to me, and we will have a lovely day.` },
  ],
  lloyd: () => [
    { who: 'Lloyd', text: `I counted the coaches. Twelve! Twelve wooden coaches!` },
    { who: 'Lloyd', text: `There are two engines at the front. I can hear them rumble.`, unlock: 'diesel' },
    { who: 'Lloyd', text: `How fast can it go? Faster than a bus?` },
    { who: Y, text: `I think so!` },
    { who: 'Lloyd', text: `I will look out of every window!` },
  ],
  ezra: () => [
    { who: 'Mass Ezra', text: `Morning, young ones. I know this line like my own hand.` },
    { who: Y, text: `Were you the boy on the hill station?` },
    { who: 'Mass Ezra', text: `Ha! That was me. I stayed on the railway all my life.`, unlock: 'ezra' },
    { who: 'Mass Ezra', text: `Back then, every engine was steam. The whistle scared the hens!` },
    { who: 'Mass Ezra', text: `Now it is diesel. But the hills are the same old hills.` },
    { who: 'Mass Ezra', text: `Going up is slow. Coming down, hold on tight, hear?` },
    { who: 'Mass Ezra', text: `Take my hand lamp. A railway child should carry a light.`, give: 'lamp' },
    { who: Y, text: `Thank you, Mass Ezra. I will look after it.` },
  ],
  guard: () => [
    { who: 'Mr. Ellis', text: `All aboard for Montego Bay! Mind the step!` },
    { who: 'Mr. Ellis', text: `It is a big train today. Please keep to your own coach.` },
    { who: 'Mr. Ellis', text: `Families with children, the back coaches are quieter.` },
  ],
  pearl: () => [
    { who: 'Miss Pearl', text: `Bun and cheese! Coconut water! Get your dinner here!` },
    { who: 'Miss Pearl', text: `It is a long ride, child. You will be hungry.` },
    { who: 'Miss Pearl', text: `Enjoy the sea! Say hello to it for me.` },
  ],
  granCoach: () => [
    { who: 'Gran', text: `Here we are. The last coach. Sit by the window.` },
    { who: 'Gran', text: `Look at the hills! We are going up and up.` },
  ],
  lloydCoach: () => [
    { who: 'Lloyd', text: `Look! We passed May Pen already!` },
    { who: 'Lloyd', text: `The engine is working hard. Listen to it puff!` },
  ],
  gran4: () => [
    { who: 'Gran', text: `What a lovely day. The sea was so blue.` },
    { who: 'Gran', text: `The sun is going down, my dear. Time to go home.` },
    { who: 'Gran', text: `The train will be full, and everyone tired and happy.` },
    { who: 'Gran', text: `Come. We will take our seats in the last coach.` },
  ],

  /* ===== chapter 5: the train home, Sunday night ===== */
  gran5: () => [
    { who: 'Gran', text: `Here we are. The last coach again. Sit by the window.` },
    { who: 'Gran', text: `What a day! My feet are tired and my heart is full.` },
    { who: 'Gran', text: `Try to sleep, my dear. It is a long ride to Kingston.` },
  ],
  lloyd5: () => [
    { who: 'Lloyd', text: `Look at all the people! Even in the aisle!` },
    { who: 'Lloyd', text: `I want to see every station. I will not sleep.` },
    { who: 'Lloyd', text: `It is so dark outside. Look at the stars!` },
  ],
  mother: () => [
    { who: 'The mother', text: `Shh, little one. Almost home.` },
    { who: 'The mother', text: `It was a lovely day. The sea was so blue.` },
    { who: 'The mother', text: `Every seat is taken tonight. Even the steps.` },
  ],
  guardNight: () => [
    { who: 'Mr. Ellis', text: `Everything is fine back here. Try to rest.` },
    { who: 'Mr. Ellis', text: `We are climbing to Greenvale. After that, the long way down.` },
  ],

  /* ===== chapter 6: the long night at Kendal ===== */
  gran6: () => [
    { who: 'Gran', text: `I am here, my dear. Are you hurt?` },
    { who: 'Gran', text: `My head is sore, but I can stand. Come here.` },
    { who: 'Gran', text: `Lloyd is here, too. Praise God, we are all together.` },
    { who: 'Gran', text: `Hear those voices? People need help. Stay close to me.` },
    { who: 'Gran', text: `Mass Ezra's lamp! Hold it up. Someone may need the light.` },
  ],
  clive: () => [
    { who: 'Mr. Clive', text: `We heard it from the hills! We ran down at once.` },
    { who: 'Mr. Clive', text: `Everyone from Kendal is coming. More every minute.` },
    { who: 'Mr. Clive', text: `Child, can you help? The nurse needs water.` },
    { who: 'Mr. Clive', text: `The pipe is by the road.` },
    { who: 'Mr. Clive', text: `Fill the bucket and take it to her.` },
  ],
  nurse: () => [
    { who: 'Nurse Gray', text: `Thank you, child. Water, please. Slowly, do not spill.` },
    { who: 'Nurse Gray', text: `Trucks will carry people to the hospitals. Mandeville, and Spaldings.` },
    { who: 'Nurse Gray', text: `Stay with the grown-ups. Keep your lamp high.` },
  ],
  dawn: () => [
    { who: 'Dawn', text: `I cannot find my mama.` },
    { who: Y, text: `Do not worry. I will help you.` },
    { who: 'Dawn', text: `She wears a blue hat. She was asleep next to me.` },
    { who: Y, text: `Hold my hand. We will go to the calling place.` },
  ],
  louise: () => [
    { who: 'Sister Louise', text: `Over here! This is where families call out names.` },
    { who: 'Sister Louise', text: `A girl in a pink dress? Wait here, dear.` },
    { who: 'Sister Louise', text: `There! Someone is calling for a little girl. Go to her, dear.` },
    { who: 'Dawn', text: `Mama! Mama!` },
    { who: 'Sister Louise', text: `Good work, child. A lamp and a kind heart help most.` },
  ],
  clive2: () => [
    { who: 'Mr. Clive', text: `Thank you, child. Kendal will not forget this night.` },
    { who: 'Mr. Clive', text: `Many people did not make it home. We will remember them.` },
    { who: 'Mr. Clive', text: `You and your Gran are safe. Thank God for that.` },
  ],
  gran66: () => [
    { who: 'Gran', text: `The sun is up, my dear. We are alive.` },
    { who: 'Gran', text: `So many people helped us. Strangers. Neighbours. God bless them.` },
    { who: 'Gran', text: `Let us never forget this night, or the people of Kendal.` },
  ],

  /* ===== chapter 7: Kendal, today ===== */
  joy: () => [
    { who: 'Miss Joy', text: `Welcome to Kendal. This is where it happened.` },
    { who: 'Miss Joy', text: `My grandmother was one of the helpers that night.` },
    { who: 'Miss Joy', text: `She ran down the hill with a lamp. Like you.` },
    { who: 'Miss Joy', text: `See the old track? The grass grows over it now.` },
    { who: 'Miss Joy', text: `Read the storyboard and the monument. Take your time.` },
  ],
  andre: (S) => [
    { who: 'Andre', text: `I came with my class. Our teacher said, remember.` },
    { who: 'Andre', text: `Why do we still talk about a train crash from long ago?`, choices: [
      { t: 'So people stay safe.', set: { why: 'safe' }, then: [{ who: 'Andre', text: `Yes. Good brakes, and no crowding. Those lessons matter.` }] },
      { t: 'To honour the people who died.', set: { why: 'honour' }, then: [{ who: 'Andre', text: `Yes. Close to two hundred people. They should be remembered.` }] },
      { t: 'To thank the helpers.', set: { why: 'thank' }, then: [{ who: 'Andre', text: `Yes. The people of Kendal ran to help. They deserve thanks.` }] }] },
    { who: 'Andre', text: `Every September first, people gather here to remember.` },
    { who: 'Andre', text: `I will tell my friends. Will you tell yours?` },
  ],
};
export const LATER = {
  dudley: (S) => [S.road === 'help' ? `You think the railway will help. We shall see.` : `Bess is stubborn today. Load her, child.`, `Mind the mud, child.`],
  cleo: () => [`Fresh yams! Sweet potatoes!`, `My head is strong. I am used to the weight.`],
  traveller: () => [`A railway! I will believe it when I see it.`],
  surveyor: () => [`Mind the poles, child.`, `Flat and straight. That is the secret of a railway.`],
  dudley2: () => [`Look at that smoke! Like a cloud on wheels.`, `You ride, child. Tell me all about it.`],
  boy: () => [`I cannot wait to get on!`, `Isn't she beautiful, the Projector?`],
  clerk: () => [`Tickets here, please.`, `Mind the line.`],
  lady: () => [`Oh, my nerves!`],
  gordon: () => [`The banana train never waits.`, `Mind the track, child.`],
  ruby: () => [`Careful with those bunches!`, `Bananas for the ship, in two days.`],
  abel: () => [`Always check the brakes.`, `Steep hill, careful train.`],
  ezraboy: () => [`I will be a driver one day!`, `Can I blow the whistle? Father says no.`],
  gran: () => [`Hold the hamper tight, my dear.`, `Stay close.`],
  lloyd: () => [`Twelve coaches! I counted!`, `Hurry up, let us find a window!`],
  ezra: () => [`Hold on tight when it goes downhill.`, `Look after that lamp.`],
  guard: () => [`Mind the step!`, `All aboard!`],
  pearl: () => [`Bun and cheese!`, `Coconut water, nice and cold!`],
  granCoach: () => [`Sit still, my dear. The train is climbing.`, `What a view!`],
  lloydCoach: () => [`I can see all the lights!`],
  gran4: () => [`What a lovely day.`],
  gran5: () => [`Rest, my dear.`, `Lean on me.`],
  lloyd5: () => [`I want to see all the stations!`, `Look at the stars!`],
  mother: () => [`Shh. Almost home.`],
  guardNight: () => [`Everything is fine.`, `Try to rest.`],
  gran6: () => [`Stay close to me.`, `Keep that lamp high, my dear.`],
  clive: () => [`Everyone is helping. Thank God.`, `The pipe is by the road.`],
  nurse: (S) => (S && S.stage === 61 && !(S.got && S.got.water) ? [`Water, please, child. The pipe is by the road.`] : [`Thank you, child. Keep it steady.`, `More water, if you can.`]),   /* S: the story (engine/story.js); she thanks you only once you have brought some */
  dawn: () => [`I want my mama.`],
  louise: () => [`Call the names! Loud and clear!`],
  clive2: () => [`Go well, child.`],
  gran66: () => [`Hold on to what we still have.`],
  joy: () => [`Take your time. There is no hurry here.`, `My grandmother never talked much about that night. But she never forgot.`],
  andre: () => [`I will tell my friends.`],
};

/* ---------- the journal: pages open as you play. Fictional people are named as such. ---------- */
export const JOURNAL = [
  { id: 'you', title: 'You in this game', simple: [`You are fictional.`, `Gran, Lloyd, Mass Ezra and the other people you meet are fictional too.`, `The railway, the Kendal crash and the helpers of Kendal are real.`],
    deeper: [`Fictional people help us tell a real story.`, `The big events here really happened. Your choices change what people say to you. They do not change what happened.`, `The colours and shapes of the trains and clothes are our best guess. We have not found photographs to copy.`, `Read the credits to see the sources.`] },
  { id: 'slowroad', title: 'Travel before trains', simple: [`Before the railway, people walked, or rode a horse or a mule.`, `Carts pulled by mules carried goods.`, `Roads were bumpy. In heavy rain they turned to mud.`, `A trip of a dozen miles took most of a day.`],
    deeper: [`Kingston and Spanish Town are about thirteen miles apart.`, `In the 1840s Spanish Town was still the capital. Kingston became the capital in 1872.`, `Mass Dudley, his mule Bess, Miss Cleo and the traveller are fictional.`] },
  { id: 'higglers', title: 'Higglers', simple: [`A higgler is a trader. Higglers buy from farmers and sell at the market.`, `Many higglers are women.`, `They carried food on their heads, over long roads.`],
    deeper: [`Higglers are still part of Jamaican life today.`, `Miss Cleo in this game is fictional.`] },
  { id: 'free', title: 'Jamaica in the 1840s', simple: [`Slavery had ended a few years before.`, `Free people worked their own land, and sold food at market.`, `A railway meant new work and new ways to travel.`],
    deeper: [`Slavery in the British Caribbean ended in 1834. Then came a time called apprenticeship, which ended in 1838.`, `Some people worried that a railway would take their work. Others hoped it would help. The game shows both feelings. The speakers are fictional.`] },
  { id: 'railway-plan', title: 'A plan for a railway', simple: [`In the early 1840s two brothers, William and David Smith, planned a railway for Jamaica.`, `The first line would run from Kingston to Spanish Town.`, `Building began in 1844.`],
    deeper: [`The first section was meant to cost £150,000. It cost £222,250.`, `The surveyor in this game is fictional.`, `These facts come from Wikipedia and the Gleaner. We still need to check them against the railway's own records.`] },
  { id: 'first-train', title: '21 November 1845', simple: [`On 21 November 1845 the first train in Jamaica carried passengers.`, `It ran from Kingston to Spanish Town.`, `Crowds watched. Bands played.`, `The ride took about an hour. The trip back was faster: about forty minutes.`],
    deeper: [`Jamaica was the first British colony to have a railway.`, `The Governor, Lord Elgin, rode the first train. Soldiers of the 1st West India Regiment played music.`, `The train stopped at the new bridge over the Rio Cobre to take on water. On the way back it reached about 30 miles an hour.`, `The newspaper of the day called it a gratifying example of colonial enterprise.`, `The boy, the clerk, the lady and Mass Dudley in this game are fictional. The Governor says nothing, because we do not know his words.`] },
  { id: 'projector', title: 'The Projector', simple: [`The Projector was a steam engine.`, `Boiling water made steam. The steam pushed pistons, and the pistons turned the wheels.`, `She was built in Manchester, in England.`],
    deeper: [`Two engines, the Projector and the Patriot, were built by Sharp Brothers of Manchester in 1844.`, `One source says the Projector was named after William Smith, who started the railway.`, `The first engines pulled eight or ten carriages.`] },
  { id: 'hills', title: 'The railway climbs', simple: [`The railway grew. It reached Old Harbour in 1869, and Porus in 1885.`, `In the 1890s it reached Montego Bay, on the north coast.`, `In 1900 the government took charge of the railway.`],
    deeper: [`Sources differ on the year the line reached Montego Bay: some say 1894, others 1895.`, `Another line ran from Bog Walk to Port Antonio, finished in 1896.`, `The line climbs through the hills. Near Kendal the line reaches a summit about 1,700 feet above the sea. The steepest part rises one foot in every thirty.`, `The people at the hill station are fictional.`] },
  { id: 'bananas', title: 'Banana trains', simple: [`Bananas were a big crop.`, `Farmers cut them, and the railway carried them to the ports.`, `They had to reach a ship within two days.`],
    deeper: [`In 1880 about 330,000 stems of bananas went by rail. By 1930 it was about 24 million.`, `Mr. Gordon, Miss Ruby, Mr. Abel and Ezra are fictional.`] },
  { id: 'brakes', title: 'Why brakes matter', simple: [`A heavy train going downhill wants to run faster.`, `The brakes must hold it back.`, `Railway workers check the brakes before every trip down a hill.`],
    deeper: [`Rail crashes are rare, but they can be terrible. A crash at Balaclava on 30 July 1938 killed 32 people. This comes from one source.`, `Mr. Abel is fictional.`] },
  { id: 'ezra', title: 'Mass Ezra', simple: [`Mass Ezra is fictional.`, `He is the boy you met at the hill station, many years later.`, `In this game he tells the stories of the railway.`],
    deeper: [`"Mass" is a respectful way to call an older man in Jamaica.`, `Many railway families worked on the line for generations. Ezra shows them.`] },
  { id: 'excursion', title: 'The church excursion', simple: [`On Sunday 1 September 1957 a church group went by train from Kingston to Montego Bay.`, `They were the Holy Name Society of St. Anne's Roman Catholic Church, and their friends.`, `About 1,600 people made the trip.`],
    deeper: [`Church excursions by train were popular days out.`, `Gran, Lloyd and the other people in this game are fictional. They stand for the families who were there.`, `The names of real passengers, and what they said, are not used.`] },
  { id: 'diesel', title: 'The 1957 train', simple: [`The train had two diesel engines at the front.`, `It pulled twelve wooden coaches.`, `Each coach was meant to carry 80 people. Many carried more than 130.`],
    deeper: [`Diesel engines burn diesel fuel, not coal. They had come to Jamaica's railway in the 1950s.`, `The number in each coach is from the Gleaner: 130 to 150 people. The limit was 80.`, `Our trains are our best guess of how they looked.`] },
  { id: 'mento', title: 'Mento music', simple: [`Mento is Jamaican folk music.`, `A mento band plays a banjo, a guitar and a rumba box.`, `A rumba box is a big thumb piano you sit on.`, `It was very popular in the 1950s.`],
    deeper: [`This comes from general knowledge. We have not found a source that says a mento band played on the beach that day.`, `The band on the beach is fictional.`] },
  { id: 'greenvale', title: 'Greenvale', simple: [`Greenvale is a station high in the hills.`, `It is the highest station on the Montego Bay line.`, `After Greenvale, trains go downhill toward Kendal.`],
    deeper: [`One source gives its height as 1,890 feet above the sea.`, `Going downhill, a train depends on its brakes.`] },
  { id: 'crash', title: 'What happened at Kendal', simple: [`On the way home, late that night, the train ran downhill near Kendal.`, `Three whistle blasts sounded. The train went faster and then left the rails on a curve.`, `Eight of the twelve coaches were wrecked.`, `The last two coaches stayed on the track.`],
    deeper: [`This was about half past eleven at night. Some sources say ten past eleven.`, `Some say the train was going about 55 miles an hour at the foot of the slope.`, `Some coaches fell into a gully. One coach ran on for about a quarter of a mile before it stopped.`, `This is the worst rail disaster in the history of Jamaica.`] },
  { id: 'cause', title: 'Why it happened', simple: [`After the crash, a Commission of Enquiry looked for the reason.`, `It found that a brake valve had been closed.`, `It also found that the train was too full.`, `And its brakes had not been looked after well.`, `Many things went wrong together.`],
    deeper: [`The valve is called an angled wheel cock. It was shut, so the brakes did not work as they should.`, `The enquiry said it could not be sure how. Some people said someone may have meddled with it. Others said it was wrong from the start. The game does not decide.`, `The enquiry also found problems in the whole Jamaica Government Railway.`] },
  { id: 'helpers', title: 'The helpers of Kendal', simple: [`Hundreds of people from the area ran to help.`, `They came in the dark with torches and lamps.`, `Passing cars and trucks carried people to hospitals in Mandeville, Spaldings and May Pen.`, `Doctors and nurses asked for volunteers and for blood.`],
    deeper: [`There was no electric light near the crash.`, `Nurse Gray, Mr. Clive, Sister Louise and Dawn are fictional. They stand for the many real helpers.`, `The monument at Kendal also thanks the people who helped.`] },
  { id: 'toll', title: 'How many people', simple: [`Close to 200 people died.`, `About 700 were hurt.`, `Many families lost loved ones.`],
    deeper: [`The number most often given is 187 dead. Other sources say 175, 178 or 200.`, `The monument lists 177 names. Some people could not be named.`, `Reports of the number hurt vary between 400 and 700.`] },
  { id: 'mourning', title: 'After the crash', simple: [`Friday 8 September 1957 was a National Day of Mourning.`, `Many of the dead were buried together near the track.`, `The railway replaced all its wooden coaches with metal ones.`],
    deeper: [`Sir Hugh Foot, the Governor, visited the church and put up a plaque.`, `The Jamaica Government Railway was reorganised. In 1960 it became the Jamaica Railway Corporation.`, `Passengers trusted the railway less after the crash.`] },
  { id: 'remember', title: 'Remembering Kendal', simple: [`Every 1 September, people remember the Kendal crash.`, `In 2025 a monument was unveiled at the site. It has the names of 177 people.`, `It also thanks the helpers and remembers the survivors.`],
    deeper: [`In 2017 the government named 1 September a day of remembrance. In 2024 the Governor-General made it a National Day of Remembrance for ever.`, `People plan a museum and a memorial park for the 70th anniversary in 2027.`, `The words on the monument in this game are our own. We do not know the real words.`, `Miss Joy and Andre are fictional.`] },
  { id: 'railend', title: 'The trains stop', simple: [`Roads and cars grew more important.`, `Passenger trains in Jamaica stopped in 1992.`, `Some lines still carry goods, like bauxite.`],
    deeper: [`A short passenger service returned in 2011 between May Pen and Linstead. It stopped in 2012.`, `Many people still hope trains will run again.`] },
  { id: 'journey', title: 'Your journey', simple: [`You finished the story.`], deeper: [`Your choices did not change what really happened. They show how you took part in it.`] },
];

/* the mood of each spoken line (engine/gesture.js, docs/ENGINE.md "Dialogue cast"): keyed by the line's text, as the voice clips are. A line not listed is read
   from its words (a question mark, "yes", "no", "thank", a greeting) or told calmly. */
export const LINE_MOOD = {};
