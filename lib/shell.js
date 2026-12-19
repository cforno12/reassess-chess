/* App shell: wires the page layout to one Engine, runs the part picker, and routes.
   Routes are plain hashes: #part1 or #part1-minor-piece (part id + module id).
   Each part keeps its own progress (Reassess.Store), and the last part opened is remembered. */
(function () {
  const R = window.Reassess, { $, esc } = R.util;
  const LAST = 'reassess-last-part';

  const E = new R.Engine({
    board: $('#board'), panel: $('#panel'), nav: $('#mods'),
    turn: $('#turn'), lnav: $('#lnav'), l0: $('#l0'), lp: $('#lp'), ln: $('#ln'), le: $('#le'),
    undo: $('#undo'), free: $('#free'), flip: $('#flip'), ovl: $('#ovl'), evb: $('#evb'),
    onProgress: p => { $('#pbar').style.width = p + '%'; $('#ptext').textContent = p + '% done'; }
  });
  let ch = null, store = null;

  /* part picker */
  const pickEl = $('#part');
  pickEl.innerHTML = R.catalog.map(c => `<option value="${esc(c.id)}" ${c.src ? '' : 'disabled'}>${esc(c.label)}: ${esc(c.title)}${c.src ? '' : ' (coming soon)'}</option>`).join('');
  pickEl.onchange = () => open(pickEl.value);

  function parse(hash) {
    const h = hash.replace(/^#/, '');
    for (const c of R.catalog) {
      if (h === c.id) return { part: c.id };
      if (h.startsWith(c.id + '-')) return { part: c.id, mod: h.slice(c.id.length + 1) };
    }
    return null;
  }
  async function open(id, modId, step = 0) {
    try {
      const chapter = await R.loadChapter(id);
      if (!ch || ch.id !== id) {
        ch = chapter; store = new R.Store(id);
        E.setChapter(ch, store, mid => { const h = '#' + ch.id + '-' + mid; if (location.hash !== h) history.replaceState(null, '', h); });
      }
      pickEl.value = id;
      try { localStorage.setItem(LAST, id); } catch (e) {}
      const m = Math.max(0, ch.modules.findIndex(x => x.id === modId));
      E.go(m, Math.max(0, Math.min(step, ch.modules[m].steps.length - 1)));
    } catch (err) {
      $('#panel').innerHTML = `<h1>Couldn’t open this part</h1><p>${esc(err.message)}</p>`;
    }
  }
  addEventListener('hashchange', () => {
    const r = parse(location.hash); if (!r) return;
    if (!ch || r.part !== ch.id) { open(r.part, r.mod); return; }
    const m = ch.modules.findIndex(x => x.id === r.mod);
    if (m >= 0 && m !== E.cur.m) E.go(m, 0);
  });

  /* reset progress (in-page dialog; the viewer blocks confirm()) */
  $('#reset').onclick = () => { $('#confirm').hidden = false; $('#cno').focus(); };
  $('#cno').onclick = () => { $('#confirm').hidden = true; };
  $('#cyes').onclick = () => { if (store) store.reset(); $('#confirm').hidden = true; E.go(0, 0); };

  /* boot: hash first, then where you were before a reload, then the last part opened */
  function start(d) {
    const avail = R.available(), r = parse(location.hash);
    let last = null; try { last = localStorage.getItem(LAST); } catch (e) {}
    let id = r ? r.part : (d && d.part) || last || avail[0].id;
    if (!avail.some(c => c.id === id)) id = avail[0].id;
    let mod = r && r.part === id ? r.mod : null, step = 0;
    if (d && d.part === id && (!mod || mod === d.mod)) { mod = d.mod; step = d.s || 0; }
    open(id, mod, step);
  }
  window.claude?.hot?.snapshot?.(() => (ch && E.cur ? { part: ch.id, mod: E.mod.id, s: E.cur.s } : {}));
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
})();
