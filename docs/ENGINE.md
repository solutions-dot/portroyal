# Engine (shared code)

The engine is plain ES modules in `engine/`, bundled into each game by `tools/build.mjs`. A game imports what it needs:

```js
import { CL, mixers, grounded, loadClips, setFallbackClip, clipFor, animate, groundFeet, seamLoop } from '../../../engine/anim.js';
import { AU, soundPref, setSound, audioInit, stepSound, uiSound, cue, tone, noiseHit, gullCry, crackle, chirp, shipCreak, hammer, clink, setG, out } from '../../../engine/audio.js';
import { loader, onLoadFail, script, model, stage } from '../../../engine/loader.js';
```

The other modules, each covered below: `perf.js`, `joinbody.js`, `batch.js` and `preload.js` (performance on phones), `audit.js` and `skinprobe.js` (dev checks), `grip.js` (held things), `placement.js` (seats and routes), `follow.js` (people who follow you, lead you or are sent somewhere), `ambient.js` (background people who walk about, chat, work, sit, watch and play), `story.js` (who moves the story, the hint arrow, things the player carries), `colours.js` (used by the loader), `input.js` (keys and focus), `locomotion.js` (the player's walk), `loft.js` (animal bodies), `ui-audit.js` (text overlap) and `vehicles.js` (railway vehicles). There is no shared people module yet (`engine/people.js` does not exist): see `docs/PEOPLE.md`.

## engine/device.js: touch or keys (19 November 2026)

`touchFirst()` is the best first guess at a touch device: a coarse main pointer, touch points on a phone or tablet, an iPad asking for the desktop site (it reports "Macintosh" but has touch points), or only coarse pointers. Every game uses it in place of `matchMedia('(pointer: coarse)')`, which missed iPads in desktop mode and some tablets, so they were told to use W A S D. `liveHint(el, touchText, keysText)` shows the controls tip in the right words and then follows what the player really uses: the first touch switches it to the touch words, the first key press to the key words.

**No zoom by accident on a phone** (owner, 29 November 2026: "I am playing on mobile, but it zoomed the dialogue box"). The same file stops the page zooming in a game: a quick second tap (on Next, say) no longer zooms, two fingers no longer pinch the page, and a phone turned on its side no longer makes the words bigger. One finger still scrolls the journal. Every game gets it because `engine/storyvoice.js` loads this file; a game adds nothing. The menu is left alone, so its forms can still be zoomed. `tests/nozoom.mjs` checks it. Not yet seen on a real phone from here: the test browser cannot zoom a page at all.

## engine/exit.js: the Exit button (19 November 2026)

`addExit({ url, save })` puts an Exit button to the right of the Journal button (`#jbtn`) in every game, with the Journal button's look, shown and hidden with it. It asks first, in as few words as possible: "Exit? Your progress is saved on this device." with Keep playing and Exit; Exit runs `save()` and goes to the menu. The journal pages and the Reset card no longer have a Main Menu button, the title screen's link to the menu reads Exit, and the line "Your progress is saved on this device." under the title buttons is hidden (`shared/title.css`).

The title buttons do not jump when loading ends (`shared/title.css`): Chapters keeps its place from the first frame and fades in, Start is wide enough for its loading and ready words, and the loading bar and note keep their lines.

## engine/tap.js: tap a person to talk (19 November 2026)

`pickPerson(camera, people, cx, cy, { near, maxDist })` returns the person under a tap, by their on-screen band from feet to head (never thinner than a finger), the nearest to the camera when several overlap. No ray goes through the body. Port Royal, Windrush, Selassie and Tivoli use it; the other games had their own tap before.

## Performance on phones (18 November 2026)

Four engine modules keep frames smooth on phones without changing the picture. Every game uses them. Measure with `?perf`, which works in public builds too, so it can be checked on a real phone on the live site: a small box shows frames a second, frame time, pixel ratio, draw calls, triangles, geometries and textures on the graphics chip, how many people were joined and how many meshes that saved, and the JavaScript heap where the browser reports it. Scripts can read `window.__perf`, `window.__join`, `window.__batch` and `window.__preload`.

### engine/perf.js: pixels and frame rate

`tunePixels(renderer, { phone, phoneMax = 1.5, max = 2, floor, slow = 28, quick = 19 })` replaces a game's own `renderer.setPixelRatio(...)`. Call it once, right after making the renderer.

- **Cap.** A phone draws at most `phoneMax` pixels per screen point and a computer at most `max`. Most phones are 3, and on a phone screen 1.5 looks the same at a quarter of the work. Port Royal keeps its own caps (1.25 and 1.75); Windrush and Selassie use 1.4 on phones.
- **Slow frames.** It measures frames with its own `requestAnimationFrame`, so no game loop changes. If the average frame stays over `slow` ms for a few seconds, it lowers the ratio by 0.15, down to `floor` (0.9 on phones, 1 on computers). After ten seconds of frames under `quick` ms it climbs back by 0.1. Single frames over 120 ms (loading) and the first five seconds are left out.
- `isPhone()` is a coarse pointer or a screen under 600 points on its short side.
- Port Royal's own slow-frame drop moved here.
- If a phone's resolution has already dropped twice and frame time still exceeds 33 ms, distant ambient characters update their animation less often. Speaking characters retain full update cadence.
- Background texture uploads yield between short batches. Active play takes priority if it resumes during preparation.

### engine/joinbody.js: one mesh per look, not per piece of clothing

A body is a dozen or more skinned pieces (skin, shirt, trousers, hat, buttons), and each piece cost a draw call: a crowd of thirty cost over four hundred. `animate()` in `engine/anim.js` now registers every body, and after each mixer update `joinTick(m)` joins it once it has been dressed. Pieces are grouped by everything about their material except colour (roughness, metalness, emissive, side, transparency and so on), and each piece's colour is baked into the joined mesh's vertex colours. The picture is the same and a body costs two or three draw calls: skin (its own material, so the night fill still reaches it), clothes, and the eyes.

- The pieces stay in the body, `visible`, with `layers.mask = 0`, so the camera skips them but every check (seats, feet, hands, cloth, faces, audits) still measures them as before. `isJoined(o)` is true for a joined mesh; a check that walks a body's meshes should skip it.
- Left apart: a piece with a texture, morph targets, its own `onBeforeCompile`, or a different bind pose. A piece whose bones line up with the first piece's through a constant offset (packed files keep their quantisation in the inverse bind matrices) is moved onto it.
- Watched. If the game shows or hides a piece (a hat taken off, the seated skirt swapped in by `skirtTick`), swaps a material, or changes a colour, the body is joined again in the same update. Values that fade every frame (the night fill, roughness, opacity) are followed, not re-joined. A body that changes more than six times in three seconds is left as pieces for good.
- Cached. Joined points, normals and skin weights are built once per set of piece geometries and shared by every body made from them; colours are shared by bodies with the same colours.
- `?nojoin` (any build) turns it off. `m.userData.noJoin = true` before `animate()` leaves one body alone; `setJoin(false)` turns it off for a game; `splitBody(m)` puts a body back as pieces.
- `?test=join` checks every joined body twelve seconds in: posed, each joined point must land within 2 mm of its piece's point. The title reads `JOIN 0 issues in N bodies`.
- Windrush and Selassie bodies are already packed as one or two meshes, so there is little left to join there. Kendal's own `joinBody` (phone crowds only, one material for skin and clothes) is retired.

### engine/batch.js: still scenery

`batchStatic(root, { bake = true })` moved here from seven games' own `gfx.js` (Bog Walk, Eventide, Kendal, Melissa, Nanny, Selassie, Windrush). Each game's `gfx.js` re-exports it, so imports did not change.

- As before, every still mesh under `root` is merged into one mesh per material. Anything that moves, is switched on and off on its own, or is animated goes under a group marked `userData.noBatch = true`.
- New: meshes whose materials differ only in colour are merged into one mesh too, with each colour baked into the points. Games make a new material for each wall, post and plank, so this is where most scenery draw calls went (Eventide's title: 190 batched meshes became 119).
- Such a group is watched every frame. If the game changes one of its materials later (a window lit at night, a fade, a material made see-through), the group splits back on the spot into one mesh per material, each with the game's own material, so it follows every later change as before.
- A packed model's points (quantized whole numbers, often interleaved) are turned into plain numbers before they are moved, with the same values. Before this, merging a packed house made it vanish (Port Royal).
- `batchStill(root, keep)` is the form Port Royal and Garvey use for each group of scenery: the things in `keep` (moved, shown, hidden or recoloured later) and everything see-through stay apart, and a lone mesh is never batched. A game turns it off for the checks that read each piece's own shape (`?test=audit` and the like). Port Royal: title 486 to 256 draw calls, street 628 to 191. Garvey: street 337 to 106, park 199 to 50.
- `?nobake` turns the colour step off.

### engine/preload.js: the next chapter is ready, the last one lets go

| Call | What it does |
|---|---|
| `setQuiet(fn)` | How the engine knows the player is reading, not moving: `fn()` is true while a conversation, a card, the chapter title or a panel is open. |
| `ahead(names)` | Background download of the next chapter's model files (`prefetch` in `engine/loader.js`; skipped on slow or data-saving connections). Downloading costs no frame time. |
| `work(fn)` | Queue heavy work (unpacking a model through the game's cached loader, building a place). Jobs run one at a time while `fn()` from `setQuiet` is true, or once the camera has been still for 1.2 s; never while the player walks or turns (a job there made walking choppy, 19 November 2026). The camera is the one the game draws with, kept by `tunePixels`. |
| `warm(renderer, object, camera, scene)` | Compile the shaders and upload the textures of a place that is built but hidden, so its first frame does not hitch. Run it from `work()`. Hidden parts (the place, people not yet in the scene) are shown to the compiler only: three.js picks what to compile at the start of `compileAsync`, so they are hidden again before the first await and no frame can draw the place early. |
| `release(object, scene)` | Free the graphics memory (geometries, materials, textures) of a place the player has left, keeping anything still used elsewhere in `scene`. Nothing is lost: three.js sends a freed thing again if it is shown again. Phones, iPhones above all, reload the page when graphics memory runs out. |
| `placeKeeper({ places, ensure, renderer, camera, scene, current })` | The glue for games that keep their places in a table (Kendal, Bog Walk, Melissa, Nanny). Returns `ready(ids)` (each place built, peopled and warmed once, in a quiet moment), `tidy(keep)` (every place not in `keep`, not shown and not current frees its graphics memory) and `background(order, gap)` (the old load-everything-in-the-background, one place at a time in quiet moments; `order()` is asked again before each place, so the next chapter's places go first). The game keeps only its own list of which places each chapter uses. |
| `stepPlaces({ steps, chapters, chapterOf, worlds, ensure, current, renderer, camera, scene })` | The glue for games driven by a `STEPS` table whose places are built on arrival (Windrush, Selassie). Returns `nextPlace(stage)`, `prepare(id)` (build and warm it in quiet moments, again after a release; the game's arrival awaits the same cached `ensure` promise, so nothing is built twice), `releaseFar(stage)` (free places neither this chapter nor the next uses) and `shown(id)` (call on arrival). Arriving at a new place went from 1 to 7 seconds of waiting to none. |

So yes, a conversation is the moment for the heavy part: the camera is still and the player is reading, so a short stutter there is not seen. The download starts earlier, as soon as the chapter starts. Each game's own doc says what it wires.

`engine/loader.js` now unpacks base64 with the browser's own `Uint8Array.fromBase64` where it exists, which is several times quicker than the old loop on a phone.

## Measuring copies are kept off the camera: `hideMeasure` in `engine/anim.js` (3 December 2026, owner: "fix the crowd packer for all games")

Every crowd and phone body made by a game's `tools/<game>/finish_person.py` (Selassie, Windrush, Air Jamaica, Morant Bay, Xaymaca, Rose Hall, Pirates of Negril, and the games that copied it) carries a copy of its skirt, trousers, apron or coat skirt named `SkirtMeasure`, `BreechesMeasure` and so on (`userData.measureOnly`). It exists so hand clearance and the cloth checks still find the garment after the visible pieces are joined into one. The comment said "invisible", but nothing hid it, so **every such person drew its skirt or trousers twice**: a second, full-detail copy under the simplified one, poking through the hem. It cost draw calls and triangles and gave the audit most of its "Skirt shows through base" and "base shows through BreechesMeasure" lines. `fitRig` (called for every body by `animate`) now calls `hideMeasure(m)`, which sets those meshes' `layers.mask` to 0 (off the camera and the shadows, still in the body for every check, as `joinbody.js` does for the pieces it joins). `auditCloth` skips `measureOnly` pieces, because what is not drawn cannot show through. Measured in Mr Brown: cloth audit points 677 to 82 (faults 64 to 30); Parade 182 to 178 draw calls and 231,247 to 225,679 triangles; the yard 84 to 80 calls; no game file changed. Nothing in the packer (`tools/people/pack.mjs`) needed to change for this. **Still true, not fixed:** the audit still reports 1 to 12 mm "base edge is jagged" at the short sleeve cuffs of crowd bodies in raised-arm poses (`kid1`, `kid3`, `wt1`, `nb2`); the full bodies show none. It reads as a slightly ragged cuff on the sheets. The cause is not yet found.

## Hands on an oar or paddle: `fistOn` uses the shared grip (3 December 2026, owner: "the hands on the grip are all messed up")

`engine/oarhands.js` `fistOn` (used by `pull` for oarsmen and by `holdShaft` for paddlers: Shark Papers, Pirates of Negril, Xaymaca) found the palm's side from the thumb on every frame. For some hands that test sat on the edge and flipped, so the fingers curled one way and then the other: measured on the Shark Papers' gig crew, the index knuckle angle of the right hands jumped between 20 and 170 degrees from one frame to the next, the splayed, spiky hands the owner saw. `engine/grip.js` had already fixed the same fault for other grips (`palmNormal` read once and kept in the hand bone's own frame; `relaxHand` curls from the rest pose, so it is repeatable). `fistOn` now calls `palmNormal` first and then `relaxHand(..., { fist: true })` for the fingers and thumb, and `palmNormal` is exported. The same measure now reads steady frame to frame (68 and 89 degrees for the two hands of one rower, 67 and 88 for the next) and the fists close round the oar. Any new grip must use `relaxHand`, never its own per-frame thumb test.

### Wedge spikes and torn cuffs on 1690 to 1799 shirts: fixed in `tools/garvey/era.py`, not in the models (3 December 2026)

The owner saw jagged cuffs and spikes at both hips on the rowers of Shark Papers and Pirates of Negril ("look to the reason why it's so and rebuild. We have built hundreds of bodies and they don't have these issues"). A first attempt re-weighted the finished models (`sleeve-blend.mjs`); it did not remove the spikes and has been deleted. The cause was in the builder, in three places, all for a shirt worn without a coat before 1800:

1. **`side_arm()`** only counted cloth up to 15 cm from the arm's line for 1800 and later; for 1690 to 1799 the limit was 11 cm. The lower end of an elbow-length sleeve of a hanging arm lies further out than that, so the builder took it for the waist, and `ease()` pulled it 20 cm in towards the body. Each sleeve was left joined to the hip by a fan of 5 to 17 cm slivers: the wedge spikes. The relaxed arm bends at the elbow in every era, so the limit is 15 cm for all.
2. **`smooth_weights()`** had a copy of its own that mixed the MakeHuman helper groups (weight 1) into the bone weights, crowding the bones out: a point on the elbow ended with 0.07 of upper arm and no forearm, which the exporter scaled back up to a whole upper arm, beside a point that was half forearm. It is now `_smooth_bones()`, the bone-only version, which every other caller already used.
3. **`drape_front()`** pulled the flank of the shirt (just inside 0.8 of the shoulder's width) up to 6 cm forward and stopped dead, tearing the armpit. It now fades out towards the flank.

Check: the number of shirt faces with an edge over 5 cm went from 42 to 4 for `sp_seaman`; stretched edges in the rowing pose from 79 to 0. Every 1690 to 1799 body is repaired when it is rebuilt: Shark Papers and Pirates of Negril were rebuilt on 3 December 2026; Port Royal, Nanny Town, The Mad Master and any other game with such a shirt or coat get the fix at their next rebuild, and then need the rule 15 look.

### The 1690 coat's neck facing and collar yoke follow the coat (3 December 2026)

A dark bell-shaped patch showed on the back of Lewis Galdy's coat at the neck, and in every stride the skin and the collar yoke came 2 to 6 mm through the facing (`Body shows through CoatNeck` 32 points, worst 6.2 mm; `CollarYoke shows through CoatNeck`). Cause: the facing (`CoatNeck`) and the yoke under it took their weights from the skin, but the coat takes the chest's, so the three drifted apart whenever the shoulders or neck moved, and the facing stood proud of the coat as a differently shaded patch. Fixed in `tools/garvey/era.py`: both take the coat's own weights (`src=PART['coat']`, as the later coats' yoke already did), and the facing's rows lie on the coat as it is cut (a ray from the neck), its foot 3 mm inside it so only the part above the coat's edge shows. After the fix pn_bonny walking: Body through CoatNeck 1 point, 1.1 mm (was 32, 6.2 mm). Rebuilt: every coat body in Port Royal, Nanny Town, Pirates of Negril, Hutchinson, Shark Papers and Xaymaca.

Left as it is, on purpose: seated, `Breeches shows through Coat` (7 to 8 mm) and `Breeches shows through CoatSkirt` (up to 30 mm) at the lap of every 1690 coat man. Looked at in galdy, mendes, constable, pn_barnet and pn_dillon from the front, three-quarter, side and back: the coat hangs open at the front, the thighs rise through the opening, and the red points lie on the edge of the opening, not on cloth that hides them. Giving the skirt's top front more of the thighs' weights (tried on pn_dillon and pn_barnet) moved the worst point from 28 to 22 mm and changed nothing the eye can see, so it was not kept. The audit now knows the opening (`engine/audit.js`, `openCoat`): on a body with a `CoatSkirt`, breeches less than 3.5 cm out in the lap (front, below the waist) or in the back vent are not reported. Pirates of Negril and Port Royal coat men: those lines are gone, bar one 3.6 mm point on pn_norris seated. Still reported: Benning (a sleeveless jerkin with no skirt, 7.8 mm seated at its lower edge; the hem rule I tried did not catch it), and everything in the neck, shirt and apron lists above.

**Skirts meet the belt by default; the crowd copy has its own edge tolerance** (3 December 2026). `tools/garvey/era.py` now fits every skirt's top to the belt (`skirt_to_belt()`, `"beltfit": false` turns it off), so a walking skirted body no longer shows the skirt through the belt. Rebuilt so far: the Selassie and Air Jamaica skirt bodies Mr Brown uses; other games' skirt bodies (Hutchinson, Morant Bay, Rose Hall, Windrush, Air Jamaica crew) get it when next rebuilt. `tools/selassie/build-people.mjs` read `MODELS` before it was set; fixed. In `engine/audit.js` the joined, simplified crowd copy (one part called `base`) is held to 12 mm for a jagged edge instead of 4 mm: the simplifier merges points and steps a hem or sleeve end by up to 1 cm, which is invisible at crowd distance (looked at: sel_crowdwoman66_b_crowd beside the full body, front, side, back, hips). Story-distance bodies keep 4 mm. Mr Brown's `?test=skin` now poses each body first, so it reads real faces (means about 102 to 125, none near-black), not the sky.

**Wall textures no longer refused (3 December 2026).** `engine/building-tex.js` showed each wall picture as a 2 by 2 colour until the real 256 or 512 picture loaded, then swapped the image without freeing the texture first, so WebGL kept the 2 by 2 storage and refused the upload (`GL_INVALID_VALUE: glTexSubImage2DRobustANGLE: Offset overflows texture dimensions`, 2 to 8 times at load) and that wall could stay a flat colour. It now calls `dispose()` before the swap, as `engine/flora.js` already did. Found by hooking `texSubImage2D` in the page; after the fix a load of Mr Brown, Kendal, Eventide and Melissa reports no GL errors (all 18 games were loaded and read for console errors; the others were clean). Check for it again with `pg.on('console')` on a page load.

### Background people's clips ran twice as fast, so their feet slid (3 December 2026)

The owner saw the children's feet sliding in the first chapter of Mr Brown. Cause: `engine/ambient.js` updates the mixers of the people it owns (`mixers: true`) and sets each walker's clip speed to match the ground speed it moves them at. The game's own loop (`for (const mx of mixers) mx.update(dt)`, copied from `games/_template/`) updated the same mixers a second time, so the legs ran at twice the pace and the feet slid. Measured on kid1: 2.60 s of clip time in 4 s of play, against 1.20 s now. No audit saw it, because `?test=ambient` compares speed with the pace the engine itself sets. Fixed in the engine, once: `life.add` takes the body's mixer (and its light copy's) out of the shared `mixers` list, and `life.issues()` reports `mixer: ...` if one is still in it. Games whose loop already skipped ambient people (Garvey, Tivoli's own removal) are not changed. Mr Brown now has `?test=ambient` (it had none) and reports 0; its parade watchers were standing in a pole and a stall and were moved.

**Scripted crowds slid too (3 December 2026, "the feet sliding for many people").** A film that moves bodies by its own clock must move each at a speed its legs keep time with, and pace the clip to that speed. Mr Brown's surge crowd (26 runners) ran 26 to 37 m a second on legs that matched 3.4 to 4.7 (`ac.pace(6 * sp)` is capped at 2.4x by `rateCap`), and the lane's door folk crossed at 1.9 m a second on legs paced for 0.7. Now each runner's speed is a share (0.9 to 1.0) of `topSpeed(m, clip)` (`engine/anim.js`), the surge film runs 10 s instead of 4.5 so the crowd still streams past, and the door folk are paced to the ripple's real speed. `?test=walkers` checks the crowd (ground speed against `strideOf` times the clip's time scale, within 12 %); the ambient test does the same for background people.

## Every body keeps its own shape: `fitRig` in `engine/anim.js` (21 November 2026)

The owner: "his posture is horrible", "a curve in his spine", "everyone has this crooked lean". This was a fault in how clips reach bodies, in every game.

**The cause.** The builder fits a skeleton to each body, so each body's bones rest at their own angles (a stout man's neck bone, a slim woman's chest bone). Every clip was made on one skeleton, `shared/rig/char.blend`, and a clip says where each bone points, not how far it has turned. Played as they were, the clips forced every body's bones to that one skeleton's rest angles, and the body bent by the difference before any clip had moved it: Marcus Garvey's neck 23 degrees forward, his hips 13 back, his chest 22 forward and his shoulders 7 down; a woman's back swayed the other way. `POSTURE`, the fix of 16 November, turned two chest bones by one fixed amount for everyone, which was right for no one and left the neck, hips and shoulders alone.

**The fix.** `fitRig(model)` runs once per body, at the start of `animate()`. It gives every bone that a clip drives the reference skeleton's rest angle (`engine/rig-rest.js`, 52 bones) and folds the difference into the body's bind matrices and joint offsets. Nothing moves when it runs, in any pose: it only changes each bone's own axes. After it, a clip turns each bone from the body's own rest shape by exactly as much as it turned the reference skeleton's, so a body at rest in a clip is the body as it was built. Measured on three bodies after the fix, the plain Idle holds the trunk within 3.5 degrees of rest on all of them (before: up to 26).

- Finger joints 2 and 3, which no clip drives, keep their own axes (`curlFingers` bends them about those).
- Things a game parents to a bone (a held item, a hat) are not touched: in a clip the bone's axes are what they always were.
- It makes a new list of bind matrices for each skeleton, because clones share the old list. A clone made before the fit is fitted on its own later.
- A body it does not know (no Hips bone, or a skeleton that rests more than 40 degrees from ours) is left alone and named in `fitRig.unknown`.
- `POSTURE` is no longer applied. The idle no longer pitches the spine forward, and its arm turn is 0.1 radians back (it was 0.29 forward, to suit the stoop).
- `engine/rig-rest.js` is written by `node tools/anims/rig_rest.mjs` from the clip library. Run it again only if the library is retargeted onto a different skeleton; `npm test` fails if the two do not match.
- To draw the old stance beside the new one in a review, pass `g_noFit=1` to `tools/review/people-sheet.mjs`.

**Standing level: `levelStance`** (and straight legs: `restLegs`, see "Standing upright" below)**.** The standing clips rest the weight on one leg: the hips tip 4 to 10 degrees to one side and the chest tips back the other way, for the whole clip (Speech, Talk1) or for many seconds at a time (the plain Idle). On a person in a suit that reads as a crooked man. For every clip in `STANDING`, `clipFor` takes the average sideways tip and the average turn out of the hips and the three spine bones, keeps 35 per cent of the tip and half of the turn that is left (the sway and the weight shifts), and takes the neck's average tip out. Bending forward and back is not touched, the head still looks where the clip looks, and the legs keep the directions the clip gave them. The numbers are `LEVEL` in `engine/anim.js`.

**How to measure.** `node tools/review/posture-probe.mjs <game> <id,id> anims=Idle,Talk1,Walk` prints, for each body and clip, how far each trunk bone is pitched against the body's own rest pose, the trunk's shape at rest and in the clip, and (with `--json`) the sideways tip and turn. A standing clip should leave the trunk within a few degrees of rest and its tip and turn near 0. Run it on any new body or clip that looks stooped or crooked before changing anything else.

After any change here, run every game's `?test=held`, `?test=cloth` and `?test=audit`: hands and cloth move with the trunk.

## engine/loader.js: loading packed models

Models ship as `site/models/<name>.js`, each defining `window.__models[name] = "<base64 glb>"`. This keeps everything as text, so any static host serves it, including claude.ai artifacts.

**Versioned URLs.** `tools/build.mjs` fingerprints every model file (a short hash of its contents) and bakes the list into `app.js` as `__MODELV__`, so the game asks for `models/ned.js?v=1a2b3c4d5e`. A changed model gets a new URL and is fetched again, an unchanged one stays in the browser's cache, which is why `vercel.json` can cache models for a year (`immutable`). Nothing to do by hand: just rebuild after changing a model.

| Function | Use |
|---|---|
| `onLoadFail(fn)` | `fn(name)` is called if a file fails, for example to show "reload the page". |
| `script(name)` | Loads `models/<name>.js?v=<fingerprint>`. Texture packs (`tex_*`) only need this. If a host refuses the `?v=` part, it tries the plain file once. |
| `model(name)` | Loads and parses a packed glTF and resolves to the gltf (`.scene`, `.animations`). Meshopt-compressed files are supported. |
| `prefetch([names])` | Asks the browser to fetch these models quietly in the background, so they are already there when needed. Skipped on a slow or data-saving connection. Garvey uses it for the next chapter's people. |
| `modelUrl(name)` | The versioned URL of a model. |
| `stage([names], onEach)` | Loads several in parallel and puts results in `window.__got[name]`. `onEach(fraction)` drives a progress bar. |

## engine/anim.js: animation for every character

**No looking around as filler.** `NOT_IDLE` in `engine/anim.js` lists clips that never fill idle time, including `LookAround` and `LookOverShoulder`. Use `idleOK` when a game chooses its own background start clip. Intentional scene actions use `ctl.cue(name)`.

The quiet standing clips use the shared standing posture in `clipFor`. The shoulders sit over the hips and the upper arms bring the hands beside the body. `IdleM` keeps a gentle weight shift around the plain idle.

Every character uses the same Mixamo skeleton (`mixamorig*` bones, from `shared/rig/char.blend`), so one clip library animates everyone.

When a clip changes again before a crossfade finishes, the controller fades each action from its current weight. If the requested clip is still visible in the blend, playback continues from its current time. `play()` returns `false` for that case so callers such as `engine/ambient.js` can keep the clip's time.

| Name | Use |
|---|---|
| `CL` | Clip library, name to `AnimationClip`. Fill it with `loadClips(gltfOf('anims'))`. |
| `clipFor(name)` | Returns a ready-to-play copy of a clip (details below). |
| `animate(model, name)` | Gives a character a controller, also kept as `model.userData.anim`. |
| `mixers` | Every mixer `animate()` makes. The game loop calls `mx.update(dt)` on visible ones. |
| `grounded`, `groundFeet(m)` | Push a model into `grounded` and call `groundFeet` each frame: it pins the lowest point of the shoes (heel edge, ball, toe tip, found from the body's own vertices) to `m.userData.ground` (default 0), so feet never float or sink. Small corrections are eased in over a few frames. Never set the model's height yourself after that. |
| `strideOf(model, clip)`, `ctl.pace(v)` | How many metres one loop of a walk covers on this body (leg length and scale included). The planted foot's travel is a signed sum, sampled 96 times a loop as `auditWalk` does, and a body in a standing skirt is measured in its real pose, knee hold included (2 December 2026: Run strides had been about 20% too long in every game, and skirt wearers' strides longer still). `ctl.pace(v)` sets the clip speed to fit ground speed `v`, so feet do not slide. Call it whenever a walker moves. |
| `topSpeed(model, clip, want)`, `MAX_RUN_RATE`, `rateCap(clip)` | (3 December 2026) The fastest a game may move this body on this clip with its feet keeping time: `want`, or less. A run may now play up to 2.4 times its speed (`MAX_RUN_RATE`; a walk stays at 1.9), and `ctl.pace(v)` uses the right ceiling for the clip. `engine/follow.js` keeps a follower's run within it, and Port Royal moves Abba at `topSpeed(abba, run, 4.6)`. Kendal's running Dawn went from 19.1 cm of slide a loop to 0.9. Open: on Abba (a skirted body) the run's stride still reads about 20% short (her feet keep time at 3.34 m/s, not the 2.78 measured), so she slides 16 cm a loop, down from 63. |
| `seamLoop(clip)` | Makes a loop end exactly where it starts. Already applied to every walk in `WALKS` (Walk, WalkM, WalkM2, Run, RunM2, Carry, SadWalk, CarryBagWalk, CarryHeadWalk, CarryHeadWalk2, HoldWalk, HurtWalk, InjuredWalk, RifleWalk, RifleWalk2, RifleCrouchWalk) and to Tread. |
| `WALKS`, `SEATED`, `isSeated(name)` | Which clips walk (`ctl.pace` paces only these) and which are seated: every `Sit*` clip plus TalkM3, AskQuestion, PlayPiano and Pray4, which sit but are not named Sit. Use `isSeated` wherever a game asks "is this person sitting?" (`engine/audit.js` does). |
| `setFallbackClip(c)` | The clip used if a named one is missing. |

What `clipFor` does to each copy:
- It drops scale tracks and moving-root tracks.
- It keeps the hips' height only for clips matching `HIPS_Y` (sitting, stumbling, praying, sword work, and since November 2026 kneeling, crawling, crouching, ducking, the Hurt clips, the guitar and piano clips and the seated talk clips), so a kneeling body kneels at the right height instead of standing tall on bent legs (`tests/regressions.mjs` checks it; Kendal's Nurse Gray kneels with `Kneel`).
- It locks seated clips (`isSeated`) over their seat, facing the way the character is placed.
- `WalkM` is a steadier man's walk made from `Walk`, with less hip and spine twist.

The controller from `animate()` (`ctl`):
- `ctl.play('Wave', once)` plays a clip, cross-faded. With `once` it returns to the base clip afterwards.
- `ctl.play('Walk')` loops a clip.
- `ctl.rest()` goes back to the base clip.
- `ctl.tick(dt)` is called each frame for the once-timers.

Clips in the library: the full list is `tools/anims/clips.json` (166 clips on 28 November 2026, 25 of them from ActionForge, retargeted from another skeleton by `tools/anims/retarget_gltf.py`), `docs/CAST_MOTION.md` lists every clip with what it shows (and the plan for gestures that match the words), and `docs/PIPELINE.md` section 2 says how to add one. To add one, see PIPELINE.md.

## engine/audio.js: sound made in code

There are no audio files. Everything is Web Audio noise and oscillators.

| Name | Use |
|---|---|
| `soundPref('mygame-sound')` | Call once at startup; it remembers on/off per game. It also makes the sound ready on the player's **first tap or key, whatever button it is** (29 November 2026): a game that only called `audioInit()` from its Start button left a player who went to a chapter from the Chapters list with no audio context, so every recorded voice (dialogue, narration, film captions) was silent. Do not rely on a Start button alone. |
| `audioInit()` | Call on the first user tap (browsers block sound before one). It creates the looping beds `AU.ch.sea`, `surf`, `wind`, `crowd`, `room`, `traffic` (a town's far traffic, a low hum that comes and goes) and `cricket` (night insects). |
| `setG(AU.ch.sea, level)` | Fades a bed. A game's own `audioTick()` decides the levels per place every 0.1 s. |
| `mixBeds(levels, { scale, duck, tc })` | Sets every bed in `BEDS` from one place's levels (`{ wind: 0.06, crowd: 0.1 }`), times the game's `scale`, times `BED_RANGE.duck` while `duck` is true (someone talks). Beds the place leaves out go to 0. |
| `bedTest(SOUNDSCAPE, { scale, extra })` | The dev view `?test=beds`: each place's beds at their real gain, checked against `BED_RANGE` (silent, under `lo`, over `hi`); prints `BEDS <n>` in the title and `#autolog` and a table in the console. `bedReport(rows)` and `bedLevels(S, opts)` are its parts. |
| `pickUp(weight)`, `putDown(weight)` | The player's hand: a soft lift and a soft set-down, heavier as `weight` goes from 0 to 1. `engine/story.js` `createCarry` plays them in `carry()` and `place()` for every game. |
| `doorSound('open' \| 'close', pan)` | A latch and a short creak, or a soft thud and the latch. `engine/door.js` `swingDoor` plays them. |
| `dogFar()`, `carFar()`, `hornFar()`, `planeFar()`, `radioFar()`, `owl()`, `frog()` | Far-off town and country life for a place's `once` (a radio plays a few muffled notes, never words). |
| `cricketBed()` | Makes a cricket bed (audioInit makes `AU.ch.cricket` with it). Kendal and Melissa used their own copies; they use the engine's now. Nanny still has its own in `games/nanny/src/sfx.js`: move it over when you touch that file. |
| `setSound(on)` | The mute button. |
| `stepSound(kind)` | A footstep: `'sand'`, `'grass'`, `'wood'`, `'stone'` or `'water'` (a splash stroke). |
| `uiSound(kind)` | Interface sounds: `'page'` (new journal page), `'goal'` (goal changed), `'tap'` (conversation starts). |
| `cue(kind)` | Short music phrases: `'begin'`, `'sad'`, `'end'`. |
| `gullCry()`, `chirp()`, `crackle()`, `shipCreak()`, `hammer()`, `clink()` | One-shot ambience. |
| `tone(f0, f1, dur, type, vol, pan, delay)`, `noiseHit(freq, q, dur, vol, pan, delay)`, `out(pan)` | Building blocks for new sounds. |
| `crowdCheer(vol, pan, delay)` | A crowd's soft hurrah and clapping, for a film's "cheer" sound or a look (Air Jamaica, 25 November 2026: the scene asked for a cheer no game could play). |

### One ambient level (22 November 2026)

Owner: "Ensure our music, sound effects, ambient are on point for all games". A survey found places with no sound at all (every Selassie place, Tivoli's walking chapters), places almost silent (Eventide, every bed times 0.4 twice over; Kendal and Melissa times 0.4) and one far too loud (Port Royal's sea at 0.8). So every game now aims at one level, `BED_RANGE` in `engine/audio.js`:

- **The loudest bed of a place sits between 0.05 and 0.35** (the gain the bed really gets, after the game's own scale). Quiet places (a memorial, a room) sit near 0.05 to 0.07; busy streets, crowds and the shore 0.15 to 0.33.
- **Every bed goes to 0.6 of its level while someone talks** (`mixBeds(..., { duck: true })`), so no bed is over the `sound` check's 0.3 during dialogue.
- **All beds share one bus at 0.45** (`BED_BUS`, owner 23 November 2026: "all of the games have what sounds like the sea that drowns everything else out"). Noise sounds much louder than a voice line or a footstep at the same gain, and a place plays several beds at once, so every bed made with `chan()` or `cricketBed()` goes through `AU.bedBus` before the master. The levels above are the levels the mix sets; what reaches the ear is 0.45 of that. A game's scene sounds (a storm, a quake, a helicopter) do not use the bus.
- **No place is silent**: every place has a bed, and most have a `once`, a small sound every 6 to 14 seconds (a bird, a dog, a car, a gull, a radio far off).
- **Night has its own layer**: crickets (`AU.ch.cricket`, 0.03 to 0.12), and now and then an owl or a frog, where a place is shown at night or at dusk (Selassie's lane, Eventide's dusk and the night of the fire, Kendal's crash site; Nanny and Bog Walk have their own). Port Royal, Garvey and Windrush show no night.
- **Music cues**: `cue('begin')` when play starts, `cue('sad')` once at a game's saddest moment (the Port Royal earthquake, the Kendal crash, the Eventide fire, the after card of Tivoli's street scene, Bog Walk), `cue('end')` on the last card.
- Storms, crashes and the street scene are scenes, not beds: they may go louder (Melissa's `?test=sound` measures them in an offline recorder).
- Check with `?test=beds` in each game (`BEDS 0`), and in a run with sound allowed (`--autoplay-policy=no-user-gesture-required`): dev builds put `AU` on `window.__AU`, so a runner can read each bed's gain as it plays.

### Pick-up, put-down and doors

`createCarry` in `engine/story.js` plays `pickUp` on `carry()` and `putDown` on `place()` (weight from `o.weight`, the item's `userData.weight`, or 0.4). Keep one quiet with `carry(it, { sound: false })`, `place(it, { ..., sound: false })` or `createCarry({ sound: false })`. `grip()` in `engine/grip.js` stays silent unless asked (`grip(model, side, obj, { sound: true })`): background people are given their things silently when a place is built. `swingDoor(leaves, open, dt, { angle, rate })` in `engine/door.js` eases a door's leaves open or shut and plays `doorSound` as it starts to open and as it shuts (Garvey's hall doors use it).

## engine/audit.js: automatic checks of a built place

Required for every game (CLAUDE.md rule 8, TESTING.md section 5). Nothing here runs in a public build unless a game imports it into code that is only reached when `__DEV__` is true.

| Name | Use |
|---|---|
| `snapMeshes(group)` | A list of the world-space box of every visible mesh. Take it when a place is built, **before** `batchStatic` merges the meshes. `snapMeshes(group, { shown: true })` leaves out anything inside a hidden part of the group: use it when the group is a whole scene that holds every place and hides all but one (the crowd seat check in `engine/ambient.js` does). Each copy of an instanced box (a hall's rows of chairs) also carries its exact box, so `auditSeated` counts it as a seat. |
| `auditPlace({ id, snap, npcs, walls, bounds, start, actions, people })` | Returns `{ id, floating, inside, stuck }`: objects hanging in the air, people inside a solid (or overlapping another person), and spots the player cannot walk to. |
| `auditHeld(id, model, held)` | For one person who carries things: each held item must be at the posed hand, upright, and clear of the body. Pose the mixer first (`mx.update(0.1)`). |
| `auditHeldClip(id, model, held, { poses, after })` | The same check through the whole clip the person is playing, at 48 evenly spaced moments from its start, so every run gives the same answer. `after` is what the game does after each animation step (`gripTick`). Each line names the clip. Kendal, Garvey, Melissa, Nanny Town and Eventide use it in `?test=held`; they used to copy a loop of 12 moments that started wherever the clip happened to be, and missed a brief touch on some runs (17 November 2026). |
| `auditSeated(id, body, snap, ground, stats)` | For one seated person (pose the mixer first): the seat must not pass through the thighs (the hip joint rides about 12 cm above the seat top), the person must not hang or sit on nothing, and must not cut into a seat back or wall. Uses the real skinned vertices. Rows of chairs drawn as instanced boxes count as seats (17 November 2026: the delegates in Garvey's Liberty Hall were reported as sitting on nothing, and before that against the furniture of hidden places). |
| `auditWalk(id, body, v, opts)` | Steps a walking body through whole loops at ground speed `v` and measures foot slide, sinking, floating and jumps. |
| `makeRidges({ layers, seed })`, `vnoise`, `fbm` (`engine/ridges.js`) | Far mountains that fade into the haze: rings of jagged walls, each paler than the last, that follow the camera like a painted backdrop. Returns `{ group, tone(green, haze, light), toneBy(light, green, haze) }`. **Use `toneBy` with the place's own light** (`Q.light`; 29 November 2026): by day it is `tone` at full light; at night (`stars`) far land becomes a dark shape with no colour of its own, nearly the dark of the night's fog, each ring behind a little nearer the sky at the horizon (`glow` in the light overrides how dim). Xaymaca toned its headlands once with a fixed daylight, so they glowed pale green under the eclipse moon; Xaymaca and The Shark Papers now call `toneBy`, and `tests/ridges-night.mjs` fails any game that writes `tone(green, haze, 1)`. Option `arc: [from, to]` (radians, 0 is +x, PI/2 is +z; 22 November 2026) draws only that part of the ring, its ends sinking away, for a coast or a range seen on one side only; without it the ring is whole, as before (The Shark Papers: Saint-Domingue from the deck, the Blue Mountains from the quay). Moved from Nanny Town's `land.js` (22 November 2026); Nanny imports it from here. The owner asked for the new games' mountains to look as good, so Hutchinson, Rose Hall and The Shark Papers adopt it next. Optional `shape(x, z)` (22 November 2026): the unit direction of each point round the ring gives 0 to 1, scaling the ridge's height; at 0 it sinks out of sight, so a coast can keep its sea view clear. Used by Rose Hall (hills inland to the south, none over the sea to the north). |
| `auditReveals(Q, { groundAt, settle })` (`engine/audit-reveal.js`) | Runs every `Q.reveal[id]` of a place both ways and reports a moved or shown piece that rests on nothing (ground, or a real surface under or over it; from the side only when marked `userData.fixed`). Wire it into `?test=audit`. |
| `auditCloth(id, body, { poses })` | Finds an under layer that shows through its cover in each pose (skin, shirt, waistcoat, hair under a hat). The layer order is `CL_ORDER` in the file. It skips the joined mesh (`engine/joinbody.js`) and checks the pieces, so a normal run reads the same as one with `?nojoin` (22 November 2026). |
| `auditBodies(snap, people, { skip })` | People inside any solid shape, tested against the real triangles: merged shapes (a whole tree, a hut drawn as one shape), each copy of an instanced shape (a forest, rocks, far huts), spheres, lathes and rocks, not only plain boxes and cylinders. Each person is an upright cylinder (their height `h`, radius `r`, 18 cm for a grown-up, less for a child) cut by slices every 12 cm: a fault is a surface passing through the body, being enclosed by a shape, or standing inside a shape's outline at shin height (between a big tree's buttress roots, among a stool's legs). Leaf cards, see-through and unlit things, planes, thin small plants and the ground are left out; `skip(entry)` leaves out more (bushes someone hides in on purpose). `auditPlace` calls it for every standing person, along every walker's loop, and along `place.routes` (`[{ id, pts, loop, what, h, r }]`: followers, guides, people sent somewhere). `routeSpots` samples a route the same way. |
| `auditPeople(...)` | People standing in the same spot, or on a walker's path. `auditPlace` calls it. |
| `auditThrough(snap)` | Bushes, tree crowns and other leafy shapes that poke through a wall and show on both sides. Call it and report its lines with the rest. |
| `insideBoxFootprint(mesh, x, y, z)` | Whether a point is inside a mesh's own (rotated) box. A helper for the checks above. |

Show the results in a dev-only `?test=audit` view and expect 0 issues. Kendal's `main.js` ("the place audit") is the example.

## engine/placement.js: seats and walking routes

| Name | Use |
|---|---|
| `anchorSeat(model)` | Puts a seated person on their seat by the pelvis, not the toes. Set `model.userData.seatAnchor = { top, x, z, ry, lift }` (only `top`, the seat's height, is needed); `groundFeet` and the animation controller then call it every frame. The hip joint rides about 12 cm above the seat (scaled with the body). Works in the model's parent's space, so a seat can ride in a train. |
| `segmentHitsWall(a, b, wall, r)` | Whether a disc of radius `r` moving from `a` to `b` touches a wall rectangle `[x0, z0, x1, z1]`. |
| `slideWalls(from, to, walls, r)` | Moves from `from` toward `to`, sliding along walls instead of stopping. |
| `routeIssues(id, path, walls, r, loop)` | Lines for every leg of a walker's route that crosses a wall rectangle. |
| `furnitureRouteIssues(id, path, snap, ground, r, loop)` | The same against the real furniture boxes from `snapMeshes`, so a missing wall rectangle is still caught. |
| `walkRoute(a, b, walls, r, bounds)` | A short route round nearby walls, for people who follow the player. |

Seat placement bends the knees and keeps the feet at their clip angle. `engine/bone-pose.js` removes the previous correction if the mixer left it on the bone. The shared head turn uses the same guard through `lookBegin` and `lookEnd`.

For a seat with a solid base, set `seatAnchor.feetForward` to bend the lower legs toward the space in front of it. Set `seatAnchor.floor` to the standing surface under the feet when the seat is on a raised floor.

The slope adjustment in `groundFeet` uses the same guard for the thigh, knee and foot. It keeps the foot's clip angle when bending the leg to reach the ground, then tilts the shoe toward the slope as the mixer advances. The shared `jointTurnLimiter` slows sudden ankle turns relative to the body. Port Royal's crowd uses it relative to the chest to smooth the final head pose.

For a person walking up to a seat, `seatAnchor.settle` eases the body to the anchor. Supply the model's previous parent-relative position and yaw as `from` and `yaw`, the mixer time as `start`, and the number of seconds as `duration`.

## engine/follow.js: people who follow you, lead you, or are sent somewhere

One system for every game (owner's request, November 2026). Each game used to have its own copy; Kendal (Dawn), Melissa (Mum), Eventide (Gran), Nanny Town (Quamin, Mama, Phibba, the neighbours) and Garvey (people walking to their seats in the hall) now all use this module. Set a person up with one call and run `tick` once a frame for each person whose `n.fol` is set. All tuning is in `opts`.

| Name | Use |
|---|---|
| `follow(n, opts)` | Someone who comes with you. They walk in your footsteps `gap` metres behind (about 1.5; 1.3 for a small child) and `side` metres to one side when there is room, never closer than `space` (about 0.9; 0.8 for a small child). If you walk back into them they step aside, across your way. They stop a step after you and turn to face you, run only to catch up and only if the body has a Run clip, route round anything in the way, and if stuck or left far behind (`far`, 16 m) reappear at a free spot behind you, out of the camera's view when possible. `opts.path` keeps them on a path instead. |
| `lead(n, path, opts)` | A guide who walks `ahead` metres in front of you along a path (a list of `[x, z]`), within `min` and `max`. If you are more than `wait` metres away they stop until you are within `resume`. With `keepAhead`, the guide takes the first step, then waits when you pause or turn back. `maxSpeed` caps their walking pace. |
| `goTo(n, x, z, opts)` | Someone sent to a spot: round `world.walls` (or along `opts.route`, waypoints the audit has checked), then they stop, turn to `opts.face` and call `opts.done(n)`. |
| `stop(n)` | They stand where they are. Call it when the story says so, and when a chapter is left (`resetTransient`). |
| `tick(n, dt, world)` | `world = { px, pz, blocked(x, z, r), walls, bounds, others, talking, view, place(n) }`: where you are, where a person may not stand (walls, footprints of trees, huts, rocks, luggage), routes round furniture, other people (kept 0.5 m apart), the person you are talking to (they wait), the camera (for reappearing out of view), and `place(n)` to set the body's height on hilly land. Without `place` the tick sets x and z and leaves y to `groundFeet`. |
| `isFollowing(n)`, `isLeading(n)` | For the game's own code: a follower must not block you, so leave them out of the player's collision with people. A hint arrow can point at a leader. |
| `pathPoint`, `pathS`, `pathLen`, `pathSpots` | Path helpers; `pathSpots(path, s0, s1, side)` gives every spot on a path, for `place.routes`. |
| `watch({ space, behind })`, `drive({...})` | The `?test=follow` check: `drive` walks the player along a real route through the game's own clamp and update; `watch.sample` each frame records a follower inside the personal space, inside something, more than `behind` metres away for over 2 seconds, or a guide that stands still while you wait near them. `watch.spots(n)` gives every place they stood, for `auditBodies`. |

## engine/ambient.js: background life (people who are not in the story)

The owner, November 2026: "too much standing around looking like zombies in most games, we need some moving around and such". Every background person (anyone who does not move the story in the current step) gets a behaviour from this module instead of standing on `Idle`. A behaviour is plain data, so it can sit in a place file next to the person:

```js
import { createAmbient, ambientTest } from '../../../engine/ambient.js';
const life = createAmbient({ walls: P.walls, bounds: P.bounds, blocked, keepOff: () => storyPaths(stage), seed: 7, phone: isPhone });
life.add(n, { kind: 'wander', area: [x0, z0, x1, z1] });            // n = { id, x, z, m, ctl }, the same person engine/follow.js uses
life.add(a, { kind: 'chat', group: 'well', at: [12, 4] }); life.add(b, { kind: 'chat', group: 'well' });
life.add(c, { kind: 'work', between: [[3, 2], [8, 2]], show: (n, on) => { crate.visible = on; } });
// every frame, after the player moves:
life.tick(dt, { px: state.x, pz: state.z, story: storyPeople, talking: talkWith, view: { x, z, yaw } });
```

**Behaviours** (`spec.kind`):

| Kind | What they do | Spec |
|---|---|---|
| `wander` | Short walks between a few points, or to random free spots in an area, round walls (`walkRoute`) and solids (`blocked`), paced so the feet do not slide; pauses of a few seconds to idle, glance about or look at you. | `pts: [[x, z], ...]` or `area: [x0, z0, x1, z1]` (or `reach` metres round where they stand), `pause: [2, 6]`, `speed`, `idles`, `min`, `max` (leg length) |
| `chat` | Two to four people (same `group`) in a small ring facing the middle, taking turns to talk (mostly the one who has been quiet longest) while the others listen and look at the speaker; an odd laugh or nod after a turn; a look at you now and then when you come near. | `group`, `at: [x, z]` (lays the ring out; without it they face the middle of where they stand), `ring` (radius), `talks` The ring's first turn is a greeting (17 November 2026): one of them raises a hand (`Greet`, once) and the others nod, the first time you are within 16 m, where the game ships `Greet` and the scene is not a sad one. `Angry` is for arguments only and is in no mix. |
| `work` | A loop at a spot: a work clip, a short rest, a glance, again. With `between` they carry between two points instead: `PickUp` at each end, `Carry` there and `Walk` back, and `show(n, holding)` to show or hide the load. | `clip` or `clips`, `once`, `work: [5, 10]`, `rest: [1.5, 3.5]`, `face`, or `between: [[x, z], [x, z]]`, `walk`, `pick`, `idle`, `back`, `show`, `prop` |
| `sit` | On a seat: `SitIdle` and its variants in turn (a held pose such as `SitPoseM` only for a few seconds), `SitTalk` in turn with a neighbour in the same `group`, looking at the neighbour or about. | `seat: { top, x, z, ry }` (sets `seatAnchor`) or a seat the game set, `group`, `clips`, `sadClips`, `every` |
| `watch` | Stands looking toward a point of interest with small shifts of stance, another idle or a look round every few seconds, and now and then a reaction. | `at: [x, z]`, `react: ['Clap', 'Point']`, `every: [4, 8]` |
| `errand` | Walks from `from` to `to` carrying something (`walk: 'CarryBagWalk'`), waits, walks back. With `drop` they put the load down at `to` and pick it up again at `from`. | `from`, `to`, `walk`, `idle`, `back`, `wait: [3, 8]`, `drop`, `pick`, `show`, `prop` |
| `play` | A child runs between spots in an area, stops for a cheer, a clap or a laugh, and chases another child (`chase`). Within 6 m of you they walk instead of run, within 4 m more slowly still, and they never come into your personal space. | `area`, `chase` (another person), `run`, `joy` |

**What every behaviour gets:**

- **Variety.** Each person has a seeded random stream: a random start time and speed (0.88 to 1.12) on every looping clip, so nobody moves in step; idle variants in turn; their own walking speed (90 to 110 %, and the square root of their size for a child). Men get `WalkM` and `TalkM1`, `TalkM2`, `Talk2` when `n.sex === 'm'`; women `Talk1` to `Talk3` when `n.sex === 'f'`.
- **Varied idles** (29 November 2026). When a game names only the plain idles for someone (`idles: ['IdleM']` was given to 57 people, who stood like statues), `widenIdles` rests them in turn on the plain idle, a turn of the head, the plain idle again, and in a lively scene a light cheerful idle (`HappyIdle2`); a man also swaps between `Idle` and `IdleM`. Only clips the game ships; never a look round (`NOT_IDLE`); the old keep `OldIdle` with a turn of the head; someone holding something gets no cheerful idle; a sad scene keeps its sad idles. A game that wants one pose held writes `fixedIdle: true`. `ArmsFolded` was tried and left out: on our bodies the arms cross at the collarbone, like hugging the shoulders.
- **`life.cue(n, clip)`** (29 November 2026): the story makes a background person do something now (Air Jamaica's caption "The crew wave."). They stop, play the clip once and take up their own life when it ends; false when the body lacks the clip. For a look scene, `engine/lookshot.js` `cast` does the same for the people in the shot (with `hold(on)` to pause their background life meanwhile).
- **Heads.** After the mixer, the neck and head turn toward you when you are within `look` metres (5) and in front of them, toward the speaker in a chat, toward a neighbour, a point of interest or a random glance; never more than `lookYaw` (1.05 rad) and never round to look behind them; eased in and out. A small nod is a head pitch.
- **Personal space.** Nobody steps closer than their two radii plus 10 cm to another ambient person, closer than `space` (0.8 m) to you, or closer than `storySpace` (1 m) to a story person, unless the step takes them further away. Walkers bear right to pass each other, wait a moment, then one steps back out of a narrow way; someone you walk into steps aside; nobody steps into a wall rectangle, the bounds or anything `blocked(x, z, r)` says is solid.
- **No slide.** Any walking clip (Walk, WalkM, Run, Carry, CarryBagWalk, CarryHeadWalk...) is paced from the body's own stride (`strideOf`), and speeds are kept inside the range a clip can be paced to. They turn round on the spot before setting off backwards, and slow down on sharp bends.
- **The story first.** `keepOff` (an array, or a function of the stage) lists story paths `{ pts: [[x, z], ...], w }` and spots `{ at: [x, z], r }`: nobody picks a goal or pauses on them, and someone held up on one steps off at once. Pass the story people of the step as `story` in the tick (or `opts.story()`): goals keep clear of them. `life.hold(n)` hands a person to the game (a talk, a cut scene): they stop and their clips are the game's until `life.hold(n, false)`. The person you are talking to (`talking`) stops and turns to you.
- **Mood.** `life.mood('lively' | 'calm' | 'sad')`. Calm is a little slower with longer pauses. Sad is slower still, with no laughing, cheering or children's games (children walk about quietly), `Sad1` and `Sad2` as idles, `SitDisbelief` among seated clips, quieter talk, and `MOODS.sad.hide` (40 %) of the lively people (wanderers, children, chat groups) go away, but only while the camera (`view`) cannot see them go. Give `spec.stay: true` to keep someone. Nobody is ever frozen.
- **Phones.** One shared tick. Every 0.25 s each person gets a level by distance from you: full detail within `full` (14 m; 10 with `phone: true`) for at most `maxFull` people (14; 8), mixer, grips and feet every `midEvery` frames (3; 4) out to `mid` (30 m; 22 m), every `farEvery` frames (8; 10) beyond, a light copy beyond `far` (55 m) when the person has `n.lo` (its own `animate()`d body: it gets the same position, turn and clip), and hidden beyond `cull` (off by default). Heads turn only at full detail. Walking and choosing go on for everyone, so nobody is caught frozen when you turn round.

**The system owns its people's bodies:** the tick sets `n.x`, `n.z`, `m.position.x` and `z` (or calls `opts.place(n)` on hilly land), the turn, and updates the mixer (`ctl.mx.update`, `ctl.tick`), `gripTick` and `groundFeet` for each of them. Leave ambient people out of the game's own mixer, `groundFeet` and walker loops, or set `mixers: false` / `ground: false` and do those yourself.

| Call | Use |
|---|---|
| `createAmbient(opts)` | `walls`, `bounds`, `blocked(x, z, r)`, `keepOff`, `story()`, `seed`, `mood`, `phone`, `place(n)`, and any setting above (`full`, `mid`, `far`, `cull`, `maxFull`, `midEvery`, `farEvery`, `r`, `kidR`, `space`, `storySpace`, `walk`, `run`, `look`, `lookYaw`, `still`, `mixers`, `ground`). `stride(n, clip)` replaces `strideOf` (tests). |
| `life.add(n, spec)` | Gives a person a behaviour (`spec.kind`, or a string such as `'wander'`). A body smaller than 0.88 counts as a child (`spec.kid` to say so). |
| `life.tick(dt, world)` | Once a frame. `world = { px, pz, story, talking, view }`. |
| `life.mood(name)`, `life.hold(n, on)`, `life.respec(n, spec)`, `life.remove(n)`, `life.clear()` | Scene mood; hand a person to the game; change what someone does where they now stand (a child the story moves to a hiding place stops wandering: `{ kind: 'watch', at }`); take a person out; empty it when a place is left. |
| `life.issues()` | Setup faults before anyone moves: a spot inside a solid or on a story path, no way between the two ends of an errand, a clip the game does not ship, a clip that shows a held thing (Carry, CarryIdle, CarryBagWalk, CarryHead..., Drink, Write, PlayGuitar, PlayPiano, Rifle...) with nothing in the hand (grip one, `show`, or `prop`), a seated behaviour with no seat or a standing one with a seat, a chat group of one or of more than four. |
| `ambientCheck(life, opts)`, `ambientTest(life, opts)` | The engine side of `?test=ambient`, below. |
| `onKeepOff(list, x, z, r)` | Whether a spot is on a story path or spot. |

**The check, `?test=ambient`.** `ambientCheck(life, { seconds: 60, dt: 1 / 30, route, stops, start, story, view, still: 12 })` runs every ambient person for a minute without drawing, with the player walking `route` (stopping at `stops`, and at people, as the game's collision does) or standing at `start`, and returns `{ lines, stats }`. A line is: **inside** (standing in a wall, the bounds or a blocked spot), **overlap** (two people closer than their two radii, or someone walking into the player), **slide** (walking more than 25 % off the clip's paced speed for over 0.3 s, moving on a standing clip, or walking sideways), **still** (in a lively scene, an idle clip with no step, turn, clip change or head turn for longer than `still` seconds), **story** (standing on a story path or within 1 m of a story person for over a second), plus every `life.issues()` line. `ambientTest` returns the report as text starting `AMBIENT <count>`; expect `AMBIENT 0` in every place. A game wires it like `?test=audit`: build each place, add its people, call `ambientTest(life, { route: <the way a child walks through the place>, story })`, and print it in `#autolog` and `document.title`. `tests/ambient.mjs` runs it on a small fake yard with every behaviour (`npm test`). It also reports two people within 2.5 m who play the same clip at the same moment of it for more than 3 s ("in step"), since they move like one machine.

## engine/story.js: who moves the story, the hint arrow, and what the player carries

One system for goals, talk targets, speech marks, the hint arrow and the player's hand (owner's rules, November 2026; `docs/STANDARD.md`, "Story flow"). Before it, every game had its own copy of `GOALS`, `TALK_TARGETS`, `NEXT_AFTER_TALK`, `wantsTalk`, `onTalked`, `NUDGE` and `nudgeTarget`. A game moves to it **one step table at a time**: the story only owns the stages in its table and goes idle for the rest, so the old code keeps running there.

**A step** is plain data:

```js
const STEPS = {
  60: { goal: 'Talk to Gran and Mr. Clive.', needs: { talk: ['gran6', 'clive'] }, next: 61 },            // goal shows "0 of 2" by itself
  61: { goal: 'Take water to the nurse.', needs: { do: [{ id: 'water', n: 2, carry: 'bucket' }] }, next: 62 },
  71: { goal: 'Look around the memorial.', needs: { do: ['board', 'monument'] }, explore: true, next: 72 },
  51: { goal: 'Look at the house.', needs: { go: ['house'] }, optional: ['tree', 'wire'], next: 52 },
  65: { goal: 'The night is long.', wait: true },                                                        // a timed scene: no arrow
};
```

| Field | Meaning |
|---|---|
| `goal` | One short sentence, or a function of `{ n, of, got, stage }`. When the step has more than one thing to do, `: n of m.` is added (or put `{n}` and `{of}` in the text where you want them). |
| `needs.talk` | People whose whole first talk moves the step on. |
| `needs.do` | Things to do: an id (once) or `{ id, n, carry }`. Each needs a visible change (`shows`). `carry` names the item drawn in the hand (`options.items`). |
| `needs.go` | Places to walk to. Arriving is the visible change. |
| `story` | Who moves this step (default: `needs.talk`). Everyone else is flavour in this step, including people needed later. |
| `any` | Any order (the default). `false`: one need at a time, in the listed order. |
| `explore` | A look-around step: the arrow waits 5 s instead of 2.5 s. |
| `optional` | Things you may do that never count and never get the arrow (Melissa's tree and wire). |
| `at` | Where a need is when the game's `where()` does not know it: `{ id: [x, z] }` or a function. |
| `shows` | `{ id: (n, of, restoring) => ... }`: the visible change for a `do` need. Or `story.shows(id, fn)`. |
| `flavour`, `after` | Lines for this step only: flavour people, and story people whose part is done. |
| `next`, `end`, `wait` | The stage that follows (or a function), the last step, a timed scene or card with nothing to point at. |

**`createStory(options)`** returns the story. Options: `steps`, `where(id, kind)` (a person's or thing's `[x, z]` in the current place, or null), `player()`, `route(target, player, stage)` (the next point on the way: Port Royal's `nudgeStep`, Eventide's gate and veranda steps), `advance(next)` (the game's own `setStage`), `onStep`, `onGoal(text)`, `onArrow(id)` (once a step, when the arrow first shows: pop the goal open), `flavour: { id: [lines] }` (short lines, cycled; a value may be a function that returns them, so a game's `LATER` can be wrapped as `() => LATER[id](story)`), `meet: { id: [lines] }` (a full flavour talk played once, so Kendal's unreachable `TALK` entries can play), `names: { id: 'Mass Dudley' }` (for the check), `items`, `delay` (2500), `exploreDelay` (5000), `near` (2.2 m).

| Call | Use |
|---|---|
| `sync(stage)` | From the game's `setStage`. Enters the step if the table has it, else the story goes idle. |
| `owns()`, `has(stage)` | Is the current stage the story's; is this stage in the table. While idle every question below returns null or false, so the game's old code decides. |
| `talk(id)` | What a talk should do now: `{ kind: 'story' }` (play their step talk, then `done(id)`), `{ kind: 'meet' }` (their one-off flavour talk), `{ kind: 'flavour', line }` or `{ kind: 'after', line }` (one short line that changes nothing; `line` is null when the table has none, so use the game's `LATER`). |
| `done(id, k)` | The player did a need (a whole first talk, a task, arrived). Counts only for a current, unfinished need, calls its `shows`, sends `onGoal` with the new count, and after the last need calls `advance(next)`. |
| `marked(id)` | Gold talk mark: only unfinished talk needs of this step (in an ordered step, only the next one). Use it in `bubbleTick` in place of "every person". |
| `isStory(id)`, `needs(id)` | Is this person a story person now; is this id an unfinished need now (use it for `wantsTalk` and an action's `on()`). |
| `goal()`, `count()` | The goal text with its count; `{ n, of }`. |
| `tick(now, quiet)` | Once a frame. `quiet` is the game's old test (no talk, card, cut scene or fade). Returns `{ show, id, kind, x, z, final, target }`: the arrow shows once 2.5 s of quiet time have passed since the step began (5 s explore), whether or not the child is moving; it points at the nearest unfinished need, moves to the next one at once when one is done, and hides within `near` metres (`near: true`) so the talk button takes over. A count going up does not restart the wait. |
| `pick()` | The need the arrow would point at, without the timer. |
| `save()`, `restore(s)` | `{ stage, got, met }` in the game's save; `restore` calls each `shows` again with `restoring = true`. |
| `arrowPose({ dx, dz, yaw, ndc, W, H, final })` | Where the `#nudge` element goes on screen and its label ('Here!', 'This way', 'Turn around', 'Look up', 'Look down'), the same rule every game copied. Bog Walk's `placeNudge` can still move it off words and buttons. |

**The helper guide on the ground: `engine/guide.js`.** Every game shows the way with `createGuide({ scene, camera, ground, eye })`, not with words on the screen. Once a frame call `guide.point(now, { x, z, tx, tz, final })` (the next step on the way, and the goal) or `guide.hide(now)`. A gold arrow lies on the ground a few steps ahead, low in the view whatever the pitch and field of view, leaning toward the way to go but never off the side of a narrow phone screen, and it points along the way to go (back toward the player when the goal is behind). It never lies past the goal or inside a wall or counter ahead (a ray a few times a second). A gold ring pulses on the ground round the goal. Near the goal and in view the arrow goes and the ring stays, until the talk or action button takes over. The `#nudge` element stays hidden; `arrowPose` is kept only for old tests. In dev builds `window.__guide.state()` says what is shown (`build/guidetest.cjs` style tests read it). Owner request, 16 Nov 2026: no "Here!" word, an arrow on the ground that points the way.

The arrow checks how far the floor is open ahead (so it never lies inside a wall) against still, solid scenery only: people, instanced forests and effects are never tested, and a big still mesh (the ground, a merged street) is tested through a 2 m grid of its triangles built once, so only the triangles under the ray are tried. At most about twelve checks a second while turning, five while not. Before this (19 November 2026) it tested every person on screen nearly every frame while you walked, which made walking sluggish in Port Royal and Nanny Town while standing by a person (arrow hidden) was fine.

**`createCarry({ camera, body, side, slot, grip, gripOpts, view, fit })`** is the player's hand. `carry(item)` takes the item from where it was (a pile goes down by one) and shows it on the camera at `slot` in first person, or in the grip of the player's body in third person (`engine/grip.js`). `place(item, spot)` leaves it where it goes (`spot` is an Object3D or `{ parent, at, ry, scale }`). `view('first' | 'third')` moves a held item to the other hand slot, `drop()` lets go, `holding()` says what is held, and `issues()` checks the item's visibility, attachment and scale.

With `fit: true`, the first-person item keeps its world scale and fits in the bottom corner on the side of `slot`. Call `fitView()` after the camera projection changes on resize.

**`checkFlow(story, opts)`** and **`flowTest(story, opts)`** are the engine side of `?test=flow`. For every step, in a dry copy that changes nothing in the scene, it fails: more than one thing to do and no count in the goal; an arrow with no target, or one that points at something not needed now (an optional action, a done one); an arrow that does not move to another unfinished need when one is done; a `do` need with no `shows`, or a `carry` item not in `options.items`; an arrow later than 3 s (5 s explore) while the child keeps walking; a story person not in the place; a step with needs and no `next`, or with no needs and not `wait` or `end`; and a flavour or meet line that uses "first", "come back", "go and", "go to", "talk to", "then" or "go back", names another person (`options.names`), or has an em dash. `opts.place(stage)` brings the step's place in so `where()` knows it, `opts.start(stage)` is where the player stands when the step begins, `opts.only` limits the stages. `flowTest` writes the lines and `FLOW <n>` into `#autolog`. Wire it inside `if (__DEV__)`; the public build leaves it out. Unit tests: `tests/story.mjs` (run by `npm test`).

**Switching one table.** In the game's `setStage`, call `STORY.sync(stage)`. Where the game asks "does this person move the story?" (`wantsTalk`), "should this person have a mark?" (`bubbleTick`) and "where does the arrow point?" (`nudgeTarget`), ask the story first when `STORY.owns()` and fall back to the old code otherwise. When a talk ends with the whole first talk heard, call `STORY.done(id)`; in an action's `go()`, call `STORY.done(actionId)`. Then move one stage at a time from `GOALS` and `TALK_TARGETS` into the table and delete the old rows.

## engine/skinprobe.js: how dark a face really looks (dev only)

`skinProbe(renderer, scene, body)` turns a posed person in the scene to four headings, renders each face in the game's own light from 70 cm, and reads the forehead and cheeks. It returns `{ rgb, lo, hi, each }` (0 to 255 as drawn). Wire it as `?test=skin` and compare with the target in `docs/PIPELINE.md`, "Skin". Used by Kendal, Marcus Garvey and Port Royal (Tivoli has a local copy in `games/tivoli/src/checks.js`).

## engine/colours.js: old character colours

`model()` in `engine/loader.js` calls `repairLegacyVertexColours(gltf)` on every load. A character whose scene is not marked `vertexColorSpace: linear` (an older export, made linear twice) has its vertex colours mended once; marked files, scenery and textures are left alone. Nothing to call by hand. To fix a packed body for good, use `tools/people/fix_colours.mjs` (`docs/PIPELINE.md`, section 5).

## engine/input.js: keys and focus

| Name | Use |
|---|---|
| `useInteractionKey(e, action)` | On keydown: E, Enter or Space runs `action()` (talk, use), unless a button, link or text field has focus. Returns true if it acted. |
| `releaseOnBlur(keys, pointers, onRelease)` | Clears held keys and touch pointers when the window loses focus or the page is hidden, so the player does not keep walking. |

Every game and the template import it.

## engine/locomotion.js: the player's visible walk

`updateWalk(model, dx, dz, dt)` drives a visible walking body from the distance it really moved this frame: it turns the body to face the way it went, plays `WalkM` at a speed that fits, and rests when it stops. Port Royal uses it for Lewis Galdy (`?test=walk`).

## engine/loft.js: smooth animal bodies

`loftSkin(rings, sides, ref)` makes one smooth mesh along a curved centreline from rings `[x, y, z, width, height, topColour, bottomColour]`, so a neck and a chest never show end caps where they meet. Kendal and Hurricane Melissa use it for animals (`props.js`).

## engine/ui-audit.js: text overlap

`contentsOverlap(a, b)` says whether the painted text of two elements overlaps (`contentRects(el)` gives the rectangles, clipped to scrolling parents and closed `<details>`). Bog Walk's layout test uses it, and `tests/ui-audit.html` checks it (`docs/TESTING.md`). Other games have their own layout checks in `main.js`.

## engine/checks.js: every automatic check at once (dev only)

`checkAll(adapter, tables)` runs the shared gameplay, continuity and quality checks (journal, links, a11y, keys, chapters, steps, map, faces, budget, autoplay, camera, rule4, sound, continuity, errors) and prints `ALL <n>` into `#autolog`. The adapter's hooks and each check are in `docs/TESTING.md`, section 7. The rules are also exported as plain functions (`continuityIssues`, `itemIssues`, `lightIssues`, `ageIssues`, `gridReach`, `reachIssues`, `boundsIssues`, `stuckIssues`, `cameraIssues`, `resumeDiff`, `journalIssues`, `levelIssues`, `soundRefIssues`, `budgetIssues`, `clipIssues`, `intenseIssues`, `faceIssues`, `watchErrors`, `watchAudio`) and the shared tables `BANNED` (rule 4 clips), `BUDGET` and `SOUNDS`; `tools/lint_content.mjs` and `tests/checks.mjs` use the same functions.

`engine/ui-audit.js` also has `tapTargetIssues(root, 44)`, `contrastIssues(root)` (WCAG AA), `focusOrderIssues(root)` and the colour helpers `parseColor`, `contrastRatio`, `contrastNeed`, `blend`.

## engine/vehicles.js: railway vehicles

Track, steam engines, coaches, carriages, wagons, a platform and smoke, built from boxes, cylinders and turned shapes with sides painted in code. It was Kendal's `trains.js`; Kendal 1957 and Bog Walk 1904 now both use it, and a new game with a railway should too, instead of copying the file. A game calls `makeVehicles` once with its own texture and material helpers, so each game keeps its own textures and caches. The game's own `src/trains.js` is then one line:

```js
import * as gfx from './gfx.js';   /* T, cv, grain, std, solid, mesh, box, cyl, plane, grp, rng, batchStatic (Kendal's gfx.js has them all) */
import { makeVehicles } from '../../../engine/vehicles.js';
export const { RAIL_TOP, TM, rails, railsCurve, wheel, spin, woodCoach, dieselLoco, steamLoco, carriage1845, wagon, platform, makeSmoke } = makeVehicles(gfx);
```

Trains run along x and face -x; every vehicle has its floor at y = 0 (platform height), so the rail tops are at `RAIL_TOP` (-1.1). `spin(train, dx)` turns the wheels as a train moves; `makeSmoke(scene)` is a pool of steam puffs (`emit`, `tick`, `clear`); an engine's `userData.chimney` is where the smoke comes out.

| Builder | What it is | Fits |
|---|---|---|
| `steamLoco('early')` | a 2-2-2 with one big pair of driving wheels and a tall chimney, after the 1845 *Projector* | the 1840s and 1850s |
| `steamLoco('late')` | a 4-4-0 with outside cylinders, a roofed cab and a coal tender | the 1890s to the 1910s (Kendal's 1890s chapter, Bog Walk's 1904 special train) |
| `carriage1845('first' or 'third')` | four-wheel carriages | the 1840s to about the 1880s |
| `wagon()` | a four-wheel goods wagon with slatted sides (for bananas) | the 1880s on |
| `woodCoach(n)` | a wooden bogie coach, numbered n, maroon with cream lining, "J. G. R." | Kendal's 1957 train |
| `dieselLoco()` | a 1950s diesel | the 1950s |
| `rails(len)`, `railsCurve(R, a0, a1)`, `platform(...)` | track on ballast, a curve, a platform with a canopy | any time |

The shapes and colours are general pictures, not copies of a photographed engine (see `docs/games/kendal.md`). Kendal's dev model viewer (`?shot=model&m=late`, and `diesel`, `coach`, `early`, `first`, `third`, `wagon`) shows each one on a piece of track.

## engine/boats.js: boats and ships (17 November 2026)

`rowBoat(o)` builds an open clinker-built boat in code: overlapping planks with a real step at each lap, a keel, stem and stern posts, a transom, ribs, a gunwale with a rubbing strake under it, risers, thwarts with knees, bottom boards, thole pins (wooden pegs: metal rowlocks came later), two oars, a rudder with a tiller, a coil of rope and a bailer. It fits a harbour boat from the 1600s to the 1900s and carries no name or number.

- The bow is at +x and the bottom of the keel is at y = 0. Give it `L`, `beam`, `depth`, a `wood` material for the planking (its texture runs keel to gunwale on u, so a plank texture with one plank per strake fits) and a `timber` material.
- Cost: three meshes (planking, timber, small things), about 6,500 triangles. `oars: 'rowing'` adds one mesh for each oar so they can swing: call `rowStroke(boat, phase, pulling)` each frame. `oars: 'shipped'` lays them in the boat at no extra cost.
- `mask: true` adds an unseen lid at the gunwale that writes depth only. Set `renderOrder = 2` on the sea mesh and the sea is never drawn inside the boat, however low the boat sits or the waves rise. The boat can then have a real, deep inside instead of a false floor.
- `userData` gives `seatTop`, `thwarts`, `boards` (the height of the bottom boards, for putting loads in) and `halfAt(x, y)` (half the inside width there).
- Port Royal uses it three times: the boat that rescues Galdy, the boat on the beach and the ship's boat in Ned's story.

**More boats (17 November 2026).** Four more builders share one vertex-colour material, so each is one or two draw calls and a row of them merges in `batchStatic`:

| Builder | What it is | Cost |
|---|---|---|
| `dugOut({ L, beam, depth, wood, seats, gear })` | a canoe cut from one log: pointed ends that curve up, solid end decks, adze marks inside, a seat board, two paddles, a calabash bailer and a painter (rope) at the bow. Jamaican fishermen used these from Taino times into the twentieth century | 2 meshes (the log on `wood`, the gear), about 3,800 triangles |
| `shipLifeboat({ L, beam, depth, side, deck, davitX, cover, davits })` | a ship's double-ended lifeboat of the 1920s to 1950s in radial davits: white hull with seam lines, varnished gunwale and rubbing band, grab lines in loops, a laced canvas cover (or thwarts when open), falls and blocks | 1 mesh, about 3,500 triangles |
| `steamer({ L, beam, style })` | with `style: 'packet'`, a coastal passenger steamer of the 1880s modelled on photographs of the *Yarmouth* (black hull, plumb stem, a high forecastle for about a third of her length with a small white wheelhouse and the foremast on it, one tall thin funnel amidships with dark cowl ventilators, a long white deckhouse to the stern with a railed boat deck, two low houses and three boats a side); otherwise a three-island cargo steamer of about 1900 to 1925: forecastle, bridge deck and poop, hatches in the well decks, white house and wheelhouse, a plain black funnel with a steam pipe, cowl vents, two masts with derricks and rigging, lifeboats, portholes, anchors | 1 mesh, about 4,400 triangles |
| `schooner({ L })` | a wooden two-masted trading schooner with her sails furled, bowsprit, deckhouse, hatch, a boat on deck and rigging | 1 mesh, about 1,500 triangles |
| `sideWheeler({ L })` | the *Shady Side*, a white side-wheel passenger steamboat of New York Harbor (1873), after James Bard's painting of her: guards, two decks of cabins, awning, pilot house, tall black funnel, paddle boxes, walking beam (51.2 m) | 1 mesh, about 5,500 triangles |
| `steamYacht({ L })` | the *Kanawha*, a white three-masted steam yacht (1899), after a photograph of her: clipper bow and bowsprit, counter stern, low dark deckhouse, one funnel, bridge awning, boats on davits (63.5 m) | 1 mesh, about 3,700 triangles |

- All face +x. The canoe lies on y = 0; the lifeboat's keel is at y = 0 with its davits standing at `deck` on the inboard side (`side` 1 means the ship's side is toward +z); the two ships float with the waterline at y = 0.
- **Rule 3:** none of them carries a name, number, flag or company colours. The funnel is plain black. The two named ships are each shaped from a picture of that ship (sources in `docs/games/garvey.md`); the yacht's buff funnel is an assumption and is marked as one in the code.
- `paintKit()` is the small helper they use (boxes, cylinders, rods, tubes, merged into one mesh with vertex colours). It is exported for other small code-built things: Windrush's porter's barrow uses it.
- Used by Port Royal (the fishing canoe on the spit), Hurricane Melissa and Bog Walk (`dugOut` in `detail.js`), Windrush (the ten lifeboats on the ship, and `lifeboat` in `scenery.js`) and Marcus Garvey (the ships out in the harbour in chapter 5). To look at them alone: `node build/vehicles/viewer2/shoot.mjs <outdir> 'B.dugOut|front34,top'` (any `B.` builder from `engine/boats.js` or `R.` builder from `engine/roadcars.js`, with options as JSON after a second `|`).

## engine/helicopter.js: one helicopter (22 November 2026)

`makeHelicopter()` (a general twin-engine utility shape, olive with a pale band, no weapons, nose toward -x; a stand-in, not one aircraft), `spinRotors(H, dt)`, `flyAlong(H, A, B, k)` and `rotorSound()` (a low rotor thump; `level(v, tc)`, `stop()`). Used by Hurricane Melissa (the relief flight; its model moved here from `games/melissa/src/main.js`) and Tivoli (over the May 2010 street scene). Melissa's rotor sound is still its own bed in `games/melissa/src/sfx.js`, because its sound check measures that bed: move it to `rotorSound()` when that file is next touched.

## engine/roadcars.js: cars, a bus, a van and lorries (17 November 2026)

Road vehicles with a detailed look at a low cost. Each is drawn from its side outline (the wheel arches cut out of it), pushed out to its width with rounded edges, and leaned in above the waist. Then come wheels with a tyre, a rim and a hub cap, glass, bumpers, a grille, lamps, door lines, handles, mirrors and wipers.

| Builder | What it is |
|---|---|
| `saloonCar({ colour, era })` | a four-door car. `era`: `'1960s'` (small and round, chrome), `'1970s'` (three boxes, chrome bumpers), `'1980s'` (the same with dark bumpers), `'modern'`. `L` and `W` may be given |
| `bus({ colour, band, L })` | a single-deck town bus of the 1960s to 1980s with a front door on the left. `userData.sign` says where a game may put its own route sign |
| `van({ colour, stripe, L })` | a small forward-control panel van |
| `lorry({ colour, body, bodyColour, L, axles })` | a forward-control lorry. `body`: `'tank'` (bands, a hatch, a ladder, an outlet, a hose), `'fire'` (lockers with shutters, a pump panel, a ladder, a hose reel, a red lamp) or `'flat'` |
| `deckerBus({ colour, band, L })` | (17 November 2026) a half-cab double-deck bus of the late 1940s and 1950s: the driver's cab on the right beside the bonnet and upright radiator, a wing over the left front wheel, the upper deck over the cab to a rounded dome, an open platform at the back on the left with the stairs and a pole, a band between the decks, twin rear wheels. `userData.sign` says where a game may put its destination blind. About 3,100 triangles |
| `bonnetLorry({ colour, L })` | (17 November 2026) a bonneted lorry of the 1940s and early 1950s: a long louvred bonnet, an upright grille, rounded front wings with lamps beside the grille, running boards, a cab with a split windscreen, a wooden stake body with headboard and tailboard, twin rear wheels. About 3,600 triangles |

- **Cost: two draw calls a vehicle**, however much detail it has: everything painted is one mesh with vertex colours (`PAINT`), all the glass is a second mesh (`GLASS`). Both materials are shared by every vehicle, so a game's `batchStatic` merges all the parked vehicles in a place into the same two meshes. A car is about 2,900 triangles, the bus 3,100, a lorry 4,600.
- **Rule 3:** nothing carries a maker's badge, a name, a number or a livery. Number plates are blank. The caller gives the colours and adds any sign it has a source for.
- Vehicles face +x and stand on y = 0. Jamaica and Britain drive on the left, so the driver sits on the right (+z) and the bus door is on the left (-z).
- Used by Eventide (cars, the No. 43 bus, the fire engine, the meal van), Hurricane Melissa (the car, the water truck) and Windrush (the cars, and from 17 November 2026 the double-decker in Brixton and the lorry in Kingston). To look at them alone: `node build/vehicles/viewer/shoot.mjs` (a small viewer page kept in the git-ignored `build/` folder) writes pictures to `build/vehicles/kit/`.

## Still inside Port Royal, ready to move next

These systems are general but still live in `games/port-royal/src/main.js`, because they read Port Royal's UI and state directly. When a second game needs one, move it into `engine/` and pass the game's details in as options:

- **Conversation system**: `startConvo`, `showStep`, choices with `ok: true`, `unlock` on a line, speaker animation (`speakerModel`), the talk badge (`TB`, `BUBBLE`, `setActionButton`) and turning to face the player (two `TICKS` hooks).
- **Actions**: the `ACTIONS` list and the nearest-action picker.
- **Journal and goals**: `JOURNAL`, `unlock`, `renderJournal`, `showGoal`, the goal box that folds away.
- **Chapters and saving**: `CHAPTERS` (each with `go`, `done`), `chapterFade`, `saveGame`, the Reset button.
- **Movement and controls**:
  - the keyboard, touch joystick (resting outline) and drag-to-look code;
  - `padRead` for game controllers;
  - the `MV` easing (walking speeds up and slows down smoothly);
  - wall sliding;
  - mouse-only tap-to-walk;
  - the `clampPos` pattern (bounds per place, then collision circles and boxes).
- **People who stroll**: `STROLL` routes, stopping when the player is near, and later-visit lines (`MORE`, `NS_MORE`, `npcTalk`, `nsTalk`).
- **Test harness**: the `?shot=` views and the `?auto=` autoplayer.

`games/_template/src/main.js` has small, self-contained versions of movement, talking and the frame loop, so a new game can start without pulling these out first.

## engine/grip.js: hands that hold things, arms that clear the body

| Name | Use |
|---|---|
| `grip(model, 'Right', item, { handleY, scale, yaw, lift })` | Closes that hand into a fist, hangs the item from the fist by its handle (upright whatever the hand does) and lifts the arm `lift` radians away from the body so the item clears the hip, thigh or skirt. Pose the mixer once first. |
| `spreadArms(model, angle)` | Holds both empty arms a little further out, so hands do not sink into a wide skirt or a jacket. |
| `lapHands(model)` (inside `animate()`, every frame) | Keeps every fingertip and wrist outside the skirt, the trousers, the lap and the waist, in any clip. It reads bone positions from the world matrices it brings up to date itself, once for the whole skeleton and again for the arm after each push, not with `getWorldPosition()`, which worked the whole bone chain out again for every fingertip: with a crowd that took most of each frame, and the Emperor's Arrival audit ran past ten minutes (24 November 2026). The poses are the same as before, checked bone by bone. |
| `gripTick(model)` | Call every frame after the mixer update for any model with `userData.grips`. It restores the mixer's last pose before correcting each arm. The item's grip takes over from the standing arm spread while the hand is full. |
| `steadyLoad(model, item)` | A hand that steadies a load on the head (18 November 2026: Miss Cleo's hand waved beside her basket). As the CarryHead clip fades in and the hand rises, the reach (`reachTo`) brings the palm onto the load's rim on that side. Kendal, Melissa and Windrush call it where they put a load on a head. `auditHeld` reports a raised hand more than 5 cm from the load. |

**A hand that holds a hanging thing does not gesture** (17 November 2026, rule 10). `grip()` works out whether the item hangs below the hand (more of it below the handle than above: a case, a basket, a bucket, a lamp, a bag) or is held up (a flag, a palm frond, a cup); pass `hangs: true` or `false` to say so yourself. For a hanging item, `engine/anim.js` keeps the body off clips that wave the hands (`HAND_TALK`: Talk, Wave, Clap, Cheer, Point, Yell, Laugh, Greet, Angry, Thankful): `play()` gives the plain Idle instead, and `calmHands(m)`, which `grip()` calls, moves a body that stood on such a clip onto the Idle. Walking, carrying, sitting and weapon clips are not touched. It came from Eventide, where a crowd man on Talk2 swung his suitcase into his thigh; Eventide's own rule (no talking clip for someone who holds a thing) moved here.

Imported by Kendal, Marcus Garvey (`spreadArms` and `gripTick` only), Bog Walk (`grip` and `gripTick`), Eventide, Hurricane Melissa and Nanny Town. Port Royal still uses the older way (items placed on or parented to the hand bone in `main.js`), which new code must not copy, and Tivoli's two-handed weapon hold is its own code in `games/tivoli/src/weapons.js` (same method, `engine/grip.js` left unchanged). Check the result with `?test=held`.

## Standing upright (17 November 2026; changed 21 November 2026)

`engine/anim.js`, `restLegs`: each standing clip (idles, talking, gestures; the list is `STANDING`) holds the legs its own way: the plain Idle with the knees bent about 25 degrees, a wave with them nearly straight. From 17 to 21 November one fixed correction (`STANCE`: thigh 14 degrees, knee 28, foot 14) straightened them all. It was set while every man's hips were held 13 to 15 degrees back by the skeleton fault that `fitRig` now puts right; with the hips where they belong it pushed the knee behind the line from hip to ankle and the legs bowed backwards (owner: "this curve at the foot should be fixed"), and no single amount suited every clip. Now, for every standing clip, each leg's thigh, shin and foot are turned by one fixed amount for the whole clip, worked out from the clip itself, so that on average they point as the body's own legs do at rest. People stand on straight legs with flat feet, and the clip's own leg movement (a weight shift, a step) is kept whole. Clips that are meant to crouch are left alone (`BENT`: `HurtIdle`, `Scared`, `Cry`, `Sad1`, `Sad2` and the carrying and weapon idles). Walking, running, kneeling and seated clips are not changed. A new standing clip must be added to `STANDING`, then looked at from the side with `tools/review/people-sheet.mjs <game> <id> views=side anim=<Clip>`. `tests/posture.mjs` fails if a standing clip's legs rest more than 2 degrees off.

## One place for shared guards (17 November 2026)

The owner's rule 10 (CLAUDE.md): a fault that can happen in more than one game is fixed here, once.

- **A look on top of a clip**: `lookBegin(bones)` and `lookEnd(bones)` in `engine/anim.js`. Any code that turns a bone after the mixer has run (a head that looks at you) makes its turns between these two calls. Without them the turns pile up on a still track and the head goes right round. Used by `engine/ambient.js`, Kendal (`storylife.js`), Tivoli (`talk.js`), Port Royal (`main.js`) and Selassie (`main.js`); each used to carry its own copy, and Port Royal had none.
- **A way out waits**: `exitReady(id, distance, radius, nowSeconds)` and `exitsReset()` in `engine/story.js`. You arrive standing on the spot where the way out is, so its button came up at once and read as the next thing to do. An action marked `exit: true` is offered once you have walked off its spot, or after 7 seconds. Call `exitsReset()` when the place changes. Used by Port Royal (into and out of the tavern, out of the warehouse) and Garvey (the gangway and the stair on the Yarmouth). The other eight games were checked on 17 November 2026: they move between places by the story, not by a door you arrive standing on, so none needs it yet. A new door, gate or stair that takes you to another place is marked `exit: true`.
- **Words on the screen**: `hudTidy()` in `engine/hud.js`, called once at the end of every game's `main.js` (and the template's). The toast (`#toast`) sits just above the action button (`#talk`) however tall the button is, and wraps its words. Port Royal had its own copy for a day; it is gone. The toast is placed at once when it or the button comes up or changes its words (a `MutationObserver`), as well as on every drawn frame: on a slow phone, and in the layout test where frames are rare, it lay across the button until a frame was drawn (Kendal at 390x800).
- **A page that keeps itself up to date**: `engine/freshen.js`, put into the menu and every game's page by `tools/dist.mjs` (see `docs/PUBLISHING.md`, "Caches"). Nothing to do in a game.
- **A head never turns past a person's reach** (owner, 18 November 2026: a neighbour in Selassie's lane looked back at you over a shoulder the clip had already turned, the head right round): `engine/ambient.js` measures how far the clip alone has turned the head from the hips (`clipYaw`, from each bone's bind-pose forward) and cuts the look so the two together stay within `headMax` (1.35 rad, about 77 degrees). Every game whose background people run on `engine/ambient.js` has it.
- **Selassie's head smoothing** (`steadyHeads`) now tells the engine's guard what it left (`lookEnd`), so there is one guard for every game.
- **Audit flags**: `userData.soft` (left out of the overlap check: loose stuff lying over things, or a thing that replaces another and is never seen with it) and `userData.hollow` (a room or vehicle people stand in) are read by `engine/audit.js` for every game.
- **The sea**: `createSea(parent, { kind, y, at, size, swell, far, farAt, farDrop, edges, material })` in `engine/sea.js`, with `WATERS` (caribbean, harbour, thames, atlantic), `makeWake`, `rideShip` and `gulls`. It began as Port Royal's sea, was made shareable in Windrush, and every game with sea water uses it now: Port Royal (its earthquake moves the level with `sea.setLevel`), Garvey, Kendal, Melissa, Selassie, Rose Hall, The Shark Papers and Windrush (`games/windrush/src/sea.js` only passes it on). It moves itself while it is drawn, so a game needs no frame hook. Where water lies only a few centimetres under land or above ground that runs on under it, use a low `swell` so a crest or a trough never crosses the land (Selassie 0.5, Melissa 0.3). Rivers and streams (Nanny Town, Bog Walk) keep their own flowing-water code.
  - **How it is drawn (22 November 2026, owner: "can the shared water look a bit more realistic without too much performance sacrifice").** The swell is moved on the graphics card: `seaLook` adds a few lines to the patch's `MeshStandardMaterial` through `onBeforeCompile`, so all of three.js's lighting, fog and shadows stay. Four directional waves (`SWELL`: 17, 10.5, 6.3 and 3.6 m long, from different directions, deep-water speeds slowed to 0.72; a phone uses the first three) raise each vertex, and the normals come from the same waves, so the old CPU loop over every vertex and `computeVertexNormals` are gone. The patch eases flat over its outer 28 %, where it meets the flat plane beyond. `sea.height(x, z, t)` adds up the same waves (with the same easing), so a boat placed with it sits on the drawn water; when a game ticks the sea itself (Windrush, The Shark Papers) the game's clock drives the shader. Ripples: one 256 px normal map made once at start from 20 small waves with whole-number wave counts (it tiles with no seam), read twice in world space at two sizes (about 6.7 m and 19 m), two directions and two speeds, then blended; the ripples fade to a quarter with distance, so far water is calmer, and a lower `swell` also means smaller ripples. Colour: a cheap Fresnel term mixes the water's `deep` colour when you look down with its own colour at a slant, then mixes in the horizon colour (the scene's fog colour, or its background colour without fog) toward the horizon, by `WATERS[kind].refl` (caribbean 0.32, harbour 0.45, thames 0.38, atlantic 0.5). Roughness is about half near by, for a tighter sun glint (a path of sparkles toward a low sun at dawn), and higher far off so it never sparkles into noise. No extra render pass, no reflection target, one texture under 512 px. The texture uses one mip level per read (`LinearMipmapNearestFilter`): two reads cost what one smooth read did.
  - **A shared `material`** (Port Royal's `seaMat`, also on its flood and lagoon planes): the patch draws with a copy of it, kept in step each frame (colour, roughness, metalness, opacity, visibility), and only that copy has the swell. The game's own material gets the same look (ripples, colour, glint) and stays flat, as does the far plane. Each kind of sea material has its own shader key (`customProgramCacheKey`), so a flat one never shares the moving program.
  - **Measured** (headless Chrome, software WebGL, so slow, and with other work on the machine; medians of interleaved runs, the same view old and new): the sea's own CPU work per frame (`sea.tick` and its hooks) fell from about 1.0 to 1.3 ms to about 0.01 ms; the frame's whole CPU submit time on a bare sea test page from about 1.5 to 2.0 ms to about 0.5 ms; the GPU time of the bare sea page stayed level (about 70 to 80 ms per 1280x720 frame in software rendering, old and new). In the games see the table in the pull request.
  - `reduced` (prefers-reduced-motion) still means still water: the waves keep their shape at time 0 and nothing moves. Foam strips at `edges` ride `sea.height` at their middle, so they lap with the new waves.
- **The helper arrows are brighter** (owner, 17 November 2026): the ground arrow in `engine/guide.js` (thicker chevrons, a warmer gold, up to 0.9 opaque) and the "This way" screen arrow (`#nudge`), whose look is set by `hudTidy()` in `engine/hud.js` for every game.
- **Idle variety** (owner, 17 November 2026: "ensure variety in idle animation, across all games ... including old people"): `engine/anim.js` `fidget` gives anyone standing on a plain idle an occasional look round or head turn (an old person, `userData.elder`, the old idle too), then back to the idle. It leaves alone people the crowd code runs, people holding something, seated people and `userData.still`. The crowd code (`engine/ambient.js`) now defaults to a mix of idles instead of one Idle when a game names none, with the old idle for old people (their body name says elder, old or gran). Every game's `anim-clips.json` carries LookAround, HeadTurn and OldIdle. Since 18 November 2026: a sad person varies between Sad1, Sad2 and Cry, and a seated person between the SitIdle clips (held 5 to 10 s, then back), never a standing look round; a looping rest clip the game put someone on (Abba sitting in the boat) counts as their base; a moment of variety comes every 5 to 11 s, and the return is at a random moment so two people never fall into step. LookOverShoulder is no longer in the mix (it turns the head about 85 degrees). `tickVisible(dt)` updates every shown mixer and ticks its body's controller, for a game that lets the engine run its people (Port Royal: its own loop missed the 1670 cast). Since 18 November 2026 (later): a game may give a body its own list in `userData.idles` (Port Royal's sailor points and laughs; its own copy of this loop moved here), and `userData.still` holds anyone still; each moment lasts 4 to 8 s at most (Mixamo's SitTalk runs 42 s), comes every 4 to 9 s, and plays at its own speed from its own moment; every body's resting clip runs at its own pace (0.92 to 1.08), and a body put back on it starts at a random moment, so nobody moves in step with a neighbour. Port Royal `?test=life`: 0 in three runs in a row.
- **A hidden garment goes with its pieces**: `garmentOf(name)` and `hiddenWith(name, garments)` in `engine/audit.js`. Every game hides a hat not worn (or a waistcoat left off) through `hiddenWith`, so its band, knot or buttons go too (Tivoli, 17 November 2026: a hidden hat's white band floated round an elder woman's head wrap). Tivoli's audit now runs `auditGarments` on every look.

## Doors (engine/door.js, 17 November 2026)

`makeDoor(opts)` draws a door from parts: a frame, a leaf of panels, boards, glass, a flush face or louvres, a handle, hinges and a sill or step. It is a kit, not one door for every building: the owner asked that "the doors should fit their purpose, not one shared one". Choose each building's door from what that building was and when, from sources where they exist, and list stand-ins in the game's doc.

## engine/cine.js: camera scenes on a phone held upright

`renderFramed(renderer, scene, camera, cine)` takes the place of `renderer.render(scene, camera)`. While a camera scene plays (`cine` true) on a screen taller than it is wide, it draws that frame with a taller field of view, so the picture keeps about 85 per cent of the width a square screen would show (at most 96 degrees). The game's own field of view is put back straight after, so walking, aiming and the first-person hand are unchanged; on a wide screen nothing changes. `cineFov(fov, aspect)` gives the number. Used by Kendal, Eventide, Melissa, Nanny Town and Bog Walk (the black bars, `body.cine`), Tivoli (the May 2010 scene, `FIGHT.on`), The Emperor's Arrival and Windrush (their directors, `DIR.on`). Port Royal and Marcus Garvey have no camera scenes (their cut scenes are cards).


### Skipping a cinematic

`offerNextChapter({ still, clear, show })` in `engine/chapter-end.js` shows the "Chapter N is finished" card in every game once the screen has been clear for `PAUSE_MS` (2.5 s), so the player sees what they just did first; the card has no "Stay here" (owner, 21 Nov 2026).

**Straight on to the next chapter, no start card** (owner, 25 November 2026: the chapter start "should only play if you are manually going through the chapters via the journal ... if you are playing straight ... the other chapters go straight into it"; "the fade is better.. avoiding another click"). `engine/chapter-end.js` adds `goingStraight()` (called by the end card's Next chapter button), `startCard()` (asked once when the new chapter begins: false after a straight move) and `titleFade(fade, title, sub, done, quick)` (the chapter's name and introduction on black, timed, no click). The seven story-kit games (Air Jamaica, the Mad Master, Morant Bay, Rose Hall, the Shark Papers, Windrush, Xaymaca) and Port Royal's two chapters with a Begin card (Ned's story, the warehouse) play the fade after a straight move and keep their card for a chapter picked from the Chapters list and for the first chapter. Port Royal's earthquake keeps its scene card (a content warning). The six games that already went on with a timed fade (Garvey, Kendal, Melissa, Nanny Town, Eventide, Bog Walk) and Tivoli and Selassie (no start card between chapters) needed no change.

`showCinematicSkip(onSkip)` shows the shared X. Call the function it returns when the scene ends or is interrupted. The game's callback moves directly to the recap or restores the same playable state as the end of the scene. Required puzzles and conversations stay in the story. While the X is up, the body carries `cine-on` and the top buttons (Journal, Exit, sound, reset, view) and the Pause / Sound / Read instead bar of Selassie and Windrush are hidden, so a cinematic shows only the faded X (owner, 21 Nov 2026, every game). `playChapterFade` shows no X: a chapter title card is short and is never skipped (owner, 21 Nov 2026, every game). It runs the chapter setup once. Bog Walk keeps its own `chapterFade` (it fades with its own caption), and it has no X either. The X is for cinematics only (a scene the player watches: the Port Royal earthquake, the Eventide fire, the Kendal crash, the Selassie arrival). A chapter opening is not one: Garvey's camera move at a chapter start and Tivoli's chapter title text have no X.

**Every cinematic has the X, and a skipped one shows What happened, silently (29 November 2026).** Films, story scenes and, since the owner's change of mind, look close-ups all show the X (`showCinematicSkip(onSkip, { noBed })`: `noBed` for a scene with no music of its own, such as a look). Skipping shows the standard What happened card (`readWhatHappened`, `engine/scene-warning.js`) with the scene's lines; the card is never read aloud (`engine/storyvoice.js` skips a card titled What happened; owner: "If they wanted to hear what happened, they would have let the cinematic play"). The eight newer games do this for films through "Read instead"; looks do it through `createLookShot({ read })`. Still to do: the story scenes of Bog Walk, Eventide, Kendal, Melissa, Nanny Town, Port Royal and Tivoli (most have their What happened text already, written for the old warning card), and a test that fails when a game turns the letterbox on without the X.

### Warnings before intense scenes

`sceneWarning(card, { title, what, scary, watch, read, pairs })` is the one card before a cinematic, in every game (owner, 21 Nov 2026). A scene with `scary: false` and no `hurt` skips the card and calls `watch()` at once (owner, 27 Nov 2026: it was an unnecessary click); scary and hurt scenes keep it. It shows what happens (`what`), then, for a scene that may be scary, the two standard lines "It may be scary." and "Nobody is hurt on the screen.", and the buttons Watch scene and Read what happened instead. A scene that is loud or big but not scary (the Selassie arrival, the Windrush ship scenes) passes `scary: false`. `pairs: true` is for games whose `card()` takes `[label, fn]` buttons. Tivoli writes its card in the page and fills it with `warningLines` and `addSceneWarningOptions`. The words run as one centred paragraph and both buttons are one width, never wrapped, on a phone and a desktop. After Read what happened instead, `readWhatHappened(card, { what, go, pairs })` shows the one read card: the title What happened, each line of `what` a short centred paragraph, and one button, Go on. There is no calm mode: the player watches or reads, and the scene plays the same either way. `sceneIsCalm()` is always false and `endSceneWarning()` does nothing; both stay so older calls still work. (Update, 28 November 2026: the card is off in every game, see `CLAUDE.md` rule 4.)

## engine/shotpath.js: a film's camera path, with real cuts (23 November 2026)

`shotPath(shots).at(t, reduced)` gives the camera position and the point it looks at, at film time t. Within a run of shots the camera glides on a smooth curve (Catmull-Rom, eased at both ends of the run); a shot with `cut: true` starts a new run, so the camera holds the last framing until that time and then jumps. Before this the path was one curve through every shot, and two shots 0.8 s apart made the camera swoop through a roof (Morant Bay's cave film). Morant Bay's director uses it; the other games' directors (Selassie, The Mad Master, Rose Hall, The Shark Papers, Windrush) still carry their own curve and should move to it when next touched. Give the lens a key just before a cut too (`[16.49, 22], [16.5, 34]`), or the lens eases across the cut while the old framing holds.

## engine/ontop.js: held things are drawn over the world (23 November 2026)

`drawOnTop(obj)` draws a thing held in front of the eye in the nearest slice of the depth range, so it never sinks into a wall, a post or a counter (the body stops about a quarter of a metre from a wall while a held thing floats over half a metre in front of the eye). `createCarry` in `engine/story.js` uses it for every first-person carry (option `onTop`, on by default). It started as Bog Walk's torch hand, which now uses the engine copy.

## engine/lens-check.js: is the camera looking through something?

`?test=lens` runs it in Morant Bay and, since 27 November 2026, The Mad Master of Edinburgh Castle (`games/hutchinson/src/dev.js`), where it found films passing through a rock and a tree trunk.


`lensBlocked(camera, scene)` and `targetHidden(from, to, scene)` test only solid, unskinned meshes whose bounding sphere reaches the ray, gathered once per scene (a full-scene raycast walked every skinned body on the CPU and made `?test=lens` time out). A mesh whose box holds the point looked at is the subject (a building filmed from outside), not something in front of it. Morant Bay's `?test=lens` counts lens-blocking faults (`LENS n`) and lists, as `SEE` lines, shots whose subject has something in front of it, to be judged by eye.

## engine/collapse.js: a building that falls down (18 November 2026)

`collapse(group, opts)` makes a building fall in pieces instead of squashing flat. First used for the Myers Ward in Eventide's night chapter (the owner: make it look as good as the Port Royal buildings).

- `fall.start()`, then `fall.tick(dt)` every frame (true once everything is at rest), `fall.done`, and `fall.reset()` to put the building back exactly as it was, for a replayed chapter.
- What happens: the building trembles; the roof (`opts.roof`, or the highest piece) sags, then drops in and crumples; long box walls and floors are cut into panels about `opts.seg` (4.2) m wide, keeping their texture in place, and each panel tips over on its bottom edge, mostly inward, in a wave from the middle out (`opts.from`: `'centre'`, `'+x'`, `'-x'`). Windows, doors and rails fixed to a panel go with it. Timbers and zinc sheets tumble off and settle, smoke rises where pieces land, and the wood chars with a faint glow of embers (`opts.char`).
- Anything lower than `opts.keepBelow` (1.6 m) stays: foundations, steps, low rails, beds of plants. `opts.floorAt(x, z)` gives the height things land on, in the group's own space. `opts.onImpact(k)` fires as each piece lands (a shake, a thud).
- It changes only copies of the building's materials, so no other building chars.
- Port Royal's 1692 houses still use their own sinking and brick code (`sinkTown`, `breakHouse` in `games/port-royal/src/main.js`). Move them onto this when that game is next worked on.

## Talk signs (`engine/marks.js`, 21 November 2026)

`showTalkMark(needed, isNear)` and `showTalkBubble(needed)` decide who gets a talk sign in every game: only the person the story needs now (the game's `wantsTalk`, `STORY.marked`, Port Royal's goal-to-action map, Tivoli's `storyNeeds`). The mark gives way to the named talk bubble when you are near. Other people get no sign but still answer a tap.

## The action button (`engine/action-button.js`, 21 November 2026)

`placeActionButton()` puts `#talk.btn` (the button for a thing to do) at 62% down the screen, centred. It places `#act.btn` the same way (Bog Walk's Scrape button), and on an upright phone lifts `#act.btn` to 38% down so it clears the held torch. Every game calls it once. Actions still need the button: an auto-fire on arrival was tried the same day and taken out at the owner's request.

## Returning people (`engine/return-talk.js`, 21 November 2026)

`returningTalker(targets, stage, nameOf)` says when the story's next talk is with one person you already talked to in this chapter (by name, so the same person in a new spot counts). `callBack({ still, clear, talk })` waits for a clear screen, then `comeOver(n, { px, pz, goTo, talk })` walks them up to you with `engine/follow.js` `goTo` and starts the talk when they arrive; a game without `goTo` (Bog Walk, Eventide, Port Royal) starts it where they stand and turns your view to them. Test views (`QUICK`) skip it, so the autoplayers still walk.

## Soft pictures without speckles (`engine/cloud-tex.js`, 21 November 2026)

`cloudTexture()` (the sky's clouds) and `puffTexture()` (smoke, steam, dust) are made from numbers, not drawn on a canvas. Safari's anti-fingerprinting adds tiny random colours to canvas pictures, and in their see-through edges they showed as rainbow speckles (seen in Bog Walk's and Kendal's skies and an engine's smoke). Every game's `T.cloud()` and `T.puff()`, Tivoli's sky and `makeSmoke` in `engine/vehicles.js` use them. Other soft canvas sprites (glows, Garvey's funnel smoke) may still speckle in Safari; move them here when seen.

## Wheels that overlap (`engine/audit.js`, 21 November 2026)

`wheelset()` in `engine/vehicles.js` marks each wheel set with `userData.wheelR`. `auditPlace` reports two wheels on one vehicle that overlap ("wheels overlap by N cm"), so `?test=audit` catches it in every game. The late steam engine's driving wheels (1.72 m) were 1.5 m apart; they are now 1.9 m apart, and its small front wheels 1.0 m apart.

## Story first: the goal banner, the quiz, the talk camera and the recap (22 November 2026)

Four pieces for the owner's story-first pass (`docs/STANDARD.md`, "Story first"; `docs/plans/story_first_plan.md`, Phase 1). Tested in node by `tests/story-first.mjs`.

- **The goal flag and banner** (`engine/hud.js`, inside `hudTidy`, so every game has it with no wiring; owner, 22 November 2026). The goal box (`#goal`) is drawn as a square flag button, the same size and line as the Journal button, at the top left in every game. Its words stay inside it (the games and screen readers still read them; `aria-label` says "Goal: ..."). When the words change, they show large in the middle of the screen for `BANNER_MS` (2.8 s), shrink into the flag, and the flag flashes. Tapping the flag shows the goal in the middle; tapping it again hides it (it also hides when a talk or card opens or the goal changes). The banner waits while anything in `BUSY_IDS` is open and while the chapter fade (`#fade`) is dark, and never takes a tap. It is off in test views (`?test=`, `?shot=`, `?auto=`) unless the address also has `&banner`; the flag look is on everywhere.
- **The Journal button** (`engine/hud.js`, `JOURNAL_CSS`, put in when the module loads, before `engine/exit.js` copies its size for the Exit button). Smaller, still 44 px tall to tap; the count of new pages is a badge on its top right corner. `engine/exit.js` keeps it `relative` inside the row so the badge sits on it.
- **The quiz** (`engine/quiz.js`): `runQuiz({ title, items, sound, done })`. Each item is `{ q, note, opts: [{ t, ok, say }], why }`. A right pick turns green and says why. A wrong pick turns red, the right answer turns green, and the line says why. Then a pause long enough for a young reader (`readTime`) and the next question; "Next" goes on at once. Nobody fails and nobody tries again. At most `QUIZ_MAX` (4) questions: list the best first. The end says "You got 3 of 4." Its panel is `#quizpanel` (in the banner's `BUSY_IDS`).
- **The quiz reads itself aloud, the same in every game** (30 November 2026; owner: "the question title should be read", "wrong responses should be read aloud too", "correct answers too.. but they should say Correct.. then the line", "the Well Done at the end should be narrated", "in all games", and "the quizzes also must be standard in the engine for future games.. too much scattered code"). `runQuiz` reads each question as it shows, then the reply as two clips (`replyClips`: "Correct." or "Not that one." or the option's own words, then the line), then the score line, all through the game's Narrator (`speakStory`), and waits for the whole reading before it moves on (at most 10 s past the reading time; "Next" goes on at once). A right answer is shown and read "Correct. <line>"; a reason that starts "Yes!" is not said twice, nor after a wrong pick. A game may put the reason on the right option (`opts[].say`) instead of `why`. The quizzes games build are built here: `sortItems({ prompt, bins, cards, pick })` (Bog Walk, Eventide) and `orderItems(steps, { from, count })` (Eventide's story in order); no game maps its own items any more. `quizLines(items)` lists every line a quiz can say. Recording: `node tools/audio/quiz-lines.mjs [game] [--shared]` lists each game's quiz lines with no clip and copies in the shared ones ("Correct.", "Not that one.", the score lines for 1 to 4 questions, kept in `tools/audio/shared-quiz/`); `tools/audio/coverage.mjs` counts them, so `tests/voice-coverage.mjs` fails on any left unrecorded. Ten games use the quiz panel (Air Jamaica, Bog Walk, Eventide, The Mad Master, Melissa, Morant Bay, Nanny Town, Rose Hall, The Shark Papers, Xaymaca); Garvey's puzzles use `showRight`, Port Royal asks its questions inside talks, and Kendal, Selassie, Tivoli and Windrush have no quiz. A new game passes its data to `runQuiz` and gets all of this.
- **Talk camera: close talks, far speakers, and one camera only** (1 December 2026; owner, Marcus Garvey: "the camera position needs work", "the camera glitches continuously", "games should not have their own individual code for things like this"). All in `engine/talk-cam.js`: (1) `talkAim` keeps the speaker's head in the frame when you stand close (from 0.7 m it showed a jacket and a tie), by raising the aim only when the speaker is near; `eye()` no longer lowers the view below their eyes within 0.9 to 1.7 m, since that looked up under the chin. (2) A speaker who is not the person you tapped gets the view; the point between the two heads is used only while their back is to us and both heads fit the frame together, blended smoothly, so a speaker who turns on the spot no longer flips the shot and two people far apart are never averaged into empty wall. (3) Garvey had a private copy of "the view turns to the person" (`main.js`) that fought the engine's camera every frame; it is gone, and a game must not write `state.yaw` or `state.pitch` during a talk except through `TC.step`. Tests: `tests/talk-cam.mjs`.
- **Other speakers stand with the person you tapped, in every game** (1 December 2026; owner, Marcus Garvey: the Pressman spoke from 3 m away and the camera swung 90 degrees; "fix this too"). `engine/gesture.js` (`createDialogueCast`, the `DC.line` every game already calls with `speakers`): when a line is said by someone who stands 2.2 to 4.5 m (`FOCUS_FAR`) from the person you tapped, the first time they speak they are brought to a free spot beside that person (`besideSpot`, in sight of where you stand, `talkEye()` in `engine/talk-cam.js`), and `DC.end()` puts them back. Nothing to add to a game's talk code. Optional data: `walls` ([x0, z0, x1, z1] boxes, as `slideWalls`; Garvey passes `curWalls`), `free(x, z, body)` for a game's own blocked test, `gather: false` to turn it off for a talk. A seated person is never moved. A person run by the ambient crowd (`engine/ambient.js`) is told: their routine starts from the new spot and they stay while the talk lasts, then they go back to their routine at their old spot (the models carry `userData.ambPerson` and `userData.ambLife` for this). Windrush still places its co-speakers when a step begins (`gatherSpeakers`, before the talk, so nobody appears mid-talk); that older copy is work to move over to this once it has been looked at in the game. Tests: `tests/gesture.mjs`.
- **Skin: one shared way, and which games still have their own** (2 December 2026; owner: "I want my game standardised, not everyone having individual code"). `lightSkin(material, { owner })` in `engine/skin.js` (1.55 and a glow that follows the light) is the only way to lighten a body's Skin. Nanny Town and Marcus Garvey use it. Still carrying their own copy, to move over one at a time with the game's `?test=skin` and a look: Bog Walk (`SKIN_LIGHT` and `hand.js`), Eventide, Kendal, Melissa, Tivoli (`cast.js`), Port Royal (`SKIN_K = 1.0`), and Air Jamaica, The Mad Master, Morant Bay, Rose Hall, The Emperor's Arrival, The Shark Papers, Windrush and Xaymaca (an inline `setScalar(1.55)`). No game may have a skin factor of its own or a boost for one body.
- **Audit: a wall item hiding a window** (2 December 2026). `auditWindowCover(group)` in `engine/audit.js`: a game names its window materials `Window view` and `Window shutter` and sets `userData.wallItem = true` on each hat rack, clock or lamp group; any that touches a window or its shutter is reported. Garvey wires it into `?test=audit`; other games add the two names and the flag to join in.
- **"Who you are" belongs to chapter 1** (1 December 2026; owner: jumping to a Garvey chapter showed it). `engine/hud.js`: a chapter picked from the Chapters list (`#chlist`) other than the first is a jump, and `onceWhenClear` then shows nothing and does not mark the card as seen, so starting from chapter 1 later still shows it once. The teacher unlock goes through the same list. Every game with a `#chlist` gets it; no game code.
- **Two speakers in one talk, and the way back** (30 November 2026; owner, Windrush: "the dialogue and camera focus on speaker is off in most scenes with two charaters", and "the auto look focus and return to normal view must be observed as well"). `engine/cospeak.js`: `coSpeakers(lines, partnerWho)` names the others who speak in a talk, and `besideSpot(partner, toward, i, ok)` finds a free spot beside the person you talk to. A game places those speakers there when the step begins, in sight of where you will stand (Windrush `gatherSpeakers` in `src/main.js`: May beside Celia, Mr Gray, the porter, Pearl). `engine/talk-cam.js` refuses to swing to a line's speaker more than `FOCUS_FAR` (4.5 m) from the person you tapped, so the camera never turns out through a wall. After `end()`, `eye()` eases the view back to the pitch it had before the talk over about two seconds, unless you or a cut scene move it first. Every game that calls `eye()` each frame gets this.
- **A leader goes round you** (`engine/follow.js`, 30 November 2026): a person leading you (`lead()`) whose path runs past where you stand keeps 0.9 m from you, so they never walk through you or so close that the camera cuts them in half (Windrush's Iris looked like a floating head).
- **The talk camera** (`engine/talk-cam.js`): `createTalkCam()`. Call `begin()` when a talk opens, `end()` when it closes, `cancel()` if the player drags to look (the player wins), and `step(state, eye, head, dt)` every frame: it eases `state.yaw` and `state.pitch` so the speaker's head sits a little above the middle of the screen, clear of the dialogue box. Every game uses yaw 0 = looking toward -z and pitch > 0 = looking up. Wired in Nanny Town, Kendal, Hurricane Melissa, Eventide, Bog Walk, Garvey and Tivoli, and since 29 November 2026 in The White Witch of Rose Hall, Xaymaca, Air Jamaica, The Mad Master, Morant Bay, The Shark Papers and Windrush (each had snapped the view to the speaker and tilted it up a fixed amount, so a child standing close sat behind the dialogue box). `eye(eyeY, head, dt)` gives the camera's height each frame: while you talk to someone shorter than you it comes down to their eye level instead of tilting down at them, and eases back up afterwards (owner, 29 November 2026: "lower the camera to be inline with Tia rather than tilt it"). Those seven use it; the older seven still keep their own camera height and only tilt (`lift` 0.19, `maxPitch` 0.85), and can take `eye()` when next touched. The Emperor's Arrival still faces the speaker in its own `talk()`. Port Royal waits for its own pass (`docs/plans/story_first_plan.md`, Phase 5).
  **Now (29 November 2026, all 16 games):** `talkAim` aims at the speaker's upper chest (`drop` 0.42 m below the head), not the head, so the head sits high in the frame and their hands show above the dialogue box (owner: "the narration card hides their hand expressions"). `eye(eyeY, head, dt)` lowers the camera to just below the speaker's eyes (`BELOW` 0.14 m) and never above your own eye; only that offset is eased, so the camera still follows the ground, a seat or a deck exactly, and it comes back up slowly (`UP` rate 1.1, about three seconds; owner: "smooth and barely noticeable"). Every game takes its camera height from `TC.eye(...)` and calls `TC.step(...)` while talking, Port Royal and The Emperor's Arrival included. `step` and `eye` keep their own clock when a game's `frame(t)` has no step to pass. `speakerHead(n)` takes a person record or a 3D model directly (Port Royal passes the model). Tests: `tests/story-first.mjs`.
- **Who you are** (`onceWhenClear(key, fn)` in `engine/hud.js`): runs `fn` once per device (the key is kept in local storage), when no card, talk, title or chapter fade is in front. Every game but The Emperor's Arrival, Windrush and Tivoli uses it at the start for a "Who you are" card in words from its own "You in this game" journal page (Windrush already opens each chapter with one; The Emperor's Arrival and Tivoli wait for their own pass). The goal banner waits while such a card is still due, so the card comes first. `screenBusy()` says whether anything is in front of the game.
- **A wrong answer in a game's own puzzle** (`showRight` in `engine/quiz.js`): the wrong pick shakes, the right one gets a green ring, the message says what is right, and after a pause the game carries on with the right one. Used by Garvey (type, page, colours, fact or rumour, timeline) and Port Royal's money sums; Bog Walk's order game does the same in its own code.
- **The recap** (`engine/recap.js`): three buttons (an icon and the page's title) on the game's **final card only**, so it adds no step; each opens that journal page. Every game calls `addRecap({ items, open, title, unlocked })` once: `title` is its final card's title, `open` opens its journal, and the page's tab is then picked by its `data-page` or its title. All ten games have it (owner, 22 November 2026).

**One thing at a time** (owner, 22 November 2026: "2 things shouldnt show on screen at the same time"): `engine/hud.js` gives the screen to one message at once. A notice (`#toast`: a new journal page, a thing picked up) has it while it shows; the goal banner waits for it, and a banner that is out when a notice comes up steps aside and returns after. The hint line (`#hint`) hides while either is out (`body.pp-noticing`). Cards, talks and the chapter fade already come before all of these.

## The water tower (`engine/water-tower.js`, 21 November 2026)

`buildWaterTower({ grp, cyl, box, solid, M })` builds the railway water tower with the game's own helpers and materials (`M.woodDark`, `M.iron`): four straight legs on stone footings, the tank, its roof, and a short outlet pipe, spout and canvas hose for filling a tender (a long hanging pipe that read as a fourth leg was replaced, 21 Nov 2026). It was copied in six games; each game's `waterTower()` now calls it, and `tests/shared-props.mjs` fails if a copy comes back.


An errand can take `via: [x, z]`, a point to walk round by on both legs, so the straight line between its ends does not cross something on the ground (Kendal's carriers walked through the pile of bananas). With `drop`, the load changes hands at the lowest point of the bend, read from the hips' height in the pick-up clip itself, not at a fixed share of the clip.

## Opening narration

See [the audio production pipeline](AUDIO.md) for per-story casting, recording, mixing, and playback checks.

`shared/intro-audio.js` is copied into each game by the build. It tries to play when the title is shown and the hosted access check allows the game, while Start can still be disabled. If playback is blocked, the first tap on the title background or description can start it. The speaker control plays and pauses, and Start, Chapters, and Exit stop the clip. The Mature 13+ profile filter is handled in the menu.

## engine/lookshot.js: looking at something is a close-up action (22 November 2026)

**A look that is a story film plays a quiet score (3 December 2026, rule 16).** `LS.play({ ..., bed: 'tale' })` starts `scores/score-tale.mp3` under the look through the shared player (`engine/cine.js` `showCinematicSkip` with `{ bed }`), ducked under the voice and stopped on skip and on back. A look with no `bed` is unchanged (no music, as before). Mr Brown uses it for its Bell, Surge, Tale, Dusk and Sky.


**You come back facing it (29 November 2026).** As a look ends, `level(face)` gets `face.yaw`, the yaw from where you stand to the thing you looked at, and every game sets its own yaw from it, so the camera comes straight back instead of swinging round to wherever you faced before (owner: the zemi look was "spinning me around"). `tests/lookshot-cast.mjs` checks it.

**The X and a skipped look (29 November 2026).** Every look shows the skip X (no music bed). `LS.skip()` ends the look at once: the thing finishes its change (`reveal(1)`), the voice stops, the letterbox lifts, and, only because it was skipped, the game's `read(lines, done)` shows the look's lines on the What happened card; `done` resolves the look as if it had ended by itself, and the game eases the camera back as usual. A look with no lines, or a game with no `read`, just ends. The ten games with looks pass `read: (what, go) => readWhatHappened(card, { what, go, ... })`.

Owner rule 13 ("If we are sent to look at something in games, then it needs to be a close up action for camera etc"; "It must feel like a cinematic story / story book"). Before this, a look flipped the thing to its changed state and a card covered the screen a moment later. Now, as in Nanny Town's `lookOut()`: input is held, the letterbox bars come in, the camera eases (about 0.8 s, with a change of lens) from the player's eye to a close framing, the thing moves over two or three seconds with its sound and a short story line in the lower bar, the game's card says what it means, and on its button the camera eases back.

```js
const LS = createLookShot({ camera, fov: playFov, setFov, bars, say, freeze, sound, quick: () => QUICK, reduced, home });
await LS.play({ view: { p, look, fov }, reveal: (k) => Q.reveal[id](k), lines: ["One short line."], sound: "lid", act: 2.2 });
card(title, lines, [["Go on", async () => { await LS.back(); done(); }]]);
```

- The adapter: `camera`; `fov()` the play lens and `setFov(f)`; `bars(on)`; `say(text)`; `freeze(on)` (the game's busy flag, so the stick, the action button and tap-to-talk are held); `sound(name)`; `quick()` true for the autoplayer and `?test` runs, which then get `reveal(1)` and no waiting; `reduced` (a cut, not an ease); `home()` the player's eye `{ pos, quat }`, read every frame on the way back.
- `LS.tick(dt)` goes before the game's own camera code each frame and returns true while it drives the camera. `LS.cancel()` goes wherever the game changes step. `LS.paused` holds the moment (a dev screenshot). `frameOf(stand, focus, { dist, lift, fov })` makes a framing for a look with no `view` of its own.
- The place's reveal takes a number: `Q.reveal[id](k)`, 0 as found, 1 changed, called every frame while the thing acts (`true` and `false` still work, as 1 and 0, for restoring a place and for `engine/audit-reveal.js`).
- Pass `DIR.on || LS.on` to `renderFramed`, so a phone held upright gets the wider cinematic lens.

**`engine/audit-reveal.js` also reports a reveal that moves a piece not marked `noBatch`** (25 November 2026): the place's merge (`engine/batch.js`) freezes such a piece, so in the game nothing moves though the audit saw it move (Air Jamaica's box lid). Mark the moving part dynamic.

**Two options added 25 November 2026** (The Shark Papers' spyglass, after the owner's "looking through the glass.. nothing to look through"): `first: { p, look, fov, hold, share }` puts a close shot of the thing itself (the glass lifting off the companion) before the main view, with `reveal` running from 0 to `share` there and on to 1 in the main view; `scope: true` lays a round eyepiece (a dark ring, the element `#lookscope`, z-index 45, under the letterbox bars) over the main view. Any look through a glass, a keyhole or a window can use them; pass them through from the game's `lookAt` (The Shark Papers takes `first` from the place's `Q.lookFirst[id]` and `scope` from the `LOOKS` entry).

**Used by:** Kendal 1957, Hurricane Melissa, Eventide Home, Nanny Town and Bog Walk through `engine/lookkit.js` (below, 22 November 2026); The Mad Master of Edinburgh Castle (all eleven looks, 22 November 2026); The Shark Papers (all eight looks, 22 November 2026; a framing that depends on how a place was built, such as a ship out in the harbour, comes from the place's `Q.lookViews[id]`). **How to adopt it** (Windrush still has the old `lookAt` copy, a reveal and a card after 900 ms): 1) make one `LS` with the adapter, call `LS.tick(dt)` before the camera code and skip that code when it returns true; 2) give each `LOOKS` entry a `view` (or use `frameOf`), a `sound` and one or two `say` lines, and take the words the picture now shows out of the card; 3) let each `Q.reveal[id]` take `k` and move the thing (a lid on its hinge, a cloth along its rail), not just show it; 4) in `lookAt`, `await LS.play(...)`, then the card, with `LS.back()` on its button; `LS.cancel()` in the step change. Check `?auto=1` still ends with `FLOW 0` and `?test=audit` (the reveal check) stays at 0.

### engine/lookkit.js: the look adapter for the Kendal-pattern games (22 November 2026)

Kendal, Melissa, Eventide, Nanny Town and Bog Walk share one frame of code (their `bars`, `say`, `frozen`, `DIR` and resize), so they share one adapter instead of five copies (rule 10):

```js
const LOOK = makeLooks({ camera, bars, say, freeze: (on) => { frozen = on; }, sounds: LOOK_SFX, quick: () => QUICK && !LOOKDEV, reduced, eye: () => ({ x, y, z, yaw, pitch }) });
await LOOK.look({ id: 'engine', view: { p, look, fov } /* or at: [x, y, z], dist, lift, fov */, reveal: (k) => P.reveal.engine(k), sound: 'steam', lines: ['...'], act: 3 });
card(title, lines, [{ t: 'Go on', go: async () => { hideCard(); await LOOK.back(); done(); } }]);
```

- In the frame loop: `if (LOOK.tick(dt)) {} else if (DIR.on) ...`; `LOOK.cancel()` in `resetTransient`.
- While a look plays, the top buttons, the goal and the stick hide (`body.look-on`), as in a cinematic.
- A framing is set for a wide screen; on a phone held upright the lens is widened (up to 90 degrees) so the same width still fits (a board, a plaque).
- Each game keeps what a look moves in `P.reveal[id](k)` (0 as found, 1 changed) and runs `engine/audit-reveal.js` on it in `?test=audit`, so a moved thing that floats is found.
- Dev: `?look=<id>&at=<chapter>,<stage>&k=0.5` plays that look in a dev build and holds it part way (`LOOK.pauseAt`); the title becomes `LOOK <id>`, for screenshots at 390x800 and 667x375.

## Port Royal's building surfaces for any game (`engine/building-tex.js`, 22 November 2026)

The owner asked that The Shark Papers' buildings match Port Royal's detail by borrowing its assets, not its town. `tools/subset_tex.py` copies the building surfaces out of Port Royal's town atlas (`games/port-royal/site/models/tex_town.js`: brick, plaster, cut stone, plank, clay tile and shingle, each with its normal map; brick made 512 pixels for phones) into `shared/textures/tex_1700.js`. A game that wants them lists `"tex_1700"` in `games/<game>/shared-tex.json`, and `tools/build.mjs` copies the file into that game's models (the copy is a built file, ignored by git).

- Building materials request only their own colour and normal maps. The build splits the shared building, ground and foliage packs into fingerprinted surface scripts.
- `buildingMat(kind, { tint, rough, side, repeat })` gives a material in that surface. It can be made before the file arrives; the pictures appear when it does.
- `worldUV(geo, tile)` lays one repeat per `tile` metres on every face of a box, so long and short walls show bricks of one size (Port Royal uses 1.6 m for brick and 1.2 m for stone).
- `roofUV(geo, tile)` lays tiles or shingles in level rows on a roof made in code (a hip roof from `hipRoof`).

Port Royal still has its own `sharedTex`, `houseMat` and `worldUV` in `games/port-royal/src/main.js` (they read its glTF houses' materials); move it to this file the next time Port Royal's buildings are touched. Used by: The Shark Papers (the quay storehouses, the yard wall, the town houses behind it, the court room's walls and floor).

## Close-up surfaces for houses built in code (`engine/house-detail.js`, 22 November 2026)

The owner asked for houses that "wow" up close "without sacrificing performance". Each picture is drawn once on a small canvas (256 or 512 pixels) and cached, so a place with ten houses pays for one; lay them with `worldUV` and `roofUV` from `engine/building-tex.js`.

- `paintedBoards({ paint, boards, wear, seed })`: weathered painted boards, upright, with grain, thin worn streaks, dark gaps and a bump map, nail heads and rain stains. One picture is `boards` boards across.
- `weatherZinc({ tint, rust, seed })`: corrugated zinc with ridges (bump map), nail rows with rust running down, rust blooms and a rusty foot. One picture is one sheet, about 0.8 m.
- `wallpaper({ ground, ink, kind, seed })`: "sprig", "stripe", "trellis" or "woodchip", slightly faded; about 0.5 m a picture.
- `fretMat({ color, kind })`: alpha-cut fretwork ("scallop" valance, "cross" vent) for a plane.
- `jalousie(w, h, { color, open })`: a louvred window, the slats one merged mesh.
- `glassMat()`: glass that reads as glass (dark, glossy, a little see-through); `lace()`: a net curtain.
- `sway(mesh, { amp, speed, seed })`: a tick that moves a curtain's lower edge in a breeze (give its plane some segments).

`engine/building-tex.js` also got `roofUV(geo, tile, slope)` reworked so tiles and corrugations run level on every face of a hip roof. Used by Windrush (the house on posts, Celia's room, the terraces' windows, Iris's 2018 home). Port Royal, Tivoli and Melissa still draw their own zinc and boards: move them over when their houses are next touched.


## engine/sack.js, engine/flame.js; the two new checks in auditPlace (23 November 2026)

- `makeSack({ material, h, r, seed })`: one cloth sack, slumped, folded, tied at the neck. Every game's `sack()` uses it; Port Royal's `sackAt` lays it standing or lying. They were balls (Port Royal) or a cylinder with a cap.
- `candleFlame({ s, seed })`: a real candle flame (pale core, orange outer flame, blue root, wick, glow) that flickers by itself while drawn. `candleSet(positions)` draws a room of candles as instanced copies (Rose Hall's chandeliers). Used in Port Royal, Rose Hall, Melissa, Hutchinson's horn lantern.
- `hearthFire({ s, bed })`: Port Royal's tavern fire (the owner's choice for every fireplace): flame tongues, embers, charred logs, ash; it moves by itself and crackles while the camera is within 7 m. Used in Port Royal's tavern, Hutchinson's cooking fire and corner hearth, Nanny Town's cooking fires. Windrush's 1948 fireplace is not lit.
- `auditPlace` now runs `auditPassage` (room to pass, 0.9 m; each spot within its own reach) and `auditProps` for every game, from the snapshot it already takes (`snapMeshes` keeps each mesh's prop notes). A game that runs them itself with richer spots passes `passage: false, props: false` (Hutchinson, Rose Hall, Shark Papers, Windrush, Selassie). `passWide` lets a place narrow by nature set its own width (Bog Walk's Tube, 0.75); Port Royal passes `passage: false` (its 0.5 m walk grid already says where you can get). Fixed in the checks themselves: a lamp's cord or a fixture's own finial is not "something stuck in a pot"; props are noted before scenery is merged.
- Background life (`engine/ambient.js`): a watcher or a pause in the plain Idle always changes or glances within a few seconds; the head leads a turn on the spot, which never takes over 2.5 s; a glance is drawn at middle distance too.

## A building on fire: `engine/blaze.js` (23 November 2026)

`blaze({ w, d, eave, ridge, seed })` returns a group: flames along the eaves and up through the roof, smoke drifting with the wind, sparks, and an orange light. `B.userData.setLevel(v)` (1 burning hard, about 0.4 the roof fallen in, about 0.1 smoke only, 0 out). It runs itself while drawn and crackles while the camera is near, as `engine/flame.js` does. It began as Eventide's fire night (`makeFire` in `games/eventide/src/places.js`), which still keeps its own copy: move Eventide over when you next touch that file. Used by Morant Bay (the school-house, the court-house, the chapel and the houses at Stony Gut).

## After a talk: no turned backs (engine/ambient.js, 29 November 2026)

The owner: people "turn their back to you when they finish speaking.. that feels rude and the animation isnt good.. perhaps either they stand there... or they walk off". A person the ambient life owns turned straight back to their task (a watcher to what they watch) the moment the talk closed. Now, when `talking` stops being them, they get an after-talk spell of 8 to 12 seconds (`afterTalk`). While you stay within 4.5 m (`afterTalkNear`) their task is suspended altogether: no turn on the spot, no walk, no turning toward what they watch; they stand in their idle and keep facing you (owner, same day: "it should not initiate that animation at all to turn around (outside of our designated time)"). When the spell ends, or you walk away, they go back to their task and turn slowly (turn rate 1.2, was 1.6). `tests/ambient.mjs` checks that the body never swings away at any moment of the spell. Every game whose story people live in `createAmbient` and pass `talking` in the tick gets it. `tests/ambient.mjs` checks it.

## People a chapter keeps off stage: `life.hide(n, off)` (engine/ambient.js, 23 November 2026)

A crowd that belongs to one chapter (the market crowd, soldiers who come later) is hidden with `life.hide(n, true)` and brought back with `life.hide(n, false)`. Setting `amb.gone` by hand did not hold: the mood's own coming and going (`moodShow`) brought wanderers and chatters back. A hidden person is marked `amb.off`, and the mood leaves them alone.

## Small animals: `engine/animals.js` (23 November 2026)

`hen(seed)` returns a hen about 0.35 m to its comb that pecks now and then (`h.userData.tick(t)` each frame from the game's own ticker list). It began in Windrush (`games/windrush/src/scenery.js`, which now re-exports it from here) and is shared with Morant Bay.

## Rigged farm animals: `engine/beasts.js` and `engine/mule.js` (27 November 2026)

Owner, 27 November 2026: the Mad Master's pack mule "slides down by the side, no animation ... we need a rigged model for the mule for all the games that use it", then "we need a cow to match.. and horse where appropriate", and "remember performance is important".

- **Bodies.** The Quaternius "Ultimate Animated Animal Pack" (quaternius.com, **CC0**, no credit required; credited in the game docs anyway): the donkey (our mule), the cow, the bull and the horse. Sources are the unchanged pack files in `shared/sources/animals/` (see its `LICENSE.md`); `node tools/animals/pack_animals.mjs` keeps the clips a farm animal plays (Walk, Idle, Idle_2, Idle_Headlow, Eating), drops the pack's duplicate clips, resamples and meshopt-compresses them into `shared/models/mule.js`, `cow.js`, `bull.js`, `horse.js` (about 200 KB each), which `tools/build.mjs` copies into every game. A game only downloads the ones it loads.
- **Load once, before the places are built:** `await loadBeasts(['mule', 'cow'])` (or `loadMule()`). Hutchinson, Bog Walk, Kendal and Morant Bay do it next to `model('anims')`. If a model fails, the animal is an empty group and the loader's "please reload" note shows.
- **Look.** The pack is faceted; ours are smooth, so `prepare` welds the corners and shares the normals. Coats are set by the pack's material names (`Main`, `Main_Light`, `Main_Dark`, `Hair`, `Muzzle`, `Hooves`, `Horns`). Sizes at the shoulder (withers), measured on the bodies and set by `SIZE` in `engine/beasts.js`, which scales each animal and all it wears together: mule about 1.37 m, riding horse about 1.5 m, island cow about 1.3 m, bull about 1.4 m, beside people of 1.7 to 1.8 m (owner, 27 November 2026: "is the horse sized correctly"; the first build was 7 to 17% too big). Tack is fitted at the build size (`HEIGHT`), so code that hangs things in `userData.back` keeps its numbers. All face +x with hooves on y = 0.
- **They walk by themselves.** Each frame an animal is drawn it measures how far it moved and turned: moving, it plays Walk at one cycle per stride (the mule's 1.17 s walk covers 1.5 m at the build size, measured from its hooves, so about 1.4 m at its real size; the others scale with size), so the hooves do not slide; standing, it plays its idle (`userData.idle`: `Idle`, which turns now and then into `Idle_2`; `Idle_Headlow`; `Eating`). A film or a look only sets position and rotation, as before; pausing stops the legs with the body; a jump over 3 m in one frame is not walking. Do not add a hand-made bob or sway.
- **Headings.** The animals face +x. A path helper that gives the heading of a body facing +z (Hutchinson's `along`) needs a quarter turn less (`p[2] - Math.PI / 2`). The opening mule had come down the road sideways because of this, with the old drawn mule too.
- **Performance (phones).** Each animal is **one draw call**: its pieces are joined into one skinned mesh at load, coloured per vertex with one material shared by every animal (`COAT`); each animal only has its own colour attribute. Animals off screen are culled and skip their update; past 35 m they pose 15 times a second, past 70 m 5 times. The mule's pack saddle and halter, and Bog Walk's harness, are joined with `bake(group)` into one mesh per material (about 8 draw calls for a dressed mule instead of about 35).
- **`mule(c, opts)`** (`engine/mule.js`): a bay mule with a pack saddle (blanket, pad, crossed wooden frames, girth, breast strap, a strap behind, two woven panniers on ropes) and a halter with a lead rope that hangs plumb. `opts.pack`: `true`, `false` (a cart or harness mule), or `'pad'` (blanket, pad and girth only, for a load of the game's own). `opts.halter: false`. `opts.coat: 'grey'` makes a grey donkey (Hutchinson's jackass). `userData.back` and `userData.head` ride on the spine and the head and line up with mule space when it stands: put loads and harness there (`userData.slots` are in `back`). The old `mule(c, false)` still works.
- **`cow(coat, pose, seed)`, `COATS`, `bull(c, pose)`, `horse(c, opts)`** (`engine/beasts.js`). `horse(c, { saddle: true, bridle: true, idle: 'Idle_Headlow' })` adds a riding saddle (cloth, seat, pommel, cantle, flaps, girth, stirrups) and a bridle (headstall, cheek straps, noseband, bit, reins hanging in a loop), made on the standing body and joined with `bake`; Kendal's lame horse on the 1845 road is the first. `tack` holds the small builders (`mat`, `add`, `box`, `rod`, `strap`) the mule and the horse share. `pose` is `'graze'`, `'stand'` or `'lie'`; the pack has no lying clip, so a resting cow stands with its head low. Hutchinson and Morant Bay re-export `cow` and `COATS` from their `scenery.js`.
- **Audits.** The groups made by `ride()` (`userData.back`, `userData.head`) are marked `userData.worn`: `engine/audit-reveal.js` counts a piece worn by an animal as held by it (its skinned body is not a ray target there), so a halter on a jackass that walks in a look is not reported as floating.
- **Replaced.** The drawn mule each game kept in its props file (twelve copies; only Hutchinson, Bog Walk, Kendal and Morant Bay placed one) and the drawn cow in Hutchinson's and Morant Bay's `scenery.js`. They never animated: their `tick()` was not called. Kendal's traveller has the first horse.

## `engine/audit-course.js`: films get their place (27 November 2026)

`auditCourse(Q)` follows boats through each of a place's films. It called them as `Q.films[id](t)`, but every director calls `Q.films[id](t, Q)`, and a film may read the place (Morant Bay's `riot` reads `Q.extras`). That one threw, and Morant Bay's `?test=audit` never wrote its results. It now passes the place as the directors do.

## Real sun shadows: `engine/sunshadow.js` (23 November 2026, the graphics pass)

`const SH = sunShadow(renderer, sun, { phone })`; `SH.prepare(group)` once a place is built (and again once its people are in), `SH.relight()` right after the game sets its sun for an hour, `SH.enable(!Q.indoor)`, and `SH.follow(camera)` before each render. Desktop only: a phone pays nothing and keeps the blob shadows under people. A soft shadow map, 2048 texels over a 46 m box that follows the camera, snapped to whole texels so its edges do not crawl. People cast shadows but never receive them, so no face goes dark (rule 9); glows, water and see-through things neither cast nor receive. With shadows on, the sun is 15% stronger and the sky light 12% weaker outdoors, so the shadows read. In use: Morant Bay, The Mad Master, Rose Hall, The Shark Papers (the shared story kit). The other games set their lights their own way: wire it in when you touch them.


## Produce baskets (engine/produce.js, 23 November 2026)

`produceBasket({ fill: ['orange', 'lime'], r: 0.3, seed })`: a woven basket heaped with produce, each fruit its own piece laid ring by ring on the basket's floor, after Port Royal's market baskets (which still build their own copy in `games/port-royal/src/main.js`; move them over when that game is next touched). Kinds: orange, lime, mango, yam, ackee, pepper, plantain. Morant Bay's market uses it (`period-props.js marketBasket`).

## Light from the sky and soft shading in corners: `engine/look.js` (24 November 2026, graphics upgrade steps 1 and 2)

Every game's main picture is drawn by `draw(renderer, scene, camera)` (through `renderFramed` in `engine/cine.js`; Garvey and Port Royal call it directly). No game sets anything up.

- **Light from the sky.** 60 per cent of each place's HemisphereLight now comes from a real sky round the scene, built from the same sky and ground colours with a soft glow toward the sun, so a surface's light depends on the way it faces and cloth, wood and skin take a faint sheen. The total light is unchanged (the sky's strength is the share divided by pi, because three.js counts a sky's light pi times a hemisphere's). The sky is rebuilt whenever the place's lights change (time of day, indoors, night) and the hemisphere is turned down only while the picture is drawn, so a game's own lighting code is untouched. A game's own faint `scene.environment` is folded in and put back after each frame. The sky's picture is a three.js equirectangular data texture: its row 0 looks straight down (an upside-down sky lit ceilings with sky colour; found on the Shark Papers court).
- **Soft shading in corners** (ambient occlusion, three.js GTAOPass): darker where a surface is closed in, as under a table, round rail posts, where a wall meets the ceiling, at people's feet. On computers and tablets only (phones skip it: it draws the scene twice). It fades out between 12 and 40 m, because distant layered hills read as one deep corner and went dark. Glows, sprites, see-through effects, back-faced skies and anything marked `userData.noAO` are left out; the sun's shadow map is not drawn twice; the picture keeps its anti-aliasing. If `engine/perf.js` sees slow frames, the shading switches off before the picture gets coarser (`window.__LOOK.aoOff` says why).
- **To compare:** `?nosky`, `?noao` (both together give the old look), `?ao` (shading on a phone), `?aoview` (the shading alone). `node tools/review/look-shot.mjs <game> <out.png> "<query>" [wait] [WxH]` takes a picture with every button hidden; with `shot=...` in the query it uses a dev build's test view.

### Graphics steps 2 to 5 (24 November 2026), also in `engine/look.js` and `engine/contact.js`

- **Colour grade, every device.** A last pass over the finished picture, its mood read from the place's own lights and eased between moods: golden hour (a low warm sun: warm highlights, richer colour), night (dim sun, dark sky: cool in the deepest shadows only, so lamplight stays warm and faces stay readable, rule 9), a clear day (a little contrast, slightly warm), and a soft lens vignette. A game can set `LOOK.grade = { tint, lift, sat, contrast, vig }` for a chapter; `null` goes back to automatic. `?nograde` to compare.
- **Glow** on lamps, flames, bright windows and sunlit sails (only light well above white), computers and tablets. `?noglow`. It switches off after the corner shading if frames stay slow.
- **Haze toward the sun.** Fog in every built-in material is brighter and warmer toward the sun (a shared shader chunk and a default `onBeforeCompile`; a material with its own keeps plain fog). `?nohaze`.
- **The sky's sheen is 40 per cent** of the full amount (`?fullsheen`): in full, rough ground reflected the night sky's blue.
- **Soft shadows under people** wherever no sun shadow is drawn (phones, and indoors where a game turns the sun's shadow off): `engine/contact.js` finds each person by their skeleton and lays a soft patch under the hips and feet, sized by the body. The six games with their own patches tag them (`userData.contactShadow`) and keep them. `?nocontact`.
- `look-shot.mjs` at a phone size (under 600 wide) now opens a touch device, so games turn off what phones do not get.

### Graphics steps 1, 6, 7 and 8 (24 November 2026)

- **1. Corner shading baked into every body** (`tools/people/shade.mjs`): from each point of skin and cloth, 24 short rays over the half sphere it faces, in the rest pose; the share that meet the body or its clothes within 12 cm darkens its vertex colour (up to 62 per cent on cloth, 18 on the face marked `_FACE`, so faces stay clear, rule 9), evened over neighbours. Every device gets it for nothing at draw time. The packer (`tools/people/pack.mjs`) shades every body it packs (`--noshade` to skip); `node tools/people/bake-shade.mjs --all | --game <g> | <files>` shades bodies already packed without building them again (707 bodies done on 24 November 2026). A shaded body is marked (`extras.shaded`) and never shaded twice. Shapes are not changed.
- **6. Grain on plain surfaces** (`engine/look.js`): every plain-coloured surface of a place (no picture, not see-through, not glowing, not metal, not a body; batched `_colours` materials count) gets broad weathering (1 to 2 m), mottling (5 cm) and a fine roughness close up, from its place in the world (no texture coordinates, nothing to download). `userData.noGrain` keeps a material plain; `?nograin`, `?grainx=5` to see where it lands. Real pictures (Port Royal's atlas through `engine/building-tex.js`, used by The Shark Papers and Windrush) remain the way to give a particular wall or floor its real material; that is still per game.
- **7. Cloth with a weave** (`engine/look.js`): wool (Coat, Jacket, Waistcoat, Breeches, Cap and the like) a twill and a heathered colour, linen and cotton (Shirt, Skirt, Apron, Bands, Wrap and the like) a plain weave, from the rest position (clothes have no texture coordinates), fading where finer than a pixel (eight pixels a thread, or it beat into moire). Full bodies only: phone and crowd copies share one `Crowd` material. `?noweave`. The character sheet tool (`people-sheet`) now loads `engine/look.js`, so its sheets show clothes as the games draw them (`noweave=1` to compare).
- **8. The sun in the sky**: over any game's own sky, a dome round the camera adds a sun disc and halo and, with a low warm sun, a glow along the horizon on its side; at night a faint halo only. Drawn only where the sky shows. `?nosun`. The games' own skies (gradients, moon, stars, clouds) are unchanged; giving them all one shared, richer sky would mean moving each game's sky code into the engine (six games share one `makeSky`, the Kendal family another).
- The materials are changed through a default `Material.prototype.onBeforeCompile` and `customProgramCacheKey`, not an own property, so `engine/batch.js` and `engine/joinbody.js` still merge them.

### The extra pass draws exactly as the screen would (fixed 24 November 2026, after a careful re-check)

- Three tone maps and turns colours into display colour only when drawing straight to the screen. The extra pass (corner shading, glow, grade) used to draw linear colour and leave both to the last step, so see-through layers blended differently (Bog Walk's night ground went grey-green), materials drawn without tone mapping (the gold guide arrow) came out duller, and a game that switches tone mapping (Bog Walk: off outdoors, on in the tube) kept the old setting in the extra pass. Now each material does both itself when drawn into the extra pass (`toneInPass`), the background and fog colours are handed over in display colour (once, when a game uses one colour object for both), the tone mapping is part of every shader's identity (materials are rebuilt when a game changes it), and the last pass hands the picture to the screen unchanged. Measured on Bog Walk at night with every feature off: the extra pass now matches drawing straight to the screen (only the animated people differ). `?nopost` draws straight to the screen, `?forcepost` through the extra pass with nothing in it, to compare.
- The glow now works on display colours: only above 0.965 (flames, lamps, the sun); at a lower threshold the court's windows and a bright sea sky blew out.
- At night the game's "sun" is moonlight (a blue light): no sun disc and no horizon glow (it would draw a second moon).
- The lights are looked up again every half second and at once when a light in use is taken away or hidden, so a new place never borrows the last place's sky.
- On a phone the colour grade switches off after slow frames, before the picture gets coarser.
- The sea (`engine/sea.js`, its own shader hook) now calls `lookHaze` for the haze and the extra pass.
- **Faces in the baked shading:** era.py's `_FACE` marks are stripped by the packer before the shading runs, so `shade.mjs` finds the face by the head bone (points that follow it more than half) and shades it lightly; the first bake had shaded faces as hard as cloth. All 707 bodies were baked again from their unshaded versions.

## Real surface pictures on big plain surfaces: `engine/surfaces.js` (24 November 2026)

`engine/batch.js` calls `dressSurfaces(place)` before it merges a place, so every game that batches its places gets it (all but Tivoli, which does not batch; Port Royal's buildings already carry its atlas). A large plain surface (a floor or ceiling slab, a wall at least 1.6 m high, a block at least 1.8 m every way, nearly all square-faced, not named as a door, window, shutter, gate or sign) takes one of Port Royal's pictures (`engine/building-tex.js`, `shared/textures/tex_1700.js`, now copied into every game by its `shared-tex.json`) by its colour: red brown brick, grey stone, pale plaster, brown wooden boards (floors only if thin; a thicker brown slab is a packed-earth yard), any other strong colour a painted render. The picture is tinted so the surface keeps the game's own colour on average, and shown at a strength by kind (plaster 0.25, stone 0.45, boards 0.6, brick 0.7: owner, "the walls can soften a bit more"). A face looking up on a wall, house block or ceiling slab is its roof and shows its picture at only 0.08, almost the plain colour (owner: "soften the roofs to almost look solid like the original", "I don't want the walls and roof to match"); it is marked by lifting its texture coordinates by 4096, which survives merging. Separate roof pieces (thatch, tiles, zinc) are never dressed. Before the file loads each picture shows as its own mean colour, so nothing is drawn black. `?nosurf` to compare; `window.__SURF` and `node tools/review/surf-report.mjs <game>` list what was dressed and why the rest was left. Checked by eye: Rose Hall's great hall, Stony Gut, the Selassie yard; first tries put boards on tree crowns, a hedge, doors, earth yards and an airport, each fixed by a rule above.

## Only lights glow (24 November 2026, replaces the full-screen glow)

A glow by brightness could not tell a lamp from a sunlit beach, so the glow is now selective (`engine/look.js` step 3, `engine/lightkind.js`). The lights are found by what they are: an additive glow (flame, lamp halo), an emissive material at least a quarter bright, an unlit surface in a bright warm colour (lamp glass, a lit window), or anything marked `userData.glow` (`userData.noGlow` leaves one out). Each frame they alone are drawn into a quarter-size buffer with everything else black (so walls and people still hide a lamp), blurred, and added where the picture is dark, fading out where it is already bright, so a lit window keeps its glazing bars. When no light is shown and on screen (most daytime frames) the extra drawing is skipped altogether. `engine/batch.js` keeps lights out of its merging, or a merged lamp would lose its colour and no longer be found. Computers and tablets; `?noglow`, `?glowview` (stronger, to see what glows), `?glowonly` (the glow alone). Checked: Bog Walk at night (lamp and windows), the Shark Papers court (candles) and quay (the sand does not glow), the Mad Master at dusk.

## Surfaces in one plane: each lifted only over what it overlaps (`engine/depthfight.js`, 24 November 2026)

`settleFights` used to give every face in a whole chain of touching faces its own step of polygon offset, with a slope factor growing with the step. A house body in Spanish Town (The Mad Master) reached factor -30 through its roof edge, and seen at an angle its front wall leapt in front of the windows 5 cm before it, so they came and went as you walked (owner, 24 November 2026). Now each face sits one step over the faces it really overlaps (a longest path through the overlap pairs, at most 48 steps), always with slope factor -1.

## engine/filmvoice.js: a narrator for timed film captions

`createFilmVoice()` returns `{ preload(captions, film), sync(caption, elapsed, film), syncScore(film, elapsed), say(file), hold(time, nextTime, captions, end), stop(), active() }`. `syncScore` plays `scores/score-<film>.mp3` at 0.40, ducked to 0.17 under a voice (owner rule 16); `say` plays a character's recorded line on the same channel so it never overlaps a caption (owner rule 17). A caption is `[time, text, clip]`; with no third field the clip is `voices/narrator-<film>-<second>.mp3`. It plays through the shared Web Audio master, so the sound button mutes it; a missing clip leaves the caption showing. While a clip speaks, `hold` keeps film time from passing the next caption. Used by the directors of Air Jamaica, The Mad Master, Morant Bay, Rose Hall, The Emperor's Arrival, Shark Papers and Windrush. Xaymaca's `src/narration.js` is now a thin adapter over this module (moved 26 November 2026), so no game keeps its own copy. See `docs/AUDIO.md`.

## Story voice: `engine/storyvoice.js` (owner, 27 November 2026: one path for every game, existing and future)

Every game reads its on-screen words through one module, so a change is made once. `const SV = createStoryVoice();` (fetches `voices/index.json`, decodes the clips ahead). Then:
- `SV.line(who, text, isMe)` in the dialogue box (clip key `who|text`; the player's own line or no clip stops the voice);
- `SV.card(title, paragraphs)` when a card opens (one clip: title, then paragraphs), `SV.stop()` when a button is pressed or a box closes;
- `...SV.look` into `createLookShot({...})` and `lines: SV.lookLines(lk)` for a look scene: the lines read one at a time over the close-up, each held until its voice ends, then the voice channel's 0.6 s pause and a 0.5 s breath (`BREATH` in `engine/lookshot.js`); the line clock is held just short of the next line, so a line never starts over the last one (fixed 28 November 2026; it was held exactly on it and every look read over itself), **no pop-up card**;
- `SV.narrator` (`engine/narrator.js`) for title cards and captions; film directors use `sharedVoice()` (`engine/filmvoice.js`) so nothing ever overlaps.
Clips: `tools/audio/card-text.mjs <game> [cardKeys] --write` lists the cards and looks, `tools/audio/<game>-cast.mjs` the characters; then record, `fetch-lines.mjs`, `balance-dir.mjs` (every clip at -19 LUFS) and check by transcription. `tests/story-voice.mjs` fails a game that builds its own narrator, uses `createFilmVoice` in a director, skips `...SV.look`, or shows a look pop-up. Older games with the shared `ui.js` layout: `python3 tools/audio/wire-story-voice.py <game>`. The new-game template already makes `SV`. A scene is no longer preceded by a Watch / Read card (`SHOW_CARD` in `engine/scene-warning.js`).

**Speakerless lines and character lines (27 November 2026).** `SV.line('', text)` plays the Narrator clip keyed by the plain text (`voices/index.json`); `SV.line(who, text)` plays the clip keyed `who|text`. Text lists: `tools/audio/story-told-lines.mjs <game> --write` adds a game's `who: NAR` lines to `voice-lines.json`; a cast script per game (`tools/audio/<game>-cast.mjs`, copy `bog-walk-cast.mjs`) writes `voice-cast.json`. Lines picked by a ternary in the story are only caught by `eventide-cast.mjs` so far. A line marked `imagined: true` (a real person's imagined words) has no clip and is never voiced. A line marked `sourced: true` plays its text-keyed clip in the recreated voice; `record: true` adds the gramophone crackle.

## Boats in the water, running streams, frozen boats, a pause between clips (27 November 2026)

- **`waterRing(boat, { y, width, color, points, axis, length })`** (`engine/boats.js`): a ring of foam where a hull meets the water, so a boat sits *in* the water, not on it (owner: "it looks like it's on it"). A dugout gives it its own lines (`userData.outline(y)`); a ship passes `points` ([[along, half]]) and `axis: 'z'`. Width grows with the boat's beam; `color` dims it at night. A dugout also gets a short wake behind the stern that shows with speed. Animate with `boat.userData.ring.userData.tick(time, speed)` (0 still, 1 under way). Xaymaca's `floatBoat` and `shipWater` (`places.js`) sink each canoe to a draught, ride it on the sea's swell (`sea.height`), pitch it with the waves and tick the ring.
- **`dugOut` options:** `seats: []` gives a bare canoe (an empty parts kit is now skipped instead of failing to merge), `seatLift` raises the seat boards above the rim notches, and `userData.outline(y)` gives the hull's edge at a height.
- **`createStream(parent, { points, width, y, seed, pools })`** (`engine/sea.js`): a shallow stream over sand that reads as running water: banks that wander in and out, darker wet sand along them, the sea's ripples and glints (`seaLook`), pale streaks that run downstream, and uneven pools. `stream.tick(t)` moves the streaks.
- **`engine/audit-course.js`:** a boat that moves in a camera scene must be marked `noBatch`, or the place's merge freezes it where it first stood while its crew moves on (line `frozen:`; the Xaymaca wrecks sat aground from the first second while their sailors sailed in). A boat with `userData.backing` (back-paddling, stern first) is judged by its stern.
- **`engine/audit-crew.js`** checks every boat with `userData.seatBoxes` against `userData.bottom` (the true inside bottom), not a raised kneeling floor. Xaymaca's big canoes now take part (they were skipped before).
- **`engine/filmvoice.js` `PAUSE` (0.6 s):** the voice channel counts as busy for that long after a clip ends by itself, so a film's next caption, a look's next line and a card wait for a breath (owner: "the pause needs to be between each full said clip"). `FV.active()` includes the pause.
- **Xaymaca's director** now uses `engine/shotpath.js`, so its films can cut (`cut: true`) instead of gliding through a roof.
- **A first step held behind its card:** in Xaymaca, Rose Hall, The Shark Papers and Air Jamaica, `go(FIRST, { hold: true })` waits for the first chapter card's Begin (the opening film played behind the card, two voices at once).

- **Look lines (28 November 2026):** `engine/lookshot.js` holds each line until its voice and pause are over; see "Story voice" above. Check a look's timing in a dev build with `window.__FV.active()` (Xaymaca exposes the voice channel).

## Trees, hills, ground and rocks for every game (28 November 2026)

The owner: "The trees need to look a bit more realistic and detailed while being efficient for mobile and desktop.. the square trees and red trees have to go and the mountain piles in some shots. If we can find existing assets, we can use them rather than create." Each game had its own copy of `tree()`, `palm()`, `flameTree()`, `mangoTree()`, `bush()` and `hillRing()` (a trunk and five faceted green balls; a ring of green half balls), and drew its ground on a small canvas as scattered rectangles. All of that now lives in the engine (rule 10) and is made from photographs.

**The pictures (all CC0, no credit required, credited here anyway).** `tools/flora/make-tex.py` builds two files from the reduced sources in `tools/flora/src/`:
- `shared/textures/tex_flora.js` (about 500 KB): a 1024 pixel sheet of leaf sprays, palm fronds, a banana leaf, a bush spray and a grass tuft, arranged from single scanned leaves (ambientCG LeafSet022, LeafSet005, LeafSet014); bark (Poly Haven bark_brown_02) and palm bark (Poly Haven palm_tree_bark); a forest canopy for hills, made from the same sprays; a grass tuft and a banana leaf on their own.
- `shared/textures/tex_ground.js` (about 750 KB): grass, earth, sand, dry sand, asphalt, red soil and gravel (Poly Haven grass_ground, leafy_grass, dirt, sand_01, coast_sand_01, asphalt_02, red_laterite_soil_stones, rocky_trail).
`tools/build.mjs` copies both into every game's `models/` (not tracked, like the shared animals). Run `python3 tools/flora/make-tex.py --preview` after changing the tool; it is seeded, so the result is the same each time.

**`engine/flora.js`: trees, palms, bushes.**
- `tree(h, seed, tone, opts)`, `mangoTree(h, seed)`, `poinciana(h, seed)`, `cottonTree(h, seed, opts)`, `planeTree(h, seed)`, `palm(h, seed)`, `bush(seed, s)`, or `makeTree({ kind, h, seed, spread, girth, plainStem, cards })`. Each returns a group on y = 0: a trunk with a flared foot, bent limbs and twigs in bark, and a crown of 60 to 170 flat cards of leaf sprays with see-through gaps. 500 to 1,500 triangles and two draws a tree, fewer once a place is batched. Phones get three quarters of the cards.
- The same signatures as before, so a game's `props.js`, `period-props.js` and `detail.js` only import and re-export them. `flameTree` is now `poinciana`: in leaf, not in flower (the red balls are gone, as the owner asked).
- A crown is lit as one round mass: every card's normals point out from the middle of the crown, and each triangle is wound both ways with the same normal. `LEAF_LIGHT` lifts every leaf colour for the games' soft light: judge it in a game picture, as with skin.
- The leaves stir a few centimetres in the wind, on the graphics card; still for `?shot`, `?test`, `?nowind` and for people who ask for less motion.
- `treeParts(opts)` gives bare geometries `{ wood, leaves, fruit }` for instanced forests (Nanny Town's `plantTrees`). `leafCrownGeo(list)` gives a crown for a game's own trunk (Nanny Town's winged cotton trees). `bananaLeafMat()` is the lit, pictured leaf every game's `banana()` uses (it was unlit and glowed).
- **`leafify(root)`** turns every other faceted green ball of leaves (an `IcosahedronGeometry` in a plain green material: hedges, shrubs, far woods, a game's own trees) into a clump of leaf cards, in place, so the piece keeps its name, parent and animation. `engine/batch.js` calls it for every place; Tivoli, which does not batch, calls it itself. Mark a mesh `userData.noLeaf` to leave it alone. `?noleafify` to compare.
- Look at the trees alone: `node tools/flora/preview.mjs`, then `http://localhost:8765/build/flora-preview/?kinds=broad,palm&seeds=2&hills`.

**`engine/hills.js`: wooded hills.** `hillRange({ radius, depth, height, seed, tone, shape, gaps })` is one connected range round a place, as one mesh: summits joined by saddles, spurs, a lumpy cover in the canopy picture. `hillRing(radius, count, hMax, { seed, base, shape, gaps })` is the old call and now makes a range. `woodedHill(r, h, seed, { tone })` is one broad, low hill with a soft foot (never steeper than 0.42 of its radius). The Mad Master game and Morant Bay had three rings of separate round "cockpit" hills; they are three ranges now, with the same gaps for the road. Selassie's and Air Jamaica's balls across the water and Tivoli's cones are ranges too. Far ridges that fade into haze stay in `engine/ridges.js`.

**`engine/ground.js`: the ground.** `groundTex(kind, repeat, base, { ruts })` is a photograph tinted to the colour the game asked for (so each place keeps its colours); it shows the plain colour until the photograph arrives. `tuftTex()` is the grass tuft. Every game's `T.grass()`, `T.dirt()`, `T.sand()` and `T.tuft()` call these.

**`engine/rocks.js`: stones.** `smoothRocks(root)` (called by `engine/batch.js`) gives every grey or brown `DodecahedronGeometry` or low `IcosahedronGeometry` a lumpy rounded shape of the same size with smooth shading. `userData.noRock` leaves one alone; `?norocks` to compare.

**Rules for new scenery.** Use the engine's trees, hills and ground; do not build leaves from balls, cones or boxes, or hills from half balls or cones. A tree's size is its real size: a mango 6 to 9 m, a coconut palm 6 to 10 m of trunk, a silk cotton 13 to 25 m, a street tree 3 to 5 m. If a place needs a plant the engine lacks (breadfruit, ackee, bamboo, tree fern, sugar cane), add it to `engine/flora.js` and the leaf sheet, not to the game. The audit of every game's environment on this day, with what is still open (sky, vehicles, interiors, building fronts, animals), is `docs/reviews/environment-20261128.md`.

## Cars with real shapes: `engine/cars.js` (28 November 2026)

The owner: "the cars look like crap.. they could look better and more accurate". `engine/roadcars.js` drew every saloon from one flat side outline pushed out to its width. `engine/cars.js` builds each car as a **named model of its years**, lofted: a row of cross-sections from nose to tail, rounded at the roof, shoulders and sills, the glass leaning in, the plan narrowing to a rounded nose and tail, round arches over the wheels. Glass is laid on the body's own points, so it follows every curve. One painted mesh and one glass mesh a car (the shared `PAINT` and `GLASS` materials), about 2,600 triangles.

- `car(model, { colour })`, `MODELS`, `carFor(era, seed)`. Models: Morris Minor 1000, Austin A60 Cambridge, Ford Anglia 105E, Volkswagen Beetle 1200, Mini (the 1960s); Lada 1200, Toyota Corolla E70 (1970s and 1980s); Toyota Corolla E140, Toyota Probox (2000s on).
- `saloonCar({ colour, era, model, seed })` in `engine/roadcars.js` now returns one of these for its era (`slab: true` gives the old one), so Eventide, Melissa and Windrush changed without edits. The Emperor's Arrival (`kingston-vehicles.js` `car`) and Tivoli (`vehicles.js` `sedan`) call the engine too; Tivoli's `bake` keeps vertex-coloured meshes whole.
- **Sources (rule 3).** Lengths, widths, heights, wheelbases and wheel sizes are the makers' figures as commonly quoted; the shapes follow each model's well-known side view, drawn from memory of photographs in this session, not traced. Each model is "to check against photographs" in `docs/reviews/environment-20261128.md`. No badges; plates are blank unless a game adds its own.
- Look at them: `node tools/vehicles/preview.mjs`, then `http://localhost:8765/build/vehicle-preview/?v=morrisMinor,vwBeetle&cols=2&c=4.6,1.7,4.6&l=0,0.65,0`.
- **Still the old flat-sided kind:** the buses, the van, the lorries, Tivoli's minibus, Selassie's city bus and truck, and the `truck` in each game's props.

**The audit and engine trees.** An engine tree's trunk mesh carries `userData.veg` and `userData.stem` (its radius), so `engine/audit.js` treats its wide box of limbs as a plant, not a wall, and still checks the stem itself for growing up through a roof.

## Real models of real cars: `engine/carmodels.js` (28 November 2026)

The owner, of the first hand-built cars: "did you check for models of some of these cars? and pics? some of the windshields dont look accurate". They had been drawn from memory. Two things followed.

- **Photographs.** Reference photographs of each model were fetched from Wikimedia Commons and the code-built shapes corrected against them (the windscreen now sits between two pillars under a header rail, the door glass runs forward under the screen pillar, the Anglia's back window leans backward under its roof).
- **Real models where a good one exists.** Sketchfab carries freely licensed (CC BY 4.0) models of several of these cars. The owner supplied an account token (saved on the environment for `api.sketchfab.com`; the download API needs it). The models used, with makers and links, are in `shared/sources/vehicles/LICENSE.md`: a Ford Anglia 105E (fishermans garage's, from 5 December 2026: the first one, Grayson08's, was a cartoon car), a Mini (Mk1), a Lada 1200 (VAZ-2101), and two Toyota Hiaces (the 2004 minibus and the 2013 van). `tools/vehicles/pack_cars.mjs` turns each to face +x, scales it to the real length, stands it on the ground, merges its plain colours into one "trim" material, keeps "paint" and "glass" apart, simplifies and shrinks pictures to 512 pixels, and writes `shared/models/car_<key>.js` (44 KB to 370 KB). `tools/build.mjs` copies them into every game; a game downloads only the ones it shows.
- **How a game gets one.** Nothing to do: `car(key)` in `engine/cars.js` draws the code-built shape at once and calls `dressCar`, which swaps in the real model when it arrives (the car's group is `noBatch`, and Tivoli's `bake` keeps such groups whole). `?nocarmodels` to compare. `REAL` in `engine/carmodels.js` lists which keys have a model, whether its body takes a colour (`paint`) or its picture is washed with one (`tint`).
- **A model with one colour at each point** (the Rover P4, the Anglia): `engine/carmodels.js` `vpaint: true` reads the colour as a code (body mid-grey 0.225, chrome and glass 0.775, tyres 0) and repaints. When the maker's own colours are not in that code, give the car a `remap` in `pack_cars.mjs`: it gets each point's colour and where the point is in the car's own frame (`h` height, `u` along the length, `s` out from the middle, `w` distance from the nearest axle in wheel radii; the glb's node turn is applied first, because many models are stored on their side), and returns the new colour. `wheels` (the axles along the length) and `wheelR` (radius as a share of the height) draw the wheel rings. The Anglia is the example.
- **Credit is required** (CC BY): each game that can show these cars names the makers in its Credits panel (The Emperor's Arrival, Tivoli, Eventide, Melissa, Windrush).
- **Provenance matters.** Two candidates were refused because their material names suggest they were taken from commercial games, whatever licence their uploaders chose. Prefer a model whose maker says they made it.
- **Still code-built** (no good free model found): Morris Minor, Austin A60 Cambridge, Volkswagen Beetle, Toyota Corolla E70 and E140, Toyota Probox, and all buses and lorries.
- **Weight.** The Anglia is 18,000 triangles and the Hiace van 17,700: fine for a few parked cars, too heavy for a crowd of them on a phone. Simplify further if a place needs many.

## Pushed loads: a wheelbarrow (`engine/pushload.js`, 29 November 2026)

`pushLoad(body, propModel('barrow'))` makes the barrow the body's child and, every frame from `gripTick` (a `{ reach }` grip entry, after the mixer), puts its handle grips midway between the two palms and swings it down about them until its wheel touches the ground ahead, along the way the body faces. Nothing is keyed by hand, so it holds for walking (`BarrowWalk`), standing (`BarrowIdle`) and tipping out (`BarrowDump`: the hands rise and the barrow tips forward over its wheel). The barrow model is `engine/propmodels.js` 'barrow' (its wheel meets the ground at x 0.63, its grips are at x -0.70, 0.27 m up); another pushed thing passes its own `{ grip, wheel }`. For a background worker: `work` with `between`, `walk` and `back` both `BarrowWalk`, `idles: ['BarrowIdle']` with `fixedIdle`, `pick: 'BarrowDump'` and **`takeUp: false`** (new in `engine/ambient.js`: the load is put in for them at the loading end, with no bend; only the far end plays the bend clip). Kendal's road navvy is the example (`games/kendal/src/life.js`, `main.js` makeBody: a heap of red earth in the tray shows while the barrow is full).

## Carried loads: put down and taken up with the body (`engine/carryload.js`, 28 November 2026)

Owner, 28 November 2026: "when carrying we need to ensure hands position properly, and if they are dropping off, as in Kendal, they are placed down at the end of a clip so it looks realistic."

Before this, `engine/ambient.js` hid a carrier's load at the bottom of the bend (`spec.show`), so a basket that had tipped forward on a bending head vanished and nothing was left on the ground (seen by eye in Kendal's railway works, Chapter 1). Now `carryLoad({ obj, make, pose, lift, held })` builds a rig per carrier and a game gives its hooks to the person's life spec:

```js
const rig = carryLoad({ obj: load, make: () => hamper(0x9a7a48) });   // after hold() / grip() has parented obj to the body
spec.life.show = rig.show; spec.life.put = rig.put; spec.life.hand = rig.hand;
```

- **Hands:** both palms hold the load's sides while it moves (`handsOn(model, item, weight)` in `engine/grip.js`, a two-bone reach per arm). The rig gives `gripTick` a `{ reach, bones }` entry, so the reach runs after the mixer and the arms get the same posture handling as the hand that steadies a head load. The weight eases the arms onto the load and off it.
- **Put down:** the load comes off the head upright and is held about half a metre in front of the face (so it clears the head and the hat) as the body bends, then settles on its spot by the lowest point of the bend and **stays** (a pile of six, the oldest spot reused). The first spot is straight ahead where the hands reach; the next two sit beside it, then a row further on.
- **Take up:** a copy waits on the ground and grows in as the hands come to it, then rises in front of the face to the carrying place and ends **exactly** where the game first put it.
- **When:** the load reaches the ground (or leaves it) when the hands are lowest in the bend clip. `handsLowAt(model, clip)` finds that moment once per clip by posing the body at 41 points and putting it back. The engine's own bend point is the hips' lowest, which in `PickUp` comes late, as the knees bend to rise: the basket was held out at waist height for four seconds first. Without hands or tracks the rig falls back to the engine's point.
- **The next load waits:** after the first trip, when a load is put down the next one appears at the pick-up spot (far from the carrier), full size, so nothing grows out of the ground in front of them.
- One object shows the load in every frame, nothing jumps, and a copy takes over in the very place the load reached. A copy is the size of the carried load. A body with no hands lowers it straight down.
- `engine/ambient.js` calls `spec.hand.start / step / land / end` during the `PickUp` bend (`land` at the lowest point, read from the clip); without `spec.hand` the old `show` and `put` still work.
- `ambientCheck` (`?test=ambient`) reports a carrier that switches a load with `spec.show` but has no `spec.hand` ("the load vanishes at the bottom of the bend").
- `tests/carryload.mjs` checks all of it with real three.js objects. Kendal's basket and bunch carriers use it; the game's own pile code is gone (rule 10).


## The yard dog: `engine/dogs.js` (28 November 2026)

`yardDog({ points, seed, scale, coat })` is a lean brown mongrel that walks between hand-picked points and stands a while at each; push `dog.userData.tick` onto the place's tickers. The model is CC BY (MAXDESIGN-3D; `shared/sources/animals/LICENSE.md`), so each game that shows it names the maker in its Credits. One clip holds a walk and a pause: the walk loop is 5.7 s to 7.067 s, the standing part 1.6 s to 5.2 s (played back and forth), and the walk's speed is set from the stride so the paws do not slide. Use one dog in a yard or a lane, never in a scene of grief or threat. First used in Windrush's yards. Its route is not yet in the audit: choose open ground away from story people.

## One sky (`engine/sky.js`)

`makeSky()` returns `{ dome, stars, moon, clouds, setSky, objects }`, as each game's own copy did, so a game adds `...sky.objects` to its scene and calls `sky.setSky(top, horizon, stars, moon, light)` when the hour changes. The dome has three bands (a deeper top, the game's top colour, a pale glow by the horizon). The clouds are in two layers, small flat ones low and a few big soft ones higher, tinted by the hour, and they drift a full turn in half an hour. They hold still in `?shot=` and `?test=` views and for people who ask for less motion. Do not write a sky in a game: every `gfx.js` passes this one on (rule 10). Tivoli's `sky.js` is still its own and is to move here.

## Light that serves the story (`engine/look.js`, "drama"; `engine/flame.js` `firePool`)

Owner, 28 November 2026: "Are we looking at appropriate lighting for scenes etc? ... is there room for improvements? or for dramatic effect": "do all of them". All of it rides on the colour grade every game already has, so every game gets it and it costs almost nothing.

| What | How a game gets it |
|---|---|
| Dawn and dusk hold deeper shade and warmer light; night keeps its darks so lamp and fire light read against them | automatic, from the place's own sun and sky |
| Shafts of light from a low sun, where leaves, a roof edge or a doorway cut it | automatic on computers and tablets when the sun is in view; off on phones (`?noshafts` to compare) |
| Dust drifting in the light when the sun is low | automatic on computers and tablets (`?nodust`) |
| A pool of warm, flickering light round a fire | `firePool(fire, { intensity, distance })`; the cooking fires of the Mad Master game and Morant Bay use it |
| Storm light: green-grey and dim | `stormLight(k)`, 0 to 1; Hurricane Melissa sets it from its wind |
| Lightning: one soft double flash | `lightning()`; gentle on purpose (children, flashing lights): about a third brighter for a tenth of a second, at most once in three seconds, never for people who ask for less motion. Melissa calls it in the worst of the wind, with its thunder a moment after |
| A darker look for a scene of dread | `matureLook(on)`. **For particular scenes only, never a whole game** (owner, 28 November 2026). Used by: the Mad Master game (the search, the hall and the sinkhole, stages 45 to 58), Rose Hall (the legend told at night, stages 23 and 24), Morant Bay (the night meeting, stages 30 to 34), Tivoli (the May 2010 chapters, 4 to 6) |
| A change of light inside a film or a look | `lightBeat('sunbreak' | 'dim' | 'cold', seconds)`, then `lightBeat(null)`. Used by: The Emperor's Arrival (the light warms as the aircraft door opens), Kendal (the colour drains as the train runs away), Bog Walk (the picture dims when the valve is shut and the lamps go dim) |

Faces must still read (rule 9): none of these lowers the middle tones by more than a fifth.

**The corner shading leaves cut-outs alone.** The ambient occlusion pass draws every mesh as its whole shape, so a card of leaves counted as a solid square and whole cards in a crown were shaded dark. Anything with `alphaTest` and a picture is now left out of that pass.

## Wet ground (`engine/wet.js`)

`wetGround(root, w)`, w from 0 (dry) to 1 (soaked): every surface under `root` that wears one of the engine's ground pictures goes darker and a little glossy, as wet earth and a wet road do (a road most, grass least). Each material's own colour and roughness are kept and put back at 0. Call it when the wetness changes, not every frame. Hurricane Melissa eases it up as rain falls and keeps the ground damp the morning after; its rain splashes and mist are in `games/melissa/src/storm.js`. Any other game with rain should use the same call.

## Faces: lips, mood and eyes (`engine/face.js`, 29 November 2026)

`createDialogueCast` makes one `createFaces({ voice: sharedVoice() })` and calls it for every line: `speak(body, { mood, scene })` for the person whose line it is, `listen(body, ...)` for a player's line, `quiet()` for a told line, `stop()` at the end of the talk. A game writes nothing of its own (rule 10). The speaker's lips read the clip's lip track (`voices/lips.json`) at `filmvoice.playing().t`; without a track they open with the voice's loudness. The look of each mood (`LOOKS`), the mouth for each sound (`VISEMES`) and the blink and glance timing are in the module. Bodies get their faces from `tools/people/face.mjs`; the whole system is described in `docs/TALKING_FACES.md`. A piece with shape keys (the face, the teeth) is never joined and not watched by `engine/joinbody.js`.

## Dialogue cast: gestures that match the words (`engine/gesture.js`, 28 November 2026)

**Each line on its own speaker (29 November 2026).** `DC.line(line, { body, isMe, speakers })`: `speakers(who)` returns the body of whoever says the line. A line by someone else in the scene plays on their body (mouth and gesture) while the person you tapped listens; a voice with no body here (null) moves no mouth. Every game's talk passes it (owner: Diego Mendez's mouth moved to the interpreter's words). `tests/gesture.mjs` covers it.

The one model for how people move while they talk, in every game and in `games/_template` (owner, 28 November 2026: "a standardized model for the existing and all future games is important"; the goal is in `docs/CAST_MOTION.md`).

```js
const DC = createDialogueCast({ voiceBusy: SV.busy, moods: LINE_MOOD });   // beside the story voice
DC.line(line, { body, isMe });   // for every line the dialogue box shows: line { who, text, mood?, anim? }, body = the person's model
DC.end();                        // when the talk closes
```

- **The mood decides the gesture.** A `mood` on the line wins; then the game's `LINE_MOOD` table, keyed by the line's text like the voice clips; then a careful guess from the words (a question mark, "yes", "no", "thank", a greeting). Moods: calm, explain, question, yes, no, happy, greet, thanks, angry, sad, afraid, speech, point (table `GESTURES`).
- **Only right clips.** Never a rule 4 clip (`engine/rule4.js`), a clip the game does not ship, a standing clip for a seated person or the other way round, a hand gesture for someone holding something, a lively clip in a sad scene, or the same clip twice running when the mood has another. A salute only in uniform; a person marked `userData.silent` (Nanny) never gestures to speak.
- **A laugh needs a line that laughs** (29 November 2026). A happy line plays Laugh only when it has "!" or "Ha"; a warm, quiet one ("The river sings here.", "In 1969 he was named a National Hero.") gets HappyIdle or Talk2 instead. Seen in play: Garvey's printer laughed at "Brave. Speaking up early takes courage."
- **It lasts as long as the line.** The gesture starts with the line and the person settles back to their idle when the recording ends (`SV.busy()`), or after the time the words take to read when there is no recording or the sound is off.
- **The listener reacts.** For the player's own lines the person reacts (a nod, a head turn, a sad look).
- A line that names its own clip (`anim`) keeps it.
- **Narration that names an action makes the person do it** (29 November 2026). A told line (no `who`) settles the person, unless it carries `act: '<clip>'`: `{ who: NAR, text: 'Marcus Garvey nods.', act: 'Nod' }` plays Nod on the person being talked with while the words show. The same guards apply: a clip the game ships, never rule 4, seated or standing as they are, a kneel or other protected pose kept, and no talking clip for someone who never speaks (a nod is allowed).
- **The gesture audit** (29 November 2026): `moodClash(text, mood)` names a mood that the line's own words contradict (a cheerful or welcoming gesture on a line about death, slavery, fire or a hanging; a question tag on a line that asks nothing; a nod on a "no", a shake on a "yes"). `tests/gesture.mjs` runs it over every line of every game, and dev builds add it to each `window.__DC_LOG` entry as `clash`.
- `tests/gesture.mjs` checks the rules, fails a game that calls `chooseGesture` or `createLineCast` itself, and fails a spoken line that has no mood (not in `LINE_MOOD` and no `mood:` or `anim:` of its own; a line built with `${...}` needs a `mood:` field). `tests/clips.mjs` fails a game that grows its own talk rotation.
- In use: all nine games with talk (Xaymaca, Port Royal, Bog Walk, Eventide, Garvey, Kendal, Melissa, Nanny Town, Tivoli) and the template.



## Added on 29 November 2026 (the environment chat's second pass)

Each of these is one shared piece; the games call it, none keeps its own copy (rule 10).

| Piece | Where | What it does | Used by |
|---|---|---|---|
| A tree with no leaves | `engine/flora.js` `makeTree({ ..., bare: true })` | trunk and limbs only, for trees stripped by a hurricane | Melissa's aftermath (`bareTree`, `fallenTree`, torn limbs) |
| A hill with a level top | `engine/hills.js` `woodedHill(r, h, seed, { flat })` | a round level top `flat` metres across, for something standing on the hill; `userData.top` is its height | the Mad Master game's castle hill (the castle hung over a dome before) |
| Headlands that slope into the sea | `engine/ridges.js` `makeRidges({ ends })` | a short arc (under 1.2 radians) now slopes down over 45 per cent of its length at each end by default, never a flat block ending in a cliff | Xaymaca, The Shark Papers |
| Clay walls | `engine/house-detail.js` `daubTex(repeat)` | wattle and daub: even clay, grit, trowel marks, a damp foot; no bold marks that repeat into rows | Morant Bay, the Mad Master game |
| A relaxed hand | `engine/grip.js` `relaxHand(model, side, curl)` | a free hand's fingers bend softly toward the palm (call after the mixer and after `reachTo`), for a hand carrying something over its arm | Air Jamaica's crew with their scarves |
| The view comes back level | `engine/lookshot.js` / `engine/lookkit.js` `level` option; `engine/lookassist.js` | a look scene calls the game's `level()` as it eases out; the look assist eases a view it tilted back to level once nothing is in reach (unless the player turned it). Every game passes `level`; `tests/look-level.mjs` checks it | every game |
| A look's action has its own clock | `engine/lookshot.js` | the thing acts in one smooth movement and is no longer held while a line is read aloud (Xaymaca's cassava froze mid-flip) | every game |
| Film lines start from their first word | `engine/filmvoice.js` `play` | the starting point is measured when the caption appears, not when the clip arrives; only a line picked up after a pause joins part way | every film |
| A bell for chapter changes | `engine/audio.js` `chapterChime`, `bell` | a soft hand bell made from numbers rings at every chapter end and every chapter title; `engine/storyvoice.js` no longer reads "Chapter finished" aloud | every game |
| Imported loaders are called | `tests/model-loaders.mjs` | fails when a game imports `loadBeasts`, `loadMule`, `loadDog`, `loadCars` or `loadFlora` and never calls it (the Mad Master's mules were only their bags) | every game |
| The corner shading leaves cut-outs alone | `engine/look.js` `SoftCorners` | anything with `alphaTest` and a picture is left out of the ambient occlusion pass (leaf cards shaded as dark squares) | every game |
| Sun shafts | `engine/look.js` | the sun's place in the picture is measured from a point inside the far plane; it lay beyond it before, so the shafts never showed | every game |

The yard dog (`engine/dogs.js`) now walks in the Windrush yards and on Eventide's Slipe Road (daytime chapters before the fire only).

| Garden plants | `engine/plants.js` `bamboo`, `hibiscus`, `croton`, `breadfruit`, `ackee`, `bougainvillea` | bougainvillea(len, seed) grows over a garden wall top (y 0 the coping, +z the street), green leaves with lobes hanging down the street side and clusters of magenta bracts; bamboo as arching culms ringed at the nodes with long leaves; hibiscus with five-petal red and pink flowers; croton in gold, red and green; breadfruit and ackee with their fruit. They replace five games' own copies (green balls on sticks) | Kendal, Eventide, Melissa, Bog Walk, Windrush |
| A dead leaf | `engine/flora.js` `dryLeafMat(kind)` | the photographed leaf drained of colour with a dry brown over its brightness (a tint cannot turn the green photo brown) | Melissa's aftermath: flattened bananas and torn limbs |

## Chapter titles and point lights (29 November 2026)

- **`N.title(text)`** (`engine/narrator.js`): every game's `chapterFade` reads its title with it. A title is held until it ends: a later line with no clip does not cut it, and a later line with a clip waits for it. The scene behind the title card starts at once, and its first step's line (often one with no clip, which stops the voice) cut the title off before a word was heard (owner, 29 November 2026, Nanny Town chapter 2). `N.stop()` still ends it.
- **`afterYou(fn)`** (`engine/hud.js`): the chapter title waits for the "Who you are" card. `onceWhenClear` showed the card once the screen was clear, which was after the chapter title had faded in and started speaking (Bog Walk, Eventide, Kendal, Melissa, Port Royal), and in Garvey the card cut the title off. Each game's `chapterFade` starts with `if (afterYou(() => chapterFade(title, sub, fn))) return;`.
- **A ball of leaves** is now an audit fault (`auditPlace`, "ball of leaves@"): a faceted green or olive icosahedron or dodecahedron at least 25 cm across that `leafify` did not turn into leaf cards.
- **`roundDot()`** (`engine/dot.js`): the round soft dot for any `THREE.Points` (fireflies, sparks, stars). A PointsMaterial with no map draws squares (owner: "the fireflies in nanny town also look like little squares"). Used by `engine/life.js`, `engine/sky.js` stars, `engine/blaze.js` sparks, Eventide's sparks and Nanny's fireflies.

## Sounds with a place (29 November 2026)

- `engine/audio.js` **`placeAt(position, camera)`** gives the stereo pan from where a spot is relative to the camera's view, and a loudness that falls a little with distance (never below `floor`, 0.75, so a storm's bang still carries). Call **`setListener(camera)`** once and a game's one-shots can pass only a position. Melissa's zinc sheets, satellite dish and tree crack use it; its gusts sweep across from one side to the other.
- `engine/helicopter.js` **`rotorSound()`** now has three layers (the rotor thump, the blade slap when near, a faint turbine whine) and **`at(position, camera, dt)`**: distance, pan, a low-pass that opens as it nears, and Doppler on the chop and the whine. **`muffle(k)`** dulls it (through a curtain or a wall). `level(v)` still works for a sound with no place.

## Building-site and harbour models: `engine/propmodels.js` (29 November 2026)

Real models found and downloaded the way the cars were (Sketchfab, CC BY 4.0, credited; `shared/sources/construction/LICENSE.md`), packed by `tools/props/pack_props.mjs` into `shared/models/prop_<key>.js` (true size, standing on y = 0, long side along +x, meshopt, 512 px pictures; an older specular-glossiness material is converted so its colour picture stays; `cover` paints a name out of a picture; `mute` dulls one). Keys: `dozer`, `mixer`, `handcart`, `barrow`, `bags`, `sand`, `ship`. `placeProp(parent, key, x, z, ry, y)` puts a group in place at once and fills it when the model arrives; the group is `noBatch` and `liveSwap`, so `engine/batch.js` and Tivoli's `bake` keep it whole. First used by Tivoli (moving day, the waterfront).

## Words on the screen, one rule for every game (`engine/hud.js`, 29 November 2026)

`engine/hud.js` is imported by every game and the template, and puts these in at import, so they hold for current and future games without a per-game copy:
- **Cinematic captions** (`CINE_CAPTION_CSS`): the caption in the lower bar (`body.cine #sub`, Port Royal's `#cinesub`, Tivoli's `#fightcap`) is as wide as its words, up to the screen less 32 px and 72rem, and a line that must wrap is balanced. Each game had its own cap (800 px, 44rem, 36rem, 34rem), so lines broke in two on a desktop (owner: "some lines cut into two lines too soon"; "for phones.. the maximum that looks good before wrapping").
- **The chapter title card** (`CHAPTER_CARD_CSS`): one font and one size in all 16 games, bigger than before and centred: the title in Alfa Slab One, `clamp(46px, 9vw, 104px)`; the line under it in IM Fell English italic, `clamp(21px, 3.4vw, 36px)`, with room for a whole sentence on one line on a desktop (80rem). The rule loads both fonts itself. Ids: `#fadeT`/`#fadeS`, Tivoli `#chfadeT`/`#chfadeS`.
- **No flash before the chapter card** (`engine/cine.js` `playChapterFade`): the card is opaque from its first frame (it faded in over 0.7 s, so the new place showed through first); it still fades out gently.

- **No journal notice during a talk** (`hudTidy` → `journalQuietInTalk`, 30 November 2026): a "Journal: ..." notice that comes up while the dialogue box is open sat behind the box in every game (each game puts its notice 128 px up, where the box is), and the owner asked whether both were needed ("feels like a lot of reading"). Now, while the box is open, a notice whose words start with "Journal" is dropped and the Journal button glows twice (`glowJournal`, `JOURNAL_GLOW_CSS`); its count has already gone up. Other notices, such as a wrong answer's "Not that one. Try again.", still show, and journal notices outside a talk are unchanged. It watches the game's own notice, so no game needs code for it; Garvey's own copy (it held the note until the talk closed, `laterToast`) was removed.
- **One end screen in every game** (`engine/recap.js`, 30 November 2026; owner: "the button layout needs to be standardized for this end screen for all 16 games", "all should end on you can read your journey in the journal"). On the final card (the one `addRecap` is given) the buttons are always, in this order, one centred column of equal width: "Read your journey" (filled gold, opens the Journal), "Chapters" (the chapter list), "Exit" (gold outline), styled by the engine (`.endbtns`); the game's handlers are kept, a missing journey button is made, and other buttons are dropped. Other cards on the same card element keep the game's own buttons. The words end on `END_LINE`, "You can read your journey in the Journal.": Bog Walk, Eventide, Garvey, Melissa, Port Royal and Tivoli were reworded to say it and their end card re-recorded; a card that does not say it gets it as the last paragraph, read after the card from one clip every game has (`tools/audio/shared-voice/`, copied in by `node tools/audio/shared-voice.mjs`; `tools/audio/coverage.mjs` fails without it).

## A pointing hand points (`engine/anim.js`, 29 November 2026)

The owner: the cousin's "Point" had "his finger twisted". Mixamo's Point clip leaves all four fingers loosely curled, and the bodies' own bind pose has relaxed, curled fingers too, so the hand read as a half-closed fist. While any `Point...` clip plays, `ctl.tick` straightens the index finger of the pointing hand (the one farther from the chest): the first joint lines up with the wrist-to-knuckle line, the two outer joints with the joint before them, blended by the clip's weight so it eases in and out. Every game gets it. `handPose(m, clip, w)` does the same for a body posed by hand; the review sheets (`tools/review/people-sheet.src.js`) call it, so a sheet shows what the game shows. Also new: **`ctl.snap(clip)`** switches straight to a clip with no blend, for someone put straight into a pose (Xaymaca's paddlers seated in their canoes as a film starts; blended, they were seen dropping in).

## Nanny Town's check results, fixed in the engine (30 November 2026)

- **Skin in every light** (`engine/skin.js`, `lightSkin(material, { skin, pale, owner })`): skin lightened (1.55, rule 9) with a warm glow of its own that follows the scene's hemisphere and sun light by itself (strong at night, faint in full sun), so the shadowed side of a face is never black. Kendal and Port Royal had their own copies; Nanny Town now uses the engine's, and other games move to it as they are touched.
- **"Looks fallen" measured from the feet** (`engine/checks.js` `hipRatio(m, standing)`): hip height over where the body stands now. Measured from the ground a person started on, Mama and Quamin walking down to the stream on the mountain read as lying down. Nanny Town and Port Royal use it.
- **No walking in place** (`engine/ambient.js`): a trip of a step or less starts no walk, and a walker that is blocked waits half a second on its idle before trying again (it flickered between walk and idle while barely moving). **No sliding feet** (`engine/follow.js` `walkMax`): a follower is never faster than its own walk's stride can carry; one allowed to run runs past that, one not allowed keeps to a walk.
- **Forests drawn by patches** (`engine/forest.js`, `instanceForest`): many copies of a plant split into square patches, each a `THREE.LOD` with its own bounds, so a patch out of view is not drawn and a far patch (from 35 m in Nanny Town) draws a tree with about a third of the leaf cards. Nanny Town's trees used it first.
- **Lighter clothing pieces** (`tools/models/slim-pieces.mjs`): head wraps came out of the body builder at 11,000 to 15,000 triangles (it subdivides the wrap); they are simplified to a quarter with meshoptimizer in every game (55 bodies), and in the light bodies (`_lo`) wraps, caps, hats and teeth go to about 600 (95 bodies). Checked by eye on Nanny Town's woman (front, three-quarter, side), a Xaymaca sailor and the light man and woman. Run it again after bodies are rebuilt.
- New Nanny Town has fewer huts (6 round the clearing, 24 across the valley) and less forest, at the owner's request ("rebuilt town looks busy").
- Still over the 450,000-triangle budget (measured without shadows): the town about 657,000 (its 19 people are most of it), the estate about 608,000, the lookout 503,000, New Nanny Town 473,000; the town's draw calls are 395 against 220. Next: lighter bodies for the townsfolk near the edge of view, and fewer patches per place.

## Rowing and paddling (`engine/oarhands.js`, `engine/oarcheck.js`, 30 November 2026)

The owner wanted this "visually perfect", with nothing passing through anything solid. In their words: "they dont grip and move with both arms for the oars", "I dont want to accept any issues on this", and "if the animation clip is wrong.. try another way". There is no rowing clip, and the Paddle clip's own swing ran out of time with the paddle. So the stroke is made in the engine, and a clip gives only the posture.

**The helpers**
- `pull(model, points, { lean, twist, tilt, dirs })`: each hand goes to the nearest point (an oarsman's grips). Given `dirs`, the hand closes round the handle (`fistOn`). `lean` bends the trunk forward, `twist` turns it about the spine and `tilt` bends it to the side; all are taken off again each frame, so they never build up over a seated clip.
- `holdShaft(model, top, dir, { want, bend, move, fist })`: both hands on a paddle.
  - The top hand takes the grip. The lower hand is the one on the paddle's side, about `want` (0.45 m) down the shaft.
  - Both hands close round it.
  - `bend` lets the trunk lean to reach. The canoes use 0: a lean to reach made the paddlers look contorted.
  - `move: false` keeps the shaft where the game set it.
- `armTo(model, side, T, pole)`: a two-bone arm with the elbow aimed toward `pole`, a world direction. Each bone turns the least it can.
- `fistOn(model, side, P, dir, { pole })`: the hand closes round a shaft (with `pole`, the arm reaches by `armTo`). `radius` is the shaft's radius (0.017 m, a 3.4 cm handle). Where the shaft sits in the fist is fitted once for each hand from its finger joints (see "Oars, grips and the boat's edges" below), not taken as half way along the middle finger.
  - It turns, at most about 50 degrees, so the shaft runs across the palm.
  - The fingers and thumb curl round it.
  - The arm sets the shaft inside the closed fingers, not through the wrist.
- `feetInside(model, toLocal, inside)`: a seated person's feet and knees are brought in toward the keel, and up where the hull narrows, so none goes through the hull. The leg bends at the knee to put them there.
- `engine/oarcheck.js` `paddleClashes({ boat, paddles, bodies })` reports a fault when, at any centimetre along a paddle:
  - it goes through the side or the bottom of the boat;
  - it goes through a person, including the holder's own upper arms;
  - it goes through another paddle.

  A boat must give `halfIn`, `halfOut` and `sheer`, the shared dugout and rowing boat do.

**Xaymaca's canoes** (`games/xaymaca/src/places.js`, crew ticker), rebuilt on 30 November 2026 (owner: "find a better rowing animation and reference to fix this once and for all"). No free single-blade paddling clip exists: Mixamo has none, and the canoe packs on the Unity and Unreal stores are paid. The old base pose, the owner's kneeling Paddle clip held still, turned the shoulders about 60 degrees round, and it sat the paddlers low in the middle of the dugout. A shaft that had to clear the rim from there lay out at a slant, the blade stayed above the water, and the arms twisted to hold it. Now:
- **The seat and the canoe:** each paddler sits upright (SitIdle, held still) on a block at the side he paddles on, his hips a little above the rim (`zUse`: at most 0.6 m out, 0.2 m inside the hull's inner side). The big canoes ride loaded, "the gunwale not a span above water" (Ferdinand): `userData.draught` puts the rim about 0.2 m above the sea, and an unseen lid at the rim keeps the sea from being drawn inside (`canoeWaterMask`, as `rowBoat`'s `mask`).
- **The stroke**, as paddling coaches teach the forward stroke:
  - The blade goes in near the feet, draws straight back close beside the hull, and comes out at the hip.
  - The top hand stays at about shoulder height, ahead of the blade, out beyond the paddler's own shoulder. The shaft therefore stands nearly upright beside his head, never across his face.
  - The trunk winds toward the paddle at the catch and unwinds through the pull, and leans a little out over the side (`pull`'s `twist` and `tilt`).
  - The whole crew strokes together.
- **The paddle:** it has a short crossbar at the top. Oviedo's 1535 print of a canoe paddler shows one hand on the top bar and the other on the shaft. The blade's face pushes the water back. The top hand closes round the bar and the lower hand round the shaft, with the elbows aimed: `armTo(model, side, T, pole)`, a two-bone arm whose elbow lies toward `pole`. Through `fistOn(..., { pole })`, the top elbow goes out to the paddler's own side and down, and the lower elbow down and back.
- Waiting on the sand, the crew holds the catch pose with the blade raised. In the trade scene the paddle rests across the lap and over the rim.

**Checked** (dev hook `canoe.userData.paddleCheck()`, 40 samples each): the crossing, the departure (waiting and under way) and the trade. No faults; every hand within about 6 cm of its grip. Close-ups from the side and behind were looked at through the stroke.

**The Shark Papers' gig:** two oarsmen and a cox. Their hands close round the oar handles, they lean with the stroke, and the gig uses `rowBoat`'s water `mask`, so no sea shows inside her.


## Oars, grips and the boat's edges (5 December 2026, owner: "they are rowing through the side of the boat", "check the grips as well", "what are those jagged stilts", "this is not a good grip")

All of it is in `engine/` so every game with a `rowBoat` gets it (Shark Papers, Pirates of Negril, Port Royal, Morant Bay, Tacky, Xaymaca).

- **Oars alongside a ship: `tossOars(boat, k)`** (`engine/boats.js`). k 0 leaves the oars as `rowStroke` set them; k 1 has them tossed, handles on the bottom boards beside the rower and the blades straight up, so they never reach the hull of the ship the boat lies against. Between 0 and 1 the oar slides out through its pins to the line it stands on, stands up about the handle (held at the height of his lap), then is lowered to the boards, so no oar swings through a shin, an arm or another oar on the way. The Sparrow's gig tosses at 24 s of `alongside` (`const TOSS`).
- **`rowStroke`** also slides each oar out 0.2 m through its pin at the finish of the stroke, so the handle stays clear of the rower's own upper arm at the end of a pull. Each oar keeps its pin point in `userData.pin`, its toss spot in `userData.toss`, and the height the hand holds it at in `userData.hand`.
- **The oar's handle is 3.2 cm through** for its first 30 cm, flaring to the loom by 55 cm (it was 4.8 cm through, too thick for a hand to close on), with a knob on the end. The hand holds it 6 cm from the knob.
- **Grips: `fistOn` fits the shaft's place in each hand once** (`fitFist` in `engine/oarhands.js`). It closes the fingers to eight depths (0.8 of the full curl down to none), and for each finds the point where the shaft keeps every finger joint nearest to one ring (the shaft's radius plus 9 mm). The depth and point with the smallest misfit win and are kept in the hand's own frame, so they hold in every pose. For the Mixamo hands the answer is a loose fist (curl 0.3 to 0.4 of full) with the shaft through the middle of the ring. It used to be half way from the middle knuckle to the finger's joint: the oar went through the thumb and finger (over half of the hand's surface inside the shaft) and from outside the fist hung beside or under it.
- **The boat's own faults seen from outside.** The ribs were 4 cm through and set 1.6 cm in, so their corners came out through the planks as dark triangles all down the outside of the hull: now 3 cm through and set 2.4 cm in. The thwart knees were square posts standing 12 cm up from each thwart end, which read as spikes along the gunwale: now small right-angled brackets under the thwart, their long side following the lean of the hull (and shorter toward the bow where it narrows). The thole pins are stouter and 9 cm tall. Ribs stop short of the narrow bow.
- **The hand never turns under the shaft** (5 December 2026). The last reach of `fistOn` could roll the hand right round the oar, the wrist under it and the knuckles toward the boat. `fistOn` now measures, along the shaft, the angle between the wrist and the shoulder about the grip; past `rollMax` (1.3 rad, 75 degrees) it turns the hand back to the limit and reaches again. A real rower's wrist sits 12 to 48 degrees round in the drive and up to 69 at the finish, and the guard holds the measured range to -76 to 75 degrees through the stroke and the toss.
- **Every timber stays inside the planking.** Fitted at one height or one point, three more parts came out through the hull: the bow thwart's forward corner (the hull narrows across its own 22 cm), the riser's lower edge (the hull leans in toward the keel) and the outer bottom boards (17 mm out below the waterline). Each is now fitted at its narrowest edge. `rowBoat` gives `userData.rubY(x)`, the height of the rubbing strake, which belongs outside.
- **The audits.** `auditOarSolids(Q, { solids, inside })` reports an oar inside a hull or any solid, at each second of each film, 0 to 40 s (the ship's hull is batched, so pass `inside(worldPoint)`; the Shark Papers' is `Q.hullAt`). `auditOarCrew(Q, { boat, holderOf, bodies, films, times })` runs `paddleClashes` over the whole crew and checks the grips. **A grip is measured on the hand's own surface, not on a bone**: the hand's vertices within 4 cm of the shaft, in the first 0.9 m from the handle's end, must be found on at least 8 of the 12 sides of it. A fist hanging beside or under the shaft, or an open hand, is on 4 or fewer. (The first version measured the fist centre that `fistOn` itself had placed, so a fist put in the wrong place passed; it was changed on 5 December 2026.) Shark Papers wires both into `?test=audit` (`Q.gigAudit`). Test that the check bites by moving the hands 7 cm off the shafts in `crewTick`: it then reports 21 of 30 times.
  - `auditOarCrew` also reports a hand turned under its shaft: the wrist more than 85 degrees round from the shoulder, judged only where the forearm meets the shaft at 45 degrees or more. Forcing the hands to roll 2.6 rad gave 4 faults.
  - `auditBoatShell(root)` (`engine/audit-course.js`) reports any timber of a `rowBoat` more than 1 mm outside its planking, below the rubbing strake and away from the keel. `auditCourse` runs it first, so every game that calls `auditCourse` gets it; Port Royal, which does not, runs it over its whole scene in `?test=audit` ("boats: 0 issues"). Putting the old bottom-board fit back gave 17 and 18 mm faults in the Shark Papers gig.
  - `auditBoatClear(root)` (same file, run beside it) reports any other mesh that reaches into the open inside of a `rowBoat` (3 or more grid points between the bottom boards and the rubbing strake), so a boat moored through a quay step or a rope run through a hull is caught.

## Hands, fingers and jets (30 November 2026, Air Jamaica)
- `relaxHand(model, side, curl)` (`engine/grip.js`) curls the middle and tip joints of the four fingers from their rest pose, read once, on every call, so calling it each frame never piles the curl up (it used to, 40 degrees a frame). The palm's normal is kept in the hand's own frame (`palmNormal`).
- `palmTo(model, side, dir)` turns the forearm about its length so the palm faces a world direction. Call it after `reachTo` and before `relaxHand`.
- `jetEngines(level)` (`engine/audio.js`) is the continuous sound of jet engines, 0 to 1, called every frame by a film that has a jet in it and with 0 when it pauses or stops.
- `reachTo(model, side, T, pole)`: with a pole (a world direction for the elbow) the elbow is placed on the pole's side, so it bends the same way whatever the clip left; without one it behaves as before.
- `steadyBones(model, names, maxDeg)`: no listed bone turns more than maxDeg in a frame. Call it last. Air Jamaica's stewardesses use it on the hips, spine, left shoulder, arm, hand and fingers, so a clip's hard cut (a wave) never snaps the hand; the neck and head stay free for glances and blinks.
- `relaxHand(model, side, curl, { fist: true })` closes all three joints and the thumb round a handle.
- `jetExhaust()` (`engine/exhaust.js`): the trail of smoke or haze behind jet engines at work; `emit(pos, back, level, dt)` per engine each frame, then `tick(dt)`.
- `DC.filmLine(text, find)` (`engine/gesture.js`): a film caption that names its speaker moves that person's face and lips with the clip; call it when the caption changes.

## Tivoli brought into line: shared pieces (30 November 2026)

- **`engine/laundry.js`**: `garment(kind, colour, seed)` (shirt, trousers, dress, towel, sheet: a cut-cloth sheet with folds, weave, pegs and the details that say what it is), `hangLine(parent, { x, y, z, length, along, seed })`, `bundle(colour)` (clothes tied in a cloth), `tinTrunk()`. Any game's washing line, balcony rail or handcart takes these; build no more flat coloured boxes for washing.
- **`engine/cinebars.js`**: `cineBars(true|false)` puts in the shared letterbox bars (13%) and sets the caption (`#fightcap`, `#cinesub`) inside the lower bar. Kendal, Garvey, Nanny Town, Melissa, Eventide, Bog Walk and Port Royal each still carry their own copy of the same CSS in their page: move them over when you touch them.
- **The goal banner** (`engine/hud.js` `BANNER_CSS`) is at 66% of the screen's height, not 30%, in every game, so it does not cover the faces (78% sat on the phone joystick in Kendal, Garvey, Nanny Town, Eventide and Melissa; on a short landscape phone its width is also kept clear of the joystick) of people you walk up to.
- **`playChapterFade(..., hold)`** (`engine/cine.js`): a fifth argument, `() => true` while the card should stay (a game that reads the chapter's opening words on the card after the title).

- **Letterbox CSS is one copy now** (30 November 2026): `engine/cinebars.js` injects the `#bars` rules and the `body.cine #sub` caption rule when a game imports it (one size, `clamp(1.1rem, min(3.4vw, 4.6vh), 2rem)`), and thirteen games dropped their own copies from their pages (Garvey and Bog Walk have their own layers and do not import it). Port Royal's tracked public build (`games/port-royal/site/app.js`) was rebuilt with it.
- **Washing in the games**: `engine/laundry.js` `hangLine` now draws the washing in Bog Walk's yard, Eventide's clotheslines, Selassie's washing line and Melissa's 1988 line (their flat coloured planes and boxes are gone).
- **Washing lines are metal T-posts and sagging wire** (owner, 3 December 2026: "our clothes lines are usual metal T and wire", "the line should have a little bend in it"): `engine/laundry.js` `clothesLine(parent, { x, z, length, along, height, sag, wires, bar, seed, hang })` builds a galvanised pipe T-post at each end in a small concrete foot, two to four wires between the crossbars, each sagging about 12 cm at the middle, and pegs the washing along the sag (`hangLine` takes `sag`, `span` and `from`, and tips each cloth a little with the slope of the wire). It returns the posts (for walls) and the cloths. **Used by every game with a washing line (moved over 3 December 2026):** Mr Brown's lane, Eventide (three spans), Selassie, Melissa's 1988 line, and Tivoli's three lines (Back-o-Wall twice, New Tivoli once). Bog Walk's 1904 yard keeps forked wooden posts (`wood: true`, because galvanised pipe posts are not yet sourced for 1904) with the same sagging line. Audit 0 in Bog Walk, Eventide and Tivoli (Selassie's audit did not finish in time, so its line was only built, not audited), and Melissa's lines (Melissa's hall shows 2 and 5 furniture-box issues that were there before). Not looked at by eye in the games themselves.

## The cask (`engine/cask.js`, 2 December 2026)

Owner: "of the one you built is better, make all games use the more detailed version." Every game had its own plain cylinder with two hoops (`barrel()` in `period-props.js` or `props.js`, `cask()` in Hutchinson's and Morant Bay's `scenery.js` and in Shark Papers' `places.js`). They all call `buildCask({ h, r, wood, hoops, up })` now: curved staves with grain and seams (twenty to a cask), six iron hoops and a chime ring, a plank-lined head and a bung, in four meshes (belly, head, one merged piece of hoops, one merged bung). Materials are cached by wood colour. A game passes its own hoop material (`hoops: M.iron`). Port Royal's own casks (`games/port-royal/src/main.js`) were already detailed and are unchanged. `tests/regressions.mjs` checks that every file that calls `buildCask(` imports it (a bundler does not report an undefined name: the first version of this change missed the import in all 17 files and only a browser run showed it). Moving to the engine made the audit measure the new belly: two barrels had to move (Kendal's road, which stood on the fence line, and Hutchinson's road, 0.4 m clear of a post).

### Film extras are parked, not audited (3 December 2026, Tacky's War)

A person a film places each frame (the extras with a `film` key in their own marks, or a story person whose spec has `film`) waits off stage at one parked spot until the film runs. `life.issues()` in `engine/ambient.js` skips them, so the ambient set-up report does not list a dozen people "inside something solid" at the same parked point. A game's audit list (`dev.js`) leaves them out of the standing-room checks for the same reason; what the film does with them is checked by looking at the film.

## Sound game (listen, then answer), `engine/soundgame.js`

One mini game for every game (owner, 4 December 2026; moved out of Nanny Town's horn game, rule 10). The player hears something, sees it as dots and labels (so a player who cannot hear can still play), then taps matching buttons. No score, no timer, no failing: a wrong answer only starts that round again (or replays it with `replayOnWrong`), and `Skip` (a game turns it on with `{ skip: true }`) always works. `createSoundGame({ epNow, wait, ts, uiSound, isTouch })` returns `play(rounds, { skip })`, `tap(key)`, `key(k)` (keys 1 to 9 and the arrows), `autoKey()` (what the autoplayer taps), `show(round)` (layout tests), `close()`, and `on`, `ready`, `pos`, `expect`. A round is `{ name, choices: [{ key, label, mark }], items: [{ cls, text, key }], expect: [keys], listen({ lit, alive, ts }), listenTip, answerTip, wrongTip, doneTip, replayOnWrong, onTap }`. It builds its own markup and CSS, so a page needs nothing. Used by Nanny Town (the horn calls) and Wax and Bass (the amplifier and the test pressing). Autoplayers call `SG.tap(SG.autoKey())` while `SG.on`.


## Pinned people: `life.pin(n, on)` (4 December 2026, Tacky's title)

`engine/ambient.js` chooses each person's detail by distance (full, every few frames, a light copy, hidden) and writes `n.m.visible` for them. That is right for background people and wrong for a person the game choreographs by its own clock (a title or film walker): they stuttered as they crossed a boundary, the light copy swapped in, and the game's own visibility rule was overwritten. `life.pin(n, true)` makes `levels()` skip them: always level 0, mixer updated every frame, never the light copy, and `n.m.visible` left to the game. A person who belongs to a later chapter is also off the stage (`life.hide(n, true)`, `a.gone`) and their mixer is never updated, so a game that shows such a person must call `life.hide(n, false)` first. Tacky's title walkers do both (`places.js`, `Q.titleScene`). Checks: Tacky's `?test=titlewalk` and `?test=slide` ("NOLIFE" lines). Other games' film walkers may want the same.

## More wall surfaces (4 December 2026)
Owner: "we need more wall textures for the buildings in our game.. this look is used far too much" (the atlas plaster, a stained limewash, was on nearly every wall). `engine/building-tex.js` `buildingMat(kind)` now also makes, in code and with no file to load: `render` (smooth cement render, trowel marks, rain stains), `stucco` (rough sand finish), `block` (hollow concrete blocks, 20 by 40 cm, running bond), `ashlar` (cut pale limestone), `rubble` (rough laid stone, deep joints) and `clapboard` (painted lapped boards, 15 cm). They are pale and neutral so `tint` colours them truly, and one tile covers 2.4 m under `worldUV`'s default. Mr Brown's parade uses them (`WALLKIND` in `games/mr-brown/src/parade.js`) and the Bank of Jamaica uses `render`. **Not yet moved over:** `engine/surfaces.js` (`dressSurfaces`) still dresses large plain walls from the atlas plaster, brick, stone or wood only, and the other games' houses (Windrush, Pirates, Shark Papers, Wax and Bass, Mr Brown's lane and yard) still use `plaster`. Spread the new kinds through them, a game at a time, looking at each.

## Water (4 December 2026)
Owner: "ensure the water looks realistic in the pond". `engine/water.js` `waterMaterial({ color, deep, repeat, radial, opacity })`: a glossy physical material with two tileable ripple normal maps drifting in different directions (one shared timer moves every surface) and a sun-catching clearcoat; `radial: true` on a `CircleGeometry` shades lighter and clearer at the edge, darker in the middle. Used by Mr Brown's park fountain basin and Bog Walk's river and dam reservoir. **Not yet moved over:** every other game's water (Port Royal's harbour, Pirates' sea, Kendal, Morant Bay, Tacky, Hutchinson, Nanny's streams, Xaymaca) still uses its own flat material. The sea needs waves and a horizon, which this does not do; it is for still water.

**Plain walls vary in every game** (4 December 2026, owner: the one stained plaster look was used far too much). `engine/surfaces.js` now gives a painted or limewashed outside wall or house block one of three surfaces by its colour: about a third stay the limewash picture, a third get smooth cement `render` and a third rough sand `stucco` (the code-drawn kinds in `engine/building-tex.js`). Ceilings and floors are unchanged. Games that set their own wall materials (Mr Brown) are skipped as before. `?nosurf` compares. **Only whole building blocks get the mix** (5 December 2026): a block is always an outside wall, but a thin wall slab may be a room's wall, and a kept room keeps the soft limewash (owner, 24 November 2026). Before this, Rose Hall's entrance hall came out mottled with stucco.

## Cannons (`engine/cannon.js`, 5 December 2026)

`cannon(o)` builds a cast-iron muzzle-loading gun on a wooden four-truck carriage, the kind used in English forts and ships from the later 1600s to the early 1800s (owner, 5 December 2026: "the cannons need to be more detailed"). The barrel is one turned outline measured in calibres (cascabel and button, base ring, two reinforces with their rings, the chase and its girdle, the muzzle astragal and swelling muzzle, a dark bore), with trunnions, rimbases and a vent; iron guns get no lifting handles. The carriage has stepped cheeks with trunnion seats, two axletrees, four solid trucks with hubs and linchpins, a transom, a bed with its quoin, capsquares, eye bolts, bolt heads and the breeching rope over the cascabel neck, kept above the trucks. Options: `D` (calibre, 0.11), `cal` (length in calibres, 21), `axis` (bore height, 0.62), materials `iron`, `wood`, `fit`, `rope`, `breeching: false`, `seg`. The gun points along +z. It is four meshes; `userData.barrel` is a group to run in and out when it fires, `userData.muzzle` the mouth. A general picture, not a copy of a recorded gun. `breechTo: [x, y, z]` makes the rope fast at a ring bolt (a ship's bulwark) instead of on the floor in front; `carriage: false` gives the barrel alone (spare guns on skids). Used by Port Royal's Fort Charles (41 guns, the sea faces with `D: 0.13`) and The Shark Papers (the Ferret's six 3-pounders, `D: 0.074`, red ochre carriages, run out at their ports; three spare barrels on skids at the quay). The Pirates of Negril and The Shark Papers each had their own simpler copy of a truck gun in `ships.js`; both copies were taken out (5 December 2026, owner rule 10). Nanny Town's bronze swivel gun (`games/nanny/src/props.js`) and the swivel guns on Negril's sloop are a different weapon and stay as they are.

## Sash windows (`engine/house-detail.js` `sashWindow`, 5 December 2026)

`sashWindow(w, h, o)` is a Georgian sash window for any game set from the later 1700s on: a stone or brick surround standing out from the wall (`lining`, `depth`), a box frame, two sashes with glazing bars (`panes`, default 3 by 2 in each sash, "six over six"), real glass with a dark room behind, the lower sash raised by `lift`, and louvred shutters on strap hinges (`mode`: `'open'` with iron holdbacks on the wall, `'half'`, `'closed'`, or `null`; `louvre: false` for board shutters). It faces +z with its middle on the wall face, so it needs no hole cut in a solid wall. About five meshes. First used by The Shark Papers (1799) for the dockyard storehouses and the town houses behind the yard wall. Port Royal 1690 keeps leaded casements (built in Blender), because sashes came later. Since 5 December 2026 Tacky's War and Morant Bay use it too: their town houses, low houses and public building had a flat green slab or a glass slab with a cross for each window (`sash()` in their `scenery.js`), and now place the engine sash with green jalousies, open or closed.

## Board shutter windows (`engine/house-detail.js` `shutterWindow`, 5 December 2026)

`shutterWindow(w, h, o)` is a window with two board shutters for any game set before sash windows, or in plain country buildings: a frame with a sill standing out from the wall, a dark opening, and two leaves made of three boards each, with two ledges and iron strap hinges on pintles. Options: `open` (0 shut, 1 wide), `glazing` (`'none'`, `'casement'` with leads, or `'sash'`), `bars: true` for iron bars, and the materials `wood`, `frame`, `dark`, `iron`. `userData.leaves` holds the two hinge groups and `userData.swing(k)` opens them to `k` (0 to 1), so a look scene can open the shutters. It faces +z with its middle on the wall face.

Eight games had the same plain copy in their `world.js` (Mad Master, Morant Bay, The Pirates of Negril, Rose Hall, The Shark Papers, Sound System, Tacky's War, Xaymaca). Each now keeps only a short wrapper that passes its own materials to the engine function (rule 10), so a change here reaches all of them. The Pirates of Negril storehouses use it with bars and half open shutters.
