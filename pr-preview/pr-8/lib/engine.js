/* Lesson engine: walks a chapter's modules and steps, draws the shared lesson frame
   (heading, step dots, body, views, feedback, buttons, lesson strip, board toolbar,
   "Try moves" sandbox) and hands each step to its step type (lib/steps/*.js).

   Step-type interface (all optional):
     setup(st, E)            prepare board/state before drawing (e.g. E.board.mode = 'move')
     html(st, E) -> string   extra panel markup after the question
     wire(st, E)             attach event handlers to that markup
     buttons: ['hint','show','check']  (or a function of the step)
     hint(st,E) / show(st,E) / check(st,E)
     E.S.unchecked = true    (a step with Check) the answer changed since the last Check: "Skip →" checks it first
     onMove(san, st, E)      the learner made a legal move on the board
     onSquare(sq, st, E)     the learner tapped a square (board.mode = 'square')
     nav(cmd, st, E) + navState(st, E) -> {atStart, atEnd}   ⏮ ◀ ▶ ⏭ controls
     autoDone: true          completing = viewing (read, line)
     sandbox: false          hide "Try moves" (results)
     cancel(st, E)           stop an animation in flight (called before the sandbox opens)

   Moves, squares and routes written in the panel's text are wrapped by lib/movetext.js (E.link; E.say does it
   for feedback): hovering one (tapping, on a touch screen) shows it on the board (Board.preview) until the
   pointer leaves. A square of a route shows the route's arrows too. E.S.ctx holds the step's known positions and E.S.at the position its text talks about.

   In the sandbox Stockfish (lib/analysis.js) evaluates every position: an eval bar under the board,
   the best move as an arrow, and a verdict on the move just played. The best move in the step's own
   position stays hidden until the step is solved, so the sandbox can't give the answer away.       */
(function () {
  const R = window.Reassess, { $, esc } = R.util, M = R.movetext;

  class Engine {
    constructor(ui) {
      this.ui = ui;                         // {panel, nav, turn, lnav, l0, lp, ln, le, undo, free, flip, ovl, evb}
      this.timers = [];
      this.free = { on: false, hist: [], fens: [], evals: new Map(), saved: null };
      this.board = new R.Board(ui.board, {
        onMove: (from, to) => this._userMove(from, to),
        onSquare: sq => { const T = this.type; if (T.onSquare && !this.S.solved) T.onSquare(sq, this.st, this); },
        onChange: () => this._status(),
        onUnpreview: () => this._unmark()
      });
      this.peekEl = null;
      this._wireChrome(); this._wireHover();
    }

    /* ── chapter / position ── */
    setChapter(ch, store, onRoute) { this.chapter = ch; this.mods = ch.modules; this.store = store; this.onRoute = onRoute; }
    get mod() { return this.mods[this.cur.m]; }
    get st() { return this.mod.steps[this.cur.s]; }
    get type() { return R.stepTypes[this.st.t] || {}; }
    get isTest() { return !!this.mod.test; }
    key(m = this.cur.m, s = this.cur.s) { return this.mods[m].id + ':' + s; }
    q(sel) { return this.ui.panel.querySelector(sel); }

    go(m, s = 0) {
      this.clearTimers(); this._exitFree(true); if (R.sf) R.sf.stop();
      this.cur = { m, s }; this._scrollNav = true;
      if (this.onRoute) this.onRoute(this.mod.id);
      this.render();
    }
    next() {
      if (this.cur.s < this.mod.steps.length - 1) this.go(this.cur.m, this.cur.s + 1);
      else if (this.cur.m < this.mods.length - 1) this.go(this.cur.m + 1, 0);
    }
    prev() {
      if (this.cur.s > 0) this.go(this.cur.m, this.cur.s - 1);
      else if (this.cur.m > 0) this.go(this.cur.m - 1, this.mods[this.cur.m - 1].steps.length - 1);
    }

    /* ── helpers for step types ── */
    later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }
    clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; }
    // Feedback under the question; its moves are read in position `at` (default: E.S.at).
    say(html, kind = '', at) { const f = this.q('#fb'); f.className = 'fb ' + kind; f.innerHTML = this.link(html, at); this._peekCheck(); }
    // html with its moves made hoverable, read in position `at` (default E.S.at) of the step's known positions.
    link(html, at = this.S.at, ctx = this.S.ctx) { return M.link(html, ctx, at); }
    sayAppend(html) { this.q('#fb').insertAdjacentHTML('beforeend', html); }
    markDone() { this.store.markDone(this.key()); this.drawNav(); }
    miss() { this.S.tries++; if (this.isTest) this.store.first(this.key(), false, true); }
    draw() { this.board.draw(); this.drawTools(); }
    // Finish the current step: ok = answered correctly; html = feedback to show.
    solved(ok, html) {
      const st = this.st;
      if (!this.S.solved) this.store.first(this.key(), ok && this.S.tries === 0 && this.S.hints === 0, this.isTest);
      this.S.solved = true; this.markDone();
      if (st.after) { if (st.after.arrows) this.board.arrows = st.after.arrows; if (st.after.marks) this.board.marks = st.after.marks; }
      if (this.board.mode !== 'free') this.board.mode = 'view';
      const sp = this.S.ctx.spine, end = sp[sp.length - 1];
      this.say(this.link(html) + (st.after && st.after.text ? `<p>${this.link(st.after.text, end)}</p>` : ''), ok ? 'ok' : 'shown');
      for (const id of ['#hint', '#show', '#check']) { const b = this.q(id); if (b) b.disabled = true; }
      this._acts(); this.q('#next').focus({ preventScroll: true });
      this.draw();
    }

    /* ── rendering ── */
    render() {
      const st = this.st, md = this.mod, T = this.type, b = this.board;
      this.unpeek();
      this.S = { tries: 0, hints: 0, solved: false, busy: false, unchecked: false };
      b.orient = st.orient || 'w'; b.overlay = null; b.mode = 'view';
      b.setPosition(st.fen || R.util.START, st.pre, { arrows: st.arrows, marks: st.marks });
      this.S.fen0 = b.fen; this.S.last0 = b.last;
      this.S.ctx = M.context(st); this.S.at = this.S.fen0;
      if (T.setup) T.setup(st, this);

      const n = md.steps.length, last = this.cur.s === n - 1 && this.cur.m === this.mods.length - 1;
      const kind = md.label || (md.test ? 'Chapter test' : md.n ? `Imbalance ${md.n} of ${this.chapter.imbalances ? this.chapter.imbalances.length : md.n}` : this.chapter.label);
      const dots = md.steps.map((x, i) => `<button class="dot ${this.store.isDone(this.key(this.cur.m, i)) ? 'd' : ''} ${i === this.cur.s ? 'on' : ''}" data-i="${i}" aria-label="Step ${i + 1}"></button>`).join('');
      const btn = (typeof T.buttons === 'function' ? T.buttons(st) : T.buttons) || [];
      this.ui.panel.innerHTML =
        `<div class="meta"><span>${esc(kind)} · Book ${esc(md.pages || '')}</span><span>Step ${this.cur.s + 1} of ${n}</span></div>
<h1>${esc(md.title)}</h1><div class="dots">${dots}</div>
${st.title ? `<h2>${esc(st.title)}</h2>` : ''}${st.body ? `<div class="body">${this.link(st.body)}</div>` : ''}
${st.views ? `<div class="seg views" role="group">${st.views.map((v, i) => `<button data-v="${i}">${esc(v.label)}</button>`).join('')}</div><p class="vtext" id="vtext" hidden></p>` : ''}
${st.q ? `<p class="q">${this.link(st.q)}</p>` : ''}${T.html ? T.html(st, this) : ''}
<div class="fb" id="fb" role="status" aria-live="polite"></div>
<div class="acts">
 <button id="back" class="ghost" ${this.cur.s === 0 && this.cur.m === 0 ? 'disabled' : ''}>← Back</button><span class="sp"></span>
 ${btn.includes('hint') ? '<button id="hint" class="ghost">Hint</button>' : ''}${btn.includes('show') ? '<button id="show" class="ghost">Show me</button>' : ''}${btn.includes('check') ? '<button id="check" class="sec">Check</button>' : ''}
 ${last ? '' : `<button id="next" class="pri">${this._nextLabel()}</button>`}
</div>`;
      if (last) this.q('.acts').insertAdjacentHTML('beforeend', '<button id="next" class="pri" disabled>Chapter complete</button>');

      this.q('.dots').onclick = e => { const d = e.target.closest('.dot'); if (d) this.go(this.cur.m, +d.dataset.i); };
      this.q('#back').onclick = () => this.prev();
      this.q('#next').onclick = () => { if (!this.S.solved && this.S.unchecked && T.check) this._check(); else this.next(); };
      for (const a of ['hint', 'show', 'check']) { const el = this.q('#' + a); if (el) el.onclick = () => { if (this.S.solved || !T[a]) return; if (a === 'check') this._check(); else T[a](st, this); }; }
      if (st.views) { this.q('.views').onclick = e => { const v = e.target.closest('button'); if (v) this.setView(+v.dataset.v); }; this.setView(0); }
      if (T.wire) T.wire(st, this);
      if (T.autoDone) this.markDone();
      if (this.isTest && this.store.isDone(this.key()) && T.autoDone !== true && st.t !== 'results') this._revisitTest();
      this._acts(); this.drawNav(); this.draw();
    }
    _nextLabel() { return this.cur.s === this.mod.steps.length - 1 ? 'Next lesson →' : 'Continue →'; }
    // Grade the answer (Check, or Skip while the answer is unchecked).
    _check() { this.S.unchecked = false; this.type.check(this.st, this); }
    // A step with Check: until it's solved, Check is the main button and Continue a plain "Skip →".
    _acts() {
      const T = this.type, btn = (typeof T.buttons === 'function' ? T.buttons(this.st) : T.buttons) || [];
      const nx = this.q('#next'), ck = this.q('#check'), s = this.S.solved;
      if (!btn.includes('check') || !ck || !nx || nx.disabled) return;
      ck.classList.toggle('pri', !s); ck.classList.toggle('sec', s);
      nx.classList.toggle('pri', s); nx.classList.toggle('ghost', !s); nx.textContent = s ? this._nextLabel() : 'Skip →';
    }
    setView(i) {
      const st = this.st, v = st.views[i], b = this.board;
      this.q('.views').querySelectorAll('button').forEach((x, j) => x.classList.toggle('on', j === i));
      b.overlay = v.overlay || null;
      if (v.arrows || v.marks) { b.arrows = v.arrows || []; b.marks = v.marks || {}; }
      else if (!this.S.solved) { b.arrows = st.arrows || []; b.marks = st.marks || {}; }
      const t = this.q('#vtext'); t.innerHTML = this.link(v.text || '', this.S.fen0); t.hidden = !v.text;
      this.draw();
    }
    _revisitTest() {
      const ok = this.store.testOk(this.key());
      this.S.solved = true; this.board.mode = 'view';
      this.say(ok ? '<b>You got this one right.</b>' : '<b>You missed this one.</b> Use “Retake test” on the results step to try again.', ok ? 'ok' : 'no');
      for (const id of ['#hint', '#show', '#check']) { const b = this.q(id); if (b) b.disabled = true; }
      this._acts();
    }

    /* ── lesson strip ── */
    drawNav() {
      let tot = 0, dn = 0;
      this.ui.nav.innerHTML = this.mods.map((md, m) => {
        const n = md.steps.length; let d = 0;
        for (let i = 0; i < n; i++) if (this.store.isDone(this.key(m, i))) d++;
        tot += n; dn += d;
        const badge = md.n ? `<small>${md.n}</small>` : md.test ? '<small>✓</small>' : '';
        const on = m === this.cur.m;
        return `<a href="#${esc(this.chapter.id + '-' + md.id)}" class="mod ${d === n ? 'done' : d ? 'part' : ''} ${on ? 'on' : ''}" ${on ? 'aria-current="page"' : ''}>${badge}<span>${esc(md.short)}</span><i style="--p:${d / n * 100}%"></i></a>`;
      }).join('');
      if (this.ui.onProgress) this.ui.onProgress(Math.round(dn / tot * 100));
      if (this._scrollNav) { const on = this.ui.nav.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); this._scrollNav = false; }
    }

    /* ── toolbar under the board ── */
    _status() {
      const u = this.ui, b = this.board;
      u.turn.textContent = b.status(); u.turn.className = 'turn ' + b.shown.turn();
      const ov = b.overlayInfo; u.ovl.hidden = !ov; if (ov) u.ovl.innerHTML = ov.summary;
      // The board was redrawn: if the move being previewed has left the panel (its text was replaced), end it.
      if (this.peekEl && !this.peekEl.isConnected) queueMicrotask(() => this._peekCheck());
    }

    /* ── moves, squares and routes in the text: hover one (or tap it, on a touch screen) to see it on the board ── */
    _wireHover() {
      const P = this.ui.panel, hit = e => e.target.closest && e.target.closest('[data-uci],[data-spot],[data-route]');
      P.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const el = hit(e); if (el && el !== this.peekEl) this.peek(el); });
      P.addEventListener('pointerout', e => {
        if (e.pointerType === 'touch' || !this.peekEl) return;
        if (!e.relatedTarget || !this.peekEl.contains(e.relatedTarget)) this.unpeek();
      });
      P.addEventListener('pointerdown', e => { this.ptype = e.pointerType; });
      P.addEventListener('click', e => {
        if (this.ptype !== 'touch') return;
        const el = hit(e); if (!el || el.closest('button')) return;      // a move inside a button: the tap is the button's
        if (el === this.peekEl) this.unpeek(); else this.peek(el);
      });
      // A tap anywhere else ends a tapped preview (on the board, the board ends it first and ignores the tap).
      document.addEventListener('pointerdown', e => { if (this.peekEl && !hit(e)) this.unpeek(); });
    }
    peek(el) {
      if (!el.isConnected || (this.S && this.S.busy && !this.S.held)) return;    // never over a move being played out
      const u = el.dataset.uci, spot = el.dataset.spot, rt = el.closest('[data-route]');
      this._unmark();
      this.peekEl = el; this.peekRoute = rt; el.classList.add('pk'); if (rt) rt.classList.add('pk');
      if (u) { this.board.preview({ fen: el.dataset.fen, from: u.slice(0, 2), to: u.slice(2, 4) }); return; }
      const path = rt ? rt.dataset.route.split(' ') : [];
      this.board.preview({ squares: spot ? [spot] : [], arrows: rt ? path.slice(1).map((s, i) => [path[i], s, 'y']) : undefined });
    }
    unpeek() { this._unmark(); this.board.unpreview(); }
    _unmark() {
      for (const el of [this.peekEl, this.peekRoute]) if (el) el.classList.remove('pk');
      this.peekEl = this.peekRoute = null;
    }
    _peekCheck() { if (this.peekEl && !this.peekEl.isConnected) this.unpeek(); }
    drawTools() {
      const u = this.ui, T = this.type, F = this.free;
      const nav = !F.on && T.navState ? T.navState(this.st, this) : null;
      u.lnav.hidden = !nav;
      if (nav) { u.l0.disabled = u.lp.disabled = nav.atStart; u.ln.disabled = u.le.disabled = nav.atEnd; }
      u.free.hidden = T.sandbox === false || (this.isTest && !this.S.solved);
      u.free.textContent = F.on ? 'Back to lesson' : 'Try moves';
      u.free.classList.toggle('on', F.on);
      u.undo.hidden = !F.on; u.undo.disabled = !F.hist.length;
    }
    _wireChrome() {
      const u = this.ui;
      const nav = cmd => { const T = this.type; if (!this.free.on && T.nav) T.nav(cmd, this.st, this); };
      u.l0.onclick = () => nav('start'); u.lp.onclick = () => nav('prev'); u.ln.onclick = () => nav('next'); u.le.onclick = () => nav('end');
      u.flip.onclick = () => this.board.flip();
      u.free.onclick = () => this.free.on ? this._exitFree(false) : this._enterFree();
      u.undo.onclick = () => { const F = this.free; if (!F.hist.length) return; this.board.undo(); F.hist.pop(); F.fens.pop(); this._freeMsg(); this.draw(); };
      document.addEventListener('keydown', e => {
        if (e.target.closest && e.target.closest('input,textarea,select')) return;
        if (e.key === 'ArrowRight') { nav('next'); if (this.type.nav) e.preventDefault(); }
        if (e.key === 'ArrowLeft') { nav('prev'); if (this.type.nav) e.preventDefault(); }
      });
    }

    /* ── board input ── */
    _userMove(from, to) {
      const b = this.board, san = b.sanOf(from, to); if (!san) { b.draw(); return; }
      if (this.free.on) { this.free.fens.push(b.fen); b.play(san); this.free.hist.push(san); this._freeMsg(); this.draw(); return; }
      const T = this.type;
      if (T.onMove && !this.S.solved && !this.S.busy) T.onMove(san, this.st, this); else b.draw();
    }

    /* ── "Try moves" sandbox: any legal moves for both sides, then restore ── */
    _enterFree() {
      if (this.S.busy) { this.clearTimers(); if (this.type.cancel) this.type.cancel(this.st, this); }
      const b = this.board, F = this.free;
      F.on = true; F.hist = []; F.fens = []; F.evals = new Map();
      this.unpeek();
      F.saved = { fen: b.fen, last: b.last, arrows: b.arrows, marks: b.marks, mode: b.mode, fb: this.q('#fb').outerHTML };
      b.mode = 'free'; b.arrows = []; b.sel = null;
      this._freeMsg(); this.draw();
    }
    _exitFree(silent) {
      const F = this.free; if (!F.on) return;
      F.on = false; this.ui.evb.hidden = true; if (R.sf) R.sf.stop();
      this.unpeek();
      if (silent) return;
      const b = this.board, s = F.saved;
      b.game = new Chess(s.fen); Object.assign(b, { last: s.last, arrows: s.arrows, marks: s.marks, mode: s.mode, sel: null });
      this.q('#fb').outerHTML = s.fb; this.draw();
    }
    _freeMsg() {
      const h = this.free.hist, sf = R.sf && R.sf.ok;
      this.say((h.length ? `Exploring: <span class="mv">${M.lineHtml(this.free.fens[0], h, { num: false })}</span>` : 'Exploring: move pieces for either side. Nothing here affects your progress.') +
        (sf ? '<div class="sf" id="sfx"></div>' : ''), 'info');
      if (sf) this._freeEval();
    }

    /* Stockfish in the sandbox: evaluate the current position (cached per FEN), then draw it. */
    _freeEval() {
      const F = this.free, b = this.board, fen = b.fen, g = b.game;
      if (g.game_over()) {
        this._evalBar(g.in_checkmate() ? (g.turn() === 'w' ? 0 : 100) : 50, g.in_checkmate() ? 'Checkmate' : 'Draw');
        this.q('#sfx').innerHTML = this._lastMoveVerdict(null);
        return;
      }
      const have = F.evals.get(fen);
      if (have && have.depth >= 16) { this._freeShow(fen, have); this._fillPrev(fen); return; }
      b.arrows = [];
      this.q('#sfx').innerHTML = `${this._lastMoveVerdict(null)}<span class="muted"><b>Stockfish</b> is thinking…</span>`;
      R.sf.analyse(fen, { depth: 18, ms: 1500 }).then(r => {
        if (!r) { if (!R.sf.ok && F.on) { const x = this.q('#sfx'); if (x) x.remove(); this.ui.evb.hidden = true; } return; }
        const old = F.evals.get(fen);
        if (!old || r.depth >= old.depth) F.evals.set(fen, r);
        if (F.on && b.fen === fen) { this._freeShow(fen, F.evals.get(fen)); this._fillPrev(fen); }
      });
    }
    // A move played before the previous position's search got deep enough has nothing to be compared
    // with: search that position briefly now, then redraw so the verdict appears.
    _fillPrev(fen) {
      const F = this.free, pf = F.fens[F.fens.length - 1], p = pf && F.evals.get(pf);
      if (!pf || (p && p.depth >= 12)) return;
      R.sf.analyse(pf, { depth: 16, ms: 800 }).then(r => {
        if (!r) return;
        const old = F.evals.get(pf); if (!old || r.depth >= old.depth) F.evals.set(pf, r);
        const cur = F.evals.get(fen);
        if (F.on && this.board.fen === fen && cur) this._freeShow(fen, cur);
      });
    }
    _freeShow(fen, r) {
      const U = R.sf.util, b = this.board, F = this.free, top = r.lines[0], stm = fen.split(' ')[1];
      const w = stm === 'w' ? top.cp : -top.cp, wm = top.mate === null ? null : (stm === 'w' ? top.mate : -top.mate);
      const label = wm !== null ? `#${wm}` : (w > 0 ? '+' : w < 0 ? '−' : '') + Math.abs(w / 100).toFixed(1);
      this._evalBar(U.winPct(w), label);
      const best = U.line(fen, top.pv, 1).moves[0];
      const hide = !F.hist.length && this._answerHidden();
      const bad = F.hist.length && this._lastGrade(r);
      b.arrows = best && !hide ? [[best.from, best.to, bad ? 'r' : 'b']] : [];
      const side = stm === 'w' ? 'White' : 'Black';
      const bestTxt = !best ? '' : hide ? 'Best move hidden until you solve this step.' : `Best for ${side}: <span class="mv">${M.lineHtml(fen, [best])}</span>`;
      this.q('#sfx').innerHTML = `${this._lastMoveVerdict(r)}<b>Stockfish</b> <span class="ev">${esc(label)}</span> ${bestTxt} <span class="muted">(depth ${r.depth})</span>`;
      b.draw();
    }
    _evalBar(whitePct, label) {
      const e = this.ui.evb; e.hidden = false;
      e.firstElementChild.style.width = Math.max(2, Math.min(98, whitePct)) + '%';
      e.setAttribute('aria-label', 'Evaluation ' + label);
    }
    // The step's own position is a question until it's solved (read and line steps have no answer to hide).
    _answerHidden() { return !this.S.solved && !this.type.autoDone; }
    // Grade of the last sandbox move, from the previous position's eval and r (the current one).
    _lastGrade(r) {
      const F = this.free, prev = F.evals.get(F.fens[F.fens.length - 1]);
      if (!prev || prev.depth < 10 || !r) return null;
      const U = R.sf.util, drop = U.winPct(prev.lines[0].cp) - U.winPct(-r.lines[0].cp);
      return U.grade(drop);
    }
    // A sentence on the move just played: top choice, fine, or graded with Stockfish's line and what it costs.
    _lastMoveVerdict(r) {
      const F = this.free; if (!F.hist.length || !r) return '';
      const U = R.sf.util, pf = F.fens[F.fens.length - 1], prev = F.evals.get(pf);
      if (!prev || prev.depth < 10) return '';
      const last = new Chess(pf).move(F.hist[F.hist.length - 1], { sloppy: true });
      if (!last) return '';
      const who = last.color === 'w' ? 'White' : 'Black', san = `<b>${M.span(pf, last)}</b>`;
      const lastU = last.from + last.to + (last.promotion || '');
      if (prev.lines[0].uci === lastU) return `<p>${san} is Stockfish’s top choice.</p>`;
      const g = this._lastGrade(r);
      if (!g) return `<p>${san} is fine: Stockfish’s evaluation hardly changes.</p>`;
      const pv = [lastU].concat(r.lines[0].pv), L = U.line(pf, pv, 8), n = U.cut(L.moves);
      const mate = r.lines[0].mate !== null && r.lines[0].mate > 0 ? `It allows mate in ${r.lines[0].mate}. ` : '';
      const mt = U.materialText(U.material(L.moves.slice(0, n), last.color), who, true);
      const better = F.fens.length === 1 && this._answerHidden() ? '' : ` Better was <span class="mv">${M.lineHtml(pf, U.line(pf, prev.lines[0].pv, 1).moves, { num: false })}</span>.`;
      return `<p>${san} is a <b>${g}</b>. ${mate}Stockfish’s line: <span class="mv">${M.lineHtml(pf, L.moves.slice(0, n))}</span>${mt ? `, and ${mt}` : ''}.${better}</p>`;
    }
  }

  R.Engine = Engine;
})();
