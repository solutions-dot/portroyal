/* Every word the player reads. Real: Hedley Jones, Tom Wong (Tom the Great Sebastian) and Count C are named in the journal; Count C is only
   named, with no words and no family (owner, 4 December 2026). Fictional: Pearl (you), Uncle Aubrey, Cousin Lloyd, Miss Vi and everyone in the
   lane, and the lane's own small sound, "Glorious Top Hi-Fi". The record "Yard Light" is made up; all the music is original.
   Facts, sources and what is a stand-in: docs/games/soundsystem.md. */
export const TITLE = "Wax and Bass: Kingston's Sound";
export const GAME = {
  id: "soundsystem",
  eye: 1.58,
  title: { place: "lane", pos: [-1.5, 2.4, 10.5], look: [4, 1.8, -3] },
  fiction: "You are Pearl, twelve. You are fictional, and so are your family and the lane's sound. The shops, studios and sound systems of Kingston were real.",
  recap: [
    { icon: "🔊", label: "The sound system", page: "soundsystem", img: "recap/soundsystem.jpg" },
    { icon: "💿", label: "The record", page: "amp", img: "recap/record.jpg" },
    { icon: "🎶", label: "The lane", page: "lane", img: "recap/lane.jpg" },
  ],
};
export const CHAPTERS = [
  { id: "lane", name: "The Lane", year: "About 1950", first: 8, last: 17, place: "lane", caption: "A lane in Kingston, Jamaica · about 1950", intro: "Your uncle mends radios. Tonight the lane gets a sound of its own." },
  { id: "dogs", name: "The Big Dogs", year: "About 1955", first: 20, last: 30, place: "lawn", caption: "A dance lawn in Kingston · about 1955 (a made-up night)", intro: "Two big sounds meet on one lawn. The crowd will decide." },
  { id: "disc", name: "A Voice on a Disc", year: "About 1955", first: 40, last: 46, place: "backroom", caption: "The back room of an electronics shop, Kingston · after closing", intro: "A sound needs records nobody else has. Lloyd wants to make one." },
  { id: "press", name: "The Press", year: "About 1957", first: 50, last: 59, place: "plant", caption: "A record pressing plant, Kingston · about 1957", intro: "One disc is one copy. To fill a dance, a record must be pressed." },
  { id: "dub", name: "The Missing Voice", year: "About 1970", first: 60, last: 66, place: "tubby", caption: "A repair shop in Waterhouse, Kingston · about 1970", intro: "A record comes back with the singer missing. The dancers love it." },
  { id: "abroad", name: "The Sound Leaves Home", year: "1950s to 1970s", first: 70, last: 75, place: "hall", caption: "A hall in London · the 1960s", intro: "Jamaicans move to England, and they take the sound with them." },
  { id: "today", name: "Back in 2026", year: "2026", first: 80, last: 87, place: "today", caption: "A pressing plant in Kingston · today", intro: "Pearl is old now. Her granddaughter plays a small sound of her own." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { aubrey: "Uncle Aubrey", lloyd: "Cousin Lloyd", vi: "Miss Vi", deejay: "The deejay", dodd: "Mr Dodd", reid: "Mr Reid", shop: "The shopkeeper", khouri: "Mr Khouri", tubby: "Mr Tubby", keeper: "The hall keeper", zara: "Zara", worker: "The plant worker" };
const L = (who, text) => ({ who, text });
export const TALK = {
  10: { aubrey: [L("Uncle Aubrey", "Pearl! Come and look. I mend radios at Motta's shop."), L("You", "What are you building, Uncle?"), L("Uncle Aubrey", "An amplifier, for the lane's own sound."), L("Uncle Aubrey", "Big sounds play across the city. Count C is one."), L("Uncle Aubrey", "We start small. But we start.")] },
  12: { lloyd: [L("Cousin Lloyd", "Pearl! Aubrey says we have a box now."), L("You", "Will you sing on it?"), L("Cousin Lloyd", "I sing, you know. I want a tune of my own."), L("Cousin Lloyd", "First, let us hear if the box can talk.")] },
  14: { vi: [L("Miss Vi", "A box with a name! Glorious Top Hi-Fi."), L("You", "Aubrey painted it himself."), L("Miss Vi", "Then the whole lane will come tonight.")] },
};
Object.assign(TALK, {
  20: { aubrey: [L("Uncle Aubrey", "Tonight we hear the big dogs, Pearl."), L("Uncle Aubrey", "Two big sounds meet on this lawn."), L("Uncle Aubrey", "Each plays its best records. The crowd decides."), L("Uncle Aubrey", "Nobody fights. They play. That is the contest.")] },
  22: { dodd: [L("Mr Dodd", "Good evening, young lady. Welcome to the lawn."), L("You", "Is your sound the best, sir?"), L("Mr Dodd", "A sound is its records and its people."), L("Mr Dodd", "We play what makes the crowd feel good.")] },
  24: { reid: [L("Mr Reid", "Good evening. Hear how the bass speaks."), L("You", "Do you play different records?"), L("Mr Reid", "Good records are half the sound."), L("Mr Reid", "Tonight the crowd will say who played best.")] },
  25: { deejay: [L("The deejay", "I talk between the tunes. It keeps the dance alive."), L("You", "Do you make up the words?"), L("The deejay", "Some. The crowd tells me what to say.")] },
  28: { shop: [L("The shopkeeper", "Pearl! A rare record is worth a lot to a sound."), L("The shopkeeper", "So some sounds rub the label off."), L("The shopkeeper", "Then no rival knows the tune to buy."), L("The shopkeeper", "One record man said he named his tunes aloud."), L("The shopkeeper", "He brought in many copies. The secret was gone.")] },
  30: { aubrey: [L("Uncle Aubrey", "Sounds fought with records, Pearl."), L("Uncle Aubrey", "And a record is a thing you can make."), L("Uncle Aubrey", "I mend machines at a shop with a cutting machine."), L("Uncle Aubrey", "Lloyd wants to sing. Come after closing.")] },
  40: { aubrey: [L("Uncle Aubrey", "The shop is shut. The owner lets me stay late."), L("Uncle Aubrey", "Only people I vouch for come to this room."), L("Uncle Aubrey", "Lloyd, stand by the microphone. Pearl, watch the machine.")] },
  43: { lloyd: [L("Cousin Lloyd", "My knees are shaking, Pearl."), L("You", "Think of the lane. Sing for them."), L("Cousin Lloyd", "The song is called Yard Light."), L("Cousin Lloyd", "I made it up for our lane.")] },
  46: { aubrey: [L("Uncle Aubrey", "That is one disc, Pearl. One copy."), L("Uncle Aubrey", "It is soft. A few plays and it wears."), L("Uncle Aubrey", "To make many, the record must be pressed."), L("Uncle Aubrey", "Tomorrow we take it to the press.")] },
  50: { khouri: [L("Mr Khouri", "Welcome. We press records here, from the master."), L("Mr Khouri", "A cut is made on Monday. Discs are ready by Thursday."), L("You", "Who uses your press?"), L("Mr Khouri", "Many singers, and the sound systems too.")] },
  54: { khouri: [L("Mr Khouri", "Every press must be tested, or bad discs go out."), L("Mr Khouri", "Listen close. A good ear saves a good record."), L("Mr Khouri", "Your cousin's record sounds clean. Well done.")] },
  57: { lloyd: [L("Cousin Lloyd", "Our song, on a real record, Pearl!"), L("You", "Now the whole lane can hear it."), L("Cousin Lloyd", "And maybe more than the lane.")] },
  58: { khouri: [L("Mr Khouri", "Your cousin's discs are ready. Mind the hot press."), L("Mr Khouri", "Mr Dodd's records go through this press. So do Mr Reid's."), L("You", "The rivals use the same press?"), L("Mr Khouri", "A disc is a disc. The song is what is different.")] },
});
Object.assign(TALK, {
  60: { tubby: [L("Mr Tubby", "Come in. I mend radios and amplifiers."), L("You", "My uncle did the same."), L("Mr Tubby", "A good repairer knows how sound moves."), L("Mr Tubby", "That is all a sound system is.")] },
  62: { lloyd: [L("Cousin Lloyd", "Our record's other side has no voice on it."), L("You", "Is that a mistake?"), L("Cousin Lloyd", "People dance to it anyway."), L("Cousin Lloyd", "They call it a version. They sing over it.")] },
  66: { tubby: [L("Mr Tubby", "Take away a voice and you hear the band."), L("Mr Tubby", "Then someone else can fill the space."), L("You", "The dancers fill it too."), L("Mr Tubby", "That is the best part.")] },
  70: { lloyd: [L("Cousin Lloyd", "Cold, Pearl. But the hall is warm tonight."), L("Cousin Lloyd", "We came for work. We brought our music."), L("Cousin Lloyd", "A box, some records, and a friend with a hall.")] },
  75: { keeper: [L("The hall keeper", "That box rattles my windows."), L("The hall keeper", "But the whole street is smiling."), L("The hall keeper", "Come again on Saturday.")] },
  80: { zara: [L("Zara", "Gran! My sound is ready for tonight."), L("You", "A small sound, like ours was."), L("Zara", "It plays old records and new ones."), L("Zara", "I made a version of Yard Light.")] },
  83: { worker: [L("The plant worker", "We still press records here."), L("The plant worker", "People want vinyl again."), L("The plant worker", "Plates close, and a record comes out.")] },
});
export const FLAVOUR = {
  aubrey: ["Mind the wire, Pearl.", "A good amplifier is patient work."],
  lloyd: ["La la la... not yet.", "I need the right words."],
  vi: ["Lovely evening for a dance.", "Mind the children near the box."],
  tubby: ["Mind the soldering iron."], keeper: ["Mind the floor."], zara: ["Listen to this bass."], worker: ["Careful, it is hot."],
  dodd: ["Come again soon."], reid: ["Listen to that bass."], deejay: ["Hands up, everybody!"], shop: ["Browse all you like."], khouri: ["Mind the hot press."],
};
const ATLAS = "Learn more at the Jamaica Music Atlas (opens a grown-up's website in a new tab): ";
export const SOURCES = {
  atlasJones: { name: ATLAS + "Hedley Jones", url: "https://jamaicamusicatlas.com/entity/person/hedley-jones" },
  atlasTom: { name: ATLAS + "Tom the Great Sebastian", url: "https://jamaicamusicatlas.com/entity/sound_system/tom-the-great-sebastian" },
  atlasBox: { name: ATLAS + "House of Joy: birth of the box", url: "https://jamaicamusicatlas.com/story/house-of-joy-birth-of-the-box" },
  atlasDodd: { name: ATLAS + "Clement Coxsone Dodd", url: "https://jamaicamusicatlas.com/entity/person/clement-coxsone-dodd" },
  atlasDownbeat: { name: ATLAS + "Sir Coxsone Downbeat", url: "https://jamaicamusicatlas.com/entity/sound_system/sir-coxsone-downbeat" },
  atlasReid: { name: ATLAS + "Arthur Duke Reid", url: "https://jamaicamusicatlas.com/entity/person/arthur-duke-reid" },
  atlasTrojan: { name: ATLAS + "Duke Reid the Trojan", url: "https://jamaicamusicatlas.com/entity/sound_system/duke-reid-the-trojan" },
  atlasLawn: { name: ATLAS + "Lawn kings of downtown Kingston", url: "https://jamaicamusicatlas.com/story/lawn-kings-of-downtown-kingston" },
  atlasDubplate: { name: ATLAS + "Dubplate", url: "https://jamaicamusicatlas.com/entity/technology/dubplate" },
  atlasKhouri: { name: ATLAS + "Ken Khouri", url: "https://jamaicamusicatlas.com/entity/person/ken-khouri" },
  atlasPressing: { name: ATLAS + "Vinyl pressing in Jamaica", url: "https://jamaicamusicatlas.com/entity/concept/jamaican-vinyl-pressing-infrastructure" },
  atlasMotta: { name: ATLAS + "Stanley Motta's studio", url: "https://jamaicamusicatlas.com/entity/studio/stanley-motta-studio" },
  khouriNlj: { name: "National Library of Jamaica, Kenneth Khouri (1917 to 2003)", url: "https://nlj.gov.jm/?p=27883" },
  atlasTubby: { name: ATLAS + "King Tubby", url: "https://jamaicamusicatlas.com/entity/person/king-tubby" },
  atlasTubbyShop: { name: ATLAS + "King Tubby's repair shop", url: "https://jamaicamusicatlas.com/entity/business/king-tubbys-repair-shop" },
  atlasTubbyBoard: { name: ATLAS + "King Tubby's mixing board", url: "https://jamaicamusicatlas.com/entity/technology/king-tubbys-mixing-board" },
  atlasSchool: { name: ATLAS + "King Tubby's school of engineers", url: "https://jamaicamusicatlas.com/story/king-tubbys-school-of-engineers" },
  atlasTuffGong: { name: ATLAS + "Tuff Gong vinyl pressing plant", url: "https://jamaicamusicatlas.com/entity/technology/tuff-gong-vinyl-pressing-plant" },
  atlasReissue: { name: ATLAS + "Vinyl pressing, reissue and export", url: "https://jamaicamusicatlas.com/story/vinyl-pressing-reissue-and-export" },
  unesco: { name: "UNESCO: Reggae music of Jamaica (2018)", url: "https://ich.unesco.org/en/RL/reggae-music-of-jamaica-01398" },
  stolzoff: { name: "Norman Stolzoff, Wake the Town and Tell the People: Dancehall Culture in Jamaica (Duke University Press, 2000)", url: "https://www.dukeupress.edu/wake-the-town-and-tell-the-people" },
  soundsystem: { name: "Sound system (Jamaican) (Wikipedia)", url: "https://en.wikipedia.org/wiki/Sound_system_(Jamaican)" },
};
export const JOURNAL = [
  { id: "you", title: "Pearl, Aubrey and Lloyd", simple: ["You are Pearl. You are twelve, and you live in a Kingston lane.", "Your uncle Aubrey mends radios. Your cousin Lloyd loves to sing.", "You are fictional, and so is your family."], deeper: ["The shops, the studios, the sound systems and many of the people you meet were real. Each page says which.", "The little sound of the lane, Glorious Top Hi-Fi, is made up. We checked, and found no real sound with that name.", "The record you will hear about, \"Yard Light\", is made up. All the music in this game is original."] },
  { id: "soundsystem", title: "What is a sound system?", simple: ["A sound system is a big speaker box, an amplifier and a person who plays records.", "People play it outside, for a dance.", "It began in Kingston in the late 1940s."], deeper: ["Sources say Tom Wong, called Tom the Great Sebastian, began one in 1950, and that it was the first to do well.", "Hedley Jones built the amplifiers that many of the first sounds used.", "Count C was another early sound, in West Kingston. A source says he began in 1947.", "Dates for the first sounds differ between sources, so treat them as a guide."], source: "atlasTom" },
  { id: "amp", title: "The amplifier", simple: ["An amplifier makes a small sound big.", "A sound system needs a strong one, so the music carries over a whole lane.", "Uncle Aubrey builds his own, with glass valves."], deeper: ["Hedley Jones (1917 to 2017) was an engineer. In 1947 he built a hi-fi amplifier to play records outside his shop on King Street.", "One account says Tom Wong heard it and ordered one for his sound.", "Uncle Aubrey in this game is fictional. His amplifier is a general picture: we found no photograph of a lane amplifier of about 1950.", "The amplifier game in this game is made up for you. It is not a real test."], source: "atlasJones" },
  { id: "lane", title: "Glorious Top Hi-Fi", simple: ["The lane's own sound is made up.", "Miss Vi and Zara are made up too.", "Real lanes and yards had sounds like it, on a small scale.", "A box, a few records and a wire from a house."], deeper: ["The sign, the box and the lane are general pictures. No photograph of a 1950s Kingston lane sound was found.", "The real sounds grew from small beginnings. The Atlas tells the story of the early box.", "Count C is named here and nowhere else in this chapter. The game does not tell his family's story."], source: "atlasBox" },
];
JOURNAL.push(
  { id: "clash", title: "A contest of sound", simple: ["The big sounds played against each other. This is called a clash.", "Each sound plays its best records. The crowd cheers for its favourite.", "This night is made up. Real sounds did compete like this."], deeper: ["The sound systems of Sir Coxsone Downbeat, Duke Reid the Trojan and King Edwards the Giant were the best known in the mid 1950s, one source says.", "The game shows the rivalry as a contest of records and sound, because that is what the sources agree on.", "The names of the sounds are real. This night, the lawn and every word said are imagined."], source: "atlasLawn" },
  { id: "dodd", title: "Clement Coxsone Dodd", simple: ["Clement Dodd, called Coxsone, ran the Downbeat sound.", "He lived from 1932 to 2004.", "Later he opened a studio, Studio One."], deeper: ["The words Mr Dodd says in this game are imagined everyday words. They are not quotes.", "Sources give 1954 as the start of the Downbeat.", "Some people call Studio One the first Black-owned studio in Jamaica. That is a claim, not a settled fact."], source: "atlasDodd" },
  { id: "reid", title: "Arthur Duke Reid", simple: ["Duke Reid ran the Trojan sound.", "He had been a policeman, then kept a shop on Bond Street.", "He died in 1975."], deeper: ["The words Mr Reid says in this game are imagined.", "Sources do not agree why his sound was called the Trojan. A van, or a call, or a horse in a story: nobody knows for sure.", "His studio, Treasure Isle, was above his shop. Its date is disputed."], source: "atlasReid" },
  { id: "said", title: "What people said", simple: ["Some people who were there remembered rough times around the dances.", "Others say the rivalry was mostly a contest of records and sound.", "This game does not show fights."], deeper: ["These are memories, and we have not checked them against a second source.", "Stories about the big sounds are told in different ways. We keep what the sources agree on on the screen, and put the rest here, with care."] },
  { id: "labels", title: "Records with no label", simple: ["Some sounds rubbed the label off a rare record, so rivals could not find out its name.", "The shopkeeper in this game is made up. The shop has no name."], deeper: ["Edward Seaga, later a prime minister, said in a lecture in 2002 that he did not rub off labels. He said he named the true tune and brought in many copies, so the secret was gone.", "That is his own account, told as his claim."] },
  { id: "cutter", title: "Cutting a disc", simple: ["A disc cutter makes grooves in a soft disc as a person sings.", "The first disc is one copy. It wears out fast.", "These discs were called acetates, or dubplates."], deeper: ["Stanley Motta had a recording studio from 1951 in Kingston, one source says. Records were sent to London to be pressed.", "Uncle Aubrey, the back room and Lloyd are made up. Mr Motta is not shown in this game, and says nothing.", "A real cutting lathe looked something like the one in a photograph on Wikimedia Commons, by Christina Xu (CC BY-SA 2.0). Our machine is a general picture."], source: "atlasMotta" },
  { id: "press", title: "The pressing plant", simple: ["A press squeezes hot material between two metal plates to make a record.", "A good plant tests every batch. A click or hiss means a bad press.", "Ken Khouri ran a plant in Kingston."], deeper: ["Ken Khouri (1917 to 2003) pressed records in Kingston. His company, Federal, moved to Marcus Garvey Drive in 1957, sources say.", "One account says a master was cut on Monday and discs were ready on Thursday.", "The words Mr Khouri says are imagined everyday words. The plant here is a general picture."], source: "atlasKhouri" },
  { id: "testpress", title: "The test pressing", simple: ["A test pressing is the first copy. Someone listens for faults.", "If it clicks or hisses, the batch is not sent out.", "The test in this game is made up for you."], deeper: ["The sounds in the test are made in code. They are not a real record."], source: "atlasPressing" },
);
JOURNAL.push(
  { id: "tubby", title: "King Tubby", simple: ["Osbourne Ruddock, called King Tubby, fixed radios and amplifiers in Kingston.", "He built a sound system, and a studio, in Waterhouse.", "He lived from 1941 to 1989."], deeper: ["The words Mr Tubby says in this game are imagined everyday words.", "Sources say he started Tubby's Hometown Hi-Fi in 1968, and that the deejay U-Roy worked with him.", "His trade, repair, mirrors Uncle Aubrey's in this game. Aubrey is made up."], source: "atlasTubby" },
  { id: "dub", title: "Versions and dub", simple: ["A version is a record with the singer taken out, or turned down.", "Deejays talked and singers sang over it.", "Dub is music made by changing a recording."], deeper: ["By 1971, sources say, producers pressed versions on the B-sides of records.", "An engineer's mixing board could drop out the voice and bring it back with echo.", "Dub grew out of this. People still make it today."], source: "atlasTubbyBoard" },
  { id: "legend", title: "The missing voice: legend and record", simple: ["One story says a singer was left off a disc by mistake, and the dancers loved it.", "Nobody agrees who first did it.", "So the game tells it as a story, and not as a fact."], deeper: ["The story is often told about a one-off disc at Treasure Isle in 1968. Other people say King Tubby or U-Roy did it first. Bunny Lee said Ruddy Redwood first played versions.", "We keep the legend apart from the record: no source we read settles it."], source: "atlasSchool" },
  { id: "abroad", title: "The sound goes abroad", simple: ["Many Jamaicans moved to England and North America after the 1940s.", "They took their music and their sound systems with them.", "Halls, basements and streets became new dance places."], deeper: ["One source says Duke Vin, a selector from the Tom the Great Sebastian crew, took a sound to London in the 1950s. This is still to check at source.", "In the Bronx in 1973, DJ Kool Herc, who had moved from Kingston, played with a big sound. One account gives 11 August 1973 for his first party. These are names only in this game, and this is still to check."], source: "stolzoff" },
  { id: "tuffgong", title: "The plant today", simple: ["Records are still pressed in Kingston.", "People like vinyl again.", "The plant in this game is a general picture."], deeper: ["Reports say the Tuff Gong plant on Marcus Garvey Drive was to reopen. Dates differ, so we have not given one.", "Ken Khouri sold his plant to Bob Marley's company in 1980 or 1981, sources differ."], source: "atlasTuffGong" },
  { id: "unesco", title: "Reggae and the world", simple: ["In 2018 UNESCO listed reggae music of Jamaica as part of the world's living heritage.", "It named the music, and the people who make it."], deeper: ["UNESCO inscribed it in November 2018.", "Sound systems and their dances are part of that culture."], source: "unesco" },
  { id: "clashnow", title: "Sound clash today", simple: ["Sounds still play against each other.", "Some are big. Some are one person with a small speaker.", "The idea is the same: records, skill and a crowd."], deeper: ["One source says a modern clash has rounds with names such as juggling, tune fe tune and dub fe dub. That is still to check.", "In this game the night is made up and nobody is hurt."], source: "atlasReissue" },
);
export const CARDS = {
  lane: { title: "A lane in Kingston", lines: ["It is evening, about 1950.", "Your uncle has built an amplifier.", "Tonight the lane hears it for the first time."], scary: false },
  dub: { title: "The voice drops out", lines: ["A voice fades. The band stays.", "The dancers sing it themselves."], scary: false },
  abroad: { title: "The hall in London", lines: ["A box, some records, and a friend with a hall.", "A new street learns the sound."], scary: false },
  clashnow: { title: "Tonight, a small sound", lines: ["Zara plays records, old and new.", "The sound goes on."], scary: false },
  clash: { title: "The lawn decides", lines: ["Two sounds play in turn.", "The crowd moves to the one it likes.", "Nobody is hurt. The loudest cheer wins."], scary: false },
  press: { title: "The presses run", lines: ["The plates close on the hot discs.", "Records come out, one by one."], scary: false },
  voice: { title: "A voice on a disc", lines: ["Lloyd sings into the microphone.", "The cutting machine makes the grooves."], scary: false },
  dance: { title: "The lane dances", lines: ["The box plays, and the lane comes out.", "Glorious Top Hi-Fi has its first night."], scary: false },
  end: { title: "Wax and Bass", lines: ["A lane built a sound.", "A rival pushed it on, a voice went on a disc,", "a press made copies, and the sound crossed the sea.", "Today a new sound plays."] },
};
export const QUIZ = {
  title: "What do you remember?",
  items: [
    { q: "What is a version?", opts: [{ t: "A record with the singer taken out", ok: true }, { t: "A louder speaker" }, { t: "A cover for a disc" }], why: "Deejays and singers could then add their own words." },
    { q: "Why must a test pressing be listened to?", opts: [{ t: "To catch clicks and hiss", ok: true }, { t: "To name the record" }, { t: "To warm the press" }], why: "A bad one must not go out." },
    { q: "What does an amplifier do?", opts: [{ t: "Makes a small sound big", ok: true }, { t: "Makes a record spin" }, { t: "Cuts a disc" }], why: "A sound system needs a strong one, so the music carries across a lane." },
  ],
};
export const LINE_MOOD = {
  "Mind the wire, Pearl.": "point", "A good amplifier is patient work.": "calm", "La la la... not yet.": "happy", "I need the right words.": "explain",
  "Lovely evening for a dance.": "happy", "Mind the children near the box.": "point",
};
export const LINE_TONE = Object.fromEntries(Object.keys(LINE_MOOD).map((k) => [k, "neutral"]));
export const FILMS = {
  /* a lane at evening: the general picture in docs/games/soundsystem.md, "Places". Original music only: score-lane.mp3 (not yet made). */
  lane: {
    place: "lane", next: 10, journal: "you", title: "A lane in Kingston",
    read: ["About 1950, in a Kingston lane, a man who mends radios has built an amplifier.", "People in Kingston had begun to play records outdoors, for dances, through big speaker boxes."],
    captions: [[0.5, "Evening in a Kingston lane, about 1950.", "lane-0_5"], [6, "Uncle Aubrey mends radios for a living.", "lane-6"], [12.5, "Tonight he has built something bigger.", "lane-12_5"]],
    shots: [{ t: 0, p: [12, 3.2, 8], look: [0, 1.6, -3] }, { t: 6, p: [-2, 1.8, 4], look: [-6.5, 1.1, -3.6] }, { t: 12, p: [3.5, 1.7, 5.5], look: [6.5, 1.1, 0.5] }, { t: 18, p: [2, 2.2, 9], look: [4, 1.2, -2] }],
    fov: [[0, 46], [6, 40], [12, 38], [18, 42]],
    acts: [],
    sounds: [[0.3, "begin"], [3, "hum"], [8, "valve"]],
    duration: 20,
  },
  dance: {
    place: "lane", next: 20, journal: "lane", title: "The lane dances",
    read: ["That night Glorious Top Hi-Fi played for the first time.", "People came out of their yards to hear it."],
    captions: [[0.5, "That night the lane comes out to listen.", "dance-0_5"], [7, "Glorious Top Hi-Fi plays for the first time.", "dance-7"], [14, "The whole lane is dancing.", "dance-14"]],
    shots: [{ t: 0, p: [10, 2.6, 8], look: [6, 1.2, 0] }, { t: 7, p: [4.5, 1.6, 4.0], look: [6.6, 1.1, 0.3] }, { t: 14, p: [2, 2.4, 6], look: [5, 1.2, 0] }],
    fov: [[0, 44], [7, 36], [14, 44]],
    acts: [],
    sounds: [[0.3, "begin"], [1, "needle"], [1.4, "crackle"], [7, "valve"], [14, "cheer"], [14, "crowd"]],
    duration: 20,
  },
  clash: {
    place: "lawn", next: 28, journal: "clash", title: "The lawn decides",
    read: ["On this made-up night two big sounds played in turn on one lawn.", "The crowd moved to the sound it liked best. Nobody was hurt."],
    captions: [[0.5, "Two sounds, one lawn.", "clash-0_5"], [6, "Each plays its best records in turn.", "clash-6"], [12, "The crowd moves to the one it likes.", "clash-12"], [18, "The loudest cheer wins.", "clash-18"]],
    shots: [{ t: 0, p: [0, 3.2, 9], look: [0, 1.6, 0] }, { t: 6, p: [-6.5, 2.0, 5.8], look: [-9.5, 1.6, -3] }, { t: 12, p: [6.5, 2.0, 5.8], look: [9.5, 1.6, -3] }, { t: 18, p: [0, 2.4, 7], look: [0, 1.4, -1] }],
    fov: [[0, 50], [6, 40], [12, 40], [18, 48]], acts: [], sounds: [[0.3, "begin"], [1, "needle"], [1.4, "crackle"], [6, "hum"], [12, "valve"], [12.5, "needle"], [18, "cheer"]], duration: 24,
  },
  voice: {
    place: "backroom", next: 46, journal: "cutter", title: "A voice on a disc",
    read: ["Lloyd sang into a microphone while a machine cut a groove in a soft disc.", "The song, Yard Light, is made up."],
    captions: [[0.5, "Quiet. The machine is running.", "voice-0_5"], [6, "Lloyd sings into the microphone.", "voice-6"], [14, "The needle cuts the song into the disc.", "voice-14"]],
    shots: [{ t: 0, p: [-1, 1.8, 2.4], look: [0, 1.0, -0.8] }, { t: 6, p: [0.9, 1.6, 1.2], look: [1.55, 1.45, -1.3] }, { t: 14, p: [0.0, 1.35, 1.0], look: [0, 0.9, -1.0] }],
    fov: [[0, 46], [6, 38], [14, 34]], acts: [], sounds: [[0.3, "begin"], [3, "hum"], [14, "needle"]], duration: 20,
  },
  press: {
    place: "plant", next: 57, journal: "press", title: "The presses run",
    read: ["A press squeezes a hot disc between two metal plates. Records come out one by one."],
    captions: [[0.5, "The presses run.", "press-0_5"], [7, "Hot discs are squeezed between the plates.", "press-7"], [14, "Records come out, one by one.", "press-14"]],
    shots: [{ t: 0, p: [0.3, 2.4, 3.6], look: [0, 1.1, -1.5] }, { t: 7, p: [0.2, 1.6, 0.6], look: [-3, 1.0, -2.4] }, { t: 14, p: [1.5, 1.6, 0.8], look: [-0.5, 0.95, -1.4] }],
    fov: [[0, 48], [7, 38], [14, 42]], acts: [], sounds: [[0.3, "begin"], [1, "machine"], [2, "hum"], [7, "valve"]], duration: 20,
  },
  dub: {
    place: "tubby", next: 66, journal: "dub", title: "The voice drops out",
    read: ["An engineer at a mixing board can take a singer's voice out of a recording, and bring it back with echo.", "Dancers sang the missing words themselves."],
    captions: [[0.5, "A record plays in the repair shop.", "dub-0_5"], [7, "The voice drops out. The band stays.", "dub-7"], [14, "The echo rolls round the room.", "dub-14"]],
    shots: [{ t: 0, p: [0, 1.9, 2.6], look: [0, 1.1, -1.8] }, { t: 7, p: [0.6, 1.55, 0.9], look: [-0.2, 1.0, -1.8] }, { t: 14, p: [1.5, 1.7, 2.2], look: [-1, 1.4, -2] }],
    fov: [[0, 48], [7, 36], [14, 42]], acts: [], sounds: [[0.3, "begin"], [1, "needle"], [1.4, "crackle"], [3, "hum"], [7, "valve"]], duration: 20,
  },
  abroad: {
    place: "hall", next: 75, journal: "abroad", title: "The hall in London",
    read: ["Many Jamaicans moved to England. They took their records, and their love of a big sound, into halls and houses."],
    captions: [[0.5, "A hall in London, the 1960s.", "abroad-0_5"], [7, "A box, some records, and a friend with a hall.", "abroad-7"], [14, "The street learns the sound.", "abroad-14"]],
    shots: [{ t: 0, p: [0, 2.6, 3.3], look: [0, 1.4, -2] }, { t: 7, p: [-1.0, 1.8, 3.2], look: [0, 1.0, -3] }, { t: 14, p: [1.6, 2.0, 3.2], look: [0, 1.2, -1] }],
    fov: [[0, 50], [7, 38], [14, 44]], acts: [], sounds: [[0.3, "begin"], [1, "needle"], [1.4, "crackle"], [7, "valve"]], duration: 20,
  },
  clashnow: {
    place: "today", next: 86, journal: "clashnow", title: "Tonight, a small sound",
    read: ["Zara plays a small sound with old records and new ones. The sound goes on."],
    captions: [[0.5, "Tonight Zara plays a small sound.", "clashnow-0_5"], [7, "Old records and new ones.", "clashnow-7"], [14, "The sound goes on.", "clashnow-14"]],
    shots: [{ t: 0, p: [0, 2.6, 6], look: [3, 1.2, -1] }, { t: 7, p: [3, 1.6, 2.5], look: [4.6, 1.0, -0.4] }, { t: 14, p: [0, 2.6, 6], look: [0, 3, -5] }],
    fov: [[0, 48], [7, 36], [14, 46]], acts: [], sounds: [[0.3, "begin"], [1, "needle"], [7, "valve"], [14, "cheer"]], duration: 20,
  },
};
