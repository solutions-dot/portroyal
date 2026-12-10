# Audio production for PastPort

Use this workflow for opening narration, in-game dialogue, cinematics, music, and endings. Xaymaca is the first implementation with timed narration and an original score across all seven cinematics.

## 1. Make a cue sheet and cast the story

Read the current game script and source before recording. Voice every non-player dialogue line, including early conversations and repeat-talk lines, and every cinematic caption. Track coverage by speaker and cue. The player's own replies stay text-only. Map each spoken moment to its chapter, dialogue step, film time, or ending card. Include the exact words, speaker, delivery, and any moment to leave quiet. Start with the narrator and characters who carry the story.

**Cast each game independently.** Different stories can have different narrators and character voices. Keep a cast list with the game notes. For each role, record the approved provider, voice name or ID, accent and delivery, pronunciation notes, and which scenes have been recorded. Carry an approved voice through its role within that game. Casting choices from another story are useful references when the owner requests them.

Use voices and recordings authorized for the game. The owner can supply finished takes or authorize generation with saved voices in the connected provider. Confirm the intended cast and delivery before replacing an approved performance. Keep source recordings and private account data out of the public repository.

## 2. Write for the scene and record for the edit

- Use the approved title and description for the opening clip. Preserve the existing intro when adding in-game narration.
- For character dialogue, use the game's exact line and record one clean file per voiced caption. Leave uncast replies on screen. Name clips by role and cue, such as `grandmother-farewell-01.mp3`.
- For films, spot the pictures before writing or recording. Keep lines short enough to fit between picture and caption changes. Use a separate clip per timed cue, such as `narrator-trade-16.mp3`. Save space for effects, a reaction, or a pause.
- Read back personal and place names against the game notes. Audition a short excerpt before generating a batch, especially after a casting change. Verify delivered audio against the script and check that no lines start or end mid-word.
- For endings, let the final character beat settle. Narrate the closing reflection where it belongs in the flow, after the quiz when the game uses one.

## 3. Score and mix

Build a musical identity for each story. Reprise a small theme across scenes and vary its pace, harmony, and texture with the story. Keep the voice clear and leave room for the game's effects. Use original or licensed audio and keep the source and permissions in the project notes. Treat historical instrument and music claims as research questions.

Keep speech, effects, and score separate where the game needs independent playback. Fade the music in and out, and lower it while narration is speaking. In Xaymaca the score runs at 0.40 gain between lines and 0.17 under speech. The tracks have written-in fades and the departure scene has a longer tail fade before Grandmother returns. These levels are a starting point. Adjust by listening on phone speakers and headphones.

Deliver a dry voice preview for casting and a scene mix preview when reviewing music. A preview can use shortened gaps, provided the actual game cues keep their original timing.

## 4. Integrate without changing the story flow

- Opening narration uses the shared title-screen player and waits for Start to become available. Keep its manual speaker control.
- Use exact dialogue step and line IDs or the game's existing line records. Play audio when the corresponding caption is displayed. Advancing, closing dialogue, muting, and leaving the page should stop the clip.
- Attach film audio to the director's scene clock. Keep subtitles and Read instead available. Load audio ahead of playback. Pause and resume from the film's time, and stop both narration and score on skip, scene exit, mute, or page exit. Missing audio should leave the caption and controls usable.
- In Xaymaca, film caption entries support an optional narrator clip stem in the third field. The director plays that clip and a separate scene score through the game audio master. Static audio lives under `games/xaymaca/site/voices/` and `games/xaymaca/site/scores/`. The build copies these into the deployed game.
- Keep clips compressed for the web. Xaymaca uses mono MP3 scores at 32 kbps and 64 kbps MP3 narration. Compare the encoded files to the source takes before choosing different settings.

## 5. Check before release

1. Decode every asset, verify the filenames match their cues, and check each clip fits its caption or scene window.
2. Play through the scenes in a browser. Check timing, volume, pronunciation, fades, and transitions at phone and desktop sizes. Test sound off, pause and resume, Read instead, skipping, and fast advancement between dialogue lines.
3. Check there is no audio overlap when a player advances a caption, leaves a scene, or moves from the ending to another panel. Check blocked or missing audio still allows play.
4. Provide the owner with the preview and PR. Log which scenes are voiced, the cast used, and any playback or device checks still pending.

## Casting background and number pronunciation

Cast foreign characters with a suitable accent for their background. Diego Méndez in Xaymaca uses Marcos, a Spain-based library voice, for his English dialogue. The interpreter uses Eduardo (a Spanish-native library voice speaking English, `3efb11f3-4c0e-43c2-bad5-85ab99e993e2`), because he is a Taíno man of Hispaniola who learned Spanish among the Spanish, so his English carries a Spanish accent (owner, 29 November 2026; Cartesia has no Caribbean Spanish accent, Mexican is the nearest, and a library voice such as Daniel cannot be localized). His own Taíno speech is unknown and not imitated. A Spanish-native voice speaking English text with `language: en` gives the accent; use that route for any foreign-accented English. Record the choice per game and review a sample in context.

Write all numbers as words in the voice script only. On screen a number shows as it is written, as digits ("June 1503", "29 February 1504"): the caption text is never spelled the way it sounds (owner, 26 November 2026). A clip is chosen by its clip name, so the caption can differ from the spoken words. In Xaymaca, 1503 is “fifteen oh three”, and 29 February 1504 is “the twenty-ninth of February, fifteen oh four”. Check the actual spoken result.

The Xaymaca player uses the shared Web Audio master for dialogue and cinematic narration. Conversation clips preload as the dialogue opens. A cinematic holds its current caption when needed until the active spoken line finishes. Test these paths with normal play and muted play.

## Xaymaca full voice coverage

All non-player story dialogue, character repeat lines, and cinematic captions have assigned recordings. Faye voices Grandmother, the approved Bob Marley voice voices Cousin, Winston voices the cacique, Sizzla voices the runner, Jessica (the owner's own Cartesia voice "Jessica (young lady)", `eb7ec554-c757-4377-8078-dd4617c5e99c`; re-recorded 29 November 2026 at the owner's request, replacing Rosie) voices Miss Sharon, Eduardo (Spanish accent) voices the interpreter, and Marcos voices Diego Méndez in English with a Spanish delivery. The player speaks through captions only. The production voice list is stored in Cartesia and the game's line-to-file map is in `src/line-voices.js`.

Verify early scenes as well as dramatic later scenes before declaring a character voiced. A returning character must have coverage in every conversation. Cinematic narration waits for a spoken cue to finish before its caption changes. Missing audio must leave controls and text usable.

## Film narration in the other seven games (26 November 2026)

Air Jamaica, The Mad Master, Morant Bay, Rose Hall, The Emperor's Arrival, Shark Papers and Windrush speak every film caption in the **Narrator** voice (Cartesia voice `06d22dff-4250-4f54-be10-a82700f8d924`, the owner's narrator for every game). 208 clips, mono-compatible 64 kbps MP3 at 44.1 kHz.

- The player is shared: `engine/filmvoice.js` (see `docs/ENGINE.md`). Each game's `director.js` has the same few lines: `FV.preload`, `FV.sync`, `FV.hold`, `FV.stop`. Xaymaca keeps its own copy in `src/narration.js` because it also plays a score.
- A clip is `games/<game>/site/voices/narrator-<film>-<second>.mp3`, where a dot in the second becomes an underscore (`takeoff-3_5`). A caption may name its clip with a third field instead.
- The spoken text is in `games/<game>/voice-script.json`, made by `node tools/audio/voice-script.mjs <game> --write` (numbers as words, "Mr" as "Mister", hard names respelled). The caption on screen is unchanged.
- Respelled words: **"bass" (music) is said "base"** and "Wax and Bass" "Wax and Base" (owner, 8 December 2026), in `RESPELL`; capital names such as Bass Henry are left alone.
- Respelled names: **Palisadoes is said "Pal-ih-SAY-dohz"** (owner, 29 November 2026, chosen by ear from three takes; it was "Palesaydoze" from 26 November, which still came out wrong in the title intros), written that way in voice scripts (`RESPELL` in `tools/audio/voice-script.mjs`). Clips recorded earlier with the old spelling keep it until re-recorded. Cartesia's pronunciation dictionary did not give the right sound ("Palisades"); the respelling did. Still to check by ear: Morant, Jacmel, Takoo, Planno, Stony Gut. **Bustamante is said "Bust amante"**, the stress on BUST (owner, 10 December 2026, chosen by ear from five takes; the plain spelling and "Boo-stuh-MAN-tee" came out wrong). Clips in other games recorded with the plain spelling (Independence) keep it until re-recorded.
- Where a clip is longer than its caption window the film waits on that caption until the clip ends (a pause of up to 2 seconds), so a line is never cut off. `node tools/audio/film-voice-check.mjs` lists those and any missing clip.
- Recording: one `text_to_speech` call per caption through the Cartesia MCP (`https://mcp.cartesia.ai/mcp`), downloaded with `tools/audio/fetch-clips.sh`. Check every batch for a clip that holds the wrong line (one did, and was re-recorded): transcribe and compare, as for Xaymaca.
- Scene text such as "Captain Ross: There it is." is read by the Narrator, not by a character voice. Character voices come later (`docs/audio/PLAN.md`).

Checked: all 208 clips present, transcribed and compared (only digit and name spellings differ), build passes for all seven games, no page errors on load. **Not yet done**: a listening pass in a browser on phone and desktop (pause and resume, skip, Read instead, sound off).

## Talk-again lines (29 November 2026)

Owner: "I don't see Sampson speaking or moving his lip. No audio. Please do a sweep ... to ensure that no character is missed." And: "I need them to be expressive, and appropriate for the lines they are speaking and facial expressions."

The short lines a person says when you talk to them again (a game's `FLAVOUR` list) are recorded too, in the speaker's own voice. One tool does it for every game: `node tools/audio/again-cast.mjs <game> [--write]`.

- **One direction per line, for voice and face.** In the game's `content.js`, `LINE_MOOD` gives the line's mood (the face and gesture, `engine/gesture.js` and `engine/face.js`) and `LINE_TONE` how the voice says it (a Cartesia emotion). The game passes `moods: LINE_MOOD` to `createDialogueCast`, as the template does. A line with no tone takes its mood's usual one (`TONE_OF` in the tool).
- `--write` makes `games/<game>/voice-again.json` (every such line and how it was said: the record) and `voice-again-todo.json` (what to record now, not kept in git). Record each line through the Cartesia MCP with its voice, emotion and speed, then `node tools/audio/fetch-lines.mjs <game> 0 voice-again-todo.json < ids`, `node tools/audio/balance-dir.mjs <game> --write`, and `node tools/audio/lipsync.mjs <game>`.
- A clip whose recorded tone no longer suits the line's direction is listed "to record again".
- A person with talk-again lines only gets their voice in the game's cast tool (`CAST` and `V`, exported). Owner, 29 November 2026: the constable in Morant Bay is "generic male", Teddy in The Emperor's Arrival is "Young jamaican boy", Miss Pearl is "Other old jamaican lady". The King's House clerk keeps the voice of his story lines (`VOICE_AS` in the game's `content.js`).
- Done: all 97 lines in Air Jamaica, The Mad Master, Morant Bay, Rose Hall, The Emperor's Arrival, The Shark Papers and Windrush. Words checked by transcription (no wrong line). **Not yet done: a listen by a person.**
- **The older games' repeat lines** (owner, 29 November 2026: "Ok record them all with emotion and expression") are recorded by `node tools/audio/later-cast.mjs <game> [--write]`, the same way as above. It reads Kendal, Melissa, Eventide, Nanny Town and Bog Walk's `LATER`, Garvey's `later` and Port Royal's `MORE`, takes each speaker's name from the game's person placements (so the key is the one the game asks for), the face mood from the game's `LINE_MOOD`, and the voice's tone from `TONE` in the tool. Garvey's real people are told by the Narrator, keyed by the plain words. New voices for people who had none: Melissa's Miss Bev "dorraine samuels", Keisha "Small girl child", Marlon "Aiden", the soldier "msn generic3"; Garvey's market seller "Rosie", young man "Male generic" (`NEW_VOICES`).
  Recorded 29 November 2026: Kendal 57, Melissa 55, Eventide 38, Nanny Town 34, Bog Walk 14, Port Royal 21, Garvey 76. Kendal's Lloyd now speaks in "young child" (owner, 29 November 2026; his first voice, "very young jamaican boy", is no longer in the account): his 9 story lines were re-recorded and his 5 repeat lines recorded, so every repeat line in the older games has a voice. Marcus Garvey speaks in his recreated voice (owner, 29 November 2026; `docs/games/garvey.md`): his eight imagined story lines, and his 14 repeat lines, rewritten from descriptions ("Marcus Garvey is reading his notes.") into his own short imagined words ("Let me read my notes once more."). Amy Ashwood and Amy Jacques Garvey speak their repeat lines too, also rewritten as their own imagined words (owner, 29 November 2026: Amy Ashwood "Amira (young teenage girl)", Amy Jacques Garvey "Shauna (middle aged woman)"). Not spoken: Melissa's `mama88` and Eventide's policeman, whom the player cannot talk to.

## One check for every spoken line (29 November 2026)

Owner: "please fix those discrepancies.. we need a unified platform". Each game's cast tool read its own game's way of writing lines, so some lines were never recorded: one written across several source lines (Windrush's Samuel), one with an `anim` field before its words (Port Royal's Sam), and the repeat lines kept in `FLAVOUR`, `LATER`, `later` or `MORE`. Xaymaca played its clips through its own table (`line-voices.js`) instead of the shared index.

- **`node tools/audio/coverage.mjs [game ...]`** finds every character line in every game the same way (`{ who, ..., text }` and `L(who, text)` over any number of source lines, a speaker named by a constant, the repeat lines through `again-cast.mjs` and `later-cast.mjs`) and lists any with no clip. It leaves out the player, lines the story tells, Nanny, lines a game marks silent and self-test fixtures, and checks a sourced line by its plain words.
- **`tests/voice-coverage.mjs`** (in `npm test`) runs it for all sixteen games and fails on any line without a recording, and checks that every game plays its lines through `SV.line` with no private clip table.
- **Every game uses `voices/index.json` with `"who|words"` keys.** Xaymaca now does too: its 97 clips are indexed that way, its dialogue calls `SV.line`, and `line-voices.js` and `tools/xaymaca/voice-coverage.mjs` are gone. Its lip tracks now cover 19 clips that had none.
- To voice a new line: record it, add it to the game's `voice-again.json` (or its cast), `fetch-lines.mjs`, `balance-dir.mjs`, `lipsync.mjs`, then `coverage.mjs` must show 0.

## Story captions and two-way lines recorded (30 November 2026)

The owner found lines shown with no voice: Cubbenah's "You chose the watch. I am glad." in Nanny Town ("this line wasnt read"), and Nanny Town's story captions ("these cinematics arent read either"). The check above missed both kinds:
- **A line written as a choice** (`text: s.job === 'watch' ? '...' : '...'`) was skipped by the line collectors, so neither branch was recorded.
- **Story captions shown by a game's `say()`** were not counted at all: `tools/audio/voice-lines.mjs` never read Nanny Town's `SAY` table, so none of its 45 captions had a clip; Melissa's five after-the-storm captions had none; and Bog Walk's `say()` never voiced a line with no speaker (its 15 told lines were silent by design).

Recorded the same day, through the Cartesia MCP, mono 64 kbps 44.1 kHz, then `balance-dir.mjs --write` (-19 LUFS) and, for the character lines, `lipsync.mjs`:
- Nanny Town: all 45 `SAY` captions in the Narrator voice (`06d22dff-...`, speed 0.93, calm; urgent lines such as "Now! Cross while the light is far." with anticipation), and both Cubbenah lines in his own voice (`2bd626f2-4c0c-44f0-940b-034afd5701eb`, speed 0.97: "You chose the watch. I am glad." happy, "Today you watch with me." calm).
- Melissa: the five after-the-storm captions ("Tuesday afternoon. The wind has gone." and the four after it), Narrator, sympathetic.
- Bog Walk: its 15 told lines, Narrator; its `say()` now reads a line with no speaker through `SV.line('', text)`.
Stems are `n-<sha1 of the words, 8>` for the Narrator and `c-<sha1 of "who|words", 8>` for a character, listed in each game's `voice-lines.json` and `voice-cast.json`. Words were checked against clip length (every clip 0.25 to 0.8 s a word); no offline speech model was available to transcribe them.

`tools/audio/coverage.mjs` now also finds both kinds, so `tests/voice-coverage.mjs` fails on them: both branches of a two-way line, and every story caption (`toldCaptions`: a game's `SAY` table, and words written into `say('...')` or Bog Walk's `say('', '...')`; a string followed by another string is Bog Walk's speaker; a game's own layout self-test, a `say()` on a line that also calls `check()`, is not play). All sixteen games report 0 without a recording. Info cards are read too (every `CARDS` entry in every game has a clip; Nanny Town's two old warning cards do not, and do not show, since warning cards are off).

## Quizzes read aloud (30 November 2026)

Every quiz in the ten games with the quiz panel is read by the Narrator (`06d22dff-...`, speed 0.95; questions curious, lines calm): 136 game lines (each question and each reply line, the first four questions of each quiz, as `runQuiz` asks them) and 16 shared clips ("Correct.", "Not that one.", and "You got N of M." with "Well done!" or "Well done for trying!" for quizzes of 1 to 4 questions), recorded once into `tools/audio/shared-quiz/` and copied into each game by `node tools/audio/quiz-lines.mjs --shared`. Spoken respellings: "DC-9s" is said "DC-nines", Takoo "Tah-koo". All levelled to -19 LUFS; lengths checked against the words. How the quiz plays them: `docs/ENGINE.md`, "The quiz reads itself aloud".

## The "Mom" voice (29 November 2026)

The owner added a new saved voice, "Mom" (an older lady, 70s to 80s, Cartesia `94c16693-c1c0-4321-a4bb-70a41729cd0d`), so the grandmothers do not all sound the same: "Old Jamaican lady" had six of them. Kendal's Gran (32 lines) and Eventide's Miss Iris (20 lines) now speak in it, story and repeat lines alike (`tools/audio/kendal-cast.mjs`, `tools/audio/eventide-cast.mjs`, then `tools/audio/recast-voice.mjs`). Still on "Old Jamaican lady": Morant Bay's Gran, Grandma Adina, Windrush's Pearl and Tivoli's Miss Pearl.

## The music bed in the other seven games (26 November 2026, owner rule 16)

Every film in Air Jamaica, The Mad Master, Morant Bay, Rose Hall, The Emperor's Arrival, Shark Papers and Windrush has an original score, 33 tracks in `games/<game>/site/scores/score-<film>.mp3`. They are synthesised by `python3 tools/audio/make-score.py <game>` (no samples, nothing licensed): slow chord pads, a low drone where the story is grave, and a few soft bells where it is gentle. Each game has its own key and mode; a film can change the mood.

| Game | Palette | Notes |
|---|---|---|
| Air Jamaica | G major, bells | The last landing is dorian and slower. |
| The Mad Master | E phrygian, low drone, no bells | Dread kept quiet and steady. |
| Morant Bay | D dorian, low pad, no bells | The riot, burning and courts are the darkest, with a slow tremolo; the dawn and today are lighter. |
| Rose Hall | E minor, thin bells | The legend is eerie; the record scenes (pages, aisle) are plainer. |
| The Emperor's Arrival | F major, warm, slow | |
| Shark Papers | C mixolydian | The verdict is dorian, without bells. |
| Windrush | F sharp major | The arrival is dorian. |

Level: peak about -13 dB, like Xaymaca's scores. The engine plays them at 0.40 and ducks to 0.17 under a voice. **These were made and measured but not yet listened to.** A listening pass on phone speakers and headphones decides whether any palette needs changing (a film can override `mood` in `make-score.py`).

**Xaymaca on the shared player (26 November 2026).** `games/xaymaca/src/narration.js` keeps its exports but calls `engine/filmvoice.js`, so the director, dialogue and ending are unchanged and there is one player for all eight voiced games. Tested in a browser: the score plays at 0.40, ducks to 0.17 under a voice and returns to 0.40 when it ends; a character line replaces a caption's voice (never two voices); `stop()` silences all. The clip files and `src/line-voices.js` are untouched.

## Eight games with no film captions (26 November 2026)

Bog Walk, Eventide, Kendal, Melissa, Nanny Town, Tivoli, Marcus Garvey and Port Royal have camera scenes and title cards, not timed films. The Narrator reads **text the game already shows**, so nothing new is invented and the history stays as vetted.

- **How it works:** `engine/narrator.js` loads `voices/index.json` (exact on-screen text to clip file) and `speak(text)` plays that clip on the shared voice channel. Each game calls it from its chapter title card (`chapterFade`, or `titleFade` in Port Royal, or `card` in Tivoli) and from its camera-scene captions (`say`, in Eventide, Kendal, Melissa, Nanny). Text with no clip is silent.
- **Making the lines:** `node tools/audio/voice-lines.mjs <game> --write` lists the text and the spoken version (`voice-lines.json`); record each with the Narrator; `node tools/audio/fetch-lines.mjs <game> <first> < ids` downloads them and writes the index. It repairs a link id with a swapped or dropped character.
- **Lines recorded (109):** Kendal 47, Eventide 16, Melissa 14, Garvey 10, Tivoli 8, Bog Walk 6, Nanny 6, Port Royal 2.
- **Music (owner rule 16):** `configureCinematicBed('story')` plays `scores/score-story.mp3` under every `showCinematicSkip` scene; `nextCinematicBed('event')` picks a graver bed for the Kendal crash, the Melissa storm and the Port Royal earthquake. Made by `tools/audio/make-score.py`, 120 seconds each. Tivoli and Garvey have no `showCinematicSkip` scenes, so they have no bed yet (Tivoli's May 2010 scenes need the owner's say first).
- **Gaps:** Port Royal has only its two title cards in the scan; its chapter cards go through `startCard` and the look-shots (`LS.play` lines) are not yet voiced. Nanny's `SAY` and `CARDS`, Bog Walk's story captions (`say(who, text)`), Garvey's scene text and Tivoli's chapter text are not yet voiced. Closers (the chapter-end cards) are not voiced: the next chapter's title card does that job. A line read with a name label ("Lloyd: We are going so fast!") is read by the Narrator, not by Lloyd.
- **Delivery:** these clips use Cartesia's default delivery. They have NOT been directed per line (emotion and pace). See "Delivery" below.

## Delivery (tone and pace), open as of 26 November 2026

All 317 narrator clips (208 film captions, 109 text lines) and the earlier Xaymaca clips were recorded with default delivery. Words are checked by transcription; **how a line sounds has not been checked, by anyone**. Cartesia's `text_to_speech` takes `emotion` and `speed` per line. A plan: give each line a `delivery` (for example calm, sad, excited, tense; speed 0.85 to 1.1), keep it in the voice script next to the text, record again, and have the owner listen to the scene with the music under it. Samples (flat against directed) were sent to the owner on 26 November 2026.

## Level balance (owner, 27 November 2026)

Voices recorded on a PC microphone (the saved "woman (middle aged)", "young child" and "Small girl child") came out 10 to 14 dB quieter than the library voices. After recording and checking a game's clips, measure and balance them: `node tools/audio/balance.mjs <game> voice-cast.json [--only voiceName,...] [--write]` (target -19 LUFS, -2 dB true peak, a high-pass, light hiss reduction and gentle compression). Nanny Town's Mama, Beneba, Phibba, Quamin and Cubbenah were balanced this way (all clips now -19.3 to -19.6 LUFS, Mimba already was). **Do this for every new set of character clips, and for Port Royal's and Eventide's if a voice sounds low.** Beds sink to 0.4 while anyone speaks (`AU.voiceOn`, set by `engine/filmvoice.js`, read by `bedLevels` in `engine/audio.js`), so the background no longer rides over a voice.

**The standard (owner, 27 November 2026: "this must be a standard"):** every spoken clip in every game sits at **-19 LUFS** with a -2 dB true-peak ceiling, narrator and characters alike. `node tools/audio/balance-dir.mjs [game ...] --write` brings every mp3 in `games/<game>/site/voices` to it (a clip within 0.8 dB is left alone; a very quiet PC-microphone clip also gets the clean-up chain). Run it after recording any clips, then run it again without `--write`: it must report 0 to change. Measured before the first run: narrator clips sat near -24 LUFS in every game, Nanny Town's characters between -19 and -34, Port Royal's from -35 to -12.

## A pause between every clip (owner, 27 November 2026)

"The spoken words at the beginning do not put a pause between the sentences.. they even overlap. The pause needs to be between each full said clip."

- **Overlap at the start (fixed):** in Xaymaca, Rose Hall, The Shark Papers and Air Jamaica, Start ran the first step at once; that step is a film with no warning card, so the opening scene began behind the first chapter card, and the card's narration and the film's narration spoke together. `go(FIRST, { hold: true })` now waits for the card's Begin.
- **A pause after every clip (fixed, every game):** `engine/filmvoice.js` counts the voice channel as busy for `PAUSE` (0.6 s) after a clip ends by itself. A film's next caption waits (`FV.hold`), and anything that waits for a quiet voice (`FV.active()`, the narrator's `done()` and `after()`, look shots' `voiceBusy`) waits through it. A line due long after the last clip ended is not delayed.
- **The title intros (to re-cut in the audio pipeline):** each game's `<game>-intro.mp3` is one file, and most leave almost no gap between sentences. The longest gaps found at the sentence breaks (seconds, ffmpeg silencedetect at -38 dB): Air Jamaica 0.12, 0.09; Bog Walk 0.46, 0.25; Eventide 0.30, 0.38; Garvey 0.12, 0.08; Hutchinson 0.10, 0.13; Kendal 0.21, 0.19; Melissa 0.11 (one break not found); Morant Bay 0.25, 0.15; Nanny 0.10, 0.06, 0.13; Port Royal 0.09 (breaks not found); Rose Hall 0.11, 0.12; Selassie 0.13, 0.19; The Shark Papers (no breaks found); Tivoli 0.07, 0.26; Windrush 0.19, 0.16; Xaymaca 0.16, 0.09, 0.37. Rebuild each from one clip per sentence (the title, then each sentence of the page's intro paragraph) joined with 0.6 s of silence; they were not spliced here, since cutting a finished file without the sentence clips risks cutting inside a word.
- **Look scenes read over their own voice (fixed 28 November 2026, every game):** in `engine/lookshot.js` the line clock was held exactly on the next line's start, so `floor()` started the next line while the last was still speaking; it is now held just short of it. Each look line now speaks in full, then the 0.6 s channel pause and a 0.5 s breath (`BREATH`), about 1.1 s of quiet, then the next line. Measured in Xaymaca's lookout with `window.__FV.active()` (dev). The title intros were found to be fine and are the original recordings; the earlier pause edits to them were undone.
- **28 November 2026:** the title intros were checked with a speech-to-text pass (Whisper word times) and are the original recordings: the owner confirmed they were fine. Xaymaca's two calabash lines were recorded in the Narrator voice and balanced to -19 LUFS. A speech-to-text pass is available for checks: `python3 -m venv` with `faster-whisper` (base.en), audio decoded with ffmpeg to 16 kHz mono first.

## Word times (10 December 2026)

Every Narrator clip (a card, a look line, a caption: keys with no "who|") has its words timed in `games/<game>/site/voices/words.json`, so a read card writes each word as it is spoken (`engine/readcard.js`, `docs/ENGINE.md`). Make or refresh them after any new or changed clips:

```bash
VOSK_PYTHON=<python with vosk> VOSK_MODEL=<vosk-model-small-en-us-0.15 folder> node tools/audio/word-times.mjs <game>     # or --every; --all remakes every entry; --check lists clips with none
```

The set-up is the same as the lip tracks (below). The key is turned into what is really said (`speakText`: numbers as words, "Mr" as "Mister", hard names respelled), Vosk finds when each spoken word is said, and each on-screen word takes the time of the words it became ("1694" is four spoken words, one on-screen word). A name Vosk does not know (Kwasi) is placed where speech resumes after the pause (the clip's own loudness). Made for all 26 voiced games on 10 December 2026. Without Vosk the words are spread along the clip by letters, which is not exact.

**Clips are decoded ahead (10 December 2026).** `narrator.preload()` ran when the game was built, before the first tap made the audio context, so it did nothing and no clip was ever ready: the first line any character spoke was fetched and decoded after it was on screen, and came late or was cut off by the next tap (owner: "we dont hear the lines of the first character", "the first line of a character, no audio, in more than one game"). It now waits for the context and fetches the clips three at a time at low priority (`engine/narrator.js`, `preloadLine` in `engine/filmvoice.js`).

## Lip tracks (29 November 2026)

Every recorded character line has a lip track in `voices/lips.json`: the mouth shape for each moment of the clip, which `engine/face.js` plays at the clip's own clock (`docs/TALKING_FACES.md`). Narrator clips have none. Make or refresh them after recording new lines:

```bash
VOSK_PYTHON=<python with vosk> VOSK_MODEL=<vosk-model-small-en-us-0.15 folder> node tools/audio/lipsync.mjs <game>   # or --every; --all remakes every track
node tools/audio/lipsync.mjs <game> --check                                                                          # a recorded line with no track fails
```

How a track is made: the line's words give its sounds in order (`tools/audio/sounds.mjs`, from the spelling), Vosk says when each word is said (`tools/audio/vosk_words.py`), and inside each word the sounds are placed by the clip's loudness and hiss (`tools/audio/liptrack.mjs`). Vosk is free and runs offline: `python3 -m venv v && v/bin/pip install vosk`, and the 40 MB model from alphacephei.com/vosk/models. Without it the tracks are made from the clip alone, which was checked against Vosk on 93 clips: median 40 ms out per word edge, but a quarter more than 100 ms out, so use Vosk. Cartesia's speech-to-text was tried first for word times and refused the request from this environment.

**Title intros re-recorded in the Narrator voice (29 November 2026, all 16 games).** The owner: the start-menu audio predated the narration standard, so "lets re-record all of them in our narration voice so the level, tone (with emotion, feeling)" match. Each `<game>-intro.mp3` is now the Narrator (Cartesia `06d22dff-4250-4f54-be10-a82700f8d924`, speed 0.95) reading the title, then each sentence of the title screen's intro paragraph, with a 600 ms break between sentences, at -19 LUFS (-2 dB true peak; two-pass loudnorm, mono, 64 kbps, 44.1 kHz). The spoken script comes from `speak()` in `tools/audio/voice-script.mjs` (years as words, Saint Ann). The feeling per game: Air Jamaica enthusiastic; Bog Walk anticipation; Eventide sympathetic; Garvey determined; The Mad Master mysterious; Kendal sympathetic; Melissa anticipation; Morant Bay determined; Nanny Town mysterious; Port Royal curious; Rose Hall mysterious; The Emperor's Arrival excited; The Shark Papers curious; Tivoli sympathetic; Windrush affectionate; Xaymaca curious. Pronunciations chosen by the owner by ear: **Palisadoes is "Pal-ih-SAY-dohz"** (now the standard in `voice-script.mjs`), and **"Xaymaca" is written as it is** (respellings came out wrong). This replaces the note above that the intros were left as the original recordings.

**The Pirates of Negril title intro (3 December 2026).** `games/pirates-negril/site/pirates-negril-intro.mp3` did not exist (the page asked for it and got a 404, and play went on without it). Made at the owner's request in the same way as the other fifteen: the Narrator (Cartesia `06d22dff-4250-4f54-be10-a82700f8d924`, speed 0.95, feeling curious) reading the title and then the three sentences of the title screen's intro paragraph (`speak()` gives "It's seventeen twenty."), 600 ms between them, two-pass loudnorm to -19 LUFS (measured -19.4 LUFS, -2.1 dB true peak), mono, 64 kbps, 44.1 kHz, 14.2 s. Not yet listened to by a person.

**The Mr Brown title intro (5 December 2026).** The owner: "mr brown doesnt seem to have any menu screen audio". The title page had the speaker button but no `<audio>` element, no `intro-audio.js` and no recording, so nothing played. `games/mr-brown/site/mr-brown-intro.mp3` is made as the other seventeen are: the Narrator (Cartesia `06d22dff-4250-4f54-be10-a82700f8d924`, speed 0.95, feeling mysterious, as the other folklore and dread stories) reading the title and then the two sentences of the intro paragraph and the age line (`speak()` gives "Mister Brown, nineteen seventy", "It's October nineteen seventy.", "...someone called Mister Brown.", "...for ages thirteen and up."), 600 ms between them, two-pass loudnorm to -19 LUFS (measured -19.45 LUFS, -2.2 dB true peak), mono, 64 kbps, 44.1 kHz, 18.4 s. The page now has `<audio id="intro-audio" src="mr-brown-intro.mp3">` and the script. Checked in a browser: it loads, plays when the title shows, and the speaker button toggles it. Not yet listened to by a person. **`tests/controls.mjs` now fails for any story game whose title page has no `<audio id="intro-audio">`, no `intro-audio.js`, or a recording that is not in `site/`** (the sound lab is left out); two games had gone live without one (Pirates of Negril until 3 December, Mr Brown until now).

**Melissa storm captions and four chapter introductions voiced (1 December 2026).** The 26 clips for Melissa's 27 storm caption cues (Charlie 1951, the Kingston cutaway, Gilbert 1988, Melissa 2025; the shared roof-sheets line is one clip, and two cues are empty silent beats) and the four chapter introductions in `docs/audio/VOICEOVER_HANDOFF.txt` were recorded in the Narrator (Cartesia `06d22dff-4250-4f54-be10-a82700f8d924`, speed 0.95, mono 64 kbps 44.1 kHz, then `balance-dir.mjs` to -19 LUFS). Each file is named from the sha1 of its on-screen text, which matches the handoff names. Feeling per line: storm captions "anticipation", with "sympathetic" for the calm lines that follow a storm moment (hums, hymn, "We are together"); Kendal sympathetic, The Mad Master mysterious, Morant Bay determined, Windrush affectionate. The four chapter texts were changed to match the recordings: Kendal's "The slow road" says "How people travelled before the trains." (Mass Ezra still tells it in the scene); The Mad Master's "Under the towers" drops its last sentence (Sampson says the same hint in the chapter); Morant Bay's "Martial law" says "Gran is waiting behind the house."; Windrush's "The other shore" says "You have come ashore with your family. A porter can tell you where to go next." The old clips for the replaced texts are still in each `voices/` folder, unused.

**Mr Brown, 1970 voiced (3 December 2026).** 106 clips: 69 character lines (nine people, each a different saved voice) and 37 Narrator lines (looks, read cards, the sort), from `tools/audio/mr-brown-cast.mjs`; shared quiz and end lines copied in. All at -19 LUFS, 69 lip tracks made with Vosk, and five original scores (`story`, `ripple`, `chase`, `tale`, `dusk`) from `make-score.py`, played under its story looks with the new `bed` option of `engine/lookshot.js`. Seven more Narrator lines on 3 December 2026 for Chapter 2's washing-line look and the Ripple film (113 lines, 130 clips with the shared ones). Cast and palette: `docs/games/mr-brown.md`. Not yet listened to by the owner.

**The Sir Donald Sangster: 48 Days title intro (8 December 2026).** `games/sangster/site/sangster-intro.mp3`, made the same way as the others: the Narrator (Cartesia `06d22dff-4250-4f54-be10-a82700f8d924`, speed 0.95, feeling sympathetic) reading the title and the three sentences of the title screen's intro, 600 ms between them, two-pass loudnorm (measured -19.7 LUFS, -2.1 dB true peak), mono, 64 kbps, 44.1 kHz, 17.0 s. On 9 December 2026 the game was renamed, so the spoken title was made again in the same voice and settings ("Sir Donald Sangster: 48 Days") and joined to the three sentences already made, then loudnorm again (-19.6 LUFS, -2.1 dB true peak), 16.9 s. Not yet listened to by a person. The game's film captions, cards and close-up lines are narrated too, and its films have scores: see docs/games/sangster.md, "Clothes and checks".

**Mr Sangster's recreated voice (8 December 2026).** The owner cloned a voice from Sangster's own 1967 victory interview ("Donald sangster", Cartesia `4a23c7ec-8751-47a3-9e99-e41e3e42f7d2`; the recording and its transcript are in `docs/games/sangster.md`, "His own voice"). His ten lines in chapter 1 (eight story lines and two repeat lines) are recorded in it, speed 0.95, feeling calm, by `node tools/audio/sangster-cast.mjs --write` (which lists them in `games/sangster/voice-cast.json`) and balanced to -19 LUFS. A speech-to-text check heard every line's words; on "Now comes the debate" it also heard an extra "And" at the start, so that clip wants a listen. His journal page says the voice is recreated. Mr Dixon speaks in "Man generic" (`d4cd9717-9a69-4127-87ba-3b8377b24ada`, speed 0.98) and Miss Gayle in "Shauna (middle aged woman)" (`ed788daa-b057-48f5-9b02-b2bd28179002`), the owner's choices on 8 December 2026: 14 and 5 lines, feeling content. A machine transcript heard every line, though its small model mis-hears a few names ("Gordon", "mace", "figures"), so those want a listen. The end screen's shared closing line is copied in by `tools/audio/shared-voice.mjs`. The chapter cards, film captions and look lines are not yet narrated.

**Mr Brown's title without the year (9 December 2026).** The owner took "1970" out of the game's title ("Mr Brown", as on the menu card). `games/mr-brown/site/mr-brown-intro.mp3` had the Narrator say "Mr Brown, nineteen seventy." first: those 1.3 s (1.10 to 2.40 s) were cut out with short fades, so it now opens "Mr Brown." and goes on "It's October, nineteen seventy." as before (13.4 s, -20.2 LUFS, -2.7 dB true peak). A speech-to-text check hears "Mr Brown. It's October 1970."

**The Kemp's Hill, 1694 title intro (9 December 2026).** `games/kemps-hill/site/kemps-hill-intro.mp3`, made the same way as the others when the game went on the menu: the Narrator (Cartesia `06d22dff-4250-4f54-be10-a82700f8d924`, speed 0.95, feeling serious) reading "Kemp's Hill, sixteen ninety-four." and the four sentences of the title screen's intro as five clips, 600 ms between them, two-pass loudnorm (measured -19.6 LUFS, -2.0 dB true peak), mono, 64 kbps, 44.1 kHz, 21.5 s. Not yet listened to by a person. The game's character lines are not voiced yet (the owner asked to wait, 9 December 2026), so the game was without `site/voices/index.json` until the narration was recorded.

**Kemp's Hill, 1694 narration (9 December 2026).** All 84 Narrator clips are recorded in the Narrator voice (`06d22dff-4250-4f54-be10-a82700f8d924`, never the "Buju" voice) with the speed and emotion in `games/kemps-hill/record-todo.json` (cards, looks and quiz lines neutral 0.95; film captions neutral 0.9 to 0.93, sad 0.88 to 0.9 for the hunger, the burning and the count, content 0.95 for the lookout today): 39 card, look and quiz lines (`n-<hash>.mp3`, indexed by their display text in `voices/index.json`) and 45 film captions (`narrator-<film>-<second>.mp3`), plus the shared end-screen line. Every clip is mono 64 kbps and balanced to -19 LUFS (`node tools/audio/balance-dir.mjs kemps-hill`: 0 to change). Two captions run past their window (wall-26 by 0.8 s, count-11 by 1.7 s); the film waits for the clip. Not yet listened to by a person.

**Gold in Helsinki, 1952 character voices (9 December 2026).** All 28 talk lines and 11 talk-again lines are recorded through Cartesia with the owner's picks, made by `tools/audio/helsinki-1952-cast.mjs` (`games/helsinki-1952/voice-cast.json`): Mr Bennett Jr cat, Lloyd Aiden, Mr Hollis Rupert (a British library voice), Mr Pryce Jimmy Cliff, Arthur Wint Bob Marley, Leslie Laing Don topping, Herb McKenley and George Rhoden generic male voices, Aarne Corey (young adult, as the library has no child or Finnish voice), Jada Amira, Mr Clarke Sizzla. Transcription check: all story clips match; one ("Mr Wint needs his towel") was re-recorded after "Mr Wind". Balanced to -19 LUFS, lip tracks made, `coverage.mjs` 0 without a clip. Not listened to by a person yet.

**Kemp's Hill, 1694 character voices (9 December 2026).** All 56 character lines (41 talk lines and 15 talk-again lines) are recorded through Cartesia with the voices in `tools/audio/kemps-hill-cast.mjs`, which the owner accepted: Jack (Winston Stona), Ama (Shauna), Mother Yaa (Ms Lou), Mr Hubbard (Captain Reid Martin), the watchman (Man generic, never the "Buju" voice), Colonel Sutton (Gary), Major Lloyd (Roy) and the French sailor (Vincent, a French-accented library voice the owner accepted on 9 December 2026). The French sailor's lines are labelled "The sailor" in chapter 4 and "The French sailor" elsewhere; the cast names both, or his chapter 4 talk would be silent. Each clip is `c-<hash>.mp3`, indexed as `<who>|<words>` in `voices/index.json`, mono 64 kbps at -19 LUFS (`balance-dir.mjs`: 0 to change), with a lip track in `voices/lips.json` (`node tools/audio/lipsync.mjs kemps-hill --check`: 56 of 56). Four clips were checked word for word with speech to text. Not yet listened to by a person. The `charactersNotVoicedYet` key is gone from `tools/checks/kemps-hill.json`, so the coverage check now needs every line.

## Sound effects (9 December 2026)

Small recorded effects, shared by every game: `shared/sfx/sfx.mp3` (one mono mp3 sprite, about 1.2 MB at 32 kbps) and `sfx.json` (where each clip sits). All sources are CC0 or public domain, from OpenGameArt and archive.org (the CC0 "Gold Tape" sound effects of the USC Cinema and Sunset Editorial collection, `GOLD_TAPE_*` items), and are credited in `shared/sfx/CREDITS.md`. The spec is `tools/audio/sfx-kit.json`; `node tools/audio/make-sfx.mjs` downloads the packs, cuts and joins them (`PY7ZR_PYTHON` for `.7z` packs; `af` in a clip adds an ffmpeg filter such as a lowpass). `tools/build.mjs` copies the two files into each game's `site/sfx/`.

- `engine/sfx.js` plays them: `sfx(name, { vol, pan, at, range, far, rate, delay })` returns true when a clip played and false when the kit is missing, so every caller keeps its code-made sound as a fallback. Also `sfxLoop`, `musketShot`, `musketVolley`, `cannonShot`, `fillSound` and `sfxCue(what)` for film cues.
- Already wired in the engine, so all games get them: footsteps (player and `engine/crowd-steps.js` for people), pick-up and put-down, doors, hammer, clink, page, dogs, the helicopter rotor, collapse, look sounds, `shipCreak`, oar strokes in `rowStroke`, and a water vessel lifted or set down in the carry code.
- A film director calls `sfxCue(what)` before its own cue chain. A new film director must do the same (the template has no director yet; copy one from an existing game). `tests/sfx.mjs` fails a director that does not.
- Recorded layers for every game with no game code (rule 10): `setG` on the crowd, wind or sea bed also plays a recorded loop under it (`bedLayer`); `jetEngines` and `propEngines` crossfade recorded engine loops by level; `bedLoop(key, name, gain)` runs a recorded loop as a bed of a game's own (Melissa's weather, the Wax and Bass plant); `sfxBurst(name, seconds)` plays a loop for a few seconds. Film cues added: needle, crackle, machine, thunder, debris. `bugle` plays the opening of the Last Post (a public domain US Marine Corps recording from Wikimedia Commons, 10 December 2026); the kit builder takes a single file from a `url` for such a source. Nobody has listened to these yet (docs/TODO.md).
- Keep the kit small (the test limit is 1900 KB). New clips must be CC0 and go in `sfx-kit.json` with author and page.
- Rule 17 still holds: these are effects, never speech, and they are ducked while anyone speaks where it matters (crowd steps).
- Pick up and put down for every game without game code: `engine/action-sound.js` reads the action button's label (see `docs/reviews/sfx-audit-20261209.md`). A new game gets it by calling `audioInit()` and naming its actions with a plain verb ("Take the pail", "Set the pail down").

### Starting a new game: the sound check (owner, 9 December 2026)

**Every new game checks the shared effects kit first and uses it by default** (CLAUDE.md rule 24). Nobody writes a game's own footsteps, doors, crowd, fire,
water, animals, aircraft or weather when the kit already has them, and nobody leaves a moment silent without saying so.

1. **Find what fits.** `node tools/audio/sfx-list.mjs` lists every sound in the kit; `node tools/audio/sfx-list.mjs fire wind` searches it;
   `node tools/audio/sfx-list.mjs --cues` lists the film cue words (`sounds: [[12, "fire"], [20, "crowd"]]` in a film). The engine already plays footsteps by ground, pick-up
   and put-down, doors, water vessels, the crowd, wind and sea beds, dogs, hoofs and weather beds with no game code (see the table at the top of this section);
   do not copy those into the game.
2. **Write the game's sound sheet** from `docs/games/_sounds-template.md` to `docs/games/<game>/sounds.md`, before building the scenes: each place, film, look
   scene and action, what should be heard, and the kit name or cue word that plays it.
3. **Say what is missing.** A sound the kit cannot make is marked **MISSING** in the sheet and copied to `docs/TODO.md` ("Sound still to do") with what to search for
   (free to use, CC0 or public domain, small). A close recording of something else is listed as a **stand-in**. Never skip a moment silently, and never
   present a stand-in as the real thing.
4. **Fill gaps in the kit, not in the game.** When a free clip is found, add it to `tools/audio/sfx-kit.json` (author, page, licence), rebuild with
   `node tools/audio/make-sfx.mjs`, add a cue word in `sfxCue()` if films should use it, and every game can use it. Keep the kit under the size limit in `tests/sfx.mjs`.
5. **Look in the same places as before, and in the whole collection.** OpenGameArt (CC0 filter) and the USC Cinema and Sunset Editorial sound libraries on archive.org have given most of the kit. All of these items are CC0: `GOLD_TAPE_<n>_...`, **`Red_Library_*`** (trains, bells and horns, birds, farm animals, ambiences, communications, wagons, vehicles), **`SSE_Library_*`** (vehicles, trains, communications, animals, ambience) and **`Designers-Choice-Collection-*`** (instruments such as bongos and a djembe, birds, animals, horns). List an item's files at `https://archive.org/metadata/<item>`; its licence is `licenseurl` there; `https://archive.org/advancedsearch.php?q=identifier:Red_Library_*` lists the items. Radio Aporee field recordings (`aporee_*`) are often public domain or CC0 too, but check each one. **Not found in any CC0 source so far:** a real abeng, a conch, Nyabinghi drumming, a Jamaican owl, Jamaican birdsong, a 1950s Jamaican city bus and any period Jamaican music.
   Downloaded files are untrusted: keep them in their own folder.
6. **Say it in the PR.** The first PR of a new game lists its MISSING and stand-in sounds, and whether anyone has listened on a phone and a desktop.


## Balance: voices, music, beds and effects (10 December 2026)

Owner: "ensure the speakers, background and sound effects are balanced correctly ... and music". `node tools/audio/balance-audit.mjs` measures every kind on one scale and flags what is out of line (needs ffmpeg; about 2 minutes):
- **Voice:** every clip at -19 LUFS, about -23 dB RMS and peaking near -2 dB, played at gain 1.
- **Music:** a film score at 0.40 sits about 10 dB under the voice, and ducks to 0.17 (about 18 dB under) while anyone speaks. The audit flags a score more than 3 dB louder or 6 dB quieter than the mean. Ten scores were 3 to 5 dB loud (Golden Table, Kemps Hill, Sangster, Star Ariel) and were brought down to the mean on 10 December 2026. Garvey's `score-record` is a gramophone crackle and is meant to be sparse.
- **Effects:** every kit clip peaks -1 dB when built, and its kit `vol` times 0.4 sets how loud it is. As measured, a one-shot at play volume 1 peaks between 8 and 18 dB under a voice peak, so none covers speech; a game passes `vol` below 1 for a soft one.
- **Beds:** a loop at gain 1 is about the voice level, so a bed must be set well below 1 (the place tables sit at 0.03 to 0.5). The check for a place is `?test=beds` (`bedReport`). Everything is heard through one master, and speech ducks beds (`BED_RANGE.duck`).
- **Not heard:** nobody has listened to any of this. The audit is by measurement only.
- A measuring note: ffmpeg's mp3 seek lands about 0.1 s late, so a short clip must be measured with a window that starts early (the audit does).
