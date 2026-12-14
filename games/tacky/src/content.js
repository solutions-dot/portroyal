/* Every word the player reads. Abena, her mother Esi, Kofi, Yaa and Kwabena are fictional and the journal says so. Tacky was real: nothing he
   said was written down, so the few plain words he speaks here are imagined, and his journal page says so. Zachary Bayly, the old man in the
   cane (an unnamed man in Long's account) and the men on the Parade are real and have no invented words (Bayly's one sourced call is a
   journal line only). Sources: docs/games/tacky/sources.md. The line is in docs/games/tacky.md. */
export const TITLE = "Easter Monday, 1760: Tacky's War";
export const GAME = {
  id: "tacky",
  eye: 1.58,
  title: { place: "frontier", pos: [-4.2, 1.45, -19.3], look: [9, 1.55, -15.8] },
  fiction: "Abena and her family are fictional. Tacky was real, and the few words he says are imagined.",
  mature: ["This story is about the rising of Easter 1760 in St Mary, Jamaica, and what the planters did after it.", "It has fear, fighting, killing, hangings, iron cages and a burning at a stake, seen far off or as shadows. There is no blood."],
  recap: [
    { icon: "⚔️", label: "Tacky", page: "tacky", img: "recap/tacky.jpg" },
    { icon: "📜", label: "The new law", page: "act", img: "recap/act.jpg" },
    { icon: "🗿", label: "The monument", page: "plaque", img: "recap/plaque.jpg" },
  ],
};
export const CHAPTERS = [
  { id: "week", name: "The week before", year: "Frontier estate, April 1760", first: 8, last: 17, place: "frontier", caption: "Frontier estate, St Mary · Holy Week, 1760", intro: "You are Abena, fifteen. You work at Frontier, a sugar estate in St Mary. It is a hot week and the cane is high. Something is waiting." },
  { id: "basket", name: "The basket", year: "Frontier estate, Easter Monday", first: 20, last: 26, place: "frontier", caption: "Frontier estate · Easter Monday, 7 April 1760", intro: "It is Easter Monday. The work is stopped for the holiday. Everyone is quiet." },
  { id: "night", name: "The night", year: "Frontier estate, 8 April", first: 30, last: 35, place: "frontier", caption: "Frontier estate · after midnight, Tuesday 8 April 1760", intro: "It is past midnight. Mama says to keep Kwabena close and stay out of sight." },
  { id: "morning", name: "The morning turns", year: "Frontier estate, 8 April", first: 40, last: 46, place: "frontier", caption: "An estate in St Mary · Tuesday 8 April 1760", intro: "Word comes from the hills. People are sheltering in the works. Yaa wants water for them." },
  { id: "run", name: "The run", year: "The hills above Down's Cove", first: 50, last: 57, place: "hills", caption: "The hills above Down's Cove · 9 to 14 April 1760", intro: "Soldiers and militia are out. Mama takes you and Kwabena up into the hills." },
  { id: "after", name: "The quiet after", year: "Port Maria, 1760 to today", first: 60, last: 73, place: "port", caption: "Port Maria · April 1760, then today", intro: "The rising is over. The planters are counting, and judging." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { mother: "Mama", yaa: "Yaa", kofi: "Kofi", kwabena: "Kwabena", tacky: "Tacky", overseer: "The overseer", clerk: "The clerk" };
const L = (who, text) => ({ who, text });
export const TALK = {
  11: { yaa: [L("Yaa", "You are slow today. The sun is slow too."), L("You", "Everyone is quiet, Yaa."), L("Yaa", "Quiet is a kind of talking."), L("Yaa", "Take bread to Kofi. Do not ask him anything.")] },
  13: { kofi: [L("Kofi", "Bread. Good girl. Say nothing to the overseer."), L("You", "What would I say?"), L("Kofi", "That is the right answer.")] },
  16: { tacky: [L("Tacky", "Drink some water. The day is long."), L("You", "I am not thirsty."), L("Tacky", "Then you are lucky. Go to your mother.")] },
  17: { mother: [L("Mama", "You saw him. Now you did not see him."), L("You", "Who is he?"), L("Mama", "Someone people listen to. That is all you know."), L("Mama", "Stay close to me. Whatever happens.")] },
  20: { kwabena: [L("Kwabena", "Everyone is whispering. I cannot hear what."), L("You", "Then do not listen."), L("Kwabena", "You always say that. Mama sent me to find you.")] },
  21: { mother: [L("Mama", "Take this to the old man at the cane edge."), L("Mama", "Walk. Do not run. Do not look inside."), L("You", "What is in it?"), L("Mama", "A thing for an old man. Go.")] },
  24: { tacky: [L("Tacky", "Go home, child. Sleep. Tomorrow will be long."), L("You", "Is something happening?"), L("Tacky", "Go home. Say you saw nothing. It is the truth.")] },
  35: { mother: [L("Mama", "Say nothing. To anyone. Not to them. Not to us."), L("You", "Which us?"), L("Mama", "That is the question.")] },
  43: { yaa: [L("Yaa", "Drink. Then be quiet."), L("You", "Who are all these people?"), L("Yaa", "People who were afraid, like us. Do not ask more.")] },
  45: { kofi: [L("Kofi", "Do not look."), L("You", "I already did."), L("Kofi", "Then remember it. Do not say it.")] },
  46: { tacky: [L("Tacky", "Some will go home tonight. Let them go."), L("Kofi", "And you?"), L("Tacky", "I stay. Someone must. Drink, child.")] },
  52: { mother: [L("Mama", "We go up. Away from the road."), L("You", "Up where, Mama?"), L("Mama", "Where the soldiers do not go. Keep Kwabena close.")] },
  57: { mother: [L("Mama", "We go down. We say we were frightened."), L("You", "We were frightened."), L("Mama", "Then it is true. Say it well.")] },
  62: { clerk: [L("The clerk", "Name. Estate. Which side."), L("Mama", "We were on the estate. We stayed."), L("The clerk", "Stand there.")] },
  63: { mother: [L("Mama", "Some are told to go home. We wait."), L("You", "And the others?"), L("Mama", "Some go to the ship. We do not know where."), L("Mama", "Hold my hand.")] },
};
export const FLAVOUR = {
  yaa: ["Mind the sun, child.", "Quiet is a kind of talking."],
  kofi: ["Keep your head down.", "The pans do not wait."],
  mother: ["Keep close.", "Watch your cousin."],
  kwabena: ["What are they saying?", "I am not afraid."],
  tacky: ["Drink, child.", "Go home."],
  overseer: ["Back to work.", "Move along."],
  clerk: ["Stand there.", "Next."],
};
/* people who never speak in this game: tapping one gives your own thought, never a word of theirs */
export const SILENT = {};
export const SOURCES = {
  brown: { name: "Vincent Brown, Tacky's Revolt: The Story of an Atlantic Slave War (Harvard, 2020)", url: "https://www.hup.harvard.edu/books/9780674737655" },
  long: { name: "Edward Long, The History of Jamaica, vol. 2 (1774)", url: "https://archive.org/details/historyofjamaica02long" },
  edwards: { name: "Bryan Edwards, The History of the British West-Indies, vol. 2 (1793)", url: "https://archive.org/search?query=Bryan+Edwards+History+of+the+British+West-Indies" },
  letter: { name: "Vincent Brown, Tacky's Revolt: the interactive map of the war, by day (the 14 April 1760 letter is quoted in chapter 4)", url: "http://revolt.axismaps.com" },
  plaque: { name: "The plaque at the Tacky monument, Claude Stuart Park, Port Maria (signed Jamaica National Trust Commission)", url: "https://www.jnht.com" },
};
/* Journal pages. simple: the plain version. deeper: "Dig deeper". Every claim here is in docs/games/tacky/sources.md with its page. */
export const JOURNAL = [
  { id: "you", title: "Abena", simple: ["You are Abena, fifteen. You work at Frontier, a sugar estate in St Mary.", "Abena is a Gold Coast day name, for a girl born on a Tuesday."], deeper: ["Abena, Mama (Esi), Kofi, Yaa and Kwabena in this game are fictional. They stand for the many people of 1760 whose names were never written down.", "Frontier, Trinity, Port Maria, the Maroons, Tacky and the rising were real."] },
  { id: "frontier", title: "Frontier estate", simple: ["Frontier was a sugar estate in St Mary, owned by Ballard Beckford.", "A letter of 14 April 1760 says Tacky and a man named Jamaica were on it."], deeper: ["Trinity, nearby, belonged to Zachary Bayly.", "No plan or picture of the works at Frontier is known. The estate in this game is a general picture of a sugar estate of the time.", "Brown writes that Tacky laboured on an estate in St Mary."], source: "brown" },
  { id: "sugar", title: "The boiling house", simple: ["Cane was cut and crushed. The juice was boiled in copper pans until it turned to sugar.", "In crop time the boiling house worked day and night. The work was hot and hard."], deeper: ["This boiling house is a general picture. No picture of the one at Frontier is known.", "Many of the people enslaved in Jamaica in 1760 had been born in Africa."], source: "long" },
  { id: "tacky", title: "Tacky", simple: ["Tacky was a leader of the rising of Easter 1760.", "Two planters who wrote histories said he had been a chief in Guinea. The historian Vincent Brown thinks he was most likely a leader in Africa.", "Tacky may have been a title. In the Ga language of the Gold Coast, near Accra, it meant a man of royal office."], deeper: ["No picture of Tacky is known. His face and body in this game are stand-ins.", "The words he says in this game are imagined. Nothing he said was written down.", "Edward Long, a planter who wrote harshly about Black people, called him \"a young man of good stature\" and handsome. That is all we have of how he looked.", "The 14 April 1760 letter says he was on Frontier estate."], source: "brown" },
  { id: "easter", title: "Why Easter?", simple: ["At Easter, people who were enslaved were given days free of work.", "The days gave them time and cover. The rising began on Easter Monday night."], deeper: ["Long says people were allowed three days at Christmas, two at Easter and two at Whitsuntide.", "Planters later said Tacky was drunk, and that the real plan was for Whitsun, six weeks later. Brown says nobody knows if there was one plan.", "Many of the people in St Mary were newly arrived from Africa. They may have mistaken the dates, or there may have been no single plan."], source: "brown" },
  { id: "powder", title: "The powder", simple: ["Planters wrote that some people believed a powder would keep a man from being hurt.", "Nobody knows if the powder in the basket was one of these."], deeper: ["Edward Long wrote that an old Coromantee priest gave out a powder to be rubbed on the body. This is Long's account, written about ten years later by a man who was against the rising.", "The word obeah is the planters' spelling. After the rising the Act of 1760 made it a crime.", "This game does not show how such a thing was made or used."], source: "long" },
  { id: "port", title: "Port Maria", simple: ["Port Maria had a small fort on a bluff above the harbour. Almost no one guarded it.", "Just after midnight on 8 April, nearly a hundred people took the powder and nearly all the guns. The guard was killed."], deeper: ["They took four barrels of powder, a keg of musket balls and about forty working guns (Brown).", "Some went down to the bay and cut the lead weights off the fishing nets, to make shot.", "Sources differ on who was killed. The 14 April letter says the sentinel. Long says the storekeeper. This game says the guard and does not show it."], source: "brown" },
  { id: "bayly", title: "Zachary Bayly", simple: ["Zachary Bayly was a planter at Trinity.", "On the morning of 8 April he rode from estate to estate to raise the alarm."], deeper: ["Brown writes that Bayly rode toward the rising and called out to men from his own estate, \"Boys, don't you know me?\" They answered with gunshots (from the 14 April letter).", "The rider in this game stands for him. No words of his are in the game.", "Two enslaved men, Billy and Philip, rode to Spanish Town to bring the news to the Governor. They arrived by early afternoon."], source: "brown" },
  { id: "glade", title: "The glade", simple: ["Long wrote that about four hundred people, women among them, stopped in a glade to eat.", "Seventy or eighty mounted militia found them. Shots were fired from a distance. The people went back into the woods."], deeper: ["Long wrote this about ten years later. His dates are known to be wrong.", "He says the militia were short of powder and held back.", "He also says the Maroons of Scot's Hall refused to march until money was collected for them. Brown calls Long unreliable and partisan, so this game does not rely on it."], source: "long" },
  { id: "oldman", title: "The old man", simple: ["Long wrote that an old Coromantee man, a priest much respected by his countrymen, was caught \"with all his feathers, teeth\" and hanged.", "Many of his followers, seeing him killed so easily, turned away."], deeper: ["He is not named. Long wrote about ten years later, as a planter.", "This game shows him only as a far shape in a tree. No face, no close look.", "The feathers and teeth are Long's words. We do not know what the man really wore."], source: "long" },
  { id: "tackyslast", title: "Tacky, tired", simple: ["After the old man's death, Long says, many people went home.", "Tacky and others kept on. Within the week he was dead."], deeper: ["The words Tacky says in this game are imagined.", "The 14 April letter says he was wounded in a night attack at Down's Cove, and would not lead again until his men threatened to kill him."], source: "letter" },
  { id: "maroons", title: "The Maroons", simple: ["The Maroons were free Black communities, made free by treaties with Britain in 1739 and 1740.", "In 1760 the Governor called on them to help against the rising. Some towns did."], deeper: ["The Maroons in this game are seen only far off, in plain cotton, with no words.", "Their leaf camouflage is a tradition. No account of the time says so, so it is not shown.", "This game neither praises nor blames them."], source: "brown" },
  { id: "death", title: "How Tacky died", simple: ["On Monday 14 April, in a rocky valley above Down's Cove, a party under Charles Sweigle and parties from free Black towns killed Tacky and Jamaica.", "The accounts differ on who fired."], deeper: ["The 14 April letter says only that they \"killed their Leaders Tacky and Jamaica\".", "Long says a Maroon, Lieutenant Davy of Scot's Hall, shot Tacky as they both ran, and that his head was stuck on a pole at Spanish Town and later stolen.", "Long also says survivors went to a cave where it was thought some took their own lives, and that the Maroons brought ears to claim the reward. This game tells that in words only."], source: "letter" },
  { id: "yardwho", title: "The prisoners", simple: ["Many were taken at Port Maria. Ships took some away.", "Long says people who seemed to have been forced to join were let go."], deeper: ["On 25 April about 25 prisoners were put on a naval ship from the guard at Port Maria. The ship's list gives real names, such as Jenery, Port Royal, Cudjo, Sarah and Minah.", "About 500 were sent away for life. Most went to the Bay of Honduras.", "What happened to Abena is not said."], source: "brown" },
  { id: "parade", title: "Fortune and Kingston", simple: ["On 10 May 1760 two men of the rising, Fortune and Kingston, were hung alive in iron cages from a gallows on the parade near Halfway Tree.", "Their countrymen were allowed to gather round them."], deeper: ["The cages were made to fit the body. Fortune lived seven days. Kingston lived nine and \"kept his speech\".", "An eyewitness, Pierre Eugène du Simitière, wrote it down and drew it. Brown tells it on pages 154 to 155.", "We do not know what Fortune and Kingston said."], source: "brown" },
  { id: "spring", title: "Spring Path", simple: ["In June 1760 two men of the rising, Quaco and Anthony, were put to death at Spring Path in Kingston.", "Quaco was burnt at a stake. Anthony was hanged.", "Four women, Sappho, Princess, Sylvia and Doll, were made to watch with halters round their necks. They were not killed."], deeper: ["A letter from Kingston dated 14 June 1760 says so (Pennsylvania Gazette; Brown p. 159).", "This game shows it only as firelight and shadow.", "The planters used these deaths to frighten others."], source: "brown" },
  { id: "act", title: "The Act of 1760", simple: ["After the rising the planters passed a new law, on 18 December 1760.", "It made obeah a crime for the first time. It also limited gatherings and holidays."], deeper: ["The page in this game is Brown's figure 6.1, from the National Archives, CO 139/21, in a clerk's hand.", "The wording read in the game is from the Obeah Histories transcription of that page.", "Brown writes that it said no two holidays should follow one another."], source: "brown" },
  { id: "plaque", title: "The monument", simple: ["In Claude Stuart Park, Port Maria, a monument to Tacky stands by the sea. People lay wreaths at it.", "Since 2022, 8 April has been National Chief Takyi Day.", "Tacky is not a National Hero. Many Jamaicans say he should be. The question is open."], deeper: ["The plaque says \"Easter Sunday\". The 14 April 1760 letter shows the march was on Easter Monday night, just after midnight on 8 April.", "The plaque says the rebels raided a garrison. Long says the fort had none, and the letter says there was one guard.", "Its last sentence is the monument's own claim, not a record. Its words are in the game as written on the stone."], source: "plaque" },
  { id: "numbers", title: "The count", simple: ["Brown counts about 60 white people killed.", "He counts over 500 Black people killed in battle, executed or driven to suicide, and about 500 more sent from the island for life."], deeper: ["Other counts are higher or lower. Long wrote a total of about a thousand killed, driven to suicide, executed or sent away.", "No rebel's own words about the rising are known. That is a gap in the record.", "Apongo's war in Westmoreland, from May to August, was a second rising. It is not told here."], source: "brown" },
];
export const CARDS = {
  week: { title: "The week before", lines: ["Frontier estate, in the cane country of St Mary, in Holy Week."], scary: false },
  torches: { title: "Easter Monday night", lines: ["After dark, many people walk the same way, quietly. You see only shapes."], scary: false },
  night: { title: "The night", lines: ["Past midnight, people from the estates walk to Port Maria. At the fort, a guard is killed. You see only the road, from far off."], hurt: true },
  glade: { title: "The glade", lines: ["Tuesday morning. Far off, a crowd stops to eat. Riders find them. Shots in the trees. People run. Nobody is hurt in front of you."], hurt: true },
  run: { title: "Into the hills", lines: ["Soldiers, militia and Maroons are out. You and your family go up into the hills."], scary: false },
  valley: { title: "The rocky valley", lines: ["From the rocks you see a chase far down in the valley. At the shot, the camera turns away. You do not see what happens. The accounts of this day differ."], hurt: true },
  yard: { title: "Port Maria, after", lines: ["Many people sit in a yard by the bay. A clerk with a book calls their names. A ship waits."], scary: false },
  parade: { title: "The Parade, Kingston", lines: ["10 May 1760. Far across an open square, a tall gallows with two iron cages. The cages hold two men who are still alive. It is told from far away. Nothing is close."], hurt: true },
  spring: { title: "Spring Path, Kingston", lines: ["A June evening. A fire in the dark and a crowd. You see firelight and shadows, not the people. A man is burnt at a stake."], hurt: true },
  today: { title: "Back in 2026", lines: ["Port Maria today."], scary: false },
  end: { title: "What we really know", lines: ["The record: a rising on Easter Monday night, 1760, in St Mary, and what followed it.", "About 60 white people and over 500 Black people were killed. About 500 more were sent away.", "Abena and her family are made up. Tacky was real. The words you heard him say are imagined."], scary: false },
};
/* Films. Camera paths are tuned in the dev build (?test=film). Where a film moves people, the place does it (Q.films[key](t)). Captions that are
   spoken by Tacky are his imagined words (his journal page says so). */
export const FILMS = {
  week: {
    place: "frontier", next: 11, journal: "frontier", title: "The week before",
    read: ["Frontier was a sugar estate in St Mary, owned by Ballard Beckford. Tacky and a man named Jamaica were on it (a letter of 14 April 1760).", "It was Holy Week. Easter was a few days away."],
    captions: [[0, "Frontier estate, in St Mary. Holy Week, 1760."], [7, "Sugar. The cane is high, and the boiling house never stops."], [14, "People talk low. Something is waiting."]],
    shots: [
      { t: 0, p: [16, 11, 22], look: [0, 1, -4] },   /* clear of the palm at [22, 14]: from [22, 11, 18] the lens opened inside its crown */
      { t: 7, p: [8, 4.5, 12], look: [8, 1.6, -6] },
      { t: 14, p: [-4, 2.2, 8], look: [-12, 1.4, 3] },
      { t: 20, p: [2, 1.8, 0], look: [4, 2.0, -14] },
    ],
    fov: [[0, 50], [7, 42], [14, 40], [20, 48]],
    acts: [],
    sounds: [[1, "begin"], [6, "hearth"], [12, "wind"]],
    duration: 22,
  },
  torches: {
    place: "frontier", next: 30, journal: "easter", title: "Easter Monday night",
    read: ["On Easter Monday night, people from several estates walked in the dark toward Port Maria.", "The 14 April 1760 letter says the march was just after midnight."],
    captions: [[0, "It is Easter Monday night."], [7, "Between the cane, many people walk the same way, quietly."], [15, "Nobody speaks. Then the dark is empty."]],
    shots: [
      { t: 0, p: [-8, 1.25, -19.6], look: [6, 1.2, -17.0] },   /* crouched in the cane edge, the line on the far half of the track */
      { t: 7, p: [-8, 1.25, -19.6], look: [8, 1.3, -17.0] },
      { t: 15, p: [-8, 1.25, -19.6], look: [-14, 1.4, -17.2] },
    ],
    fov: [[0, 46], [7, 40], [15, 44]],
    acts: [],
    sounds: [[1, "begin"], [4, "steps"], [8, "steps"], [12, "steps"]],
    duration: 19,
  },
  night: {
    place: "frontier", next: 32, journal: "port", title: "The night",
    read: ["Just after midnight on 8 April, nearly a hundred people from the estates marched on the fort at Port Maria. They took four barrels of powder and about forty guns. The guard was killed.", "Sources differ on who was killed. The 14 April letter says the sentinel."],
    captions: [[0, "Past midnight, at the end of Easter Monday."], [7, "A line of people walks out of the estate, toward the road to Port Maria."], [15, "The line goes on to the fort at Port Maria, for the powder and the guns."], [22, "The guard is killed. You do not see it. You hear a shot, far off."], [29, "Then it is quiet. The estate is awake."]],
    shots: [
      { t: 0, p: [-3, 1.6, 6], look: [4, 1.2, 12] },
      { t: 7, p: [-3, 1.6, 6], look: [14, 1.2, -1] },   /* the line coming down the track from the yard */
      { t: 15, p: [-3, 1.6, 6], look: [4, 1.3, 14] },   /* out through the gate */
      { t: 22, p: [-3, 1.6, 6], look: [4, 1.8, 30] },   /* and away down the road. From [-6, 1.6, 8] the hut at [-6, 15] stood across the road: the line passed behind it */
      { t: 29, p: [-3, 1.6, 6], look: [-12, 1.8, 2] },
    ],
    fov: [[0, 48], [7, 42], [15, 40], [22, 34], [29, 48]],
    acts: [],
    sounds: [[1, "begin"], [5, "steps"], [9, "steps"], [13, "steps"], [22.5, "shot"], [29, "wind"]],
    duration: 33,
  },
  glade: {
    place: "frontier", next: 42, journal: "glade", title: "The glade",
    read: ["Long wrote that about four hundred people, women among them, stopped in a glade to eat and drink. About seventy or eighty mounted militia found them, and fired from a distance. The people fired back from the woods, then went back into the trees.", "Long wrote this about ten years later. He gives no date."],
    captions: [[0, "Tuesday morning. Far off, in a glade, a crowd has stopped to eat."], [8, "Women are among them. Smoke rises from the fires."], [15, "Riders come. Seventy or eighty."], [20, "Shots, from far off. Shots from the trees."], [26, "The people go back into the wood. The glade is empty."]],
    shots: [
      { t: 0, p: [22.2, 2.4, 2.2], look: [46, 2.0, -14] },
      { t: 8, p: [22.2, 2.4, 2.2], look: [46, 1.8, -14] },
      { t: 15, p: [22.2, 2.4, 2.2], look: [50, 1.8, -12] },
      { t: 20, p: [22.2, 2.4, 2.2], look: [50, 1.8, -12] },
      { t: 26, p: [22.2, 2.4, 2.2], look: [46, 2.4, -14] },
    ],
    fov: [[0, 36], [8, 30], [15, 38], [20, 42], [26, 36]],
    acts: [],
    sounds: [[1, "begin"], [4, "crowd"], [9, "hearth"], [15, "hoof"], [21, "shot"], [22.5, "shot"], [23.6, "volley"], [27, "wind"]],
    duration: 30,
  },
  run: {
    place: "hills", next: 52, journal: "maroons", title: "Into the hills",
    read: ["Soldiers of the 74th and 49th, militia, sailors and Maroons from the free towns were sent against the rising. The Governor called on the Maroons by the treaties of 1739 and 1740.", "Many families ran into the hills."],
    captions: [[0, "9 to 14 April. The hills above Down's Cove."], [7, "Soldiers, militia and Maroons are out."], [14, "Many families have run into the hills."]],
    shots: [
      { t: 0, p: [10, 12, 18], look: [-4, 2, -8] },
      { t: 7, p: [4, 3.2, 12], look: [-8, 2, -6] },
      { t: 14, p: [-2, 1.8, 8], look: [-10, 2.4, -8] },
    ],
    fov: [[0, 52], [7, 44], [14, 40]],
    acts: [],
    sounds: [[1, "begin"], [3, "wind"], [9, "steps"]],
    duration: 18,
  },
  valley: {
    place: "hills", next: 57, journal: "death", title: "The rocky valley",
    read: ["On Monday 14 April a party under Charles Sweigle, with parties from the free Black towns, found the rising in a rocky valley above Down's Cove and killed the leaders, Tacky and Jamaica (the 14 April letter).", "Long says Lieutenant Davy of the Maroons shot Tacky as they both ran. The accounts differ. The game turns away at the shot."],
    captions: [[0, "Monday morning, 14 April. Far below in the valley, a man comes up the stream."], [8, "It is Tacky. His arm is wrapped. Men are behind him."], [14, "He stops. He looks up at the rocks, straight at you."], [17, "\"Stay down. Stay quiet. Live.\""], [22, "He goes on. Far off, men chase along the stream."], [29, "A shot."], [31, "You look away, up to the ridge. Wind, and the long quiet."], [37, "The journal says what the writers said. The accounts differ."], [41, "Then a runner calls, far off."]],
    shots: [
      { t: 0, p: [-17.5, 3.6, -9.5], look: [2, 0.5, -38] },
      { t: 8, p: [-17.5, 3.6, -9.5], look: [-5, 0.8, -29] },
      { t: 14, p: [-17.5, 3.6, -9.5], look: [-11.2, 1.0, -21.9] },
      { t: 17, p: [-17.5, 3.5, -9.5], look: [-11.2, 1.3, -21.9] },
      { t: 22, p: [-17.5, 3.6, -9.5], look: [-8, 0.8, -27] },
      { t: 29, p: [-17.5, 3.6, -9.5], look: [-6, 0.6, -30] },
      { t: 31, p: [-17.5, 3.6, -9.5], look: [-11, 4.5, -4] },
      { t: 36, p: [-17.5, 3.4, -9.5], look: [-4, 9, -22] },
      { t: 40, p: [-17.5, 3.6, -9.5], look: [2, 0.8, -38] },
    ],
    fov: [[0, 44], [8, 36], [14, 30], [17, 30], [22, 40], [29, 26], [31, 40], [36, 44], [41, 44]],
    acts: [],
    sounds: [[1, "begin"], [3, "wind"], [4, "stream"], [10, "steps"], [29, "shot"], [40, "wind"], [42, "sad"]],
    duration: 46,
  },
  yard: {
    place: "port", next: 62, journal: "yardwho", title: "Port Maria, after",
    read: ["After the rising, many prisoners were taken to Port Maria. On 25 April about 25 were put on a naval ship from the guard there.", "Long says people who seemed to have been forced to join the rising were let go. About 500 were sent away from the island for life."],
    captions: [[0, "Port Maria, after the rising."], [7, "A fenced yard by the bay. Many people sit on the ground."], [14, "A clerk with a book calls their names."], [21, "In the bay, a ship waits."]],
    shots: [
      { t: 0, p: [-4, 5, 14], look: [-4, 1, 2] },
      { t: 7, p: [-8, 2.2, 8], look: [-8, 1.0, -2] },
      { t: 14, p: [-12, 1.8, 6.4], look: [-12, 1.2, 3.4] },
      { t: 20.6, p: [-12, 1.75, 6.0], look: [-12, 1.2, 3.4] },   /* the clerk shot holds through its line (a glide from 14 s showed the bay over "A clerk with a book calls their names", and passed through the sand) */
      { t: 21, p: [2, 2.6, 14], look: [10, 2.0, 40], cut: true },
    ],
    fov: [[0, 50], [7, 42], [14, 36], [20.6, 36], [21, 40]],
    acts: [[14, "clerk", "Talk1"]],
    sounds: [[1, "begin"], [4, "wave"], [10, "crowd"], [16, "wave"]],
    duration: 26,
  },
  parade: {
    place: "kingston", next: 66, journal: "parade", title: "The Parade, Kingston",
    read: ["On 10 May 1760 two men of the rising, Fortune and Kingston, were hung alive in iron cages from a gallows twenty feet high on the parade near Halfway Tree. The cages were made to fit the body. Fortune lived seven days. Kingston lived nine and \"kept his speech\".", "Their countrymen were allowed to gather round. We do not know the men's words. (Pierre Eugène du Simitière, an eyewitness, in Brown, pp. 154 to 155.)"],
    captions: [[0, "Kingston. The Parade, near Halfway Tree. Saturday, 10 May 1760."], [7, "A gallows stands in the square, twenty feet high. Two iron cages hang from it."], [14, "Their countrymen stand round it, quietly. Nobody stops them."], [21, "Night comes. It is cold, after a hot day."], [28, "Seven days. Nine days."]],
    shots: [
      { t: 0, p: [0, 4, 30], look: [0, 4, 0] },
      { t: 7, p: [0, 2.2, 24], look: [0, 5.6, 0] },
      { t: 14, p: [-6, 1.6, 22], look: [0, 3.4, 0] },
      { t: 21, p: [-8, 2.0, 26], look: [0, 4.4, 0] },
      { t: 28, p: [0, 7, 34], look: [0, 4.6, 0] },
    ],
    fov: [[0, 46], [7, 36], [14, 40], [21, 38], [28, 50]],
    acts: [],
    sounds: [[1, "begin"], [4, "wind"], [15, "murmur"], [24, "wind"]],
    duration: 33,
  },
  spring: {
    place: "kingston", next: 68, journal: "spring", title: "Spring Path, Kingston",
    read: ["In June 1760 two men of the rising, Quaco and Anthony, were put to death at Spring Path, in Kingston. Quaco was burnt at a stake. Anthony was hanged, and his head was put on a pole by the road to Greenwich.", "Four women, Sappho, Princess, Sylvia and Doll, were made to watch with halters round their necks. They were not killed. (A letter from Kingston, 14 June 1760, in the Pennsylvania Gazette; Brown, p. 159.)"],
    captions: [[0, "Kingston. Spring Path. A June evening in 1760."], [7, "A crowd gathers. A post stands in the open ground."], [14, "Four women are led forward. Each has a halter round her neck."], [21, "A fire is lit. The light moves over the faces."], [28, "The crowd's shadows climb a wall, huge and still."], [35, "The camera goes up, to the smoke and the first stars."]],
    shots: [
      { t: 0, p: [-30, 3, 20], look: [-30, 2, 40] },
      { t: 7, p: [-30, 2.4, 22], look: [-30, 1.4, 40] },
      { t: 14, p: [-34, 1.9, 24], look: [-30, 1.4, 40] },
      { t: 21, p: [-26, 2.0, 24], look: [-30, 1.6, 40], cut: true },   /* a cut, and night has fallen */
      { t: 28, p: [-24, 2.2, 26], look: [-30, 3.2, 50] },
      { t: 35, p: [-30, 1.5, 25], look: [-30, 16, 46] },   /* up, past the wall, to the smoke and the stars */
    ],
    fov: [[0, 46], [7, 40], [14, 38], [21, 36], [28, 40], [35, 50]],
    acts: [],
    sounds: [[1, "begin"], [8, "murmur"], [21, "fire"], [28, "bell"], [29, "murmur"]],
    duration: 41,
  },
  today: {
    place: "port", next: 71, journal: "plaque", title: "Back in 2026",
    read: ["A monument to Tacky stands in Claude Stuart Park, Port Maria. Every year on 8 April, National Chief Takyi Day is marked there.", "Tacky is not a National Hero. Many Jamaicans say he should be."],
    captions: [[0, "Port Maria, 2026."], [6, "In the park by the sea, a monument to Tacky."], [13, "Each year on 8 April, people gather here."], [19, "He is not a National Hero. Many say he should be."]],
    shots: [
      { t: 0, p: [14, 9, 18], look: [2, 1.5, -2] },
      { t: 6, p: [14, 2.6, 8], look: [10, 1.4, -1] },
      { t: 13, p: [6, 1.8, 5], look: [10, 1.2, -1] },
      { t: 19, p: [10, 5, 12], look: [10, 2, -2] },
    ],
    fov: [[0, 48], [6, 40], [13, 36], [19, 46]],
    acts: [],
    sounds: [[1, "begin"], [3, "wave"], [13, "bell"]],
    duration: 25,
  },
};
export const QUIZ = {
  title: "What do we really know?",
  items: [
    { q: "On what night did the march to Port Maria begin?", opts: [{ t: "Easter Monday night, just after midnight on 8 April", ok: true }, { t: "Good Friday" }, { t: "Christmas" }], why: "The 14 April 1760 letter says so. The plaque and Long are a night early." },
    { q: "What do we know about the words Tacky said?", opts: [{ t: "Every word was written down" }, { t: "None were written down. His words here are imagined", ok: true }, { t: "They are in the Act of 1760" }], why: "No rebel's own words about the rising are known." },
    { q: "What did the Act of 1760 do?", opts: [{ t: "It ended slavery" }, { t: "It made obeah a crime and limited gatherings and holidays", ok: true }, { t: "It freed the Maroons" }], why: "The planters made a harsher law after the rising." },
    { q: "Which of these is made up in this game?", opts: [{ t: "The rising of Easter 1760" }, { t: "Abena and her family", ok: true }, { t: "Fortune and Kingston in the cages" }], why: "Abena and her family are fictional. The rest is in the record." },
  ],
};
export const LINE_MOOD = {
  "Mind the sun, child.": "calm", "Quiet is a kind of talking.": "calm", "Keep your head down.": "afraid", "The pans do not wait.": "calm",
  "Keep close.": "calm", "Watch your cousin.": "calm", "What are they saying?": "question", "I am not afraid.": "no",
  "Drink, child.": "calm", "Go home.": "calm", "Back to work.": "no", "Move along.": "no", "Stand there.": "no", "Next.": "no",
};
export const LINE_TONE = {
  "Mind the sun, child.": "affectionate", "Quiet is a kind of talking.": "content", "Keep your head down.": "anxious", "The pans do not wait.": "serious",
  "Keep close.": "affectionate", "Watch your cousin.": "content", "What are they saying?": "curious", "I am not afraid.": "determined",
  "Drink, child.": "content", "Go home.": "serious", "Back to work.": "serious", "Move along.": "serious", "Stand there.": "serious", "Next.": "neutral",
};
export const VOICE_AS = {};
