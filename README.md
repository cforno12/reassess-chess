# Reassess: chess imbalances

An interactive study companion for Jeremy Silman's *How to Reassess Your Chess* (4th ed.).
Each part of the book becomes a set of short lessons on a live board, followed by a chapter test.
Part One ("The Concept of Imbalances") is built. Parts Two to Nine are listed in the picker as "coming soon".

No build step. Open `index.html` through any static server:

```bash
python3 -m http.server 8765
```

## Layout

```
index.html            thin shell: header, lesson strip, board, panel; loads the scripts in order
lib/
  core.js             Reassess namespace, utilities, and the three registries
  store.js            per-chapter progress in localStorage (done / first try / test answers)
  board.js            Board component: rendering, drag + tap input, arrows, marks, overlays
  board.css           board styles only
  overlays.js         board overlays (e.g. "territory" for the Space lesson)
  engine.js           lesson engine: navigation, panel, feedback, test mode, "Try moves" sandbox
  steps/*.js          one file per exercise type (read, choice, square, move, line, sort, results)
  shell.js            app wiring: part picker, URL hash routes, reset dialog, boot
  app.css             page layout and theme (light + dark)
  chess.js, pieces.js third-party: chess.js 0.10.3 (BSD-2) and cburnett piece SVGs (GPLv2+)
chapters/
  catalog.js          every part of the book; a part is playable once it has `src`
  part1.js            Part One content (data only)
tools/
  load.js             loads the libraries under Node
  validate.js         checks a chapter file: structure, FENs, every move legal
  walkthrough.js      Playwright run that solves every step through the real UI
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

1. Copy `chapters/part1.js` to `chapters/part2.js`, change `id` to `part2` and write the modules.
2. In `chapters/catalog.js`, add `src: 'chapters/part2.js'` to the part2 entry.
3. No `<script>` tag is needed: the shell loads the file from the catalog.
4. Check it:

   ```bash
   node tools/validate.js chapters/part2.js
   ```

   ```bash
   node tools/walkthrough.js http://localhost:8765/ part2
   ```

The validator replays every move with chess.js, so a typo in a FEN or SAN fails here and not in front of a learner.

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
- **choice**: `opts: [{ x, ok, fb }]`, `multi: true` to tick several and press Check.
- **square**: tap a square. `ok: ['d5']`, `near: { e5: 'feedback' }`, `nudge`.
- **move**: find the move. `seq` is one entry per move to find:
  ```js
  seq: [{
    ok: ['Nd5'],                          // accepted; the first is the main line
    okfb: { Nd5: 'why it works' },
    alt: { Ne4: 'also good, but…' },      // acknowledged, then the main move is played
    wrong: { Bxd5: { fb: 'why not', line: ['Bxd5', 'exd5', ...] } },  // refutation is played out
    reply: 'Kh8',                         // opponent's answer before the next entry
    say: 'text after the move',
    hints: ['first nudge', 'second nudge']  // the last hint highlights the piece
  }]
  ```
- **line**: step through annotated moves. `lines: [{ name?, moves: ['Nf3|comment', ...] }]`; several lines become tabs.
- **sort**: `bins: ['Static', 'Dynamic']`, `items: [['text', binIndex, 'why'], ...]`.
- **results**: last step of a test module: score, links back to the lessons behind missed questions, retake.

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

Engine helpers: `E.say(html, 'ok'|'no'|'info'|'shown')`, `E.miss()` (counts a wrong try; in a test it records the miss),
`E.solved(ok, html)`, `E.later(fn, ms)`, `E.board`, `E.S` (per-step state, reset on every render), `E.isTest`.
Then teach `tools/validate.js` what a valid step of that type looks like.

## Adding an overlay

```js
Reassess.defineOverlay('name', game => ({ tint: { e4: 'w', d5: 'b' }, summary: 'HTML under the board' }));
```

`game` is a chess.js instance for the current position. A step uses it with `views: [{ label, overlay: 'name' }]`.

## Notes on content

Positions and moves come from the book's diagrams. Explanations are paraphrased study notes with only short quotes.
Use the app alongside the book, not instead of it.
