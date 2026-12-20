# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

An interactive study companion for Silman's *How to Reassess Your Chess* (4th ed.): each part of the book becomes
lessons on a live board plus a chapter test. `README.md` is the reference for the chapter schema, step types,
engine feedback and how moves in the text are linked. Read it before you change content or add a step type.

## Commands

There is no build, no `package.json` and nothing to install. Node and Playwright (for the browser checks) are
already present. Serve the root statically:

```bash
python3 -m http.server 8765
```

Content checks (no browser, about 3 s). Exit code 1 on any error:

```bash
node tools/validate.js                      # every catalog part with a src
node tools/validate.js chapters/part2.js    # one chapter
node tools/validate.js --moves chapters/part2.js   # also list every linked move/square/route in the text
node tools/validate.js --engine chapters/part2.js  # also Stockfish, depth 16 (about 80 s for Part One); warnings only
```

Browser checks (each needs the server above running):

```bash
node tools/walkthrough.js http://localhost:8765/ part2 [shots-dir]   # solves every step of a part through the UI
node tools/hover-check.js http://localhost:8765/ [shots-dir]         # moves/squares/routes in text, hover and tap
node tools/engine-check.js http://localhost:8765/ [shots-dir]        # Stockfish feedback, uses Part One positions
```

There is no unit-test framework. Checking "one thing" means running `validate.js` on one chapter file or the
walkthrough on one part.

## Architecture

- **Classic scripts, one global.** Every file is an IIFE that hangs off `window.Reassess` (`R`). There are no ES
  modules and no bundler, so the same files load in the browser and under Node. `index.html` loads them in
  dependency order: vendor, then `core.js`, components, step types, `engine.js`, `catalog.js` and `shell.js`.
  `tools/load.js` repeats that list for Node (without DOM-only files such as `board.js`, `engine.js` and
  `shell.js`). **When you add a lib file, add it to both lists.** A new step type also needs rules in
  `tools/validate.js`.
- **Content is data; behavior is in registries.** `chapters/partN.js` calls `Reassess.registerChapter` with
  modules → steps and contains no logic. `lib/core.js` holds three registries: chapters, step types
  (`defineStep`) and overlays (`defineOverlay`). `R.Engine` (`lib/engine.js`) draws the shared lesson frame and
  hands the current step to `R.stepTypes[step.t]` through the hook interface documented at the top of `engine.js`.
- **Chapters load on demand.** `chapters/catalog.js` lists all nine parts. A part is playable only once it has
  `src`, and `R.loadChapter` injects that script the first time the part is chosen. Routes are hashes:
  `#part2` or `#part2-<moduleId>`.
- **Progress keys are positional.** `lib/store.js` saves to localStorage under `reassess-<chapterId>-v1`, with
  keys `moduleId:stepIndex`. If you reorder or insert steps in a published module, learners' saved progress
  shifts. Renaming a module id drops its progress.
- **Moves in the text are linked at runtime.** Chapter text has no markup. `lib/movetext.js` finds moves, squares
  and routes in the prose and places each one in the step's known positions (`fen`, `pre`, the main line,
  refutations, line tabs) so hovering shows it on the board. This depends on how the text is written (see the
  README's "Moves and squares in the text"). In particular, a FEN's fullmove number must match the book's move
  numbers. After any text edit, read the "not linked" notes that `validate.js` prints.
- **Stockfish only fills gaps.** `lib/analysis.js` runs the vendored Stockfish 19 lite WASM in one Web Worker,
  started on first use. It answers only moves the chapter doesn't cover, and the app must still work if it fails
  to load. `tools/stockfish.js` drives the same build under Node for `validate.js --engine`.
- **Host constraints.** The page also runs inside Claude's artifact viewer. `shell.js` hooks
  `window.claude?.hot` to keep the current position across reloads. The viewer blocks `confirm()`, so dialogs are
  in-page (see `#confirm`).
- **Deploy.** `.github/workflows/pages.yml` publishes `index.html`, `lib/` and `chapters/` to `gh-pages`: `main`
  goes to the site root and each open PR to `pr-preview/pr-<n>/`. `tools/` and `docs/` are not deployed.

## Content rules

- **The book is the source of truth**, not Stockfish. Positions, moves, accepted answers, `alt`s, `wrong` moves,
  marks, arrows and explanations all come from the book. The app teaches how a human should think in a position.
  - When `--engine` disagrees with the book, check what the book says and keep the book's version.
  - Use the engine to catch typos in FENs and moves, never to add or override reasoning.
  - Don't add alternatives, refutations, annotation marks (`!`, `?`) or line comments the book doesn't print.
    If something isn't in the book, flag it to the user.
  - Engine-based teaching content (eval comparisons, engine-only lines) needs the user's go-ahead.
- Every position is compared square by square with the book's diagram, or replayed from the game score when the
  book gives one.
- Explanations are paraphrased study notes with only short quotes. The book's RULE and PHILOSOPHY boxes become
  `<p class="rule"><b>Rule</b>…</p>` callouts.
- A step's arrows and marks must not give away the answer to the question that follows it.
- Larger work (a new chapter, a new feature) starts with a plan in `docs/` that is committed first ("Plan …"),
  then built. The plan's status is updated to "built", with notes on where the build differs. In
  `docs/part2-knights-plan.md`, "PDF page = book page + 14" refers to the uploaded 4th-edition PDF. The book itself
  is not in the repository.
- Before you finish content work, `validate.js` (with `--engine` for new or changed move steps) and the
  walkthrough for that part should pass.
