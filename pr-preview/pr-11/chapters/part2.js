/* Part Two — "Minor Pieces". So far: the chapters "Knights / Psychopaths of the Chessboard!" (book pp. 31–53) and
   "Bishops / Speed Demons of the Diagonals" (pp. 54–76), each with its book tests (answers pp. 431–455). The
   Bishops vs. Knights chapter will be added as further modules; progress is keyed by module id, so appending
   modules keeps saved progress.
   Positions come from the book's diagrams: the ones with a game score were replayed move by move, the others
   copied from the diagram, and every one compared square by square with the print. Explanations are
   paraphrased study notes. Schema: see README.md. */
{
const D = {
  // Knights
  d20: '8/8/8/P7/1K2nkP1/1P1Bp3/8/8 b - - 0 63',
  d21: '4r1k1/1br2p2/p4npP/1p2p1N1/3NP2R/P2P4/1P5P/1K1R4 w - - 0 29',
  d23: '8/5k2/2b1p1p1/2PpPpPp/3P1N1P/2K5/8/8 w - - 0 1',
  d24: '7k/8/p7/P7/8/5B2/7N/7K w - - 0 1',
  d25: '2b3k1/p5p1/5p1p/2pPpP2/2PpP1P1/1P6/5N1P/4K3 b - - 0 1',
  d26: 'r1b2rk1/pp1n1ppp/2pbp3/3p4/2PP3q/P1NBP3/1P2QPPP/2RR1NK1 w - - 0 1',
  d27: '2qr2k1/p4pp1/1p1rb2p/3p4/3N1Q2/P1P4P/1P1R1PP1/3R2K1 w - - 0 1',
  d28: 'r3qrk1/p1n3p1/1pp1p2p/4Np2/3P4/2P5/PP2QPPP/3RR1K1 w - - 0 1',
  d29: 'r2r2k1/2qb1p1p/p1pNp1p1/1pP1P3/PP3P2/8/2Q3PP/R2R2K1 w - - 0 1',
  d30: '2brnr2/p1b1qp1k/1p2p1pp/2p1P3/2P2P2/P2P2RQ/1B2N1PP/1B3RK1 w - - 0 1',
  d31: 'r1r3k1/1pq2ppp/1n2p3/1p1pP3/3Q1P2/PP6/2P1B1PP/R3K2R b KQ - 1 19',
  d32: 'r2qk2r/pbp1bppp/1p3n2/2n5/4P3/2N2NP1/PP3PBP/R1BQ1RK1 w kq - 1 11',
  d33: 'rn3rk1/2qbnpb1/pp1p3p/2pPp1pP/BPP1P1P1/P1NQBP2/4N1K1/RR6 w - - 0 1',
  d34: '3n4/6k1/8/8/P7/8/B7/7K w - - 0 1',
  d35: '3qrr2/pp4k1/2pp1bn1/6pp/3P1p2/2P2NP1/PPQN1P1P/R3R2K b - - 0 1',
  d36: '8/8/8/8/2k3p1/2p2pP1/2K2P2/7N w - - 0 1',
  d37: '2r2qk1/1nrb1p1p/pb1p2p1/1p1Pp2n/4P3/PP1BNNPP/3BQP1K/1R3R2 w - - 9 26',
  d38: 'r1b1nr2/4ppkp/pp1q2p1/2pPp3/P3P3/2N5/1PPQBPPP/R3R1K1 w - - 0 16',
  // Knights tests
  d39: '3rr1kn/ppnqb1pp/2p1p3/6PP/1PBPP1Q1/P3B3/2N5/2R2R1K w - - 0 1',
  d40: '5rk1/1b1n2pp/p3pr2/1p1p4/3R1P2/P1N2R2/1PP1B1PP/7K b - - 2 22',
  d41: 'r1bq1r1k/2p3pp/pppbn3/4Np2/3P1P2/NQP1B3/PP4PP/R3R1K1 b - - 0 1',
  d42: '2r2rk1/pbqnbppp/1p3n2/1Pp1p3/2P1P3/P4NP1/1BQN1PBP/R4RK1 w - - 0 1',
  d43: '4r1k1/2qn2bp/p2p1ppn/2pP4/1rN1PP1B/2NQ3P/1P4P1/4RR1K w - - 0 1',
  d44: 'r5k1/pp1rb1pp/3N2b1/2p1B3/5P2/1P3K2/P5PP/R2R4 w - - 4 24',
  d45: 'r1b2rk1/1p1nqpbp/2p2np1/p3p3/P3P3/2NQBN1P/1PP1BPP1/R4RK1 w - a6 0 12',
  d46: 'r1b1rnk1/1p2qpbp/p1pp1np1/4p3/2PPP1P1/1QN1BPN1/PP5P/1K1R1B1R w - - 2 13',
  d47: '3rnrk1/2qn1pbp/1p4p1/2p1p3/4P3/4B1PP/1PPNQPB1/R4RK1 w - - 0 18',
  // Bishops
  d48: 'r1bq1rk1/pp1nbppp/2pp1n2/4p3/P1BPP3/2N2N2/1PP2PPP/R1BQR1K1 b - - 0 1',
  d49: 'r4rk1/pp2qn1p/3p2p1/5p2/2P1p3/1P2P2P/P2RBPP1/Q2R2K1 w - - 0 1',
  d50: '7k/6p1/5pBp/3Pp3/3p4/2p5/1p5K/8 w - - 0 1',
  d51: 'r2q1rk1/pb2bpp1/1pnpp2p/4P3/3P4/P1PB1N2/4QPPP/R1B2RK1 w - - 0 1',
  d52: 'r1b1k2r/p1qp1ppp/1p2pn2/8/3QP3/2P1BP2/P1P3PP/R3KB1R w KQkq - 0 11',
  d53: '5rk1/1p1b1rp1/p1n1p2p/3p3q/1P1P4/P2B1N1P/3QRPP1/4R1K1 w - - 0 1',
  d54: '5r1k/1p4p1/p1b4p/4P3/1PB1R3/P2p1rPq/3R1P2/4Q1K1 w - - 2 13',
  d55: '8/8/8/7p/pkp3pP/5pP1/1PK2P1B/8 b - - 0 1',
  d56: 'r2q1rk1/1p1b1pbp/p1np2p1/2pNpPPn/2P1P3/3PB2P/PP2N1BK/R2Q1R2 w - - 3 17',
  d57: 'r3k2r/pp1qbp1p/1np1p1b1/5p2/3P3N/1BP2QP1/PP1B1P1P/R4RK1 w kq - 0 16',
  d58: '1k1r4/ppr2p2/2pqp1b1/4Rp1p/1PBP3P/2P2QP1/P4P2/4R1K1 w - h6 0 26',
  d59: 'r2qr1k1/pp3pbp/3p1np1/3Pp1B1/3pP3/3P2P1/PP1Q1PBP/R4RK1 w - - 2 14',
  d60: 'r3r1k1/pp1n2bp/1q1p1ppB/3PpP2/3pP3/3P2P1/PP1Q2BP/2R2RK1 b - - 1 17',
  d61: '8/4K1B1/2k3p1/1pP3Pb/pP3B1P/P1B5/5B2/8 w - - 0 1',
  d62: '8/4K2b/2k1p3/1pP1P3/pP1P4/P7/7B/8 b - - 0 1',
  d63: '7b/p3kp2/1p1pn3/3B4/3PP3/1P1K2P1/P3N3/8 w - - 0 29',
  d64: '5rk1/3R1pp1/7p/p3P3/PbB1KP2/1P4P1/7P/8 b - - 0 1',
  d65: '6k1/5pp1/7p/p3P3/PbB1KP2/1P4P1/7P/8 b - - 0 1',
  // Bishops tests
  d66: 'r2qnrk1/5pbp/2npb1p1/p1pNpP2/1pP1P3/1P1PB1PP/P2QNRB1/1R4K1 b - - 0 1',
  d67: '4r1k1/pp2rpbp/3q2p1/2p5/8/5B2/PPQ2PPP/3R1RK1 b - - 5 21',
  d68: 'r1q3k1/1b3pbp/p1p2np1/1pPpr3/1P6/2N3P1/P1QBPPBP/1R1R2K1 w - - 0 21',
  d69: 'b6k/4b1pp/p1q5/1pp5/4pB2/8/PPP2PPP/RN2R1K1 w - - 0 21',
  d70: 'r5rk/pp1b1n1p/8/3qPpp1/3P4/PP1Q1N1P/1B5K/4RR2 w - - 0 1',
  d71: 'r2q1rk1/p2b1n2/np1p2p1/2pPp1pp/2P1P3/P1NBQP2/1P1N2PP/1R3RK1 w - - 0 1',
  d72: 'r1r5/pb2kp1p/1pn1p1p1/8/3P4/3BPN2/P3KPPP/1RR5 w - - 4 17'
};

// Diagram 22 is Diagram 21 after the game's moves 29–35.
const ANAND = ['Ndf3??','Nh5!','Rg1?','Kh8','Nh3','Bc8','Nf2','Nf4','Nxe5??','Ne2','Re1','Nd4','Neg4','Nf3'];
// Roiz–Balogh from Diagram 32 to the position before 20.Nd8!
const ROIZ = ['Nd4!','O-O','e5!','Bxg2','Kxg2','Nd5','Nc6','Nxc3','bxc3','Qe8','Qd5','Kh8?','Ba3','f5','f4','Rg8','Rad1','Bf8'];
// Squares the knights control, marked with an X in the book's Diagrams 27, 28 and 29.
const X27 = { b5: 'y', c6: 'y', e6: 'y', f5: 'y', b3: 'y', f3: 'y', c2: 'y', e2: 'y' };
const X28 = { c6: 'y', d7: 'y', f7: 'y', g6: 'y', g4: 'y', f3: 'y', d3: 'y', c4: 'y' };
const X29 = { b7: 'y', c8: 'y', e8: 'y', f7: 'y', f5: 'y', e4: 'y', c4: 'y', b5: 'y' };

// Daniel S–metapuff from Diagram 59 to the position before 17.Bh6.
const METAPUFF = ['Rac1', 'Qb6', 'f4', 'Nd7', 'f5', 'f6'];

const RULE = (kind, text) => `<p class="rule"><b>${kind}</b>${text}</p>`;
const K = 'Knights', B = 'Bishops';

Reassess.registerChapter({
  id: 'part2',
  label: 'Part Two',
  title: 'Minor Pieces',
  modules: [

  /* ───────────── KNIGHTS 1: TRICKY ───────────── */
  { id: 'knight-tricks', label: K, title: 'Psychopaths of the chessboard', short: 'Tricky knights', pages: 'pp. 31–34', steps: [
    { t: 'read', fen: D.d20, orient: 'b', title: 'A clown with a dark side',
      body: `<p>Silman opens Part Two by comparing knights to clowns. They leap over other pieces, prance about in a drunken gait, and can even make us laugh when one forks the whole royal family. But behind the horse-like grin is a psychopath, and nothing is safe.</p>
<p>Here a student of his (Black) was playing 1-minute games on the Internet Chess Club, and Silman expected him to resign. White has a bishop and three pawns against a knight and a pawn.</p>
<p class="how">This chapter is about knights: what makes them strong, how to use them, and how to fight them. Each lesson asks before it tells, so guess first. You can tap <b>Try moves</b> under the board at any time.</p>` },
    { t: 'line', fen: D.d20, orient: 'b', title: 'A knight on a binge',
      body: 'Step through the game with ▶ (or your arrow keys).',
      lines: [ { moves: [
        'Nf2', 'Be2', 'Nxg4', 'a6|“Okay,” Silman thought, “it’s over. Time for Black to give up.”',
        'Ne5', 'a7', 'Nc6+|DOH!', 'Kc5', 'Nxa7', 'Kb6', 'Nc8+', 'Kc7', 'Ne7', 'b4', 'Nd5+|DOH!',
        'Kd6', 'Nxb4', 'Kc5', 'Nc2', 'Kc4', 'Kg3', 'Kc3', 'Kf2', 'Bc4', 'Ne1', 'Kd4', 'Nf3+', 'Ke4', 'Nd2+|DOH!',
        'Kd4', 'Nxc4|0–1. An epic tragedy for White: the knight ate everything.' ] } ] },
    { t: 'move', fen: D.d21, title: 'Anand–Ivanchuk, World Blitz, Moscow 2007',
      body: `<p>“A really good player wouldn’t fall for that,” you might say. This was the last game of the event, and it decided the World Blitz title. Anand had outplayed his opponent and had a forced win here.</p>`,
      q: 'White to move. Find the win Anand missed. It starts with a check.',
      seq: [
        { ok: ['h7+'], reply: 'Kg7', say: '(29…Kh8 30.Rf1 is easy.)',
          wrong: { Ndf3: { fb: 'That’s what Anand played, 29.Ndf3??. The god of knights wasn’t kind to him: 29…Nh5! and Black’s lone knight takes over.', line: ['Ndf3??', 'Nh5!'] } },
          hints: ['The h6-pawn can give check on h7.', 'Push the pawn with check, then look for a knight sacrifice.'] },
        { ok: ['Nde6+'], reply: 'fxe6', say: 'It’s always a scary thing when animals attack.',
          hints: ['A knight can give check on e6.', 'Use the d4-knight, so the g5-knight can follow up.'] },
        { ok: ['Nxe6+'], reply: 'Kh8', say: '(31…Rxe6 allows 32.h8=Q+.)', hints: ['Recapture on e6 with check.'] },
        { ok: ['Nxc7'], hints: ['A rook is hanging.'] } ],
      after: { text: '29.h7+ Kg7 30.Nde6+! fxe6 31.Nxe6+ Kh8 32.Nxc7. “This would have been rather nice,” says Silman. Anand overlooked it.' } },
    { t: 'line', fen: D.d21, title: 'The lone knight takes over',
      lines: [ { moves: [
        'Ndf3??|Missing 29.h7+. Granted a reprieve, Black’s lone knight takes matters into its own hands (and hoofs).',
        'Nh5!',
        'Rg1?|Missing his last chance to keep a slight pull with 30.d4.',
        'Kh8|White threatened Rxh5, with a nasty discovered check down the g-file.',
        'Nh3|Anand’s once-mighty knights go into full retreat.',
        'Bc8', 'Nf2',
        'Nf4|A nice square. Who would guess that this lone knight is about to win the game by itself?',
        'Nxe5??|This knight gets uppity and removes the f4-knight’s defender.',
        'Ne2|Argh! The e5-knight and the g1-rook are both hanging.',
        'Re1', 'Nd4|No mercy: e5 is still hanging, so White moves it.',
        'Neg4|The knight has injected its venom, and there is no antidote for a horse bite.',
        'Nf3|DOH! Both rooks are forked, and nothing can be done about it. It happens even to World Champions.',
        'Nf6', 'Rd8', 'Nd5', 'Rb7|0–1. White loses a full rook.' ] } ] },
    { t: 'read', fen: D.d21, pre: ANAND, arrows: [['f3','e1','r'],['f3','h4','r']], title: 'Respect the knight',
      body: `<p>The moral of both games: knights are very tricky pieces, fully capable of inflicting untold damage on the enemy position. There’s a reason many amateurs fear them.</p>
<p>Silman adds that if a book tries to convince you that bishops are a tad more valuable, spit on it and remember what happened to poor Anand. In his place, he says, Ivanchuk should have framed that knight and hung it on the wall.</p>` }
  ]},

  /* ───────────── KNIGHTS 2: TRAITS ───────────── */
  { id: 'knight-traits', label: K, title: 'What makes a knight tick', short: 'Traits', pages: 'pp. 34–37', steps: [
    { t: 'read', fen: D.d23, title: 'Knight basics',
      body: `<p>Knights and bishops are the minor pieces, and each is usually counted as worth 3 points. But minor pieces are an imbalance of their own: knowing how to use them gives you a huge advantage over the competition.</p>
<p>Knights crave <b>advanced support points</b>: safe squares that can’t easily be challenged by an enemy pawn. Since a knight is short-range, getting it to such a square is a huge part of proper knight strategy.</p>` },
    { t: 'sort', fen: D.d23, title: 'Advantage knight or advantage bishop?',
      q: 'Silman scores each of these traits as a plus for the knight or for the bishop. Sort them.',
      bins: ['Advantage knight', 'Advantage bishop'],
      items: [
        ['It’s the best blockader of enemy passed pawns', 0, 'Sitting in front of a pawn, a knight loses none of its mobility.'],
        ['A knight is a short-range piece', 1, 'A bishop can slide the length of the board in one move.'],
        ['It can jump over other pieces', 0, 'Nothing else on the board can do it.'],
        ['It can eventually attack or defend squares of either color', 0, 'It might take several moves, but it gets there. A bishop is stuck on one color.'],
        ['It does well in closed positions', 0, 'Pawns block bishops, but they can’t block a knight.'] ] },
    { t: 'choice', multi: true, fen: D.d23, title: 'The ultimate blockader',
      q: 'White to move. Each minor piece is blockading a passed pawn. Which statements are true? Tick all that apply.',
      opts: [
        { x: 'The f4-knight blocks the f-pawn and still attacks e6 and g6', ok: true },
        { x: 'The c6-bishop is purely defensive', ok: true },
        { x: 'White’s king is free to roam, and Black’s isn’t', ok: true },
        { x: 'The bishop is the better blockader, because it controls a whole diagonal', fb: 'In front of a pawn the knight loses none of its mobility. The bishop only defends.' },
        { x: 'Black’s bishop will start picking off White’s pawns once it leaves c6', fb: 'Every White pawn stands on a dark square and the bishop runs on light ones: it can never attack them.' } ],
      after: { arrows: [['f4','e6','r'],['f4','g6','r']], marks: { c6: 'b' },
        text: 'The knight blocks the passed f-pawn and keeps hitting e6 and g6, thanks to its ability to jump over other pieces. The bishop is purely defensive. With White’s king free to roam, the game is easily won.' } },
    { t: 'line', fen: D.d23, title: 'The king walks in',
      lines: [ { moves: ['Kb4', 'Be8', 'Ka5', 'Ke7', 'Kb6', 'Kd7', 'Kb7|…followed by c6, when it’s all over.'] } ] },
    { t: 'choice', fen: D.d24, title: 'The bishop is the King of distance',
      q: 'How many moves does the h2-knight need, at least, to attack the a6-pawn?',
      opts: [
        { x: 'Four', ok: true },
        { x: 'One', fb: 'That’s the bishop: Be2 or Bb7.' },
        { x: 'Two', fb: 'The knight can’t get across the board that fast.' },
        { x: 'Three', fb: 'Count the jumps: from h2 to c5 or b4, where it would hit a6.' } ],
      after: { arrows: [['h2','g4','y'],['g4','e5','y'],['e5','d3','y'],['d3','c5','y'],['f3','b7','g'],['f3','e2','g']],
        text: 'At least four (for example Ng4, Ne5, Nd3, Nc5). The bishop needs one: Be2 or Bb7.' } },
    { t: 'square', fen: D.d25, title: 'Knights are masters of closed positions',
      q: 'Black to move, but it hardly matters. Which Black pawn is White’s knight going after? Click it.',
      ok: ['c5'],
      near: { d4: 'It’s defended by both c5 and e5.', e5: 'It’s defended by f6.', a7: 'It’s far away, and the knight has a closer target.', f6: 'Defended by g7.', h6: 'Defended by g7.' },
      nudge: 'Where can the knight go from d3?',
      after: { arrows: [['f2','d3','g'],['d3','c5','g']],
        text: 'Nd3 and Nxc5. Black’s bishop is very unhappy in this closed position and can’t do anything to prevent it, so Black is dead lost.' } },
    { t: 'line', fen: D.d25, title: 'Both colors at once',
      body: 'If Black gets desperate and gives the horrible 1…a5 a go:',
      lines: [ { moves: ['a5', 'Nd3', 'a4', 'bxa4', 'Bd7',
        'Nxc5|(4.a5 is also game over.) The knight takes a pawn on a dark square, hits the bishop on a light square and defends the a4-pawn on a light square, all at the same time.'] } ] }
  ]},

  /* ───────────── KNIGHTS 3: RANKS ───────────── */
  { id: 'knight-ranks', label: K, title: 'Up the ladder', short: 'Ranks', pages: 'pp. 35–39', steps: [
    { t: 'read', fen: D.d29, title: 'Knights gain strength as they advance',
      body: `<p>Silman’s rule of thumb:</p>
<ul><li><b>1st or 2nd rank:</b> a defensive piece, inferior to a healthy bishop (a diseased bishop is another matter).</li>
<li><b>3rd rank:</b> a flexible workhorse, ready to defend or attack at a moment’s notice, often with serious central influence.</li>
<li><b>4th-rank support point:</b> a very strong, flexible piece that does both defensive and offensive duties.</li>
<li><b>5th-rank support point:</b> a potent offensive weapon, usually superior to a bishop.</li>
<li><b>6th-rank support point:</b> the knight turns into an <b>Octopus</b>, its arms claiming enemy territory in every direction. At times it’s stronger than a rook.</li>
<li><b>7th or 8th rank:</b> diminishing returns, because its reach runs off the board. Usually it’s on some tactical, search-and-destroy mission.</li></ul>` },
    { t: 'choice', fen: D.d26, title: 'Knights on the 1st and 3rd ranks',
      q: 'White to move. What is the f1-knight doing?',
      opts: [
        { x: 'Giving h2 firm support', ok: true, fb: 'It’s hardly a world-beater on f1, but it serves an important defensive function.' },
        { x: 'Getting ready to attack', fb: 'From the 1st rank a knight is a defensive piece.' },
        { x: 'Nothing at all', fb: 'It isn’t a world-beater there, but it does have a job. Look at the h2-pawn.' } ] },
    { t: 'choice', multi: true, fen: D.d26, title: 'The workhorse',
      q: 'And the c3-knight? Tick all that apply.',
      opts: [
        { x: 'It puts pressure on d5', ok: true },
        { x: 'It supports e3–e4, which would add to White’s space and the pressure on d5', ok: true },
        { x: 'It’s a purely defensive piece', fb: 'That’s the knight on the 1st rank. On the 3rd it’s a flexible workhorse.' },
        { x: 'It’s misplaced, because it blocks White’s c-pawn', fb: 'White’s c-pawn has already reached c4, so the knight isn’t in its way.' } ],
      after: { arrows: [['c3','d5','g'],['c3','e4','g']],
        text: 'Black has the two bishops, but White has a lead in development and more central space. The f1-knight defends h2; the c3-knight presses d5 and supports e4.' } },
    { t: 'choice', multi: true, fen: D.d27, title: 'Knight on the 4th rank',
      q: 'Why is the d4-knight such an imposing piece? Tick all that apply.',
      opts: [
        { x: 'It defends several squares on White’s 2nd and 3rd ranks', ok: true },
        { x: 'Black must always worry about it leaping to b5, c6, e6 or f5', ok: true },
        { x: 'It firmly blocks Black’s isolated d-pawn', ok: true },
        { x: 'It can step back and join a direct assault on d5 (Ne2, Rd4, Qd2 and Nf4)', ok: true },
        { x: 'A Black pawn is about to chase it away', fb: 'It sits on a support point: no Black pawn can challenge it.' } ],
      after: { marks: X27, text: 'The squares the knight controls (marked with an X in the book). It ably performs defensive and offensive duties at once.' } },
    { t: 'choice', fen: D.d28, title: 'Knight on the 5th rank',
      q: 'The e5-knight sits on a permanent support point. Which squares deep in Black’s territory is it eyeing?',
      opts: [
        { x: 'c6, d7, f7 and g6', ok: true },
        { x: 'd6, e6 and f6', fb: 'Those are next to the knight, not a knight’s jump away.' },
        { x: 'c4, d3 and f3', fb: 'Those are behind it, in White’s own camp.' } ],
      after: { marks: X28, text: 'White’s dynamic knight is running rings around Black’s defensive steed.' } },
    { t: 'choice', fen: D.d28, title: 'The other knight',
      q: 'Why can’t Black’s knight make a home on d5?',
      opts: [
        { x: 'c3–c4 would chase it away', ok: true },
        { x: 'White’s queen controls d5', fb: 'Look at White’s c-pawn instead.' },
        { x: 'The e5-knight controls d5', fb: 'A knight doesn’t control the squares next to it. Look at White’s c-pawn.' } ],
      after: { arrows: [['c3','c4','r']], text: 'A pawn can take the square away, so d5 isn’t a support point for Black.' } },
    { t: 'read', fen: D.d29, title: 'Knight on the 6th rank: the Octopus',
      body: `<p>This position is completely hopeless for Black. White’s knight is a monster, battering several squares deep in Black’s camp, while Black’s bishop is pathetic.</p>
<p>The knight would control fewer squares on the 7th or 8th rank, but it might still leap there if that won material or did some other dynamic job. Tap each view to see the Octopus and White’s two devastating plans.</p>`,
      views: [
        { label: 'The Octopus', marks: X29, text: 'Every square the d6-knight hits (the book marks them with an X).' },
        { label: 'Plan 1: the a-file', arrows: [['a1','a3','y'],['d1','a1','y'],['c2','a2','y'],['a4','b5','y']], text: 'Ra3, then Rda1, Qa2 and axb5, with a decisive penetration down the a-file.' },
        { label: 'Plan 2: a new post', arrows: [['d6','e4','y'],['e4','f6','y'],['d1','d6','y']], text: 'Ne4–f6, a new 6th-rank post, followed by Rd6.' } ] }
  ]},

  /* ───────────── KNIGHTS 4: POSTS ───────────── */
  { id: 'knight-posts', label: K, title: 'March it to the post', short: 'Posts', pages: 'pp. 39–43', steps: [
    { t: 'square', fen: D.d30, title: 'Nepomniachtchi–Brynell, Wijk aan Zee 2007',
      body: `<p>White has a nice attacking position, while Black doesn’t seem to have anything going for him (where is his counterplay?). But one White piece isn’t helping its teammates: the knight on e2.</p>`,
      q: 'Click the square where the e2-knight would be happiest.',
      ok: ['e4'],
      near: { d5: 'Black’s e6-pawn would chase it away.', f5: 'Black’s e6- and g6-pawns guard it.', d4: 'The c5-pawn guards it.' },
      nudge: 'Look for a central support point close to Black’s king.',
      after: { arrows: [['e4','d6','g'],['e4','f6','g'],['e4','g5','g']], marks: { e4: 'g' },
        text: 'e4: a very nice support point, lashing out at d6, f6 and g5. From there, any move by the e8-knight would be crushed by Nf6+.' } },
    { t: 'move', fen: D.d30, title: 'The Promised Land',
      q: 'e4 is the Promised Land. How do we get the knight there? Make the first move.',
      seq: [ { ok: ['Nc3'],
        wrong: { Bc1: { fb: 'That’s what White played, threatening 2.f5. He got excited and went for instant gratification, but after 1…Rh8 2.Rg4 Ng7 Black was holding tight.', line: ['Bc1', 'Rh8', 'Rg4', 'Ng7'] } },
        hints: ['The answer doesn’t call for any calculation at all.', 'The knight reaches e4 in two jumps.'] } ],
      after: { arrows: [['c3','e4','g']], text: '1.Nc3 with Ne4 to follow.' } },
    { t: 'line', fen: D.d30, title: 'If Black whacks it off',
      body: RULE('Philosophy', 'Chess is a team game. If possible, make sure every piece joins in the battle!') +
        '<p>Treat each piece with parental care: if your knight is sitting around like a couch potato, drag it to an embattled sector and put it to work. Because knights are short-range, you have to march them calmly to the post; it may take two or three moves, but most positions aren’t a frenzy where time is everything.</p>',
      lines: [ { moves: ['Nc3', 'Bb7', 'Ne4', 'Bxe4', 'dxe4', 'Rg8',
        'f5|Black is under serious kingside pressure. 4.f5 is possible because the d3-pawn has moved to e4.'] } ] },
    { t: 'read', fen: D.d31, orient: 'b', title: 'Topalov–Ivanchuk, MTel 2008',
      body: `<p>Black is better here, which might surprise anyone who notices White’s active e2-bishop, Black’s weak doubled, isolated b-pawns, and White’s central and kingside space. But Black has a queenside space advantage, and White’s pawns on a3 and c2 are weak and under pressure.</p>
<p>So why doesn’t Black’s position inspire confidence? The knight. It’s horrible: it forces its queen to babysit it, and both a4 and c4 are poison.</p>
<p>Anyone can whine about a problem. Few actually fix it. The knight is a goat, but if you’re Black, it’s <i>your</i> goat and your responsibility to improve its lot.</p>` },
    { t: 'move', fen: D.d31, orient: 'b', title: 'From “I’m doomed!” to “I must fix this!”',
      q: 'Black to move. Find the only knight move that doesn’t give away a piece.',
      seq: [
        { ok: ['Nd7'], reply: 'Ra2',
          say: 'The knight is no longer eyed by White’s queen, so Black’s queen is free to feast: 20…Qxc2 is threatened, and 20.Bxb5?? loses to 20…Qa5+.',
          wrong: { Na4: { fb: 'a4 is poison: the knight just gets taken.' }, Nc4: { fb: 'c4 is poison: the knight just gets taken.' } },
          hints: ['Both a4 and c4 are poison.', 'Get the knight out of the White queen’s sight.'] },
        { ok: ['Nb8'], say: 'The once-shunned knight is heading for c6, where it will kick White’s queen and create tricks based on …Nb4 (the a3-pawn is pinned).',
          hints: ['Where could the knight kick White’s queen from?', 'Head for c6.'] } ],
      after: { arrows: [['b8','c6','g']], text: '19…Nd7! 20.Ra2 Nb8! The knight starts to dance.' } },
    { t: 'line', fen: D.d31, pre: ['Nd7', 'Ra2', 'Nb8'], orient: 'b', title: 'The goat comes alive',
      lines: [ { moves: [
        'O-O', 'Nc6',
        'Qd2|Keeping an eye on b4, since 22.Qd3 loses at once to 22…Nb4.',
        'Qb6+!|An important nuance: it pushes White’s king into the corner, so back-rank threats appear in some lines and the king is far from the center in endgames.',
        'Kh1', 'Qa5!', 'Qxa5',
        'Rxa5|Threats like …Nb4, …Nd4 and …Rca8, aimed at a3 and c2, leave Black with all the chances. The rest was marred by time trouble, but Black won.' ] } ] },
    { t: 'read', fen: D.d31, pre: ['Nd7', 'Ra2', 'Nb8', 'O-O', 'Nc6', 'Qd2', 'Qb6+', 'Kh1', 'Qa5', 'Qxa5', 'Rxa5'], orient: 'b', title: '“Whose minor piece is better now?”',
      body: `<p>Silman was looking at this game with a friend, an IM, who blurted out at the end: “Whose minor piece is better now? Huh? Whose?” The knight that once sat on the pathetic b6-square had made a remarkable metamorphosis.</p>
${RULE('Philosophy', 'If one of your minor pieces isn’t earning its keep, put it to work! Wishful thinking won’t get a knight to its dream post. It’s up to you to figure out a way to get it there.')}
<p>It starts with awareness: 1) there’s a problem, and 2) once you address it, you must insist on solving it.</p>` },
    { t: 'read', fen: D.d32, title: 'Roiz–Balogh, Heraklion 2007',
      body: `<p>Chess mastery mixes <b>knowledge</b>, <b>awareness</b> of the imbalances, and <b>willpower</b>:</p>
<ul><li><b>Knowledge:</b> knights are strong on advanced squares, the 5th and 6th ranks most of all.</li>
<li><b>Awareness:</b> c6 would be a hole if Black no longer had his light-squared bishop, and a knight on f5 would also be a feather in White’s cap.</li>
<li><b>Willpower:</b> insisting on turning these elements into reality.</li></ul>
<p>White also has a central pawn majority, the e-pawn gives him central space, and Black hasn’t castled yet, so he won’t want to start a fight.</p>`,
      marks: { c6: 'y', f5: 'y' } },
    { t: 'move', fen: D.d32, title: 'Target both squares',
      q: 'White to move. Which knight move instantly targets both c6 and f5?',
      seq: [ { ok: ['Nd4'], hints: ['One jump from the right square reaches both c6 and f5.', 'Use the f3-knight.'] } ],
      after: { arrows: [['d4','c6','g'],['d4','f5','g']],
        text: '11.Nd4! (11…Nfxe4? is suicide, opening a road to the uncastled king: 12.Nxe4 Bxe4 13.Bxe4 Nxe4 14.Re1 Nf6 15.Qe2 and the game is over.)' } },
    { t: 'line', fen: D.d32, pre: ['Nd4'], title: 'A Godzilla of knights',
      lines: [ { moves: [
        'O-O', 'e5!', 'Bxg2|Now White gains access to the c6-square. (12…Nd5 13.Nc6 also leaves White comfortably better.)',
        'Kxg2', 'Nd5', 'Nc6|A Godzilla of knights!', 'Nxc3', 'bxc3', 'Qe8',
        'Qd5|The c6-knight paralyzes Black’s whole army. He’s far from dead, but such an unpleasant defensive task isn’t easy.',
        'Kh8?|16…Na4 17.Bd2 Bc5 would have kept his disadvantage to a minimum.',
        'Ba3', 'f5', 'f4', 'Rg8', 'Rad1', 'Bf8' ] } ] },
    { t: 'move', fen: D.d32, pre: ROIZ, title: 'A knight on the 8th!',
      q: 'Knights rarely get to the 8th rank, and it’s usually no big deal when they do. Here it wins on the spot. Find it.',
      seq: [ { ok: ['Nd8'], hints: ['Look for a double threat.', 'Nf7+ and Qxa8 would both be in the air.'] } ],
      after: { text: '20.Nd8! The double threat of 21.Nf7+ and 21.Qxa8 wins. 20…Rxd8 21.Qxd8 Qa4 22.Bxc5 Bxc5 23.Qd2 Qe4+ 24.Rf3, 1–0.' } }
  ]},

  /* ───────────── KNIGHTS 5: ANTI-KNIGHT ───────────── */
  { id: 'anti-knight', label: K, title: 'Anti-Knight Strategy', short: 'Anti-Knight', pages: 'pp. 43–48', steps: [
    { t: 'read', fen: D.d33, title: 'How to combat the nasty creatures',
      body: `<p><b>Anti-Knight Strategy:</b> knights lose a lot of their pop if you can take away (or deprive them of access to) all their advanced support points.</p>
<p>Silman used this position (Silman–F.R., a 2004 training game) in many lessons, letting the student play White against him and then switching sides.</p>` },
    { t: 'square', fen: D.d33, title: 'Two holes',
      q: 'There are two holes: White would love to post a knight on f5 one day, and Black wouldn’t mind smashing one onto f4. Can Black get there? Click a square his knight would have to jump from to land on f4.',
      ok: ['e6', 'g6'],
      near: {
        f4: 'That’s the hole itself. Where would the knight jump to it from?',
        f5: 'That’s White’s hole. Look at the squares a knight reaches f4 from.',
        d5: 'A White pawn already stands there.', h5: 'A White pawn already stands there.',
        d3: 'White’s queen stands there.', e2: 'White’s knight stands there.', g2: 'White’s king stands there.' },
      nudge: 'Count a knight’s jump back from f4, on Black’s side of the board.',
      after: { marks: { f4: 'r', f5: 'g', e6: 'r', g6: 'r' },
        text: 'e6 and g6 are the Black knight’s jump-off points, and both are poison. So Black can’t get to f4. White has no problem reaching f5 (from e3 or g3), but isn’t in a rush, since Black could swap the knight off; he’ll go there when he can stay, for example in an endgame, where a knight on f5 might win d6 or h6.' } },
    { t: 'choice', multi: true, fen: D.d33, title: 'Black’s other problems',
      body: RULE('Rule', 'A hole isn’t a problem if the enemy pieces can’t reach it.'),
      q: 'What other problems does Black face? Tick all that apply.',
      opts: [
        { x: 'His dark-squared bishop is an ugly, ineffective piece', ok: true },
        { x: 'He has less space in virtually every sector of the board', ok: true },
        { x: 'Only the queenside can be opened, and White already has all the play there', ok: true },
        { x: 'His knights can use the f4-hole for counterplay', fb: 'No: e6 and g6, the jump-off points for f4, are both poison, as the last step showed.' },
        { x: 'White’s light-squared bishop is just as bad as Black’s dark one', fb: 'White has moved it to a4, outside his pawn chain, where it will be active or trade off a defender of f5.' } ],
      after: { marks: { a4: 'g' },
        text: 'Note also that White moved his “bad” bishop to a4 to get it outside the pawn chain. It will be active there, or it will be exchanged for Black’s light-squared bishop, one of the defenders of f5.' } },
    { t: 'line', fen: D.d33, title: 'Alekhine’s Gun',
      lines: [
        { name: 'Game', moves: [
          'Rb3|White isn’t worried about …cxb4, so he keeps the pawn tension and triples on the b-file before opening it.',
          'Bxa4', 'Nxa4', 'Nd7', 'Rab1', 'Rab8', 'R1b2', 'Rfe8',
          'Qb1|A heavy-piece setup known as Alekhine’s Gun. Now White is ready to pull the trigger with bxc5.',
          'Bf8', 'bxc5', 'bxc5', 'Rb7', 'Rxb7', 'Rxb7', 'Qa5', 'Qc2', 'Nb8?|Missing White’s reply.', 'Rb6', 'Nd7', 'Bd2|1–0.' ] },
        { name: '1…cxb4', moves: ['Rb3', 'cxb4', 'axb4', 'Rc8', 'c5', 'bxc5', 'bxc5', 'dxc5', 'd6', 'c4', 'dxc7', 'cxd3', 'cxb8=Q|White is a piece ahead.'] } ] },
    { t: 'move', fen: D.d34, title: 'Dominated by a bishop',
      body: '<p>Knights have a downside besides being short-range: they can be dominated. The most humiliating form is caused by their mortal enemy, the bishop.</p>',
      q: 'White to move. His only hope is to promote the a-pawn, and that knight is an enemy of the state. Put it in prison.',
      seq: [ { ok: ['Bd5'],
        wrong: { a5: { fb: '1.a5 Nc6 2.a6 Kf6 3.Bd5 Na7 stops the pawn in its tracks.', line: ['a5', 'Nc6', 'a6', 'Kf6', 'Bd5', 'Na7'] } },
        hints: ['The knight needs b7, c6 or e6 to stop the pawn.', 'One bishop move covers all three squares.'] } ],
      after: { marks: { b7: 'r', c6: 'r', e6: 'r' },
        text: '1.Bd5! The knight is completely dominated: b7, c6 and e6 are off limits, and 1…Nf7 2.Bxf7 promotes the pawn.' } },
    { t: 'line', fen: D.d34, pre: ['Bd5'], title: 'A new queen is born',
      lines: [ { moves: [
        'Kf6|The king tries to come to the rescue.', 'a5',
        'Ke5|(2…Ne6 3.Bxe6, and not 3.a6?? Nc7; 3…Kxe6 4.a6 Kd6 5.a7 and it’s over.)',
        'a6!', 'Kxd5', 'a7|A new queen will be born.' ] } ] },
    { t: 'move', fen: D.d35, orient: 'b', title: 'The entombed knight',
      body: '<p>Another form of domination is the dreaded <b>entombed piece</b>: a knight (or bishop!) stuck in a cage of pawns.</p>',
      q: 'Black to move. Attack the f3-knight, then shut the tomb.',
      seq: [
        { ok: ['g4'], reply: 'Ng1',
          say: 'With e5 and g5 off limits, the knight can only retreat to g1 or hop to h4, which loses material: 2.Nh4 Bxh4 3.gxh4 Qxh4 with an extra pawn and a strong attack.',
          hints: ['Which pawn can attack the knight?'] },
        { ok: ['f3'], hints: ['Seal the knight in for good.'] } ],
      after: { marks: { g1: 'r', h1: 'r' },
        text: '2…f3! The tomb has been shut and sealed. The knight can never safely move again, and its king is stuck in the same tiny cell. Black is, in effect, a piece up (two, really, since the king shares the horse’s fate) and should easily win.' } },
    { t: 'line', fen: D.d36, title: 'Jailed by its own pawns',
      body: '<p>It’s even worse when a knight’s own pawns trap it. Here the f2- and g3-pawns are traitors: White is a piece for a pawn ahead, but might as well resign.</p>',
      lines: [
        { name: 'Game line', moves: ['Kc1', 'Kd3', 'Kd1', 'c2+', 'Kc1', 'Ke2', 'Kxc2', 'Kf1', 'Kd3', 'Kg2', 'Ke4', 'Kxh1', 'Kf4', 'Kg2', 'Kxg4', 'Kxf2', 'Kh4', 'Ke2', 'g4', 'f2', 'g5', 'f1=Q|0–1.'] },
        { name: '5.Kd2', moves: ['Kc1', 'Kd3', 'Kd1', 'c2+', 'Kc1', 'Ke2', 'Kxc2', 'Kf1', 'Kd2|Trying to keep Black’s king on h1 and h2 also fails.', 'Kg2', 'Ke1', 'Kxh1', 'Kf1', 'Kh2', 'Ke1', 'Kg2', 'Kd2', 'Kxf2'] } ] },
    { t: 'move', fen: D.d37, title: 'Galkin–Romanov, 60th Russian Championship 2007',
      body: `<p>The most common kind of knight domination: enemy pawns take control of key jump-off points and landing squares, leaving the knight nowhere to go and nothing to do.</p>
<p>Black’s h5-knight hoped to set up shop on f4, but g2–g3 left it stymied. The b7-knight has high hopes of living large on c5: if White chases it with the b-pawn, it can take on d3 or leap to a4.</p>`,
      q: 'White to move. Use a little pawn to dominate a big, powerful horse.',
      seq: [ { ok: ['b4'], hints: ['Which square does the b7-knight dream of?', 'Take c5 away with a pawn.'] } ],
      after: { marks: { c5: 'r', f4: 'r' },
        text: '26.b4! The b7-knight has no future on the queenside: it eventually migrated to the kingside via …Nd8, …f6 and …Nf7. Using pawns to limit enemy knights is a very important strategic idea. Get used to it, and watch your opponent’s knights wither.' } }
  ]},

  /* ───────────── KNIGHTS 6: STEP BACK ───────────── */
  { id: 'step-back', label: K, title: 'The step-back boogie', short: 'Step back', pages: 'pp. 48–51', steps: [
    { t: 'choice', multi: true, fen: D.d38, title: 'Silman–Montchalin, Richland 1985',
      body: '<p>Silman calls this his favorite knight maneuver: the artistic but poisonous <b>step-back boogie</b>.</p>',
      q: 'White to move. Where are Black’s potential weaknesses? Tick all that apply.',
      opts: [
        { x: 'b6', ok: true }, { x: 'c5', ok: true }, { x: 'e5', ok: true },
        { x: 'g6', fb: 'The f7- and h7-pawns guard g6: it’s part of a healthy kingside chain.' },
        { x: 'e7', fb: 'The queen guards e7, and with pawns locked on e4 and e5 no White piece can get at it down the e-file.' } ],
      after: { marks: { b6: 'r', c5: 'r', e5: 'r' },
        text: 'b6, c5 and e5. No, c5 isn’t a typo: the solid-looking c5-pawn can come loose after a well-timed a4–a5 undermines its defender on b6. And b6 and e5 could become tender if White can bring pieces to bear on them. But how?' } },
    { t: 'square', fen: D.d38, marks: { b6: 'r', c5: 'r', e5: 'r' }, title: 'Which pieces can help?',
      body: '<p>Silman calls this another example of his motto: chess mastery is a mix of <b>knowledge</b>, <b>awareness</b> and <b>willpower</b>. White knows from often-seen patterns that this pawn structure can make trouble for Black. He’s aware that the marked pawns could become weak if he gets his pieces within striking range. And he wants to find the setup of his pieces that does it.</p>',
      q: 'All three targets stand on dark squares. Which White piece can never attack them? Click it (pawns don’t count).',
      ok: ['e2'],
      near: {
        c3: 'A knight can attack squares of either color. Where this one belongs comes next.',
        d2: 'The queen moves along diagonals of both colors, so it can reach the dark squares too.',
        a1: 'A rook isn’t tied to one color of square.', e1: 'A rook isn’t tied to one color of square.',
        g1: 'The king isn’t tied to one color of square either.',
        a4: 'Pawns don’t count here, though this one will help: a4–a5 strikes at b6.',
        f2: 'Pawns don’t count here, though this one dreams of f2–f4, which would hit e5.' },
      nudge: 'Look for the White piece that can only ever stand on squares of one color. Pawns don’t count.',
      after: { marks: { e2: 'r', b6: 'y', c5: 'y', e5: 'y' },
        text: 'The e2-bishop. It’s a light-squared bishop and the pawns stand on dark squares, so it can’t help. Which pieces can?' } },
    { t: 'square', fen: D.d38, marks: { b6: 'r', c5: 'r', e5: 'r' }, title: 'A tower of strength',
      q: 'Where would White’s knight be a tower of strength? Click the square.',
      ok: ['c4'],
      near: { b5: 'Black’s a6-pawn guards b5.' },
      nudge: 'Find a square where the knight kicks the queen and aims at both b6 and e5.',
      after: { arrows: [['c4','b6','g'],['c4','e5','g'],['c4','d6','g']], marks: { c4: 'g' },
        text: 'c4: there the knight kicks the enemy queen and takes direct aim at both b6 and e5.' } },
    { t: 'square', fen: D.d38, title: 'And the queen?',
      q: 'Click the square where White’s queen would eye both c5 and e5.',
      ok: ['c3'],
      near: { e3: 'Good: it would hit c5 ahead of a4–a5 and support e4. But another square eyes both c5 and e5.' },
      nudge: 'Look along the long dark diagonal.',
      after: { arrows: [['c3','c5','g'],['c3','e5','g']], marks: { c3: 'g' },
        text: 'c3. That leaves the a-pawn with its a4–a5 aspirations and the f-pawn with its dreams of f2–f4. There’s just one problem: White’s own knight is standing on c3.' } },
    { t: 'move', fen: D.d38, title: 'Step back to go forward',
      q: 'How can White create that setup? Find the shocking but very logical move.',
      seq: [ { ok: ['Nb1'], hints: ['The c3-knight looks fine, but it isn’t addressing the targets, and it’s in the queen’s way.', 'Sometimes a knight has to go backward first.'] } ],
      after: { arrows: [['b1','d2','g'],['d2','c4','g'],['b1','a3','y'],['a3','c4','y']],
        text: '16.Nb1!! The knight returns to its starting square because it wasn’t happy on c3. Now c3 is clear for the queen, and the knight heads for c4 via a3 or d2. A piece is only happy on a square where it helps the overall game plan.' } },
    { t: 'line', fen: D.d38, pre: ['Nb1'], title: 'The vision becomes reality',
      lines: [
        { name: 'Game', moves: [
          'Qf6|This allows White to make his vision a reality. 16…Bd7 or 16…Bb7 would have limited White’s advantage.',
          'Qc3', 'Nd6', 'Nd2', 'e6',
          'a5!|Thematic, destroying Black’s queenside pawn chain at its base with a clear advantage. Silman played the “lazy” 19.Bf1 here and pushed a4–a5 a move later.' ] },
        { name: '16…Nf6', moves: ['Nf6|Besides 17.Qe3, Silman finds 17.Na3!? interesting.', 'Na3!?', 'Nxe4', 'Qe3', 'Nf6', 'Nc4', 'Nxd5', 'Nxd6', 'Nxe3', 'Nxc8', 'Nxc2', 'Nxb6', 'Ra7',
          'a5|A pleasant edge for White. Once Black takes one of the forked rooks, he has a rook and two pawns for two minor pieces, but the minors will be very nicely placed, while the pawns on a6 and c5 will be extremely weak.'] } ] },
    { t: 'read', fen: D.d38, pre: ['Nb1', 'Qf6', 'Qc3', 'Nd6', 'Nd2', 'e6'], arrows: [['d2','c4','g'],['a4','a5','g']], title: 'Knight lessons',
      body: `<p>What the chapter’s summary adds:</p>
<ul><li>Because knights are short-range, calmly march them to the desired post, even if it takes two or three moves.</li>
<li>If you hear a square calling to your knight, do everything in your power to get it there, whether that means moving forward, backward, sideways, or all three.</li>
<li>A knight “nicely developed” on the 3rd rank isn’t necessarily doing anything. Does it have a future there? Is it working with the other pieces toward a unified plan? If not, find a better home and do your utmost to get it there.</li></ul>
<p>Ready to test yourself? The next module is the book’s own set of nine Knights tests.</p>` }
  ]},

  /* ───────────── KNIGHTS TEST ───────────── */
  { id: 'knights-test', label: 'Knights test', title: 'Knights test', short: 'Knights test', test: true, pages: 'pp. 52–53, 431–443', steps: [
    { t: 'move', ref: 'anti-knight', fen: D.d39, q: 'Test 1 [level 1200–1600]. White to move.',
      seq: [ { ok: ['g6'] } ],
      after: { marks: { h8: 'r' },
        text: '1.g6! entombs the h8-knight and attacks the king. After 1…h6 the knight is what Silman calls a <b>Vestigial Knight</b>: it looks like a knight but never moves, so White is in effect a piece up. Then 2.Ne1! calmly improves White’s worst piece, the c2-knight, on its way to d3 and c5 (2…Rf8 3.Nd3 Rxf1+ 4.Rxf1 Bd6 5.Nc5 Bxc5 6.dxc5 Qe7 7.Bf4, 1–0). GM Jesse Kraai’s point: good players solve the problem of their bad pieces before going on an adventure. (0404it–RR, postal game 2008.)' } },
    { t: 'move', ref: 'knight-posts', fen: D.d40, orient: 'b', q: 'Test 2 [level 1800–2000]. Black to move.',
      seq: [ { ok: ['Nb8'] } ],
      after: { arrows: [['b8','c6','g'],['c6','d4','r']],
        text: '22…Nb8! wins material by force. The f4-pawn is under pressure, and the d4-rook is one of its defenders: the light-squared bishop can’t touch d4, but the knight can, from c6. 23.Kg1 Nc6 24.Rd1 Rxf4 and, with a solid extra pawn, Black eventually won. (23.g3 is worse: 23…e5 24.Rd1 d4 25.Nb1 g5 and White is run over.) (Szelag–Radjabov, Litohoro 1999.)' } },
    { t: 'move', ref: 'knight-traits', fen: D.d41, orient: 'b', q: 'Test 3 [level 2000–2200]. Black to move.',
      seq: [ { ok: ['Bxe5'],
        wrong: { Qe8: { fb: 'Keeping the two bishops and defending c6 is a mistake: 2.Nac4 gives White the advantage, and after 2…Be7 3.Re2 Black is weak on the e-file.', line: ['Qe8', 'Nac4', 'Be7', 'Re2'] } } } ],
      after: { text: '1…Bxe5! Black happily gives up the two bishops to hand White a protected passed pawn. After 2.dxe5 (2.fxe5 f4 3.Bf2 f3 gives Black a strong attack) 2…c5 the e-file is closed, White’s pawns sit on dark squares where they hem in his own bishop, and the e6-knight is a picture-perfect blockader. Then …Bb7 and …g5. In a lecture to about 200 players, not one thought Black was better than equal here.' } },
    { t: 'move', ref: 'knight-posts', fen: D.d42, q: 'Test 4 [level 1600–1800]. White to move.',
      seq: [ { ok: ['Rfe1'], wrong: { Bc3: { fb: 'That was the game move, and it takes the c3-square away from White’s own knight.' } } } ],
      after: { arrows: [['d2','b1','g'],['b1','c3','g'],['c3','d5','g']],
        text: '1.Rfe1! defends e4, freeing the d2-knight for Nb1–c3–d5. The key is the holes on d4 and d5: Black needs a knight on d4 as quickly as possible, and White needs one on d5. 1…a6 2.a4 axb5 3.axb5 Ra8 4.Rxa8 Rxa8 5.Nb1! and Nc3–d5 with a solid plus. (girl-brain–Brooklyn, ICC 2007.)' } },
    { t: 'move', ref: 'step-back', fen: D.d43, q: 'Test 5 [level 1900–2200]. White to move.',
      seq: [ { ok: ['Nb1'] } ],
      after: { text: '1.Nb1! Black would love to trade his d7-knight for the pride of White’s position, the c4-knight, via …Nb6. Now 1…Nb6 2.Nbd2 keeps an Octopus on c4, defending b2 and eyeing a5, b6, d6 and e5. (1…f5 fails to 2.exf5 Rxe1 3.Bxe1 Nxf5 4.Bxb4.) (Silman–Booth, Los Angeles 1987.)' } },
    { t: 'move', ref: 'knight-ranks', fen: D.d44, q: 'Test 6 [level 1900–2200]. White to move.',
      seq: [ { ok: ['Nc8'] } ],
      after: { text: '24.Nc8! Knights rarely tread on the 8th rank, but when they do, tactics are often at work: here the d7-rook is undefended. 24…Rxd1 25.Nxe7+ Kf7 26.Rxd1 Kxe7 27.g4!, excellent technique, and White went on to win. Benjamin found 24.Nc8 after seeing that 24.Nf5 Bxf5 doesn’t work. (Benjamin–Silman, Lone Pine 1979.)' } },
    { t: 'move', ref: 'step-back', fen: D.d45, q: 'Test 7 [level 2000–2200]. White to move.',
      seq: [ { ok: ['Qc4'],
        wrong: { Nd2: { fb: 'Nf3–d2–c4 is the right idea, since a knight on c4 eyes both holes, b6 and d6. But not yet: 12…Nc5 13.Qc4 b6 14.Bxc5 bxc5 15.Nb3 Nd7, with …Ba6 to follow, and Black is fine.', line: ['Nd2', 'Nc5', 'Qc4', 'b6', 'Bxc5', 'bxc5', 'Nb3', 'Nd7'] } } } ],
      after: { text: '12.Qc4! first prevents …Nc5. Then the knight goes Nd2–c4, where it hits a5, b6, d6 and e5: 12…Re8 13.Rfd1 h6 14.Nd2, Qb3 and Nc4. Later, 22.Nb1! brought the other knight toward c4 as well. (Xie Jun–Larsen, Veterans vs. Women 1994.)' } },
    { t: 'move', ref: 'anti-knight', fen: D.d46, q: 'Test 8 [level 1400–1800]. White to move.',
      seq: [ { ok: ['d5'] } ],
      after: { marks: { e6: 'r' },
        text: '13.d5 gains space and closes the center, which White needs for his h2–h4–h5 attack. Above all, it stops the f8-knight from finding fame and fortune on e6, from where it would leap into d4 or f4. After 13…N6d7 14.h4 White had a clear advantage and went on to win. (Tal–Soloviev, Riga 1955.)' } },
    { t: 'move', ref: 'step-back', fen: D.d47, q: 'Test 9 [level 1800–2000]. White to move.',
      seq: [ { ok: ['Nb1'] } ],
      after: { arrows: [['b1','c3','g'],['c3','b5','g'],['c3','d5','g']],
        text: '18.Nb1! The knight heads for c3, where it eyes both b5 and d5. White has the two bishops, b5 and c4 can fall into his hands, and d5 is a gaping hole (d4 isn’t: c2–c3 heals it). 18…Qb7 19.Nc3 Nc7 20.Nb5, and Fischer won with beautiful technique. (Fischer–Ibrahimoglu, Siegen 1970.)' } },
    { t: 'results', title: 'Your results', pass: 'Your knights are ready for battle. Next in the book: bishops.' }
  ]},

  /* ───────────── BISHOPS 1: TYPES ───────────── */
  { id: 'bishop-types', label: B, title: 'Active, useful or Tall-Pawn', short: 'Bishop types', pages: 'pp. 54–56', steps: [
    { t: 'read', fen: D.d48, orient: 'b', title: 'Speed demons of the diagonals',
      body: `<p>Knights slowly hop and leap to where they want to go. A bishop roars across the board in a single move: a little Formula 1 racecar that makes anything stepping onto its diagonal potential road-kill.</p>
<p>Silman no longer uses “good” and “bad” bishops. Those terms confuse: a bad bishop can be active and very strong, or a critically useful defender. So the book calls a bishop:</p>
<ul><li><b>Active</b> if it’s outside the pawn chain and/or on a reasonably clutter-free diagonal (pieces aren’t clutter).</li>
<li><b>Useful</b> if it’s doing an important defensive or dynamic job. It can be ugly to look at, but without it your position would be in serious trouble.</li>
<li>a <b>Tall-Pawn</b> if it serves no useful function and is trapped behind its own pawns: an overgrown pawn that, sadly, can’t become a queen.</li></ul>` },
    { t: 'choice', multi: true, fen: D.d48, orient: 'b', title: 'Which bishops are active?',
      q: 'Black to move. Which bishops does Silman count as active here? Tick all that apply.',
      opts: [
        { x: 'White’s c4-bishop, eyeing the f1–a6 and a2–g8 diagonals', ok: true },
        { x: 'White’s c1-bishop, patrolling the c1–h6 diagonal', ok: true },
        { x: 'Black’s c8-bishop on c8–h3, since the d7-knight can step aside', ok: true },
        { x: 'Black’s e7-bishop, which sweeps the long f8–a3 diagonal', fb: 'Black’s own d6-pawn blocks that diagonal. The bishop still eyes d8–h4 and supports d6, so it’s far from a Tall-Pawn, but it isn’t active yet.' } ],
      after: { arrows: [['c4','g8','g'],['c4','a6','g'],['c1','h6','g'],['c8','h3','g']], marks: { e7: 'y', d6: 'y' },
        text: 'Three are active. The e7-bishop is blocked by d6, but it keeps an eye on d8–h4 and gives d6 solid support. It could become something special after …d6–d5 frees f8–a3, or if White ever plays dxe5, since …dxe5 would unlock it.' } },
    { t: 'choice', fen: D.d48, orient: 'b', title: 'Why so lively?',
      q: 'Why are all four bishops at least reasonably active?',
      opts: [
        { x: 'The center is fluid and can open further if pawns are exchanged', ok: true },
        { x: 'All the center pawns stand on dark squares, out of the light bishops’ way', fb: 'White’s e4-pawn and Black’s c6-pawn stand on light squares. It’s the fluid center that keeps every bishop alive.' },
        { x: 'Both kings have castled, so the bishops can roam without defensive duties', fb: 'Castling isn’t what decides it. A bishop lives or dies by the pawns on its diagonals, and here the pawn center can still open up.' } ],
      after: { text: 'A bishop can become active at the drop of a hat, and an innocent-looking pawn exchange (dxe5) can turn a dormant enemy piece into an active one. But a couple of poor moves can change everything.' } },
    { t: 'line', fen: D.d48, orient: 'b', title: 'Two poor moves',
      lines: [
        { name: 'The game of errors', moves: [
          'c5?|I’m sure the e7-bishop didn’t appreciate this move, says Silman. It also turns d5 into a gaping hole.',
          'd5?|White is oblivious to the needs of his minor pieces too: with one push the d5-hole is plugged and the c4-bishop is blocked. Talk about self-defeating!' ] },
        { name: 'Instead: 2.dxe5', moves: [
          'c5', 'dxe5', 'Nxe5', 'Nxe5', 'dxe5',
          'Qe2|Black is left with the hole on d5, the e7-bishop’s potential is greatly reduced, and White’s light-squared bishop is a real fire breather on a2–g8.' ] } ] },
    { t: 'read', fen: D.d48, orient: 'b', title: 'Look after your bishops',
      body: RULE('Rule', 'Bishops are usually strongest in open positions. The fewer pawns in a bishop’s way, the greater its scope.') +
        RULE('Rule', 'Every time you move a pawn, check how it affects the activity of your bishops! Turning an open position into a closed one has a serious effect on them, so train yourself to always take their health into account.') +
        '<p>Silman tried clicking his Birkenstocks together and repeating “There’s nothing like an active Bishop.” When he opened his eyes, the bishop was still sitting there doing nothing. An inactive bishop stays inactive unless you do something about it: bishop-awareness (knowledge) plus willpower.</p>' }
  ]},

  /* ───────────── BISHOPS 2: ACTIVE ───────────── */
  { id: 'active-bishop', label: B, title: 'Put the lazy bishop to work', short: 'Active', pages: 'pp. 56–58', steps: [
    { t: 'square', fen: D.d49, title: 'MrSchlock–purplecoyote, Internet 2006',
      body: `<p>A student of Silman’s was playing White. Here he stopped and thought: “I have pressure against d6, but it’s defended by the knight and the rooks will soon defend it too. My bishop isn’t doing anything… Not this time!”</p>`,
      q: 'Where would the e2-bishop be incredibly active? Click the square.',
      ok: ['c4'],
      near: { d3: 'Black’s e4-pawn covers d3.', f3: 'Black’s e4-pawn covers f3.', f1: 'That’s a retreat, not a job.' },
      nudge: 'Look along the a2–g8 diagonal. Something of White’s own is standing on the square.',
      after: { arrows: [['e2','c4','g']], marks: { c4: 'g' },
        text: 'c4, where White’s own pawn stands. From there the bishop would be incredibly active. So the pawn has to go.' } },
    { t: 'move', fen: D.d49, title: 'Not this time!',
      q: 'White to move. Clear the way for the bishop.',
      seq: [ { ok: ['c5'], hints: ['The c4-pawn is in the bishop’s way.', 'Push it, even if it costs a pawn.'] } ],
      after: { arrows: [['e2','c4','g'],['d2','d7','g']],
        text: '1.c5! The kind of move that makes teachers proud: the slacker on e2 will jump to c4, and the pawn sacrifice also blows open the d-file for the doubled rooks.' } },
    { t: 'line', fen: D.d49, pre: ['c5'], title: 'From lump of wood to slayer',
      lines: [
        { name: '1…dxc5??', moves: [
          'dxc5??|This leads to annihilation.', 'Rd7', 'Qe8', 'Bc4', 'Rb8', 'Qf6', 'b5',
          'Be6|White’s pieces work together beautifully, and the bishop has gone from a useless lump of wood on e2 to a slayer of all things on e6. Black resigned.' ] },
        { name: '1…Rad8', moves: [
          'Rad8|Black had to try this.', 'cxd6', 'Rxd6', 'Rxd6', 'Nxd6', 'Qd4', 'Nf7',
          'Qxa7|White’s extra pawn, combined with Black’s loose king, should ensure victory.', 'Ne5',
          'Ba6|If this tactic weren’t there, White would play 6.Rd5 with a huge advantage.', 'Rf7', 'Qb8+', 'Kg7', 'Bxb7', 'Qc7', 'Qxc7', 'Rxc7', 'Bd5', 'Rc2', 'b4', 'Nd3',
          'Bb3|White is winning.' ] },
        { name: '2…Nxd6', moves: ['Rad8', 'cxd6', 'Nxd6', 'Qd4', 'a6', 'Bc4+', 'Nxc4', 'Qxd8', 'Rxd8', 'Rxd8+', 'Kf7', 'R1d7|Game over.'] } ] },
    { t: 'move', fen: D.d50, title: 'Ruler of the b1–h7 diagonal',
      body: '<p>Two more things an active bishop does: it stops enemy passed pawns from a distance, and it can serve as a “catapult” for its queen. First, a highly exaggerated position.</p>',
      q: 'White to move and win.',
      seq: [ { ok: ['d6'], hints: ['Black’s passed pawns all have to cross the b1–h7 diagonal.', 'Run with your own passed pawn.'] } ],
      after: { marks: { b1: 'g', c2: 'g', d3: 'g', d8: 'y' },
        text: 'The bishop stamps the whole b1–h7 diagonal with its authority: nothing may safely step there. Meanwhile White’s lone pawn waltzes to d8 and makes a new queen.' } },
    { t: 'move', fen: D.d51, title: 'The catapult',
      q: 'White to move. Use the light-squared bishop to throw your queen deep into Black’s position.',
      seq: [ { ok: ['Qe4'], hints: ['Line the queen up behind the bishop.', 'Aim at h7.'] } ],
      after: { arrows: [['e4','h7','g']],
        text: '1.Qe4! A common but important idea. The queen uses its bishop as a catapult (usually called a battery, a term Silman avoids because it reminds him of a marital debacle) to land deep and decisively on h7. It’s also known as “riding the Bishop’s vapors.”' } },
    { t: 'line', fen: D.d51, pre: ['Qe4'], title: 'Riding the vapors',
      lines: [
        { name: '1…f5', moves: [
          'f5', 'exf6|2.exf6 e.p.', 'Rxf6', 'Re1', 'Na5|There’s no real defense.', 'Qh7+', 'Kf7', 'Bg5!',
          'Qg8|Black has nothing better.', 'Bxf6', 'Qxh7', 'Bxh7', 'Bxf6', 'Be4|Black doesn’t have enough compensation for the lost Exchange.' ] },
        { name: '1…g6', moves: [
          'g6|No salvation here.', 'Bxh6', 'Nxe5|This makes a bad situation worse.', 'Qxb7', 'Nxd3', 'Qa6', 'Nb2', 'Bxf8', 'Bxf8',
          'Rfb1|Black loses the knight, leaving White an extra rook.' ] },
        { name: '3…Qd7', moves: [
          'f5', 'exf6', 'Rxf6', 'Re1', 'Qd7|Trying to hold on to e6 falls on its face.', 'Qh7+', 'Kf7',
          'Bg5!|(5…Rxf3 6.Bg6+ Kf8 7.Qh8 is mate.)', 'hxg5', 'Nxg5+', 'Ke8', 'Qg8+', 'Rf8', 'Nxe6', 'Rxg8',
          'Bg6|This would make Black’s toes curl. (7…Bf8 8.Nxe6 is a mercy killing.)' ] },
        { name: '5…hxg5', moves: [
          'f5', 'exf6', 'Rxf6', 'Re1', 'Na5', 'Qh7+', 'Kf7', 'Bg5!', 'hxg5', 'Nxg5+', 'Ke8', 'Nxe6', 'Rxe6', 'Qg8+', 'Kd7', 'Qxe6+', 'Kc7',
          'Qxe7+|No hope at all.' ] } ] }
  ]},

  /* ───────────── BISHOPS 3: USEFUL ───────────── */
  { id: 'useful-bishop', label: B, title: 'Useful beats pretty', short: 'Useful', pages: 'pp. 58–62', steps: [
    { t: 'square', fen: D.d52, title: 'Volokitin–Pelletier, Biel 2005',
      body: `<p>Active bishops are nice, but at times they merely claim domination of unimportant real estate. The dream bishop is both useful and active.</p>
<p>White’s e3-bishop is active, eyeing two diagonals. But g1–a7 is blocked (“the b6-pawn is a rock”), and c1–h6 has nothing to do with the battle for the central dark squares.</p>`,
      q: 'Which square is screaming for the bishop’s attention? Click it.',
      ok: ['d6'],
      near: { c5: 'Black’s b6-pawn covers c5.', d4: 'White’s queen already sits there.' },
      nudge: 'Look for a central dark square that no Black pawn can ever cover.',
      after: { marks: { d6: 'r' },
        text: 'd6. White’s potential dark-square control is offset by his weak c-pawns, so Black has chances too. But it’s up to White to milk his positive imbalances for all they’re worth.' } },
    { t: 'move', fen: D.d52, title: 'Twenty-six minutes',
      q: 'After 26 minutes’ thought, Volokitin played the most principled move. Find it.',
      seq: [ { ok: ['Bc1'], hints: ['The bishop is on the wrong diagonal for d6.', 'Step back, so it can come again via a3.'] } ],
      after: { arrows: [['e3','c1','g'],['c1','a3','g'],['a3','d6','g']],
        text: '11.Bc1! heading for a3 and, ultimately, d6. Now Black has to be very careful that his king doesn’t get stuck in the center.' } },
    { t: 'line', fen: D.d52, pre: ['Bc1'], title: 'Active, and now useful',
      lines: [
        { name: 'Game', moves: [
          'e5!|A fine move: it stops e4–e5 ideas and chases White’s queen off its powerful central post.',
          'Qd2', 'O-O', 'Ba3', 'Re8', 'Bb5',
          'a6|14…Re6! 15.c4 Bb7 16.0-0-0 would have been more or less equal.',
          'Bd6|The bishop has arrived.', 'Qa7', 'Bc4', 'b5', 'Bb3', 'Bb7', 'O-O-O', 'a5', 'a3', 'Rac8', 'g4', 'Rc6', 'g5', 'Nh5', 'Bxe5', 'Qc5', 'Qxd7', 'Qxe5', 'Bxf7+', 'Kf8', 'Bxe8', 'Rc7', 'Qd8', 'Qf4+', 'Kb1', 'Rc8',
          'Qb6|1–0.' ] },
        { name: '11…Qc5?', moves: [
          'Qc5?', 'Qxc5', 'bxc5', 'Ba3', 'd6', 'O-O-O', 'Ke7', 'e5', 'dxe5', 'Bxc5+', 'Ke8', 'Bb5+', 'Bd7', 'Rxd7', 'Nxd7', 'Rd1', 'Rd8',
          'c4|Volokitin’s analysis: “with the idea of Ba4, Ba3, c5 and c6 and wins.”' ] },
        { name: '11…Bb7?', moves: [
          'Bb7?', 'Ba3', 'Rc8', 'c4', 'Ba6', 'e5', 'Ng8', 'Bd3!', 'Bxc4', 'O-O', 'Bxd3',
          'cxd3|Black’s lack of development and central king leave him with serious long-term difficulties.' ] } ] },
    { t: 'read', fen: D.d52, pre: ['Bc1'], arrows: [['c1','a3','g'],['a3','d6','g']], title: 'Style vs. substance',
      body: RULE('Rule', 'An active bishop might look good, but a useful bishop trades style for substance: it addresses the deeper needs, both dynamic and defensive, of the position.') +
        '<p>A useful bishop can also be purely defensive, as the next game shows.</p>' },
    { t: 'choice', multi: true, fen: D.d53, title: 'Gamera16–MrSchlock, Internet 2006',
      body: `<p>You’d think White stands better. His bishop is far more active than Black’s silly-looking one, the e6-pawn is weak on an open file facing a pair of rooks, e5 is a gaping wound in the middle of the board, and it’s White’s move.</p>`,
      q: 'Why isn’t White simply better? Tick all that apply.',
      opts: [
        { x: 'Black threatens …Rxf3, shattering White’s king position', ok: true },
        { x: 'White’s d4-pawn isn’t as safe as it looks', ok: true },
        { x: 'Black’s ugly d7-bishop single-handedly keeps e6 intact', ok: true },
        { x: 'White’s active bishop is guarding both e5 and d4', fb: 'It proudly rules the b1–h7 diagonal, but neither e5 nor d4 is on it. It helps with none of White’s problems.' },
        { x: 'White’s rooks will win the e6-pawn next move', fb: 'Black’s d7-bishop defends it: one bishop is holding off two enemy rooks.' } ],
      after: { arrows: [['d7','e6','g'],['f7','f3','r']],
        text: 'One bishop is holding off two rooks. And once e6 is no longer in peril, that “inactive” piece can emerge via …Bb5, …Ba4, …Bd7–e8–g6 or …Bd7–e8–h5. White can avoid …Rxf3 with 1.Re3 or 1.Ne5.' } },
    { t: 'line', fen: D.d53, title: 'The defender becomes an attacker',
      body: '<p>The book’s main line follows the game to 5…Qh5, then continues with Silman’s analysis of 6.Kh2. The second tab shows what actually happened.</p>',
      lines: [
        { name: 'Silman’s line', moves: [
          'Ne5|(1.Re3 runs into 1…Rxf3!, see the last tab.)', 'Nxe5|Not 1…Nxd4? 2.Bg6 Nxe2+ 3.Rxe2.',
          'Rxe5|2.dxe5 makes no sense: it fills the hole on e5, turns the d5-pawn into a passer and blocks both rooks. Make moves that do good things for your position, not for your opponent’s!',
          'Qh4', 'R1e2', 'Qf4', 'R5e3', 'Qg5', 'g3', 'Qh5',
          'Kh2|From here it’s analysis: the game went 6.f4 (second tab).', 'e5', 'dxe5|Not 7.Rxe5?? Qxh3+ 8.Kg1 Bg4.', 'Qxh3+', 'Kg1', 'd4',
          'Re4|(9.e6 dxe3 10.exf7+ Rxf7 11.Rxe3 Bc6 12.Be4 Bxe4 13.Rxe4 Qf5 peters out to equality.)', 'Rf3', 'Bc4+', 'Kh8', 'Qe1', 'd3', 'Rd2',
          'Bc6|Once a useful defender, now Black’s bishop has morphed into a fierce attacker!',
          'Rh4', 'Qf5', 'Bxd3', 'Rxd3', 'Rf4', 'Qh3', 'Rxf8+', 'Kh7', 'f3', 'Rxd2', 'Qxd2', 'Qxg3+', 'Qg2', 'Qe1+|The book’s line ends in a draw.' ] },
        { name: 'The game', moves: [
          'Ne5', 'Nxe5', 'Rxe5', 'Qh4', 'R1e2', 'Qf4', 'R5e3', 'Qg5', 'g3', 'Qh5',
          'f4|In the actual game White set a trap…', 'Qxh3??|…and Black fell right into it. 6…g5 was correct, with mutual chances in a complex battle.',
          'Rh2|MrSchlock got that “I’m going to vomit” feeling of realizing he had hung his queen.', 'Qg4', 'Rh4|1–0, since the queen is lost.' ] },
        { name: '1.Re3', moves: [
          'Re3', 'Rxf3!|MrSchlock had missed this idea earlier, when he blitzed a move to save time; he insisted he wouldn’t miss it again.',
          'Rxf3', 'Rxf3', 'Be2', 'Rxf2', 'Kxf2', 'Qh4+', 'Kg1', 'Qxd4+', 'Qxd4',
          'Nxd4|With two good center pawns for the Exchange, Black has no reason to be unhappy.' ] } ] }
  ]},

  /* ───────────── BISHOPS 4: TALL-PAWN ───────────── */
  { id: 'tall-pawn', label: B, title: 'The Tall-Pawn', short: 'Tall-Pawn', pages: 'pp. 62–65', steps: [
    { t: 'move', fen: D.d55, orient: 'b', title: 'The entombed bishop',
      body: '<p>The worst Tall-Pawns are entombed bishops. In the middlegame or the endgame, the side with one is in effect playing a piece down. Here White’s h2-bishop is a true nightmare.</p>',
      q: 'Black to move. His only concern is getting his king to e2, where it can vacuum up White’s kingside pawns, and there’s only one way. Find it.',
      seq: [ { ok: ['c3'], hints: ['Black’s a-pawn could become an outside passed pawn.', 'A pawn sacrifice drags White’s king away.'] } ],
      after: { text: '1…c3! turns the a4-pawn into an outside passed pawn. Once White’s king is forced to the a-file to capture it, Black’s king has a clear path to e2.' } },
    { t: 'line', fen: D.d55, pre: ['c3'], orient: 'b', title: 'The road to e2',
      lines: [
        { name: '3.Bg1', moves: ['bxc3+', 'Kc4', 'Bg1', 'a3', 'Bh2', 'a2', 'Kb2', 'a1=Q+', 'Kxa1', 'Kxc3', 'Kb1', 'Kd2', 'Bg1', 'Ke2', 'Kc1', 'Kf1', 'Kd2', 'Kxg1', 'Ke3', 'Kg2|…and f2 falls.'] },
        { name: '3.Kb2', moves: ['bxc3+', 'Kc4', 'Kb2', 'a3+', 'Kxa3', 'Kxc3', 'Ka4', 'Kd3', 'Kb4', 'Ke2', 'Bg1', 'Kf1|0–1.'] } ] },
    { t: 'move', fen: D.d56, title: 'Daniel S–Gong, ICC 2007',
      body: '<p>The most common kind of entombed bishop. Silman taught his student Daniel S the Botvinnik setup in the English Opening and pointed out a typical device. To his surprise, it turned up in many of Daniel’s blitz games and reeled in one point after another. Here Black has badly misplayed the opening.</p>',
      q: 'White to move. Bury the g7-bishop.',
      seq: [ { ok: ['f6'], hints: ['A pawn can attack the bishop.', 'Its only retreat buries it on h8.'] } ],
      after: { marks: { h8: 'r' },
        text: '17.f6 forces the bishop to h8, where it lies like someone buried alive for the rest of the game. With, in effect, a piece more, White can play anywhere: 17…Bh8 18.Bf3 Nf4 19.Bxf4 exf4 20.Nexf4 Ne5 21.Ne7+, 1–0.' } },
    { t: 'choice', multi: true, fen: D.d57, title: 'Grischuk–Bauer, Port Barcares 2005',
      body: '<p>Entombed bishops are the exception. The most common Tall-Pawns are simply trapped behind, and blocked by, their own pawns.</p>',
      q: 'White to move. Why is Black’s g6-bishop a Tall-Pawn? Tick all that apply.',
      opts: [
        { x: 'It can’t emerge on h5, which White’s queen controls', ok: true },
        { x: 'Escaping to f7 or e8 via …f7–f6 would leave e6 a seriously weak target', ok: true },
        { x: 'White’s queen pins it against Black’s king', fb: 'There’s no pin: the f3-queen shares no line with the bishop and the king. It does keep h5 under wraps, though.' },
        { x: 'White can win it at once with h2–h4–h5', fb: 'Not at once: White’s own knight stands on h4. Ng2 first prepares h4–h5 to torment the bishop, but that’s a plan, not a trap.' } ],
      after: { marks: { g6: 'r', h5: 'y', e6: 'y' },
        text: 'It can’t come out on h5, and if it tries for f7 or e8 (not great squares either), the e6-pawn turns into a weak target. It really does look like a Tall-Pawn, doesn’t it?' } },
    { t: 'line', fen: D.d57, title: 'Kill the counterplay first',
      body: '<p>White isn’t in any hurry. First he kills Black’s counterplay (why let a tied-up opponent shed his chains?), then he prepares his own decisive queenside breakthrough.</p>',
      lines: [
        { name: 'Game', moves: [
          'Ng2|Stopping …Bxh4, heading for f4, and preparing h2–h4–h5 to torment the bishop.', 'Nd5', 'Nf4', 'O-O-O',
          'Rfe1|The rook eyes e5 and rules out …f7–f6 right away.', 'Nxf4', 'Bxf4', 'Bd6', 'Bxd6', 'Qxd6',
          'Re5|White’s bishop will be active in the center and on the queenside, never challenged by the lump on g6. The rook prepares to double and stops a …c6–c5 break.',
          'Kb8', 'Bc4|Making way for the b-pawn.', 'Rhe8|Hoping for …f7–f6 and …e6–e5.', 'Rae1!|Access denied! No counterplay allowed!', 'Re7',
          'b4|Preparing a queenside pawn storm.', 'Rc7?|Staying passive leaves Black no hope of survival.', 'h4', 'h5|A classic Tall-Pawn on g6.' ] },
        { name: '24…Rde8', moves: [
          'Ng2', 'Nd5', 'Nf4', 'O-O-O', 'Rfe1', 'Nxf4', 'Bxf4', 'Bd6', 'Bxd6', 'Qxd6', 'Re5', 'Kb8', 'Bc4', 'Rhe8', 'Rae1', 'Re7', 'b4',
          'Rde8|Silman’s recommendation: go all out for …f7–f6 and …e6–e5, even at the cost of a pawn.', 'Qf4!', 'f6!',
          'Rxf5!|Not 26.Rxe6? Qxf4 27.gxf4 Rxe6 28.Rxe6 Rg8 29.Kf1 Bf7, winning the Exchange.', 'e5', 'dxe5', 'fxe5', 'Qh6', 'Rd7', 'Rf3', 'e4', 'Rfe3',
          'Rf8|White is a solid pawn up, but all of Black’s pieces are dancing to their own tune. An active army always gives you at least some fighting chances.' ] } ] },
    { t: 'move', fen: D.d58, title: 'The shot the game missed',
      q: 'White to move. The game went 26.a4. Find the winning move White missed.',
      seq: [ { ok: ['Bxe6'],
        wrong: { a4: { fb: 'That’s the game move, and it misses a tactic.' } },
        hints: ['Look at the e6-pawn.', 'Take it with the bishop.'] } ],
      after: { text: '26.Bxe6! wins: 26…f4 (26…fxe6 27.Rxe6) 27.Bh3 fxg3 28.Qxg3.' } },
    { t: 'line', fen: D.d58, title: 'Alone and forgotten',
      lines: [ { moves: [
        'a4', 'Qf8', 'Qf4|This freezes the f5-pawn, aims at Black’s king along h2–b8 and denies Black’s queen h6.', 'Rdc8', 'Bf1', 'Bh7', 'Be2', 'Bg6', 'Bf3', 'Ka8', 'b5', 'Qa3', 'a5', 'cxb5', 'Rxb5', 'a6', 'Rxb7', 'Rxb7', 'Rb1',
        'Qe7|(35…Rcb8 36.Qc7.)', 'Rxb7', 'Qxb7', 'Bxb7+', 'Kxb7', 'Qd6', 'Rc6', 'Qb4+', 'Kc8',
        'f4|1–0. Even at the end, the black bishop is still sitting on g6, alone and forgotten. Think twice before putting your pawns on your bishop’s color: do it only if the bishop can get outside the chain, or is useful inside it.' ] } ] }
  ]},

  /* ───────────── BISHOPS 5: CURES ───────────── */
  { id: 'tall-pawn-cures', label: B, title: 'Curing a Tall-Pawn', short: 'Cures', pages: 'pp. 66–68', steps: [
    { t: 'choice', multi: true, fen: D.d59, title: 'Three cures',
      body: '<p>All the knowledge and good intentions in the world won’t stop you from ending up with a Tall-Pawn from time to time.</p>',
      q: 'You’re stuck with a Tall-Pawn. What does Silman tell you to do? Tick all that apply.',
      opts: [
        { x: 'Get your pawns off the color of your bishop, unblocking it', ok: true },
        { x: 'Get your bishop outside the pawn chain', ok: true },
        { x: 'Exchange it for an enemy bishop or knight', ok: true },
        { x: 'Put more pawns on its color, so that it has something to defend', fb: 'That makes it worse. Think twice before placing pawns on your bishop’s color at all.' },
        { x: 'Avoid trading it, since a bishop is worth more than a knight', fb: 'Trade your bad pieces for your opponent’s good ones: a Tall-Pawn is a bad piece, whatever the point count says.' } ] },
    { t: 'choice', fen: D.d59, title: 'Daniel S–metapuff, ICC 2007',
      body: '<p>A slow game, so there was plenty of time to think, yet both sides ignored all three cures. Black was used to opponents trying to swap dark-squared bishops, and had learned to avoid it: after 13…Re8, Bh6 can be met by …Bh8, with no rook left on f8 to be won.</p>',
      q: 'Is 13…Re8 a good idea?',
      opts: [
        { x: 'No: the g7-bishop is a Tall-Pawn, so Black should welcome the exchange', ok: true },
        { x: 'Yes: the g7-bishop guards the dark squares around Black’s king and must be kept', fb: 'It does defend some squares, but all in all it’s a pretty ugly piece, trapped behind its chain.' },
        { x: 'Yes: after a trade on g7, a White knight would take over the dark squares', fb: 'White has no knights left. Black should be glad to swap his bad bishop for White’s good one.' } ],
      after: { text: 'Black should welcome the exchange of dark-squared bishops with open arms: the g7-bishop is a Tall-Pawn trapped behind its chain. This misconception rears its head again a few moves later.' } },
    { t: 'move', fen: D.d59, title: 'White’s bishop exam',
      body: RULE('Rule', 'Don’t hesitate to exchange your bad pieces for the opponent’s good ones!') + '<p>White fails his bishop exam too. His g2-bishop isn’t very happy either.</p>',
      q: 'White to move. Find the move that cures White’s own bishop.',
      seq: [ { ok: ['Bh3'],
        wrong: { Rac1: { fb: 'That’s the game move: White also fails his bishop exam. His g2-bishop needed help first.' } },
        hints: ['The g2-bishop is stuck behind its own pawns.', 'Get it outside the pawn chain.'] } ],
      after: { arrows: [['g2','h3','g'],['h3','c8','g']],
        text: '14.Bh3 is correct: outside the pawn chain, it also stops …Ng4 ideas after White pushes his f-pawn to f4, and keeps Black from posting a rook on the open c-file.' } },
    { t: 'move', fen: D.d59, pre: METAPUFF, title: 'Feel the bishop’s pain',
      body: '<p>The game went 14.Rac1 Qb6 15.f4 Nd7 (15…Ng4, heading for e3, was better) 16.f5 (16.Bh3 was still screaming for attention) 16…f6. White, thinking only of mate, has now blocked the h3–c8 diagonal himself.</p>',
      q: 'White to move. The game went 17.Bh6??. What did White need to play?',
      seq: [ { ok: ['fxg6'],
        wrong: { Bh6: { fb: 'That’s the game move. 17…g5! 18.Bxg7 Kxg7 would have got rid of Black’s Tall-Pawn and kept White’s pawn on f5, turning the g2-bishop into one.', line: ['Bh6??', 'g5', 'Bxg7', 'Kxg7'] } },
        hints: ['White’s light-squared bishop needs the h3–c8 diagonal back.', 'It costs a piece, but unlock the diagonal.'] } ],
      after: { text: '17.fxg6! It sacrifices a piece, but White blocked the diagonal with f4–f5, so now he has to unlock it. Try not to entomb your own bishop behind its pawn chain.' } },
    { t: 'line', fen: D.d59, pre: METAPUFF, title: 'The light-squared bishop decides',
      body: '<p>Notice the huge role White’s ignored light-squared bishop plays in all these lines.</p>',
      lines: [
        { name: '17…fxg5', moves: ['fxg6', 'fxg5', 'gxh7+', 'Kh8|Trying to hide behind White’s pawn. (18…Kxh7 19.Rf7 Qd8 20.Rc7 Qxc7 21.Qxg5 is game over.)', 'Rf7', 'Qd8', 'Bh3', 'Nc5', 'b4', 'Na6', 'Bc8!!', 'Rxc8', 'Rxc8', 'Qxc8', 'Qxg5|Devastating.'] },
        { name: '17…hxg6', moves: ['fxg6', 'hxg6', 'Bh3|Strong.'] },
        { name: '17…Qd8', moves: ['fxg6', 'Qd8', 'gxh7+', 'Kxh7', 'Bh3', 'fxg5', 'Rf7', 'Re7', 'Rxe7', 'Qxe7', 'Rc7', 'Rd8', 'Rxb7|A winning attack for White.'] } ] },
    { t: 'move', fen: D.d60, orient: 'b', title: 'Black’s bishop exam',
      body: '<p>“Both sides are getting solid Fs in Bishops 101,” says Silman. After 17.Bh6??, Black has a chance to cure his own Tall-Pawn.</p>',
      q: 'Black to move. Get rid of the g7-bishop on good terms.',
      seq: [ { ok: ['g5'],
        wrong: { Bh8: { fb: 'That’s the game move, 17…Bh8??: poor metapuff is still trying to keep his Tall-Pawn. Now White wakes up and smells the stagnating bishops.', line: ['Bh8??', 'fxg6', 'hxg6', 'Bh3'] } },
        hints: ['Keep White’s pawn on f5, so White’s light-squared bishop stays blocked.', 'Offer the trade of dark-squared bishops.'] } ],
      after: { text: '17…g5! 18.Bxg7 Kxg7: Black gets rid of his inactive bishop while keeping White’s pawn on f5, which turns the g2-bishop into the Tall-Pawn. With a safe king and a knight against an inactive bishop in a closed position, Black would be very comfortable.' } },
    { t: 'line', fen: D.d60, orient: 'b', title: 'Outside the chain',
      body: '<p>The rest of the game shows how strong a bishop becomes once you get it outside the pawn chain.</p>',
      lines: [ { moves: [
        'Bh8??', 'fxg6|Suddenly White wakes up and smells the stagnating bishops!', 'hxg6', 'Bh3|(19.h4 followed by 20.Bh3 was probably even more accurate.)',
        'Nc5', 'b4', 'Na6', 'a3', 'Nc7', 'Qc2', 'Re7', 'Qd2', 'Nb5', 'Be6+', 'Kh7', 'h4', 'Nxa3', 'Kg2', 'Nb5', 'Rh1', 'Nc3', 'Rcf1', 'Qxb4', 'h5', 'g5', 'Bxg5', 'fxg5', 'Qxg5', 'Rg7', 'Qf5+', 'Kh6', 'Qf6+', 'Kh7', 'Bf5+', 'Kg8', 'Qe6+', 'Rf7', 'Bh7+', 'Kxh7',
        'Qxf7+|(37.Rxf7+ mates.)', 'Bg7', 'h6', 'Qb2+', 'Rf2', 'Qxf2+', 'Kxf2', 'Nxe4+', 'Kg2|1–0.' ] } ] },
    { t: 'sort', fen: D.d57, title: 'Active, useful or Tall-Pawn?',
      q: 'Sort the chapter’s bishops the way Silman describes them.',
      bins: ['Active', 'Useful', 'Tall-Pawn'],
      items: [
        ['White’s c4-bishop in the first lesson, on the a2–g8 diagonal', 0, 'Outside the chain on a clutter-free diagonal, “a real fire breather”.'],
        ['Volokitin’s e3-bishop before 11.Bc1, eyeing two diagonals that didn’t matter', 0, 'Active, as Silman says, but not useful: it had nothing to do with d6.'],
        ['Black’s d7-bishop in Gamera16–MrSchlock, holding e6 against two rooks', 1, 'Ugly to look at, but its absence would cause serious difficulties.'],
        ['Bauer’s g6-bishop, unable to come out on h5', 2, 'Trapped behind its own pawns with no useful function.'],
        ['Gong’s bishop after 17.f6 sent it to h8', 2, 'Entombed: the worst kind of Tall-Pawn.'] ] },
    { t: 'read', fen: D.d59, title: 'Knowing isn’t doing',
      body: `<p>Knowing a concept in theory is one thing; noticing it and using it in a real game is another, and that goes right up the rating ladder. One 2150 FIDE student got angry when Silman began to talk about minor pieces: “I already know all that stuff!” Yet as they went through his games, he failed to apply any of it.</p>
<p>The cure Silman prescribes:</p>
<ul><li>Learn the basic ideas and concepts.</li><li>Reinforce them by constant repetition.</li><li>Solve as many imbalance problems as you can.</li><li>Go through your own games looking for where you could have improved the “life” of your minor pieces.</li></ul>` }
  ]},

  /* ───────────── BISHOPS 6: OPPOSITE COLORS ───────────── */
  { id: 'opposite-bishops', label: B, title: 'Bishops of opposite colors', short: 'Opposite colors', pages: 'pp. 69–74', steps: [
    { t: 'choice', fen: D.d61, title: 'An insane position',
      body: '<p>Bishops of opposite colors are a battle between creatures in different dimensions. They can’t touch each other, can’t defend what the other attacks, and pawns or a king on the other color are out of the ghost-bishop’s reach.</p>',
      q: 'White is two pawns and three pieces up, and his king is better placed. Yet it’s a dead draw. Why?',
      opts: [
        { x: 'White’s bishops can’t touch a light square, so only his king can attack c6 and g6, and they’re too far apart', ok: true },
        { x: 'Black’s king and bishop have built an unbreakable blockade on the dark squares', fb: 'Black’s king on c6 and bishop on h5 both stand on light squares. The point is that every White bishop runs on dark ones.' },
        { x: 'White’s pawns are all blocked, so he can never create a passed pawn', fb: 'White would get a passer with h4–h5 the moment Black’s bishop lost touch with h5. Black just never lets that happen.' },
        { x: 'Black is so short of moves that every line ends in stalemate', fb: 'Black always has a pass move: with his king (…Kc6–d7 or d5 and back) or his bishop (…Bh5–d1–h5).' } ],
      after: { text: 'White’s armada of dark-squared bishops can’t touch a light square to save their lives. Only White’s king can attack c6 and the g6-pawn, and it can’t reach both, so Black always has a pass move with his king or bishop.' } },
    { t: 'line', fen: D.d61, title: 'Pass, pass, pass',
      lines: [
        { name: 'Main line', moves: [
          'Ke6', 'Bd1', 'Kf7',
          'Bh5|The bishop has two jobs: defend g6 if it’s attacked, and never lose contact with h5, so that h4–h5 can always be met by …Bxh5.',
          'Bce5', 'Kd7', 'Bd6', 'Kc6', 'Kf6', 'Kd5', 'Ke7|Threatening to take over c6 with Kd7.',
          'Kc6|Whenever White’s king challenges for c6, Black’s king must scurry back and let the bishop take over the passing.',
          'Bc3', 'Bd1', 'Ke6', 'Bg4+', 'Kf7', 'Bh5', 'Kf6', 'Kd7|½–½: White can’t make any progress.' ] },
        { name: '2…Bc2??', moves: ['Ke6', 'Bd1', 'Kf7', 'Bc2??', 'h5', 'gxh5', 'g6|Black’s remaining piece will soon have to sacrifice itself on g6 or g8.'] },
        { name: '7…Kd5??', moves: ['Ke6', 'Bd1', 'Kf7', 'Bh5', 'Bce5', 'Kd7', 'Bd6', 'Kc6', 'Kf6', 'Kd5', 'Ke7', 'Kc6', 'Bc3', 'Kd5??', 'Kd7', 'Bg4+', 'Kc7|White has taken over c6, freeing the c5-pawn.'] } ] },
    { t: 'move', fen: D.d62, pre: ['Bf5'], title: 'Two targets, one step apart',
      body: `<p>Remove three of White’s bishops from the last position and you get a realistic ending where two healthy extra pawns don’t win. That’s where the quasi-truth comes from: opposite-colored bishops <i>often</i> let the defender draw a lost ending. Often, not always.</p>
<p>Here the dynamics are the same: White wins if he wins the e6-pawn, takes over c6, or makes his e5-pawn a passer. But this time the two targets are just a step apart. (With Black’s bishop on a2, b3, c4 or d5, it would be a draw.)</p>`,
      q: 'Black has played 1…Bf5. White to move and win.',
      seq: [
        { ok: ['d5+'], reply: 'exd5', say: '2…Kxd5 gives up c6 after 3.Kd7, when 4.c6 follows.',
          hints: ['Black’s king guards c6 and his e6-pawn guards d5. Overload them.', 'A pawn check on d5.'] },
        { ok: ['e6'], hints: ['The e-pawn is now a passed pawn.'] } ],
      after: { text: '2.d5+! exd5 3.e6 d4 4.Kf7 d3 5.e7 Bd7 6.Bf4, 1–0.' } },
    { t: 'line', fen: D.d62, title: 'If 1…Bg8',
      lines: [
        { name: '2…exd5', moves: [
          'Bg8|No better.', 'd5+!|The key: Black takes with the king and gives up c6, or takes with the pawn and gives White a passed e-pawn.',
          'exd5', 'e6', 'd4|(3…Bh7 4.Kf6.)', 'Kf6', 'd3', 'e7', 'Kd7', 'c6+', 'Ke8', 'c7|A pawn queens.' ] },
        { name: '2…Kxd5', moves: ['Bg8', 'd5+', 'Kxd5', 'Kd7', 'Bf7', 'c6', 'Be8+', 'Kxe8', 'Kxc6', 'Ke7', 'Kd5', 'Kd7'] } ] },
    { t: 'move', fen: D.d63, title: 'Reprintsev–Guo, Ottawa 2007',
      body: `<p>If you have an extra pawn or two and opposite-colored bishops might make winning a nightmare, go out of your way to exchange one of the bishops. It sounds obvious, but Silman has seen many players miss the chance and pay for it with a lost half point.</p>
<p>Here White has a solid extra pawn and the superior king, which would love to rush in via Kd3–c4–b5–a6. But the d4-pawn is under pressure, a possible …Nc7 would keep White’s king out of b5, and the bishops are of opposite colors.</p>`,
      q: 'White to move. End the opposite-bishops “threat”.',
      seq: [ { ok: ['Bxe6'], hints: ['Which Black piece can the bishop take?', 'Snap off the knight.'] } ],
      after: { text: '29.Bxe6! fxe6 30.Nf4 (threatening Ng6+ and tying Black’s king to e6) 30…Bg7 31.a4 e5 32.dxe5 dxe5 (32…Bxe5 33.Ng6+ and 34.Nxe5 leads to a hopelessly lost king-and-pawn ending) 33.Nd5+ Kd6 34.Kc4, 1–0. No muss, no fuss.' } },
    { t: 'choice', multi: true, fen: D.d64, orient: 'b', title: 'With rooks on, the attacker’s friend',
      body: '<p>Opposite bishops raise the defender’s chances in many inferior endings. But the same opposite bishops favor the attacker, in the middlegame or the endgame, once more pieces are on the board.</p>',
      q: 'Black to move. White is two pawns up. What makes Black’s life a living hell? Tick all that apply.',
      opts: [
        { x: 'White’s rook and bishop both hit f7, immobilizing Black’s army', ok: true },
        { x: 'White’s extra pawn on the kingside', ok: true },
        { x: 'White’s queenside majority is about to make a passed pawn', fb: 'It’s frozen by Black’s a-pawn and bishop.' },
        { x: 'Black’s bishop is a Tall-Pawn, stuck behind its own pawns', fb: 'It’s actively placed on b4, freezing White’s queenside. Black’s trouble is f7.' } ],
      after: { arrows: [['d7','f7','r'],['c4','f7','r']],
        text: 'The heat against f7 immobilizes Black completely, and with the extra kingside pawn White wins easily, improving his position while Black waits helplessly.' } },
    { t: 'line', fen: D.d64, orient: 'b', title: 'Perfect order',
      lines: [ { moves: [
        'g6', 'g4', 'Bc3', 'f5', 'gxf5+', 'gxf5', 'Bb4', 'f6', 'Bc3',
        'Kf5|White calmly brings every piece to its best square before the final assault. When your opponent is helpless, enjoy the luxury of putting every part of your position in perfect order.',
        'Bb4|The bishop has to keep a permanent eye on b4: 6…Bb2 allows 7.b4! axb4 8.a5, and the a-pawn heads for a8.',
        'e6', 'fxe6+', 'Bxe6+', 'Kh8', 'Kg6|Black will soon be mated.' ] } ] },
    { t: 'line', fen: D.d65, orient: 'b', title: 'Same position, no rooks',
      body: '<p>To see how much the rooks mattered, look at the same position without them.</p>',
      lines: [ { moves: ['Kf8', 'f5', 'Ke7|Black’s king is free, and White won’t be able to win against correct defense (though he’d be a fool not to try for a long, long time).'] } ] },
    { t: 'read', fen: D.d64, orient: 'b', title: 'Bishop lessons',
      body: `<ul><li>A bishop is <b>active</b> outside the pawn chain or on a clutter-free diagonal, <b>useful</b> when it does an important job, and a <b>Tall-Pawn</b> when it’s trapped behind its pawns doing nothing.</li>
<li>Bishops are usually strongest in open positions. Every time you move a pawn, check how it affects your bishops.</li>
<li>A useful bishop trades style for substance.</li>
<li>Think twice before putting your pawns on your bishop’s color. If you end up with a Tall-Pawn: get the pawns off its color, get it outside the chain, or trade it.</li>
<li>Opposite-colored bishops often help the defender in a pure bishop ending, but favor the attacker when more pieces remain. With extra pawns, trade one of the bishops off.</li></ul>
<p>Ready to test yourself? The next module is the book’s own set of seven Bishops tests.</p>` }
  ]},

  /* ───────────── BISHOPS TEST ───────────── */
  { id: 'bishops-test', label: 'Bishops test', title: 'Bishops test', short: 'Bishops test', test: true, pages: 'pp. 75–76, 443–455', steps: [
    { t: 'move', ref: 'tall-pawn', fen: D.d66, orient: 'b', q: 'Test 10 [level 1600–1800]. Black to move.',
      seq: [ { ok: ['Bxd5'],
        wrong: { Bd7: { fb: 'The retreat looks natural, but 2.f6 can’t be taken (2…Bxf6?? 3.Nxf6+ Nxf6 4.Bg5, or 2…Nxf6?? 3.Bg5), and after 2…Bh8 3.Bh6 White wins the Exchange and entombs the bishop.', line: ['Bd7?', 'f6', 'Bh8', 'Bh6'] } } } ],
      after: { text: 'Like it or not, 1…Bxd5 followed by …Nd4 had to be played. Giving up a useful bishop and letting White recapture on d5 favors White, but this is damage control: Black is already worse, and the retreat 1…Bd7? 2.f6 leads to something far worse. Don’t allow your pieces to be entombed!' } },
    { t: 'choice', multi: true, ref: 'opposite-bishops', fen: D.d67, orient: 'b', q: 'Test 11 [level 1400–1600]. Black to move. What factors combine to give Black a decisive advantage? Tick all that apply.',
      opts: [
        { x: 'A solid extra pawn', ok: true },
        { x: 'His bishop can sit safely on d4, eyeing f2 and blocking the d-file', ok: true },
        { x: 'Iron control of the e-file', ok: true },
        { x: 'With pieces still on, his bishop can attack what White’s bishop can’t defend', ok: true },
        { x: 'Black already has a passed pawn on the queenside', fb: 'White’s b2-pawn still covers c3, so the c-pawn isn’t passed.' },
        { x: 'Trading queens would make the win easy', fb: 'The opposite: in a pure opposite-bishops ending, White would have real drawing chances a pawn down.' } ],
      after: { text: '21…Bd4. Black’s extra pawn lets his bishop sit safely on d4, where it eyes f2 and blocks the d-file, a luxury White’s bishop doesn’t have. Black keeps pieces on, tightens up, and provokes weaknesses: 22.a4 b6 23.b3 Re5 24.Rd2 h5 … 30.Bg4? Bxf2! 31.Qe2 Rd2!, and Black won. (Averbakh–Tal, USSR Championship 1958.)' } },
    { t: 'move', ref: 'active-bishop', fen: D.d68, q: 'Test 12 [level 1400–1600]. White to move.',
      seq: [ { ok: ['e4'] } ],
      after: { text: 'Black’s b7-bishop is a true Tall-Pawn, but White’s g2-bishop is hitting granite on d5. So crack the center open and activate it: 21.e4 dxe4 (21…d4 22.Ne2 and the d-pawn falls) 22.Nxe4 Nxe4 23.Bxe4. The d-file opens for White’s rook, the hole on d6 becomes accessible, and c6 stays weak for the rest of the game. More often than not you have to make a bishop active; you can’t count on it happening by itself. (Sakaev–Malakhov, Russian Championship 2007.)' } },
    { t: 'move', ref: 'bishop-types', fen: D.d69, q: 'Test 13 [level 1400–1600]. White to move.',
      seq: [ { ok: ['Be3'] } ],
      after: { text: '21.Be3! White has two rooks for a queen, but he’s behind in development, Black’s bishops look active, and …e4–e3, opening the terrifying h1–a8 diagonal, is in the air. Blocking the e-pawn keeps that diagonal shut, so White’s rooks can take over. The battle lines were then clear: White’s rooks against Black’s light-squared bishop and queen. White won. (Ivanchuk–Leko, Morelia 2008.)' } },
    { t: 'move', ref: 'tall-pawn-cures', fen: D.d70, q: 'Test 14 [level 2100 and up]. White to move.',
      seq: [ { ok: ['e6', 'Qc4'] } ],
      after: { text: 'White’s b2-bishop is a Tall-Pawn, while Black would love a permanent blockade on e6 and d5. With Black’s king on the bishop’s diagonal, freeing it decides the game. Capablanca, then twelve, played 1.e6!! (1…Bxe6 2.Rxe6 Qxe6 3.d5+ wins the queen) 1…Bb5 2.Qxb5!! Qxb5 3.d5+ Rg7 4.exf7, and won. A far simpler win was 1.Qc4! Be6 2.Qxd5 Bxd5 3.e6. Every route busts Black’s blockade of the d4-pawn and rips open a1–h8 for the bishop. (Capablanca–Corzo, Havana 1900.)' } },
    { t: 'move', ref: 'tall-pawn-cures', fen: D.d71, q: 'Test 15 [level 1400–1800]. White to move.',
      seq: [ { ok: ['Bc2'] } ],
      after: { arrows: [['c2','a4','g']],
        text: 'Trade your bad pieces for your opponent’s good ones! White’s bishop is a Tall-Pawn, while Black’s actively patrols e8–a4 and c8–h3. 1.Bc2! prepares Ba4: 1…Qe7 (1…Qe8, preventing the trade, deserved serious thought) 2.Ba4 Bxa4 3.Nxa4 Nd8 4.b4, and White’s queenside play gave him a marked advantage. (Ehlvest–Novik, St Petersburg 1994.)' } },
    { t: 'move', ref: 'tall-pawn', fen: D.d72, q: 'Test 16 [level 2100 and up]. White to move.',
      seq: [ { ok: ['g4'] } ],
      after: { text: '17.g4! The main imbalance is White’s central majority against Black’s queenside majority, but there’s also a battle of the bishops: Black’s center and kingside pawns all stand on light squares. If that were permanent, they would be targets for White’s bishop, so White fixes them there with g4–g5 (17…f5 18.gxf5 gxf5 19.Rg1; 17…f6 18.g5 f5 19.h4). Finding subtle ways to create things that don’t yet exist is very advanced. White later won because Black’s pawns stayed on light squares. (Aronian–Svidler, Morelia/Linares 2006.)' } },
    { t: 'results', title: 'Your results', pass: 'Your bishops are ready. Next in the book: bishops vs. knights.' }
  ]}
  ]
});
}
