/* Every word the player reads. Paul Bogle and George William Gordon were real; neither speaks in this game (their words come only from
   real documents, shown as documents). Hannah, her family, Miss Ada, Deacon Clarke and the clerk at King's House are fictional and their
   journal pages say so. Sources: docs/games/morant-bay.md; the Royal Commission's report of 1866 is cited by its printed page. */
export const TITLE = "The Morant Bay Rebellion, 1865";
export const GAME = {
  id: "morant-bay",
  eye: 1.58,
  title: { place: "gut", pos: [4, 2.2, 14], look: [-4, 2.4, -2] },
  fiction: "Hannah and her family are fictional. Paul Bogle and George William Gordon were real.",
  mature: ["This story is about the Morant Bay rebellion of 1865 and the killing that followed it.", "It has fear, crowds with weapons, gunshots, fire and people falling far off. There is no blood."],
  recap: [
    { icon: "📜", label: "The names", page: "names", img: "recap/names.jpg" },
    { icon: "🔥", label: "1,000 homes burned", page: "commission", img: "recap/commission.jpg" },
    { icon: "🏛️", label: "National Heroes", page: "heroes", img: "recap/heroes.jpg" },
  ],
};
export const CHAPTERS = [
  { id: "dry", name: "A dry year", year: "Stony Gut, August 1865", first: 8, last: 17, place: "gut", caption: "Stony Gut, St Thomas-in-the-East · August 1865", intro: "You are Hannah, fifteen, of Stony Gut. You can read. In a dry year, that matters." },
  { id: "walk", name: "The long walk", year: "Spanish Town, August 1865", first: 20, last: 28, place: "town", caption: "Spanish Town, the capital · August 1865", intro: "Men from Stony Gut walked to the capital to see the Governor. Papa took you to read for them." },
  { id: "warrant", name: "The warrant", year: "Stony Gut, October 1865", first: 30, last: 39, place: "gut", caption: "Stony Gut · late September and 10 October 1865", intro: "The meetings move to the night. Then the police come up the hill." },
  { id: "eleventh", name: "The eleventh of October", year: "Morant Bay, 1865", first: 40, last: 49, place: "bay", caption: "The Parade, Morant Bay · Wednesday 11 October 1865", intro: "The vestry sits at the court-house today. The men of Stony Gut are coming down." },
  { id: "martial", name: "Martial law", year: "Stony Gut, October 1865", first: 50, last: 59, place: "gut", caption: "Stony Gut · 18 and 19 October 1865", intro: "Soldiers are coming up the hill. Gran is waiting behind the house." },
  { id: "after", name: "After", year: "Morant Bay, 1865 to today", first: 60, last: 71, place: "bay", caption: "Morant Bay · late October 1865", intro: "The army rules St Thomas now. Mama is looking for Papa." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { mother: "Mama", gran: "Gran", father: "Papa", brother: "Sammy", deacon: "Deacon Clarke", ada: "Miss Ada", bogle: "Paul Bogle", constable: "A constable", secretary: "A clerk at King's House" };
const L = (who, text) => ({ who, text });
export const TALK = {
  10: { gran: [L("Gran", "Hannah. Come out of the sun, child."), L("You", "Gran, the spring is nearly dry."), L("Gran", "I was born a slave. I remember hungry years."), L("You", "We are free now, Gran."), L("Gran", "Free, yes. Free to be hungry too.")] },
  13: { father: [L("Papa", "Small yams again. And the rent still due."), L("You", "Papa, why do we pay rent here?"), L("Papa", "Some say this land is the Queen's land."), L("Papa", "Some say it is a rich man's. The court decides."), L("Papa", "And the court is the rich man's friends.")] },
  15: { deacon: [L("Deacon Clarke", "This paper came up from the Bay."), L("Deacon Clarke", "They call it the Queen's Advice.")] },
  17: { mother: [L("Mama", "We work. There is no rain. There is no pay."), L("Mama", "Your Papa is walking to Spanish Town."), L("Mama", "He wants you to go. You can read for them.")] },
  22: { father: [L("You", "Is that the Governor's house?"), L("Papa", "King's House. Governor Eyre lives there."), L("Papa", "We only want him to hear us. About the land.")] },
  24: { secretary: [L("The clerk", "The Governor will not see you."), L("The clerk", "Take your complaints to your own magistrates."), L("You", "The magistrates are who we complain about.")] },
  26: { father: [L("Papa", "Two days to walk here. Two minutes at the door."), L("You", "What do we do now, Papa?"), L("Papa", "We walk home. We tell them what you saw."), L("Papa", "You saw the door shut, Hannah. Tell it true.")] },
  32: { deacon: [L("Deacon Clarke", "The men want their names written down."), L("You", "Why, Deacon?"), L("Deacon Clarke", "They are making a promise to stand together.")] },
  34: { father: [L("Papa", "You wrote my name too?"), L("You", "Yes, Papa. Near the top. Like before."), L("Papa", "Then I am in it, whatever comes."), L("You", "What did they promise?"), L("Papa", "Not for you to carry. Go home to bed.")] },
  37: {
    mother: [L("Mama", "Stay in, Hannah. Police at Mr Bogle's yard.")],
    gran: [L("You", "Where is Papa?"), L("Gran", "In the yard with the others. They made him go."), L("Gran", "Every man must go, they say. Or else.")],
  },
  42: { ada: [L("Miss Ada", "Hannah! You came down with your Mama?"), L("You", "Yes, Miss Ada. To sell, and to find Papa."), L("Miss Ada", "The Volunteers are out, with their guns.")] },
  48: { ada: [L("Miss Ada", "Hannah. Hannah, look at me. Breathe."), L("Miss Ada", "Don't look at the steps. Look at me."), L("You", "Where is Papa? I didn't see Papa."), L("Miss Ada", "Your Mama is by the boats. Go to her."), L("Miss Ada", "Then home, by the bush path. Not the road.")] },
  49: { mother: [L("Mama", "Hannah! Oh, Hannah. Come here."), L("You", "Mama, I saw them fire. People fell."), L("Mama", "I know, child. I know. Hold my hand."), L("You", "And Papa?"), L("Mama", "Papa will find his way home. He always does.")] },
  52: { gran: [L("Gran", "They took the village yesterday. Now they search."), L("You", "Where is Mama?"), L("Gran", "Gone to the Bay to look for your Papa."), L("Gran", "Through the cane. When he looks, you lie still.")] },
  55: { brother: [L("Sammy", "Hannah, I'm hungry. I want Mama."), L("You", "Shh, Sammy. Not one sound now."), L("Sammy", "Why are the soldiers here?"), L("Sammy", "I'm scared, Hannah."), L("You", "Me too. Hold on to me.")] },
  58: { gran: [L("Gran", "Don't look, Hannah. Look at me."), L("Gran", "Wood and thatch. We can build again."), L("Gran", "A soldier made a woman carry the fire-stick."), L("You", "Did she want to?"), L("Gran", "No, child. She was too frightened to say no.")] },
  59: { brother: [L("Sammy", "They have Papa. I saw his hat."), L("You", "Shh. I saw too."), L("Sammy", "Where are they taking him?"), L("You", "I don't know, Sammy. I don't know.")] },
  62: { mother: [L("Mama", "Hannah. Stay close by me here."), L("You", "Is Papa in there?"), L("Mama", "They will not tell me. I have asked and asked.")] },
  64: { deacon: [L("You", "Mr Gordon was not even here on the eleventh."), L("Deacon Clarke", "No. He was in Kingston. They brought him here."), L("Deacon Clarke", "And Paul Bogle is taken. Hush now.")] },
  67: { gran: [L("Gran", "Months of quiet. And then the men from England."), L("You", "A Commission, Gran. To ask what happened."), L("Gran", "Will they write down what happened to us?"), L("Gran", "Read it all. And keep the names, Hannah.")] },
};
export const FLAVOUR = {
  gran: ["Mind the sun, child.", "I have seen bad years. This is one."],
  mother: ["Keep close, Hannah.", "Watch your brother."],
  father: ["The ground is hard as a road.", "Rain will come. It always has."],
  brother: ["Can I come too?", "I'm hungry, Hannah."],
  deacon: ["Read, child. Reading is a door.", "Keep your voice low."],
  ada: ["Mind my yams!", "Keep by the stall."],
  constable: ["Move along. Go home.", "This is police business."],
  secretary: ["Good day.", "Stand back from the door."],
};
/* people who never speak in this game: tapping one gives your own thought, never a word of theirs */
export const SILENT = {
  bogle: ["Paul Bogle stands in his yard. I do not go near.", "He is a deacon. People listen to him."],
};
export const SOURCES = {
  commission: { name: "Report of the Jamaica Royal Commission, 1866 (Part I)", url: "https://books.google.com/books?id=iDUe5-p_8IAC" },
  underhill: { name: "Edward Bean Underhill, The Tragedy of Morant Bay (1895)", url: "https://archive.org/details/tragedyofmorantb00undeuoft" },
  underhill1865: { name: "Edward Bean Underhill, Dr. Underhill's Letter to the Rt. Hon. E. Cardwell, with illustrative documents (1865), which prints the Queen's Advice", url: "https://archive.org/details/oates71079453" },
  iln: { name: "Illustrated London News, 9 December 1865 (Victorian Web)", url: "https://victorianweb.org/history/empire/westindies/68.html" },
  knox: { name: "Bruce Knox, The Queen's Letter of 1865 (Historical Journal)", url: "https://www.cambridge.org/core/journals/historical-journal" },
};
export const JOURNAL = [
  { id: "you", title: "Hannah", simple: ["You are Hannah, fifteen, of Stony Gut in the hills of St Thomas.", "You can read. Many people around you cannot.", "Gran was born enslaved. You were born free."], deeper: ["Hannah in this game is fictional. Mama, Papa, Gran, Sammy, Miss Ada and Deacon Clarke are fictional too.", "Slavery ended in Jamaica in 1834, with full freedom in 1838. In 1865 many people still remembered it."] },
  { id: "drought", title: "A dry year", simple: ["In 1865 there had been too little rain for two years.", "Food was short and dear. Wages were low."], deeper: ["People were hungry, and many had no work. The Commission heard about low wages and the price of labour (Report p.32)."], source: "commission" },
  { id: "land", title: "Land and rent", simple: ["Most people had little land of their own.", "Some said the back lands were the Queen's, and so free to use.", "Courts settled land quarrels. Poor people felt the courts were against them."], deeper: ["The Commission found that land free of rent was a main aim of the rising (Report p.40)."], source: "commission" },
  { id: "vote", title: "The vote", simple: ["Only people who paid a tax could vote.", "In 1862 Stony Gut asked George William Gordon for help to pay it."], deeper: ["The people of Stony Gut asked him for 150 pounds, to pay the tax that would let them vote (Report p.29)."], source: "commission" },
  { id: "advice", title: "The Queen's Advice", simple: ["In 1865 the government put up a printed paper called the Queen's Advice.", "It told poor people to look to their own work for a better life.", "Many people were angry. They had asked for help with land."], deeper: ["It answered a petition from poor people in St Ann. It was written in London, dated 14 June 1865.", "Gordon told a meeting at Morant Bay it was not true and did not come from the Queen (Report p.32).", "The paper in the game is the whole printed text, word for word, as Dr Underhill copied it into his 1865 letter to Mr Cardwell. It was issued from the Government Secretary's Office on 5 July 1865 with Mr Cardwell's letter of 14 June.", "The key sentence: \"they must look for an improvement in their condition\" from \"their own industry and prudence\", and \"Her Majesty will regard with interest and satisfaction their advancement through their own merits and efforts.\""], source: "underhill1865" },
  { id: "deputation", title: "The long walk", simple: ["In August 1865 men from Stony Gut walked to Spanish Town.", "They wanted the Governor to hear about their land.", "It is about fifty miles."], deeper: ["Sources give the walk as 45 to 55 miles.", "Hannah walking with them is this game's story. The clerk at the door is fictional."], source: "underhill" },
  { id: "eyre", title: "Governor Eyre", simple: ["Edward John Eyre was Governor of Jamaica.", "He did not see the men from Stony Gut."], deeper: ["Eyre does not appear or speak in this game.", "King's House stood on the square at Spanish Town. It burned in 1925."], source: "underhill" },
  { id: "bogle", title: "Paul Bogle", simple: ["Paul Bogle was a deacon of a Native Baptist chapel at Stony Gut.", "People looked to him to lead.", "He is a National Hero of Jamaica."], deeper: ["Paul Bogle does not speak in this game. No words of his are made up.", "His face here follows the photograph Jamaica has used for him since 1959. No picture made in his life is certain. Some doubt it shows him.", "He was about 43 in 1865."] },
  { id: "names", title: "The names", simple: ["At night meetings, names were written down.", "People made a promise to keep it secret.", "Nobody knows the exact words of that promise."], deeper: ["The Commission said meetings were held two or three weeks before 11 October, at meeting houses near Morant Bay. An oath was given and names were written. \"The terms of the oath were not shown\" (Report p.12).", "Hannah writing the names is this game's story."], source: "commission" },
  { id: "oath", title: "Pressed", simple: ["Some men joined because they wanted to.", "Some were afraid of what would happen if they did not."], deeper: ["Witnesses told the Commission that men were threatened if they would not go (Report p.13)."], source: "commission" },
  { id: "warrant", title: "The warrant", simple: ["On Saturday 7 October there was a fight at the court in Morant Bay.", "On Tuesday 10 October police came to Stony Gut with a warrant for Paul Bogle.", "Hundreds of men came out. The police were held, then let go."], deeper: ["Between 300 and 500 men came from the chapel and a cane field. Three police were held for hours and let go after swearing to \"cleave to the black\" (Report p.11)."], source: "commission" },
  { id: "pressed", title: "The yard", simple: ["Men gathered in Bogle's yard.", "They were drilled in lines, like soldiers."], deeper: ["About 300 men were drilled in three companies, practising marching \"with drum and shells\" (Report p.13). A shell is a conch, blown like a horn."], source: "commission" },
  { id: "letter", title: "A letter to the Governor", simple: ["On 10 October Bogle and nineteen others signed a letter to the Governor.", "They asked him to protect them.", "If he would not, they wrote, they would \"put our shoulders to the wheel\"."], deeper: ["The letter went about fifty miles to Spanish Town and arrived on the morning of the 11th (Report p.14)."], source: "commission" },
  { id: "bay", title: "Morant Bay", simple: ["Morant Bay is a town by the sea in St Thomas.", "The court-house stood on the Parade. The market was held there."], deeper: ["Miss Ada in this game is fictional.", "The court-house here follows an engraving of 1865 made from a naval officer's sketch: a long low building with a row of round arches. Its exact look is not known.", "The meeting of 12 August 1865 was held in the market place in front of the Court House, under a guinep tree (Report p.32)."], source: "iln" },
  { id: "vestry", title: "The vestry", simple: ["The vestry ran the parish. It met at the court-house.", "Volunteers, men with guns, stood guard outside."], deeper: ["The vestry met at about noon on 11 October. Between three and four o'clock the crowd came in parties (Report p.11)."], source: "commission" },
  { id: "eleventh", title: "The eleventh of October", simple: ["A crowd came to the court-house with sticks, cutlasses and guns.", "The Custos called \"Peace, peace\". The crowd called \"War\".", "Stones were thrown. The Volunteers fired. People fell."], deeper: ["The school-house was set on fire and the fire spread to the court-house. It was dark.", "Eighteen people on the court-house side were killed and thirty-one wounded. Seven of the crowd died (Report p.12).", "The camera turns away before anyone is hurt. This game shows no blood."], source: "commission" },
  { id: "courthouse", title: "Fire", simple: ["The court-house burned that night.", "People ran in every direction in the dark."], deeper: ["Some people were killed in the dark that night. This game does not show it."], source: "commission" },
  { id: "martial", title: "Martial law", simple: ["On 13 October the Governor put the county under martial law.", "That means the army ruled, not the courts.", "It lasted a month."], deeper: ["The Commission thought martial law was right at first, and kept on too long (Report p.18 to 19, p.41).", "It covered the county of Surrey, but not Kingston. The notice in the game is a short summary of those facts. The proclamation's own printed words are not copied here."], source: "commission" },
  { id: "hiding", title: "Hiding", simple: ["Many families ran into the bush and the hills.", "Children had to keep quiet for hours."], deeper: ["One man told the Commission he hid in a cave for three days. Another said, \"I was afraid to go out anywhere.\""], source: "commission" },
  { id: "firestick", title: "The burning", simple: ["On 18 October soldiers took Stony Gut.", "The next day they burned the chapel and about eight houses."], deeper: ["90 men took Stony Gut on the 18th (Report p.20).", "A woman told the Commission soldiers made her bring the fire-stick, then burned her house: \"I was so frightened, I can't say.\""], source: "commission" },
  { id: "taken", title: "Papa", simple: ["Soldiers took many men away.", "Some were tried. Some were killed with no trial at all.", "This game does not say what happened to Papa."], deeper: ["Many families never learned what happened to a father or a son.", "The Commission wrote that many who suffered were \"neither directly or indirectly parties to the disturbances\" (Report p.39)."], source: "commission" },
  { id: "courtsmartial", title: "The soldiers' court", simple: ["Under martial law, officers tried people in courts-martial.", "Trials were short. Many ended in death."], deeper: ["The shed here follows an engraving of 1865 of the temporary court-house at Morant Bay, an open shed on posts.", "354 people were put to death by courts-martial. 85 more were killed with no trial (Report p.25 to 26)."], source: "iln" },
  { id: "gordon", title: "George William Gordon", simple: ["George William Gordon was a member of the Assembly.", "He spoke up for poor people. He was not at Morant Bay on the 11th.", "He was arrested in Kingston, tried by the soldiers' court and hanged on 23 October."], deeper: ["The Commission found the evidence against him \"wholly insufficient\" (Report p.37 to 38).", "He does not speak in this game. His face follows the portrait on the Jamaican ten-dollar note.", "Paul Bogle was taken on 23 October and brought to Morant Bay on the 24th (Report p.39). He was hanged there. The sources do not agree on the day."], source: "commission" },
  { id: "commission", title: "The Royal Commission", simple: ["In 1866 a Royal Commission from England asked what had happened.", "It said the punishments were too many and too hard.", "It said the burning of 1,000 houses was \"wanton and cruel\"."], deeper: ["Its report was signed by H. K. Storks, Russell Gurney and J. B. Maule on 9 April 1866.", "It found: death \"unnecessarily frequent\", floggings \"reckless\", and at Bath \"positively barbarous\" (Report p.41).", "At least 600 people were flogged."], source: "commission" },
  { id: "heroes", title: "National Heroes", simple: ["In 1969 Jamaica named Paul Bogle and George William Gordon National Heroes.", "From 1965 a statue of Paul Bogle by Edna Manley stood at the court-house in Morant Bay."], deeper: ["The court-house was rebuilt after 1865. It burned again in 2007. Its walls still stand.", "The building in the last scene is that later court-house, not the one of 1865.", "Edna Manley's statue is made of ciment fondu. Bogle stands with his feet wide, his hands on the hilt of a machete. It was taken off its base to be mended after the fire. People have argued about it since it was made: it was modelled on a Stony Gut farmer, not on Bogle's own face."] },
];
export const CARDS = {
  dry: { title: "A dry year", lines: ["Stony Gut, in the hills of St Thomas, in a year with no rain."], scary: false },
  walk: { title: "The long walk", lines: ["Men from Stony Gut walk to the capital to see the Governor."], scary: false },
  home: { title: "The road home", lines: ["The long road home, in the dark."], scary: false },
  meeting: { title: "A night in late September", lines: ["Men come to the chapel at night, one by one."], scary: false },
  warrant: { title: "The warrant", lines: ["Police come up the hill to take Paul Bogle. Hundreds of men come out. A constable is pushed and held. Nobody is hurt in front of you."] },
  bay: { title: "Morant Bay", lines: ["Morant Bay on a Wednesday afternoon. The Volunteers stand outside the court-house."], scary: false },
  riot: { title: "The eleventh of October", hurt: true, lines: ["A crowd with sticks, cutlasses and guns comes to the court-house. Stones are thrown. The Volunteers fire. People fall, far off, in smoke. Buildings burn.", "You see it from under a market stall. There is no blood."] },
  soldiers: { title: "The eighteenth of October", lines: ["Soldiers march into Stony Gut. People run. Nobody is hurt in front of you."] },
  burning: { title: "From the cave mouth", lines: ["Soldiers burn the chapel and the houses. At night, men are taken away. You see lanterns and fire, far off."] },
  courts: { title: "Under martial law", lines: ["Soldiers judge prisoners in a shed. A man is tied to a post to be flogged. The camera turns away before the whip comes down. You hear it."] },
  dawn: { title: "Dawn", lines: ["At dawn, far along the shore, the frame of a gallows. Nobody is on it. You do not see a hanging."] },
  today: { title: "Back in 2026", lines: ["Morant Bay today."], scary: false },
  end: { title: "What we really know", lines: ["The record: a rising on 11 October 1865, and a month of martial law after it.", "439 people killed. 1,000 homes burned. At least 600 flogged.", "Hannah and her family are made up. The names on the lists are not."] },
};
export const FILMS = {
  dry: {
    place: "gut", next: 10, journal: "you", title: "A dry year",
    read: ["Stony Gut was a village in the hills of St Thomas, about five or six miles from Morant Bay.", "In 1865 there had been too little rain for two years. Food was short."],
    captions: [[6, "Stony Gut, in the hills above Morant Bay."], [12, "No rain for two years. The yams are small."], [18, "Paul Bogle's yard. He is a deacon here."], [24, "The chapel, thatched, where the village meets."]],
    shots: [
      { t: 0, p: [4, 10.5, 23], look: [0, 1, -4] },   /* over the village from the south, clear of the palm at (11.4, 12) and the banana at (5.8, 12.8): the old start looked out through their leaves (review, 13 December 2026) */
      { t: 6, p: [2.4, 5.6, 16], look: [-2, 1.4, 0] },
      { t: 9, p: [-3, 3.4, 0.6], look: [-10, 0.8, -3] },   /* round the south end of the house, not through it (?test=lens) */
      { t: 12, p: [-9.6, 1.6, -0.6], look: [-14, 0.4, -4] },
      { t: 17.9, p: [-10.2, 1.55, -1.2], look: [-14, 0.4, -4.4] },
      { t: 18, p: [6, 2.0, 2.8], look: [14, 1.4, -3], cut: true },   /* a cut to Bogle's yard: the glide from the yams ran along a house wall for three seconds (review, 13 December 2026) */
      { t: 24, p: [2.4, 1.8, 2], look: [6, 2.2, -8] },
      { t: 28.5, p: [-1, 1.8, 9.6], look: [-6, 1.4, 4] },
      { t: 32, p: [0.6, 1.5, 12.6], look: [-3, 1.4, 6] },
    ],
    fov: [[0, 50], [6, 44], [12, 40], [18, 38], [24, 40], [28.5, 44], [32, 50]],
    acts: [[18, "bogle", "HeadTurn"], [28.5, "mother", "PickUp"]],
    sounds: [[1, "begin"], [7, "wind"], [19, "wind"]],
    duration: 34,   /* was 37 s: the last two shots (and Mama's PickUp) moved 1.5 and 3 s earlier, now that the caption at 30 s is cut (length cuts round 2, 30 November 2026) */
  },
  walk: {
    place: "town", next: 22, journal: "deputation", title: "The long walk",
    read: ["In August 1865 men from Stony Gut walked to Spanish Town, the capital, to ask Governor Eyre to hear them about their land.", "It was a walk of about fifty miles."],
    captions: [[0, "Spanish Town, the capital. Two days' walk from Stony Gut."], [7, "The square. King's House, where the Governor lives."], [14, "The men from Stony Gut wait in the sun."]],
    shots: [
      { t: 0, p: [-18, 6, -14], look: [-24, 2, 6] },
      { t: 7, p: [-14, 2.2, -6], look: [-28, 3.4, 2] },
      { t: 13.9, p: [-15.4, 2.1, -6.8], look: [-28, 3.2, 1.4] },   /* stays south of the railed green (world x -16.6 to -2.6, z -4.8 to 4.8): the glide ran through its piers and then through the men (review, 13 December 2026) */
      { t: 14, p: [-18.4, 1.75, 15], look: [-20, 1.4, 4], cut: true },   /* the men side-on, King's House's portico to the right, not from 0.7 m behind one of them */
      { t: 17, p: [-18.6, 1.7, 14.2], look: [-20.4, 1.4, 4] },
      { t: 21, p: [-18, 2, 12], look: [-22, 1.5, 3] },
    ],
    fov: [[0, 50], [7, 44], [14, 40], [17, 38], [21, 50]],
    acts: [],
    sounds: [[1, "begin"], [2, "steps"], [8, "steps"]],
    duration: 23,   /* was 27 s: the last two shots moved earlier, now that its last caption is cut (length cuts round 2, 30 November 2026) */
  },
  home: {
    place: "town", next: 30, journal: "eyre", title: "The road home",
    read: ["The Governor did not see them. They walked home.", "In St Thomas, people grew angrier."],
    captions: [[7, "In St Thomas, people talk of nothing else.", "home-12"]],
    shots: [
      { t: 0, p: [-24.6, 1.6, 4.4], look: [-21.4, 1.5, 3.2] },   /* Papa face-on at the shut door (the old first shot stood where he stands, inside his hat) */
      { t: 3.4, p: [-24.2, 1.65, 4.8], look: [-21, 1.45, 4.4] },
      { t: 3.5, p: [-11, 2.4, 13], look: [-19, 1.4, 6.6], cut: true },   /* they come along the north side of the square toward you, the light going */
      { t: 7, p: [-6, 6, 16], look: [-14, 2, 0] },
    ],
    fov: [[0, 40], [3.5, 46], [7, 50]],
    acts: [[1, "father", "Sad1"]],
    sounds: [[1, "sad"], [3.5, "steps"]],
    duration: 11,   /* was 16 s: shots, sound and the one caption moved earlier, now that its first caption is cut (length cuts round 2, 30 November 2026) */
  },
  meeting: {
    place: "gut", next: 32, journal: "names", title: "A night in late September",
    read: ["Two or three weeks before 11 October there were night meetings near Morant Bay.", "An oath was given and the names of the people sworn were written down. Nobody knows the words of the oath."],
    captions: [[6, "One by one, men come up the path to the chapel."], [13, "A lantern inside. The men speak low."], [18, "Deacon Clarke has sent for you. You can write."]],
    shots: [
      { t: 0, p: [-2, 5, 10], look: [6, 1.6, -6] },
      { t: 6, p: [-1.8, 1.55, -3.0], look: [0.8, 1.35, 6], cut: true },   /* low by the track, the men coming up it toward you (review, 13 December 2026: the old shot sat behind the chapel wall, with the placard's edge in it) */
      { t: 12.9, p: [-1.6, 1.6, -3.4], look: [3.6, 1.3, -1.6] },
      { t: 13, p: [3.4, 2.5, -2.4], look: [6.2, 1.1, -7.0], cut: true },   /* over the low wall into the chapel and its lantern */
      { t: 18, p: [3.6, 2.3, -2.9], look: [6.2, 1.1, -7.4] },
    ],
    fov: [[0, 50], [6, 44], [13, 40], [18, 44]],
    acts: [],
    sounds: [[1, "begin"], [7, "steps"], [13, "door"]],
    duration: 22,
  },
  warrant: {
    place: "gut", next: 37, journal: "warrant", title: "The tenth of October",
    read: ["On 10 October police came to Stony Gut with a warrant for Paul Bogle. He would not go.", "Between 300 and 500 men came from the chapel and the cane. The police were held for hours, and let go only after they swore an oath."],
    captions: [[11, "They have come to take Paul Bogle."], [16, "A shell blows. A drum."], [21, "Men come out of the chapel, out of the cane."], [27, "Now the police are the ones who are held."]],
    shots: [
      { t: 0, p: [0, 6, 16], look: [4, 1, 0] },
      { t: 5, p: [3.4, 1.8, 3.0], look: [0.4, 1.4, 13] },
      { t: 9, p: [3.6, 1.8, 2.6], look: [2.6, 1.4, 7] },
      { t: 12, p: [6, 1.7, 2.4], look: [13, 1.6, -2.6] },
      { t: 16, p: [4.6, 2.3, -1.2], look: [6.4, 1.8, -9] },   /* clear of the placard post at (2.4, -2.6), whose edge cut in at the left (review, 13 December 2026) */
      { t: 21, p: [2, 2.4, 6], look: [10, 1.4, -3] },
      { t: 27, p: [-2.6, 1.4, 5.4], look: [4.4, 1.4, 3] },
    ],
    fov: [[0, 50], [5, 34], [9, 40], [12, 36], [16, 44], [21, 46], [27, 40]],
    acts: [[11, "bogle", "HeadTurn"], [23, "constable", "NervousLook"]],   /* held among the crowd: the owner's Mixamo "Nervously Look Around" */
    sounds: [[1, "begin"], [5, "steps"], [8, "steps"], [16, "shell"], [19, "drum"], [19.6, "drum"], [20.2, "drum"], [22, "crowd"]],
    duration: 32,
  },
  bay: {
    place: "bay", next: 42, journal: "bay", title: "Morant Bay",
    read: ["Morant Bay is the chief town of St Thomas. On Wednesday 11 October 1865 the vestry met at the court-house.", "Volunteers with guns stood guard outside."],
    captions: [[7, "The court-house, with its row of arches."], [19, "The market on the Parade, under the guinep tree."]],
    shots: [
      { t: 0, p: [8, 4, 30], look: [0, 3, -12] },
      { t: 7, p: [4, 3.0, 6.6], look: [0, 2.8, -11] },   /* above the guard's head: the camera stood just behind it (film review, 29 November 2026) */
      { t: 13, p: [-2, 1.8, 0], look: [0, 1.8, -6.4] },
      { t: 19, p: [-6, 2, 9], look: [-14, 1.4, 3] },
      { t: 25, p: [-13.6, 1.7, 10.4], look: [-15, 1.3, 5] },
    ],
    fov: [[0, 48], [7, 40], [13, 38], [19, 44], [25, 50]],
    acts: [],
    sounds: [[1, "begin"], [3, "wave"], [11, "wave"]],
    duration: 27,
  },
  riot: {
    place: "bay", next: 48, journal: "eleventh", title: "The eleventh of October",
    read: ["Between three and four o'clock a crowd came to the court-house with sticks, cutlasses and guns, blowing shells and beating drums.", "The Custos called \"Peace, peace\" and was answered \"War\". Stones were thrown, the Volunteers fired, and people fell. The school-house was set alight and the fire spread to the court-house. It grew dark."],
    captions: [[10, "Hundreds of people come onto the Parade."], [17, "The Custos calls out: \"Peace, peace.\""], [20.5, "The crowd answers: \"War.\"", "riot-20"], [23.1, "He begins to read the Riot Act. Stones fly.", "riot-23"], [27.5, "The Volunteers fire."], [29.5, "People fall.", "riot-28_4"], [31, "You hide your eyes. People run.", "riot-29_9"], [34, "The crowd rushes the steps."], [39, "Someone sets the school-house alight."], [45, "The fire spreads to the court-house. It grows dark."]],
    shots: [
      { t: 0, p: [-9.0, 0.78, 4.4], look: [6, 1.0, 1] },
      { t: 4, p: [-9.0, 0.78, 4.4], look: [24, 1.3, 0] },
      { t: 10, p: [-8.9, 0.8, 4.3], look: [6, 1.2, -1] },
      { t: 17, p: [-8.9, 0.8, 4.3], look: [0, 1.7, -6] },
      { t: 23, p: [-8.8, 0.82, 4.2], look: [2, 1.3, -3] },
      { t: 27.3, p: [-8.8, 0.82, 4.2], look: [0, 1.5, -5.6] },
      { t: 28.4, p: [-8.8, 0.82, 4.2], look: [2.2, 1.0, -3.0] },   /* to the front of the crowd by the steps: two fall, far off in the smoke */
      { t: 29.9, cut: true, p: [-9.1, 0.66, 4.5], look: [-10.7, 0.45, 3.3] },   /* a cut, 2.1 s into the fall (down at 2.2 s, still from 2.6 s): she turns her face into the dark under the stall before anyone lies still */
      { t: 31.5, p: [-8.9, 0.78, 4.3], look: [3, 0.8, -1] },
      { t: 34, p: [-8.9, 0.78, 4.3], look: [0, 1.4, -6] },
      { t: 39.5, p: [-8.0, 0.9, 4.0], look: [-18, 2.6, -8] },   /* past the end of the stall, and looking up to the school-house fire rising over the second shed (?test=lens) */
      { t: 45, p: [-9.0, 0.82, 4.5], look: [-1, 4, -11] },
      { t: 52, p: [-9.0, 0.84, 4.6], look: [-6, 3, -10] },
    ],
    fov: [[0, 52], [4, 34], [10, 50], [17, 30], [23, 40], [27.3, 34], [28.4, 30], [29.89, 30], [29.9, 50], [31.5, 48], [34, 44], [37.6, 40], [39.5, 40], [45, 46], [52, 52]],
    acts: [],
    sounds: [[1, "shell"], [3, "drum"], [4, "drum"], [5, "shell"], [8, "crowd"], [12, "crowd"], [20, "crowd"], [24, "crowd"], [27.5, "volley"], [30, "crowd"], [34, "crowd"], [39, "fire"], [45, "fire"], [48, "sad"]],
    duration: 55,
  },
  soldiers: {
    place: "gut", next: 52, journal: "martial", title: "The eighteenth of October",
    read: ["On 18 October about 90 soldiers and others took Stony Gut.", "People ran into the cane and the hills."],
    captions: [[5, "Soldiers march up the track."], [11, "People run for the cane and the hills."], [17, "Gran pulls you behind the house."]],
    shots: [
      { t: 0, p: [1.4, 3.4, 22], look: [0.4, 1.4, 10] },
      { t: 5, p: [-3.6, 1.4, 6.6], look: [0.2, 1.5, 12] },
      { t: 10, p: [-3.6, 1.4, 6.6], look: [0.4, 1.5, 7.4] },
      { t: 12, p: [-3.6, 1.5, 6.6], look: [0.6, 1.6, -2.4] },   /* the soldiers pass; up the track, people run for the hills (review, 13 December 2026: nobody ran) */
      { t: 14.3, p: [-3.6, 1.5, 6.6], look: [-2.4, 1.6, -4.4] },
      { t: 14.4, cut: true, p: [-4.4, 1.4, 0.5], look: [0.6, 1.4, 8.5] },   /* you, peeking out past the corner of the house (wall behind you), the soldiers on the track */
      { t: 17, p: [-4.4, 1.4, 0.5], look: [1.2, 1.4, 9.0] },
      { t: 19, p: [-3.9, 1.5, 1.5], look: [-5.4, 1.25, 0.5] },   /* Gran beside you, her hand on your arm, pulling you back */
    ],
    fov: [[0, 48], [5, 40], [10, 44], [14.39, 46], [14.4, 50], [17, 46], [19, 38]],
    acts: [],
    sounds: [[1, "drum"], [2, "drum"], [5, "steps"], [8, "steps"], [12, "crowd"]],
    duration: 21,
  },
  burning: {
    place: "gut", next: 58, journal: "firestick", title: "From the cave mouth",
    read: ["On 19 October the soldiers were hunting Paul Bogle. They burned the chapel at Stony Gut and about eight houses.", "Men were taken away. Many families never knew what happened to them."],
    captions: [[0, "Thursday 19 October. From the cave mouth."], [4, "The soldiers are hunting Paul Bogle. They come with torches."], [10, "They set fire to the chapel."], [16.5, "The chapel roof falls in."], [20.5, "Then Mr Bogle's house."], [25, "Then yours."], [31, "Night. Lanterns on the path."], [35, "Soldiers lead men away. One wears a hat like Papa's."]],
    /* a story told in order (owner, 7 December 2026: "it doesnt explain what happened to the houses or why they were burning here"): the soldiers come
       up the track with torches, light the chapel, and go on to Mr Bogle's house and to yours; real cuts between the places, not a swoop through the roofs
       (engine/shotpath.js) */
    shots: [
      { t: 0, p: [-16.2, 4.2, -10.8], look: [2, 2.4, -7.5] },
      { t: 3, p: [-16, 4.6, -8], look: [4.4, 1.2, 6] },
      { t: 9.4, p: [-15, 5.4, -2.5], look: [5.4, 1.6, -3.4] },
      { t: 9.8, cut: true, p: [0.4, 1.6, 1.2], look: [5.2, 2.1, -4.2] },
      { t: 15, p: [1.0, 1.9, 0.6], look: [5.2, 2.6, -5] },
      { t: 15.2, cut: true, p: [-15, 7.5, -4.5], look: [6, 3.2, -9] },
      { t: 19.2, p: [-15, 7.5, -4.5], look: [6, 2.4, -9] },
      { t: 19.5, cut: true, p: [8.0, 2.6, 3.8], look: [14.4, 1.7, -2.4] },
      { t: 24, p: [8.0, 2.6, 3.8], look: [15, 2.0, -2.4] },
      { t: 24.3, cut: true, p: [3.0, 2.2, 8.5], look: [-6, 1.8, 3.6] },
      { t: 30.2, p: [2.6, 2.4, 8.2], look: [-6.4, 2.0, 3.8] },
      { t: 30.5, cut: true, p: [-16.8, 5.2, -11.8], look: [-10.6, 1, -6] },
      { t: 35, p: [-16.8, 4.8, -11.6], look: [-10.6, 1.1, -1] },
      { t: 39, p: [-16.8, 4.6, -11.6], look: [-10.6, 1.2, 4] },
      { t: 41, p: [-16.8, 4.6, -11.6], look: [-10.6, 1.2, 4.6] },
    ],
    fov: [[0, 46], [3, 34], [9.4, 30], [9.79, 30], [9.8, 38], [15, 36], [15.19, 36], [15.2, 24], [19.2, 24], [19.49, 24], [19.5, 34], [24, 34], [24.29, 34], [24.3, 36], [30.2, 36], [30.49, 36], [30.5, 34], [35, 32], [41, 34]],
    acts: [],
    sounds: [[1, "sad"], [3, "steps"], [6, "steps"], [10.5, "fire"], [16, "fire"], [21, "fire"], [25.5, "fire"], [31, "steps"], [34, "steps"]],
    duration: 41.5,
  },
  courts: {
    place: "bay", next: 62, journal: "courtsmartial", title: "Under martial law",
    read: ["Under martial law officers tried prisoners in a temporary court-house, an open shed. Many were put to death. At least 600 were flogged.", "A man is tied to a post to be flogged. This game cuts away before the whip comes down."],
    captions: [[6, "The court-house is a burnt shell. A shed is the court now."], [13, "Officers judge. Prisoners wait on the benches."], [19, "Behind the shed, a man is tied to a post."], [22.6, "Mama turns your face away. You hear it.", "courts-22"]],
    shots: [
      { t: 0, p: [-2, 6, 18], look: [4, 2, -4] },
      { t: 6, p: [-4, 2, 2], look: [0, 3, -11] },
      { t: 13, p: [6, 1.7, 9.6], look: [11, 1.4, 3] },
      { t: 19, p: [20.6, 1.8, 6.4], look: [18.8, 1.25, 1.2], cut: true },
      { t: 21.5, p: [20.4, 1.8, 6.0], look: [18.8, 1.25, 1.2] },   /* the post behind the shed's east end, the man's back to us (review, 13 December 2026: the old shot showed no post) */
      { t: 21.6, p: [-12.0, 1.6, 7.2], look: [-12.6, 1.5, 5.6], cut: true },
      { t: 27, p: [-11.4, 1.8, 8.4], look: [-13, 1.4, 5] },
    ],
    fov: [[0, 48], [6, 42], [13, 38], [18.99, 38], [19, 36], [21.59, 34], [21.6, 30], [27, 40]],
    acts: [[21.6, "mother", "ComfortChild"]],
    sounds: [[1, "drum"], [3, "drum"], [22.4, "lash"], [24, "sad"]],
    duration: 29,
  },
  dawn: {
    place: "bay", next: 67, journal: "gordon", title: "Dawn",
    read: ["George William Gordon was hanged at Morant Bay on 23 October 1865. Paul Bogle was hanged there too; the sources do not agree on the day.", "This game shows only a far shape at dawn. You do not see a hanging."],
    captions: [[0, "Dawn over the bay."], [7, "Far along the shore, a frame of dark timber."], [14, "At Morant Bay, George William Gordon was hanged on 23 October."], [20, "Paul Bogle was hanged at Morant Bay too."]],
    shots: [
      /* a slow, low push-in along the shore toward the empty frame against the dawn, a hold on it, then the camera climbs and draws back (owner, 7 December 2026:
         "let the camera be a bit more dramatic"). Nobody is on the gallows; the hanging is never shown. */
      { t: 0, p: [-6, 0.5, 12], look: [30, 5.2, 30] },
      { t: 5, p: [10, 0.6, 12.4], look: [44, 3.6, 14] },
      { t: 8, p: [22, 0.7, 13], look: [44, 3.8, 14] },
      { t: 13.5, p: [32.5, 0.6, 13.6], look: [44, 4.4, 14] },
      { t: 17, p: [34, 0.5, 14], look: [44, 5.2, 14] },
      { t: 20, p: [34.6, 1.0, 14.4], look: [44, 5.0, 14] },
      { t: 23.5, p: [33, 2.6, 16], look: [44, 4.8, 14] },
      { t: 26.5, p: [22, 2.6, 15], look: [44, 4.4, 14] },
    ],
    fov: [[0, 50], [5, 32], [8, 24], [13.5, 17], [17, 15], [20, 19], [23.5, 24], [26.5, 30]],
    acts: [],
    sounds: [[1, "sad"], [3, "wave"], [10, "wave"], [14, "bell"]],
    duration: 27,   /* was 30 s: the last shot moved 2 s earlier, now that the caption at 26 s is cut (length cuts, 30 November 2026) */
  },
  today: {
    place: "bay", next: 70, journal: "heroes", title: "Back in 2026",
    read: ["The court-house was rebuilt after 1865. It burned again in 2007, and its walls still stand.", "Edna Manley's statue of Paul Bogle stood in front of it from 1965 and was taken down to be mended after the fire. Bogle and Gordon became National Heroes in 1969."],
    captions: [[0, "Morant Bay, 2026."], [6, "The court-house was rebuilt after 1865. It burned in 2007."], [12.3, "Edna Manley's statue of Paul Bogle stood here from 1965.", "today-12"], [17.3, "It was taken down to be mended after the fire.", "today-16"], [20.6, "Paul Bogle and George William Gordon are National Heroes of Jamaica.", "today-20"], [25.6, "Thousands of others have no statue. Their names are in the record.", "today-24"]],
    shots: [
      { t: 0, p: [10, 8, 18], look: [0, 3, -10] },
      { t: 6, p: [6, 2.2, 6], look: [0, 4, -9] },
      { t: 12, p: [2.6, 1.8, 3.4], look: [0, 3.4, -2] },
      { t: 18, p: [-3, 2.2, 6], look: [0, 3.6, -2] },
      { t: 24, p: [-12, 6, 16], look: [0, 2, -8] },
    ],
    fov: [[0, 48], [6, 42], [12, 42], [18, 42], [24, 50]],
    acts: [],
    sounds: [[1, "begin"], [3, "wave"], [12, "bell"]],
    duration: 31,
  },
};
export const QUIZ = {
  title: "What do we really know?",
  items: [
    { q: "Why were people in St Thomas angry in 1865?", opts: [{ t: "Hunger, land and unfair courts", ok: true }, { t: "They wanted a new Governor from England" }, { t: "There was too much rain" }], why: "A dry year, low wages, land and courts they did not trust: the Commission heard about all of these." },
    { q: "What did the Royal Commission say about the burning of 1,000 houses?", opts: [{ t: "That it was needed" }, { t: "That it was \"wanton and cruel\"", ok: true }, { t: "Nothing" }], why: "Its report of 1866 says so in its last pages." },
    { q: "Where was George William Gordon on 11 October 1865?", opts: [{ t: "On the court-house steps" }, { t: "Not at Morant Bay at all", ok: true }, { t: "At Stony Gut" }], why: "He was arrested in Kingston, taken to Morant Bay and tried by the soldiers' court." },
    { q: "Which of these is made up in this game?", opts: [{ t: "The court-house burning" }, { t: "Hannah and her family", ok: true }, { t: "Martial law" }], why: "Hannah and her family are fictional. The rest is in the record." },
  ],
};

/* How each "talk again" line is said (owner, 29 November 2026: "I need them to be expressive, and appropriate for the lines they are speaking and
   facial expressions"). LINE_MOOD is the face and the gesture (engine/gesture.js, engine/face.js); LINE_TONE is how the voice says the same line
   (tools/audio/again-cast.mjs). One direction per line, so the voice and the face agree. */
export const LINE_MOOD = {
  "Mind the sun, child.": "calm",
  "I have seen bad years. This is one.": "sad",
  "Keep close, Hannah.": "calm",
  "Watch your brother.": "calm",
  "The ground is hard as a road.": "sad",
  "Rain will come. It always has.": "calm",
  "Can I come too?": "question",
  "I'm hungry, Hannah.": "sad",
  "Read, child. Reading is a door.": "explain",
  "Keep your voice low.": "afraid",
  "Mind my yams!": "no",
  "Keep by the stall.": "calm",
  "Move along. Go home.": "no",
  "This is police business.": "no",
  "Good day.": "calm",
  "Stand back from the door.": "no",
};
export const LINE_TONE = {
  "Mind the sun, child.": "affectionate",
  "I have seen bad years. This is one.": "sad",
  "Keep close, Hannah.": "affectionate",
  "Watch your brother.": "content",
  "The ground is hard as a road.": "sad",
  "Rain will come. It always has.": "content",
  "Can I come too?": "curious",
  "I'm hungry, Hannah.": "sad",
  "Read, child. Reading is a door.": "content",
  "Keep your voice low.": "anxious",
  "Mind my yams!": "determined",
  "Keep by the stall.": "content",
  "Move along. Go home.": "serious",
  "This is police business.": "serious",
  "Good day.": "neutral",
  "Stand back from the door.": "serious",
};
/* a person whose talk-again name differs from the name on their story lines keeps the same voice */
export const VOICE_AS = { "A clerk at King's House": "The clerk" };
