/* games/tivoli/src/content.js: every word the player reads in the story, in one place (the same idea as Kendal's content.js).
   Rules (CLAUDE.md): short lines, about 12 words or fewer, one idea each; plain words for ages 6 and up; no em dashes; every fact comes from the Research tables in
   docs/games/tivoli.md; real people say nothing (they appear only as facts in the journal); every fictional person is named as fictional in the journal.
   The framing (proposed, to be confirmed by the owner): the elder is Ivy, in 2010 a grandmother. In the early chapters you walk through her memories as a child. */

export const CHAPTERS = [
  { id: 1, name: 'Back-o-Wall', when: 'Before the 1960s', line: 'A crowded part of West Kingston, through Ivy’s eyes.', playable: true },
  { id: 2, name: 'The new Tivoli', when: 'The 1960s', line: 'New homes are built where Back-o-Wall stood.', playable: true },
  { id: 3, name: 'Politics and power', when: 'About 1980, and after', line: 'Football, dance, and politics that turned rough.', playable: true },
  { id: 4, name: 'May 2010: before', when: 'Sunday 23 May 2010', line: 'Barricades, a state of emergency, and a family waiting.', playable: true },
  { id: 5, name: 'May 2010: the day', when: 'Monday 24 May 2010', line: 'A loud day. You watch from a window.', playable: true },
  { id: 6, name: 'After', when: 'May 2010 and after', line: 'Finding people. Funerals. The inquiries.', playable: true },
  { id: 7, name: 'The report', when: '2016 and 2017', line: 'What the Commission found, and the disagreement.', playable: true },
  { id: 8, name: 'Today', when: 'Now', line: 'Murals, dance and football. And remembering.', playable: true },
];

/* ---------- Chapter 1: Back-o-Wall. All three people are fictional. The place is imagined (we have no photographs or oral histories yet); the journal says so. ---------- */
export const CH1 = {
  start: ['Gran Ivy remembers.', 'Walk through her memory of Back-o-Wall.', 'Ivy was a girl then.'],
  goals: ['Talk to Ivy in the yard.', 'Talk to Ivy’s gran.', 'Talk to Mass Roy in the lane.', 'Walk to the end of the lane.'],
  talk: {
    ivy: [
      { who: 'Ivy', text: 'Hello! I am Ivy. This is my yard.' },
      { who: 'You', text: 'Hello Ivy. What is this place?' },
      { who: 'Ivy', text: 'This is Back-o-Wall. Lots of families live here.' },
      { who: 'Ivy', text: 'Gran and I live in that house.' },
      { who: 'Ivy', text: 'Gran says the Government owns this land.', unlock: 'backowall' },
    ],
    pearl: [
      { who: 'Miss Pearl', text: 'Mind the step, child. It is a crowded yard.' },
      { who: 'Miss Pearl', text: 'We built this house ourselves, board by board.' },
      { who: 'You', text: 'Is it hard to find a home?' },
      { who: 'Miss Pearl', text: 'Very hard. There are not enough homes in Kingston.' },
      { who: 'Miss Pearl', text: 'Mind how you go, child.' },
    ],
    roy: [
      { who: 'Mass Roy', text: 'Have you heard? The Government wants this land.' },
      { who: 'Mass Roy', text: 'They say they will clear Back-o-Wall.' },
      { who: 'You', text: 'Where will everyone go?' },
      { who: 'Mass Roy', text: 'Nobody knows. Nobody has told us.' },
      { who: 'Mass Roy', text: 'But we look after each other here.', unlock: 'clearance' },
    ],
  },
  later: {
    ivy: ['I hope Gran is not worried.', 'Gran is brave, but she is thinking hard.'],
    pearl: ['We have each other.', 'Mind the step, child.'],
    roy: ['Whatever happens, we stay together.'],
  },
  end: {
    title: 'Back-o-Wall',
    lines: ['In 1963 the Government began to clear Back-o-Wall.', 'The last part was cleared on 12 July 1966.', 'Ivy, her gran and Mass Roy are made up.', 'What happened to Back-o-Wall was real.'],
  },
};

/* ---------- Chapter 2: the new Tivoli Gardens, 1960s. Ivy, Miss Pearl and Mr Clarke are fictional. The place is a general picture (newtivoli.js).
   Facts (docs/games/tivoli.md, Research): built in the 1960s where Back-o-Wall stood; homes by the Ministry of Housing; the West Kingston Trust paid for a clinic, a creche,
   schools and a community centre with drama, singing and a steel band; some say the clearing left many families homeless. Every talk works in any order. ---------- */
export const CH2 = {
  start: ['Gran Ivy remembers.', 'A few years later. A new place called Tivoli Gardens.', 'Ivy and her gran have a new home.'],
  goals: ['Talk to Ivy on the path.', 'Talk to Ivy’s gran by the flats.', 'Talk to Mr Clarke by the community centre.', 'Go to the community centre door.'],
  talk: {
    ivy: [
      { who: 'Ivy', text: 'Look! We live here now.' },
      { who: 'You', text: 'Where is this?' },
      { who: 'Ivy', text: 'Tivoli Gardens. It is new.' },
      { who: 'Ivy', text: 'It was built where Back-o-Wall used to be.', unlock: 'newtivoli' },
      { who: 'Ivy', text: 'Our flat is upstairs. I can see the whole yard!' },
    ],
    pearl: [
      { who: 'Miss Pearl', text: 'Hello, child. Our new home is in this block.' },
      { who: 'Miss Pearl', text: 'The Government built these flats.' },
      { who: 'You', text: 'Did everyone from Back-o-Wall get a flat?' },
      { who: 'Miss Pearl', text: 'No. Some people say many families had nowhere to go.' },
      { who: 'Miss Pearl', text: 'I think of our old neighbours every day.' },
    ],
    clarke: [
      { who: 'Mr Clarke', text: 'Welcome to the community centre!' },
      { who: 'Mr Clarke', text: 'Here we have drama, singing and a steel band.' },
      { who: 'You', text: 'What else is here?' },
      { who: 'Mr Clarke', text: 'A clinic, a crèche for babies, and schools.' },
      { who: 'Mr Clarke', text: 'Come inside and hear the band practise.' },
    ],
  },
  later: {
    ivy: ['Gran says I must be good in the new place.', 'I like the trees. They are small now.'],
    pearl: ['It is a nice flat. But I miss the old yard.', 'Mind the stairs, child.'],
    clarke: ['The door is just there.', 'Everyone is welcome here.'],
  },
  end: {
    title: 'The new Tivoli',
    lines: ['Tivoli Gardens was built in the 1960s.', 'It had new homes, a clinic, a crèche, schools and a community centre.', 'People still disagree about the clearing that came first.', 'Ivy, her gran and Mr Clarke are made up.'],
  },
};

/* ---------- Chapter 4: Sunday 23 May 2010, the day before. You are Ivy's grandchild (fictional). Gran Ivy, Miss Dawn and Mr Brown are fictional. The street is made up.
   Facts (journal pages "The man the US wanted" and "Monday 24 May 2010"): the US asked for Christopher Coke in 2009; the Government agreed on 18 May 2010;
   a state of emergency was declared on 23 May 2010; barricades blocked the entrances before the operation. Who built the barricades is not stated: our sources do not say. ---------- */
export const CH4 = {
  start: ['Sunday 23 May 2010.', 'You live in Tivoli Gardens with Gran Ivy.', 'The girl from Back-o-Wall is a grandmother now.'],
  goals: ['Talk to Mr Brown near the bus stop.', 'Talk to Miss Dawn at the shop.', 'Talk to Gran Ivy by the gate.', 'Go home through the gate.'],
  talk: {
    gran: [
      { who: 'Gran Ivy', text: 'There you are! Stay close to me today.' },
      { who: 'You', text: 'Why, Gran?' },
      { who: 'Gran Ivy', text: 'The radio says there is a state of emergency.' },
      { who: 'Gran Ivy', text: 'Police and soldiers have extra powers now.' },
      { who: 'Gran Ivy', text: 'Soon we go inside and stay together.' },
    ],
    dawn: [
      { who: 'Miss Dawn', text: 'Hello, darling. How is your Gran?' },
      { who: 'You', text: 'She is worried. What is happening?' },
      { who: 'Miss Dawn', text: 'The United States wants a man from here.' },
      { who: 'Miss Dawn', text: 'Last week the Government agreed to send him.', unlock: 'extradition' },
      { who: 'Miss Dawn', text: 'I am closing the shop early. Take care.' },
    ],
    brown: [
      { who: 'Mr Brown', text: 'Look down the road, youngster.' },
      { who: 'Mr Brown', text: 'Barricades block the way in now.' },
      { who: 'You', text: 'Who put them there?' },
      { who: 'Mr Brown', text: 'People will argue about that for years.' },
      { who: 'Mr Brown', text: 'Keep away from them. Stay with your Gran.' },
    ],
  },
  later: {
    gran: ['Not long now, then we go in.', 'Hold my hand when we cross.'],
    dawn: ['Go on home, darling.', 'Tell your Gran I said hello.'],
    brown: ['Keep away from the barricade.', 'Go home safe.'],
  },
  end: {
    title: 'May 2010: before',
    lines: ['On 23 May 2010 the Government declared a state of emergency.', 'Barricades blocked the roads into Tivoli Gardens.', 'The next day, soldiers and police went in.', 'Gran Ivy, Miss Dawn and Mr Brown are made up.'],
  },
};

/* ---------- Chapter 6: after, a few days later, in the courtyard by the community centre (the chapter 2 place in 2010). Gran Ivy, Mr Brown and Pastor Grant are fictional.
   Facts (journal pages "Monday 24 May 2010" and "After"): about 70 civilians and one soldier died; many people were held for days (the Public Defender said over 10,000,
   some for up to a week); the Government later paid grants for burials and damage; a Commission of Enquiry looked at what happened. Told gently: nobody is shown hurt. ---------- */
export const CH6 = {
  start: ['A few days later.', 'Tivoli Gardens is quiet again.', 'Gran Ivy takes you to the community centre.'],
  goals: ['Talk to Gran Ivy on the path.', 'Talk to Mr Brown by the flats.', 'Talk to Pastor Grant by the community centre.', 'Go into the community centre.'],
  talk: {
    gran: [
      { who: 'Gran Ivy', text: 'The noise has stopped now.' },
      { who: 'You', text: 'Is everyone all right, Gran?' },
      { who: 'Gran Ivy', text: 'No, darling. Many people died.' },
      { who: 'Gran Ivy', text: 'Some of them were our neighbours.', unlock: 'day' },
      { who: 'Gran Ivy', text: 'We will remember them together.' },
    ],
    brown: [
      { who: 'Mr Brown', text: 'My son was taken away for questioning.' },
      { who: 'Mr Brown', text: 'Many people were held for days.' },
      { who: 'You', text: 'Will he come home?' },
      { who: 'Mr Brown', text: 'They say he will be let go soon.' },
      { who: 'Mr Brown', text: 'I am waiting here for news.' },
    ],
    pastor: [
      { who: 'Pastor Grant', text: 'Hello, child. We are helping families here.' },
      { who: 'Pastor Grant', text: 'Some families are planning funerals.' },
      { who: 'You', text: 'Will people find out what happened?' },
      { who: 'Pastor Grant', text: 'Families are asking for answers.' },
      { who: 'Pastor Grant', text: 'Finding the truth can take a long time.', unlock: 'after' },
    ],
  },
  later: {
    gran: ['Stay close, darling.', 'We look after each other.'],
    brown: ['I will wait as long as it takes.', 'Thank you for asking, youngster.'],
    pastor: ['Go in. There is food and water inside.', 'You are welcome here.'],
  },
  end: {
    title: 'After',
    lines: ['About 70 people died in Tivoli Gardens. One soldier died too.', 'Many people were held for days.', 'Families asked what happened. A Commission of Enquiry looked into it later.', 'Gran Ivy, Mr Brown and Pastor Grant are made up.'],
  },
};

/* ---------- Chapter 3: about 1980, the same courtyard. Ivy (grown up), Mass Roy (older now) and Coach Davis are fictional.
   Facts (Research): Edward Seaga said Tivoli thrived for about four years and that violence over politics changed it from the mid-1970s, and that gangs took hold in the
   late 1990s (his own account, attributed); a "garrison" is a political stronghold controlled by one party (Gleaner), and a critic calls Tivoli the first;
   Tivoli Gardens Football Club started in 1970 and the Tivoli Dance Troupe in 1976; the US asked for Christopher Coke in 2009. ---------- */
export const CH3 = {
  start: ['Gran Ivy remembers.', 'About 1980. Ivy is grown up now.', 'Tivoli Gardens is her home.'],
  goals: ['Talk to Ivy on the path.', 'Talk to Mass Roy by the flats.', 'Talk to Coach Davis by the community centre.', 'Go to the community centre door.'],
  talk: {
    ivy: [
      { who: 'Ivy', text: 'Hello again! I am all grown up now.' },
      { who: 'Ivy', text: 'There is football, dancing and music here.' },
      { who: 'You', text: 'Is it a happy place?' },
      { who: 'Ivy', text: 'Mostly. But election time can be frightening.' },
      { who: 'Ivy', text: 'Some people fight over politics. Some get hurt.' },
    ],
    roy: [
      { who: 'Mass Roy', text: 'You remember me? From Back-o-Wall?' },
      { who: 'Mass Roy', text: 'Politics is very strong in this area.' },
      { who: 'Mass Roy', text: 'Some people call a place like this a garrison.' },
      { who: 'You', text: 'What is a garrison?' },
      { who: 'Mass Roy', text: 'A place where almost everyone backs one party.', unlock: 'politics' },
      { who: 'Mass Roy', text: 'That can bring help. It can also bring trouble.' },
    ],
    coach: [
      { who: 'Coach Davis', text: 'Hello! We train for the next match today.' },
      { who: 'Coach Davis', text: 'Tivoli Gardens Football Club started in 1970.' },
      { who: 'You', text: 'Can I play?' },
      { who: 'Coach Davis', text: 'Of course. Sport keeps young people together.' },
      { who: 'Coach Davis', text: 'Come and watch the dance troupe too.' },
    ],
  },
  later: {
    ivy: ['I want my children to grow up safe.', 'Go and enjoy yourself.'],
    roy: ['Keep your head, child.', 'We have seen hard times before.'],
    coach: ['Practise every day!', 'The door is just there.'],
  },
  end: {
    title: 'Politics and power',
    lines: ['Edward Seaga said fights over politics changed Tivoli from the mid-1970s.', 'He said gangs took hold in the late 1990s.', 'In 2009 the United States asked Jamaica to send it Christopher Coke.', 'Ivy, Mass Roy and Coach Davis are made up.'],
  },
};

/* ---------- Chapter 7: June 2016, the same courtyard. Gran Ivy, Mr Brown and Pastor Grant are fictional.
   Facts (Research, "The Commission"): the report was given to Parliament on 15 June 2016, about 900 pages, 51 recommendations; it found police may have killed people
   unlawfully and said residents should get an apology and compensation; a Defence Force lawyer said it should have held some residents to blame; a police review in 2017
   cleared the five officers it named; the Prime Minister apologised in Parliament in December 2017 ("We are truly sorry for the pain and loss that occurred"). ---------- */
export const CH7 = {
  start: ['June 2016.', 'Six years after May 2010.', 'A report about what happened is out at last.'],
  goals: ['Talk to Gran Ivy on the path.', 'Talk to Mr Brown by the flats.', 'Talk to Pastor Grant by the community centre.', 'Go into the community centre.'],
  talk: {
    gran: [
      { who: 'Gran Ivy', text: 'The Commission of Enquiry has finished its report.' },
      { who: 'Gran Ivy', text: 'They listened to many people from here.' },
      { who: 'You', text: 'What did it say?' },
      { who: 'Gran Ivy', text: 'It said some police may have killed people unlawfully.' },
      { who: 'Gran Ivy', text: 'It said we should get an apology and money.', unlock: 'dispute' },
    ],
    brown: [
      { who: 'Mr Brown', text: 'Not everyone agrees with the report.' },
      { who: 'Mr Brown', text: 'A lawyer for the army said it should blame some residents too.' },
      { who: 'You', text: 'Who is right?' },
      { who: 'Mr Brown', text: 'People still disagree. Read it all and think.' },
      { who: 'Mr Brown', text: 'Later, a police review cleared the officers it named.' },
    ],
    pastor: [
      { who: 'Pastor Grant', text: 'In December 2017 there was more news.' },
      { who: 'Pastor Grant', text: 'The Prime Minister said sorry in Parliament.' },
      { who: 'Pastor Grant', text: 'His words were these.' },
      { who: 'Pastor Grant', text: '“We are truly sorry for the pain and loss that occurred.”' },
      { who: 'You', text: 'Does sorry help?' },
      { who: 'Pastor Grant', text: 'A little. Many families still want justice.', unlock: 'after' },
    ],
  },
  later: {
    gran: ['Reading it brought it all back.', 'We keep their names in our hearts.'],
    brown: ['My son came home. Others did not.', 'Keep asking questions, youngster.'],
    pastor: ['Come in. We are reading the report together.', 'You are welcome here.'],
  },
  end: {
    title: 'The report',
    lines: ['On 15 June 2016 the Commission’s report went to Parliament.', 'It made 51 recommendations.', 'In December 2017 the Prime Minister said sorry.', 'People still disagree about what happened.', 'Gran Ivy, Mr Brown and Pastor Grant are made up.'],
  },
};

/* ---------- Chapter 8: today, the same courtyard with murals. Gran Ivy, the painter Andre and Kemesha are fictional; the murals are our own designs.
   Facts (Research, "Today"): the Tivoli Mural Project began in 2022, with murals about hope and new beginnings (Observer, 2 June 2024); the Tivoli Dance Troupe,
   linked to Tivoli Gardens High School, began in 1976 (Observer, 27 June 2024); Tivoli Gardens Football Club began in 1970 and has won Jamaica's top league several
   times (Wikipedia); in 2020 the Public Defender said nobody in the police or the army had been held to account (Gleaner, 24 May 2020). ---------- */
export const CH8 = {
  start: ['Today.', 'You are grown up now.', 'You come home to visit Gran Ivy.'],
  goals: ['Talk to Gran Ivy on the path.', 'Talk to Andre by the murals.', 'Talk to Kemesha by the community centre.', 'Walk to the community centre.'],
  talk: {
    gran: [
      { who: 'Gran Ivy', text: 'Look how much has changed, darling.' },
      { who: 'Gran Ivy', text: 'I saw Back-o-Wall, the new flats, and May 2010.' },
      { who: 'You', text: 'What do you hope for now?' },
      { who: 'Gran Ivy', text: 'That children here grow up safe and proud.' },
      { who: 'Gran Ivy', text: 'And that we never forget the people we lost.', unlock: 'today' },
    ],
    andre: [
      { who: 'Andre', text: 'Do you like the murals?' },
      { who: 'Andre', text: 'Artists began painting walls here in 2022.' },
      { who: 'Andre', text: 'The pictures are about hope and new beginnings.' },
      { who: 'You', text: 'Why paint here?' },
      { who: 'Andre', text: 'Bright walls make people smile on the way home.' },
    ],
    kemesha: [
      { who: 'Kemesha', text: 'Hi! I dance with the Tivoli Dance Troupe.' },
      { who: 'Kemesha', text: 'The troupe started in 1976!' },
      { who: 'You', text: 'Is it hard?' },
      { who: 'Kemesha', text: 'Yes. But it makes me strong.' },
      { who: 'Kemesha', text: 'And our football club is famous too!' },
    ],
  },
  later: {
    gran: ['Walk with me a while.', 'I am glad you came home.'],
    andre: ['Come back when the next wall is done.', 'Every wall tells a story.'],
    kemesha: ['Come and see our show!', 'Practise, practise, practise.'],
  },
  end: {
    title: 'Today',
    lines: ['Tivoli Gardens is still home to many families.', 'People remember May 2010. Some families say they still wait for justice.', 'Artists, dancers and footballers show another side of Tivoli.', 'Gran Ivy and her family are made up. Their history is real.', 'Thank you for playing. You can read your journey in the Journal.'],
  },
};

/* ---------- The journal. simple: for everyone. deeper: "Dig deeper", for older readers. Pages are listed in the order they are written here. ---------- */
export const JOURNAL = [
  { id: 'backowall', title: 'Back-o-Wall', from: 1,
    simple: ['Back-o-Wall was a crowded part of West Kingston.', 'Families built homes of zinc and board.', 'Many Rastafari lived there, and many other families.'],
    deeper: ['People disagree about how many lived there.', 'Edward Seaga said about 1,500 people lived on 40 acres.', 'Historian Clinton Hutton said about 2,300 huts were bulldozed between 1963 and 1966.', 'Jamaica did not have enough homes for ordinary people. Hutton says that is part of this story.', 'Ivy, Miss Pearl and Mass Roy in this game are fictional. We have no photographs or memories to copy, so the scenes are our own imagining.'] },
  { id: 'clearance', title: 'The clearing', from: 1,
    simple: ['In 1963 the Government began to clear Back-o-Wall.', 'Bulldozers knocked down the homes.', 'New homes were built there. They became Tivoli Gardens.', 'The last part was cleared on 12 July 1966.'],
    deeper: ['Before 12 July 1966 there was fighting in West Kingston. One man died and about 30 people were badly hurt.', 'The Government told people to leave by midnight on 11 July.', 'Over 800 shacks were pulled down, and then burned.', 'Churches helped some families find a place to stay.', 'People still disagree. Some say it was needed to stop violence. Others say it left many families homeless.'] },
  { id: 'newtivoli', title: 'Tivoli Gardens is built', from: 2,
    simple: ['Tivoli Gardens was built in the 1960s.', 'It was built where Back-o-Wall had been.', 'It had new homes, a clinic, a crèche and schools.', 'Its community centre had drama, singing and a steel band.'],
    deeper: ['The Ministry of Housing built the homes.', 'A group called the West Kingston Trust paid for the clinic, crèche, schools and community centre.', 'Sources give different dates. One says building ran from 1963 to 1965.', 'Some people say the clearing left many families from Back-o-Wall with no home.', 'Some say the new homes helped one political party grow strong in the area. Chapter 3 tells more.', 'Ivy, Miss Pearl and Mr Clarke in this game are fictional. The flats in this chapter are a general picture, not a copy of the real streets.'] },
  { id: 'politics', title: 'Politics and the garrison', from: 3,
    simple: ['From the 1970s, fights over politics hurt many places in Kingston.', 'Some people call Tivoli Gardens a “garrison”.', 'A garrison is a place almost fully controlled by one political party.', 'Tivoli also had football, dancing and music.'],
    deeper: ['Edward Seaga, a minister who helped build Tivoli, said it thrived for about four years.', 'He said violence over politics changed it from the mid-1970s, and gangs took hold in the late 1990s.', 'One critic calls Tivoli the first garrison in Jamaica.', 'She also says that before 2010 Tivoli had very little street crime. The police agreed.', 'Tivoli Gardens Football Club started in 1970. The Tivoli Dance Troupe started in 1976.', 'Ivy, Mass Roy and Coach Davis in this game are fictional.'] },
  { id: 'extradition', title: 'The man the US wanted', from: 5,
    simple: ['In 2009 the United States asked Jamaica for Christopher Coke.', 'The United States said he led a gang.', 'Jamaica took many months to agree.', 'On 23 May 2010 the Government declared a state of emergency.'],
    deeper: ['The request came on 25 August 2009.', 'The Government agreed on 18 May 2010.', 'Coke was arrested on 22 June 2010 and sent to the United States.', 'In 2012 a US court gave him 23 years in prison.'] },
  { id: 'day', title: 'Monday 24 May 2010', from: 5,
    simple: ['Soldiers and police went into Tivoli Gardens at about midday.', 'Gunfire went on for hours.', 'About 70 civilians died. One soldier died too.', 'Many people were held for days.'],
    deeper: ['The numbers differ: 69, 73, 74 or 76 civilians, depending on the source.', 'The Public Defender’s report in 2013 said 76 civilians and one soldier died.', 'Barricades blocked the entrances to Tivoli Gardens before the operation.', 'The Public Defender later said over 10,000 people were held, some for up to a week.', 'The street in this game is made up.'] },
  { id: 'dispute', title: 'What people disagree about', from: 5,
    simple: ['Soldiers and police said armed men fought them.', 'Many neighbours said they never saw armed men inside.', 'People still disagree about what happened.'],
    deeper: ['Some people say civilians were killed after the soldiers had control. The commanders said they knew of none.', 'The army fired 37 mortar rounds into three open spaces. The Commission called that “a serious error of judgement”. A former army chief disagreed.', 'The Public Defender looked at 44 deaths as possible unlawful killings.', 'The Commission found strong evidence that some police took part in unlawful killings. The police’s own review in 2017 cleared the five officers it had criticised.'] },
  { id: 'after', title: 'After', from: 5,
    simple: ['A Commission of Enquiry looked at what happened.', 'It said the people of Tivoli Gardens should get an apology and money.', 'In 2017 the Prime Minister said sorry in Parliament.'],
    deeper: ['The Commission was led by Sir David Simmons. Its report came out on 15 June 2016.', 'It made 51 recommendations, including counselling for people who suffered.', 'The Government paid grants for burials and damage, and over J$300 million by 2020.', 'The Public Defender said in 2020 that nobody in the police or the army had been held to account.', 'Miss Dawn, Mr Brown and Pastor Grant in this game are fictional.'] },
  { id: 'today', title: 'Tivoli Gardens today', from: 8,
    simple: ['Tivoli Gardens is still home to many families.', 'Since 2022 artists have painted big murals on its walls.', 'The Tivoli Dance Troupe started in 1976.', 'Tivoli Gardens Football Club started in 1970.'],
    deeper: ['The murals are about hope and new beginnings. Some walls still show marks from 2010.', 'The dance troupe is linked to Tivoli Gardens High School.', 'The football club has won Jamaica’s top league several times.', 'In 2020 the Public Defender said nobody in the police or the army had been held to account.', 'The murals in this game are our own designs, not copies of the real ones.', 'Gran Ivy, Andre and Kemesha in this game are fictional.'] },
];

/* the journal's unlock rule: a chapter unlocks its pages when it is finished (or, for the street scene, when it is watched or read) */
export const PAGES_FOR = (chapter) => JOURNAL.filter((p) => p.from === chapter).map((p) => p.id);

/* the mood of each spoken line (engine/gesture.js, docs/ENGINE.md "Dialogue cast"): keyed by the line's text, as the voice clips are. A line not listed is read
   from its words (a question mark, "yes", "no", "thank", a greeting) or told calmly. */
export const LINE_MOOD = {
  /* chapter 1: Back-o-Wall, with the clearing coming */
  'Hello! I am Ivy. This is my yard.': 'greet', 'Hello Ivy. What is this place?': 'question', 'This is Back-o-Wall. Lots of families live here.': 'explain', 'Gran and I live in that house.': 'point', 'Gran says the Government owns this land.': 'explain',
  'Mind the step, child. It is a crowded yard.': 'calm', 'We built this house ourselves, board by board.': 'explain', 'Is it hard to find a home?': 'question', 'Very hard. There are not enough homes in Kingston.': 'sad', 'Mind how you go, child.': 'greet',
  'Have you heard? The Government wants this land.': 'afraid', 'They say they will clear Back-o-Wall.': 'sad', 'Where will everyone go?': 'question', 'Nobody knows. Nobody has told us.': 'sad', 'But we look after each other here.': 'calm',
  'I hope Gran is not worried.': 'afraid', 'Gran is brave, but she is thinking hard.': 'calm', 'We have each other.': 'calm', 'Mind the step, child.': 'calm', 'Whatever happens, we stay together.': 'calm',
  /* chapter 2: the new Tivoli */
  'Look! We live here now.': 'happy', 'Where is this?': 'question', 'Tivoli Gardens. It is new.': 'explain', 'It was built where Back-o-Wall used to be.': 'explain', 'Our flat is upstairs. I can see the whole yard!': 'happy',
  'Hello, child. Our new home is in this block.': 'greet', 'The Government built these flats.': 'explain', 'Did everyone from Back-o-Wall get a flat?': 'question', 'No. Some people say many families had nowhere to go.': 'sad', 'I think of our old neighbours every day.': 'sad',
  'Welcome to the community centre!': 'greet', 'Here we have drama, singing and a steel band.': 'happy', 'What else is here?': 'question', 'A clinic, a crèche for babies, and schools.': 'explain', 'Come inside and hear the band practise.': 'point',
  'Gran says I must be good in the new place.': 'calm', 'I like the trees. They are small now.': 'happy', 'It is a nice flat. But I miss the old yard.': 'sad', 'Mind the stairs, child.': 'calm', 'The door is just there.': 'point', 'Everyone is welcome here.': 'greet',
  /* chapter 3: about 1980, politics and power */
  'Hello again! I am all grown up now.': 'greet', 'There is football, dancing and music here.': 'happy', 'Is it a happy place?': 'question', 'Mostly. But election time can be frightening.': 'afraid', 'Some people fight over politics. Some get hurt.': 'sad',
  'You remember me? From Back-o-Wall?': 'greet', 'Politics is very strong in this area.': 'explain', 'Some people call a place like this a garrison.': 'explain', 'What is a garrison?': 'question', 'A place where almost everyone backs one party.': 'explain', 'That can bring help. It can also bring trouble.': 'explain',
  'Hello! We train for the next match today.': 'greet', 'Tivoli Gardens Football Club started in 1970.': 'explain', 'Can I play?': 'question', 'Of course. Sport keeps young people together.': 'yes', 'Come and watch the dance troupe too.': 'point',
  'I want my children to grow up safe.': 'calm', 'Go and enjoy yourself.': 'greet', 'Keep your head, child.': 'calm', 'We have seen hard times before.': 'calm', 'Practise every day!': 'happy',
  /* chapter 4: Sunday 23 May 2010, the day before (worried, never happy) */
  'There you are! Stay close to me today.': 'afraid', 'Why, Gran?': 'question', 'The radio says there is a state of emergency.': 'afraid', 'Police and soldiers have extra powers now.': 'afraid', 'Soon we go inside and stay together.': 'afraid',
  'Hello, darling. How is your Gran?': 'greet', 'She is worried. What is happening?': 'afraid', 'The United States wants a man from here.': 'afraid', 'Last week the Government agreed to send him.': 'afraid', 'I am closing the shop early. Take care.': 'afraid',
  'Look down the road, youngster.': 'point', 'Barricades block the way in now.': 'afraid', 'Who put them there?': 'question', 'People will argue about that for years.': 'sad', 'Keep away from them. Stay with your Gran.': 'afraid',
  'Not long now, then we go in.': 'afraid', 'Hold my hand when we cross.': 'afraid', 'Go on home, darling.': 'afraid', 'Tell your Gran I said hello.': 'greet', 'Keep away from the barricade.': 'afraid', 'Go home safe.': 'afraid',
  /* chapter 6: a few days after (grief) */
  'The noise has stopped now.': 'sad', 'Is everyone all right, Gran?': 'afraid', 'No, darling. Many people died.': 'sad', 'Some of them were our neighbours.': 'sad', 'We will remember them together.': 'sad',
  'My son was taken away for questioning.': 'sad', 'Many people were held for days.': 'sad', 'Will he come home?': 'afraid', 'They say he will be let go soon.': 'sad', 'I am waiting here for news.': 'sad',
  'Hello, child. We are helping families here.': 'greet', 'Some families are planning funerals.': 'sad', 'Will people find out what happened?': 'question', 'Families are asking for answers.': 'sad', 'Finding the truth can take a long time.': 'sad',
  'Stay close, darling.': 'sad', 'We look after each other.': 'sad', 'I will wait as long as it takes.': 'sad', 'Thank you for asking, youngster.': 'thanks', 'Go in. There is food and water inside.': 'point', 'You are welcome here.': 'greet',
  /* chapter 7: the report, 2016 and 2017 (both sides told plainly) */
  'The Commission of Enquiry has finished its report.': 'explain', 'They listened to many people from here.': 'explain', 'What did it say?': 'question', 'It said some police may have killed people unlawfully.': 'sad', 'It said we should get an apology and money.': 'explain',
  'Not everyone agrees with the report.': 'explain', 'A lawyer for the army said it should blame some residents too.': 'explain', 'Who is right?': 'question', 'People still disagree. Read it all and think.': 'explain', 'Later, a police review cleared the officers it named.': 'explain',
  'In December 2017 there was more news.': 'calm', 'The Prime Minister said sorry in Parliament.': 'explain', 'His words were these.': 'calm', '“We are truly sorry for the pain and loss that occurred.”': 'sad', 'Does sorry help?': 'question', 'A little. Many families still want justice.': 'sad',
  'Reading it brought it all back.': 'sad', 'We keep their names in our hearts.': 'sad', 'My son came home. Others did not.': 'sad', 'Keep asking questions, youngster.': 'calm', 'Come in. We are reading the report together.': 'point',
  /* chapter 8: today */
  'Look how much has changed, darling.': 'happy', 'I saw Back-o-Wall, the new flats, and May 2010.': 'calm', 'What do you hope for now?': 'question', 'That children here grow up safe and proud.': 'calm', 'And that we never forget the people we lost.': 'sad',
  'Do you like the murals?': 'question', 'Artists began painting walls here in 2022.': 'explain', 'The pictures are about hope and new beginnings.': 'happy', 'Why paint here?': 'question', 'Bright walls make people smile on the way home.': 'happy',
  'Hi! I dance with the Tivoli Dance Troupe.': 'greet', 'The troupe started in 1976!': 'happy', 'Is it hard?': 'question', 'Yes. But it makes me strong.': 'yes', 'And our football club is famous too!': 'happy',
  'Walk with me a while.': 'calm', 'I am glad you came home.': 'happy', 'Come back when the next wall is done.': 'greet', 'Every wall tells a story.': 'calm', 'Come and see our show!': 'happy', 'Practise, practise, practise.': 'happy',
};
