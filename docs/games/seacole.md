# Mother Seacole (working title) (`games/seacole/`, design only)

A **Mature 13+** game (owner, 2 December 2026, answering "Which audience label": "Mature 13+") about Mary Seacole, the Jamaican-born "doctress" who nursed people through cholera and yellow fever in Jamaica and Panama and then went to the Crimean War on her own money to run the British Hotel and care for soldiers. The owner's aim for both new games: "fun, yet informative, rich and visually stunning. Follow the patterns of the other games, follow the rules of the engine."

**Status (2 December 2026): design and research only. No code, folder or menu card yet.** Nothing here goes live until the owner says so. Build it in `games/_seacole/` (the leading `_` keeps it off the deploy, `docs/NEW_GAME.md` step 3), and move it when it is ready. Mature 13+ games sit behind the dark Mature card on the menu, hidden from the Kids profile (`engine/mature.js`), with no warning card in the game (CLAUDE.md rule 4).

## Start here

1. Read `CLAUDE.md`, `docs/STANDARD.md`, and `docs/games/hutchinson.md` and `docs/games/morant-bay.md` (the other Mature 13+ story kits, and how they handle violence and the dead).
2. **Her own book is saved** in `docs/games/seacole/sources/seacole-wonderful-adventures-1857.txt` (*Wonderful Adventures of Mrs. Seacole in Many Lands*, 1857, public domain, the Project Gutenberg text, ebook 23031, fetched from the Internet Archive copy `wonderfuladventu23031gut` because gutenberg.org was down for maintenance on 2 December 2026; em and en dashes were changed to hyphens, repo rule 1). Quote it by chapter and the line numbers in that file. The Sara Salih edition (Penguin, 2005) is not used and not copied: it is a modern copyright text.
3. The facts and where each comes from: `docs/games/seacole/notes/record.md`.

## What is checked, and what is not (2 December 2026)

**Read at source, in her own book (the 1857 text):**
- She was born in Kingston, "some time in the present century", and gives no date. She is "a Creole" with "good Scotch blood", her father "a soldier, of an old Scotch family". Her mother "kept a boarding-house in Kingston" and "was, like very many of the Creole women, an admirable doctress", in repute with officers of both services (ch. I, lines 286 to 330).
- As a child she doctored her doll, then dogs and cats, then herself. From about twelve she helped her mother nurse "invalid officers or their wives" from "the adjacent camp at Up-Park, or the military station at Newcastle" (ch. I, lines 330 to 350). The scenes of Up-Park Camp and Newcastle can be built from that.
- She went to London twice and came home; on the second voyage the ship "Velusia" caught fire on the day after Christmas and another ship's sight put it out (ch. I). She also went to New Providence (shells), Haiti and Cuba (ch. I). She nursed her patroness in her last illness, married Mr Seacole, set up a store at Black River, and he died within a month of their return to her mother's house in Kingston (ch. I).
- Struggles for life, the cholera in Jamaica, her journey to Panama: Chagres, Navy Bay, Gatun, Gorgona and Cruces (ch. II). Cruces: "the Independent Hotel", a table d'hote, the cholera, "the yellow doctress", the burying parties, her own attack of cholera (ch. III and IV, lines 910 to 1220). She takes a hotel in Cruces (ch. V), moves to Gorgona (ch. VI), returns to Jamaica for the yellow fever (ch. VII, lines 1910 to 2020), then a store at Navy Bay and gold fever at Escribanos (ch. VII).
- In England she tried the War Office, then "Mrs. H----", then Miss Nightingale's companions and the Crimean Fund, and was refused. She asks herself whether "American prejudices against colour" had "some root here", and weeps (ch. VIII, lines 2470 to 2515). She forms "Day and Martin" with Mr Day and sails for Turkey (ch. VIII). She meets Miss Nightingale at Scutari (ch. IX, lines 2825 onward) and writes "Subsequently I saw much of Miss Nightingale, at Balaclava" (line 2874).
- Balaclava, the sick wharf, "Jew Johnny", the robbers, Spring Hill as the site, the British Hotel (ch. X to XII, lines 2879 to 3500), "Mother Seacole" (line 3503: "get everything at Mother Seacole's, from an anchor down to a needle"), her work in the Crimea (ch. XIII), her customers (ch. XIV), under fire at the Redan on 18 June 1855 and at the Tchernaya (ch. XVI), Sebastopol after its fall (ch. XVII).
- **Crimean races (ch. XVIII, lines 5446 to 5500):** she was "present, in the character of cantiniere, at all the more important meetings", her mule cart overturned on the track by the Tchernaya, and she used her tent as a surgery for a "Captain D----". This links to the Jamaican horse racing game (`docs/games/horse-racing.md`) and is a lively, true scene for chapter 4 below.
- Home (ch. XIX) and her Conclusion.

**From secondary sources, to check at source before use** (search results, 2 December 2026): born 23 November 1805 (some sources say 1805 to 1810), as Mary Jane Grant; married Edwin Horatio Hamilton Seacole on 10 November 1836 (Kingston), he died 1844, her mother 1846; the British Hotel opened in 1855; declared bankrupt on 7 November 1856, followed by public appeals in *The Times* and *Punch*; the book appeared in 1857; she died on 14 May 1881 in Paddington, London; the Jamaican Order of Merit in 1990 or 1991 (**sources disagree**); the statue at St Thomas' Hospital, London, unveiled in June 2016. The name **Blundell Hall** and the address 7 East Street (Kingston) appear on Wikipedia but not in the 1857 text: **to check; the game uses "her mother's boarding house" until a second source is read**. The year of the Jamaica cholera is "1850" in a school timeline only: **to check**.

## Rules for this game (proposed, for the owner to confirm)

1. **Her words are her own.** Mary Seacole speaks with lines taken from her book, labelled as hers in the journal, and imagined everyday words only where needed, marked "imagined" (owner's rule, 16 November 2026, and Garvey's rule on 29 November 2026). Nothing is added as a "famous quote". The title "Mother Seacole" is hers (line 3503).
2. **Mature 13+ in this game means** (owner, 22 November 2026, "Bodies, no wounds", CLAUDE.md rule 4): the dead and the dying may be seen still, covered or at a distance (the cholera at Cruces, the sick wharf at Balaclava); dread and threat; fire and shelling heard and seen at a distance; a little blood on a cloth. Never open wounds, gore, a close look at a body, or the moment of a death. **The player never harms anyone.** Mary Seacole herself is a nurse, not a fighter.
3. **Told gently, told honestly.** Her colour and the refusal in London (ch. VIII) are in her own words and are shown, not softened: she does not claim that prejudice was proved, and neither does the game. Panama's slavery and American prejudice, which she writes about (ch. VI, "Sympathy with American Slaves"), are told as she saw them.
4. **Contested points told fairly and simply** (as `docs/NEW_GAME.md` says of Garvey): the long argument over Mary Seacole and Florence Nightingale, her fame, her medical practice (herbal "doctress" cures, not modern medicine), her business and her bankruptcy, the 2016 statue. The journal's "Dig deeper" says what historians disagree on. The game shows both women doing needed work and does not make one the villain.
5. **Florence Nightingale is real.** She appears in the one scene her book records (Scutari, ch. IX) and later "at Balaclava". She speaks only short, imagined everyday words, flagged in her journal page. No quotations from Nightingale's letters are used until read at source.
6. **Other real people** (Mr Day, Soyer, Lord Raglan and others in the book) appear only as she wrote of them. "Mr Day" is Thomas Day (a relative's name is **to check**). Everyone else is a made-up background person, said so in the journal.
7. **Medicine told as she told it.** Her cures (for example her remedies for cholera) are described as what she did, never as advice. The journal says plainly that modern medicine is different and that people should see a doctor.
8. **Real wording for real things.** Her shop sign, "British Hotel", and the "Day and Martin" firm are real. Written signs use their real words.
9. Plain words for the audience (rule 2), no em dashes (rule 1), phones work (rule 5), skin in range (rule 9), one story-voice path (rules 17 and 18).

## Chapters (proposed, six; owner, 2 December 2026: "shorten the chapters to around 6 each")

1. **A doctress's daughter** (Kingston, about 1815 to 1850, years to check). Her mother's boarding house, the doll's "illnesses", helping with officers from Up-Park Camp, the ship that caught fire, married and widowed, then the cholera and yellow fever in Jamaica (dread and care, no bodies close up). Steps: look closely as she grinds and mixes a simple herb tea; look out over Kingston harbour at the stately ships she watched (a lookout, as Nanny Town's).
2. **The Isthmus** (Panama, about 1850 to 1851, to check). The river from Chagres, Cruces, the hotel and its travellers, the cholera and "the yellow doctress". A cinematic of the river and the mule trail. The gold fever at Escribanos is told in one short, lighter scene at the end.
3. **Refused** (London, 1854 to 1855). The doors she knocked on and what she wondered, in her words; then Day and Martin and the voyage to Turkey, with Scutari and Miss Nightingale on the way.
4. **Balaclava** (1855). The harbour and sick wharf, building the British Hotel at Spring Hill, "from an anchor down to a needle", the Crimean races (her ch. XVIII), the mule cart. The one lighter scene.
5. **Under fire** (the Redan, 18 June 1855, and the Tchernaya, 16 August 1855, dates to check). Taking tea, bandages and broth up the hill and across the field, seen from the edge, with no one hit on screen.
6. **Home and remembered** (1856 to now). Bankruptcy and the public appeals; the book of 1857; London and her death; Jamaica's honour; the statue; a gallery of her book's pages. The quiz.

## Making it fun and rich

- **Tasks, all story steps:** **Tasks are story steps, not added games** (owner, 2 December 2026: "the other 16 games give tasks that form part of the story ... I don't want to add actual games to them as that does not follow the established pattern"). Every task is one of the four step types of the story table (`engine/story.js`, as in `games/xaymaca/src/steps.js`): **talk** to a person, **carry** something and put it down, **look at or do** something as a close-up that changes what you see (rule 13), or a **cinematic** (a camera scene or card). No score, timer, rhythm game, builder, puzzle screen or drive is added. A race, a fight or a voyage is a cinematic. Each step earns its place (rule 14). Look closely as she mixes herbs; carry a tray through a crowded hotel, a bundle to the mule, bandages to the sick wharf; look at the shop shelves ("from an anchor down to a needle") as a close-up; look at the upset mule cart; talk at a hospital bedside. The ride up the hill and the fields are cinematics. No fighting.
- **Looks:** the cinematic scenes the book describes: ships leaving Kingston, the Chagres river and its green walls, Cruces' crowded street at night, a Constantinople skyline, Balaclava's harbour and the sick wharf, the wooden British Hotel on Spring Hill, the Redan's smoke across the valley. Each model needs sources (rule 3): Panama river boats, Cruces buildings, the Crimean hut and store (the British Hotel was "an iron house" with a large store: **to check** against the book and photographs by Roger Fenton, 1855, public domain).
- **People:** Victorian and 1850s costumes (crinolines, uniforms of the 97th Foot, the Rifle Brigade, Turkish soldiers, Zouaves) as new recipes in `tools/seacole/people/`, built with the shared builder (`docs/PEOPLE.md`). Every body is checked from four sides (rule 15). Mary Seacole's own look is built from the accepted portrait of her (the Albert Charles Challen portrait of about 1869 is the one most often shown): the owner confirms the likeness first, as for Bogle and Gordon (`docs/games/morant-bay/notes/likeness-decisions.md`).
- **Horse and mule:** the shared mule and horse (`engine/mule.js`, `engine/beasts.js`) with the mule cart, and the horse racing game's gallop clip for the Crimean races.
- **Music (rule 16):** a calm bed under the cholera and the sick wharf, a lighter bed for the races, a drum and bugle at distance for the hill. Never a tune that cheers over a death.

## Models

Sketchfab leads (CC0 and CC BY only, none downloaded yet): `docs/plans/new-games-models.md`.

## Decisions for the owner

1. **Name.** "Mother Seacole" is a working title. Other ideas: "The Yellow Doctress", "The British Hotel", "Wonderful Adventures".
2. **Her likeness.** Which portrait to model (the Challen portrait, or the 2016 statue sculpted by Martin Jennings, a copyright image).
3. **The Nightingale scene.** How much to give it, since the book is brief and the story has become a debate.
4. **Whether to end at the statue** (and its argument) or at Jamaica's honour.
5. **Who reviews it:** a historian of her life, a Jamaican nursing body or the Seacole Trust, as the owner chooses.

## Wiring and checks (before any PR)

Audits `?test=audit`, `?test=held`, `?test=layout`, `?test=cloth`, `?test=walkers`, `?test=skin`, the controls test (`npm test`), the story-voice test, the autoplayer, the phone layout, the Mature profile test (`engine/mature.js`: stop for a Kids device), and full character sheets for every body (rule 15). Menu card, thumbnail and cast at the end.
