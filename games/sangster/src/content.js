/* Every word the player reads. Real: Donald Sangster (imagined everyday words, and his own words from his 1967 election interview, flagged on his
   journal page; owner, 8 December 2026), Hartley Neita, his press secretary, and Miss Lilla Patrick, his secretary (both say only imagined
   everyday words, flagged on their pages). Fictional: Everton Reid (you), Mr Dixon, Miss Gayle, the clerks, Mrs Clarke, Miss Maud, Joyce and
   Shanice. Sir Alexander Bustamante, Hugh Shearer, Donald Tavares and Robert Lightbourne are named but not shown, and have no words.
   The Marshal, the Members, the delegates, the nurse, the soldiers and the crowds are unnamed and have no words.
   Facts and sources: docs/games/sangster.md. */
export const TITLE = "Sir Donald Sangster: 48 Days";
export const GAME = {
  id: "sangster",
  eye: 1.58,
  title: { place: "ministry", pos: [4.6, 2.2, 3.6], look: [-1.5, 1.2, -3] },
  fiction: "You are Everton Reid, a young clerk. You are fictional. Donald Sangster, the Ministry of Finance and Gordon House were real.",
  recap: [
    { icon: "👓", label: "Donald Sangster", page: "sangster", img: "recap/sangster.jpg" },
    { icon: "🗳️", label: "The vote", page: "vote", img: "recap/vote.jpg" },
    { icon: "💵", label: "The $100 note", page: "note100", img: "recap/note100.jpg" },
  ],
};
/* each intro says something the chapter's first film or card does not (owner, 17 December 2026: "check for duplication of chapter texts"): they used to
   repeat its opening lines, word for word in chapter 1 ("Jamaica has been independent for eight months", heard twice in ten seconds) */
export const CHAPTERS = [
  { id: "budget", name: "The Budget", year: "April 1963", first: 8, last: 24, place: "ministry", caption: "The Ministry of Finance, Kingston · April 1963", intro: "A young country. A big speech to get ready." },
  { id: "captain", name: "Two Captains", year: "1965", first: 30, last: 36, place: "office", caption: "Jamaica House, Kingston · 1965", intro: "Two years on. Jamaica needs a steady hand." },
  { id: "builder", name: "The Quiet Builder", year: "1966", first: 40, last: 47, place: "school", caption: "Jamaica · 1966", intro: "The party must choose a deputy." },
  { id: "dayzero", name: "Day 0", year: "21 and 22 February 1967 · Day 0", first: 50, last: 57, place: "hall", caption: "Kingston · February 1967", intro: "His 48 days as Prime Minister begin here." },
  { id: "ill", name: "Taken Ill", year: "18 to 20 March 1967 · Days 24 to 26", first: 60, last: 65, place: "valeroyal", caption: "Vale Royal, Kingston · March 1967", intro: "Day 24. Worry comes to Vale Royal." },
  { id: "vote", name: "The Vote", year: "5 to 11 April 1967 · Days 42 to 48", first: 70, last: 75, place: "hall", caption: "Kingston · April 1967", intro: "He lies very ill in Canada. The party must choose." },
  { id: "goodbye", name: "The Long Goodbye", year: "17 April 1967, and today", first: 80, last: 89, place: "church", caption: "Kingston · April 1967", intro: "Jamaica says goodbye to Sir Donald." },
];
export const chapterOf = (stage) => Math.max(0, CHAPTERS.findIndex((c) => stage >= c.first && stage <= c.last));
export const PEOPLE = { sangster: "Mr Sangster", dixon: "Mr Dixon", gayle: "Miss Gayle", patrick: "Miss Patrick", neita: "Mr Neita", clarke: "Mrs Clarke", maud: "Miss Maud", shanice: "Shanice" };
const L = (who, text) => ({ who, text });
export const TALK = {
  10: { dixon: [L("Mr Dixon", "Morning, Mr Reid. Welcome to the Ministry of Finance."), L("You", "Thank you, sir. What do I do first?"), L("Mr Dixon", "It is Budget week. Every figure must be right."), L("Mr Dixon", "On Wednesday the Minister reads the Budget in the House."), L("Mr Dixon", "It says how the country will spend its money."), L("Mr Dixon", "Add up this column for me. On the machine.")] },
  12: { gayle: [L("Miss Gayle", "So you are the new clerk. I am Miss Gayle."), L("You", "Are you typing the Budget speech?"), L("Miss Gayle", "The last page. Three copies, with carbon paper."), L("Miss Gayle", "Watch. Mind your fingers by the carriage.")] },
  15: { sangster: [L("Mr Sangster", "Thank you, Mr Reid. You are new here?"), L("You", "Yes, sir. This is my first week."), L("Mr Sangster", "Then you came in the busiest week of the year."), L("Mr Sangster", "Every penny in here belongs to the people."), L("Mr Sangster", "So we check each figure twice. Then once more."), L("Mr Sangster", "Farming comes first this year. So many live by the land.")] },
  16: { dixon: [L("You", "He is very quiet, Mr Dixon."), L("Mr Dixon", "Quiet, but sharp. He has done this a long time."), L("Mr Dixon", "He won a seat on a parish board at 21."), L("Mr Dixon", "In Black River, St Elizabeth, in 1933. The youngest ever.")] },
  20: { dixon: [L("Mr Dixon", "Budget Day. Gordon House is full."), L("Mr Dixon", "This is the House of Representatives. Our Parliament."), L("Mr Dixon", "It is named for George William Gordon."), L("Mr Dixon", "Watch now. The Marshal brings in the mace.")] },
  24: { sangster: [L("Mr Sangster", "Well, Mr Reid. Not a short speech, was it?"), L("You", "Everyone listened, sir. Even the other side."), L("Mr Sangster", "Their job is to ask hard questions. That is good."), L("Mr Sangster", "Now comes the debate. Then the real work.")] },
  /* 2. Two Captains, 1965 (JIS booklet: Bustamante stricken again in January 1965; Sangster takes the Prime Minister's office, External Affairs and
     Defence as well as Finance). Miss Lilla Patrick was his secretary for 25 years (Gleaner, 18 April 1967). Neita's image of the pilot: his book's
     foreword (Minna Press sample), put in his own imagined words. */
  32: { patrick: [L("Miss Patrick", "You must be Mr Reid, from Finance."), L("You", "Yes, miss. Mr Dixon sent me up."), L("Miss Patrick", "Good. Mr Sangster asked for a clerk he can trust."), L("Miss Patrick", "Sir Alexander is very ill again."), L("Miss Patrick", "So Mr Sangster does the Prime Minister's work now."), L("Miss Patrick", "And Finance. And Defence. And External Affairs."), L("You", "Four jobs, for one man?"), L("Miss Patrick", "Four jobs. Take these files in to him, please.")] },
  34: { sangster: [L("Mr Sangster", "Thank you, Mr Reid. Put them by the lamp."), L("You", "Sir, how do you do four jobs?"), L("Mr Sangster", "One paper at a time. Carefully."), L("Mr Sangster", "Sir Alexander is still our leader. I do the work."), L("Mr Sangster", "Every morning, I ask after his health."), L("Mr Sangster", "This year the Commonwealth meets here, in Kingston."), L("Mr Sangster", "I am to chair it. Have a look at the papers.")] },
  36: { neita: [L("Mr Neita", "Hartley Neita. I tell the newspapers what he does."), L("You", "What is he like to work for, sir?"), L("Mr Neita", "Polite. Patient. He never complains."), L("Mr Neita", "He is like the pilot of a plane."), L("Mr Neita", "But the plane is not his. It could be taken any day."), L("Mr Neita", "Still, he flies it well.")] },
  /* 3. The Quiet Builder, 1966. He led Jamaica's team at the World Bank and IMF meetings, 1963 to 1966 (JIS booklet). The school is a general
     picture: no source names one he opened. The deputy leader vote, 26 November 1966, 808 to 303 (Observer 2013, from Neita's book). */
  42: { dixon: [L("Mr Dixon", "Mr Reid! Good to see you out of the office."), L("You", "What are we doing here, Mr Dixon?"), L("Mr Dixon", "Counting. The Ministry must report on the new schools."), L("Mr Dixon", "Some of the money is a loan from the World Bank."), L("Mr Dixon", "Mr Sangster speaks for Jamaica at the Bank."), L("You", "In Washington?"), L("Mr Dixon", "Every year since 1963. Quietly, as always.")] },
  43: { clarke: [L("Mrs Clarke", "Welcome. Everything here is new, even the chalk."), L("Mrs Clarke", "Before, many of these children had no school this close."), L("Mrs Clarke", "Now they have desks, books and a science room."), L("You", "How many children will come?"), L("Mrs Clarke", "Hundreds. Come and see a classroom.")] },
  47: { neita: [L("Mr Neita", "808 votes. A clear win."), L("You", "Is he happy, sir?"), L("Mr Neita", "He smiled once. Then he asked for the Budget papers."), L("Mr Neita", "An election is coming in February."), L("Mr Neita", "For the first time, Sir Alexander will not lead the campaign.")] },
  /* 4. Day 0, 21 and 22 February 1967. Election night: his own words, from the filmed interview after the result (docs/games/sangster.md, "His own
     voice"), cut short for ages 6+ and marked on his page. The evening at Vale Royal: Neita's passage, quoted in the foreword (Minna Press sample). */
  52: { sangster: [L("You", "Congratulations, sir."), L("Mr Sangster", "I can only say thanks to all the people of Jamaica."), L("Mr Sangster", "Not only the voters. Many who are not voters helped."), L("Mr Sangster", "I said we would get 33 seats."), L("Mr Sangster", "I congratulate all the candidates who won, on both sides."), L("Mr Sangster", "And to the losers: better luck next time."), L("Mr Sangster", "We will follow the path made by Sir Alexander."), L("Mr Sangster", "If things must change, we will change them smoothly.")] },
  54: { maud: [L("Miss Maud", "Evening, Mr Reid. You brought more papers?"), L("You", "For tomorrow, Miss Maud. From Mr Neita."), L("Miss Maud", "Mr Sangster will be home soon. Dinner is ready."), L("Miss Maud", "I had no time for the radio today. Too much cooking."), L("Miss Maud", "Why are you smiling so, Mr Reid?"), L("You", "I think Mr Neita should tell you.")] },
  57: { neita: [L("Mr Neita", "No wife. No parents. No brother or sister."), L("Mr Neita", "He had no family in the house to share it."), L("Mr Neita", "So we share it with him. All of us."), L("You", "Will he move to Jamaica House?"), L("Mr Neita", "In time. Tonight, he only needs his sleep.")] },
  /* 5. Taken Ill, 18 to 20 March 1967 (Gleaner clippings at the NLJ: ill at Newcastle on Saturday 18 March, brought to Vale Royal, flown to
     Montreal on the night of Monday 20 March on a plane the United States Government provided, with doctors and a nurse). */
  61: { maud: [L("Miss Maud", "He came home so tired, Mr Reid."), L("Miss Maud", "He would not stop working. Not even on a Saturday."), L("You", "How is he now?"), L("Miss Maud", "Quiet. The doctors are with him."), L("Miss Maud", "I pray for him every hour.")] },
  63: { neita: [L("Mr Neita", "The doctors want him in Montreal, in Canada."), L("Mr Neita", "There is a hospital there for illness of the brain."), L("Mr Neita", "The United States is sending a plane tonight."), L("Mr Neita", "Doctors and a nurse will fly with him."), L("You", "Will he come back, sir?"), L("Mr Neita", "We must hope, Mr Reid. And pray.")] },
  /* 6. The Vote, 5 to 11 April 1967 (Observer 2013, Lance Neita, from Hartley Neita's book: Bustamante's letter for Shearer, and the two counts).
     How the count reached the people waiting is staged: a slip of paper, said so on the vote page. */
  70: { dixon: [L("Mr Dixon", "Mr Reid. The members are choosing a leader."), L("You", "While Mr Sangster is still alive?"), L("Mr Dixon", "He is very ill. He cannot work."), L("Mr Dixon", "Someone must lead the government for now."), L("Mr Dixon", "Sir Alexander wrote a letter. He wants Hugh Shearer."), L("Mr Dixon", "Wait. They will send out the count.")] },
  75: { patrick: [L("Miss Patrick", "Twenty-five years I worked for him, Mr Reid."), L("Miss Patrick", "Never once did he shout at anybody."), L("Miss Patrick", "He said thank you for every letter."), L("You", "I am so sorry, Miss Patrick."), L("Miss Patrick", "Thank you. He would want the work to go on."), L("Miss Patrick", "So we go on.")] },
  /* 7. The Long Goodbye, 17 April 1967 (Gleaner, April 1967; Observer 2018: the queues down King Street to Barry Street), then today */
  81: { gayle: [L("Miss Gayle", "Mr Reid! Such a crowd. I never saw the like."), L("You", "Miss Gayle! You came from the office?"), L("Miss Gayle", "I typed his speeches for years. Of course I came."), L("Miss Gayle", "The line went down King Street, past Barry Street."), L("Miss Gayle", "People waited for hours, just to pass by him.")] },
  86: { shanice: [L("Shanice", "Grandpa, my teacher asked about the hundred-dollar note."), L("Shanice", "Whose face is on it?"), L("You", "Let me see. Ah. I knew this man."), L("Shanice", "You knew him? For real?"), L("You", "I carried his papers when I was young.")] },
  88: { shanice: [L("Shanice", "So why do I never hear about him?"), L("You", "He was Prime Minister for only 48 days."), L("Shanice", "That is not even two months!"), L("You", "But he worked for Jamaica for over thirty years."), L("You", "Quiet work. The kind people forget."), L("Shanice", "I won't forget. I'll tell my whole class.")] },
};
/* "talk again" lines: each fits every chapter its speaker is in (Mr Dixon from the office to the vote, Miss Gayle from the typewriter to the funeral) */
export const FLAVOUR = {
  dixon: ["Mind the figures, Mr Reid.", "Patience, Mr Reid."],
  gayle: ["Good to see you, Mr Reid.", "Mind how you go."],
  sangster: ["Thank you, Mr Reid.", "Every penny, Mr Reid."],
  patrick: ["Mind the files, Mr Reid.", "Every letter gets an answer."],
  neita: ["The newspapers always want more.", "Steady, Mr Reid."],
  clarke: ["The children are so proud.", "Mind the wet paint."],
  maud: ["Take some tea, Mr Reid.", "Lord, keep him safe."],
  shanice: ["Tell me more, Grandpa!", "I'm writing it all down."],
};
export const SOURCES = {
  jis: { name: "Jamaica Information Service, Sir Donald Burns Sangster 1911 to 1967 (Facts on Jamaica), National Library of Jamaica copy", url: "https://nlj.gov.jm/wp-content/uploads/2017/05/bn_sangster_db_035.pdf" },
  nlj: { name: "National Library of Jamaica, Rt Hon Sir Donald Sangster (1911 to 1967)", url: "https://nlj.gov.jm/project/rt-hon-sir-donald-sangster-1911-1967/" },
  neita2016: { name: "Jamaica Observer, Lance Neita, Sir Donald Sangster: from local government to Prime Minister (25 November 2016)", url: "https://jamaicaobserver.com/columns/sir-donald-sangster-from-local-government-to-prime-minister" },
  minna: { name: "Hartley Neita, Jamaica's Forgotten Prime Minister: Donald Sangster (Minna Press, 2012): sample pages", url: "https://www.minnapress.com/uploads/5/6/2/3/5623819/preview.pdf" },
  jnhtGordon: { name: "Jamaica National Heritage Trust, Gordon House", url: "https://jnht.com/site_gordon_house.php" },
  jisMace: { name: "Jamaica Information Service, the mace of the House", url: "https://jis.gov.jm/?p=150584" },
  numeria: { name: "The Gleaner, accounting in the 1950s: the mechanical calculator (1 June 2025)", url: "http://past.jamaica-gleaner.com/article/art-leisure/20250601/accounting-1950s-mechanical-calculator" },
  burke2013: { name: "Jamaica Observer, Michael Burke, The forgotten Prime Minister died 46 years ago (10 April 2013)", url: "https://jamaicaobserver.com/2013/04/10/the-forgotten-prime-minister-died-46-years-ago" },
  neita2013: { name: "Jamaica Observer, Lance Neita, A lesson in succession planning (14 November 2013)", url: "https://www.jamaicaobserver.com/2013/11/14/a-lesson-in-succession-planning/" },
  gleaner2007: { name: "The Gleaner, Sir Donald Sangster (3 September 2007)", url: "https://old.jamaica-gleaner.com/gleaner/20070903/flair/flair3.html" },
  encyc: { name: "Encyclopedia.com, Obika Gray, Sangster, Donald", url: "https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/sangster-donald" },
  cnw: { name: "Caribbean National Weekly, Sir Donald Sangster, the quiet gentleman (7 July 2022)", url: "https://www.caribbeannationalweekly.com/posts/sir-donald-sangster-the-quiet-gentleman-was-jamaicas-shortest-serving-prime-minister" },
  interview: { name: "Sir Donald Sangster's victory interview, February 1967 (film, as posted on YouTube by Reason Wid Mi Jamaica Show)", url: "https://www.youtube.com/watch?v=NKiPSsdeq5g" },
};
export const JOURNAL = [
  { id: "you", title: "Everton Reid", simple: ["You are Everton Reid, a young clerk at the Ministry of Finance.", "Mr Dixon, Miss Gayle and the other clerks work with you.", "You are fictional, and so are Mr Dixon, Miss Gayle, Mrs Clarke, Miss Maud, Joyce and Shanice."], deeper: ["Donald Sangster, Hartley Neita and Miss Lilla Patrick were real. So were the places and the dates. Each page says what is known and what is imagined.", "Where the Ministry's offices were in 1963 was not found, so the office in this game is a general picture of a Kingston government office of the time.", "In this game you follow Mr Sangster from 1963 to 1967. A real clerk would not have been at every one of these moments."], source: "jis" },
  { id: "sangster", title: "Donald Sangster", simple: ["Donald Sangster was born in St Elizabeth on 26 October 1911.", "He trained as a lawyer, and he wore glasses all the time.", "In 1963 he was Minister of Finance. People said he was quiet and polite."], deeper: ["The words Mr Sangster says in this game are imagined everyday words. They are not quotes.", "His voice in this game is a recreated voice, made from a real recording of him in 1967.", "He was Minister of Finance from 1953 to 1955, and again from 1962.", "He never married. The Gleaner called him a bachelor when he died in 1967."], source: "jis" },
  { id: "budget", title: "The Budget", simple: ["Each year the Minister of Finance reads the Budget in Parliament.", "It says what the government will spend, and how it will get the money.", "Then the Members of the House debate it."], deeper: ["His first Budget, in 1962, was a short one: a stocktaking, while the new government looked at the books.", "On 10 April 1963 he read a bigger one, of more than 55 million pounds. One newspaper called it the biggest Budget yet.", "A later writer said his first Budget after Independence put farming and the countryside first, helped new factories, and wanted more made at home and less brought in."], source: "minna" },
  { id: "money", title: "Pounds, shillings and pence", simple: ["In 1963 Jamaica's money was pounds, shillings and pence.", "Twelve pence made a shilling. Twenty shillings made a pound.", "A sum was written like this: £3 7s 6d."], deeper: ["Jamaica changed to dollars and cents on 8 September 1969, two years after Sangster died.", "The adding machine in this game is drawn after the hand-cranked calculators that were common in Jamaican offices in the 1960s."], source: "numeria" },
  { id: "typing", title: "Three copies at once", simple: ["Miss Gayle types on a machine with keys and a sliding carriage.", "Sheets of carbon paper between the pages make copies as she types.", "A bell rings near the end of each line."], deeper: ["The typewriter in this game is a general picture of a 1960s office machine, not one known make."], source: "jis" },
  { id: "blackriver", title: "Black River, 1933", simple: ["On 22 June 1933 Donald Sangster won a seat on the St Elizabeth parish board.", "He was 21, the youngest member it had ever had.", "Politics ran in his family. An uncle sat in the island's law-making council."], deeper: ["At 16, still at school at Munro College, he helped his uncle campaign.", "The film is a general picture of the town. No photograph of that day was found."], source: "neita2016" },
  { id: "gordon", title: "Gordon House", simple: ["Gordon House on Duke Street is the home of Jamaica's Parliament.", "It opened on 26 October 1960.", "It is named for George William Gordon, a National Hero."], deeper: ["Gordon was hanged in 1865, after the Morant Bay rebellion. He was named a National Hero in 1969.", "The chamber in this game follows photographs of the 1960s: desks with light fronts and wood tops, chairs with steel arms, and a Table in the middle."], source: "jnhtGordon" },
  { id: "mace", title: "The mace", simple: ["The mace is a silver staff, about as tall as a man.", "The Marshal carries it in, ahead of the Speaker.", "While it lies on the Table, the House is sitting and can do its work."], deeper: ["It is 5 feet 6 inches long. The House of Assembly ordered it in 1786, and it reached Jamaica in 1787.", "When the House sits as a committee, the mace goes under the Table.", "What the Marshal wore in the 1960s was not found, so his dark suit in this game is a stand-in."], source: "jisMace" },
  { id: "captain", title: "Two captains", simple: ["Sir Alexander Bustamante was Jamaica's first Prime Minister.", "From 1964 he was often very ill. In January 1965 he fell ill again.", "Donald Sangster then did the Prime Minister's work, as well as Finance."], deeper: ["He also took on External Affairs and Defence. Bustamante stayed Prime Minister until 1967.", "Bustamante lived at Jamaica House from 1964. The office in this game is a general picture: no photograph of the room was found.", "Hartley Neita wrote that Sangster was like the captain of a plane whose controls might be taken from him at any moment, and that he never complained."], source: "jis" },
  { id: "patrick", title: "Miss Lilla Patrick", simple: ["Miss Lilla Patrick was Mr Sangster's secretary.", "She worked for him for twenty-five years.", "At his funeral she walked with his family."], deeper: ["Miss Patrick was a real person. The words she says in this game are imagined.", "Her face in this game is a stand-in: no photograph of her was found."], source: "nlj" },
  { id: "neita", title: "Hartley Neita", simple: ["Hartley Neita was Mr Sangster's press secretary.", "He told the newspapers and the radio what the Prime Minister was doing.", "Later he wrote a book about him: Jamaica's Forgotten Prime Minister."], deeper: ["Mr Neita was a real person. The words he says in this game are imagined. His face is a stand-in.", "He worked as press officer for more than one head of government. Sources do not agree on the year he began with Sangster.", "He died in 2008. His daughter Michelle finished the book, and it was printed in 2012."], source: "minna" },
  { id: "commonwealth", title: "Mr Commonwealth", simple: ["The Commonwealth is a family of countries that were once ruled by Britain.", "In 1965 its ministers met in Kingston to talk about money and trade.", "Donald Sangster chaired the meeting."], deeper: ["He also stood in for the Prime Minister at Commonwealth meetings in London in 1965 and 1966, and in Lagos, Nigeria, in 1966.", "One writer says people called him Mr Commonwealth."], source: "encyc" },
  { id: "schools", title: "New schools", simple: ["In the 1960s Jamaica built many new schools.", "Some of the money was a loan from the World Bank.", "Mr Sangster spoke for Jamaica at the World Bank every year from 1963 to 1966."], deeper: ["He was a Governor of the World Bank from 1963 until he died.", "Loans in 1966 helped pay for secondary schools and the training of teachers. No source read says how many schools, or that he alone won the money.", "The school in this game, and Mrs Clarke, are a general picture, not one real school."], source: "jis" },
  { id: "deputy", title: "The deputy leader", simple: ["On 26 November 1966 the Jamaica Labour Party chose a first deputy leader.", "Donald Sangster won: 808 votes to 303.", "Robert Lightbourne came second."], deeper: ["The deputy leader would be next in line if the party's leader could not go on.", "The 1967 election was the first the party fought without Bustamante leading it.", "The hall in this game is a general picture: where the conference met is not shown in any source read."], source: "neita2013" },
  { id: "election", title: "Election night, 1967", simple: ["On 21 February 1967 Jamaica voted.", "The Jamaica Labour Party won 33 seats. The People's National Party won 20.", "The next day, Donald Sangster became Prime Minister."], deeper: ["The words Mr Sangster says on election night in this game are his own, from a filmed interview after the result. They are cut short.", "He said: \"I foreshadowed it because I said we would get 33 seats.\"", "He also said: \"If there have to be changes, we will do them rationally and smoothly.\""], source: "interview" },
  { id: "valeroyal", title: "Vale Royal", simple: ["Vale Royal is an old house in Kingston, first built in 1694.", "From 1962 it was the home of the Minister of Finance.", "On the night he became Prime Minister, Mr Sangster came home here."], deeper: ["Hartley Neita wrote about that evening. Mr Sangster greeted the staff, who did not yet know. He worked for half an hour, said \"See you tomorrow\", and went upstairs, reading his papers of office.", "Neita wrote that he had no wife, no parents and no brother or sister to share it. The staff clapped when they heard.", "Miss Maud and Joyce are fictional. The rooms are a general picture."], source: "minna" },
  { id: "illness", title: "Taken ill", simple: ["On Saturday 18 March 1967 Mr Sangster was taken ill at Newcastle, in the hills.", "He was working on the next Budget.", "On Monday 20 March he was flown to a hospital in Montreal, Canada."], deeper: ["The United States Government sent the plane. Doctors, a nurse and his aide flew with him.", "Doctors found bleeding inside his head. The medical word is a subarachnoid haemorrhage.", "There were rumours about his illness. The medical reports answer them."], source: "burke2013" },
  { id: "neuro", title: "The Neuro, Montreal", simple: ["The Montreal Neurological Institute is a hospital for the brain and nerves.", "It opened in 1934.", "In March 1967 deep snow lay on the ground in Montreal."], deeper: ["The nurses wore white dresses and white caps.", "From 1 April Mr Sangster lay in a deep sleep called a coma.", "The room in this game is a general picture. No photograph of his room was found."], source: "nlj" },
  { id: "vote", title: "The vote", simple: ["On 5 April 1967 Mr Sangster was in a coma in Canada.", "The party's members of the House chose who would lead for now.", "Hugh Shearer won, by one vote, then two."], deeper: ["First count: Donald Tavares 12, Hugh Shearer 10, Robert Lightbourne 8, and one spoilt.", "Second count: Shearer 16, Tavares 15. A vote taken at a sick member's bedside made it 17.", "Bustamante had sent a letter asking for Shearer. In this game the count comes out on a slip of paper: that part is staged."], source: "neita2013" },
  { id: "knight", title: "Sir Donald", simple: ["On 7 April 1967 the Queen made Donald Sangster a knight.", "He was still in his hospital bed in Montreal.", "From then on he was Sir Donald Sangster."], deeper: ["His honour was Knight Commander of the Royal Victorian Order."], source: "jis" },
  { id: "fortyeight", title: "Forty-eight days", simple: ["Sir Donald Sangster died in Montreal on 11 April 1967, at a quarter to one.", "He was fifty-five.", "He was Prime Minister for 48 days, the shortest time of any Jamaican Prime Minister."], deeper: ["He is the only Jamaican Prime Minister to die in office.", "About four hours after he died, Hugh Shearer was sworn in as Prime Minister in Kingston."], source: "jis" },
  { id: "funeral", title: "The state funeral", simple: ["His coffin was flown home to Montego Bay.", "Thousands of people filed past it in churches on the way to Kingston.", "The state funeral was on Monday 17 April 1967."], deeper: ["The gun carriage went along East Queen Street and Duke Street, past Gordon House.", "He was buried in the George VI Memorial Park, now National Heroes Park. Guns fired a salute and a bugle played the Last Post.", "The bearers were soldiers of the Jamaica Regiment, in scarlet tunics. The church and street in this game are a general picture."], source: "nlj" },
  { id: "note100", title: "The $100 note", simple: ["Sir Donald Sangster's face has been on Jamaica's $100 note since 1986.", "The airport at Montego Bay is named for him: Sangster International.", "Jamaica changed to dollars in 1969, two years after he died."], deeper: ["A book about him by Hartley Neita is called Jamaica's Forgotten Prime Minister.", "The note in this game is a plain stand-in, not a copy of the real one.", "Shanice, and Everton as a grandfather, are fictional."], source: "cnw" },
];
export const CARDS = {
  ministry: { title: "Budget week", lines: ["The Ministry of Finance, Kingston, April 1963.", "The Budget must be ready by Wednesday."], scary: false },
  blackriver: { title: "Black River, 1933", lines: ["A young man of 21 wins a seat on the parish board.", "His name is Donald Sangster."], scary: false },
  budget: { title: "Budget Day", lines: ["In Gordon House, Mr Sangster reads the Budget.", "Farming first, help for factories, more made at home."], scary: false },
  captain: { title: "Two captains", lines: ["Jamaica House, 1965.", "The Prime Minister is ill. Mr Sangster does his work."], scary: false },
  school: { title: "A new school", lines: ["Jamaica, 1966. New schools are opening.", "Mr Dixon has come to count the new desks."], scary: false },
  deputy: { title: "The deputy leader", lines: ["26 November 1966. The party chooses a deputy leader.", "Donald Sangster against Robert Lightbourne."], scary: false },
  election: { title: "Election night", lines: ["21 February 1967. The results come in.", "Who will lead Jamaica now?"], scary: false },
  oath: { title: "Day 0: Prime Minister", lines: ["Wednesday 22 February 1967, at King's House.", "Donald Sangster takes the oath as Prime Minister.", "The Governor-General, Sir Clifford Campbell, gives him his papers."] },
  home: { title: "Coming home", lines: ["That evening, at Vale Royal.", "The staff do not know the news yet."], scary: false },
  newcastle: { title: "Day 24: Newcastle", lines: ["Saturday 18 March 1967, in the hills at Newcastle.", "Mr Sangster is taken ill while working on the Budget.", "A doctor sees him. He is brought home to Vale Royal."] },
  neuro: { title: "Montreal", lines: ["A plane carries him to a hospital in Canada.", "A quiet room, in the snow."], scary: false },
  knight: { title: "Day 44: Sir Donald", lines: ["Friday 7 April 1967.", "In his hospital bed, the Queen makes him a knight.", "From now on, he is Sir Donald Sangster."] },
  news: { title: "Day 48", lines: ["Tuesday 11 April 1967.", "News comes from Montreal."], scary: true },
  homecoming: { title: "Coming home", lines: ["His coffin is flown home to Montego Bay.", "People line the roads all the way to Kingston.", "Thousands file past it in the churches."] },
  funeral: { title: "The state funeral", lines: ["Monday 17 April 1967.", "The gun carriage carries him through Kingston."], scary: false },
  today: { title: "Today", lines: ["Many years later, in Kingston.", "Everton is a grandfather now."] },
  end: { title: "Sir Donald Sangster: 48 Days", lines: ["Donald Sangster served Jamaica from 1933 to 1967.", "He was Prime Minister for 48 days."] },
};
export const FILMS = {
  /* a general picture of a Kingston government office in 1963 (docs/games/sangster.md, "Ministry of Finance"): its real address is not known */
  ministry: {
    place: "ministry", next: 10, journal: "you", title: "Budget week",
    read: ["Kingston, April 1963. Jamaica had been independent since 6 August 1962.", "At the Ministry of Finance, the clerks were getting the Budget ready."],
    captions: [[0.5, "Kingston, April 1963.", "ministry-0_5"], [5.5, "Jamaica has been independent for eight months.", "ministry-5_5"], [11, "At the Ministry of Finance, it is Budget week.", "ministry-11"], [16.5, "Today is your first week, Everton.", "ministry-16_5"]],
    shots: [{ t: 0, p: [4.9, 2.5, 3.8], look: [0, 1.4, -3.5] }, { t: 6, p: [2.6, 1.7, 1.6], look: [-1.0, 1.0, -2.0] }, { t: 12, p: [-1.6, 1.6, 0.4], look: [-3.45, 1.0, -2.8] }, { t: 18, p: [1.4, 1.8, 3.4], look: [-1.6, 1.4, -2.2] }],
    fov: [[0, 48], [6, 42], [12, 40], [18, 46]],
    acts: [],
    sounds: [[0.3, "begin"], [3, "type"], [9, "phone"], [14, "type"]],
    duration: 21,
  },
  /* 22 June 1933, Black River: a general picture of the town (no photograph of the day found). He is seen from behind and far off. */
  blackriver: {
    place: "blackriver", next: 20, journal: "blackriver", title: "Black River, 1933",
    read: ["On 22 June 1933, in St Elizabeth, Donald Sangster was elected to the parish board.", "He was 21, the youngest member it had ever had."],
    captions: [[0.5, "Black River, St Elizabeth, June 1933.", "blackriver-0_5"], [6, "Today the parish chooses its board.", "blackriver-6"], [12, "A young man of 21 stands for a seat.", "blackriver-12"], [18, "He wins. Nobody so young has sat on the board before.", "blackriver-18"], [25, "His name is Donald Sangster.", "blackriver-25"]],
    /* slow creeps joined by clean cuts (engine/shotpath.js): a glide from one side of the street to the other went through the crowd */
    shots: [{ t: 0, p: [14, 7, 18], look: [0, 2.5, -5] }, { t: 6.9, p: [11, 5, 14], look: [0, 2, -4] },
      { t: 7, p: [7.5, 2.9, 9.5], look: [0, 1.4, -2.5], cut: true }, { t: 12.9, p: [6.6, 2.6, 8.0], look: [0, 1.4, -2.5] },
      { t: 13, p: [1.3, 2.3, -5.6], look: [-0.6, 1.3, 2.5], cut: true }, { t: 18.9, p: [1.5, 2.2, -4.9], look: [-0.6, 1.3, 2.5] },
      { t: 19, p: [-4.5, 1.8, 4.5], look: [0, 1.5, -1.5], cut: true }, { t: 25.9, p: [-4.0, 1.75, 3.9], look: [0, 1.5, -1.5] },
      { t: 26, p: [0, 4, 14], look: [0, 3.2, -6], cut: true }, { t: 30, p: [0, 4.8, 16], look: [0, 3.2, -6] }],
    fov: [[0, 46], [7, 40], [13, 38], [19, 36], [26, 44]],
    acts: [],   /* the crowd claps and cheers at 18 s: the place stages it (places.js Q.films.blackriver) */
    sounds: [[0.3, "begin"], [4, "gull"], [8, "hens"], [15, "wave"], [18, "cheer"], [22, "gull"]],
    duration: 30,
  },
  /* Gordon House, Wednesday 10 April 1963 (Gleaner "This Day in Our Past", 10 April: VERIFY in the 1963 paper). The aims: Olive Senior's foreword (Minna Press sample). */
  budget: {
    place: "gordon", next: 24, journal: "budget", title: "Budget Day",
    read: ["On 10 April 1963 Donald Sangster read the Budget in Gordon House.", "Its aims, a later writer said: farming and the countryside first, help for new factories, and more made at home."],
    captions: [[0.5, "Gordon House, Wednesday 10 April 1963.", "budget-0_5"], [6, "The Speaker calls the Minister of Finance.", "budget-6"], [12, "Mr Sangster stands to read the Budget.", "budget-12"], [18, "Farming and the countryside come first.", "budget-18"], [24, "Help for new factories. More made at home.", "budget-24"], [30, "Both sides listen. Then they will debate it.", "budget-30"]],
    shots: [{ t: 0, p: [0, 4.6, 6.6], look: [0, 1.4, -4] }, { t: 6, p: [0, 2.2, 2.6], look: [0, 1.8, -6.6] }, { t: 12, p: [1.6, 1.5, 0.4], look: [-2.97, 1.45, -1.27] }, { t: 18, p: [-1.0, 1.5, -0.7], look: [-2.97, 1.5, -1.3] }, { t: 24, p: [1.7, 2.4, 2.4], look: [-3.6, 1.1, -1.6] }, { t: 30, p: [-3.4, 3.8, 5.2], look: [2.4, 1.0, -2.6] }],
    fov: [[0, 50], [6, 40], [12, 36], [18, 30], [24, 44], [30, 48]],
    acts: [[11, "sangster", "Speech"], [30, "sangster", "IdleM"]],
    sounds: [[0.3, "begin"], [6, "gavel"], [31, "hear"]],
    duration: 36,
  },
  /* Jamaica House, 1965 (JIS booklet: Bustamante stricken again in January 1965). The office is a general picture. */
  captain: {
    place: "office", next: 32, journal: "captain", title: "Two captains",
    read: ["In January 1965 Sir Alexander Bustamante fell ill again. He stayed Prime Minister, but could not work.", "Donald Sangster took on the Prime Minister's work, as well as Finance."],
    captions: [[0.5, "Jamaica House, Kingston, 1965.", "captain-0_5"], [6, "In January, Sir Alexander Bustamante falls ill again.", "captain-6"], [12, "He stays Prime Minister. But he is too ill to work.", "captain-12"], [18, "Donald Sangster takes on his work, as well as the money.", "captain-18"], [24, "You are a clerk in his office now.", "captain-24"]],
    shots: [{ t: 0, p: [3.8, 2.4, 3.6], look: [-0.5, 1.2, -3] }, { t: 6, p: [1.6, 1.6, 0.2], look: [0, 1.1, -3.8] }, { t: 12, p: [-1.4, 1.4, -1.6], look: [0, 1.25, -4.0] }, { t: 18, p: [2.6, 1.8, -1.0], look: [-0.4, 1.1, -3.6] }, { t: 24, p: [0, 2.0, 3.2], look: [0, 1.3, -2] }],
    fov: [[0, 48], [6, 40], [12, 34], [18, 40], [24, 46]],
    acts: [[13, "sangster", "Write"]],
    sounds: [[0.3, "begin"], [3, "type"], [10, "phone"]],
    duration: 29,
  },
  /* a general picture of a new school of the mid 1960s (docs/games/sangster.md: no real school is named) */
  school: {
    place: "school", next: 42, journal: "schools", title: "A new school",
    read: ["In 1966 new schools were opening across Jamaica.", "Mr Dixon brought Everton to count the new desks for the Ministry."],
    captions: [[0.5, "Jamaica, 1966.", "school-0_5"], [5.5, "New schools are going up across the island.", "school-5_5"], [11, "Mr Dixon has brought you to count the new desks.", "school-11"]],
    shots: [{ t: 0, p: [10, 4, 12], look: [0, 2, -6] }, { t: 5.5, p: [3, 1.8, 5], look: [-3, 1.2, -1] }, { t: 11, p: [-1, 1.7, 5.5], look: [1.5, 1.3, 1.5] }],
    fov: [[0, 46], [5.5, 42], [11, 44]],
    acts: [],
    sounds: [[0.3, "begin"], [2, "children"], [9, "bell"], [12, "birds"]],
    duration: 16,
  },
  /* the deputy leader vote, 26 November 1966 (Observer 2013, Lance Neita, from Hartley Neita's book). The hall is a general picture. */
  deputy: {
    place: "hall", next: 47, journal: "deputy", title: "The deputy leader",
    read: ["On 26 November 1966 the Jamaica Labour Party chose its first deputy leader.", "Donald Sangster beat Robert Lightbourne, 808 votes to 303."],
    captions: [[0.5, "26 November 1966. The party conference.", "deputy-0_5"], [6, "The Jamaica Labour Party chooses its first deputy leader.", "deputy-6"], [12, "Donald Sangster, against Robert Lightbourne.", "deputy-12"], [18, "Sangster wins: 808 votes to 303.", "deputy-18"], [24, "Now he stands next in line to lead the party.", "deputy-24"]],
    shots: [{ t: 0, p: [0, 3.6, 6], look: [0, 1.6, -6] }, { t: 6, p: [-4, 2, -1], look: [0, 1.8, -7.4] }, { t: 12, p: [2.5, 1.8, -3.6], look: [0, 1.9, -7.4] }, { t: 18, p: [0, 2.2, -2.2], look: [0, 1.7, -7.4] }, { t: 24, p: [5, 3, 4], look: [-1, 1.4, -4] }],
    fov: [[0, 50], [6, 42], [12, 36], [18, 34], [24, 46]],
    acts: [[18, "sangster", "Greet"], [24, "sangster", "IdleM"]],
    sounds: [[0.3, "begin"], [2, "crowd"], [18, "cheer"]],
    duration: 30,
  },
  /* election night, Tuesday 21 February 1967: 33 seats to 20 (JIS booklet). Where he heard the result is not known: the hall is a general picture. */
  election: {
    place: "hall", next: 52, journal: "election", title: "Election night",
    read: ["On 21 February 1967 the Jamaica Labour Party won the election, 33 seats to 20.", "The next day Donald Sangster would be Prime Minister."],
    captions: [[0.5, "Tuesday 21 February 1967. Election night.", "election-0_5"], [6, "The results come in, seat by seat.", "election-6"], [12, "The Jamaica Labour Party wins 33 seats.", "election-12"], [18, "The People's National Party wins 20.", "election-18"], [24, "Tomorrow, Donald Sangster will be Prime Minister.", "election-24"]],
    shots: [{ t: 0, p: [0, 3.4, 6], look: [0, 2, -8] }, { t: 6, p: [-1.0, 2.0, -4.2], look: [-2.6, 2.0, -8.6] }, { t: 12, p: [-1.4, 1.9, -5.2], look: [-2.6, 2.1, -8.6] }, { t: 18, p: [1, 1.8, -3.5], look: [0, 1.7, -7.2] }, { t: 24, p: [4, 2.6, 3], look: [0, 1.5, -6] }],
    fov: [[0, 50], [6, 40], [12, 34], [18, 38], [24, 46]],
    acts: [[13, "sangster", "Greet"], [20, "sangster", "Nod"]],
    sounds: [[0.3, "begin"], [3, "crowd"], [12, "cheer"]],
    duration: 29,
  },
  /* the evening of 22 February 1967 at Vale Royal: Hartley Neita's passage, quoted in the foreword (Minna Press sample). The rooms are a general picture. */
  home: {
    place: "valeroyal", next: 57, journal: "valeroyal", title: "Coming home",
    read: ["That evening Mr Sangster came home to Vale Royal and greeted the staff, who did not yet know.", "He worked with his press secretary, said \"See you tomorrow\", and went upstairs reading his papers of office. Then the staff were told, and they clapped."],
    captions: [[0.5, "That evening, he comes home to Vale Royal.", "home-0_5"], [6, "He greets the staff in the kitchen.", "home-6"], [12, "They do not know yet that he is Prime Minister.", "home-12"], [18, "He works with his press secretary for half an hour.", "home-18"], [24, "\"See you tomorrow,\" he says.", "home-24"], [29, "He goes up the stairs, reading his papers of office.", "home-29"], [35, "Mr Neita tells the staff. They clap and cheer.", "home-35"]],
    shots: [{ t: 0, p: [3.2, 1.8, 2.6], look: [0, 1.4, 4.4] }, { t: 6, p: [1.6, 1.7, -0.6], look: [3.2, 1.3, 2.4] }, { t: 12, p: [0.6, 1.7, 0.4], look: [3.6, 1.3, 2.8] }, { t: 18, p: [1.6, 1.7, -2.6], look: [0.6, 1.3, -0.6] }, { t: 24, p: [-1.0, 1.7, 3.4], look: [-4.2, 1.5, 1.6] }, { t: 29, p: [-1.0, 1.7, 3.6], look: [-5.0, 2.1, -0.8] }, { t: 35, p: [-2.3, 1.75, -2.0], look: [2.2, 1.3, 1.8] }],   /* over Mr Neita's shoulder as he tells the staff */
    fov: [[0, 46], [6, 40], [12, 40], [18, 40], [24, 40], [29, 52], [35, 42]],
    acts: [],   /* the place stages him: in at the door, the greeting, the stairs (places.js Q.films.home) */
    sounds: [[0.3, "begin"], [1.5, "door"], [36, "cheer"]],
    duration: 41,
  },
  /* the Montreal Neurological Institute, March 1967 (NLJ clippings; the Neuro's 1966 to 1967 report for the nurses' dress; Environment Canada for
     the snow). Seen from the doorway only, still and quiet (owner, 8 December 2026). The room is a general picture. */
  neuro: {
    place: "ward", next: 70, journal: "neuro", title: "Montreal",
    read: ["On the night of Monday 20 March a plane carried Mr Sangster to Montreal, in Canada.", "At the Montreal Neurological Institute, doctors and nurses cared for him. It was winter, and the snow lay deep."],
    captions: [[0.5, "Monday 20 March. A plane leaves Kingston at night.", "neuro-0_5"], [6, "In Montreal it is winter. The snow lies deep.", "neuro-6"], [12, "He is cared for at the Montreal Neurological Institute.", "neuro-12"], [18, "The doctors say there is bleeding in his brain.", "neuro-18"], [24, "A nurse keeps watch. The room is very quiet.", "neuro-24"]],
    shots: [{ t: 0, p: [0, 1.65, 3.7], look: [0, 1.1, -3] }, { t: 6, p: [0.2, 1.75, -0.4], look: [2.1, 1.05, -5.0] }, { t: 12, p: [0.4, 1.65, 3.6], look: [-0.2, 0.9, -2.6] }, { t: 18, p: [-1.6, 1.55, 2.8], look: [0.2, 0.9, -2.6] }, { t: 24, p: [0, 1.65, 3.8], look: [0, 1.0, -2.4] }],
    fov: [[0, 46], [6, 40], [12, 38], [18, 38], [24, 46]],
    acts: [],
    sounds: [[0.3, "begin"], [5, "wind"]],
    duration: 30,
  },
  /* Tuesday 11 April 1967, 12.45 pm (JIS booklet); Shearer sworn in about four hours later (Observer 2013) */
  news: {
    place: "office", next: 75, journal: "fortyeight", title: "Day 48",
    read: ["On Tuesday 11 April 1967, at a quarter to one, Sir Donald Sangster died in Montreal. He was 55.", "He had been Prime Minister for 48 days. About four hours later, Hugh Shearer was sworn in."],
    captions: [[0.5, "Tuesday 11 April 1967. Day 48.", "news-0_5"], [6, "At a quarter to one, in Montreal, Sir Donald dies.", "news-6"], [12, "He was 55 years old.", "news-12"], [18, "He was Prime Minister for just 48 days.", "news-18"], [24, "About four hours later, Hugh Shearer is sworn in.", "news-24"], [30, "The country begins to mourn.", "news-30"]],
    shots: [{ t: 0, p: [3.6, 2.2, 3.4], look: [-3, 1.1, 0.8] }, { t: 6, p: [-1.4, 1.5, 3.0], look: [-4, 1.0, 1.0] }, { t: 12, p: [-2.2, 1.3, 0.4], look: [-4.2, 1.1, 1.4] }, { t: 18, p: [0, 1.6, 0.6], look: [0, 1.0, -4] }, { t: 24, p: [2.6, 1.7, -0.4], look: [-0.6, 1.1, -4.2] }, { t: 30, p: [0, 2.4, 3.6], look: [0, 1.2, -3] }],
    fov: [[0, 48], [6, 40], [12, 36], [18, 36], [24, 40], [30, 46]],
    acts: [],
    sounds: [[0.3, "begin"], [2, "static"]],
    duration: 35,
  },
  /* the state funeral, Monday 17 April 1967 (Gleaner, 18 April 1967). The church and the street are a general picture; the coffin is covered and
     seen at a distance (owner, 8 December 2026). */
  funeral: {
    place: "church", next: 85, journal: "funeral", title: "The state funeral",
    read: ["On Monday 17 April 1967 a gun carriage carried Sir Donald's coffin through Kingston, past Gordon House.", "He was buried in the George VI Memorial Park, now National Heroes Park. Guns fired a salute, and a bugle played the Last Post."],
    captions: [[0.5, "Monday 17 April 1967. The state funeral.", "funeral-0_5"], [6, "The procession moves on through Kingston.", "funeral-6"], [12, "At the park, guns fire a salute.", "funeral-12"], [18, "A bugle plays the Last Post.", "funeral-18"], [24, "He is buried in the park, among the trees.", "funeral-24"]],
    /* each caption over what it names (owner, 17 December 2026: "Words dont match onscreen visuals"): the procession going on from where the close-up left it
       (places2.js STOP), away east down the street between the crowds; the guns from the first shot of the salute; the bugler; the grave. It used to say "will
       pass Gordon House" over the church, "guns fire" over the crowd with no gun in view, and "green willows" over trees that are not willows */
    shots: [{ t: 0, p: [-9.5, 1.9, 3.6], look: [0, 1.2, -0.4] }, { t: 5.9, p: [-9.0, 2.2, 3.4], look: [2, 1.1, -0.3] },
      { t: 6, p: [-13, 4.6, 5.2], look: [8, 0.6, -0.8], cut: true }, { t: 11.9, p: [-12.4, 4.8, 5.0], look: [10, 0.6, -0.8] },
      /* George VI Memorial Park: a cut from the street to the saluting guns beyond the crowd, close enough to see the smoke of each shot (engine/shotpath.js) */
      { t: 12, p: [-19.0, 1.7, -144.2], look: [-12.0, 1.0, -150.6], cut: true }, { t: 17.9, p: [-18.8, 1.75, -144.5], look: [-12.0, 1.1, -150.6] },
      { t: 18, p: [4.1, 1.6, -139.3], look: [3.2, 1.45, -142.6], cut: true }, { t: 23.9, p: [3.9, 1.62, -139.5], look: [3.1, 1.42, -142.6] },   /* from the bugler's right front, so the bugle at his lips shows */
      { t: 24, p: [0, 9, -124], look: [-2, 0.5, -140], cut: true }, { t: 30, p: [0, 11, -121], look: [-3, 1.5, -142] }],
    fov: [[0, 46], [6, 40], [12, 46], [18, 36], [24, 44]],
    acts: [],   /* the place moves the gun carriage and the soldiers (places.js Q.films.funeral) */
    sounds: [[0.3, "begin"], [2, "drum"], [12, "gun"], [14, "gun"], [16, "gun"], [18, "bugle"]],
    duration: 30,
  },
};
export const QUIZ = {
  title: "Sir Donald Sangster: 48 Days",
  items: [
    { q: "How many pence made a shilling in 1963?", opts: [{ t: "Ten" }, { t: "Twelve", ok: true }, { t: "Twenty" }], why: "Twelve pence made a shilling, and twenty shillings made a pound." },
    { q: "What does the Budget say?", opts: [{ t: "How the country will spend its money", ok: true }, { t: "Who wins the election" }, { t: "The laws of the road" }], why: "The Minister of Finance reads it in Parliament each year." },
    { q: "What must lie on the Table for the House to sit?", opts: [{ t: "The mace", ok: true }, { t: "A flag" }, { t: "A bell" }], why: "The Marshal carries it in ahead of the Speaker." },
    { q: "Who did the Prime Minister's work while Bustamante was ill?", opts: [{ t: "Donald Sangster", ok: true }, { t: "Hugh Shearer" }, { t: "Hartley Neita" }], why: "From January 1965 he did it as well as Finance." },
    { q: "How many seats did the Jamaica Labour Party win in 1967?", opts: [{ t: "20" }, { t: "33", ok: true }, { t: "48" }], why: "It won 33 seats to the People's National Party's 20." },
    { q: "How long was Donald Sangster Prime Minister?", opts: [{ t: "48 days", ok: true }, { t: "48 weeks" }, { t: "4 years" }], why: "From 22 February to 11 April 1967." },
    { q: "Which note shows his face today?", opts: [{ t: "The $50 note" }, { t: "The $100 note", ok: true }, { t: "The $1,000 note" }], why: "His face has been on the $100 note since 1986." },
  ],
};
/* how each "talk again" line is said: the face and gesture (LINE_MOOD) and the voice (LINE_TONE), one direction per line */
export const LINE_MOOD = {
  "Mind the figures, Mr Reid.": "explain", "Add it twice to be sure.": "explain", "Nearly done.": "happy", "Mind the carbon. It smudges.": "point",
  "Thank you, Mr Reid.": "calm", "Every penny, Mr Reid.": "explain",
};
export const LINE_TONE = {
  "Mind the figures, Mr Reid.": "serious", "Add it twice to be sure.": "content", "Nearly done.": "happy", "Mind the carbon. It smudges.": "content",
  "Thank you, Mr Reid.": "calm", "Every penny, Mr Reid.": "serious",
};
