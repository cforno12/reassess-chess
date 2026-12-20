#!/usr/bin/env node
/* Validates chapter content before you publish it.
     node tools/validate.js                    every part listed in chapters/catalog.js with a src
     node tools/validate.js chapters/part2.js  just one file
     node tools/validate.js --engine           also ask Stockfish about every move step (depth 16; Part One takes about 80 s)
     node tools/validate.js --engine --depth=18 chapters/part2.js   deeper, about twice as slow
     node tools/validate.js --moves            also list every move the text mentions and where it's placed,
                                               and every route with the squares its arrows go through
   Checks the structure, every FEN, and that every answer, alternative, refutation, reply and
   annotated line is legal from the position where it's played. Exit code 1 on any error.

   Moves written in the text (lib/movetext.js) are placed in the step's positions as the page does it, so they
   can be shown on the board when hovered. One that fits nowhere stays plain text and is listed here as a
   "not linked" note: often a move played before the diagram, or a hypothetical, sometimes a typo. A move both
   sides could play with nothing in the text to say whose (no move number, no …) is left out too.

   With --engine, Stockfish (the build the page runs, lib/stockfish/) looks at each move step's position:
     !  an accepted answer or alternative it rates an inaccuracy or worse (often a typo in the FEN or the move),
        a "wrong" move it rates better than the main move, and a refutation or reply move it rates a mistake or worse.
        A reply or refutation move written with a ? or ?? (reply: 'Kd7??') is a mistake on purpose and isn't checked.
     ·  a "wrong" move it rates about as good as the main move: fine for a positional point, but then the
        explanation has to carry it, because the page's engine will call it "close to the lesson's move"
   These are warnings and notes, never errors: the engine and the book can rightly disagree. */
const { R, chapters } = require('./load');
const { norm, clean } = R.util;
const SQ = /^[a-h][1-8]$/, ARROW = 'grby', MARK = 'grby';
const args = process.argv.slice(2), ENGINE = args.includes('--engine'), MOVES = args.includes('--moves');
const DEPTH = +(args.find(a => a.startsWith('--depth=')) || '').slice(8) || 16;

let errors = 0, warnings = 0, notes = 0, unlinked = 0;
async function main() {
for (const { file, ch } of chapters(args.filter(a => !a.startsWith('--')))) {
  const err = (where, msg) => { errors++; console.log(`  ✗ ${where}: ${msg}`); };
  const warn = (where, msg) => { warnings++; console.log(`  ! ${where}: ${msg}`); };
  const note = (where, msg) => { notes++; console.log(`  · ${where}: ${msg}`); };
  const jobs = [];   // move-step positions for --engine, from steps without errors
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
        const cur = new Chess(g.fen()), e0 = errors, mine = [];
        st.seq.forEach((q, k) => {
          const w = `move ${k + 1}`, legal = m => new Chess(cur.fen()).move(clean(m), { sloppy: true });
          if (!q.ok || !q.ok.length) return err(at, `${w}: no ok moves`);
          mine.push({ at, w, fen: cur.fen(), q });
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
        if (errors === e0) jobs.push(...mine);
      }
    } catch (e) { err(at, 'crashed: ' + e.message); }
  });
  // Moves in the text: where the page places each one (--moves lists them all), and the ones it can't place.
  let linked = 0, plain = 0, squares = 0, routes = 0;
  for (const md of ch.modules || []) (md.steps || []).forEach((st, i) => {
    const at = `${md.id}#${i + 1}`;
    try {
      for (const t of R.movetext.texts(st)) {
        squares += R.movetext.squares(t.html, t.ctx, t.at).length;
        for (const r of R.movetext.routes(t.html, t.ctx, t.at)) { routes++; if (MOVES) console.log(`  = ${at} ${t.where}: route ${r.text}  ${r.squares.join('→')}`); }
      }
      for (const t of R.movetext.texts(st)) for (const x of R.movetext.scan(t.html, t.ctx, t.at)) {
        if (x.placed) { linked++; if (MOVES) console.log(`  = ${at} ${t.where}: ${x.text}  ${x.placed.uci.slice(0, 2)}–${x.placed.uci.slice(2, 4)}`); }
        else { plain++; console.log(`  · ${at} ${t.where}: “${x.text}” is not linked: ${x.why}`); }
      }
    } catch (e) { err(at, 'moves in the text: crashed: ' + e.message); }
  });
  unlinked += plain;
  console.log(`  ${(ch.modules || []).length} modules, ${steps} steps checked; moves in the text: ${linked} linked, ${plain} not linked; ${squares} squares, ${routes} routes`);
  if (ENGINE && jobs.length) {
    const t0 = Date.now(), sf = require('./stockfish').start();
    for (const job of jobs) {
      try { await engineStep(sf, job, (m) => warn(job.at, m), (m) => note(job.at, m)); }
      catch (e) { warn(job.at, `${job.w}: Stockfish check crashed: ${e.message}`); }
    }
    sf.quit();
    console.log(`  Stockfish: ${jobs.length} move position(s) at depth ${DEPTH} in ${Math.round((Date.now() - t0) / 1000)} s`);
  }
}
const tail = `${warnings} warning(s), ${unlinked} move(s) in the text not linked${ENGINE ? `, ${notes} engine note(s)` : ''}`;
console.log(errors ? `\n${errors} error(s), ${tail}` : `\nAll good (${tail}).`);
process.exit(errors ? 1 : 0);
}

/* ── --engine: Stockfish's view of one move-step position ── */
const U = R.sf.util;
const toUci = (fen, san) => { const m = new Chess(fen).move(clean(san), { sloppy: true }); return m && m.from + m.to + (m.promotion || ''); };
const sanOf = (fen, u) => U.line(fen, [u], 1).sans[0];
// Evals from White's point of view, as an author reads a diagram: +1.20, −0.35, #3, #-2.
const ev = (fen, l) => {
  const s = fen.split(' ')[1] === 'w' ? 1 : -1;
  if (l.mate !== null) return '#' + s * l.mate;
  const v = s * l.cp / 100; return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
};
const an = g => (g === 'inaccuracy' ? 'an ' : 'a ') + g;

async function engineStep(sf, { fen, q, w }, warn, note) {
  const listed = [...new Set([...q.ok, ...Object.keys(q.alt || {}), ...Object.keys(q.wrong || {})])];
  const best = await sf.search(fen, { depth: DEPTH });
  const all = await sf.search(fen, { depth: DEPTH, moves: listed.map(m => toUci(fen, m)), multipv: listed.length });
  const sc = m => all.lines.find(l => l.uci === toUci(fen, m));
  // The reference is the best score seen, so a listed move that searches a little higher than "best" isn't penalised.
  const top = [best.lines[0], ...all.lines].reduce((a, b) => (b.cp > a.cp ? b : a));
  const drop = l => U.winPct(top.cp) - U.winPct(l.cp), topTxt = `${sanOf(fen, top.uci)} ${ev(fen, top)}`;
  const graded = (m, what) => { const l = sc(m), g = l && U.grade(drop(l)); if (g) warn(`${w}: ${what} ${m} (${ev(fen, l)}) is ${an(g)} for Stockfish, which prefers ${topTxt}`); };
  q.ok.forEach((m, i) => graded(m, i ? 'accepted answer' : 'main move'));
  Object.keys(q.alt || {}).forEach(m => graded(m, 'alternative'));
  const main = sc(q.ok[0]);
  for (const [m, wr] of Object.entries(q.wrong || {})) {
    const l = sc(m);
    if (l && main) {
      const d = U.winPct(main.cp) - U.winPct(l.cp), both = `${m} (${ev(fen, l)}) vs main move ${q.ok[0]} (${ev(fen, main)})`;
      if (d <= -10) warn(`${w}: wrong-move ${both}: Stockfish rates the wrong move higher`);
      else if (d < 10) note(`${w}: wrong-move ${both}: Stockfish rates them about the same, so the explanation has to carry it`);
    }
    if (wr.line) {
      const g = new Chess(fen); g.move(clean(wr.line[0]), { sloppy: true });
      for (const lm of wr.line.slice(1)) { await checkPly(sf, g.fen(), lm, `${w}: refutation of ${m}:`, warn); g.move(clean(lm), { sloppy: true }); }
    }
  }
  if (q.reply) { const g = new Chess(fen); g.move(clean(q.ok[0]), { sloppy: true }); await checkPly(sf, g.fen(), q.reply, `${w}: reply`, warn); }
}

// One authored move (a refutation ply or a reply): flag it if Stockfish rates it a mistake or worse,
// unless the author marked it as one (?, ??, ?!), as the book does with a game's blunders.
const marked = san => /(\?\?|\?!|[^!]\?)$/.test(san);
async function checkPly(sf, fen, san, label, warn) {
  if (marked(san)) return;
  const u = toUci(fen, san), best = (await sf.search(fen, { depth: DEPTH })).lines[0];
  if (best.uci === u) return;
  const mine = (await sf.search(fen, { depth: DEPTH, moves: [u] })).lines[0];
  const top = mine.cp > best.cp ? mine : best, g = U.grade(U.winPct(top.cp) - U.winPct(mine.cp));
  if (g === 'mistake' || g === 'blunder')
    warn(`${label} ${san} (${ev(fen, mine)}) is ${an(g)} for Stockfish, which prefers ${sanOf(fen, top.uci)} ${ev(fen, top)}. If that's meant, write it ${clean(san)}?? and this check skips it`);
}

main();
