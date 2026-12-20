/* Moves and squares in text: finds the moves a lesson's text mentions (29.h7+, …Rde8, "Nd3, Nf4 and Ne6") and works
   out the position each one is played in, and the squares it names ("on c6", "the e6-knight"), so that hovering
   one shows it on the board (lib/engine.js, Board.preview). Chapter text stays as the book writes it: a move that
   can't be placed is left as plain text.

   R.movetext.context(st, tab)     the step's known positions: { spine, extra, start }
                                   spine  st.fen, each pre move, then the main line: each move-step entry's ok[0]
                                          and reply, or the moves of line tab `tab` (default 0); spine[start] is
                                          the step's own position
                                   extra  positions of wrong-move refutations and of the other line tabs
   R.movetext.link(html, ctx, at)  html with every placed move wrapped in
                                   <span class="mvref" data-fen="position before the move" data-uci="e2e4">12.e5!</span>
                                   every square in <span class="sqref" data-spot="c6">c6</span>, and every route
                                   (its squares wrapped too) in <span class="rtref" data-route="c1 d3 f4 e6">…</span>
                                   at: FEN of the position the text talks about (squares need no position)
   R.movetext.scan(html, ctx, at)  every move-like token and where it was placed (null: nowhere, and why), for tools
   R.movetext.squares(html, ctx, at)   the squares html names, as link(html, ctx, at) wraps them
   R.movetext.routes(html, ctx, at)    its routes: [{ text, squares }], the squares the arrows go through
   R.movetext.span(fen, mv, text)  the same markup for a move the code already knows (verbose chess.js move)
   R.movetext.lineHtml(fen, moves, { num })   a whole line of known moves, numbered unless num is false
   R.movetext.texts(st)            every authored text of a step with the position the page reads it in

   How a move is placed: the first rule that gives a legal move wins. The text has to agree with the move: a bare …
   is a Black move, and a + or # has to give check or mate.
     numbered, at ply p   the position the previous move left, if it is at ply p (a run: 1.Kb4 Be8 2.Ka5);
                          any known position at ply p, newest first: the text's own variations, the spine, extra
                          ("3.Bxe6, and not 3.a6?? Nc7; 3…Kxe6");
                          the previous position with the turn passed (a threat: "20.Nd8! … threat of 21.Nf7+")
     no number            continue from the previous move (only spaces between them, or a bare …);
                          `at`, or `at` with the other side to move ("Black intends …Rde8"), but not when the
                          move is legal for both sides there and nothing says whose it is (left as plain text);
                          the previous move's result with the turn passed (one side's plan: "Nd3, Nf4 and Ne6");
                          the previous move's start (alternatives: "…Nb4, …Nd4 and …Rca8"); each spine position
   A bare pawn square (e5) is a move only inside a run of moves; anywhere else it's a square name ("the knight on
   f7"). A move token can't touch a hyphen or an en dash ("d4-bishop", "a1–h8", "Ng4–e5–d3" are squares).

   Squares: any a1–h8 standing on its own ("on c6", "c6.", "g7/h8"), or before a hyphen or an en dash ("the
   e6-knight", "a1–h8", "c4–c5"), and each square of a route ("Nd3–f4–e6", without the piece letter). A square
   inside a move is part of the move, linked or not ("2.b8=Q", "…g6" stay as they are).

   Routes: squares joined by dashes, after a piece letter or not ("Nd3–f4–e6", "Rab1–b7", "c4–c5", "a1–h8"); hovering
   one draws its path as arrows. The book writes a piece's route from where it stands ("Ra1–b1–b7") or from its
   first stop ("Ng4–e5–d3–c5" for a knight on h2): when the piece isn't on the first square in `at`, the one piece
   of that kind (and file, as in "Rab1") that can move there starts the route. If there are several, or none, the
   arrows start at the first square written.
   Move numbers are read against the FEN's fullmove field, so a FEN's number has to follow the book's.
   Classic script: it also loads under Node for tools/validate.js. */
(function (root) {
  const R = root.Reassess, { clean, esc, START } = R.util;

  const SAN = String.raw`(?:O-O-O|O-O|0-0-0|0-0|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN])?)[+#]?[!?]*`;
  const TOK = new RegExp(String.raw`(?<![\w–-])(?:(\d+)(\.\.\.|…|\.)\s?|(…|\.\.\.))?(${SAN})(?![\w–-])`, 'g');
  // A square on its own, or the first square of a route with its piece letter in front (kept out of the link).
  const SQ = /(?<![A-Za-z0-9])(?:[KQRBN][a-h]?(?=[a-h][1-8][–-][a-h][1-8]))?([a-h][1-8])(?![A-Za-z0-9])/g;
  // A route: piece letter (and file) if any, then two or more squares joined by dashes.
  const ROUTE = /(?<![A-Za-z0-9])(?:([KQRBN])([a-h])?)?([a-h][1-8](?:[–-][a-h][1-8])+)(?![A-Za-z0-9])/g;
  const SKIP = '\u0001';     // stands for markup the scanner must not read through: a button, a link already made
  const INLINE = /^<\/?(?:b|i|em|strong|span|small|sup|sub|a|u|mark)\b/i;

  const uci = mv => mv.from + mv.to + (mv.promotion || '');
  const ply = fen => { const f = fen.split(' '); return 2 * (+f[5] - 1) + (f[1] === 'b' ? 1 : 0); };
  // The same position with the other side to move (chess.js has no null move); none while the side to move is in check.
  const pass = fen => {
    if (!fen || new Chess(fen).in_check()) return null;
    const f = fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-'; if (f[1] === 'w') f[5] = +f[5] + 1;
    return f.join(' ');
  };
  // san played from fen, if it's legal there, by `side` when given, and gives the check or mate it's marked with.
  const play = (fen, san, side) => {
    const g = new Chess(fen), mv = g.move(clean(san).replace(/0/g, 'O'), { sloppy: true });
    if (!mv || (side && mv.color !== side)) return null;
    if (san.includes('#') ? !g.in_checkmate() : san.includes('+') && !g.in_check()) return null;
    return { fen0: fen, fen1: g.fen(), mv };
  };

  /* ── the step's known positions ── */
  function context(st, tab = 0) {
    const g = new Chess(st.fen || START), spine = [g.fen()], extra = [];
    const run = (fen, sans, into) => { const y = new Chess(fen); for (const s of sans) { if (!y.move(clean(s), { sloppy: true })) break; into.push(y.fen()); } };
    for (const m of st.pre || []) { if (!g.move(clean(m), { sloppy: true })) break; spine.push(g.fen()); }
    const start = spine.length - 1;
    if (st.t === 'move') for (const q of st.seq || []) {
      for (const w of Object.values(q.wrong || {})) if (w && w.line) run(g.fen(), w.line, extra);
      if (!q.ok || !q.ok[0] || !g.move(clean(q.ok[0]), { sloppy: true })) break;
      spine.push(g.fen());
      if (q.reply) { if (!g.move(clean(q.reply), { sloppy: true })) break; spine.push(g.fen()); }
    }
    const from = spine[start];
    (st.lines || []).forEach((L, i) => run(from, L.moves.map(x => x.split('|')[0]), i === tab ? spine : extra));
    return { spine, extra, start };
  }

  /* ── reading the text ── */
  // html -> { plain, map }: the text the scanner reads, and for each of its characters the index in html (-1 for
  // a stand-in). Inline tags read as nothing, other tags as a space, a button or a link already made as SKIP.
  function flatten(html) {
    let plain = '', last = 0; const map = [];
    const text = (a, b) => { plain += html.slice(a, b); for (let i = a; i < b; i++) map.push(i); };
    const re = /<span class="rtref"[^>]*>(?:[^<]+|<span class="sqref"[^>]*>[^<]*<\/span>)*<\/span>|<span class="(?:mv|sq)ref"[^>]*>[^<]*<\/span>|<button\b[\s\S]*?<\/button>|<[^>]*>/g;
    for (const m of html.matchAll(re)) {
      text(last, m.index);
      const t = m[0], fill = /^<(?:span class="(?:mv|sq|rt)ref"|button)/.test(t) ? SKIP : INLINE.test(t) ? '' : ' ';
      if (fill) { plain += fill; map.push(-1); }
      last = m.index + t.length;
    }
    text(last, html.length);
    return { plain, map };
  }

  // Every move-like token of plain text, in order, each with r = { fen0, fen1, mv } or null where it can't be placed.
  // Without ctx the tokens are only found (so that squares inside them are known to be part of a move).
  function resolve(plain, ctx, at) {
    ctx = ctx || { spine: [], extra: [] };
    const known = new Map();
    const remember = (f, front) => { const p = ply(f); if (!known.has(p)) known.set(p, []); known.get(p)[front ? 'unshift' : 'push'](f); };
    for (const f of ctx.spine) remember(f);
    for (const f of ctx.extra || []) remember(f);
    const out = []; let prev = null, prevEnd = 0;
    for (const m of plain.matchAll(TOK)) {
      const [tok, no, sep, ell, san] = m;
      const joined = !!prev && /^[\s(]*$/.test(plain.slice(prevEnd, m.index));
      const kind = no ? 'numbered' : ell ? 'ellipsis' : /^[KQRBNO0]|x/.test(san) ? 'piece' : 'pawn';
      prevEnd = m.index + tok.length;
      if (kind === 'pawn' && !joined) { prev = null; continue; }      // a square name
      let r = null, both = false;
      const side = kind === 'ellipsis' ? 'b' : null;
      const T = f => { if (r) return; if (typeof f === 'function') f = f(); if (f) r = play(f, san, side); };
      if (no) {
        const p = 2 * (+no - 1) + (sep === '.' ? 0 : 1);
        if (prev && ply(prev.fen1) === p) T(prev.fen1);
        for (const f of known.get(p) || []) T(f);
        if (prev && ply(prev.fen1) === p - 1) T(() => pass(prev.fen1));
      } else {
        if (prev && (joined || kind === 'ellipsis')) T(prev.fen1);
        if (kind !== 'pawn' && !r) {
          const mine = at && play(at, san, side), theirs = at && (f => f && play(f, san, side))(pass(at));
          both = !!(mine && theirs);                    // "Bf4" when either bishop could go there: whose?
          if (!both) r = mine || theirs;
          if (prev) { T(() => pass(prev.fen1)); T(prev.fen0); }
          if (!both) for (const f of ctx.spine) T(f);
        }
      }
      out.push({ index: m.index, text: tok, kind, r, both: !r && both });
      if (r) remember(r.fen1, true);
      prev = r;
    }
    return out;
  }

  // The squares of plain text that aren't inside one of its move tokens: [{ index, text }].
  function findSquares(plain, moves) {
    const out = [];
    for (const m of plain.matchAll(SQ)) {
      const i = m.index + m[0].length - 2;
      if (!moves.some(t => i >= t.index && i < t.index + t.text.length)) out.push({ index: i, text: m[1] });
    }
    return out;
  }

  // The routes of plain text that don't touch one of its move tokens: [{ index, text, squares }].
  function findRoutes(plain, moves, at) {
    const out = [];
    for (const m of plain.matchAll(ROUTE)) {
      const [all, piece, file, path] = m, a = m.index, b = a + all.length;
      if (moves.some(t => t.index < b && t.index + t.text.length > a)) continue;
      const sq = path.split(/[–-]/), s0 = piece ? routeStart(piece, file, sq[0], at) : null;
      out.push({ index: a, text: all, squares: s0 ? [s0, ...sq] : sq });
    }
    return out;
  }
  // Where a piece's route starts if its first square is a stop, not where it stands: the one square from which a
  // piece of that kind (on that file) can move to `first` in `at`, for either side. null: as written.
  function routeStart(piece, file, first, at) {
    if (!at) return null;
    const type = piece.toLowerCase(), here = new Chess(at).get(first);
    if (here && here.type === type) return null;
    const from = new Set();
    for (const f of [at, pass(at)]) if (f) for (const m of new Chess(f).moves({ verbose: true }))
      if (m.to === first && m.piece === type && (!file || m.from[0] === file)) from.add(m.from);
    return from.size === 1 ? [...from][0] : null;
  }

  /* ── markup ── */
  const open = (fen, mv) => `<span class="mvref" data-fen="${esc(fen)}" data-uci="${uci(mv)}">`;
  const span = (fen, mv, text) => open(fen, mv) + esc(text == null ? mv.san : text) + '</span>';

  function link(html, ctx, at) {
    if (!html) return '';
    html = String(html);
    const { plain, map } = flatten(html), moves = resolve(plain, ctx, at), wraps = [];
    for (const t of moves) if (t.r) wraps.push({ i: t.index, n: t.text.length, open: open(t.r.fen0, t.r.mv) });
    for (const s of findSquares(plain, moves)) wraps.push({ i: s.index, n: 2, open: `<span class="sqref" data-spot="${s.text}">` });
    for (const r of findRoutes(plain, moves, at)) wraps.push({ i: r.index, n: r.text.length, open: `<span class="rtref" data-route="${r.squares.join(' ')}">` });
    // Moves and squares never overlap; a route holds its squares. Opening and closing tags go in at their places:
    // at the same place, closes first, then the outer of two opens (a route before its first square).
    const tags = [];
    for (const w of wraps) {
      const a = map[w.i], b = map[w.i + w.n - 1];
      if (a < 0 || b - a !== w.n - 1) continue;                       // it straddles markup: leave it
      tags.push({ at: a, open: 1, n: w.n, s: w.open }, { at: b + 1, open: 0, n: w.n, s: '</span>' });
    }
    tags.sort((x, y) => x.at - y.at || x.open - y.open || (x.open ? y.n - x.n : x.n - y.n));
    let out = '', last = 0;
    for (const t of tags) { out += html.slice(last, t.at) + t.s; last = t.at; }
    return out + html.slice(last);
  }

  function squares(html, ctx, at) {
    const { plain } = flatten(String(html || ''));
    return findSquares(plain, resolve(plain, ctx, at)).map(s => s.text);
  }
  function routes(html, ctx, at) {
    const { plain } = flatten(String(html || ''));
    return findRoutes(plain, resolve(plain, ctx, at), at).map(r => ({ text: r.text, squares: r.squares }));
  }

  function scan(html, ctx, at) {
    return resolve(flatten(String(html || '')).plain, ctx, at).map(t => ({
      text: t.text, kind: t.kind, placed: t.r ? { fen: t.r.fen0, uci: uci(t.r.mv), san: t.r.mv.san } : null,
      why: t.r ? '' : t.both ? 'either side could play it there, and the text doesn’t say whose move it is' : 'no position of the step fits it'
    }));
  }

  // Known moves (SAN strings or verbose chess.js moves) from fen, as hoverable markup separated by spaces.
  function lineHtml(fen, moves, { num = true } = {}) {
    const g = new Chess(fen), out = [];
    let n = +fen.split(' ')[5], w = fen.split(' ')[1] === 'w';
    for (let i = 0; i < moves.length; i++) {
      const x = moves[i], before = g.fen();
      const mv = g.move(typeof x === 'string' ? clean(x) : { from: x.from, to: x.to, promotion: x.promotion }, { sloppy: true });
      if (!mv) break;
      out.push(span(before, mv, (num ? (w ? `${n}.` : i === 0 ? `${n}…` : '') : '') + mv.san));
      if (!w) n++; w = !w;
    }
    return out.join(' ');
  }

  /* ── every authored text of a step, read where the page reads it (tools/validate.js) ── */
  function texts(st) {
    const c = context(st), S = c.spine, start = S[c.start], end = S[S.length - 1], out = [];
    const add = (where, html, at, ctx = c) => { if (typeof html === 'string' && html) out.push({ where, html, at, ctx }); };
    add('body', st.body, start); add('q', st.q, start); add('nudge', st.nudge, start);
    if (st.after) add('after', st.after.text, end);
    (st.views || []).forEach((v, i) => add(`view ${i + 1}`, v.text, start));
    (st.opts || []).forEach((o, i) => { add(`option ${i + 1}`, o.x, start); add(`option ${i + 1} feedback`, o.fb, start); });
    (st.items || []).forEach((it, i) => { add(`item ${i + 1}`, it[0], start); add(`item ${i + 1} note`, it[2], start); });
    for (const [sq, v] of Object.entries(st.near || {})) add(`near ${sq}`, v, start);
    let k = c.start;
    (st.seq || []).forEach((q, j) => {
      const before = S[k], after = S[k + 1] || before, w = `move ${j + 1}`;
      add(`${w} say`, q.say, after);
      (q.hints || []).forEach((h, i) => add(`${w} hint ${i + 1}`, h, before));
      for (const [m, v] of Object.entries(q.okfb || {})) add(`${w} okfb ${m}`, v, after);
      for (const [m, v] of Object.entries(q.alt || {})) add(`${w} alt ${m}`, v, before);
      for (const [m, v] of Object.entries(q.wrong || {})) add(`${w} wrong ${m}`, v && v.fb, before);
      k += q.reply ? 2 : 1;
    });
    (st.lines || []).forEach((L, li) => {
      const lc = li ? context(st, li) : c;
      L.moves.forEach((x, j) => { const p = x.indexOf('|'); if (p >= 0) add(`${L.name || 'line'} ${x.slice(0, p)}`, x.slice(p + 1), lc.spine[lc.start + j + 1], lc); });
    });
    return out;
  }

  R.movetext = { context, link, scan, squares, routes, span, lineHtml, texts };
})(typeof window !== 'undefined' ? window : globalThis);
