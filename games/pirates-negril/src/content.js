/* Every word the player reads. Real: Captain Thomas Dillon, John Rackam, George Fetherston, Anne Bonny, John Eaton, Captain Jonathan Barnet, Dorothy Thomas
   and William Norris (the Register of the court). Their lines are the 1721 trial record's own words where the record has them, and short imagined everyday
   words where it has none: each journal page says which. Fictional: Tam (you), Uncle Abel and Hosea. Facts and sources: docs/games/pirates-negril.md. */
export const TITLE = "The Pirates of Negril";
export const GAME = {
  id: "pirates-negril",
  eye: 1.58,
  title: { place: "quay", pos: [16.5, 3.4, 4.0], look: [0, 3.0, -7] },   /* the sloop-yard quay: a rigged sloop alongside, the big ship behind; the same view as the menu card (owner, 5 December 2026) */
  fiction: "You are Tam, a ship's boy of twelve. You are fictional. The pirates, the court and the night off Negril are real.",
  recap: [
    { icon: "⛵", label: "The sloop", page: "sloop", img: "recap/sloop.jpg" },
    { icon: "🌙", label: "Negril", page: "negril", img: "recap/negril.jpg" },
    { icon: "⚖️", label: "The court", page: "court", img: "recap/court.jpg" },
  ],
};
export const CHAPTERS = [
  { id: "yard", name: "The cedar sloop", year: "October 1720", first: 8, last: 14, place: "quay", caption: "The dockyard, Port Royal, Jamaica · October 1720", intro: "Your uncle builds fast sloops of Jamaican cedar. This one sails for the north coast." },
  { id: "drybay", name: "Dry Harbour", year: "20 October 1720", first: 20, last: 25, place: "deck", caption: "The trading sloop Mary · Dry Harbour Bay, Jamaica", intro: "It is dusk. A strange sloop has come into the bay." },
  { id: "aboard", name: "Aboard the pirates", year: "21 to 22 October 1720", first: 30, last: 36, place: "deck", caption: "The Mary, in pirate hands · off Jamaica's north coast", intro: "The pirates have taken the Mary and her cargo. You are still aboard." },
  { id: "negril", name: "Night off Negril", year: "22 October 1720", first: 40, last: 45, place: "night", caption: "Off Negril Point · about ten at night", intro: "The sloops lie dark off Negril Point. Another sail is coming." },
  { id: "court", name: "Spanish Town", year: "November 1720", first: 50, last: 57, place: "court", caption: "St Jago de la Vega (Spanish Town) · November 1720", intro: "The prisoners have been marched to Spanish Town. The Governor himself will hear the case." },
  { id: "after", name: "Port Royal, and after", year: "1720 and 1721", first: 60, last: 64, place: "quay", caption: "The dockyard, Port Royal · late 1720", intro: "You are home. The harbour looks the same, but you do not." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { uncle: "Uncle Abel", dillon: "Captain Dillon", hosea: "Hosea", fetherston: "Mr Fetherston", rackam: "Captain Rackam", bonny: "Anne Bonny", eaton: "John Eaton", barnet: "Captain Barnet", clerk: "Mr Norris", dorothy: "Dorothy Thomas" };
const L = (who, text) => ({ who, text });
export const TALK = {
  10: { uncle: [L("Uncle Abel", "Cedar, Tam. It floats, and it never rots."), L("You", "Why is she so narrow, Uncle?"), L("Uncle Abel", "A narrow sloop is a fast sloop."), L("Uncle Abel", "Fast ships catch cargo. And fast ships escape.")] },
  12: { dillon: [L("Captain Dillon", "Good morning, boy. The Mary is yours for a trip."), L("You", "Where are we bound, sir?"), L("Captain Dillon", "Along the north coast, with goods for sale."), L("Captain Dillon", "Carry my box to the boat, and we sail.")] },
  20: { hosea: [L("Hosea", "This is Dry Harbour Bay, Tam."), L("Hosea", "Captain Dillon and the men are ashore."), L("Hosea", "Keep the deck, and call if you see anything.")] },
  24: { fetherston: [L("Mr Fetherston", "Ahoy, the sloop! We are English pirates."), L("Mr Fetherston", "You need not be afraid."), L("Mr Fetherston", "Come aboard, and bring your captain.")] },
  25: { hosea: [L("Hosea", "Pirates! They have the Mary now, Tam."), L("Hosea", "Stay close to me. Do as they say.")] },
  30: { rackam: [L("Captain Rackam", "John Rackam. Mind the lines, boy."), L("You", "Are you going to hurt us, sir?"), L("Captain Rackam", "Keep out of the way and you will not be.")] },
  32: { bonny: [L("Anne Bonny", "Don't stare, boy. Fetch what you are told."), L("You", "You are a woman, in a man's jacket!"), L("Anne Bonny", "I am Anne Bonny. I sail with Captain Rackam."), L("Anne Bonny", "That is Mary Read at the bow. She sails with us too."), L("Anne Bonny", "Jackets and trousers are easier in a chase.")] },
  34: { eaton: [L("John Eaton", "We only came to drink a bowl of punch."), L("John Eaton", "We are turtle fishermen, not pirates."), L("You", "Then why are you aboard?"), L("John Eaton", "Because we were asked, and could not say no.")] },
  36: { fetherston: [L("Mr Fetherston", "Take the wheel, boy, and watch the stars."), L("Mr Fetherston", "We sail west, toward Negril Point.")] },
  40: { hosea: [L("Hosea", "It is the darkest night of the month, Tam."), L("Hosea", "There is a light by the shore. Bring a lantern aft.")] },
  45: { barnet: [L("Captain Barnet", "Strike, in the King's name!"), L("Captain Barnet", "They called for quarter, and I gave it."), L("Captain Barnet", "Nobody was killed. They go ashore, to the militia."), L("Hosea", "Thank God, Tam. We are free.")] },
  50: { clerk: [L("Mr Norris", "I am the Register of this court, boy."), L("Mr Norris", "Today the two women at the bar are tried."), L("Mr Norris", "They are Mary Read and Anne Bonny."), L("Mr Norris", "The Governor sits as judge. Stand quietly."), L("Mr Norris", "Each prisoner is asked: guilty, or not guilty?")] },
  52: { dorothy: [L("Dorothy Thomas", "I was in a canoe at sea, with my goods."), L("Dorothy Thomas", "A sloop took what I had."), L("Dorothy Thomas", "Two women stood on its deck in men's jackets."), L("Dorothy Thomas", "They wore long trousers and handkerchiefs on their heads."), L("Dorothy Thomas", "Each held a machete and a pistol.")] },
  54: { dillon: [L("Captain Dillon", "They fired a gun at my sloop at Dry Harbour."), L("Captain Dillon", "They took the Mary, and all her cargo."), L("You", "Do the women belong to the pirates?"), L("Captain Dillon", "I saw one of them with a gun in her hand.")] },
  57: { clerk: [L("Mr Norris", "The two women said they are with child."), L("Mr Norris", "So the Governor has put off the hanging, for now."), L("Mr Norris", "The record is written. Now it belongs to history.")] },
  60: { uncle: [L("Uncle Abel", "You are home, Tam. Thank the sea for that."), L("Uncle Abel", "The men were hanged here, as a warning."), L("Uncle Abel", "Come. The yard still needs its tools put away.")] },
};
export const FLAVOUR = {
  uncle: ["Measure twice, cut once.", "Cedar smells sweet, does it not?"],
  dillon: ["A good cargo, and a fair wind."],
  hosea: ["Keep your eyes open, Tam.", "Quiet, now."],
  fetherston: ["Steady as she goes.", "Mind the boom."],
  rackam: ["Out of the way, boy."],
  bonny: ["Stand clear."],
  eaton: ["A bowl of punch, that is all."],
  barnet: ["A good night's work."],
  clerk: ["Hush, now.", "Stand by the wall."],
  dorothy: ["I remember it well."],
};
export const SOURCES = {
  tryals: { name: "The Tryals of Captain John Rackam and other Pirates (printed in Jamaica, 1721), digitised by the National Library of Jamaica", url: "https://archive.org/details/the-tryals-of-captain-john-rackham" },
  johnson: { name: "Captain Charles Johnson, A General History of the Pyrates (1724), Project Gutenberg 40580", url: "https://www.gutenberg.org/ebooks/40580" },
  rackham: { name: "John Rackham (Wikipedia)", url: "https://en.wikipedia.org/wiki/John_Rackham" },
  barnet: { name: "Jonathan Barnet (Wikipedia)", url: "https://en.wikipedia.org/wiki/Jonathan_Barnet" },
  sloop: { name: "Bermuda sloop (Wikipedia)", url: "https://en.wikipedia.org/wiki/Bermuda_sloop" },
  roger: { name: "Jolly Roger (Wikipedia)", url: "https://en.wikipedia.org/wiki/Jolly_Roger" },
};
export const JOURNAL = [
  { id: "you", title: "Tam and Uncle Abel", simple: ["You are Tam, twelve, and you work in your uncle's sloop-yard at Port Royal.", "Your uncle builds sloops: fast boats with one mast.", "He builds them of Jamaican cedar."], deeper: ["Tam and Uncle Abel in this game are fictional.", "Jamaica sloops were narrow and fast, with a gaff mainsail and a shallow draught (Bermuda sloop, Wikipedia; to check against a ship-building source).", "Port Royal had been rebuilt after the earthquake of 1692 and a fire in 1703 (to check)."], source: "sloop" },
  { id: "sloop", title: "The trading sloop", simple: ["A trading sloop carried goods along the coast.", "She had one mast and a few men.", "The Mary was a trading sloop."], deeper: ["The 1721 record calls Dillon's vessel \"the Mary\" in some lines and \"the Mary and Sarah\" in one.", "A trading sloop was not a warship. The pirates took her easily.", "The look of the Mary in this game is a general picture: no drawing of her is known."], source: "tryals" },
  { id: "dillon", title: "Captain Thomas Dillon", simple: ["Thomas Dillon was real. He was master of the Mary.", "He told the court what happened at Dry Harbour."], deeper: ["The words Captain Dillon says in the yard are imagined. What he says in the court comes from his sworn statement in the 1721 record.", "He said a strange sloop fired a gun at his, and he and his men went ashore to defend themselves.", "He later told the court that Anne Bonny \"had a gun in her hand\"."], source: "tryals" },
  { id: "navy", title: "A Navy ship at Port Royal", simple: ["Port Royal was the Navy's base in Jamaica.", "Ships of war lay at their moorings in the harbour."], deeper: ["The ship in the game is a general picture of a Navy ship with two decks of guns. It is not any named ship of 1720.", "Rackam and his crew were hanged at Port Royal, close to the harbour."], source: "rackham" },
  { id: "drybay", title: "Dry Harbour Bay", simple: ["Dry Harbour is on Jamaica's north coast.", "A trading sloop anchored there on 20 October 1720."], deeper: ["The 1721 record says it was \"about the 20th of October\".", "Dillon testified that the strange sloop fired a gun, and that he and his men went ashore to defend the Mary."], source: "tryals" },
  { id: "strange", title: "The strange sloop", simple: ["The strange sloop was Rackam's.", "She was small and fast, with a crew of about a dozen men and two women."], deeper: ["A modern page says she was a twelve-ton sloop called the William, stolen from Nassau on 22 August 1720. The 1721 record says only \"a pirate sloop, of an unknown name\".", "Her look in this game is a general picture of a small Jamaica sloop."], source: "rackham" },
  { id: "fetherston", title: "George Fetherston", simple: ["George Fetherston was real. He was Rackam's master.", "He called to Dillon that they were English pirates and no one need be afraid."], deeper: ["Dillon said Fetherston \"answered, that they were English pirates, and that they need not be afraid\", and asked him to come aboard.", "Fetherston was tried and hanged with Rackam."], source: "tryals" },
  { id: "rackam", title: "John Rackam", simple: ["John Rackam was a pirate captain.", "You may know him as Calico Jack. That name first appears in a book in 1728."], deeper: ["All the papers of his own time call him John Rackam.", "The words Captain Rackam says in this game are imagined, except \"John Rackam from Cuba\", which his crew called out to Captain Barnet.", "Johnson's book (1724) tells stories of his life that the court record does not."], source: "rackham" },
  { id: "kit", title: "Jackets and machetes", simple: ["Dorothy Thomas told the court what the two women wore.", "They wore men's jackets, long trousers and handkerchiefs on their heads.", "Each had a machete and a pistol."], deeper: ["Two other witnesses said the women wore men's clothes when chasing a ship and women's clothes at other times.", "Our people wear stand-in clothes. The jackets, trousers and handkerchiefs of 1720 are still to be built."], source: "tryals" },
  { id: "women", title: "Anne Bonny and Mary Read", simple: ["Anne Bonny and Mary Read were real. They sailed with Rackam.", "The court found them guilty. They said they were with child, so the hanging was put off."], deeper: ["The words Anne Bonny says in this game are imagined. Mary Read does not speak.", "Witnesses told the court the women wore men's clothes when they chased or attacked a ship, and women's clothes at other times. So in this game they wear jackets and trousers on the pirate sloop, and plain women's dress in court.", "Mary Read was buried on 28 April 1721. What became of Anne Bonny is not known.", "Johnson's book says they fought like men while the crew hid below. The court record does not say that."], source: "tryals" },
  { id: "turtlers", title: "The turtle fishermen", simple: ["Nine fishermen from Port Royal were out turtle fishing.", "Rackam asked them aboard for a bowl of punch."], deeper: ["The record names them: John Eaton, Edward Warner, Thomas Baker, Thomas Quick, John Cole, Benjamin Palmer, Walter Rouse, John Hanson and John Howard.", "They said they refused to help Rackam weigh anchor, and he used force.", "The court found them guilty of piracy anyway."], source: "tryals" },
  { id: "flag", title: "Rackam's flag", simple: ["A witness spoke of one flag on Rackam's sloop: a white pendant.", "The skull and crossed swords is not from his time."], deeper: ["The picture of a skull and crossed swords, often shown with Rackam, comes from a German book of 1959 (Wikipedia, Jolly Roger).", "Johnson's book does not mention any flag of his."], source: "roger" },
  { id: "negril", title: "Night off Negril", simple: ["Captain Barnet's sloop found Rackam's near Negril Point at about ten at night on 22 October 1720.", "He called on them to strike. They refused. He fired, and they called for quarter."], deeper: ["Captain Barnet was sailing with Captain Bonevie, bound for the South Keys of Cuba. Bonevie saw a sloop near shore that fired a gun.", "Someone on Rackam's sloop answered \"John Rackam from Cuba\". Barnet's broadside carried away their boom.", "Nobody was named as killed. The prisoners were put ashore at Davis's Cove and handed to Major Richard James, who sent them to Spanish Town."], source: "tryals" },
  { id: "barnet", title: "Captain Jonathan Barnet", simple: ["Jonathan Barnet was a real privateer.", "The Governor of Jamaica had given him a licence to hunt pirates."], deeper: ["The words Captain Barnet says in this game are imagined, except \"strike\" and giving quarter, which are in his statement.", "Governor Lawes wrote that Barnet had taken a pirate sloop and eighteen men, in a trading sloop of the island (a letter quoted by Wikipedia)."], source: "barnet" },
  { id: "court", title: "The court at Spanish Town", simple: ["Pirates were tried by a Court of Admiralty.", "It sat at St Jago de la Vega (Spanish Town) in November 1720.", "The Governor, Sir Nicholas Lawes, sat as president."], deeper: ["Mr Norris in this game is real: William Norris, the Register. His words are imagined.", "Rackam and eight men were tried on 16 and 17 November 1720. Mary Read and Anne Bonny were tried on 28 November.", "The room in this game is a general picture of a court room of the time."], source: "tryals" },
  { id: "record", title: "The printed record", simple: ["The court's words were printed in Jamaica in 1721.", "It lists the charges, the witnesses and the sentences."], deeper: ["The book is called The Tryals of Captain John Rackam and other Pirates.", "The National Library of Jamaica has a copy, which is on the Internet Archive.", "It says the women \"did not seem to be kept, or detained by force, but of their own free-will and consent\"."], source: "tryals" },
  { id: "dorothy", title: "Dorothy Thomas", simple: ["Dorothy Thomas was real. She was a witness.", "She was in a canoe off the north coast when Rackam's sloop took her goods."], deeper: ["Her words in the game are close to her sworn words in the record. Her face and clothes are a general picture.", "She said she knew the two were women by their build. That line is not in the game."], source: "tryals" },
  { id: "johnson", title: "Johnson's book", simple: ["Captain Charles Johnson wrote a book about pirates in 1724.", "It has many stories that are not in the court record.", "We call them legends."], deeper: ["Johnson says Rackam was Charles Vane's quartermaster, that Bonny and Read were the only ones to fight, and that Read killed a man. The court record says none of these.", "\"Calico Jack\" first appears in print in 1728.", "Nobody knows who Johnson really was."], source: "johnson" },
  { id: "after", title: "What came next", simple: ["Rackam was hanged at Port Royal on 18 November 1720.", "His crew were hanged at Port Royal and Kingston."], deeper: ["The nine turtle fishermen were tried in January 1721 and some were hanged in February (Wikipedia: to check).", "In this game no hanging is shown."], source: "rackham" },
  { id: "cay", title: "Rackham's Cay", simple: ["A low sandy cay at the mouth of Port Royal's harbour is called Rackham's Cay.", "After Rackam was hanged, his body was put in a gibbet there, as a warning to ships coming in.", "The game does not show it."], deeper: ["Wikipedia says his body was gibbeted on a cay at the entrance of Port Royal, later called Rackham's Cay. One account says his head was displayed at Plumb Point, which was later renamed Rackham's Cay.", "The stories say the gibbet was an iron cage. We have not found that detail in any source we read: to check.", "Other bodies were shown at other places round the port (Wikipedia: to check)."], source: "rackham" },
  { id: "today", title: "The Pirates of Negril today", simple: ["Port Royal is a heritage site today.", "You can visit its streets and forts."], deeper: ["Mary Read was buried in St Catherine on 28 April 1721, as the register says: \"Mary Read, Pirate\".", "No one knows for certain what became of Anne Bonny."], source: "tryals" },
];
export const CARDS = {
  yard: { title: "The sloop-yard", lines: ["Morning at Port Royal's yard.", "A cedar sloop is ready to sail."], scary: false },
  drybay: { title: "Dry Harbour", lines: ["A strange sloop fires a gun.", "Captain Dillon and the men go ashore."], scary: false },
  negril: { title: "Night off Negril", lines: ["A sloop calls out in the dark.", "Nobody is hurt. The pirates call for quarter."], scary: false },
  sentence: { title: "The court gives its sentence", lines: ["The court finds the prisoners guilty.", "The two women ask for the sentence to be put off."], scary: false },
  end: { title: "The Pirates of Negril", lines: ["A pirate sloop was caught in the dark off Negril.", "The court wrote down what it heard.", "A book written years later told a different tale.", "Which would you trust?"] },
};
export const QUIZ = {
  title: "What do you remember?",
  items: [
    { q: "Where did Captain Barnet catch Rackam's sloop?", opts: [{ t: "Off Negril Point", ok: true }, { t: "In Kingston harbour" }, { t: "At Port Royal's fort" }], why: "It was about ten at night on 22 October 1720." },
    { q: "Which flag did a witness name on Rackam's sloop?", opts: [{ t: "A skull and crossed swords" }, { t: "A white pendant", ok: true }, { t: "A red flag" }], why: "The skull and swords flag was added by a book of 1959." },
    { q: "Why was the hanging of Anne Bonny and Mary Read put off?", opts: [{ t: "They said they were with child", ok: true }, { t: "They escaped" }, { t: "The Governor forgave them" }], why: "The court respited them and ordered an inspection." },
  ],
};
export const LINE_MOOD = {
  "Measure twice, cut once.": "explain", "Cedar smells sweet, does it not?": "happy", "A good cargo, and a fair wind.": "happy", "Keep your eyes open, Tam.": "point",
  "Quiet, now.": "no", "Steady as she goes.": "calm", "Mind the boom.": "point", "Out of the way, boy.": "no", "Stand clear.": "no",
  "A bowl of punch, that is all.": "shrug", "A good night's work.": "happy", "Hush, now.": "no", "Stand by the wall.": "point", "I remember it well.": "calm",
};
export const LINE_TONE = Object.fromEntries(Object.keys(LINE_MOOD).map((k) => [k, "neutral"]));
export const FILMS = {
  /* Port Royal's yard on the morning the Mary sails: a general picture (docs/games/pirates-negril.md, "Places"). */
  yard: {
    place: "quay", next: 10, journal: "you", title: "The sloop-yard",
    read: ["Port Royal's yard rang with mallets and adzes. Jamaican cedar was cut and shaped into narrow, fast sloops.", "In October 1720 a trading sloop, the Mary, was ready to sail for Jamaica's north coast."],
    captions: [[0.5, "Morning at the Port Royal yard.", "yard-0_5"], [6, "Cedar sloops are built here: narrow, and fast.", "yard-6"], [12.5, "Today the trading sloop Mary sails for the north coast.", "yard-12_5"]],
    shots: [{ t: 0, p: [16.5, 3.4, 4.0], look: [0, 3, -7] }, { t: 6, p: [4, 2.0, 6.2], look: [-8, 2.5, -6] },   /* the first shot had started inside the hull on the stocks (3 December 2026) */ { t: 12, p: [-6, 2.0, 4.5], look: [3, 3, -6] }, { t: 18, p: [8, 3.6, 5], look: [0, 3.2, -6.4] }],
    fov: [[0, 46], [6, 42], [12, 44], [18, 40]],
    acts: [],
    sounds: [[0.3, "begin"], [3, "gull"], [8, "creak"], [14, "gull"]],
    duration: 20,
  },
  /* Dillon's sworn statement (1721 record): about the 20th of October, in Dry Harbour, a strange sloop came in and fired a gun; he and his men went ashore
     to defend themselves; Fetherston answered "that they were English pirates, and that they need not be afraid", and asked him aboard. */
  drybay: {
    place: "deck", next: 24, journal: "drybay", title: "Dry Harbour",
    read: ["At Dry Harbour Bay on about the 20th of October 1720, a strange sloop came in and fired a gun at Captain Dillon's sloop.", "Captain Dillon and his men went ashore to defend themselves. The pirates called that they were English pirates, and need not be afraid."],
    captions: [[0.5, "At dusk a strange sloop comes into the bay.", "drybay-0_5"], [14.5, "She fires a gun.", "drybay-14_5"], [20, "“That they were English pirates, and that they need not be afraid.”", "drybay-20"], [25, "The pirates lie alongside the Mary.", "drybay-25"]],
    shots: [{ t: 0, p: [1.6, 1.7, 5.8], look: [60, 1.0, -14] }, { t: 5, p: [1.6, 1.7, 5.8], look: [205, 2.2, -46] }, { t: 10, p: [1.7, 1.8, 4.5], look: [150, 2.2, -36] }, { t: 15, p: [1.8, 1.9, 3.0], look: [80, 2.4, -19] }, { t: 20, p: [2.0, 2.0, 2.5], look: [20, 3.0, -5] }, { t: 25, p: [3.5, 5.4, 15], look: [3.5, 1.6, -0.6] }],
    fov: [[0, 40], [5, 14], [10, 16], [15, 26], [20, 40], [25, 36], [28, 36]],
    acts: [],
    sounds: [[0.3, "begin"], [4, "gull"], [14.5, "gun"], [18, "creak"], [24, "oars"]],
    duration: 28,
  },
  /* The 1721 record, Barnet's statement: about ten at night, hailed; "John Rackam from Cuba"; told to strike to the King's colours, "some body answered
     ... they would strike no strikes, and immediately fired a swivel gun"; a broadside and a volley "carried away the enemy's sloop's boom"; "they called to
     Barnet for quarter, which he gave them". Nobody is named as killed. */
  negril: {
    place: "night", next: 45, journal: "negril", title: "Night off Negril",
    read: ["At about ten at night on 22 October 1720, Captain Barnet's sloop came up with a sloop near Negril Point and hailed her.", "Someone answered: John Rackam from Cuba. Barnet told them to strike. They fired a swivel gun. He fired a broadside, which carried away their boom, and they called for quarter."],
    captions: [[2, "It is about ten at night. A sloop comes up in the dark and hails.", "negril-2"], [8.5, "“John Rackam from Cuba.”", "negril-8_5"], [12.5, "“Strike, in the King's name!” Someone answers: “We shall strike no strike.”", "negril-12_5"], [17, "A swivel gun fires. Barnet's broadside carries away their boom.", "negril-17"], [22, "They call for quarter, and he gives it.", "negril-22"]],
    shots: [{ t: 0, p: [-1.7, 1.8, 6.6], look: [-30, 2.0, 35] }, { t: 6, p: [-1.7, 1.8, 6.4], look: [-48, 2.2, 56] }, { t: 12, p: [-1.7, 1.8, 5.8], look: [-24, 2.4, 27] }, { t: 16, p: [-1.7, 1.8, 5.0], look: [-9, 2.6, 8] }, { t: 19, p: [-15, 3.2, 13], look: [-3.0, 1.8, 2.6] }, { t: 24, p: [-12, 4.6, 15], look: [-2.8, 1.4, 2.4] }]   /* from the sea, the two sloops side by side (review, 15 December 2026: from the deck the sails filled the shot) */,
    fov: [[0, 46], [6, 38], [12, 34], [16, 40], [19, 36], [24, 55], [27, 55]],
    acts: [],
    sounds: [[0.3, "begin"], [3, "creak"], [12.7, "bell"], [17, "gun"], [18, "broadside"], [22, "oars"]],
    duration: 27,
  },
  /* The 1721 record: sentence of death on Mary Read and Anne Bonny, who then told the court they were "quick with child"; the court respited the sentence. */
  sentence: {
    place: "court", next: 57, journal: "women", title: "The court gives its sentence",
    read: ["On 28 November 1720 the court found Mary Read and Anne Bonny guilty of piracy, and sentenced them to be hanged.", "After judgment both told the court they were with child. The court put off the sentence until an inspection could be made."],
    captions: [[6, "The court finds the prisoners guilty.", "sentence-6"], [11, "The Governor reads the sentence.", "sentence-11"], [16, "Both women tell the court they are with child.", "sentence-16"], [21, "The court puts off the sentence.", "sentence-21"]],
    shots: [{ t: 0, p: [0, 2.7, 4.0], look: [0, 1.9, -3.3] }, { t: 2, p: [0.3, 2.0, 2.3], look: [0, 0.9, 0] }, { t: 3.5, p: [1.0, 1.35, 1.25], look: [0.3, 0.83, 0.1] }, { t: 5, p: [-1.4, 1.7, 1.2], look: [-3.6, 1.45, -0.5] }, { t: 6, p: [-1.8, 1.65, 0.9], look: [-3.6, 1.45, -0.5] }, { t: 10, p: [0.0, 2.25, -0.9], look: [0, 1.85, -3.6] }, { t: 14, p: [0.0, 2.2, -1.2], look: [0, 1.85, -3.6] }, { t: 15.5, p: [2.0, 1.9, 1.15], look: [4.95, 1.2, 0.75], cut: true }, { t: 24, p: [2.8, 1.8, 1.3], look: [4.95, 1.2, 0.75] }]   /* the two women in the dock (the shots had looked at the Shark Papers' jaws on the wall) */,
    fov: [[0, 46], [2, 44], [3.5, 38], [5, 42], [6, 40], [10, 34], [14, 32], [15.5, 40], [24, 36]],
    acts: [[5.5, "clerk", "TalkM1"], [9, "clerk", "IdleM"]],
    sounds: [[0.4, "bell"], [3.5, "page"], [6.5, "begin"], [15, "page"]],
    duration: 26,
  },
};
