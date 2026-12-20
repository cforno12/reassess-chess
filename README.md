# Reassess: chess imbalances

An interactive study companion for Jeremy Silman's *How to Reassess Your Chess* (4th ed.).
Each part of the book becomes a set of short lessons on a live board, followed by a chapter test.
Part One ("The Concept of Imbalances") is built, and so are the Knights and Bishops chapters of Part Two ("Minor Pieces").
The rest of Part Two and Parts Three to Nine are listed in the picker as "coming soon".

No build step. Open `index.html` through any static server:

```bash
python3 -m http.server 8765
```

GitHub Pages serves the app too (`.github/workflows/pages.yml`): `main` at the site root, and every open
pull request at `pr-preview/pr-<number>/`, with the link posted on the PR. Pages must be set once to
deploy from the `gh-pages` branch (Settings → Pages).

## Layout

```
index.html            thin shell: header, lesson strip, board, panel; loads the scripts in order
lib/
  core.js             Reassess namespace, utilities, and the three registries
  store.js            per-chapter progress in localStorage (done / first try / test answers)
  movetext.js         finds the moves, squares and routes a lesson's text mentions, and where each move is played
  board.js            Board component: rendering, drag + tap input, arrows, marks, overlays, previews
  analysis.js         Stockfish wrapper (one Web Worker, started on first use) and helpers that put a line into words
  board.css           board styles only
  overlays.js         board overlays (e.g. "territory" for the Space lesson)
  engine.js           lesson engine: navigation, panel, feedback, test mode, "Try moves" sandbox
  steps/*.js          one file per exercise type (read, choice, square, move, line, sort, results)
  shell.js            app wiring: part picker, URL hash routes, reset dialog, boot
  app.css             page layout and theme (light + dark)
  chess.js, pieces.js third-party: chess.js 0.10.3 (BSD-2) and cburnett piece SVGs (GPLv2+)
  stockfish/          third-party: Stockfish 19 lite, single-threaded WASM build (GPLv3), see its README
chapters/
  catalog.js          every part of the book; a part is playable once it has `src`
  part1.js            Part One content (data only)
  part2.js            Part Two content: the Knights and Bishops chapters and their tests so far
tools/
  load.js             loads the libraries under Node
  validate.js         checks a chapter file: structure, FENs, every move legal; --engine adds Stockfish's view
  stockfish.js        runs the vendored Stockfish under Node for validate.js
  walkthrough.js      Playwright run that solves every step through the real UI
  engine-check.js     Playwright run of the Stockfish feedback on Part One positions
  hover-check.js      Playwright run of the moves, squares and routes in the text: hover and tap previews, board restored
```

Content never touches the engine. A chapter file is plain data: modules, then steps.
The engine reads the step's type `t` and hands it to the step type registered under that name.

### The three registries (`lib/core.js`)

| Registry  | Register with                            | Used by                          |
|-----------|------------------------------------------|----------------------------------|
| chapters  | `Reassess.registerChapter({...})`        | `chapters/partN.js`              |
| stepTypes | `Reassess.defineStep(name, impl)`        | `lib/steps/*.js`                 |
| overlays  | `Reassess.defineOverlay(name, fn)`       | `lib/overlays.js`                |

Chapters load on demand: choosing a part injects its `src` script once.
Progress is stored per chapter under `reassess-<chapterId>-v1`, so parts never overwrite each other.

## Adding a part

1. Copy `chapters/part2.js` to `chapters/part3.js`, change `id` to `part3` and write the modules.
2. In `chapters/catalog.js`, add `src: 'chapters/part3.js'` to the part3 entry.
3. No `<script>` tag is needed: the shell loads the file from the catalog.
4. Check it:

   ```bash
   node tools/validate.js chapters/part3.js
   ```

   ```bash
   node tools/walkthrough.js http://localhost:8765/ part3
   ```

The validator replays every move with chess.js, so a typo in a FEN or SAN fails here and not in front of a learner.
It also lists the moves in the text it can't link to the board (see "Moves and squares in the text" below); `--moves`
lists every move it does link, with its squares, for a read-through:

```bash
node tools/validate.js --moves chapters/part3.js
```

```bash
node tools/hover-check.js http://localhost:8765/
```

Before publishing a part, also ask Stockfish (depth 16, about 80 s for Part One; `--depth=18` looks deeper at twice the time,
while below 16 it misjudges some book positions and raises warnings that aren't real):

```bash
node tools/validate.js --engine chapters/part3.js
```

It never fails the run; it prints what to look at:

- `!` warnings: a main move, accepted answer or `alt` that Stockfish rates an inaccuracy or worse (often a typo in
  the FEN or the move), a `wrong` move it rates higher than the main move, and a move in a `wrong` refutation `line`
  or a `reply` that it rates a mistake or worse. A reply or refutation move that is a mistake on purpose, such as a
  game's blunder the learner then punishes, is written with its annotation (`reply: 'Kd7??'`) and isn't checked.
- `·` notes: a `wrong` move Stockfish rates about as good as the main move. That's normal for a positional point,
  but the page's own engine will then tell a learner who plays a similar move that it's "close to the lesson's move",
  so the written explanation has to carry the argument.

## Chapter schema

```js
Reassess.registerChapter({
  id: 'part2',                      // matches catalog.js; letters, digits, hyphens
  label: 'Part Two',
  title: 'Minor Pieces',
  imbalances: [...],                // optional: names shown as "Imbalance n of N"
  modules: [{
    id: 'bishops',                  // used in the URL: #part2-bishops
    title: 'Good and bad bishops',
    short: 'Bishops',               // lesson-strip label
    n: 1,                           // optional: imbalance number badge
    pages: 'pp. 40–44',             // book reference shown in the panel
    test: true,                     // optional: makes the module a test (one try, scored)
    label: 'Knights',               // optional: panel heading instead of the part label (or "Chapter test")
    steps: [ /* see below */ ]
  }]
});
```

### Fields every step can use

| Field    | Meaning |
|----------|---------|
| `t`      | step type: `read`, `choice`, `square`, `move`, `line`, `sort`, `results` |
| `title`  | heading in the panel |
| `body`   | HTML explanation |
| `q`      | the question |
| `fen`    | starting position (default: initial position) |
| `pre`    | SAN moves played from `fen` before the step starts (shows a last-move highlight) |
| `orient` | `'w'` or `'b'`: which side is at the bottom |
| `arrows` | `[['e2','e4','g'], ...]`, colors `g r b y` |
| `marks`  | `{ d5: 'g' }`, colors `g r b y` |
| `views`  | toggle buttons: `[{ label, text?, overlay?, arrows?, marks? }]` |
| `after`  | shown once solved: `{ text?, arrows?, marks? }` |
| `ref`    | test questions only: the module id to review if it is missed |

### Step types

- **read**: an explanation. Marked done when seen.
- **choice**: `opts: [{ x, ok, fb }]`, `multi: true` to tick several and press Check. The options are shown in a
  random order each time, so wrong options must be plausible and about as long as the right ones.
- **square**: tap a square. `ok: ['d5']`, `near: { e5: 'feedback' }`, `nudge`.
- **move**: find the move. `seq` is one entry per move to find:
  ```js
  seq: [{
    ok: ['Nd5'],                          // accepted; the first is the main line
    okfb: { Nd5: 'why it works' },
    alt: { Ne4: 'also good, but…' },      // acknowledged, then the main move is played
    wrong: { Bxd5: { fb: 'why not', line: ['Bxd5', 'exd5', ...] } },  // refutation is played out
    reply: 'Kh8',                         // opponent's answer before the next entry ('Kh8??' marks a blunder on purpose)
    say: 'text after the move',
    hints: ['first nudge', 'second nudge']  // the last hint highlights the piece
  }]
  ```
- **line**: step through annotated moves. `lines: [{ name?, moves: ['Nf3|comment', ...] }]`; several lines become tabs.
- **sort**: `bins: ['Static', 'Dynamic']`, `items: [['text', binIndex, 'why'], ...]`.
- **results**: last step of a test module: score, links back to the lessons behind missed questions, retake.
  `pass` replaces the message shown for a score of 80% or more.

## Engine feedback

Stockfish runs in the browser (`lib/analysis.js`, about 1.9 MB, downloaded the first time it's needed).
Your written feedback always comes first; the engine only speaks where a chapter says nothing.

- **move steps**: a legal move that isn't in `ok`, `alt` or `wrong` is compared with the main move (`ok[0]`).
  If Stockfish rates it a real loss (10+ points of win probability: inaccuracy, mistake or blunder), its line is
  played out on the board up to where the material settles, with what that costs ("you lose a queen for a pawn",
  "allows mate in 2"). If it rates the move about as good, the learner is told it's a matter of plan, not tactics.
  The lesson's answer is never named. In a test, the verdict is added under the revealed answer.
- **Try moves**: every position gets an eval bar under the board, the best move as an arrow (red when it punishes
  the move just played) and a verdict on that move. In the step's own position the best move stays hidden
  until the step is solved.

Engine and book can disagree on positional moves: Stockfish often rates the book's "wrong" plan within a few
tenths of a pawn of the right one. That's why it never overrides a written explanation.
If the engine can't load (no Web Worker or WebAssembly), everything works as before, without it.
To see where Stockfish disagrees with a chapter before learners do, run `node tools/validate.js --engine` (above).
Check the page's engine feedback with:

```bash
node tools/engine-check.js http://localhost:8765/
```

## Adding a step type

Create `lib/steps/<name>.js` and add it to `index.html` and `tools/load.js`:

```js
Reassess.defineStep('name', {
  buttons: ['hint', 'show', 'check'],   // or a function (step) => [...]
  autoDone: false,                      // true = done as soon as it is shown
  sandbox: true,                        // false hides "Try moves"
  setup(st, E) {},                      // before render: set E.board.mode, E.S state
  html(st, E) { return '...'; },        // extra panel HTML under the question
  wire(st, E) {},                       // after render: attach handlers
  onMove(san, st, E) {},                // board move in 'move' mode
  onSquare(sq, st, E) {},               // board tap in 'square' mode
  hint(st, E) {}, show(st, E) {}, check(st, E) {},
  nav(cmd, st, E) {}, navState(st, E) {}   // optional ⏮ ◀ ▶ ⏭ controls
});
```

Engine helpers: `E.say(html, 'ok'|'no'|'info'|'shown', at?)`, `E.link(html, at?)` (both make the moves in `html`
hoverable, read in position `at`, a FEN, by default `E.S.at`: the step's position unless the step type moves it on),
`R.movetext.span(fen, move)` / `R.movetext.lineHtml(fen, moves)` for moves the code itself knows, `E.miss()` (counts a wrong try; in a test it records the miss),
`E.solved(ok, html)`, `E.later(fn, ms)`, `E.board`, `E.S` (per-step state, reset on every render), `E.isTest`.
A step type with a Check button sets `E.S.unchecked = true` whenever the learner changes their answer: until the
step is solved, Check is the main button and Continue reads "Skip →", which checks an unchecked answer instead of
moving on.
Then teach `tools/validate.js` what a valid step of that type looks like.

## Adding an overlay

```js
Reassess.defineOverlay('name', game => ({ tint: { e4: 'w', d5: 'b' }, summary: 'HTML under the board' }));
```

`game` is a chess.js instance for the current position. A step uses it with `views: [{ label, overlay: 'name' }]`.

## Moves and squares in the text

Every move written in a lesson (body, question, options, view text, feedback, hints, line comments, `after`, and
Stockfish's lines) can be hovered, or tapped on a touch screen: the board draws it as an arrow with its two squares
tinted. If the move is played in another position (later in a line, a variation, a refutation), the board shows
that position, framed and tagged "Preview", until the pointer leaves.

Every square written on its own ("If Black's c-pawn stood on c6… It's still on c7") lights up the same way, on the
board as it is: "on c6", "the e6-knight", "g7/h8", both ends of "a1–h8" and "c4–c5", and each square of a route
("Nd3–f4–e6"). A square inside a move belongs to the move. Moves are underlined in the brand color, squares more
lightly in lilac.

A route (squares joined by dashes: "Nd3–f4–e6", "Rab1–b7", "c4–c5", "a1–h8") draws its whole path as arrows when
any part of it is hovered, and the hovered square lights up as well. The book writes a piece's route either from
where the piece stands ("Ra1–b1–b7") or from its first stop ("Ng4–e5–d3–c5" for a knight on h2). When the piece
isn't on the first square, the arrows start from the one piece of that kind (and file, as in "Rab1") that can move
there. If several could, or none, they start at the first square written. `--moves` lists every route with its path.

Nothing in the chapter files marks the moves or squares:
`lib/movetext.js` reads the text as written and places each move in the step's known positions (`fen`, `pre`, a move
step's main line and refutations, a line step's tabs). To make sure a move links:

- Write it as the book does: `29.h7+`, `29…Nh5!`, `…Rde8`, `Nd3, Nf4 and Ne6`. A bare square ("the knight on f7",
  "the e6-hole") is never read as a move, and neither is anything touching a hyphen or an en dash ("d4-bishop",
  "a1–h8", the route "Ng4–e5–d3–c5").
- A numbered move is placed by its number, so the FEN's fullmove number has to follow the book's numbering
  (Diagram 21 is `… w - - 0 29` for "29.h7+").
- A move without a number is read in the position the text is about: the step's position for its body and question,
  the position being solved for hints and wrong moves, the position after the move for `okfb` and `say`.
- A `+` or `#` has to be true, and a bare `…` means a Black move. A move that either side could play, with nothing to
  say whose it is ("Nisipeanu knew Bf4 was ideal"), stays plain text rather than risk the wrong arrow; so does a move
  that fits no position (one played before the diagram, a hypothetical, a typo).

`node tools/validate.js` lists every move it leaves as plain text, with the reason.

## Notes on content

Positions and moves come from the book's diagrams. Where the book gives a game score, the position was replayed from it;
otherwise it was copied from the diagram. Either way it was compared square by square with the print.
The book's RULE and PHILOSOPHY boxes appear as `<p class="rule"><b>Rule</b>…</p>` callouts.
Explanations are paraphrased study notes with only short quotes.
Use the app alongside the book, not instead of it.
