# Turning book material into lessons

How the Knights chapter (`chapters/part2.js`) turned the book's pages into steps. The schema itself (fields, step
types) is in the README; the rules on what may be added are in CLAUDE.md. This file is about choices.

## Contents
- Module shape
- From book material to step type
- Writing the text
- Choice questions
- Tests
- Adding to a part that already exists
- Before you run the checks

## Module shape

One module per book subsection, or per group of diagrams that teach one idea (Knights: 6 lessons for 19 diagrams).
A module of 5–11 steps reads well; past that, split it. Open with a question on the board and explain after,
because guessing first is what makes the explanation stick. End with a short `read` step that collects the idea,
the RULE/PHILOSOPHY callout(s) and, at the end of the section, a pointer to the test.

Give every module of a section the same `label` (e.g. `'Knights'`) so the panel header names the section, and the
test module `label: '<Section> test'`. Module ids are lowercase with hyphens and unique across the part.

Book page ranges go in `pages`. Use the printed book pages, not PDF pages.

## From book material to step type

| The book… | Step |
|---|---|
| "White to move" with a best move it names (often with "!") | `move`; `ok` = the book's move, plus any other the book itself names as equally good |
| …and a forced sequence after it | `move` with several `seq` entries and `reply` for the forced answers, `say` for the book's notes on each |
| …and a tempting move it refutes, with or without a line | `wrong` with `fb` (the book's reason) and `line` (the book's refutation, if printed) |
| a game continuation or analysis to follow | `line`; comments are the book's notes, paraphrased; several variations become tabs (`name`) |
| a list of factors / pluses / problems in a position | `choice` with `multi: true` |
| "the hole on…", "the target is…", "the knight wants…" | `square` (`ok`, `near` for tempting wrong squares) |
| a list of traits sorted into two or three kinds | `sort` |
| two or more plans or ideas in one position | `read` with `views` (arrows/marks per view) |
| X marks or other printed markers on the diagram | `marks` (yellow), usually in `after` or a view |
| an explanation with no question in it | `read` |

Positions are reused across steps with `pre` (moves played from the diagram), so a position later in a game needs
no new FEN: `pre: ['Nd7', 'Ra2', 'Nb8']`. For a long run of moves, keep them in a named array at the top of the
file (`const ANAND = [...]`), as part2.js does.

Black-to-move positions get `orient: 'b'`.

## Writing the text

- Paraphrase in plain, short sentences; quote only a short phrase where Silman's wording is the point ("A Godzilla
  of knights!"). Keep his coined vocabulary (Octopus, Tall-Pawn, Anti-Knight Strategy…), since it's what the
  section teaches. Keep attributions when the book quotes someone else.
- Write moves the way the book does, with move numbers matching the diagram's FEN fullmove number, so the app links
  them (README, "Moves and squares in the text"). Constructed diagrams numbered "1." get fullmove 1.
- A step's arrows and marks must not give the answer away before it's found: put them in `after`.
- `after.text` closes the step: the book's point in a sentence or two, with its key moves.

## Choice questions

Wrong options have to be believable. Throwaways ("He is about to be mated", "It's White's turn") teach nothing and
give the answer away. Make each wrong option:
- false on the board (check it square by square against the step's position) or false by the section's own
  book-based text;
- independent of the correct options, so no pair contradicts and leaves only one candidate;
- about as long and specific as the right answers;
- in lessons, given an `fb` note on why it's wrong.

Options may be shuffled at render time, so never rely on their order. New wrong options are your wording, not the
book's: list them for the user to check.

## Tests

When the book has tests for the section, they are the test: one graded step per test, in the book's order, in one
module with `test: true`, ending with `{ t: 'results', title: 'Your results', pass: '…' }`.
- "Find the move" tests are `move` steps with only the book's answer in `ok`; `wrong` only for moves the book's
  answer refutes. "Assess the position" / "was this wise?" tests are `choice` steps built from the answer's text.
- The question carries the book's level: `'Test 4 [level 1600–1800]. White to move.'`
- `after.text` paraphrases the answer: the idea, the key moves, the "Explaining the Rating Spread" point if it
  teaches something, and the game's source (players, place, year). Leave out the long game continuations.
- `ref` points each test at the lesson that teaches its idea, so a miss links to the review.

When the book has no tests for the section (Part One), the test is made from the lessons' own positions and
ideas, as `part1.js` does.

## Adding to a part that already exists

Progress is saved per `moduleId:stepIndex`. Append new modules after the existing ones; don't insert steps into,
reorder or rename modules that are already published, because learners' saved progress shifts. If the part has no
`src` in `chapters/catalog.js` yet, create `chapters/partN.js` with `part2.js`'s shape and add the `src`.

## Before you run the checks

- Every FEN in the file came from `positions.json` after the proof sheet matched.
- Every move, annotation mark, alternative and refutation is in the book (or flagged to the user).
- Every `wrong` option in a choice is plausible and checked against the board.
- No arrow or mark gives away the answer of the step it's on.
