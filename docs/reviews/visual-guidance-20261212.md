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

## Remaining review

Tivoli remains partially reviewed. The remaining games have not yet received this complete review. Their existing build/smoke results must not be reported as full visual approval.
