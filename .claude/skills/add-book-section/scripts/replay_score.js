#!/usr/bin/env node
/* Replay a game score as the book prints it and give the FEN where a diagram stands.

     node replay_score.js "1.e4 e6 2.d4 d5 … 19.Be2" --stop 19.Be2
     node replay_score.js --file WORK/scores/d31.txt --stop "19.Be2"
     node replay_score.js "16.Nb1!! Qf6 17.Qc3" --fen "<diagram FEN>"     (a line from a diagram)

   Accepts the book's notation: move numbers ("12.", "12…", "12..."), 0-0 / 0-0-0, annotation marks (! ? !! ?? !? ?!),
   "e.p.", and a result at the end. --stop takes a label ("19.Be2" or "15…Kxg7"); without it the FEN after the last
   move is printed. Every ply is checked: the first illegal move stops the run with the legal moves that land on the
   same square (or use the same piece). Single-character OCR slips (l/1, b/h, S/5/8, e/c, £/f, "NB" for Nf3) are
   repaired when exactly one repair is legal, and listed: check each against the printed page.
   Exit code 1 on an illegal move or a --stop that never comes up.
   The FEN's fullmove number follows the score, which is what the app's move linking (lib/movetext.js) needs. */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..');
const { Chess } = require(path.join(ROOT, 'lib/chess.js'));

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const file = opt('--file'), stop = opt('--stop'), fen = opt('--fen');
const text = file ? fs.readFileSync(file, 'utf8') : args.join(' ');
if (!text.trim()) { console.log('usage: replay_score.js "<score>" [--stop 19.Be2] [--fen FEN] | --file score.txt'); process.exit(2); }

// Move numbers as the scan prints them: "1 3 .Bxd4", "l l.f4", "S.d4", "lO.NxeS", "16 . . . Nd5", "2S…Qf5". Each is
// turned into a marker "#<raw><. or …>"; the loop reads l/I as 1, O as 0, S as 5 or 8, and picks the reading that
// matches the move count it is keeping (so "S." after move 7 is 8). Castling is converted first, so the 0s of
// "0-0 5.d3" are never taken for a move number.
const NUMCH = '[0-9lIOS]';
const markNums = s => s
  .replace(new RegExp(`(^|\\s)(${NUMCH}(?:\\s?${NUMCH}){0,2})\\s*(\\.\\s?\\.\\s?\\.|…|\\.)(?=\\s*[A-Za-zO£])`, 'g'),
    (m, sp, n, dots) => `${sp}#${n.replace(/\s/g, '')}${dots === '.' ? '.' : '…'} `)
  // a move split by a space before its rank: "23 .Rae l !" -> "Rael !" (the letter repair then reads Rae1)
  .replace(/([a-h])\s+([l1-8])(?=[!?+#]*(\s|$))/g, '$1$2');
const norm = s => markNums(s.replace(/0-0-0/g, 'O-O-O').replace(/0-0/g, 'O-O')).replace(/e\.p\./g, '')
  .replace(/(1-0|0-1|½-½|1\/2-1\/2)\s*$/, '');
const readings = raw => { let out = [''];
  for (const ch of raw) { const opts = ch === 'S' ? ['5', '8'] : [ch === 'l' || ch === 'I' ? '1' : ch === 'O' ? '0' : ch];
    out = out.flatMap(o => opts.map(x => o + x)); }
  return out.map(Number); };
const bare = s => s.replace(/[!?]+$/, '');
const g = new Chess(fen || undefined);
let num = +g.fen().split(' ')[5], found = !stop, out = null;
const label = (mv) => `${num}${mv.color === 'w' ? '.' : '…'}${mv.san}`;
const same = (a, b) => a.replace(/\.\.\.|…/g, '…').replace(/[!?+#]/g, '') === b.replace(/[!?+#]/g, '');

// The scan's usual misreadings, tried one character at a time on a move that isn't legal: l/1, b/h, S/5/8, e/c,
// £/f, and B for "f3" ("NB" = Nf3). A repair is used only when exactly one variant is legal, and is always reported.
const SUBS = { l: ['1'], '1': ['l'], h: ['b'], b: ['h'], S: ['5', '8'], '5': ['S'], '8': ['S'], e: ['c'], c: ['e'], t: ['f'], '£': ['f'], B: ['f3'] };
const variants = t => { const out = new Set();
  for (let i = 0; i < t.length; i++) for (const r of SUBS[t[i]] || []) out.add(t.slice(0, i) + r + t.slice(i + 1));
  return [...out]; };
const legalSans = (fen, list) => [...new Set(list.map(v => { const c = new Chess(fen).move(v, { sloppy: true }); return c && c.san; }).filter(Boolean))];
const repairs = [];

for (const tok of norm(text).split(/\s+/).filter(Boolean)) {
  if (tok.startsWith('#')) {                       // a move-number marker: pick the reading that fits the count
    const r = readings(tok.slice(1, -1)), n = r.includes(num) ? num : r[0];
    if (n !== num) console.log(`note: move number "${tok.slice(1)}" read as ${n}, but the count says ${num}`);
    num = n; continue;
  }
  if (/^\d+\.$/.test(tok)) { num = +tok.slice(0, -1); continue; }
  if (/^\d+…$/.test(tok) || /^(…|\.\.\.)$/.test(tok)) { if (/^\d/.test(tok)) num = +tok.slice(0, -1); continue; }
  if (/^[!?]+$/.test(tok)) continue;               // an annotation separated from its move
  let san = bare(tok), turn = g.turn(), mv = g.move(san, { sloppy: true });
  if (!mv) {
    let ok = legalSans(g.fen(), variants(san));                                   // one misread character
    if (!ok.length) ok = legalSans(g.fen(), variants(san).flatMap(variants));      // two ("Rthl" = Rfh1)
    if (ok.length === 1) { repairs.push(`${num}${turn === 'w' ? '.' : '…'}${tok} -> ${ok[0]}`); san = ok[0]; mv = g.move(san); }
  }
  if (!mv) {
    const legal = g.moves({ verbose: true });
    const dest = (san.match(/[a-h][1-8]/g) || []).pop(), piece = /^[KQRBN]/.test(san) ? san[0] : 'P';
    const near = legal.filter(m => m.to === dest || m.piece.toUpperCase() === piece);
    if (repairs.length) console.log(`OCR repairs so far (check each against the printed page): ${repairs.join(', ')}`);
    console.log(`ILLEGAL: ${num}${turn === 'w' ? '.' : '…'}${tok}`);
    console.log(`  position: ${g.fen()}`);
    console.log(`  candidates: ${(near.length ? near : legal).map(m => m.san).join(' ')}`);
    process.exit(1);
  }
  const lab = label(mv);
  if (stop && same(stop, lab)) { found = true; out = g.fen(); }
  if (mv.color === 'b') num++;
}
if (repairs.length) console.log(`OCR repairs (check each against the printed page): ${repairs.join(', ')}`);
if (!found) { console.log(`--stop ${stop} never came up (moves are legal; check the label)`); process.exit(1); }
console.log(out || g.fen());
