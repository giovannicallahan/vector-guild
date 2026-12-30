/* Read only. Every figure is derived from a validated notebook page. The
   existing dossiers remain authoritative for complete logs and backups. */
(function (w) {
  'use strict';
  const E = v => w.FieldVisuals.esc(String(v));
  const label = (n,unit) => n+' '+unit+(n===1?'':'s');
  const date = time => new Date(time).toLocaleDateString(undefined,{month:'short',day:'numeric'});
  const compare = (a,b,x,y) =>
    '<div class="mv-read"><div>'+E(a)+'<strong>'+E(x)+'</strong></div><span aria-hidden="true">→</span>'+
    '<div>'+E(b)+'<strong>'+E(y)+'</strong></div></div>';
  const detail = (heading,entries) => entries.length ? '<details><summary>'+E(heading)+'</summary><ol>'+
    entries.map(entry=>'<li>'+E(entry)+'</li>').join('')+'</ol></details>' : '';
  function station(log) {
    const runs = log.history, last = runs.at(-1);
    if (!last) return '<p>Your program is ready for its first test.</p>';
    const f = last.frames.find(x=>!x.ok) || last.frames[0], pump = f.kind==='sensor';
    const prev = runs.slice(0,-1).reverse().find(r=>r.frames[0].raw===f.raw && r.frames[0].delta===f.delta);
    const failed = runs.slice(0,-1).find(r=>r.frames.some(x=>!x.ok));
    const instead = f.ok && failed ? 'Corrected · ' : '';
    let pair, text;
    if (pump) {
      const reading = r => typeof r.actual==='string' ? JSON.stringify(r.actual) : r.actual+' mL';
      pair = prev ? compare('Earlier command','Latest command',reading(prev.frames[0]),reading(f)) :
        compare('Sensor text','Pump command',JSON.stringify(f.raw),reading(f));
      const source = f.before+' mL × '+label(f.delta,'bed')+' = '+f.expected+' mL. ';
      text = source+(f.ok ? 'Sprig delivered the requested dose in all '+last.frames.length+' tests.' : w.SprigStations.explain(f));
    } else {
      pair = compare('Saved shoots','Live shoots',f.saved,f.actual);
      text = f.ok ? 'The record kept the original count. Only the live count changed when '+label(f.delta,'shoot')+' appeared.' :
        w.SprigStations.explain(f);
    }
    const rows = runs.map(r=>(r.frames.every(x=>x.ok)?'Passed':'Revise')+' · '+w.SprigStations.describe(r.frames.find(x=>!x.ok)||r.frames[0]));
    return pair+'<p>'+E(instead+text)+'</p>'+detail(label(runs.length,'run')+' · Compare results',rows);
  }
  function observations(m,p) {
    if (p.station) return station(p.station);
    if (p.genesis) {
      const rows = w.Greenhouse.summary(p.genesis);
      const runs = p.genesis.history.at(-1)?.runs;
      if (!runs) return '<p>Your rule is ready to test.</p>';
      const f = runs.find(r=>!r.success) || runs[0];
      return compare('Initial tank','Remaining',f.water+' L',w.Greenhouse.fmt(f.remaining)+' L')+
        '<p>'+E(label(f.beds,'bed')+' · '+w.Greenhouse.labels(f).join(', ')+' L. '+
        (f.success?'The water was shared equally.':'Try another dose and compare the readings.'))+'</p>'+
        detail('Delivery log',rows);
    }
    if (p.lab?.length) {
      const model = w.Expeditions.get(m.id);
      const a = p.lab.map(r=>model.verify(m.id,r));
      const before = a.slice(0,-1).find(r=>!r.ok);
      return (before ? compare('First miss','Latest test','Revise',a.at(-1).ok?'Passed':'Revise') : '')+
        '<p>'+E(a.at(-1).summary)+'</p>'+detail(label(a.length,'run'),a.slice(0,-1).map(r=>r.summary));
    }
    if (!p.prediction) return '<p>Make a prediction or try the experiment to record your first observation.</p>';
    if (typeof m.experiment !== 'function') return '';
    const now = m.experiment(p.application || p.values)?.rows || [];
    const previous = m.experiment(p.pinned || w.FieldRecords.initial(m).values)?.rows || [];
    const changed = now.find(row=>previous.some(r=>r[0]===row[0] && r[1]!==row[1]));
    const prior = changed && previous.find(r=>r[0]===changed[0]);
    return (prior ? '<p>'+E(prior[0])+'</p>'+compare(p.pinned?'Pinned':'Initial',p.application?'Recorded':'Current',prior[1],changed[1]) : '')+
      detail('Recorded readings',now.map(r=>r.join(' · ')));
  }
  function attempts(m,p) {
    if (!p.checks.length) return '';
    const rows = p.checks.map((check,i)=>{
      const task = w.FieldRecords.task(m,check);
      const corrections = check.passed && p.checks.slice(0,i).some(c=>
        !c.passed && c.phase===check.phase && c.round===check.round);
      const result = corrections ? 'Corrected' : check.passed ? 'Correct' : 'Try again';
      const answers = task.questions.map((q,j)=>{
        const given = q.options ? q.options[check.answers[j]] : [check.answers[j],q.unit].filter(Boolean).join(' ');
        return q.ask+' '+given+' · '+(check.results[j]?'Correct':q.diagnosis?.[given] || q.clue || 'Review');
      });
      return result+' · '+(check.assisted?'Practice':'Independent')+' · '+answers.join(' / ');
    });
    return detail(label(rows.length,'attempt')+' · Answers and feedback',rows)+
      (p.due ? '<p>Review '+(p.due<=Date.now()?'due':date(p.due))+'</p>' : '');
  }

  function show(ctx,{next,last,paths,target,arrow}) {
    const {root,courses,notes,field,records,S,defs} = ctx;
    const entries = [], used = new Set();
    function add(item) {
      if (!item || used.has(item.href)) return;
      used.add(item.href); entries.push(item);
    }
    const recorded = item => item && (item.stat ? S.db.state().pages[item.stat] :
      item.m ? item.db.page(item.m)?.prediction : records()[item.href.split('/')[1]]);
    // The lesson last open comes first, even once Continue has moved past it.
    for (const item of [last,next]) if (recorded(item)) add(item);
    const all = [...w.CourseCatalog.map(p=>courses.get(p.id)?.db),paths.db,notes];
    for (const db of all.filter(db=>db?.last()&&!db.locked()).sort((a,b)=>b.lastAt()-a.lastAt())) {
      const m = db.last();
      add(target(m.pathway?'#project/'+m.slug:(db===notes?'#field/':'#study/')+m.id,paths));
    }
    if (S.current()) add(target('#city/'+S.current()));
    for (const def of defs) if (records()[def.id]) add(target('#lesson/'+def.id));
    const stars = S.stars()+courses.stars()+field.stars(notes)+defs.filter(def=>records()[def.id]?.discovery).length;
    const heading = root.querySelector('h1');
    heading.textContent = 'Field Journal';
    const header = d => '<div class="mv-kicker">'+E(d)+'</div>';
    const link = (item,label) => '<a class="mv-return" href="'+E(item.href)+'">'+E(label)+arrow+'</a>';
    const planet = entry => entry?.m && !entry.m.pathway && entry.m.id.startsWith('U06-P01-');
    const art = item => '<div class="mv-art" aria-hidden="true"><svg viewBox="0 0 300 240">'+
      '<circle cx="150" cy="117" r="105" stroke-dasharray="1 5"/><circle cx="150" cy="117" r="98" stroke-dasharray="85 30 25 63"/>'+
      '<path d="M23 117h40m174 0h40M150 0v27m0 171v34"/><circle cx="51" cy="117" r="4"/><circle cx="249" cy="117" r="4"/></svg>'+
      '<img src="'+E(planet(item)?'stem/genesis/basil.webp':item?.art||'orbit/surveyor.webp')+'" alt=""></div>';
    function render(item) {
      if (!item && w.GenesisEcho && w.EchoNotebook && w.MiraEcho) {
        const echo=w.EchoNotebook.open(ctx.storage).snapshot();
        if (echo.trials.length) {
          const {f,result,done}=echo,forecast=echo.index&&!result;
          const radius=n=>+n.toFixed(2)+' light-days';
          const readings=forecast ?
            compare('Measured · Day '+f.day,'Forecast · Day '+f.end,radius(w.GenesisEcho.radius(f.day,f.depth)),radius(echo.setting)) :
            compare('Model radius','Measured radius',radius(result.model),radius(result.actual));
          return art({art:'orbit/surveyor.webp'})+'<div>'+header('Afterlight · '+f.name)+
            '<h2>'+(forecast?'Your forecast in progress':done?'A light echo in your Journal':'Your telescope readings')+'</h2>'+
            readings+'<p>Day '+(result?.day??echo.epoch)+' · '+label(echo.trials.length,'observation')+' · '+label(echo.archive.length,'postcard')+
            '. Stars and seals are tracked separately.</p>'+
            (done?link({href:w.MiraEcho.postcardHref(result)},'Reopen your postcard'):
              link({href:'#echo'},w.MiraEcho.resumeLabel(echo)))+'</div>';
        }
      }
      const begun = !item && ctx.recorded();
      if (!item) return art(next)+'<div>'+header(begun?'Suggested investigation':'First investigation')+
        '<h2>'+(begun?'Take another reading':'Collect your first reading')+'</h2>'+
        '<p>'+(begun?'Your earlier records are kept in the notebooks below.':'Test an idea in the Lab. Your observations and corrections will appear here.')+'</p>'+
        (next?link(next,next.title):'<a href="#menu">Browse the planet list</a>')+'</div>';
      let result = '', notesHref, action = 'Resume investigation', name = item.note;
      if (item.stat) {
        const p = S.db.state().pages[item.stat];
        result = compare('Recorded attempts','Correct',p.evidence.length,p.evidence.filter(x=>x.correct).length)+
          '<p>'+E(w.StatLessons.catalog[item.stat].objective)+'</p>';
        if (p.earned) { name+=' · ★ Earned'; action='Revisit investigation'; }
      } else if (item.m) {
        const {m,db,c} = item, p = db.page(m);
        notesHref = m.pathway?'#project-notes':c?'#dossier/'+c.p.id:'#field-notes';
        if (m.pathway && w.FieldRecords.defended(p)) name+=' · ✦ Defended';
        else if ((m.rubric||m.pathway)&&p.mastered&&!w.FieldRecords.defended(p)) name+=' · Defense due';
        else if (p.mastered) name+=' · ★ Earned';
        result = observations(m,p)+attempts(m,p);
        if (p.phase==='done') action='Revisit investigation';
        else if (planet(item)) action='Return to Sprig';
      } else {
        const record = records()[item.href.split('/')[1]];
        result = '<p>'+E(label(record.evidence.length,'attempt')+(record.discovery?' · ★ Earned':''))+'</p>';
      }
      return art(item)+'<div><div class="mv-log-head">'+header(name)+
        (notesHref?'<a href="'+E(notesHref)+'">Full log ›</a>':'')+'</div><h2>'+E(item.title)+'</h2>'+
        result+link(item,action)+'</div>';
    }
    const related = entries[0]?.c?.locations?.filter(site=>site.m && site.id!==entries[0].m.id &&
      entries[0].c.unlocked(site.id)).slice(0,3).map(site=>courses.lesson(site.id)) || [];
    const recommendations = related.length ? '<section class="mv-related"><h2>Related investigations</h2>'+
      related.map(item=>'<a href="'+E(item.href)+'">'+E(item.title)+' ›</a>').join('')+'</section>' : '';
    const recent = entries.length>1 ? '<label class="mv-records">View notes<select>'+
      entries.map((item,i)=>'<option value="'+i+'">'+E(item.title)+'</option>').join('')+'</select></label>' : '';
    heading.insertAdjacentHTML('afterend','<section class="mv-journal">'+recent+
      '<div class="mv-highlight">'+render(entries[0])+'</div>'+
      '<div class="mv-totals"><a href="#history">★ '+E(label(stars,'discovery star'))+'</a>'+
      '<a href="#project-notes">✦ '+E(label(paths.total(),'project seal'))+'</a><a href="#review">Review ›</a></div></section>'+recommendations);
    const choose = root.querySelector('.mv-records select');
    if (choose) choose.onchange = () => {
      const panel = root.querySelector('.mv-highlight');
      panel.innerHTML = render(entries[choose.selectedIndex]);
      const title = panel.querySelector('h2');
      title.tabIndex = -1; title.focus({preventScroll:true});
    };
  }
  w.MiraJournal = {show};
})(window);
