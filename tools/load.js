/* Loads the framework and chapter files under Node (no browser) for the tools. */
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = globalThis;
global.Chess = require(path.join(ROOT, 'lib/chess.js')).Chess;
for (const f of ['lib/core.js', 'lib/movetext.js', 'lib/analysis.js', 'lib/overlays.js', 'lib/steps/read.js', 'lib/steps/choice.js', 'lib/steps/square.js',
  'lib/steps/move.js', 'lib/steps/line.js', 'lib/steps/sort.js', 'lib/steps/results.js', 'chapters/catalog.js']) require(path.join(ROOT, f));
const R = globalThis.Reassess;
// Every chapter named on the command line, or every catalog entry that has a content file.
function chapters(files) {
  const list = files.length ? files : R.available().map(c => c.src);
  return list.map(f => { const before = new Set(Object.keys(R.chapters)); require(path.resolve(ROOT, f));
    const id = Object.keys(R.chapters).find(k => !before.has(k)) || Object.keys(R.chapters).pop(); return { file: f, ch: R.chapters[id] }; });
}
module.exports = { R, ROOT, chapters };
