---
name: add-book-section
description: Turn a section of Silman's How to Reassess Your Chess (a chapter, a Part, a few pages or a set of tests) into lessons and a test in this Reassess web app. Finds the section in the uploaded PDF, researches it, writes and commits a plan in docs/, stops for the user's go-ahead, then copies and verifies every diagram position, writes the chapter file and runs every check. Use it whenever the user asks to add, build, plan, research, ingest or implement any part, chapter, section, pages, diagrams or tests of the book in the app ("do the Bishops chapter", "plan Part Three", "add the Rooks tests", "what's next in the book?"), even if they don't name the steps.
---

# Add a book section to Reassess

This is the workflow that built Part Two's Knights chapter (`docs/part2-knights-plan.md` and `chapters/part2.js`
are the worked example). It has two halves with a stop between them: **research and plan**, then, after the user
says go, **build and check**. The rules about content (the book is the source of truth, no added moves or marks,
paraphrase) are in `CLAUDE.md`, and the chapter schema is in `README.md`. Read both first. This skill is the order
of work and the tools, not a second copy of those rules.

The scripts are in `.claude/skills/add-book-section/scripts/` (`$SK` below). Run them from the repository root.
They need poppler (`pdftotext`, `pdftoppm`), Pillow, numpy and Node, all present in this environment. Run them; don't
import them, since importing writes a `__pycache__` folder next to them.

## Before you start

1. **Find the PDF.** The book is never in the repository: the user uploads it per session (try
   `ls /root/.claude/uploads/*/*.pdf`), or ask for it. Don't copy it, its text or its images into the repository.
   Everything extracted goes in a work folder outside the repo (`$WORK`, in the session's scratchpad if there is one).
   Run the Python scripts with `python3 -I`, since they read a file the user supplied.
2. **Read the memory notes.** The repository's notes hold the user's past corrections (for example, that wrong
   options in choice questions must be believable). They apply to every stage.
3. **Sync.** Other sessions work on this repo too. Fetch `origin`, start from the latest `main`, and check what
   already exists for the section: `chapters/catalog.js` (`src`), `chapters/partN.js` (its modules), `docs/*-plan.md`.
4. **Pick the unit.** One book chapter (Knights; Bishops; Bishops vs. Knights) is one plan and one pull request. That
   size makes for a plan the user can read in one sitting and a build that finishes. If the user asks for a whole
   Part, plan its chapters one at a time and say so.

## Stage 1: Locate the section

```bash
python3 -I $SK/extract_text.py "$PDF" --pages 1-20               # table of contents
python3 -I $SK/extract_text.py "$PDF" --guess-offset             # PDF page - book page (14 for the 4th edition)
```

From the contents, note the section's book pages, its test pages, and where its answers sit in "Answers to Tests"
(book p. 429 on, grouped by Part and chapter under headers like "Part Two / Minor Pieces - Bishops"; search the
extracted answer pages for the header). An earlier plan in `docs/` may already list the next chapters' ranges;
use it as a start and confirm on the pages. Check one page number by eye before trusting the offset.

## Stage 2: Research

```bash
python3 -I $SK/extract_text.py "$PDF" --pages <lesson PDF pages> --offset 14 --out $WORK/text.txt
python3 -I $SK/extract_text.py "$PDF" --pages <answer PDF pages> --offset 14 --out $WORK/answers.txt
python3 -I $SK/crop_diagrams.py "$PDF" --pages <all PDF pages with diagrams> --offset 14 --out $WORK/crops
```

Read all of the text and all of the answers, not a sample: the lessons depend on details (which move the book
marks "!", which alternative it refutes and how, what the summary adds). Then look at every page as an image once
(`pdftoppm -r 100 -png -f A -l B "$PDF" $WORK/pages/p`), because the OCR drops whole RULE and PHILOSOPHY boxes,
scrambles summaries into the body text and loses captions. The text tells you what's on a page; the image tells
you what the book printed. Answer pages need no crops: their "a" diagrams are positions inside the answer lines.
Collect:
- the subsections and their ideas, in the book's order, and the summary's points;
- every diagram (`crops/index.json` has number, page and side to move), its game and whether the book prints a
  full game score leading to it;
- the key moves as printed, the RULE and PHILOSOPHY boxes, and quotes the book attributes to someone else;
- each test: level, question, answer, alternatives the answer refutes, the "Explaining the Rating Spread" point;
- where the book switches from the game to the author's analysis (a diagram can sit inside the analysis, not the
  game, and the lesson has to say so);
- the book's own errors, as opposed to OCR errors (a misnumbered sideline, missing dots): list them in the plan and,
  where they affect a lesson, make them a decision rather than fixing them silently.

**The text is OCR from a scan and is wrong in predictable ways**: b↔h ("Bh5+" for Bb5+, "Khl" for Kh1 or Kb1),
f↔£/B ("N£3", "NB" for Nf3), l↔1 ("ll.Qd2"), S↔5/8 ("2S…" for 28…), e↔c ("ReS" for Re8 or Rc8), split numbers
("1 3 .Bxd4"). Treat it as a map of the page, and check every move you use against the printed diagram or page
(render it with `pdftoppm -r 150 -png -f P -l P`, or look at the crop).

For each diagram with a game score, save the score (copied from the text) to `$WORK/scores/dNN.txt` and replay it:

```bash
node $SK/replay_score.js --file $WORK/scores/d31.txt --stop 19.Be2
```

Paste the score as the text gives it: the script reads the scan's move numbers ("l l.f4", "S.d4", "16 . . . Nd5",
"1 3 .Bxd4") against its own move count, and repairs misread characters in a move ("Rdfl", "NB", "Bh5+", "Rae l")
when exactly one repair is legal. It lists every repair: check each against the printed page, since a legal repair
can still be the wrong move. When it stops at an illegal move, it prints the position and the candidate moves; pick
the one the page shows. For a diagram later in the same game (or in the author's analysis of it), append the moves
to the earlier score and stop at the new diagram.

Then put the replayed positions in `$WORK/positions.json` (source `score`, with every line the book gives from
each) and run `check_positions.js` and `proof_sheet.py` on them now (commands in Stage 4). The plan may call a
position **verified** only once its proof sheet matches the diagram.

## Stage 3: Plan, commit, and stop

Write `docs/part<N>-<section>-plan.md` following `references/plan-template.md`. Its course design decides step
types, the test format and which wrong moves and options appear, so read `references/content-patterns.md` first.
Then commit it ("Plan the
<section> chapter of Part <N>") and push to the session's branch. Then tell the user, briefly: what the section
teaches, the lesson outline, how many positions are verified and how many are left to copy, and the decisions
with your recommendations.

**Stop here and wait for the go-ahead.** The user decides scope and the open choices, and has redirected the work at
this point before (narrowing Part Two to its Knights chapter). Building on an unapproved plan wastes hours. If the
user answers the decisions in a later message, update the plan before building.

## Stage 4: Positions

Do all positions before any lesson text, because a wrong position quietly corrupts every step built on it.

1. **Copy the rest.** For each diagram without a score, read its crop (`$WORK/crops/DNN.png`, labelled with files and
   ranks) rank by rank and write the FEN. Set the side to move from `index.json`; where the book prints none, use the
   side whose moves the book discusses and note it in the plan. Set the fullmove number to the book's numbering for
   that diagram (the app links "29.h7+" in the text by it; constructed diagrams numbered "1." get 1). Printed X marks
   are square markers, not pieces.
2. **Collect lines.** Add every copied position to `$WORK/positions.json` (format at the top of
   `check_positions.js`), each with every line the book gives from it: the game's moves, sidelines, test answers.
   Mark the source `copied`.
3. **Check.**
   ```bash
   node $SK/check_positions.js $WORK/positions.json
   python3 -I $SK/proof_sheet.py $WORK/positions.json $WORK/crops --out $WORK/proof
   ```
   A long line that replays from a copied position is strong evidence; a short one isn't. A king on the wrong
   square can still pass every line. So **look at every proof sheet** and compare each pair rank by rank. Fix,
   regenerate, and look again until every pair matches.

## Stage 5: Write the content

New part: create `chapters/partN.js` in `part2.js`'s shape and add `src` in `chapters/catalog.js`. Existing part:
append the new modules after the existing ones; inserting or reordering steps shifts learners' saved progress.

`references/content-patterns.md` covers how book material maps to step types, how the tests are built, how to write
text whose moves link on the board, and what makes a wrong option in a choice question believable. Read it before
writing. As you write, keep a list of anything you add that isn't in the book (a wrong option's wording, a `near`
note, a side to move you chose) to report to the user.

## Stage 6: Check

```bash
node tools/validate.js chapters/partN.js            # structure, FENs, every move legal; read the "not linked" notes
node tools/validate.js --engine chapters/partN.js   # Stockfish at depth 16
python3 -m http.server 8765 &                       # then, in another call:
node tools/walkthrough.js http://localhost:8765/ partN $WORK/shots
node tools/hover-check.js http://localhost:8765/
```

- **"Not linked" notes**: a move in the text that should link usually has the wrong fullmove number in its FEN or is
  written differently from the book. Fix those; leave the ones that are hypothetical or fit no position.
- **Engine warnings (`!`)**: a typo shows up as the book's move rated a blunder. Check the FEN and the move against
  the page. If the book really says it, keep the book's version (CLAUDE.md). **Notes (`·`)** on positional `wrong`
  moves are expected: make sure the feedback carries the book's argument.
- If you changed shared code (`lib/`), run the other parts' walkthroughs too.
- Look at a few screenshots from `$WORK/shots`: the panel header, a callout, a test question, the results.
  Stop the server you started, by its PID.

## Stage 7: Finish

Update the plan's status to built (with any differences from the plan) and the README if the part's status changed.
Commit and push. Then report to the user: what was built, how the positions were checked, what the checks said
(engine notes included), and the list of things you added that aren't in the book. Ask before opening a pull
request. The repo's Pages workflow posts a preview link on it.
