# Mr Brown (working title): research notes

**Status, 2 December 2026: research done, script drafted, game scaffolded in `games/mr-brown/` (template stand-ins only, not built out yet).** This is a standalone **Folklore** story (owner, 2 December 2026): it is not tied to any other game. The `folklore` genre chip is in `menu/library.js` (added 2 December 2026, with The White Witch of Rose Hall).

Category rules and the full standard checklist: `docs/games/folklore.md`. Story script (draft 1): `docs/games/mr-brown/script.md`.

The story is the rumour of **the three-wheeled coffin and the John Crows asking for Mr Brown**, which swept Kingston in late October 1970. Its strength is that it is a **datable, real event** with a trail in the newspaper, where the contradictions are part of the story.

## What was read, and what was not

| Source | Read? | Notes |
|---|---|---|
| Paul H. Williams, "The John crows, the coffin, Mr Brown and The Wailers", *Gleaner*, 22 Nov 2024 | **Yes, full text** | The best account. It quotes the *Daily Gleaner* of 28 to 29 Oct 1970. |
| *Daily Gleaner*, 28 and 29 October 1970 (the original reports) | **No.** Not available online to us. | **Top item to chase** (National Library of Jamaica, Gleaner Archive). Everything below from 1970 comes through Williams. |
| Wikipedia, "Mr. Brown (song)" | Yes | Secondary. Cites Katz. |
| David Katz, *People Funny Boy* (2006), pp. 117 to 118 | **No** | Cited for how Glen Adams wrote the song. |
| Glenn Woodley, "Jamaican Rumor", jamaicans.com (posted 17 Mar 2004) | Yes | A later recollection: "late sixties", Parade. Not a dated source. |
| Jamaica Observer, "10 'unsolved' Jamaican mysteries" (28 Oct 2021) | Yes | "Late 1960s and 1970s", several towns. |
| Lance Neita, *Gleaner* column, 26 May 2011, and Observer, 30 Dec 2018 | 2018 yes, 2011 only as quoted by Williams | Parade, the courthouse steps, "mid-1960s" (wrong, see below). |
| Atlas Shifted blog ("Delaurence") | Search summary only | Unverified folk explanation. |

**Chapter title cards (15 December 2026).** Each chapter now opens on the shared title card (`titleFade` from `engine/chapter-end.js`, CLAUDE.md rule 26): its name and its first line, read by the Narrator and written as it reads. The card was in the page from the start but nothing showed it, so a chapter began on plain black while its place loaded. The 6 title clips are new Narrator recordings (`06d22dff-...`, neutral, speed 0.95), at -19 LUFS with word times; they have not yet been listened to by a person. A film that opens a chapter waits for the title (`afterTitle`).

## What the record says

| Claim | Where it comes from | Status |
|---|---|---|
| The *Daily Gleaner* first mentioned it on **29 Oct 1970**, and reported the sighting of **28 Oct 1970** | Williams (2024) | **Dated.** Williams says "some sources claim" the 1960s, but the earliest mention he found is 1970. |
| The Wailers recorded "Mr. Brown" in **1970** at Randy's, produced by Lee Perry, lyrics by Glen Adams after hearing the story | Wikipedia, citing Katz | Consistent with a late-1970 rumour. Some sources say a 1971 release or the *Soul Revolution* album: unresolved. |
| Three John Crows: two big ones in black coats at the ends, a small one in a red coat in the middle | Williams, quoting a witness | A tale detail. Other tellers say two (Neita 2018), three (Observer 2021), four (Woodley). |
| The coffin had three wheels, two at the back, one at the front, with no one guiding it | Williams, witnesses | A tale detail. Woodley does not mention wheels. |
| The small crow asked a teacher at St Peter Claver Primary whether she knew **"John Brown"**; she fainted. A wheel ran over a little boy's foot; he fainted; the crow apologised. | Williams, from a 16-year-old witness | A claim. The school's principal said nothing like it happened at her school. |
| Crowds chased it along King, Orange and Beckford Streets; thousands blocked Spanish Town Road near May Pen Cemetery; large crowds at Maxfield Park School and the bottom of St Joseph Road; also Mandeville | Williams, quoting the *Daily Gleaner* | Reported crowds. |
| Shops closed and traffic stopped at Parade; people swore they saw it climb courthouse steps | Neita, via Williams | A later recollection, not from 1970. |
| A rumour said a policeman shot at it in Spanish Town and was taken to hospital | Williams | **Denied by the Spanish Town police.** |
| Hunts Bay police took a witness's report | Williams | Reported. |
| "There have been no official reports of the coffin being sighted." | Observer 2021 | Fine as the closing fact. |
| Mr Brown is never identified | All sources | Leave unanswered. |
| A man named Delaurence sent his coffin after a debtor | Atlas Shifted blog | **Unverified. Do not use.** |

Williams puts the rumour in a time when talk of witchcraft was everywhere and calls it a "bizarre prank/rumour". He does not name a cause.

## What the research lets the game say

- **It happened, and its edges are fuzzy.** Late October 1970. Crowds really gathered. What anyone saw is unknown.
- **The rumour contradicts itself, and that is the lesson.** The crow count changes. The wheels change. The school denies it. The police deny the shooting. The game can let the player collect these and see a rumour grow, with no one needing to be a liar.
- **The song is the real ending.** A musician heard the story and made a record of it within weeks (Adams, Perry, the Wailers). Say so plainly in the journal. **Do not quote the lyrics or use the recording** (rights): make an original score.
- **Dating:** say "October 1970". Neita's "mid-1960s" in the 2018 column is contradicted by the *Gleaner* record, and the game should not repeat it.

## Rules for this game (proposed, for the owner to confirm)

1. **A fictional child witness.** Do not use Murnell Byfield, the named 16-year-old, or Pearline Reid, the principal. They are private people in a newspaper from 1970 and may be living. The real streets and places stay.
2. **The coffin and the crows may now be shown** (owner, 2 December 2026: spirits with faces and forms are allowed in Folklore), but as what people say they saw, in tale-light, in the rumour's own scenes. The game never says there was a coffin: the real-world scenes stay plain, and the contradictions stay.
3. **Fear up to the Mature 13+ line** (`docs/games/folklore.md`, rule 5). The real crowd had people trampled (Woodley) and a boy's foot run over (a witness claim). A trampling can be shown as panic and a cut away, with no injury shown close. The player never harms anyone.
4. **Avoid the Tivoli Gardens detail** in the chase list. That is a sensitive place in another game, and nothing is gained by using it here.
5. Obeah and witchcraft, if shown, follow rule 4 of `docs/games/folklore.md`: sourced meaning only, nothing invented, respectful, and read by a Jamaican reviewer. Williams (2024) says only that talk of witchcraft was everywhere in 1970; no source ties it to this rumour, so the game must not either.
6. No lyrics, no copy of the recording.

## The standard, applied (proposed sketch, `docs/games/folklore.md` has the full checklist)

A full game of about six chapters, each 5 to 8 minutes, with a fictional child as the player's guide. This is a plan for the owner to shape, not a built thing.

| Part | How it could look here |
|---|---|
| **Dialogue** | A friend, a teacher, a shopkeeper, a bicycle clerk, a taxi man, each giving one short, different version of the same rumour. About 6 lines for a first talk. |
| **Tasks** | **Pass the word:** you tell the rumour to someone, and their next version shows in a speech icon, changed (crows go from two to four, wheels appear). Each person you tell changes something you can see. Teaches how a rumour grows, which a line cannot. Later: **Check it** (is it true?) by asking who actually saw it, which leads nowhere, and that is the point. |
| **Cinematic scenes** | The street goes quiet, then the crowd surges down the road (shoes dropped, barrows over, no one hurt). The coffin is never shown on screen. A closing film: the next day's paper, then a musician hears the story and makes a record (told with an original score, never the real song). |
| **Close-up looks** | The newspaper page; the empty street where the coffin "was"; a school gate. Each eases in, does something (a page turns, a shoe rolls), with sound. |
| **History** | Journal pages for Kingston in 1970, the Gleaner, John Crows (real birds, cleaners of the town), the song and its makers. A "We know it / A guess / Nobody knows" sort: the date and the crowds are known, the crow count is a guess, who Mr Brown is is unknown. The coffin stays a story. |
| **Effects** | Late-afternoon light, dust, crowd sound swelling and falling, wheeling John Crow shadows overhead, a distant rumble that may be wheels or may be a lorry. |

## Build status (2 December 2026)

Chapter 1, "The Word at the Gate", is a **first playable slice** in `games/mr-brown/` (the underscore keeps it out of the live build). It is not a finished chapter.

**Done:** a school yard and road built from boxes (`src/yard.js`), three people (`src/content.js`), their talks in standard English, the story table through `engine/story.js` (talk to three people, count on screen, then stage 12), the gold ground arrow (`engine/guide.js`), first-person movement with touch and keys, tap a person to talk, `engine/storyvoice.js` and `engine/gesture.js` wired. Added on 2 December 2026 (second pass): the talk camera (`engine/talk-cam.js`, chest framing), the gold talk marks over the people the step needs, the **John Crow look** (a close-up with bars, the skip X, a rustle sound and a short story line, `engine/lookshot.js`) and **the Bell** (the school bell swings and rings, every head turns to the road, a low rumble is named in the caption), then the chapter's last stage. Driven end to end in a browser (3 of 3 talks, the look, the bell, the final stage 14, no script errors; the only 404 is the voice index, because no voices are recorded yet).

**Bodies are reused, none are new** (no Blender or MakeHuman setup was in this environment when the slice was built; `bpy` 5.3.0 and the MakeHuman data have since been installed, MPFB not yet):

| Person | Body | From |
|---|---|---|
| Winnie | `sel_boy66` | Selassie 1966 (child body, scale 0.8) |
| Miss Lyn | `sel_mum66` | Selassie 1966 (ordinary blouse and skirt; Air Jamaica's Marcia was tried first and dropped: white gloves and an airline dress) |
| Granny Ivy | `sel_adina66` | Selassie 1966 (older woman) |
| Joy | not shown yet | `sel_girl66` (copied in for the films) |

These are 1966 recipes standing in for October 1970. **Stand-in, to be checked** against 1970 photographs (rule 3) and looked at fully with `node tools/review/full-check.mjs` (rule 15) before this is called done.

**Faults seen by eye in the first slice (not yet fixed):**
- The talk box still hides the speaker's lower body (the chest and hands show above it, as the standard intends).
- **The John Crow** on the fence, on the awning at dusk and on the coffin is dgred's CC BY 4.0 "Cathartes Aura" turkey vulture (`src/yard.js`, credited), with its own legs, feet and claws (since 5 December 2026; the older museum scan and its rebuilt feet are gone, see "A new John Crow, 5 December 2026" below). The far flock in "The Sky" is still `makeFlier()`, built from solids. The scan is one solid mesh and cannot move its wings.
- **The Bell is played as a look** (`engine/lookshot.js`), and since 3 December 2026 it plays its own quiet score under it (`bed: 'story'`, see "Voices, lip sync, music and the autoplayer" below). It still has no real rumble sound, and its skip shows no What happened card (`read` is not wired).
- The school, fence, ground and sky are flat boxes and plain colour: no trees, no real surfaces, no light work yet (`docs/ENGINE.md`, "Trees, hills, ground and rocks").
- The fence reads as a dark grey wall in the distance.
- Voices: done 3 December 2026 (see below). (Third pass, 2 December 2026: the page and panels are now the shared ones, copied from The Shark Papers: `site/index.html` and `src/ui.js`. So the Journal with a new-page count, the Chapters list, credits, Exit beside the Journal (`engine/exit.js`), the reset and sound buttons, toasts, the controls hint and the talk bubble with the person's name all exist. Five journal pages are written, with sources, and unlock as you play. The journal is saved on the device. The Chapters list has one chapter. Checked by eye on desktop and a 390x800 phone.)

**Checks wired (2 December 2026, dev build):** `?test=audit` (place audit) reports 0 for the yard after three real faults were fixed (a floating board, a bell hanging inside its post, a flavour line naming another person); `?test=flow` reports FLOW 0; `?test=layout` reports 0 at 390x800, 667x375, 800x500 and 1280x720 (play, dialogue, look bars, card, and the Journal, Chapters and credits panels on top); `?test=held` has nothing to check yet. `?test=skin` prints the face colours in the game's light: Winnie mean 119,78,51; Miss Lyn 117,79,54; Granny Ivy 114,75,51 (skin factor 1.55). **Not yet compared with the target in `docs/PIPELINE.md` ("Skin")**, so skin is not signed off. **Not wired yet:** `cloth`, `walkers`, `resume`, and the autoplayer.

## Chapter 2, "Pass the Word" (first slice, 2 December 2026)

**Playable:** a second place, the lane (`src/lane.js`: houses with zinc roofs, a standpipe, a shop counter, a washing line, all boxes, **not modelled on a real lane or a 1970 photograph**), and five people who each take your word and pass it on with a change: Auntie Dell (four crows, for Mr Brown), Mr Hinds (a hearse), Cecil (a policeman shot at it), Dawn (a little crow in a red coat said sorry) and Winnie (six wheels, and you saw it). Each change goes on the on-screen **Rumour board** (the order does not matter). Then stage 22 and a chapter card. A journal page, "How the story changed", unlocks with its source. The Chapters list now has two chapters; the Chapter 1 end card offers Chapter 2.

**Where the changes come from:** the red-coated crow that said sorry and the policeman shot at in Spanish Town are claims reported by the Gleaner in 2024 (the police denied the shooting). The others (four crows, a hearse, six wheels, "Joy saw it") are the game's own imagined retellings, and the journal says people's words are imagined. Auntie Dell, Mr Hinds, Cecil, Dawn and Winnie are fictional.

**Checks after Chapter 2 was added:** `?test=audit` 0 for the yard and the lane; `?test=flow` 0 (both chapters); `?test=layout` 0 at all four sizes (a hint overlapping the board on a phone was found and fixed). Driven end to end in a browser, no script errors.

**Bodies for Chapter 2 are reused and not yet looked at in full:** Auntie Dell `aj_mum` and Mr Hinds `aj_hines` (Air Jamaica 1969), Cecil `sel_crowdman66`, Dawn `sel_girl66` and Winnie `sel_boy66` (Selassie 1966). They have **not had the full character check (rule 15)**, and `aj_mum` and `aj_hines` need a look for airline clothing, as Air Jamaica's Marcia had.

**Character review (2 December 2026, rule 15, done inside the game because `tools/review/full-check.mjs` needs a sheet view this game does not have yet).** Each of the seven bodies was photographed in the game's own light, standing, from the front, three-quarter, side and back (whole body), plus the torso from the front and back and the neck from the front and back, at a phone-sized view. **Looked at:** Winnie, Miss Lyn, Granny Ivy, Auntie Dell, Mr Hinds, Cecil, Dawn (Winnie in the lane is the same body as Winnie in the yard).
- **Found and fixed:** Cecil's first body (`sel_levi66`) has locs and a beard, a Rastafari look that is not what a bicycle courier here should imply. Swapped for `sel_crowdman66` (brown felt hat, pale shirt, dark trousers), then looked at again from all four sides, torso and neck.
- **No airline clothing** on Auntie Dell (plain blue dress) or Mr Hinds (white short-sleeved shirt, green trousers). No torn cloth, no skin showing through a shirt, and plain round necklines (Mr Hinds has a small open collar) on any of the seven.
- **Faults still visible:** the back of the skirt shows a lumpy crease at the hips on Auntie Dell and Miss Lyn (the shared skirt builder, not fixed); Granny Ivy's idle clip holds her hands bunched at her chest, which looks odd close up; in the four whole-body views of Winnie and Cecil the goal box covers their legs, so their feet were not seen there (feet were seen on the other five).
- **Not looked at:** walking or talking poses, any pose seated, the phone and crowd copies of each body, and a pale-colour test. This is **not** a full rule-15 pass: it covers standing only.

## Chapter 3, "The Chase" (first slice, 2 December 2026)

**Playable:** a third place, downtown (`src/parade.js`: a long road between shop fronts with awnings and zinc roofs, running east to Parade, a wide square; all boxes, **not modelled on King Street, Orange Street, Beckford Street or Parade in 1970**). Winnie runs ahead along the road and waits at Parade; you follow (arriving is the goal). Then two scenes play, both as looks (bars, skip X, story lines): **The Surge** (a crowd of 16 runs along the road past the camera) and **the crowd's tale** (the picture goes grey-gold and sepia, so you always know it is the telling; a coffin on three wheels rolls past with three John Crows in coats, the little one in red takes off its hat: "Excuse me. Do you know Mr Brown?", a wheel rolls over a boy's foot, "Oh! So sorry."; then the colour comes back and it is only a road). Then you talk to Winnie ("I am not afraid. I am just fast."), look at a shoe left in the road as it rolls to a stop, and a chapter card ends the slice. Two journal pages unlock: "Why a crowd runs" and "The streets downtown", with sources. The Chapter 2 end card offers Chapter 3.

**This is the one place a spirit is shown with a face and a form** (owner, 2 December 2026, Folklore): the crows and the coffin appear only in the tale, labelled by the first caption ("This is how the crowd tells it.") and by the grey-gold light, and the game never says there was a coffin. The apology and the red coat are witness claims reported by the Gleaner in 2024; "Do you know Mr Brown?" is the rumour's own content. No one is hurt: the crowd runs and a shoe is left behind.

**Checks with all three chapters:** `?test=audit` 0 for the yard, the lane and the road; `?test=flow` 0 (a missing visible change on the shoe task was found and fixed); `?test=layout` 0 at all four sizes. Driven end to end in a browser, no script errors. The surge camera first stood inside a shop and was moved to the pavement.

**Stand-ins and faults, not fixed:** the coffin is a simple box on wheels (the owner likes it and asked for it to be left alone, 4 December 2026) and the far crows in the sky are built shapes; the crowd was 16 clones running on the spot (since 3 December 2026 it is 26 varied runners who trip, glance back and lose a hat: see "The crowd, Chapter 2's scenes and saved progress"); the road is boxes; Winnie runs with the shared Run clip and has not had the full character check; no score or sound under either scene beyond the short look sounds; no voices.

**Still to do for Chapter 3:** a real coffin and crows modelled from sources (the crowd is done, 3 December 2026), the road built from 1970 photographs, sound and a score for the Surge, and the full rule-15 check on the crowd bodies.

**The Surge and the Tale watched end to end (3 December 2026).** Played for real in the browser from stage 31 with the title card hidden, 48 frames each: black bars, captions in order, crowd running past, the road quiet at the end, then the sepia Tale with the coffin and crows. Found and fixed: the Surge camera stood inside a pillar of the covered walk (the "brick pier" at the edge of the frame) and beside a street tree, and the Tale camera beside a utility pole, so a dark column filled the frame. Surge camera is now `[8.7, 1.8, 4.7]` looking at `[3.7, 1.0, -1.3]` (between two pillars, tree out of frame, eye height so a parked car's roof stays off the crowd); Tale camera `[12.2, 1.5, 4.6]`. **Ground contact (same day, owner: "check that the coffin wheels don't sink into the ground").** The road surface is at y 0.012 (`ROAD_Y` in `src/parade.js`), but the coffin's three wheels reached 1.5 cm below their axle line and stood on y 0, so they sank about 2.7 cm; the shoes you look at and the litter (soles 2 cm thick), the barrow, the parked cars, Cecil's bicycle and the landed felt hat were all 1.2 cm into the asphalt too. All now stand on `ROAD_Y` (measured: the coffin's wheels bottom at 0.013 to 0.014 in every turn of the wheel). Not yet checked the same way: the yard and the lane (only bush leaves and a half-buried ball were reported, both meant to be below ground). Not heard: the sound and music under the films, and frame rate on a real phone.

**No two runners alike (12 December 2026, docs/PEOPLE.md 5b).** The audit now runs `faceCheck` over the story people, the background people and the surge crowd (walkers measured over their run). It found 26 runners who looked alike. Each runner now wears a clearly different cloth tint (a stronger palette in `makeCrowd`), and runners sharing a body get tints far apart. The audit reports 0, and the surge was looked at in rendered frames.

## Chapter 4, "Nobody Saw It" (first slice, 2 December 2026)

**Playable:** the downtown road at dusk (a low orange sun, a rose sky, softer light; `setDusk` in `src/main.js`), empty and quiet. The four people from the lane (Auntie Dell, Mr Hinds, Cecil, Dawn) now stand on the road, each with a **different story of what they saw** (nobody saw it; `TALKS4` in `src/content.js`). Then **"Let's sort what we know"**: four cards sorted into We know it / A guess / Nobody knows, through the shared quiz (`engine/quiz.js` `sortItems`, the same as Bog Walk's), with a short reason for each and no fail screen. Then a short card, **"Why did it spread so fast?"**, with the game's own twist: Auntie Dell, Cecil, Mr Hinds and Winnie each know a Mr Brown, so a rumour about someone you know travels fast. **The card says this is the game's own guess** and nobody has shown why this rumour ran so far. Then a look at wheel marks in the road dust (one line, then three, then none; they could be a cart, a bicycle, a barrow), then a dusk look: three ordinary John Crows settle on an awning and one turns to look at you, saying nothing. Two journal pages unlock: "What the record says" and "Who was Mr Brown?". The Chapter 3 end card now offers Chapter 4.

**Sources:** the Spanish Town police denial and the principal's denial come from the Gleaner (Williams, 2024); the principal is not named and "my teacher says nothing happened at school" is Dawn's imagined line. The song details come from Wikipedia citing Katz. The Mr Brown twist is the game's guess and is labelled as one.

**Checks, four chapters:** `?test=audit` 0 for the yard, the lane, the road and the road with the four people on it (the audit now leaves out hidden parts with `shown: true`, since the dusk crows wait above the road until their look plays); `?test=flow` 0; `?test=layout` 0 at all four sizes. Driven end to end in a browser (talks, the sort quiz, the twist card, both looks, final stage), no script errors. The dusk shot first showed only the crows' heads over a roof edge, so they were moved to an awning and the camera re-aimed.

**Stand-ins and faults, not fixed:** the road is boxes and not a 1970 photograph; the wheel marks are thin dark strips; the four people stand still in their idle clip; there is no dusk sound bed or radio music; the sort quiz has four cards only; no voices.

**Still to do for Chapter 4:** a believable dusk (graded sky, lit windows, long shadows), a real radio sound, the dusk look with a proper score, and voices.

## Chapters 5 and 6 (first slices, 2 December 2026): all six chapters now play

**Chapter 5, "The Morning Paper" (next morning, the school yard in morning light).** Tiny the newsboy at the gate, a crate of papers, and a close-up **look at the front page** (the page lifts and turns to face you). **The newspaper is made up:** it is called "The Morning Post", the page says "A newspaper made up for this game", and the journal page says the real *Daily Gleaner* front pages of 28 and 29 October 1970 have not been read, so the game does not guess at their words. Mrs Wint the principal says nothing happened at her school (fictional; the real principal in the 2024 Gleaner piece is not used). Granny Ivy tells the Rolling Calf from Beckwith (1929): it follows the sugar wagons for the molasses and is afraid of the moon (journal page "The Rolling Calf"). Then **"The Sky"**: a look up as a flock of John Crows turns slowly over Kingston, "They are only birds. They are always only birds."

**Chapter 6, "The Record" (the lane, weeks later).** A close-up **look at the shop radio**: the dial glows, and an **original** short reggae-style riff plays (a bass walk, offbeat chops and a soft drum, made in code in `riff()` in `src/main.js`; it is **not** the real song and not made from it). A card then says Glen Adams wrote the song after hearing the story, Lee Perry produced it and The Wailers recorded it at Randy's in 1970, selling about 15,000 copies (Wikipedia, citing Katz), and that the music heard is original. Then Dawn asks, "But who was Mr Brown?" and Joy answers, "Nobody knows." A final card, "Mr Brown, 1970 is finished!", asks "What do you think the crows wanted?" and offers the journal, Chapters and Start again. Journal pages: "The newspaper", "The Rolling Calf", "The song".

**Bug found and fixed along the way (none of the automatic checks could see it):** Winnie is in three places (yard, lane, road) and all three were the same body object, so he would sit in only one of them. Every person is now a clone of the packed body. The dev audit now also runs every chapter's place with that chapter's people standing where they stand in it (a person standing 63 cm from another was found and moved).

**Checks, six chapters:** `?test=audit` 0 for all six; `?test=flow` 0 (all six chapters); `?test=layout` 0 at all four sizes. Chapters 5 and 6 driven end to end in a browser, no script errors. The newspaper page first faced the wrong way (the camera saw its back) and Mr Hinds stood in front of the radio; both fixed.

**Stand-ins and faults, not fixed:** the flock in "The Sky" is still built from solids and reads as dark shapes (the perched crows are the scan); the page, crate, radio and every place are boxes and not based on 1970 photographs; no voices; no score under any scene; Tiny and Mrs Wint are reused bodies not yet reviewed in full; Mrs Wint is `sel_crowdwoman66` and Tiny is Winnie's body with Winnie's face (they are never on screen together).

## Environmental polish, pass 1: ground, sky, light, trees and hills (2 December 2026)

Done with the shared engine modules, not our own copies (rule 10):
- **Sky** (`engine/sky.js` `makeSky`): a dome with soft clouds, stars and a moon, set for each hour: noon, morning and dusk (`setLight` in `src/main.js`). At dusk the sky runs rose to violet with a few stars and a low moon.
- **Ground** (`engine/ground.js` `groundTex`): photographs of earth for the yard and the lane (with ruts), cracked asphalt for the roads, gravel for Parade.
- **Trees and bushes** (`engine/flora.js`): mango trees with fruit in the yard (7.5 m and 6.8 m) and behind the lane, coconut palms along the road, a plane tree and palms round Parade, and a leafy bush hedge in place of the old green boxes. Trunks are solid. **The red hibiscus flowers on the hedge are gone and still to do.**
- **Hills** (`engine/hills.js` `hillRange`): wooded hills rise behind every place, as the Blue Mountains rise behind Kingston. A general backdrop, not a surveyed skyline.

**Checks after this pass:** audit found two trees growing up through the last shops on the road (moved); then 0 in all six chapters; flow 0; layout 0 at all four sizes. Looked at by eye: the yard (two views), the lane, the road and the dusk road.

**Pass 2, surfaces (2 December 2026):** the school block and the road's shops are dressed in the shared plaster picture (`engine/building-tex.js`), the lane's board houses in weathered painted boards (`engine/house-detail.js` `paintedBoards`), and every roof and the yard fence in weathered corrugated zinc with ridges and rust (`weatherZinc`). `shared-tex.json` lists `tex_1700`. Audit, flow and layout still 0.

**Pass 3, life (2 December 2026):** four parked cars on the road, from `engine/cars.js` (a Ford Anglia, two Minis and a Morris Minor in 1970 colours; the real Anglia and Mini models are swapped in when they load, the Morris Minor is the engine's code-built shape), and one brown yard dog wandering the east end of the lane (`engine/dogs.js`). **Credits:** the Credits panel now names the Anglia (Grayson08), the Mini (Ivan_WSK) and the dog (MAXDESIGN-3D), all CC BY 4.0, and the CC0 tree, ground and leaf pictures. Which cars really stood on these streets in 1970 is **still to be checked** against photographs (rule 3). The audit found Dawn standing inside a parked Mini in Chapter 4 (moved); then 0 in all six chapters; flow 0; layout 0 at four sizes. Looked at by eye: the road with its cars and the lane with the dog.

**Pass 4, sound, the crowd and the crows (2 December 2026):**
- **Sound with a place:** every place and hour has a steady bed from the shared engine (`mixBeds`: wind, traffic, a little crowd; crickets at dusk) and, now and then, a far-off sound (`chirp` birds by day, `dogFar`, `carFar`, `hornFar`). The crowd bed swells during the Surge. One-shots run only when sound is on and running.
- **The crowd in Chapter 3:** eight different people from Selassie's crowd (four men and four women, each with their own clothes) and six cloth tints, sixteen runners with their own stride and a weave, running past in a quick burst (about 6 m a second) and then a quiet road; **things dropped as they pass** (six shoes, two hats, a bag, three oranges) that stay on the road for Chapter 4. The coffin's wheels have spokes so the turning shows. The wheel marks no longer show before Chapter 4's look. A parked Mini that blocked the tale shot was moved.
- **John Crow, rebuilt** from simple solids to read as a turkey vulture: a small bare red head, grey nape, pale hooked bill, dark plumage, a silvery flight-feather edge, a fanned tail, pink legs, wings hinged at the shoulders that fold or spread. Still **not modelled from a photograph or a real model** (rule 3): that is to do.
- A script error found by the layout run (one-shot sounds called with audio not started) was fixed.
- Audit 0 in all six chapters, flow 0, layout 0 at four sizes.

**Pass 5, life and detail (2 December 2026):** **background people** from `engine/ambient.js`: four children playing in the school yard, two neighbours chatting at a porch in the lane, and two people watching the road from their shop fronts (reused crowd bodies from Selassie in light copies; they keep clear of the story people). **Real washing** on the lane's line from `engine/laundry.js`. **Red hibiscus flowers** on the hedge (one instanced mesh, spaced so none touch; the audit found overlapping flowers and they were re-spaced). Audit 0 in all six chapters (background people are not yet in the audit: to do), flow 0, layout 0 at four sizes. `?test=ambient` is not yet wired.

**Pass 6, the shared picture and shadows (2 December 2026):** the game now draws through `renderFramed` (`engine/cine.js`, the shared graded look, soft corner shading, glow, light shafts and dust from `engine/look.js`) and has real sun shadows on computers (`engine/sunshadow.js`; a phone keeps the blob shadows and pays nothing). The dusk road now has a real sunset glow, a sun at the horizon and long shadows. The newspaper crate is hidden until Chapter 5 and is not a wall before then. **Dev only:** `?fast` skips shadows and the graded picture, because the automated runs use a browser with no graphics card (about 6 frames a second there, so every timed look runs slowly); the drives' waits were lengthened. Audit 0 in all six chapters, flow 0, layout 0 at four sizes; chapters 1, 3, 4, 5 and 6 driven end to end again with no script errors.

## Environmental polish, pass 8: buildings and street detail (2 December 2026)

The owner said the buildings and environment needed more detail. New file `games/mr-brown/src/details.js` (small builders, game-only for now; the shared ones, `engine/house-detail.js`, are already used):

- **School (yard):** real louvre windows with frames and sills, a four-panel classroom door, a veranda (zinc roof on posts, fretwork valance, concrete floor), a gutter along the eave, the Jamaican flag on a pole with a gentle wave, two water drums.
- **Lane:** every house has a panel door in its own colour, a louvre window, a concrete step, a gutter and, on every second house, a water drum. North houses (except the shop at x 0.5) have a small porch with fretwork. Six utility poles stand in the gaps between houses with three wires sagging between them.
- **Parade:** ribbed roll shutters (some half up), blank sign boards (no shop names are invented), shop windows with goods on shelves, louvre windows, utility poles with wires along both kerbs.

Checks after this pass: audit 0 in all six chapters (the first audit run found insulators floating above the cross arm and the poles overlapping doors and roof edges; both fixed), flow 0, layout 0 at four sizes, chapters 1, 3, 4, 5 and 6 driven end to end with no script errors. Still plain: the lane's back fences, the shop interiors, and the 1970 look of signs (no photograph checked yet).

## Pass 9: the crows in coats, the coffin cart and the barrow (2 December 2026)

The owner asked for more detail on the John Crows and the coffin. In the crowd's tale the three crows are now seen at mourner size (1.7 and 1.2 times the real bird) in a lathed coat with a white collar, lapels and brass buttons: two black coats and top hats, and the Little Crow in red (its hat still comes off for the nod). The coat stops above the feet, so the real turkey vulture's legs and feet show on the lid. The coffin sits on three cart wheels (iron tyre, hub, eight wooden spokes: one at the front under a fork and tongue, two behind) instead of the old thick discs. The overturned barrow is now a deep iron tray on two handles and legs with a tyred wheel. Audit 0, flow 0, layout 0 at four sizes, chapter 3 driven end to end.


## Pass 10: fitted coats, hats on the head, new feet (4 December 2026)

The owner, looking at the tale: "the hats should be tipping on their head and the suits fitting a bit better", "red one is hard to make out", "the editing by their feet is a mess too", "cant we rebuild the feet".

- **Feet rebuilt.** The scan's lowest 15 cm (feet, tail and bits of the museum mount) came out shredded. The three crows on the coffin use a copy of the scan cut off at 0.15 of the bird's height, inside the coat (`makeCrow({ dressed: true })`, `src/yard.js`), and stand on rebuilt legs: the pale pinkish legs of a turkey vulture, three long front toes and a short back one, each with a dark claw, gripping the lid. The yard crow and the dusk crows keep the whole scan (they have no coat to hide a cut); their feet are still the scan's and are seen small or far.
- **Coats cut to each bird.** When the scan loads, `src/yard.js` measures it once: the body's reach in 24 directions every 2 cm of height, the height of the back, the crown of the head, and the line and thickness of the neck (a capsule from the head to the body, so the folded wings are counted as body, not neck). Each coat (`src/parade.js`, `dressCrow`) follows that outline 1.6 cm clear of the feathers up to the shoulder line, then drapes over the back in to a collar fitted round the neck; it is cut away in front and hangs in tails behind. The folded wings of this scan stand as high as the head, so a dressed bird's wings are trimmed at half its height plus a little (0.5), inside the coat, which gives the coat rounded shoulders instead of a hump; the whole head and neck are kept. Black silk lapels, a white collar with the shirt closing it, three brass buttons.
- **Hats on the head, tipped.** Each top hat is smaller than before (it was wider than the head), set down onto the crown that was measured, and tipped to one side by about 25 to 30 degrees, the low edge of the brim on the head. The Little Crow no longer makes his hat vanish: he lifts it up off his head and forward, brim to you, as he bows, then puts it back.
- **The Little Crow is easy to see.** He stands at the front edge of the lid between the two tall crows, at 1.4 times the real bird (was 1.2, behind them), in a brighter red with black facings and brass buttons.
- **Looked at:** the two tall crows and the Little Crow from the front, three-quarter, side and back, whole and with the head and hat close up, in the tale's light; and the tale film from its own camera at eight moments, including the hat lift. `?test=audit` 0 in every place. Not looked at by a person yet; the coats are smooth cloth with no seams or pockets.
- **Then capes, not coats (same day).** The owner: "would it work better if it was more like a coat / cape so we could see the shape of the birds?" Yes: the fitted coat hid the hunched back and the dark breast that make a John Crow read as one. The crows now wear mourning capes (`CROW_DRESS = 'cape'` in `src/parade.js`; `'coat'` brings the fitted coat back): the same measured drape from the collar over the real hump of the folded wings (not trimmed for a cape) and down the sides and back, open at the front (from -0.62 to 0.62 radians), fastened at the throat with two brass bosses and a short chain. The breast, the bare head and the shape of the wings show. To close the scan above its ragged lower part it is now cut at a fifth of its height (0.2), and a rounded underside in the scan's own feathers (texture taken from a patch of the breast, darkened for the shade under the body) sits inside the body's outline, so a natural length of leg shows below it. Looked at from four sides at two distances and in the tale from its camera; `?test=audit` 0. The witness's words are "coats"; a mourning cape is a cape-coat, and the game still says coats.

## Pass 11: feet for every crow, ruts, dusk (4 December 2026)

The owner, after a list of open faults: "fix all, leave the coffin alone, I like it". The coffin (a plain box cart on three wheels) is **not to be changed** unless the owner asks.

- **`mendCrow(c, S)`** (`src/yard.js`, exported) is the shared rebuilt underside and legs: a belly of the scan's own feathers over the cut scan, and pale legs with three front toes and a back toe, each with a claw. The coffin crows, the yard crow and the three dusk crows all call it. The yard and dusk crows are now `makeCrow({ dressed: true })` (the cut copy) plus `whenCrow((S) => mendCrow(c, S))`. Looked at: the yard crow from four sides. The dusk crows were not looked at on their own.
- **Wheel ruts** (Chapter 4 tracks, `rutMat()` in `src/parade.js`): a transparent canvas texture, soft dark groove, pale pressed-up edges, scuffs and a faint tread, lying at `ROAD_Y + 0.004` (was thin dark boxes). Seen from the road at dusk; they read as faint paired tracks.
- **Lit windows at dusk:** shop-window glass (`shopWindow` in `src/details.js`) is tagged `userData.shopGlass` (and not batched); `setLight()` in `src/main.js` makes it glow warm at dusk and plain by day. The rose sky and stars were already there (`sky.setSky`).
- **Far radio at dusk:** `riff(far)` plays a muffled, quiet copy of the shop-radio riff now and then in the lane and on the road at dusk (`ambientSound`). Built, **not heard by a person**.
- **Dusk witnesses fidget:** in Chapter 4 (stage 40 to 49) each of the four people plays `WeightShift`, `HeadTurn` or `Nod` once every 6 to 14 s, never while talking (`frame()` in `src/main.js`). Not watched by a person.
- `window.__mb` (dev) now also exposes `setLight` and `setDusk`.
- **Checks after this pass:** `?test=all` FLOW 0, RESUME 0, HELD 0, CLOTH 0, WALKERS 0, AMBIENT 0, every `?test=audit` place 0, LAYOUT 6 (only the dev `#autolog` covering panels at 900x600). `npm test` was not rerun after this pass (it passed, 369, before it).
- **Still open from the owner's list:** the road, lane and yard are boxes, not built from 1970 photographs (Ward Theatre and Coke Church not built); the rule-15 full check of Auntie Dell, Mr Hinds, Cecil, Dawn, Winnie and the running crowd; a look for the two women said to share a pink-dress body (Dell is blue and Miss Lyn has a green skirt in their recipes, so the note may be wrong); real shadows and long dusk shadows; Parade draw calls and a real-phone frame rate. Needs a person: the listening pass, the Gleaner and Katz at source, the release date and label, a Jamaican reader.

## Pass 10: a second review of every model (2 December 2026)

A fresh look at each model in its own close-up, and what was fixed:

- **Crows in the tale** faced away from the camera, so only grey backs and coats like sacks showed. They now turn toward the pavement the tale is watched from (the Little Crow looks straight out), in slimmer coats, so the bare red heads, white collars, lapels and buttons show.
- **The newspaper close-up was broken**: the camera looked level over the crate at the empty gate. It now looks down at the crate, and the page rises into the middle of the frame.
- **Shoes** (the one you look at and the ones the crowd drops) were two brown boxes. Each is now a leather shoe: rounded sole, heel, toe, a quarter round the heel, an opening and laces. A dropped shoe stood between the camera and the one you look at; it was moved.
- **Dusk crows** had no wings to move (the real model is one solid mesh), so they dropped out of the sky stiff. They now come down as a winged bird and settle as the real one, and the middle one turns its whole body to look at you, as the line says. The camera was raised so the roof edge shows.
- **The sky flock** was big and close and flapped fast. John Crows soar, so the flock is now higher and smaller and the wings only teeter.
- **Lane porches** had a fretwork pattern that read like a barcode; now the same lace edge as the school.
- **The market bag** has a flap and a handle.

Then the four things left plain (owner: "fix these"):
- **Wings:** the gliding crows have shaped wings: dark coverts along the front, silvery flight feathers behind with a ragged trailing edge, and six fingered primaries spread at the tip (the two-tone underwing a John Crow shows in the sky).
- **Coffin:** the model's pale pine is stained a dark varnished mahogany.
- **Awnings:** corrugated zinc sloping out from the wall, with a painted front board and tie rods back to the wall, on two posts.
- **Signs:** painted boards that name a trade only (Dry Goods, Hardware, Barber, Bakery, Tailor, Shoe Repair, Grocery, Pharmacy, Watch Repair, Haberdashery, Furniture, Patty Shop, Records, Fish & Meat). No business names are invented and no real brands are shown (rule 3). Which trades stood on this road in 1970 is still to be checked against a photograph. Audit 0, flow 0, layout 0 at four sizes, chapters 1, 3, 4, 5 and 6 driven end to end with no script errors.

## Engine stride: what was measured, and the fix (2 December 2026)

Swept the clip speed for each walker and found the speed where the feet stop sliding (the true stride), then compared it with `strideOf` in `engine/anim.js`:

| Body | Clip | strideOf | true stride |
|---|---|---|---|
| Tiny, Winnie (boy, 0.8) | Walk | 1.31 | 1.29 to 1.34 (right) |
| Hinds, Lyn, Wint, Ivy | Walk | 1.33 to 1.65 | within 3 cm (right) |
| Dawn (girl, 0.8, skirt) | Walk | 0.96 | 0.74 |
| Hinds, Cecil, Tiny | Run | 3.03, 2.77, 2.27 | 2.54, 2.20, 1.83 (about 0.8 of it) |
| Dell, Lyn (skirt) | Run | 2.81, 2.40 | 1.83, 1.57 (about 0.65) |

So the fault is not a child-only fault: `strideOf` is about 20% long for **every** Run, in every game, and longer still for skirt wearers (the knee hold in a stride is not in the measure). The clips carry no hips position track, so that is not the cause. The cause: `strideOf` counted only a planted foot's backward travel, but a foot that is down also slips forward a little as it lands and pushes off; the walking check counts both. It is now a signed sum at 96 samples a loop, and a standing skirt is measured in its real pose (knee hold included). Mr Brown's walkers went from 2 faults to 0 (Winnie's run 25.7 to 1.3 cm, Dawn's walk 22.9 to 0). Every other game's `?test=walkers` was run before and after: Port Royal 3 to 1, Kendal 2 to 2 (both left are clip speed limits, Kendal's girl factors were taken out), Garvey 0 to 0, Nanny 3 to 3 (unchanged); `npm test` 366 of 366 pass. Details in `docs/TODO.md`.

## Checks still open, and what the cloth check found (2 December 2026)

**`?test=cloth` is now wired** (`auditCloth` in `engine/audit.js`, every person and every background person, in Idle, two Walk poses and a talk pose). It reports **CLOTH 65** (499 points), so cloth is **not clean**:
- **Body shows through shirt:** the Selassie boy body (Winnie in the yard, the lane and the road, and Tiny) shows the body through the shirt at three points, worst **25.7 mm**, in the Idle pose. Cecil (`sel_crowdman66`) shows it at up to 13.5 mm in Idle and Walk; Miss Lyn 8.4 mm in one Walk pose.
- **Skirt shows through belt:** Mrs Wint, Dawn, Miss Lyn and Granny Ivy, up to 7.5 mm in Walk poses.
- **Background copies** (the light crowd bodies): jagged hems on the girls and women, up to 10.7 mm, and the men's trousers show through the base layer at up to 7.4 mm.
- Auntie Dell and Mr Hinds report 0.
- **Cause:** these are the shared bodies' clothes from `tools/garvey/era.py`, built for Selassie and Air Jamaica. Fixing it means changing the shared builder or rebuilding the bodies (`bpy` 5.3.0 and the MakeHuman data are installed in the working environment, MPFB is not), which touches every game, so it needs the owner's go-ahead (rule 10 and the 5 pose checks of rule 15). **No claim of "no tears" is made for any person here.**

**`?test=walkers` is now wired** (every full body walks whole loops; the light crowd copies are left out because the audit cannot measure their shoes). It reports **WALKERS 2**: **Winnie running** (Chapter 3, the boy body at 0.8 scale, the shared Run clip, 2.8 m/s) slides his feet **25.7 cm** in each loop, and **Dawn** walking (the girl body at 0.8 scale) slides **22.9 cm** in each loop. The slide does not change with speed, so it is the engine's stride measure for child bodies (`engine/anim.js` `strideOf`, `ctl.pace`) and not a speed the game chose; it needs an engine fix (rule 10), not a game fix. Adults slide 0 to 2.7 cm (good is under 3 cm). Sink and float are within 2.2 cm for everyone. A first version of Winnie's run was unpaced and slid 130 cm a loop; the run is now paced to its speed (`WINNIE_RUN`) and the crowd's runners likewise.

**Not wired:** `?test=ambient`. (`?test=held`, `?test=resume` and the autoplayer `?auto=N` are wired since 3 December 2026.)

**Voices:** none are recorded. They need a cast chosen with the owner and the audio tools (`docs/audio/HANDOFF.md`).

**Menu and release (done 2 December 2026, at the owner's request to push to main for testing):** the folder is now `games/mr-brown/`, the menu card sits between Air Jamaica (1969) and Eventide (1980) with `data-genres="folklore"`, `data-age="13"` and the `data-warn` note, the thumbnail is `menu/mr-brown.jpg` (the tale: three crows in coats on the coffin cart), and `README.md` has its row. The two tests that count games now expect 18. Voices, scores, lip sync and the autoplayer were added on 3 December 2026 (below). No trailer yet: the owner said not to make one for now (3 December 2026).

## Voices, lip sync, music and the autoplayer (3 December 2026)

**The title screen speaks (5 December 2026, owner: "mr brown doesnt seem to have any menu screen audio").** The title page had the speaker button but no `<audio>` and no recording. `games/mr-brown/site/mr-brown-intro.mp3` (the Narrator, mysterious, 18.4 s, -19 LUFS) now plays when the title shows, like the other games; how it was made is in `docs/AUDIO.md`, "The Mr Brown title intro". Not yet listened to by the owner.

**Every line is spoken.** 106 clips (113 since Chapter 2's two new scenes, 3 December 2026), recorded with Cartesia from the owner's saved voices, one voice per person (`tools/audio/mr-brown-cast.mjs`, which writes `voice-cast.json` for the people and `voice-lines.json` for the Narrator):

| Person | Voice | Note |
|---|---|---|
| Winnie | Young jamaican boy | fictional |
| Miss Lyn | Woman generic | fictional |
| Granny Ivy | Mom (older lady) | fictional |
| Auntie Dell | Shauna (middle aged woman) | fictional |
| Mr Hinds | Winston Stona | fictional |
| Cecil | Spragga | fictional |
| Dawn | Small girl child | fictional |
| Tiny | Aiden (young boy) | fictional |
| Mrs Wint | Faye Ellington | fictional |
| The Narrator | Narrator | the look lines, the two cards that are read (the song, the sort's answer), the Start again card, and the sort's own lines |

Joy is the player and is silent. A line's tone follows its `mood` (a happy line is lifted, an afraid or sad one slower). The talk-again lines (`FLAVOUR`) are recorded too: `content.js` exports `PEOPLE` so `tools/audio/again-cast.mjs` knows who says them. The shared lines (quiz replies and scores, the end line) were copied in with `tools/audio/shared-voice.mjs` and `quiz-lines.mjs --shared`. Every clip is at -19 LUFS (`balance-dir.mjs`), and `node tools/audio/coverage.mjs mr-brown` reports 72 lines with a recording and 0 without. **Not yet listened to by the owner.**

**Lip sync.** `voices/lips.json` holds 69 lip tracks (one per character clip), made by `tools/audio/lipsync.mjs` with Vosk word times. The engine (`engine/gesture.js` and `engine/face.js`) moves the speaker's mouth from them with no game code. Checked in a browser with sound on: Winnie's first line plays its 2.85 s clip and his mouth opens and closes through it (0 to 0.62), not just once.

**Music (rule 16).** Five original scores (the `ripple` bed, B dorian with bells and a quicker pace, was added for the Ripple film on 3 December 2026), synthesised by `python3 tools/audio/make-score.py mr-brown` (no samples, nothing licensed), mono 32 kbps, peak -13.2 dB: `story` (B dorian, soft bells, for the Bell and the morning sky), `chase` (minor, quicker, a slow tremolo, for the crowd surge), `tale` (phrygian, a little uncanny, never frightening, for the crowd's tale) and `dusk` (minor, low, no bells). These five looks are story films of their own, so each passes `bed` to `engine/lookshot.js` (new, 3 December 2026: a look with a `bed` plays that score under it through the shared player, ducked under a voice and stopped on skip and back). The plain looks (the crow, the shoe, the paper, the wheel marks) have no bed, as in every game, and the radio has its own riff. **Not yet listened to.**

**Autoplayer.** `?auto=N` (dev build) plays from chapter N to the end, `&one` stops after one chapter: it clicks through cards, dialogue and the sort, does each need where it is, logs every stage and any error, and writes STALL after 20 quiet seconds. It found a real fault: after the Surge and Tale, the morning sky and the dusk look, nothing cleared `busy` when a look was skipped, so the game would hang there. That is fixed. Run on 3 December 2026: all six chapters, no errors, "AUTO END".

**Two text fixes:** the Chapter 2 card said "Chapter 3 is still being made" (it is playable: it now says "Now you follow it to Parade"), and the journal called Mrs Wint "the neighbour" (she is the principal).

## The crowd, Chapter 2's scenes and saved progress (3 December 2026)

The owner asked for four things: the places modelled on 1970 sources, a livelier crowd, Chapter 2's two missing scenes, and saved progress.

**The crowd in the Surge** (`makeCrowd`, `surgeAt` in `src/main.js`) is now **26 runners**: the eight grown-up crowd bodies and four children from Selassie, each with its own cloth tint (nine tints), size, pace and place in the road. Their steps are out of time with each other. **Speed (3 December 2026):** each runner moves at 0.9 to 1.0 of the most its legs keep time with (`topSpeed`, 3.4 to 4.7 m a second), not the 26 to 37 m a second it had, when every foot slid; to keep the crowd streaming past the camera the Surge look runs 10 s (it was 4.5) and the runners start in a tighter bunch (x 11 to 22). `?test=walkers` checks the gap.
- **Glancing back:** about a third turn their neck and head to look over a shoulder for a moment, then face front again.
- **Tripping:** three runners trip (the Mixamo `JogStumble` clip, played once), lose about 2.6 m, and run on. Measured on 3 December 2026: the hips never go below 0.71 m in the whole clip, so it is a trip and a catch, never a fall (rule 4). It is recorded as reviewed in `tools/checks/mr-brown.json` (`rule4Reviewed`).
- **The hat:** one man's brown felt hat lifts off, tumbles and lands on its brim in the road. It stays there with the shoes and oranges for Chapter 4.
- Everything is driven by the scene's own clock, so a skipped Surge leaves the hat and litter in the same place.
- **Still to do:** two women share the pink dress body (tinted differently); the crowd bodies have not had a full rule-15 check while running.

**Chapter 2, two new scenes** (from the script):
- **"Look at Auntie Dell's washing line."** (stage 21, after the five talks; `LOOKS.washing`, `src/lane.js` `reveal.washing`):
  - a breeze swings the cloths out from the wires;
  - a big bird's shadow, head first with its wings spread, slides across the sheets from north to south;
  - Auntie Dell looks round with you (`cast`, `LookAround`);
  - "You look up. Nothing is there."
  - The shadow is painted in the cloths' own shader (a bird-shaped mask moved along the line), so it falls only on cloth and never hangs in the air between the clothes. A first try with a dark shape in the air looked wrong and was replaced.
- **The Ripple** (stage 23, a film with its own score `ripple`; `rippleFilm`, `rippleAt`, `src/lane.js` `reveal.ripple`):
  - a close shot of a front door at the lane's west end swinging open, and a neighbour stepping out;
  - then the lane from above. A warm glow spreads east down the lane, each front door swings open on its hinge as the glow arrives, and a neighbour walks out onto the step to talk, wave or point (eight people, grown-ups and children, from the crowd bodies).
  - The sound is doors banging open one after another and a bicycle bell (`doors` in `engine/look-sounds.js`).
  - Then the chapter's end card.
  - The neighbours stay on their steps if you keep looking around; a chapter start puts the doors and the washing back.
- **Every door in the lane now hangs on a hinge** over a dark doorway.
- **Voices:** seven new Narrator lines (Cartesia, the Narrator voice, -19 LUFS).

**The washing line is now a Jamaican yard line** (owner, 3 December 2026: "our clothes lines are usual metal T and wire", "the line should have a little bend in it"):
- galvanised pipe T-posts set in small concrete feet;
- three wires that sag about 13 cm at the middle;
- washing on two of the wires, pegged along the sag.
- It is built by the new shared `clothesLine` in `engine/laundry.js` (rule 10); the other games' lines are listed in `docs/ENGINE.md` to move over.

**Saved progress:**
- The game now saves the stage you reached, as well as the journal pages, after every step.
- The title shows **Continue** when there is a game to go back to. Continue starts the chapter you were in and puts back what you had done there: Chapter 2's board of what people say, Winnie at Parade in Chapter 3.
- A timed scene you left in the middle plays again. At the end of a chapter you go on to the next one.
- `?test=resume` checks it (RESUME 0).

**Checks, 3 December 2026:**
- audit 0 in all six chapters;
- flow 0, walkers 0, held 0, resume 0;
- layout 0 at 390x800, 667x375, 800x500 and 1280x720;
- `npm test` 369 pass, lint 0 new;
- the autoplayer plays Chapter 2 through (stages 20, 21, 23, 22, then the end card) with no errors.
- Looked at by eye in screenshots: the washing look (the posts, the sagging wires, the shadow on the red shirt) and the Ripple (the first door opening with a man stepping out, the doors and neighbours down the lane from above).
- **Not yet listened to:** the new score and lines.

## Places from photographs (3 December 2026, first pass)

The National Library of Jamaica photographs were looked at this time (items 884, 6973, 9029, 1105, 1713, 5396, 12103, 5650, 3581). **No 1970 photograph exists in that set; the nearest are 1965 to 1978.**
- **Downtown road (`src/parade.js`):** the shop rows are now two-storey blocks whose upper floor runs out over the pavement on square pillars (a covered walk), some with an open balcony and balustrade, and single-storey shops with a flat concrete canopy (items 6973, 1105, 5650). Trade names only.
- **Parade:** a park behind spear-topped iron railings on a kerb wall, with paths, lawns, shade trees, palms and a round fountain (items 12103, 3581). It was Victoria Park and was later renamed St William Grant Park. **Corrected 3 December 2026:** the earlier note here said 1977, but no source read says so. The Jamaica National Heritage Trust page (jnht.com, St. William Grant Park) says only "after Independence the name was changed", with no year, and the National Library of Jamaica titles a photograph "Victoria Park", August 1978. So which name was in use in October 1970 is **not settled**; the game never writes the park's name on screen, so nothing shown is wrong, but do not add a sign or a line that names it until a dated source is found.
- **Lane (`src/lane.js`):** houses now have pitched zinc roofs with painted board gables (item 5396, a 1972 Kingston tenement yard).
- **Landmarks (`src/landmarks.js`, second pass, 3 December 2026):** the **Ward Theatre** on North Parade (six tall columns with capitals under an entablature, a pediment and three doorways, from item 884) and **Coke Methodist Church** on East Parade (grey stone, a tall square corner tower with a crenellated top and four pinnacles, lancet windows, a pitched roof and a white railing, from items 1341 and 1490). First models from small photographs, so proportions are approximate; no name or carving is painted on either (the Ward's carved arms are a plain panel).
- **The street (owner, 3 December 2026: "trees in the walkway, repetitive cars and same colours, need more environmental details on the street, add a dog"):** nine parked cars, no two alike (Morris Minor, Ford Anglia, Austin Cambridge, VW Beetle and Mini in nine colours, a few parked crooked); six street trees along the kerbs with whitewashed rings; a dashed centre line, manhole covers, kerb drains, oil-drum bins and two fruit stalls under the walks; two more people watching; **a brown street dog** (`engine/dogs.js`) at the west end near where you start, with far-off dog barks now in Parade too.
- **Not done:** a check of the road's layout against a map, the school yard, and children in school uniform (the bodies are Selassie's and the clothes recipes are not changed).


### Building colours and textures (3 December 2026)

The owner said every building looked the same. Now: Parade shop fronts pick one of three wall kinds (painted plaster, bare old brick, stone) from the shared `buildingMat`, with ten painted colours for plaster and the floor above painted its own colour; the lane houses use ten bold paints (`PAINTS` in `lane.js`) instead of five muted ones; the school block is yellow plaster with a blue-green painted band along its foot. Audit, flow, walkers and layout all report 0. Still to do: real school-yard dimensions from sources, and children's school uniforms (bodies are shared with Selassie).

## Full character check, Mr Brown people (3 December 2026, rule 15)

Run with `tools/review/full-check.mjs mr-brown` for `aj_mum`, `aj_hines`, `sel_crowdman66`, `sel_girl66`, `sel_boy66`, `sel_mum66`, `sel_adina66` and `sel_crowdwoman66` (Idle, Walk twice, Talk1, TalkM1, Point, Wave, LookAround, Run twice, Cheer, OldIdle as each plays them; front, three-quarter, side and back, the clothes and neck close up, and the crowd copies). Sheets were looked at for the boy, Granny Ivy (`sel_adina66`) and the crowd man; the rest were read from the cloth report.
- **Auntie Dell (`aj_mum`) and Mr Hinds (`aj_hines`):** no cloth faults reported in any pose.
- **Pin-prick faults, not fixed (shared Selassie bodies, a cloth-engine job):** the boy shows body through the shirt at the armhole in Walk, worst 25.9 mm; the girl, 20.9 mm in Point; the crowd man, 13.4 mm at chest and sleeve in Idle and Walk. They show as one or two tiny red points per pose, no visible tear at game distance.
- **Running faults, not fixed:** the skirted women (Granny Ivy, Miss Lyn, the crowd woman) show the skirt through the belt at a run, worst 20.3 mm (31 points) in one frame and 12 mm in another, and the hem is lopsided at the back in Run. These are the women in the crowd surge and in Winnie's chase.
- **Walk, belt and skirt:** 1.6 to 6.5 mm on the girl and Granny Ivy, not visible.
- **Not looked at:** the eight door neighbours as a set (they use the same crowd bodies, so the same faults apply), a pale-colour test, and seated poses (nobody sits in this game).

- **Checked:** audit 0 in all six chapters, flow, walkers, held and resume 0. **Not run after this change:** layout at four sizes and the full six-chapter autoplayer (stopped for usage); run both before the next release.

## Research for the 1970 look (so far)

The National Library of Jamaica's digital collection has street photographs to model from (searched 2 December 2026; **the pictures themselves have not been looked at yet**): King Street looking south about 1965 (https://nljdigital.nlj.gov.jm/items/show/1713), a police officer in a kiosk directing traffic at King and Harbour Streets about 1965 (item 884), a commercial building at King and Barry Streets with cars and people, undated (item 6973), and other King Street views (items 1105, 1009, 533, 6766, 9029). **No 1970 photograph was found.** For school dress: a Jamaica Observer opinion piece recalls that boys wore khaki nationwide while girls' uniforms varied by school; a Gleaner item shows free primary school uniforms were announced in May 1974 (so not 1970). **The game's children are in plain clothes, not uniform: that is a stand-in to fix** (boys in khaki, girls in a school's own colour, not a real school's).

**The street photographs were looked at (4 December 2026).** Items 1713, 884, 6973, 1105 and 1009 were fetched from the NLJ site and viewed. What they show: 1713 (King Street looking south, about 1965) the palm-lined street, a park strip and parked cars toward the harbour; 884 (policeman at King and Harbour, about 1965) a white-helmeted officer in a canopied kiosk under a columned classical building with loudspeakers on its columns, 1950s saloon cars, a thicket of overhead trolley wires; 6973 (King Street, undated, 1950s or 1960s by its vehicles) a two-storey corner building with an arcaded ground floor, a first-floor gallery, striped awnings, a painted drinks sign, lorries and handcarts, the Blue Mountains behind. Items 1105 and 1009 are **earlier** (about the 1910s to 1920s: horse carts, a tram line, early cars), so they are **not** sources for 1970. **None of the five shows a yard, a lane or a zinc fence**: they are downtown commercial streets, while the game's yard and lane are residential. So they support the shop fronts on the road (awnings, arcades, wires, signs, which `details.js` already has) but do not give the yard or the lane. The yard, lane and any Ward Theatre or Coke Church model still need sources of their own (a residential Kingston street of 1970). Not built from these: an arcaded two-storey corner building (6973) is the best candidate if the road needs a backdrop.

**Yard fence (4 December 2026).** The road fence is now corrugated zinc to 1.25 m with a row of weathered wooden pickets above it (pointed tops, a few shorter), two rails behind, and a plank gate leaf swung open against the post, after the 1974 photograph of a Kingston yard gate (National Library of Jamaica item 3357). The photograph's painted sign is not copied. The 1972 tenement yard photograph (item 5396) already guides the lane's pitched zinc roofs. Both are 1972 and 1974, not 1970; no photograph of a 1970 residential yard has been found. Looked at in screenshots; the full `?test=all` has not been read for this change yet.

**UCF Bryant Slides (4 December 2026): a closer source for the yard and lane.** The University of Central Florida's Bryant Slides Collection (stars.library.ucf.edu/bwi-slides-jamaica, 35 mm colour slides catalogued 1970-1980, so the decade of the game but not a known year) has item 17, "A street outside of Everald Brown's home in Kingston" (West Kingston: a dirt lane between tall zinc fences of mixed sheet, some dark and tarred, some flat and rusty, with leaning boards, a power pole, trees and low board houses behind) and item 222 (a board house with a corrugated zinc roof, a blue-painted verandah post, shuttered windows and a family at the door in everyday 1970s dress: printed shirts, polo shirts, knit and peaked caps, short printed dresses). Looked at by eye. This is the best look at what a lane and a yard might have been; it does not show 1970 exactly and the photographer's collection, not this repository, owns the pictures. Not yet used to change `lane.js` or `yard.js` (the lane's fences are still flat green and grey sheets): the next step is mixed zinc, dark boards and a leaning fence in the lane, then look again.

**A 1960s Kingston street in film (owner, 4 December 2026).** Kinolibrary's "1950s, 1960s Kingston, Jamaica, HD from 35mm" (YouTube; cannot be opened from the build container, only frames pasted by the owner). The frame at 1 min 19 s shows a downtown street: cream and light-green single-decker bus, a pale blue and white taxi, a white Ford Falcon, finned parked cars, overhead wires, a tall pillared building with a black railing. For the road and the parade crowd's vehicles if they are ever added; the buses and taxis of 1970 would be the same fleet a few years on.

A second frame from the same film (3 min 0 s): a downtown arcade of cream-painted two-storey shops with round arches, a deep blue-painted lower wall and pale blue shutters, a balustraded first-floor balcony, shop names painted on the fascia ("A. G. Hanna, General Importer", "Bardwell's", "Bolero", a "Carousel" sign), a tall vertical neon sign spelling TIMEX, a hanging pendant street lamp over the road, trolley wires, a cream and grey two-tone saloon car, and people close enough to read: a man cycling in a white long-sleeved shirt with a pocket badge, a woman in a knee-length white dress with a small print carrying a dark bag. The shops in `details.js` and `landmarks.js` could take the cream, blue-dado and round-arch look from this frame; not yet done.

A third frame (3 min 7 s, filmed from the top deck of a bus; the film is Kinolibrary clip ref CHX1355, uploaded 23 May 2019): a wide street with a white painted centre line, a grey and cream single-decker bus, finned two-tone cars (pink and white, grey, blue), a red pick-up truck, a white VW-shaped saloon, parked cars on both sides, a shop sign "HANNAS", a white arcaded building with tall round-arched columns and a red tiled hipped roof (not named in the film's caption, so not named here), striped awnings over a balconied first floor with a white balustrade, palms and a distant hillside, many overhead wires on tall poles. It confirms the Kingston road is wide, kerbed and painted, with a line of parked cars, which the parade road in `parade.js` does not yet show.

A fourth frame (3 min 37 s): a pale cream concrete building whose fascia reads "BANK OF JAMAICA" (the sign is legible on the frame), three floors with a deep open colonnaded loggia on the first floor, tall square columns, round arches at the corner, a wide stair up to the doors, three flags on the roof, a lawn with red-flowered beds and a palm in front, a small arched tower to the right, parked finned cars (turquoise, pale green, grey), the cream bus with a green waist stripe, and pedestrians in white short-sleeved shirts crossing; painted road words ("NO PARKING"-style letters) on the tarmac. A real downtown building a Kingston child would pass; not yet modelled in `landmarks.js`.

**Pass 7, real models (2 December 2026, owner: "the John Crows need a lot more detail", "same for the coffin etc."):** the built-from-solids crows, coffin, radio and a new bicycle are replaced by **real models from Sketchfab (all CC BY 4.0, credited in the game and in `shared/sources/mr-brown/LICENSE.md`)**, packed by `tools/mrbrown/pack_props.mjs` (sources are re-downloadable by uid; they are large and not kept in the repo):
- **John Crow:** a **museum specimen scan of a turkey vulture** (Carnegie Museum of Natural History, "Turkey Vulture", 35,726 faces, simplified to 18,000) with its real colours: red bare head, hooked bill, dark plumage, pink legs. The display stump was cut away by its colour and height; a few ragged feather ends remain at the tail. It is one solid piece, so a scene turns or tilts the whole bird (the look at the fence turns it to face you); the old built bird is kept only for the far silhouettes in "The Sky". It stands on the fence post (the audit had it floating, so it was moved onto the post at x 5.5), on the awning at dusk, and on the coffin.
- **Coffin:** "Plain Wooden Coffin" (990 faces), real wood and brass handles, on a three-wheeled frame (the wheels have spokes).
- **Radio:** "Vintage radio" (1,894 faces), its dial glows and a small warm light comes on when it plays.
- **Bicycle:** "Low-Poly Vintage Bicycle Model" (2,656 faces), Cecil's courier bicycle, leaning in the lane and standing by him on the road.
- **Not used:** a bell on a stone pillar (School Bell at Simcoe County Museum), which is not a school bell on a post. The school bell is still our own model.
- **Faults:** the crows' "coats" (a witness claim) are barely visible on the real birds and are still to be done as proper cloth; the coffin is wider than a real one (scaled to 72 % depth, still wide); the museum bird's tail end is ragged; the three-wheeled frame is still our own shape.

**Still plain, to do in the next passes:** the zinc fence is a flat grey slab (needs corrugation), the school and shops are plain boxes with flat colour (no real wall surfaces, window frames or louvres: `engine/building-tex.js` and `engine/house-detail.js` exist for this), no real shadows, no vehicles on the road (`engine/carmodels.js` has 1960s and 1970s cars), no animals (`engine/dogs.js`, hens), no background life (`engine/ambient.js`), and the places are not modelled on 1970 photographs.

**Still to do for Chapter 2:** the lane built from 1970 sources. (The Ripple film, the washing-line look and the voices are done, 3 December 2026.)

**Still to do for Chapter 1:** the Bell as a real film with its score (rule 16), voices, the audits (`?test=audit`, `held`, `layout`, `cloth`, `walkers`, `skin`, `flow`) and the autoplayer, then chapters 2 to 6.

## Still to do

- [ ] The *Daily Gleaner*, 28 and 29 October 1970 (and the days after), at source. **Tried 3 December 2026, still not reachable:** web searches find only Williams (2024), Wikipedia and later columns; the 1970 pages are in the National Library of Jamaica / Gleaner archive and need someone with access. Nothing in the game goes beyond what Williams quotes.
- [ ] Katz, *People Funny Boy*, pp. 117 to 118. **Tried 3 December 2026, not online.** What Wikipedia cites to it: the 2006 Omnibus edition, pp. 117-18, for the Wailers singing the song; a 2021 Orion edition (no pages) for "it sold 15,000 copies in Jamaica"; the Glen Adams page cites the 2000 Canongate edition (no pages) for Adams arranging and composing it. The game says "reported to have sold about 15,000" because that figure rests on an edition not seen.
- [ ] Other 1970 papers (the *Star*, the *Sunday Gleaner*) for how it ended.
- [ ] When the "John Brown" and "Mr Brown" names split, and whether "Brown" has any known meaning.
- [~] Release date of the single and credits (checked against Wikipedia's Mr. Brown and Glen Adams pages and Songfacts, 3 December 2026, none a primary source). **Agreed:** written by Glen Adams, produced by Lee Perry. **Recorded:** "1970 at Randy's" (Wikipedia, uncited); the game says that and no more. **Not settled:** the single's exact release date and label (no page gives either; Wikipedia heads it "1970 single", Songfacts says "released the following year", 1971); the album (Songfacts: *Rasta Revolution* 1971; Wikipedia lists *Rasta Revolution* as a compilation of 1974), so the game names no album. **Peter Tosh:** only the Glen Adams page says Perry had the Wailers record it "with Peter Tosh and Adams adding spooky organ riffs" (citing Katz 2000); the song page does not. The game does not name Tosh. Marley as lyricist appears only on later MusicBrainz entries for other versions; the game credits Adams, as the song page does. Needs a discography (Discogs or a Jamaican 45 listing) to close.
- [ ] A Jamaican reader who remembers 1970 to read the draft.

## Folklore chip

Already added. Give this game `data-genres="folklore"`, `data-age="13"` and a `data-warn` note on its menu card (every Folklore story is Mature 13+).

### Phone cost of Parade (3 December 2026)

Measured with `renderer.info` (dev hook `__mb.renderInfo()`, 390x800): Parade from the start drew 790 pieces, the lane 48, the yard 77. Frame rate in a desktop headless browser says little about a phone, so draw calls are the number to watch. Parade now merges its still scenery with the shared `batchStill` (`engine/batch.js`): 790 became 180 from the start and 108 further along, with the same picture. The coffin, crowd root, shoe, rail strips, dusk crows, litter, dog and any hidden piece stay apart. The merge is off under `?test=...` (the audits read each piece's own shape) and `?nobatch`. Still to do: a real phone measurement with `?perf` on the live site. The yard's still pieces are merged the same way (`batchStill` at the end of `buildYard`, skipped in test views): 117 calls became 84 and 132 geometries became 74. Totals at 390x800: yard 84 calls, 164,193 triangles; lane 48 calls, 42,809 triangles; Parade 182 calls, 231,247 triangles from the west end and 108 calls from the east. **Not measured: real frame rate on a phone, and the sound heard by ear.** Neither can be done in this cloud container. To check on a phone, open the live game with `?perf` added to the address and read the frame rate in the yard, the lane and Parade; to listen, play the five scores (`scores/score-*.mp3`) and the voice lines, and especially the three quick Winnie lines (c-3b03f519, c-167d2ef6, c-2c116013) and the loud start of c-2cfc2459.

### School uniforms, collars and cloth fixes (3 December 2026)

**Update, 3 December 2026 (later):** Miss Lyn's shirt fault (8.4 mm) is fixed by a load-time cloth fix for `sel_mum66` (four points in `engine/clothfix-bodies.json`; in game the cloth audit finds no body through her shirt in Idle, Walk or Talk, and she was looked at in the game, close up). The hook's push direction was wrong for this body (the first try made her 22 mm worse), so these four offsets are the opposite sign of what `__mb.clothFix` prints: check the sign on any new body. Winnie (`mb_schoolboy70`) shows 0 in the game's cloth audit; the 2 mm speck only appears in `tools/review/full-check.mjs`, which does not apply load-time fixes. **Crowd copies (later the same day):** the "trouser layer through trouser layer" and "skirt through base" lines were the crowd bodies drawing their skirt or trousers twice (the `...Measure` copy was never hidden). Fixed for every game in `engine/anim.js` `hideMeasure` (`docs/ENGINE.md`): cloth audit 64 faults and 677 points became 30 and 82. What is left is up to 12 mm of jagged short-sleeve cuffs on crowd bodies in raised-arm poses (not seen on the full bodies). Looked at on the sheets (Walk, Talk1, TalkM1, torso close-ups, measuring copies hidden): the trousers and shirts read clean at normal size; the sleeve cuffs are slightly ragged.

- **Boys' uniform, built like every other body:** Winnie (yard, lane, road) and the two boys playing in the yard are a new recipe, `tools/mrbrown/people/mb_schoolboy70.json` (a copy of Selassie's `sel_boy66` with `"era": 1970`, `"collar": true` and khaki `Shirt`, `Collar` and `Breeches` colours). The shared builder (`tools/garvey/era.py`) cuts the shirt with a **turned-down collar, a front placket and buttons**, as it does for the other games' collared shirts. Tiny the newsboy is not at school and keeps `sel_boy66`. Source for the khaki: a Gleaner column (2019, memories of August Town) has boys "in khaki with sharp seams on the shirt sleeves and in their pants", and the Observer ("Time for a uniformed approach", 2022) says "for boys it was the wearing of that blessed khaki nationwide". **No 1970 photograph of a Kingston school's uniform has been found.** Girls' tunics are left as built (owner, 3 December 2026).
- **How it was built (Blender is now set up here):** `bpy` 5.3.0 is in `~/venv`; MPFB was installed by copying `src/mpfb` from `makehumancommunity/mpfb2` to `$BLENDER_USER_RESOURCES/extensions/user_default/mpfb`; MakeHuman data is in `/tmp/mh`. Then:
  ```bash
  BLENDER_USER_RESOURCES=/root/bres MAKEHUMAN=/tmp/mh/makehuman BPY_PYTHON=$HOME/venv/bin/python3 PEOPLE_DIR=tools/mrbrown/people PEOPLE_BUILD=build/mb-people MODELS_OUT=build/mb-models node tools/selassie/build-people.mjs mb_schoolboy70
  ```
  `tools/selassie/build-people.mjs` now takes `PEOPLE_DIR`, `PEOPLE_BUILD` and `MODELS_OUT`, so any game can build its own recipes with it (37 seconds for this one). The game uses `mb_schoolboy70.js`, `mb_schoolboy70_crowd.js` and `mb_schoolboy70_b_crowd.js` (the two yard boys).
- **Full check (rule 15), `tools/review/full-check.mjs mr-brown mb_schoolboy70 anims=Idle,Walk,Run,Talk1,TalkM1`:** every pose from front, three-quarter, side and back, the torso and neck close up, and the crowd copy, all looked at. Fault still visible: a 2 mm skin speck at the left shoulder in TalkM1.
- **Cloth fixes (`engine/clothfix.js`, `engine/clothfix-bodies.json`):** the points of the boy and crowd-man bodies that showed through the shirt at the armhole (25.7 mm and 13.5 mm; the new school boy had 29.7 mm) are pulled in at load time (found with `__mb.clothFix`, using the hit list `auditCloth`'s `marks` now carries). Selassie uses the same list. `?test=cloth`: Tiny and Winnie in all three places report **0**. **Still not clean:** Miss Lyn's body shows 8.4 mm through her shirt in one Walk pose; skirts show 2 to 7.5 mm through belts (left alone with the tunics, owner's wish); the light crowd copies (`kid`, `nb`, `wt`) have jagged hems and trouser layers up to 16 mm. An earlier runtime collar (`engine/collar.js`) was removed: the owner asked for the standard builder, not a game-only module.

### The school yard, modelled on real photographs (3 December 2026)

The yard's block was redrawn from four photographs in the National Library of Jamaica's digital collection, **Calabar All-Age School, Kingston** (items [11101](https://nljdigital.nlj.gov.jm/items/show/11101) March 1976, [11097](https://nljdigital.nlj.gov.jm/items/show/11097), [11099](https://nljdigital.nlj.gov.jm/items/show/11099) and [11117](https://nljdigital.nlj.gov.jm/items/show/11117) May 1981; the pictures were opened and looked at). They show: a long plaster building with a raised ventilation gable along the roof and a lower wing with an **arcade of four round arches closed by an iron grille**; tall **steel-framed windows of small panes**; a downpipe at the corner; a timber-louvre covered walk; a stained wall foot; bare marl yard. The game's school is made up, so its look is taken from that real one. Added in `src/yard.js`: the arcade wing (arches cut in an extruded wall, an iron grille of upright bars and two rails in each arch, a step, its own gabled zinc roof, a grey cement floor), the raised vent gable with louvred openings, two steel-pane windows (`steelWindow`), and a downpipe. **Not taken from the photographs:** the classroom door, the flag, the bell and the veranda fretwork (from earlier sources). The photographs show the school in poor repair; the game shows it cared for. Audit 0, flow 0, layout 0.

**More detail (owner, 3 December 2026, "the school buildings look like they could add more detail"):** a dark grimy foot to the walls (photographs 2 and 3), a timber fascia along the veranda roof, three hanging grade signs ("Grade 2", "Grade 3", "Grade 4", painted on canvas textures), a cork notice board with pinned papers, and a standpipe with a concrete trough by the arcade wing. A band of concrete breeze blocks was tried and removed (hidden behind the veranda roof). **Roof and doors (owner, 3 December 2026):** the main roof is now a real gabled zinc roof (ridge 4.9 m, eaves 0.4 m past the walls, plaster gables, a ridge cap) with the vent gable astride the ridge and louvred on both sides; the veranda roof slopes; and there are **three kinds of classroom door** each with its own steps and a grade sign: a green four-panel door (Grade 3), a brown louvred door under a plaster lintel (Grade 2) and a pair of brown doors thrown open on a dark room (Grade 4). Audit 0, flow 0, layout 0. Still plain: nothing is chipped or stained apart from the wall foot, and the dark room behind the open doors is a flat dark panel, not a room.

### Audio checked by measurement (3 December 2026)

Nobody can hear the audio in the build environment, so it was **measured, not listened to**; an owner listen is still needed. All 130 voice clips: no clipping (loudest peak -1.2 dBFS), every line in `voice-cast.json` and `voice-lines.json` has its file (113 lines, 130 files; the rest are the question and ending clips), and only one clip starts loud (Mrs Wint, "Nothing at all happened.", an N onset). Speaking rate was checked against each line's word count: 1.8 to 3.7 words a second for all but six short lines (three slow, dramatic two-sentence lines, and three short Winnie lines at 4.8 to 5.0 words a second, which are fast and worth hearing). Short clips do not measure well for integrated loudness (they range -24.5 to -18.5 LUFS around the -19 target). The five scores are each 122.6 s, peak -13.2 dBFS and about -27 LUFS, so they sit about 8 LU under the voices before ducking. The speech-to-text tool could not be used: it reads only files its own server wrote.


**Title picture (3 December 2026, owner: "the animated screen should be the same one that is on the main menu card, the view with the John Crows")**: the title screen now shows the road at Parade with the coffin and its three crows in front of the Records shop, as on the menu card (`menu/mr-brown.jpg`), in plain daylight (no sepia). The coffin rocks a little so the wheels turn and the crows' heads move, and the camera drifts slowly. It is `TITLE` in `src/main.js`; it ends in `begin()`, and dev tests, `?shot` and `?auto` keep the yard.

## Source: two Kingston street photographs (owner, 4 December 2026)

Two archive photographs sent by the owner, both from a stock library with contributor captions (so the dates are the contributor's, not checked against a catalogue; ignore the watermark).

- **Kingston, 1957** (high view over a car park, probably the Parade area, the Blue Mountains behind): a big open square filled with parked cars in rows, mostly 1940s and 1950s saloons (rounded black and grey ones, pale two-tone American cars with wrap-around screens and white-wall tyres), small trees staked in painted-edge islands, a kerb and white parking lines painted on tarmac. On the left a white two-storey building with a gabled central pediment, a small domed corner tower, a loggia arcade and a sign reading "LIFE ASSURANCE"; to the right a long cream two-storey shop range with a verandah and a zinc roof, a bus, and a modern flat-roofed block lettered "LINCOL...". One woman in a skirt and blouse crosses the road.
- **King Street, July 1964** (high view down the street towards the hills): a long straight street with cars parked nose to tail on both sides, tram or trolley wires and tall poles, white lane lines, a church tower with a cross and a clock (the Parish Church) far up the street, deep covered sidewalks (arcades) with round arches and balustraded parapets, a corner sign "...CANADIAN BANK OF COMMERCE" and a sign "...FIRST NATIONAL CITY BANK", striped awnings, a white fluted-column shop front, and small figures and bicycles in the road.

Used for: `docs/games/mr-brown.md` (the parade and shops, six years later), `docs/games/soundsystem/HANDOFF.md`, `docs/games/selassie.md` (Kingston streets in 1966) and the Kingston chapters of `docs/games/kendal.md` and `docs/games/windrush.md`. Building signs are real names: copy only if the game shows that very street.

**Parade look, 4 December 2026:** the walls now lean cream (most shops cream or off-white, a few pastel) and every covered walk has a pale blue or teal dado, a metre high on the shop front and on each pillar's foot, capped with a thin white line, as in the 1960s Kingston film frames and King Street photographs recorded above. Round arches and the Bank of Jamaica were built later the same day. The road keeps its width (widening it would move every shop front and the park); it now has a zebra crossing near the west end, with stop lines, beside the bay lines, the centre dash and SLOW. `?test=all`'s audit, held and cloth are 0.

**Arches, Bank of Jamaica and road paint, 4 December 2026:** round arches now carry the beam between the pillars of every covered walk; the Bank of Jamaica stands south of the park (cream render, a two-storey loggia on six square columns, round-arched doors, three flags, red-flowered beds, a palm; no lettering painted; one small film frame is its only source); the tarmac has white bay lines along both kerbs and the word SLOW. The road itself is **not** widened (the shop rows would have to move); that stays open. The shops use six new wall surfaces (`docs/ENGINE.md`, "More wall surfaces"). Audit and held 0.

**Park and shops, 4 December 2026:** the shop rows are now 9.2 m apart (was 9.5), so the last shop ends at x 23.7, clear of the park railing at x 25 (they overlapped before), and the pavement strip under the shop walks stops at x 24.4 instead of running on under the park. Gates now open in the park's north and south railings where the cross path ends, a palm that stood in the north path was moved aside, and the fountain water uses the shared `engine/water.js`.

**Cars, 4 December 2026 (owner: "these car models need to be fixed ... check images from the era and build better detailed models"):** two real American saloons now stand on the parade, from `engine/cars.js` (`buick1950`, `packard1956`, real models, CC BY by robinmikart, credited on the game's page): the big two-tone cars of the 1957 Kingston photograph, still on the street in 1970. They replaced the two code-built Austin Cambridges. Plates and maker's badges in real models are hidden in code. **Still code-built:** the Austin Cambridge, the Beetle and the Morris Minor (no usable CC model found: see `shared/sources/vehicles/LICENSE.md` for what was tried and why it was rejected). The Austin and Morris 1100 and the Rover P4 were found and packed but are one flat grey material, so they are not used yet; they need colouring (glass, tyres, chrome) first. `carFor` for the 1950s to 1970s now also returns the two American saloons (Emperor's Arrival, 1966, picks from it).

**Shop fronts and the Rover, 4 December 2026:** every shop on the parade now has a timber panel door (four colours) with a step, a wider shop window or louvred window, and a small louvred window at the far end, as well as its roll shutter (owner: "how comes these stores dont have doors or windows"). `shopWindow` in `src/details.js` now has a dark inside behind the glass and its shelf and goods stand in front of the wall (they were inside it, so the glass showed brick). A zebra crossing and stop lines were added to the road. The Rover P4 (`roverP4`, 1960 model) is now on the parade and in the 1950s and 1960s car lists: `tools/vehicles/pack_cars.mjs` keeps a model's own colour at each point, and `vpaint` in `engine/carmodels.js` repaints the body (the most common mid-grey at the points) and darkens the light greys above the sills as window glass, so tyres, chrome and lamps keep their colours (the first try painted the chrome and left the body grey: the light grey is the chrome and glass, the body is the darker one). The Austin/Morris 1100 has one grey for everything, so it still needs colouring by position before use.

**Street trees (4 December 2026, owner: "this tree on the sidewalk"):** the six parade street trees stood on the kerb line, their trunks cutting the kerb and their white ring sunk in it. Each now stands in a whitewashed planter built out from the kerb into the parking lane (z = 3.55), clear of the kerb, the pavement and the walk pillars.

**More real cars, 4 December 2026:** a 1963 Beetle (tangwang920, body paint takes the game's colour), a Morris Oxford III shape (the Hindustan Ambassador model, repainted by `vpaint`; it stands in for the code-built Austin Cambridge in `BY_ERA`, which is no longer listed), and the Austin/Morris 1100 (coloured by shape when packed: `classify` in `tools/vehicles/pack_cars.mjs` finds tyres and hubs round the two axles, glass above the sills and chrome at the ends, in the Rover's scheme) are now on the parade. `engine/carmodels.js` `vpaint` takes either `true` (body is the most common mid-grey, glass the light grey above the sills) or `{ body, glass }` colours. Still code-built: none of the listed cars; the Cambridge itself has no CC model. Sources and rejections are in `shared/sources/vehicles/LICENSE.md`.

**Morris Minor, 4 December 2026 (later):** the scanned Morris Minor Tourer was taken out again (lamps and underside looked rough, and it cannot be repainted); the Minor is the code-built one from `engine/cars.js` once more and still has no real model. Emperor's Arrival's Kingston street now ends in a cross street and a row of piazza shops instead of running into blank walls.

**Austin 1100 removed, 5 December 2026 (owner: "it looks awful"):** the only CC-BY model (fishermans) is one mesh with one material and no separate glass, so its windows could only be guessed, and every guess showed as a dark stripe across the doors. It is out of `BY_ERA`, `REAL`, the packer and the credits, and its files are deleted; a Ford Anglia in mustard stands in its spot on the parade. A search of Sketchfab for a downloadable 1100, 1300, ADO16, MG 1100, Austin America or Vanden Plas Princess found no other model. Bring it back only with a model that has real glass.

**Wider road, 5 December 2026 (owner's go-ahead):** the parade road is 11 m kerb to kerb (was 8 m), as the Kingston film frames show a wide road with cars parked on both sides and room to drive between. One setting, `RW` (half the road) in `parade.js`, places the kerbs, bay lines, zebra crossing, shop fronts (`FACE`), pillars (`COL`), pavements, poles, parked cars, street trees, drains, bins, stalls and Cecil's bicycle; everything from the parking lane out moved 1.5 m each side. In `main.js` the walk bounds are z -6.1 to 6.1, the four watchers stand on the new pavement edge (wt2 moved along to x 6.4, clear of a pole), and Chapter 4's people stand by the new kerbs (`ROAD4`). The crowd still runs down the middle between the parked cars. Audit, held, layout and ambient report 0.

**The Anglia, the barrow and the crows' necks, 5 December 2026 (owner: "the car in the scene is badly formed.. update the model", "what is this", "what is this white strip on the johncrows"):**
- **Ford Anglia.** The first real model was a cartoon (its maker says it was "inspired by Harry Potter"). It is replaced by fishermans garage's Anglia lowpoly (CC BY 4.0, credited in `shared/sources/vehicles/LICENSE.md` and in the Credits panels of every game that can show it). The model is one mesh with a colour at each point, so `tools/vehicles/pack_cars.mjs` (`anglia`) sorts its colours into the Rover's scheme in the car's own frame: yellow tyres to black, steel discs and hub caps light, yellow bumpers and trim chrome, the sill panel painted, glass pale green to glass, the underbody dark. The wheel rings are found from where the tyres touch the ground (`wheels`, `wheelR`), and the car is stretched to the real height. Seen from the front, side, rear and a wheel close-up in the game.
- **The barrow** (`parade.js`, by the shoe) was a solid tray over two sticks with its wheel lying a metre away, and its oranges hung above the road. It is now one piece built upright as a market barrow is: a hollow pressed-steel tray with a rim, two wooden handles that run to the axle, the wheel on that axle between them, two legs under the grips. It is then laid on its side and let down until its lowest part rests on the road, and the oranges spill from the mouth along the road, each resting on the surface. The oranges stay out of the coffin's lane.
- **The crows.** The white strip was the shirt collar and shirt ring round the base of each crow's neck. The neck leans forward, so the flat ring stuck out under the beak as a pale wedge. Both are gone; a ring in the coat's own colour closes the opening, so no gap shows and nothing white sits on the bird.

**A new John Crow, 5 December 2026 (owner: "the feet we added to the bottom of the vulture looks terrible.. can we do better?", then "maybe we need to look at other models"):**
- **Why.** The Carnegie museum scan's lowest part was a ragged display mount, so the crows had been given a built belly (a smooth egg, textured from a patch of the scan that showed its torn white bits) and thin chicken legs. Both read badly.
- **The search.** Sketchfab (API, CC BY, downloadable) and the two links the owner sent: Atuha's "Vulture" has no licence and no download; WildMesh's "Realistic Vulture 3D Model" has no licence and no download and is a sales sample for a paid pack; Poly by Google's turkey vulture is a plain 1,600-face blob; the Carnegie Black Vulture is the same mount; the rest were robots, monsters or a different species. TurboSquid blocks automated reading (HTTP 403); its search snippets showed paid models, and one "Cathartes aura remastered" at about 20 US dollars whose price and licence could not be confirmed. **Chosen: "Cathartes Aura" by dgred (CC BY 4.0, uid 77acd43c207e4a1182248bd9e31ce656)**, a modelled turkey vulture (the John Crow's species) with the red head, pale bill, scalloped wing coverts, whole legs and feet with claws.
- **How it is used.** `tools/mrbrown/pack_props.mjs` (`prep: 'cathartes'`) keeps the bird's body (its biggest piece), its legs and feet (the UV islands in its footprint that are not the branch) and drops the branch, a second twig, two loose feathers and bark crumbs; then it is turned to face +z, scaled to 0.62 m tall and stood on y = 0, at 26,000 triangles with its three pictures at 512 pixels. The packed file is 630 KB (the scan's was 270 KB). `src/yard.js`: `mendCrow` does nothing now; `CUT` (0.17) is only where the coat's hem hangs; the dressed bird keeps its own legs and feet under the hem.
- **Credits:** the Credits panel and `shared/sources/mr-brown/LICENSE.md` name dgred.

## Loading and drawing less (8 December 2026)

Only chapter 1's bodies (Winnie, Lyn, Ivy and the yard and parade watchers) load before Start; the rest load through `queued(name, 1)` once play begins, and a later chapter or Continue into one waits for them behind a "Loading" note (`whenRest` in `main.js`; `startChapter2` to `6` wrap `chapterNNow`). Downloaded before Start: 13.5 MB to 8.9 MB. Checked with the late bodies held back 10 s and Continue into chapter 2: the note, then the lane with its 14 people, no errors. Dev test views (`?test`, `?shot`, `?auto`) still load everything first. The lane (chapter 2) is now batched like the yard and the parade (`batchStill` in `lane.js`, wires joined with `lines: true`; doors, cloths, ripple, radio, bicycle and dog kept apart): 727 draw calls to 309 at the start of chapter 2, the picture the same. A failed download of the later bodies can be tried again (the "Try again" button loads only what is missing).
