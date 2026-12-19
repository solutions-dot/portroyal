# Sir Donald Sangster, 1967: the 48-day Prime Minister (planning and research)

**Status (10 December 2026): all seven chapters are built and play through in `games/sangster/` (the autoplayer runs from start to end). Every line in all seven chapters is voiced (10 December 2026). See "Build status" below.** The research notes that follow were written before the game existed (8 December 2026). The owner asked for a game about Jamaica's shortest-serving prime minister and for what we can find to build an interesting story. Nothing below is in a game yet. Every fact is marked **READ** (read at the source named) or **VERIFY** (a lead, not for dialogue or a journal page until checked, owner rule 3).

The game has two parts of the repo to build on: `docs/games/independence.md` (Sangster is already a real person in that game: he asked for the stadium lights to stay on, and chaired the committee for the Independence arrangements) and `games/_template/` (new games start there, `docs/NEW_GAME.md`).

## Build status (10 December 2026)

- **Chapters:** all seven playable: the Budget (1963), the Captain (1964 to 1965, Jamaica House), the Builder (a school, and the deputy leader vote, 1966), Day 0 (election night, then Vale Royal), Taken Ill (Vale Royal, then the ward in Montreal), the Vote (the hall lobby, then Jamaica House) and the Long Goodbye (the funeral, then today).
- **Places in `src/places2.js`:** office, school, hall, valeroyal, ward, church, today. Each is dressed (rugs, shelves, plants, pictures, curtains, lamps; the school yard has its bell, standpipe, benches and whitewashed stones; the house today has its burglar bars, rocking chair, front wall and gate).
- **Stand-ins, to replace when a source is found (rule 3):** the school is a general picture of a 1960s country school (no real school named); Vale Royal's rooms are a general picture of an old great house (only a modern photo of its outside was found); the ward is a general picture of a 1960s hospital room, not the Neuro's own; the hall is a general party hall; the older paper $100 note is an AI-generated educational illustration marked SPECIMEN, with an approximate portrait and layout. It has no serial numbers or signatures. The burial ground has not yet been checked against photographs of George VI Memorial Park in 1967 (research was started and stopped on 10 December 2026).
- **Bodies borrowed from other games** (owner: "if you can re-use other bodies, please do"): Selassie's 1966 crowd, boys, girls and police; Soundsystem's shop, worker, Tubby, Vi and Zara; Kendal's man in a suit, woman57 (the nurse, tinted white) and the elder woman. Faces are stand-ins where the person was real (Neita, Patrick).
- **Animation:** the clip `StairsUp` (from the owner's `Ascending_Stairs.fbx`, 10 December 2026) carries Mr Sangster up the stairs at Vale Royal, his feet set on each tread.
- **Visual review (12 December 2026, `docs/reviews/visual-guidance-20261212.md`):** a look can place people for its own length (`stage: [{ who, at, face }]` in a look in `src/steps.js`, used for Mr Dixon in the classroom). Drag ropes from the gun carriage to the bearers' hands. Field guns and smoke for the salute. The bugler plays his bugle. The Montreal window shows the snowy grounds. A closer shot of Mr Neita telling the staff.
- **Voices (10 December 2026):** chapters 2 to 7 are recorded: 87 character lines and 78 Narrator lines (41 film captions, 37 cards and close-up lines), balanced to -19 LUFS and word-timed and lip-synced with Vosk. New voices, the owner's picks: Mr Neita "generic male" (`54e2eb56-...`), Miss Patrick "Woman generic" (`aa188bb9-...`), Mrs Clarke "Other old jamaican lady" (`8a0755f0-...`), Miss Maud "Old Jamaican lady" (`5ef0d4e8-...`), Shanice "8 year old girl" (`48857062-...`); the cast is in `tools/audio/sangster-cast.mjs`. Bustamante is said "Bust amante" (stress on BUST), the owner's pick by ear from five takes. The eight new films have quiet original scores (`make-score.py`, palette "sangster": light for the schools, a small lift at the deputy win and the cheer at home, a low calm bed with no bell for Montreal, the news and the funeral). Only the Bustamante line has been listened to by a person.
- **Checks (10 December 2026):** `?test=audit` and `?test=layout` (desktop, 390 x 800 and 667 x 375) are 0 in every place; `?test=all` is 0 on every check (journal, steps, map, faces, autoplay, rule 4, errors). Every character line has a recording, and every film clip fits before its next caption (`tools/audio/film-voice-check.mjs`).

## Why he is a good subject

- **Shortest serving:** sworn in 22 February 1967, died 11 April 1967. That is 48 days. He is the only Jamaican prime minister to die in office.
- **"The Forgotten Prime Minister":** that is the title of Hartley Neita's biography. A game that asks "why do we not know him?" has a ready question for the player.
- **A quiet man between two loud ones:** Bustamante, the big public figure before him, and Hugh Shearer, who took over. The story is about steady work that did not get cheered.
- **The money link:** his face is on the $100 note (since 1986) and, with Hugh Shearer, on the upgraded $5,000 note (JIS, in `docs/games/independence/sources/`). Children can hold the note and ask who he is. Sangster International Airport in Montego Bay carries his name (Wikipedia; Caribbean National Weekly).
- **It continues Independence, 1962.** Sangster is on the stage in 1962 and gone by 1967. A child who played Independence meets him again.

## The facts, with the best source for each

| Date | Fact | Source |
|---|---|---|
| 26 Oct 1911 | Born in St Elizabeth. Son of W. B. Sangster, a commissioned land surveyor. Town disputed: Black River (Wikipedia) or Mountainside (Encyclopedia.com). **Say "St Elizabeth".** | Jamaica Information Service (JIS) booklet, "Sir Donald Burns Sangster 1911-1967", National Library of Jamaica (NLJ) |
| 1921 to 1929 | Munro College. Cricket, football, athletics, boxing, gymnastics. | JIS booklet; Observer 2016 |
| 22 Jun 1933 | Elected to the St Elizabeth Parochial Board at 21, youngest ever. A family tradition: an uncle, Watt Sangster, was one of the Jamaican-born legislators who challenged colonial governors. | JIS booklet; Gleaner 2007; Observer 2016 |
| 1937 | Admitted a solicitor. | JIS booklet |
| Dec 1944 | First election under universal adult suffrage. He ran as an independent for South St Elizabeth and lost, by under 300 votes (Observer 2013). Wikipedia says he won, but the JIS booklet, NLJ and Observer all say he lost. | JIS booklet; NLJ; Observer 2013 |
| 1949 | Joined the JLP, won South St Elizabeth (by 48 votes, Observer 2013). Minister of Social Welfare. | JIS booklet |
| 1953 | Finance Minister and Leader of the House, after Sir Harold Allan died. | JIS booklet |
| Feb 1955 | JLP lost, he lost his seat (to B. B. Coke). Won the North-East Clarendon by-election in 1956 (JIS) or "later in 1955" (NLJ, Observer). **Say "a by-election soon after".** | JIS booklet |
| 1962 | JLP wins, he is Finance Minister again, then Deputy PM. Sits on the Joint Committee that framed the Independence Constitution. | JIS booklet; Gleaner 2007 |
| 1964 | Acting PM for a short while when Bustamante falls ill. | JIS booklet |
| Jan 1965 | Bustamante is stricken again and stays incapacitated. Sangster takes the PM's office, External Affairs and Defence, as well as Finance. | JIS booklet |
| 1965 to 1966 | Presides over the Commonwealth Economic Consultative Council in Kingston (1965). Acting PM at the London (1965), Lagos (1966) and London (1966) conferences. Nickname "Mr. Commonwealth" (Encyclopedia.com). | JIS booklet |
| 26 Nov 1966 | Beats Robert Lightbourne for first deputy leader of the JLP, 808 votes to 303. | Observer 2013 (Neita) |
| 21 Feb 1967 | JLP wins the general election, 33 seats to the PNP's 20. | JIS booklet; Wikipedia |
| 22 Feb 1967 | Sworn in as Prime Minister. (Wikipedia says 23 Feb; the JIS booklet, Gleaner and Jamaicans.com say 22.) | JIS booklet; Gleaner 2007 |
| Sat 18 Mar 1967 | Taken ill while examining the 1967 to 1968 Budget. Observer says he collapsed at Bush Cottage, Newcastle, and was taken to Vale Royal, his official residence. | JIS booklet; Observer 2013 |
| Mon 20 Mar 1967 | Rushed to the Montreal Neurological Institute, Canada. (Observer 2013 says 21 March; the JIS booklet is the closer source.) | JIS booklet |
| Wed 5 Apr 1967 | While he lies in a coma, the JLP's elected members vote on who will lead. **This is the date NLJ's page wrongly prints as his death.** | Observer 2013 (Neita) |
| Fri 7 Apr 1967 | The Queen makes him Knight Commander of the Royal Victorian Order. He is Sir Donald from now on. | JIS booklet |
| Tue 11 Apr 1967, 12.45 pm | Dies in Montreal, aged 55. A subarachnoid haemorrhage (Gleaner 2007). About four hours later Hugh Shearer is sworn in at Kingston (Observer 2013). | JIS booklet; Observer 2013 |
| Mon 17 Apr 1967 | State funeral, burial in the George VI Memorial Park, Kingston (now National Heroes Park). | JIS booklet |

**Conflicts settled by the JIS booklet** (a government publication that gives the exact days and the time of death): death on 11 April, sworn in on 22 February, ill on 18 March. Where sources still differ (his birthplace, the hospital's name, the constituency after 1955, the exact funeral crowd), the game says the plain thing ("St Elizabeth", "a hospital in Montreal") or leaves it out.

## The best story material

1. **The vote at the sickbed (5 April 1967).** The strongest scene in the record. Sangster is in a coma in Canada. The Governor-General's advice is to choose a member who can command a majority. Bustamante sends a letter recommending Hugh Shearer. First vote: Tavares 12, Shearer 10, Lightbourne 8, one spoilt. Second vote: Shearer 16, Tavares 15, and Shearer rises to 17 after a vote is taken at an ill member's bedside (Observer 2013, Lance Neita, from Hartley Neita's book). A child can understand a vote, a tie that nearly happens, and a country choosing without its leader.
2. **Two sick leaders.** Bustamante was ill for about three years and "practically bedridden" (Observer 2013), so Sangster ran the government and the money. The story can ask who was really governing Jamaica from 1964 to 1967, in plain words for children.
3. **The quiet man at the Bank (checked 8 December 2026).** The claim that he "raised World Bank money for 60 junior secondary schools" (Gleaner 2012 book review) **could not be confirmed and is not used as fact.** What is confirmed: he led Jamaica's delegations to the World Bank and IMF meetings in Washington in 1963, 1964, 1965 and 1966 and was a Governor of the World Bank from 1963 until his death (JIS booklet). Wikipedia says World Bank loans in 1966 paid for secondary schools, teacher training, the School of Agriculture and the University of Technology. A search summary of a Bank document gave 50 junior secondary schools (loan 468-JM, January 1966 request), not 60, and I could not open the Bank page to read it. No page read ties Sangster by name to those schools. So the game may say he spoke for Jamaica at the Bank while new schools were paid for, and may not say he alone won the money or give a number.
4. **The first Budget of an independent country (1962).** The 1960s growth "started with his first Independence Budget" (Observer 2016, **VERIFY**). Money was still pounds, shillings and pence in 1962 and for all of Sangster's life: Jamaica changed to dollars and cents on 8 September 1969, two years after he died (the decision was approved in January 1968, NLJ "New money anniversary: changeover day"). Keep the change out of the 1962 and 1967 chapters and use it only in the last chapter, when the player holds a $100 note. The Independence game already shows the change in its own later chapters.
5. **A rich, handsome bachelor who loved a dance.** An "excellent dancer, party enthusiast" who never missed a weekend dance and hired the Lititz Mento Band; a foxtrot at the Black River library opening gave rise to a dance called "a Sangster" (Observer 2013 and 2016). A racehorse owner at Black River and Gilnock. A "healthy love for drama" (Observer 2013). He wore glasses all the time. These details make him a person, not a portrait.
6. **The mourning.** The nation "started to pray" (Observer 2013). The body went by train and road from Montego Bay to Kingston, with a lying-in-state at Chapleton Anglican Church and two days at Kingston Parish Church (Observer 2016, Gleaner 2012). The Observer says about 100,000 people filed past: **VERIFY, one source.** The Observer headline was "Jamaica weeps for Sir Donald."
7. **A cousin's memory.** At the Fullerswood family home during the motorcade, a cousin recalled he was "not looking himself" (Observer 2016). A small, true, human moment before the illness.
8. **A weak heart for a hard job (told gently).** Gleaner 2012 says he had missed his blood-pressure tablets for some days; Observer 2016 says his high blood pressure was "largely undertreated". Neita's book answers rumours of poisoning with medical reports (Gleaner 2012). **Journal only, if at all:** a child's game should not give a rumour a platform.

Smaller true details for look scenes: Bush Cottage at Newcastle (in the hills above Kingston, where the army has a camp), Vale Royal (the PM's residence), Jamaica House, the Montreal Neurological Institute, the Queen's knighthood that arrived four days before he died.

## Owner decisions so far

All four on 8 December 2026, in answer to the planning questions:

- **Story shape: A, with a 48-day counter** ("A + 48-day counter"). The other two shapes are kept below as a record.
- **The player is a young adult working at the Ministry of Finance, not a child** (owner: "a young adult at finance.. not a child"). Fictional, said so in the journal. Working name and gender still open.
- **Sangster speaks, in short imagined everyday words** (rule 3, 16 November 2026). His words fit what the sources say of him: quiet, courteous, hard-working. The journal says they are imagined. Bustamante, Shearer and the others follow the same rule. No famous quote is invented.
- **The player is a young man** (owner, 8 December 2026), **named Everton Reid** (the owner asked me to pick a name like Delroy, 8 December 2026). Fictional, said so in the journal.
- **Hartley Neita is a character** (owner, 8 December 2026). A real person, Sangster's press secretary from 1965 and later his biographer. He says only imagined everyday words, and the journal page says so. Read the book before writing his lines (**VERIFY**).
- **Montreal shows Sangster in the bed, seen still from the doorway** (owner, 8 December 2026). No close view, no medical detail.
- **Fixes from the owner's play, 17 December 2026.** The Marshal stays in view through the mace close-up (the shared camera rule that hides people in front of a close-up now knows him as the scene's cast). Mr Sangster climbs the Vale Royal steps in the home film instead of walking through them. Five chapter cards were rewritten so no chapter card repeats words its own chapter says again at once (Budget, Captain, Builder, Day 0, Day 24; their clips recorded again). The gun carriage passes once: in the close-up it comes slowly up the street and halts with its bearers standing while the lines are read, then the film follows it away; its wheels turn as it rolls (one turn for every 4.2 m), and the captions now say what the pictures show ("The procession moves on through Kingston.", "He is buried in the park, among the trees."). The street, its pavements and a row of town blocks each side run 200 m each way into the haze (they stopped at 40 m, in plain grass, in the view east). The typewriter's keys sit lower, so the typist's fingertips rest on them instead of 4 cm into them. The scaly patches on the jacket shoulders came from the engine's shader folds and are gone (`engine/look.js`). The suited men were rebuilt with padded shoulders that day, but the owner judged them worse, so every body is back as it was before (18 December 2026; `docs/PIPELINE.md`, "Fitted garments"). Then, from a side-by-side of free suits on his body, the owner chose MakeHuman's elegant suit for its squarer shoulder, and all nine suited men now wear it: Mr Sangster (1933 and 1967), Mr Dixon, the clerk, the Marshal, the three MPs and the Black River man (18 December 2026). Mr Neita and the fifth robed man at the funeral are `man_suit`, a body borrowed from another game, and keep the old suit.
- **The funeral shows a covered coffin at a distance** (owner, 8 December 2026). No open casket.
- **Mature 13+, with the hospital shown** (owner). The Montreal ward and the bedside may be shown. The standing Mature 13+ line (CLAUDE.md rule 4, "Bodies, no wounds") still applies: a person who is ill or dead is seen still, covered or at a distance; no close look at a body, no medical gore, and a coma is shown as a quiet room, not a procedure. The menu hides the game from the Kids profile (`engine/mature.js`).

## The title: "Sir Donald Sangster: 48 Days" (owner, 9 December 2026)

The owner felt "Forty-Eight Days" alone did not say the game is about Donald Sangster ("its too small in name"), and chose "Sir Donald Sangster: Forty-Eight Days" from three options. His name is the big line on the title screen and "Forty-Eight Days" the small line under it; the page title, the end card and the spoken intro say the whole title. The same day the owner asked for the number to be written as a number: "Sir Donald Sangster: 48 Days" on the title screen, the page, the end card and the menu card ("for only 48 days"). The voice still says "forty-eight" (rule 17: numbers are spoken as words).

## The chosen shape: "Forty-Eight Days"

The game uses A's long arc and B's counter. Each chapter title card shows the day count of his 48 days where it applies (day 0 is the swearing-in on 22 February, day 48 is 11 April, the 48 days the sources count). Seven chapters, because the last six weeks are too full for one:

| Ch | Place and time | What happens | Counter |
|---|---|---|---|
| 1 | Ministry of Finance and Gordon House, Kingston, April 1963 | The player's first week as a junior clerk on the first full Budget after Independence (read 10 April 1963; the 1962 one was a short "stocktaking" Budget), counted in pounds, shillings and pence (dollars came only on 8 September 1969). Its aims, per Olive Senior's foreword: farming and rural Jamaica first, help for new factories, more made at home and less imported. Meet Sangster, quiet and exact. A short flashback film, told by a senior clerk: Black River, 22 June 1933, a 21-year-old wins his seat on the parish board. | none |
| 2 | Jamaica House, 1964 to 1965 | Bustamante is ill, then stricken again in January 1965. The player carries papers while Sangster takes on the PM's office, External Affairs and Defence as well as Finance. Neita's image of the captain whose controls may be wrenched away at any moment. The Commonwealth conference comes to Kingston and he presides. | none |
| 3 | A school and a party conference, 1966 | The quiet builder: a general picture of a new school opening in the years of the Bank loans (no real school named and no number of schools until a source is read; a stand-in, said so in the doc), and Sangster as the man who speaks for Jamaica at the Bank. The deputy leader vote of 26 November 1966, 808 votes to 303. Hartley Neita arrives as press secretary (a real person, **VERIFY** his role from the book). | none |
| 4 | Election night and swearing-in, 21 and 22 February 1967 | The win, 33 seats to 20. Bustamante's cool greeting at Jamaica House. A hurried swearing-in. Lightbourne's walk-out, kept short and fair. In the evening Sangster comes home to Vale Royal, greets the household staff who do not yet know, and goes upstairs reading the Instrument of Office (Neita's passage, **VERIFY** in the book). Everton is among the staff when Neita tells them and they applaud. Flags and bunting blow (rule 22). | Day 0 |
| 5 | Newcastle, Vale Royal and Montreal, 18 to 20 March 1967 | He is taken ill while going over the 1967 to 1968 Budget. The house at Newcastle, then Vale Royal, then the flight on Monday 20 March. The Montreal Neurological Institute: a quiet ward, a still man, covered by a sheet to the chest at most, and the doctors at a distance. | Days 24 to 26 |
| 6 | The vote, the knighthood, the death, 5 to 11 April 1967 | Wednesday 5 April: the party vote at Kingston, Tavares 12, Shearer 10, Lightbourne 8, then Shearer 16 to Tavares 15. Friday 7 April: the Queen's knighthood reaches Montreal. Tuesday 11 April, 12.45 pm: he dies. About four hours later Hugh Shearer is sworn in at Kingston. The Budget is never read by him. | Days 42 to 48 |
| 7 | Kingston Parish Church, 17 April 1967, then today | The state funeral and burial in the George VI Memorial Park (now National Heroes Park). The trains and the lines of people. Then today: the $100 note, the airport at Montego Bay, and the question "Why do we not know him?" Dollars appear here, not before. | none |

**Why this fits the rules**
- The player is fictional and only runs errands and watches. The real events stay in the record (rule 3).
- The vote is the game's one scene of public drama: a count, a tie that nearly happens, a leader chosen without the man.
- Chapter 5's hospital is the one place the Mature line is tested. Keep it still and quiet.
- The 48-day counter gives a child-sized, true shape: "he had only 48 days".

**Still open**
1. Hartley Neita's lines and what he does in each chapter. Only a 12-page sample is online (see "The book", below); the chapters need a copy.
2. A real school for chapter 3, if one can be sourced. Until then it is a general picture.


## The two shapes not chosen

**B. "Forty-Eight Days" alone.** One chapter per week with a daily pulse. Too thin on his life before 1967.

**C. "The Vote."** A small game about 5 April 1967 alone. Too narrow, and the vote is already the climax of chapter 6.

## Sangster's likeness (8 December 2026)

Owner, 8 December 2026: "we need to create the character in his likeness, for the prime minister." Rule 3 and `docs/STANDARD.md`: a real person's face is shaped with MakeHuman `targets` against photographs, and the photographs are **reference only, never textures** and are **not saved in this repo**.

**Photographs looked at (reference only):**

| Where | What it shows | Rights as stated |
|---|---|---|
| Jamaica 55 profile, `jamaica55.gov.jm/wp-content/uploads/2011/10/sir-Don.jpg` | Seated at a desk with a pen, a flag behind him, dark suit, white shirt, dark patterned tie. Heavy-set shoulders. The best full upper body. Undated. | none stated |
| NLJ item 1120 (D0002836), "Half portrait of Sir Donald Sangster, ... wearing glasses" | A close face, front on. The best face reference. Undated. | "Permission to reproduce this image must be obtained from the National Library of Jamaica" |
| NLJ item 1446 (D0003171), "half portrait ... Prime Minister of Jamaica (1967)" | A leaner face, hair cut close and flat, same style of glasses. The catalogue's 1967 date is not certain: it looks leaner than item 1120. | none stated |
| NLJ item 1444 (D0003170) | A slimmer, younger man in a pinstripe suit, at the foot of throne steps beside an official in an embroidered robe. Undated, probably an earlier trip. | none stated |
| NLJ item 4342 (1966) | Standing at the left of Haile Selassie as Bustamante greets him; too small to read a face. | permission required |
| Wikipedia infobox (`File:Sir_Donald_Burns_Sangster.jpg`) | Small portrait, 180 by 221 px. | non-free, fair use on Wikipedia only |
| NLJ item 1522 "Donald Sangster, 1951" | **Not seen**: the thumbnail address returned an error. Look for it. | |
| A colour portrait the owner sent in this session (8 December 2026), with a caption card "The Most Honourable Sir Donald Burns Sangster, Prime Minister, February 23, 1967 to April 11, 1967". Source and date not given; it looks like a coloured-in black and white photograph. | Light brown skin, dark hair combed straight back from the face, browline glasses, a grey suit, white shirt and dark tie. Owner: "his hair is also a bit straighter". | not known; not saved in the repo |

The archive photographs are black and white. The owner's colour portrait shows light brown skin and dark hair, but it may be coloured in by hand, so **skin colour is still a judgement, not a fact**. None of the pages read gives his height or build in words.

**What the photographs show (looked at, not guessed):**
- **Spectacles in every portrait where the face is seen:** "browline" frames, a heavy dark bar across the top and thin clear rims below. The Observer says he wore glasses permanently. They are his signature feature.
- **Face:** broad, a firm square jaw and full cheeks; a wide nose; full lips set in a calm, serious line; ears fairly large; no moustache or beard; a low, rounded hairline.
- **Hair:** short, tight and curly, cropped close at the sides with a fuller rounded cap on top.
- **Build:** broad shoulders and a thick neck in the 1960s desk portrait; slimmer in the earlier picture.
- **Clothes:** a dark single-breasted suit, a white shirt, a dark tie (striped in one portrait, with a small repeated mark in another).

**What was built (`tools/sangster/people/sangster1967.json`), first version:** a broad, heavy face after NLJ item 1120. The owner's verdict on it, 8 December 2026: "that needs more refinement.. the glasses dont fit and his head is flat", then **"use the leaner one"** (the face of NLJ item 1446).

**Second version (8 December 2026), after NLJ item 1446 and the owner's colour portrait:**
- **Face:** a longer, leaner oval head (no flattening of the crown), slimmer cheeks with higher cheekbones, a firmer chin, a longer nose, ears that stand out a little, aged to about 55 (`age` 0.72, `head-age-incr`).
- **Ancestry and skin:** `african` 0.55 and `caucasian` 0.45, and skin `[170, 124, 88]`, lighter than the rule 9 range (the rule sets the darkest allowed, not the lightest), after the colour portrait.
- **Hair:** straight hair combed back: two new **shared** keys in the builder, `hairtop` (more height on top, kept up toward the sides so the top reads square) and `slick` (a smooth, combed surface and a crisp hairline), in place of the tight curly cap.
- **Glasses:** the fit now measures the face on the skin alone. The full mesh holds MakeHuman's helper shapes in front of the eyes, and frames fitted to it floated 1 to 2 cm off the face. Now the bridge rests on the nose, the rims clear the brows and cheeks by 1.5 mm, the frame leans in a little at the bottom as real spectacles do, the lower rims are thin wire and the brow bar is heaviest at its outer corners. The builder prints the fit (`GLASSES fit: ...`).

**Third version (8 December 2026).** Owner: fix the ragged temples, the high forehead, the young smooth face and the heavy lids, "plus.. in the photos his eyebrows are above the glasses frame, not in it.. lets get that perfect please", and "the complexion from the colour photo is correct" (so skin `[170, 124, 88]` stays).
- **Eyebrows above the frame:** with glasses on, the builder now paints the brows so the middle of each brow's lower edge meets the top of the brow bar, and the inner ends tuck just behind it, as in NLJ items 1446 and 1120. The finer skin mesh the brows are painted on moves up with them, so they are clean lines. Brows are level (`browslope` -0.07), not sloping down at the outer end.
- **Frame:** a little smaller (`glassesh` 0.8), centred just below the eye, with a slimmer brow bar. The temple arms now run back to the ear, over its root and down behind it. Before, they stopped in the air in front of the ear.
- **Hairline:** a new shared key `hairlow` brings the front hairline down over the forehead (9 mm here), straight across as in the photographs. Slicked hair is the hair's own colour right to its edge, and the edge is relaxed further, so the temples are a clean line, not a saw edge.
- **Older, less sleepy:** `age` 0.8 with a little `head-age-incr`, faint laugh lines, the lids left open (`eyes` 0), a slight smile.

**Fourth version (8 December 2026).** Owner: fix the lenses ("wider and more rectangular than in the photos ... the outer corners of the brow bar sweep up a little and the lenses are rounder at the bottom"), the hard lines from nose to mouth and the smooth shell of hair, "dont stop until picture perfect".
- **Lenses:** narrower (`glassesw` 0.96), a round arc below and a flatter top that rises a touch toward the outer side; the brow bar is heaviest and highest at its outer corners; the lower rim is thin wire front to back as well as across.
- **Lines from nose to mouth:** they came from MakeHuman's age shape, not the laugh-line target. `age` 0.73 with no `head-age-incr` keeps him in his fifties with soft, faint lines.
- **Hair:** a new shared key `brush` gives a short brushed cut: the top is made finer and given small tufts, with fine light flecks in the colour where the bristles catch the light. The sides lie close and the top is square, as in NLJ item 1446.
- **Brows:** fuller (`brows` 1.0).

**How the fourth version compares (head renders next to NLJ items 1446 and 1120):**
- Right: the browline frame (heavy bar, swept outer corners, thin round lower rims) sitting on the nose with the arms over the ears; brows just above the bar; the squared, brushed crew cut with close sides; the lean, long face; the ears; the complexion of the colour portrait.
- **Still to judge:** the flecks in the hair are a little blotchy close up; his eyes are darker and smaller than in the photographs. The owner decides whether the face is him.

**Full body check (rule 15, 8 December 2026):** the body was packed (33,860 triangles, the light copy 16,728) and run through `tools/review/full-check.mjs` with Tacky's clips (no Sangster game exists yet): standing, two walking frames and seated, from the front, three-quarter, side and back, the clothes and neck close up, and the light copy. Looked at, every cell. Faults still there, all in the shared fitted suit (`toigo_male_suit_tie_and_jacket`, worn by ten people in four games):
- **Seated:** the trousers show through the front of the jacket at the hips and thighs (123 points, up to 18 mm).
- **Walking:** the trousers show through the jacket's front edge for a few points (up to 25 mm), and the shirt through the lapels at one or two points (up to 10 mm).
- **Shoes:** the trouser hem shows through the top of the shoe by 1 to 3 mm (11 mm on the light copy).
These need a fix in `tools/people/outfit.py` (rule 10), which would rebuild the other nine suited people in Air Jamaica, Kendal, Morant Bay and Rose Hall. That has not been done, because those games are live; it waits for the owner.

**Open decisions:**
1. ~~Which year of face~~: settled, the leaner one (owner, 8 December 2026).
2. Skin colour: `[170, 124, 88]` after the owner's colour portrait, which may be hand-coloured. Where that portrait comes from is not known yet.
3. Height (the recipe uses `height` 0.5): no source gives it.
4. Asking the National Library for permission, if any of its photographs are ever to be shown in the game (not needed for a model shaped from them).

**Building in a cloud session (what worked on 8 December 2026):** `python3 -m venv` then `pip install bpy==5.3.0` (about 430 MB); download the MPFB extension (`extensions.blender.org`, id `mpfb`, version 2.0.18) and unzip it into `~/.config/blender/5.3/extensions/user_default/mpfb`; fetch the three eye files the builder reads from `raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/eyes/` (`low-poly/low-poly.mhclo`, `low-poly/low-poly.obj` and `materials/brown.mhmat`, plus `materials/brown_eye.png`), because the full MakeHuman repository cannot be cloned there. Then `MAKEHUMAN=<dir>/makehuman NPC_OUT=<out>/ python3 tools/garvey/era.py "$(cat tools/sangster/people/sangster1967.json)"`.

## His own voice: the 1967 victory interview (8 December 2026)

The owner gave a recording of Sangster himself: a filmed interview after the general election of 21 February 1967, as posted on YouTube by "Reason Wid Mi Jamaica Show" ("RARE FOOTAGE: Sir Donald Sangster's Victory Interview Before His Untimely Death", `youtube.com/watch?v=NKiPSsdeq5g`), 1 minute 5 seconds. The first broadcaster and the exact date are not given in what we could see (YouTube blocks the page from the build machine); **VERIFY** them (JBC, ITN or British Pathé are the likely owners of the film). The clip is cut: it opens with a reporter's question about violence, and the answer that follows is about thanks, so Sangster's reply to that question is not in it.

**What he says** (machine transcript by two speech models, which agree except where the smaller one misheard "hewn" and "luck"; not yet checked by a person listening; 0:08 to 1:01 is Sangster, the rest is the reporter):

> I can only say thanks to all the people of Jamaica, because not only the voters, but a great number of people who are not voters, helped to make our victory possible. I foreshadowed it because I said we would get 33 seats, and I think the final count is going to be 33 or maybe 34. And I want to thank them very much for the support they have given me and the party in this campaign. And I'd like to congratulate all the candidates who have won on both sides, and to say to the losers, well, better luck next time. As far as policies are concerned, broadly we will try to continue to the path that has been hewn by Sir Alexander Bustamante over the years. Of course, the modern life and the changing world requires that there will be some changes in that policy of one kind or another. If there have to be changes and we will do them rationally and smoothly.

The count fits the record: the JLP won 33 seats to the PNP's 20 (see the facts table above).

**How the game uses it**
- **Chapter 4 (election night, 21 February 1967)** may give him these real words, cut into short lines for ages 6+ and marked in his journal page as his own words from the interview: "Thanks to all the people of Jamaica." "Not only the voters." "I said we would get thirty-three seats." "Congratulations to the winners on both sides." "To the losers: better luck next time." "We will follow the path Sir Alexander made." "If things must change, we will change them smoothly." (Each is a shortened form of his sentence; the journal's "Dig deeper" quotes the full sentences.)
- **His manner, for the imagined lines in every chapter:** courteous and even, thanks first, fair to both sides, careful ("broadly", "of one kind or another"), and change done "rationally and smoothly". The imagined lines in chapter 1 are written to fit that.
- **His voice:** Mr Sangster's lines are recorded in a voice the owner cloned from this recording ("Donald sangster" in the Cartesia account, 8 December 2026), the way Marcus Garvey has his recreated voice. His journal page says it is a recreated voice, and that his words in chapters 1 to 3 are imagined.

## Clothes and checks (9 December 2026)

- The owner asked for better collars without patches ("i feel we have created bodies with collars that look much better than this"). So the clerk (Everton Reid), Mr Dixon and the Black River townsman (`br_man33b`) now wear the tailored suit outfit the MPs and Sangster wear (`toigo_male_suit_tie_and_jacket`), which also removed the clerk's belt and its tab. The clerk's body age is 0.45: at 0.3 the suit collar points chewed into his neck. The townsman's waistcoat was taken off, as his tie cut through it.
- Pale cloth shows marks along this suit's lapels that dark and mid tones hide. Sangster in 1933 and one MP (`sg_mp63b`) moved from pale suits to mid grey for that reason; a slight unevenness still shows close up.
- Full checks of every body (`tools/review/full-check.mjs`), looked at cell by cell. Still visible: red lap marks on every seated suited man (trousers through the jacket when sitting, a fault of the garment shared with the MPs); trousers through the jacket's back hem when walking (about 20 to 28 mm); a small hole at the side of Miss Gayle's bodice; small chips on the shirt collar of `br_man33a`; the Marshal's shoulders ride high in WalkFormal.
- The Black River crowd claps and cheers at the win, each person starting at a different point of the clip (`places.js`).
- Layout, audit and held checks are 0, and layout is 0 at 390x800 and 667x375. The full autoplay run was stopped part way and is still to finish.
- Narration and music (9 December 2026): every film caption (15) and every card and close-up line (17) is read by the Narrator (Cartesia `06d22dff-4250-4f54-be10-a82700f8d924`, speed 0.95), balanced to -19 LUFS. The film clips are `voices/narrator-<stem>.mp3` from `voice-script.json`; the cards and looks are `voices/n-<sha>.mp3` from `voice-lines.json` (`tools/audio/card-text.mjs`). The three films have original quiet scores (`site/scores/`, made by `tools/audio/make-score.py`, palette "sangster": calm and warm, a small lift at the Black River win). Not yet listened to by a person.
- All the shared checks (`?test=all`: journal, links, accessibility, keys, chapters, steps, map, faces, budget, autoplay, camera, rule 4, sound, continuity, errors) are 0, and so are audit, held, layout, ambient, resume, skin and walkers. Fixes on the way: Mr Dixon and Miss Gayle are named as fictional on the "you" page; Mr Sangster is listed as real in `checktables.js`; the clerk's chair is 12 cm further from his desk; the members' chairs in Gordon House are 30 cm back from their desks, so their hands no longer cut through the desk tops (the owner saw this on the menu picture); the member who sat beside the Minister's walk moved along the bench; the chamber's flag stand is turned so the flag hangs out into the room. The cloth check still lists Sangster's trousers through his jacket when seated (the suit garment, as above).
- A menu card picture is ready, `menu/sangster.jpg`: Budget Day in Gordon House, the whole chamber, from `?shot=film&key=budget&at=22&c=3.0,3.1,5.2&l=-1.3,0.6,-3.4` and flipped left to right so the card's words do not cover Sangster (owner, 9 December 2026). The Jamaican flag reads the same either way. The game is not on the menu yet, and its title is now "Sir Donald Sangster: Forty-Eight Days".

## The lectern in the party hall (18 December 2026)

The owner: "the podium is slanted the wrong way". Its top board tipped down toward the hall. It now rises toward the hall and slopes down to the speaker, who stands behind it on the stage side, and the body's own top is cut on the same slope so the board lies on it. The microphone stands at the back edge and leans toward the speaker. `hall()` in `src/places2.js`.

## Rules to carry over (owner rules 1 to 22)

- **Fictional protagonist, said so in the journal** (rule 3). Sangster, Bustamante, Shearer, Tavares, Lightbourne, Seaga and the Governor-General are real: they may say only sourced words or imagined everyday ones, and the journal says which (rule 3, 16 November 2026). Choose now whether Bustamante speaks. Independence already lets him speak.
- **Death is told gently, under the Mature 13+ line** (rule 4 and the owner decision above). The hospital and the bedside may be shown: still, quiet, covered or at a distance. No close look at a body, no medical gore. The funeral shows a covered coffin at a distance. The game sits under the Mature 13+ label and is hidden from the Kids profile. Language stays plain (rule 2).
- **Do not stage the poisoning rumour.** It is journal "Dig deeper" at most, and only to say the medical reports answer it. VERIFY first.
- **Political rivals are not villains.** Lightbourne walked out of the swearing-in and Bustamante greeted Sangster coldly on election night (both Observer 2013 and 2016, citing Neita). Show it as a hard family quarrel inside a party, in a line or two, and VERIFY against the book.
- **Looks are close-up actions** (rule 13): a Budget file opened, the Queen's telegram read, the ballot paper held.
- **Flags blow** (rule 22): the election night and funeral have flags and bunting, all through `flutter()` from `engine/cloth-wind.js`.
- **The story-voice path, activities, skip X, standard talk camera** (rules 17 to 20) all come from `games/_template/`. No game-specific copies (rule 10).
- **Real places need real sources** (rule 3): Bush Cottage, Vale Royal, Jamaica House, Kingston Parish Church and the George VI Memorial Park are real buildings. Before modelling, find photographs (NLJ, Gleaner, JIS) and note the stand-ins.

## The book (checked 8 December 2026, sample added the same day)

- **Title:** *Jamaica's "Forgotten Prime Minister": Donald Sangster* by Hartley Neita. **Publisher: Minna Press**, 204 Mountain View Avenue, Kingston 6 (the owner's link, below, corrects my earlier "Mina Press" from Open Library). First printing 2012, copyright Michelle Neita, ISBN 978-0-9829630-2-9, about 240 pages with the notes. Funded by the CHASE Fund. Website on the copyright page: hartleyneitabooks.com. Foreword by Olive Senior. Research team led by Dr Donna Hope; Lance Neita researched Sangster's early life; Dr the Hon. Alfred Sangster helped for the family.
- **Sample the owner found (12 pages, read 8 December 2026):** https://www.minnapress.com/uploads/5/6/2/3/5623819/preview.pdf. It holds the front matter, the contents, Olive Senior's foreword and the editor's note. It does not hold a chapter. Facts from it are marked **(sample)** in this doc.
- **How it was made:** Hartley Neita died on 12 December 2008, leaving a second draft. His daughter Michelle Neita edited it for about 18 months "to remain faithful to the facts, and to his style" (editor's note). Sources named: the Gleaner Library, Jamaica Information Service, Munro College Library, National Library of Jamaica, and the newspapers *Public Opinion* and *The Voice*.
- **Contents (sample), 30 chapters.** The ones the game can use, with page numbers: 3 "The Young Years" (11); 4 "The Call of Politics" (19); 6 "Mr Commonwealth" (35); 8 "Balancing the Books" (41); 12 "A National Flag" (65); 13 "A National Anthem" (71); 18 "The King of Kings" (111, Haile Selassie's visit of 1966, a link to the 1966 game); 20 "A No-Taxation Budget" (127); 22 "Clashes and Crises" (139); 24 "The Bell Rings Triumphantly" (157); 25 "The Baton is Passed" (167); 26 "Joy in the Morning...But" (171 to 182); 27 "Sorrow in the Night" (183 to 194); 29 "The Long Good-bye" (205 to 216); 30 "His Memorials" (217). Chapters 26, 27 and 29 are very probably the election and swearing-in, the illness, and the death and funeral: **VERIFY, titles only**. The notes run from page 229 and the chronology is on page 226.
- **Neita's own role (sample):** Olive Senior says he was press officer or press secretary to five heads of government: Norman Manley, Bustamante, Sangster, Shearer and Michael Manley. The Gleaner obituary says three and the blurb says four. **Say only "Sangster's press secretary".** Dates still disagree (1962 in the obituary, 1965 in the Observer).
- **No chapter text is online.** Google Books has no preview, Open Library has no reader copy, and Everand's page for Neita's memoir would not open. A library copy (National Library of Jamaica, UWI Mona) or Minna Press is still the way to the chapters.

### What the sample adds to the story

- **Sangster's own words, sourced.** The book's epigraph is from an article by Sangster in *The Voice*, 27 July 1957: "Power is like fire, a good servant but a bad master, and the misuse of power is one of the greatest faults of any Government; indeed it is a crime against the people." This is a real, sourced Sangster quotation, so the game may use it, credited to *The Voice*, 1957 (**VERIFY** the original and ask Minna Press about a longer use; facts may be told in our own words, but long quotation needs permission).
- **The evening he became Prime Minister (22 February 1967), quoted in the foreword (sample).** He came home to Vale Royal, walked through the kitchen and dining room to the living room, greeted the household staff, who did not yet know. He spent about 30 minutes with his press secretary on the next day's appointments and changes in the Cabinet. Saying "See you tomorrow", he went slowly up the stairs reading the Instrument of Office he had received from the Governor-General some 40 minutes earlier. Neita notes: no wife, no parents, no brother or sister to share the moment. The press secretary then told the staff and they applauded; they wondered who would move with him to Jamaica House, his new official residence. This is the best quiet scene in the record for chapter 4, and Hartley Neita is in it.
- **Vale Royal or Jamaica House.** Neita says Jamaica House was to be his new official residence; the Observer says he was taken to Vale Royal when he fell ill. Say "his house, Vale Royal" and "Jamaica House" as places, and VERIFY which was official.
- **Bustamante and Sangster, in two real images.** Neita: Sangster was "the captain of an aircraft who was likely to have the controls wrenched out of his hands at any moment", and bore it without complaint. A 1967 Gleaner commentary: Bustamante "temperamental", Sangster "frequently apologetic"; between them "a nexus of political and personal affinity". Use as a scene in chapter 2, in plain words, not as a quote on screen.
- **His character (Olive Senior, sample):** a wealthy young man, handsome, polished and bright, with no need to enter public life; at 16, still at Munro College, he campaigned for his uncle, a member of the Legislative Council. Christian and abstemious, yet he enjoyed life: theatre, good food, dancing, sports, a wide circle of friends. A conciliator and a peacemaker with "gumption and guts" and good manners. Training as a lawyer and accountant. Untouched by scandal.
- **His budgets (sample):** his first post-Independence budget was "heavily in favour of agriculture", with a focus on rural Jamaica, incentive laws for industry and factories being built, local production and fewer imports. A natural thing to show in chapter 1. The contents also list "A No-Taxation Budget" (chapter 20): a vivid, child-sized idea. **VERIFY the year and what it was** before using it.
- **Independence (sample):** he chaired the committee that organised the Independence celebrations and played a central role in choosing the flag, the anthem and the other national symbols. This ties the game to Independence, 1962.
- **1967 (sample):** it was the first JLP campaign that Bustamante, "finally admitting incapacity", did not lead. Sangster's appointment as Prime Minister "caught everyone by surprise" and shows him outmaneuvering his rivals.
- **The illness and death (sample, foreword only):** he fell ill shortly after being sworn in, while at work on a new budget. The last three weeks were spent in a coma in a Montreal hospital. He was knighted on his deathbed. The book sets out "the medical details surrounding Sangster's illness and final days" to answer the rumours "that persist to this day". The foreword calls the death-watch "unbearably sad".
- **The rumours:** the game does not stage them. The journal may say only that there were rumours and the medical reports answer them (rule 4, careful with a real death).
- **Family (sample):** Senior says he had children but nothing is known of their mothers, and he had no wife. This conflicts with the Jamaica 55 profile ("Children: None"). **The game says only that he never married and leaves the rest out.**
- **Slips in the sample to watch.** Senior writes that he died "at the age of 56": he was 55 (born 26 October 1911, died 11 April 1967). She also says he held office "seven weeks".

## Still to read or check before writing a script

1. **Hartley Neita, *Jamaica's Forgotten Prime Minister: Donald Sangster* (2012).** See "The book" below: the text is not online, so someone has to get a copy. Everything in the Observer pieces comes from it.
2. **The Daily Gleaner, April 1967** at the NLJ (titles seen in their list: "Sangster goes to final sleep", 12 Apr; "Final farewell said in Montreal", 13 Apr; "Beneath the green willows they buried a nation's hero", 18 Apr; "List of mourners at Sir Donald's funeral", 18 Apr). Not read yet: titles only.
3. **Who flew with him to Montreal, who spoke at the funeral.** Not found in any page read. The Cabinet sent the health minister, Dr Herbert Eldemire, and Hugh Shearer to check on him (Observer 2013).
4. **A Hanover or Westmoreland link.** None was found (an early guess of mine, not from a source). All sources put his roots in St Elizabeth (Munro College, Black River, Fullerswood) and his seat in Clarendon.
5. **Photographs for faces and clothes** (rule 3): Sangster at Palisadoes in August 1962 is already listed in `docs/games/independence/photos.md` (item 4342) and `docs/games/independence/sources/`.
6. **Olive Senior's introduction to the biography** is quoted in the Observer 2016 piece ("the failure to even mark his birthday each year"). The game's last chapter could use it: **VERIFY** in the book.
7. **Honours:** Wikipedia says "ON GCVO". The JIS booklet says Knight Commander of the Royal Victorian Order (KCVO), conferred on 7 April 1967. Use the JIS booklet. Whether he also holds the Order of the Nation (ON) is not shown in any source read: **VERIFY**.
8. **Why the Wikipedia page cannot be used alone:** it gives 1944 as a win and 23 February for the swearing-in, against the JIS booklet and other sources (table above), and it says the haemorrhage came "less than two weeks" after the first Cabinet meeting while also giving 18 March.

## Places, clothes and the record of March and April 1967 (research, 8 December 2026)

Two research passes on 8 December 2026. "Seen" means the photo or scan was looked at; otherwise only the page text says it. National Library of Jamaica (NLJ) images need the library's permission to reproduce: the game models from them and does not show them.

### Budgets
- **1962:** Sangster's first Budget as Finance Minister was a short "stocktaking Budget" (Gleaner feature, search summary).
- **10 April 1963:** his first full Budget, "Jamaica's biggest Budget to date", over £55 million (Gleaner "This Day in Our Past", 10 April 2018, paywalled; seen only as a search summary: **VERIFY**). Chapter 1 is set here, in April 1963, not mid 1962.
- He wrote his Budgets in seclusion at Newcastle (Observer, Gleaner). In 1967 he was taken ill there on 18 March while examining the 1967 to 1968 proposals (JIS fact sheet, `nlj.gov.jm/wp-content/uploads/2017/05/bn_sangster_db_035.pdf`).

### Gordon House, 81 Duke Street (chapter 1)
- Opened Wednesday 26 October 1960, built 1959 to 1960, named for George William Gordon (hanged at Morant Bay on 23 October 1865 after the rebellion; named a National Hero in 1969: JNHT, National Heroes). Two storeys, L-shaped round a parking court, one chamber (JNHT; Wikipedia). No architect is named.
- **Outside, seen** (NLJ items 511 and 512, undated, 1960s cars; the 1962 Independence 1/6 stamp, NLJ 1084; the 1964 Commonwealth Parliamentary Conference 3d stamp, Commons, CC BY 2.0): a white modernist concrete block. The long upper storey is a grid of tall frames filled with patterned concrete breeze-block screens, with strips of clerestory windows above and below. It stands out over a set-back ground floor on square piers with railings between them. A solid white end wall at the corner, a glazed wing with bands of grid windows, a thin flagpole on the roof, a bracket street lamp, poles and wires, a low wall with railings, a painted board at the corner ("THE HOUSE OF REPRESENTATIVES", hard to read).
- **Chamber, seen:** NLJ 584 "Maces of Jamaica in Gordon House" (two silver maces with crown heads on a wood-topped table with pale panelled sides; desks with dark tops and light fronts behind; panelling). NLJ 1966 (a long curved desk with a pale top and raised edge, chairs with tubular arms, a plain floor). A 2005 photo (Commons "Parliament.jm.jpg", public domain): cream desk fronts with wood tops, warm brown vertical-board panelling under a public gallery that runs round the room, white upper walls, white globe pendants, portraits. The 2005 fittings may differ from 1963, so the game uses the 1960s photos first.
- **The mace** (JIS, `jis.gov.jm/?p=150584`): silver, 5 ft 6 in long, ordered by the House of Assembly in 1786, arrived 1787. The Marshal carries it in ahead of the Speaker; it lies on the Table while the House sits, and under it in Committee.
- **Dress at an opening of Parliament** (NLJ 7955, seen, undated): Sangster in a pale three-piece suit, pale top hat and glasses; Shearer in a pale suit; a man in a long white wig; police and soldiers in white tunics. The Speaker's wig and gown were still worn then and fell out of use later (Observer 2016). What the Marshal wore in the 1960s: **not found**.
- **Police, seen** (NLJ 7676, 1960s postcard): white spiked helmet with chin strap, white tunic, dark belt, dark trousers with a broad stripe, black shoes.

### Ministry of Finance (chapter 1)
- **Where it was in 1962 to 1967: not found.** It is now at 30 National Heroes Circle; the colonial Treasury on Harbour Street was pulled down in 1923. So the office in the game is a general picture, said so on its journal page, until a Gleaner search or the Jamaica Archives gives the address.
- Office things: the Lagomarsino Numeria mechanical calculator was "popular ... including Jamaica" in the 1960s (Gleaner, 1 June 2025, with a National Museum Jamaica photo). Typewriter makes, fans and louvres: general period guesses, not sourced.
- **Clothes, seen** (NLJ 1062, "R.J.R. personalities, 60s", radio staff): men in white shirts, mostly short-sleeved, thin dark ties, dark trousers, short neat hair, one in a jacket; women in knee-length dresses, sleeveless or short-sleeved, one polka dot, bouffant hair. Sangster at his desk (JIS fact sheet portrait, seen): dark suit, white shirt, dark tie, dark-rimmed glasses, a fountain pen and a desk pen set.
- His secretary of 25 years was **Miss Lilla Patrick** (Gleaner, 18 April 1967, seen). Real; if she appears, only imagined everyday words, flagged.

### Black River, June 1933 (the flashback film in chapter 1)
- **Where it is:** a coastal town at the mouth of the Black River, on the south coast of St Elizabeth, with the sea along its south side and the hills inland. The film puts the sea behind the shops across the street and low hills behind the parish building (owner, 8 December 2026: "based on location.. a more accurate background").
- **The port:** in the 18th and 19th centuries Black River was a busy seaport for logwood, floated down the river and shipped to England for dyes, and for rum, pimento and hides. Logwood lost its importance early in the 20th century, when synthetic dyes came in (Wikipedia, "Black River, Jamaica", and fiwiroots.com/blackriver/history.html; to check against the JNHT). So the small wharf, the stacked logwood and the one schooner at anchor in the film show a smaller trade by 1933. They are a general picture, not a known wharf.
- **The flag:** Jamaica was a British colony until 6 August 1962, so the parish building flies the Union Jack (owner asked, 8 December 2026).
- **Stand-ins, said so here:** the parish building (brick ground storey, painted boards above, a hipped roof painted red oxide), the board shops and their names (DRY GOODS, BAKERY, and so on: general names of the time, not real firms), the houses behind, the electric poles (one page says Black River was lit by electricity in 1893; not confirmed, and the poles are a general picture either way), the polling notice, the mule and cart, the market women, the crowd and the young Sangster. No photograph of the day has been found.

### Vale Royal, Jamaica House, King's House
- **Vale Royal** (OPM): built 1694 as Prospect Pen; bought by the government 1928 to 1929; on **11 December 1962 the House approved it as the official residence of the Minister of Finance**. When he fell ill he was taken there. Only a modern photo was found (white timber house, two-storey centre with a gabled coat of arms and a small lookout, lattice verandas, fretwork gables, a round drive with a fountain and royal palms).
- **Jamaica House** (OPM): approved 10 February 1963, designed by Lloyd Shearer and Marvin Goodman, built 1963; the Bustamantes lived there July 1964 to 1967. Two parallel two-storey wings joined by a first-floor bridge, a portico faced in grey-green marble. Banquet Hall with the Arms carved by Christopher Gonzalez, pineapple plaques by Alvin Marriott, a T-shaped table for 36. An early black and white photo seen: long flat-roofed block, deep eaves, tall windows, royal palms.
- **King's House:** he took the oath there on Wednesday 22 February 1967 and received his instruments of appointment from the Governor-General, Sir Clifford Campbell (Gleaner, "It happened this week", 24 February 2016). The room is not named. Built 1908 by Nicholson and Corlette.

### The illness and death (Gleaner clippings at NLJ, seen; index `nlj.gov.jm/project/rt-hon-sir-donald-sangster-1911-1967/`)
- **A bachelor.** "The 55-year-old bachelor lawyer" (Gleaner, 12 April 1967); he lived "a simple bachelor's life" at the Melrose Hotel (Gleaner, 18 April). There is no Lady Sangster.
- Taken ill Saturday 18 March at Newcastle; examined by Dr A. L. McFarlane; taken to Vale Royal. Flown out the night of **Monday 20 March** on a special plane provided by the United States Government, with Dr Herbert Eldemire (Minister of Health), Drs McFarlane, Ronald Irvine and Roy Levy, Nurse Angelita Leiba and his aide Mr Andrew Abrahams. Treated at the Neuro from Tuesday 21 March. Subarachnoid haemorrhage.
- After he worsened on 23 March, the Acting Prime Minister D. C. Tavares and Hugh Shearer flew to his bedside; the government sent his aunt Mrs Iris Sangster and her son Dr Alfred Sangster. Hope on Easter Sunday, 26 March; worse from 1 April; in a coma from 1 April; died 12.45 pm, 11 April, "attended by a team of medical specialists".
- **Montreal, 12 to 13 April** (AP in the Gleaner): he lay in state at Christ Church Cathedral, a white flower-covered coffin, candles, five Canadian servicemen with arms reversed, two RCMP at the door; black-veiled women of Montreal's West Indian community filed past. Red-jacketed Jamaican soldiers escorted the coffin to an RCAF Yukon, which left about 1 am for Montego Bay.
- **Jamaica:** lay in state at Mountainside and Chapelton Anglican churches (police estimates 10,000 and 40,000), then Kingston Parish Church, with queues down King Street to Barry Street and Temple Lane (Observer 2018).
- **Funeral, Monday 17 April, 3 pm** (Gleaner): the casket on a black catafalque under the Jamaican flag, his insignia on a black velvet cushion, white lilies, four tall white candles. A gun carriage along East Queen Street and Duke Street, past Gordon House, to George VI Memorial Park, "beneath the green willows". A 56-gun salute and the Last Post. The paper says about a quarter of a million people came (one source). Chief mourners: his family and Miss Lilla Patrick. Bearers of the Jamaica Regiment in scarlet tunics and white belts; officers in white with black armbands. A Gleaner 2025 photo page shows an open casket: **not used** (owner: covered coffin at a distance).

### The typewriter and the adding machine (chapter 1, 11 December 2026)
Owner, 11 December 2026: "she is not typing.. the paper is already out.. and this needs more interesting, smooth camera work. This scene and the one with the adding machine." Both close-ups now have several angles, a slow creep on each, joined by clean cuts on the story lines (`engine/lookshot.js` `cuts`).
- **Typing:** the last page starts with three lines typed and the top of the sheet just over the roller (the rest is round the roller, out of sight). Six more lines are typed: the marks appear a letter at a time as the carriage steps along, the bell rings, the carriage slides back and the sheet comes up a line, each line with its own keys and bell. The angles: past her right shoulder to the keys and carriage, over her shoulder to the page at the roller, across the machine to her face, then the desk.
- **Her hands (12 December 2026).** Miss Gayle types with Mixamo's "Typing", which the owner uploaded (`SitType` in the library). The clip was made on a Mixamo character of its own, so the retarget keeps each of our bones' own roll (her fingers were crooked without it) and scales the hips to her size, and her legs are held in `SitIdle`'s still pose so her feet stay on the floor (`tools/anims/still_legs.mjs`). To fit her hands, her desk is a typing desk at 26 inches (0.665 m, lower than a clerk's), and the typewriter is a full office machine, 15% larger than before, 2 cm further from her. Looked at in the game from the front, three-quarter, both sides and behind, and at four moments from above, low at the side, low in front and close at three-quarter: her fingertips rest on the keys and her feet are on the floor. One small fault is still visible: at one moment a front key shows through her right index finger in the low side view.
- **The office chairs** (`O.swivelChair`, every swivel chair in the game): rebuilt on 12 December 2026 with two back posts from the seat, a rail under and over the back, a bowed back of five staves, a leather seat pad and an iron plate on the screw column. The back used to float above the seat with nothing holding it.
- **Adding machine:** the seven keys of £4,317 12s 6d go down one by one and stay down, the crank goes round twice and the wheels roll up to the total. The angles: the keys from the front, the crank from its own side, the window of wheels close, then the desk and the ledgers.

### Between the mace and the Budget (chapter 1, 11 December 2026)
Owner: "right before this scene.. i should be able to do one task and look at the mace. from one cinematic to another.. can feel a little jarring". After the mace close-up the player now carries a copy of the speech from the officials' box to Mr Sangster's bench desk (step 25, task `speech63`); the film starts after that. Before, the film began while the camera was still easing back from the mace, and the player's own view (the officials' box front) showed under the first caption.

### The burial, George VI Memorial Park (chapter 7, checked 10 December 2026)
The funeral film now cuts from the church street to a graveside in the park (`church()` in `src/places2.js`, the park block at z -140). It was checked against these photographs of 17 April 1967:
- Gleaner photo flashback, 25 April 2025: https://past.jamaica-gleaner.com/article/esponsored/20250425/photo-flashback-snapshots-funeral-sir-donald-sangster (the bearers with the flag-covered coffin; the clergy at microphones; the crowd).
- NLJ Digital Collection: https://nljdigital.nlj.gov.jm/items/show/2208 and its full-size images (the vault and the wreaths).
- The park's history: Gleaner, "Evolution of National Heroes Park" (18 October 2020) and "The ground where our heroes rest" (9 August 2026); JNHT, National Heroes Park.

What the scene shows, from those:
- **A sunken vault** lined in pale concrete with a slab edge, the flag-covered coffin resting on a lowering frame of rails over it. No tent. Wreaths laid on the ground round it, and one on an easel.
- **Clergy** in white surplices over black cassocks at the head of the grave, with two microphone stands (the photo shows them speaking into microphones). Named in the reports: Bishop P. W. Gibson, Archdeacon E. L. Maxwell, Bishop Cyril Swaby, Rabbi Bernard Hooker, Rev M. E. W. Sawyers. The five in the game are not named and have no words.
- **Bearers of the Jamaica Regiment** in line on the far side, a bugler at their end for the Last Post.
- **The crowd behind ropes**, with schoolgirls in white among them.
- **Dry, patchy grass and casuarina trees.** "Beneath the green willows" in the Gleaner headline reads as a figure of speech: the photographs show casuarinas, so the game plants casuarinas, not willows.
- **The Cenotaph** at a distance (moved to the park in 1953). Garvey's tomb (1964) stood in the park too but is not in the frame. The National Heroes Shrine, the white raised slab over Sangster's grave and the name National Heroes Park all came later (the Shrine and the name in 1973), so none of them is shown.

Stand-ins and open questions (rule 3):
- **The tunic colour.** The Gleaner text says scarlet tunics and white belts; in the bearers photograph the tunics look light, perhaps khaki. The game follows the text: the borrowed 1966 police body (`sel_police66`) in scarlet with white belts, until the owner decides. To do.
- **The 56-gun salute** is in the Gleaner text but no photograph shows the guns. Since 12 December 2026 the film shows two general field guns of the Jamaica Regiment beyond the crowd, each with a gunner, and a puff of smoke from the muzzle with each shot, so the salute the caption names is seen. They are not a copy of a named type, and where they really stood is not known: a stand-in. To do.
- **The clergy bodies** are borrowed suits (`man_suit`, `sg_mp63a/b/c`, `sg_clerk63`) recoloured white over black (their full bodies, since the crowd copies merge the clothes into one colour sheet), a stand-in for real surplices.
- **The bugler** raises his bugle to his lips for the Last Post (`toLips` in `engine/grip.js`, 12 December 2026); before that he held it at his side, as no clip plays one. The film's bugle shot is now taken from his right front.
- **The gun carriage** in the street part of the film is a two-wheeled cart (`prop_handcart`), not a modelled gun carriage: a stand-in. To do.

### The Neuro, Montreal (chapter 5)
- Opened 27 September 1934, 3801 University Street; McConnell wing 1952 to 1953. Grey squared stone with stepped gables, matching the Royal Victoria Hospital; a battlemented bridge over University Street. **Only the foyer is Art Deco** (McGill). Best exterior photo, seen: McGill University Archives PR039958 (winter, cars of about 1957 to 1962; round-arched entrance, sash windows with air-conditioners, "Ambulance entrance" sign, railings, deep snow).
- 1966 to 1967 Annual Report (seen): nurses in white dresses, mostly short sleeves, white caps of several styles (one per nursing school), white stockings and shoes, some dark cardigans. Wards named by floor ("2 North"). **No intensive care unit yet.** Director Dr Theodore Rasmussen. No source names his doctors. No 1960s ward photo found: the ward is a general picture.
- Weather (Environment Canada, Dorval): 20 to 21 March, 23 to 25 cm of snow on the ground, light snow, low -11.7 C. 11 April: high 1.7 C, low -7.8 C, dry, no snow on the ground.

## Sources read

- **Jamaica Information Service, "Sir Donald Burns Sangster 1911-1967" (Facts on Jamaica), NLJ copy:** https://nlj.gov.jm/wp-content/uploads/2017/05/bn_sangster_db_035.pdf (best single source: exact days and the 12.45 pm time of death)
- NLJ profile: https://nlj.gov.jm/project/rt-hon-sir-donald-sangster-1911-1967/ (its body text says he died on 5 April; the header, and every other source, say 11 April)
- Jamaica Observer, Michael Burke, 10 Apr 2013, "The forgotten Prime Minister died 46 years ago": https://jamaicaobserver.com/2013/04/10/the-forgotten-prime-minister-died-46-years-ago
- Jamaica Observer, Lance Neita, 14 Nov 2013, "A lesson in succession planning": https://www.jamaicaobserver.com/2013/11/14/a-lesson-in-succession-planning/
- Jamaica Observer, Lance Neita, 25 Nov 2016, "Sir Donald Sangster: from local government to Prime Minister": https://jamaicaobserver.com/columns/sir-donald-sangster-from-local-government-to-prime-minister
- Gleaner, 3 Sep 2007: https://old.jamaica-gleaner.com/gleaner/20070903/flair/flair3.html
- Gleaner book review, 2 Sep 2012: https://past.jamaica-gleaner.com/gleaner/20120902/arts/arts4.html
- Caribbean National Weekly, 7 Jul 2022: https://www.caribbeannationalweekly.com/posts/sir-donald-sangster-the-quiet-gentleman-was-jamaicas-shortest-serving-prime-minister
- Encyclopedia.com (Obika Gray): https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/sangster-donald
- Jamaica 55 profile: https://jamaica55.gov.jm/pm_profiles/sir-donald-sangster/ (gives his age at death as 51, which is wrong)
- Jamaicans.com, "On this day": https://jamaicans.com/?p=120770
- Wikipedia: https://en.wikipedia.org/wiki/Donald_Sangster (secondary: used only where another source agrees)
- In the repo: `docs/games/independence/sources/` (Sangster at the stadium lights, the Consultative Committee, the $100 and $5,000 notes).

**Black River, 1933, the cart** (16 December 2026): the mule faced the cart; it now faces away from it, between the shafts, as the owner asked. The town's grass is short wild grass, and the school, the churchyard and the present-day veranda are mown (`LAWN`).
