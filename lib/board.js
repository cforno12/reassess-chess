/* Board component: draws a chess.js position with arrows, square marks and overlays,
   and turns clicks/drags into events. It knows nothing about lessons.

   const b = new Reassess.Board(containerEl, { onMove(from, to), onSquare(sq), onChange() });
   b.setPosition(fen, preMoves, { arrows, marks });   arrows: [[from,to,'g'|'r'|'b'|'y']], marks: {sq:'g'|'r'|'b'|'y'}
   b.mode = 'view' | 'move' | 'square' | 'free';  b.overlay = 'territory' | null;  b.orient = 'w' | 'b'
   b.play(san) / b.undo() / b.flip() / b.flash(sq, 'ok'|'no') / b.draw()
   b.preview({ fen, from, to }) / b.preview({ squares, arrows }) / b.unpreview()   show a move (an arrow, both
     squares tinted) in a position, or light up squares and draw arrows (a route) on the board as it is, for as long
     as the panel asks (a move, square or route hovered in the text: lib/movetext.js). The real position, arrows and marks stay as they are underneath;
     a tap on the board during a preview only ends the preview. handlers.onUnpreview() is called when it ends. */
(function () {
  const R = window.Reassess, { FILES, clean } = R.util;

  class Board {
    constructor(el, handlers = {}) {
      this.el = el; this.on = handlers;
      this.pieces = window.PIECES;
      this.orient = 'w'; this.mode = 'view'; this.overlay = null;
      this.arrows = []; this.marks = {}; this.last = null; this.sel = null; this.flashed = null;
      this.overlayInfo = null; this.peek = null;
      el.classList.add('rb');
      el.innerHTML = '<div class="rb-sq"></div><div class="rb-c rb-f"></div><div class="rb-c rb-r"></div>' +
        '<svg class="rb-ar" viewBox="0 0 800 800" aria-hidden="true"></svg><div class="rb-ghost" hidden></div>';
      this.sqEl = el.querySelector('.rb-sq'); this.svg = el.querySelector('.rb-ar'); this.ghost = el.querySelector('.rb-ghost');
      for (let i = 0; i < 64; i++) this.sqEl.appendChild(document.createElement('div'));
      this.setPosition(R.util.START);
      this._input();
    }

    /* ── position ── */
    setPosition(fen, pre, opt = {}) {
      const g = new Chess(fen); let last = null;
      for (const m of pre || []) { const mv = g.move(clean(m), { sloppy: true }); if (mv) last = mv; }
      this.game = g; this.last = last; this.sel = null; this.flashed = null;
      this.arrows = opt.arrows || []; this.marks = opt.marks || {};
      return this;
    }
    get fen() { return this.game.fen(); }
    // The game being drawn: the preview's while it shows another position. A preview with the real pieces (a move
    // for the side not to move, "Black intends …Rde8") just draws its arrow on the real position.
    get shown() { return this.peek && !this.peek.same ? this.peek.game : this.game; }
    preview({ fen, from, to, squares, arrows }) {
      const game = fen ? new Chess(fen) : this.game;
      this.peek = { game, from, to, squares: squares || [], arrows, same: game.fen().split(' ')[0] === this.game.fen().split(' ')[0] };
      this.draw();
    }
    unpreview() {
      if (!this.peek) return;
      this.peek = null; this.draw();
      if (this.on.onUnpreview) this.on.onUnpreview();
    }
    // SAN for a from→to move in the current position (auto-queens), without playing it.
    sanOf(from, to) { const mv = this.game.move({ from, to, promotion: 'q' }); if (!mv) return null; this.game.undo(); return mv.san; }
    play(san) { const mv = this.game.move(clean(san), { sloppy: true }); if (mv) { this.last = mv; this.sel = null; } return mv; }
    undo() { const mv = this.game.undo(); const h = this.game.history({ verbose: true }); this.last = h[h.length - 1] || null; return mv; }
    flip() { this.orient = this.orient === 'w' ? 'b' : 'w'; this.draw(); }
    flash(sq, kind) { this.flashed = { sq, kind }; this.draw(); }
    status() {
      const g = this.shown, side = g.turn() === 'w' ? 'White' : 'Black', pre = this.peek && !this.peek.same ? 'Preview · ' : '';
      if (g.in_checkmate()) return pre + 'Checkmate';
      if (g.in_stalemate()) return pre + 'Stalemate';
      return pre + side + ' to move' + (g.in_check() ? ' (check)' : '');
    }

    /* ── geometry ── */
    name(r, c) { return this.orient === 'w' ? FILES[c] + (8 - r) : FILES[7 - c] + (r + 1); }
    rc(sq) { const f = FILES.indexOf(sq[0]), k = +sq[1]; return this.orient === 'w' ? [8 - k, f] : [k - 1, 7 - f]; }
    at(x, y) {
      const b = this.el.getBoundingClientRect();
      const c = Math.floor((x - b.left) / b.width * 8), r = Math.floor((y - b.top) / b.height * 8);
      return c < 0 || c > 7 || r < 0 || r > 7 ? null : this.name(r, c);
    }
    legalFrom(sq) { return this.game.moves({ square: sq, verbose: true }); }

    /* ── drawing ── */
    draw() {
      const pk = this.peek, g = this.shown, kids = this.sqEl.children;
      const ov = this.overlay && R.overlays[this.overlay] ? R.overlays[this.overlay](g) : null;
      this.overlayInfo = ov;
      const tint = ov ? ov.tint : {};
      // A move preview shows the move's two squares instead of the last move, and its arrow instead of the lesson's;
      // a square preview lights its squares over everything else, and a route's arrows replace the lesson's. Both drop the selection and the flash, and the
      // lesson's marks stay only on the real position.
      const mv = pk && pk.from, spots = pk ? pk.squares : [];
      const legal = this.sel && !pk ? this.legalFrom(this.sel).map(m => m.to) : [];
      const hl = mv ? [pk.from, pk.to] : this.last ? [this.last.from, this.last.to] : [];
      const marks = pk && !pk.same ? {} : this.marks, flashed = pk ? null : this.flashed;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const el = kids[r * 8 + c], sq = this.name(r, c), p = g.get(sq);
        // File index from 0 (a) plus rank from 1: odd is dark, so a1 is dark and h1 is light.
        let cls = (FILES.indexOf(sq[0]) + +sq[1]) % 2 ? 'dk' : 'lt';
        if (tint[sq]) cls += ' tr-' + tint[sq];
        if (hl.includes(sq)) cls += ' last';
        if (marks[sq]) cls += ' mk-' + marks[sq];
        if (this.sel === sq && !pk) cls += ' sel';
        if (legal.includes(sq)) cls += p ? ' rb-take' : ' rb-to';
        if (flashed && flashed.sq === sq) cls += ' fl-' + flashed.kind;
        if (spots.includes(sq)) cls += ' spot';
        el.className = cls; el.dataset.sq = sq;
        const code = p ? p.color + p.type.toUpperCase() : '';
        if (el.dataset.pc !== code) { el.dataset.pc = code; el.innerHTML = code ? `<i class="pc" style="background-image:url(${this.pieces[code]})"></i>` : ''; }
      }
      this.el.querySelector('.rb-f').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(c => `<span>${this.name(7, c)[0]}</span>`).join('');
      this.el.querySelector('.rb-r').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(r => `<span>${this.name(r, 0)[1]}</span>`).join('');
      this._arrows(mv ? [[pk.from, pk.to, 'y']] : pk && pk.arrows ? pk.arrows : this.arrows);
      this.el.classList.toggle('peek', !!pk && !pk.same);
      this.el.classList.toggle('live', !pk && (this.mode === 'move' || this.mode === 'free'));
      this.el.classList.toggle('pick', this.mode === 'square');
      if (this.on.onChange) this.on.onChange(this);
    }
    _arrows(arrows) {
      const col = { g: 'var(--ag)', r: 'var(--ar)', b: 'var(--ab)', y: 'var(--ay)' };
      this.svg.innerHTML = arrows.map(([a, b, c]) => {
        const [r1, c1] = this.rc(a), [r2, c2] = this.rc(b);
        const x1 = c1 * 100 + 50, y1 = r1 * 100 + 50, x2 = c2 * 100 + 50, y2 = r2 * 100 + 50;
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        const sx = x1 + ux * 18, sy = y1 + uy * 18, ex = x2 - ux * 34, ey = y2 - uy * 34, hx = x2 - ux * 6, hy = y2 - uy * 6;
        return `<g style="color:${col[c] || col.g}" opacity=".82"><line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="currentColor" stroke-width="16" stroke-linecap="round"/>` +
          `<polygon points="${hx},${hy} ${ex - uy * 26},${ey + ux * 26} ${ex + uy * 26},${ey - ux * 26}" fill="currentColor"/></g>`;
      }).join('');
    }

    /* ── input: tap-to-move and drag ── */
    _input() {
      const el = this.el; let drag = null;
      const pcAt = sq => this.sqEl.querySelector(`[data-sq="${sq}"] .pc`);
      const attempt = (from, to) => { this.sel = null; if (this.on.onMove) this.on.onMove(from, to); };
      el.addEventListener('pointerdown', e => {
        const sq = this.at(e.clientX, e.clientY); if (!sq) return;
        if (this.peek) { this.unpreview(); e.preventDefault(); return; }   // never act on a previewed position
        if (this.mode === 'square') { if (this.on.onSquare) this.on.onSquare(sq); return; }
        if (this.mode !== 'move' && this.mode !== 'free') return;
        const p = this.game.get(sq);
        if (this.sel && this.sel !== sq && this.legalFrom(this.sel).some(m => m.to === sq)) { attempt(this.sel, sq); return; }
        if (p && p.color === this.game.turn()) {
          this.sel = sq; this.draw();
          const size = el.getBoundingClientRect().width / 8;
          drag = { from: sq, x0: e.clientX, y0: e.clientY, moved: false, size };
          Object.assign(this.ghost.style, { backgroundImage: `url(${this.pieces[p.color + p.type.toUpperCase()]})`, width: size + 'px', height: size + 'px' });
          try { el.setPointerCapture(e.pointerId); } catch (x) {}
          e.preventDefault();
        } else { this.sel = null; this.draw(); }
      });
      el.addEventListener('pointermove', e => {
        if (!drag) return;
        if (!drag.moved) {
          if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
          drag.moved = true; this.ghost.hidden = false; const pc = pcAt(drag.from); if (pc) pc.style.opacity = .25;
        }
        const b = el.getBoundingClientRect();
        this.ghost.style.transform = `translate(${e.clientX - b.left - drag.size / 2}px,${e.clientY - b.top - drag.size / 2}px)`;
      });
      el.addEventListener('pointerup', e => {
        if (!drag) return;
        const d = drag; drag = null; this.ghost.hidden = true;
        const pc = pcAt(d.from); if (pc) pc.style.opacity = '';
        if (!d.moved) return;
        const to = this.at(e.clientX, e.clientY);
        if (to && to !== d.from && this.legalFrom(d.from).some(m => m.to === to)) attempt(d.from, to); else this.draw();
      });
      el.addEventListener('pointercancel', () => { drag = null; this.ghost.hidden = true; this.draw(); });
    }
  }

  R.Board = Board;
})();
