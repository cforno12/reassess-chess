#!/usr/bin/env node
/* Browser walkthrough: opens the app, answers every step of a part through the real UI
   (taps, drags-as-taps, ticks, sorts, line stepping) and reports any step that didn't
   register as solved, any board with the wrong square colors, plus any page errors. Needs Playwright.
     python3 -m http.server 8765        (from the project root, in another terminal)
     node tools/walkthrough.js http://localhost:8765/ part1 [screenshots-dir]            */
const { chromium } = require('playwright');
const { R, chapters } = require('./load');
const { clean } = R.util;
const [url = 'http://localhost:8765/', partId = 'part1', shots] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const meta = R.catalog.find(c => c.id === partId);
  const ch = chapters([meta.src])[0].ch;
  const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`${url}#${ch.id}-${ch.modules[0].id}`);
  await pg.waitForSelector('#panel .meta');
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await pg.reload(); await pg.waitForSelector('#panel .meta');
  const problems = [];
  for (const md of ch.modules) for (let s = 0; s < md.steps.length; s++) {
    const st = md.steps[s], at = `${md.id}#${s + 1}`;
    const h1 = await pg.textContent('#panel h1');
    if (h1.trim() !== md.title) problems.push(`${at}: expected “${md.title}”, page shows “${h1}”`);
    // Square colors: a1 is dark and h1 light, whichever way the board faces.
    const a1 = await pg.getAttribute('[data-sq="a1"]', 'class'), sqH1 = await pg.getAttribute('[data-sq="h1"]', 'class');
    if (!/\bdk\b/.test(a1) || !/\blt\b/.test(sqH1)) problems.push(`${at}: square colors are wrong (a1 “${a1}”, h1 “${sqH1}”)`);
    if (st.t === 'choice') {
      if (st.multi) { for (let i = 0; i < st.opts.length; i++) if (st.opts[i].ok) await pg.click(`[data-o="${i}"]`); await pg.click('#check'); }
      else await pg.click(`[data-o="${st.opts.findIndex(o => o.ok)}"]`);
    } else if (st.t === 'square') await pg.click(`[data-sq="${st.ok[0]}"]`);
    else if (st.t === 'sort') { for (let i = 0; i < st.items.length; i++) await pg.click(`[data-r="${i}"] [data-b="${st.items[i][1]}"]`); await pg.click('#check'); }
    else if (st.t === 'move') {
      const g = new Chess(st.fen); for (const x of st.pre || []) g.move(clean(x), { sloppy: true });
      for (const q of st.seq) {
        const mv = g.move(clean(q.ok[0]), { sloppy: true });
        await pg.click(`[data-sq="${mv.from}"]`); await pg.click(`[data-sq="${mv.to}"]`);
        if (q.reply) { g.move(clean(q.reply), { sloppy: true }); await sleep(950); } else await sleep(150);
      }
    } else if (st.t === 'line') {
      for (let L = 0; L < st.lines.length; L++) { if (st.lines.length > 1) await pg.click(`.tabs [data-l="${L}"]`); for (const _ of st.lines[L].moves) await pg.click('#ln'); }
    }
    await sleep(120);
    if (['choice', 'square', 'sort', 'move'].includes(st.t)) {
      const cls = await pg.getAttribute('#fb', 'class');
      if (!/\bok\b/.test(cls)) problems.push(`${at} (${st.t}): not solved: ${(await pg.textContent('#fb')).slice(0, 100)}`);
    }
    if (shots) await pg.screenshot({ path: `${shots}/${md.id}-${s + 1}.png` });
    // A test can sit in the middle of a part (Part Two has one per chapter): go on past its results too.
    if (await pg.isEnabled('#next')) await pg.click('#next');
    await sleep(60);
  }
  console.log(`progress: ${await pg.textContent('#ptext')}`);
  console.log(problems.length ? problems.join('\n') : 'every step solved through the UI');
  console.log(errs.length ? 'page errors:\n' + errs.join('\n') : 'no page errors');
  await browser.close();
  process.exit(problems.length || errs.length ? 1 : 0);
})();
