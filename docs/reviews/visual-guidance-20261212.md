# Sequential visual and guidance review, 12 December 2026

Review scope: dialogue and captions agree with visible people, objects and actions; conversation camera height and distance; Look framing; goal wording, gold target and direction arrow; progression after the required interaction. Since 13 December 2026 (owner) every review also checks for **flicker (z-fighting)**: surfaces that blink at some angles. Run `node tools/review/run-test.mjs <game> all checks=flicker` and `story-shots.mjs <game> --flicker`, and fix every pair they list (`engine/flicker.js`, `engine/depthfight.js`). Games are reviewed sequentially to keep browser work bounded. Builds and unit tests alone do not count as visual coverage.

## Windrush

Captured and inspected 84 dialogue lines across 24 conversations, both letter Looks, 18 sampled film frames spanning shot/caption changes, and goal/progression views across the 37 story steps. Portrait checks supplement landscape conversation captures. Dialogue text was compared with source. Voice keys were checked; this was not a complete listening review of the recordings. Film samples do not establish that every animation frame is correct.

Confirmed and fixed:

- The 1962 letter was partly below the crate lid. Raised the paper and the revealed order, and adjusted the Look target. A new browser capture shows the envelope and letter in the close-up.
- The direction arrow chose the nearest unfinished speaker while the gold marker chose the first required speaker. Shared story guidance now chooses the same ordered conversation as the marker. Reproduced at step 13 near Pearl: both select Sam, then switch to Pearl after Sam's conversation. Regression tests cover this transition and existing out-of-order completion.

Validation: 425 tests pass; lint has zero new findings. The shared guidance change affects games using `createStory`, so their individual visual reviews remain necessary.

## Nanny Town

Sampled the opening view of all 21 required speaker interactions across six chapters at 640 by 360, the paper reveal and the valley pan. The speakers were visible, the paper appeared on the flat stone, and the mist was visible during the valley caption. This pass used stage jumps and direct interaction calls. It did not verify every line, alternate choice, scripted scene, recording or automatic trigger in continuous play.

The stage 53 arrow pointed across the cotton tree, about eight metres from Phibba in the browser capture. Removing the fixed waypoint made the target match her live coordinates on retest. Action guidance now uses each button's actual radius. The valley Look faces out from the rock and the paper Look targets the top of the stone. All 14 focused guidance and framing tests passed.

## Xaymaca

Captured and inspected all 78 dialogue lines across the 20 conversations three times: landscape (640 by 360) from a normal talking distance of 2.2 m, landscape after walking right up to the speaker (1.0 m), and phone portrait (390 by 844). Every line was measured from the camera as drawn: the speaker's eyes sat 24 to 28% from the top (12 to 38% allowed), hands above the dialogue box, the head never cut, the camera at the speaker's eye height (1.36 to 1.53 m), 2.0 to 2.35 m away at a 52 to 54 degree lens. From 1.0 m the camera stepped back to 1.6 to 1.95 m and widened to 58 degrees. The night interpreter shots are the tightest because scenery behind limits the step back, but the head stays in frame. The words agree with who is shown in every line; on "You" lines the camera stays on the last speaker. After a talk the view eases back to its earlier pitch (checked frame by frame at step 25). All seven Looks were played with their animations: the cake flips, the cloth lifts off the zemi, the ships, the new ship and the round house read clearly, and the subject stays centred. Guidance was checked on all 31 steps with a need: the gold ring and the gold talk mark are on the needed person or thing on every step. The autoplayer played the whole game, steps 1 to 75, with no page error. This pass used stage jumps and direct talk calls with sound off. It is not a listening review, and film frames were not sampled in this pass.

Confirmed and fixed:

- Automatic Looks did not check that the player faced the thing. In the story-kit games a Look's `at` is where the player stands, so the facing test and the scenery check measured from the ring to the ring: standing on it passed whatever the view. In the game, every automatic Look fired about 4.5 seconds after the player stopped, whichever way they started. That was because Xaymaca's look assist turned the view toward the same stand spot, which from on the ring is any direction at all. Three changes:
  - `engine/auto-look.js` now aims at the thing itself: `item.focus`, else the Look's own close-up (`view.look`), else the place's view (`Q.lookViews`, a new optional last argument that Xaymaca passes). Every game whose Looks carry a `view` gets this from the engine without a change. Pirates of Negril and The Shark Papers also frame some Looks from `Q.lookViews` and can pass the same argument later.
  - Once the subject is the real thing, the scenery check met the subject's own mesh (the round house's wall, the sea under the new ship), and three Looks stopped firing. A mesh whose box holds the subject now counts as the thing looked at, not as something in front of it.
  - Xaymaca's look assist turns toward the subject, not the stand spot.

  Retested in the browser: facing the subject, all six automatic Looks fire within 0.7 to 2.8 seconds. Started facing away, the assist turns the view to within 12 degrees of the subject before the Look plays. "Turn the bread" stays a button press. `tests/framing.mjs` has two new tests; the facing one fails on the old code.
- The sign close-up ("Read the sign about the Taino") cut off the panel's title. The view is raised to the panel's middle and widened from 36 to 40 degrees, and the title "THE LEGACY OF THE TAÍNO" and the headings now show.

Seen, and decided or fixed afterwards:

- Commit 975dc22 raised Xaymaca's eye height from 1.25 m to 1.58 m. The owner confirmed (12 December 2026) that a child's height makes no difference to the view; `docs/games/xaymaca.md` now says so.
- Each automatic Look was tried once per page load, so after "start this chapter again" in the same page the Looks needed the button. Fixed in `engine/auto-look.js`: a Look whose objective has been gone more than 2 seconds is armed again.
- The hawk's bell close-up says "You shake it". Stills taken while the camera glides in do not show the hop clearly; it should be watched in motion.

## Tivoli Gardens

Compared 98 displayed lines and speaker labels with the script across 21 first conversations in seven walking chapters. Inspected their opening views at 640 by 360. These initial captures predate the Xaymaca camera changes. Fixed test offsets placed some cameras inside buildings, so these images do not establish clearance from every approach.

Retested Mr Brown and Andre from the courtyard on the updated branch. With Automatic Look off, pressing E now starts the requested Look instead of repeating the talk. Verified the neighbours and sunrise shots and the return to Pastor Grant and Kemesha. Goals name the subject. The walking eye height is 1.58 m in all walking chapters.

Sampled every shot of Moving Day, the flat and the waterfront. Reframed the sunrise from across the gap so the sun is visible. In the flat the camera isolates the lamp and curtains as they change. The scene still uses object animation without hand contact. At the waterfront Gran Ivy now turns and smiles on the caption before the wide view returns.

Also sampled four chapter 5 street captions with the opening fade cleared. The final cue uses a first-person pullback. The curtain starts later than that sample. These are staged browser captures. Continuous walking, all automatic activations, portrait layouts and recorded audio remain unverified.

## Rose Hall

Sampled conversation openings and 45 frames across four films. Miss Bryan now leads on steps 13 and 15, with a prompt to talk on arrival.

**Full review, 14 December 2026.** The whole story was shot (727 frames to the end card) and looked through. Fixed: window and ground flicker at the great house; the arrival film's lost line about the 1971 restoration; four lines that did not match the screen (Tia's quiz line, "Stay close to me", the mirror look, the guide at the table); the newspaper and deed drawn as flat papers; the shadow show drawn with the shared candle shadows (`engine/wall-shadow.js`); people cleared from the monument close-up; and Rosa Palmer's monument rebuilt from two photographs, with the full inscription (see `docs/games/rose-hall.md`). Audits: 0 in the house, estate and archive; the church shows only its plain red runner, left for the plain-surfaces work. Still open: the two narrated clips re-recorded today have no lip or word timings yet.

## Mr Brown

Sampled 17 conversation openings, six Look actions and six films. Verified automatic radio activation. The Parade crowd used 15 Run and 11 RunSprint animations. Checked that runners resumed their assigned gait after stumbling. Winnie stayed ahead during the staged chase.

**Full review (14 December 2026).** Every line, card, look and film shot with `story-shots.mjs` (chapters 1 to 6, 388 frames, 0 page errors), then chapters 1 to 5 shot again after the fixes. HELD 0, LAYOUT 0; the place audit's 108 are all plain surfaces (waiting on the surfaces work, by the owner's order). Fixed:
- **The washing looked all one brown** (owner). Two engine faults. Every material with its own shader hook skipped the colour step of the extra pass on computers and was drawn dark and over-strong (`engine/look.js` now wraps any hook; this also lightened Kemp's Hill's ship hulls and the Helsinki stand's raised arms). And the shared sun shadow made each thin two-sided sheet shade itself (`engine/sunshadow.js` honours `userData.noReceive`; washing throws a shadow but takes none). Light now comes through the cloth from behind, and sheets come in five pale colours.
- **The John Crows in flight** (owner: "the bird models need to be fixed ... and not zoom in too close"). The flier stand-in is rebuilt: a tapered body, a rounded tail, wings a real 1.7 m span held in a shallow V with upturned fingers. At dusk the birds circle down in wide rings behind the roof, banked into the turn, flare, beat twice and land; nothing flies at the camera, and the camera stands further back. No downloadable model of a turkey vulture in flight was found (Sketchfab searched); the perched birds stay dgred's scan.
- **The crow on the fence** framed so it sits on the post above the pickets.
- **The tale ran ahead of its words**: it is now tied to its lines, with the coffin in frame for each, and **the boy** the line names ("A wheel rolls over a boy's foot") is there: he stands at the roadside, hops back as the wheel passes and nods to "So sorry". Only in the tale's grey-gold light.
- **"Doors swing open all along the lane"** was shot from 14 m up, over the roofs; it is now at door height down the lane.
- **The newspaper's headline** was cut off at the top; now whole.
- **Sound**: the far rumble after the school bell (the kit's far thunder, a stand-in) and the dusk radio's crackle are wired (`docs/games/mr-brown/sounds.md`).
Then fixed (15 December 2026): Tiny holds the paper from the start and the look comes closer; the washing look no longer opens on a wall; children's voices in the yard and the coffin's wheels have sound; the end screen has pictures; the place audit is 0, plain surfaces included.

## Nanny Town sprint follow-up

Mama and Quamin switched to RunSprint on the trail. After that check, sprint playback was capped at 1.8 times normal speed to reduce excessive arm movement. The final appearance needs a live check.

## Port Royal

Checked objective destinations and sampled dialogue, Look views and earthquake shots. Verified the tavern door and desk letter targets and retook the letter, tent and harbour shots. Some staged conversation views showed walls, including Symon and the surgeon. Recheck those from actual walking approaches. These samples do not cover every line, portrait mode or audio.

**Full review (15 December 2026).** Port Royal now has the shared review hook (`window.__adapter` in `games/port-royal/src/checks.js`), so `story-shots.mjs` drives it like every other game; its own autoplayer is unchanged. Each chapter start was also filmed (a video probe that measures the black between scenes). Fixed:
- **"Who you are" showed over the desk talk** (owner's picture) when a chapter was opened by a script; and picking a chapter from the list could show a Begin / Not now card first. A pick now goes straight in, and only the first chapter shows "Who you are".
- **The old place showed through** before a chapter's title card: the wharf flashed while the next chapter's people loaded. The black now comes up first, in the engine (`chapterJump` in `engine/hud.js`, for every game; `docs/ENGINE.md`, "Picking a chapter"), and the goal, hint and toast stay hidden under any card.
- **Ned's story (1670)** lost its "go straight" mark when its people loaded late; kept now.
- **"Sit at the desk"** left you standing at the side with the scale out of sight; you now sit behind the desk with the scale, coins and ledger in view.
- **The end** counts as the last chapter done.
- **Sound**: the sheet is up to date (`docs/games/port-royal/sounds.md`).
Filmed after the fixes: all six chapter starts with no flash. Still open: Ned's story shows about 10 seconds of plain black before its 1670 title while its people load in the test browser, with no "Getting ready" note above the black; the tight corner from the quay into the market street (`docs/TODO.md`).

## Helsinki 1952

Checked 14 objective steps, seven dialogue openings and the Wint transition. Sampled 52 caption cues across seven Looks and eight films in staged landscape views. Reframed the stopwatch and moved the baton shot and interaction to its table. Verified both retakes. The relay now ends on the recorded world record result. Removed the unsupported hug line after sampling. Recheck the last lap and finish in motion. Staged captures bypassed voice timing and did not verify continuous animation, portrait mode or audio.

## Bog Walk

Scripted all six chapters to The End and sampled landscape dialogue frames. Corrected both board focus points. The ruins board now allows manual rereading after step 61 and gives the requested speaker priority. Replayed the final chapter and saw one board card. The test driver now allows time for chapter offers.

## Pirates of Negril and Shark Papers

Scripted runs reached steps 64 and 48 respectively. Corrected the reversed Pirates courtroom targets and repeated the run. Shark Papers already matched the paper locations. These runs skip cinematics and do not verify every visual, audio cue or normal walking approach.

## Cutscene follow-up for Bog Walk, Pirates of Negril and Shark Papers

Compared landscape renders with the active caption text. For the two maritime games, sampled every film at the camera keys, near each caption onset and midway through the cue, and at the end. Retook the changed shots. These were stepped browser captures at a 640 by 360 viewport. They do not establish continuous motion quality, voice synchronization, subtitle layout or portrait framing.

- Bog Walk completed the six-chapter story with the tram route and the water sequence enabled. Checked the station notice, midnight change, power shutdown, tram departure and ride, Tube entry, boots, trickle, rising water, darkness, escape, train and ruins board. The special train was largely hidden from the conversation position. A separate camera now follows it past the station. Replayed the yard chapter to verify the arrival.
- Checked three frames per Look for nine Pirates observations and eight Shark Papers observations. The night Look now frames both lanterns and the approaching light through the last caption.
- Pirates covered the yard, Dry Harbour Bay, Negril and sentencing. Raised the closing yard angle above a bystander and widened the views of the two ships. Dillon going ashore remains in the written account because that action is off camera.
- Shark Papers covered dawn, the catch, the boat coming alongside and the verdict. Moved the stowed boat forward and aligned the exposed hatch with the paper placement. Reframed the catch from outside the rail to clear the crew and sail. The species is unspecified. The new shark uses a general countershaded body and a traveling tail motion. Checked the lift and settling on deck at additional intervals and replayed through step 48.

## Air Jamaica

[DC-8 comparison](air-jamaica-20261212/DC8.jpg) · [DC-9 comparison](air-jamaica-20261212/DC9.jpg) · [A320 comparison](air-jamaica-20261212/A320.jpg)

Each pair uses the same Chromium camera and lighting with the game models isolated. The A320 had a gap across the front and the DC-9 glass curved up over the roof. Both now have separate panes and frames fitted to horizontal sections of the nose, with closed nose tips. The DC-8 retains the supplied model with the posts mapped along the slope of its glass. The pane shapes approximate the reference photographs. The full views show the extent of the changes.

The gallery and chef goals now ask for a conversation. The shared Automatic Look check now gets the place's close-up target for each observation. Opening the keepsake box remains a deliberate button press. No voices changed.

**Visual review.** Sampled all five films in landscape and portrait in Chromium. Checked the 1969 departure, cockpit approach, 1994 colours, second departure and last landing against the captions. Moved the first departure camera behind the families to show them and the moving steps together. Retook the opening and move over the rail. Sampled 13 conversation openings including the seated passengers, and the ten Look sequences using staged positions. The A320 flag fell outside the portrait view. The name and flag now have separate angles on their own lines.

**Automation.** The scripted run reached step 96. Place, carry and layout checks reported zero issues. The 438 passing tests include a front glass and centre post check. The playthrough skips cinematic timing.

**Continuous playback follow-up.** Ran all five films at normal speed in Chromium with audio enabled and no seeking. All 24 caption texts and playing clip IDs matched. The film clocks advanced without reversing. The first last-landing recording started 0.18 seconds late. Moved its caption and voice cue to 0.6 seconds to allow loading, keeping the original recording. Replayed the first nine seconds and both voices started on their caption frames. Timing used Web Audio playback data. Drawing was suppressed for that run. In a separate continuous departure run, inspected eight rendered frames from 5.9 to 8.43 seconds showing the family waving and the stairs moving away.

At step 42, facing away gave zero automatic clicks. Facing the aircraft with a temporary solid mesh in the way still gave zero. Removing it without moving triggered exactly one click and opened the Look.

**Still open.** Check ordinary walking approaches, other Look locations, full-speed rendering on devices and spoken delivery by ear. Check the final tail logo in sunset light on a phone. It was dark in the browser sample.


**Follow-up, 15 December 2026.**
- **Cabin seats (owner: "are they leaning the right way?" and "Puffy? pillows etc?"):** the seat backs were tipped about 7 degrees forward over the cushion. They now lean about 14 degrees back, and the stowed tray, seat pocket and magazine lean with them. The seats are padded like economy seats of about 1970: a deep cushion with a rolled front edge, swells at the small of the back and the shoulders, a rolled top, and a soft headrest under its white cover, with the cover's flap over the top at the back. The aisle stays at its full width (owner). Held, layout and the cabin audit are as before (only the 5 plain cabin walls).
- **Selassie crowd colours:** two child styles used fixed colour sets, so many children shared one set and the palette check failed. `dressChild` (`engine/child-looks.js`) now takes the child's own shirt and lower colours in the style's cut; Mr Brown calls it as before. Palette faults: 0.
- **Separate seats and more cabin detail (owner: "without a line inbetween, it reads like a bench"; "add more detail to the interior plane"):** each seat is 40 cm wide on 45 cm spacing, so a gap shows between neighbours, with one shared armrest in each gap (two in one place would flicker). The armrests have ashtray lids (smoking was allowed on flights then), each rack door has a latch over each row, and seat rails run along the floor. The lining and racks are an embossed vinyl, the ceiling perforated panels and the curtain soft folds, from three new kinds in the shared texture kit (`engine/building-tex.js`: `vinyl`, `perforated`, `drape`). The cabin and last-flight audits are now 0.
- **Mr Clarke's head in the corner (chapter 4, setting down his plate):** the guide sent the player to a spot just past his seat, so his head filled the bottom corner while the player faced away. The spot is now in the aisle in front of his row (owner chose: move the camera), so he is seen from about a metre, in the middle of the view.

## Wax and Bass

**Visual review.** Captured all 85 lines of the 22 conversations at 640 by 360, every film at its camera keys, about 1.5 seconds after each caption and at the end (8 films, 58 frames, then retakes of the changed ones), and the 13 Looks during the close-up. These were stepped Chromium captures. Characters animated between steps, but continuous motion and portrait framing were not checked. Nobody listened to the voices.

Confirmed and fixed:

- **Talk camera (engine).** The drama coverage moved the camera sideways without turning it back. On side-step lines Mr Reid, Lloyd, Aubrey and Mr Khouri slid to the frame's edge, and Reid's head went under the buttons. The push also came within 0.9 m. `coverageAt` in `engine/talk-cam.js` now stops the push 1.25 m short and turns the view by the step's angle. Reid's line is centred in the retake. A unit test covers each set-up.
- **Mr Khouri** stood 2 m from the press while his goal says "at the press" and his lines say "this press". He now stands beside it. The retakes show the press beside him.
- **Films that described motion that never happened.** The dance film says "The whole lane is dancing" but showed two people standing. The neighbours now walk to the box, sway and clap. Lloyd and Miss Vi dance and the boy does the hokey pokey, using the owner's two new clips (`Dance`, `HokeyPokey`; `docs/PIPELINE.md`). In the clash film the crowd now splits towards both sounds at "moves to the one it likes", so no real sound is shown winning, and cheers at "The loudest cheer wins". The press plates now close in turn, and records stack one by one. The cutting lathe's platter turns and its head comes down on "The needle cuts". The dub film's voice fader slides down at "The voice drops out".
- **Lloyd sang with his back to the camera.** He now faces the microphone and the shot sees his face.
- **The dub shot** at "The voice drops out" was mostly Lloyd's back. The camera now passes clear of him.
- **Looks.** The disc with no voice was never in its own close-up, because the camera aimed behind it. The UNESCO plaque was small at the frame's edge, and the box name was off centre. All three are re-aimed. The mixing board was seen too low to show its faders. Under rule 13 the press, the lathe and the mixing board now visibly move during their Looks.
- **Engine, `life.hold`.** A held person's position now comes from the body. In play the film's own later write hid this. It only showed in stepped captures and the light copy. No change in play was seen.

Seen and left: the dance film plays in late-afternoon light while its caption says "That night", and "Tonight Zara plays a small sound" plays in daylight (both in `docs/TODO.md`). The hall film's "The street learns the sound" shows a handful of people standing. In some talks the listener stands about 1.2 m away, so heads come close to the top buttons without being cut.

**Body check (rule 15)** for the three dancers: `full-check.mjs` for `ss_lloyd` and `ss_vi` in Dance and Walk, and `wr_kboy48` in HokeyPokey and Walk, with every sheet looked at. The dance poses are clean from all four sides, the phone and crowd copies included. One older fault is still visible: `wr_kboy48`, the borrowed Windrush boy, shows the body through his shirt at the neck in his plain Idle (one point, 28 mm).

**Automation.** Place, collision, held, layout, ambient and film-camera checks report 0. The camera check found one dancer crossing the film camera's path, and that is fixed. The autoplayer ran from chapter 1 to step 87 with no page errors. `npm test`: 439 pass. Lint reports no new findings. The autoplayer skips cinematic timing. The 199 older clips check identical against the previous library.

## Selassie (The Emperor's Arrival, 1966)

**Visual review.** Captured the first lines of all ten story talks (47 lines in all) at 640 by 360, the arrival film at 15 times across its 98 seconds and again after each change, the seven Looks at two or three moments each, and portrait (360 by 640) frames of the changed shots. The bus ride was seen through its two Looks.

Confirmed and fixed:

- **A line across every shot of the aircraft** (owner's question). It was the HF aerial wire, drawn as a one-pixel line. A thin cylinder broke into dots against the sky, so the wire is left out and the short mast stays.
- **A blue and black dashed line along the runway's edge** in the film. It came from the runway built as a 3.5 cm box: its thin side faces, seen edge on, drew as a dashed line. The runway is now a flat sheet. The sea under the airport also sits 30 cm below the land (it was 10 cm), so no wave crest can come through.
- **"He comes down the steps" showed only the crowd.** He jumped from the top of the steps to the foot at 80 s, behind that shot. He now walks down from 73.5 to 79.5 s, seen from among the crowd over their heads, which hide his feet (the stairs clip does not fit his body).
- **"Grandma stands close beside you, watching"** showed her 4 m off, facing the camera. She now stands beside you, turned toward the aircraft. She still turns to Ruth when you speak to her after the film (checked).
- **Harbour look.** "Across the harbour lies Kingston, under the mountains" showed a steamer across the whole view. Behind it there was no town: the town stood 720 m off, behind the hills and past the fog. The steamers now lie to either side of the view. The town is a close strip of low roofs in front of the hills, and town and hills are drawn outside the fog with a fixed haze. The haze uses a new shared helper, `engine/hills.js` `farHaze`. The bus ride's far shore has the same fix.
- **Crowd look.** "Thousands have come... Flags, drums and palm fronds" was framed on the empty walkway. It is now framed on the dense crowd with its flags, fronds and tams.
- **Ticket look.** It showed only the conductor nodding. The ticket flew out of frame to the hamper, and Mum, named in the second line, stood by the bus. The frame now holds the rack, the ticket's flight and the hamper. Mum steps up beside the hamper and nods as she takes them; she is let go when the look ends, skipped or not.
- **Looks on a phone held upright (engine).** A look's lens is its vertical angle, so a tall screen lost the people at the sides. A view may now name `span`, the width it must hold, and the lens opens on a tall screen to keep it, up to 80 degrees. This is opt-in (`engine/lookshot.js` `lensOf`, with a test). Only the ticket look uses it so far.

Seen and fine: the talks frame faces and hands above the box, at eye level. The plane's approach, taxi, steps, door and salute shots match their captions. Mortimo Planno is seen at the steps for his caption. The ride Looks match their lines.

Then fixed at the owner's request: the ticket conductor's "Agree" clip took a wide step, so his legs looked splayed. He now plays a hands-only clip (`TalkM1`). The drums named in the crowd look's line were only heard. Two Rastafari drummers now play the Parade's two drums on a low stand in the waiting crowd, where the look sees them. The library has no drumming clip, so they beat a slow clap over the skins; at the look's distance it reads as playing. They are marked `keep`, so the airport's thinning of the crowd (every second person on a computer, every fourteenth on a phone) never drops them. Seen and left: the Parade conductor is still a background person, and a real drumming clip would look better close to.

**Body check (rule 15).** No body or clothes changed. The Emperor now plays the shared Walk clip on the steps; it was looked at in the film frames only, at distance and over the crowd, and not on a full-check sheet.

**Automation.** Place, layout, held, film-camera and head checks report 0. The autoplayer ran from chapter 1 to step 64 (48 steps) with no page errors, before and after the changes. `npm test`: 440 passed, 0 failed.

## Independence, 1962

**Visual review.** Played all eight chapters in the browser at 640 by 360 with a script that reads every talk line and takes a frame every 3 seconds in each look and film (about 520 frames), then filmed each changed film or look again, second by second, after every change (960 by 540 for the close ones). Not done: portrait framing for this game's changed shots, and listening to the sound.

Confirmed and fixed (the words stay as recorded; the picture now shows them):

- **Grandma's memory of 1938** (chapter 1). "A street full of working people... A handwritten sign. A song. Young Cissie hands water down from the veranda" showed today's empty street. Now, on its own line, today's people step out, the light goes warm and old, and the 1938 street walks past: ten working men, women and children, a street cleaner with a broom and a man with a board lettered BETTER PAY. Then young Cissie on Grandma's veranda reaches a cup down to a woman below the rail. On "Then it is only the street again" it all goes. The 1950s car at the kerb is hidden for the memory.
- **The night of the bells** (chapter 2). The film said "Night" over a dusk rooftop and showed none of the bells, tins or people it names. It is night now. A man rings a brass hand bell, three children beat tins with sticks, and the street fills: some cheer, one woman only watches. Warm light comes from doors and windows, with closer shots for each line.
- **The print shop hatch.** It was a flat black panel, a hole in every close look at the sill. It is now a dim painted shop inside: type cases, paper, a press and a hanging lamp.
- **Roy's flag story.** He told six lines standing still. He now talks with his hands.
- **The lane sings the anthem** (chapter 3). "Cliff holds up the Scouts' sheet. Trevor and Miss Ivy sing" was one wide shot. A closer cut now shows Cliff holding a printed sheet, his palms on its two edges, while Miss Ivy faces him and sways.
- **The ticket look** (chapter 4). The ticket went back in Cliff's pocket after 2.8 seconds while two more lines read it. It stays out to the end now.
- **The two men in good suits** (chapter 4) wore shirtsleeves. They are now two of the suited MPs of 1963 from Sangster's game. They are stand-ins for Sangster and Sealy, with no real faces, as the line says.
- **Midnight** (chapter 5). One fixed shot of the flagpole against the sky told of Scouts, guests, a singing stadium and fireworks. There are now cuts: the Scouts on the track, the main stand with the Royal Box, the stands, and the field from the main stand with fireworks over the north side. The bursts were moved later so the wide shot sees them; before, they went off out of frame.
- **The blue mahoe** (chapter 6). The "small" sapling was a 1.8 m bush as wide as it was tall. It is now 1.15 m and slim.
- **The bonfire** (chapter 6). "Here, they dance round the fire... Even Mr Dacres" showed people standing. Mr Dacres and Miss Ivy now dance (the owner's Silly Dancing clip), Cliff does the Hokey Pokey and Mum claps, with a closer shot.
- **The last look** (chapter 8). "The whole school lines up under the tree... Grandpa has his hand on the trunk" showed two girls at play and Grandpa far off. Eight children now stand in a row under the great tree. Grandpa stands by the trunk facing the yard, his right hand on the bark. Where he stood before was in the children's row.

**Engine.** `engine/lookshot.js` gains `onLine(i)`. `engine/grip.js` gains `wave: true`, so a hand bell can be rung (a hanging thing otherwise stops the hand's gestures). Both are in `docs/ENGINE.md`. The game's film people live in one data file, `games/independence/src/filmfolk.js`.

Seen and fine: the talks frame faces and hands above the box, at eye level, in all eight chapters. The newspaper, front page, flag painting, dollar and plaque looks show their things.

**Follow-up, 12 December 2026** (the five items left open above, and the owner's word: "nobody in the same outfit should be standing next to each other in any game. we already had a rule for this"):

- **The dog** (the 1963 television film). On "Even the dog comes to look", the yard dog now walks in and stands looking at the set, clear of the people. `engine/dogs.js` gains `goTo(x, z, face, pace)` and `release()`, so any game's yard dog can be sent to a spot in a film and then let go to wander again.
- **Uncle Roy and the dollar.** Roy stands at the sill, seen from his right side. On the second line his right hand reaches down and the five-shilling note comes down from it beside the dollar. Then the camera closes in on the two notes.
- **The band** (midnight). The JCF Band now stands in front of the main stand: seven men in white with dark caps and a bandmaster. Each holds a fanfare trumpet with a small navy and gold banner that blows (rule 22), both hands on the trumpet. A new cut on "The band plays the British anthem as it falls" shows the band with the Union Jack coming down beside them. They play an original brass recording of the first phrase of the public-domain tune: `tools/audio/make-band.py godsave`, 20 s, -19 LUFS. A uniformed band is a squad in one uniform, so docs/PEOPLE.md 5b does not apply to it.
- **The 1938 and 1961 clothes.** The memory film's people now wear period clothes from the games of those years: the 1933 Black River men and women from Sangster, the 1948 Kingston family from Windrush (young Cissie is the 1948 girl), and a street cleaner from Kendal. The bells night uses the 1957 Kendal people, with an older man ringing the bell. Every walker in the 1938 street is a different body.
- **The far crowd singing.** "A song." now has a crowd singing far off down the street. It is an original hymn-like tune, eight bars sung on an open "ah" by men and women, with no words heard (`make-band.py crowd`, -19 LUFS). The game has not read which songs the 1938 strikers sang, so no real song is claimed.
- **No two alike side by side (PEOPLE.md 5b).** The rule was in `engine/faces.js` (`faceCheck`), but only some games called it. Independence's audit now runs it over the story people and background people of every place, and over the people of each film, with walkers measured along their whole path. It found 15 pairs: the two school girls, the two 2027 girls, four in the 1938 street, two on the bells night and seven in the 2027 row. All are fixed with other bodies. Helsinki and Mr Brown now run it too. Mr Brown's surge crowd reported 26 runners who looked alike. Each runner now wears a clearly different colour, and runners sharing a body get colours far apart. `tests/faces.mjs` now fails any game whose audit does not call `faceCheck` (or `placeFaces`), and the template says so.

Visually verified (rendered frames, 960 by 540 unless noted): the memory film with the new walkers, the sign, Cissie and the cup; the bells film (the bell ringer, the children with tins); the television film with the dog; the dollar look with Roy; the midnight film with the band (640 by 360) and the closer band cut; the 2027 row under the tree; and the Mr Brown surge. The band's music and the crowd song were checked by their loudness and spectrum (the melody steps are there). Nobody has listened to them.

**Body check (rule 15).** `full-check.mjs` for Mr Dacres (`sel_crowdman66`, Dance, and Clap and HokeyPokey as tries), Miss Ivy (`sel_crowdwoman66`, Dance), Cliff (`sel_boy66`, HokeyPokey) and young Cissie (`sel_girl66_crowd`, ReachOut), each with Idle, Walk, the neck and the crowd copies, every sheet looked at. Miss Ivy, Cliff and Cissie are clean from all four sides. One fault is still visible on Mr Dacres in the Silly Dancing: at a quarter of the way through, his back shows through his shirt (12 mm, upper back) and the shirt dips under the belt (3.5 mm). Up close these are a few small points; at the bonfire, at night and at a distance, they do not show. The Hokey Pokey was worse on him (a 21 mm belt fault) and the line says he dances, so he keeps the Silly Dancing.

**Body check of the follow-up's bodies (rule 15).** `full-check.mjs independence` was run for all 19 bodies the follow-up brings in, each in the clips it plays: the eight 1938 walkers and Kendal's adults in Walk and Idle, young Cissie in ReachOut, the bell ringer in Wave, the children in Clap, the cheering woman in Cheer and the band body in Idle. Every sheet was looked at from all four sides, with the clothes and neck close up. The 1938 and 1957 bodies are clean. Faults found:
- `girl_small`'s shirt shows the body in Clap (13.6 mm). She no longer claps: the bells night uses the clean `girl_small_b_lo`, and the 2027 girl in that body plays without Clap.
- `boy_b_lo` (a bells child) showed his shoulder through his shirt in Idle (4.3 mm).
- The band body's hair showed under the cap at the back (2.9 mm), and its trousers showed at the shoe (1.8 mm) and under the tunic in a stride (1.3 mm).

These faults were already in the bodies' own games. They are fixed in the shared hide list (`engine/clothfix-hide.json`, through `tools/review/cloth-hide.mjs`), so Kendal and Selassie get the fix too. `people-sheet.mjs` gains `CL_HITS=<file>` to collect the points. The two bodies now check clean in Idle, Walk (three points of the stride) and Clap. Their sheets were looked at again from all four sides, with the clothes and neck close up, and no hole shows.

**Automation.** The place audit reports 0 in all 13 places, `?test=flow` reports 0, and the autoplayer plays from chapter 1 to stage 85 with no page errors. `npm test`: 440 pass. After the follow-up: the audit, with the look-alike check, reports 0 in all 13 places and the three films (`AUDIT film memory`, `bells`, `sings`); flow 0; Mr Brown's and Helsinki's audits 0; `npm test`: 441 pass. Lint reports no new findings. The autoplayer skips film timing, so every film change above was checked in rendered frames instead.

## Sir Donald Sangster: 48 Days

**Visual review.** Every talk (22, 124 frames), all nine looks (a frame a second, played at full length) and the eleven films that play in the game (132 frames, one or two per caption) were rendered at 640 by 360 and looked at. Changed shots were filmed again at 1280 by 720. Not done: portrait framing for the changed shots, and listening.

Confirmed and fixed (recorded words unchanged; the picture now shows them):

- **The adding machine look** (chapter 1). The crank cut sat so close that the handle filled the shot. The camera now stands back, and the wheels cut comes sooner.
- **"Mr Dixon counts the desks"** (the classroom look, chapter 3). Mr Dixon was not in the room. He now stands in the aisle between the rows, seen through the door, and points along the desks on his line. A look can now place people for its own length (`stage` in a look, `lookAt()` in `games/sangster/src/main.js`). They go back when it ends.
- **The gun carriage look** (chapter 7) showed no one pulling it. Two drag ropes now run from the carriage to the right hands of the two bearers, and each grips a rope end (a `rope` kind in `props.js` `held()`).
- **"At the park, guns fire a salute"** (the funeral film) showed the graveside and no guns. After the first shot over the grave, the film cuts to two field guns of the Jamaica Regiment beyond the crowd, each with a gunner, with a puff of smoke from the muzzle on each gun sound. The guns are general, not a named type (`docs/games/sangster.md`, stand-ins).
- **"A bugle plays the Last Post"** showed the bugler with the bugle at his side. He now raises it to his lips and lowers it when the shot leaves him. The shot is now from his right front. `engine/grip.js` gains `toLips()`, so any game's bugler or trumpeter can play the same way (`docs/ENGINE.md`).
- **"In Montreal it is winter. The snow lies deep"** showed the window filled by the dark stone wing. The far wing now stands back across the grounds, with snow on its roof, drifts along the paths and white ground below. The shot looks down through the window.
- **"Mr Neita tells the staff. They clap and cheer"** showed only the two women. The shot is now over Mr Neita's shoulder as he talks, with the staff clapping beyond him.
- **The funeral soldiers** stood with bent knees (IdleM), which read as a crouch in the film. They stand on Idle now.
- **A talk with Mr Sangster from his office door** (owner, 12 December 2026: "Right by Sangster's office door. Another conversation happens without framing the person in view"). The door leaf stood open at 49 degrees across the doorway with nothing solid in it. From the doorway it filled the left of the shot, and from just inside, the lens was in the leaf. The door now stands open square against the left jamb and is solid. The talk camera in every game now steps aside to a clear view when scenery hides the face or crowds the shot (`sightSpot` in `engine/composition.js`, `docs/ENGINE.md`). Checked from four spots in and outside the door, and on 86 Wax and Bass talk frames (no change where the view was clear).

Seen and fine: every talk frames the face and hands above the box at eye level. The typing, mace, CECC, desk, count and $100 note looks show their things. The Budget, Black River, Captain, school, deputy leader, election, Day 48 and funeral street films match their captions.

**Body check (rule 15).** `full-check.mjs sangster sel_police66` (the bearers, regiment, gunners and bugler) in IdleM, Idle and WalkFormal at five points of the stride, with the neck, phone and crowd copies. Every sheet was looked at. The full-detail body showed its hair under the cap (2.9 mm) and the body through the tunic in the stride (10.7 mm). The fix made for `sel_police66_lo` in the Independence follow-up does not reach this body, because each file of a body has its own vertex numbers. Its own points are now in `engine/clothfix-hide.json`, and it reports 0 with no holes on the sheets. Still visible: the red stripe down the trousers looks patchy from the side in every pose. It is in the body itself, the same in Selassie, and small at film distance. The bugle pose is set in code, not a clip, so it was looked at in the film frames only.

## Eventide Home, 1980

**Visual review.** The whole story was played in real time through the new shared tool, `tools/review/story-shots.mjs`, which reaches the game only through the standard checks adapter (below). It took 31 frames of chapter 1 and 532 of chapters 2 to 7 at 640 by 360: every talk line, every card, every quiz question, each look a frame a second and each film a frame every 1.5 seconds. Every frame was looked at, and the changed shots were filmed again (chapters 4 to 7, 232 frames) and looked at. Single views of the gate, the opening and the dawn were tried from several spots before choosing.

Confirmed and fixed (recorded words unchanged; the picture now shows them):

- **"Sirens wake you. The sky over the Home is orange"** (chapter 4). The shot drifted through the watching crowd, so a head crossed the lens, then ended on the grey wall with the fire hidden behind it. It now looks in through the Eventide Home arch: the open gates, the fire engine, the ward burning.
- **"You hold the gate. Firefighters lead the children out, one by one."** This recorded line was never played: it only showed on the skip card, and the children ran out alone. It is now spoken and shown, and two firefighters bring the children: one runs ahead and stands aside at the gate, one comes down the avenue behind the last child. The shot used to back into the gate pillar, which filled nearly half the picture for half a minute. It now starts at the open gate looking up the avenue, then cuts to the pavement as the children come through and out. Each firefighter stops out of the line of the shots that follow (the first try left one in the middle of the gate view and filling the frame at the start of the roof film; seen and fixed).
- **"Some of the ladies got out. They wait by the road in blankets."** The line came only after the shot, and the ladies were small and far. It now plays with the shot, which is nearer, so the blankets show.
- **"Morning. Smoke hangs over Slipe Pen Road."** No smoke could be seen: the dawn smoke was thin, washed out by the morning haze and hidden by the big tree by the wall. It now rises in three grey columns over the ruin, and the shot ends at the gate looking up the avenue, where it shows.
- **Miss Iris's radio** (chapter 3 look, "You turn the knob. The dial glows.") was a plain dark box with one knob. It is now a portable set of the period: a pale grille with slats, a dial window with marks that lights, a red needle that moves along it as the knob turns, a carry handle and the pull-up aerial, built as one group (rule 8).

Seen and fine: every talk frames the face and hands above the box at eye level (Gran, the gateman, Miss Iris, Miss Hyacinth, Miss Maude, Miss Dora, Nurse Bell, the firefighter, the mourners, Kayla). The letter look, the radio look, the blanket wrapping, the roof falling, the grave and its flower, the news-card quiz, the story board with its dates lighting one by one and the monument plaque look all show what their words say. A first capture showed Miss Iris's talk as a plain wall and Gran from behind; that was the script standing the player in a bad spot, not the game: with the shared stand-in-front rule both are framed.

**Standardised (owner, 12 December 2026: "It needs to be standardized").** Review scripts now reach every game the same way: the shared checks adapter, handed out by `wireChecks` in `engine/checks.js` (`window.__adapter`), with two hooks for review tools, `next()` and `busy()`. Where the player stands to talk is one rule, `standSpot` in `engine/placement.js`, which replaced the identical copy each of the 14 newer games kept. Eventide uses the adapter in place of a handle of its own, the template wires it, and `tests/review-adapter.mjs` fails a game that does not hand it out, apart from a list that may only shrink (Bog Walk, Helsinki, Independence, Kendal, Melissa, Mr Brown, Nanny Town, Tivoli). `story-shots.mjs` also needs `next()`, which only Eventide and the template have so far; each game gets it when it is reviewed. Details: `docs/TESTING.md`, section 7.

**Automated checks.** The autoplayer (`?auto=1`) plays all seven chapters with no errors and unlocks 21 of 21 journal pages. `npm test`: 443 pass. The content lint has nothing new. Dev-build tests: `?test=audit` 0 in every place (it first caught the radio's new needle as a moving piece resting on nothing; it is now held by the dial, as the knob is), layout 0, held 0, ambient 0, follow 0. `?test=blankets` reports 57 on this branch and 57 on `main` (run side by side): the blankets on Miss Hyacinth and Miss Maude in chapter 4 leave a hand or the left shoulder showing in some idle and talk frames. That was there before this review and is listed in `docs/TODO.md`.

- **"Lay a flower"** (chapter 7) was a caption over whatever was in view, still on screen when the plaque look began, and that look never showed the flowers. Each flower is now its own short close-up at the foot of the monument (rule 13): the camera eases in, the flower settles, its line shows, the camera eases back.

**Follow-up, 12 December 2026 (blankets, phone and sound).**
- **Blankets:** `?test=blankets` now reports 0, on two runs (it was 55 to 59 and varied). The hands sat right at the edge of the blanket's front opening, so the opening is narrower low down and full width from the shoulder seam up. The rest was the check itself: its shoulder probe looked down into the blouse's own neck opening, found no shirt (the body under clothes is hidden) and called the shoulder bare although the wrap was over it. A probe with no shirt under it no longer counts; every probe must still find the wrap, and the gap is still measured. Seen in screenshots: Miss Hyacinth and Miss Maude from the front, three-quarter, side and back, and in a six-second run of their idle; the three children from the front and three-quarter. No hand shows.
- **Phone held upright (390x844):** chapter 7 (the story board, both flower close-ups with their captions and the flower settling, the plaque in its two lines) and the radio look read well. Chapter 4 (the fire night) plays through on the phone: the gate scene shows the burning Home, the truck, the firefighter and the children coming out; the roof falling, the ladies by the road and every talk (Nurse Bell, Miss Hyacinth, Miss Maude, Gran) frame well. One fault, in both shapes: at dawn the smoke was a few faint grey blobs behind the trees, which did not show "Smoke hangs over Slipe Pen Road". The three columns now rise above the trees and drift out over the road as a broad grey pall, seen in landscape and upright. (The phone run first stalled at the gate: this test browser draws a tall window at about 5 frames a second, so the game's clock, whose frame step is capped, ran slower than real time and outlasted the tool's 90 second limit. `story-shots.mjs` now waits 240 seconds, with `--stall` to change it.)
- **Sound:** I cannot listen, so this is measured only. The gate and aftermath lines have clips at -19.5 LUFS. The radio look line and both flower lines had none: all three are now recorded in the Narrator voice and have word times. Two of them, and seven older Eventide clips, sat 3 to 6 dB under the standard because single peaks stopped the shared balance tool raising them; `tools/audio/balance-dir.mjs` now limits those peaks gently first (at most 8 dB), and all of Eventide's clips are within the standard. Kendal and Sangster have such clips too and are listed in `docs/TODO.md`. Not listened to by a person.

## Marcus Garvey

**Visual review.** All eight chapters were played in real time through `tools/review/story-shots.mjs` at 640x360 (the standard review size; a desktop window shows the goal beside the flag, a phone held sideways shows the brief middle banner, both by the owner's rule). 384 frames on the first pass, then chapters 2 and 4 to 8 again after the fixes (about 290 more). The deck look was also taken on a phone held upright (390x844).

Confirmed and fixed:

- **Goal banner and place card** (shared engine, `engine/hud.js`). On a phone held sideways the brief middle goal banner sat on the type stand's letter slots, and the place name card covered the printer's face in the first talk of a chapter. The banner now waits for any open panel, and the place card fades while a talk is open. Every game gets both.
- **"Marcus Garvey stands up to speak to the room."** (chapter 2) He was already standing. The line is now "Marcus Garvey speaks to the whole room.", recorded in the Narrator voice (`n-d2dc1d2b`), with word times.
- **Welcoming the neighbours at the hall door** (chapter 2). While you talked to the older man, the market seller walked through the shot. While you greet one arriving neighbour, the others now wait where they are, facing you, and walk on when the talk ends.
- **Talks with someone in the way** (shared engine, `engine/composition.js`). In the press room the pressman stood between you and Marcus Garvey, and the whole talk was the back of his head. The talk camera's clear-view step now counts people as well as walls: it steps aside until the speaker's face and chest are clear, and never puts the lens inside a body.
- **A second speaker right beside you** (shared engine, `engine/talk-cam.js`, `FOCUS_NEAR`). When the pressman spoke a line in Marcus Garvey's talk, the camera swung to him from half a metre away and showed his neck. A line's speaker nearer than 1 m is no longer swung to; the view stays on the person you tapped, and the speaker's voice and gesture still play.
- **"The planks are worn, and some of the rails are loose."** (chapter 5 deck look) showed planks only. It now takes in the worn planks and the loose rail, which rattles with a creak as you look.
- **"A gramophone plays a record of his voice."** (chapter 7) was said over Amy's face with the gramophone out of shot. A talk line can now name a thing in the room (`line.at`, shared, `engine/gesture.js`); the camera turns to the gramophone while the record plays, then back to Amy.
- **Read the Declaration, Read the letter, Read the timeline board** (chapters 6 to 8). Each close-up aimed at the spot where you stand, not at the thing: bare floorboards, a desk corner, grass. They now show the Declaration on its table, the letter among the loose papers, and the board square on. The Declaration sheet was blank; it now has its printed heading and lines (the words themselves open in the panel after).
- **The gramophone** (owner, 13 December 2026: "that gramophone needs to look more realistic") was a box, a disc and a cone. It is now a table-top horn gramophone of the 1910s and 1920s: a moulded oak case on a plinth with corner posts and a winding crank, a felt turntable with a 10-inch record and its label, a swan-neck tone arm and soundbox, and a flared brass horn with petal seams on a bent elbow, opening toward the room. The record turns while his voice plays. The loose papers beside it are now written on, the first headed "Dear friend," (moved clear of the horn; place audit 0).

Seen and fine: the printer, the strike talks, the hall speech, the Harlem street talks, the sailor, the share clerk, the ship's hull and engine looks, the wheel, bell and whistle, Liberty Hall's three visitors and the steward's choice, Amy's talks, the park guide and student, and the end card. The engineer's talk on the dock (chapter 5) still has two passengers standing to his left; his face and hands are clear.

**Standardised.** `engine/story-next.js` (`storyNext(A, STEPS)`) gives review tools the "next story step" and "is a scene playing" hooks for the 14 games built on the shared step tables (Air Jamaica, Golden Table, Hutchinson, Kemp's Hill, Morant Bay, Pirates of Negril, Rose Hall, Sangster, Shark Papers, Wax and Bass, Star Ariel, Tacky, Windrush, Xaymaca), so `story-shots.mjs` plays all of them. It stands you where a child would: in front of a person (`standSpot`) and back from a thing, facing it (`useSpot`, new in `engine/placement.js`). Garvey's own review hooks use the same two rules. `tests/review-adapter.mjs` fails a step-table game without it.

**Automated checks.** `?test=all` passes every check (the autoplayer plays all eight chapters with 173 camera spots and no errors). Place audit 0, layout 0, held items 0; Garvey has no timed films, so it has no film-camera check. `npm test`: 448 pass (new: people in the way and a near second speaker in `tests/framing.mjs`, `storyNext` and `useSpot` in `tests/review-adapter.mjs`). Content lint 0. The 22 Garvey clips that sat more than 0.8 dB from -19 LUFS were brought to it. Not done: a phone held upright for the changed close-ups other than the deck look, and listening to the new line.

## Star Ariel, 1949

**Visual review.** All six chapters were played in real time through `tools/review/story-shots.mjs` at 640x360 (337 frames on the first pass), then chapters 1, 2 and 3 again after the fixes (about 185 more). Every talk, look and film frame was looked at.

Confirmed and fixed:

- **The Tudor** (models, owner, 13 December 2026: "review the other games models"). The airliner had no visible engine cowlings (the propellers stood in front of a bare wing), slits for windows, a lump for a flight deck and sat level on the ground. It is rebuilt as a general Tudor IV: four long Merlin cowlings with chin radiators and exhaust stubs, pointed spinners, a row of round windows, a framed flight deck with side windows, a rounded fin and a nose-high stance on its tailwheel (stand-in noted in `docs/games/star-ariel.md`).
- **The Tudor's windscreen and tail** (owner, 13 December 2026: "the tail has a gap between it and the body.. model until you get it right", "That windshield looks off"). The fin stood on top of the thin tail cone with light under it; its foot now runs inside the cone and a short fillet rises from the spine. The cockpit glass was two flat patches stuck on each side; it is now built on the hull's own surface, flush with the metal: two upright panes and two corner panes over the nose and a row of three side windows each side, with metal frames between them. The open ends of the nose and tail are capped. Checked in a model viewer from the side, front, three-quarter and behind, and on the apron in the game; Star Ariel audit 0.
- **A guard in the scenery merger** (shared engine, `engine/batch.js`). While chasing the missing cowlings, a fault was found: when the pieces of one material differ in their point data, the merge gives back nothing and the whole material is dropped. Pieces are now joined by kind, and a piece that still will not join is kept on its own. A probe of 17 games (every chapter's place, dev builds) found no material that hits this today, so nothing changes on screen; it guards new models. The other 9 games (Bog Walk, Helsinki, Independence, Kendal, Melissa, Mr Brown, Nanny Town, Port Royal, Tivoli) have no shared review hook yet and were not probed.
- **"Four engines. This one has a big propeller."** The wing and cowlings seemed to be missing: the camera stood at the wing's own height, so the wing was seen edge on and each cream cowling sat on the cream body behind it. The look now stands lower and nearer, so the wing, the cowling and the propeller stand out against the sky.
- **The radio log** showed scribbles. It is now a pencilled log page: "RADIO LOG 17 JANUARY 1949", the call sign, and Star Ariel's first message as printed.
- **"Look. The flowers are drooping already."** (chapter 3) The flowers stood fresh, and Mum stood between you and the bench. By afternoon the flowers wilt (heads hanging over the wrap, a little faded), Mum waits at the end of the bench, and the line turns the view to them (`line.at`).
- **"Everyone looks up at every engine sound."** showed only sky. The look now opens behind the people at the fence, heads tipped up, then rises with their eyes to the gull and the far plane. Watchers looking up together is a shared setting (`W.watchUp`, `engine/ambient.js`); measured on Mum and Dad at about 30 degrees up.

Seen and fine: the morning arrival film (the fence posts no longer cover Mum), Dad and Mr Sinclair at the fence, the radio room talks, the key and receiver looks, both radio-message films, the chart, the wait at the office, the search film, the report, the sea wall today and the end card.

Still visible: from behind, the watchers' raised heads read only a little (the hat brims tip). In the morning film a porter's head is cut by the frame's lower edge for a moment.

**Automated checks.** `?test=all` passes every check (the autoplayer plays all six chapters, 108 camera spots, no errors). Place audit 0, layout 0, held items 0. `npm test`: 448 pass. Content lint 0. Not done: a phone held upright for the changed looks.

## The Golden Table

**Visual review.** All six chapters were played in real time through `tools/review/story-shots.mjs` at 640x360 (590 frames), then chapters 1, 3, 5 and 6 again after the fixes (about 510 more). Every talk, look and film frame was looked at.

Confirmed and fixed:

- **The table showed as fact in the present-day pool** (chapter 1, and the end). Its rise forgot its own height, so it came up 0.7 m out of the water, and it stayed there for the pool look, whose words say "Under them, something deep gives back a glint. It could be a stone, a bottle, or the sun." In the noon films its round top now just breaks the surface, a gold disc among the glints; in the pool look it lies deeper and only the glow shows. The tale-light chapters (the Rio Cobre tale, the Lucea tale) still show the whole table, as told.
- **The river maid was never seen** in "Look at the flat rock". She came and went during the first line, out of the shot. The look now takes in the rock and the shallows behind it; she fades in on "Some people say the Fair Maids comb their hair at midday" and fades away on "vanish when seen" (the look's own lines, `onLine`).
- **"Miss Pearl tells the Lucea tale."** opened on the pool with Miss Pearl out of shot. It now opens on her by the fire, Shanice beside her.
- **"A man was left to guard it. His ghost keeps watch still."** showed the empty hole; the ghost came on the next line. The camera now turns to the guard as the line starts: he is seen alive, is gone a moment, and returns as the pale ghost (his death is never shown).
- **"A planter wants the golden table. Twelve yoke of oxen wait."** The camera stood inside an ox: the frame was brown. It now shows the planter in front of the two columns of oxen, with the ox-man.
- **"The table rises. Twelve seconds"**: the second shot was a close-up of a boulder. It now looks down on the risen table with the chain's hooks reaching for it.
- **Kemoy said "Four. Mass Rupert said one more is told in St Thomas."** Mass Rupert never says so, and one more than two is three. The line is now "More. My journal says Flat Bridge and St Thomas too." (the journal page "A tale told in many places", given in chapter 1). Kemoy is silent, so no clip changed.
- **The library map** (models) was a hand-drawn blob. It now draws Jamaica's true coastline (Natural Earth, shared as `engine/jamaica-outline.js`, so any game's map can use it).

Seen and fine: Mass Clarence's and Shanice's talks, the yoke and chain looks, Mass Rupert, Miss Pearl and the blue-hole look, the ox-man and the count, the Rio Cobre tale film and its after look, Miss Hyacinth, the book, the cutting and the end card.

Still visible: Mass Clarence says "Sit with me" and stands. A tripod pole crosses the guard's shot. The washerwoman walks at the edge of the flat-rock look.

**Automated checks.** `?test=all` passes every check (the autoplayer plays all six chapters, 114 camera spots, no errors). Place audit 0, layout 0, held items 0. `npm test`: 448 pass. Content lint 0. Not done: a phone held upright for the changed shots.

## Hurricane Melissa

**Visual review.** All seven chapters were played in real time through `tools/review/story-shots.mjs` at 640x360 (492 frames), then chapters 1 and 2 again after the storm-film fixes (about 260 frames over several runs), chapters 3 to 7 (325 frames), and chapters 3 and 5 for the last fixes. Every talk, look and film frame was looked at.

Confirmed and fixed:

- **The 1951 and 1988 storm films did not show what the captions say.** Miss Ivy (1951) and Mass Clifford (1988) now come in at the door on "a knock"; Mama holds baby Winston (a wrapped bundle at her chest, new) or Delroy; on "Papa pulls a table over you all" Papa drags the table across and the family crouches under it, and in 1988 Dad brings the mattress down over Mama and Delroy. The crouch clip (`Duck2`) ducks and stands up again every 1.5 s, so it is stopped at its lowest point; a person who has a part in the scene is kept out of the general panic poses. The table and mattress are kept out of the scenery merger (`noBatch`) so they can move.
- **The "Hold on!" button covered the scene.** It now sits at the bottom right.
- **The hall night film stayed on the supply table.** It now shows the hall at evening and then the sleepers on their mattresses, with the lights low.
- **Radio look:** a palm trunk filled the frame; the radio now fills it.
- **Roof look:** first the sleeves floated in mid-air, then (closer) the frame was all zinc. It now shows the nail going in and the hammer strike over the sheet's edge.
- **The fallen mango tree's root plate** was a flat disc, then a spiky ball. It is now a torn, lumpy plate of earth, thicker at the bottom, with short broken roots in its face, thin roots curling back from the rim and thick ones trailing into the pit; the look is three-quarter and the clods fall. (Two clods floated before the look; the place audit found them.)
- **Mum walked into the house look.** She waits by the lane during it.
- **"Go and switch it on" had no close-up.** It is now a look: the switch, a click, the porch bulb coming on, Mum cheering. The bulb stays on afterwards.
- **The helicopter film** ended on a pole; it now ends on the water truck.

Second pass (owner, 13 December 2026: the baby's grip and look, the bare room, overlaps, the yard table's "shapes", and the crouch cutting into things):

- **The baby** is a model of its own now (`games/melissa/src/baby.js`): a wrap with a neck roll, a hood round the face, a face with eyes, nose, mouth, cheeks and ears, a little hair and a hand with fingers. Mama holds it along both forearms at her chest, head raised and turned towards her, set from her hand and chest bones every frame.
- **The 1951 and 1988 room** was bare. It now has a table and two chairs, an iron bedstead with a ticking mattress, sheet, blanket and pillow, a panelled press, a trunk, curtains, a sideboard with an enamel basin and jug, a Bible and flowers, a wash stand, a side table with a plant, hooks with a shirt and a hat, three framed pictures, a calendar (August 1951 and September 1988, both starting on the right weekday) and a mat. Each piece is one group, with every loose item marked as resting on it, so the place audit checks cushions and objects against their own piece too (rule 8).
- **The yard table and radio** were plain blocks. The radio now has a rounded case, a perforated grille with a chrome ring, a lit dial behind a chrome frame with a needle that moves when it is tuned, ridged knobs, band buttons, a handle and a telescopic aerial. The stand has turned legs, an apron and a lip; an enamel mug and a folded newspaper sit on it.
- **The crouch cut into the table.** The crouch clip ducks and stands up again every 1.5 s, and its lowest point was measured at 1.0 s: hips 0.51 m, head top 0.74 m, but the back with clothes reaches 0.87 m. The bodies are now held at that lowest point and placed so only their heads, arms and the baby go under the edge of a 0.80 m table in 1951. In 1988 Dad leans the mattress from the wall over Mama and Delroy, so nobody is under a table. The close shots look in under the table edge (1951) and into the open end of the mattress (1988).

Seen in screenshots after the changes: the room in both years, the 1951 cover and close shots (the baby at Mama's chest), the 1988 mattress lean-to and its close shot, the yard radio look. Not looked at: these shots on a phone held upright.

Seen and fine: every talk in all seven chapters, the water-drum and window-board looks, the radio card, the house look, the plan board, the end.

Still visible: "The soldiers and the volunteers come from many places" shows no soldiers. In the hall storm, "Everyone moves to the middle" is hard to read past Pastor Gayle in the foreground. During "Night. The hall is full of sleeping people" two people are still walking about. Andre's third choice is cut off at 640x360 (the box scrolls). The baby's cry is a known missing sound.

**Automated checks** (again after the second pass). Place audit 0 (9 places), layout 0, held items 0. `npm test`: 449 pass. Content lint: nothing new. `?test=all` passes every check (the autoplayer plays all seven chapters with no errors). Not done: a phone held upright for the changed shots; the sound has not been listened to.

## Kendal 1957

**Visual review.** All seven chapters were played in real time through `tools/review/story-shots.mjs` at 640x360 (about 400 frames), then chapters 2, 4, 5 to 7 again after the fixes, with close probes of the 1845 ride and the lamp scene. Kendal now hands out the shared review adapter (`wireChecks`), so it is off the "not yet" list in `tests/review-adapter.mjs`.

Confirmed and fixed:

- **The 1845 ride's first lines were shown over open country.** "The Governor takes his seat" and "The crowd cheers!" now start at a Kingston terminus: a plank platform with the same arcade as the station place, townspeople of 1845 cheering, waving and clapping, and the Governor seated in the carriage behind, where the view starts. The platform slides away as the train pulls out, its people with it, and is gone before "Out across wet, marshy land".
- **"Gran squeezes your hand" (the excursion film) and "Gran takes your hand" (after the crash)** showed the aisle with no Gran. Both now cut to Gran in her seat reaching across (`SitComfortGive`).
- **Talks to Gran in the coach were seen from behind, past a hat.** A new shared helper, `frontOf` in `engine/placement.js`, stands the player in the aisle in front of a seated speaker as the talk opens; Kendal's ride places use it.
- **"Helpers carry people up the path, safe in your light" showed no helpers.** When you hold the lamp high, a man comes up from the wreck carrying a small girl in his arms, and a woman helps a hurt passenger along; you turn towards the path and the lamp is held out to the side so they show.
- **The dawn shot held still for a long time.** The view now lifts slowly to the sky before the wreck is shown, and the lamp is put down, no longer floating in the reveal.
- **The memorial look's lines sat over the wrong panels.** The words about the souls and the unknown are over the upper panel, the survivors' line at its foot, and the last line on the name walls.
- **The sandcastle was plain colours.** It now has the beach's own sand grain, tinted wet, damp and dug. (The first try broke the beach scene: a name clash in the builder, found by the chapter 4 run and fixed.)

Seen and fine: the chapter 1 talks, Mr Abel walking over to talk, the brake looks, the night window looks, the chapter 7 talks.

Second pass (owner, 13 December 2026), each checked in screenshots afterwards:
- **Barrow on the road:** the bought model looked rough and the navvy spun round on the spot with it. It is now a wooden barrow built in code (`engine/barrow.js`), he turns in a half circle at each end (`spec.arc`, `engine/ambient.js`), and tipping out no longer stands the barrow on end (`maxTip`). Seen in a camera that follows him through the turn and the tip.
- **Ride scenery:** the rides showed flat grass and a few trees. Marsh pools with reeds and egrets, roadside towns, churches and banana groves, wooded hills with rock cuttings and bamboo, and a beach, sea and canoes now pass the windows; the 1845 water stop stands on a girder bridge over the Rio Cobre (a stand-in, listed in the game's doc). The first rock cutting read as a pale blank wall and was remade twice before it read as stone.
- **"Gran squeezes your hand":** seen face-on from the facing seat; no seat back in the frame, landscape and portrait.
- **Portrait:** chapters 2, 4, 6 and 7 played again at 360x640: the 1845 platform, Gran, the lamp scene's helpers, dawn and the memorial all stay in frame.
- **Sound:** no voiced line was changed, and every Narrator clip has its word times (`tests/read-card.mjs`). Nobody has listened.

Still visible: your own hand is not shown when Gran reaches for it.

**Automated checks.** Place audit 0 in all nine places (it first found two platform people pushed into the carriage by the spread step, and the hidden carried girl judged as seated; both fixed), layout 0, held items 0. The autoplayer (`?auto=1`) plays all seven chapters with no errors. `npm test`: 449 pass. Content lint: nothing new. One `?test=all` run stalled its autoplay step at stage 20 (the 1845 station) while the standalone autoplayer and the story-shots runs pass it; a second `?test=all` run was started to see whether it repeats. Its other counts are the existing ones: five faces at the crash site just under the brightness line (72 to 74, needs 75) and the draw-call budget in five places. After the second pass: audit, layout and held 0 again, `npm test` 449 pass, lint nothing new. The second `?test=all` run did not stall (autoplay 0). Not done: listening to the sound.

## Hutchinson (The Mad Master of Edinburgh Castle)

**Visual review.** All six chapters were played through `tools/review/story-shots.mjs` with the flicker probe on every frame (782 frames, no errors; the stop at the last step is the end card). Fixed, each checked in screenshots afterwards:

- **The dry pond:** "Cracked mud. Hoof marks baked as hard as brick." showed plain sand. The mud is now cracked plates with old hoof prints, moved clear of the path.
- **The hat in the roots:** the branch was hidden inside the hat. The branch is longer, the hat hangs at its end, and a side-on cut shows it.
- **The well:** "Juba fills your pail" and "Her eyes never leave the upper window" showed the well alone. Two cuts now show Juba at the pail, then over her shoulder to the upper window.
- **Under the court:** "You are not allowed up the stair" now cuts to the clerk at the court door.
- **The search film:** "He lies still, under a sheet" showed a flat white slab. It is now one sheet draped over a man's outline, seen from above in the cart.
- **Faces:** the old skin lift washed four faces out; the game now uses the engine's `lightSkin`.
- Looks now pass their `cuts` to the shared look shot, so any game's look can cut to a second angle.

Still open: no stair is modelled under the court (the 1774 plate shows none); the branch stub is a smooth peg; the gallery cut was seen only in a still, not played live.

**Automated checks.** Place audit, layout and held items 0. `?test=all` ALL 0 after the fixes (it had found the four washed-out faces and Dr Hutton missing from the real people); the autoplayer plays to the end with no errors. Two flicker hits in the first run (the road in chapter 2, the castle in the chapter 4 film) did not come back in re-runs after the pond moved. `npm test`: 454 pass; lint 0 new.

## Kemp's Hill, 1694

**Visual review.** All six chapters were played through `tools/review/story-shots.mjs` with the flicker probe on every frame (three runs; no errors, flicker 0). The burns film was also played live with no input and screenshotted every 2.5 s. Fixed, each checked in screenshots afterwards:

- **The shutters:** "A man swings the shutters shut" showed shutters moving on their own. A house man now walks to the window and swings them (ReachOut).
- **Looks:** the spyglass camera no longer flies through the glass tube; the French column in the loophole look is gone before the camera pulls back; the list cloth comes off in the first second, so "A page of names" is said over the page.
- **Cotton tree:** "The roots spread like walls" now shows thin root walls. This is the shared `engine/flora.js` trunk, so six other games got it too (place audit 0 in all seven).
- **Burns film:** muskets floated with no bodies (walkers stood at y 0 under the rising road, and the distance cull hid bodies but not muskets); the film's fire light blew the town to white; the camera went under the ground and through the column; a sun disc showed at night. Fixed: film walkers follow the ground (`Q.groundAt`) and are pinned, `engine/ambient.js` hides a held musket with its body, the glow stands behind the town, the shots cut cleanly, and a look can turn the sun disc off (`noDisc`, `engine/look.js`).
- **Burning houses fall like the Eventide ward** (owner, 13 December 2026): three Carlisle houses now cave in roof first and tip over wall by wall with timbers and smoke, through the new `filmCollapse` in `engine/collapse.js`, which drives the collapse from a film's own clock (skip, replay and test frames catch up).
- **Faces and records:** dark faces in the yard now use the engine's `lightSkin`; Mr Hubbard, Colonel Sutton and Major Lloyd are listed as real people; the credit link reads clearly.

Not faults: Colonel Sutton side-on was a frame caught mid-turn; resuming at step 8 replays the Elliott film (expected).

Fixed afterwards (owner, 13 December 2026: "fix these open from last session"), each checked in screenshots:
- **Ama's head close to the buttons in landscape talks.** At 640 by 360 the top row (restart, sound, Journal, Exit) reaches the middle of the screen and her hair sat just under it. The shared framing now keeps the head below any top button that crosses the middle (`hudTop()`, `engine/composition.js`), so every game gets it. Seen at 640 by 360 with one-line and two-line boxes (Ama at step 13, about 15 to 20 px clear, hands above the box), and in Xaymaca at 640 by 360, 1280 by 720 (unchanged: the row is off to the right) and 390 by 844.
- **"50 sugar works destroyed" over the intact yard.** The count film now cuts at 6 s to a burnt works on the low ground east of the yard and back at 11 s: a soot-black brick furnace and kettles, the chimney still standing, the frame fallen and charred, ash round it (`setRuin` in `places.js`, the shared `scorch` and `filmCollapse` in `engine/collapse.js`). Mr Hubbard's own works, which stood, is not shown burnt. Seen at 6.5, 8, 10.7 and 12 s (`?shot=film&key=count`). Its smoke does not tick in a posed frame, so it was not seen moving.

**Automated checks.** Place audit, layout and held items 0 in Kemp's Hill and Morant Bay after the collapse. `?test=all` reports only the known step 8 resume item (resuming there moves on to the Elliott film, as designed); before the fixes it also found the dark faces, the missing real people and the credit contrast. `npm test`: 454 pass; lint 0 new.

## Morant Bay, 1865

**Visual review.** All six chapters were played through `tools/review/story-shots.mjs` with the flicker probe on every frame, twice: once before the fixes, then once on the fixed build (1040 frames, no errors, flicker 0; the only stall is the end card at step 71, as expected). The scenes whose fixes depend on live play (the burning film, the door look, the road home) were also played live with no input and screenshotted every second. Fixed, each checked in screenshots afterwards:

- **The burning collapse** (earlier, 13 December 2026): the chapel, Mr Bogle's house and Hannah's home fall through `filmCollapse` like the Eventide ward, roof first, wall by wall.
- **No flames in play (engine).** In the burning film the chapel and the houses gave smoke but never flames; only a posed test frame showed fire. `engine/blaze.js` ran its fire from its first flame's draw, and the tick hides that flame while the fire is low, so once hidden it was never drawn again. It now runs from a small clock mesh that is always drawn. Only Morant Bay draws this fire (Kemp's Hill and Tacky import it but use `hearthFire`). Seen live: the chapel, then Mr Bogle's house, then Hannah's home catch and burn.
- **Thatch read as boards (engine).** The chapel and the houses are thatched in the record and the captions, but the texture's straight strokes and hard line every course read as planks. It is now one shared `thatchTex` in `engine/house-detail.js` (courses with a shaggy fringe, a shadow under each, weathered patches), and Hutchinson, Kemp's Hill, Morant Bay and Tacky all use it instead of their own copies.
- **A dry year:** the opening looked out through palm and banana leaves, and the glide from the yams ran along a house wall for three seconds. New first shot clear of the trees, and a cut to Bogle's yard.
- **The long walk:** the glide ran through the green's white piers and men's heads. Re-shot side-on, with a cut.
- **The door look:** "Papa takes off his hat, and puts it on again" was said over the door alone, and his hat is part of his body. The line is now "Papa bows his head. He says nothing." (new Narrator clip, word times and lip track), with a cut to Papa bowing his head (Sad1). Papa follows you about the square, so in play he stood out of shot: the look now stands him by the door and the shared follower waits there (`n.pinned`, `engine/follow.js`).
- **The road home:** the card says "in the dark", but the film was eleven seconds of the bright square and opened inside Papa's hat. Papa and the four men now turn from the door and walk out along the north side of the square as the light goes down. Seen live: the film plays once and the chapter card follows. (In the review tool it played twice; that was the tool acting before the chapter card came up.)
- **The night meeting:** "One by one, men come up the path" with no men, and the camera sat behind the chapel's half wall with the placard's edge in it. Four men now walk up the track one after another and go in at the south door; new shots low by the track and over the wall into the lantern light.
- **The drill:** from the fence gap the ranks marched up beside the camera and read as a clump, with a fence post across the frame. A cut on "Men in lines" now shows the ranks from above the fence, the shell man at the door.
- **The warrant:** the placard post's edge cut in on "A shell blows. A drum." Shot moved clear of it.
- **The eighteenth of October:** "People run for the cane and the hills" with nobody running. Four villagers now run up the track ahead of the soldiers and turn west for the hills; the camera pans to follow them before the cut to the corner of the house.
- **Under martial law:** "Prisoners wait on the benches" over empty benches, and "a man is tied to a post" with no post. Three prisoners now sit on the shed's back bench, and behind the shed a man stands roped to a post, his back to us and his shirt on, a soldier by him. The camera cuts to Mama before the whip, as the game's Mature line says.

- **Held things (engine; owner, 13 December 2026: "They are also not holding the things properly", then "the hands are twisting the wrong side holding the stick").** The drill and march sticks were fixed to the body over the right shoulder with the hand swinging free; the soldiers' and Volunteers' guns hung upright from the fist like walking sticks, and the Volunteers never raised them in "The Volunteers fire." All now use the shared musket carry (`engine/firing.js`): a new `enfield` kind (the Pattern 1853 rifle-musket of 1865) shouldered on the march and raised and fired in the volley (`FireStand`, from `anims_fire.js`), and a new `stick` kind carried the same way. The shouldered hold itself was wrong in every game that uses it: the left arm hung straight with the fingers pointing down the gun, so the butt stood on top of the curled fingers. Now the elbow bends a little, the forearm rolls and the wrist bends: a musket rests its butt plate on the palm, fingers curled up round its front; a stick is held in a closed fist at its end, thumb on top. Kemp's Hill's muskets take the new hold. Looked at by eye: hand close-ups (outside, front, back) standing and walking for a stick carrier, a soldier and Kemp's Hill's militia (English and French guns); the drill, the march, the soldiers' march and the volley in the game. Full sheets (rule 15) for mb_man, mb_man2, mb_oldman, mb_woman, mb_woman2, mb_townman (stick and Enfield), mb_soldier, mb_vestryman, and Kemp's Hill's tk_militia (both guns), tk_man2, tk_man3 and tk_clerk, in RifleIdle, RifleWalk and (for those who fire) FireStand, with their phone and crowd copies. Still on the sheets: the cloth points the Volunteers' and townmen's suits already had in their old IdleM and Walk (breeches through the jacket hem up to 24 mm at 1 to 3 points, the tie through the waistcoat about 3 mm, a shirt through the lapels up to 10 mm; the same depths unarmed, so not from the guns, and not visible on the black coats by eye), Kemp's Hill's collar through the coat neck (up to 5 mm) and coat buttons through the scarf ends (up to 10 mm, 1 to 2 points); and the sheet's one-frame stick check names 1 or 2 finger joints 1 to 1.7 cm in the women's and old man's sticks, which the game's held test (twelve moments of every clip, game bodies) does not find and which do not show by eye: the fist closes round the stick.

- **Suits, stocks, sticks, hands and trousers (14 December 2026; owner: "Fix these", then "looks thin here for the wrist", "If the stick was a bit lower, the wrist could have been more relaxed", "now the wrist is too skinny", "these pants edges are too jagged", "performance is important too").**
  - *The suits:* the Volunteers' (`mb_vestryman`) and townmen's (`mb_townman`) trousers no longer come through the jacket: `"seatin"` in their outfit (`docs/PIPELINE.md`, "Fitted garments"). The vestryman's came through the inner panel under the hip-pocket flap, so his trousers there lie 2.5 cm in, where the skin is cut away. Looked at from four sides standing, walking and in the rifle walk: no dent shows.
  - *Kemp's Hill's and Tacky's militiaman and Mr Hubbard (`tk_militia`, `tk_clerk`):* two tries at the stock and the coat's neck were made and taken back at the owner's word ("looks even worse.. just rever the changes"): the stock's foot moved with the coat's neck facing, and then the later coat's standing collar (Hutchinson's and Shark Papers') in place of the facing. The bodies are as before. Asked whether a whole body from another game would serve, Port Royal's 1690 men (`mendes`, `constable`, `galdy`) were tried in Kemp's Hill with the musket: same skeleton and parts, so they would drop in, but they are made by the same builder and their necks look the same; standing they are a little cleaner (0 to 2 points of 1 to 7 mm), and aiming their collars fold at the shoulder and tear against the jaw just as the militiaman's does.
  - *The free right hand* of every gun or stick carrier hangs clear of the clothes (`hangRoom`, `docs/ENGINE.md`): the fingers had been 25 to 29 mm in the militiaman's and Mr Hubbard's coat skirts in the rifle walk, a fault that came with the gun hold of 13 December.
  - *The sticks:* held low with a straight wrist, the fist closed round the shaft, and the wrists checked for thinning (`untwistWrist`, `wristSqueeze`, `docs/ENGINE.md`).
  - *The soldier (`mb_soldier`):* his trousers no longer poke through the waistcoat's hem (`trousersin`), and the jagged corners of his wide trousers at the top of the thigh and at the knee are smoothed (`legsmooth`).
  - *Performance:* the hand's room is measured once per kind of body (about 2 ms), and the wrist untwist, which runs every frame, finds its bones once and updates only the forearm.
  - *Not faults:* "Shirt shows through Coat" on the militiaman in IdleM, Walk and Talk1 with a gun is a pairing the game never plays (a carrier always plays the rifle clips, `MUSKET_OK`). The vestryman's "Body shows through Shirt" at the throat in the rifle walk is the neck above the collar.
  - *Still visible, not from this work (they were on the old bodies too):* aiming (`FireStand`), the militiaman's chin presses into the top of his stock and its edge tears against the jaw, close up; the vestryman's lapel edges are rough and show flecks of shirt in an extreme close-up.

Talks were looked at for every speaker (Papa, the clerk, Deacon Clarke, Mama, Gran, Sammy, Miss Ada): at eye level, with hands above the box. The clerk's top hat and Papa's hat, which the top buttons cut in landscape, are clear since the shared `hudTop()` fix.

Still open, seen by eye:
- **A dry year:** the village is green and lush while the caption says "No rain for two years". The ground and plants do not show drought.
- **The shells look:** "Dust over the road" has no dust, and "Miss Ada pulls you back by the arm" does not show her doing it.
- **The dawn film:** the gallows is pushed in on until it fills the frame, which goes past the doc's "far shape". The owner asked for this push-in on 7 December 2026 and kept the gallows where it is on 29 November, so it is left; the owner may want to look at it again.
- **The names look:** the pen writes with no hand.

**Automated checks.** Place audit, layout and held items 0 in every place, the held test now with a musket and stick sweep for every carrier (`musketCheck`; it first found the new meeting men and a runner standing on story paths, a runner 28 cm from the constable and the tied man inside the post's box; all moved). `?test=all`: only the 12 expected resume items (a resume at a chapter's opening film moves on into that film); journal, links, faces, flicker, camera, sound, continuity, autoplay and errors 0 (the journal check first named five fictional people sharing one "So are..." sentence; reworded, now 0). `npm test`: 454 pass, 0 fail, lint 0 new. Story shots: 1,040 shots, 0 errors, flicker 0, the only stall at the end card.

## Tacky's War, 1760

**Visual review (14 December 2026).** All six chapters were played through `tools/review/story-shots.mjs` with the flicker probe on every frame (857 frames, no errors, flicker 0). Each fix below was then looked at again in film frames (`?shot=film&key=<film>&at=<s>`), several moments a film.

- **The valley (owner: "this water doesnt move.. they should be splashing as they walking along", then "they are walking on top of the water").** The stream was a flat painted strip, and the men walked on its top. It is now the shared running stream (`createStream`, ripples, glints and streaks running downstream, a wet bank, two pools), and people in it wade shin deep with spray and rings at each step: new `engine/wade.js` (`createWading`), for any game with people in water. It lowers the body's floor (`userData.ground`, which `groundFeet` stands the soles on), so the legs go into the water. No grass grows in the stream bed now (`tufts` takes a `skip(x, z)`).
- **The valley chase.** "Far off, men chase along the stream" played over Tacky's own followers, running backwards, and nobody chasing. Now two of the militia with muskets and two Maroons run up the valley behind Tacky (the record: a party under Charles Sweigle and parties from the free Black towns), all facing the way they run, and Tacky and his men walk off the stream and out of the frame when he "goes on", instead of vanishing in view.
- **Faces (owner: "all the faces look deformed").** Film extras were the far-off crowd copies, whose faces smear into dark blotches close up. An extra with a part in a film (`film:`) is now the full body on a computer or tablet; phones keep the phone copy.
- **The night.** "A line of people walks out of the estate" showed nobody: the camera aimed where the line would be four seconds later, and the road shots were blocked by the hut at (-6, 15). The line now starts at once, the camera stands clear of the hut, and each shot follows the line through the yard, the gate and down the road.
- **Spring Path.** "A fire is lit" came over a fire burning since the first frame (the fire had no way to be lit), "Four women are led forward" had arrived before its words, the light jumped from sunset orange to grey in mid-glide, and the rise "to the smoke and the first stars" stayed on the wall with no smoke. The shared `hearthFire` now has `setLevel(k)` (logs alone at 0, embers and flames growing to 1; `engine/flame.js`); the fire lights with its caption, the women walk forward slowly under theirs, night falls at a cut, and the camera rises past the wall to a thin column of smoke and the stars.
- **Looks run their effects (engine, every game).** Steam, smoke, water and fire froze during every look close-up in all but two games, because the place's tickers stopped while the player's input was held. They now run through a look, as Golden Table and Star Ariel already did (rule 13: the thing visibly does something).
- **The week before:** the first shot opened inside a palm crown; "People talk low" played over an empty yard (two pairs now talk by the houses).
- **The pans:** four lines over one still shot with no worker; two cuts closer in.
- **The powder:** the cloth was never put back; it now slides home on the last line.
- **The torches:** the walkers passed through the lens, and the dark was not empty at "Then the dark is empty"; the rider passed through the lens and vanished in view.
- **The hanged shape and the glade riders:** hidden behind scattered trees; the trees are kept off those lines of sight.
- **Into the hills:** both captions ("Soldiers, militia and Maroons are out", "Many families have run into the hills") played over empty woods; a patrol now walks up the path and a family climbs among the rocks.
- **The rocks:** Mama stood inside a boulder in her talk.
- **Port Maria, after:** the clerk's caption played over the bay, and a glide went through the sand; a cut to the clerk.
- **Tests (engine, every game).** A chapter opened by the checks could show an old "Chapter N is finished!" card: `begin()` now clears a waiting chapter-end offer in every game.

Talks were seen for every speaker in the story frames, at eye level with hands above the box.

Still open, seen by eye:
- **The valley:** "a rocky valley" is a stream across flat parkland, not a valley between steeps; and Tacky is about 12 m off when he "looks up at the rocks, straight at you", so his wrapped arm and face are small.
- **The pans look:** the copper pans read as terracotta bowls (model quality).
- **The night film's road shots:** a hut still fills the right third of the frame; the line is clear of it.
- **Chapter 3, steps 34 and 35** are at dawn by design.

**Automated checks.** Place audit, layout and held items 0 in every place. `?test=all` (716 s, so run it with `--secs 1800`): every check 0 except `steps`, which lists the expected resume items. A save made on a film's card comes back on that film: stages 8, 30, 40, 50 and 60, as in Morant Bay. And at step 55, the valley film's card, Tacky is in the film's first frame before the save but not yet after the reload. Two faults this pass found are fixed:
- The flicker check crashed. `engine/flicker.js` cloned the camera, and three copies `userData` through JSON. Fourteen games' dev builds keep the place in `camera.userData.checkPlace`, so the clone tried to copy every body's mixer. It now clones without `userData`. Any other game whose flicker check crashed this way was hiding a flicker.
- The flicker behind it: Kingston's four dirt patches lay 6 mm over the Parade ground. They are lifted to 2.2 cm.
- The journal check wanted Tacky listed as real (`real: ["Tacky"]`). His page already says his words are imagined.

## Windrush: Two Places Called Home

**Visual review (14 December 2026).** All eight chapters were played through `tools/review/story-shots.mjs` with the flicker probe on every frame (451 frames, then chapters 7 and 8 again after the fix below: 45 frames, no errors). Each fix was looked at again in film frames (`?shot=film&key=<film>&at=<s>`).

- **The departure: "Pearl waves from the quay."** The words came at 9 s over a wide shot, her waves at 10 and 21 s, and the camera held on her only from 15 s, so she never waved on screen. The words now come with her shot, the camera holds on her from 15 to 19 s, and she waves twice in it.
- **The arrival: "Passengers come ashore from Empire Windrush."** The words came at 10 s, while the ship was still out on the river, and the gangway stayed empty once she berthed. The five people of the queue at the welfare table now come down the gangway one after another under those words, then walk to their places, and stand there when play begins (`walks` in the film, `director.js`). The film is 4 s longer for it.
- **The envelope.** Carried to the post box, the letter and the postal order lay on top of the envelope, so the player walked down the road behind loose papers reading "Postal order". They are inside it now.
- **The ship's windows flickered** against the white deckhouse walls from the quay: the window bands were 2 cm off the wall. They are 5 cm off now (`ship.js`, both harbours and the deck).
- **"Read the letter with Iris" stalled the review tool** (not the game). The game offers the close-up by its own button; the shared review helper talked to Iris again, which only asked for the look again. `engine/story-next.js` now presses a waiting look button, for every game that offers one.
- **Shot view (dev).** `?shot=film` now runs each person's clips up to the moment, so a wave or a walk shows in a posed frame.

Talks were seen for every speaker in the story frames: eye level, hands above the box. The notice in the window, the letter look (the paper slides out and the postal order with it), the memory table and the end card were looked at.

Still open, seen by eye:
- Things carried are shown large at the bottom of the screen (the framed photo, the envelope), as in the other games built this way; they read as cards on the ground more than things in the hand.

- **Animation faults the check had been hiding.** Windrush's `anim` check crashed on a step that no longer exists (40: the porter talk is 41 since the arrival film took its place), so it never ran. Run again it found five faults, now fixed in the shared engine:
  - Iris walked on the spot at the front gate while the chapter card was up: a held follower now stands (`engine/follow.js`).
  - A small girl playing tag ran her Run clip at 1.86 times its speed, and her feet swung 47 degrees in a frame: a background run is capped at 1.6 times, with the runner slowed to match, and turns are capped at 7 rad/s (`engine/ambient.js`).
  - Samuel's kneeling repair pose brings his head near hip height, as it should. The check now allows that for kneeling work only; a lost head is still caught.

**Automated checks.** Place audit, layout, held items and the animation check 0 in every place (131 people sampled). `?test=all` (1,250 s; run it with `--secs 1800`): every check 0 except `budget`, which reports 34.9 MB downloaded against a 30 MB budget. It counts everything fetched by the time it runs, from a test server that does not compress files; it used to pass because the flicker check before it crashed early (see Tacky) and fewer places had loaded. Still open: measure what a player really downloads, compressed, and trim it (the three 1948 cars are 0.85 to 1.2 MB each).

## Nanny Town 1734: The Narrow Path

**Visual review (14 December 2026).** All six chapters were played through `tools/review/story-shots.mjs` with the flicker probe on every frame (427 frames, no errors, no flicker), then chapters 3 to 5 again with a longer time limit, so the fight and the dawn films were seen to the end (`--stall 900`; the first run stopped there on its time limit, not on a fault). This needed a review adapter: Nanny Town now has `?review=1` like the story-kit games (`games/nanny/src/main.js`), and is off the not-yet list in `tests/review-adapter.mjs`.

Seen and fixed:
- **"Far below, soldiers stand in the town." and "Our house is burning."** From the ridge at dawn the camera looked into the forest canopy: no soldiers, no fire, only a faint glow. The trees in the line of sight from the ridge to the clearing are gone (`sightLine` in `places.js`), and the three nearest burning houses now burn with flames and smoke from the shared fire (`engine/blaze.js`). In the film the town shows below, the houses burn and the soldiers stand among them.
- **A villager who looked like Nanny up close.** Village women's head-ties could be a red almost the same as Nanny's, and one stood at the front of the dawn shot. Nanny is only ever seen far off (rule 2 of the game), so the villagers' red is now an ochre.
- **"Smoke and thunder. Stay low!"** The guns in the bush and the soldiers' return fire left only faint puffs at this distance. Each shot now makes a black-powder cloud you can see from the rock.

Looked at and right: every talk (eye level, hands above the box), the narrow path, the horn game, the high rock (Nanny far off, never speaking), the yams, the forked sticks and trenches, the leaf cloak, the fight (the soldiers turn back, the hillside full of people when the bush falls away, nobody hurt or falling, the "This fight is fictional" card), the night of the guns and the walk with Phibba, the paper look (the cloth comes back, the real words) and the end cards. No warning card plays before the fight or the guns (`SHOW_CARD = false`).

Still open, seen by eye:
- At 640 by 360 the soldiers in the dawn film and the people on the hillside are small figures; they read at full screen size.
- **Faults the full test pass found** (`?test=all`), all there before this review:
  - Two carriers and a boy at play ran on the spot in the morning town: a person placed with a walk clip stood in it while waiting to set off. Fixed in `engine/ambient.js`, for every game: they wait in an idle.
  - A girl fleeing up the back trail slid her feet (1.95 m/s on a run paced for 1.35): on a bend the path's side offset made her step longer than the speed her clip was paced for. `engine/follow.js` now paces a path walker to the step it really takes.
  - Mama's and Quamin's faces at night on the estate measured 71 and 74 of the 75 the face check needs: their skin is a little lighter (`skin` in `cast.js`).

**Automated checks.** Place audit, layout and held items 0 in every place. `?test=all`: every check 0 but `budget` (6, listed in `docs/TODO.md`: the town's 428 draw calls against the phone budget of 220, and too many triangles in view in three places; known before, in the game's doc). Unit tests: 492 pass, 0 fail.

## Xaymaca, 1503

**Visual review (14 December 2026).** All seven chapters were played through `tools/review/story-shots.mjs` with the flicker probe on every frame (739 frames, no errors, no flicker; `--stall 900`), and every frame was looked at in sheets of twelve.

Seen and fixed:
- **"Pull our canoe up under the trees. Hide it well."** Grandmother said this in chapter 4, but the task that follows is to carry the cassava bread into the house: no canoe is pulled anywhere. Her line is now "Take the cassava bread into the house. Keep it safe.", recorded in her own voice (Faye), balanced to -19 LUFS, with its lip track and word times. The chapter's description in `docs/games/xaymaca.md` says the same, and the generated script (`docs/games/xaymaca/script.md`, from `tools/xaymaca/script.mjs`, which failed on a look with no spoken line and now does not) is up to date.
- **"They are tying straw roofs onto the decks."** From the rock, the near wreck showed one sailor standing still. Four men now work on its open deck, at the near rail where the hill can see them (two picking up, one kneeling, one standing), and two stay on the far wreck.
- **The red moon came too soon.** The moon was all red by 12 seconds, while the words still said "Look at the edge of the moon. The shadow is growing." It now rises with a bite out of it (Ferdinand: "in part obscured"), the shadow grows steadily across it, a bright edge is still there at 17 seconds, and it is all red as "Now it's red. Red as a coal." is said at 23 seconds. It slides away from 34 seconds, as before.
- **The round house look stayed on a wall** while the words named the centre pole and the door. Two camera cuts now show them (the shared `cuts` of `engine/lookshot.js`, passed through by the game): in at the door to the centre pole, then the door from outside, between the two small houses. That close look also showed a fault in the model: both wall rails ran straight across the doorway, because their gap was turned to the back of the house. The gap is at the door now.

Looked at and right: every talk (eye level, hands above the box), the cassava work and the buren, the arrival and the trade, the canoes leaving (Cousin pushes off with his paddle while seated, the owner's choice of 27 November), the calabash on its cord, the bell, the ten canoes, the cacique's council, the runner, the new ship from Hispaniola and the sailing home, Grandmother at the sea, and the park today with Miss Sharon, the sign and the round houses.

Still open, seen by eye:
- At 640 by 360 the sailors on the wrecks and on the rescue ship are small figures; they read at full screen size.
- "Its door faced west" is shown on the model's door; whether the park's real replica faces west is not checked (the park is a general picture, as the game's doc says).
- **One paddler's face sits on the bar of the faces check** (`xa_man_d` in the crossing: brightness 75 against 75, rounded). The sky light makes no difference to it (the shared night skin evens it out), and in the film the crew reads clearly by the moon. Left as it is rather than change every game's night skin for one body.

Seen and fixed in the checks: the faces check found 29 faces too dark at night and on the crossing; Xaymaca now lightens skin with the shared `lightSkin` (`engine/skin.js`) instead of its own `setScalar(1.55)`, and 1 is left (above). The camera check stood the camera in the sea behind the shore: the sea wall now has its height. The journal check named Diego Mendez as a real person without a source line: he is listed as real in `checktables.js`.

Automated checks (14 December 2026): `?test=all` gives ALL 2: the expected resume of the opening film at step 40 (it starts again at 41) and the one face above; journal, links, a11y, keys, chapters, map, flicker, budget, autoplay, camera, rule4, sound, continuity and errors are 0. `held`, `audit` and `layout` are 0. `npm test`: 492 pass, 0 fail.

## Tivoli

**Visual review (14 December 2026).** Tivoli now hands out the shared review hooks (`?review=1`), so `tools/review/story-shots.mjs` can play it. All eight chapters were played with the flicker probe on every frame (331 frames, then chapter 2 again with its title card and opening film, 80 frames; no errors), and every frame was looked at in sheets of twelve.

Seen and fixed:
- **The radio flickered** in Gran Ivy's flat: its dial and its grille were two flat cards at the same depth. They now sit side by side on the radio's face (`src/film.js`); the flicker probe finds 0 pairs.
- **Ivy's gran was hidden in the moving-day film.** The last shot is meant to show Ivy, her gran and the handcart, but her gran stood behind the cart's rails. She now stands beside its wheel, where her face shows.
- **The review hooks** open each chapter without waiting for its opening film, so the title card and the film are seen and checked like the rest of the chapter.

Looked at and right: every talk (eye level, hands above the box), Back-o-Wall and the bulldozer on the cleared ground, the new flats, the community centre, the sound system, the May 2010 street scene (the helicopter, soldiers and police in cover, nobody hit, seen from a safe place), the neighbours holding hands, the Commission's report, the Prime Minister's apology of December 2017 in his own words, the mural at sunrise, Kemesha, the waterfront film and the end card.

Still open, seen by eye:
- **A thin blue line along the kerb** in the street at some camera angles. It comes from the soft-shadow pass (`?noao` and `?nopost` both clear it); marking the kerb's road marks and drains to skip the pass did not clear it, so it needs a fix in `engine/look.js`, not in the game.
- **Rings on the flat's wall** round the lamp in the night film. They are probably the software renderer used for screenshots; to look at on a real screen.
- At the end of chapter 1 the lane opens onto an empty field. It reads as the edge of the yard and is left as it is.

Seen and fixed in the checks:
- **Chapters 6, 7 and 8 did not open** after the street scene (chapter 5): a walking chapter opened while the scene was still on left it running, so the game still counted itself in chapter 5. `startChapter` now ends the street scene first (the same path the Chapters list takes).
- **The camera stood in the stage wall** of the community centre for all of chapters 3 and 7 in the checks' play-through. The steps check before it drives the clock itself and left it stepped, so the frame loop skipped every frame and the camera never moved. The play-through now runs in real time from its start. A player never met this.

Automated checks (14 December 2026): `?test=all` gives ALL 0 for chapters, steps, autoplay and camera after the two fixes; the full run before them had every other check at 0 (journal, links, a11y, keys, map, faces, flicker, budget, rule4, sound, continuity, errors, heads). `held`, `audit` and `layout` are 0.

## Remaining review

Wax and Bass, Selassie, Independence, Sangster, Eventide, Garvey, Star Ariel, The Golden Table, Hurricane Melissa, Kendal, Hutchinson, Kemp's Hill, Morant Bay, Tacky, Windrush, Nanny Town and Xaymaca are reviewed above. Still to review: Tivoli, Rose Hall, Mr Brown, Port Royal, Helsinki 1952, Bog Walk, Pirates of Negril, Shark Papers and Air Jamaica (only sampled before), then the model-quality pass over the games reviewed earlier. These games have not yet received this complete review. Their existing build/smoke results must not be reported as full visual approval.

## Pirates of Negril, 1720 (full review, 15 December 2026)

Every line, card, look and film of the six chapters shot (412 frames, 0 errors), with the flicker check (0). Audit, held and layout 0 in every place.

Fixed:
- The hold close-up ("Casks, bales and sacks") showed the bales as plain cream boxes, two cutting into each other. Bales are now one shared model (`engine/bale.js`: sacking weave, bulging sides, rope bands), stowed two side by side with one on top, clear of the casks. The quay's cotton bales use it too.
- "A Navy ship lies at her moorings": the look showed only her mast tops for every line. It opens on her signal running up, then cuts to the whole ship. Pirates' looks now pass the shared cut angles (`cuts`) as other games do.
- The Rackham's Cay look: a sheer wall of mountain stood in the sky on the left. The Blue Mountains range now slopes down over a third of its length at each end (`ends` in `engine/ridges.js`).
- The night battle: "They call for quarter" was filmed from our own deck, behind a sail. The last two shots are now from the sea, the two sloops side by side.
- The spyglass look: Hosea's shoulder filled the close first shot of the glass. The shared look now clears people from a look's first shot too (`engine/lookshot.js`), in every game.
- The saw pit's dark mouth is marked as a hole in shadow (it was the quay's one plain-surface fault).
- The windlass on the deck by day creaks now and then (kit `creak`).

Seen and fine: the talks, the chapter titles, the Mary taken at Dry Harbour, the clothes kit look, the white pendant, the court and the record, the end screen with its pictures.

Fixed after the review (15 December 2026): the clothes kit is laid out from the shared `engine/laid-kit.js` (folded coats with sleeves, collar and buttons, folded breeches, a kerchief, a cutlass-like machete with a riveted grip, a pistol); the verdict film cuts from the Governor to the dock (its director now uses the shared `engine/shotpath.js`, so `cut: true` works); the Navy two-decker rides at her moorings with `sea.moor`; the deck has sail and block sounds, and the yard a slow saw (a stand-in). Still open: nobody works at the saw pit, so the saw is not placed there.

## Bog Walk 1904 (full review, 15 December 2026)

Every line, card, look and film of the six chapters shot (279 frames, 0 errors), with the flicker check. Audit, held and layout 0.

Fixed:
- Films (midnight, the tram rolling out, the ride, the special train) left the goal flag, the controls tip and "Leave Zeke's story" on screen. They now hide in every film, as in the other games.
- Look words (the notice board, the Tube looks) sat across the middle of the picture, over the board's pictures. In a close-up look they now sit at the foot of the picture, above the black bar (only in looks: in the Tube's dark scenes the foot would cover the torch hand, which the layout check caught).
- The two sorts (the Gleaner man's saw-it or heard-it, Miss Grant's know-it or guess) left the story and are Activities now (owner, 15 December 2026: "Move to Activities"). Four new lines, recorded in the Gleaner man's and Miss Grant's voices, carry their point in the talk. Checked: chapters 5 and 6 run with no quiz stop, and the Activities list shows both.
- Rudy's notebook flickered (its pages sat 2 mm inside the cover). The pages now sit 4 mm inside; the re-shoot of chapters 1 and 2 found 0 flickers.
- The sound sheet listed the resting mules as MISSING. They bray through the shared mule (`engine/beasts.js`); the sheet now says so (checked in the code, not listened to).

Seen and fine: the chapter titles (Bog Walk now on the shared `playChapterFade`), the Tube scrape and water scenes, the morning-after talks, the in-story quizzes (kept in the story by the owner's 5 December exception), the order puzzle and the information board, which carries the real Gleaner headline.

Still open: the Helsinki-style review run opens "The water" on its own after "Inside the Tube" has run into it, so the title shows twice in the review only; in play it shows once.

## Shark Papers (15 December 2026)

- 463 story shots, 0 errors, 0 flicker pairs. Place, held-item and layout checks 0 in the deck, quay and court.
- Fixed: the "Ring the bell" close-up showed the bell through its frame post and cut a sailor off at the edge of the shot. The camera now sits lower and closer, the bell is rounder (32 sides), and the shared close-up rule (`clearFrame` in `engine/lookshot.js`) now hides anyone standing beside the thing in a close shot under 2.5 m, in every game.
- Fixed: Fitton and Wylie are real people, now listed as real in the check table; their pages already say their words are imagined.
- Sounds: the court clock ticks (code-made, `clockTicker` in `engine/audio.js`), and the catch film has block and sail sounds (stand-ins).
- Still open: the plain-surface count, for the surfaces work.

## Air Jamaica (15 December 2026)

All 655 story moments of the six chapters were photographed and looked at (`story-shots.mjs air-jamaica 1 9 --flicker`), with chapters 1 and 6 shot again after the fixes.

Fixed:
- "Look along the line": the crew were hidden by the shared close-shot rule and the shot showed bags and scarves alone. Bodies marked `userData.subject` are never hidden, and the crew get the mark before the look's first frame (`engine/lookshot.js`, `games/air-jamaica/src/places.js`).
- "Look at the four levers": the levers stood still. The four throttles now go forward and back and the speed brake lifts, over the look's three lines (`Q.reveal.levers`, `act: 11`).
- The 1994 new-colours film: a cap filled the camera; the camera now stands clear of the crowd.
- Aunt Marcia's box close-up: the flowers were eight-sided balls; they are now five-petal flowers with a yellow centre.
- Flicker: the clipboard sheet on its board (drawn a hair forward), Mr Grant's belt on his shirt (every belt and buckle in every game is now drawn a hair forward, `engine/joinbody.js`), and the sea's swell under the grass by the runway (the sea lies 0.3 m down).

Checks: held and layout 0 in all eight places; the place audit reports only plain, untextured surfaces (66, the jets' skins and the taxiway), left for the surfaces work.

Plane motion (owner, 15 December 2026): every plane now moves through `engine/aircraft.js`: the wheels roll, the nose wheel steers into taxiway turns, she rotates about her main wheels before lift-off, flares and touches down on her main wheels, lowers her nose, and banks in turns. The taxi keys no longer stop her at each corner. Checked by eye in Air Jamaica's first flight and last landing and Selassie's DC-6 arrival.

Still open: a passenger's head passes close in front of the camera once in chapter 6 (frame 0491).


## Plain surfaces, game by game (from 15 December 2026)

- **Selassie:** 432 faults to 0. The far skyline blocks behind the bus ride and the road (`farBlock`) now show rows of windows from a new shared surface (`facade`), with a weathered cap; Kingston across the harbour reads as buildings. The bus's "rain gutters" were one dark sheet over the whole roof; they are two strips now. The runway is weathered concrete. The far town's rows are spaced so no two blocks cut into each other, and the two children playing chase are marked as a pair placed together.
- **Air Jamaica:** 56 to 0. The jets' wings, tails and engine pods carry faint panel seams and rivets (new shared `skin` surface and `skinRoot` in `engine/building-tex.js`); the runway is the shared asphalt and the taxiway pale concrete (`engine/ground.js`); the flight deck's lining, ceiling and floor are dressed by the shared `kitDress`, which the cabin now uses too.
