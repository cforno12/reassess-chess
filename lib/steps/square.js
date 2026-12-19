/* square — tap the right square. { q, ok: [squares], near: {sq: feedback}, nudge } */
(function () {
  const R = window.Reassess;
  R.defineStep('square', {
    buttons: ['hint', 'show'],
    setup(st, E) { E.board.mode = 'square'; },
    wire(st, E) { if (!E.S.solved) E.say('Tap a square on the board.', 'info'); },
    onSquare(sq, st, E) {
      if (st.ok.includes(sq)) { E.board.flash(sq, 'ok'); E.solved(true, '<b>Yes!</b>'); return; }
      E.miss(); E.board.flash(sq, 'no');
      if (E.isTest) { E.board.marks = Object.fromEntries(st.ok.map(s => [s, 'g'])); E.solved(false, '<b>Not quite.</b> The correct square is ringed in green.'); return; }
      E.say(`<b>${sq}?</b> ${(st.near && st.near[sq]) || st.nudge || 'Not that one.'}`, 'no');
    },
    hint(st, E) { E.S.hints++; E.say(st.nudge || 'Look again.', 'info'); },
    show(st, E) { E.S.hints++; E.board.marks = Object.fromEntries(st.ok.map(s => [s, 'g'])); E.solved(false, '<b>Here it is.</b>'); }
  });
})();
