/* Mira’s Cosmos home view: the page the wormhole intro leads into. A welcome, one "start/continue" button, a grid of
   realm cards with a turning 3D icon each, a closed drop-down for realms that are not built yet, and a details
   panel (bottom sheet on a phone, side panel on a wide screen) with the parts of a realm and its Enter buttons.
   Reads window.VG_REALMS (realms/registry.js) and window.VGSave (save-store.js). Classic script, no network.
   window.VGHome = { mount(container, opts), unmount(), refresh(), back(), isOpen() }
     opts: realms, save, three (pass null for no 3D), reducedMotion, onEnter(href),
           actions: [{label, onClick | href, place: 'top' | 'foot', className, setup(button)}]  extra buttons
           (Collection, backup). setup is called once with the new button, so the host can draw into
           it (the collection chip) or keep it to hide later. Footer actions are quiet text links; kind 'backup'
           also shows the backup reminder there (one line and a button, never a pop-up) when it is due.
   The Practice card (4.4) is one card for everything that revisits solved work: the day's state, two buttons
   ("Daily review · 3" from daily.js and "Quick run · 5" from run.js, each played inside the card) and the topics to
   revisit (shell/review.js) as one line that opens a list.
     back() closes the details panel and returns true, or returns false when none is open; isOpen() says which.
   Mission counts come from the registry (part.missions); nothing here knows how many there are.
   The pure helpers touch no DOM and no three.js; qa/home.test.js runs them under Node.
   The card wording and soft-lock logic are a copy of shell/shell.js (cardModel, softLock, renderRealm): keep them in step. */
(function(root){
'use strict';

/* ---------- Pure logic (copied from shell.js) ---------- */
function safeSlice(getSlice,id){try{var s=getSlice(id);return s&&typeof s==='object'?s:null}catch(e){return null}}
function solvedCount(slice,total){
  if(!slice||!Array.isArray(slice.solved))return 0;
  var seen={},n=0;
  slice.solved.forEach(function(id){if(typeof id==='string'&&!Object.prototype.hasOwnProperty.call(seen,id)){seen[id]=1;n++}});
  return total>0?Math.min(n,total):n;
}
function progressText(solved,total){
  if(!(total>0))return solved+' solved';
  return solved+' / '+total+' solved'+(solved>=total?' · complete':'');
}
function enterHref(id){return 'realm.html?realm='+encodeURIComponent(id)}
/* A pack with practice missions lists its learn missions in `learn` (registry.js). Practice is optional and its ids
   end in a letter (q07b), so such a part is learned once that many other missions are solved. */
function learnedAll(part,slice){
  var need=part.learn|0;if(!(need>0)||!slice||!Array.isArray(slice.solved))return false;
  var seen={},n=0;
  slice.solved.forEach(function(id){if(typeof id==='string'&&!/\d[a-z]$/.test(id)&&!Object.prototype.hasOwnProperty.call(seen,id)){seen[id]=1;n++}});
  return n>=need;
}
function partInfo(part,getSlice){
  var ready=part.status==='ready'&&!!part.id,total=ready?Math.max(0,part.missions|0):0,
      solved=ready?solvedCount(safeSlice(getSlice,part.id),total):0;
  return {id:part.id,name:part.name||part.id,ready:ready,solved:solved,total:total,
    finished:ready&&total>0&&solved>=total,learned:ready&&learnedAll(part,safeSlice(getSlice,part.id)),started:solved>0,
    text:ready?progressText(solved,total):'Not built yet',href:ready?enterHref(part.id):null};
}
function nodeParts(node,getSlice){return (node.parts||[]).map(function(p){return partInfo(p,getSlice)})}
function nodeUnfinished(node,getSlice){return nodeParts(node,getSlice).some(function(p){return p.ready&&!p.finished&&!p.learned})}
function joinNames(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
/* Optional preparation, with a link to the earlier realm. */
function softLock(node,realms,getSlice){
  var byId={};(realms||[]).forEach(function(r){byId[r.node]=r});
  var missing=(node.needs||[]).map(function(id){return byId[id]}).filter(function(r){return r&&nodeUnfinished(r,getSlice)});
  if(!missing.length)return {locked:false,missing:[],sentence:'',goName:'',goHref:''};
  var first=missing[0],target=nodeParts(first,getSlice).filter(function(p){return p.ready&&!p.finished&&!p.learned})[0];
  return {locked:true,missing:missing.map(function(r){return r.node}),
    sentence:node.name+' builds on '+joinNames(missing.map(function(r){return r.name}))+'.',
    goName:first.name,goHref:target.href};
}
function hasProgress(realms,getSlice){
  return (realms||[]).some(function(r){return (r.parts||[]).some(function(p){
    if(p.status!=='ready'||!p.id)return false;
    var s=safeSlice(getSlice,p.id);return !!s&&(solvedCount(s,0)>0||(+s.xp||0)>0)})});
}
function cardModel(node,realms,getSlice){
  var parts=nodeParts(node,getSlice),anyReady=parts.some(function(p){return p.ready}),
      lock=anyReady?softLock(node,realms,getSlice):softLock({name:node.name,needs:[]},realms,getSlice),
      startHere=!(node.needs&&node.needs.length)&&!hasProgress(realms,getSlice);
  return {id:node.node,name:node.name,learn:node.learn||'',world:node.world||'',tag:startHere?'Start here':'Realm',startHere:startHere,
    single:parts.length===1,parts:parts,lock:lock,enterLabel:lock.locked?'Explore':'Enter realm',
    ready:anyReady,started:parts.some(function(p){return p.started})};
}

/* ---------- Pure logic (home only) ---------- */
function isReady(node){return !!node&&(node.parts||[]).some(function(p){return p.status==='ready'&&!!p.id})}
/* Realms with something to play go in the grid; the rest go in the closed drop-down. Registry order is kept. */
function splitRealms(realms){
  var ready=[],coming=[];
  (realms||[]).forEach(function(r){(isReady(r)?ready:coming).push(r)});
  return {ready:ready,coming:coming};
}
function moreTitle(n){return 'More realms on the way ('+n+')'}
/* One short line under a card's name. A registry entry may carry its own `short`; unknown realms use the start of `learn`. */
var SHORT={found:'Numbers, equations and graphs',alg:'Vectors and matrices',calc:'Change, and how it adds up',prob:'Chance and predictions',stat:'Samples and evidence',
  logic:'Valid arguments and proof',disc:'Counting and arrangements',diff:'How things evolve over time',num:'Primes and networks',
  anal:'Why calculus works',topo:'Shapes that stretch and bend',phys:'Motion, energy and fields'};
function shortLine(node){
  if(node&&typeof node.short==='string'&&node.short)return node.short;
  if(node&&Object.prototype.hasOwnProperty.call(SHORT,node.node))return SHORT[node.node];
  var s=String(node&&node.learn||'').split(/[:.]/)[0].trim();
  return s.length>44?s.slice(0,42).replace(/\s+\S*$/,'')+'…':s;
}
/* Solved and total over the ready parts of one card model. */
function nodeProgress(model){
  var solved=0,total=0;
  (model.parts||[]).forEach(function(p){if(p.ready){solved+=p.solved;total+=p.total}});
  return {solved:solved,total:total,text:progressText(solved,total)};
}
/* Keep full totals in the details panel. The grid shows the work done so far. */
function solvedText(n){return n+(n===1?' mission':' missions')+' solved'}
function cardStatus(model){
  if(!model.ready)return 'Not built yet';
  if(model.startHere&&!model.started)return 'Start here';
  var p=nodeProgress(model);
  if(!p.solved)return 'Explore';
  return p.total&&p.solved>=p.total?'Complete':solvedText(p.solved);
}
/* The last mission opened wins, even if the player has not solved a mission yet. A finished realm falls through
   to the same selection used by older saves: most progress among the unfinished parts, then the next new one.
   Only the realm can resolve the mission against its actual prerequisites. Never put saved text into a URL. */
function continueTarget(realms,getSlice,resume){
  var list=[],recent=null;
  (realms||[]).forEach(function(r){(r.parts||[]).forEach(function(p){
    var i=partInfo(p,getSlice);if(!i.ready)return;
    var s=safeSlice(getSlice,p.id),c={info:i,node:r,short:p.ach&&p.ach.short,active:i.started||(!!s&&(+s.xp||0)>0),order:list.length};
    list.push(c);
    if(!resume||resume.realm!==p.id||i.finished||typeof resume.mission!=='string')return;
    var q=/^q(\d{2,4})([b-d]?)$/.exec(resume.mission);
    if(!q||+q[1]<1||+q[1]>(p.learn||i.total))return;
    c.inProgress=!(s&&Array.isArray(s.solved)&&s.solved.indexOf(resume.mission)!==-1);
    if(!i.learned||(q[2]&&c.inProgress))recent=c;
  })});
  if(!list.length)return null;
  function out(kind,c){return {kind:kind,id:c.info.id,node:c.node.node,name:c.info.name,href:c.info.href+'&resume=1',
    inProgress:!!c.inProgress,solved:c.info.solved,finished:c.info.finished,
    label:(kind==='start'?'Start first mission':'Continue in '+(c.short||c.info.name))}}
  function bySolved(a,b){return b.info.solved-a.info.solved||a.order-b.order}
  function done(c){return c.info.finished||c.info.learned}
  if(recent)return out('continue',recent);
  var open=list.filter(function(c){return c.active&&!done(c)}).sort(bySolved);
  if(open.length)return out('continue',open[0]);
  if(list.some(function(c){return c.active})){
    var next=list.filter(function(c){return !done(c)})[0]||
      list.filter(function(c){return !c.info.finished}).sort(bySolved)[0];
    return out('continue',next||list.slice().sort(bySolved)[0]);
  }
  return out('start',list.filter(function(c){return !(c.node.needs&&c.node.needs.length)})[0]||list[0]);
}

/* The Practice card at rest, from VGDaily.state() and VGRun.state() (either may be null when its script did not
   load or the real save store is missing) and the number of topics to revisit. */
function practiceView(daily,run,revisit){
  var d=daily&&daily.status,r=run&&run.status,n=revisit|0,out={show:false,locked:false,line:'',note:'',streak:'',
    dailyShown:false,dailyLabel:'',dailyName:'',runShown:false,runLabel:'',runName:'',need:0};
  if(!d&&!r){out.show=n>0;return out}
  var problems=daily&&daily.problems||3,max=run&&run.max||5;
  out.locked=(!d||d.state==='locked')&&(!r||r.locked);
  out.need=Math.max(d&&d.state==='locked'?d.need:0,r&&r.locked?r.need:0);
  if(d&&(d.streak||d.best))out.streak='Review streak '+d.streak+(d.best>d.streak?' · best '+d.best:'');
  if(out.locked){out.show=n>0;out.line='Practice opens after 3 solved missions: a short daily review and quick runs.';return out}
  out.show=true;
  if(d){
    if(d.state==='ready'){
      out.dailyShown=true;
      out.dailyLabel=d.progress?'Daily review · '+(problems-d.progress)+' left':'Daily review · '+problems;
      out.dailyName=d.progress?'Continue daily review, '+(problems-d.progress)+' left':'Daily review, '+problems+' problems';
      out.line=d.progress?'Today’s review: '+d.progress+' of '+problems+' done.':'Today’s review: '+problems+' problems with fresh numbers, '+(daily.per||5)+' stardust for each right answer.';
      if(d.resting)out.line+=' Yesterday was a rest day; your streak is safe.';
    }else if(d.state==='done')out.line='Today’s review is done. New problems tomorrow.';
    else if(d.state==='clock')out.line='The daily review opens again once this device’s date passes your last review.';
  }
  if(r&&!r.locked){
    out.runShown=true;out.runLabel='Quick run · '+max;out.runName='Quick run, '+max+' problems';
    out.note=(r.bonus?'Quick run: get '+(run.need||Math.ceil(max*3/5))+' of '+max+' right for '+(run.dust||10)+' stardust today.':'Quick run: today’s stardust is yours. Runs are unlimited.')+
      (r.best?' Best clean run '+clockText(r.best.ms)+'.':'');
  }
  return out;
}
/* Free play and quick methods are detours from the first missions: shown once the player has solved a few. */
var DETOURS_AFTER=3;
function showDetours(solved){return (solved|0)>=DETOURS_AFTER}
/* The hero's line under the next mission's title: "Lesson 19 · Coordinates in the plane" (no ids like "Q19"). */
function lessonLine(id,topic){
  var m=/^q0*([0-9]+)$/.exec(String(id||'')),t=String(topic||'');
  return m?'Lesson '+m[1]+(t?' · '+t:''):t;
}
function clockText(ms){var t=Math.max(0,Math.floor((+ms||0)/1000)),m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s}
/* The footer's backup reminder: due after 15 solves with no backup in the last 7 days (VGSave.backupInfo). */
function backupLine(info,now){
  if(!info||!info.due)return '';
  var t=isFinite(now)?now:Date.now(),days=info.last?Math.floor((t-info.last)/86400000):-1;
  return 'Back up your progress · last backup: '+(days<0?'never':days===0?'today':days===1?'yesterday':days+' days ago');
}
var Logic={showDetours:showDetours,lessonLine:lessonLine,practiceView:practiceView,backupLine:backupLine,clockText:clockText,nextLesson:nextLesson,solvedCount:solvedCount,progressText:progressText,enterHref:enterHref,partInfo:partInfo,softLock:softLock,hasProgress:hasProgress,
  cardModel:cardModel,isReady:isReady,splitRealms:splitRealms,moreTitle:moreTitle,shortLine:shortLine,nodeProgress:nodeProgress,
  cardStatus:cardStatus,continueTarget:continueTarget};
if(typeof module==='object'&&module&&module.exports)module.exports=Logic;
if(typeof window==='undefined'||typeof document==='undefined')return;

/* ---------- Page ---------- */
var COLORS={amber:0xffbf5e,cyan:0x8cddd4,violet:0xb69cff,warn:0xff9466,lime:0xd4f36a},INK=0xedf0dd,TAU=Math.PI*2;
function colorName(c){return Object.prototype.hasOwnProperty.call(COLORS,c)?c:'cyan'}
/* Each realm has a colour of its own, the same as on its page (feel.css, html[data-node]); a realm not listed here keeps its registry colour. */
var REALM_HEX={found:'#ffbd55',alg:'#5fd9ff',calc:'#bda0ff',prob:'#71edfa',stat:'#ff93bd',logic:'#ffe066',disc:'#ff9c6b',diff:'#66e8a6',num:'#8fb6ff',anal:'#57e6d2',topo:'#f29bf2',phys:'#ff8f86'};
function realmHex(r){return Object.prototype.hasOwnProperty.call(REALM_HEX,r.node)?REALM_HEX[r.node]:''}
function realmCss(r){return realmHex(r)||'var(--'+colorName(r.color)+')'}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function bar(solved,total){var b=el('div','vg-bar'),s=el('span');b.setAttribute('aria-hidden','true');s.style.width=(total>0?Math.round(100*solved/total):0)+'%';b.appendChild(s);return b}

/* Flat glyphs: shown when WebGL is missing or its context is lost, and in the details panel. Static strings only. */
var GLYPHS={
 found:'<path d="M24 4 41.3 14v20L24 44 6.7 34V14Z"/><path d="M24 4 12 30h24ZM6.7 14 12 30M41.3 14 36 30M24 44 12 30M24 44l12-14M6.7 34 12 30M41.3 34 36 30"/>',
 alg:'<path d="M8 38 16 10h24l-8 28ZM12 24h24M20 38l8-28"/>',
 calc:'<path d="M6 42V6M6 42h38" opacity=".6"/><path d="M6 34c8 0 8-22 16-22s8 18 20 12"/>',
 prob:'<rect x="6" y="6" width="36" height="36" rx="6"/><circle cx="15" cy="15" r="2"/><circle cx="24" cy="24" r="2"/><circle cx="33" cy="33" r="2"/>',
 stat:'<path d="M4 40h40" opacity=".6"/><path d="M4 38c10 0 12-28 20-28s10 28 20 28"/><path d="M24 10v30" stroke-dasharray="2 3"/>',
 logic:'<path d="M24 5 44 40H4Z"/><path d="m24 19 7 9-7 9-7-9Z"/>',
 disc:'<path d="M10 12 30 8l10 18-18 14L8 30ZM10 12l12 28M30 8l-8 32M10 12l30 14"/><g fill="currentColor"><circle cx="10" cy="12" r="2.6"/><circle cx="30" cy="8" r="2.6"/><circle cx="40" cy="26" r="2.6"/><circle cx="22" cy="40" r="2.6"/><circle cx="8" cy="30" r="2.6"/></g>',
 diff:'<path d="M24 24c0-3 4-3 4 0 0 5-8 5-8 0 0-8 12-8 12 0 0 11-16 11-16 0 0-14 20-14 20 0 0 17-24 17-24 0"/>',
 num:'<g fill="currentColor" stroke="none"><circle cx="24" cy="24" r="2"/><circle cx="30" cy="21" r="2"/><circle cx="27" cy="31" r="2"/><circle cx="18" cy="28" r="2"/><circle cx="18" cy="18" r="2"/><circle cx="28" cy="12" r="2"/><circle cx="38" cy="19" r="2"/><circle cx="37" cy="32" r="2"/><circle cx="26" cy="40" r="2"/><circle cx="13" cy="37" r="2"/><circle cx="8" cy="24" r="2"/><circle cx="12" cy="10" r="2"/><circle cx="41" cy="8" r="2"/></g>',
 anal:'<circle cx="24" cy="20" r="14"/><ellipse cx="24" cy="20" rx="14" ry="5"/><ellipse cx="24" cy="39" rx="20" ry="5" opacity=".6"/>',
 topo:'<ellipse cx="24" cy="24" rx="20" ry="12"/><path d="M13 22c5 6 17 6 22 0M17 25c3-4 11-4 14 0"/>',
 phys:'<ellipse cx="24" cy="24" rx="20" ry="8"/><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(120 24 24)"/><circle cx="24" cy="24" r="2.6" fill="currentColor"/>',
 _:'<path d="M24 4 43 18 36 41H12L5 18ZM24 4v14M43 18 24 18 5 18M24 18 12 41M24 18l12 23"/>'
};
function glyph(node){
  var s=el('span','vgh-glyph');s.setAttribute('aria-hidden','true');
  s.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" focusable="false">'+
    (Object.prototype.hasOwnProperty.call(GLYPHS,node)&&node!=='_'?GLYPHS[node]:GLYPHS._)+'</svg>';
  return s;
}

var S=null; /* everything one mount owns; null when not mounted */

/* During one refresh each realm's slice is read from the save once (S.memo); outside a refresh, every read is fresh. */
function getSlice(id){
  if(!S||typeof S.save.realm!=='function')return null;
  if(S.memo&&Object.prototype.hasOwnProperty.call(S.memo,id))return S.memo[id];
  var v=S.save.realm(id);if(S.memo)S.memo[id]=v;return v;
}
function totalXp(){try{return typeof S.save.totalXp==='function'?(+S.save.totalXp()||0):0}catch(e){return 0}}
function on(target,type,fn,opt){target.addEventListener(type,fn,opt);S.off.push(function(){target.removeEventListener(type,fn,opt)})}
function go(a){
  /* Enter links are real links; a host that passes onEnter takes the navigation over. */
  a.addEventListener('click',function(e){if(S&&typeof S.onEnter==='function'){e.preventDefault();S.onEnter(a.getAttribute('href'))}});
  return a;
}
function link(cls,text,href,label){var a=el('a',cls,text);a.href=href;if(label)a.setAttribute('aria-label',label);return go(a)}

function buildModels(){S.models={};S.realms.forEach(function(r){S.models[r.node]=cardModel(r,S.realms,getSlice)})}

/* ---------- Cards ---------- */
function makeCard(r){
  var ready=isReady(r),li=el('li','vgh-cell'),c=el(ready?'button':'div','vgh-card'+(ready?'':' is-soon'));
  c.style.setProperty('--realm',realmCss(r));
  if(ready){c.type='button';c.setAttribute('aria-haspopup','dialog');c.addEventListener('click',function(){openPanel(r.node)})}
  var icon=el('span','vgh-icon');icon.setAttribute('aria-hidden','true');icon.appendChild(glyph(r.node));c.appendChild(icon);
  c.appendChild(el('span','vgh-name',r.name));
  c.appendChild(el('span','vgh-line',shortLine(r)));
  var status=el('span','vgh-status'),barHost=el('span','vgh-barhost'),mastery=el('span','vgh-mastery');mastery.hidden=true;
  c.appendChild(status);c.appendChild(barHost);c.appendChild(mastery);
  li.appendChild(c);
  S.cards[r.node]={node:r,el:c,icon:icon,status:status,barHost:barHost,mastery:mastery,ready:ready};
  return li;
}
function updateCard(id){
  var c=S.cards[id],m=S.models[id],text=cardStatus(m),p=nodeProgress(m),medals=masteryText(c.node),key=text+'|'+p.solved+'|'+p.total+'|'+medals;
  if(c.key===key)return; /* unchanged: leave the bar alone so it does not fill in again on every refresh */
  c.key=key;
  c.status.textContent=text;
  c.el.classList.toggle('is-start',text==='Start here');
  c.barHost.textContent='';
  if(c.ready&&p.solved)c.barHost.appendChild(bar(p.solved,p.total));
  c.mastery.textContent=medals?'Mastery: '+medals:'';c.mastery.hidden=!medals;
}
/* Visible mastery (mastery.js): bronze, silver and gold over the realm's ready parts, '' when nothing is learned. */
function masteryText(r){
  var M=root.VGMastery;if(!M||!r||!c0(r.parts))return '';
  var t={gold:0,silver:0,bronze:0};
  r.parts.forEach(function(p){if(!p||p.status!=='ready'||!p.id)return;var c=M.fromSlice(safeSlice(getSlice,p.id),M.perConcept(p));t.gold+=c.gold;t.silver+=c.silver;t.bronze+=c.bronze});
  return M.countText(t);
}
function c0(a){return Array.isArray(a)&&a.length>0}
/* Match the order used by next() on the selected realm page. A saved practice
   bookmark has the same concept as its parent, but a different mission title. */
function nextLesson(catalog,target,slice,resume){
  if(!catalog||!target||target.finished||!Array.isArray(catalog[target.id]))return null;
  var done=new Set(slice&&Array.isArray(slice.solved)?slice.solved:[]);
  var available=catalog[target.id].filter(function(row){
    return !done.has(row[0])&&row[3].every(function(id){return done.has(id)});
  });
  if(target.inProgress&&resume&&resume.realm===target.id){
    if(!/^q[0-9]+$/.test(resume.mission))return null;
    var last=available.find(function(row){return row[0]===resume.mission});
    if(last)return last;
  }
  return available[0]||null;
}
/* The running combo (collection/core.js keeps it in the save), 0 when there is none. */
function comboNow(meta){var c=meta&&meta.combo;return c&&Number.isInteger(c.n)&&c.n>0?c.n:0}
/* The deck around the next mission: the realm's colour and shape, how far the player is, and the combo. */
function updateDeck(t,meta){
  var node=S.realms.filter(function(r){return r.node===t.node})[0],part=null,n=comboNow(meta);
  (S.models[t.node]?S.models[t.node].parts:[]).forEach(function(p){if(p.id===t.id)part=p});
  S.path.style.setProperty('--realm',realmCss(node));
  if(S.deckNode!==t.node){S.deckNode=t.node;S.deckArt.textContent='';S.deckArt.appendChild(glyph(t.node))}
  var key=t.id+'|'+t.solved;
  if(S.deckKey!==key){S.deckKey=key;S.deckBar.textContent='';if(part&&t.solved)S.deckBar.appendChild(bar(part.solved,part.total))}
  setCombo(n);
}
function setCombo(n){
  if(!S||!S.deckCombo)return;
  S.deckCombo.hidden=n<2||S.deckArt.hidden;
  S.deckCombo.textContent=n<2?'':'×'+n+' combo';
}
// Short voyages live outside the chapter catalogue. Fall back to an
// unfinished voyage for older saves that never stored a resume marker.
function voyageTarget(resume,fallback){
  var routes=root.MCVoyages,V=root.MCVoyage;
  if(!routes||!V)return null;
  var ids=resume?[resume.realm]:fallback?Object.keys(routes):[];
  for(var id of ids){
    if(!Object.prototype.hasOwnProperty.call(routes,id))continue;
    var p=V.read(id,{realm:getSlice}),n=p.next;
    if(resume){
      if(!/^v([1-9]|1[0-8])$/.test(resume.mission))continue;
      n=+resume.mission.slice(1)-1;
      if(p.has(n))n=p.next;
    }else if(!p.solved.length)continue;
    if(n<0||n>=p.total)continue;
    return {id:id,route:routes[id],n:n,count:p.solved.length,stage:V.stages[n%3],lesson:routes[id].lessons[Math.floor(n/3)]};
  }
  return null;
}
function updateHero(){
  var meta={};
  try{if(typeof S.save.meta==='function')meta=S.save.meta()||{}}catch(e){/* read-only fallback */}
  var t=continueTarget(S.realms,getSlice,meta.resume),first=t&&t.id==='found'&&!t.solved;
  var voyage=voyageTarget(meta.resume,t&&t.kind==='start');
  if(S.detours){var all=S.realms.reduce(function(n,r){return n+(S.models[r.node]?nodeProgress(S.models[r.node]).solved:0)},0);
    Object.keys(root.MCVoyages||{}).forEach(function(id){all+=solvedCount(safeSlice(getSlice,id),18)});
    S.detours.forEach(function(d){d.hidden=!showDetours(all)})}
  S.xp.textContent=String(totalXp());
  S.cta.hidden=S.campaign.hidden=S.kicker.hidden=S.ctaNote.hidden=!t;S.deckArt.hidden=!t;if(!t)S.deckCombo.hidden=true;
  if(voyage){
    S.cta.hidden=S.campaign.hidden=S.kicker.hidden=S.ctaNote.hidden=false;
    S.deckArt.hidden=S.deckCombo.hidden=true;
    S.deckKey=null;
    S.kicker.textContent=voyage.route.name+' · '+voyage.stage;
    S.title.textContent=voyage.lesson.title;
    S.lead.textContent=voyage.route.goal||voyage.route.brief;
    S.cta.textContent='Play';
    S.cta.setAttribute('aria-label','Play. '+voyage.lesson.title+' · '+voyage.stage);
    S.campaign.href='voyage.html?realm='+voyage.id;
    S.campaign.setAttribute('aria-label','View campaign for '+voyage.route.name);
    S.cta.href='voyage.html?realm='+voyage.id+'&mission=v'+(voyage.n+1);
    S.ctaNote.textContent=solvedText(voyage.count)+' in '+voyage.route.name;
    return;
  }
  if(!t){S.title.textContent='Welcome to Mira’s Cosmos';S.lead.textContent='Learn maths by building an outpost.';return}
  updateDeck(t,meta);
  S.kicker.textContent=first?(t.inProgress?'Foundations · In progress':'Foundations · Place value'):'Kepler outpost';
  S.title.textContent=first?'Power the supply crane':t.inProgress?'Mission in progress':t.finished?'Outpost complete':'Your next mission';
  S.lead.textContent=first?'The first shipment has landed. Help Mira count the rivets and get the crane moving.':
    t.finished?'You’ve solved every mission. Revisit any challenge to sharpen your skills.':
    t.inProgress?'Return to the mission you opened last. Mira can guide you through each step.':
    'Learn a new concept to build another part of your outpost. Practise a skill to earn a medal.';
  var next=nextLesson(root.VG_CATALOG,t,safeSlice(getSlice,t.id),meta.resume);
  if(!first&&next){
    S.kicker.textContent=t.name+' · '+(t.inProgress?'In progress':'Up next');
    S.title.textContent=next[2];
    S.lead.textContent=lessonLine(next[0],next[1]);
    if(t.id==='found'&&next[0]==='q02')S.lead.textContent='Add the shuttle delivery, then send the survey team its share.';
    if(t.id==='found'&&next[0]==='q03')S.lead.textContent='Stack the shelves and work out how much water the depot can hold.';
    if(t.id==='found'&&next[0]==='q04')S.lead.textContent='Fill boxes for cold storage. What will be left on the belt?';
  }
  S.cta.textContent='Play';S.cta.setAttribute('aria-label','Play. '+t.label);S.cta.href=t.href;
  S.campaign.href=enterHref(t.id);
  S.campaign.setAttribute('aria-label','View campaign for '+t.name);
  S.ctaNote.textContent=t.kind==='start'?'No maths experience needed.':t.solved?solvedText(t.solved)+' in '+t.name:'';
  var pv=S.practiceView;
  if(t.kind!=='start'&&pv&&pv.locked&&pv.need)S.ctaNote.textContent='Solve '+pv.need+' more mission'+(pv.need===1?'':'s')+' to unlock practice.';
  S.ctaNote.hidden=!S.ctaNote.textContent;
}

/* ---------- Practice card ---------- */
function buildPractice(main,extras){
  var pr=el('section','vgh-practice');pr.setAttribute('aria-labelledby','vgh-practice-title');pr.hidden=true;
  var rest=el('div','vgh-practice-rest'),head=el('div','vgh-practice-head'),h=el('h2',null,'Practice');h.id='vgh-practice-title';h.tabIndex=-1;
  S.pTitle=h;S.pStreak=el('span','vgh-practice-streak');head.appendChild(h);head.appendChild(S.pStreak);rest.appendChild(head);
  S.pWeek=el('div','vgh-practice-week');rest.appendChild(S.pWeek);
  S.pLine=el('p','vgh-practice-line');rest.appendChild(S.pLine);
  var acts=el('div','vgh-practice-actions');
  S.pDaily=el('button','vgh-pbtn is-daily');S.pDaily.type='button';S.pRun=el('button','vgh-pbtn is-run');S.pRun.type='button';
  acts.appendChild(S.pDaily);acts.appendChild(S.pRun);rest.appendChild(acts);
  S.pNote=el('p','vgh-practice-note');rest.appendChild(S.pNote);
  var revisit=el('div','vgh-practice-revisit');rest.appendChild(revisit);
  pr.appendChild(rest);S.pRest=rest;S.practice=pr;S.playing=null;
  /* daily.js and run.js play inside the card; at rest they draw nothing and the card above speaks for them. */
  S.daily=el('div','vgh-daily');S.run=el('div','vgh-run');S.daily.hidden=S.run.hidden=true;pr.appendChild(S.daily);pr.appendChild(S.run);
  main.appendChild(pr);
  if(root.VGReviewHome&&root.VG_CATALOG){try{S.review=root.VGReviewHome.mount(revisit,extras)}catch(e){S.review=null}}
  S.pDaily.addEventListener('click',function(){playPractice('daily')});
  S.pRun.addEventListener('click',function(){playPractice('run')});
  if(root.VGDaily&&typeof root.VGDaily.mount==='function'){try{root.VGDaily.mount(S.daily,{scope:'home',heading:'h2',embedded:true,onIdle:function(){practiceIdle('daily')}})}catch(e){}}
  if(root.VGRun&&typeof root.VGRun.mount==='function'){try{root.VGRun.mount(S.run,{heading:'h2',embedded:true,onIdle:function(){practiceIdle('run')}})}catch(e){}}
}
function updatePractice(){
  if(!S||!S.practice)return;
  var D=root.VGDaily,R=root.VGRun,ds=null,rs=null,n=0;
  try{ds=D&&typeof D.state==='function'?D.state():null}catch(e){ds=null}
  try{rs=R&&typeof R.state==='function'?R.state():null}catch(e){rs=null}
  try{n=S.review&&typeof S.review.count==='function'?S.review.count():0}catch(e){n=0}
  var v=S.practiceView=practiceView(ds,rs,n);
  if(S.playing)return; /* a review or a run is on screen: leave it as it is */
  S.practice.hidden=!v.show;
  S.pStreak.textContent=v.streak;S.pStreak.hidden=!v.streak;
  S.pLine.textContent=v.line;S.pLine.hidden=!v.line;
  S.pDaily.textContent=v.dailyLabel;S.pDaily.hidden=!v.dailyShown;
  /* Spoken names without the middle dot: "Daily review, 3 problems". */
  [[S.pDaily,v.dailyName],[S.pRun,v.runName]].forEach(function(p){
    try{if(p[1])p[0].setAttribute('aria-label',p[1]);else if(p[0].removeAttribute)p[0].removeAttribute('aria-label')}catch(e){}
  });
  S.pRun.textContent=v.runLabel;S.pRun.hidden=!v.runShown;
  S.pNote.textContent=v.note;S.pNote.hidden=!v.note;
  S.pWeek.textContent='';
  if(v.show&&!v.locked&&D&&typeof D.weekRow==='function'){try{var w=D.weekRow();if(w)S.pWeek.appendChild(w)}catch(e){}}
}
function playPractice(kind){
  if(!S||S.playing)return;
  var api=kind==='daily'?root.VGDaily:root.VGRun;if(!api||typeof api.start!=='function')return;
  S.playing=kind;S.pRest.hidden=true;
  api.start();
  requestDraw();
}
/* A review or a run went back to rest (finished, or it could not start): the card shows the day's state again. */
function practiceIdle(kind){
  if(!S||!S.practice)return;
  if(S.playing!==kind){if(!S.playing)updatePractice();return}
  S.playing=null;S.pRest.hidden=false;
  /* The review or run is over: the hidden frames that held other realms' problems are let go (daily.js). */
  try{if(root.VGDaily&&typeof root.VGDaily.release==='function')root.VGDaily.release()}catch(e){}
  updatePractice();
  var b=kind==='daily'?S.pDaily:S.pRun;
  try{(b&&!b.hidden?b:S.pTitle).focus({preventScroll:true})}catch(e){}
  requestDraw();
}
function updateBackup(){
  if(!S||!S.backupBox)return;
  var info=null;try{info=typeof S.save.backupInfo==='function'?S.save.backupInfo():null}catch(e){info=null}
  var line=backupLine(info);
  S.sky?.backupDue(!!line);
  S.backupText.textContent=line;S.backupBox.hidden=!line;if(S.backupQuiet)S.backupQuiet.hidden=!!line;
}

/* ---------- Details panel ---------- */
/* Same content and wording as renderRealm in shell.js. */
function renderPanel(){
  var m=S.models[S.open],r=S.cards[S.open].node,host=S.sheet;host.textContent='';
  host.style.setProperty('--realm',realmCss(r));
  var head=el('div','vgh-sheet-head'),ic=el('span','vgh-sheet-icon');ic.appendChild(glyph(r.node));head.appendChild(ic);
  head.appendChild(el('span','vg-eyebrow',m.tag));
  var x=el('button','vg-close','×');x.type='button';x.setAttribute('aria-label','Close');x.addEventListener('click',closePanel);head.appendChild(x);
  host.appendChild(head);
  var h=el('h2',null,m.name);h.id='vgh-sheet-title';h.tabIndex=-1;host.appendChild(h);
  if(m.learn)host.appendChild(el('p','vg-learn',m.learn));
  if(m.world)host.appendChild(el('p','vg-world','Out in the world: '+m.world));
  if(m.lock.locked)host.appendChild(el('p','vg-lock',m.lock.sentence));
  var actions=el('div','vg-actions');
  if(m.single){
    var p=m.parts[0];
    if(p.ready){host.appendChild(el('p','vg-progress',p.text));host.appendChild(bar(p.solved,p.total));
      var label=m.startHere&&!p.started?'Start here':m.enterLabel;actions.appendChild(link('vg-primary',label,p.href,label+': '+p.name))}
    else host.appendChild(el('p','vg-soon','Not built yet'));
  }else{
    var ul=el('ul','vg-parts');
    m.parts.forEach(function(p){
      var li=el('li','vg-part'+(p.ready?'':' is-soon')),txt=el('div','vg-part-text');
      txt.appendChild(el('strong',null,p.name));
      txt.appendChild(el('span',p.ready?'vg-progress':'vg-soon',p.text));
      if(p.ready)txt.appendChild(bar(p.solved,p.total));
      li.appendChild(txt);
      if(p.ready){var label=m.lock.locked?'Explore':'Enter';li.appendChild(link('vg-primary',label,p.href,label+': '+p.name))}
      ul.appendChild(li);
    });
    host.appendChild(ul);
  }
  if(m.lock.locked&&m.lock.goHref)actions.appendChild(link('vg-secondary','Go to '+m.lock.goName,m.lock.goHref));
  var c=el('button','vg-secondary','Close');c.type='button';c.addEventListener('click',closePanel);actions.appendChild(c);
  host.appendChild(actions);
}
/* While the panel is open the page behind leaves the Tab order and the accessibility tree. */
function setPageInert(v){
  if('inert' in S.scroll)S.scroll.inert=v;
  if(v)S.scroll.setAttribute('aria-hidden','true');else S.scroll.removeAttribute('aria-hidden');
}
function openPanel(id){
  if(!S||!S.cards[id]||!S.cards[id].ready)return;
  S.open=id;S.lastCard=S.cards[id].el;
  renderPanel();S.scrim.hidden=false;S.sheet.scrollTop=0;setPageInert(true);
  var h=S.sheet.querySelector('#vgh-sheet-title');if(h)h.focus({preventScroll:true});
}
function closePanel(){
  if(!S||!S.open)return;
  S.open=null;S.scrim.hidden=true;setPageInert(false);S.sheet.textContent='';
  if(S.lastCard&&S.lastCard.isConnected)S.lastCard.focus({preventScroll:true});
  requestDraw();
}
function trapTab(e){
  if(e.key!=='Tab'||!S||!S.open)return;
  var f=Array.prototype.filter.call(S.sheet.querySelectorAll('a[href],button:not([disabled])'),function(n){return n.offsetParent!==null});
  if(!f.length){e.preventDefault();return}
  var first=f[0],last=f[f.length-1],a=document.activeElement;
  if(e.shiftKey&&(a===first||!S.sheet.contains(a)||a.id==='vgh-sheet-title')){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&(a===last||!S.sheet.contains(a))){e.preventDefault();first.focus()}
}

/* ---------- 3D icons: one renderer, one canvas over the page, one scissor rectangle per visible card ---------- */
function buildIcons(T){
  var pr=S.pr;
  function lineMat(c,o){return new T.LineBasicMaterial({color:c,transparent:true,opacity:o==null?0.95:o})}
  /* Point sizes are in screen pixels: three sizes attenuated points by the canvas height, not the viewport height. */
  function ptsMat(c,px){return new T.PointsMaterial({color:c,size:px*pr,sizeAttenuation:false,transparent:true,opacity:0.95})}
  /* Edges with faint see-through faces behind them, so a shape reads as glass when it is drawn large. */
  function wire(g,c){var w=new T.LineSegments(new T.WireframeGeometry(g),lineMat(c));
    w.add(new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:0.13,side:T.DoubleSide,depthWrite:false})));return w}
  function geomFrom(arr){var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));return g}
  function rand(seed){return function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}}
  /* The same shapes as the star map in shell.js. */
  var SHAPES={
   found:function(c){return wire(new T.IcosahedronGeometry(1.25,0),c)},
   alg:function(c){var m=wire(new T.BoxGeometry(1.7,1.7,1.7,2,2,2),c);var lean=new T.Matrix4().set(1,0.45,0,0, 0,1,0.3,0, 0,0,1,0, 0,0,0,1);m.geometry.applyMatrix4(lean);m.children[0].geometry.applyMatrix4(lean);return m},
   calc:function(c){var g=new T.PlaneGeometry(2.8,2.8,12,12),p=g.attributes.position;for(var i=0;i<p.count;i++){p.setZ(i,0.55*Math.sin(p.getX(i)*2)*Math.cos(p.getY(i)*2))}
     var m=wire(g,c);m.rotation.x=-1.1;var h=new T.Group();h.add(m);return h},
   prob:function(c){return wire(new T.BoxGeometry(1.55,1.55,1.55,3,3,3),c)},
   stat:function(c){var R=rand(5),arr=[];for(var i=0;i<520;i++){var x=(R()+R()+R()-1.5)*1.3,z=(R()+R()+R()-1.5)*1.3;
     arr.push(x,R()*1.9*Math.exp(-(x*x+z*z)/0.9)-0.7,z)}return new T.Points(geomFrom(arr),ptsMat(c,1.3))},
   logic:function(c){var g=new T.Group();g.add(wire(new T.TetrahedronGeometry(1.4,0),c));g.add(wire(new T.OctahedronGeometry(0.6,0),INK));return g},
   disc:function(c){var n=[],arr=[],g=new T.Group();for(var i=0;i<9;i++){var u=(i/8)*2-1,a=i*2.4,s=Math.sqrt(Math.max(0,1-u*u));n.push([1.3*s*Math.cos(a),1.3*u,1.3*s*Math.sin(a)])}
     [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[0,3],[1,5],[2,6],[4,8],[0,7]].forEach(function(e){arr.push.apply(arr,n[e[0]].concat(n[e[1]]))});
     g.add(new T.LineSegments(geomFrom(arr),lineMat(c)));g.add(new T.Points(geomFrom([].concat.apply([],n)),ptsMat(INK,3)));return g},
   diff:function(c){var g=new T.Group();for(var k=0;k<3;k++){var arr=[];for(var i=0;i<=140;i++){var t=i/140*14,r=1.5*Math.exp(-0.16*t);arr.push(r*Math.cos(t+k*2.09),-0.9+t*0.13,r*Math.sin(t+k*2.09))}
     g.add(new T.Line(geomFrom(arr),lineMat(c)))}return g},
   num:function(c){var arr=[];function prime(n){if(n<2)return false;for(var d=2;d*d<=n;d++)if(n%d===0)return false;return true}
     for(var n=2;n<700;n++){if(prime(n)){var r=Math.sqrt(n)*0.058,a=Math.sqrt(n)*TAU;arr.push(r*Math.cos(a),r*Math.sin(a),0)}}return new T.Points(geomFrom(arr),ptsMat(c,2))},
   anal:function(c){var g=new T.Group();g.add(wire(new T.SphereGeometry(1.15,12,8),c));var ring=[];for(var i=0;i<64;i++){var a=i/64*TAU;ring.push(Math.cos(a)*1.8,-1.15,Math.sin(a)*1.8)}
     g.add(new T.LineLoop(geomFrom(ring),lineMat(INK,0.5)));return g},
   topo:function(c){return wire(new T.TorusKnotGeometry(0.85,0.24,90,6),c)},
   phys:function(c){var g=new T.Group();[[0.3,0],[1.2,0.5],[-0.8,1.1]].forEach(function(t,k){var ring=[];for(var i=0;i<64;i++){var a=i/64*TAU;ring.push(Math.cos(a)*(1+k*0.3),0,Math.sin(a)*(0.7+k*0.3))}
     var l=new T.LineLoop(geomFrom(ring),lineMat(c));l.rotation.set(t[0],0,t[1]);g.add(l)});g.add(new T.Points(geomFrom([0,0,0]),ptsMat(INK,4)));return g}
  };
  function defaultShape(c){return wire(new T.DodecahedronGeometry(1.2,0),c)}
  var box=new T.Box3(),sphere=new T.Sphere(),v=new T.Vector3();
  S.realms.forEach(function(r,i){
    var card=S.cards[r.node];if(!card)return;
    var hex=realmHex(r),col=hex?parseInt(hex.slice(1),16):COLORS[colorName(r.color)],shape;
    try{shape=(Object.prototype.hasOwnProperty.call(SHAPES,r.node)?SHAPES[r.node]:defaultShape)(col)}catch(e){shape=defaultShape(col)}
    /* Every shape is centred and scaled to the same radius so it fills its square. */
    box.setFromObject(shape).getBoundingSphere(sphere);
    var far=0;
    shape.traverse(function(o){
      var p=o.geometry&&o.geometry.attributes.position;if(!p)return;
      for(var j=0;j<p.count;j++){far=Math.max(far,v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld).distanceTo(sphere.center))}
    });
    var k=1.6/(far||sphere.radius||1),fit=new T.Group(),holder=new T.Group(),scene=new T.Scene();
    shape.position.sub(sphere.center);fit.scale.setScalar(k);fit.add(shape);holder.add(fit);scene.add(holder);
    S.icons.push({node:r.node,el:card.icon,more:card.more||null,scene:scene,holder:holder,spin:0.6+i*0.9});
  });
}
function setupGL(){
  var T=S.THREE;
  if(!T||!T.WebGLRenderer)return;
  var canvas=el('canvas','vgh-gl');canvas.setAttribute('aria-hidden','true');
  S.pr=Math.min(root.devicePixelRatio||1,2);
  try{
    S.renderer=new T.WebGLRenderer({canvas:canvas,alpha:true,antialias:S.pr<2,powerPreference:'low-power'});
    S.renderer.setClearColor(0x000000,0);
    S.camera=new T.PerspectiveCamera(30,1,0.1,50);S.camera.position.set(0,0,6.6);
    buildIcons(T);
  }catch(e){
    if(S.renderer){try{S.renderer.dispose()}catch(err){}}
    S.renderer=null;S.icons=[];return;
  }
  S.canvas=canvas;S.root.insertBefore(canvas,S.scrim);
  on(canvas,'webglcontextlost',function(e){e.preventDefault();S.lost=true;S.root.classList.remove('vgh-3d');stop()},false);
  on(canvas,'webglcontextrestored',function(){S.lost=false;S.w=S.h=0;S.drawn=false;requestDraw()},false);
}
function draw(dt){
  var r=S.renderer,w=S.root.clientWidth,h=S.root.clientHeight;
  if(!w||!h)return false;
  var cr=S.root.getBoundingClientRect(),visible=false;
  S.icons.forEach(function(ic){
    /* Inside the closed drop-down: not drawn. The open flag is asked directly, because a browser may keep
       the boxes of a closed drop-down's content (content-visibility) and then the rectangle is not empty. */
    if(ic.more&&!ic.more.open)return;
    /* The deck shows the current realm's shape a second time, large. */
    var turned=false;
    (!S.sky&&S.deckArt&&ic.node===S.deckNode?[S.deckArt,ic.el]:[ic.el]).forEach(function(host){
    var b=host.getBoundingClientRect();
    /* Off screen: not drawn. */
    if(!b.width||!b.height||b.bottom<=cr.top||b.top>=cr.bottom||b.right<=cr.left||b.left>=cr.right)return;
    /* A phone may show only the mission and activities. Avoid even allocating or clearing a full-screen
       drawing buffer until there is an icon to draw. */
    if(!visible){
      visible=true;
      if(w!==S.w||h!==S.h){S.w=w;S.h=h;r.setPixelRatio(S.pr);r.setSize(w,h,false)}
      r.setScissorTest(false);r.clear();r.setScissorTest(true);
    }
    if(!turned){turned=true;if(!S.reduced)ic.spin+=dt*0.45;ic.holder.rotation.set(0.38+0.12*Math.sin(ic.spin*0.6),ic.spin,0)}
    var x=b.left-cr.left,y=cr.bottom-b.bottom;
    r.setViewport(x,y,b.width,b.height);r.setScissor(x,y,b.width,b.height);
    r.render(ic.scene,S.camera);
    });
  });
  /* Hide the previous frame when the last icon scrolls away. */
  if(S.drawn!==visible){S.drawn=visible;S.root.classList.toggle('vgh-3d',visible)}
  return visible;
}
/* Slow rotation needs only about 30 frames per second. Scroll and layout events always get the next frame.
   A covered or empty grid and reduced motion all pause until another event requests a draw. */
/* The collection overlay covers the whole page: no frames while it is open (tech-9). Its close restarts them. */
function covered(){try{var U=root.VGCollectionUI;return !!(U&&typeof U.isOpen==='function'&&U.isOpen())}catch(e){return false}}
function frame(now){
  if(!S)return;
  S.raf=0;
  if(!S.renderer||S.lost||document.hidden)return;
  if(covered()){S.paused=true;return}
  S.paused=false;
  if(S.last&&now-S.last<32){S.raf=root.requestAnimationFrame(frame);return}
  var dt=S.last?Math.min(0.05,Math.max(0,(now-S.last)/1000)):0;S.last=now;
  if(draw(dt)&&!S.reduced&&!S.open)S.raf=root.requestAnimationFrame(frame);
}
function stop(){if(S&&S.raf){root.cancelAnimationFrame(S.raf);S.raf=0}}
function requestDraw(){if(!S||!S.renderer||S.lost||document.hidden)return;S.last=0;if(!S.raf)S.raf=root.requestAnimationFrame(frame)}

/* ---------- Mount ---------- */
function actionButton(a){
  var b=a.href?el('a','vg-ghost vgh-action',a.label):el('button','vg-ghost vgh-action',a.label);
  if(a.href)b.href=a.href;else b.type='button';
  if(typeof a.className==='string'&&a.className)b.className+=' '+a.className;
  if(typeof a.onClick==='function')b.addEventListener('click',a.onClick);
  if(typeof a.setup==='function'){try{a.setup(b)}catch(e){}}
  return b;
}
function mount(container,opts){
  if(S)unmount();
  if(!container)return;
  opts=opts||{};
  var mq=root.matchMedia?root.matchMedia('(prefers-reduced-motion: reduce)'):null;
  S={container:container,realms:Array.isArray(opts.realms)?opts.realms:(Array.isArray(root.VG_REALMS)?root.VG_REALMS:[]),
    save:opts.save||root.VGSave||{},THREE:'three' in opts?opts.three:root.THREE,onEnter:opts.onEnter,
    reduced:opts.reducedMotion!=null?!!opts.reducedMotion:!!(mq&&mq.matches),
    off:[],cards:{},models:{},icons:[],open:null,lastCard:null,renderer:null,canvas:null,camera:null,
    deckNode:'',deckKey:'',raf:0,last:0,lost:false,drawn:false,w:0,h:0,pr:1};
  var actions=(Array.isArray(opts.actions)?opts.actions:[]).filter(function(a){return a&&a.label}),
      split=splitRealms(S.realms);

  var rootEl=el('div','vgh'),scroll=el('div','vgh-scroll'),page=el('div','vgh-page');
  S.root=rootEl;S.scroll=scroll;

  var top=el('header','vgh-top');
  var tools=el('div','vgh-tools'),xp=el('span','vg-xp'),star=el('i',null,'✦');star.setAttribute('aria-hidden','true');
  S.xp=el('b',null,'0');xp.appendChild(star);xp.appendChild(document.createTextNode(' '));xp.appendChild(S.xp);xp.appendChild(document.createTextNode(' XP'));
  tools.appendChild(xp);
  actions.forEach(function(a){if(a.place==='top')tools.appendChild(actionButton(a))});
  top.appendChild(tools);root.VGRadio?.mount(top);page.appendChild(top);

  var main=el('main','vgh-main');main.setAttribute('aria-labelledby','vgh-title');
  var brief=el('div','vgh-brief'),links=el('div','vgh-links');
  S.hero=el('section','vgh-hero');S.kicker=el('span','vg-eyebrow');
  S.title=el('h1');S.title.id='vgh-title';S.title.tabIndex=-1;
  S.lead=el('p','vgh-lead');S.cta=go(el('a','vg-primary vgh-cta'));S.ctaNote=el('p','vgh-cta-note');
  S.campaign=go(el('a','vgh-campaign','View campaign'));
  links.appendChild(S.cta);links.appendChild(S.campaign);
  /* The deck: the next mission, its realm's shape drawn large, and one Play button. */
  S.deckArt=el('span','vgh-icon vgh-deck-art');S.deckArt.setAttribute('aria-hidden','true');
  S.deckBar=el('span','vgh-barhost');S.deckCombo=el('span','vgh-deck-combo','');S.deckCombo.hidden=true;
  var deckLine=el('div','vgh-deck-line');deckLine.appendChild(S.ctaNote);deckLine.appendChild(S.deckCombo);
  [S.kicker,S.title,S.lead,S.deckBar,deckLine,links].forEach(function(n){brief.appendChild(n)});
  S.hero.appendChild(S.deckArt);S.hero.appendChild(brief);
  var extras={catalog:root.VG_CATALOG,realms:S.realms,save:S.save,onEnter:S.onEnter};
  var path=S.path=el('div','vgh-path');path.appendChild(S.hero);main.appendChild(path);
  if(root.VG_CATALOG&&root.VG_CATALOG.found&&root.VGRivet){
    var stations=el('nav','vgh-stations');
    stations.setAttribute('aria-label','Supply Depot free play');
    stations.appendChild(el('span','vg-eyebrow','Free play'));
    [
      ['rivets','Rivets','M5 3h14M8 3v8m8-8v8M5 11h14v4a7 6 0 0 1-14 0Z'],
      ['shuttle','Shuttle','M3 16 9 9l2-5 4-2 2 5-1 5 2 8-6-3-5 5v-7Z M10 19l-1 3M5 18l-2 3'],
      ['racks','Water','M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM9 15q0 3 3 3'],
      ['boxing','Packing','m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M8 4l9 5']
    ].forEach(function(item){
      var a=link('vgh-station',item[1],enterHref('found')+'&lab='+item[0]);
      var icon=el('span');icon.setAttribute('aria-hidden','true');
      icon.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+item[2]+'"/></svg>';
      a.prepend(icon);stations.appendChild(a);
    });
    path.appendChild(stations);
    var methods=el('nav','vgh-methods');
    methods.setAttribute('aria-label','Mental math shortcuts');
    methods.appendChild(el('span','vg-eyebrow','Quick methods'));
    [['q31','√','Square roots'],['q11','%','Percentages']].forEach(function(item){
      var a=link('vgh-method',item[2],enterHref('found')+'&method='+item[0]);
      var mark=el('b','',item[1]);mark.setAttribute('aria-hidden','true');a.prepend(mark);methods.appendChild(a);
    });
    path.appendChild(methods);
    /* Detours wait until the player has found their feet: a new player sees one Play button (updateHero shows these
       after DETOURS_AFTER solved missions). */
    S.detours=[stations,methods];
  }

  if(root.VGWorlds)S.sky=root.VGWorlds.mount(main,S.hero,extras);
  if(S.sky){
    rootEl.classList.add('vgh-space');
    buildPractice(S.sky.log,extras);
    if(root.VGFinder&&root.VG_CATALOG){
      var search=el('div');S.sky.log.appendChild(search);
      S.finder=root.VGFinder.mount(search,extras);
    }
  }else{
  buildPractice(main,extras);

  var pick=el('section','vgh-pick'),h2=el('h2',null,'Choose a realm');h2.id='vgh-pick-title';pick.setAttribute('aria-labelledby','vgh-pick-title');
  pick.appendChild(h2);
  if(!S.realms.length)pick.appendChild(el('p','vgh-note','The realm list did not load. Reload the page to try again.'));
  else if(!split.ready.length)pick.appendChild(el('p','vgh-note','No realm is ready to play yet.'));
  else{
    pick.appendChild(el('p','vgh-note','Start anywhere. Every realm is open.'));
    if(root.VGFinder&&root.VG_CATALOG){
      var finderHost=el('div');pick.appendChild(finderHost);
      S.finder=root.VGFinder.mount(finderHost,extras);
    }
    var grid=el('ul','vgh-grid');split.ready.forEach(function(r){grid.appendChild(makeCard(r))});pick.appendChild(grid);
  }
  main.appendChild(pick);
  if(split.coming.length){
    var more=el('details','vgh-more'),sum=el('summary',null,moreTitle(split.coming.length)),g2=el('ul','vgh-grid');
    split.coming.forEach(function(r){g2.appendChild(makeCard(r));S.cards[r.node].more=more});
    more.appendChild(sum);more.appendChild(g2);main.appendChild(more);
    on(more,'toggle',requestDraw);
  }
  }
  page.appendChild(main);
  /* The backup and web install controls belong in the flight log. */
  var footActions=actions.filter(function(a){return a.place!=='top'});
  if(footActions.length||S.sky){
    var foot=el('footer','vgh-foot');
    footActions.forEach(function(a){
      if(a.kind!=='backup')return;
      /* The reminder comes first in the footer, above the quiet links. */
      S.backupBox=el('div','vgh-backup');S.backupBox.hidden=true;S.backupText=el('p','vgh-backup-text');
      var now=el('button','vgh-backup-btn','Back up now');now.type='button';if(typeof a.onClick==='function')now.addEventListener('click',a.onClick);
      S.backupBox.appendChild(S.backupText);S.backupBox.appendChild(now);foot.appendChild(S.backupBox);
    });
    footActions.forEach(function(a){
      var b=actionButton(a);b.className='vgh-quiet vgh-action'+(typeof a.className==='string'&&a.className?' '+a.className:'');
      if(a.kind==='backup')S.backupQuiet=b;
      foot.appendChild(b);
    });
    (S.sky?S.sky.log:page).appendChild(foot);
  }
  scroll.appendChild(page);rootEl.appendChild(scroll);

  S.scrim=el('div','vgh-scrim');S.scrim.hidden=true;
  S.sheet=el('div','vgh-sheet vg-realm');S.sheet.setAttribute('role','dialog');S.sheet.setAttribute('aria-modal','true');S.sheet.setAttribute('aria-labelledby','vgh-sheet-title');
  S.scrim.appendChild(S.sheet);rootEl.appendChild(S.scrim);
  on(S.scrim,'click',function(e){if(e.target===S.scrim)closePanel()});
  on(S.sheet,'keydown',trapTab);
  on(document,'keydown',function(e){
    if(e.key!=='Escape'||!S||!S.open||document.querySelector('dialog[open]'))return;
    e.preventDefault();closePanel();
  });

  container.appendChild(rootEl);
  refresh();
  if(!S.sky)setupGL();
  /* A review or run can move the grid into view without a scroll or a window resize. */
  if(S.renderer&&root.ResizeObserver){
    var layout=new root.ResizeObserver(requestDraw);
    layout.observe(page);
    S.off.push(function(){layout.disconnect()});
  }
  on(scroll,'scroll',requestDraw,{passive:true});
  on(root,'resize',requestDraw);
  /* After the collection closes (its dialog's close event does not bubble, so it is caught on the way down; a click
     or key is the fallback where the overlay is not a native dialog), the icons turn again. */
  var resume=function(){if(S&&S.paused)setTimeout(function(){if(S&&S.paused&&!covered())requestDraw()},0)};
  on(document,'close',resume,true);on(document,'click',resume,true);on(document,'keyup',resume,true);
  on(document,'visibilitychange',function(){if(document.hidden)stop();else requestDraw()});
  on(root,'pagehide',stop);
  on(root,'pageshow',function(e){if(e.persisted)refresh()});
  on(root,'storage',function(e){if(!e.key||/^vector-guild-save/.test(e.key))refresh()});
  if(mq&&opts.reducedMotion==null){
    var onMQ=function(e){if(!S)return;S.reduced=e.matches;requestDraw()};
    if(mq.addEventListener){mq.addEventListener('change',onMQ);S.off.push(function(){mq.removeEventListener('change',onMQ)})}
    else if(mq.addListener){mq.addListener(onMQ);S.off.push(function(){mq.removeListener(onMQ)})}
  }
  requestDraw();
}
function refresh(){
  if(!S)return;
  S.memo={};
  try{
  buildModels();
  Object.keys(S.cards).forEach(updateCard);
  if(S.review)S.review.refresh();
  if(root.VGDaily&&typeof root.VGDaily.refresh==='function'){try{root.VGDaily.refresh()}catch(e){}}
  if(root.VGRun&&typeof root.VGRun.refresh==='function'){try{root.VGRun.refresh()}catch(e){}}
  updatePractice();
  updateHero();
  if(S.sky)S.sky.refresh();
  updateBackup();
  if(S.finder)S.finder.refresh();
  }finally{if(S)S.memo=null}
  if(S.open){
    var inside=S.sheet.contains(document.activeElement);
    renderPanel();
    if(inside){var h=S.sheet.querySelector('#vgh-sheet-title');if(h)h.focus({preventScroll:true})}
  }
  requestDraw();
}
function back(){if(!S||!S.open)return false;closePanel();return true}
function unmount(){
  if(!S)return;
  stop();
  if(S.sky)S.sky.destroy();
  if(S.finder)S.finder.destroy();
  if(S.review)S.review.destroy();
  S.off.forEach(function(f){try{f()}catch(e){}});
  S.icons.forEach(function(ic){ic.scene.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})});
  if(S.renderer){try{S.renderer.dispose();S.renderer.forceContextLoss()}catch(e){}}
  if(S.root&&S.root.parentNode)S.root.parentNode.removeChild(S.root);
  S=null;
}

root.VGHomeLogic=Logic;
root.VGHome={setCombo:setCombo,mount:mount,unmount:unmount,refresh:refresh,back:function(){return back()||!!S?.sky?.back()},isOpen:function(){return !!(S&&(S.open||S.sky?.isOpen()))}};
})(this);
