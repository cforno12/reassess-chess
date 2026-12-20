/* Progress store: one per chapter, kept in this browser's localStorage.
   done[key]  — step completed (read, solved or revealed)
   first[key] — 1 if the step was solved first try without hints, else 0
   test[key]  — chapter-test result for that step
   Keys are "moduleId:stepIndex". Fails soft when storage is unavailable. */
(function () {
  const R = window.Reassess;

  class Store {
    constructor(chapterId, version = 1) {
      this.key = `reassess-${chapterId}-v${version}`;
      this.data = { done: {}, first: {}, test: {} };
      try { const s = JSON.parse(localStorage.getItem(this.key)); if (s && s.done) Object.assign(this.data, s); } catch (e) {}
    }
    save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) {} }
    isDone(k) { return !!this.data.done[k]; }
    markDone(k) { if (!this.data.done[k]) { this.data.done[k] = 1; this.save(); } }
    // Records only the first attempt at a step; later attempts don't overwrite it.
    first(k, ok, isTest) {
      if (k in this.data.first) return;
      this.data.first[k] = ok ? 1 : 0;
      if (isTest) this.data.test[k] = ok ? 1 : 0;
      this.save();
    }
    hasTest(k) { return k in this.data.test; }
    testOk(k) { return !!this.data.test[k]; }
    clear(keys) { for (const k of keys) { delete this.data.done[k]; delete this.data.first[k]; delete this.data.test[k]; } this.save(); }
    reset() { this.data = { done: {}, first: {}, test: {} }; this.save(); }
  }

  R.Store = Store;
})();
