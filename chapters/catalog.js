/* Catalog of the book's parts. A part becomes playable when it has a `src` content file.
   To add one: write chapters/partN.js (copy part1.js's shape), add `src` here,
   then run `node tools/validate.js chapters/partN.js`. */
Reassess.setCatalog([
  { id: 'part1', label: 'Part One',   title: 'The Concept of Imbalances', src: 'chapters/part1.js' },
  { id: 'part2', label: 'Part Two',   title: 'Minor Pieces', src: 'chapters/part2.js' },
  { id: 'part3', label: 'Part Three', title: 'Rooks' },
  { id: 'part4', label: 'Part Four',  title: 'Psychological Meanderings' },
  { id: 'part5', label: 'Part Five',  title: 'Target Consciousness' },
  { id: 'part6', label: 'Part Six',   title: 'Statics vs. Dynamics' },
  { id: 'part7', label: 'Part Seven', title: 'Space' },
  { id: 'part8', label: 'Part Eight', title: 'Passed Pawns' },
  { id: 'part9', label: 'Part Nine',  title: 'Other Imbalances' }
]);
