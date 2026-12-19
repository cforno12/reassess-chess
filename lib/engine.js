/* Lesson engine: walks a chapter's modules and steps, draws the shared lesson frame
   (heading, step dots, body, views, feedback, buttons, lesson strip, board toolbar,
   "Try moves" sandbox) and hands each step to its step type (lib/steps/*.js).

   Step-type interface (all optional):
     setup(st, E)            prepare board/state before drawing (e.g. E.board.mode = 'move')
     html(st, E) -> string   extra panel markup after the question
     wire(st, E)             attach event handlers to that markup
     buttons: ['hint','show','check']  (or a function of the step)
     hint(st,E) / show(st,E) / check(st,E)
     onMove(san, st, E)      the learner made a legal move on the board
     onSquare(sq, st, E)     the learner tapped a square (board.mode = 'square')
     nav(cmd, st, E) + navState(st, E) -> {atStart, atEnd}   ⏮ ◀ ▶ ⏭ controls
     autoDone: true          completing = viewing (read, line)
     sandbox: false          hide "Try moves" (results)                                       */
(function () {
  const R = window.Reassess, { $, esc } = R.util;

  class Engine {
    constructor(ui) {
      this.ui = ui;                         // {panel, nav, turn, lnav, l0, lp, ln, le, undo, free, flip, ovl}
      this.timers = [];
      this.free = { on: false, hist: [], saved: null };
      this.board = new R.Board(ui.board, {
        onMove: (from, to) => this._userMove(from, to),
        onSquare: sq => { const T = this.type; if (T.onSquare && !this.S.solved) T.onSquare(sq, this.st, this); },
        onChange: () => this._status()
      });
      this._wireChrome();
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
      this.clearTimers(); this._exitFree(true);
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
    say(html, kind = '') { const f = this.q('#fb'); f.className = 'fb ' + kind; f.innerHTML = html; }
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
      this.say(html + (st.after && st.after.text ? `<p>${st.after.text}</p>` : ''), ok ? 'ok' : 'shown');
      for (const id of ['#hint', '#show', '#check']) { const b = this.q(id); if (b) b.disabled = true; }
      this.q('#next').focus({ preventScroll: true });
      this.draw();
    }

    /* ── rendering ── */
    render() {
      const st = this.st, md = this.mod, T = this.type, b = this.board;
      this.S = { tries: 0, hints: 0, solved: false, busy: false };
      b.orient = st.orient || 'w'; b.overlay = null; b.mode = 'view';
      b.setPosition(st.fen || R.util.START, st.pre, { arrows: st.arrows, marks: st.marks });
      this.S.fen0 = b.fen; this.S.last0 = b.last;
      if (T.setup) T.setup(st, this);

      const n = md.steps.length, last = this.cur.s === n - 1 && this.cur.m === this.mods.length - 1;
      const kind = md.test ? 'Chapter test' : md.n ? `Imbalance ${md.n} of ${this.chapter.imbalances ? this.chapter.imbalances.length : md.n}` : this.chapter.label;
      const dots = md.steps.map((x, i) => `<button class="dot ${this.store.isDone(this.key(this.cur.m, i)) ? 'd' : ''} ${i === this.cur.s ? 'on' : ''}" data-i="${i}" aria-label="Step ${i + 1}"></button>`).join('');
      const btn = (typeof T.buttons === 'function' ? T.buttons(st) : T.buttons) || [];
      this.ui.panel.innerHTML =
        `<div class="meta"><span>${esc(kind)} · Book ${esc(md.pages || '')}</span><span>Step ${this.cur.s + 1} of ${n}</span></div>
<h1>${esc(md.title)}</h1><div class="dots">${dots}</div>
${st.title ? `<h2>${esc(st.title)}</h2>` : ''}${st.body ? `<div class="body">${st.body}</div>` : ''}
${st.views ? `<div class="seg views" role="group">${st.views.map((v, i) => `<button data-v="${i}">${esc(v.label)}</button>`).join('')}</div><p class="vtext" id="vtext" hidden></p>` : ''}
${st.q ? `<p class="q">${st.q}</p>` : ''}${T.html ? T.html(st, this) : ''}
<div class="fb" id="fb" role="status" aria-live="polite"></div>
<div class="acts">
 <button id="back" class="ghost" ${this.cur.s === 0 && this.cur.m === 0 ? 'disabled' : ''}>← Back</button><span class="sp"></span>
 ${btn.includes('hint') ? '<button id="hint" class="ghost">Hint</button>' : ''}${btn.includes('show') ? '<button id="show" class="ghost">Show me</button>' : ''}${btn.includes('check') ? '<button id="check" class="sec">Check</button>' : ''}
 ${last ? '' : `<button id="next" class="pri">${this.cur.s === n - 1 ? 'Next lesson →' : 'Continue →'}</button>`}
</div>`;
      if (last) this.q('.acts').insertAdjacentHTML('beforeend', '<button id="next" class="pri" disabled>Chapter complete</button>');

      this.q('.dots').onclick = e => { const d = e.target.closest('.dot'); if (d) this.go(this.cur.m, +d.dataset.i); };
      this.q('#back').onclick = () => this.prev();
      this.q('#next').onclick = () => this.next();
      for (const a of ['hint', 'show', 'check']) { const el = this.q('#' + a); if (el) el.onclick = () => { if (!this.S.solved && T[a]) T[a](st, this); }; }
      if (st.views) { this.q('.views').onclick = e => { const v = e.target.closest('button'); if (v) this.setView(+v.dataset.v); }; this.setView(0); }
      if (T.wire) T.wire(st, this);
      if (T.autoDone) this.markDone();
      if (this.isTest && this.store.isDone(this.key()) && T.autoDone !== true && st.t !== 'results') this._revisitTest();
      this.drawNav(); this.draw();
    }
    setView(i) {
      const st = this.st, v = st.views[i], b = this.board;
      this.q('.views').querySelectorAll('button').forEach((x, j) => x.classList.toggle('on', j === i));
      b.overlay = v.overlay || null;
      if (v.arrows || v.marks) { b.arrows = v.arrows || []; b.marks = v.marks || {}; }
      else if (!this.S.solved) { b.arrows = st.arrows || []; b.marks = st.marks || {}; }
      const t = this.q('#vtext'); t.textContent = v.text || ''; t.hidden = !v.text;
      this.draw();
    }
    _revisitTest() {
      const ok = this.store.testOk(this.key());
      this.S.solved = true; this.board.mode = 'view';
      this.say(ok ? '<b>You got this one right.</b>' : '<b>You missed this one.</b> Use “Retake test” on the results step to try again.', ok ? 'ok' : 'no');
      for (const id of ['#hint', '#show', '#check']) { const b = this.q(id); if (b) b.disabled = true; }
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
      u.turn.textContent = b.status(); u.turn.className = 'turn ' + b.game.turn();
      const ov = b.overlayInfo; u.ovl.hidden = !ov; if (ov) u.ovl.innerHTML = ov.summary;
    }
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
      u.undo.onclick = () => { if (!this.free.hist.length) return; this.board.undo(); this.free.hist.pop(); this._freeMsg(); this.draw(); };
      document.addEventListener('keydown', e => {
        if (e.target.closest && e.target.closest('input,textarea,select')) return;
        if (e.key === 'ArrowRight') { nav('next'); if (this.type.nav) e.preventDefault(); }
        if (e.key === 'ArrowLeft') { nav('prev'); if (this.type.nav) e.preventDefault(); }
      });
    }

    /* ── board input ── */
    _userMove(from, to) {
      const b = this.board, san = b.sanOf(from, to); if (!san) { b.draw(); return; }
      if (this.free.on) { b.play(san); this.free.hist.push(san); this._freeMsg(); this.draw(); return; }
      const T = this.type;
      if (T.onMove && !this.S.solved && !this.S.busy) T.onMove(san, this.st, this); else b.draw();
    }

    /* ── "Try moves" sandbox: any legal moves for both sides, then restore ── */
    _enterFree() {
      const b = this.board, F = this.free;
      F.on = true; F.hist = [];
      F.saved = { fen: b.fen, last: b.last, arrows: b.arrows, marks: b.marks, mode: b.mode, fb: this.q('#fb').outerHTML };
      b.mode = 'free'; b.arrows = []; b.sel = null;
      this._freeMsg(); this.draw();
    }
    _exitFree(silent) {
      const F = this.free; if (!F.on) return;
      F.on = false;
      if (silent) return;
      const b = this.board, s = F.saved;
      b.game = new Chess(s.fen); Object.assign(b, { last: s.last, arrows: s.arrows, marks: s.marks, mode: s.mode, sel: null });
      this.q('#fb').outerHTML = s.fb; this.draw();
    }
    _freeMsg() {
      const h = this.free.hist;
      this.say(h.length ? `Exploring: <span class="mv">${h.map(esc).join(' ')}</span>` : 'Exploring: move pieces for either side. Nothing here affects your progress.', 'info');
    }
  }

  R.Engine = Engine;
})();
