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
