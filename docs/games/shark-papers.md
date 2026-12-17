# The Shark Papers, 1799 (`games/shark-papers/`)

> **Update, 28 November 2026:** the Watch / Read card ("opt-in card", "Read what happened instead") described in this page is **off in every game**, Tivoli included. Scenes play at once; the warning is the Mature 13+ label on the menu and the Mature profile (`CLAUDE.md` rule 4, `engine/scene-warning.js`, `SHOW_CARD = false`). Read the card text below as the earlier design.

An all-ages mystery (owner, 22 November 2026: it takes Tivoli's place in the Kids lineup). Facts from a research pass on 22 November 2026.

**Checked at source, 22 November 2026.** Fitton's own account was read at source: "Editor's Portfolio", The United Service Journal and Naval and Military Magazine, 1835, Part 1, February number, pages 276 to 278 (scan and OCR text at https://archive.org/details/in.ernet.dli.2015.21617 ; the passage begins "In the Admiralty Court at Jamaica"). What it says is under "Fitton's own account" below. Edgar K. Thompson, "Tale of the Nancy Brig", The Mariner's Mirror 56:1 (1970), pages 97 to 104 (https://doi.org/10.1080/00253359.1970.10658518) exists, but it is behind a paywall and could **not** be read; nothing in the game rests on it alone. The other facts below were first found in the podcast transcript https://poisonroom.com/transcripts/episode-6-the-shark-papers/ and the sources listed at the end. Frank Cundall's "Historic Jamaica" does not mention the story.

**Status, 22 November 2026 (enrichment pass): built, richer, on the menu.** Four chapters in three places (the deck of the Ferret at sea, the quay at Port Royal, the court room in Kingston), eight bodies of its own (`tools/shark-papers/people`, `sp_`), four camera scenes behind the standard scene card (`scary: false`: dawn off Jacmel, the catch, the boat in the calm, the court decides; see "Camera scenes" below), and hands-on moments on deck (ring the bell, look at the Sparrow through the glass, bait the hook, take the line, lay the Curacao letter out to dry) and on the quay (HMS Abergavenny makes a hoist of flags, the Nancy's sealed hatch, Mr Fitton's box to the boat). No Mature card: `main.js` has no `matureGate` call. Still to do: a hand play on a phone, timing each chapter with a stopwatch (by step count they are about 4 to 6 minutes), and the cloth, skin and walkers checks.

## Timeline

- 3 July 1799: the American brig Nancy, 125 tons, master Thomas Briggs, sails from Baltimore for Curacao.
- She puts in at Aruba. Briggs fetches the supercargo, Christopher Schultze, from Curacao. She sails for Port-au-Prince for coffee, and is damaged in a storm.
- 28 August 1799: HM cutter Sparrow, Lieutenant Hugh Wylie, takes her near Ile-a-Vache without a fight and sends her to Port Royal. (Navy records say 28 July; one source says "going into Jacmel".)
- 30 August 1799, off Jacmel: Michael Fitton, acting lieutenant, commanding the schooner Ferret (tender to HMS Abergavenny), is waiting for Wylie to come to breakfast. Sharks are at a dead bullock. He catches the biggest on a hook and line, with pork as bait. Inside is "a bundle of papers tied round with string". The leaves are dried on deck.
- Breakfast, as Fitton wrote it in 1835 (checked at source, p. 278): Fitton: "The shark you see lying there has brought me full information of your brig, and those papers you see spread out to dry are the papers of your brig Nancy." Wylie: "There's a lie somewhere, Fitton, not far off, for I sealed all her papers up, and gave them in charge of the prize-master, when I sent the brig away." The game uses the first part of each line, word for word, and Wylie's "Breakfast, ho!"
- 9 September: the Advocate-General, George Crawford Ricketts, files the suit for Wylie and his crew.
- 14 September: Briggs and Schultze claim the ship back, on sworn papers. Fitton reaches port the same day.
- 24 September: Fitton swears his affidavit.
- 25 November 1799 (one source says 28 November): the Nancy and her cargo are condemned as a lawful prize.

## People

- **Michael Fitton**, born 1766 in Gawsworth, Cheshire, so about 33; acting lieutenant of the Abergavenny from 11 January 1799; made lieutenant in 1804; died 1852.
- **Hugh Wylie** (also spelt Whylie), lieutenant commanding the Sparrow.
- **Thomas Briggs**, the Nancy's American master. **Christopher Schultze**, her supercargo.
- The judge is not named in any source found. He is in the game all the same (owner, 23 November 2026: a trial needs a presiding judge): seated on the bench, unnamed, with no words.

## Ships

- **Nancy**: American brig, 125 tons. Appearance and crew size not found: the game's brig is a general picture.
- **Sparrow**: cutter, 123 tons, about 66 feet long, 10 carronades and 2 six-pounders, 40 men.
- **Ferret**: schooner, tender to the Abergavenny, "6 3-pounders and 45 men".
- **HMS Abergavenny**: guard ship and flagship at Port Royal, 1796 to 1807.

## The papers

Letters in French and German, receipts, bills and notary papers. One letter, dated at Curacao, began: "The bearer hereof, my good friend Mr. Christopher Schultz, supercargo of the American brig Nancy, will hand you this." (Fitton 1835, p. 277, checked at source.) They showed the cargo belonged to Britain's enemies, not to neutral Americans. The papers Wylie had sealed were the false ones. They are now in the National Library of Jamaica, Kingston (MS 165, "Shark Papers"): https://nlj.gov.jm/exhibition/shark/ . They were in the court archives until 1890, were taken by a looter in the 1907 earthquake, and were returned (Gleaner).

The jaws were sent in with the note "Lieut. Fitton recommends these jaws for a collar for neutrals to swear through". Where they are now could not be confirmed.

## Places (what each is modelled on, and what is still a general picture)

All drawn in code (`src/ships.js` for ships, gear and the shark; `src/places.js` for the places). No plan or picture of the Ferret, the Nancy or the court room is known, so each is built from the numbers in the record and the common practice of the 1790s.

- **The deck of the Ferret.** Hull lines sized for "six 3-pounders and 45 men" (about 61 feet on deck). Two masts with gaff sails set and hanging in the calm, a jib and staysail, a fore topsail yard, shrouds with ratlines and deadeyes, stays and backstays, pin rails and fife rails with coils. The six 3-pounders, three a side, run out at their ports with breechings made fast to ring bolts in the bulwark, shot racks and rammers. Since 5 December 2026 each is the engine cannon (`engine/cannon.js`: a turned iron barrel on a stepped truck carriage, painted red ochre), with a 1.3 m walking wall; the deck audit and walk checks stay at 0. A windlass, belfry and bell, anchors at the cat heads, the boat on chocks with her gripes, the main hatch, pumps, scuttle butt, harness cask, companion, binnacle and tiller lashed amidships. The coast of Saint-Domingue to starboard, the cutter Sparrow in shore (drawn nearer than the six miles Fitton gives, and said so in the journal), fins round a dead bullock far off. General picture: her exact rig and layout.
  - 14 December 2026 (owner: "push the cannons further out to make space on the deck", "they really should be pointing out of the ship a bit"): the six guns are run out hard, the carriage against the bulwark and the muzzle about 20 cm out of the side (`gunAtPort` in `src/ships.js`); their walking box is 1.1 m deep, so the deck is about 20 cm wider each side. The hulls are planked (`carvel` from `engine/building-tex.js`) under their painted bands, and the black is a weathered tar-black (owner: no flat plain surfaces).
- **The shark.** A smooth lofted body (`engine/loft.js`) about 3.4 m long with fins and gills. No kind is recorded, so it is a plain large shark; the journal says so. It is caught and opened off screen.
- **The camera scenes** (`FILMS` in `src/content.js`): dawn, the catch, the boat in the calm and the court decides; see "Camera scenes" below.
- **The catch** (camera scene, `FILMS.catch`): the line goes tight, the shark runs on its line ("about 60 fathoms" in Fitton's account), all hands haul, it is hoisted over the side and laid on deck, and the hands stand round it.
- **The quay at Port Royal.** A cut-stone quay with coping, bollards and mooring lines, rope fenders, a gang plank, landing steps with a boat; a capstan, a wooden crane, anchors, spare spars, guns on skids, shot, casks, crates, sacks, a cart and a cable; brick storehouses and the yard wall, in Port Royal's own brick, cut stone, plank and shingle surfaces (see "Port Royal's surfaces" below). The brig Nancy alongside (two square-rigged masts, a general picture of a merchant brig of about 125 tons) with her sealed main hatch; HMS Abergavenny out in the harbour as a two-decker (general picture); a sheer hulk; Kingston across the water with the Blue Mountains behind; the Palisadoes. General picture: the dockyard's buildings. Since 5 December 2026 their windows are engine sash windows (`sashWindow` in `engine/house-detail.js`): six over six, in cut-stone surrounds with stone sills, a flat brick arch and a stone keystone, and green louvred shutters on strap hinges, open on their holdbacks, half or wholly shut; the town houses behind the yard wall have them too. Sashes and louvred shutters fit a Jamaican building of 1799; a general picture, not copied from one recorded building.
- **The Court of Vice-Admiralty, Kingston.** A Georgian room: panelled dado, sash windows with shutters, a raised bench with a canopy and a board of the royal arms as they stood from 1714 to 1801 (George III before the union with Ireland: England impaling Scotland, France, Ireland, Hanover; the Garter, the crown, the lion and unicorn, DIEU ET MON DROIT; simplified for a board seen across the room, 23 November 2026), the judge seated in his chair (unnamed: no source names him; no words), the clerk's table, a green-baize table for the papers, a bar with a gate, public benches, law books, a clock. The jaws on a stand with Fitton's note in his own words. General picture: the room itself.
- **Officers** (Fitton, Wylie) wear dark blue coats with white facings (lapels and cuffs, from the shared builder's `"facings": true`, see "Clothes pass" below) over white breeches and stockings, and cocked hats of the 1790s. Checked 22 November 2026: Royal Museums Greenwich, research guide U1 (uniforms in the National Maritime Museum collection), says "Lieutenants wore the uniform with white lapels introduced in 1787 until 1812", and that the 1795 undress coat was like the dress coat but without lace on the lapels, pockets and buttonholes (https://www.rmg.co.uk/collections/research-guides/research-guide-u1-uniforms-national-maritime-museum-collection). So plain white lapels with no lace fit an officer at sea in 1799. Still to do: the white edging (piping) and the buttons in their proper rows.

## Fitton's own account (United Service Journal, February 1835, pp. 276 to 278, read at source)

The magazine prints it as a letter from Fitton to the King's proctor, given to the editor by Sir William Burnett, who had it from Fitton. It gives no date. In order:

- The Commander-in-Chief at Jamaica, in 1799, sent Whylie (Fitton's spelling) in the Sparrow cutter to cruise in the Mona Passage with Fitton in the Abergavenny's tender. Fitton remembered "ten 6-pounders in the Sparrow" and "six 3-pounders in the tender".
- Off Jacmel, "the south side of St. Domingo", at dawn, "the Sparrow was about six miles in shore". Fitton asked Wylie to breakfast by signal.
- While Wylie's boat pulled across, Fitton sat on the taffrail. He saw a dead bullock "floating at some distance, which the sharks were tearing", and had it towed alongside; the sharks followed. He chose the biggest.
- He baited the hook with "a 4 lb. piece of beef"; the shark was shy of it. He changed it for pork, "which at length he bolted". "I played with him about 60 fathoms of line": when it was tired he had it hoisted in, and told some of the men to open it and take out the pork. Inside was "a bundle of papers tied round with a string".
- The sailor who handed them over joked that he hoped there was "a letter for me" from "my old sweetheart".
- "The papers were in a perfect state, except the envelope." A letter dated at Curacao began "The bearer hereof, my good friend Mr. Christopher Schultz, supercargo of the American brig Nancy, will hand you this."
- The man at the masthead called: "There's nothing in sight, Sir, but the Sparrow cutter in shore, and her boat pulling on board."
- Wylie came aboard complaining of "a devil of a long pull" with "not a breath of air out of the heavens", and asked if breakfast was ready. He said he had taken a French schooner, a Dutch schooner, and "detained on suspicion an American brig". Then the two lines above. Wylie "stared at me, at the shark, at the papers", went down the cabin ladder calling "Breakfast, ho!", and told Fitton "none of your tricks upon travellers".
- After breakfast the sea breeze came, two strange sail came in sight, and both ships went off in chase. Back at Port Royal Fitton put the papers in the Admiralty Court and sent the jaws with the note "Lieut. Fitton recommends these jaws for a collar for neutrals to swear through." On his return Wylie found the Nancy condemned to him as a prize.
- The magazine's own note (1835): "In the Admiralty Court at Jamaica are still preserved the jaws of a shark" from this case.

Not checked at source: an account printed in 1833 that the master and supercargo left Kingston before the end. The earlier version of the game had it; it is taken out of the journal and Mr Fitton's lines until a source is read.

## The court

The Court of Vice-Admiralty sat in Kingston, at the corner of Harbour and Hanover Streets. Not in Spanish Town, and not in Port Royal. It was a prize case against the ship, not a criminal trial: nobody was "convicted".

Prize law in plain words: in wartime a navy ship could take a ship carrying an enemy's goods, but only a court could say she was a lawful prize. If it did, ship and cargo were sold and the captors shared the money.

## Context

In 1799 Britain was at war with France, the Netherlands and Spain. Curacao was Dutch; Saint-Domingue (now Haiti) was French. Americans were neutral and could trade, but not as cover for an enemy's goods. Port Royal was the navy's base; the court and the merchants were in Kingston. Enslaved people "were also employed as sailors", and shipping work in Kingston and Port Royal was largely done by enslaved and free Black people (Trevor Burnard, "Slaves and Slavery in Kingston, 1770-1815", 2020). In 1788 Kingston had 16,659 enslaved people among 26,478.

## Sources

- Jamaica Gleaner, Pieces of the Past: https://old.jamaica-gleaner.com/pages/history/story0042.htm
- National Library of Jamaica: https://nlj.gov.jm/exhibition/shark/
- Dictionary of National Biography, Fitton: https://en.wikisource.org/wiki/Dictionary_of_National_Biography,_1885-1900/Fitton,_Michael
- O'Byrne, A Naval Biographical Dictionary: https://en.wikisource.org/wiki/A_Naval_Biographical_Dictionary/Fitton,_Michael
- HMS Sparrow (1796): https://en.wikipedia.org/wiki/HMS_Sparrow_(1796)
- Burnard 2020: https://www.cambridge.org/core/journals/international-review-of-social-history/article/slaves-and-slavery-in-kingston-17701815/A7E958558A63A7DC296C3892960B09ED

**Stand-ins (work to do):** the judge's gown and wig are a knee-length black coat with white bands and white powdered hair, until the builder makes a full gown and a wig (`tools/shark-papers/people/sp_judge.json`).

Could not confirm: the judge's name, the kind of shark, the Nancy's look and crew, the wording of Fitton's affidavit, where the jaws are now.

## In the game

The player is Jem, a fictional ship's boy of twelve on the Ferret. Fictional: Jem, Mr Cato the boatswain, Ben on the quay, the clerk. Real: Michael Fitton and Hugh Wylie, who say their reported words of that morning plus a few imagined everyday lines (their pages say so); Thomas Briggs, who does not speak.

## Checks, 22 November 2026 (enrichment pass)

`?auto=1`: AUTO END 46, FLOW 0, no errors; the only DIALOGUE lines are Fitton's and Wylie's real words. `?test=audit`: 0 in deck, quay and court (faces 0). `?test=ambient`: 0 in every place. `?test=held`: CARRY 0. `?test=layout`: LAYOUT UI 0 at 390x800, 667x375, 800x500 and 1280x720; every place layout 0. `node tools/lint_content.mjs --ci`: shark-papers 0 new. `?test=cloth` was not at 0 in the second pass (small show-through on the new bodies from the shared clothes builder, for example 27 lines on `sp_fitton`, worst 12.8 mm where breeches meet coat); it needs a builder fix in its own PR. `?test=skin` and `?test=walkers` are still to run and record.

Fixed in this pass: the walking walls along the deck (the guns' walls were 1.5 m long and the boat's 1.6 m wide, which closed both gangways; the guns are now run out with a 1.2 m wall and the boat is 1.36 m in the beam), the court's start (it was between two benches), people standing under the rigging or in benches, and small overlaps (bollard ropes, the windlass cable, the bowsprit shrouds, the guns on skids, two casks, a book shelf against the window frames).

### Clothes pass, 22 November 2026 (facings, hats, cloth, skin, walkers)

- **Facings.** The shared builder now gives a 1690-cut coat white lapels and cuffs (`"facings": true`, material `Facings`; `docs/PIPELINE.md` section 5). Fitton and Wylie wear dark blue coats with white facings: a lapel down each side of the front, about 9 cm wide under the collar and narrowing to the waist, with the buttons on top, and a white band round each cuff. Looked at front, three-quarter, side and back, standing and walking. To check against a source: the brief followed the 1787 pattern's white lapels and cuffs; some accounts give lieutenants' undress coats blue lapels edged in white, which would need only the colour or a narrower band.
- **Hats.** Fitton and Wylie keep the game's own cocked hat worn athwart (`cockedHat()` in `ships.js`, set by `{ hat: "cocked" }` in `places.js`), so their bodies are built bareheaded: a hat built into the body cannot be hidden on the joined focus copy, and the two would sit on top of each other. A naval officer's hat of 1799 was worn this way, not as a three-cornered hat. Briggs keeps the round felt hat: in 1799 that was the usual hat for a civilian. The builder's tricorne (`["cocked", "Hat"]`) is there if a man of the 1770s or 1780s is added.
- **`?test=cloth`** (raw bodies). 22 November 2026, after the cloth pass: **7 lines** (35 before it on the same day): sp_fitton 1, sp_wylie 2, sp_cato 0, sp_ben 0, sp_clerk 2, sp_briggs 2, sp_seaman 0, sp_seaman2 0. Every coated man sets `necktuck` (skin under the coat's neck facing and the cravat is bound to them: the 4 to 8 mm at the side of the neck is gone) and `sp_briggs` sets `shoetuck` (1 mm of ankle through his shoes, gone). What is left: the cravat's yoke 0.8 mm past the facing's front end in TalkM2, one point (`sp_fitton`, `sp_wylie`, `sp_clerk`); breeches 15 to 18 mm at the top of the coat's back vent, under the coat's back, one to four points in a shrug, a laugh or a step (`sp_wylie`, `sp_clerk`, `sp_briggs`; in a pale close shot it looks like the vent opening, but the check is right that the breeches pass the coat's back there).
- **`?test=skin`**: sp_fitton 210,171,138; sp_wylie 223,187,152; sp_cato 141,98,70; sp_ben 163,113,80; sp_clerk 216,181,149; sp_briggs 214,172,135; sp_seaman 208,166,131; sp_seaman2 153,105,74. Cato and the second seaman read as warm brown.
- **`?test=walkers`**: every body slides under 1 cm a loop (worst sp_seaman 0.9 cm); no lines.
- After the rebuild: `?auto=1` AUTO END 46, FLOW 0; `?test=audit` 0 in deck, quay and court; `?test=ambient` 0; `?test=held` CARRY 0.

## Stark's Jamaica Guide, 1898 (read at source, 22 November 2026)

James H. Stark, *Stark's Jamaica Guide* (1898), pages 60 to 63, "The Shark Papers", "gathered from official documents still preserved in the Institute of Jamaica": https://archive.org/details/starksjamaicagui00star . It prints Fitton's sworn affidavit in full. What it confirms or adds:

- Fitton's affidavit, sworn on 24 September 1799 before J. Fraser, Surrogate, says the tender was "on a cruise off Jacmel in the island of San Domingo, on the thirteenth day of August last" when it found "a dead bullock surrounded by sharks". That date, 13 August, comes before the Sparrow took the Nancy on 28 August, and later accounts give 30 August; the game says only "August 1799" and the journal explains the difference.
- The affidavit: the seamen were ordered "to separate its jaws and clean them, as the said shark was larger than common", and in its maw found "a parcel of papers tied up with a string", with "a letter of a recent date from Curricoa"; Fitton "had them dried on deck".
- The Nancy "was manned by Swedes and Danes, and owned by Germans, naturalized citizens of the United States". On the way to Curacao she "put into Aruba"; Briggs went to Curacao "in a droger, and returned with a German named Schultze, an agent of the owners".
- Taken on "the 28th of August, 1799" by the cutter Sparrow, Hugh Wylie, "near the island of L. Vache, off the south coast of Hayti"; suit brought in the Court of Vice-Admiralty at Kingston on 9 September 1799; condemned on 25 November 1799.
- More papers were found on the Nancy later, hidden in the captain's cabin and in a cask of salt pork.
- In 1898, "In the United Service Museum, London, is the head of the shark which swallowed the papers".

## Camera scenes, 22 November 2026 (from one to four)

The older games have five or six staged moments; this one had only the catch. Three more were added in the same system (`FILMS` in `src/content.js`, played by `src/director.js`, staged by `Q.films` in `src/places.js`), each behind the standard scene card with "Read what happened instead" (`CARDS`, `scary: false`), each a step pair (`film`, then `playing`) in `src/steps.js`, so the autoplayer passes through it. Captions are short; quoted words are Fitton's own (1835), word for word. The shark is still caught and opened off screen.

| Scene | Where in the story | What it shows | Length | Sources |
|---|---|---|---|---|
| `dawn`, "Dawn off Jacmel" | Opens chapter 1 (steps 8 and 9, after the chapter card) | The Ferret becalmed, sails hanging; far off, fins round the dead bullock; a long lens on the cutter Sparrow in shore; Mr Fitton at the taffrail points to her ("Mr Fitton signals to her: come to breakfast!") | 34 s | Fitton 1835: off Jacmel at dawn, the Sparrow "about six miles in shore", breakfast asked by signal, the bullock "which the sharks were tearing" |
| `alongside`, "A boat in the calm" | Chapter 2, after the letter is laid out (steps 24 and 25) | The papers drying on the hatch; the lookout's call, quoted: "...the Sparrow cutter in shore, and her boat pulling on board."; a long lens on the gig rowing across the flat sea; back to the papers ("Breakfast waits below"); the boat lying alongside | 34 s | Fitton 1835: the masthead's call, the papers dried on deck, Wylie's "devil of a long pull" with "not a breath of air", breakfast down the cabin ladder |
| `verdict`, "The court decides" | Chapter 4, after both sets of papers are read (steps 44 and 45) | The court room from the door; both sets of papers on the green table; the clerk (fictional) reads out the decision: "The Nancy and her cargo are a lawful prize."; the judge on the bench ("The judge sits over the court. His name is not known."); the jaws on their stand with Fitton's note, quoted | 40 s | Stark 1898 (condemned 25 November 1799; one source says 28 November, so the caption says only November 1799); Fitton 1835 for the note; no source names the judge, so no judge is shown |

Why the brief changed a little: the boat scene ends with the boat alongside, not with Mr Wylie on deck, because his words on coming aboard are in the talk that follows (they are not said twice). The court scene does not show Thomas Briggs: a later account that he left Kingston before the end has not been read at source.

Also in this pass:
- `src/director.js` has the game's own sounds for scenes: `creak` (`shipCreak`), `gull` (`gullCry`), `oars` (a stroke and its drip), `splash`, `page` (`uiSound("page")`).
- `Q.films.dawn` and `Q.films.verdict` use `filmHold` (`src/places.js`): the people a scene moves leave their everyday life while it runs and go back where they stood after. `Q.films.alongside` moves the Sparrow's gig itself (`GIG.film`), with its plain far-off rowers hidden before the camera comes near.
- The first step of the game is now a scene card, so the title's Begin opens it (`main.js`), and the autoplayer keeps a chapter's opening scene card (`dev.js`). `?shot=film` sets what the player has done before the scene (`chapterState`), so the letter is on the hatch and the papers are open on the table in its pictures.

Pictures looked at (1280x720 and 390x800, with captions shown): dawn at 3, 10, 16, 20, 27 and 32 s; alongside at 2, 11, 16, 21, 26, 31 and 32 s; verdict at 3, 9, 13, 18, 19, 23, 25 and 35 s. Nothing passes through a hull or a wall; on a phone held upright the lens widens (the director's 1.35 times) and the captions sit in the lower black bar with only the faded X on screen (`engine/cine.js`).

## Busy work cut (owner's rule 14, 22 November 2026)

- **Coil the rope** (was step 11): a chore with nothing to learn. Mr Cato now sends Jem straight to the bell. The heap of rope stays by the fore mast.
- **Lay out three sheets one at a time** (step 23): three walks for one idea. The men lay out two; Jem carries the Curacao letter, the one that names the Nancy ("Carry the letter to the hatch to dry."). Fitton's affidavit says only that he "had them dried on deck".
- **Look over the side at the boat** (was step 24): the new camera scene shows the boat coming alongside, so the look said it twice.
- **Look at the brig Nancy** (was step 32): it changed nothing on screen. Its journal page now comes with the look at her sealed hatch, which does show something (the cover drawn back, the rope and the red seal).
- **Look at the shark's jaws** (was step 43): it changed nothing on screen, and the court scene now ends on the jaws and their note. Its journal page comes with the scene.
- The `LOOKS` entries and `Q.reveal` functions for these are left in place (the shared look close-up, `engine/lookshot.js`, is being fitted to every game separately).

## `noAudit` marks and the look audit (22 November 2026)

- Before: 13 marks (places.js 7, world.js 4, ships.js 1, ui.js 1). After: 0. Removed and checked with `?test=audit` (0 in every place): the fishing and hauling lines, the Sparrow's gig and its far rowers, the bullock, the fins, the Nancy's hatch cover, the Abergavenny's flags, the wherry and the candle flame. Three were in code the game never builds (`castle`, `farCastle` and `sinkhole` in `world.js`, left over from another game, with a watcher holding a gun): that code is deleted. The talk marker's mark was not needed: it is added to the scene, not to a place, so the audit never sees it.
- `auditReveals` (`engine/audit-reveal.js`) is wired into `?test=audit` (`src/dev.js`). It found two things, both fixed: the Nancy's hatch cover sat 6 cm over the battens (it now lies on them), and the Abergavenny's flags hung in the air beside her (they now hang on a halyard from the arm of her main topgallant yard).

## Port Royal's surfaces (22 November 2026)

The owner: the buildings' textures did not match Port Royal's. The quay storehouses, the yard wall, the houses behind it and the court room now use Port Royal's own building surfaces (its brick, cut stone, plank, plaster and shingle with their normal maps), through `engine/building-tex.js` and `shared/textures/tex_1700.js` (see `docs/ENGINE.md`). The 1799 quay keeps its own buildings, not Port Royal's 1690 town: brick storehouses on a stone plinth with stone quoins, a cornice, round-arched plank doors on strap hinges, stone sills and lintels, hip roofs of wooden shingles; a brick yard wall with piers, footing and coping; limewashed houses with shingle roofs. Roofs (5 December 2026, the owner asked if the clay tile was right): every roof is now wooden shingle. Jamaican houses of the period are described with cedar shingle hip roofs, and no source found speaks of clay tile roofs in Jamaica, so the tile was dropped. Still a general picture: no account of the dockyard's own roofs in 1799 has been found. The court room has limewashed plaster walls and a board floor. Still a general picture: no plan or view of the dockyard's buildings of 1799 has been found. Before and after pictures were compared side by side.

## Every look is a close-up (owner's rule 13, 22 November 2026)

`lookAt` in `src/main.js` now uses `engine/lookshot.js`, as Hutchinson does: input is held, the bars come in, the camera eases to a close framing, the thing moves (the place's `Q.reveal[id](k)`, k from 0 to 1) with its own gentle sound (`LOOK_SFX`) and one short line, then the card, then the camera eases back. The autoplayer and `?test` runs skip the motion. `?shot=look&key=<id>&at=<s>` holds a look at a moment (`src/dev.js`). A framing that depends on how the place was built comes from `Q.lookViews[id]` (the Sparrow far in shore, the Abergavenny's flags, the Nancy's hatch, the two sets of papers).

| Look | What moves | Sound |
|---|---|---|
| `bell` | the bell swings twice and comes to rest | two pairs of strokes |
| `sparrow` | the glass lifts off the companion; the camera looks along it at the cutter (a very long lens) | the brass tubes drawn out |
| `haul` | the line runs from slack to bar tight; it is now led over the taffrail from its cleat, so it hangs clear of her stern (it used to pass through the transom) | the line running out, then jerking tight |
| `bundle` | the men hand the bundle out and lay it on the deck by the shark (the shark stays shut) | paper |
| `abergavenny` | the hoist of flags runs up her halyard to the yard arm | a halyard block, the flags shaking out |
| `hatch` | the canvas cover is drawn back, lifted clear of the rope and seal, and folded away | canvas and a creak |
| `false`, `real` | a sheet is taken from its pile, lifted and laid open on the green cloth | paper |

The words the picture now shows were taken out of the cards. The `LOOKS` entries cut in the busy work pass (coil, boat, nancy, jaws) are gone, with their reveals; the rope by the fore mast is now just a heap. The fishing line is a little thicker (2 cm), so it can be seen. Checks: `?auto=1` AUTO END 48, FLOW 0; `?test=audit` 0 in every place (the reveal check runs each look at both ends); `?test=ambient` 0; `?test=held` CARRY 0; `?test=layout` LAYOUT UI 0 at 390x800 and 667x375.

**Captions.** `#sub` starts dimmed (`class="dim"`) in `site/index.html`, and the director never turned it on, so no camera scene caption was ever shown in play (the earlier pictures had forced it on). `src/director.js` now takes the dim off when a scene starts and puts it back when it stops, as Rose Hall's does; the look moments set it with their line. Checked in a picture taken without forcing anything.

## Mountains (22 November 2026)

The owner: "the mountains in these games dont look as good as the other games". The coast of Saint-Domingue from the deck and the Blue Mountains from the quay were smooth green domes (`cockpitHill`, now deleted). Both are now Nanny Town's far ridges (`engine/ridges.js`): five jagged walls, each higher and paler than the one before, lost in the haze. They are drawn only over an arc on their own side (the new `arc` option of `makeRidges`, backward compatible), standing on the sea and left in place rather than following the camera.

- **Saint-Domingue, from the deck**: to starboard, an arc of about 130 degrees, 390 to 770 m out, rising to about 290 m on screen. The Massif de la Selle behind Jacmel rises to over 2,600 m; the hills are drawn nearer and lower than life, like the Sparrow.
- **The Blue Mountains, from the quay**: across the harbour behind Kingston, an arc of about 120 degrees, 600 to 870 m out (the camera sees to 900 m), bluer as they go back.
- **Through the court windows**: the painted view in the sash panes now shows the Blue Mountains as three hazy ridges over the shingle roofs of the town, drawn with the same noise (`fbm`); the green blobs are gone. The plaster walls inside are smoother (their normal map at 0.35), so they read as limewash, not rough render.

Pictures before and after: the dawn scene at 3 s and 27 s, the quay toward Kingston, and the court's windows.

## Room on the Ferret's deck, 22 November 2026

The owner: "the ship deck is a bit crowded here and cant allow me to pass over to the other side". Seen from the main mast looking forward, the boat on its chocks, the guns run out beside it, the main hatch and the fife rail left no way through: the gangways beside the boat were under half a metre, and the ways across the deck forward and aft of the hatch were 0.2 and 0.55 m.

Now: the boat (3.2 m, a little smaller) is stowed on tall chocks over the main hatch, as small ships stowed their boats, so the two make one block amidships; the guns are two pairs forward of it (z -4.1 and -2.85) and one pair aft of the main mast (4.25), each with clear deck inboard, so every gun can be walked round; the fore pin rails stand just forward of the shrouds; the main mast has no fife rail (its lines go to the pin rails by the shrouds); the harness cask stands against the starboard bulwark abreast the boat; the companion stands a little to starboard of the centre with a gangway each side, the binnacle just aft of it. There is a clear gangway down both sides and a clear way across forward and aft of the boat and hatch, all at least 0.9 m. Each gun port now has a sill, lintel and sides, so it reads as a hole in the bulwark rather than a black square. Still six 3-pounders on a 61-foot schooner. Where the boat was stowed on the Ferret is not known: this is a general picture.

A new check, `engine/audit-passage.js` ("Room to pass" in docs/TESTING.md), found the pinches and now reports 0 on the deck, the quay and in the court.

## Graphics polish, 22 November 2026

- **The Nancy's sealed hatch** (the "hatch" look): the cover is a tarred canvas tarpaulin laid over the battens, slack between them and hanging down over the coamings, with its seams showing. As you look it is rolled back across the hatch and the roll grows; only then do the rope and the seal show: the rope crossed over the battens, and at the crossing a thick blob of red wax that ran a little as it was poured, pressed with a stamp, with a written slip beside it. Before, the cover was a flat slab and the seal a small red disc that showed through it.
- **The clerk's inkpot** in the court is an open lead pot with ink in it and the quill standing in the ink (it was a solid cylinder, found by the new props check).
- **Written papers** (the sheets on the court table, the slip by the seal) are old paper with the heading in an ink hand and lines of writing too small to read (`engine/page.js`); the heading is the only words, so no text is invented.
- **The guns' breeching ropes** hang in a slight curve from the bulwark to the gun instead of running straight like poles.

Checks: `?test=audit` 0 on the deck, the quay and in the court (props and room to pass included); `?auto=1` AUTO END 48, FLOW 0; `?test=held` CARRY 0.

## Owner's phone screenshots, 25 November 2026 ("poles.. the finishing animation etc.. all off")
- **Poles.** Three things read as loose poles. The tiller's lashing ran from the tiller across the deck at waist height, pale and straight, through Mr Fitton: it is now two thin tarred lines led low and aft to ring bolts in the quarters by the taffrail, and Mr Fitton stands at (1.2, 8.0), clear of them. The guns' breeching ropes were two straight pale pieces from the bulwark to the gun: each is now one dark, slack rope (`TubeGeometry` through five points) that sags beside the carriage almost to the deck (`gunAtPort`, `ships.js`). The swab stood up at an angle leaning on nothing: it lies along the starboard rail.
- **The catch** (`Q.films.catch`). The shark was one stiff model that floated level in the air. Now: `S.shark()` can bend (`userData.wriggle(a, ph, b)`, a wave that runs back along the body, the tail swinging most); it thrashes as it comes up, still fights over the rail, and flaps a few times on the deck before it lies still. It comes up head first, hanging from the hook in its mouth with its body down the ship's side, 1.15 m out from the hull; at the rail it is hoisted clear above it, then swung in and laid down. The hands step back from the rail to their places round it as it swings in (it came down through them). The hauling part of the line runs along the row of hands at hand height and then to the lead (it ran across the row, through their bodies).
- **Hauling clip.** The owner sent Mixamo's "Pulling A Rope" and "Pull Heavy Object Stop": added to the shared library as `PullRope` and `PullStop`, and the hands play them while they haul (they played `CarryIdle` with a made-up lean).
- **"Look through the glass" had nothing to look through.** The look now starts with a close shot of the spyglass on the companion top lifting off it, then the camera looks along it at the Sparrow through a round eyepiece (`engine/lookshot.js`, the new `first` and `scope` options; the place's `Q.lookFirst.sparrow`). You stand by the companion to take it (`LOOKS.sparrow.at`).
- Not yet looked at: the brown plank the owner's stern screenshot shows on the ship's side (the rudder, or a fender), and the whole story on a phone.
- **The cutter Sparrow rebuilt** (25 November 2026, owner: "the boat we see through the looking glass could be better"): a deep sheer to a high bow, six gunports in a pale band along the bulwark, a long running bowsprit nearly level with its bobstay, the boom well past the stern, a square topsail set between its yard and the crossjack yard, the navy's long pennant at the masthead and an ensign (with the union of 1707 to 1800) at the gaff peak, all hanging limp in the calm. **Stand-ins:** no drawing of the Sparrow herself is known, so the hull lines and paint are a general picture of a 1790s naval cutter; the pennant and ensign colours depended on the squadron of her admiral in 1799, which has not been checked (red is shown). To do: check the squadron of the Commander-in-Chief at Jamaica in August 1799 and look at a National Maritime Museum cutter draught of the period.
- **The Sparrow's admiral (checked 25 November 2026).** The London Gazette of 30 March 1799 and 12 October 1799 (read at source, PDF pages from thegazette.co.uk) print letters from "Admiral Sir Hyde Parker, Knt. Commander in Chief of His Majesty's Ships and Vessels at Jamaica"; the October list of captures includes a French schooner "taken by the Sparrow". So in August 1799 the Sparrow served under Admiral Sir Hyde Parker. **His squadron colour (red, white or blue) is still not confirmed:** the Gazette says only "Admiral", and Wikipedia gives his promotions to Vice-Admiral of the Blue (1794) and, later, Admiral of the White, without the date of his flag in 1799. The game keeps a red pennant and ensign as a stand-in until a Navy List of 1799 is read.


## 29 November 2026

The Sparrow's boat comes alongside with three seamen sitting on her thwarts (she lay empty after the plain far-off rowers were hidden); the plain shapes still row her far off.

**Deck audit fixes, 5 December 2026:**
- **People on the deck were counted at (0, 0).** The people on the brig and in the gig are children of the ship or the boat, so their own `x, z` are zero and the look-alike check saw three people in one spot. `spotOf(n)` in `engine/faces.js` gives a person's real place (a seat's, a rider's or crew member's world position, else `n.x, n.z`), and both this game's and Xaymaca's `dev.js` use it. `?test=audit` reports 0.
- **The `alongside` boat course.** The Sparrow's gig came in on a straight line that cut across the brig's bow before it turned. It now follows a cubic curve (`gigCurve` in `src/places.js`): out wide, then round to lie alongside with her bow aft, so it stays clear of the hull on the way and ends in the same place as before. The camera scene has a free camera for checking it (`?shot=film&key=alongside&at=<s>&c=x,y,z&l=x,y,z`).

**The gig's oars and grips, 5 December 2026** (owner: "they are rowing through the side of the boat", "check the grips as well", "what are those jagged stilts", "this is not a good grip"). Alongside the brig the gig's oars are tossed (`tossOars`, from 24 s of `alongside`: stood straight up beside the rowers, so none reaches the brig's hull), and the rowers hold them by the loom at lap height. The handle is thin enough for a hand to close on, and each hand's fist is placed on it by `fistOn`'s fit. The pegs and spikes along the gig's edges were the thole pins (kept, stouter), square thwart-knee posts (now brackets under the thwarts) and the ribs' corners coming through the planks (fixed). `?test=audit` now reports oars in the hull, in a body or another oar, and a hand that is not closed round its oar (`engine/oarcheck.js`), 0 in every place. Details: `docs/ENGINE.md`, "Oars, grips and the boat's edges".

## 17 December 2026: looks, seamen, flags, ropes
- **No looks back to back** (owner: "repetitive look scenes back to back"). Chapter 3 runs 31 (the great ship) → 34 (Ben: what a prize is) → 33 (the sealed hatch) → 35. Chapter 4 is renumbered: 42 read Mr Wylie's papers, **43 a new talk with Mr Fitton** ("So Mr Wylie found them. All in order." / "Too much in order. Now read what the shark kept.": imagined words, recorded in his voice), 44 read the shark's papers, then the film (45, 46), Fitton (47), the quiz (48) and the end (49). The verdict film now leads to 47.
- **The seamen wear long trousers.** `sp_seaman` to `sp_seaman4` had wide petticoat breeches (`breechkind: "slops"`) that read as skirts from the quay; they now have `trousers: true, legwidth: 1.3, legsmooth: true`. Full-check sheets looked at: men in trousers in every pose. Small cloth points left: sp_seaman3 Point (0.5 mm), sp_seaman4 PickUp (12.1 mm, shirt through breeches, 3 points) and Point (1.2 mm).
- **The Sparrow's flags** are one canvas each, hung from the top edge and blown by `flutter` (rule 22): the long pennant at the masthead and the red ensign at the gaff peak, set off the sail's plane.
- **Mooring lines** at the quay are `sagRope` (`engine/rope.js`): one laid hemp line in a hanging curve, not straight sticks.

## 17 December 2026 (later): the hatch cover, the flags
- **The sealed hatch** (owner: "The sealed hatch has an object showing thorugh the cover"): the cover's two sides were swapped for the Nancy, who lies turned a quarter, so the batten ends poked through it. It now fits her hatch (2.2 m by 2.4 m) and the seal ropes run to its corners.
- **The cutter's flags** hung 2.75 m (pennant) and 1.1 m (ensign) above where they are fastened: `flutter` rebuilds a cloth with fewer than 8 segments across and lost their shape. They are now built with 8.
