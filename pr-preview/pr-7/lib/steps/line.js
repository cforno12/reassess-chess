/* line — step through annotated moves. { lines: [{ name?, moves: ['SAN|comment html', …] }] }
   Several lines become tabs (variations). ⏮ ◀ ▶ ⏭, arrow keys and the move list all navigate.
   Hovering a move in the list, or a move named in a comment, previews it on the board (lib/movetext.js). */
(function () {
  const R = window.Reassess, { esc, clean } = R.util;
  R.defineStep('line', {
    autoDone: true,
    setup(st, E) {
      // Each tab reads its comments against its own line; each move keeps the position it's played in.
      E.S.ctxs = st.lines.map((L, i) => R.movetext.context(st, i));
      E.S.L = st.lines.map((L, li) => {
        const g = new Chess(E.S.fen0);
        return { name: L.name, moves: L.moves.map(x => {
          const i = x.indexOf('|'), m = i < 0 ? x : x.slice(0, i), fen = g.fen(), mv = g.move(clean(m), { sloppy: true });
          return { m, c: i < 0 ? '' : x.slice(i + 1), fen, uci: mv ? mv.from + mv.to + (mv.promotion || '') : '' };
        }) };
      });
      E.S.line = 0; E.S.ply = 0;
    },
    html: st => (st.lines.length > 1 ? `<div class="seg tabs" role="group">${st.lines.map((L, i) => `<button data-l="${i}" class="${i ? '' : 'on'}">${esc(L.name)}</button>`).join('')}</div>` : '') +
      '<div class="mlist" id="mlist"></div><div class="cmt" id="cmt"></div>',
    wire(st, E) {
      const tabs = E.q('.tabs');
      if (tabs) tabs.onclick = e => { const b = e.target.closest('button'); if (!b) return; E.S.line = +b.dataset.l; tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); toPly(0, st, E); };
      E.q('#mlist').onclick = e => { const b = e.target.closest('[data-p]'); if (b) toPly(+b.dataset.p, st, E); };
      toPly(0, st, E);
    },
    nav(cmd, st, E) { const n = E.S.L[E.S.line].moves.length; toPly({ start: 0, prev: E.S.ply - 1, next: E.S.ply + 1, end: n }[cmd], st, E); },
    navState: (st, E) => ({ atStart: E.S.ply === 0, atEnd: E.S.ply === E.S.L[E.S.line].moves.length })
  });

  function toPly(p, st, E) {
    const L = E.S.L[E.S.line], b = E.board;
    E.unpeek();
    p = Math.max(0, Math.min(L.moves.length, p)); E.S.ply = p;
    b.setPosition(E.S.fen0, [], { arrows: p ? [] : st.arrows, marks: p ? {} : st.marks }); b.last = E.S.last0;
    for (let i = 0; i < p; i++) b.play(L.moves[i].m);
    let num = +E.S.fen0.split(' ')[5], w = E.S.fen0.split(' ')[1] === 'w', h = '';
    L.moves.forEach((x, i) => {
      if (w) h += `<span class="n">${num}.</span>`; else if (i === 0) h += `<span class="n">${num}…</span>`;
      h += `<button data-p="${i + 1}" ${x.uci ? `data-fen="${esc(x.fen)}" data-uci="${x.uci}"` : ''} class="${i + 1 === p ? 'on' : ''} ${x.c ? 'has' : ''}">${esc(x.m)}</button>`;
      if (!w) num++; w = !w;
    });
    E.q('#mlist').innerHTML = h;
    E.q('#cmt').innerHTML = p === 0
      ? `<span class="muted">${L.name ? `Variation <b>${esc(L.name)}</b>. ` : ''}Press ▶ (or your → key) to step through.</span>`
      : `<b class="mv">${esc(L.moves[p - 1].m)}</b> ${E.link(L.moves[p - 1].c, b.fen, E.S.ctxs[E.S.line])}`;
    const on = E.q('#mlist .on'); if (on) on.parentNode.scrollTop = on.offsetTop - on.parentNode.offsetTop - 40;
    E.draw();
  }
})();
