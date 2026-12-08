# Independence: Lowering the Flag, 1962

**Status: first playable build, chapters 1 to 3 of 8, on the menu (8 December 2026, owner: "build this game so it shows on the menu so i can test as we go on").** Folder `games/independence/`, save key `independence-save-v1`. Built from Mr Brown's UI, details and props files (copied: performance changes made to Mr Brown after 8 December 2026 do not carry over until copied again). Chapters 4 to 8 (stadium, midnight, Monday morning, seven years, 2027) are not built.

**Built:** a Kingston street of five houses a side (plaster with a clay hip roof, painted board with a shingle gable, 1950s flat-roof block house), garden walls, gates, flower beds, a Morris Oxford, utility poles, a dog, a bicycle, a print shop on the north side; Trevor's paper to Grandma, the neighbours' hopes and worries board, the 1938 memory, the bells film, the front page look, the press, the flag story, the painting of the flag, the anthem look. Place audit 0 in all three chapters; the autoplayer reaches stage 34.

**Stand-ins and work to do:** the street is a general Kingston street, not modelled on a real one (rule 3); the press is the shop counter and a radio only; Cliff has no Scout uniform; the bells film is a high shot over the town, not the island flight; the 1938 memory has no crowd; the newspaper page is invented ("made up for the game"); no character voices; the anthem recording (`jamaica-anthem-instrumental-both-verses.mp3`, 109 s, approved by the owner) is not yet in the game; scores `story` and `dusk` named by the looks are not in `site/scores/`; the title intro (`independence-intro.mp3`, Narrator, curious, -19.4 LUFS) has not been listened to by a person. **Settled (owner, 8 December 2026):** the story has variety of places, not one street. Built: the middle-class home street (`street.js`) and a downtown town centre (`town.js`, with the printery in `shop.js`), joined by a fade. Chapter 2 and the shop half of chapter 3 are downtown; chapters 1, 3 (end) and 6 are on the street. Aunty Pearl (market higgler) and Mr Gayle (bank clerk) give the lower-class and middle-class views downtown. **Still to build:** the lower-class yard (chapter 3 visit, chapter 4 radio yard), the town again in chapter 7, and the story text still says "lane" in `script.md` and the chapter 1 to 3 dialogue file (Mum "sews" there too; in the game she is a teacher).

Every fact below is marked as read at source, or as a lead to verify. Where a line says "verify", do not write it into dialogue or a journal page until it is checked (owner rule 3).

## Owner decisions so far

- Bustamante and Norman Manley **appear** and **can speak**, including in the stadium (owner, 24 November 2026). See "How the leaders appear".
- The **1938 memory stays a short playable scene** inside chapter 1 (owner, 24 November 2026).
- The story may run **longer than 5 to 6 August 1962**, back through 1938 and the Federation vote, "if needs be" (owner, 24 November 2026).
- **The player is a boy** (owner, 8 December 2026: "make player boy, not girl.. we have alot of girl characters"). Working name **Trevor**, about 10.
- **Trevor is at the stadium as the helper of his older cousin, a Boy Scout usher** (owner, 8 December 2026).
- **"Hopes and worries" is the through-line** (owner, 8 December 2026).
- **The money change from pounds, shillings and pence to dollars is shown in the story** (owner, 8 December 2026).
- **Other changes in culture are shown too, not just money** (owner, 8 December 2026: "not just money.. anything else in culture").
- **Some things still remain today, and the government's talk of leaving the monarchy gets a mention** (owner, 8 December 2026). The sources say there has been talk and a bill, **no referendum on the Crown yet**: the game says exactly that. See "Still here".

## Idea

Independence told through one fictional Kingston family, as Selassie 1966 and Windrush are. The player lives toward the night of 5 to 6 August 1962 and then past it. Real leaders appear, but the child's eye stays at the centre. Audience: all ages, no violence in the main story.

The family (all fictional, said so in their journal pages):

- **Trevor**, about 10, the player.
- **Grandma Cissie**, who remembers 1938.
- **Mum**, a primary-school teacher (a middle-class family of 1962: Dad is a civil-service clerk who is at work, offstage), and **Uncle Roy**, Mum's brother, who owns a small print and sign shop downtown.
- **Cousin Cliff**, about 15, a Boy Scout chosen as an usher at the National Stadium.
- Neighbours chosen later. No one is a real person's relative.

## Play and feel (owner, 24 November 2026)

"We need cinematic, game play, interactive story, not too much busy work, but engaging fun, with memorable visual scenes." This sets the shape of every chapter (rules 13 and 14):

- **Cinematic first.** Each chapter has one memorable scene the player remembers by picture, played as a directed close-up with black bars, a gliding camera, sound and short story lines (`engine/lookshot.js`).
- **Interactive, not chores.** Two or three meaningful things to do per chapter, each with a visible result in the world and a payoff in the story. Cut any fetch, carry or talk step that is only a button press.
- **Fun.** Short playful moments with real skill or surprise: painting the flag onto cloth and watching the bunting go up the lane, running a message through a crowd, singing the anthem line by line.

## The through-line: hopes and worries

In each chapter a neighbour or relative says one thing they hope for and one thing they worry about, in plain words. Trevor can keep one of each in his journal (a small choice, not a quiz). At the end, the dawn and the school yard play back what he kept, so the player sees that independence was a feeling mixed of both.

- The words are the fictional neighbours' own, so they may be imagined, and the journal says so. Real people never get a hope or a worry put in their mouth.
- Choices change Trevor's memory of the day, never the record, and never side with a party.
- Examples to write (plain, one idea each): a hope that the new flag will fly over a school Trevor can go to; a worry that prices will go up; a hope that a son abroad will come home to visit; a worry that the neighbours will quarrel over the vote. To be tuned against the sources, not copied.

## Chapters (eight; the full story is in `independence/script.md`)

The script has the pictures, the dialogue, the cinematics and the play for each chapter, with every fact marked read at source or lead. In short:

1. **The Paper on the Gate** (July 1962): the lane at dawn, the radios, the neighbours' argument, and Grandma's 1938 memory.
2. **The Night of the Bells** (19 September 1961 and the print shop): a flight over the whole island as the bells ring "from Negril Point to Morant Point", then both leaders' real words after the vote, and a close look at the real front page.
3. **Twenty-Three Colours**: the midnight debate on the flag as Roy tells it, then painting the cross and hanging the bunting; the anthem chosen, thrown out, and chosen again.
4. **The Boxing Night, and the Lights** (4 and 5 August): the fight on the radio; Trevor helps Cliff at the stadium and overhears the argument about the one minute of darkness.
5. **Midnight**: the Union Jack comes down, the lights go out for one minute, the flag rises; the neighbours' hopes and worries are heard in the dark.
6. **Monday Morning** (6 August): flag-raising, a planted tree and a souvenir mug at school; Miss Lou on the radio; bonfires on the peaks.
7. **Seven Years** (1962 to 1969): one fixed camera on the lane; television, music, dance and **Changeover Day**.
8. **Still Here** (2027, the 65th year): the tree has grown; what stayed, and the talk of leaving the monarchy.

Models, money and effects, with what is reused and what is truly new: `independence/models.md`. The story hangs on one fact the sources show: **independence was made in a rush, by people who argued**, so the game is lively and true.

## What changed (chapter 7)

The idea: **one fixed camera on the lane**, the same spot as chapter 6's dawn, and the years change round it. Each stop has one thing to do and one thing to see (rule 14). Read at source means in `sources/`; leads are in `notes/record.md` and must be read before they are written.

| Year | What the lane shows | Play | Status |
|---|---|---|---|
| Aug 1962 | Paper flags, then the old coins: pounds, shillings, pence (twenty shillings to the pound, twelve pence to the shilling, a farthing a quarter of a penny) | Count out a child's change in old money at the shop counter. A close look at the coins (rule 13) | Money READ |
| 1963 | The first television in the yard: neighbours crowd round. JBC began in 1959; its television began on 6 August 1963 or 4 August (sources differ) | Find a good spot, help turn the aerial | LEAD |
| 1963 to 1964 | A dance in the yard with original ska-style music. **No real song** (as `soundsystem.md`) | A short rhythm moment | LEAD |
| 1962 on | The National Dance Theatre Company forms around the independence gala. Trevor sees a dancer at the school | A close-up look | LEAD |
| 1969 | **Changeover Day, Monday 8 September**: dollars and cents. Five new coins show the 1962 national symbols (doctor bird, blue mahoe, lignum vitae, crocodile, ackee); notes show Bustamante, Bogle, Gordon, Garvey | The same shop counter: count out the same change in new money, then see the doctor bird on the coin | Money READ |
| Oct 1969 | First Heroes Day (20 October 1969, not 1964: sources say) | A short card | LEAD |

- **Why it matters for the story:** independence did not change the money. The flag changed in 1962, the pound stayed until 1969, and the new coins carried the symbols chosen in 1962. This shows that independence went on being built.
- **The reasons for decimalising** are not yet known (the Select Committee's report, 30 January 1968). The game does not guess them. Open research.
- **Helping people learn the new money**: Louise Bennett, Eric Coverley and Ranny Williams (NLJ). They appear only as a poster or a radio or film seen at a distance, with no invented words, unless the film's own words are read first.
- **Everyday prices** (JIS, remembered by people in later life) may be used attributed to a fictional neighbour: soap, a train ride, candy. They are memories, not facts.
- **Real objects** (rule 3): the 1961 notes (red 5s, purple 10s, green £1, blue £5, the Queen's picture), the pennies and half-pennies with the Jamaican arms (since 1869), the 1969 coins and notes. Modelled on sources; until then stand-ins, listed as work to do.

## Still here (chapter 8)

A school yard in 2027, the 65th year. Old Trevor, with a grandchild, sees what stayed and what is still being decided. One close look at a coin or note today, then a plain card. No side taken (rule 5).

- **Still here from 1962** (to confirm at source): the flag, the anthem, "Out of Many, One People", the 6 August holiday, the National Stadium, the Parliament, the Governor-General, and the Privy Council in London as the last court.
- **The Crown.** The King is still Jamaica's head of state, represented by the Governor-General. **There has been talk in the government of leaving the monarchy, and a bill to make Jamaica a republic was tabled in December 2024, but it fell off the agenda in 2025 and no referendum has been held.** It would need two-thirds of both Houses, then a referendum. The two parties also differ on the final court (the Privy Council or the Caribbean Court of Justice). All this is from search summaries, **to read at source before it is written** (`notes/record.md`). The game says "talk" and "a bill", never "decided", and it must be rechecked on the day it ships because it is current news.
- **The first referendum** was the Federation vote in 1961, so the grandchild's question "what is a referendum?" has a real answer from Trevor's own life: he watched his uncle go to vote.
- **The player does not vote** on the Crown or anything real. The scene ends on the anthem and a child (rule 5).

## How the leaders appear

Rule 3 allows real people to say **imagined everyday words** that complete a scene if they fit the facts and what is known of the person, and the journal page says so. Garvey's game keeps to sourced words only. For two sitting politicians in a still-argued history, this game takes the careful middle:

- **Real words only for anything political**: a sourced line, quoted exactly, with its source on the journal page. No invented speeches, promises, arguments or "famous quotes".
- **Imagined words only for plain everyday moments** (a greeting, a thank-you, "Good evening"), kept short, and every one marked as imagined on the journal page.
- **Both leaders are shown fairly and in equal measure.** The two parties disagreed, and the game says that plainly and gently. No hero, no villain.
- **Rule 3 on looks**: each is modelled on photographs of that very person and period. Until then they are stand-ins and the doc says so. Bodies follow `docs/PEOPLE.md` and rule 15's full check.
- The Governor-General and the royal visitors appear only as far as photographs and accounts support, with no invented words.
- **Open: a sourced line for each leader.** None found yet. Without one, they speak only imagined everyday words.

## What the sources say so far

Read at source (saved in `sources/`):
- The independence day, 6 August 1962, and the celebrations from 30 July to 12 August: National Library of Jamaica.
- Sunday 5 August 1962, 11:59 pm: the stadium went dark for one minute with only the flagstaff lit; the Union Jack was lowered, the new flag hoisted to cheers and fireworks: NLJ. Princess Margaret represented the Queen, with the Earl of Snowdon: NLJ.
- The Observer's 2022 account: Scouts as ushers (Julian Templer opened her car door, Copeland Forbes took her to the Royal Box); Governor-General Sir Kenneth Blackburne, Prime Minister Sir Alexander Bustamante and Opposition leader Norman Manley were present; Blackburne and Bustamante went down to the field; "they lowered the Union Jack, then all the lights went out, and when they came back on the Jamaican flag was raised and the national anthem was played."
- The anthem: a public competition from September 1961; one entry was set aside, the NLJ says because its composer was English; words by Rev. Hugh Sherlock, music by Robert Lightbourne (NLJ).
- The flag: 23 colours suggested by the public, narrowed to three; the first approved design looked like another country's flag, and Florizel Glasspole suggested the diagonal cross (NLJ). A bipartisan committee of the House of Representatives designed it; current symbolism: "The sun shineth, the land is green and the people are strong and creative" (Office of the Prime Minister).

Leads, not yet read at source: the referendum on 19 September 1961 (about 54 per cent for leaving the Federation), the 1938 Kingston unrest, the founding dates of the two parties, the Parliament opening on 7 August.

## Rules specific to this game (proposed, owner to confirm)

1. Real politicians: sourced words for politics, imagined words only for everyday moments, journal says which.
2. Both parties fairly shown. The history is not a campaign.
3. The story is joyful **and** honest: hopes and worries, emigration (Windrush), unfinished business. Told gently (rule 4).
4. Everything modelled on sources: the flag, stadium, uniforms, Scout kit, buses, cars, bunting, radio, coins. Anything still a stand-in is listed here.
5. The player never takes a side in the real politics; choices change Trevor's memory, not the record.

## Links to other games

- **Windrush** (`windrush.md`): its 1962 London scenes run alongside.
- **Selassie 1966**: four years later, same Kingston lanes and shops. Do not recycle a scene that looks the same.
- **Nanny, Morant Bay, Garvey**: the long road to 1962 runs through these.
- **Port Royal**: its money sums are the model for the shop-counter scene.

## Next steps

1. Done: protagonist, Scout cousin and through-line (owner, 8 December 2026).
2. Read at source the leads in `notes/record.md` (the 1938 and 1961 facts, the culture rows, the Crown and the court question) and find the leaders' sourced lines.
3. Chapter-by-chapter script following `docs/CONTENT.md`.
4. Only then copy `games/_template/`, wire the audits before the first PR (rule 8), and add the menu card.


## Facts the game states (for the content lint, rule 3)

Each is read at source in `notes/record.md`: the referendum was on 19 September 1961 and the Daily Gleaner of 20 September 1961 printed the result, No 251,935 and Yes 216,400, with only four parishes voting yes. The House approved the flag on 20 June 1962 and the anthem on 19 July 1962 (Neita, Observer, 5 August 2012). The song competition began in 1961 and the Jamaica Observer ran "Last-minute rush for national symbols" in 2012.

## Looking at real photographs for the street (8 December 2026)

The owner: "please use some reference photos.. these walls etc that are like tables wont work". The street was rebuilt from three National Library of Jamaica photographs (looked at, not saved in the repo; permission is needed to reproduce them): NLJ 853 (a house in the Mona Heights middle income scheme, about 1960: low roof, deep carport, louvres, chain-link on a low base between square piers), NLJ 165 (a house in East Kingston: hipped roof, veranda, an iron railing on a low plastered base between tall capped piers, a scrolled iron gate) and NLJ 222 (Burrows Printery: a two-storey timber building over a louvred ground floor, sash windows with shutters, a corrugated-iron hip roof, a picket fence at the pavement). The garden boundaries are now low base plus iron railing (or chain link on the 1950s house) between capped piers, the gate has pickets and scrolls, and Uncle Roy's print shop has a shop hatch with a propped louvre flap and a sill instead of a counter. **Still stand-ins:** the colours, the exact houses, the layout (no real street), and the hatch (the printery photograph shows no hatch; shop hatches are common on Kingston shopfronts but this one is not modelled on a photograph of its own). Trees stand in four front gardens, not on the pavements (owner), and the audit now fails if a tree touches a power line.

## Loading and drawing less (checked against main, 8 December 2026)

The performance work on main (`docs/ENGINE.md`, "Load and draw less") was read before more was built. Independence follows it: the street's still scenery is joined with `batchStill` (with wires joined, test views left alone), 784 draw calls to 182 at the start and 436 to 138 mid-street, same picture; the engine's own changes (clouds, skin join, guide arrow, low copies) come with the merge. **To do when chapters 4 to 8 are added:** load only chapter 1's bodies before Start and the rest with `queued(name, 1)` (Mr Brown's `whenRest` in `main.js`), split `anim-clips.json` into `start` and `later`, batch each new place, and unload places that are far (`stepPlaces` or `placeKeeper` with `forget`). Today all seven people play in chapter 1, so there is nothing to defer yet.


## Two Kingstons: the split and the two perspectives (owner, 8 December 2026)

The owner chose the split ("I guess the split? i want the energy from the lower and middle class.. if we could see both perspectives in the chapters, great"). Where the story happens, and whose eyes it is seen through:

| Chapter | Place | Perspective |
|---|---|---|
| 1 The Paper on the Gate | the middle-class street (built) | Trevor's family and neighbours: jobs, pensions, school places, prices. **Grandma Cissie** carries the other Kingston: she worked in other people's houses for years and her memory of 1938 is a working-class one. The paper boy is a poor boy who sells papers. |
| 2 The Night of the Bells | **a town centre** (downtown corner, a new place to build): Uncle Roy's print shop on the corner, a market and a shopfront with a radio, a crowd of clerks, higglers, dockworkers and shop girls | both together in one crowd, listening to the vote; the street is only where Trevor goes home to |
| 3 Twenty-Three Colours | the middle-class street | the neighbours hang bunting; a **yard visit** (a lower-class tenement yard where Cissie's old friend lives) brings the flag cloth and hears the anthem sung there |
| 4 The Boxing Night and the Lights | the yard around a radio, then the stadium | the whole yard and the stadium crowd: both classes in the stands |
| 5 Midnight | the stadium | no class: everyone sings |
| 6 Monday Morning | the street and a school | the street at dawn; the school has children from both |
| 7 Seven Years | **the town centre** (the same corner, years going by) | television, Changeover Day at the same counter: how each Kingston met the new money |
| 8 Still Here | a school yard, 2027 | one yard |

What each Kingston hopes and worries about (imagined everyday worries that fit the record; the journal says so):

- **The middle-class street:** a place at a good school, the civil service becoming Jamaican, pensions, prices, will England still buy, will the grown-ups leave for England or Canada.
- **The yard (the other Kingston):** work, a fair wage, a place to live, a standpipe that runs, whether independence reaches them; Cissie's friend asks what is different on Monday.

Neither side is the villain, and the game does not say which was right: it shows both listening to the same radio. Reuse and builds this needs: the **town centre** (new: shopfronts on a downtown corner, the corner print shop moved there, trams are gone by 1962 so cars and buses) and the **yard** (a lower-class yard may reuse Mr Brown's yard style, the one place this game deliberately keeps from it, since it is the other perspective). Look at NLJ photographs first (rule 3): the town centre from the NLJ's King Street and Parade photographs of the early 1960s, the yard from NLJ and UCF slide records. Not built yet: chapters 4 to 8, the town centre and the yard.


## The yard (built 8 December 2026)
`games/independence/src/yard.js`: a general West Kingston tenement yard (two board houses under zinc, mixed zinc fence panels, standpipe, washing line, outdoor kitchen with a coal stove, a radio on a shelf, mango trees). Chapter 3 now has a yard visit as **stage 32**: Roy sends Trevor with the little painted flag to **Miss Vera**, a fictional laundress (hope: her grandson passes for a good school; worry: a flag will not put food in the pot). Stages after it moved up one (33 talk to Mum and Cliff at home, 34 the street sings, 35 end). Journal page "A yard in West Kingston" opens when you leave. Place audit: 0 issues; autoplayer reaches stage 35. **Still to do:** the chapter 4 radio yard (same place, redressed), a yard dog, a real yard photograph reference check for the washing and the kitchen, and Miss Vera's grandson as a person.
