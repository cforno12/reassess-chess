/* choice — multiple choice. { q, opts: [{ x, ok, fb }], multi }
   Options are shown in a random order, new on every render; data-o stays the index into opts.
   Single: pick until right (in a test, one try). Multi: tick all true options, then Check. */
(function () {
  const R = window.Reassess;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  R.defineStep('choice', {
    buttons: st => st.multi ? ['check'] : [],
    html: (st, E) => `<div class="opts ${st.multi ? 'multi' : ''}">${shuffle(st.opts.map((_, i) => i)).map(i =>
      `<button class="opt" data-o="${i}"><span class="box"></span><span>${E.link(st.opts[i].x)}</span></button>`).join('')}</div>`,
    wire(st, E) {
      E.S.sel = new Set();
      E.q('.opts').onclick = e => { const b = e.target.closest('.opt'); if (b && !E.S.solved) pick(+b.dataset.o, st, E); };
    },
    check(st, E) {
      const opt = i => E.q(`[data-o="${i}"]`), notes = [];
      let right = true;
      st.opts.forEach((o, i) => { const on = E.S.sel.has(i); if (!!o.ok !== on) { right = false; if (on && o.fb) notes.push(o.fb); } });
      if (right) { st.opts.forEach((o, i) => opt(i).classList.add(o.ok ? 'right' : 'off')); E.solved(true, '<b>Exactly right.</b>'); return; }
      E.miss();
      const missing = st.opts.filter((o, i) => o.ok && !E.S.sel.has(i)).length;
      if (E.S.tries >= 2 || E.isTest) {
        st.opts.forEach((o, i) => { const b = opt(i); b.classList.remove('on'); b.classList.add(o.ok ? 'right' : E.S.sel.has(i) ? 'wrong' : 'off'); });
        E.solved(false, '<b>Here’s the full answer</b>: the green ones are correct.' + (notes.length ? ' ' + notes.join(' ') : ''));
      } else {
        E.say(`<b>Not quite.</b> ${notes.join(' ')} ${missing ? `You’ve missed ${missing === 1 ? 'one that is true' : missing + ' that are true'}.` : ''}`, 'no');
      }
    }
  });

  function pick(i, st, E) {
    const o = st.opts[i], b = E.q(`[data-o="${i}"]`);
    if (st.multi) { E.S.sel.has(i) ? E.S.sel.delete(i) : E.S.sel.add(i); b.classList.toggle('on'); E.S.unchecked = E.S.sel.size > 0; return; }
    if (o.ok) { b.classList.add('right'); E.solved(true, `<b>Correct.</b>${o.fb ? ' ' + o.fb : ''}`); return; }
    E.miss(); b.classList.add('wrong'); b.disabled = true;
    if (E.isTest) {
      st.opts.forEach((x, j) => { if (x.ok) E.q(`[data-o="${j}"]`).classList.add('right'); });
      E.solved(false, '<b>Not quite.</b> The answer is highlighted.');
    } else E.say(`<b>Not quite.</b> ${o.fb || 'Try another answer.'}`, 'no');
  }
})();
