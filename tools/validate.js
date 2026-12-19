#!/usr/bin/env node
/* Validates chapter content before you publish it.
     node tools/validate.js                    every part listed in chapters/catalog.js with a src
     node tools/validate.js chapters/part2.js  just one file
   Checks the structure, every FEN, and that every answer, alternative, refutation, reply and
   annotated line is legal from the position where it's played. Exit code 1 on any error. */
const { R, chapters } = require('./load');
const { norm, clean } = R.util;
const SQ = /^[a-h][1-8]$/, ARROW = 'grby', MARK = 'grby';

let errors = 0, warnings = 0;
for (const { file, ch } of chapters(process.argv.slice(2))) {
  const err = (where, msg) => { errors++; console.log(`  ✗ ${where}: ${msg}`); };
  const warn = (where, msg) => { warnings++; console.log(`  ! ${where}: ${msg}`); };
  console.log(`${file}  (${ch && ch.id})`);
  if (!ch) { err(file, 'did not call Reassess.registerChapter'); continue; }
  for (const k of ['id', 'label', 'title', 'modules']) if (!ch[k]) err(ch.id || file, `missing "${k}"`);
  if (!R.catalog.some(c => c.id === ch.id)) warn(ch.id, 'not listed in chapters/catalog.js');
  const ids = new Set(); let steps = 0;
  for (const md of ch.modules || []) {
    if (ids.has(md.id)) err(md.id, 'duplicate module id'); ids.add(md.id);
    if (!/^[a-z0-9-]+$/.test(md.id || '')) err(md.id, 'module id must be lowercase letters, digits and hyphens');
    if (!md.title || !md.short) err(md.id, 'module needs title and short');
    if (!md.steps || !md.steps.length) err(md.id, 'module has no steps');
  }
  for (const md of ch.modules || []) (md.steps || []).forEach((st, i) => {
    steps++;
    const at = `${md.id}#${i + 1}${st.title ? ' “' + st.title + '”' : ''}`;
    try {
      if (!R.stepTypes[st.t]) return err(at, `unknown step type "${st.t}"`);
      if (st.t === 'results') { if (!md.test) warn(at, 'results step outside a test module'); return; }
      if (st.ref && !ids.has(st.ref)) err(at, `ref "${st.ref}" is not a module id`);
      if (md.test && !st.ref) warn(at, 'test question has no ref (no "Review" link if missed)');
      const fen = st.fen || R.util.START, v = new Chess().validate_fen(fen);
      if (!v.valid) return err(at, 'bad FEN: ' + v.error);
      const g = new Chess(fen);
      for (const m of st.pre || []) if (!g.move(clean(m), { sloppy: true })) return err(at, `pre move ${m} is illegal`);
      const checkDraw = (arrows, marks, where) => {
        for (const a of arrows || []) if (!SQ.test(a[0]) || !SQ.test(a[1]) || (a[2] && !ARROW.includes(a[2]))) err(at, `${where}: bad arrow ${JSON.stringify(a)}`);
        for (const [s, c] of Object.entries(marks || {})) if (!SQ.test(s) || !MARK.includes(c)) err(at, `${where}: bad mark ${s}:${c}`);
      };
      checkDraw(st.arrows, st.marks, 'step');
      if (st.after) checkDraw(st.after.arrows, st.after.marks, 'after');
      (st.views || []).forEach((vw, j) => { checkDraw(vw.arrows, vw.marks, 'view ' + j); if (vw.overlay && !R.overlays[vw.overlay]) err(at, `unknown overlay "${vw.overlay}"`); });

      if (st.t === 'choice') {
        const n = (st.opts || []).filter(o => o.ok).length;
        if (!n) err(at, 'no correct option'); else if (!st.multi && n > 1) warn(at, 'single-answer choice has several correct options');
      }
      if (st.t === 'square') for (const s of (st.ok || []).concat(Object.keys(st.near || {}))) if (!SQ.test(s)) err(at, 'bad square ' + s);
      if (st.t === 'sort') (st.items || []).forEach(it => { if (!(it[1] >= 0 && it[1] < st.bins.length)) err(at, `item "${it[0]}" has no valid bin`); });
      if (st.t === 'line') for (const L of st.lines || []) {
        const x = new Chess(g.fen());
        for (const raw of L.moves) { const m = raw.split('|')[0]; if (!x.move(clean(m), { sloppy: true })) { err(at, `${L.name || 'line'}: ${m} is illegal`); break; } }
      }
      if (st.t === 'move') {
        if (!st.seq || !st.seq.length) return err(at, 'move step needs seq');
        const cur = new Chess(g.fen());
        st.seq.forEach((q, k) => {
          const w = `move ${k + 1}`, legal = m => new Chess(cur.fen()).move(clean(m), { sloppy: true });
          if (!q.ok || !q.ok.length) return err(at, `${w}: no ok moves`);
          for (const m of q.ok) { const mv = legal(m); if (!mv) err(at, `${w}: answer ${m} is illegal`); else if (norm(mv.san) !== norm(m)) warn(at, `${w}: write ${m} as ${mv.san}`); }
          for (const m of Object.keys(q.alt || {})) if (!legal(m)) err(at, `${w}: alternative ${m} is illegal`);
          for (const [m, wr] of Object.entries(q.wrong || {})) {
            if (!legal(m)) err(at, `${w}: wrong-move ${m} is illegal`);
            if (wr.line) { if (norm(wr.line[0]) !== norm(m)) err(at, `${w}: refutation line for ${m} must start with ${m}`);
              const x = new Chess(cur.fen()); for (const lm of wr.line) if (!x.move(clean(lm), { sloppy: true })) { err(at, `${w}: refutation ${lm} is illegal`); break; } }
          }
          cur.move(clean(q.ok[0]), { sloppy: true });
          if (q.reply && !cur.move(clean(q.reply), { sloppy: true })) err(at, `${w}: reply ${q.reply} is illegal`);
        });
        const lastOk = st.seq[st.seq.length - 1].ok[0];
        if (lastOk.includes('#') && !cur.in_checkmate()) err(at, `${lastOk} is marked as mate but isn't`);
      }
    } catch (e) { err(at, 'crashed: ' + e.message); }
  });
  console.log(`  ${(ch.modules || []).length} modules, ${steps} steps checked`);
}
console.log(errors ? `\n${errors} error(s), ${warnings} warning(s)` : `\nAll good (${warnings} warning(s)).`);
process.exit(errors ? 1 : 0);
