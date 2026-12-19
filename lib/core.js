/* Reassess core: the shared namespace, small utilities and the three registries
   that make the app extensible:
     • chapters   — content files call Reassess.registerChapter({...})
     • stepTypes  — exercise types call Reassess.defineStep(name, impl)
     • overlays   — board overlays call Reassess.defineOverlay(name, fn)
   Classic script (no bundler, no ES modules) so it also loads under Node for tools/validate.js. */
(function (root) {
  const R = root.Reassess = root.Reassess || {};

  R.util = {
    FILES: 'abcdefgh',
    $: (s, el) => (el || document).querySelector(s),
    $$: (s, el) => [...(el || document).querySelectorAll(s)],
    esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    stripTags: s => String(s).replace(/<[^>]+>/g, ''),
    norm: s => String(s || '').replace(/[+#!?]/g, ''),   // compare SAN ignoring check/annotation marks
    clean: s => String(s).replace(/[!?]+$/, ''),         // strip annotations before handing SAN to chess.js
    START: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  };

  /* ── step types ── */
  R.stepTypes = {};
  R.defineStep = (name, impl) => { R.stepTypes[name] = impl; };

  /* ── board overlays: fn(game) -> { tint: {sq: 'w'|'b'}, summary: html } ── */
  R.overlays = {};
  R.defineOverlay = (name, fn) => { R.overlays[name] = fn; };

  /* ── chapters ── */
  R.catalog = [];                       // every planned chapter: {id, label, title, src?}
  R.setCatalog = list => { R.catalog = list; };
  R.chapters = {};                      // loaded chapter content, by id
  R.registerChapter = ch => { R.chapters[ch.id] = ch; };
  R.available = () => R.catalog.filter(c => c.src);

  // Load a chapter's content file on demand (one <script> per chapter).
  R.loadChapter = id => new Promise((resolve, reject) => {
    if (R.chapters[id]) return resolve(R.chapters[id]);
    const meta = R.catalog.find(c => c.id === id);
    if (!meta || !meta.src) return reject(new Error('Chapter not available: ' + id));
    const s = document.createElement('script');
    s.src = meta.src;
    s.onload = () => R.chapters[id] ? resolve(R.chapters[id]) : reject(new Error(meta.src + ' did not register chapter ' + id));
    s.onerror = () => reject(new Error('Could not load ' + meta.src));
    document.body.appendChild(s);
  });
})(typeof window !== 'undefined' ? window : globalThis);
