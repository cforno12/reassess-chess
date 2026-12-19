/* move — find the move(s) on the board.
   { q, nudge, seq: [{ ok: [SAN…], okfb: {SAN: text}, alt: {SAN: text}, wrong: {SAN: { fb, line: [SAN…] }},
                       reply: SAN, say: text, hints: [text…] }] }
   ok     accepted answers (first one is the main line)
   alt    also-good moves: acknowledged, then the main move is played instead
   wrong  tempting mistakes: explained, and the refutation line is played out on the board
   reply  the opponent's answer before the next move of the sequence                         */
(function () {
  const R = window.Reassess, { norm, clean, esc } = R.util;
  const pick = (obj, n) => Object.keys(obj || {}).find(x => norm(x) === n);
  const mainMove = (E, q) => new Chess(E.board.fen).move(clean(q.ok[0]), { sloppy: true });

  R.defineStep('move', {
    buttons: ['hint', 'show'],
    setup(st, E) { E.board.mode = 'move'; Object.assign(E.S, { k: 0, hintK: 0, pos: E.S.fen0, lastK: E.S.last0 }); },
    wire(st, E) { if (!E.S.solved) E.say(st.seq.length > 1 ? `Move 1 of ${st.seq.length}: drag or tap a piece.` : 'Drag or tap a piece to make your move.', 'info'); },

    onMove(san, st, E) {
      const q = st.seq[E.S.k], b = E.board, n = norm(san);
      const okm = q.ok.find(x => norm(x) === n), alt = pick(q.alt, n), wrong = pick(q.wrong, n);
      if (okm) {
        b.play(san); b.arrows = []; b.draw();
        advance(`<b>${esc(san)}!</b> ${(q.okfb && q.okfb[okm]) || q.say || ''}`, st, E);
      } else if (alt) {
        b.play(san); b.draw(); E.say(`<b>${esc(san)}</b>: ${q.alt[alt]}`, 'ok'); E.S.busy = true;
        E.later(() => {
          b.undo(); b.play(q.ok[0]); b.draw(); E.S.busy = false;
          advance(`<b>${esc(san)}</b>: ${q.alt[alt]} Main line: <span class="mv">${esc(q.ok[0])}</span>. ${q.say || ''}`, st, E);
        }, 1400);
      } else if (wrong) {
        E.miss(); const w = q.wrong[wrong];
        E.say(`<b>${esc(san)}?</b> ${w.fb}`, 'no');
        if (w.line && w.line.length > 1) refute(w.line, st, E); else bounce(san, st, E);
      } else {
        E.miss();
        E.say(`<b>${esc(san)}</b> is legal, but not what the position asks for. ${st.nudge || ''}`, 'no');
        bounce(san, st, E);
      }
    },

    hint(st, E) {
      const q = st.seq[E.S.k]; if (!q || E.S.busy) return;
      E.S.hints++; E.S.hintK++;
      const hs = q.hints || [];
      if (E.S.hintK <= hs.length) { E.say(`<b>Hint ${E.S.hintK}:</b> ${hs[E.S.hintK - 1]}`, 'info'); return; }
      const mv = mainMove(E, q);
      E.board.marks = Object.assign({}, E.board.marks, { [mv.from]: 'y' }); E.board.draw();
      E.say('<b>Last hint:</b> the piece to move is highlighted.', 'info');
    },

    show(st, E) {
      const q = st.seq[E.S.k]; if (!q || E.S.busy) return;
      E.S.hints++; E.S.tries++;
      const mv = mainMove(E, q);
      E.board.arrows = [[mv.from, mv.to, 'g']]; E.board.draw(); E.S.busy = true;
      E.later(() => {
        E.board.play(mv.san); E.board.arrows = []; E.board.draw(); E.S.busy = false;
        advance(`<b>${esc(mv.san)}</b>. ${(q.okfb && q.okfb[q.ok[0]]) || q.say || ''}`, st, E);
      }, 700);
    }
  });

  // Correct move made: play the reply (if any) and move on, or finish.
  function advance(msg, st, E) {
    const q = st.seq[E.S.k], b = E.board; E.S.k++;
    const more = E.S.k < st.seq.length;
    const keep = () => { E.S.pos = b.fen; E.S.lastK = b.last; E.S.hintK = 0; };
    if (q.reply) {
      E.S.busy = true; E.say(msg, 'ok');
      E.later(() => {
        const mv = b.play(q.reply); b.draw(); E.S.busy = false; keep();
        if (more) E.say(`${msg}<br><span class="rep">${mv.color === 'w' ? 'White' : 'Black'} replies <b>${esc(mv.san)}</b>. Move ${E.S.k + 1} of ${st.seq.length}: your turn.</span>`, 'ok');
        else E.solved(E.S.tries === 0, msg);
      }, 750);
    } else if (more) { keep(); E.say(msg, 'ok'); }
    else E.solved(E.S.tries === 0, msg);
  }
  function restore(E) { const b = E.board; b.game = new Chess(E.S.pos); b.last = E.S.lastK; b.sel = null; b.draw(); }
  function reveal(st, E) {
    if (E.S.solved) return;
    const mv = new Chess(E.S.pos).move(clean(st.seq[E.S.k].ok[0]), { sloppy: true });
    E.board.arrows = [[mv.from, mv.to, 'g']];
    E.solved(false, `<b>The answer was ${esc(mv.san)}.</b>`);
  }
  // Show the wrong move briefly, then take it back.
  function bounce(san, st, E) {
    E.board.play(san); E.board.draw(); E.S.busy = true;
    E.later(() => { restore(E); E.S.busy = false; if (E.isTest) reveal(st, E); }, 800);
  }
  // Play the refutation of a tempting mistake, then offer (and auto-apply) a reset.
  function refute(line, st, E) {
    const b = E.board; let i = 0; E.S.busy = true;
    const tick = () => {
      if (i < line.length) { b.play(line[i++]); b.draw(); E.later(tick, 700); return; }
      if (E.isTest) { E.later(() => { restore(E); E.S.busy = false; reveal(st, E); }, 900); return; }
      E.sayAppend(' <button class="link" id="again">Reset position</button>');
      const again = () => { if (!E.S.busy) return; restore(E); E.S.busy = false; E.say('Try again.', 'info'); };
      E.q('#again').onclick = again; E.later(again, 2600);
    };
    tick();
  }
})();
