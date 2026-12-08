# Independence: Lowering the Flag, 1962

**Status: design only (updated 8 December 2026). No code, no folder, nothing on the menu.** Working title. Folder and save namespace when built: `independence` (`independence-save-v1`). Start from `games/_template/` (`docs/NEW_GAME.md`). Research record and saved sources: `docs/games/independence/notes/record.md` and `docs/games/independence/sources/`. Story as it would play: `docs/games/independence/script.md`. Models, money and effects: `docs/games/independence/models.md`.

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
- **Mum**, who sews, and **Uncle Roy**, who works at a print shop and paints signs.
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
