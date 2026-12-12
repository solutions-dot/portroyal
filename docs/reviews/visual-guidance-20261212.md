# Sequential visual and guidance review, 12 December 2026

Review scope: dialogue and captions agree with visible people, objects and actions; conversation camera height and distance; Look framing; goal wording, gold target and direction arrow; progression after the required interaction. Games are reviewed sequentially to keep browser work bounded. Builds and unit tests alone do not count as visual coverage.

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

## Mr Brown

Sampled 17 conversation openings, six Look actions and six films. Verified automatic radio activation. The Parade crowd used 15 Run and 11 RunSprint animations. Checked that runners resumed their assigned gait after stumbling. Winnie stayed ahead during the staged chase.

## Nanny Town sprint follow-up

Mama and Quamin switched to RunSprint on the trail. After that check, sprint playback was capped at 1.8 times normal speed to reduce excessive arm movement. The final appearance needs a live check.

## Port Royal

Checked objective destinations and sampled dialogue, Look views and earthquake shots. Verified the tavern door and desk letter targets and retook the letter, tent and harbour shots. Some staged conversation views showed walls, including Symon and the surgeon. Recheck those from actual walking approaches. These samples do not cover every line, portrait mode or audio.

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

## Remaining review

The remaining games have not yet received this complete review. Their existing build/smoke results must not be reported as full visual approval.
