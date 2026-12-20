#!/usr/bin/env node
/* Browser check of the moves and squares in the text (lib/movetext.js): hovering a move draws it on the board (an
   arrow, both squares tinted) in the position it's played in, with the "Preview" cue when that isn't the real
   position, and the real position comes back when the pointer leaves. Hovering a square lights it up on the board
   as it is; hovering a route ("Ra1–b1–b7") draws its path as arrows. Covers lesson text in every step of a part, a held
   refutation, the "Try moves" sandbox, a line step's move list and comments, and taps on a touch screen.
   Needs Playwright and a static server, as for walkthrough.js:
     python3 -m http.server 8765
     node tools/hover-check.js http://localhost:8765/ [screenshots-dir]                                   */
const { chromium } = require('playwright');
const { R, chapters } = require('./load');
const [URL = 'http://localhost:8765/', SHOTS] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (ok, what, extra = '') => { console.log(`${ok ? '✓' : '✗'} ${what}${extra ? '  — ' + extra : ''}`); if (!ok) fails++; };

// Piece codes by square, as the board writes them in data-pc ('' for empty squares).
const pieces = fen => { const g = new Chess(fen), out = {}; for (const f of 'abcdefgh') for (let r = 1; r <= 8; r++) { const p = g.get(f + r); out[f + r] = p ? p.color + p.type.toUpperCase() : ''; } return out; };
const same = (a, b) => Object.keys(a).every(k => a[k] === b[k]);

(async () => {
  if (SHOTS) require('fs').mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const shot = name => SHOTS ? pg.screenshot({ path: `${SHOTS}/${name}.png` }) : null;
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const board = () => pg.evaluate(() => {
    const sq = {}, last = [];
    for (const d of document.querySelectorAll('#board [data-sq]')) { sq[d.dataset.sq] = d.dataset.pc || ''; if (d.classList.contains('last')) last.push(d.dataset.sq); }
    const rb = document.querySelector('#board');
    const spot = [...document.querySelectorAll('#board .spot')].map(d => d.dataset.sq);
    return { sq, last: last.sort(), spot, arrows: rb.querySelectorAll('.rb-ar line').length, peek: rb.classList.contains('peek'), turn: document.querySelector('#turn').textContent };
  });
  const away = () => pg.mouse.move(5, 890);
  const open = async (part, mid, i) => { await pg.goto(`${URL}#${part}-${mid}`); await pg.waitForSelector('#panel .dots'); if (i) await pg.click(`.dot[data-i="${i}"]`); await sleep(120); };
  // Hover one move element; check the board shows its move in its position, then that leaving restores the board.
  const hoverOne = async (sel, label, { quiet } = {}) => {
    const el = pg.locator(sel).first();
    const fen = await el.getAttribute('data-fen'), u = await el.getAttribute('data-uci');
    await away(); await sleep(30);
    const before = await board();
    await el.hover(); await sleep(60);
    const b = await board(), want = pieces(fen), differs = !same(want, before.sq);
    const ok = same(want, b.sq) && b.arrows === 1 && b.last.join() === [u.slice(0, 2), u.slice(2, 4)].sort().join() && b.peek === differs
      && (await el.getAttribute('class')).includes('pk');
    if (!quiet || !ok) check(ok, `${label}: hovering ${(await el.textContent()).trim()} shows ${u.slice(0, 2)}→${u.slice(2, 4)}${differs ? ' in its own position (Preview)' : ' on the real position'}`,
      ok ? '' : JSON.stringify({ arrows: b.arrows, last: b.last, peek: b.peek, pieces: same(want, b.sq) }));
    await away(); await sleep(40);
    const after = await board();
    const back = same(after.sq, before.sq) && !after.peek && after.arrows === before.arrows && after.last.join() === before.last.join();
    if (!quiet || !back) check(back, `${label}: leaving it puts the real position back`);
    return ok && back;
  };
  // Hover one square element: it lights up, nothing else on the board changes, and leaving puts it out.
  // A square inside a route ("a1" of "a1–h8") also draws the route's arrows instead of the lesson's.
  const hoverSquare = async (sel, label, { quiet } = {}) => {
    const el = pg.locator(sel).first(), spot = await el.getAttribute('data-spot');
    const route = await el.evaluate(e => { const r = e.closest('[data-route]'); return r ? r.dataset.route.split(' ').length - 1 : null; });
    await away(); await sleep(30);
    const before = await board();
    await el.hover(); await sleep(60);
    const b = await board();
    const ok = b.spot.join() === spot && same(b.sq, before.sq) && !b.peek && b.arrows === (route === null ? before.arrows : route)
      && b.last.join() === before.last.join() && b.turn === before.turn;
    if (!quiet || !ok) check(ok, `${label}: hovering “${spot}” lights up ${spot} and changes nothing else`, ok ? '' : JSON.stringify({ spot: b.spot, peek: b.peek, arrows: [before.arrows, b.arrows] }));
    await away(); await sleep(40);
    const back = !(await board()).spot.length;
    if (!quiet || !back) check(back, `${label}: leaving “${spot}” puts it out`);
    return ok && back;
  };

  await pg.goto(URL); await pg.evaluate(() => localStorage.clear());

  /* 1. every step's own text (body, question, options), both parts: the first move and the first square of each */
  const OWN = s => `#panel .body ${s}, #panel .q ${s}, #panel .opts ${s}`;
  for (const { ch } of chapters([])) {
    let tried = 0, good = 0, sqTried = 0, sqGood = 0;
    for (const md of ch.modules) for (let i = 0; i < md.steps.length; i++) {
      await open(ch.id, md.id, i);
      if (await pg.locator(OWN('.mvref')).count()) { tried++; if (await hoverOne(OWN('.mvref'), `${md.id}#${i + 1}`, { quiet: true })) good++; }
      if (await pg.locator(OWN('.sqref')).count()) { sqTried++; if (await hoverSquare(OWN('.sqref'), `${md.id}#${i + 1}`, { quiet: true })) sqGood++; }
    }
    check(tried > 0 && good === tried, `${ch.id}: the first move in the text of ${tried} steps previews correctly`, `${good}/${tried}`);
    check(sqTried > 0 && sqGood === sqTried, `${ch.id}: the first square in the text of ${sqTried} steps lights up correctly`, `${sqGood}/${sqTried}`);
  }

  // Hover a route (a square of it, or the piece letter at `pos`): its arrows replace the lesson's, the position stays.
  const hoverRoute = async (sel, label, { square, pos } = {}) => {
    const rt = pg.locator(sel).first(), path = (await rt.getAttribute('data-route')).split(' ');
    await away(); await sleep(30);
    const before = await board();
    if (square) await rt.locator(`.sqref[data-spot="${square}"]`).hover(); else await rt.hover({ position: pos });
    await sleep(60);
    const b = await board();
    const ok = b.arrows === path.length - 1 && b.spot.join() === (square || '') && same(b.sq, before.sq) && !b.peek
      && (await rt.getAttribute('class')).includes('pk');
    check(ok, `${label}: hovering ${square ? '“' + square + '” in' : 'the piece letter of'} “${(await rt.textContent()).trim()}” draws ${path.join('→')}${square ? ' and lights up ' + square : ''}`,
      ok ? '' : JSON.stringify({ arrows: b.arrows, spot: b.spot, peek: b.peek }));
    await away(); await sleep(40);
    const after = await board();
    check(after.arrows === before.arrows && !after.spot.length && !(await rt.getAttribute('class')).includes('pk'), `${label}: leaving it puts the lesson’s arrows back`);
  };

  /* 1a. routes: "Ra1–b1–b7" (view text; starts where the rook stands), "Rab1–b7" (the a1-rook, found by its file) */
  await open('part1', 'minor-piece', 1);
  check(await pg.locator('#vtext .rtref').first().getAttribute('data-route') === 'a1 b1 b7', '“Ra1–b1–b7” is a route a1→b1→b7');
  await hoverRoute('#vtext .rtref', 'Part One, minor pieces', { square: 'b1' });
  await hoverRoute('#vtext .rtref', 'Part One, minor pieces', { pos: { x: 3, y: 10 } });
  await pg.locator('#vtext .rtref .sqref[data-spot="b1"]').hover(); await sleep(60);
  await shot('route');
  await away();
  await open('part1', 'minor-piece', 4);
  check(await pg.locator('#panel .body .rtref').first().getAttribute('data-route') === 'a1 b1 b7', '“Rab1–b7” starts from the a1-rook: a1→b1→b7');
  await hoverRoute('#panel .body .rtref', 'Part One, minor pieces 5', { square: 'b7' });

  /* 1b. the squares of one sentence: "If Black’s c-pawn stood on c6 he’d have no problems at all. It’s still on c7." */
  await open('part1', 'material', 0);
  await hoverSquare('#panel .body .sqref[data-spot="c6"]', 'Part One, material');
  await hoverSquare('#panel .body .sqref[data-spot="c7"]', 'Part One, material');
  await pg.locator('#panel .body .sqref[data-spot="c7"]').hover(); await sleep(60);
  await shot('square');
  await away();

  /* 2. a numbered move deep in a line: Anand–Ivanchuk (Part Two), the board first, then a held refutation */
  await open('part2', 'knight-tricks', 2);
  const fresh = await board();
  check((await pg.textContent('#turn')).includes('White'), 'opened Anand–Ivanchuk');
  // play the game's 29.Ndf3?? and let the refutation run; its explanation mentions 29…Nh5!
  const g = new Chess(R.chapters.part2.modules[0].steps[2].fen), mv = g.move('Ndf3');
  await pg.click(`[data-sq="${mv.from}"]`); await pg.click(`[data-sq="${mv.to}"]`);
  await pg.waitForSelector('#again', { timeout: 5000 });
  const held = await board();
  check(!same(held.sq, fresh.sq), 'the refutation is held on the board');
  const nh5 = '#fb .mvref:text-is("29…Nh5!")';
  check(await pg.locator(nh5).count() === 1, 'the refutation’s explanation links 29…Nh5!');
  await hoverOne(nh5, 'held refutation');
  await shot('held-refutation');
  // tapping the board during a preview only ends it (no piece gets selected)
  await pg.locator(nh5).hover(); await sleep(40);
  const box = await pg.locator('#board').boundingBox();
  await pg.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.95);
  await sleep(40);
  const t = await board();
  check(!t.peek && same(t.sq, held.sq) && !(await pg.locator('#board .sel').count()), 'a click on the board during a preview ends it and does nothing else');
  await pg.click('#again'); await sleep(60);
  check(same((await board()).sq, fresh.sq), '“Reset position” still restores the step');
  // the right move, 29.h7+: after the reply its note "(29…Kh8 30.Rf1 is easy.)" is read after 29.h7+
  const m7 = new Chess(R.chapters.part2.modules[0].steps[2].fen).move('h7+');
  await pg.click(`[data-sq="${m7.from}"]`); await pg.click(`[data-sq="${m7.to}"]`);
  await pg.waitForFunction(() => /replies/.test(document.querySelector('#fb').textContent), null, { timeout: 5000 });
  const kh8 = '#fb .mvref:text-is("29…Kh8")';
  check(await pg.locator(kh8).count() === 1 && await pg.locator('#fb .mvref:text-is("30.Rf1")').count() === 1, 'the move’s note links 29…Kh8 and 30.Rf1');
  await hoverOne(kh8, 'note after the move');
  await hoverOne('#fb .mvref:text-is("30.Rf1")', 'note after the move');

  /* 3. hint text and the Stockfish-free feedback: hover the hint’s move, if it has one */
  await pg.click('#hint'); await pg.click('#hint'); await sleep(40);
  if (await pg.locator('#fb .mvref').count()) await hoverOne('#fb .mvref', 'hint');

  /* 4. a line step: the move list and a move named in a comment */
  await open('part2', 'knight-posts', 9);
  check(await pg.locator('#mlist [data-uci]').count() > 5, 'line step: the move list buttons carry their moves');
  await pg.click('#ln'); await sleep(40);
  await hoverOne('#mlist [data-uci] >> nth=4', 'move list, 5th move');
  await pg.click('#le'); await sleep(40);
  for (let k = 0; k < 20 && !(await pg.locator('#cmt .mvref').count()); k++) { await pg.click('#lp'); await sleep(30); }
  if (await pg.locator('#cmt .mvref').count()) await hoverOne('#cmt .mvref', 'line comment');
  else check(false, 'line comment: found a comment with a move');
  await pg.locator('#cmt .mvref').first().hover(); await sleep(40);
  await pg.keyboard.press('ArrowLeft'); await sleep(60);
  check(!(await board()).peek && !(await pg.locator('.mvref.pk').count()), 'stepping with the arrow keys ends a preview whose text was replaced');
  await shot('line');

  /* 5. the sandbox: the moves played there are hoverable, and leaving restores the sandbox position */
  await open('part1', 'material', 0);
  await pg.click('#free'); await sleep(60);
  const s0 = R.chapters.part1.modules.find(m => m.id === 'material').steps[0], g2 = new Chess(s0.fen || R.util.START);
  for (const x of s0.pre || []) g2.move(R.util.clean(x), { sloppy: true });
  const m1 = g2.moves({ verbose: true })[0];
  await pg.click(`[data-sq="${m1.from}"]`); await pg.click(`[data-sq="${m1.to}"]`); await sleep(80);
  check(await pg.locator('#fb .mv .mvref').count() === 1, 'sandbox: “Exploring:” links the move played');
  // let Stockfish finish (its arrow and text would otherwise change under the check), then hover its move too
  const sfDone = await pg.waitForSelector('#sfx .ev', { timeout: 15000 }).then(() => true, () => false);
  await sleep(1500);
  await hoverOne('#fb .mv .mvref', 'sandbox');
  if (sfDone) await hoverOne('#sfx .mvref >> nth=-1', 'sandbox, Stockfish’s best move');
  else console.log('  (Stockfish not available here: its moves weren’t checked)');
  await pg.click('#free'); await sleep(60);

  /* 6. touch: tap a move to preview it, tap it again (or anywhere else) to end it */
  const tc = await browser.newContext({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const tp = await tc.newPage(); tp.on('pageerror', e => errs.push(e.message));
  await tp.goto(`${URL}#part2-knight-tricks`); await tp.waitForSelector('#panel .dots'); await tp.click('.dot[data-i="2"]'); await sleep(100);
  await tp.tap(`[data-sq="${mv.from}"]`); await tp.tap(`[data-sq="${mv.to}"]`);
  await tp.waitForSelector('#again', { timeout: 5000 });
  const tpeek = () => tp.evaluate(() => document.querySelector('#board').classList.contains('peek'));
  await tp.tap(nh5); await sleep(40);
  check(await tpeek(), 'touch: a tap on 29…Nh5! previews it');
  await tp.tap(nh5); await sleep(40);
  check(!(await tpeek()), 'touch: a second tap ends it');
  await tp.tap(nh5); await sleep(40);
  await tp.tap('#panel h1'); await sleep(40);
  check(!(await tpeek()), 'touch: a tap elsewhere ends it');
  const spots = () => tp.evaluate(() => [...document.querySelectorAll('#board .spot')].map(d => d.dataset.sq).join());
  await tp.goto(`${URL}#part1-material`); await tp.waitForSelector('#panel .dots'); await sleep(100);
  await tp.tap('#panel .body .sqref[data-spot="c6"]'); await sleep(40);
  check(await spots() === 'c6', 'touch: a tap on “c6” lights up c6');
  await tp.tap('#panel h1'); await sleep(40);
  check(await spots() === '', 'touch: a tap elsewhere puts it out');
  await tc.close();

  check(!errs.length, 'no page errors', errs.join(' | '));
  await browser.close();
  console.log(fails ? `\n${fails} check(s) failed` : '\nAll hover checks passed.');
  process.exit(fails ? 1 : 0);
})();
