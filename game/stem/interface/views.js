/* Progressive enhancement of the existing hash router. The view cache holds
   only navigation, appearance and unfinished controls. No grade, unlock, run,
   project, or evidence can be issued by loading or switching these views. */
(function (w, d) {
  'use strict';
  const keyPositions = new WeakMap();
  const journal = new Set(['notebook','review','history','field-notes','project-notes','dossier']);
  const svg = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
  const orbit = svg('M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M6 12C-5 24 10 19 18 12S21 4 16 6M5 3v4M3 5h4');
  const lab = svg('M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8');
  const log = svg('M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14');
  const arrow = svg('M3 12h17m-7-7 7 7-7 7');
  const search = svg('M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6');
  const tune = svg('M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M15 6a2 2 0 1 1-4 0a2 2 0 1 1 4 0M10 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0');
  const expand = svg('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5');
  const E = value => w.FieldVisuals.esc(String(value));
  const link = (href,label) => '<a href="'+E(href)+'">'+E(label)+'</a>';
  const hash = () => location.hash || '#map';
  const plain = e => !(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.defaultPrevented);
  const key = 'mira-views-v1';

  function cache(storage) {
    let value = {}, writable = true;
    function read() {
      try {
        const raw = storage?.getItem(key);
        if (raw == null) return {};
        const data = raw.length < 64000 && JSON.parse(raw);
        if (data && data.v === 1) return data;
      } catch { /* Keep this tab's in-memory controls. */ }
      writable = false;
      return {};
    }
    value = read();
    function set(changes) {
      const prior = value;
      value = {...value, ...changes, v:1};
      if (!writable) return;
      try {
        // Visibility and pagehide can save an old tab after a newer edit.
        // Keep each tab's controls in memory. Merge only its own draft into
        // the latest list, and never replace a competing draft for this URL.
        const latest = read(), next = {...latest,...changes,v:1};
        if (changes.drafts) {
          const here = entry => entry?.href === changes.href;
          const draft = prefs => Array.isArray(prefs.drafts) ? prefs.drafts.find(here) : undefined;
          if (JSON.stringify(draft(prior)) !== JSON.stringify(draft(latest))) return;
          next.drafts = Array.isArray(latest.drafts) ? latest.drafts.filter(v=>!here(v)).slice(0,5) : [];
          const entry = draft(value);
          if (entry) next.drafts.unshift(entry);
        }
        const text = JSON.stringify(next);
        if (writable && text.length < 64000) storage?.setItem(key,text);
      } catch { /* Private browsing still has an in-memory session. */ }
    }
    return {get:()=>value,set};
  }

  // A new case, correction or imported attempt invalidates stale input.
  function stamp(page) {
    if (!page) return '';
    return [page.phase,page.round,page.caseIndex,page.checks?.length,page.checks?.at(-1)?.at,
      page.lab?.length,page.labEdition,page.station?.history.length,page.genesis?.history.length,
      page.applied,page.hint,page.passed].join('/');
  }
  function install(ctx) {
    const {root,storage,book,notes,courses,S,field,defs,continuing,firstLesson} = ctx;
    const nav = d.querySelector('.mast nav'), sound = d.getElementById('mc-sound');
    if (!nav || !sound || nav.children.length !== 3) return;
    const bar = [...nav.children], prefs = cache(storage), positions = new Map();
    const groups = w.STEMSyllabus.universes;
    const projects = () => w.PathProjects.open(storage);
    const $ = selector => root.querySelector(selector);
    const html = d.documentElement;
    let current, searchFocus = false, lastFocus, modal;
    // Keep the tab's Lab destination separate from course drafts and grades.
    // Validate lesson links again on return in case access changed meanwhile.
    const labKey = 'mira-lab-tab-v1';
    let lastLab;
    try { lastLab = w.sessionStorage.getItem(labKey); } catch { /* Memory only. */ }
    function rememberLab(href) {
      lastLab = href;
      try { w.sessionStorage.setItem(labKey,href); } catch { /* Memory only. */ }
    }
    let pending, restoreFrame, lastAtlas = '#map';
    html.classList.add('mira-ui');
    const scale = n => { html.dataset.mvScale = [125,150,200].includes(n) ? String(n) : '100'; };
    scale(prefs.get().size);
    const brand = d.querySelector('.mast .brand');
    brand.innerHTML = orbit+'<span>Mira’s Cosmos</span>';
    brand.setAttribute('aria-label','Mira’s Cosmos · Star Atlas');
    nav.classList.add('mira-dock');
    ['Atlas','Lab','Journal'].forEach((label,i) => {
      bar[i].innerHTML = [orbit,lab,log][i]+'<span>'+label+'</span>';
    });
    sound.insertAdjacentHTML('beforebegin','<a class="mira-find" href="#menu" aria-label="Search planets and lessons" title="Search planets and lessons">'+search+'</a>');
    sound.insertAdjacentHTML('afterend','<button class="mv-prefs" type="button" aria-haspopup="dialog" aria-label="Settings" title="Settings">'+tune+'</button>');
    // The dock sits at the bottom of the screen, so Tab reaches it after the
    // toolbar above. The skip link still leads straight to the page.
    sound.parentElement.append(nav);
    const finder = d.querySelector('.mira-find'), settings = d.querySelector('.mv-prefs');
    finder.onclick = e => {
      if (!plain(e)) return;
      if (['#menu','#list'].includes(hash())) {
        e.preventDefault(); $('input[type=search]')?.focus();
      } else searchFocus = true;
    };
    function showDialog(title,markup,from) {
      const dialog = d.createElement('dialog');
      dialog.className = 'mv-dialog';
      dialog.setAttribute('aria-labelledby','mv-dialog-title');
      dialog.innerHTML = '<header><h2 id="mv-dialog-title">'+E(title)+'</h2><button type="button" aria-label="Close" autofocus>×</button></header>'+markup;
      dialog.querySelector('button').onclick = () => dialog.close();
      dialog.addEventListener('click',e => { if (e.target.closest('a')) dialog.close(); });
      dialog.onclose = () => {
        dialog.remove();
        if (modal !== dialog) return;
        modal = null;
        if (from.isConnected) from.focus({preventScroll:true});
      };
      d.body.append(dialog);
      modal = dialog;
      dialog.showModal();
      return dialog;
    }
    settings.onclick = () => {
      const dialog = showDialog('Settings',
        '<label>Text size<select>'+[100,125,150,200].map(n=>'<option value="'+n+'">'+n+'%</option>').join('')+'</select></label>'+
        '<label><input type="checkbox">Open the planet list from Atlas</label>'+
        '<button type="button" data-audio>Music and sound</button>'+
        link('#history','Progress and backups')+link('#curriculum','Learning paths and projects')+
        '<button type="button" data-intro>Replay the introduction</button>',settings);
      const size = dialog.querySelector('select'), list = dialog.querySelector('input');
      size.value = html.dataset.mvScale;
      list.checked = prefs.get().list === true;
      size.onchange = () => { scale(+size.value); prefs.set({size:+size.value}); };
      list.onchange = () => { prefs.set({list:list.checked}); lastAtlas = list.checked?'#menu':'#map'; atlasTarget(); };
      function open(fn) {
        dialog.close(); modal = null;
        settings.focus({preventScroll:true}); fn();
      }
      dialog.querySelector('[data-audio]').onclick = () => open(()=>sound.click());
      dialog.querySelector('[data-intro]').onclick = () => open(w.MCArrival.play);
    };

    // Only catalog-backed, currently playable investigation links can resume.
    function target(href, paths) {
      if (typeof href !== 'string' || !/^#[\w-]+\/[\w.-]+(?:\/(?:film|lab))?$/.test(href)) return;
      const [where,id,sub] = href.slice(1).split('/');
      if (sub && where !== 'city') return;
      if (where === 'study') {
        const c = courses.get(id.slice(0,7));
        if (!c || c.db.locked() || !c.unlocked(id)) return;
        const m = c.lessons.find(m=>m.id===id);
        if (m) return {...courses.lesson(id),m,db:c.db,c};
      }
      if (where === 'project') {
        const c = paths || projects();
        const m = c.lessons.find(m=>m.slug===id);
        if (m && !c.db.locked() && w.Expeditions.get(m.id))
          return {href,title:m.title,note:m.subject,art:'orbit/surveyor.webp',m,db:c.db,c};
      }
      if (where === 'field' && !notes.locked()) {
        const m = field.active().find(m=>m.id===id);
        if (m) return {href,title:field.title(m),note:'Short lesson',art:'mira.jpg',m,db:notes};
      }
      if (where === 'lesson' && !book.locked?.()) {
        const m = defs.find(m=>m.id===id);
        if (m) return {href,title:m.title,note:m.planet,art:'mira.jpg'};
      }
      if (['city','test'].includes(where) && !S.db.locked() && w.StatProgress.open(S.db.state(),id))
        return {href,title:S.title(id),note:'Statistics',art:'orbit/math.webp',stat:id};
    }
    // A finished lesson hands over to the one its star screen offers. A review
    // or challenge in progress keeps its place, and so does a report that
    // still needs its defense. Nothing here writes to a journal.
    function onward(item) {
      if (!item) return;
      if (item.stat) {
        const next = S.resumeId(item.stat);
        return next===item.stat ? item : next && target('#city/'+next);
      }
      if (!item.m) return ctx.records()[item.href.split('/')[1]]?.step === 'discover' ? undefined : item;
      const page = item.db.page(item.m);
      if (page.phase !== 'done' || item.m.pathway && !w.FieldRecords.defended(page)) return item;
      if (item.m.pathway) return;
      const next = item.c ? item.c.next()?.m : field.following(item.m,notes);
      return next && target((item.c?'#study/':'#field/')+next.id);
    }
    function resume() {
      const saved = target(prefs.get().href);
      // Advancing from a film uses replaceState, so older clients stored the
      // original /film URL even after the learner pinned an observation.
      if (saved?.stat && saved.href.endsWith('/film')) {
        const run = w.StatProgress.page(S.db.state(),saved.stat).run;
        if (run.phase !== 'predict' || run.i > 0) return onward(target(saved.href.slice(0,-5)));
      }
      const going = onward(saved);
      if (going) return going;
      const paths = projects(), choices = [];
      const add = (href,at) => {
        const last = target(href,paths), choice = onward(last);
        if (choice) choices.push({choice,at:at || last.db?.lastAt() || 0});
      };
      if (paths.db.last()) add('#project/'+paths.db.last().slug);
      const stat = S.current();
      if (stat) add('#city/'+stat,S.db.state().pages[stat]?.evidence.at(-1)?.at);
      if (notes.last()) add('#field/'+notes.last().id);
      for (const item of continuing()) if (!item.fresh) add(item.href);
      const preferred = choices.sort((a,b)=>b.at-a.at)[0]?.choice;
      if (preferred) return preferred;
      const fresh = target('#study/'+firstLesson);
      return fresh && onward(fresh) === fresh ? {...fresh,fresh:true} : null;
    }
    function atlasTarget() {
      const list = prefs.get().list === true;
      bar[0].setAttribute('href',list ? '#menu' : current?.tab === 0 ? '#map' : lastAtlas);
    }
    nav.addEventListener('click',e => {
      const a = e.target.closest('a');
      if (!a || !plain(e) || a.hash !== hash()) return;
      e.preventDefault();
      if (current?.tab === 1 && lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
      else root.focus({preventScroll:true});
    });

    // Save the current dialog-free focus and document position per route. The
    // host owns Search history, including its query and visible result count.
    const clearRestoredFocus = () => { if (current) current.restoredFocus = null; };
    root.addEventListener('focusin',e => {
      clearRestoredFocus();
      if (e.target !== root) lastFocus = e.target;
    });
    for (const type of ['pointerdown','keydown','input'])
      root.addEventListener(type,clearRestoredFocus,true);
    w.MiraViews.wasRestored = node => current?.restoredFocus === node;
    root.addEventListener('click',e => {
      const item = e.target.closest('a[href],button');
      if (item && !e.metaKey && !e.ctrlKey) lastFocus = item;
    },true);
    const focusables = 'a,button:not([data-digit],[data-move],[data-mv-clue]),input,select,textarea,summary,[tabindex]:not([data-digit],[data-move])';
    function identity(node) {
      if (!node || !root.contains(node)) return;
      const list = [...root.querySelectorAll(focusables)];
      const mark = [node.tagName,node.id,node.name,node.getAttribute('href'),node.getAttribute('aria-label'),
        node.getAttribute('data-st'),node.getAttribute('data-py'),node.getAttribute('data-act'),
        node.type === 'radio'?node.value:null].join('|');
      return {mark,index:list.indexOf(node)};
    }
    function restore(where,place) {
      if (!place) return;
      restoreFrame = requestAnimationFrame(()=>{
        if (!current || current.where !== where || d.querySelector('dialog[open]') || $('.py-recover')) return;
        const node = Number.isInteger(place.focus?.index) && root.querySelectorAll(focusables)[place.focus.index];
        if (node && identity(node)?.mark === place.focus.mark) {
          node.focus({preventScroll:true});
          if (d.activeElement === node) current.restoredFocus = node;
          if (node.matches('input[type=text],textarea') && Number.isInteger(place.caret))
            node.setSelectionRange(place.caret,place.end ?? place.caret);
        }
        w.scrollTo(0,Number.isFinite(place.y) ? place.y : 0);
        if (node && d.activeElement === node) {
          const r = node.getBoundingClientRect();
          if (r.bottom > nav.getBoundingClientRect().top || r.top < 0) node.scrollIntoView({block:'nearest'});
        }
      });
    }

    // Models register a bounded, validated draft only while mounted. A draft
    // cannot trigger grading, run Python, or write to an evidence stream.
    const controls = new WeakMap();
    function adapter(element,read,write) { controls.set(element,{read,write}); }
    function activeAdapter() {
      return controls.get($('.fl')) || controls.get($('.ex-site'));
    }
    function formStamp(form) {
      return [form.dataset.form,...[...form.querySelectorAll('legend,.fl-case')].map(el=>el.textContent)].join('/').slice(0,2200);
    }
    // The Python journal owns both its prediction and its program. Replaying
    // a cached prediction fires an input event, which can dismiss a valid
    // recovery offer and overwrite the pair before the learner chooses.
    const cachedForm = () => $('form.fl-form:not([data-python-transfer])');
    function snapshot(item) {
      if (!item?.m) return;
      const db = item.m.pathway ? projects().db : item.db;
      const form = cachedForm(), state = {stamp:stamp(db.page(item.m))};
      if (form) {
        state.form = formStamp(form);
        state.answers = [...form.querySelectorAll('input[name]')].filter(el=>el.type==='text'||el.checked)
          .map(el=>[el.name,el.value.slice(0,32)]);
      }
      const model = activeAdapter()?.read();
      if (model) state.model = model;
      return state;
    }
    function apply(item,state) {
      if (!item?.m || !state || stamp(item.db.page(item.m)) !== state.stamp) return;
      if (state.model && typeof state.model==='object') activeAdapter()?.write(state.model);
      const form = cachedForm();
      if (form && state.form === formStamp(form) && Array.isArray(state.answers)) {
        for (const el of form.querySelectorAll('input[name]')) {
          const answer = state.answers.find(a=>Array.isArray(a) && a[0]===el.name)?.[1];
          if (typeof answer !== 'string' || answer.length > 32) continue;
          if (el.type === 'radio') el.checked = el.value === answer;
          else if (el.type === 'text') el.value = answer;
          if (form.dataset.form==='check' && (el.type==='radio' ? el.checked && !el.defaultChecked : el.value !== el.defaultValue))
            el.dispatchEvent(new Event('input',{bubbles:true}));
        }
      }
    }
    function save() {
      clearTimeout(pending);
      const item = current?.item;
      if (!item) return;
      const node = lastFocus?.closest('.mv-pad,[data-mv-clue]') ? $('[data-mv-active]') : lastFocus;
      const selection = keyPositions.get(node);
      const at = selection && selection.value === node.value ? selection.at : undefined;
      const position = {focus:identity(node),y:w.scrollY,caret:at ?? node?.selectionStart,end:at != null ? selection.end ?? at : node?.selectionEnd};
      const state = snapshot(item);
      const previous = prefs.get().drafts;
      const drafts = Array.isArray(previous) ? previous.filter(v=>v?.href !== item.href).slice(0,5) : [];
      if (state?.form || state?.model) drafts.unshift({href:item.href,state});
      prefs.set({href:item.href,drafts,position});
    }
    function scheduleViewSave() {
      if (!current?.item) return;
      clearTimeout(pending); pending = setTimeout(save,180);
    }
    root.addEventListener('input',scheduleViewSave);
    root.addEventListener('click',()=>{
      const item = current?.item;
      if (item?.stat && item.href.endsWith('/film') && item.href.slice(0,-5)===hash()) {
        current.href = item.href = hash();
        bar[1].setAttribute('href',item.href);
        rememberLab(item.href);
      }
      scheduleViewSave();
    });
    d.addEventListener('visibilitychange',()=>{ if (d.hidden) save(); });

    function leave() {
      if (modal) { modal.close(); modal = null; }
      cancelAnimationFrame(restoreFrame);
      if (!current) return;
      if (current.item) save();
      else if (!['list','menu','statistics'].includes(current.where)) {
        if (positions.size >= 40) positions.delete(positions.keys().next().value);
        positions.set(current.href,{y:w.scrollY,focus:identity(lastFocus)});
      }
      current.close?.();
      current = null; lastFocus = null;
    }

    function enter(where,id) {
      const href = hash(), item = target(href);
      const tab = journal.has(where) ? 2 : item || where==='echo' ? 1 : 0;
      const next = item || resume();
      current = {where,href,tab,item};
      d.body.dataset.mv = ['atlas','lab','journal'][tab];
      if (tab === 0 && ['map','menu','world','subject','district','statistics','country','curriculum','list'].includes(where))
        lastAtlas = href;
      atlasTarget();
      if (tab === 1 && !href.startsWith('#echo/postcard-')) rememberLab(where === 'echo' ? '#echo' : item.href);
      const labTarget = lastLab === '#echo' && w.MiraEcho ? {href:'#echo',title:'Afterlight'} :
        item || (lastLab && lastLab !== prefs.get().href && target(lastLab)) || next;
      bar[1].setAttribute('href',labTarget?.href || '#menu');
      bar[1].title = labTarget ? 'Lab · '+labTarget.title : 'Choose a lesson';
      bar.forEach((a,i)=>{ if (i===tab) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
      let place = positions.get(href);
      if (item) {
        const prior = prefs.get();
        const state = Array.isArray(prior.drafts) && prior.drafts.find(entry=>entry?.href===href)?.state;
        apply(item,state);
        if (prior.href === href) place = prior.position;
        if (prior.href !== href) prefs.set({href,position:null});
        current.close = numberPad(root,nav,showDialog);
      }
      if (where === 'map') {
        const card = $('.mc-first');
        if (next && card) {
          card.querySelector('small').textContent = next.fresh ? 'First investigation' : next.note;
          card.querySelector('strong').textContent = next.title;
          card.querySelector('b').textContent = next.fresh ? 'Start' : 'Continue';
        }
        $('.mc-picker h1').innerHTML = 'Star Atlas '+link('#menu','Planet list');
        d.title = 'Star Atlas · Mira’s Cosmos';
      } else if (where === 'menu') {
        const catalog = $('.cu');
        catalog.querySelector('.cu-hero')?.remove();
        catalog.querySelectorAll(':scope > h1,:scope > .cu-continue').forEach(el=>el.remove());
        const title = '<div class="mv-intro"><div><div class="mv-kicker">Star Atlas</div><h1>Planet list</h1></div>'+
          '<div>'+link('#map','Explore in 3D')+link('#curriculum','Projects')+'</div></div>';
        const card = next ? '<a class="cu-continue next" href="'+E(next.href)+'"><img src="'+E(next.art)+'" alt="" width="72" height="72">'+
          '<span><small>'+(next.fresh?'Start':'Continue')+' · '+E(next.note)+'</small><strong>'+E(next.title)+'</strong></span>'+arrow+'</a>' : '';
        catalog.insertAdjacentHTML('afterbegin',title+card+strip());
        w.MiraEcho?.invite(catalog,storage,false);
        d.title = 'Planet list · Mira’s Cosmos';
        if (searchFocus) $('.cu-find input').focus();
      } else if (where === 'world') {
        const course = courses.get(id);
        if (course && $('.pc-overview')) planetView(course,next);
      } else if (where === 'notebook') {
        w.MiraJournal?.show(ctx,{next,last:target(prefs.get().href),paths:projects(),target,arrow});
        w.MiraEcho?.invite($('.mv-journal'),storage,true);
        d.title = 'Field Journal · Mira’s Cosmos';
      }
      searchFocus = false;
      restore(where,place);
    }

    // One row on Atlas and the planet list. It reads the journals only.
    function strip() {
      const {count,first} = reviews(), rest = count>1;
      return '<div class="mv-strip"><p data-stations>'+E(ctx.stationLine())+'</p>'+
        (first ? '<a class="mv-due" href="'+E(first.href)+'"><strong>'+(rest?count+' reviews due':'Review due')+'</strong>'+
          ' <span>'+(rest?'Oldest: ':'')+E(first.title)+'</span>'+arrow+'</a>' : '')+'</div>';
    }

    // Every journal keeps its own review dates. Oldest first, and only a
    // lesson that opens now. A project waiting for its first defense is
    // unfinished work, which Continue and the project page already offer.
    function schedule(all=false) {
      const now = Date.now(), paths = projects(), entries = [];
      const add = (href,page,defense=false) => {
        const at = !defense && (page.earned || page.mastered) && page.due || null;
        if (!all && !(at && at <= now)) return;
        const item = target(href,paths);
        if (item) entries.push({item,at,defense});
      };
      const read = (db,lessons,where) => {
        if (db.locked() || !db.last()) return;
        for (const m of lessons) {
          const page = db.page(m);
          if (!page.mastered && !page.prediction) continue;
          const defense = page.mastered && (m.rubric || m.pathway) && !w.FieldRecords.defended(page);
          add(where+(m.slug || m.id),page,defense);
        }
      };
      for (const {id} of w.CourseCatalog) {
        const c = courses.get(id);
        if (c) read(c.db,c.lessons,'#study/');
      }
      read(notes,field.active(),'#field/');
      read(paths.db,paths.lessons,'#project/');
      if (!S.db.locked()) for (const [id,page] of Object.entries(S.db.state().pages)) if (page.earned) add('#city/'+id,page);
      return entries.sort((a,b)=>(a.at??Infinity)-(b.at??Infinity));
    }
    function reviews() {
      const open = schedule();
      return {count:open.length,first:open[0]?.item};
    }
    // The map and journal use the same live clocks and eligibility rules.
    // Keep the full local calendar date even when the review is overdue.
    function reviewList() {
      const now = Date.now();
      const date = new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric'});
      return schedule(true).map(({item,at,defense})=>{
        const status = defense ? 'Defense due' : !at ? 'Continue' : at<=now ? 'Review due' : 'Earned';
        const when = at ? '<time datetime="'+new Date(at).toISOString()+'">Review · '+E(date.format(at))+'</time>' : '';
        return '<a class="course mv-review" href="'+E(item.href)+'"><span><strong>'+E(item.title)+'</strong><small>'+
          E(item.note)+'</small>'+when+'</span><b>'+(at?'★ ':'')+status+'</b></a>';
      }).join('');
    }

    function planetView(course,next) {
      const host = $('.pc-overview'), globe = $('.pc-globe');
      const button = host.querySelector('a.primary');
      const site = (next?.c === course && course.locations.find(s=>s.id===next.m.id)) || course.resume();
      const group = groups.find(u=>u.planets.some(p=>p.id===course.p.id));
      const list = group.planets.filter(p=>!courses.pending(p.id)), ix = list.findIndex(p=>p.id===course.p.id);
      if (button && site?.m && !course.db.locked()) {
        const page = course.page(site.id);
        const index = site.c?.cities.findIndex(c=>c.id===site.id);
        const caption = site.kind==='project' ? 'Final project' : site.c.name+' / '+(site.kind==='capital'?'Chapter test':'Lesson '+String(index+1).padStart(2,'0'));
        const action = page.mastered ? 'Review' : page.prediction || next?.m===site.m && !next.fresh ? 'Continue' : 'Start';
        button.href = '#study/'+site.id;
        button.classList.add('mv-next');
        button.innerHTML = '<span class="mv-kicker">'+E(caption)+'</span><strong>'+E(field.title(site.m))+'</strong>'+
          '<span>'+E(site.m.goal || site.topic)+'</span><b>'+action+arrow+'</b>';
        const intro = host.querySelector('.pc-intro');
        if (intro) host.querySelector('.pc-rank')?.after(intro);
      }
      const buttonOrbit = d.createElement('button');
      buttonOrbit.type = 'button';
      buttonOrbit.className = 'mv-orbit';
      buttonOrbit.innerHTML = expand+'Orbit';
      buttonOrbit.setAttribute('aria-haspopup','dialog');
      host.querySelector('h1').append(buttonOrbit);
      buttonOrbit.onclick = () => {
        const dialog = showDialog(course.p.name,'',buttonOrbit);
        dialog.classList.add('mv-full');
        const anchor = d.createComment('planet');
        globe.before(anchor); dialog.append(globe);
        dialog.addEventListener('close',()=>{ if (anchor.isConnected) anchor.replaceWith(globe); });
      };
      if (ix < 0 || list.length < 2) return;
      for (const dir of [-1,1]) {
        const planet = list[(ix+dir+list.length)%list.length];
        const a = d.createElement('a');
        a.className = dir<0 ? 'mv-prev':'mv-follow';
        a.href = planet.id===w.STEMSyllabus.firstPlanet ? '#statistics' : '#world/'+planet.id;
        a.setAttribute('aria-label',(dir<0?'Previous planet, ':'Next planet, ')+planet.name);
        a.title = planet.name;
        a.innerHTML = svg(dir<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7');
        globe.append(a);
      }
    }
    w.MiraViews.draft = adapter;
    return {leave,enter,resume,strip,reviewList};
  }

  // Move one keyboard to the active question. Dispatch ordinary input events
  // so Statistics and the field graders still read their own native controls.
  function numberPad(root,nav,showDialog) {
    const selector = '.fl-number input,[data-numeric],[data-cell]';
    const pad = d.createElement('div');
    pad.className = 'py-pad mv-pad';
    pad.setAttribute('role','group');
    pad.setAttribute('aria-label','Number pad');
    pad.setAttribute('aria-description','Use arrow keys to select a key.');
    pad.innerHTML = [1,2,3,'⌫',4,5,6,'±',7,8,9,'.',0].map(key=>
      '<button type="button" data-digit="'+key+'"'+(key==='⌫'?' aria-label="Delete digit"':key==='±'?' aria-label="Toggle sign"':key==='.'?' aria-label="Decimal point"':'')+'>'+key+'</button>').join('')+
      '<button type="button" data-move></button>';
    const move = pad.lastElementChild;
    // Before the input in DOM order so Tab from the answer still enters
    // the keypad. The original method stays in its aria-describedby list.
    const read = d.createElement('button');
    read.type = 'button';
    read.dataset.mvClue = '';
    read.textContent = 'Clue';
    read.setAttribute('aria-label','Read clue');
    read.setAttribute('aria-haspopup','dialog');
    const keys = [...pad.querySelectorAll('[data-digit]')];
    function stopAt(el) { for(const key of keys)key.tabIndex=key===el?0:-1; }
    pad.onkeydown = e => {
      if(!keys.includes(e.target) || e.altKey || e.metaKey || e.ctrlKey)return;
      const choices=keys.filter(k=>!k.hidden), i=choices.indexOf(e.target);
      const cols=pad.classList.contains('mv-whole')?3:4;
      const target={Home:0,End:choices.length-1,ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-cols,ArrowDown:i+cols}[e.key];
      if(!Number.isInteger(target))return;
      e.preventDefault();
      const next=choices[(target+choices.length)%choices.length];
      stopAt(next);next.focus();
    };
    // Chrome on Android can reset selectionStart to zero after a button
    // takes focus. Keep the caret between pad presses, until an explicit
    // field selection or another edit supersedes it.
    let active, inputs = [], frame, rotation;
    // Focus scrolls to the old position before the keypad moves. Measure the
    // finished layout, including the dock and any change to the visible height.
    function reveal(remeasure=false,requested=false) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(()=>{
        const group = pad.closest('.fl-form fieldset'), entry = active?.closest('.fl-number');
        if (!active?.isConnected || !group?.contains(entry) || d.querySelector('dialog[open]')) return;
        const viewport = w.visualViewport;
        const origin = viewport?.offsetTop || 0;
        const top = origin+8;
        const bottom = Math.min(nav.getBoundingClientRect().top,origin+(viewport?.height || w.innerHeight))-8;
        const height = bottom-top;
        const legend = group.querySelector('legend');
        if (!legend || height<=0) return;
        if (remeasure) clearFit();
        const method = group.querySelector('.fl-method');
        if (method && read.parentElement!==entry) active.before(read);
        if (pad.getBoundingClientRect().bottom-legend.getBoundingClientRect().top > height)
          group.classList.add('mv-tight');
        // A native legend sits above the fieldset grid, including in WebKit.
        if (group.classList.contains('mv-tight'))
          group.style.setProperty('--mv-title',legend.getBoundingClientRect().height+'px');
        const area = pad.getBoundingClientRect();
        const last = Math.max(entry.getBoundingClientRect().bottom,area.bottom);
        const scene = active.form?.querySelector('.fl-case');
        // Include the evidence and clue whenever they fit. Keep priority on
        // the current value and units if even the question is very long.
        const note = (method || group.querySelector('.fl-correction .fl-clue'))?.getBoundingClientRect();
        // When explicitly requested, frame the complete method with the
        // answer. Next and further editing return priority to the question.
        const base = Math.min(entry.getBoundingClientRect().top,area.top);
        const limit = requested && method && note.bottom-base<=height ? Math.max(last,note.bottom) : last;
        const first = [scene,legend,entry].find(el=>el && limit-Math.min(el.getBoundingClientRect().top,base)<=height);
        const start = first ? Math.min(first.getBoundingClientRect().top,base) : active.getBoundingClientRect().top;
        const end = first ? Math.max(last,note && note.bottom-start<=height ? note.bottom : last) :
          active.getBoundingClientRect().bottom;
        const offset = Math.min(start-top,Math.max(0,end-bottom));
        if (Math.abs(offset)>1) w.scrollBy({top:offset,behavior:'instant'});
      });
    }
    function resize() {
      // Mobile Chrome can restore the caret position one frame after rotation.
      cancelAnimationFrame(rotation);
      rotation = requestAnimationFrame(()=>{
        if (active && (d.activeElement===active || pad.contains(d.activeElement))) reveal(true);
      });
    }
    function clearFit() {
      const group = pad.closest('.mv-tight');
      group?.classList.remove('mv-tight');
      group?.style.removeProperty('--mv-title');
    }
    function activate(input) {
      if (!input || !inputs.includes(input)) return;
      clearFit(); read.remove();
      active?.removeAttribute('data-mv-active');
      keyPositions.delete(input);
      active = input; active.dataset.mvActive = '';
      const block = input.closest('.fl-number,.work-cell,.number-label');
      if (!block) return;
      const whole = input.dataset.mvMode === 'numeric';
      pad.classList.toggle('mv-whole',whole);
      pad.querySelector('[data-digit="."]').hidden = whole;
      pad.querySelector('[data-digit="±"]').hidden = whole;
      stopAt(keys[0]);
      move.textContent = inputs.indexOf(input) === inputs.length-1 ? 'Done' : 'Next';
      (block.closest('.fl-correction') || block).after(pad);
    }
    function adjacent(input) {
      const next = input.closest('.fl-form fieldset')?.nextElementSibling?.querySelector('.fl-number input');
      if (next && inputs.includes(next)) return next;
    }
    function sync() {
      for (const sign of root.querySelectorAll('.fl-number [data-sign]')) sign.remove();
      for (const keys of root.querySelectorAll('.py-pad:not(.mv-pad)'))
        (keys.closest('.fl-touch') || keys).remove();
      inputs = [...root.querySelectorAll(selector)].filter(i=>!i.disabled && !i.closest('[hidden]'));
      for (const i of inputs) {
        if (!i.dataset.mvMode) i.dataset.mvMode = i.inputMode;
        if (adjacent(i)) i.setAttribute('aria-keyshortcuts','Enter');
        if (w.matchMedia('(pointer:coarse)').matches) i.inputMode = 'none';
      }
      if (!inputs.length) { clearFit(); read.remove(); pad.remove(); active = null; return; }
      if (!inputs.includes(active) || !pad.isConnected) {
        const input = inputs.includes(d.activeElement) ? d.activeElement : inputs.find(i=>i.hasAttribute('data-retry')) || inputs[0];
        activate(input);
        if (input===d.activeElement && input.hasAttribute('data-retry')) reveal(false,true);
        // Newly rendered wrong answers start with a zero caret. Select the
        // entire value for a direct pad correction, without stealing focus.
        if (input !== d.activeElement && input.hasAttribute('data-retry')) {
          input.setSelectionRange(0,input.value.length);
          keyPositions.set(input,{value:input.value,at:0,end:input.value.length});
        }
      }
    }
    function select(e) {
      // Let the explicit clue action frame its method before editing resumes.
      if (e.type==='click' && e.target.closest('[data-act=hint]')) { clearFit(); reveal(false,true); }
      if (!e.target.matches(selector)) return;
      keyPositions.delete(e.target);
      if (e.target !== active || !pad.isConnected) activate(e.target);
      if (e.type==='click' || pad.contains(e.relatedTarget) || e.relatedTarget?.matches?.(selector)) reveal();
    }
    function advance(next) {
      next.focus({preventScroll:true});
      // Next prepares a replacement. A direct tap still places the caret.
      if (next.value) next.setSelectionRange(0,next.value.length);
      reveal();
    }
    function shortcut(e) {
      if (e.target!==active || e.isComposing || e.altKey || e.shiftKey) return;
      if (e.ctrlKey || e.metaKey) {
        // In mobile Chrome a tap can focus the new input but leave Select
        // All with an empty range. Honor only an explicit field shortcut.
        if (e.key?.toLowerCase()==='a' && active.closest('.fl-number')) {
          e.preventDefault();
          active.setSelectionRange(0,active.value.length);
        }
        return;
      }
      if (/^(?:[0-9.+-]|Backspace|Delete)$/.test(e.key)) reveal();
      // Leave Tab and arrow navigation intact for keyboard access to the pad.
      const next = e.key==='Enter' && adjacent(active);
      if (next) { e.preventDefault(); advance(next); }
    }
    // Save the actual selection before a touch moves focus to the key.
    read.onpointerdown = pad.onpointerdown = () => {
      if (active && active === d.activeElement)
        keyPositions.set(active,{value:active.value,at:active.selectionStart,end:active.selectionEnd,direction:active.selectionDirection});
    };
    read.onclick = e => {
      e.stopPropagation();
      const input = active, method = read.closest('fieldset')?.querySelector('.fl-method');
      if (!method || !input?.isConnected) return;
      const kept = keyPositions.get(input);
      const range = kept?.value===input.value ? [kept.at,kept.end ?? kept.at,kept.direction] :
        [input.selectionStart,input.selectionEnd,input.selectionDirection];
      const dialog = showDialog('Clue','<p id="mv-clue-text">'+E(method.textContent.replace(/^Clue · /,''))+
        '</p><button type="button">Back to answer</button>',input);
      dialog.setAttribute('aria-describedby','mv-clue-text');
      dialog.lastElementChild.onclick = () => dialog.close();
      dialog.lastElementChild.focus({preventScroll:true});
      dialog.addEventListener('close',()=>{
        if (input!==active || d.activeElement!==input) return;
        input.setSelectionRange(...range);
        reveal(true);
      });
    };
    pad.onclick = e => {
      e.stopPropagation();
      if (!active?.isConnected) return;
      const input = active;
      if (move === e.target) {
        const next = inputs[inputs.indexOf(input)+1];
        if (next) {
          advance(next);
        } else {
          clearFit(); read.remove();
          pad.remove(); active = null; input.removeAttribute('data-mv-active');
          const submit = input.form?.querySelector('button[type=submit]') || root.querySelector('[data-s="check"]');
          (submit && !submit.disabled ? submit : root).focus({preventScroll:true});
          if (submit) submit.scrollIntoView({block:'nearest'});
        }
        return;
      }
      const digit = e.target.dataset.digit;
      if (!digit) return;
      reveal();
      const v = input.value;
      const cursor = keyPositions.get(input);
      const keep = cursor?.value === v && d.activeElement !== input;
      let start = keep ? cursor.at : input.selectionStart ?? v.length;
      let end = keep ? cursor.end ?? start : input.selectionEnd ?? start, next;
      if (digit === '±') {
        next = /^[-−]/.test(v) ? v.slice(1) : '-'+v.replace(/^\+/,'');
        start = next.length;
      } else {
        if (digit === '⌫' && start === end) start = Math.max(0,start-1);
        const insert = digit === '⌫' ? '' : digit;
        next = v.slice(0,start)+insert+v.slice(end);
        start += insert.length;
      }
      if (next.length > input.maxLength || (next.match(/\./g)||[]).length>1) return;
      // Replacing a selected digit with itself still consumes that selection.
      // The following key should append, without reporting a spurious edit.
      if (next === v) {
        input.setSelectionRange(start,start);
        keyPositions.set(input,{value:v,at:start});
        return;
      }
      input.value = next;
      input.setSelectionRange(start,start);
      keyPositions.set(input,{value:next,at:start});
      input.dispatchEvent(new Event('input',{bubbles:true}));
    };
    root.addEventListener('focusin',select);
    root.addEventListener('click',select,true);
    root.addEventListener('keydown',shortcut);
    w.addEventListener('resize',resize);
    w.visualViewport?.addEventListener('resize',resize);
    const observer = new MutationObserver(records=>{
      if (records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1 && n!==pad &&
        (n.matches(selector) || n.querySelector(selector))))) sync();
    });
    observer.observe(root,{childList:true,subtree:true});
    sync();
    return () => {
      observer.disconnect(); root.removeEventListener('focusin',select);
      root.removeEventListener('click',select,true); read.remove(); pad.remove();
      root.removeEventListener('keydown',shortcut); cancelAnimationFrame(frame); cancelAnimationFrame(rotation);
      w.removeEventListener('resize',resize);
      w.visualViewport?.removeEventListener('resize',resize);
    };
  }
  w.MiraViews = {install};
})(window,document);
