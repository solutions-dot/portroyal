# Audio handoff: where the voice work stands (28 November 2026)

**Read this first. Everything below the line `---` is history and kept for the reasons behind decisions.** Branch `claude/affectionate-dirac-3jvte2`: PR #179 was merged to `main` on 27 November 2026 and the later voice work (Eventide, Morant Bay, Bog Walk, Garvey and the rule 3 and rule 4 changes) is on `main` too; only this documentation commit is on the branch alone until the owner asks for a merge. The owner is moving the project to another assistant, so this page says what exists, how to carry on, and what is left.

## Status board, all 16 games (menu order)

"Narrator" means chapter intros, story cards, end cards and look lines read in the Narrator voice (every game, done). "Characters" means each speaker's dialogue in its own voice, through `SV.line` in the game's dialogue box.

| Game | Characters | Left to do |
|---|---|---|
| Xaymaca 1503 | **All character lines voiced** (corrected 28 November 2026: the table was stale). Grandmother Faye Ellington, Cousin Bob Marley, the cacique Winston Stona, Miss Sharon Woman generic, the runner Sizzla, the interpreter Eduardo (a Spanish-native library voice speaking English, because he is a Taino man of Hispaniola; his 18 lines re-recorded 29 November 2026) and Diego Mendez Marcos (library voices); the seven lines of the later Diego and interpreter scene (`supporting-30` to `36`) recorded 28 November 2026 | Taino-heritage review; listen to "Navassa" and "Ten canoes. Our people made them."; Xaymaca's voices are not directed line by line (recorded in the first session) |
| Gold in Helsinki 1952 | 39 clips (28 talk, 11 talk-again), 11 voices, done 9 December 2026 | listen to every voice, Aarne (Corey, a young adult) above all; the player's own lines stay unvoiced |
| Port Royal | 169 lines, 20 voices, done | listen on a device |
| Nanny Town | 90 lines, 6 voices, done | listen; Beneba is Amira since 29 November 2026 (owner), re-recorded and directed line by line (11 lines); Phibba stays "Small girl child" |
| The Mad Master | 57 lines, 7 voices, done | listen |
| Shark Papers | 55 lines, 5 voices, done | listen to Mr Cato ("Morning, Jem..." and "There he lies...", Bob Marley accent) |
| Rose Hall | 71 lines, 4 voices, done (Tia is "Kofee") | listen to "Miss Bryan points to the tomb." and Tia's "So the story mixed up two Missus Palmers?" |
| Morant Bay | 82 lines, 7 voices, done (Sammy is "Young jamaican boy") | listen to Gran's "Wood and thatch. We can build again." (may be slurred); "Governor Eyre" is said "Governor Air" in the voice script only |
| Bog Walk | 62 lines, 11 voices, done; timed `say()` lines now speak | listen to Old Zeke's "Keep to the wall. Go on." (heard as "Gone"); the narrator quotes in `say('')` stay silent |
| Marcus Garvey | 84 lines, 16 voices, done; 48 story-told lines are the Narrator's; his sourced words (1921 record, 1919 and 1920 letters) are in the saved recreated voice | listen; his imagined lines are text only by the owner's rule |
| Windrush | **71 lines, 11 voices, done** (28 November 2026): May Shauna, Samuel Buju Male, Iris Ms lou, Pearl Old Jamaican lady, Lionel Michael Sharpe; library British voices: Mr Hart "Archie", Mr Gray "Roy", Celia "Julia", Anita "Saira", Asha "Courtney" (chosen by ear); every line directed | listen to Samuel's "ship" and "unfair" lines |
| Kendal 1957 | **157 lines, 21 voices, done** (28 November 2026; every line directed; no library voices: no Kendal character is a white English person) | listen; The lady shares a voice with Miss Cleo and Ezra-the-boy with The boy |
| The Emperor's Arrival | 40 lines, 5 voices, done (Ruth is the player and silent; Mum is Shauna) | listen to Uncle Levi's "Rastafari" line; lines 0 to 19 are a plainer first pass (redo if flat) |
| Air Jamaica | **64 lines, 7 voices, done** (Aunt Marcia "Ms lou", Mum Shauna, Mr Hines Winston Stona, Captain Ross "Man generic", Chef Bailey "Buju Male", Mr Clarke Michael Sharpe, Mr Grant "Don topping"); every line directed | listen |
| Eventide | 125 lines, 12 voices, done | listen |
| The Pirates of Negril (live as a Preview) | 83 lines, 10 voices, done (2 December 2026): the 46 story lines, 14 revisit lines and 6 quiz lines; Anne Bonny is Jessica as a placeholder | listen to Hosea's "They have the Mary now, Tam" and "Quiet, now"; film captions and look lines not yet voiced |
| Tivoli | **86 lines, 11 voices, done** (28 November 2026; every line directed; Pastor Grant reads the PM's sourced apology; no real person speaks); the `talk.js` later-visit lines are not voiced | listen, especially the 2010 lines |
| Hurricane Melissa | **96 lines, 17 voices, done** (28 November 2026; every line directed; the `LATER` short lines are not voiced) | listen |

**All 16 games now have character voices** (28 November 2026). What is left is listening by ear, and the short revisit lines (`LATER`/`later`) that are plain strings in several games. **Delivery rule (owner, 28 November 2026): use credits sparingly and direct every line (emotion and pace) so the voices are alive, not flat: this is for children.** Ms lou is also usable as an old lady, and Faye Ellington should be replaced by other old-lady voices in some games. **"woman (middle aged)" is retired (owner, 28 November 2026): Shauna (middle aged woman) `ed788daa-b057-48f5-9b02-b2bd28179002` replaced it and all 137 lines were re-recorded, balanced and checked in 8 games.** `node tools/audio/recast-voice.mjs <voiceId> --write` re-voices one saved voice across games (it livens plain delivery and writes `voice-redo.json` per game to record; delete it after). "Don topping" (`f8b95dbe-5d18-488f-acd3-e2fc7a993680`) is in use (Mr Grant). "dorraine samuels" sounds like a newscaster: use her very sparingly (owner, 28 November 2026). "Ms lou" can be an old lady. Cartesia now works through the MCP connector `Carteisa` (hosted; an API key through the environment proxy did not work). Each is about 2,000 to 5,000 characters of dialogue, so one game costs a few hundred Cartesia credits and one to two hours of work. The owner chooses the voices for each game from the saved library below (this is the owner's rule: "we decide on the individual voices game by game"); propose a table (character, line count, suggested voice) and wait for a yes before recording.

## What else could be voiced

1. **The seven games above** (the main gap).
2. **Narrator quotes inside timed `say('', ...)` subtitles** (Bog Walk) and other speakerless lines: run `node tools/audio/story-told-lines.mjs <game> --write --list` for each game to find `who: NAR` lines that have no clip; Garvey was done this way. Other games may have them too.
3. **Lines chosen by the story** (`s.sit === 'iris' ? 'A' : 'B'`): `tools/audio/eventide-cast.mjs` now catches these; the other cast scripts do not. A search for `text:` followed by a ternary in each game's `content.js` finds them (Eventide had 16 silent lines).
4. **Journal pages and goal text:** deliberately silent (read on the player's own time).
5. **Reset, Start again and Leave prompts:** deliberately silent.
6. **Tivoli's variable-built cards** and **Nanny's `lookOut()` lines** are not yet in a text list.
7. **Marcus Garvey's real 1921 recording** (the owner has said they have it): cut-out real clips would be better than the recreated voice for the three record lines; needs the audio file, the archive credit, and a word-for-word match to the game text.

## Voice library (owner's saved Cartesia voices, 28 November 2026; ids are what `voice_id` takes)

| Name | Id | Used for |
|---|---|---|
| Narrator | 06d22dff-4250-4f54-be10-a82700f8d924 | every card, caption and story-told line |
| Marcus Garvey (recreated) | 98b523a0-0957-49a4-a1a8-ff3e9205ef59 | only his sourced words |
| Aiden / very young jamaican boy | 798de757-6d19-4033-af82-22b5805e7c2b / f90428c8-b94d-4c9f-8b36-53ece2d3fdb8 | Aiden is a teenager (Andre in Kendal); "very young jamaican boy" is Lloyd (Kendal) |
| Faye Ellington (older lady) | c6f27449-17f7-4ec6-afcc-fc4ea217b099 | Gran, Auntie Mimba, Cubba, Worker (Garvey). Owner (28 Nov): replace her in some games; Ms lou also works as an old lady |
| Winston Stona (older man) | e10a81c4-f597-4382-a675-5cb5d5db7170 | Deacon Clarke, Old Zeke, Older man, Cudjoe |
| Bob Marley | 2bd626f2-4c0c-44f0-940b-034afd5701eb | Cubbenah, Mr Cato, Sailor |
| Jimmy Cliff | 90543854-f1d7-4ed4-b265-44eeb96e4d80 | Quamin, Steward (said to sound flat) |
| Rosie | dc27725f-d567-40fc-bbb7-ffd55445fe5d | Juba (trimmed -2.5 dB in `tools/audio/voice-trim.json`; said to be abrasive, avoid) |
| Michael Sharpe | 5292be3e-f857-4a68-b239-e2f99c2bd93a | owner said not for the gateman; check before use |
| Sizzla | 6d19c8ed-0ab5-465b-92fd-c6287c4fe82e | unused |
| Man generic (two) | e09b6b48-9904-49ed-9c67-6d4def9deda0, d4cd9717-9a69-4127-87ba-3b8377b24ada | Sampson, firefighter, Pressman, conductor, Mr. Brown (Selassie), Captain Ross (Air Jamaica) |
| generic male | 54e2eb56-f80c-488b-8035-ca63bb19ab1d | neighbour, Mr Bertie, Engineer |
| Male generic / msn generic3 / Don topping | 0a97a9a1-2320-40a8-a867-7925ca0d48d2, 1f2d4cc3-5950-41a5-bfda-c9801fab8a75, f8b95dbe-5d18-488f-acd3-e2fc7a993680 | Don topping: Mr Grant (Air Jamaica). The others unused |
| Woman generic | aa188bb9-72e0-47ab-9fc8-6b927aaf45cd | Miss Hyacinth, Sister Reid, Miss Ada, Woman |
| Shauna (middle aged woman) | ed788daa-b057-48f5-9b02-b2bd28179002 | Nurse Bell, Miss Bryan, Mama (Nanny, Morant Bay), Miss Grant, Traveller, Mum (Air Jamaica, Selassie). **Replaced "woman (middle aged)" (41f3f9c6-...) on 28 November 2026; every clip in that old voice was re-recorded** |
| dorraine samuels | 74a89262-c877-4580-af34-28b50a665413 | Mrs Lindo (Rose Hall) only. Sounds like a newscaster: use very sparingly (owner, 28 Nov) |
| Jessica (young lady, about 18 to 22) | eb7ec554-c757-4377-8078-dd4617c5e99c | Guide (Garvey, 11 lines), Miss Joy (Kendal, 5), Kemesha (Tivoli, 4); re-recorded 29 Nov 2026 |
| Shenseea (middle aged girl) | 04335f47-1c97-45ab-a42c-fab4145e52ef | retired nurse, Miss Ivy, Nurse (Garvey) |
| Ms lou (older lady) | 91558192-531d-427d-84f4-51db27aa6b5c | Miss Maude, Aunt Marcia (Air Jamaica) |
| Old Jamaican lady | 5ef0d4e8-2813-484b-b5c1-4327eaa74624 | Miss Iris, Gran (Morant Bay) |
| Other old jamaican lady | 8a0755f0-e939-4228-bf16-81d141498320 | Miss Dora |
| Buju Male (middle aged male) | 5f2ecbd7-34e9-48b9-b5ac-9b543078d6e6 | Papa, Printer |
| Jr cat (aggressive male) | 446ff704-529c-4aea-893d-5c8990a6bc14 | gateman, Bass Henry, Share clerk |
| Spragga (young man) | 824d2503-1dd4-4661-b657-8bc73d2fb274 | Rudy, Friend |
| young man (expressive) | 9e0fa051-eaef-4108-b0fb-aa134d35044e | Ben, Customer |
| Young jamaican boy | bfbef678-1120-4061-84bc-46ed6033bec0 | Sammy, Kemar, Messenger |
| Kofee (girl younger) | dac044c3-0e78-4d47-913b-6e47e80e8e3e | **do not use (owner, 28 November 2026: the voice does not sound good)**; currently unused (Kayla, Tia and the Garvey Student moved to Amira on 28 November 2026) |
| Amira (young teenage girl) | dad7a35f-9f07-4f22-9834-5be3db014d36 | Kayla (Eventide), Tia (Rose Hall), Student (Garvey), Beneba (Nanny Town, 29 Nov 2026). Use for any teenage girl; small children keep "young child" and "Small girl child" |
| young child / Small girl child | b883942d-facf-4719-917d-b164d2f3d93b, 7ea04cdd-1d37-49f1-b724-e07f36db60de | Phibba (Nanny Town, 2), Dawn (Kendal), Young Adina (Selassie); "young child" is free now that Beneba is Amira |

Light-skinned characters use Cartesia library voices (for example Roy, Gary, Harrison, Martin, Hutton Benedict: ids in `tools/audio/hutchinson-cast.mjs` and `shark-papers-cast.mjs`); Black characters use the owner's saved voices. No two characters in one game share a voice.

## How to carry on (the routine that works)

1. **Cast file:** copy `tools/audio/bog-walk-cast.mjs` (it reads `who: 'X', text:`, `L("X", "...")` and `say('X', '...')`). Set `V` (ids), `CAST` (voice, emotion, speed per speaker), run `node tools/audio/<game>-cast.mjs --write --list`. It writes `games/<game>/voice-cast.json` with a `stem` per line (`c-<sha1 8>`).
2. **Propose the cast to the owner** as a table and wait for a yes.
3. **Record once.** Credits are low: no auditions. Call `text_to_speech` with the voice id, the line's `spoken` text, `emotion` and `speed` from the cast file, mp3 64 kbps 44.1 kHz. Batches of 25 to 30 in parallel work. **Copy each download link id exactly** (hand-typed ids fail about one time in twenty); write the ids to a file, then `node <scratch>/put4.mjs <game> <firstIndex> <ids...>`, which downloads `https://files.cartesia.ai/link/link_<id>` to the line's stem and adds it to `site/voices/index.json` (the script lives only in the session scratchpad; re-create it: curl each link, write `index[key] = stem + '.mp3'`).
4. **Balance:** `node tools/audio/balance-dir.mjs <game> --write` (-19 LUFS, -2 dB peak). Never run two at once.
5. **Check by transcription:** faster-whisper on each clip against the line (digits and name spellings are not faults). Re-record a real mismatch once, slower (speed 0.9 to 0.93).
6. **Wire:** the dialogue box calls `SV.line(who, text, isMe)` (all 16 games already do). A speakerless line plays the Narrator clip keyed by its plain text.
7. **Hard names:** respell only in `tools/audio/voice-script.mjs` (never on screen), for example Governor Eyre is said "Governor Air".
8. Commit and push; open a PR only when the owner asks; never merge unasked.

## Stale documentation fixed on 28 November 2026

The Watch / Read card and the "scary scene" prompt are off in every game (Tivoli included) and the warning is the Mature 13+ label under the Mature profile: `CLAUDE.md` rule 4 and `engine/scene-warning.js` are the truth. Older game docs that describe an "opt-in card" now carry a pointer line (Tivoli, Morant Bay, Kendal, Melissa, Nanny, Hutchinson, Rose Hall, Shark Papers, `docs/ENGINE.md`, `docs/ARCHITECTURE.md`, `docs/PLATFORM.md`, `docs/TESTING.md`, `README.md`); read those pages' design text as history. Rule 3 for Marcus Garvey changed on 27 November 2026 (imagined everyday words as text only, sourced words voiced).

---

Read this first to resume. It is written so another session or another model can carry on. Branch `claude/affectionate-dirac-3jvte2`, PR #172 (draft, stacked on #171). Background: `docs/AUDIO.md` (workflow, rules 16 and 17 in `CLAUDE.md`), `docs/audio/PLAN.md` (cast, order of work).

## What is finished and pushed

- **Shared engine:** `engine/filmvoice.js` (voice channel, score, ducking), `engine/narrator.js` (reads on-screen text from `voices/index.json`), `engine/cine.js` (`configureCinematicBed`, `nextCinematicBed`: a quiet bed under every cinematic). Xaymaca's `narration.js` is an adapter over the engine.
- **Seven film games** (Air Jamaica, The Mad Master, Morant Bay, Rose Hall, Selassie, Shark Papers, Windrush): 208 captions voiced in the Narrator voice, 33 original synthesised scores, wired through each `director.js`. All checked by transcription.
- **Eight games with no film captions** (Bog Walk, Eventide, Kendal, Melissa, Nanny, Tivoli, Garvey, Port Royal): 109 narrator clips read from existing on-screen text (title cards, scene captions), beds for six of them. Tivoli and Garvey have no bed (Tivoli's May 2010 scenes need the owner's say).
- **Tools** (all in `tools/audio/`): `cue-inventory`, `voice-script`, `voice-lines`, `delivery`, `fetch-clips.sh`, `fetch-lines`, `fetch-film`, `stale-clips`, `film-voice-check`, `make-score.py`, `port-royal-cast`. `tools/xaymaca/voice-coverage.mjs`.

## In progress: re-recording the narrator clips with delivery (emotion and pace)

The owner approved the delivery (26 November 2026: "the delivery sounds good, we need this on the clips"). `tools/audio/delivery.mjs` has already written `emotion` and `speed` into every line of `voice-script.json` and `voice-lines.json`. The clips on disk for most lines are still the first, flat recording.

**Directed (done and checked by transcription):** Air Jamaica 33 of 33; The Mad Master 34 of 35 (`warrant-32` failed to download); Morant Bay 65 of 65; Rose Hall 31 of 31.

**Still to record with delivery** (`node tools/audio/stale-clips.mjs <game>` lists them; it compares each clip's last commit with the delivery commit `87970788`):

| Game | Left |
|---|---|
| Shark Papers | 27 |
| Selassie | 8 |
| Windrush | **71 lines, 11 voices, done** (28 November 2026): May Shauna, Samuel Buju Male, Iris Ms lou, Pearl Old Jamaican lady, Lionel Michael Sharpe; library British voices: Mr Hart "Archie", Mr Gray "Roy", Celia "Julia", Anita "Saira", Asha "Courtney" (chosen by ear); every line directed | listen to Samuel's "ship" and "unfair" lines |
| The Mad Master | 1 (`warrant-32`) |
| The eight no-caption games | 109 (not started; they use `voice-lines.json`, see below) |

**How to record one clip** (Cartesia MCP, `https://mcp.cartesia.ai/mcp`, already connected in the owner's account):

1. Read the line's `text`, `emotion` and `speed` from `games/<game>/voice-script.json` (film games) or `voice-lines.json` (no-caption games). Print them with `node -e` to copy from.
2. Call `text_to_speech` with `voice_id` `06d22dff-4250-4f54-be10-a82700f8d924` (the Narrator, the owner's voice for every game), `transcript` = the `text`, `emotion`, `speed`, `language` `en`, `output_format` `{"container":"mp3","bit_rate":64000,"sample_rate":44100}`. The result has a `download_url` ending `link_<id>`.
3. Download with the id, in the same order as the script: `echo "<id1> <id2> ..." | node tools/audio/fetch-film.mjs <game> <first-index>` (film games, replaces `voices/narrator-<stem>.mp3`) or `node tools/audio/fetch-lines.mjs <game> <first-index>` (no-caption games). Both repair a link id with one swapped or dropped character.
4. **Always check afterwards.** Copying ids by hand goes wrong about one time in six; a wrong or missing id leaves the old clip in place (`stale-clips.mjs` shows it) or, worse, a clip for the wrong line. Transcribe and compare: a local `faster-whisper` model works (install in a venv; decode each mp3 to 16 kHz mono with ffmpeg first). Only digits, "Saint" and name spellings should differ.
5. Commit and push after each game.

Calls made in a large parallel batch can be moved to the background and finish later as notifications: match them to lines by task order, then verify by transcription. Batches of about 30 work well. The owner stopped long batches twice, so keep each one short.

## Pronunciation rules (owner decisions, 26 November 2026)

- **Palisadoes** shows as written on screen. Spoken: the opening Air Jamaica line uses `pal-e-say-doze` ("The waving gallery, pal-e-say-doze Airport."), Captain Ross's line is "There it is. The airport, pal-e-say-doze. Home." (the owner chose this take; it adds "The airport," to get the sound). The model says the same respelling differently by context, so each Palisadoes line was auditioned. In `tools/audio/voice-script.mjs` see `RESPELL`.
- **Selassie** `arrival-10`: the caption no longer names Palisadoes ("The aircraft reaches the airport."), so it has an ordinary clip.
- **Still to ask the owner by ear:** Morant, Jacmel, Takoo, Planno, Stony Gut, Cudjoe, Sevilla, Navassa (Xaymaca's "Navassa" came back as "Nevada" in transcription and was not fixed).
- Numbers are spoken as words; a hard name is respelled only in the voice script, never on screen.

## Delivery table (tools/audio/delivery.mjs)

A mood per film or scene plus word-based lifts and drops: `!` lines lift (excited, 1.03+), grave words (died, fire, sold, hanged, names, quiet) go sad and slower (about 0.9). Games: Air Jamaica bright to sad at the last landing; The Mad Master neutral, slow, sad for the hanging morning; Morant Bay sad for the drought, burning, courts and hangings; Rose Hall neutral, sad in the church; Shark Papers excited for the catch; Windrush sad at departure. A known quirk: "dark blue tail" tripped the grave-word rule (Air Jamaica `reveal-7_8` is excited at 1.0, which is right). Tune with the owner by ear.

## Next: character voices (not recorded yet except 32 Port Royal lines)

`docs/audio/PLAN.md` has the cast. Rule (owner): **every light-skinned character gets a different Cartesia library voice; Black characters use the account's saved voices** (Faye Ellington, Rosie, Winston Stona, Bob Marley, Sizzla, Jimmy Cliff, Michael Sharpe; Xaymaca already uses Faye, Winston, Bob Marley, Sizzla, Rosie). Each character gets a different voice.

Port Royal: `node tools/audio/port-royal-cast.mjs --write` makes `games/port-royal/voice-cast.json` (162 lines, 19 characters, voice and delivery per line). **32 of 162 recorded** (the first batch; lines 0 to 40, of which 9 failed to download: indices 31, 34, 35, 38 and five others; run `node -e` against `site/voices/index.json` to list the lines whose key is missing). Voices: Morgan Roy, Ned Griffin, Benning Gary, Sam Spencer, Sailor Oscar, Heath Benedict, the gunner Owen, Mendes Clive, Constable Hart Martin, Exquemelin Rupert, Quartermaster Harrison, Tom Alec, Dick Toby, Will Jasper, Jack Finn; Abba Faye, Grace Rosie, Kofi Michael Sharpe, Peter Jimmy Cliff. **Hannah (7 lines) has no voice yet:** the owner has now added `Woman generic` and `dorraine samuels` (see `docs/audio/PLAN.md`, "New saved voices"); audition them and pick one. **Wiring is not done:** `games/port-royal/src/main.js` has `NARR` for title cards; the dialogue (`showStep`) needs a call that plays `who|text` from `voices/index.json` (keys are `who|text`, stems `c-<hash>`).

Other games' characters (Air Jamaica, The Mad Master, Morant Bay, Rose Hall, Selassie, Shark Papers, Windrush, Kendal, Melissa, Nanny, and more): not yet extracted or cast.

## Open questions for the owner

1. Abba: `docs/games/port-royal.md` says free; the owner said enslaved. Settle before voicing her.
2. Real people's words in Port Royal (Morgan, Exquemelin, Heath, Benning) are paraphrases; whether they may stay is the owner's call.
3. Tivoli and Garvey beds; Xaymaca's two clips to re-listen ("Navassa", "Ten canoes. Our people made them.").
4. Whether a cheaper model may do the recording calls (it is mechanical; the risk is copying link ids, mitigated by the repair tool and the transcription check).
5. A listening pass on phone and desktop for every game (nothing here has been heard by a person except samples).

## Owner instructions added later on 26 November 2026

- **Direct every clip** (emotion and pace per line), not only some. Until the table above reaches zero stale clips, the games play a mix of directed and flat takes.
- **Add sounds and music where needed.** Gaps found so far: Tivoli and Garvey have no cinematic bed (Tivoli's May 2010 scenes need the owner's say first; Garvey has no `showCinematicSkip` scenes, so the chapter-7 record scene and the ship scenes could take a bed or a gramophone crackle); the title cards and chapter closers of the eight no-caption games have no sound of their own; Port Royal's character lines are not wired. Audit each game once by playing it with sound on and note silent stretches.
- **Done on 26 November 2026 after the handoff was first written:** Xaymaca's guide Miss Sharon (the 2026 chapter, 11 clips) used the saved voice "Woman generic" instead (since 29 November 2026 she is the owner's "Jessica (young lady)" voice, `eb7ec554-...`) of Rosie; Garvey's three sourced record lines play in the recreated "Marcus Garvey" voice (see `docs/games/garvey.md`, "His voice").

**Update 26 November 2026, 22:50 UTC:** Morant Bay and Rose Hall are fully directed and checked. Left: Shark Papers 27, Selassie 8, Windrush 8, The Mad Master 1 (`warrant-32`), then the 109 no-caption lines. `fetch-film.mjs` now repairs a mistyped link id by trying swapped, moved, dropped and wrong characters in parallel (`tools/audio/probe.sh`); ids with more than one error still fail, so re-record those and download right away.

**Update 26 November 2026, late:** Shark Papers 27, Windrush 8 and Selassie 9 are directed and checked. Left of the film clips: The Mad Master `warrant-32` (1). Then the 109 no-caption lines, character voices, and the Port Royal dialogue wiring. Xaymaca's on-screen dates now show as digits (the voice still says words); `tools/xaymaca/voice-coverage.mjs` flags a date spelled out on screen.

**Update 26 November 2026, night:** all 109 no-caption narrator lines are directed and checked (Kendal 47, Eventide 16, Melissa 14, Garvey 10, Tivoli 8, Bog Walk 6, Nanny 6, Port Royal 2). **Every narrator clip is now directed except The Mad Master `warrant-32`.** Next: character voices (Port Royal 130 lines to record, 9 failed lines; the Mad Master, Shark Papers, Windrush, Morant Bay and the rest not yet extracted), the Port Royal dialogue wiring, then a listening pass.

**Update 27 November 2026 (one game at a time, in menu order):** Xaymaca and Port Royal are done (Port Royal's 169 character lines are recorded, checked and wired; Abba's free-or-enslaved question and the paraphrased real people are still the owner's call). **Nanny Town done:** 90 character lines, checked by transcription, wired in `showLine()` (`NARR.speak('who|text')`). Voices (owner): Mama "woman (middle aged)", Cubbenah Bob Marley, Auntie Mimba Faye Ellington, Quamin Jimmy Cliff, Beneba "young child", Phibba "Small girl child"; Nanny never speaks. `tools/audio/nanny-cast.mjs` makes `games/nanny/voice-cast.json`. Eventide is cast (Gran Faye, gateman Michael Sharpe) but its 24 clips are not recorded and its dialogue is not wired. Film captions were retimed so no clip outlasts its gap (`tools/audio/retime-captions.mjs`); title cards and captions now wait for the voice (`engine/cine.js`, `NARR.after`/`done`). Next in menu order: The Mad Master (Hutchinson), then Shark Papers, Rose Hall, Morant Bay, Bog Walk, Garvey, Windrush, Kendal, Selassie, Air Jamaica, Eventide, Tivoli, Melissa. Newest saved voices: "Small girl child", "young child", a middle-aged woman voice (unnamed so far), Male generic.

## Owner asks of 27 November 2026 (evening) still to finish

1. **Card narration, Xaymaca first, then each game in menu order.** Cards that stay on screen until a button is pressed (chapter introductions, story cards, "Who you are") stay as they are and are read aloud, one clip per card (title, then paragraphs), stopped when the button is pressed. Xaymaca: wired (`cardVoice` in `games/xaymaca/src/ui.js`), text list `tools/audio/xaymaca-text.mjs` -> `games/xaymaca/voice-lines.json`; **the clips are NOT recorded yet** (record with the Narrator voice, then `node tools/audio/fetch-lines.mjs xaymaca 0`). Other games: add the same hook to their own `card()` and extract their card text.
2. **Looking at something: no pop-up.** Xaymaca's `lookAt` no longer opens a card: the story line and the "what it means" lines show one at a time in the cinematic lower bar over the close shot, each read aloud, the next held until the voice finishes (`speak` and `voiceBusy` in `engine/lookshot.js`; same list file). Other games that end a look with a card (check `LS.play` / `lookOut` callers) still need the same change, one game at a time.
3. **Scene prompt removed:** no "Watch scene / Read what happened instead" card before any scene (`SHOW_CARD = false` in `engine/scene-warning.js`; set it true to bring it back). Tivoli has its own opt-in card in `games/tivoli/src/fight.js`: left as is until the owner says. `CLAUDE.md` rule 4 still describes the opt-in cards: update it when the owner confirms.
4. **Space bar presses a card's Next button on a desktop** (`engine/card-keys.js`, loaded by `engine/input.js`). Written but NOT yet verified in a real card (the headless test could not show one); test it in the running game.
5. **Film captions:** in the lower black bar they now have no box and are bigger (all eight film games).

**Level standard (27 November 2026):** every spoken clip in every game is now at -19 LUFS (`tools/audio/balance-dir.mjs`, see `docs/AUDIO.md`, "Level balance"). Run it with `--write` after recording any new clips, then again without: it should report 0 or 1 to change (one peaky Tivoli clip cannot go higher under the -2 dB ceiling). Port Royal's 169 character clips were re-checked by transcription after balancing (only "Galdy" heard as "Goldie"). Narrator clips were all near -24 LUFS before, so they are about 5 dB louder than they were. Xaymaca's card and look lines (38) are recorded and checked.

**Look scenes breathe (27 November 2026):** `engine/lookshot.js` holds each look line until its voice ends, then 1.1 s of quiet (`BREATH`) before the next line or the pull back; silent lines keep their old timing.

**Rose Hall resume point (27 November 2026, usage ran out):** the card and look lines are `games/rose-hall/voice-lines.json` (116 lines, text list from `tools/audio/rose-hall-text.mjs`; emotion and speed already set). 24 are not recorded: list them with `node -e 'const l=require("./games/rose-hall/voice-lines.json"),i=require("./games/rose-hall/site/voices/index.json");l.forEach((x,n)=>{if(!i[x.key])console.log(n,x.text)})'`. Record each with the Narrator voice 06d22dff (emotion and speed from the file), download with `echo "<ids in order>" | node tools/audio/fetch-lines.mjs rose-hall 0 voice-lines.json missing`, then `node tools/audio/balance-dir.mjs rose-hall --write`, then check all 116 by transcription (`F=voice-lines.json ./chk2.sh rose-hall` pattern: faster-whisper, compare words; ignore digits, Saint/St and name spellings), re-record any mismatch, commit and push. The dialogue wiring, card narration and look change are already in `games/rose-hall/src` and built. Then the next game in menu order is Morant Bay (list its speakers for the owner's approval first).

**Cartesia credits are low (owner, 27 November 2026): be efficient.** No auditions, no speculative takes; record each line once and download it straight away (a failed download costs a re-record). Rough scale of what is left: dialogue alone is about 27,000 characters across Morant Bay (114 lines), Bog Walk (53), Windrush (95), Selassie (55), Air Jamaica (84), Eventide (109), Tivoli (107) and Melissa (95); Kendal and Garvey use another dialogue format and were not counted; add about 7,000 characters of card and look narration per game like Rose Hall. Rose Hall is now complete. Decide with the owner which games and which lines matter most before spending credits (the narrator's film and caption clips are all done).

**Owner plan, 27 November 2026 (credits low): finish card and look narration for EVERY game first, then decide the character voices game by game.** Done: Xaymaca, The Mad Master, Shark Papers, Rose Hall, Morant Bay (32 clips, checked). Method per game (see `games/rose-hall/src/ui.js`, `main.js`, `director.js` and `tools/audio/rose-hall-text.mjs`): `ui.js` card() speaks title + paragraphs and dialogue lines speak `who|text`, `lookAt` has no pop-up and passes `lines: [...say, ...lines]` plus `speak` and `voiceBusy` to `createLookShot`, the director uses `sharedVoice()`; make `tools/audio/<game>-text.mjs`, set emotion and speed, record once with the Narrator voice, `fetch-lines.mjs <game> 0 voice-lines.json missing`, `balance-dir.mjs <game> --write`, check by transcription. Games on the same template (do these next): **Air Jamaica** (4 calm scene cards are gone; cards left: chapter intros and end; 10 looks), **Windrush** and **Selassie** (their `closeup()` shows `say` lines only, so those lines and the cards CARDS.departure/arrival/end and CARDS.memory...end need clips; their LOOKSHOTS are in `main.js`). Games with their own card code (more work each): Bog Walk, Garvey, Kendal, Eventide, Tivoli, Melissa, Nanny, Port Royal.

**Card and look narration status, 27 November 2026 (late):** done and checked for Xaymaca, The Mad Master, Shark Papers, Rose Hall, Morant Bay, Air Jamaica (60), Windrush (11), Selassie (17), Bog Walk (9 cards), Garvey (3 cards, 9 look lines), Kendal (6), Eventide (3), Melissa (8), Nanny Town (9), Port Royal (14 cards, 19 look sentences). Every game uses `engine/storyvoice.js` (rule 18, `tests/story-voice.mjs`). **Not covered yet:** Tivoli's cards (its card text is built from variables: use `tools/audio/collect-text.mjs tivoli` or list them by hand), the "Chapter N is finished" end-of-chapter cards in every game (dynamic number: no clip), the Reset / Start again / Leave confirmation prompts (deliberately silent), cards built from variables in any game, and Nanny's lookOut lines. Character voices are still to decide game by game (owner), except those done (Port Royal, Nanny Town, The Mad Master, Shark Papers, Rose Hall) and Eventide (cast written, not recorded).

**Update (27 November 2026, end of session): card and look narration is complete for all 16 games.** Added Tivoli's 7 chapter-end cards (1,800 characters, sensitive subject: it only reads the existing text) and one shared clip, "Chapter finished. Well done.", copied into the eight template games for every "Chapter N is finished!" card (`SV.card` in `engine/storyvoice.js` maps the title). Left silent on purpose: the Reset / Start again / Leave prompts. Still not narrated: scene cards that are no longer shown, and any card built from variables that no tool found (run `tools/audio/collect-text.mjs <game>` if one turns up). Next, by the owner's order: decide the character voices game by game (Eventide's Gran/gateman cast is written but unrecorded; Windrush, Selassie, Air Jamaica, Kendal, Garvey, Bog Walk, Melissa, Tivoli and Xaymaca-extras have none).

**Eventide character voices (27 November 2026):** 67 of 109 lines recorded, balanced, checked (0 mismatches) and wired (`SV.line` in `showLine`): Gran Faye Ellington, Nurse Bell "woman (middle aged)", Miss Hyacinth "Woman generic", Kayla "young child", the firefighter "Man generic", a neighbour "generic male", a man in a dark suit Winston Stona. **Waiting for the owner's new voices (42 lines):** Miss Maude (20), Miss Iris (10), Miss Dora (5), a retired nurse (3), the gateman (4: not Michael Sharpe). Add each to `CAST` and `V` in `tools/audio/eventide-cast.mjs`, `--write`, record the missing lines, `fetch-lines.mjs eventide 0 voice-cast.json missing`, balance, check. Gran's and others' short "later visit" lines (plain strings in `LATER`) are not voiced.

**New voices from the owner (27 November 2026, later):** the gateman in Eventide is "Jr cat" (aggressive male, 4 lines recorded). Kayla in Eventide and Tia in Rose Hall now use "Kofee" (girl younger, id `dac044c3-0e78-4d47-913b-6e47e80e8e3e`), re-recorded (9 and 18 lines), balanced and checked. The retired nurse (3 lines) is now "Shenseea" (middle aged girl). Miss Maude (20 lines) is now "Ms lou" (older lady). Eventide has 98 of 109 lines; Miss Iris (10) and Miss Dora (5) still wait for new voices. Not changed: Beneba (Nanny Town) still uses "young child"; say if she should move to Kofee too. A spare "Buju Male" (middle aged male) voice was also added and is unused.

**Xaymaca stream lines (27 November 2026):** the two look lines added on `claude/xaymaca-next` for filling the calabash ("You dip the calabash into the cool stream." and "It fills with fresh water for the crossing.") are recorded in the Narrator voice, balanced and checked, and added to `games/xaymaca/voice-lines.json` and `site/voices/index.json` on this branch. The step that plays them (`fill` in `games/xaymaca/src/steps.js`) is only on `claude/xaymaca-next`; when that branch merges, keep both sides of `voice-lines.json`. Eventide: Miss Maude and the retired nurse checked, 0 mismatches.

**Eventide is fully voiced (27 November 2026):** Miss Iris is "Old Jamaican lady", Miss Dora "Other old jamaican lady" (both new owner voices), so every speaker has a voice: 125 lines, all recorded, balanced and checked. `tools/audio/eventide-cast.mjs` now also collects lines whose text is picked by the story (`s.sit === 'iris' ? 'A' : 'B'`), which the first pass missed (16 lines were silent). **Other games may have the same gap**: look for `text:` followed by a ternary in each game's content and add the quoted sentences to its cast or text list. Xaymaca's `tools/audio/xaymaca-text.mjs` now includes the task close-up lines (`fill.lines`) and the shared chapter clip; main is merged into this branch.

**Morant Bay character voices (27 November 2026):** all 82 lines recorded in 7 voices (`tools/audio/morant-bay-cast.mjs` makes `games/morant-bay/voice-cast.json`; `SV.line` plays them from `ui.js`). Gran "Old Jamaican lady", Mama "woman (middle aged)", Papa "Buju Male", Deacon Clarke Winston Stona, Miss Ada "Woman generic", Sammy "Young jamaican boy", the clerk Harrison (library). Hannah is silent; Bogle, Gordon and the constable have no words. Balanced to -19 LUFS. Do not run two `balance-dir.mjs` runs at once (they clash on the temp files).
Morant Bay check: 82 lines transcribed. "Governor Eyre" is now said "Governor Air" in the voice script only (`tools/audio/voice-script.mjs`, never on screen) and re-recorded. **Listen to Gran's "Wood and thatch. We can build again."** (Old Jamaican lady voice): it was re-recorded once slower and the transcriber still hears "more than touch", so "thatch" may be slurred.
Sammy (Morant Bay) was re-recorded in the new "Young jamaican boy" voice (6 lines, checked); "Spragga" (young man) is unused.

**Bog Walk character voices (27 November 2026):** 62 lines in 11 voices (`tools/audio/bog-walk-cast.mjs` makes `games/bog-walk/voice-cast.json`): Old Zeke Winston Stona, Rudy Spragga, Miss Grant "woman (middle aged)", Bass Henry Jr cat, the Gleaner man Hutton Benedict (library), Mr Bertie "generic male", the woman "Woman generic", Miss Ivy Shenseea, the conductor "Man generic", Kemar "Young jamaican boy", Mr Douparrouzel Reid Martin (library; his one line is his own report). Balanced to -19 LUFS. The timed `say('Who', 'text')` lines in `games/bog-walk/src/main.js` now go through `SV.line` (they were only a subtitle and a murmur); a narrator quote (`say('', ...)`) and the player's lines stay silent. **Other games that use a `say()` subtitle helper may have the same gap.**

**Marcus Garvey: story-told lines (27 November 2026, owner).** The story's own lines (`who: NAR`, 48 of them, for example "This is Marcus Garvey. He has just come home from London.") are read by the Narrator voice; his three sourced lines in chapter 7 stay in the saved "Marcus Garvey" voice (`98b523a0-0957-49a4-a1a8-ff3e9205ef59`, a recreated voice, labelled as such in the journal; nothing else is ever said in it). `tools/audio/story-told-lines.mjs <game> --write` adds a game's story-told lines to `voice-lines.json`; `engine/storyvoice.js` `SV.line('', text)` now plays the Narrator clip keyed by the plain text, and Garvey's `showLine` calls it. Garvey's character voices (Printer, Guide and the rest) are still to be confirmed by the owner (draft table in the chat of 27 November).

**Marcus Garvey character voices (27 November 2026, owner: "the rest as fine for now"):** 84 lines in 16 voices (`tools/audio/garvey-cast.mjs` makes `games/garvey/voice-cast.json`): Printer "Buju Male", Guide Jessica, Sailor Bob Marley, Pressman "Man generic", Student Kofee, Steward Jimmy Cliff, Older man Winston Stona, Friend Spragga, Share clerk Jr cat, Engineer "generic male", Nurse Shenseea, Messenger "Young jamaican boy", Customer "young man (expressive)", Worker Faye Ellington, Woman "Woman generic", Traveller "woman (middle aged)". The story-told lines are the Narrator's (48). Garvey himself speaks only his three sourced lines in chapter 7 (shown as dialogue under his name, in the recreated voice). Owner asked on 27 November for him to say something in first person in dialogue: only words with a source and a date can be used, none exist before 1921 (see `docs/games/garvey.md`).
