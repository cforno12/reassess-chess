/* Stockfish analysis: one Web Worker running Stockfish 19 lite (single-threaded WASM, lib/stockfish/),
   started the first time something asks for it, so pages that never use it never download it.

   R.sf.analyse(fen, { moves, multipv, depth, ms }) -> Promise<result | null>
     moves    optional UCI moves to restrict the search to (e.g. the book move and the learner's move)
     result   { depth, lines: [{ uci, cp, mate, depth, pv: [uci…] }] }, best line first.
              cp and mate are from the side to move's point of view; a mate is also given a large cp.
     Only one search runs at a time. A new request stops the one in flight, which then resolves
     with whatever depth it had reached; a request that was waiting and got replaced resolves null.
     null also means the engine is unavailable (no Worker/WASM, failed to load): callers carry on without it.
   R.sf.stop()   stop the current search (it resolves with what it has).
   R.sf.ok       false once the engine is known not to work.

   Helpers for turning a search into words, in R.sf.util (they also load under Node for tools/validate.js):
     parse(uciLine)                      one "info … pv …" line -> { n, line } or null
     winPct(cp)                          lichess's win-probability curve, 0-100 for the side to move
     grade(drop)                         'blunder' | 'mistake' | 'inaccuracy' | null, drop in win% points
     line(fen, ucis, max)                plays UCI moves from fen: { sans, moves (verbose), text (numbered) }
     cut(moves)                          how many plies of a line to show: until the material settles
     material(moves, color)              pieces won and lost by color along those moves
     materialText(m, subject, verb)      "you lose a bishop", "White wins a pawn but loses a rook"…   */
(function () {
  const R = window.Reassess;
  const SRC = 'lib/stockfish/stockfish-19-lite-single.js';
  const MATE = 100000;

  let worker = null, booting = null, cur = null, waiting = null;
  const sf = R.sf = {
    ok: typeof Worker === 'function' && typeof WebAssembly === 'object',
    analyse, stop
  };

  function fail() {
    sf.ok = false;
    for (const j of [cur, waiting]) if (j) j.resolve(null);
    cur = waiting = null;
    if (worker) { try { worker.terminate(); } catch (e) {} worker = null; }
  }

  function boot() {
    if (booting) return booting;
    booting = new Promise(resolve => {
      const timer = setTimeout(() => { fail(); resolve(false); }, 20000);
      try { worker = new Worker(SRC); } catch (e) { clearTimeout(timer); fail(); return resolve(false); }
      worker.onerror = () => { clearTimeout(timer); fail(); resolve(false); };
      worker.onmessage = e => {
        const s = String(e.data);
        if (s === 'uciok') worker.postMessage('isready');
        else if (s === 'readyok') { clearTimeout(timer); resolve(true); worker.onmessage = ev => onLine(String(ev.data)); }
      };
      worker.postMessage('uci');
    });
    return booting;
  }

  function onLine(s) {
    if (!cur) return;
    const info = parse(s); if (info) cur.lines[info.n - 1] = info.line;
    else if (s.startsWith('bestmove')) {
      const j = cur; cur = null;
      j.resolve(result(j));
      if (waiting) { const w = waiting; waiting = null; start(w); }
    }
  }

  // One UCI "info … pv …" line -> { n (multipv index), line: { uci, cp, mate, depth, pv } }, or null for any other
  // line and for bound-only scores. Shared with the Node tools (tools/stockfish.js).
  function parse(s) {
    if (!s.startsWith('info ') || !s.includes(' pv ') || / (lower|upper)bound/.test(s)) return null;
    const sc = s.match(/ score (cp|mate) (-?\d+)/), d = s.match(/ depth (\d+)/); if (!sc || !d) return null;
    const v = +sc[2], mate = sc[1] === 'mate' ? v : null;
    const cp = mate === null ? v : (mate > 0 ? MATE - mate : -MATE - mate);
    const pv = s.slice(s.indexOf(' pv ') + 4).trim().split(/\s+/);
    return { n: +(s.match(/ multipv (\d+)/) || [0, 1])[1], line: { uci: pv[0], cp, mate, depth: +d[1], pv } };
  }

  function result(j) {
    const lines = j.lines.filter(Boolean);
    if (!lines.length) return null;
    return { depth: Math.min(...lines.map(l => l.depth)), lines };
  }

  function start(j) {
    cur = j;
    worker.postMessage(`setoption name MultiPV value ${j.multipv}`);
    worker.postMessage(`position fen ${j.fen}`);
    worker.postMessage(`go depth ${j.depth} movetime ${j.ms}` + (j.moves ? ' searchmoves ' + j.moves.join(' ') : ''));
  }

  function analyse(fen, opt = {}) {
    if (!sf.ok) return Promise.resolve(null);
    return new Promise(resolve => {
      const j = { fen, moves: opt.moves && opt.moves.length ? opt.moves : null, multipv: opt.multipv || 1,
        depth: opt.depth || 18, ms: opt.ms || 1500, lines: [], resolve };
      boot().then(ok => {
        if (!ok) return resolve(null);
        if (!cur) return start(j);
        if (waiting) waiting.resolve(null);
        waiting = j; worker.postMessage('stop');
      });
    });
  }

  function stop() {
    if (waiting) { waiting.resolve(null); waiting = null; }
    if (cur && worker) worker.postMessage('stop');
  }

  /* ── turning a search into words ── */
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' };
  const COUNT = ['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

  const winPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-4000, Math.min(4000, cp)))) - 1);
  const grade = drop => drop >= 30 ? 'blunder' : drop >= 20 ? 'mistake' : drop >= 10 ? 'inaccuracy' : null;

  // Play UCI moves from fen (at most max plies), stopping early on an illegal move.
  function line(fen, ucis, max = 99) {
    const g = new Chess(fen), moves = [];
    for (const u of ucis.slice(0, max)) {
      const mv = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      if (!mv) break; moves.push(mv);
    }
    let num = +fen.split(' ')[5], w = fen.split(' ')[1] === 'w', text = '';
    moves.forEach((m, i) => {
      text += (i ? ' ' : '') + (w ? `${num}.` : i === 0 ? `${num}…` : '') + m.san;
      if (!w) num++; w = !w;
    });
    return { sans: moves.map(m => m.san), moves, text };
  }

  // How much of a line to show: the shortest stretch (at least min plies) after which the material
  // no longer changes within max plies and no capture is pending; calm plies when nothing is captured.
  function cut(moves, min = 2, max = 7, calm = 4) {
    const end = Math.min(moves.length, max);
    if (!moves.slice(0, end).some(m => m.captured || m.promotion)) return Math.min(end, Math.max(min, calm));
    const net = k => material(moves.slice(0, k), moves[0].color).net;
    let last = end; while (last > min && moves[last] && moves[last].captured) last--;
    const final = net(last);
    for (let k = Math.min(min, last); k < last; k++) if (net(k) === final && !(moves[k] && moves[k].captured)) return k;
    return last;
  }

  // Pieces won and lost by `color` along verbose chess.js moves; even trades of the same piece cancel out.
  // Promotions are left out of the lists (the line itself shows them) but count in net.
  function material(moves, color) {
    const won = {}, lost = {}; let promo = 0;
    for (const m of moves) {
      if (m.captured) { const side = m.color === color ? won : lost; side[m.captured] = (side[m.captured] || 0) + 1; }
      if (m.promotion) promo += (m.color === color ? 1 : -1) * (VAL[m.promotion] - 1);
    }
    for (const t of Object.keys(NAME)) { const c = Math.min(won[t] || 0, lost[t] || 0); won[t] = (won[t] || 0) - c; lost[t] = (lost[t] || 0) - c; }
    const value = s => Object.keys(s).reduce((a, t) => a + VAL[t] * s[t], 0);
    return { won, lost, net: value(won) - value(lost) + promo };
  }
  const list = s => {
    const parts = ['q', 'r', 'b', 'n', 'p'].filter(t => s[t] > 0).map(t => `${COUNT[s[t]] || s[t]} ${NAME[t]}${s[t] > 1 ? 's' : ''}`);
    return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0] || '';
  };
  // subject: 'you' or 'White'/'Black'; third: true for "loses/wins", false for "lose/win".
  function materialText(m, subject, third) {
    const W = list(m.won), L = list(m.lost), s = third ? 's' : '';
    if (!W && !L) return '';
    if (!W) return `${subject} lose${s} ${L}`;
    if (!L) return `${subject} win${s} ${W}`;
    if (m.net < 0) return `${subject} lose${s} ${L} for ${W}`;
    if (m.net > 0) return `${subject} win${s} ${W} for ${L}`;
    return `${subject} trade${s} ${L} for ${W}`;
  }

  sf.util = { parse, winPct, grade, line, cut, material, materialText, MATE };
})();
