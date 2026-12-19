/* Board overlays: analysis layers a step's view can switch on with { overlay: 'name' }.
   Each returns { tint: {square: 'w'|'b'}, summary: html }. Add new ones (holes, weak pawns,
   attacked squares…) with Reassess.defineOverlay as later chapters need them. */
(function () {
  const R = window.Reassess, F = R.util.FILES;

  // Territory: on each file, the squares behind each side's own pawn front.
  R.defineOverlay('territory', game => {
    const tint = {};
    for (let f = 0; f < 8; f++) {
      let wf = 0, bf = 9;
      for (let r = 1; r <= 8; r++) {
        const p = game.get(F[f] + r);
        if (p && p.type === 'p') { if (p.color === 'w') wf = Math.max(wf, r); else bf = Math.min(bf, r); }
      }
      const wTop = wf || (bf < 9 ? bf - 1 : 4), bBot = bf < 9 ? bf : (wf ? wf + 1 : 5);
      for (let r = 1; r <= 8; r++) { if (r <= wTop) tint[F[f] + r] = 'w'; else if (r >= bBot) tint[F[f] + r] = 'b'; }
    }
    let w = 0, b = 0; for (const k in tint) tint[k] === 'w' ? w++ : b++;
    return { tint, summary: `<span class="tw">White ${w}</span><span class="tb">Black ${b}</span> squares of territory` };
  });
})();
