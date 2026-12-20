# Hover a move in the text, see it on the board: plan

**Status: built.** `lib/movetext.js`, `Board.preview` / `unpreview`, the hover controller in `lib/engine.js`,
the step types, `tools/validate.js` (`--moves`) and `tools/hover-check.js`. Where the build differs from the plan:

- **Two more rules**, after reading every placement: a bare `…` must be a Black move, and a `+` or `#` must be true.
  Together they fixed "29…Nc7 followed by …Ne6" (it had picked White's knight) and "crushed by Nf6+" (Black's
  e8-knight). A move that either side could play with nothing in the text to say whose ("Nisipeanu knew Bf4 was
  ideal", where it had picked Black's bishop) is now left as plain text. That leaves **396 of 424** moves linked;
  the four given up are those two, "If Qf6 were possible" and "intending Bxf8 and Qh6+".
- **A preview with the real pieces** (a move for the side not to move, "Black intends …Rde8") just draws its arrow on
  the real position: no "Preview" frame, and the turn line keeps the real side to move.
- **`lineHtml` and `span` live in `lib/movetext.js`**, not `R.sf.util`: the sandbox's own move list uses them too.
- The hovered move's class is `pk`, not `on`, because the line step's move list already uses `on` for the current
  move.
- **Squares too**, added after the first review: a square named on its own ("on c6", "the e6-knight", "a1–h8",
  each square of "Nd3–f4–e6") is wrapped as `<span class="sqref" data-spot="c6">` and lights up on the board as it is
  (`Board.preview({ squares })`): 485 squares in Parts One and Two.
- **Routes**, added next: squares joined by dashes ("Nd3–f4–e6", "Rab1–b7", "c4–c5", "a1–h8") are wrapped as
  `<span class="rtref" data-route="c1 d3 f4 e6">`, and hovering any part draws the path as arrows
  (`Board.preview({ squares, arrows })`). When the named piece isn't on the first square, the one piece of that kind
  that can move there starts the route (the c1-knight for "Nd3–f4–e6"). 38 routes in Parts One and Two.

## 1. Goal

Any move written in a lesson becomes a hover target. That covers the body, question, view text, choice options,
feedback, hints, line comments, the `after` text, and Stockfish's own lines. Pointing at `29.h7+` or `…Rde8` draws
the move on the board (an arrow, with its two squares tinted) for as long as the pointer stays on it.

If the move happens in another position (later in a line, in a variation, in a refutation), the board shows that
position while the pointer stays on the move, then goes back. The real position is never touched, so no step logic,
refutation or "Try moves" sandbox notices anything.

No chapter text changes. The feature reads the text as the book writes it. A move it can't place stays plain text.

## 2. What the text looks like

A prototype ran over every text field of `part1.js` and `part2.js` (720 fields):

| Kind of mention | Example | Count | Placed on a legal move |
|---|---|---|---|
| Numbered | `29.h7+ Kg7 30.Nde6+!`, `29…Nh5!` | 253 | 243 (96%) |
| Piece move, no number | `Nd3, Nf4 and Ne6`, `Threatening Nc7+` | 127 | 118 (93%) |
| Ellipsis, no number | `Black intends …Rde8` | 38 | 33 (87%) |
| Pawn push inside a run | `1.e4 e5` | 6 | 6 |
| **All moves** | | **424** | **400 (94%)** |

A bare square such as "the knight on f7" or "the e6-hole" is not a move, and the prototype skips them all.
Spot checks of the looser rules (plans, the other side's intentions, threats) all landed on the intended piece and
squares: `…Rde8` d8→e8, `Nd3, Nf4 and Ne6` as c1→d3→f4→e6, `21.Nf7+` d8→f7 after `20.Nd8!`.

The 24 it can't place should stay plain text anyway:
- Moves played before the diagram that aren't in `pre`: "Black played 6…Nf6?!", "White has just played 1.Nh4".
- Hypotheticals: "If the bishop weren't on h6, Qh8+ would win."
- A few loose plans: "(Bd6, Re6, Ne4 and queen…)", "14.Nd2, Qb3 and Nc4".

Run time is negligible: the prototype does both whole chapters in under a second, Node startup included.

## 3. Design

### 3.1 Find and place moves: `lib/movetext.js` (new)

This is a classic script that also loads under Node. Add it to `index.html` (before `lib/engine.js`) and to
`tools/load.js`.

```js
R.movetext.context(st)        // → { spine, extra }: the step's known positions (shared with validate.js)
R.movetext.link(html, ctx, at) // → html with each placed move wrapped:
//   <span class="mvref" data-fen="<position before the move>" data-uci="e2e4">12.e5!</span>
```

**Scanning.** Split the HTML on tags and scan only the text between them, so attributes and markup stay intact.
`<b>7.e5!</b>` becomes `<b><span class="mvref" …>7.e5!</span></b>`. The resolver's state carries across the
text pieces of one field. Skip text that is already inside a `.mvref` or a `<button>`.

**Token.** An optional move number (`12.`, `12…`, `12...`) or a bare `…`, then SAN: castling (as `O-O` or `0-0`),
piece moves, pawn captures and pushes, promotion, `+`/`#`, and `!`/`?` glyphs (`R.util.clean` strips the glyphs
before chess.js sees the move). A token can't touch a letter, digit, hyphen or en dash on either side. That keeps
"d4-bishop", "a1–h8 diagonal" and routes like "Ng4–e5–d3–c5" out. A bare pawn square (`e5`) counts only when it
continues a run of moves separated by spaces ("1.e4 e5 2.Nf3"). Otherwise it's a square name.

**Known positions** (`context`):
- `spine`: the step's main line. Start at `st.fen`, then each `pre` move. For a move step, add each `seq` entry's
  `ok[0]` and `reply`. For a line step, add the first tab's moves. `pre` belongs in the spine: "Why is 1.Bxb7 so
  strong?" is asked after `pre: ['Bxb7']`.
- `extra`: positions from `wrong` refutation lines and from the other line tabs.
- `at`: the position the text is about (see 3.4).

Move numbers come from the FEN's fullmove field, and the content already matches the book: Diagram 21 is
`… w - - 0 29` for "29.h7+". A move's absolute ply is `2·(n−1) + (Black ? 1 : 0)`, and the same formula on a FEN
gives that position's ply.

**Rules.** Each token takes the first rule that gives a legal move. If none does, it stays plain text.

1. **Numbered move** at ply *p*:
   1. The position the previous token left, if that position is at ply *p*. This is a run: `1.Kb4 Be8 2.Ka5`.
   2. Every known position at ply *p*, newest first: positions this text made, then the spine, then `extra`.
      This covers siblings, as in "(2…Ne6 3.Bxe6, and not 3.a6?? Nc7; 3…Kxe6 4.a6…)".
   3. The previous position with the turn passed, for a threat: "20.Nd8! The double threat of 21.Nf7+ and 21.Qxa8".
2. **Move with no number** (piece, ellipsis, or a pawn inside a run):
   1. Continue from the previous token, if only spaces separate them. A move after a bare ellipsis always
      continues.
   2. `at`.
   3. `at` with the other side to move: "Black intends …Rde8" when it's White's turn.
   4. The previous token's result with the turn passed, for one side's plan: "Nd3, Nf4 and Ne6".
   5. The previous token's starting position, for alternatives: "…Nb4, …Nd4 and …Rca8".
   6. Each spine position.

"Pass the turn" means flipping the FEN's side to move and clearing en passant (chess.js 0.10.3 has no null move).

### 3.2 Board preview: `lib/board.js`

```js
b.preview({ fen, from, to })   // draw this position with an arrow from→to and both squares tinted
b.unpreview()                  // back to the real position
```

- `preview` keeps its own chess.js game in `this.peek`. `draw()` renders from `peek` when it's set: its pieces, the
  hover arrow in place of the lesson's arrows, and the `last` tint on `from`/`to`. No selection dots or flash.
  `this.game`, `last`, `arrows` and `marks` are untouched.
- When the previewed position isn't the real one, add `.rb.peek`, a visible cue that the board is a preview.
  `status()` follows the preview and adds "Preview ·" to the turn line.
- A pointerdown on the board during a preview ends the preview first. No move is ever made on a previewed position.
- Arrow color: the existing mustard `y`. It sits next to the mustard last-move tint, and the lesson's green and red
  arrows are hidden during a preview, so it can't be confused with them.

### 3.3 Hover controller: `lib/engine.js`

One set of delegated listeners on `ui.panel` covers every text the panel shows:

- `pointerover` on `.mvref` (pointer type mouse or pen) calls `board.preview(...)` and marks the span `.on`.
  `pointerout` off the span calls `unpreview()`.
- Touch: a tap on a move toggles its preview, and a tap anywhere else clears it. Inside a choice option (a
  `<button>`), a tap still selects the option, so touch preview isn't offered there. Mouse hover works there.
- No preview while an animation is running (`S.busy && !S.held`). A held refutation stands still, and previewing
  then is the point: its explanation ("29.Ndf3?? … 29…Nh5!") sits right next to it.
- Removed nodes fire no `pointerout`, so the preview is also cleared whenever the text under it is replaced:
  `render()`, `say()`, `setView()`, line `toPly()`, `_enterFree()`, `_exitFree()`.
- The sandbox saves and restores `#fb` as `outerHTML`, so the `data-*` attributes come back with it.
- Bonus: hovering a button in the line step's move list (`#mlist [data-p]`) previews that move the same way.

### 3.4 Running the text through `link`

The engine computes `E.S.ctx = R.movetext.context(st)` once per render. `E.link(html, at)` wraps
`R.movetext.link`, and `E.say(html, kind)` links with `E.S.at`. Step types keep `E.S.at` current, so most call
sites don't change.

| Text | Where | `at` |
|---|---|---|
| `body`, `q` | `Engine.render` | the step's start (after `pre`) |
| view `text` | `setView` (switch from `textContent` to linked `innerHTML`) | the step's start |
| `after.text` | `Engine.solved` | the end of the spine |
| choice `x`, `fb` | `choice.js` | the step's start |
| sort item, `why` | `sort.js` (`why` switches from `textContent` to `innerHTML`) | the step's start |
| square `near`, `nudge` | `square.js` | the step's start |
| move: `hints`, `wrong.fb`, `alt`, `nudge` | `move.js` (`E.S.at = E.S.pos`) | the position being solved |
| move: `okfb`, `say` | `move.js` `advance` | after the move |
| line comments | `line.js` `toPly` | after the commented move, in the current tab |

The results step has no position of its own, so its question list isn't linked.

### 3.5 Stockfish's moves

Here the code knows the exact positions, so it doesn't have to guess. Add
`R.sf.util.lineHtml(fen, pv, n)` next to `line()` in `lib/analysis.js`. It emits each move as a `.mvref` with its
own `data-fen` and `data-uci`. Use it wherever a line's `.text` goes into `<span class="mv">`: the move-step verdict
(`move.js`), `_lastMoveVerdict` and "Best for White" (`engine.js`), and the sandbox's "Exploring:" history.

### 3.6 Styling

- `lib/app.css`: `.mvref` gets a dotted underline in the brand color, like `.mlist button.has`, shown on touch
  screens too so a tap looks possible. `.mvref:hover` and `.mvref.on` get a mustard background.
- `lib/board.css`: `.rb.peek` gets a dashed mustard outline inside the frame, or a small "Preview" corner tag.

## 4. Tools, tests, docs

- `tools/validate.js` runs `R.movetext` on every text field, using the same `context()` as the page:
  - `· not linked: "6…Nf6?!" (development#3 body)` notes. These are never errors.
  - `--moves` prints every placed move with its squares, so an author can read through them once.
- Browser check, in `tools/walkthrough.js` or a new `tools/hover-check.js`. In a few steps, hover the first
  `.mvref`, then check:
  - the board shows the arrow (and `.peek` when the position differs);
  - after the pointer leaves, the FEN is back to what it was.

  Run it once during a held refutation and once in the sandbox.
- `README.md`:
  - add `lib/movetext.js` to the layout;
  - add a "Moves in text" note: write moves as the book does; a numbered move is placed by its number, so the
    FEN's fullmove number must follow the book; a move without a number is read in the step's position; a move
    that can't be placed stays plain text, and `node tools/validate.js` lists them.

## 5. Build order

1. `lib/movetext.js` and the validator's report. Port the prototype's rules and review the `--moves` output once
   for both chapters.
2. `Board.preview` / `unpreview`.
3. The hover controller, wired to `body`, `q`, views and `after`; then each step type's feedback.
4. `lineHtml` for Stockfish's lines.
5. CSS, README and the browser check. Then run `node tools/validate.js`, `tools/walkthrough.js` for part1 and
   part2, and `tools/engine-check.js`.

Rough size: `movetext.js` about 120 lines, `board.js` +25, `engine.js` +40, a few lines in each step type,
`validate.js` +20, CSS +6.

## 6. Open decisions (recommendation first)

1. **A move from another position** (later in a line, or a variation): **preview that position and draw the move
   on it**, or only draw arrows on the current board. Arrows alone are simpler, but wrong for any later move in a
   line, because the piece isn't on that square yet.
2. **Preview before or after the move:** **before, with the arrow.** For a move in the current position the board
   doesn't change at all: only the arrow appears. "After" would redraw the board on every hover.
3. **Touch:** **tap to preview**, or desktop hover only.
4. **Phones:** below 880 px the board sits above the panel and scrolls away, so a preview can be off screen.
   **First pass: accept it.** Later: a sticky mini-board or scrolling the board into view.
5. **Scope:** **include Stockfish's lines and the line move list in the first pass.** Both are small, because the
   code already knows those positions.
