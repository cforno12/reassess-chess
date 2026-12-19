#!/usr/bin/env node
/* Browser check of the Stockfish feedback (lib/analysis.js): an unlisted blunder and a near-equal move in a
   lesson, the "Try moves" sandbox (answer hidden in an unsolved step, verdict and red arrow after a blunder,
   undo), the sandbox opened mid-animation, and the verdict added under a revealed test answer.
   Uses Part One positions. Needs Playwright and a static server, as for walkthrough.js:
     python3 -m http.server 8765
     node tools/engine-check.js http://localhost:8765/ [screenshots-dir]                                   */
const { chromium } = require('playwright');
const { R, chapters } = require('./load');
const [URL = 'http://localhost:8765/', SHOTS] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ch = chapters(['chapters/part1.js'])[0].ch;
const step = (mid, i) => ch.modules.find(m => m.id === mid).steps[i];
const fenOf = st => { const g = new Chess(st.fen || R.util.START); (st.pre || []).forEach(x => g.move(x, { sloppy: true })); return g.fen(); };
const sq = (fen, san) => { const m = new Chess(fen).move(san, { sloppy: true }); return [m.from, m.to]; };
let fails = 0; const check = (ok, what, extra = '') => { console.log(`${ok ? '✓' : '✗'} ${what}${extra ? '  — ' + extra : ''}`); if (!ok) fails++; };

(async () => {
  if (SHOTS) require('fs').mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const shot = name => SHOTS ? pg.screenshot({ path: `${SHOTS}/${name}.png` }) : null;
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const play = async (fen, san) => { const [a, b] = sq(fen, san); await pg.click(`[data-sq="${a}"]`); await pg.click(`[data-sq="${b}"]`); };
  const open = async (mid, i) => { await pg.goto(`${URL}#part1-${mid}`); await pg.waitForSelector('#panel .dots'); await pg.click(`.dot[data-i="${i}"]`); await sleep(150); };
  const fb = () => pg.textContent('#fb');
  const waitFb = async (re, ms = 8000) => { try { await pg.waitForFunction(r => new RegExp(r).test(document.querySelector('#fb').textContent), re.source, { timeout: ms }); return true; } catch (e) { return false; } };
  const pieceAt = s => pg.getAttribute(`[data-sq="${s}"]`, 'data-pc');

  await pg.goto(URL); await pg.evaluate(() => localStorage.clear());

  /* 1. lesson: unlisted blunder, near-equal move, engine-preferred move */
  const A = step('talk-to-the-board', 2), fa = fenOf(A);
  await open('talk-to-the-board', 2);
  check((await pg.textContent('#panel h2')).includes('ask the board'), 'opened “Step 3: ask the board”');
  const t0 = Date.now();
  await play(fa, 'Qxd5');
  check(await waitFb(/Stockfish is checking/, 1000), 'shows “checking” while the engine thinks');
  const got = await waitFb(/Stockfish: (blunder|mistake|inaccuracy)/);
  check(got, 'Qxd5 graded as a mistake', (await fb()).replace(/\s+/g, ' ').slice(0, 260));
  console.log(`   verdict after ${Date.now() - t0} ms`);
  const words = await pg.$eval('#fb', e => { const c = e.cloneNode(true); c.querySelectorAll('.mv').forEach(x => x.remove()); return c.textContent; });
  check(!/\bc4\b/.test(words), 'lesson verdict does not name the answer (c4)');
  check(/Qxd5 Nxd5,/.test(await fb()), 'line stops once the queen is lost');
  await sleep(900); await shot('1-blunder');
  await pg.waitForSelector('#again', { timeout: 12000 }).catch(() => {});
  await sleep(4000);   // well past the old automatic reset
  check(/Stockfish: (blunder|mistake|inaccuracy)/.test(await fb()), 'explanation stays up after the line is played out');
  check(await pieceAt(sq(fa, 'Qxd5')[0]) !== 'wQ' && !!(await pg.$('#again')), 'board waits on the refutation until “Reset position”');
  await pg.click('#again'); await sleep(150);
  check((await fb()).includes('Try again') && /Stockfish: (blunder|mistake|inaccuracy)/.test(await fb()), 'reset keeps the explanation and adds “Try again”');
  check(await pieceAt(sq(fa, 'Qxd5')[0]) === 'wQ', 'queen is back on its square after reset');

  for (const [san, re, label] of [['h3', /no tactical problem|at least as highly|keeps a winning/, 'h3 rated about equal'], ['Re1', /at least as highly|no tactical problem/, 'Re1 rated as good as the book move']]) {
    await play(fa, san);
    check(await waitFb(re), label, (await fb()).replace(/\s+/g, ' ').slice(0, 220));
    await sleep(1400);
    check(await pieceAt(sq(fa, san)[1]) !== (san === 'h3' ? 'wP' : 'wR'), `${san} taken back afterwards`);
  }
  await shot('2-equal');

  /* 2. sandbox on an unsolved step: answer hidden at the root, verdict after a blunder, cache on undo */
  await pg.click('#free');
  check(await waitFb(/Best move hidden/), 'sandbox hides the best move in the unsolved position');
  check(await pg.isVisible('#evb'), 'eval bar visible in sandbox');
  check((await pg.innerHTML('.rb-ar')) === '', 'no arrow at the root of an unsolved step');
  await play(fa, 'Qxd5');
  check(await waitFb(/Qxd5 is a (blunder|mistake|inaccuracy)/), 'sandbox grades Qxd5', (await fb()).replace(/\s+/g, ' ').slice(0, 300));
  check(!(await fb()).includes('Better was'), 'no “better was” hint from the unsolved root');
  check((await pg.innerHTML('.rb-ar')).includes('var(--ar)'), 'refutation arrow drawn in red');
  const w = await pg.$eval('#evb i', e => e.style.width);
  console.log(`   eval bar white share after Qxd5: ${w}`);
  await sleep(500); await shot('3-sandbox');
  const reply = new Chess(fa); reply.move('Qxd5');
  const replyBest = await pg.textContent('#sfx');
  const bestSan = (replyBest.match(/Best for Black: \d+…(\S+)/) || [])[1];
  if (bestSan) { await play(reply.fen(), bestSan); check(await waitFb(/top choice/), `${bestSan} recognised as the top choice`); }
  await pg.click('#undo'); await sleep(200);
  check(/Qxd5 is a/.test(await fb()), 'undo shows the cached verdict straight away');
  await pg.click('#undo'); await sleep(200);
  check(/Best move hidden/.test(await fb()), 'back at the root: still hidden');
  await pg.click('#free'); await sleep(150);
  check(!(await pg.isVisible('#evb')), 'eval bar hidden after leaving the sandbox');

  /* 3. sandbox on a read step: best move shown */
  await open('talk-to-the-board', 4);
  await pg.click('#free');
  check(await waitFb(/Best for (White|Black)/), 'read step: sandbox shows the best move', (await pg.textContent('#sfx')).slice(0, 120));
  check((await pg.innerHTML('.rb-ar')).includes('var(--ab)'), 'best move drawn as a blue arrow');
  await pg.click('#free');

  /* 4. sandbox opened mid-animation restores the step position first */
  const B = step('initiative', 1), fbB = fenOf(B);
  await open('initiative', 1);
  await play(fbB, 'Bd5');
  await waitFb(/Stockfish: (blunder|mistake)/);
  await sleep(800);
  await pg.click('#free'); await sleep(300);
  const restored = await pg.evaluate(() => [...document.querySelectorAll('.rb-sq > div')].map(d => d.dataset.pc || '.').join(''));
  await pg.click('#free'); await sleep(300);
  const lesson = await pg.evaluate(() => [...document.querySelectorAll('.rb-sq > div')].map(d => d.dataset.pc || '.').join(''));
  await play(fbB, 'Qf7');
  check(await waitFb(/Qf7!/), 'after cancelling, the step still accepts the book move');
  check(restored === lesson, 'sandbox started from the lesson position, not mid-refutation');

  /* 5. test question: reveal first, engine verdict appended */
  const T = step('chapter-test', 5), ft = fenOf(T);
  await open('chapter-test', 5);
  const unl = new Chess(ft).moves().find(m => !['Rg4', 'Bf4'].includes(m.replace(/[+#]/, '')) && /^Q/.test(m));
  await play(ft, unl);
  check(await waitFb(/The answer was/, 3000), `test: answer revealed after ${unl}`);
  check(await waitFb(/Stockfish:/), 'test: engine verdict appended after the answer', (await fb()).replace(/\s+/g, ' ').slice(0, 260));
  await shot('4-test');

  check(!errs.length, 'no page errors', errs.join(' | '));
  await browser.close();
  console.log(fails ? `\n${fails} check(s) failed` : '\nall checks passed');
  process.exit(fails ? 1 : 0);
})();
