# Marcus Garvey: cuts applied (30 November 2026)

Source: `games/garvey/src/main.js` only. Only whole lines (or whole objects in a choice reply) were deleted. Nothing was reworded. No sourced quote, no unlock, no choice and no "is fictional" statement was touched. Seconds are the review's estimates.

## Deleted (29 lines)

Chapter 1:
- Printer: "Come here. The printers have news." (2.3)

Chapter 2:
- The neighbours' closing line in `neighbourLines()`: "Thank you. I will listen carefully." for the older man and the market seller, and "Thank you! I will stand near the front." for the young man. One object in code, heard three times. Each neighbour now ends on the player's "Please come in. Everyone is welcome." (8.5)
- Amy Ashwood (story line): "Its members will help each other." (2.3)
- Marcus Garvey's speech, story line: "It begins here, in Kingston." (1.9)

Chapter 3:
- The story line before his imagined speech in `theme()`: "He speaks about fair work and fair pay." or "...good schools for every child." or "...being proud of who you are." (3.1, one of three is heard per play). The `THEME` table is now unused; left in place as dead code.

Chapter 4:
- Story line: "It is called the Negro World." (2.3)
- Pressman: "The stone table is where we lock up each page." (3.8)
- Story line after the headline choice: "Now the front page is laid out on the stone table." (4.2)
- Sailor, after each ship choice: "I will take them to my ship tonight. Wish me luck!" (4.2)
- Second visit, You: "So the news still travelled." and Pressman: "It did. We print again tomorrow." (1.9 + 2.3, a pair)

Chapter 5:
- Story line: "He wants an honest look at the first ship." (3.5)
- You: "The ship is old. It needs many repairs." (3.1)
- Story line after the buy-or-wait choice: "But people have paid their money. They want to see a ship." (4.6). "So the old ship is bought, as really happened." stays.
- Story line: "People buy shares. The money will buy ships." (3.1)

Chapter 6:
- Story line: "They have come from many countries." (2.3)
- Steward: "Please say hello to our three visitors by the door." (3.8). The unlock is on his first line and stays.
- Steward: "Three people need help. I can only help one at a time." (4.6)
- Steward, after each help choice: "I will go to the others right after. Thank you." (3.8)
- Steward, second line in the Garvey talk: "People who care for others deserve care." or "A long journey deserves a fair welcome." or "Small jobs keep a big meeting going." (3.4)

Chapter 7:
- Story line: "She writes a page called Our Women and What They Think." (4.2)
- Story line: "Letters and stories arrive every day." (2.3)
- Story line: "The news cards on the desk need sorting." (3.1)
- Story lines after the fact-or-rumour choice: "A letter has come for you, from a friend." and "It is on the table by the door." (3.5 + 3.1)

Chapter 8:
- Guide: "Welcome to National Heroes Park in Kingston." (2.7)
- Student (first visit): "The guide knows the whole story." (2.3)
- Student: "You know a lot about Marcus Garvey now." (3.1)
- You: "That is a big question." (1.9)

## Total saved: about 95.2 seconds (1.6 minutes)

## Skipped and why

- "Back on the dock. New York, 1919" title card (main.js 1359, 3 s): the fix is a code change (use a plain fade), not a deletion.
- The chapter 1 customer talk (9 s): removing it means changing the goal and the talk targets, a steps change.
- The chapter 8 guide's list of dates, and all lines with an unlock, a choice or a sourced quote: kept, as the review advised.
- The "Well done" end card: shared engine pattern.

## For the owner

- Two reads you may want to check by ear: in chapter 5, on the return from the ship, Marcus Garvey now speaks first ("Money is short. And people are waiting for a ship.") because the player's line before it was cut. In chapter 6 the steward now opens his choice with "Who should I help first?" and no lead-in. Both are as the review proposed and both read fine to me.
- The review's note stands: the end card and the three older journal pages still say Marcus Garvey and the Amys have no words. Not changed here (it is a card and journal edit).

## Checks

- Build: `node tools/build.mjs garvey --dev` builds.
- `npm test`: 359 pass, 0 fail. The content lint shows 0 findings for garvey.
- Playthroughs (the dev build has one autoplayer per chapter): `?auto=1` (chapter 1, also opens every menu), `?auto=2`, `?auto=4`, `?auto=5`, `?auto=6`, `?auto=7`, `?auto=8` and `?auto=9` (chapters 2 to 8) all ended with `ALLDONE` and no `ERROR` line. `?auto=3` (old saves and replayed choices, not a chapter) was not run.
