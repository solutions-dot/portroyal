# <Game name>: sound sheet

Copy this file to `docs/games/<game>/sounds.md` when the game is started (owner rule 24, `docs/AUDIO.md`, "Starting a new game: the sound check").
Fill it in **before** building scenes, and keep it up to date. Its job is one thing: use the shared effects kit by default, and say plainly what the
kit cannot do yet, so the missing sounds are known and not silently left out.

How to fill it in:

1. Run `node tools/audio/sfx-list.mjs` (every sound in the kit), `node tools/audio/sfx-list.mjs <word> ...` (search) and
   `node tools/audio/sfx-list.mjs --cues` (the film cue words for a film's `sounds` list).
2. Go through every place, film, look scene and action in the game's script. For each sound you would expect to hear, find the kit sound that fits.
3. The "Source" column must be one of: **kit** (a sound already in `shared/sfx/`, named), **engine** (a shared engine feature that plays it with no game
   code, such as footsteps, pick-up, doors, the crowd, wind and sea beds), **code-made** (`engine/audio.js`, a stand-in until a clip is found) or **MISSING**.
4. Every MISSING line is also added to `docs/TODO.md` under "Sound still to do", with the words to search for. Do not leave a moment silent without a line here.
5. The sound must suit the moment and the period: a stand-in recording of a different aircraft, animal or gun is allowed but is written in the
   "Stand-ins" list, as rule 3 asks for looks.

## Sounds the game needs

| Where (place, film or action) | What you should hear | Source | Kit name or cue word | Note |
|---|---|---|---|---|
| (example) Chapter 1 yard | hens and a dog | kit | `dog`, `hen` | |
| (example) Chapter 3 film, the fire | a roof burning | kit | cue `fire` | |
| (example) Chapter 4 harbour | a ship's bell | MISSING | none | search: ship bell, CC0, 1 s |

## Missing sounds (copied to docs/TODO.md)

- (none yet)

## Stand-ins (the kit has something close, but not the real thing)

- (none yet)

## Checked

- [ ] `node tools/audio/sfx-list.mjs` was read before this sheet was written, on (date).
- [ ] Every film's `sounds` list uses the cue words above (the director calls `sfxCue(what)` first, as in `games/air-jamaica/src/director.js`).
- [ ] Every new clip added to the kit is CC0 or public domain, has its author and page in `tools/audio/sfx-kit.json`, and the kit was rebuilt (`tools/audio/make-sfx.mjs`) and is still under the size limit in `tests/sfx.mjs`.
- [ ] Nobody has heard it yet, or: listened to on a phone and a desktop on (date).
