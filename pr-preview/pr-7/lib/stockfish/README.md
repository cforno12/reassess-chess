# Stockfish 19 (lite, single-threaded WASM)

Vendored, unmodified, from the npm package `stockfish` 19.0.2 (`bin/stockfish-19-lite-single.js` and `.wasm`),
the browser build of Stockfish by the stockfish.js project.

- stockfish.js: https://github.com/nmrugg/stockfish.js
- Stockfish: https://github.com/official-stockfish/Stockfish
- Licence: GNU GPL v3, in `COPYING.txt`. The source for this build is at the two links above.

The `.js` file loads the `.wasm` file with the same name from the same folder, so keep the pair together
(and serve `.wasm` as `application/wasm`; Python's `http.server` does).
The lite build uses a much smaller network than full Stockfish (1.8 MB instead of about 100 MB), is still far
stronger than any human, and needs no cross-origin isolation headers because it is single-threaded.

To update: `npm pack stockfish@<version>`, copy the two `stockfish-<n>-lite-single` files here and change `SRC`
in `lib/analysis.js`.
