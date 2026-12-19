/* Lesson first or problem first (2.8, reworked in 4.4). Every mission opens on its problem, with the lesson in one
   collapsed "Need the idea first? Read the lesson" panel just above it. A player who wants the lesson first ticks
   "Show the lesson first next time" inside that panel, and from then on the panel is open when a mission opens.
   After a miss with the panel closed, app.js opens the lesson beside the problem (engage.css) and says so once (MISS).
   Nothing here touches the page; app.js draws the markup and passes the save store in (qa/try-first.test.js).

   The choice is kept in the collection part of the save, which every realm shares and which travels with a backup:
     meta.tryFirst = 'try' | 'learn'
   A save without it means 'try' (problem first). A save that chose 'learn' under 2.8 keeps the lesson open. */
(function (root) {
  'use strict';
  const MODES = ['try', 'learn'], DEFAULT = 'try';
  const ok = s => !!s && typeof s.meta === 'function' && typeof s.putMeta === 'function';
  function get(store) { try { const m = ok(store) && store.meta(); return m && MODES.includes(m.tryFirst) ? m.tryFirst : DEFAULT; } catch (e) { return DEFAULT; } }
  /* Writes the choice; returns whether it was stored. An unknown mode changes nothing. */
  function set(store, mode) { if (!MODES.includes(mode) || !ok(store)) return false; try { const m = store.meta(); if (m.tryFirst === mode) return true; m.tryFirst = mode; return store.putMeta(m) === true; } catch (e) { return false; } }
  /* The extra sentence in the feedback after a miss with the lesson closed. */
  const MISS = 'The lesson is open for review.';
  const api = { MODES, DEFAULT, get, set, MISS };
  root.VGTryFirst = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
