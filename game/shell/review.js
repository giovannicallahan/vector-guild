/* Home can read every realm's save, but only the realm page normalises a slice.
   Keep the schedule and notebook rules in step with app.js. Never write progress.
   Since 4.4 the list sits inside the home page's Practice card as one line ("2 topics to revisit") that opens it;
   mount() returns { refresh, count, destroy }. */
(function (root) {
  'use strict';
  const DAY = 86400000, REVIEW_DAYS = [1, 3, 7, 16, 35, 90], PAGE = 4;
  const stamp = n => Number.isSafeInteger(n) && n > 0 && n <= 8640000000000000 ? n : 0;

  function collect({ catalog, save, realms }, now = Date.now()) {
    const items = [];
    for (const realm of realms || []) for (const part of realm.parts || []) {
      const key = part.id;
      if (part.status !== 'ready' || typeof key !== 'string' || !/^[a-z0-9]{1,40}$/.test(key)) continue;
      const rows = catalog?.[key];
      if (!Array.isArray(rows)) continue;
      let slice;
      try { slice = save.realm(key); } catch (e) { continue; }
      if (!Array.isArray(slice?.solved) || !(slice.errors || slice.reviews)) continue;
      const lessons = rows.filter(row => Array.isArray(row) && typeof row[0] === 'string' &&
        /^q\d{2,4}$/.test(row[0]) && typeof row[1] === 'string' && Array.isArray(row[3]));
      // Rebuild the reachable solved set so an imported save cannot offer a locked mission.
      const wanted = new Set(slice.solved), done = new Set();
      let previous;
      do {
        previous = done.size;
        for (const [id, , , needs] of lessons) {
          if (wanted.has(id) && needs.every(p => done.has(p))) done.add(id);
        }
      } while (done.size !== previous);
      for (const [id, topic, , needs] of lessons) {
        if (!needs.every(p => done.has(p))) continue;
        const solved = done.has(id), error = slice.errors?.[id], review = solved && slice.reviews?.[id];
        const valid = Number.isInteger(review?.n) && review.n >= 0;
        const passes = valid ? review.n : 0;
        // A legacy bare review count has no date and cannot close a note or schedule a drill.
        const last = valid ? stamp(review.last) : 0;
        const due = last && last + REVIEW_DAYS[Math.min(Math.max(passes, 1), REVIEW_DAYS.length) - 1] * DAY;
        const open = Number.isInteger(error?.n) && error.n > 0 && !(passes > 0 && last > stamp(error.last));
        const ready = due && due <= now;
        if (!ready && !open) continue;
        items.push({
          name: part.ach?.short || part.name || realm.name || key, id, topic, solved,
          due: ready ? due : 0, misses: open ? Math.min(error.n, 999) : 0,
          href: 'realm.html?realm=' + key + (solved ? '&review=' : '&mission=') + id
        });
      }
    }
    // Oldest due first, then open notes with the most misses. One link per concept.
    return items.sort((a, b) => (a.due || Number.MAX_SAFE_INTEGER) - (b.due || Number.MAX_SAFE_INTEGER) || b.misses - a.misses);
  }

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function mount(host, opts) {
    const panel = element('details', 'vgrh'), summary = element('summary');
    const count = element('span', 'vgrh-count'), label = element('span');
    const list = element('ul'), more = element('button', 'vgrh-more');
    more.type = 'button';
    summary.append(count, label);
    panel.append(summary, list, more);
    host.classList.add('vgrh-host');
    host.appendChild(panel);
    let items = [], shown = 0, destroyed = false;
    function append(limit, focus) {
      let first;
      while (shown < Math.min(limit, items.length)) {
        const item = items[shown++], row = element('li'), link = element('a', 'vgrh-link');
        link.href = item.href;
        link.append(element('span', 'vgrh-name', item.name),
          element('strong', 'vgrh-topic', item.topic),
          element('span', item.due ? 'vgrh-due' : 'vgrh-open', item.due ? 'Due now' : 'Open note'),
          element('span', 'vgrh-action', item.solved ? 'Review' : 'Try again'));
        row.appendChild(link);
        list.appendChild(row);
        if (!first) first = link;
      }
      const left = items.length - shown;
      more.hidden = !left;
      more.textContent = left ? 'Show ' + Math.min(PAGE, left) + ' more' : '';
      if (focus && first) first.focus();
    }
    function refresh() {
      if (destroyed) return;
      items = collect(opts);
      host.hidden = !items.length;
      if (host.hidden) panel.open = false;
      count.textContent = String(items.length);
      label.textContent = items.length === 1 ? 'topic to revisit' : 'topics to revisit';
      const limit = panel.open ? Math.max(PAGE, shown) : PAGE;
      shown = 0;
      list.textContent = '';
      append(limit, false);
    }
    function enter(event) {
      if (typeof opts.onEnter !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a.vgrh-link');
      if (link) { event.preventDefault(); opts.onEnter(link.getAttribute('href')); }
    }
    const next = () => append(shown + PAGE, true);
    more.addEventListener('click', next);
    list.addEventListener('click', enter);
    refresh();
    return {
      refresh,
      count: () => items.length,
      destroy() {
        destroyed = true;
        more.removeEventListener('click', next);
        list.removeEventListener('click', enter);
        panel.remove();
        host.hidden = true;
      }
    };
  }
  if (root) root.VGReviewHome = { mount };
  if (typeof module !== 'undefined' && module.exports) module.exports = { collect, mount };
})(typeof window !== 'undefined' ? window : null);
