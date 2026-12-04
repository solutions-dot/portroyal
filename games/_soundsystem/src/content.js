/* Every word the player reads. Real: Hedley Jones, Tom Wong (Tom the Great Sebastian) and Count C are named in the journal; Count C is only
   named, with no words and no family (owner, 4 December 2026). Fictional: Pearl (you), Uncle Aubrey, Cousin Lloyd, Miss Vi and everyone in the
   lane, and the lane's own small sound, "Glorious Top Hi-Fi". The record "Yard Light" is made up; all the music is original.
   Facts, sources and what is a stand-in: docs/games/soundsystem.md. */
export const TITLE = "Wax and Bass: Kingston's Sound";
export const GAME = {
  id: "soundsystem",
  eye: 1.25,
  title: { place: "lane", pos: [-1.5, 2.4, 10.5], look: [4, 1.8, -3] },
  fiction: "You are Pearl, twelve. You are fictional, and so are your family and the lane's sound. The shops, studios and sound systems of Kingston were real.",
  recap: [
    { icon: "🔊", label: "The sound system", page: "soundsystem", img: "recap/soundsystem.jpg" },
    { icon: "💿", label: "The record", page: "amp", img: "recap/record.jpg" },
    { icon: "🎶", label: "The lane", page: "lane", img: "recap/lane.jpg" },
  ],
};
export const CHAPTERS = [
  { id: "lane", name: "The Lane", year: "About 1950", first: 8, last: 18, place: "lane", caption: "A lane in Kingston, Jamaica · about 1950", intro: "Your uncle mends radios. Tonight the lane gets a sound of its own." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { aubrey: "Uncle Aubrey", lloyd: "Cousin Lloyd", vi: "Miss Vi" };
const L = (who, text) => ({ who, text });
export const TALK = {
  10: { aubrey: [L("Uncle Aubrey", "Pearl! Hold this wire. I mend radios at Motta's shop."), L("You", "What are you building, Uncle?"), L("Uncle Aubrey", "An amplifier, for the lane's own sound."), L("Uncle Aubrey", "Big sounds play across the city. Count C is one."), L("Uncle Aubrey", "We start small. But we start.")] },
  12: { lloyd: [L("Cousin Lloyd", "Pearl! Aubrey says we have a box now."), L("You", "Will you sing on it?"), L("Cousin Lloyd", "I sing, you know. I want a tune of my own."), L("Cousin Lloyd", "First, let us hear if the box can talk.")] },
  14: { vi: [L("Miss Vi", "A box with a name! Glorious Top Hi-Fi."), L("You", "Aubrey painted it himself."), L("Miss Vi", "Then the whole lane will come tonight.")] },
};
export const FLAVOUR = {
  aubrey: ["Mind the wire, Pearl.", "A good amplifier is patient work."],
  lloyd: ["La la la... not yet.", "I need the right words."],
  vi: ["Lovely evening for a dance.", "Mind the children near the box."],
};
const ATLAS = "Learn more at the Jamaica Music Atlas (opens a grown-up's website in a new tab): ";
export const SOURCES = {
  atlasJones: { name: ATLAS + "Hedley Jones", url: "https://jamaicamusicatlas.com/entity/person/hedley-jones" },
  atlasTom: { name: ATLAS + "Tom the Great Sebastian", url: "https://jamaicamusicatlas.com/entity/sound_system/tom-the-great-sebastian" },
  atlasBox: { name: ATLAS + "House of Joy: birth of the box", url: "https://jamaicamusicatlas.com/story/house-of-joy-birth-of-the-box" },
  stolzoff: { name: "Norman Stolzoff, Wake the Town and Tell the People: Dancehall Culture in Jamaica (Duke University Press, 2000)", url: "https://www.dukeupress.edu/wake-the-town-and-tell-the-people" },
  soundsystem: { name: "Sound system (Jamaican) (Wikipedia)", url: "https://en.wikipedia.org/wiki/Sound_system_(Jamaican)" },
};
export const JOURNAL = [
  { id: "you", title: "Pearl, Aubrey and Lloyd", simple: ["You are Pearl. You are twelve, and you live in a Kingston lane.", "Your uncle Aubrey mends radios. Your cousin Lloyd loves to sing.", "You are fictional, and so is your family."], deeper: ["The shops, the studios, the sound systems and many of the people you meet were real. Each page says which.", "The little sound of the lane, Glorious Top Hi-Fi, is made up. We checked, and found no real sound with that name.", "The record you will hear about, \"Yard Light\", is made up. All the music in this game is original."] },
  { id: "soundsystem", title: "What is a sound system?", simple: ["A sound system is a big speaker box, an amplifier and a person who plays records.", "People play it outside, for a dance.", "It began in Kingston in the late 1940s."], deeper: ["Sources say Tom Wong, called Tom the Great Sebastian, began one in 1950, and that it was the first to do well.", "Hedley Jones built the amplifiers that many of the first sounds used.", "Count C was another early sound, in West Kingston. A source says he began in 1947.", "Dates for the first sounds differ between sources, so treat them as a guide."], source: "atlasTom" },
  { id: "amp", title: "The amplifier", simple: ["An amplifier makes a small sound big.", "A sound system needs a strong one, so the music carries over a whole lane.", "Uncle Aubrey builds his own, with glass valves."], deeper: ["Hedley Jones (1917 to 2017) was an engineer. In 1947 he built a hi-fi amplifier to play records outside his shop on King Street.", "One account says Tom Wong heard it and ordered one for his sound.", "Uncle Aubrey in this game is fictional. His amplifier is a general picture: we found no photograph of a lane amplifier of about 1950.", "The amplifier game in this game is made up for you. It is not a real test."], source: "atlasJones" },
  { id: "lane", title: "Glorious Top Hi-Fi", simple: ["The lane's own sound is made up.", "Real lanes and yards had sounds like it, on a small scale.", "A box, a few records and a wire from a house."], deeper: ["The sign, the box and the lane are general pictures. No photograph of a 1950s Kingston lane sound was found.", "The real sounds grew from small beginnings. The Atlas tells the story of the early box.", "Count C is named here and nowhere else in this chapter. The game does not tell his family's story."], source: "atlasBox" },
];
export const CARDS = {
  lane: { title: "A lane in Kingston", lines: ["It is evening, about 1950.", "Your uncle has built an amplifier.", "Tonight the lane hears it for the first time."], scary: false },
  dance: { title: "The lane dances", lines: ["The box plays, and the lane comes out.", "Glorious Top Hi-Fi has its first night."], scary: false },
  end: { title: "Wax and Bass: so far", lines: ["The lane has a sound.", "Next, a rival, a record, and a voice on a disc."] },
};
export const QUIZ = {
  title: "What do you remember?",
  items: [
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
    place: "lane", next: 18, journal: "lane", title: "The lane dances",
    read: ["That night Glorious Top Hi-Fi played for the first time.", "People came out of their yards to hear it."],
    captions: [[0.5, "That night the lane comes out to listen.", "dance-0_5"], [7, "Glorious Top Hi-Fi plays for the first time.", "dance-7"], [14, "The whole lane is dancing.", "dance-14"]],
    shots: [{ t: 0, p: [10, 2.6, 8], look: [6, 1.2, 0] }, { t: 7, p: [4.5, 1.6, 4.0], look: [6.6, 1.1, 0.3] }, { t: 14, p: [2, 2.4, 6], look: [5, 1.2, 0] }],
    fov: [[0, 44], [7, 36], [14, 44]],
    acts: [],
    sounds: [[0.3, "begin"], [7, "valve"]],
    duration: 20,
  },
};
