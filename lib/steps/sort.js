/* sort — put each item in a bin. { q, bins: [names], items: [[text, binIndex, why]] } */
(function () {
  const R = window.Reassess, { esc } = R.util;
  R.defineStep('sort', {
    buttons: ['check'],
    html: (st, E) => `<div class="sort">${st.items.map((it, i) => `<div class="srow" data-r="${i}"><p>${E.link(it[0])}</p><div class="bins">${
      st.bins.map((b, j) => `<button data-b="${j}">${esc(b)}</button>`).join('')}</div><p class="why" hidden></p></div>`).join('')}</div>`,
    wire(st, E) {
      E.S.pick = {};
      E.q('.sort').onclick = e => {
        const b = e.target.closest('.bins button'); if (!b || E.S.solved) return;
        E.S.pick[+b.closest('.srow').dataset.r] = +b.dataset.b; E.S.unchecked = true;
        b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      };
    },
    check(st, E) {
      if (Object.keys(E.S.pick).length < st.items.length) { E.say('Choose a bin for every item first.', 'info'); return; }
      let wrong = 0;
      st.items.forEach((it, i) => {
        const row = E.q(`[data-r="${i}"]`), ok = E.S.pick[i] === it[1]; if (!ok) wrong++;
        row.classList.toggle('bad', !ok); row.classList.toggle('good', ok);
        const why = row.querySelector('.why'); why.hidden = false; why.innerHTML = (ok ? '' : 'Answer: ' + esc(st.bins[it[1]]) + '. ') + E.link(it[2]);
      });
      const n = st.items.length;
      if (!wrong) return E.solved(true, '<b>All correct.</b>');
      E.miss();
      if (E.S.tries >= 2 || E.isTest) E.solved(false, `<b>${n - wrong} of ${n} right.</b> Read the notes under each item.`);
      else E.say(`<b>${n - wrong} of ${n} right.</b> Fix the red ones and check again.`, 'no');
    }
  });
})();
