# Knights chapter: research and course plan

Plan for the first chapter of Part Two ("Minor Pieces") of *How to Reassess Your Chess* (4th ed.):
**"Knights / Psychopaths of the Chessboard!"**.

**Status: built** as `chapters/part2.js` (six lessons and the Knights test). All 28 positions are verified;
the FENs live in that file.

Reworked later: the step-back lesson. Until then the board drew a1 light and h1 dark, so its "light-squared bishop"
made no sense on screen. The colors are fixed in `lib/board.js`, and the walkthrough now checks them. The lesson
gained a step that asks which White piece can't reach the dark-square targets. It also got board-checkable wrong
options (g6, e7 in place of a6, which the book later calls weak) and the book's notes on 17.Qe3 and the material
after 23.a5.

## 1. Scope

| | Book pages | PDF pages* | Diagrams |
|---|---|---|---|
| Lessons | 31–51 (summary 50–51) | 45–65 | 20–38 |
| Knights tests 1–9 | 52–53 | 66–67 | 39–47 |
| Answers to tests 1–9 | 431–443 | 445–457 | 39–47 again, plus 41a, 43a, 45a |

\* PDF page = book page + 14 (the uploaded PDF of the 4th edition).

That's 19 teaching diagrams, 9 test diagrams and 9 worked answers. The other two chapters of Part Two (Bishops,
Bishops vs. Knights) are out of scope; section 8 says where they'd fit later.

## 2. What the chapter teaches

The chapter's arc: knights are scary → what makes them tick → how to use them → how to fight them → the
step-back boogie. Every lesson below comes from these pages.

**Knights are tricky (pp. 31–34).** Diagram 20: a 1-minute game where Black's lone knight eats everything
(63…Nf2 … 78…Nxc4, "DOH!"). Diagrams 21–22, Anand–Ivanchuk, World Blitz 2007: Anand misses
29.h7+ Kg7 30.Nde6+! fxe6 31.Nxe6+ Kh8 32.Nxc7, plays 29.Ndf3??, and Black's knight goes …Nh5, …Nf4, …Ne2, …Nd4
and …Nf3, forking both rooks. The book's point: don't believe books that say bishops are a bit more valuable.

**What makes a knight tick (pp. 34–37).** The book marks each point "Advantage Knight!" or "Advantage Bishop!":
- Worth about 3, like a bishop. Minor pieces are an imbalance of their own.
- Best blockader of passed pawns: it loses no mobility in front of the pawn (Diagram 23; the bishop on d7 only
  defends, the knight on f5 hits e6 and g6, and White's king walks in: 1.Kb4 Be8 2.Ka5 Ke7 3.Kb6 Kd7 4.Kb7, then c6).
- Short-range: "The Bishop is the King of distance" (Diagram 24: the knight needs four moves to hit a6, Ng4–e5–d3–c5;
  the bishop needs one, Be2 or Bb7).
- Jumps over pieces; can reach squares of both colors; does well in closed positions (Diagram 25: Nd3, then Nxc5
  hits a dark pawn, a light-square bishop and defends a light-square pawn at once).
- Craves advanced support points: safe squares no enemy pawn can easily challenge.
- **The rank ladder** (rule of thumb): 1st/2nd rank, defensive, worse than a healthy bishop (Diagram 26, Nf1
  guards h2); 3rd rank, flexible workhorse with central influence (Diagram 26, Nc3 presses d5 and supports e4);
  4th-rank support point, strong in defense and attack (Diagram 27); 5th rank, a potent weapon usually better than a
  bishop (Diagram 28); 6th rank, an "Octopus", at times stronger than a rook (Diagram 29); 7th/8th, diminishing
  returns, usually a tactical raid.

**Using knights (pp. 39–43).**
- March the knight calmly to its post, even if that takes two or three moves. Diagram 30
  (Nepomniachtchi–Brynell): the game's 1.Bc1 (threatening f5) achieved nothing; 1.Nc3 with Ne4, "the Promised
  Land", needs no calculation at all. PHILOSOPHY box: chess is a team game, so make every piece join in.
- If your knight is bad, fixing it is your job. Diagram 31 (Topalov–Ivanchuk): the "goat" on b6 has no future
  and a4/c4 are poison, so 19…Nd7! (the only knight move that doesn't lose a piece; it frees the queen to hit c2),
  20.Ra2 Nb8!, 21.0-0 Nc6, 22.Qd2 Qb6+! 23.Kh1 Qa5! 24.Qxa5 Rxa5, and Black has all the chances. The mental shift
  from "I'm doomed!" to "I must fix this!" PHILOSOPHY box: if a minor piece isn't earning its keep, put it to work.
- Knowledge + awareness + willpower. Diagram 32 (Roiz–Balogh): Knights love the 5th/6th ranks; c6 is a hole once
  Black's light bishop goes; f5 is an outpost too. 11.Nd4! targets both; 11…0-0 12.e5! Bxg2 13.Kxg2 Nd5 14.Nc6
  ("A Godzilla of Knights!"), and later 20.Nd8!, a rare useful 8th-rank jump (double threat Nf7+ and Qxa8).

**Fighting knights (pp. 43–48).**
- **Anti-Knight Strategy**: knights lose their pop if you take away (or deny access to) all their advanced
  support points. Diagram 33 (Silman–F.R., training game): holes on f5 and f4, but Black's knight can never reach
  f4 (e6 and g6 are poison). RULE box: "A hole isn't a problem if the enemy pieces can't reach it." White also put
  the "bad" bishop on a4, outside the chain, and builds Alekhine's Gun on the b-file (1.Rb3 … 5.Qb1 … 11.Bd2, 1-0).
- Knights can be dominated:
  - by a bishop (Diagram 34: 1.a5 Nc6 holds, but 1.Bd5! cages the knight and the a-pawn queens);
  - entombed by enemy pawns (Diagram 35: 1…g4 2.Ng1 f3!, and knight and king share a tiny cell);
  - trapped by its own pawns (Diagram 36: a piece up for a pawn, White loses the king race);
  - starved of jump-off squares (Diagram 37, Galkin–Romanov: 26.b4! keeps the b7-knight out of c5).

**The step-back boogie (pp. 48–49).** Diagram 38 (Silman–Montchalin): potential targets on b6, c5 and e5.
The light bishop can't help; the knight would be "a tower of strength" on c4 and the queen best on c3. So
16.Nb1!!: the knight frees c3 for the queen and heads for c4 via a3 or d2. A piece is only happy on a square where
it helps the overall plan. The book adds that 19.a5! (instead of the game's 19.Bf1) was thematic.

**Summary (pp. 50–51)** repeats the traits and the ladder, and adds two points: if a square calls to your knight,
get it there by any route (forward, backward, sideways); and a knight "nicely developed" on the 3rd rank isn't
necessarily doing anything.

### The nine tests (answers pp. 431–443)

| # | Diagram, level | Game | Book answer | What it tests |
|---|---|---|---|---|
| 1 | 39, 1200–1600 | 0404it–RR, postal 2008 | 1.g6! (then 2.Ne1!) | entombing a knight; the book coins "Vestigial Knight"; then improving your worst piece |
| 2 | 40, 1800–2000 | Szelag–Radjabov 1999 | 22…Nb8! | a retreat that hits a defender (…Nc6 chases the d4-rook, f4 falls) |
| 3 | 41, 2000–2200 | lecture position | 1…Bxe5! 2.dxe5 c5 | giving up the two bishops for a blockading knight on e6 |
| 4 | 42, 1600–1800 | girl-brain–Brooklyn 2007 | 1.Rfe1! | holes on d4/d5; free the d2-knight for Nb1–c3–d5 (the game's 1.Bc3? took c3 away) |
| 5 | 43, 1900–2200 | Silman–Booth 1987 | 1.Nb1! | keep an Octopus on c4 after …Nb6 (Nbd2) |
| 6 | 44, 1900–2200 | Benjamin–Silman 1979 | 24.Nc8! | a tactical 8th-rank jump (undefended d7-rook), then 27.g4! |
| 7 | 45, 2000–2200 | Xie Jun–Larsen 1994 | 12.Qc4! | stop …Nc5 first, then Nd2–c4 toward the holes on b6/d6 (after 12.Nd2 Nc5, Black is fine) |
| 8 | 46, 1400–1800 | Tal–Soloviev 1955 | 13.d5 | a pawn takes e6 from the knight and closes the center for h4–h5 |
| 9 | 47, 1800–2000 | Fischer–Ibrahimoglu 1970 | 18.Nb1! | another step back, to c3, eyeing b5 and d5 |

## 3. Positions

Part One's audit found a diagram with a missing pawn, so every position gets checked against the print before any
lesson text is written.

### 3.1 Inventory

"Verified" means: the book's game score was replayed with `lib/chess.js` (all moves legal, including every
continuation the lessons use) and the resulting position was compared square by square with the printed diagram.

| Diagram | Page | To move | Source | FEN | Status |
|---|---|---|---|---|---|
| 20 | 31 | Black | ICC 1-minute game | in `chapters/part2.js` | copied from the diagram, verified |
| 21 | 32 | White | Anand–Ivanchuk 2007 | `4r1k1/1br2p2/p4npP/1p2p1N1/3NP2R/P2P4/1P5P/1K1R4 w - - 0 29` | verified |
| 22 | 33 | White | same game, after 35…Nf3 | `2b1r2k/2r2p2/p5pP/1p6/4P1NR/P2P1n2/1P3N1P/1K2R3 w - - 5 36` | verified (also as Diagram 21 + `pre` moves) |
| 23 | 36 | White | constructed | in `chapters/part2.js` | copied from the diagram, verified |
| 24 | 36 | not given | constructed | in `chapters/part2.js` | copied from the diagram, verified |
| 25 | 37 | Black | constructed | in `chapters/part2.js` | copied from the diagram, verified |
| 26 | 37 | White | no game given | in `chapters/part2.js` | copied from the diagram, verified |
| 27 | 38 | not given | no game given | in `chapters/part2.js` | copied from the diagram, verified |
| 28 | 38 | not given | no game given | in `chapters/part2.js` | copied from the diagram, verified |
| 29 | 39 | not given | no game given | in `chapters/part2.js` | copied from the diagram, verified |
| 30 | 39 | White | Nepomniachtchi–Brynell 2007 | in `chapters/part2.js` | copied from the diagram, verified |
| 31 | 40 | Black | Topalov–Ivanchuk 2008 | `r1r3k1/1pq2ppp/1n2p3/1p1pP3/3Q1P2/PP6/2P1B1PP/R3K2R b KQ - 1 19` | verified |
| 32 | 42 | White | Roiz–Balogh 2007 | `r2qk2r/pbp1bppp/1p3n2/2n5/4P3/2N2NP1/PP3PBP/R1BQ1RK1 w kq - 1 11` | verified |
| 33 | 44 | White | Silman–F.R. 2004 | in `chapters/part2.js` | copied from the diagram, verified |
| 34 | 45 | White | constructed | in `chapters/part2.js` | copied from the diagram, verified |
| 35 | 46 | Black | constructed | in `chapters/part2.js` | copied from the diagram, verified |
| 36 | 47 | White | constructed | in `chapters/part2.js` | copied from the diagram, verified |
| 37 | 47 | White | Galkin–Romanov 2007 | `2r2qk1/1nrb1p1p/pb1p2p1/1p1Pp2n/4P3/PP1BNNPP/3BQP1K/1R3R2 w - - 9 26` | verified |
| 38 | 48 | White | Silman–Montchalin 1985 | `r1b1nr2/4ppkp/pp1q2p1/2pPp3/P3P3/2N5/1PPQBPPP/R3R1K1 w - - 0 16` | verified |
| 39 (T1) | 52 | White | 0404it–RR 2008 | in `chapters/part2.js` | copied from the diagram, verified |
| 40 (T2) | 52 | Black | Szelag–Radjabov 1999 | `5rk1/1b1n2pp/p3pr2/1p1p4/3R1P2/P1N2R2/1PP1B1PP/7K b - - 2 22` | verified |
| 41 (T3) | 52 | Black | lecture position | in `chapters/part2.js` | copied from the diagram, verified |
| 42 (T4) | 52 | White | girl-brain–Brooklyn 2007 | in `chapters/part2.js` | copied from the diagram, verified |
| 43 (T5) | 53 | White | Silman–Booth 1987 | in `chapters/part2.js` | copied from the diagram, verified |
| 44 (T6) | 53 | White | Benjamin–Silman 1979 | `r5k1/pp1rb1pp/3N2b1/2p1B3/5P2/1P3K2/P5PP/R2R4 w - - 4 24` | verified |
| 45 (T7) | 53 | White | Xie Jun–Larsen 1994 | `r1b2rk1/1p1nqpbp/2p2np1/p3p3/P3P3/2NQBN1P/1PP1BPP1/R4RK1 w - a6 0 12` | verified |
| 46 (T8) | 53 | White | Tal–Soloviev 1955 | `r1b1rnk1/1p2qpbp/p1pp1np1/4p3/2PPP1P1/1QN1BPN1/PP5P/1K1R1B1R w - - 2 13` | verified |
| 47 (T9) | 53 | White | Fischer–Ibrahimoglu 1970 | `3rnrk1/2qn1pbp/1p4p1/2p1p3/4P3/4B1PP/1PPNQPB1/R4RK1 w - - 0 18` | verified |

The other 17 were copied from 300-dpi crops and checked twice: the book's lines from each diagram replay legally
(31 moves from Diagram 20, 21 from Diagram 33, 23 from Diagram 43), and a proof sheet put each book crop beside a
board drawn from the FEN for a square-by-square comparison. The crops stay out of the repo. Diagram 24 prints no side
to move; it's set to White, whose moves the book describes. Diagrams 27–29 print X marks on the squares the knight
controls; the lessons show them as board marks.

### 3.2 OCR traps

The PDF is a scan, so the extracted text has systematic errors. Real examples from this chapter:
- b↔h: the text says "1.Kh4 Be8 2.Ka5 Ke7 3.Kh6" for Diagram 23; the book prints 1.Kb4 … 3.Kb6. Also "6.Bh5+" for
  6.Bb5+, "22…Qh6+" for 22…Qb6+, "Khl" for both Kh1 and Kb1.
- f↔£/B: "N£3" and "NB" are Nf3; "1.KB" is Kf3.
- l↔1 and I: "l.g6", "Rdl", "Rel".
- S↔5/8, e↔c: "2S…" is 28…; "RefS" is Rcf8; "ReS" can be Re8 or Rc8.

Every move used in a lesson gets checked against the printed page, not only the extracted text. The validator then
catches anything illegal.

## 4. Course design

### 4.1 Principles (as in Part One)

- **The book is the source of truth** for positions, moves, alternatives and explanations. Stockfish only catches typos
  and answers moves the lesson doesn't cover; where it disagrees with the book, keep the book. Anything not in the
  book gets flagged before it goes in.
- **Ask before telling**: each lesson opens with a question on the board.
- **Paraphrase**, with only short quotes. Keep Silman's coined terms, because they're the vocabulary the chapter
  teaches: Octopus, support point, Anti-Knight Strategy, step-back boogie, entombed, Vestigial Knight.
- The book's RULE and PHILOSOPHY boxes become short callouts in the lesson they belong to.
- `wrong` moves with written feedback only where the book itself refutes the move. Annotation marks (!, ?) only
  where the book prints them.

### 4.2 Lessons

Six lessons and a test, in the book's order. About 35–40 steps plus 9 test questions (Part One has 74 steps in 14
lessons).

**1. `knight-tricks` · Psychopaths of the chessboard** (pp. 31–34; Diagrams 20–22)
- read: knights as clowns with a psychopath behind the grin (paraphrased).
- line: Diagram 20, the 1-minute binge, 63…Nf2 … 78…Nxc4.
- move: Diagram 21, find what Anand missed: 29.h7+ (reply …Kg7), 30.Nde6+! (…fxe6), 31.Nxe6+ (…Kh8), 32.Nxc7.
  `wrong`: 29.Ndf3?? (the game), refuted by 29…Nh5!
- line: the game, 29.Ndf3?? Nh5! 30.Rg1? Kh8 … 35…Nf3 (Diagram 22) 36.Nf6 Rd8 37.Nd5 Rb7, 0-1.
- read: the moral. Knights deserve full respect.

**2. `knight-traits` · What makes a knight tick** (pp. 34–37; Diagrams 23–25)
- sort: the trait list into "Advantage knight" / "Advantage bishop", exactly as the book labels them.
- choice (multi): Diagram 23, what is the blockading knight doing that the bishop can't? (It still attacks e6 and g6.)
- line: 1.Kb4 Be8 2.Ka5 Ke7 3.Kb6 Kd7 4.Kb7, then c6.
- choice: Diagram 24, how many moves does the knight need to attack a6? (4) And the bishop? (1)
- square: Diagram 25, which Black pawn is doomed? (c5) Then line: 1…a5 2.Nd3 a4 3.bxa4 Bd7 4.Nxc5, which hits
  both colors at once.

**3. `knight-ranks` · Up the ladder** (pp. 35–39; Diagrams 26–29)
- read: the rank ladder.
- choice: Diagram 26, which knight does defensive work (f1) and which is the workhorse (c3), and why.
- choice (multi): Diagram 27, what the 4th-rank knight does (defends squares behind it, eyes b5/c6/e6/f5,
  blockades the isolated d-pawn, can join an assault on d5).
- choice (multi): Diagram 28, which deep squares the e5-knight eyes (c6, d7, f7, g6), and why Black's knight can't
  settle on d5 (c3–c4).
- read with views: Diagram 29, the Octopus, and the book's two winning plans as arrows
  (Ra3, Rda1, Qa2, axb5; or Ne4–f6, Rd6).

**4. `knight-posts` · March it to the post** (pp. 39–43; Diagrams 30–32)
- square: Diagram 30, where does the e2-knight belong? (e4)
- move: 1.Nc3. `wrong`: 1.Bc1 (the game: 1…Rh8 2.Rg4 Ng7 and Black holds). `after`: 1…Bb7 2.Ne4 Bxe4 3.dxe4 Rg8 4.f5.
  PHILOSOPHY callout: team game.
- move: Diagram 31, Black to move, find the only knight move that doesn't give away a piece: 19…Nd7! (reply 20.Ra2),
  then 20…Nb8!
- line: 21.0-0 Nc6 22.Qd2 Qb6+! 23.Kh1 Qa5! 24.Qxa5 Rxa5. read: "I'm doomed!" vs. "I must fix this!"
- move: Diagram 32, 11.Nd4! (targets c6 and f5).
- line: 11…0-0 12.e5! Bxg2 13.Kxg2 Nd5 14.Nc6 … 19…Bf8. move: 20.Nd8!
- read: knowledge + awareness + willpower.

**5. `anti-knight` · Anti-Knight strategy** (pp. 43–48; Diagrams 33–37)
- square: Diagram 33, the hole Black's knight can never reach (f4; f5 is White's). RULE callout.
- line: Alekhine's Gun, 1.Rb3 Bxa4 2.Nxa4 … 5.Qb1 … 11.Bd2, 1-0.
- move: Diagram 34, 1.Bd5! `wrong`: 1.a5 (1…Nc6 2.a6 Kf6 3.Bd5 Na7 stops the pawn, the book's line). Line to 4.a7.
- move: Diagram 35, Black: 1…g4 (reply 2.Ng1), then 2…f3!
- line: Diagram 36, the knight jailed by its own pawns, 1.Kc1 … 11…f1=Q.
- move: Diagram 37, 26.b4!

**6. `step-back` · The step-back boogie** (pp. 48–51; Diagram 38)
- choice (multi): Diagram 38, White's targets (b6, c5, e5).
- square: which White piece can never attack the targets? (the light-squared e2-bishop; the targets are dark).
  Carries the p. 48 knowledge/awareness/willpower paragraph.
- square: the knight's dream square (c4); then the queen's (c3).
- move: 16.Nb1!!
- line: 16…Qf6 17.Qc3 Nd6 18.Nd2 e6 19.a5! (labelled as the book's improvement on the game's 19.Bf1).
- read: the summary's two added points (a square calling your knight; "nicely developed" isn't enough).

### 4.3 The Knights test

One graded step per book test, one try, as in Part One's chapter test, followed by a `results` step.
- Every test is a **move** step: `ok` is the book's move; `wrong` only where the book refutes an alternative
  (Test 3: 1…Qe8, which the book calls a mistake because of 2.Nac4; Test 4: 1.Bc3?; Test 7: 12.Nd2 Nc5
  13.Qc4 b6 14.Bxc5 bxc5 15.Nb3 Nd7, when Black is fine).
- The question shows the book's level ("[1600–1800] White to move."), so a 1400 knows when a test is meant to be hard.
- `after.text` paraphrases the book's answer: the idea, the key follow-up moves and, where it teaches something, the
  "Explaining the Rating Spread" note. The long game continuations stay out.
- `ref` (the lesson to review if missed): 1→anti-knight, 2→knight-posts, 3→knight-traits, 4→knight-posts,
  5→step-back, 6→knight-ranks, 7→step-back, 8→anti-knight, 9→step-back.

## 5. App changes

The engine and step types need nothing new. Small changes only:
1. `chapters/catalog.js`: add `src: 'chapters/part2.js'` to Part Two. The chapter file registers `part2` ("Minor
   Pieces") with the Knights lessons. Progress is keyed by module id and step index (`knight-posts:3`), so the
   Bishops lessons can be appended later without disturbing saved progress.
2. Labels: the panel calls every test "Chapter test", and the results step says "You're ready for the next part".
   Add an optional module `label` (e.g. "Knights test") and make the results message neutral. A few lines in
   `lib/engine.js` and `lib/steps/results.js`.
3. A callout style for the RULE/PHILOSOPHY boxes (CSS only).
4. README: say Part Two's Knights chapter is built.

## 6. Build steps

1. Transcribe the 17 remaining diagrams; proof sheet; fix until every one matches the print.
2. Write `chapters/part2.js` (lessons 1–6 and the test) and the app changes in section 5.
3. `node tools/validate.js chapters/part2.js` (structure, FENs, every move legal).
4. `node tools/validate.js --engine chapters/part2.js`: review each warning against the book; keep the book's version.
5. `node tools/walkthrough.js http://localhost:8765/ part2` (solves every step through the UI).
6. Push and open one PR; review on its Pages preview.

## 7. Things to flag while writing

- **Engine disagreements are expected**, mostly `·` notes on quiet moves (16.Nb1!!, 1.Nb1!, 18.Nb1!, 1.Nc3). The
  explanation has to carry the argument; don't change book moves to match the engine.
- **Test 1 has other good moves.** The book says White "had the choice of several good moves" but 1.g6 makes the
  nicest impression. In a one-try test, a learner who plays another good move is marked wrong (the engine verdict
  would then say it was also good). Accepting only 1.g6 is the default here.
- **The book quotes other people** (Jesse Kraai in Test 1, Joel Benjamin's book in Test 6, an IM friend in
  Topalov–Ivanchuk). Keep attributions when paraphrasing.
- Tests 3, 5, 6 and 7 are rated 1900–2200 by the book. Showing the level is the mitigation.

## 8. Later chapters of Part Two

The same file grows: Bishops (pp. 54–76; Diagrams 48–72; Tests 10–16, answers pp. 443–455) and Bishops vs. Knights
(pp. 77–106; Diagrams 73–106; Tests 17–28, answers pp. 455–476) become further modules of `part2.js`, each with its own test.
Once there are three groups, the lesson strip will want group labels; that change can wait until then.

## 9. Decisions

1. Ship the Knights chapter as Part Two in the picker and grow it later (recommended), rather than a separate entry.
2. The test is the book's nine tests (recommended), rather than app-made questions as in Part One.
3. Test 1 accepts only 1.g6 (default), or also other moves the engine rates as good.
