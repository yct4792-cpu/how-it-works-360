# How It Works 360 • Adventure Islands (4.0)
Studio 3.0 plus an explorable layer. Open index.html (self-contained, no network), or serve the folder and open http://localhost:8000/.

### What is new
- Sea map of 13 islands. Pip, an original young engineer, sails between them. Islands open after two stars on the one before (Settings can open all).
- Walkable 3D islands: stick, keys or tap to walk, 3 golden cogs and 5 field-note signs on each.
- Workshop for 13 real mechanisms: build by dragging or tapping, take apart with a pull-apart view and guided camera tour, 2 fault cases, design challenges with computed readings. Coaster Cove adds a hill energy lab; Twinkle Fair adds a rider balancing puzzle.
- Journal: field notes, part explanations, engineer words, 39 quiz questions, real-world links, home experiments, ranks and outfits.
- Bright look by default (Night optional), English / 简体中文 / both, installable to a phone home screen, works offline once visited.
- Addresses: ?play opens the original missions, ?lab the 10 engineering labs, ?2d forces SVG.

The 195 missions, 13 stories, practice, stickers, 100 lab challenges and backup file from Studio 3.0 are kept; the backup now carries adventure progress too.

### Build and test
In source: npm ci, python3 build.py. Unit tests: node --test test/*.test.mjs. Browser checks: node test/e2e/<name>.mjs (needs Playwright and Chromium; see test/e2e/browser.mjs).
New code is in source/adventure (mech.js is the physics, content-*.js the bilingual text).

---
# How It Works 360 • Studio 3.0
Open index.html in a modern browser. It is self-contained and needs no network. Phone file previews can disable JavaScript. If needed serve this folder with python3 -m http.server 8000 and open http://localhost:8000/ in a browser. If using GitHub Pages, serve the folder containing index.html with relative paths. No site has been deployed. The app makes no external requests. Open gallery.html for actual browser captures. Claude Duet should read START_HERE.md.

### Play
New saves start at Dino Factory. Drag in the scene to orbit, use + for close-up and Reset to return. Tap the world name or Worlds to see the 13 picture choices. Choose Build, Predict or Repair, then a level. Optional assembly buttons reveal the parts in order. Use a number then the gold action button. Select Ride view in Coaster Cove. The bag holds stickers. Daily combines five existing activities each day. Continue takes you to an unfinished mission. Each world has a short Story and a Practice generator. View the engineering workshops with See inside or 10 workshops. Use Worlds > Save a copy to back up a local save before changing browsers. Restore progress merges completed counts with the current profile. No automatic cloud sync. Local file origins may have separate storage.

### Layout
- index.html is the playable build. All live geometry, game state and transitions run in JavaScript. Three.js and generated WebP data are embedded.
- source/src.js holds the models, character, controls, stories, quiz logic and renderer. source/shell provides HTML/CSS. The data and descriptions files contain workshop records. source/art contains the four runtime plates and 13 world thumbnails.
- art holds original AI-generated backdrop images. Gameplay screenshots are in screens. Thumbnails depict the same in-game models. Backgrounds are fixed illustrations. The dinosaur and other toys are built from code and do not use GLB files.
- ASSET_MANIFEST.json records hashes and provenance. THREE_LICENSE.txt covers the bundled Three.js library.
- For an editable build use Node.js 22 or 24 and Python 3.10+. In source run npm ci then python3 build.py. Dependencies are pinned by package-lock.json. The build generates images.js, data.json and bundle.js before writing ../index.html. The prebuilt copy works without installing dependencies.
- Test scripts require Python Playwright and a Chromium installation. Set CHROME to the executable if needed. Run from source. smoke.py exercises the dinosaur, world map and workshop. alltest.py runs the UI with accelerated time. Use python3 alltest.py '?2d' for SVG. verify.py exercises the 100 workshop items. tour.py captures the first exercise in each world. bonus.py tests practice and backup import. GPU speed affects timeouts.
- To force SVG append ?2d to the page URL. Append ?lab or ?2dlab for direct workshop access. The SVG fallback uses simplified geometry and no WebGL shadows. Gameplay is based on ideal calculations and guided motion. In particular, ride timing is illustrative and the airport and space activities are arithmetic exercises.
