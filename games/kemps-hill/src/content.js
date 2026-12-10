/* Every word the player reads. Kwasi, Ama, Jack, Mother Yaa, the watchman and the French sailor are fictional and the journal says so. Mr Hubbard, Colonel Sutton and
   Major Richard Lloyd were real: the record gives their names and what they did, not what they said, so their few plain words here are imagined and their journal pages say so.
   Du Casse and Sir William Beeston are only named. Sources: docs/games/kemps-hill/record.md. The line (Tacky's, no blood) is in docs/games/kemps-hill.md. */
export const TITLE = "Kemp's Hill, 1694";
export const GAME = {
  id: "kemps-hill",
  eye: 1.4,
  title: { place: "yard", pos: [-15, 1.6, 8.4], look: [4, 2.6, -6] },
  fiction: "Kwasi and his people are fictional. Hubbard, Sutton and Lloyd were real, and the few plain words they say are imagined.",
  mature: ["This story is about the French landing at Carlisle Bay in July 1694 and the stand at a brick house.", "It has fear, fighting, killing and fire, seen from where you stand. There is no blood."],
  recap: [
    { icon: "🏠", label: "The brick house", page: "house" },
    { icon: "🔭", label: "Kemp's Hill", page: "kemp" },
    { icon: "📜", label: "The count", page: "count" },
  ],
};
export const CHAPTERS = [
  { id: "warning", name: "Smoke in the east", year: "Clarendon, June and July 1694", first: 8, last: 17, place: "yard", caption: "Mr Hubbard's land, Clarendon · June 1694", intro: "You are Kwasi, fourteen, enslaved on Mr Hubbard's land by the Rio Minho. For a month the east has been burning. The French are in Jamaica." },
  { id: "hill", name: "The camp on the hill", year: "Kemp's Hill, 18 July 1694", first: 20, last: 27, place: "hill", caption: "Kemp's Hill · Wednesday 18 July 1694", intro: "Mr Hubbard sends you up to the old camp on the hill with water for the watchman. From there you can see the whole bay." },
  { id: "wall", name: "The breastwork", year: "Carlisle Bay, 19 July 1694", first: 30, last: 39, place: "shore", caption: "Carlisle Bay · Thursday 19 July 1694", intro: "The men have built a wall of earth and timber between the sea and the river. You are sent to carry for them. The French are landing." },
  { id: "hungry", name: "Hungry days", year: "Carlisle Bay, 20 and 21 July", first: 40, last: 49, place: "shore", caption: "The road to Carlisle Bay · 20 and 21 July 1694", intro: "The wall has fallen. The French have not gone. The men are tired and nobody laid in food. They gather by an old cotton tree." },
  { id: "house", name: "The brick house", year: "Mr Hubbard's house, Sunday 22 July", first: 50, last: 69, place: "yard", caption: "Mr Hubbard's house · Sunday 22 July 1694", intro: "The French are marching up the road. Mr Hubbard's brick house stands in their way, with twenty men inside." },
  { id: "after", name: "What the fleet took", year: "Clarendon, 24 July 1694, and today", first: 70, last: 81, place: "yard", caption: "Clarendon · 24 July 1694, then today", intro: "The fleet has sailed. The yard is quiet. People are counting, and some are gone." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { ama: "Ama", yaa: "Mother Yaa", jack: "Jack", watchman: "The watchman", hubbard: "Mr Hubbard", lloyd: "Major Lloyd", sutton: "Colonel Sutton", sailor: "The French sailor" };
const L = (who, text) => ({ who, text });
export const TALK = {
  11: { jack: [L("Jack", "Folk came in all night from the east."), L("You", "From Cow Bay?"), L("Jack", "From everywhere. The French burn the estates."), L("Jack", "They take people too. Not only goods. Give them water.")] },
  13: { ama: [L("Ama", "You hold that jar as if it were glass."), L("You", "Will the French come here, Ama?"), L("Ama", "Mr Hubbard says men are coming from Spanish Town."), L("Ama", "Soldiers or French, we cook for them. Stay near me.")] },
  15: { hubbard: [L("Mr Hubbard", "The Governor has called out every man he can find."), L("You", "What must I do, sir?"), L("Mr Hubbard", "Carry. Fetch. Keep out of the way."), L("Mr Hubbard", "Go up Kemp's Hill. Take the watchman water.")] },
  21: { watchman: [L("The watchman", "Good boy. The water is cold."), L("You", "What are you watching for?"), L("The watchman", "Sails. A month they were at Cow Bay."), L("The watchman", "Take the glass. Look south.")] },
  25: { watchman: [L("The watchman", "They are turning in. Run to Mr Hubbard. Tell him."), L("You", "Where will they land?"), L("The watchman", "Carlisle Bay. Where else? Go!")] },
  30: { sutton: [L("Colonel Sutton", "Keep low behind the bank."), L("You", "Is it strong, sir?"), L("Colonel Sutton", "It is what we had time to build."), L("Colonel Sutton", "Bring the cartridges. Quickly.")] },
  34: { jack: [L("Jack", "Quiet now. Hear that? Nobody is shooting."), L("You", "Did the wall hold, Jack?"), L("Jack", "It did not. But we are still here."), L("Jack", "Go. Find where the men are resting.")] },
  41: { sailor: [L("The sailor", "Water. Please."), L("You", "Why did you come here?"), L("The sailor", "They told us the island was easy. Few men. Little powder."), L("The sailor", "Is it easy?"), L("You", "No."), L("The sailor", "I see that now."), L("You", "Do your ships carry people away?"), L("The sailor", "I have seen it. I did not like it.")] },
  43: { lloyd: [L("Major Lloyd", "They say I command now."), L("You", "Mr Hubbard's house has twenty men, sir."), L("Major Lloyd", "Then Hubbard's house is where we stand."), L("Major Lloyd", "Eat. Sleep. Tomorrow is Sunday.")] },
  50: { hubbard: [L("Mr Hubbard", "Shutters shut. Bread and water ready."), L("You", "Will they come here, sir?"), L("Mr Hubbard", "Up the road. Carry cartridges, then water."), L("Mr Hubbard", "Then stay low.")] },
  56: { lloyd: [L("Major Lloyd", "Fifty men in the house tonight."), L("You", "And the rest, sir?"), L("Major Lloyd", "In the cane, by the road. Quiet as stones."), L("Jack", "Stay close to me, Kwasi.")] },
  72: { yaa: [L("Mother Yaa", "Ama's place by the fire is empty."), L("You", "Where is she?"), L("Mother Yaa", "The French took people from the river. She was there."), L("You", "We must find her."), L("Mother Yaa", "Nobody knows where the ships go. Eat, child.")] },
  74: { hubbard: [L("Mr Hubbard", "I must send the Governor a list."), L("You", "Will the Governor write their names?"), L("Mr Hubbard", "I will write a number."), L("Mr Hubbard", "That is what the Governor asks for.")] },
};
export const FLAVOUR = {
  ama: ["Stay near me.", "Mind the fire."],
  yaa: ["Eat, child.", "Hush now."],
  jack: ["Keep your head down.", "Stay close."],
  watchman: ["South. Look south.", "Sails are coming."],
  hubbard: ["Carry. Fetch.", "Stay low."],
  lloyd: ["Eat. Sleep.", "Quiet as stones."],
  sutton: ["Keep low.", "Quickly."],
  sailor: ["Water. Please.", "I did not want this."],
};
/* people who never speak in this game: tapping one gives your own thought, never a word of theirs */
export const SILENT = {};
export const SOURCES = {
  cundall: { name: "Frank Cundall, Historic Jamaica (1915), the account of Carlisle Bay taken from Sir William Beeston's narrative", url: "https://www.gutenberg.org/ebooks/70109" },
  beeston: { name: "Sir William Beeston, A Narrative of the Descent on Jamaica by the French (British Library, Add MS 12430; printed in Interesting Tracts relating to the Island of Jamaica, 1800)", url: "https://discovery.nationalarchives.gov.uk/details/r/N13769543" },
  csp: { name: "Calendar of State Papers, Colonial: America and West Indies, vol. 14 (1693 to 1696), British History Online", url: "https://www.british-history.ac.uk/cal-state-papers/colonial/america-west-indies/vol14" },
  nlj: { name: "National Library of Jamaica, Place Names of Clarendon (Kemp's Hill Lookout)", url: "https://nlj.gov.jm/wp-content/uploads/2025/11/Place_Names_of_Clarendon.pdf" },
};
/* Journal pages. simple: the plain version. deeper: "Dig deeper". Every claim here is in docs/games/kemps-hill/record.md. */
export const JOURNAL = [
  { id: "you", title: "Kwasi", simple: ["You are Kwasi, fourteen, enslaved on Mr Hubbard's land near the Rio Minho, in Clarendon.", "Kwasi is an Akan day name, for a boy born on a Sunday."], deeper: ["Kwasi, Ama, Jack, Mother Yaa, the watchman and the French sailor in this game are fictional.", "The record names no enslaved person at Carlisle Bay in 1694. It says only that there were \"negroes\" in the breastwork, and that the French carried about 1,300 enslaved people away."] },
  { id: "east", title: "Smoke in the east", simple: ["The French landed on 17 June and spent a month burning estates from Cow Bay to Port Morant.", "A sea captain reported that they carried off about 2,000 enslaved people and 200 white prisoners."], deeper: ["That report is Benjamin Burton's, sworn on 27 August 1694. It is about the east of the island, not Carlisle Bay.", "Cundall, from Beeston, counts about 1,300 enslaved people carried off in all. The two numbers do not agree, and no one has settled them."] },
  { id: "warning", title: "Captain Elliott's canoe", simple: ["On 31 May 1694 Captain Elliott of Jamaica escaped from the French at Petit Goave in a small canoe.", "He warned Jamaica that Du Casse was coming with twenty ships and 3,000 men."], deeper: ["The Lieutenant-Governor, Sir William Beeston, called out the militia and proclaimed martial law. He gave up the outlying ports and gathered the men near the middle of the island.", "King William III later gave Elliott a gold chain and medal and money, Cundall writes. Beeston does not speak in this game."] },
  { id: "hubbard", title: "Mr Hubbard's house", simple: ["The record names the owner of the brick house only as Mr Hubbard.", "It was well walled. Twenty men held it, with food."], deeper: ["A writer in 1828 said the brick house still stood, with shot visible in its walls, near a cotton tree on the road from the Alley to Carlisle Bay. Local tradition puts it at Gales, a hamlet on Amity Hall estate.", "Nothing else is known of Hubbard, his family or his house, so the house in this game is a general picture, and what Hubbard says is imagined."] },
  { id: "kemp", title: "Kemp's Hill", simple: ["Kemp's Hill is a hill in Clarendon, about four miles from the Alley.", "It was once an English camp, called Camp Hill. From the top you can see Carlisle Bay."], deeper: ["The National Library of Jamaica says the lookout was used during the French attack of 1694. It does not say how.", "Old cannon lie on top today. Nobody has shown they were there in 1694. In this game the hill is a lookout, which is a likely reading and not a record."] },
  { id: "fleet", title: "The French fleet", simple: ["On 18 July 1694 Beeston saw seventeen ships heading for Carlisle Bay.", "The French landed the next morning, about 1,400 or 1,500 men."], deeper: ["Cundall, from Beeston: the French had three men-of-war and 23 transports in all.", "The ships in this game are general pictures. No drawing of them is known."] },
  { id: "ducasse", title: "Jean-Baptiste du Casse", simple: ["Du Casse was the French Governor of Saint-Domingue. He led the attack.", "Two Irishmen had told him that Jamaica had few men and was easy to take."], deeper: ["Cundall writes that they told him two hundred men would take Port Royal. He was driven back at Carlisle Bay and sailed home to Saint-Domingue.", "Du Casse does not speak or appear in this game. He is only named."] },
  { id: "breastwork", title: "The breastwork", simple: ["The English built a wall of earth and timber near the shore, with the sea on one side and the Rio Minho on another.", "A wood was left standing on the east side, where the French could hide."], deeper: ["Beeston called it \"ill-made and worse contrived\", and said no food had been laid in for men or horses.", "Colonel Sutton of Clarendon built it. 250 men held it, \"in addition to negroes\". Those words are all the record says about the enslaved men there. Sutton's words in this game are imagined."] },
  { id: "wallfell", title: "The wall falls", simple: ["On 19 July the French attacked hotly. The defenders crossed the river.", "Then tired men from St Catherine and St Elizabeth, after a march of thirty-six miles, charged, and the French fell back."], deeper: ["Cundall, from Beeston: the defenders \"fought bravely and killed many of the enemy\" before they crossed.", "The numbers of dead on each side are doubtful. See the page \"The count\"."] },
  { id: "hunger", title: "Hungry days", simple: ["For two days there were only small fights. The men were hungry and tired.", "Nobody had stored food for men or horses."], deeper: ["The next big day was Sunday 22 July. The days between are the quietest in the record.", "This game shows you carrying bread to the men. The record does not say who did."] },
  { id: "sailor", title: "The French sailor", simple: ["The French sailor in this game is fictional.", "The record does not say whether any French were taken prisoner at Carlisle Bay."], deeper: ["His words are imagined. The idea that the French were told the island was easy comes from the record: two Irishmen told Du Casse so (Cundall).", "This part of the story is invented, and is here to show that the men on the other side were people too."] },
  { id: "tree", title: "The cotton tree", simple: ["A writer in 1828 said a cotton tree on the road to Carlisle Bay marked where the English gathered, and the grave of many soldiers."], deeper: ["The writer was Bridges, in his Annals of Jamaica. No one has shown the tree still stands.", "Silk cotton trees grow very tall, with wide roots like walls."] },
  { id: "lloyd", title: "Major Richard Lloyd", simple: ["Richard Lloyd was \"chosen to command\" at the brick house.", "Later he was chief justice of Jamaica."], deeper: ["In 1699 he wrote that he was \"a principal actor\" against the French and had a journal of the whole affair. He said Beeston did not deserve the gift of £1,500 that the Assembly voted him.", "No copy of Lloyd's journal is known. No words of his are recorded. What he says here is imagined."] },
  { id: "house", title: "The brick house", simple: ["On Sunday 22 July the French marched up to Mr Hubbard's brick house. Twenty men held it.", "The French lost several of their best officers. A detachment from the bay came to help."], deeper: ["That night Major Lloyd put fifty men inside and prepared an ambush. The French, having lost so many men and officers and seeing they could not go further, burned the little town of Carlisle, spiked the guns and went back to their ships.", "On Tuesday 24 July the whole fleet sailed."] },
  { id: "ambush", title: "The night before", simple: ["Major Lloyd put fifty men into the house and laid an ambush.", "The French did not press the attack."], deeper: ["The record does not say where the men lay or what was said that night. The cane and the dark road in this game are a general picture.", "Lloyd's own journal would have told it. It is lost."] },
  { id: "enslaved", title: "The enslaved at Carlisle Bay", simple: ["The record says there were \"negroes\" with the 250 men in the breastwork.", "It does not say who they were, what they were told, or whether they were armed."], deeper: ["About 1,300 enslaved people were carried off by the French, Cundall writes from Beeston. Nobody knows their names or where they were taken.", "This game does not claim to know how any enslaved person felt about the fighting. It shows that they were there, and that they could be taken by either side's war."] },
  { id: "count", title: "The count", simple: ["Beeston said about 550 French were killed at Carlisle Bay. The French priest Père Labat said only 150.", "On the English side, 100 were killed or wounded. 50 sugar works were destroyed. About 1,300 enslaved people were carried off."], deeper: ["Each number comes from one side's account, and they do not agree. No count of the enslaved who died or were taken has a single name in it.", "A royal gift of £4,000 went to those who suffered. Beeston would not account for it to the Assembly, and dissolved the House."] },
  { id: "cannon", title: "The old cannon", simple: ["Old cannon lie on top of Kemp's Hill.", "No one has shown that they were there in 1694."], deeper: ["Cundall (1915): \"on the top of the hill are some old cannon. The look-out commanded a view of Carlisle Bay.\"", "Carlisle Fort was built the year after the invasion. By 1740 it was in ruins."] },
  { id: "numbers", title: "What we know", simple: ["The record is mostly one man's account: Beeston's.", "The enslaved people are in it as a number."], deeper: ["The brick house was Mr Hubbard's. The French landed on 19 July and sailed on 24 July. Everything else about Kwasi's week is a story.", "If you want to know more, the places to look are listed in the sources."] },
];
export const CARDS = {
  elliott: { title: "Captain Elliott's canoe", lines: ["Night, 31 May 1694. A small canoe comes in over the dark sea, with a man who has escaped the French."], scary: false },
  sails: { title: "Seventeen sails", lines: ["From Kemp's Hill, the whole bay. On 18 July the French fleet turns toward Carlisle Bay."], scary: false },
  wall: { title: "The wall", lines: ["Thursday 19 July. Far off from behind the bank, the French land, attack and break the wall. Men fall. Tired men charge from the north. There is no blood."], hurt: true },
  fire: { title: "The cotton tree", lines: ["Saturday night. Hungry men by a small fire. Major Lloyd is chosen to command."], scary: false },
  attack: { title: "The brick house", lines: ["Sunday 22 July. The French march up the road to Mr Hubbard's house. Shots from the windows. Men fall. There is no blood."], hurt: true },
  ambush: { title: "The night", lines: ["Fifty men in the house. Others in the cane. A dark road, and waiting."], hurt: true },
  burns: { title: "Carlisle burns", lines: ["Monday 23 July. The French burn the little town and go back to their ships. You see fire and smoke from far off."], hurt: true },
  after: { title: "The yard, after", lines: ["Tuesday 24 July. The fleet is gone. Some of the people are gone with it."], scary: false },
  count: { title: "The count", lines: ["Numbers from the record, over an empty road."], scary: false },
  today: { title: "Kemp's Hill today", lines: ["The bay, and the old cannon on the hill."], scary: false },
  end: { title: "What we really know", lines: ["The record: the French landed at Carlisle Bay on 19 July 1694, were held at a brick house on 22 July, and sailed on 24 July.", "About 1,300 enslaved people were carried away. Their names are not in it.", "Kwasi and his people are made up. The rest follows the record."] },
};
/* Films. Camera paths are tuned in the dev build (?test=film). Where a film moves people, the place does it (Q.films[key](t)). */
const hold = (p, look) => ({ p, look });
export const FILMS = {
  elliott: {
    place: "shore", next: 11, journal: "warning", title: "Captain Elliott's canoe",
    read: ["On 31 May 1694 Captain Elliott of Jamaica escaped from the French in a small canoe and warned the island that Du Casse was coming.", "He said twenty ships and 3,000 men. Martial law was proclaimed that week."],
    captions: [[0, "Night, 31 May 1694. The south coast of Jamaica."], [6, "A small canoe, paddled hard. A man who has escaped the French."], [14, "He brings news. Du Casse is coming, with twenty ships and 3,000 men."], [21, "In a week, Jamaica is under martial law."]],
    shots: [
      { t: 0, p: [3, 1.7, 10.6], look: [10, 0.4, 60] },
      { t: 8, p: [3, 1.7, 10.6], look: [10, 0.5, 40] },
      { t: 15, p: [3, 1.7, 10.6], look: [10, 0.8, 22] },
      { t: 22, p: [13.6, 1.5, 7.0], look: [10.2, 0.9, 11.6], cut: true },
    ],
    fov: [[0, 50], [8, 42], [15, 40], [22, 48]],
    acts: [],
    sounds: [[1, "begin"], [3, "wave"], [7, "paddle"], [11, "paddle"], [15, "wave"], [21, "bell"]],
    duration: 27,
  },
  sails: {
    place: "hill", next: 25, journal: "fleet", title: "Seventeen sails",
    read: ["On Wednesday 18 July 1694 Beeston saw seventeen French ships making for Carlisle Bay.", "He sent two troops of horse and the foot of three regiments, thirty-six miles from Spanish Town."],
    captions: [[0, "Wednesday 18 July 1694. Kemp's Hill."], [6, "Seventeen ships, close along the coast."], [13, "The fleet turns in toward the coast."], [20, "Beeston sends horse and foot from Spanish Town. They have thirty-six miles to go."]],
    shots: [
      { t: 0, p: [6, 1.8, 3], look: [-2, -14, 200] },
      { t: 7, p: [4, 1.8, 6], look: [-14, -24, 215] },
      { t: 14, p: [2, 2.2, 8], look: [-10, -26, 220] },
      { t: 21, p: [-3, 2.6, 10], look: [-12, -27, 225] },
      { t: 28, p: [-3, 3.4, 10], look: [-14, 2, 20] },
    ],
    fov: [[0, 50], [7, 36], [14, 28], [21, 30], [28, 44]],
    acts: [],
    sounds: [[1, "begin"], [6, "wind"], [14, "drum"], [22, "hoof"]],
    duration: 31,
  },
  wall: {
    place: "shore", next: 34, journal: "wallfell", title: "The wall",
    read: ["On Thursday 19 July about 1,400 or 1,500 French landed east of the breastwork and attacked it hotly. The defenders crossed the river.", "Then tired militia from St Catherine and St Elizabeth, after a march of thirty-six miles, charged the French right, and the French fell back."],
    captions: [[0, "Thursday 19 July 1694. Dawn at Carlisle Bay."], [6, "About 1,400 or 1,500 French come ashore, east of the wall."], [13, "The small guard fires, and falls back. The French attack hotly."], [21, "The defenders cross the river."], [26, "Then tired men from St Catherine and St Elizabeth charge."], [32, "The French fall back."]],
    shots: [
      { t: 0, p: [-6, 1.5, -4], look: [20, 1.5, 4] },
      { t: 6, p: [-6, 1.7, -2], look: [26, 1.5, 7] },
      { t: 13, p: [0, 2.4, -7], look: [14, 1.4, 2] },
      { t: 19, p: [2, 1.6, 0], look: [14, 1.4, 2] },
      { t: 24, p: [-12, 2.4, -2], look: [4, 1.2, 0] },
      { t: 28, p: [-8, 1.8, -16], look: [2, 1.3, -4] },
      { t: 33, p: [6, 3.0, -10], look: [14, 1.2, 2] },
      { t: 39, p: [0, 4, -12], look: [12, 0.8, 2] },
    ],
    fov: [[0, 48], [6, 44], [13, 46], [19, 44], [24, 48], [28, 44], [33, 44], [39, 50]],
    acts: [],
    sounds: [[1, "begin"], [5, "splash"], [6, "drum"], [6.6, "splash"], [12, "volley"], [15, "volley"], [19, "volley"], [22, "crowd"], [27, "drum"], [29, "steps"], [33.6, "volley"], [36, "wave"]],
    duration: 42,
  },
  fire: {
    place: "shore", next: 50, journal: "lloyd", title: "The cotton tree",
    read: ["For two days there were only small fights. Then, on the evening of 21 July, the men chose Major Richard Lloyd to command.", "Mr Hubbard's house had twenty men and food."],
    captions: [[0, "Saturday night, 21 July 1694."], [6, "Hungry men, tired horses, a small fire by the cotton tree."], [13, "Nobody laid in food. They share what little there is."], [19, "Out in the dark, the French are still there."]],
    shots: [
      { t: 0, p: [-3.4, 1.5, -17.8], look: [3.5, 1.1, -22.2] },
      { t: 7, p: [-1.5, 1.2, -19.4], look: [3.8, 1.0, -22.4] },
      { t: 14, p: [8.6, 1.5, -19.6], look: [3.0, 1.1, -22.4] },
      { t: 21, p: [7.4, 2.6, -17.8], look: [4.4, 4.8, -22.0] },
    ],
    fov: [[0, 46], [7, 40], [14, 40], [21, 50]],
    acts: [],
    sounds: [[1, "begin"], [5, "fire"], [8, "hearth"], [13, "bell"]],
    duration: 24,
  },
  attack: {
    place: "yard", next: 56, journal: "house", title: "The brick house",
    read: ["On Sunday 22 July the French marched up to Mr Hubbard's brick house. Twenty men held it.", "The attack cost them several of their best officers, because a detachment from the bay helped the house."],
    captions: [[0, "Sunday 22 July 1694. The French march up the road."], [7, "In the brick house, the men wait behind shuttered windows."], [14, "The attack loses several of their best officers."], [22, "A detachment from the bay comes up to help."], [28, "The French pull back."]],
    shots: [
      { t: 0, p: [18, 2.0, 12], look: [16, 1.4, 34] },
      { t: 7, p: [-14, 2.2, 6], look: [6, 1.8, -2] },
      { t: 14, p: [12.6, 2.0, 2.6], look: [16.4, 1.4, 10.5] },
      { t: 19, p: [10.5, 1.8, 6.5], look: [16.8, 1.3, 9.2] },
      { t: 23, p: [8, 1.8, 12], look: [30, 1.3, 5], cut: false },
      { t: 28, p: [12.2, 1.7, 2.2], look: [24, 1.4, 6.5] },
      { t: 31, p: [21, 3.2, 6], look: [16, 1.2, 28] },
      { t: 35, p: [20, 3.6, 4], look: [4, 1.8, -4] },
    ],
    fov: [[0, 48], [7, 44], [14, 42], [19, 44], [23, 46], [28, 40], [31, 44], [35, 46]],
    acts: [],
    sounds: [[1, "begin"], [3, "drum"], [10, "volley"], [13, "volley"], [16, "volley"], [18, "crowd"], [21, "hoof"], [26, "volley"], [28, "volley"], [31, "crowd"]],
    duration: 37,
  },
  ambush: {
    place: "yard", next: 59, journal: "ambush", title: "The night",
    read: ["That night Major Lloyd put fifty men inside the brick house and prepared an ambush.", "The French, having lost so many officers and men, did not press on."],
    captions: [[0, "Night, Sunday 22 July."], [6, "The house is full of waiting men. The road is dark."], [13, "Far off, the French camp fires burn."], [19, "By morning they have decided they cannot go further."]],
    shots: [
      { t: 0, p: [16.4, 0.9, -12], look: [17, 0.9, 10] },
      { t: 7, p: [16.4, 0.8, -6], look: [17, 0.9, 22] },
      { t: 14, p: [16.6, 0.8, -4], look: [17, 0.9, 30] },
      { t: 20, p: [-12, 2.0, 8], look: [4, 2.0, -4] },
    ],
    fov: [[0, 46], [7, 40], [14, 40], [20, 46]],
    acts: [],
    sounds: [[1, "begin"], [4, "wind"], [8, "hearthlow"], [13, "wind"], [19, "bell"]],
    duration: 24,
  },
  burns: {
    place: "yard", next: 70, journal: "house", title: "Carlisle burns",
    read: ["On Monday 23 July the French burned the little town of Carlisle, spiked the guns and went back to their ships.", "On Tuesday 24 July the whole fleet sailed."],
    captions: [[0, "Monday 23 July. The French burn the little town of Carlisle."], [7, "They spike the guns, and go back to their ships."], [14, "Smoke drifts over the bay."]],
    shots: [
      { t: 0, p: [10, 5.0, 9], look: [14, 2.0, 80] },
      { t: 8, p: [12, 8.0, 10], look: [14, 0.0, 90] },
      { t: 15, p: [12, 10.5, 10], look: [14, -1.0, 96] },
    ],
    fov: [[0, 50], [8, 40], [15, 36]],
    acts: [],
    sounds: [[1, "begin"], [4, "fire"], [8, "hearth"], [13, "bell"]],
    duration: 19,
  },
  after: {
    place: "yard", next: 72, journal: "enslaved", title: "The yard, after",
    read: ["The French sailed on Tuesday 24 July. The people of the estates counted what was gone.", "About 1,300 enslaved people were carried off in the whole expedition. Their names were not written down."],
    captions: [[0, "Tuesday 24 July. The fleet is gone."], [6, "In the burnt yards, people are counting who is left."], [12, "Many were taken to the ships."], [17, "The yard is quiet. The fire burns low."]],
    shots: [
      { t: 0, p: [-16, 2.4, 10], look: [4, 1.8, -4] },
      { t: 8, p: [-14, 1.8, 11], look: [-8, 1.0, 4] },
      { t: 15, p: [-10.6, 1.5, 8.4], look: [-9, 0.6, 4.2] },
      { t: 21, p: [-10.2, 1.4, 7.4], look: [-9.3, 0.5, 4.6] },
    ],
    fov: [[0, 50], [8, 44], [15, 40], [21, 36]],
    acts: [],
    sounds: [[1, "begin"], [4, "wind"], [12, "bell"]],
    duration: 24,
  },
  count: {
    place: "yard", next: 77, journal: "count", title: "The count",
    read: ["Beeston said about 550 French were killed at Carlisle Bay. Père Labat said only 150. On the English side 100 were killed or wounded.", "50 sugar works were destroyed. About 1,300 enslaved people were carried off. A royal gift of £4,000 went to the sufferers."],
    captions: [[0, "About 1,300 enslaved people carried off."], [6, "50 sugar works destroyed."], [11, "French killed at Carlisle Bay: Beeston said about 550. Père Labat said 150."], [18, "English killed or wounded: 100."], [23, "No count of the enslaved has a name in it."], [29, "£4,000 went to the sufferers. Beeston would not say where it went."], [36, "Major Lloyd said he kept a journal. No copy is known."]],
    shots: [
      { t: 0, p: [15, 1.7, 14], look: [16, 1.6, -10] },
      { t: 14, p: [16.9, 1.6, 4], look: [16, 1.8, -16] },
      { t: 28, p: [16.9, 1.5, -2.5], look: [16, 2.4, -22] },
      { t: 40, p: [16.9, 1.5, -7.5], look: [16, 4, -26] },
    ],
    fov: [[0, 46], [14, 42], [28, 40], [40, 46]],
    acts: [],
    sounds: [[1, "begin"], [10, "wind"], [30, "bell"]],
    duration: 43,
  },
  today: {
    place: "hill", next: 79, journal: "cannon", title: "Kemp's Hill today",
    read: ["Kemp's Hill, in Clarendon, still looks over Carlisle Bay. Old cannon lie on the top, the National Library of Jamaica and Cundall say.", "The brick house, the cotton tree and Carlisle Bay as they were in 1694 are not known to survive."],
    captions: [[0, "Kemp's Hill, today."], [7, "From the top, the bay where the French landed."], [14, "Up here, something old lies in the grass."], [20, "The hill is quiet now. Grass grows where the camp stood."]],
    shots: [
      { t: 0, p: [4, 3.4, 14], look: [-4, 1.6, -2] },
      { t: 8, p: [1, 1.8, 8], look: [-6, 1.0, 60] },
      { t: 11.5, p: [0.5, 1.5, -2.2], look: [-3.4, 0.6, -3.2] },
      { t: 14, p: [-0.6, 1.35, -7.0], look: [-3.4, 0.6, -3.2] },
      { t: 19, p: [-1.4, 1.0, -6.3], look: [-3.5, 0.65, -3.0] },
      { t: 21, p: [-2.6, 1.6, -4.5], look: [-3.0, 1.0, 6.0] },
      { t: 24, p: [6, 2.4, 6], look: [-10, 3.0, 50] },
    ],
    fov: [[0, 50], [8, 40], [11.5, 38], [14, 38], [19, 32], [21, 36], [24, 46]],
    acts: [],
    sounds: [[1, "begin"], [3, "wind"], [14, "bell"]],
    duration: 27,
  },
};
export const QUIZ = {
  title: "What do we really know?",
  items: [
    { q: "On what day did the French land at Carlisle Bay?", opts: [{ t: "Thursday 19 July 1694", ok: true }, { t: "1 April 1694" }, { t: "Christmas Day" }], why: "Cundall, from Beeston: they landed by daylight on 19 July." },
    { q: "Whose house was the brick house?", opts: [{ t: "Mr Hubbard's", ok: true }, { t: "Kemp's" }, { t: "The Governor's" }], why: "Kemp's Hill is the lookout. The brick house was Mr Hubbard's, by tradition near Gales on Amity Hall estate." },
    { q: "What does the record say about the enslaved men in the breastwork?", opts: [{ t: "Their names and what they said" }, { t: "Only that there were \"negroes\" besides the 250 men", ok: true }, { t: "That they were all freed" }], why: "The record names no one. About 1,300 enslaved people were also carried off by the French." },
    { q: "Which of these is made up in this game?", opts: [{ t: "The French landing at Carlisle Bay" }, { t: "Kwasi and his family", ok: true }, { t: "The brick house" }], why: "Kwasi, Ama, Jack, Mother Yaa, the watchman and the French sailor are fictional. The rest follows the record." },
  ],
};
export const LINE_MOOD = {
  "Stay near me.": "calm", "Mind the fire.": "calm", "Eat, child.": "calm", "Hush now.": "calm", "Keep your head down.": "afraid", "Stay close.": "afraid",
  "South. Look south.": "calm", "Sails are coming.": "afraid", "Carry. Fetch.": "no", "Stay low.": "afraid", "Eat. Sleep.": "calm", "Quiet as stones.": "afraid",
  "Keep low.": "afraid", "Quickly.": "afraid", "Water. Please.": "afraid", "I did not want this.": "afraid",
};
export const LINE_TONE = {
  "Stay near me.": "affectionate", "Mind the fire.": "content", "Eat, child.": "affectionate", "Hush now.": "serious", "Keep your head down.": "anxious", "Stay close.": "anxious",
  "South. Look south.": "serious", "Sails are coming.": "anxious", "Carry. Fetch.": "serious", "Stay low.": "anxious", "Eat. Sleep.": "serious", "Quiet as stones.": "serious",
  "Keep low.": "anxious", "Quickly.": "anxious", "Water. Please.": "anxious", "I did not want this.": "sad",
};
export const VOICE_AS = {};
