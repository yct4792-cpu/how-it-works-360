# Adventure Islands 4.0 • 30 December 2026
Chromium 131 on Linux with software WebGL (SwiftShader), Playwright, mostly at 390 x 844 touch.

Passed
- 22 unit tests: gear meshing, assembly order, faults, design levels, crank/screw/pulley/coaster arithmetic, progress and backup rules, bilingual content completeness.
- All 13 workshops played through the buttons: build every part, take every part off, both fault cases (with a wrong part and a wrong repair first), every design level; rider puzzle levels 1-5.
- All 13 islands: every cog, sign and doorway reachable from the start by the game's own collision rule; cogs and notes collect. (The test places Pip beside each one.)
- Drag and snap, drop refused away from the slot, guided tour, tapping a 3D part, hill lab, night look, sound setting, quiz save, joystick, arrow keys, tap to walk.
- No sideways scroll and no covered tab button at 320, 390, 768 and 1280 wide in all three language modes.
- Original content: 195 missions and 13 stories (animation shortened in a temporary copy), 26 practice drills, backup and restore, refusal of a bad backup, 100 lab challenges in WebGL and SVG.
- Dino Factory in English and Chinese, WebGL and SVG: wrong answer refused, right answer wins, badge kept after reload.
- No WebGL (?2d): list map, island page, SVG workshop build, mission view.

Not done or not verified
- No real phone, tablet, iOS/Safari or Android Chrome test. Frame rate on real hardware is unknown; the software renderer is far too slow to stand in for it. An island draws roughly 0.4-0.5 million triangles; Settings has a lighter graphics mode.
- Install-to-home-screen and offline service worker need an https address and were not exercised.
- Sound was not listened to.
- The older Python test scripts were updated to open ?play but not run; their Node ports above were.
- Text and mechanics have had no independent teacher or engineer review. Machines are simplified classroom models; leg motion, tail and eyes are partly decorative.
- The mission scenes themselves are unchanged from Studio 3.0 apart from the bright theme.

---
# Studio 3.0 • 30 December 2026
Chromium 131 on Linux, software WebGL (SwiftShader), Playwright. Captured the 13 rendered scenes before adding selection thumbnails and the final mobile camera adjustment. The packaged WebGL build loaded at a 390 × 844 emulated touch viewport, completed a normal-speed Dino Factory mission, opened the pictured passport, displayed the ride view, switched to Gear Train, returned to play and retained the earned badge after reload. No uncaught errors during this smoke test. The separate forced SVG suite completed 195 correct-answer UI paths and 13 story answers using shortened animation durations in a temporary copy. The release source rebuilt byte-for-byte against the shipped HTML using installed dependencies. No live hosting or delivery into a separate Claude session has occurred.

No exhaustive WebGL regression, real-device iOS/Safari tests, audited frame rate, fresh npm network install, or independent scientific review in this release. Earlier 2.0 workshop checks do not certify the new renderer. The 100 workshop exercises and 195 island missions are related variants, not hundreds of unique machine models. Simplified contact, assembly, shadows, motion and projection can show overlaps. The four skies are static artwork and do not provide background parallax. Material detail and shadows vary with WebGL availability. Story and new-game coverage prioritise English and Simplified Chinese.
