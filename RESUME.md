# Resume notes — Adventure Islands 4.0
Base: Studio V3.0 (commit 4ce309b). Work is in source/adventure plus small hooks in source/src.js and source/shell.

State (30 Dec 2026): built and tested in headless Chromium; see QA_REPORT.md. Nothing is published.
Build: cd source && npm ci && python3 build.py     Unit tests: node --test test/*.test.mjs
Browser checks: node test/e2e/{tour,bench 0,1,..,explore,extra,missions,dino,flat,islands,perf}.mjs
(set CHROME and PLAYWRIGHT if not installed the usual way).

Outstanding
1. Try on a real Android phone and iPhone: speed, touch feel, sound, install and offline (needs https).
2. Mission scenes still use Studio 3.0 art; the next visual step is to give them the island environments.
3. More trees and props at the sides of islands in portrait view.
4. Teacher/engineer review of the English and Chinese text.

Next action: get the owner's feedback from the preview, then do item 1 or 2.
