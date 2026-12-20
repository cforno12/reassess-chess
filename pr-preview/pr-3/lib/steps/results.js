/* results — chapter-test score card with links back to the lessons behind missed questions. */
(function () {
  const R = window.Reassess, { esc, stripTags } = R.util;
  R.defineStep('results', {
    autoDone: true, sandbox: false,
    html(st, E) {
      const m = E.cur.m, steps = E.mod.steps;
      let right = 0, seen = 0;
      const rows = steps.map((x, i) => {
        if (x.t === 'results') return '';
        const k = E.key(m, i), has = E.store.hasTest(k), ok = E.store.testOk(k);
        if (has) { seen++; if (ok) right++; }
        const ref = E.mods.find(md => md.id === x.ref);
        return `<li class="${has ? (ok ? 'r' : 'w') : ''}"><button class="link" data-i="${i}">Q${i + 1}</button> ${esc(stripTags(x.q || x.title || ''))}${has && !ok && ref ? ` <a href="#${esc(E.chapter.id + '-' + ref.id)}">Review: ${esc(ref.short)}</a>` : ''}</li>`;
      }).join('');
      const total = steps.filter(x => x.t !== 'results').length;
      const msg = seen < total ? `${total - seen} question${total - seen === 1 ? '' : 's'} not answered yet.`
        : right / total >= .8 ? (st.pass || 'Imbalance consciousness is switching on. You’re ready for the next part.') : 'Review the lessons linked below, then retake the test.';
      return `<div class="score"><b>${right}</b><span>/ ${total}</span><p>${msg}</p></div><ol class="res">${rows}</ol><p><button class="sec" id="retake">Retake test</button></p>`;
    },
    wire(st, E) {
      E.q('.res').onclick = e => { const b = e.target.closest('[data-i]'); if (b) E.go(E.cur.m, +b.dataset.i); };
      E.q('#retake').onclick = () => { E.store.clear(E.mod.steps.map((x, i) => E.key(E.cur.m, i))); E.go(E.cur.m, 0); };
    }
  });
})();
