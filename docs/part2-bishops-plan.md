# Bishops chapter: research and course plan

Plan for the second chapter of Part Two ("Minor Pieces") of *How to Reassess Your Chess* (4th ed.):
**"Bishops / Speed Demons of the Diagonals"**.

**Status: built** as six modules and the `bishops-test` module, appended after `knights-test` in `chapters/part2.js`
(42 lesson steps and 7 tests). All 25 positions are verified: the 11 from game scores, the 13 copied from the
diagrams (each with every book line replaying from it, and a square-by-square proof sheet), and Diagram 54,
replayed from Diagram 53 through Silman's analysis. The six decisions in section 8 were taken as recommended.

Where the build differs from section 4:
- Lesson 1 asks why all four bishops are reasonably active (the fluid center) instead of how the e7-bishop could
  come alive; that answer is in the first question's feedback.
- Lesson 2's closing bridge ("active isn't enough") opens lesson 3 instead, and lesson 3's separate Diagram 54 step
  became the comment on 12…Bc6 in the analysis tab.
- Diagram 65 (no rooks) is its own line step, since a line's tabs share one position.
- Test 11 counts four factors as correct; the fourth (keeping pieces on, so the bishop attacks what White's can't
  defend) is the book's own point about opposite bishops.
- `tools/walkthrough.js` now goes on past a test's results step, since Part Two has a test in the middle.

## 1. Scope

| | Book pages | PDF pages* | Diagrams |
|---|---|---|---|
| Lessons | 54–74 (summary 74) | 68–88 | 48–65 |
| Bishops tests 10–16 | 75–76 | 89–90 | 66–72 |
| Answers to tests 10–16 | 443–455 | 457–469 | 66–72 again, plus 67a, 68a, 69a, 70a, 72a |

\* PDF page = book page + 14 (the uploaded PDF of the 4th edition; checked by eye on book p. 54 = PDF 68).

That's 18 teaching diagrams, 7 test diagrams and 7 worked answers. The answers' extra diagrams (67a etc.) are
positions inside the answer lines and need no FEN of their own. The third chapter of Part Two, Bishops vs. Knights
(pp. 77–106; Diagrams 73–106; Tests 17–28, answers pp. 455–476), is out of scope and gets its own plan.

## 2. What the chapter teaches

The chapter's arc: drop "good/bad" for three kinds of bishop (Active, Useful, Tall-Pawn) → how to make a bishop
active → why useful beats pretty → the Tall-Pawn and its cures → bishops of opposite colors.

**Introduction (p. 54).** Knights hop; bishops are Formula 1 racecars that cross the board in one move. Silman no
longer uses Good (center pawns on the other color) and Bad (center pawns on the bishop's color): "bad" bishops can be
active and strong, or vital defenders. So the book calls a bishop:
- **Active**: outside the pawn chain and/or on a reasonably clutter-free diagonal (pieces aren't clutter).
- **Useful**: doing an important defensive or dynamic task. It can be ugly, but losing it would hurt.
- **Tall-Pawn**: no useful function and trapped behind its own pawns, an overgrown pawn that can't promote.

**The Active Bishop (pp. 54–58).**
- Diagram 48 (constructed, Black to move): White's c4-bishop (f1–a6 and a2–g8) and c1-bishop (c1–h6) and Black's
  c8-bishop (c8–h3; the d7-knight isn't clutter, it can step aside) are active. Black's e7-bishop is blocked by d6,
  but it eyes d8–h4 and supports d6, so it's far from a Tall-Pawn, and it comes alive after …d6–d5 (f8–a3) or after
  dxe5 …dxe5. The center is fluid, so all four are reasonably active, until 1…c5? (bad for the e7-bishop, and d5
  becomes a hole) 2.d5? (plugs the hole and blocks the c4-bishop: "self-defeating"). Instead 2.dxe5 Nxe5 3.Nxe5
  dxe5 4.Qe2 leaves Black the d5-hole and a reduced e7-bishop, while White's c4-bishop is "a real fire breather"
  on a2–g8.
- Two RULE boxes (p. 56): *bishops are usually strongest in open positions; the fewer pawns in the way, the greater
  the scope*; and *every time you move a pawn, check how it affects your bishops*. An inactive bishop stays inactive
  unless you do something about it: knowledge plus willpower.
- Diagram 49 (MrSchlock (1732) – purplecoyote (1646), Internet 30 minute 2006; no score): the student's own
  thinking ("Not this time!"). 1.c5! sacrifices a pawn so the e2-"slacker" can jump to c4, and opens the d-file
  for the doubled rooks. 1…dxc5?? 2.Rd7 Qe8 3.Bc4 Rb8 4.Qf6 b5 5.Be6, resigns: "from a useless lump of wood on e2
  to a slayer of all things on e6". Black had to try 1…Rad8 2.cxd6 Rxd6 (2…Nxd6 3.Qd4 a6 4.Bc4+ Nxc4 5.Qxd8 Rxd8
  6.Rxd8+ Kf7 7.R1d7) 3.Rxd6 Nxd6 4.Qd4 Nf7 (4…Rd8 5.Bc4+) 5.Qxa7 Ne5 (5…Rd8 6.Rxd8+ Nxd8 7.Qd4 h5 8.Qb6 Kg7
  9.b4 Qd7 10.a4 Qd2 11.Bf1) 6.Ba6 (else 6.Rd5) 6…Rf7 7.Qb8+ Kg7 8.Bxb7 Qc7 9.Qxc7 Rxc7 10.Bd5 Rc2 11.b4 Nd3
  12.Bb3, and White is winning.
- Two more traits of an active bishop: it stops passed pawns from a distance, and it's a "catapult" for its queen.
  Diagram 50 ("Ruler of the b1–h7 diagonal", White to move; "highly exaggerated"): the g6-bishop stamps the whole
  b1–h7 diagonal, nothing may safely step there, and 1.d6 walks in to queen. Diagram 51 ("Catapult", White to
  move): 1.Qe4! sets up the queen behind the bishop to land on h7 ("riding the Bishop's vapors"; Silman avoids the
  word "battery"). 1…f5 (1…g6 2.Bxh6 Nxe5 3.Qxb7 Nxd3 4.Qa6 Nb2 5.Bxf8 Bxf8 6.Rfb1) 2.exf6 e.p. Rxf6 3.Re1 Na5
  (3…Qd7 4.Qh7+ Kf7 5.Bg5! hxg5 (5…Rxf3 6.Bg6+ Kf8 7.Qh8 mate) 6.Nxg5+ Ke8 7.Qg8+, and 7…Rf8 8.Nxe6 Rxg8 9.Bg6
  or 7…Bf8 8.Nxe6) 4.Qh7+ Kf7 5.Bg5! Qg8 (5…hxg5 6.Nxg5+ Ke8 7.Nxe6 Rxe6 8.Qg8+ Kd7 9.Qxe6+ Kc7 10.Qxe7+)
  6.Bxf6 Qxh7 7.Bxh7 Bxf6 8.Be4, and Black lacks compensation for the Exchange.

**The Useful Bishop (pp. 58–62).** An active bishop may only rule unimportant real estate; the dream bishop is both
useful and active.
- Diagram 52 (A. Volokitin – Y. Pelletier, Biel 2005; score given): White's e3-bishop eyes g1–a7 (blocked: "the
  b6-pawn is a rock") and c1–h6 (irrelevant), while d6 "is screaming for the Bishop's attention". After 26 minutes,
  11.Bc1!, heading for a3 and d6. 11…e5! (stops e4–e5 ideas and chases the queen) 12.Qd2 0-0 13.Ba3 Re8 14.Bb5,
  and 14…Re6! 15.c4 Bb7 16.0-0-0 was about equal; the game went 14…a6 15.Bd6 Qa7 16.Bc4 b5 17.Bb3 Bb7 18.0-0-0
  a5 19.a3 Rac8 20.g4 Rc6 21.g5 Nh5 22.Bxe5 Qc5 23.Qxd7 Qxe5 24.Bxf7+ Kf8 25.Bxe8 Rc7 26.Qd8 Qf4+ 27.Kb1 Rc8
  28.Qb6, 1-0. Worse were 11…Qc5? 12.Qxc5 bxc5 13.Ba3 d6 14.0-0-0 Ke7 15.e5 dxe5 16.Bxc5+ Ke8 17.Bb5+ Bd7
  18.Rxd7 Nxd7 19.Rd1 Rd8 20.c4 (Volokitin's analysis: "with the idea of Ba4, Ba3, c5 and c6 and wins") and
  11…Bb7? 12.Ba3 Rc8 13.c4 Ba6 (13…e5 14.Qd6 or 14.Qd2) 14.e5 Ng8 15.Bd3! Bxc4 16.0-0 Bxd3 17.cxd3 (sample line
  17…Ne7 18.Rac1 Nc6 19.Qe4 Qd8 20.d4).
- RULE box (p. 60): *an active bishop might look good, but a useful bishop trades style for substance and addresses
  the deeper (dynamic and defensive) needs of the position*.
- Diagram 53 (Gamera16 (1827) – MrSchlock (1732), Internet 30 minute 2006; no score; White to move): White's bishop
  dominates b1–h7, e6 is weak and e5 is "a gaping wound", yet White isn't better: d4 is loose, …Rxf3 threatens to
  shatter White's king, and the active bishop helps with none of it, while Black's "despised mutant on d7"
  single-handedly keeps e6 intact ("one Bishop is holding off two enemy Rooks"). Once e6 is safe it can come out via
  …Bb5, …Ba4, …Bd7–e8–g6 or …Bd7–e8–h5. White can avoid …Rxf3 with 1.Re3 or 1.Ne5, but 1.Re3 Rxf3! 2.Rxf3 Rxf3
  3.Be2 Rxf2 4.Kxf2 Qh4+ 5.Kg1 Qxd4+ 6.Qxd4 Nxd4 gives Black two good center pawns for the Exchange. So 1.Ne5 Nxe5
  (not 1…Nxd4? 2.Bg6 Nxe2+ 3.Rxe2) 2.Rxe5 (2.dxe5 fills the hole, makes d5 a passer and blocks both rooks) 2…Qh4
  3.R1e2 Qf4 4.R5e3 Qg5 5.g3 Qh5 6.Kh2. **From here the book's line is analysis:** the game went 6.f4 Qxh3??
  (6…g5 was correct) 7.Rh2 Qg4 8.Rh4, 1-0 (MrSchlock: "I'm going to vomit"). The analysis: 6…e5 7.dxe5 (not
  7.Rxe5?? Qxh3+ 8.Kg1 Bg4) 7…Qxh3+ 8.Kg1 d4 9.Re4 (9.e6 dxe3 10.exf7+ Rxf7 11.Rxe3 Bc6 12.Be4 Bxe4 13.Rxe4 Qf5, =)
  9…Rf3 10.Bc4+ Kh8 11.Qe1 d3 12.Rd2 Bc6 (Diagram 54): "Once a useful defender, now black's Bishop has morphed into
  a fierce attacker!" 13.Rh4 Qf5 14.Bxd3 Rxd3 15.Rf4 Qh3 16.Rxf8+ Kh7 17.f3 Rxd2 18.Qxd2 Qxg3+ 19.Qg2 Qe1+, ½-½.

**The Tall-Pawn (pp. 62–68).**
- The worst case is an entombed bishop: the side that has it plays, in effect, a piece down. Diagram 55
  (constructed, Black to move): Black's only way to get the king to e2 is 1…c3!, making the a-pawn an outside
  passer. 2.bxc3+ Kc4 3.Bg1 (3.Kb2 a3+ 4.Kxa3 Kxc3 5.Ka4 Kd3 6.Kb4 Ke2 7.Bg1 Kf1, 0-1) 3…a3 4.Bh2 a2 5.Kb2 a1=Q+
  6.Kxa1 Kxc3 7.Kb1 Kd2 8.Bg1 Ke2 9.Kc1 Kf1 10.Kd2 Kxg1 11.Ke3 Kg2, and f2 falls.
- Diagram 56 (Daniel S (1658) – Gong, ICC 2007; score given), the most common entombment, from the Botvinnik English:
  17.f6 forces the bishop to h8 "like someone that's buried alive"; 17…Bh8 18.Bf3 Nf4 19.Bxf4 exf4 20.Nexf4 Ne5
  21.Ne7+, 1-0.
- The usual Tall-Pawn is simply blocked by its own pawns. Diagrams 57–58 (A. Grischuk – C. Bauer, Port Barcares
  2005; score given): the g6-bishop can't come out on h5 (White's queen) and escaping to f7/e8 via …f7–f6 would make
  e6 a weak target. 16.Ng2 (stops …Bxh4, heads for f4, prepares h2–h4–h5) Nd5 17.Nf4 0-0-0 18.Rfe1 (eyes e5, rules
  out …f7–f6) Nxf4 19.Bxf4 Bd6 20.Bxd6 Qxd6 21.Re5 (prepares to double, stops …c6–c5; White kills counterplay first,
  then prepares the queenside break) 21…Kb8 22.Bc4 (makes way for the b-pawn) Rhe8 23.Rae1! ("Access denied!") Re7
  24.b4 Rc7? (Silman recommends 24…Rde8 25.Qf4! f6! 26.Rxf5! (not 26.Rxe6? Qxf4 27.gxf4 Rxe6 28.Rxe6 Rg8 29.Kf1 Bf7)
  26…e5 27.dxe5 fxe5 28.Qh6 Rd7 29.Rf3 e4 30.Rfe3 Rf8: a pawn down, but "an active army always gives you at least
  some fighting chances") 25.h4 h5 (Diagram 58, "A classic Tall-Pawn on g6") 26.a4, missing 26.Bxe6! f4 (26…fxe6
  27.Rxe6) 27.Bh3 fxg3 28.Qxg3, winning. 26…Qf8 27.Qf4 (freezes f5, aims down h2–b8, denies h6) Rdc8 28.Bf1 Bh7
  29.Be2 Bg6 30.Bf3 Ka8 31.b5 Qa3 32.a5 cxb5 33.Rxb5 a6 34.Rxb7 Rxb7 35.Rb1 Qe7 (35…Rcb8 36.Qc7) 36.Rxb7 Qxb7
  37.Bxb7+ Kxb7 38.Qd6 Rc6 39.Qb4+ Kc8 40.f4, 1-0, with the g6-bishop "alone and forgotten". Moral: only put your
  pawns on your bishop's color if the bishop can get outside the chain or is useful inside it.
- The three cures (p. 66): get your pawns off the bishop's color; get the bishop outside the chain; exchange it for an
  enemy bishop or knight.
- Diagrams 59–60 (Daniel S (1823) – metapuff (1938), ICC 2007; score given): both sides ignore the cures. 13…Re8 is
  meant to answer Bh6 with …Bh8, but Black should welcome the trade: the g7-bishop is a Tall-Pawn. RULE box (p. 66):
  *don't hesitate to exchange your bad pieces for the opponent's good ones*. White fails too: 14.Rac1, when 14.Bh3 was
  correct (outside the chain; it also stops …Ng4 after f2–f4 and keeps Black's rook off the c-file). 14…Qb6 15.f4
  (15.Bh3) Nd7 (better 15…Ng4, heading for e3) 16.f5 (16.Bh3 still) f6 17.Bh6?? (Diagram 60). "Both sides are
  getting solid Fs in Bishops 101." From the position before it, White had to play 17.fxg6, a piece sacrifice to
  unlock h3–c8: 17…fxg5 18.gxh7+ Kh8 (18…Kxh7 19.Rf7 Qd8 20.Rc7 Qxc7 21.Qxg5) 19.Rf7 Qd8 20.Bh3 Nc5 21.b4 Na6
  22.Bc8!! Rxc8 23.Rxc8 Qxc8 24.Qxg5; 17…hxg6 18.Bh3; 17…Qd8 18.gxh7+ Kxh7 19.Bh3 fxg5 20.Rf7 Re7 21.Rxe7 Qxe7
  22.Rc7 Rd8 23.Rxb7. Then 17…Bh8?? (still keeping the Tall-Pawn; 17…g5! 18.Bxg7 Kxg7 trades it, keeps White's pawn
  on f5 and turns the g2-bishop into the Tall-Pawn, with a safe king and a knight in a closed position) 18.fxg6 hxg6
  19.Bh3 (19.h4 first was probably more accurate), and the rest shows how strong a bishop outside the chain becomes:
  19…Nc5 20.b4 Na6 21.a3 Nc7 22.Qc2 Re7 23.Qd2 Nb5 24.Be6+ Kh7 25.h4 Nxa3 26.Kg2 Nb5 27.Rh1 Nc3 28.Rcf1 Qxb4
  29.h5 g5 30.Bxg5 fxg5 31.Qxg5 Rg7 32.Qf5+ Kh6 33.Qf6+ Kh7 34.Bf5+ Kg8 35.Qe6+ Rf7 36.Bh7+ Kxh7 37.Qxf7+ (37.Rxf7+
  mates) 37…Bg7 38.h6 Qb2+ 39.Rf2 Qxf2+ 40.Kxf2 Nxe4+ 41.Kg2, 1-0.
- Knowing isn't doing (p. 68): a 2150 FIDE student said "I already know all that stuff!" and never applied it. The
  cure: learn the ideas, repeat them, solve imbalance problems, and go through your own games for your minor pieces'
  "life".

**Bishops of Opposite Colors (pp. 69–73).** A bishop-vs-bishop battle between creatures in different dimensions:
they can't touch each other or defend what the other attacks, and pawns or king on the other color are out of the
"ghost-Bishop's" reach.
- Diagram 61 (constructed, "an insane position", White to move): two pawns and three pieces up, and a dead draw. White's
  dark-squared bishops can't touch c6 or g6, only the king can, and the two targets are too far apart, so Black always
  has a pass move with the king (…Kc6–d7/d5) or bishop (…Bh5–d1). 1.Ke6 Bd1 2.Kf7 Bh5 (2…Bc2?? 3.h5 gxh5 4.g6: the
  bishop has two jobs, defend g6 and never lose touch with h5) 3.Bce5 Kd7 4.Bd6 Kc6 5.Kf6 Kd5 6.Ke7 Kc6 7.Bc3 Bd1
  (7…Kd5?? 8.Kd7 Bg4+ 9.Kc7) 8.Ke6 Bg4+ 9.Kf7 Bh5 (9…Bf5?? 10.h5) 10.Kf6 Kd7, ½-½. Remove three bishops and you have
  the "quasi-truth" that opposite bishops *often* save lost endgames; many are won.
- Diagram 62 (Black to move): the same dynamics, but e6 and c6 are a step apart, so White wins (drawn if Black's
  bishop stood on a2, b3, c4 or d5). 1…Bf5 (1…Bg8 2.d5+! exd5 (2…Kxd5 3.Kd7 Bf7 4.c6 Be8+ 5.Kxe8 Kxc6 6.Ke7 Kd5
  7.Kd7) 3.e6 d4 (3…Bh7 4.Kf6) 4.Kf6 d3 5.e7 Kd7 6.c6+ Ke8 7.c7) 2.d5+! exd5 (2…Kxd5 3.Kd7, then 4.c6) 3.e6 d4
  4.Kf7 d3 5.e7 Bd7 6.Bf4, 1-0.
- If you're the side with the extra pawns, trade one of the bishops. Diagram 63 (A. Reprintsev – J. Guo, Ottawa
  2007; score given): 29.Bxe6! fxe6 30.Nf4 (threatens Ng6+, ties the king to e6) Bg7 31.a4 e5 32.dxe5 dxe5 (32…Bxe5
  33.Ng6+ and 34.Nxe5, a lost king-and-pawn ending) 33.Nd5+ Kd6 34.Kc4, 1-0. "No muss, no fuss."
- With more pieces on, opposite bishops favor the attacker. Diagram 64 (Black to move): two pawns up, the queenside
  majority frozen, but White's rook and bishop on f7 immobilize Black. 1…g6 2.g4 Bc3 3.f5 gxf5+ 4.gxf5 Bb4 5.f6 Bc3
  6.Kf5 Bb4 (it must watch b4: 6…Bb2 7.b4! axb4 8.a5) 7.e6 fxe6+ 8.Bxe6+ Kh8 9.Kg6, and mate follows. "When your
  opponent is helpless, enjoy the luxury of putting every part of your position in perfect order." Diagram 65 (the
  same without rooks, Black to move): 1…Kf8 2.f5 Ke7 and White can't win against correct defense.

**Summary (p. 74)** repeats the three definitions, both p. 56 RULEs, the useful-bishop RULE, "think twice before
placing your pawns on your bishop's color", and the three cures ("trade bad pieces for good ones"). It adds nothing
new and says nothing about opposite-colored bishops.

### The seven tests (answers pp. 443–455)

| # | Diagram, level | Game | Book answer | What it tests |
|---|---|---|---|---|
| 10 | 66, 1600–1800, Black | no source printed | 1…Bxd5 (then …Nd4). 1…Bd7? 2.f6 Bh8 3.Bh6 | damage control: give up a useful bishop rather than let it be entombed |
| 11 | 67, 1400–1600, Black | Averbakh–Tal, USSR Ch 1958 | "What factors…?": extra pawn, the bishop's grip on d4 (eyes f2, blocks the d-file), the e-file; keep pieces on. 21…Bd4 | opposite bishops favor the attacker when pieces remain |
| 12 | 68, 1400–1600, White | Sakaev–Malakhov, 60th Russian Ch 2007 | 21.e4 dxe4 22.Nxe4 Nxe4 23.Bxe4 | crack the center to wake the g2-bishop; Black's b7-bishop is a Tall-Pawn |
| 13 | 69, 1400–1600, White | Ivanchuk–Leko, Morelia 2008 | 21.Be3! | block the e-pawn so …e4–e3 can't open the h1–a8 diagonal |
| 14 | 70, 2100 and up, White | Capablanca–Corzo, Havana 1900 | 1.e6!! Bb5 2.Qxb5!! Qxb5 3.d5+; "far simpler" 1.Qc4! | free a Tall-Pawn by tactics: open a1–h8 for the b2-bishop |
| 15 | 71, 1400–1800, White | Ehlvest–Novik, St Petersburg 1994 | 1.Bc2! (then Ba4) | trade your Tall-Pawn for the opponent's active bishop |
| 16 | 72, 2100 and up, White | Aronian–Svidler, Morelia/Linares 2006 | 17.g4! (g4–g5) | fix the enemy pawns on your bishop's color |

## 3. Positions

### 3.1 Inventory

"Verified" means: the book's game score was replayed with `lib/chess.js` (all moves legal, including every
continuation the lessons use; 53 plies for the longest) and the result was compared square by square with the printed
diagram on a proof sheet. "To copy" means the book prints no score: copy it from the 300-dpi crop after the go-ahead.

| Diagram | Page | To move | Source | FEN | Status |
|---|---|---|---|---|---|
| 48 | 55 | Black | constructed | | to copy |
| 49 | 56 | White | MrSchlock–purplecoyote 2006 (no score) | | to copy |
| 50 | 57 | White | constructed; caption "Ruler of the b1-h7 diagonal" | | to copy |
| 51 | 58 | White | no game given; caption "Catapult" | | to copy |
| 52 | 59 | White | Volokitin–Pelletier 2005 | `r1b1k2r/p1qp1ppp/1p2pn2/8/3QP3/2P1BP2/P1P3PP/R3KB1R w KQkq - 0 11` | verified |
| 53 | 60 | White | Gamera16–MrSchlock 2006 (no score) | | to copy |
| 54 | 61 | not printed (White) | Diagram 53 + the book's **analysis** 1.Ne5 … 12…Bc6 | | to derive from 53 by replay, then compare |
| 55 | 62 | Black | constructed | | to copy |
| 56 | 63 | White | Daniel S–Gong 2007 | `r2q1rk1/1p1b1pbp/p1np2p1/2pNpPPn/2P1P3/3PB2P/PP2N1BK/R2Q1R2 w - - 3 17` | verified |
| 57 | 64 | White | Grischuk–Bauer 2005 | `r3k2r/pp1qbp1p/1np1p1b1/5p2/3P3N/1BP2QP1/PP1B1P1P/R4RK1 w kq - 0 16` | verified |
| 58 | 65 | not printed (White) | same game, after 25…h5; caption "A classic Tall-Pawn on g6" | `1k1r4/ppr2p2/2pqp1b1/4Rp1p/1PBP3P/2P2QP1/P4P2/4R1K1 w - h6 0 26` | verified |
| 59 | 66 | not printed (White) | Daniel S–metapuff 2007 | `r2qr1k1/pp3pbp/3p1np1/3Pp1B1/3pP3/3P2P1/PP1Q1PBP/R4RK1 w - - 2 14` | verified |
| 60 | 67 | not printed (Black) | same game, after 17.Bh6?? | `r3r1k1/pp1n2bp/1q1p1ppB/3PpP2/3pP3/3P2P1/PP1Q2BP/2R2RK1 b - - 1 17` | verified |
| 61 | 69 | White | constructed | | to copy |
| 62 | 70 | Black | constructed | | to copy |
| 63 | 71 | not printed (White) | Reprintsev–Guo 2007 | `7b/p3kp2/1p1pn3/3B4/3PP3/1P1K2P1/P3N3/8 w - - 0 29` | verified |
| 64 | 72 | Black | constructed | | to copy |
| 65 | 73 | Black | Diagram 64 without the rooks | | to copy (compare with 64) |
| 66 (T10) | 75 | Black | no source printed | | to copy |
| 67 (T11) | 75 | Black | Averbakh–Tal 1958 | `4r1k1/pp2rpbp/3q2p1/2p5/8/5B2/PPQ2PPP/3R1RK1 b - - 5 21` | verified |
| 68 (T12) | 76 | White | Sakaev–Malakhov 2007 | `r1q3k1/1b3pbp/p1p2np1/1pPpr3/1P6/2N3P1/P1QBPPBP/1R1R2K1 w - - 0 21` | verified |
| 69 (T13) | 76 | White | Ivanchuk–Leko 2008 | `b6k/4b1pp/p1q5/1pp5/4pB2/8/PPP2PPP/RN2R1K1 w - - 0 21` | verified |
| 70 (T14) | 76 | White | Capablanca–Corzo 1900 (no score) | | to copy |
| 71 (T15) | 76 | White | Ehlvest–Novik 1994 (no score) | | to copy |
| 72 (T16) | 76 | White | Aronian–Svidler 2006 | `r1r5/pb2kp1p/1pn1p1p1/8/3P4/3BPN2/P3KPPP/1RR5 w - - 4 17` | verified |

So: **11 verified, 13 to copy** (48, 49, 50, 51, 53, 55, 61, 62, 64, 65, 66, 70, 71) and **1 to derive** (54).
- The position before 17.Bh6?? (for the 17.fxg6 analysis) is Diagram 59 + 14.Rac1 Qb6 15.f4 Nd7 16.f5 f6:
  `r3r1k1/pp1n2bp/1q1p1pp1/3PpPB1/3pP3/3P2P1/PP1Q2BP/2R2RK1 w - - 0 17`. Use `pre` from Diagram 59.
- Fullmove numbers: every diagram without a score is numbered "1." in the book, so its FEN gets fullmove 1;
  Diagram 54 gets 13 (it comes from Diagram 53 + 12 moves).
- Line evidence for the copies is strong for 49, 51, 53 (38 plies to the end of the analysis), 55, 61, 62, 64, 66, 70,
  71, and weak for **50** (one move, 1.d6) and **65** (three plies): look hardest at those two on the proof sheets.
- No X marks or other square markers in this chapter. Diagrams 54, 58, 59, 60 and 63 print no side to move; each
  follows from the score.
- The verified FENs are the ones in the table above. The research run's work folder (crops, scores, proof sheets)
  stayed outside the repo and doesn't outlive its session, so the build re-creates it with the `add-book-section`
  skill's scripts.

### 3.2 OCR traps seen in this section

The text is OCR from a scan. Real examples from these pages (extracted text → what the book prints):
- b↔h: "12.Qhl" → 12.Qb1 (Test 11); "7.Khl" → 7.Kb1 (Diagram 55); "2.Qxh5!!" → 2.Qxb5!! (Test 14); "36.Rh8+" →
  36.Rb8+ (Test 13); "37.Bxh7+ … 39.Qh4+" → 37.Bxb7+ … 39.Qb4+ (Grischuk–Bauer); "33…h4+ 34.axb4 axh4+" →
  33…b4+ 34.axb4 axb4+ (Test 16).
- f↔£/B/t/±: "17.£3" → 17.f3; "RxB" → Rxf3; "25.Rthl" → 25.Rfh1; "K±7" → Kf7; "B£8" → Bf8.
- S↔5/8: "ReS" → Re8; "S.d4" → 8.d4; "KhS", "RaS", "QxaS" → Kh8, Ra8, Qxa8; "NbS", "2S.h4" → Nb5, 25.h4; "2S…Qf5" → 28…Qf5.
- l↔1: "l l.f4" → 11.f4; "l 3.Ng4" → 13.Ng4; "Rfel", "Rdfl", "Qel" → Rfe1, Rdf1, Qe1.
- Spacing: "1 3 .Qf3", "16 . . . Nd5", and a move split in two, "23 .Rae l !" → 23.Rae1!.
- Lost text: the first RULE box on p. 56 ("Bishops are usually strongest in open positions…") is missing from the
  extracted text, and the second is interleaved with the body text. Read the RULE boxes from the page images.
- Print slips in the book itself (not OCR): p. 73 prints "6 . Bb4", "6 .Bb2" and "1. .Kf8" with dots missing
  (6…Bb4, 6…Bb2, 1…Kf8). Test 10's answer numbers two sublines "4…Nxe4 19.dxe4 f6 20.Raf1" and "4.Nxf6+ Nxf6
  19.Bxf8 Kxf8 20.Raf1" inside a line that starts at 1… (they should read 5. and 6.; see Decision 5).

Every move used in a lesson gets checked against the printed page. The validator then catches anything illegal.

## 4. Course design

### 4.1 Principles

- CLAUDE.md's content rules apply: the book is the source of truth, Stockfish only catches typos and answers moves the
  lesson doesn't cover, no added moves, marks or refutations, paraphrase with short quotes, RULE boxes as callouts,
  no arrow or mark that gives away the answer.
- **Ask before telling**: each lesson opens with a question on the board.
- **Keep Silman's vocabulary**, since it's what the chapter teaches: Active, Useful, Tall-Pawn, entombed, catapult
  ("riding the Bishop's vapors"), ghost-Bishop, "trade bad pieces for good ones".
- **Choice questions**: wrong options must be believable and checkable on the board (false square by square, or false
  by the chapter's own text), independent of the right ones, and as long and specific as them, with an `fb` in
  lessons. They're my wording, not the book's, so every one goes on the list for the user to check.
- **Analysis vs. game** is labelled wherever the book switches (Diagram 53–54, Diagram 59–60).
- Internet and ICC games keep the handles and ratings as printed (MrSchlock, purplecoyote, Gamera16, Daniel S, Gong,
  metapuff).

### 4.2 Lessons

Six lessons and a test, appended after `knights-test` in `chapters/part2.js`, every module with `label: 'Bishops'`.
About 43 steps plus 7 test questions (the Knights chapter has 45 lesson steps and 9 tests).

**1. `bishop-types` · Active, useful or Tall-Pawn** (pp. 54–56; Diagram 48)
- read: Diagram 48, `orient: 'b'`. Speed demons; why Silman drops good/bad; the three definitions.
- choice (multi): Diagram 48, which bishops does the book call active? ok: c4-bishop (f1–a6, a2–g8), c1-bishop
  (c1–h6), c8-bishop (c8–h3; the d7-knight isn't clutter). Wrong: the e7-bishop (`fb`: blocked by d6; it still eyes
  d8–h4 and supports d6, so it's nowhere near a Tall-Pawn).
- choice (multi): how could the e7-bishop come alive? ok: …d6–d5 freeing f8–a3; dxe5 answered by …dxe5. Wrong
  options from the book's own text (e.g. that …c6–c5 helps it; the book says 1…c5? hurts it).
- line: Diagram 48, tabs "Two poor moves" (1…c5? 2.d5?) and "Instead" (1…c5 2.dxe5 Nxe5 3.Nxe5 dxe5 4.Qe2), with the
  book's notes.
- read: the two p. 56 RULE callouts; an inactive bishop stays that way unless you act (knowledge plus willpower).

**2. `active-bishop` · Put the lazy bishop to work** (pp. 56–58; Diagrams 49–51)
- square: Diagram 49, where would the e2-bishop be "incredibly active"? (c4, where White's own pawn stands.)
- move: 1.c5! (frees c4, opens the d-file for the doubled rooks). `okfb` with the student's "Not this time!" thought.
- line: tabs "1…dxc5??" (2.Rd7 Qe8 3.Bc4 Rb8 4.Qf6 b5 5.Be6, resigns) and "1…Rad8" (the book's line to 12.Bb3).
- move: Diagram 50, White to move and win: 1.d6. `after`: marks on b1, c2, d3, e4, f5, "nothing may safely step
  there".
- move: Diagram 51, 1.Qe4! (the catapult).
- line: from 1.Qe4, tabs "1…f5" (main line to 8.Be4), "1…g6", "3…Qd7", "5…hxg5".
- read: an active bishop dashes across the board, stops passers from afar and launches its queen; but it may only rule
  unimportant real estate (bridge to the next lesson).

**3. `useful-bishop` · Useful beats pretty** (pp. 58–62; Diagrams 52–54)
- square: Diagram 52 (Volokitin–Pelletier, Biel 2005), which square is "screaming for the Bishop's attention"? (d6)
- move: 11.Bc1! `after`: arrows e3–c1–a3–d6.
- line: tabs "The game" (11…e5! … 14…a6 … 28.Qb6, 1-0), "14…Re6!" (to 16.0-0-0, about equal), "11…Qc5?"
  (Volokitin's analysis, quoted with attribution), "11…Bb7?".
- read: RULE callout (style vs. substance); the dream bishop is both useful and active.
- choice (multi): Diagram 53 (Gamera16–MrSchlock), White has the active bishop and the move: why isn't he simply
  better? ok: the d7-bishop single-handedly holds e6; …Rxf3 threatens to shatter White's king; d4 is loose; White's
  bishop helps with none of it. Wrong options checked on the board.
- line: Diagram 53, tabs "Analysis" (1.Ne5 … 12…Bc6, Diagram 54, … 19…Qe1+, ½-½), "The game" (… 6.f4 Qxh3??
  7.Rh2 Qg4 8.Rh4, 1-0, MrSchlock's quote attributed) and "1.Re3" (1…Rxf3! … 6…Nxd4).
- read: Diagram 54, "once a useful defender, now a fierce attacker"; arrows for the book's exits …Bb5, …Ba4,
  …Bd7–e8–g6/h5.

**4. `tall-pawn` · The Tall-Pawn** (pp. 62–65; Diagrams 55–58)
- move: Diagram 55, `orient: 'b'`. White's bishop is entombed; find the only way to get Black's king to e2: 1…c3!
- line: 1…c3 2.bxc3+ Kc4 3.Bg1 … 11…Kg2; tab "3.Kb2" (… 7…Kf1, 0-1).
- move: Diagram 56 (Daniel S–Gong, ICC 2007), bury the g7-bishop: 17.f6. `after`: 17…Bh8 18.Bf3 Nf4 19.Bxf4 exf4
  20.Nexf4 Ne5 21.Ne7+, 1-0.
- choice (multi): Diagram 57 (Grischuk–Bauer), why is the g6-bishop a Tall-Pawn? ok: it can't come out on h5
  (White's queen); escaping via …f7–f6 to f7/e8 would leave e6 a weak target. Wrong options checked on the board.
- line: Diagram 57, 16.Ng2 … 25.h4 h5 with the book's notes; tab "24…Rde8" (Silman's recommendation).
- move: Diagram 58, 26.Bxe6! `wrong`: 26.a4 (the game; `fb` from the book: it misses 26.Bxe6!; no line, see
  Decision 6). `after`: 26…f4 (26…fxe6 27.Rxe6) 27.Bh3 fxg3 28.Qxg3, winning.
- line: Diagram 58, the game 26.a4 … 40.f4, 1-0; read in the last comment: think twice before putting your pawns on
  your bishop's color.

**5. `tall-pawn-cures` · Curing a Tall-Pawn** (pp. 66–68; Diagrams 59–60)
- read: the three cures.
- choice: Diagram 59 (Daniel S–metapuff, ICC 2007), 13…Re8 lets Black meet Bh6 with …Bh8. Good idea? ok: no, the
  g7-bishop is a Tall-Pawn and Black should welcome the trade. Wrong options false by the book's text. `after`: RULE
  callout "don't hesitate to exchange your bad pieces for the opponent's good ones".
- move: Diagram 59, 14.Bh3. `wrong`: 14.Rac1 (the game; "White also fails his Bishop exam!", no line).
- move: the position before 17.Bh6 (`pre` from Diagram 59), 17.fxg6. `wrong`: 17.Bh6 (the book's answer: 17…g5!
  18.Bxg7 Kxg7).
- line: same position, tabs "17…fxg5", "18…Kxh7", "17…hxg6", "17…Qd8" (the book's lines).
- move: Diagram 60, `orient: 'b'`, 17…g5! `wrong`: 17…Bh8 (the game; line 17…Bh8 18.fxg6 hxg6 19.Bh3).
- line: Diagram 60, the game 17…Bh8?? 18.fxg6 … 41.Kg2, 1-0 (a bishop outside the chain).
- sort: the chapter's bishops into Active / Useful / Tall-Pawn, each with the book's own label: Diagram 48's c4-bishop
  (active), Volokitin's e3-bishop before 11.Bc1 (active, not useful), Black's d7-bishop in Gamera16–MrSchlock
  (useful), the g6-bishop in Grischuk–Bauer (Tall-Pawn), metapuff's g7-bishop (Tall-Pawn). Then a short read on
  knowing vs. doing (the 2150 FIDE student) folded into the sort's closing text, or as its own read if it runs long.

**6. `opposite-bishops` · Bishops of opposite colors** (pp. 69–74; Diagrams 61–65)
- choice: Diagram 61, two pawns and three pieces up and a dead draw: why? ok: White's bishops are all on dark squares,
  so only the king can attack c6 and g6, and they're too far apart. Wrong options checked on the board.
- line: 1.Ke6 … 10…Kd7, ½-½, with the bishop's two jobs; tabs "2…Bc2??" and "7…Kd5??".
- read: the "quasi-truth" that opposite bishops often draw, and the word "often".
- move: Diagram 62 after `pre: ['Bf5']`, 2.d5+! (reply …exd5). `say`/`after`: 3.e6 d4 4.Kf7 d3 5.e7 Bd7 6.Bf4, 1-0;
  2…Kxd5 3.Kd7 and 4.c6. Mention that the bishop on a2, b3, c4 or d5 would have drawn.
- line: Diagram 62, tab "1…Bg8" (2.d5+! … 7.c7, and the 2…Kxd5 and 3…Bh7 notes).
- move: Diagram 63 (Reprintsev–Guo, Ottawa 2007), 29.Bxe6! `after`: 29…fxe6 30.Nf4 … 34.Kc4, 1-0, and the 32…Bxe5 note.
- choice (multi): Diagram 64, with the rooks on, what makes Black's life "a living hell"? ok: White's rook and bishop
  both hit f7 and freeze Black's army; the extra kingside pawn. Wrong options: false on the board or by the text
  (e.g. that the queenside majority is the winning factor; the book says it's frozen).
- line: Diagram 64, 1…g6 … 9.Kg6, with the 6…Bb2 7.b4! note; second tab Diagram 65 (no rooks: 1…Kf8 2.f5 Ke7, a draw).
- read: summary. The defender's friend in pure endings, the attacker's friend with more pieces; with extra pawns, trade
  a bishop off. Then the chapter summary's points and a pointer to the Bishops test.

### 4.3 The Bishops test

One graded step per book test, one try, in one module `bishops-test` (`test: true`, `label: 'Bishops test'`,
`pages: 'pp. 75–76, 443–455'`), ending with `{ t: 'results', title: 'Your results', pass: … }` (pass text mine, e.g.
"Next in the book: bishops vs. knights.").
- The question carries the book's level: `'Test 10 [level 1600–1800]. Black to move.'`. Black-to-move tests get
  `orient: 'b'`.
- `after.text` paraphrases the answer: the idea, the key moves, the "Explaining the Rating Spread" point where it
  teaches something, and the source. The long continuations stay out.
- Test 10: move, `ok: ['Bxd5']`; `wrong: { Bd7: book: 2.f6! can't be taken (2…Bxf6?? 3.Nxf6+ Nxf6 4.Bg5;
  2…Nxf6?? 3.Bg5); line ['Bd7', 'f6', 'Bh8', 'Bh6'] }`. `after`: damage control, White is better after either
  recapture on d5, but the retreat is far worse (3.Bh6 wins the Exchange and entombs the bishop). No source.
- Test 11: choice (multi), the book's own question "What factors combine to give Black a decisive advantage?" ok: a
  solid extra pawn; the bishop's grip on d4 (eyes f2, blocks the d-file; White's bishop has no such safe post); iron
  control of the e-file. Black keeps pieces on, so his bishop can attack what White's can't defend. Wrong options
  (mine, flagged), for example: "Black already has a passed c-pawn" (false: b2 still guards c3); "White's f3-bishop is
  a Tall-Pawn" (false on the board); "Trading queens would make the win easy" (false by the text: Black wants to keep
  pieces, and a pure opposite-bishop ending would give White real drawing chances). `after`: 21…Bd4 22.a4 b6 …
  30.Bg4? Bxf2! 31.Qe2 Rd2!, 0-1 at move 35.
- Test 12: move, `ok: ['e4']`. Nothing in `wrong` (see Decision 6 on 21.Bf4). `after`: the b7-bishop is a Tall-Pawn,
  the g2-bishop hits granite on d5; 21.e4 dxe4 (21…d4 22.Ne2 and the pawn falls) 22.Nxe4 Nxe4 23.Bxe4 opens the
  d-file and the d6-hole and leaves c6 weak; the rating-spread note on noticing the g2-bishop.
- Test 13: move, `ok: ['Be3']`. `after`: two rooks vs. queen, behind in development; …e4–e3 would open the
  "terrifying" h1–a8 diagonal; 21.Be3! blocks it; 21…Qf6 22.c3 Bd6 23.Nd2 Qe5! 24.g3 h6 25.a4!, rooks vs. the
  light-squared bishop and queen, and White won at move 43.
- Test 14: move, `ok: ['e6', 'Qc4']` (Decision 3). `after`: the b2-bishop is a Tall-Pawn while Black dreams of a
  blockade on e6/d5, and Black's king sits on the b2-bishop's diagonal. 1.e6!! Bb5 (1…Bxe6 2.Rxe6 Qxe6 3.d5+) 2.Qxb5!!
  Qxb5 3.d5+ Rg7 4.exf7, and Capablanca, aged twelve, won. 1.Qc4! Be6 2.Qxd5 Bxd5 3.e6 was "far simpler"; 2.Qd2 Nd8
  3.Re5 also works. Every route busts the blockade of d4 and opens a1–h8.
- Test 15: move, `ok: ['Bc2']`. `after`: trade your bad pieces for the opponent's good ones; 1.Bc2! and Ba4;
  1…Qe7 (1…Qe8 deserved thought) 2.Ba4 Bxa4 3.Nxa4 Nd8 4.b4, a marked advantage.
- Test 16: move, `ok: ['g4']`. `after`: center majority vs. queenside majority, and Black's center and kingside pawns
  are all on light squares: fix them there for White's bishop. 17.g4! with g4–g5 (17…f5 18.gxf5 gxf5 19.Rg1; 17…f6
  18.g5 f5 19.h4); "finding subtle ways to create things that don't yet exist".
- `ref`: 10→tall-pawn, 11→opposite-bishops, 12→active-bishop, 13→bishop-types, 14→tall-pawn-cures,
  15→tall-pawn-cures, 16→tall-pawn.

## 5. App changes

None in `lib/` or the tools. The engine, step types and labels already support everything above (module `label`,
test `label`, RULE callouts, `pre`, tabs).
1. `chapters/part2.js`: add the Bishops FENs to `D` ("// Bishops", "// Bishops tests") and append the seven modules after
   `knights-test`, so saved Knights progress is untouched. Update the file's header comment.
2. README: say Part Two's Bishops chapter is built.
3. The lesson strip grows to 14 entries for Part Two (Part One has 15), so no group labels yet; as the Knights plan
   said, they can wait for the third chapter.

## 6. Build steps

1. Copy the 13 diagrams without a score from the crops, derive Diagram 54 from 53 by replaying the analysis, and put
   all 25 into `positions.json` with every book line (start from the verified FENs above). Run
   `check_positions.js` and the proof sheets; fix until every pair matches, with a hard look at 50 and 65.
2. Write the modules (section 4) and the small changes in section 5.
3. `node tools/validate.js chapters/part2.js`, and read the "not linked" notes.
4. `node tools/validate.js --engine chapters/part2.js`: review each warning against the book; keep the book's version.
5. `node tools/walkthrough.js http://localhost:8765/ part2` and `node tools/hover-check.js http://localhost:8765/`.
6. Update this plan's status, push, and ask before opening the PR.

## 7. Things to flag

- **Engine disagreements are expected.** `·` notes on quiet bishop moves (11.Bc1!, 14.Bh3, 16.Ng2, 1.Bc2!, 21.Be3!,
  17.g4!) and on the game moves used as `wrong` (26.a4, 14.Rac1). Possible `!` warnings on the sacrifices 1.c5! and
  17.fxg6 if the engine doesn't see the compensation. Keep the book's moves; the explanation carries the argument.
- **Analysis, not the game.** Diagram 54 comes from Silman's analysis (6.Kh2 …); the game went 6.f4 Qxh3?? and White
  won. The 17.fxg6 lines start from the position before 17.Bh6, not from Diagram 60.
- **Theatrical positions**: Diagram 61 ("an insane position") and Diagram 50 ("highly exaggerated"), as the book says.
- **Several good moves**: Diagram 53 (the book names both 1.Re3 and 1.Ne5, so it's a choice plus a line, not a move
  step); Test 14 (1.e6!! and 1.Qc4!); Test 10 (1…Bxd5 is damage control, White stays better).
- **Quotes from other people** (keep attribution): MrSchlock (twice), Volokitin's analysis and quote, the 2150 FIDE
  student, Capablanca's own analysis of 5…Qd7 in Test 14.
- **The book's print slips** (section 3.2): p. 73's missing dots, written in the app as 6…Bb4, 6…Bb2 and 1…Kf8; Test
  10's sub-line numbering (Decision 5).
- `2.exf6 e.p.` (Diagram 51): check that the move links with "e.p." after it; if not, write "2.exf6 (en passant)".
- Tests 14 and 16 are rated 2100 and up; showing the level is the mitigation.
- **Added wording to check**: every wrong option in the choice and sort steps, any `near` note, and the results pass
  text. None of it is in the book.

## 8. Decisions

**Decided (2026-12-20): all six as recommended.** The user approved the build with the recommendations below.

1. **Scope**: build the Bishops chapter as six lessons and its own seven-question test, appended to Part Two after
   the Knights test (recommended). Bishops vs. Knights follows in its own plan.
2. **Test 11** is a multi-select choice built from the answer's factors, as the book asks "What factors…?"
   (recommended), rather than a move step for 21…Bd4. Its wrong options are my wording, for you to check.
3. **Test 14** accepts both 1.e6!! and 1.Qc4!, since the book calls 1.Qc4! "another, far simpler, win" (recommended),
   rather than 1.e6 only.
4. **Diagram 53–54**: show Silman's analysis (6.Kh2 … ½-½) as the main tab and the game's 6.f4 Qxh3?? as a second tab,
   both labelled (recommended), rather than the game only (which would drop Diagram 54, the point of the example).
5. **Test 10's misnumbered sub-lines**: leave them out of `after.text` (recommended); or write them renumbered
   (5.dxe4 f6 6.Raf1; 5.Bxf8 Kxf8 6.Raf1) and note the correction.
6. **Game moves the book criticizes without a refutation line** (26.a4 "missing 26.Bxe6!", 14.Rac1 "fails his Bishop
   exam"): mark them `wrong` with the book's words and no line, as the Knights test did with 1.Bc3? (recommended);
   or leave them to the engine. Test 12's 21.Bf4, which the book only calls "tempting", stays out of `wrong` and gets
   the engine's verdict.
