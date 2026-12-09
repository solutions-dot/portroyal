/* Every word the player reads. Star Ariel, 1949 is an all-ages story of a real loss that has no answer. The record is quoted, never invented: the two
   radio messages and the report's finding are shown in the words that were printed. Real people are never named and never shown: the twenty people on
   Star Ariel (thirteen passengers and seven crew), the airline's staff at Kingston and the captain have no faces and no words here. Fictional: Daphne
   (you, ten, and again grown old), Mum, Dad, Aunt Cora (never seen), Mr Sinclair, Mr Lawson and Tanya. Facts and sources: docs/games/star-ariel.md and
   docs/games/star-ariel/notes/record.md. Gaps are listed there: the full official report has not been read (its conclusion is as Flight, 29 December 1949, printed it). */
export const TITLE = "Star Ariel, 1949";
export const GAME = {
  id: "star-ariel",
  eye: 1.25,
  title: { place: "apron", pos: [20, 1.7, 18.5], look: [2, 2.6, -4] },   /* the apron from the public side, as in the menu card */
  fiction: "You are Daphne, a girl of ten in Kingston. You are fictional. Star Ariel was real, and so were the twenty people aboard her.",
  recap: [
    { icon: "✉️", label: "The last messages", page: "log", img: "recap/messages.jpg" },
    { icon: "🔎", label: "The search", page: "search", img: "recap/search.jpg" },
    { icon: "❓", label: "What we do not know", page: "unknown", img: "recap/unknown.jpg" },
  ],
};
export const CHAPTERS = [
  { id: "monday", name: "A Monday at the airport", year: "17 January 1949", first: 8, last: 15, place: "apron", caption: "Palisadoes airport, Kingston · Monday 17 January 1949", intro: "Aunt Cora is flying home today. The whole family goes to meet her." },
  { id: "message", name: "The last message", year: "17 January 1949", first: 20, last: 27, place: "office", caption: "The radio room, Palisadoes · a little before ten", intro: "Dad takes you to the radio room. The airliner talks to Kingston here." },
  { id: "overdue", name: "Overdue", year: "17 January 1949", first: 30, last: 34, place: "apron", caption: "Palisadoes airport · Monday afternoon", intro: "Ten past two comes, and goes. The sky stays empty." },
  { id: "search", name: "The search", year: "17 to 23 January 1949", first: 40, last: 47, place: "office", caption: "The radio room · Monday evening and after", intro: "Now Kingston calls her. Then ships and planes begin to look." },
  { id: "report", name: "The report", year: "December 1949", first: 50, last: 54, place: "office", caption: "The radio room · December 1949", intro: "Months pass. A printed report comes from London." },
  { id: "today", name: "Palisadoes today", year: "Today", first: 60, last: 68, place: "seawall", caption: "The sea wall at Palisadoes · today", intro: "You are old now. Your granddaughter Tanya walks with you." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { mum: "Mum", dad: "Dad", sinclair: "Mr Sinclair", lawson: "Mr Lawson", tanya: "Tanya" };
/* the radio messages, as printed (capitals as in the telegram; Wikipedia's quotation of the report, which has not been read): see SOURCES */
export const SIGNALS = [
  "I DEPARTED FROM KINDLEY FIELD AT 8:41 A.M. HOURS. MY ETA AT KINGSTON 2:10 P.M. HOURS.",
  "I AM FLYING IN GOOD VISIBILITY AT 18,000 FT. I FLEW OVER 150 MILES SOUTH OF KINDLEY FIELD AT 9:32 HRS.",
  "MY ETA AT 30° N IS 9:37 HRS. WILL YOU ACCEPT CONTROL?",
  "I WAS OVER 30° N AT 9:37 I AM CHANGING FREQUENCY TO MRX.",
];
const L = (who, text) => ({ who, text });
export const TALK = {
  10: { mum: [L("Mum", "Daphne, hold my hand. Aunt Cora comes home today."), L("You", "How long has she been away?"), L("Mum", "Nine long years. She will want flowers."), L("You", "I will fetch some from the stall."), L("Mum", "Good girl. Lay them on the bench by me.")] },
  12: { dad: [L("Dad", "Fine flowers. Now come and see a Tudor close up."), L("You", "Is Aunt Cora's airliner like that one?"), L("Dad", "The same kind. Four engines and a big tail."), L("Dad", "Look at an engine. Mind the fence.")] },
  15: { sinclair: [L("Mr Sinclair", "Good morning, Daphne. Are those for your aunt?"), L("You", "Is her airliner coming?"), L("Mr Sinclair", "Star Ariel left Bermuda at twenty to nine."), L("Mr Sinclair", "She is due here at ten past two."), L("Mr Sinclair", "Go to the radio room. Mr Lawson will show you.")] },
  20: { lawson: [L("Mr Lawson", "Come in, Daphne. Shh. We listen to the sky."), L("Mr Lawson", "Star Ariel talks to us in dots and dashes."), L("You", "Can you read them?"), L("Mr Lawson", "Yes. I write them down in words. See the log?")] },
  23: { dad: [L("Dad", "Soon she will change to our own radio."), L("Dad", "Ours is called M R X. Listen.")] },
  26: { lawson: [L("Mr Lawson", "Nothing on M R X. Nothing at all."), L("You", "Is something wrong?"), L("Mr Lawson", "Radios crackle and fade. It happens."), L("Mr Lawson", "We will keep listening.")] },
  27: { dad: [L("Dad", "Go and wait with Mum. I will call you."), L("You", "She will come, Dad. Won't she?"), L("Dad", "Airliners are late sometimes. Go on, now.")] },
  30: { mum: [L("Mum", "Ten past two, and no airliner."), L("You", "Maybe the wind is against her."), L("Mum", "Yes. That must be it."), L("Mum", "Look. The flowers are drooping already.")] },
  33: { sinclair: [L("Mr Sinclair", "We have heard nothing since this morning."), L("Mr Sinclair", "An airliner left Nassau to look along her route."), L("You", "Will it find her?"), L("Mr Sinclair", "We hope so. I am sorry, Daphne.")] },
  34: { dad: [L("Dad", "It is getting late. Mum will stay a while."), L("Dad", "Come. We will go and ask Mr Lawson.")] },
  40: { lawson: [L("Mr Lawson", "It is late, and still nothing. Now I call her."), L("Mr Lawson", "Star Ariel, Star Ariel. Kingston calling."), L("Mr Lawson", "I try every frequency I have."), L("You", "Will she hear you?"), L("Mr Lawson", "I hope so, Daphne. I hope so.")] },
  46: { dad: [L("Dad", "The ships and planes looked for six days."), L("Dad", "They flew over a million miles."), L("You", "And they found her?"), L("Dad", "No. Not a plank. Not a drop of oil.")] },
  47: { mum: [L("Mum", "I keep thinking she is only late."), L("Mum", "Aunt Cora was always late. Always."), L("Mum", "I pressed one flower in a book.")] },
  50: { sinclair: [L("Mr Sinclair", "Daphne, the report has come from London."), L("Mr Sinclair", "It is about Star Ariel. Read it, if you like."), L("Mr Sinclair", "It is short. It does not say why.")] },
  52: { lawson: [L("Mr Lawson", "Bermuda told her to change to our radio."), L("Mr Lawson", "Each of us thought the other had her."), L("You", "Would it have changed anything?"), L("Mr Lawson", "Nobody can say. But the search began late.")] },
  53: { dad: [L("Dad", "The airline will not carry passengers in Tudors again."), L("Dad", "No one found a fault. No one found a cause."), L("You", "So nobody knows?"), L("Dad", "Nobody knows, Daphne. That is the hard part.")] },
  54: { mum: [L("Mum", "Come here, Daphne. Sit with me."), L("Mum", "Aunt Cora is gone. We cannot say where."), L("Mum", "But we can remember her. That we can do.")] },
  60: { tanya: [L("Tanya", "Gran, you have been quiet a long time."), L("You", "I am remembering a Monday, Tanya."), L("Tanya", "Which Monday?"), L("You", "In January 1949. I was ten."), L("Tanya", "The airliner that never came?"), L("You", "Yes. Lay these flowers on the wall for me.")] },
  63: { tanya: [L("Tanya", "People have ideas, Gran. I read them online."), L("Tanya", "A fire in the cabin heater. Maybe."), L("Tanya", "One man said a bomb. Nothing proved it."), L("Tanya", "Some say the Bermuda Triangle."), L("You", "Ideas are not answers, Tanya."), L("You", "Nobody knows what happened.")] },
  66: { tanya: [L("Tanya", "I will tell it at school. All of it."), L("You", "Tell what we know. Say what we do not."), L("Tanya", "That nobody knows?"), L("You", "That is part of the true story.")] },
};
export const FLAVOUR = {
  mum: ["I keep counting the minutes.", "Watch the sky, Daphne."],
  dad: ["Mind the fence, Daphne.", "Engines speak, if you listen."],
  sinclair: ["We will hear soon.", "Patience, now."],
  lawson: ["Shh. Listening.", "Dots and dashes, all day."],
  tanya: ["The sea is lovely, Gran.", "Take your time."],
};
export const SOURCES = {
  hansard: { name: "Hansard, House of Commons and House of Lords, 19 January 1949: the loss of the Tudor IVB G-AGRE (read)", url: "https://api.parliament.uk/historic-hansard/commons/1949/jan/19/missing-bsaa-aircraft" },
  hansard1mar: { name: "Hansard, House of Lords, 1 March 1949: future use of Tudor IV aircraft (read)", url: "https://api.parliament.uk/historic-hansard/lords/1949/mar/01/future-use-of-tudor-iv-aircraft" },
  wiki: { name: "BSAA Star Ariel disappearance, Wikipedia (read; it cites The Times of 1949 and the report, which has not been read)", url: "https://en.wikipedia.org/wiki/BSAA_Star_Ariel_disappearance" },
  flight: { name: "Flight, 29 December 1949, p. 617, \"Star Ariel\" Loss: a short printed summary of the report (read in the Internet Archive's scan of the magazine; the page picture itself was not checked)", url: "https://archive.org/details/sim_flight-international_1949-12-29_56_2140" },
  kusche: { name: "Lawrence David Kusche, The Bermuda Triangle Mystery - Solved (1975), pp. 173-178, which prints long extracts of the official report (read in the Internet Archive scan; the report itself was not found)", url: "https://archive.org/details/bermuda-triangle-mystery-solved-lawrence-david-kusche-1975-warner-books-97800601" },
  mca: { name: "Ministry of Civil Aviation, report on civil aviation 1948-49, extract on the Tudor IV (read)", url: "https://flywiththestars.co.uk/Documents/MCA%201948-49.htm" },
  ottaway: { name: "Fly With The Stars, the BSAA historians' fleet list and Tudor specifications (read)", url: "https://flywiththestars.co.uk/Airline/Fleet/tudor_specs.htm" },
  tiger: { name: "Report of the Court of Investigation into the loss of Star Tiger, HMSO, 1948 (read in full): how BSAA radio and navigation worked", url: "https://asn.flightsafety.org/reports/1948/19480130_G-AHNP_Tudor.pdf" },
  parish: { name: "A History of Kingston, Parish Histories of Jamaica: Palisadoes Airport (read)", url: "https://www.parishhistoriesofjamaica.org/wp-content/uploads/2022/03/A-HISTORY-OF-KINGSTON-completed_compressed-1_compressed-1.pdf" },
};
export const JOURNAL = [
  { id: "you", title: "Daphne and her family", simple: ["You are Daphne, ten, in Kingston in 1949.", "Mum, Dad and Aunt Cora are made up.", "In the last chapter you are old, and your granddaughter Tanya is with you."], deeper: ["Daphne, her family, Mr Sinclair, Mr Lawson and Tanya are fictional. They stand for no real person.", "The twenty people aboard Star Ariel were real. This game names none of them and shows none of them.", "Aunt Cora is made up and is never seen. She stands for the families in Kingston who waited for someone aboard. No real passenger list has been used, and no real passenger is named."] },
  { id: "airport", title: "Palisadoes, 1949", simple: ["Kingston's airport stood on the Palisadoes, a long strip of sand across the harbour.", "It was opened for flights in 1948."], deeper: ["No photograph or plan of the airport as it was in January 1949 has been found.", "The terminal and the radio room in the game are general pictures. The big terminal people may picture was finished in 1961.", "Today the airport is called the Norman Manley International Airport."], source: "parish" },
  { id: "tudor", title: "The Avro Tudor IV", simple: ["The Tudor IV was a British airliner with four engines.", "British South American Airways flew it.", "It was 120 feet across the wings."], deeper: ["The engines were Rolls-Royce Merlins, the same make as a Spitfire's. It was 85 feet long, with a round body ten feet across, one tail fin and a tailwheel.", "The Tudor on the apron is a general picture of the type, built from sizes and from one photograph of a sister ship. It is not Star Ariel, who never reached Kingston.", "Star Ariel was registered G-AGRE. BSAA had flown her for about two months."], source: "ottaway" },
  { id: "flight", title: "Star Ariel, 17 January 1949", simple: ["Star Ariel was a Tudor IVB.", "She left Bermuda on Monday morning with thirteen passengers and seven crew.", "She was due in Kingston at ten past two."], deeper: ["Parliament was told on 19 January 1949: thirteen passengers and seven crew, Bermuda to Kingston.", "Another Tudor, Star Lion, lost an engine near Bermuda and landed safely. Star Ariel then took Star Lion's passengers on. Wikipedia and one fan journal say this; no official paper read here does.", "The game names no passenger and no crew member."], source: "hansard" },
  { id: "radio", title: "How the radio worked", simple: ["An airliner sent messages in Morse code, dots and dashes.", "A radio officer wrote them down.", "Star Ariel was to change to Kingston's radio after her last message."], deeper: ["Kingston's radio station was called MRX. It listened on 6523 kilocycles.", "A BSAA man at Kingston later wrote that MRX never heard Star Ariel on that frequency.", "The Colonial Office report on Jamaica for 1948 says MRX was the government's own radio station at Palisadoes, and that a centre to guide aircraft over the sea round Jamaica opened there in April 1948.", "How the first message reached Kingston is not clear in what was read. The radio room is a general picture, and Mr Lawson is made up."], source: "tiger" },
  { id: "log", title: "The last messages", simple: ["Two real messages are in the log.", "The first came about an hour after take off.", "The second came at 9.42."], deeper: ["The words are as Wikipedia prints them, in capitals. A book by Lawrence Kusche (1975), which quotes the report, gives the same messages in plain type.", "Bermuda answered the last message. The report says that answer was, for the captain, a complete clearance to change to Kingston's frequency. The report itself could not be read.", "The last message said: I WAS OVER 30° N AT 9:37 I AM CHANGING FREQUENCY TO MRX.", "Nothing was heard from Star Ariel afterward."], source: "wiki" },
  { id: "chart", title: "Over thirty degrees north", simple: ["The chart shows Bermuda, Jamaica and the sea between.", "A dashed line shows a straight track.", "At 9.37 she was over thirty degrees north."], deeper: ["The straight line is only a guide. Her real track is not known.", "The chart in the game is a simple drawing, not a survey map.", "Bermuda to Kingston is more than 1,200 miles. That is about five and a half hours at her cruising speed."], source: "ottaway" },
  { id: "silence", title: "Nothing on MRX", simple: ["Kingston heard nothing on its own frequency.", "The radio that day had static and gaps."], deeper: ["The report said static and blackouts of up to ten minutes came and went that day.", "It also thought the change to Kingston's frequency was early, while she was still near Bermuda.", "Other stations were listening too, and none is said to have heard her."], source: "wiki" },
  { id: "late", title: "Overdue", simple: ["An airliner is overdue when it has not come by its time.", "Star Ariel's time was ten past two."], deeper: ["Ten past two is the time in her own message, on Bermuda's clock. Kingston's clocks were an hour behind Bermuda's, so a Kingston clock would have shown about ten past one.", "Boards in the game show chalk: this is a general picture of how an airport told people.", "Dad, Mum and Mr Sinclair are made up. They show how waiting feels. They are not the real families."] },
  { id: "wait", title: "Kingston waits", simple: ["Kingston did not hear from her.", "Her last message came at 9.42 in the morning.", "Kingston first asked about her at 1.52 in the afternoon."], deeper: ["Kingston's first message asked Bermuda for news. It was sent four hours and ten minutes after her last message, and 18 minutes before she was due. The times are Bermuda time.", "The BSAA man at Kingston said no call was a cause for worry yet. Aircraft at that point usually talk to Nassau until about halfway, and only then to Kingston. The radio was also poor that day.", "So each place thought another had her. Kingston did not know she had left Bermuda's radio. Bermuda did not know she had not reached Kingston's.", "The report, as Kusche prints it, says no rule seemed to cover an aircraft that signed off from one radio and never called the next. That caused a long delay, and the search began too late to reach the area before dark.", "Flight magazine's hours are Greenwich time. Its report of 27 January 1949 says 13.37 Greenwich was 09.37 in Bermuda. Wikipedia says Kingston did not check for two hours and 28 minutes, but that does not fit these times, so it is not used.", "Mr Lawson is made up and stands for no real person."], source: "kusche" },
  { id: "search", title: "The search", simple: ["Planes and ships searched for six days.", "The United States Navy joined, with the battleship Missouri and two carriers.", "They found nothing."], deeper: ["An airliner, Star Panther, left Nassau at 3.25 pm on the Monday to fly the route back.", "By 19 January the search covered 55,000 square miles. It ended on 23 January, after aircraft from Bermuda had flown over a million miles.", "No wreckage, no oil and no one was ever found."], source: "wiki" },
  { id: "months", title: "After the search", simple: ["Months went by with no answer.", "The government asked for a report."], deeper: ["A first report by the Chief Inspector of Accidents was ready by 1 March 1949. It gave no cause.", "A minister told the Lords that day that Tudor IVs should not carry passengers, and that he had no reason to suppose a bomb.", "BSAA joined BOAC on 1 January 1950."], source: "hansard1mar" },
  { id: "report", title: "The report, December 1949", simple: ["The report said the cause is unknown.", "No wreck was found, so there was no evidence.", "It found all safety rules were met and no bad weather."], deeper: ["The Chief Inspector of Accidents, Air Commodore Vernon Brown, wrote it. Flight magazine printed a short summary on 29 December 1949.", "Flight says the Investigation Board found all safety conditions satisfied, no weather problems and no evidence of a bomb or other sabotage.", "It says the Inspector found that, through lack of evidence in the absence of wreckage, the cause of the accident is unknown.", "A Reuters wire from London, printed in Hong Kong on 21 December 1949, says that sabotage was \"very carefully considered\" and that through lack of evidence the cause is unknown.", "Air Commodore Brown's report said a bomb could not be entirely ruled out, but no evidence had been found that sabotage had anything to do with the loss. The full report is still to be read; Kusche's book of 1975 prints long extracts of it."], source: "flight" },
  { id: "after", title: "After Star Ariel", simple: ["BSAA stopped carrying passengers in Tudor IVs.", "Some Tudors flew as freight planes."], deeper: ["The Ministry found no defect in any Tudor, yet BSAA withdrew the Tudor IV for good.", "A year before, another Tudor IV, Star Tiger, vanished on her way to Bermuda.", "People put both losses in lists of Bermuda Triangle stories."], source: "mca" },
  { id: "today", title: "Palisadoes today", simple: ["The airport is now the Norman Manley International Airport.", "The sea wall in the game is a general picture."], deeper: ["Tanya and old Daphne are made up. Nothing here is known to mark Star Ariel at Palisadoes.", "Real relatives of the people aboard are not shown. A Bermuda newspaper has told the story of one real family; the game uses none of it."], source: "parish" },
  { id: "ideas", title: "Ideas, not answers", simple: ["People have had ideas since 1949.", "None has been proved."], deeper: ["A fire in the cabin heater, which sat near the hydraulic pipes: some former BSAA pilots said it was possible (a BBC story of 2009, not read here).", "A bomb: Air Vice-Marshal Don Bennett said so. The investigators did not agree, and no evidence was found.", "The Bermuda Triangle: the writer Lawrence Kusche argued the lists leave out how troubled this type of airliner was. These ideas are told by Wikipedia."], source: "wiki" },
  { id: "unknown", title: "What we know, and what we do not", simple: ["We know when she left and what she said.", "We do not know what happened after 9.42.", "We do not know where she is."], deeper: ["The full official report and the Jamaican newspapers of 1949 are still to be read for this game. A list of passengers is not wanted.", "A Jamaican reader or a family of someone aboard could tell us more."], source: "wiki" },
];
export const CARDS = {
  morning: { title: "A Monday at the airport", lines: ["It is Monday 17 January 1949.", "Aunt Cora's airliner is on its way."], scary: false },
  flight: { title: "The last messages", lines: ["The words on screen are the real messages.", "The film ends when the messages end. Nothing is shown after."], scary: false },
  search: { title: "The search", lines: ["For six days, ships and planes searched the sea.", "The film shows a search plane over empty water."], scary: false },
  end: { title: "Star Ariel, 1949", lines: ["Star Ariel left Bermuda on 17 January 1949 with twenty people aboard.", "She was never found. The report said the cause is unknown.", "The people in this story are made up. The twenty on Star Ariel were real.", "What would you want people to remember?"] },
};
export const QUIZ = {
  title: "What do you remember?",
  items: [
    { q: "What time did Star Ariel leave Bermuda?", opts: [{ t: "8.41 in the morning", ok: true }, { t: "2.10 in the afternoon" }, { t: "9.42 at night" }], why: "She left at 8.41. Ten past two was when she was due in Kingston." },
    { q: "What did the last message say she was doing?", opts: [{ t: "Landing in Kingston" }, { t: "Changing to Kingston's radio frequency", ok: true }, { t: "Turning back to Bermuda" }], why: "She said she was changing frequency to MRX, Kingston's station." },
    { q: "What did the report say about the cause?", opts: [{ t: "A bomb" }, { t: "An engine fire" }, { t: "It is unknown, as no wreck was found", ok: true }], why: "With no wreckage there was no evidence. The cause is unknown." },
    { q: "About how long did the search last?", opts: [{ t: "One day" }, { t: "About six days", ok: true }, { t: "A whole year" }], why: "It began on 17 January and ended on 23 January." },
  ],
};
export const SORT = {
  title: "We know it, a guess, or nobody knows?",
  prompt: "Where does each thing belong?",
  bins: [["know", "We know it"], ["guess", "A guess"], ["nobody", "Nobody knows"]],
  cards: [
    ["Star Ariel left Bermuda at 8.41 on 17 January 1949.", "know", "Yes. Her own message says so."],
    ["There were thirteen passengers and seven crew.", "know", "Yes. Parliament was told so on 19 January."],
    ["The search found no wreck and no oil.", "know", "Yes. It ended on 23 January with nothing found."],
    ["The report said the cause is unknown.", "know", "Yes. With no wreck, there was no evidence."],
    ["A fire in the cabin heater brought her down.", "guess", "A guess. Some pilots thought it possible. Nothing proves it."],
    ["A bomb was on board.", "guess", "A guess. No evidence of one was found."],
    ["What happened after 9.42.", "nobody", "Nobody knows. She sent no more words."],
    ["Where Star Ariel lies.", "nobody", "Nobody knows. She has never been found."],
  ],
};
export const LINE_MOOD = {
  "I keep counting the minutes.": "calm", "Watch the sky, Daphne.": "point", "Mind the fence, Daphne.": "point", "Engines speak, if you listen.": "explain",
  "We will hear soon.": "calm", "Patience, now.": "calm", "Shh. Listening.": "no", "Dots and dashes, all day.": "explain",
  "The sea is lovely, Gran.": "happy", "Take your time.": "calm",
};
export const LINE_TONE = Object.fromEntries(Object.keys(LINE_MOOD).map((k) => [k, "neutral"]));
export const FILMS = {
  /* The opening: the airport, a Monday morning. */
  morning: {
    place: "apron", next: 10, journal: "airport", title: "A Monday at the airport",
    read: ["It is Monday 17 January 1949. Palisadoes airport is bright and breezy.", "Aunt Cora is flying home. Her airliner left Bermuda this morning."],
    captions: [[0.5, "Monday, 17 January 1949. Palisadoes airport, Kingston.", "morning-0_5"], [6, "A Tudor airliner stands on the apron.", "morning-6"], [12, "Aunt Cora is flying home today.", "morning-12"], [18, "Her airliner left Bermuda this morning. Mum could not wait at home.", "morning-18"]],
    shots: [{ t: 0, p: [36, 9, 28], look: [4, 2, -6] }, { t: 7, p: [24, 3.4, 20], look: [8, 2, -4] }, { t: 13, p: [14, 2.2, 16.5], look: [8, 2, -4] }, { t: 19, p: [9, 1.9, 17], look: [5.2, 1.3, 13.3] }, { t: 23, p: [8, 1.8, 16.4], look: [5.2, 1.3, 13.3] }],
    fov: [[0, 54], [7, 48], [13, 44], [19, 40], [23, 42]],
    acts: [],
    sounds: [[0.3, "begin"], [6, "gull"], [18, "bell"]],
    duration: 24,
  },
  /* The flight: Star Ariel over the sea, her two real messages, then nothing. No crash is shown; nothing is shown after the last message. */
  flight: {
    place: "sky", next: 26, journal: "log", title: "The last messages",
    read: ["Star Ariel flies high over the sea, in good light, with twenty people aboard.", "Her last message says she is changing to Kingston's radio. Kingston hears nothing. The film shows no more."],
    captions: [[0.5, "Monday morning. Star Ariel flies from Bermuda to Kingston.", "flight-0_5"], [6, "She flies high, in good light, at eighteen thousand feet.", "flight-6"], [12, "From the log: I AM FLYING IN GOOD VISIBILITY AT 18,000 FT.", "flight-12"], [19, "WILL YOU ACCEPT CONTROL?", "flight-19"], [26, "At 9.42: I WAS OVER 30° N AT 9:37 I AM CHANGING FREQUENCY TO MRX.", "flight-26"], [34, "Kingston listens on MRX. Nothing comes.", "flight-34"], [40, "No one hears her again.", "flight-40"]],
    shots: [{ t: 0, p: [-80, 7, 30], look: [-30, 1, 0] }, { t: 10, p: [-30, 5, 22], look: [30, 1, 0] }, { t: 20, p: [10, 4, 17], look: [100, 2, 0] }, { t: 30, p: [40, 3, 13], look: [180, 3, 0] }, { t: 40, p: [60, 2, 9], look: [270, 4, 0] }, { t: 46, p: [70, 2, 7], look: [300, 5, 0] }],
    fov: [[0, 54], [10, 46], [20, 40], [30, 34], [40, 30], [46, 30]],
    acts: [],
    sounds: [[0.3, "begin"], [12, "page"], [26, "page"], [34, "bell"]],
    duration: 46,
  },
  /* The search: one aircraft over empty water. Nothing is found. */
  search: {
    place: "sea", next: 45, journal: "search", title: "The search",
    read: ["Planes and ships looked on the sea for six days. The United States Navy joined in.", "They flew more than a million miles. They found no wreck and no oil."],
    captions: [[0.5, "That afternoon an airliner left Nassau to look along the route.", "search-0_5"], [7, "Next day, ships and aircraft joined, many from the United States.", "search-7"], [14, "By 19 January the search covered 55,000 square miles.", "search-14"], [21, "They looked for six days.", "search-21"], [28, "Aircraft flew more than a million miles.", "search-28"], [35, "On 23 January the search ended. They found nothing at all.", "search-35"], [41, "No wreck. No oil. No answer.", "search-41"]],
    shots: [{ t: 0, p: [-90, 40, 96], look: [-40, 44, 0] }, { t: 12, p: [-40, 42, 98], look: [0, 46, 0] }, { t: 24, p: [10, 44, 100], look: [40, 46, 0] }, { t: 34, p: [50, 40, 100], look: [80, 36, 0] }, { t: 42, p: [70, 36, 100], look: [100, 10, -60] }, { t: 48, p: [80, 28, 100], look: [100, 0, -120] }],
    fov: [[0, 52], [12, 50], [24, 48], [34, 52], [42, 56], [48, 60]],
    acts: [],
    sounds: [[0.3, "begin"], [14, "gull"], [35, "bell"]],
    duration: 48,
  },
  /* The close: the sea at dusk. What is known and what is not. */
  end: {
    place: "seawall", next: 66, journal: "unknown", title: "Palisadoes, today",
    read: ["It is dusk at Palisadoes. Star Ariel left Bermuda in 1949 with twenty people aboard.", "She was never found. The report said the cause is unknown."],
    captions: [[0.5, "Palisadoes, today.", "end-0_5"], [5, "Star Ariel left Bermuda at 8.41 on 17 January 1949.", "end-5"], [12, "Twenty people were aboard. She was never found.", "end-12"], [19, "The report said the cause is unknown.", "end-19"], [26, "No one knows what happened after 9.42.", "end-26"], [33, "The people in this story are made up. The twenty on Star Ariel were real.", "end-33"]],
    shots: [{ t: 0, p: [-8, 1.8, 7], look: [2, 1.2, -12] }, { t: 8, p: [-3, 1.5, 3.5], look: [4, 1.0, -20] }, { t: 18, p: [2, 1.4, 1.0], look: [6, 1.2, -40] }, { t: 28, p: [3, 1.8, 0.0], look: [8, 2.4, -80] }, { t: 36, p: [3, 2.6, 1.0], look: [8, 3.0, -120] }, { t: 40, p: [3, 3.4, 2.0], look: [8, 3.4, -140] }],
    fov: [[0, 54], [8, 50], [18, 46], [28, 48], [36, 54], [40, 58]],
    acts: [],
    sounds: [[0.3, "begin"], [5, "gull"], [19, "bell"]],
    duration: 40,
  },
};
