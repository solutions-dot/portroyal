# Look interaction and camera clearance review

The shared Look controller is connected in all 26 released games. Windrush queues letter observations before dialogue. Tivoli queues neighbourhood and mural observations after dialogue, with the next speaker and chapter completion held until the observation finishes. Both use the shared Journal preference and manual fallback.

Blocked automatic observations remain eligible. The engine checks again after 300 ms and records the objective only when its action button activates. Walking away, turning, opening a panel and changing story context reset or cancel the pending interaction.

The camera checks nine rays across a 44 cm wide, 36 cm high footprint, and animated skeleton bounds expanded by 22 cm. It refreshes the clearance during the backward move every 100 ms. A replaced scenery mesh is included immediately. Camera-attached bodies and noAudit objects are excluded. These checks protect nearby camera movement, rather than proving that a distant subject or every edge of the image remains visible.

## Verified

- Full regression suite, 424 tests passed with no new content lint findings.
- All 26 development bundles built.
- Browser fixture verified a blocked Look retries after removing the obstruction, queued manual activation works, and the preference survives reload.
- Windrush displayed its queued Read the letter button without a page error.
- Tivoli chapter 6 displayed the shared queued Look button in its rendered scene without a page error.
- Source coverage test checks every released game imports and calls the shared Look controller.
- Geometry tests cover an obstacle beside the centre ray, a moving skeleton, and a scene object replaced without changing the mesh count.

## Visual coverage limits

The broader software WebGL capture run encountered navigation and screenshot timeouts. These are incomplete checks. The full set of conversations, object observations and authored films across all 26 games has not been visually approved. Passing builds, source coverage and geometry tests do not substitute for that review. The earlier Hutchinson camera adjustment also remains subject to a visual recheck.
