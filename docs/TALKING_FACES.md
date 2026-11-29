# Talking faces: mouths, expressions and eyes

**The owner's bar (29 November 2026): "Ensure, absolutely that the mouth looks realistic and the facial expressions match so it doesn't look fake." And: "The expressiveness of the eyes to go with the emotion is important too."** This is one half of the cast work; gestures, listener reactions, idles and actions are the other half, in `docs/CAST_MOTION.md`. Both run from one line timeline: the voice channel (`engine/filmvoice.js`) says which clip is speaking and how far in, and the dialogue model (`createDialogueCast`, `engine/gesture.js`) says who speaks, who listens and the line's mood.

## 1. What a player sees (every game, 29 November 2026)

- **Lips that follow the recording.** While a character's recorded line plays, their mouth takes the shape of each sound in turn: shut and pressed on m, b and p, the lower lip to the teeth on f and v, round on oo and w, wide on ee, open on ah. The mouth is a twentieth of a second ahead of the sound, as a real mouth is. Only a real recording moves a mouth: no clip, sound off or blocked audio leave it shut, and the player's own text-only replies never move one.
- **A face that follows the mood.** Brows, lids, cheeks and the corners of the mouth take the line's mood (the same mood the gesture uses): a smile that reaches the eyes when happy, brows up for a question, drawn down when angry, lifted at the inner ends when sad, eyes wide when afraid. It eases in as the line starts and lets go after it. The person listening gets a quieter look that answers it. No bright smile in a sad scene, whatever the line.
- **Eyes that live.** Every face in a talk blinks now and then (more often when afraid, slower and heavier when sad) and glances so nobody stares: down and away at the start of a sad line, quick when afraid, steady when calm. Looking down brings the top lid down.
- **Teeth, tongue and a dark mouth.** Two rows of separate teeth with gums, a tongue that goes down with the jaw, and the mouth's own lining darkened. The teeth are drawn only while the mouth is open.
- **Eyelashes**: a fine line on each lid that blinks with it.
- **Hair with definition** (owner, 29 November 2026): fine curls, strands and locks drawn by the shader as small bumps that catch the light and a little unevenness of colour (`addHair` in `engine/look.js`, as the cloth has its weave). For this the hair is kept as its own piece when a body's parts are joined (`engine/joinbody.js`). On computers and tablets in every game: since 29 November 2026 the eight newer games (Xaymaca, Morant Bay, Air Jamaica, The Mad Master, Rose Hall, The Emperor's Arrival, The Shark Papers, Windrush) draw a story person from the full body there, as the older eight do, so one engine change reaches all sixteen (owner: "the 8 newer games need to fall in line so one change makes all across the board"). Phones keep plain hair and the lighter joined copies. `?nohair` to compare.
- **Lips with their own colour and shape** (owner, 29 November 2026, with a photograph for the curve): each lip takes its own skin's colour, warmer and a little darker, the upper lip a shade darker than the lower, fading in at the edge; a faint darker line along the top of the upper lip; the top edge drawn into two low peaks with a gentle dip between them (the bow); and a soft groove from the nose down to the lip (the philtrum). A fraction of a millimetre in the skin and a little in the colour: "not dramatic". `shapeLip`, `LIP_TINT` and `LIP_LOWER` in `tools/people/facelib.mjs`. These are the one place the face tool changes a body's rest face, at the owner's request.
- **Nanny never speaks**, so her mouth never moves; her eyes and brows still live. Haile Selassie I, Mortimo Planno, Bogle and Gordon say only their sourced words, and Marcus Garvey's voice is only his real words, so their mouths move only on those clips.

## 2. The parts

| Part | File | What it does |
|---|---|---|
| The standard face | `tools/people/face-shapes.json` | 14 shapes by name (JawOpen, Press, Round, Wide, Part, LipUp, Smile, Frown, BrowUp, BrowSad, BrowDown, Blink, EyesWide, Squint), each made of MakeHuman's expression units by weight. Change a weight here and run the face tool again; nothing else needs to know. |
| The face field | `tools/people/facefield.py` (run by `tools/garvey/era.py`) | Where the bare head's points are and how each moves for each expression unit, written beside the body as `<name>.face.json`. `FACE_ONLY=1` stops the builder there: a field in two seconds. |
| The face tool | `tools/people/face.mjs`, `tools/people/facelib.mjs` | Puts the standard face on a packed body **without rebuilding it**: the face's own skin becomes a piece of its own (`Face`) with the shapes; nothing else on the body is touched and no point moves at rest. Adds the teeth, tongue, lashes and two eye shapes (LookX, LookY). A moustache or beard rides the skin under it. Works on full bodies and on the joined focus, crowd and phone copies. |
| New bodies | `tools/people/pack.mjs` | A story person built with a face field beside it is packed with its face. `--noface` packs without. |
| Which people | `tools/people/recipes.mjs` (`storyPerson`) | Everyone who can be talked with. Background bodies (a recipe with `"crowd": true`, and the `_b`/`_c`/`_d` face variants) keep no face. |
| The engine | `engine/face.js` | Moves every face, for every game. `createDialogueCast` makes one and drives it for every line, so a game adds nothing of its own. |
| The timeline | `engine/filmvoice.js` `playing()` | The clip speaking now and how far in, by the audio clock. |
| Lip tracks | `tools/audio/lipsync.mjs`, `liptrack.mjs`, `sounds.mjs`, `vosk_words.py` | One track per recorded character line, in `games/<game>/site/voices/lips.json`. See `docs/AUDIO.md`, "Lip tracks". |
| Review | `tools/review/face-sheet.mjs` | Faces close up, one cell per set of shapes (`cells='rest|JawOpen:0.5|Smile+Squint:0.4'`). |

## 3. Rules the face tool keeps

- **The rest face is the body's own**, apart from the lips' curve and groove (section 1). No other point moves when every shape is at 0; the tool refuses a body that does not fit its own field (another recipe's body).
- **The teeth stay behind the lips in every face** (owner, 29 November 2026: "it makes the upper teeth look like it's coming out of their mouth"). `fitTeeth` in `tools/people/facelib.mjs` moves the skin and the teeth by each of a set of poses (open, half open, wide, smile, smile with parted lips, lip up, frown, round, press) and checks every tooth point against the lips and cheeks from the middle of the mouth; a row that comes through anywhere is drawn in and tried again. The face tool reports how far each row was drawn in, and any point still in front of the lips.
- **Pieces with shape keys are never joined** (`engine/joinbody.js`), and the joiner does not watch them: the teeth shown and hidden on every syllable used to rebuild the body until the joiner gave up and left the body hidden, so only the face was drawn (the floating heads seen in Xaymaca and Morant Bay, 29 November 2026; `tests/joinbody-face.mjs`).

## 4. Making and changing faces

```bash
# a body already in a game (fields are made on the way, a few seconds each; PYTHON and MAKEHUMAN as for any build)
node tools/people/face.mjs --game xaymaca --all                    # every story person of the game, every copy
node tools/people/face.mjs --game port-royal heath --out build/x   # one body, written elsewhere to look at first
node tools/review/face-sheet.mjs port-royal build/x/heath cells='rest|JawOpen:0.6|Smile+Part:0.6|Blink' views=face,face34,faceside
```

A body that already has a face is left alone: to change a face, start from the body without one (pack it again, or take it from git before its face was added) and run the tool. A changed shape list means every body again.

## 5. Checks

- `tests/face.mjs`: the engine (lips from a track, shut with no clip, the look of each mood on speaker and listener, blinking and glances, every face back at rest after the talk, Nanny's mouth never moving, the teeth only drawn while the mouth is open).
- `tests/lipsync.mjs`: words to mouth shapes, the shapes laid along a clip, every game's recorded character lines having a track.
- `tests/joinbody-face.mjs`: a talking body never vanishes.
- `tests/people-lod.mjs`: the head keeps its detail (its pieces counted together, the Face piece included).

## 6. Still to do

- **The `?test=mouth` audit in every game's dev build**: a voiced line whose speaker has no face, a mouth open when nobody speaks, a mouth out of step with its voice, a body drawn without its pieces.
- **Look at every speaking person close up in their own game, on a phone, with sound** (rule 15). Seen so far: Heath, Abba, Kofi, Galdy, Benning (Port Royal), Gran and Planno (Xaymaca and The Emperor's Arrival, sheets), Cousin, Grandmother and the interpreter (Xaymaca, in play on a phone view).
- **Eye contact**: the eyes glance, but do not yet find the person they talk to when the heads turn.
- **Phone copies** have a coarse face (their faces keep about 700 to 900 points): blinks and brows read rougher than on desktop.
- **Download size**: a body with its face is about a quarter larger (a full body about 110 KB more, a crowd copy about 70 KB). Measure the phone load budget (`BUDGET` in `engine/checks.js`).
