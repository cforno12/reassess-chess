/* Stockfish for the Node tools: the same vendored build the page runs (lib/stockfish/), spoken to over UCI.
   Load tools/load.js first (for chess.js and the parser in lib/analysis.js).
     const sf = require('./stockfish').start();
     await sf.search(fen, { depth: 18, moves: ['e2e4', …], multipv: 2 })  -> { depth, lines: [{ uci, cp, mate, depth, pv }] }
     sf.quit()
   Scores are from the side to move's point of view, as in the page. Each search starts from a cleared hash,
   so the same position at the same depth gives the same answer on every run. */
const path = require('path');
const FILE = path.join(__dirname, '..', 'lib', 'stockfish', 'stockfish-19-lite-single.js');

function start() {
  const { parse } = globalThis.Reassess.sf.util;
  const eng = require(FILE)();
  let waiting = null;
  eng.listener = raw => {
    const s = String(raw); if (!waiting) return;
    waiting.out.push(s);
    if (waiting.until.test(s)) { const w = waiting; waiting = null; w.done(w.out); }
  };
  // Commands run one at a time: each waits for the line that ends it.
  let chain = Promise.resolve();
  const send = (cmd, until) => (chain = chain.then(() => new Promise(done => {
    if (until) waiting = { until, out: [], done };
    eng.processCommand(cmd);
    if (!until) done([]);
  })));

  send('uci', /^uciok/);
  async function search(fen, { depth = 18, moves = null, multipv = 1 } = {}) {
    send('ucinewgame'); send('isready', /^readyok/);
    send(`setoption name MultiPV value ${multipv}`);
    send(`position fen ${fen}`);
    const out = await send(`go depth ${depth}` + (moves && moves.length ? ' searchmoves ' + moves.join(' ') : ''), /^bestmove/);
    const lines = [];
    for (const s of out) { const info = parse(s); if (info) lines[info.n - 1] = info.line; }
    const got = lines.filter(Boolean);
    return got.length ? { depth: Math.min(...got.map(l => l.depth)), lines: got } : null;
  }
  return { search, quit: () => { try { eng.terminate(); } catch (e) {} } };
}

module.exports = { start, FILE };
