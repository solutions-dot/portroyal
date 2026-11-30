# Kendal 1957: cuts applied (30 November 2026)

Source: `games/kendal/src/content.js` and one line in `games/kendal/src/main.js`. Only whole lines were deleted. Nothing was reworded. Nothing in `engine/` or any other game was touched. Seconds are the review's estimates (2.6 words per second).

## Deleted (39 talk lines in content.js, seconds in brackets)

Chapter 1 (the road):
- Mass Dudley: "Everyone is slow on this road. That is how it is." (4.2)
- The traveller: "Good day. I walk to Spanish Town on business." (3.5)
- The traveller: "My horse is lame today. This road is hard on everyone." (4.2)
- Mass Dudley (after the mule): "Come. Men are working down the road. Something new." (3.5)
- Mass Dudley: "Walk to the end of the road. Ask the men with poles." (4.6)
- The surveyor: "A steam engine will pull carriages along them." (3.1)
- The surveyor: "An engine cannot climb a muddy hill." (2.7)
- The surveyor: "Come back for the first train. You will not forget it." (4.2)

Chapter 2 (the first train):
- Mass Dudley: "Look at that crowd. Half of Kingston is here." (3.5)
- The boy: "They say she is faster than a horse!" (3.1)
- The clerk: "Tickets here! Stand behind the line, please." (2.7)
- The clerk: "Please keep back from the engine. She is hot and loud." (4.2)

Chapter 3 (the hill station):
- Mr. Gordon: "Welcome to the hill station, child." (2.3)
- Miss Ruby: "Then a ship takes them across the sea." (3.1)
- You: "How did bananas travel before the railway?" and Miss Ruby: "By mule, over rough tracks. It took much longer." (2.7 + 3.5, a question and its answer together)
- Mr. Abel: "Going up is slow work for the engine." (3.1)
- You: "Who checks the brakes?" and Mr. Abel: "Everyone. Every time. Without fail." (1.5 + 1.9, a pair)
- Ezra: "I will be on the railway all my life. You will see." (4.6)
- Mr. Abel (abel2): "Before a train goes down the hill, we test its brakes." (4.2)
- Mr. Abel (abel3): "Now the train can go on to Montego Bay. Safe and sound." (4.6)

Chapter 4 (the excursion):
- Gran: "Good morning, my dear. Did you eat your breakfast?" (3.5)
- Gran: "Stay close to me, and we will have a lovely day." (4.2)
- Lloyd: "I will look out of every window!" (2.7)
- Mass Ezra: "Morning, young ones. I know this line like my own hand." (4.2)
- Mass Ezra: "Now it is diesel. But the hills are the same old hills." (4.6)
- Gran (at the beach): "The train will be full, and everyone tired and happy." (3.8)

Chapter 5 (the night train):
- Gran: "Here we are. The last coach again. Sit by the window." (4.2)
- The mother: "It was a lovely day. The sea was so blue." (3.8)

Chapter 6 (the long night):
- Gran: "Hear those voices? People need help. Stay close to me." (3.8)
- Mr. Clive: "Everyone from Kendal is coming. More every minute." (3.1)
- Mr. Clive: "Fill the bucket and take it to her." (3.1)
- Nurse Gray: "Trucks will carry people to the hospitals. Mandeville, and Spaldings." (3.8)
- Nurse Gray: "Stay with the grown-ups. Keep your lamp high." (3.1)
- Sister Louise: "Good work, child. A lamp and a kind heart help most." (4.2)
- Mr. Clive (clive2): "You and your Gran are safe. Thank God for that." (3.8)

Chapter 7 (Kendal today):
- Miss Joy: "Read the storyboard and the monument. Take your time." (3.5)
- Andre: "Every September first, people gather here to remember." (3.1)

Subtotal talk lines: 137.5 s.

## Deleted (1 look line in main.js)

- Engine close-up (`LOOK.look` id `engine`), second line: "Built in Manchester, England, in 1844." (2.3). The first line, "The driver opens the steam. She hisses and puffs.", stays. The boy and the Projector journal page already say it.

## Total saved: about 139.8 seconds (2.3 minutes)

## Skipped and why

- **Mr. Clive, "Thank you, child. Kendal will not forget this night." (3.5 s).** The review proposed cutting it. I kept it because the same pass also cuts Sister Louise's "Good work, child" and Mr. Clive's "You and your Gran are safe". Cutting all three leaves the child never thanked after finding Dawn's mother. Owner choice.
- **All film captions** (rows at main.js 756, 766 twice, 778, 791, 793, 797, 803, 805, 827, 857, 870): each step is timed by a wait, so the caption is only worth cutting if the wait is cut too. That is a timing change, which was ruled out. No time is saved by deleting a caption and keeping the wait.
- **Brake looks 2 and 3** (main.js 688): needs an empty `lines` list, which is a logic change and breaks the rule that every look has words. Not a whole-line deletion.
- **Card rows** (storyboard 707, monument 712, morning after 877: "Hundreds of people...", the Day of Mourning line, "Four new pages..."): card text edits, each needs a new voice clip. Skipped as asked. These three card rows are worth about 21 s together.
- Andre's repeat, the shorter train arrival and the shared "Well done" end card: logic, timing or engine changes, not done.

## Andre played twice: confirmed by the code

`steps.js` step 70 needs `talk: ['joy', 'andre']` and step 73 needs `talk: ['andre']`. In `engine/story.js`, `S.talk(id)` returns `{ kind: 'story' }` for anyone still open in the current step, and `main.js` line 475 then plays `TALK[id]` in full. There is no second-visit version of `TALK.andre`. So the whole Andre conversation (now 3 lines, one of them the three-way question) plays at step 70 and again at step 73. Not changed. Fix options: drop `andre` from step 70, or give step 73 a one-line talk. Saves about 18 s.

## Checks

- Build: `node tools/build.mjs kendal --dev` builds.
- `npm test`: 359 pass, 0 fail. The content lint shows 0 findings for kendal.
- Playthrough: `?auto=1` without `&one` plays all seven chapters and ends with `chapter 7 DONE at stage 74` and `ALLDONE`. No error lines in the log. That run was made before I put back Mr. Clive's "Thank you, child" line. After rebuilding, `?auto=6&one` (chapter 6, where that line is) was run again and ended with `chapter 6 DONE at stage 70` and `ALLDONE`.

## Round 2 (30 November 2026)

The owner said to apply what round 1 skipped, and that new clips will be recorded where needed. Files changed: `games/kendal/src/main.js`, `games/kendal/src/steps.js`, `games/kendal/src/content.js`. Nothing in `engine/` or any other game was touched. Seconds are estimates (film seconds are the real wait that was removed).

### 1. Film captions and their waits (main.js)

Each time the caption was deleted from the `say()` and from that film's "What happened" list (the `storyScene` list), the sound and the `RIDE.target` of the step were kept, and the wait was cut so no caption stays dead on screen. I read the code first: `run()` (main.js 420) only waits `ms` then runs the step; nothing else reads those times (the `unlock('first-train')`, `setStage(24)` and the greenvale unlock are in steps I did not move, and they still fire in the same order). Every caption that stays is still shown for its full `say()` time before the next one starts.

- **Chapter 2, ride out, "Slowly at first, past the houses." (about 3.4 s saved).**
  - Old: `[3600, () => { RIDE.target = 8; say('Slowly at first, past the houses.', 3200); }], [4200, () => { RIDE.target = 10; say('Out across wet, ...`
  - New: `[3600, () => { RIDE.target = 8; }], [400, () => { RIDE.target = 10; say('Out across wet, ...`
  - The caption is also gone from the list `['The Governor takes his seat...', 'The train jerks forward...', 'Out across wet...', 'At the new bridge...']`.
- **Chapter 2, ride back, "Cheers all along the line." (about 4.2 s saved).**
  - Old: `[4200, () => { RIDE.target = 12; say('Cheers all along the line.', 3000); SFX.fanfare(); }], [5000, () => { RIDE.target = 0; say('Spanish Town, ...`
  - New: `[3400, () => { RIDE.target = 12; SFX.fanfare(); }], [1600, () => { RIDE.target = 0; say('Spanish Town, ...`
  - "Off again!" (3.2 s) is still on screen for its whole time before the fanfare. The fanfare is kept.
- **Chapter 2, ride back, "Faster than any mule. Faster than any horse." (about 3.8 s saved).**
  - Old: `[4800, () => { RIDE.target = 20; say('Faster than any mule. Faster than any horse.', 3800); }], [4500, () => { RIDE.target = 0; say('Back in Kingston ...`
  - New: `[4000, () => { RIDE.target = 20; }], [1500, () => { RIDE.target = 0; say('Back in Kingston ...`
  - Both captions removed from the skip list too.
- **Chapter 4, coach ride, "Off we go! The platform slides away." (about 2.8 s saved).**
  - Old: `[3600, () => { RIDE.target = 8; say('Off we go! The platform slides away.', 3400); }], [3800, () => { RIDE.target = 15; say('Spanish Town, Old Harbour, ...`
  - New: `[3600, () => { RIDE.target = 8; }], [800, () => { RIDE.target = 15; say('Spanish Town, Old Harbour, ...`
  - Removed from the skip list too.
- **Chapter 3, the train arrives (ON[32], 8 s saved).**
  - Old: `const ok = await tween(18, (k, dk) => {...`
  - New: `const ok = await tween(10, (k, dk) => {...`
  - Three captions are all kept ("Listen! A train...", "The engine works hard on the steep slope.", "The fireman waves..."). The "engine works hard" caption is tied to k > 0.3, so it now shows 3 s into the tween, after "Listen!" has ended. The hiss at k > 0.8 and the whistle are unchanged. Nothing else reads the 18.
- **Brake looks 2 and 3 (`lookBrake`, main.js 688; about 4.6 s of speech saved, a little less on screen).**
  - Old: `lines: [['The tender brake is tight. Good.', 'The carriage brake handle holds. Good.', 'The wagon brake block is firm. Good.'][i]],`
  - New: `lines: i === 0 ? ['The tender brake is tight. Good.'] : [],`
  - I read `engine/lookshot.js`: an empty `lines` list is handled (the look runs its sound and its action, then ends; the skip card is only opened when there are lines). I also played the real looks `b1` and `b2` (`?look=b1&at=2,33&k=5`, the dev view that does not skip the look): each ran its whole move, showed no caption, ended on its own and gave no error. These looks have no card, so no look lost its card.

### 2. Andre's conversation played twice (steps.js, content.js)

- `steps.js` step 70. Old: `70: { goal: 'Meet Miss Joy and Andre at the memorial.', needs: { talk: ['joy', 'andre'] }, next: 71 },` New: `70: { goal: 'Meet Miss Joy at the memorial.', needs: { talk: ['joy'] }, next: 71 },` (goal text is on screen only, not read aloud).
- Step 73 is unchanged (`Talk to Andre, who has a question.`), so Andre's whole talk now plays once, at the end, after the flower, and the question comes after the player has looked at the storyboard and the monument.
- Side effect handled: before step 73 Andre is only a flavour person, and his only flavour line was "I will tell my friends.", which would be odd as his first words. `content.js` `LATER.andre` is now `(S) => (S && S.stage < 73 ? ['I came with my class. Our teacher said, remember.'] : ['I will tell my friends.'])`. Both lines already exist and have recordings; no new clip. (If the player taps him early, the first line of his later talk is then heard twice. That is a tap they chose.)
- Saved: about 18 s.
- Proof: a dev run of chapter 7 (`?auto=7&one`) with a recorder on the dialogue line showed Andre's lines exactly once: "I came with my class...", "Why do we still talk about a train crash from long ago?", "Yes. Good brakes, and no crowding...." (the choice reply), "I will tell my friends. Will you tell yours?". The chapter ended `chapter 7 DONE at stage 74`.

### 3. Card edits (main.js). Exact final text of every changed card (title, then each paragraph); each needs one new recording.

- **The morning after** (`finishCh6`; about 14.2 s saved: "Hundreds of people from Kendal and nearby helped through the night." 4.2, "Friday 8 September was a National Day of Mourning. The railway later replaced all its wooden coaches with metal ones." 7.7, "Four new pages are in your journal." 2.3). Final text:
  - Title: The morning after
  - Paragraph 1: By morning, close to 200 people had died, and about 700 were hurt.
  - (The button "Next chapter" is unchanged. The facts that were cut are word for word on the journal pages Helpers and After the crash, which `finishCh6` unlocks in the same call, and the Journal button glows with the count.)
- **The monument** (`lookMonument`; about 7.3 s saved: "The real monument has the names of 177 people. It also thanks the helpers and remembers the survivors."). Final text:
  - Title: The monument
  - Paragraph 1: We do not know its real words, so these are our own.
  - (This is the required statement and it is kept as written. The cut sentence is on the Remembering Kendal journal page.)
- Together about 21.5 s, as the review estimated.

### Skipped, and why

- **The storyboard card "Close to 200 people died."** The card has only that one paragraph, so cutting it would leave a look with no card, and the rule is to keep every look with its card. Left as it is (2 s).
- **The shared "Well done" chapter end card:** engine, not touched.
- **Other captions in the review's film rows** that the owner did not list this round (for example "The engine works hard on the steep slope.", "Down toward the sea...", "The sun is going down over the sea.", "Montego Bay railway station. Evening...", "The train climbs into the hills...", "Greenvale. The highest station...", "You hold the lamp high.", "In the morning light, you see all of it."): left, as asked. Each is a caption with its own wait, so each needs the same kind of read of the code first.
- The review's note that the voice list `voice-lines.json` and `voice-cast.json` hold the clips for the removed captions: not touched (index and voice files are not mine); the unused clips can be dropped.

### Checks

- `node tools/build.mjs kendal --dev` builds.
- `npm test`: 358 pass, 1 fail of 359. The one failure is `nanny: every character line has a recording`, which comes from another game's edits in the shared working tree (Nanny's content), not from Kendal or Port Royal. The content lint shows 0 new findings and kendal is clean.
- Full playthrough `?auto=1` (chapters 1 to 7, no `&one`): `chapter 1 DONE at stage 14`, `chapter 2 DONE at stage 25`, `chapter 3 DONE at stage 35`, `chapter 4 DONE at stage 45`, `chapter 5 DONE at stage 60`, `chapter 6 DONE at stage 70`, `chapter 7 DONE at stage 74`, `ALLDONE`, no errors. Journal pages: 14 at chapter 5, 19 after "The morning after" (the four chapter 6 pages cause, helpers, toll and mourning unlock, as before), 22 at the end.
- The autoplayer skips film timing (`QUICK`), so the film seconds above are from reading the code, not from a timed run. I did not take screenshots of the rides.
