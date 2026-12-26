/* Offline mission search. The catalogue contains only public lesson metadata. The realm page is still
   responsible for validating prerequisites and opening a lesson preview or a playable mission. */
(function (root) {
  'use strict';
  const PAGE = 6;
  function fold(text) {
    return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '')
      .replace(/[\s,.:/‐-―-]+/g, ' ').trim();
  }
  function index(catalog, realms, voyages) {
    const entries = [], parts = [];
    for (const realm of realms || []) for (const part of realm.parts || []) {
      const key = part.id;
      if (part.status !== 'ready' || !/^[a-z0-9]+$/.test(key) || !Array.isArray(catalog[key])) continue;
      const name = (part.name || realm.name || key).split(':')[0], start = entries.length;
      const context = fold([realm.name, part.name, part.ach && part.ach.short, key].join(' '));
      for (const row of catalog[key]) {
        if (!Array.isArray(row)) continue;
        const [id, topic, title, needs] = row;
        if (!/^q\d{2,4}$/.test(id) || typeof topic !== 'string' || typeof title !== 'string' || !Array.isArray(needs)) continue;
        entries.push({ key, name, id, topic, title, needs, context, subject: fold(topic), task: fold(title), order: entries.length });
      }
      if (entries.length > start) parts.push({ key, name });
    }
    // The short campaigns expose one searchable lesson per trio of stages.
    // Read the loaded titles and tips directly, without generating questions.
    for (const [key, route] of Object.entries(voyages || {})) {
      if (!/^[a-z0-9]+$/.test(key) || !Array.isArray(route?.lessons) || typeof route.name !== 'string') continue;
      const name = route.name, start = entries.length;
      route.lessons.forEach((lesson, i) => {
        if (!lesson || typeof lesson.title !== 'string' || !lesson.title.trim()) return;
        const topic = lesson.title, id = 'Lesson ' + (i + 1);
        const context = fold([name, key, lesson.tip].join(' '));
        entries.push({ key, name, id, topic, title: topic, context, subject: fold(topic), task: fold(id),
          order: entries.length, lesson: i + 1, stages: [1, 2, 3].map(n => 'v' + (3 * i + n)) });
      });
      if (entries.length > start) parts.push({ key, name });
    }
    return { entries, parts };
  }
  function matches(entries, query, realm) {
    const phrase = fold(query).replace(/\bq (\d+)\b/g, 'q$1'), terms = phrase.split(' ').filter(Boolean);
    if (!terms.length && !realm) return [];
    const hits = [];
    for (const item of entries) {
      if (realm && item.key !== realm) continue;
      let rank = 0;
      const match = terms.every(term => {
        if (/^q\d+$/.test(term)) return item.id === (term.length === 2 ? 'q0' + term[1] : term);
        /* Exact topic/title and topic words outrank matches solely in a parent realm name. */
        if (item.subject === term || item.task === term || item.key === term) return true;
        if (item.subject.includes(term) || item.task.includes(term)) { rank++; return true; }
        if (item.context.includes(term)) { rank += 3; return true; }
        return false;
      });
      if (match) hits.push({ item, rank: item.subject === phrase || item.task === phrase ? -1 : rank });
    }
    return hits.sort((a, b) => a.rank - b.rank || a.item.order - b.item.order).map(hit => hit.item);
  }

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function mount(host, opts) {
    const { entries, parts } = index(opts.catalog || {}, opts.realms, root.MCVoyages);
    if (!host || !entries.length) return { refresh() {}, destroy() {} };
    const finder = element('div', 'vgf'), controls = element('div', 'vgf-controls');
    finder.setAttribute('role', 'search');
    finder.setAttribute('aria-label', 'Find a mission');
    const field = element('div', 'vgf-field'), input = element('input', 'vgf-input'), select = element('select', 'vgf-realm');
    input.type = 'search';
    input.maxLength = 100;
    input.placeholder = 'Search all ' + entries.length + ' lessons';
    input.setAttribute('aria-label', 'Find a mission by topic, title, realm or ID');
    input.autocomplete = 'off';
    select.setAttribute('aria-label', 'Filter missions by realm');
    for (const part of [{ key: '', name: 'All realms' }, ...parts]) {
      const option = element('option', '', part.name);
      option.value = part.key;
      select.appendChild(option);
    }
    field.appendChild(input);
    controls.append(field, select);
    const head = element('div', 'vgf-head'), count = element('span', 'vgf-count');
    count.setAttribute('role', 'status');
    count.setAttribute('aria-atomic', 'true');
    const clear = element('button', 'vgf-clear', 'Clear search'), more = element('button', 'vgf-more');
    clear.type = more.type = 'button';
    clear.hidden = more.hidden = true;
    head.append(count, clear);
    const list = element('ul', 'vgf-results');
    list.setAttribute('aria-label', 'Mission results');
    list.hidden = true;
    finder.append(controls, head, list, more);
    host.appendChild(finder);

    let hits = [], shown = [], query = '', realm = '', destroyed = false;
    /* Read each visible realm once, not once per result or per keystroke. */
    const progress = new Map();
    function updateStatus(row) {
      const { item, badge } = row;
      if (!progress.has(item.key)) {
        let slice;
        try { slice = opts.save.realm(item.key); } catch (e) { /* no readable save */ }
        progress.set(item.key, new Set(slice && Array.isArray(slice.solved) ? slice.solved : []));
      }
      const done = progress.get(item.key);
      if (item.stages) {
        const n = item.stages.filter(id => done.has(id)).length;
        badge.textContent = n === 3 ? 'Solved' : n ? n + ' / 3' : 'Ready';
        badge.className = 'vgf-state ' + (n === 3 ? 'vgf-solved' : 'vgf-ready');
        return;
      }
      const state = done.has(item.id) ? 'Solved' : item.needs.every(id => done.has(id)) ? 'Ready' : 'Preview';
      badge.textContent = state;
      badge.className = 'vgf-state vgf-' + state.toLowerCase();
    }
    function appendPage(focus) {
      const start = shown.length;
      for (const item of hits.slice(start, start + PAGE)) {
        const li = element('li', 'vgf-row'), link = element('a', 'vgf-link'), body = element('span', 'vgf-body');
        link.href = item.lesson ? 'voyage.html?realm=' + item.key + '&lesson=' + item.lesson :
          'realm.html?realm=' + item.key + '&mission=' + item.id;
        body.append(element('span', 'vgf-id', item.name + ' · ' + item.id.toUpperCase()),
          element('strong', 'vgf-topic', item.topic));
        if (item.title !== item.topic) body.appendChild(element('span', 'vgf-title', item.title));
        const badge = element('span', 'vgf-state');
        link.append(body, badge);
        li.appendChild(link);
        list.appendChild(li);
        const row = { item, badge, link };
        updateStatus(row);
        shown.push(row);
      }
      const left = hits.length - shown.length;
      const unit = hits.some(item => item.lesson) ? 'lesson' : 'mission';
      count.textContent = !hits.length ? 'No missions found. Try fewer words or another realm.' :
        (left ? 'Showing ' + shown.length + ' of ' : '') + hits.length + ' ' + unit + (hits.length === 1 ? '' : 's');
      list.hidden = !hits.length;
      more.hidden = !left;
      more.textContent = 'Show ' + Math.min(PAGE, left) + ' more';
      if (focus && shown[start]) shown[start].link.focus();
    }
    function search() {
      query = input.value.trim();
      realm = select.value;
      shown = [];
      list.textContent = '';
      if (!query && !realm) {
        hits = [];
        clear.hidden = more.hidden = list.hidden = true;
        count.textContent = '';
        return;
      }
      clear.hidden = false;
      hits = matches(entries, query, realm);
      appendPage(false);
    }
    function reset() {
      input.value = select.value = '';
      search();
      input.focus();
    }
    function key(event) {
      if (event.isComposing) return;
      if (event.key === 'Escape' && !clear.hidden) { event.preventDefault(); reset(); }
      if ((event.key === 'ArrowDown' || event.key === 'Enter') && shown.length) {
        event.preventDefault();
        shown[0].link.focus();
      }
    }
    function enter(event) {
      if (typeof opts.onEnter !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a.vgf-link');
      if (link) { event.preventDefault(); opts.onEnter(link.getAttribute('href')); }
    }
    const next = () => appendPage(true);
    const handlers = [[input, 'input', search], [input, 'keydown', key], [select, 'change', search],
      [clear, 'click', reset], [more, 'click', next], [list, 'click', enter]];
    handlers.forEach(([node, type, fn]) => node.addEventListener(type, fn));
    return {
      refresh() {
        if (destroyed) return;
        progress.clear();
        if (query !== input.value.trim() || realm !== select.value) search();
        else shown.forEach(updateStatus);
      },
      destroy() {
        destroyed = true;
        handlers.forEach(([node, type, fn]) => node.removeEventListener(type, fn));
        finder.remove();
      }
    };
  }
  root.VGFinder = { mount, index, matches, fold };
})(typeof window !== 'undefined' ? window : globalThis);
