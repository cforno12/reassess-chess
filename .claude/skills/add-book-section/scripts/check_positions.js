#!/usr/bin/env node
/* Check transcribed diagram positions before any lesson is written: every FEN valid, and every line the book
   gives from that diagram legal from it.

     node check_positions.js WORK/positions.json

   positions.json:
     { "D20": { "fen": "8/8/8/P7/1K2nkP1/1P1Bp3/8/8 b - - 0 63",
                "lines": ["63…Nf2 64.Be2 Nxg4 65.a6", "…"],          // book notation or bare SAN
                "source": "copied" },                                // or "score" (replayed from a game score)
       "D21": { "fen": "…", "source": "score" } }

   A long book line that replays legally from a copied position is strong evidence the copy is right; a short or
   missing line is weak evidence, so those diagrams need the closest look on the proof sheet (proof_sheet.py).
   Also flags a side to move that is in check, and a fullmove number of 1 when a line starts at a higher number
   (the app links "29.h7+" in the text by that number). Exit code 1 on any problem. */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..');
const { Chess } = require(path.join(ROOT, 'lib/chess.js'));

const P = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const tokens = l => l.replace(/0-0-0/g, 'O-O-O').replace(/0-0/g, 'O-O').replace(/\.\.\.|…/g, ' ').replace(/(\d+)\.(?=\S)/g, '$1. ')
  .split(/\s+/).filter(t => t && !/^\d+\.?$/.test(t)).map(t => t.replace(/[!?]+$/, ''));
let bad = 0;
for (const [id, p] of Object.entries(P)) {
  const notes = [];
  const v = new Chess().validate_fen(p.fen);
  if (!v.valid) { console.log(`✗ ${id}: bad FEN (${v.error})`); bad++; continue; }
  const g = new Chess(p.fen);
  if (g.in_check()) notes.push('side to move is in check');
  const first = (p.lines || [])[0], n = first && first.match(/^\s*(\d+)\./);
  if (n && +n[1] > 1 && +p.fen.split(' ')[5] !== +n[1]) notes.push(`fullmove ${p.fen.split(' ')[5]} but the line starts at ${n[1]}`);
  const res = (p.lines || []).map(l => {
    const c = new Chess(p.fen); let k = 0;
    for (const t of tokens(l)) { if (!c.move(t, { sloppy: true })) return `illegal ${t} (ply ${k + 1})`; k++; }
    return `${k} plies ok`;
  });
  const fail = res.some(r => r.startsWith('illegal')) || notes.length;
  if (fail) bad++;
  const weak = (p.source || 'copied') === 'copied' && !(p.lines || []).some(l => tokens(l).length >= 6);
  console.log(`${fail ? '✗' : '✓'} ${id.padEnd(5)} ${res.join(' | ') || 'no lines'}${notes.length ? '  — ' + notes.join('; ') : ''}${weak && !fail ? '  (little line evidence: check the proof sheet closely)' : ''}`);
}
console.log(bad ? `\n${bad} position(s) with problems` : `\nAll ${Object.keys(P).length} positions valid; every line replays.`);
process.exit(bad ? 1 : 0);
