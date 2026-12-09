# Gold in Helsinki, 1952 (working title) (`games/helsinki-1952/`, design only)

An all-ages game (owner, 2 December 2026: "Lets do both of these"; the aim for the new games: "fun, yet informative, rich and visually stunning"). It tells how four Jamaican runners, Arthur Wint, Leslie Laing, Herb McKenley and George Rhoden, won the 4x400 m relay at the Helsinki Olympic Games on 27 July 1952 in a world record, four years after a London final in which Wint pulled a muscle and the team did not finish.

**Status (2 December 2026): research and design only. No code, folder or menu card yet.** Build it in `games/helsinki-1952/` (the leading `_` keeps it off the deploy, `docs/NEW_GAME.md` step 3).

**Update (9 December 2026):** the owner asked for the same story with a different look: the stadium, the track and the training, in places that do not repeat. The plan for that is `docs/games/helsinki-1952/places-and-visuals.md`.

**Build started (9 December 2026), in `games/helsinki-1952/`** (on the menu since 9 December 2026, New tag). The owner answered: the race stays a cinematic, the places are my choice, and the player is a **team helper** (a fictional young helper who carries the kit, the stopwatch and the baton). This replaces the fictional schoolchild frame below.

## Build status (9 December 2026)

**Playable first build in `games/helsinki-1952/`, on the menu since 9 December 2026 at the owner's word ("get this on main and on the main menu to test, we can fix as we go on"), with a thumbnail and narration. Characters are not voiced yet.** Six chapters, nine places (school, Harriers, Wembley, Illinois, Fresno, Eskilstuna, the village, Helsinki stadium, Kingston), five films. Build with `node tools/build.mjs helsinki-1952 --dev`; the dev URL is `?shot=1` (skip the title), `?fast`, `?test=audit|flow|cloth|walkers|skin`, `?auto=N&one`.

| Chapter | Title | Places and what happens |
|---|---|---|
| 1 | Four Roads to the Track | A school ground in Jamaica (red earth): Mr Bennett and Lloyd, the chalk start line, the school race film |
| 2 | London, 1948 | A wet cinder club ground (Mr Hollis, the trowel and the start hole), then Wembley (Mr Pryce, the towel for Wint), the 400 m final film (5 August) and the relay film (7 August) |
| 3 | Four Years, Three Continents | Short looks at the tracks at Illinois, Fresno and Eskilstuna |
| 4 | Helsinki Village | Aarne at the gate, the four runners, the team sheet |
| 5 | The Last Lap | The baton, then the 27 July 1952 relay film in the stadium |
| 6 | Home, and the Flag | Kingston today: Jada and Mr Clarke, the finish line, the closing film |

**How the races are made.** No skill game: each race is a chain of look shots (`engine/lookshot.js`) whose static camera is chosen so the runners stay in frame; the runners are moved along the lanes by the film's own clock (`lapPoint`, `RACES` in `main.js`). A lap is a stylised 200 m oval; stagger is kept so everyone reaches the same line. 1948: McKenley leads by about 7 m at halfway, fades off the last bend, Wint catches him 20 m from the finish. 1952: four legs per team, Jamaica trails the United States until McKenley's 44.6, and Rhoden holds Whitfield off. Cameras were found with a small search over infield positions (the infield and the head-on finish give the best frames), then checked by eye.

**Cameras.** The race films are cut into short shots; each is a fixed camera on the infield that pans after the two lead runners (`view.track`, new in `engine/lookshot.js`, `docs/ENGINE.md`). The camera spots come from a small search that keeps the leaders at a readable size with a gentle pan. The Helsinki exchange zones are fixed shots.

**Music.** Each film has a quiet original score, `site/scores/score-<film>.mp3`, made by `tools/audio/make-score.py helsinki-1952` (palette `helsinki-1952`: a warm mixolydian bed, a calm minor one for the 1948 pull-up, a soft lift at the finish tapes), played through `engine/filmvoice.js` (`syncScore`). **When the folder loses its underscore, rename the palette key in `make-score.py` too.**

**Checks run (all clean unless listed):** `?test=audit` 0 in all nine places; `?test=flow` 0; `?test=layout` 0 at 390x800, 667x375 and 800x500 (1280x720 not run); the autoplayer runs through all six chapters; `tests/story-voice.mjs`, `activities`, `chapter-end`, `cloth-wind` and `guide-contrast` pass with this game included (the test files skip underscore folders, so they were run on a copy that picks this game).

**Still to do before this goes on the menu:**
1. **Voices.** No character is voiced yet (owner, 9 December 2026: leave voices for later). Because of that the title has no `<audio id="intro-audio">`, so `tests/controls.mjs` will fail for this game until the intro recording is made; every line also shows as text.
2. **Runners in real kit (built 9 December 2026).** Six bodies made with the shared builder through bpy, MPFB and the MakeHuman system assets (`tools/helsinki-1952/people/hs_*.json`, `node tools/helsinki-1952/build-people.mjs`, which needs `BPY_PYTHON` and `MAKEHUMAN`): `hs_runner_a`, `b`, `c` (African, three builds), `hs_runner_w`, `w2` (European, for the other teams) and `hs_boy` (the school races). A sleeveless vest (`sleeve 0`, `highneck`, no buttons, no belt, no collar), short running shorts (`shortslen -0.07`), spikes and short socks, no hat. Kit follows the Official Reports (1948 p.79, 1952 plate p.257, black-and-white photos only): **pale vest, dark satin shorts** (`JAM` in `main.js`). **Jamaica's real colours are not known**, so the vest is plain off-white and the shorts near-black; the **other teams' colours are stand-ins** (`USA`: navy vest, white shorts). No numbers, crests or side stripes are drawn: they are in the photographs but are not built (to do, with the real colours). Looked at on every cell of the `full-check` sheet (front, three-quarter, side, back, standing and running, torso and neck close up, phone and crowd copies): upright, plain round neckline, no hat, no tears. Faults still visible: `hs_boy` Run shows the body through the shorts at the crotch by 0.9 mm at 3 points; `hs_runner_w` the same, 1 point, in one Run pose; the shorts hem is slightly ragged in a lifted leg; `hs_runner_w` shows two dark slivers under the lip from below (mouth shape of the European base); faces are youthful (age 0.3) (The library Run clip held the arms straight out in front; the runners now play `RunSprint`, see Look fixes.)
3. **Body checks.** `?test=cloth` shows: McKenley's standing body (`sel_crowdman66_crowd`) has one jagged edge of about 20 mm in the Run pose (it never runs now: the runners use other bodies); `sel_boy66` shows the body through the shirt by about 25 mm in two poses it does not play; `sel_crowdman66` and `aj_hines` show 1 mm points. The `_crowd` copies have no Walk clip, so `?test=walkers` cannot measure them (they only run or stand here). `?test=skin` reads zero for the `_crowd` copies (their skin material has another name). Not yet looked at: `tools/review/full-check.mjs` sheets (rule 15), phone and crowd copies.
4. **Places against sources (read 9 December 2026).** Both Official Reports were read at source (`docs/games/helsinki-1952/notes/official-reports.md`): Wembley's new track was dark and pitted in the photographs of 5 August, "orange red" on the opening day, with white lane lines and a deep crowd behind a low wall; Helsinki's track is "red brick-dust", seven lanes, a roofed stand on the west, the 72 m white tower at its south end, a black scoreboard in the north bend, 119 national flags round the rim, and 27 July was wholly fine and cool, the relay at 17.20. `places.js` already follows this (dark gravel at Wembley, red-brown track at Helsinki). Still not known: where Jamaican school races and Champs were held in the 1930s and 1940s, and the colour of any Jamaican garment.
5. **Menu card (live since 9 December 2026).** `menu/helsinki-1952.jpg` (1280 by 800, the 1948 final seen head on at the finish, taken in the game with `placeRace` and `LS.play`) and the `.game.helsinki-1952` CSS and phone crop are in `menu/index.html`; the card itself is **not** in the page: a `hidden` card still leaked into the intro's year dial (`menu/intro.js` reads every `.game[data-year]`), and a card in an HTML comment fails the menu timeline test (it reads the file as text). Its markup is below; when the owner puts the game on the menu, rename `games/helsinki-1952` to `games/helsinki-1952`, rename the `make-score.py` palette key, make the intro recording (`tests/controls.mjs`), paste the card in year order (`site.js` sorts by `data-year`) and add `data-new` with that day.


 The thumbnail (remade 9 December 2026 after the owner called the first one boring and its people fake) is the 1952 relay in the Helsinki stadium in its long gold light, three runners frozen mid-stride at set phases of the Run clip, shot low from the infield; the first one was a grey Wembley frame with the runners caught in a flat pose. Remake it with `node tools/helsinki-1952/thumbnail.cjs` (needs the dev build and a server on 8765). The runners are still the borrowed-body stand-ins and the stand crowd is still blocks, so a better one can be made once the runners have numbers and crests. Trailer, `?test=held` (nobody holds anything yet, so it waits for the baton in the hand), the journal's "Dig deeper" check against sources. Phone layout was looked at in portrait (390 by 844) and landscape (844 by 390): title, HUD and Journal fit; talks, the touch stick and the chapter card are not yet looked at on a phone.

## Start here

1. Read `CLAUDE.md`, `docs/STANDARD.md` and `docs/games/kendal.md` or `docs/games/windrush.md` (a real-history story with a fictional thread).
2. The facts, race by race, with sources and the places pages disagree: `docs/games/helsinki-1952/notes/record.md`. **Nothing in it has been checked against a printed or archival source yet**: it was read from web pages.
3. **Correction (2 December 2026):** an earlier note in `docs/plans/next_games.md` and the chat said the 1948 team won silver in the relay. The pages say instead that Wint pulled a muscle in the 1948 final and **Jamaica did not finish** (the athletes' tables say "Did not finish in the final"). The game uses that.

## The story (real event, a fictional frame)

**The player follows a fictional Kingston schoolchild** (first person, a child's eye height) who loves running and listens, learns and trains while the four men's story unfolds, so the player can carry the baton in the game's relay scenes. (The record says nothing about how the news reached Jamaica in 1952: **to check** whether a live radio report existed. Until found, the child does not hear the race live.) The child, their family and school are fictional and the journal says so.

The question that runs through it: **can four men who train on three continents and pay their own way become a team?** The record shows exactly that: Wint a medical student in London (RAF pilot before), McKenley at Illinois, Rhoden at Morgan State, Laing at Fresno State (all from the pages read: **to check**). And 1948 hangs over it: Wint's injury, McKenley's silver behind Wint in the 400 m, the relay that Jamaica was favoured to win.

## The race (from Olympedia and Wikipedia, hand times)

Final, 27 July 1952, Helsinki Olympic Stadium, about 17:20, about 70,000 spectators including the Duke of Edinburgh (AP, via the Gleaner). Heats the day before: Jamaica 3:12.1, first in heat 1.
- **Leg 1, Arthur Wint, 46.8.** Ollie Matson (USA) 46.7 gave the US "a slim lead" over Wint.
- **Leg 2, Leslie Laing, 47.0.** Exchange 1:33.8 (2nd); the US's Gene Cole 45.5, exchange 1:32.2.
- **Leg 3, Herb McKenley, 45.1 in the 1952 Official Report (p.303, p.256), 44.6 in Olympedia; the fastest leg either way.** The game says "about 45 seconds" and no longer claims "first under 45" (only Olympedia's figure supports it; checked against the Report on 9 December 2026). He took the baton "over 10 metres in arrears" and handed on first at 2:18.4 (USA 2:18.5).
- **Leg 4, George Rhoden, 45.5.** Mal Whitfield (USA, the 800 m champion) "ran on Rhoden's shoulder for the entire last lap, but could never quite pull even or pass him."
- **Result:** Jamaica **3:03.9 by hand** (3:04.04 automatic), a world record, 4.3 seconds under the old 3:08.2 (USA, 1932). USA 3:04.0 hand (3:04.21 automatic), Germany 3:06.6. The margin was one tenth of a second by hand (0.17 s automatic).
- After the race the four "hugged each other in the middle of the track"; the team sent cigars to the composer Sibelius, with the message "As a small token of our good wishes to you and these precious people of Finland" (AP, 28 July 1952, via the Gleaner).
- The same Games: Rhoden won the individual 400 m (46.09); McKenley won two silvers (100 m and 400 m); Wint was flag bearer (Wikipedia).

## Chapters (proposed, six)

1. **Four Roads to the Track** (Jamaica, 1920s to 1940s, years to check). A school sports day with the fictional child, then four short vignettes of where the men came from: Plowden in Manchester, Pleasant Valley in Clarendon, Linstead, Kingston. **Steps:** talk to the teacher and the child's friend; look closely at the start line chalked on the grass; the school race is a short cinematic.
2. **London, 1948.** Wembley. Wint wins the 400 m (46.2), Jamaica's first Olympic gold, with McKenley second; then the relay final and Wint's pulled muscle. **Cinematic:** the 400 m finish and the pull-up. Told gently, no one is hurt in a way that is shown (rule 4): the cost is the lost chance.
3. **Four Years, Three Continents** (1948 to 1952). They train apart: McKenley at Illinois, Rhoden at Morgan State (400 m world record 45.8 on 22 August 1950 at Eskilstuna), Laing at Fresno State, Wint studying medicine in London. "In those days you had to pay all your expenses" (Fennell, Observer 2021). **Steps:** look closely at each man in training (McKenley's spikes, Rhoden's stopwatch, Wint's textbook beside his running vest); carry a letter or a fare to the post. No training games. To check: how the team met and who coached and managed it (not stated in any page read).
4. **Helsinki Village** (July 1952). The team, eight Jamaicans in all and still under colonial rule, the flag question (to check), the heats on 26 July, Rhoden's 400 m gold and McKenley's silver. **Steps:** talk to each runner about his leg; look closely at the team sheet with the real order (Wint, Laing, McKenley, Rhoden) and what the record says of each. The Jamaican team's Byron LaBeach did not run the final (Olympedia).
5. **The Last Lap** (27 July 1952). The relay. **Cinematic:** the stadium, the crowd, the baton exchanges, the finish. **Steps:** carry the baton to the first runner (a close-up look at the hand-off, rule 13); then the race is a cinematic leg by leg. The real result always plays. Nobody is shoved or tripped.
6. **Home, and the Flag** (1952 to now). Jamaica was still a colony: independence came in 1962 (to check against a source). What the four did next: Wint a doctor in Hanover and later High Commissioner in London (Wikipedia: to check), McKenley a coach of the national team from 1954 to 1973, Rhoden in the US, Laing in Florida. Jamaican sprinting today as a light closing touch. The quiz.

## Making it fun and rich

- **Tasks:** **Tasks are story steps, not added games** (owner, 2 December 2026: "the other 16 games give tasks that form part of the story ... I don't want to add actual games to them as that does not follow the established pattern"). Every task is one of the four step types of the story table (`engine/story.js`, as in `games/xaymaca/src/steps.js`): **talk** to a person, **carry** something and put it down, **look at or do** something as a close-up that changes what you see (rule 13), or a **cinematic** (a camera scene or card). No score, timer, rhythm game, builder, puzzle screen or drive is added. A race, a fight or a voyage is a cinematic. Each step earns its place (rule 14). The baton hand-off, the starts and the bends are cinematics and close-up looks, never a skill game. No one is hurt.
- **Look:** the Helsinki Olympic Stadium with its tower (modelled on photographs, rule 3), the cinder track of 1952 (**to check**), 1952 kit (vests, shorts, spikes, the team's colours: **to check** against photographs, the National Library of Jamaica's relay pictures at items 602, 6978 and 600 are leads, "NLJ charges a usage fee" so they are reference only), a 1950s crowd in Helsinki, London's Wembley of 1948, a Kingston school ground. Light: a Nordic summer evening at about 17:20, long gold light and the crowd's roar. **Weather on the day: not stated in any page read.**
- **People:** runners in period kit as new recipes in `tools/helsinki-1952/people/`, built by the shared builder (`docs/PEOPLE.md`), each checked from four sides standing, running and crouched (rule 15). A running and a baton-pass clip are needed: the shared run clip exists, a **crouch start and a hand-back baton pass** are new and must go in the shared library (rule 10, `docs/CAST_MOTION.md`).
- **Music (rule 16):** a quiet bed for each film; a drum-and-brass fanfare for the stadium, an original piece only. No copyrighted music.

## Rules for this game

1. **All ages, no warning card** (rule 4). No injury is shown close up; Wint's pull is a stagger and a stop.
2. **The runners are real and spoke.** The pages read give **no quotation from any of the four**. They may say imagined everyday words only where needed, flagged on their journal pages (owner's rule, 16 November 2026). The one real text used is the team's note to Sibelius.
3. **Figures from the records, with the disagreement said:** 3:03.9 by hand and 3:04.04 automatic; McKenley's leg 45.1 (the 1952 Official Report and AP) or 44.6 (Olympedia, Observer); the journal says why they differ.
4. **Jamaica in 1952 was a British colony** that competed as "Jamaica" with its own Olympic association (Wikipedia). The Observer says the team competed "under the British flag"; the Wikipedia medal table shows the colonial flag of 1906 to 1957. **To check** what flag and anthem the podium had.
5. **The child and family are fictional** and said so. The four men's later lives and deaths (Wint 1992, McKenley 2007, Laing 2021, Rhoden 2024, from Wikipedia: to check) are told with care; their families are not shown.
6. Plain words for ages 6+, no em dashes (rules 1 and 2). Phones work (rule 5). Skin in range (rule 9).

## Decisions for the owner

1. **Name.** "Gold in Helsinki, 1952" is a working title. Others: "Four Laps", "The Baton".
2. **The thread.** A fictional schoolchild (as drafted), or the game plays only the four runners in turn.
3. **The real result always stands** (settled by the owner's rule above: the race is a cinematic, so history is not rewritten).
4. **Reviewer:** the Jamaica Olympic Association, a Calabar or Jamaica College historian, or the athletes' families, as the owner chooses.
5. **Pictures:** photographs of the 1952 team kit, the Helsinki stadium and a Jamaican school sports day.

## Models

Sketchfab leads: `docs/plans/new-games-models.md`. Nothing downloaded fits yet; a stadium, a stopwatch and a baton are worth a search once the game folder exists.

## Wiring and checks (before any PR)

`?test=audit`, `?test=held` (baton in hand), `?test=layout`, `?test=cloth`, `?test=walkers`, `?test=skin`, the controls test (`npm test`), the story-voice test, the autoplayer, the phone layout, full sheets for every runner standing, crouched and running (rule 15). Menu card, thumbnail and cast at the end.

## Narration and facts (9 December 2026)
- **Narration is recorded** (69 clips plus 15 shared quiz and end clips in `site/voices/`, balanced to -19 LUFS), made from `tools/audio/helsinki-1952-text.mjs` (it writes `voice-lines.json`; decimals and times are spoken as words, Aarne as "Arne", Eskilstuna as "Eskilstoona"). The title intro is `site/helsinki-1952-intro.mp3`.
- **Characters are silent** (`SILENT` in `src/content.js`): their lines show on screen with sound off or on. Voices are still to do.
- **Facts added for the lint:** McKenley was NCAA 220 and 440 yard champion in 1946 and 1947 (Illinois athletics and the USTFCCCA, in `docs/games/helsinki-1952/places-and-visuals.md`).
- **Real people:** Wint, Laing, McKenley and Rhoden are real and say only plain, imagined everyday words; the list is `tools/checks/helsinki-1952.json` and the journal page "You, the team helper" says so.

## Look fixes (9 December 2026, after the owner's notes on the first card)
- **Crowd:** the stand crowd is now small people (`engine/crowd.js`, `docs/ENGINE.md`), with each stadium's own skin, hair, caps and cheering share. Helsinki: fair and bare-headed; Wembley: coats and flat caps; Kingston: a Champs crowd.
- **Runners' faces:** the five runner bodies were built at MakeHuman age 0.3, about 16 years, so the faces read as boys. They are now 0.5, about 25 (Wint was 28 in 1948, 32 in 1952; McKenley 30; Laing 27; Rhoden 25). The boy stays 0.19. Every cell of the rebuilt sheets for `hs_runner_a`, `b`, `c`, `w` and `w2` was looked at (front, three-quarter, side and back; Run, Idle and Walk; neck, torso close ups; phone and crowd copies). Faults still visible: the vest's armhole shows a small ragged notch at the armpit in three-quarter close ups (a sleeve of 0.14 was tried and made the shirt show the body by 17 mm at the shoulder, so the vest stays sleeveless); the two white runners (`w`, `w2`) show a pale slit under the lip from below; the library Run clip holds the arms out in front. Cloth check reads 0 for all five.
- **Wembley:** the narration and the sources still say a heavy sky and wet cinders (the Official Report: conditions "much worse" than Los Angeles; Britannica: "sloppy"; the hour-by-hour weather on 5 and 7 August is not known), so it stays damp and silver, but the light is brighter and low across the track, the cinders shine, the crowd is mixed in colour with caps, and the cameras are about a third closer.
- **Flags:** a screenshot pair taken without `?shot` (so the wind runs) shows the same flag in four different shapes 0.4 s apart: they blow (rule 22). `?shot` and `?test` hold the wind still on purpose.
- **Thumbnail** remade with the new crowd and faces (`tools/helsinki-1952/thumbnail.cjs`).
- **The run (owner, 9 December 2026: "Can you find another running clip?"):** the library `Run` held both arms straight out. The owner sent a Mixamo `Running.fbx` (kept at `shared/anim-sources/Running.fbx`); it is retargeted and added to the shared library as `RunSprint` (`tools/anims/clips.json`, `add_clips.mjs`; every old clip checked unchanged), listed in `engine/anim.js` (`WALKS`, `RUNS`, `SEAM`) and in `docs/CAST_MOTION.md`. Every runner plays it in the race films (`placeRace`) and in the cloth audit. A hand-made arm pump on the old Run was tried first and read as hunched; Mixamo's has real knee drive and a natural arm swing. Looked at: all five runners, front, three-quarter, side and back, standing, walking and running (`full-check.mjs`), cloth 0.
- **Still visible, and why:** (1) a small ragged notch where the singlet's armhole meets the armpit in close three-quarter views, and (2) a pale slit under the lower lip of `hs_runner_w` and `w2` seen from below the chin (the teeth showing through). Both come from shared builders (`tools/garvey/era.py` cuts every game's clothes; `tools/people/facelib.mjs` grafts every game's faces), so they need their own pass with every game's people checked (rule 15), not a change made here. A cap sleeve (`sleeve` 0.04) was tried for the armhole and was no better.
