/* move — find the move(s) on the board.
   { q, nudge, seq: [{ ok: [SAN…], okfb: {SAN: text}, alt: {SAN: text}, wrong: {SAN: { fb, line: [SAN…] }},
                       reply: SAN, say: text, hints: [text…] }] }
   ok     accepted answers (first one is the main line)
   alt    also-good moves: acknowledged, then the main move is played instead
   wrong  tempting mistakes: explained, and the refutation line is played out on the board; it stays there,
          with the explanation, until the learner presses "Reset position" (or Hint / Show answer)
   reply  the opponent's answer before the next move of the sequence
   Any other legal move is checked by Stockfish (lib/analysis.js) against the main move: a real mistake
   gets the engine's refutation played out and described; a move it rates about as good gets told that the
   lesson is after a plan, not a tactic. In tests the verdict is added only after the answer is shown.
   Moves in the feedback are hoverable (lib/movetext.js): hints, wrong moves and alternatives are read in the
   position being solved (E.S.at = E.S.pos), okfb and say after the move; the moves the code itself names
   (yours, the reply, the answer, Stockfish's line) are marked up exactly with R.movetext.span / lineHtml.  */
(function () {
  const R = window.Reassess, { norm, clean } = R.util, M = R.movetext;
  const uci = m => m.from + m.to + (m.promotion || '');
  const pick = (obj, n) => Object.keys(obj || {}).find(x => norm(x) === n);
  const mainMove = (E, q) => new Chess(E.board.fen).move(clean(q.ok[0]), { sloppy: true });

  R.defineStep('move', {
    buttons: ['hint', 'show'],
    setup(st, E) { E.board.mode = 'move'; Object.assign(E.S, { k: 0, hintK: 0, pos: E.S.fen0, lastK: E.S.last0 }); },
    wire(st, E) { if (!E.S.solved) E.say(st.seq.length > 1 ? `Move 1 of ${st.seq.length}: drag or tap a piece.` : 'Drag or tap a piece to make your move.', 'info'); },

    onMove(san, st, E) {
      const q = st.seq[E.S.k], b = E.board, n = norm(san), pos = b.fen;
      const okm = q.ok.find(x => norm(x) === n), alt = pick(q.alt, n), wrong = pick(q.wrong, n);
      const mine = new Chess(pos).move(san, { sloppy: true }), me = text => M.span(pos, mine, text);
      E.S.at = pos;
      if (okm) {
        b.play(san); b.arrows = []; b.draw();
        advance(`<b>${me(san + '!')}</b> ${(q.okfb && q.okfb[okm]) || q.say || ''}`, st, E);
      } else if (alt) {
        const said = E.link(`<b>${me()}</b>: ${q.alt[alt]}`);
        b.play(san); b.draw(); E.say(said, 'ok'); E.S.busy = true;
        E.later(() => {
          b.undo(); const main = b.play(q.ok[0]); b.draw(); E.S.busy = false;
          advance(`${said} Main line: <span class="mv">${M.span(pos, main)}</span>. ${q.say || ''}`, st, E);
        }, 1400);
      } else if (wrong) {
        E.miss(); const w = q.wrong[wrong];
        E.say(`<b>${me(san + '?')}</b> ${w.fb}`, 'no');
        if (w.line && w.line.length > 1) refute(w.line, st, E); else bounce(san, st, E);
      } else {
        E.miss();
        E.say(`<b>${me()}</b> is legal, but not what the position asks for. ${st.nudge || ''}`, 'no');
        if (R.sf && R.sf.ok) judge(san, q, st, E); else bounce(san, st, E);
      }
    },

    // The sandbox opened mid-animation: drop whatever was playing and put the step's position back.
    cancel(st, E) {
      if (!E.S.busy) return;
      E.S.gen = (E.S.gen || 0) + 1; restore(E); E.S.busy = E.S.held = false;
      const a = E.q('#again'); if (a) a.remove();
    },

    hint(st, E) {
      resume(E);
      const q = st.seq[E.S.k]; if (!q || E.S.busy) return;
      E.S.hints++; E.S.hintK++; E.S.at = E.S.pos;
      const hs = q.hints || [];
      if (E.S.hintK <= hs.length) { E.say(`<b>Hint ${E.S.hintK}:</b> ${hs[E.S.hintK - 1]}`, 'info'); return; }
      const mv = mainMove(E, q);
      E.board.marks = Object.assign({}, E.board.marks, { [mv.from]: 'y' }); E.board.draw();
      E.say('<b>Last hint:</b> the piece to move is highlighted.', 'info');
    },

    show(st, E) {
      resume(E);
      const q = st.seq[E.S.k]; if (!q || E.S.busy) return;
      E.S.hints++; E.S.tries++;
      const mv = mainMove(E, q), pos = E.board.fen;
      E.board.arrows = [[mv.from, mv.to, 'g']]; E.board.draw(); E.S.busy = true;
      E.later(() => {
        E.board.play(mv.san); E.board.arrows = []; E.board.draw(); E.S.busy = false;
        advance(`<b>${M.span(pos, mv)}</b>. ${(q.okfb && q.okfb[q.ok[0]]) || q.say || ''}`, st, E);
      }, 700);
    }
  });

  // Correct move made (it's on the board): play the reply (if any) and move on, or finish.
  // msg is read in the position after the move.
  function advance(msg, st, E) {
    const q = st.seq[E.S.k], b = E.board; E.S.k++;
    const after = E.S.at = b.fen; msg = E.link(msg);
    const more = E.S.k < st.seq.length;
    const keep = () => { E.S.pos = b.fen; E.S.lastK = b.last; E.S.hintK = 0; };
    if (q.reply) {
      E.S.busy = true; E.say(msg, 'ok');
      E.later(() => {
        const mv = b.play(q.reply); b.draw(); E.S.busy = false; keep();
        if (more) E.say(`${msg}<br><span class="rep">${mv.color === 'w' ? 'White' : 'Black'} replies <b>${M.span(after, mv)}</b>. Move ${E.S.k + 1} of ${st.seq.length}: your turn.</span>`, 'ok');
        else E.solved(E.S.tries === 0, msg);
      }, 750);
    } else if (more) { keep(); E.say(msg, 'ok'); }
    else E.solved(E.S.tries === 0, msg);
  }
  function restore(E) { const b = E.board; b.game = new Chess(E.S.pos); b.last = E.S.lastK; b.sel = null; b.draw(); }
  function reveal(st, E) {
    if (E.S.solved) return;
    const mv = new Chess(E.S.pos).move(clean(st.seq[E.S.k].ok[0]), { sloppy: true });
    E.board.arrows = [[mv.from, mv.to, 'g']]; E.S.at = E.S.pos;
    E.solved(false, `<b>The answer was ${M.span(E.S.pos, mv)}.</b>`);
  }
  // Show the wrong move briefly, then take it back.
  function bounce(san, st, E) {
    E.board.play(san); E.board.draw(); E.S.busy = true;
    E.later(() => { restore(E); E.S.busy = false; if (E.isTest) reveal(st, E); }, 800);
  }
  // Put the step's position back after a refutation, keeping the explanation and adding a nudge under it.
  function resume(E) {
    if (!E.S.held) return;
    E.S.held = false; restore(E); E.S.busy = false;
    const a = E.q('#again'); if (a) a.outerHTML = '<span class="rep">Position reset. Try again.</span>';
  }
  // Play the refutation of a tempting mistake (from ply i on), then offer a reset.
  function refute(line, st, E, i = 0) {
    const b = E.board; E.S.busy = true;
    const tick = () => {
      if (i < line.length) { b.play(line[i++]); b.draw(); E.later(tick, 700); return; }
      if (E.isTest) { E.later(() => { restore(E); E.S.busy = false; reveal(st, E); }, 900); return; }
      // Leave the line on the board and the explanation in the panel until the learner asks for the reset.
      E.S.held = true;
      E.sayAppend(' <button class="link" id="again">Reset position</button>');
      E.q('#again').onclick = () => resume(E);
    };
    tick();
  }

  /* ── Stockfish on a move the lesson doesn't cover ── */
  function judge(san, q, st, E) {
    const b = E.board, fen = b.fen, S = E.S, gen = S.gen = (S.gen || 0) + 1;
    const live = () => E.S === S && S.gen === gen;
    const book = new Chess(fen).move(clean(q.ok[0]), { sloppy: true }), mine = new Chess(fen).move(san, { sloppy: true });
    const ask = R.sf.analyse(fen, { moves: [uci(book), uci(mine)], multipv: 2, depth: 18, ms: 1500 });
    if (E.isTest) {
      // Tests: the answer is revealed as before; the engine's view is added underneath once it's in.
      bounce(san, st, E);
      Promise.all([ask, new Promise(res => E.later(res, 850))]).then(([r]) => {
        const v = live() && r && verdict(fen, r, book, mine, `<b>${M.span(fen, book)}</b>`);
        if (v) E.sayAppend(`<div class="sf">${v.html}</div>`);
      });
      return;
    }
    b.play(san); b.draw(); S.busy = true;
    E.sayAppend('<div class="sf" id="sfv"><b>Stockfish</b> is checking this move…</div>');
    ask.then(r => {
      if (!live()) return;
      const v = r && verdict(fen, r, book, mine, 'the lesson’s move'), box = E.q('#sfv');
      if (!v) { if (box) box.remove(); restore(E); S.busy = false; return; }
      box.innerHTML = v.html;
      if (v.line.length > 1) refute(v.line, st, E, 1);
      else E.later(() => { if (live()) { restore(E); S.busy = false; } }, 1100);
    });
  }

  // Words for Stockfish's comparison of the learner's move (mine) with the main move (book), both searched
  // from fen. ref names the main move in the text. Returns { html, line } (line: SANs to play out, mine first).
  function verdict(fen, r, book, mine, ref) {
    const U = R.sf.util, lb = r.lines.find(l => l.uci === uci(book)), lm = r.lines.find(l => l.uci === uci(mine));
    if (!lb || !lm) return null;
    const me = `<b>${M.span(fen, mine)}</b>`, drop = U.winPct(lb.cp) - U.winPct(lm.cp), g = U.grade(drop);
    const head = '<b>Stockfish:</b> ';
    if (lm.mate !== null && lm.mate <= 0) {
      const L = U.line(fen, lm.pv, Math.min(7, 2 * Math.max(1, -lm.mate)));
      return { html: `${head}<b>blunder</b>. ${me} allows mate in ${-lm.mate}: ${M.lineHtml(fen, L.moves)}.`, line: L.sans };
    }
    if (lm.mate !== null && lm.mate > 0)
      return { html: `${head}${me} also forces mate${lb.mate > 0 && lb.mate < lm.mate ? `, though more slowly (in ${lm.mate})` : ` (in ${lm.mate})`}.`, line: [] };
    if (lb.mate !== null && lb.mate > 0)
      return { html: `${head}${ref} leads to a forced mate; ${me} lets the opponent off the hook.`, line: [] };
    if (!g) {
      const txt = drop <= -10 ? `it rates ${me} at least as highly as ${ref}. This exercise is after one particular idea, so look for that.`
        : U.winPct(lm.cp) >= 90 ? `${me} keeps a winning position, so it isn’t a blunder, but ${ref} is cleaner.`
        : `no tactical problem: it rates ${me} close to ${ref}. The difference is the plan, not tactics.`;
      return { html: head + txt, line: [] };
    }
    const L = U.line(fen, lm.pv, 8), n = U.cut(L.moves), shown = L.moves.slice(0, n);
    const mt = U.materialText(U.material(shown, mine.color), 'you', false);
    const pawns = (Math.abs(lb.cp - lm.cp) / 100).toFixed(1);
    return {
      html: `${head}<b>${g}</b>, about ${pawns} pawns worse than ${ref}. Its line: <span class="mv">${M.lineHtml(fen, shown)}</span>${mt ? `, and ${mt}` : ''}.`,
      line: shown.map(m => m.san)
    };
  }
})();
