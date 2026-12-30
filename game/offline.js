/* The Offline panel (docs/INSTALL.md): what this device holds, and the packs that wait for a click. install.js loads it
   on the website only. The worker (sw.js) owns the cache; this page asks it one short step at a time, so a pause, a
   closed tab or a lost connection keeps every finished file. Nothing here touches a save. */
(function(root,doc){
'use strict';
/* Checked in a browser with the network off, with and without each pack (qa/stem/offline-packs.cjs). */
var LINES={
  music:'With it, the songs play offline. Without it, music needs a connection.',
  films:'With it, the classic films play offline. Without it, films and their pictures need a connection. Transcripts stay.',
  skies:'With it, large sharp screens show the finest skies offline. Without it, you see the standard skies.',
  U01:'With it, Mira’s voice, filmed clips and the Statistics films and stills work offline. Without it, lessons, drawn films, captions and tests still work; Statistics films show their transcript.',
  shared:'With it, filmed clips used by projects in several universes and Mira’s voice in a few short lessons work offline. Without it, those pages work with drawings and captions.'
};
var LESSON='With it, Mira’s voice and filmed clips work offline. Without it, lessons, drawn films, captions and tests still work.';
var PROBLEM={
  space:'This device is out of space. Finished files are kept. Delete a download or free some space, then choose Resume.',
  offline:'The connection dropped. Finished files are kept. Choose Resume when you are online.',
  changed:'A newer version of the game is out. Finished files are kept. Update the game, then choose Resume.',
  core:'The game itself is not saved yet. Try again when that is done.'
};
var registration,ask,dialog,message,core,rows={},order=[],active={},said='',timer;
function mb(n){return n>0&&n<1e6?'1 MB':Math.round(n/1e6)+' MB'}
function el(tag,cls,text){var n=doc.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function button(cls,text,act){var b=el('button',cls,text);b.type='button';b.onclick=act;return b}
function say(text){said=text;if(message)message.textContent=text}
function worker(){return registration.active||registration.waiting||registration.installing}

function row(p){
  var r={node:el('li','mo-pack'),size:el('span','mo-size'),bar:el('progress'),go:button('mo-go','',function(){press(p.id)}),
    del:button('mo-del','Delete',function(){erase(p.id)})},head=el('div','mo-title'),acts=el('div','mo-acts');
  head.appendChild(el('h3','',p.title));head.appendChild(r.size);
  r.bar.max=p.bytes;r.bar.setAttribute('aria-label',p.title+' downloaded');
  r.del.setAttribute('aria-label','Delete '+p.title);
  acts.appendChild(r.go);acts.appendChild(r.del);
  [head,el('p','',LINES[p.id]||LESSON),r.bar,acts].forEach(function(n){r.node.appendChild(n)});
  return r;
}
function paint(state){
  if(!dialog)return;
  if(!state){
    core.textContent=registration.waiting?'An update is ready. Update the game first, then manage downloads here.':
      'The offline copy is not ready on this device. The game works online. Reload the page to try again.';
    return;
  }
  var c=state.core;
  core.textContent=c.ready?'Ready offline: every page, lesson and test, and the Atlas. Uses '+mb(c.bytes)+'. Recorded voices in the classic campaign always need a connection.':
    'Saving the game for offline use: '+Math.floor(100*c.held/c.files)+'% of '+mb(c.bytes)+'. Downloads open when this is done.';
  state.packs.forEach(function(p){
    var r=rows[p.id],on=!!active[p.id];
    if(!r){r=rows[p.id]=row(p);order.push(p.id);dialog.querySelector(/^U|^shared/.test(p.id)?'.mo-lessons':'.mo-extras').appendChild(r.node)}
    r.data=p;
    r.size.textContent=p.done?'On this device · '+mb(p.bytes):p.have||on?mb(p.have)+' of '+mb(p.bytes):mb(p.bytes);
    r.bar.value=p.have;r.bar.hidden=p.done||!(p.have||on);
    r.go.textContent=on?'Pause':p.have?'Resume · '+mb(p.bytes-p.have)+' left':'Download '+mb(p.bytes);
    r.go.setAttribute('aria-label',(on?'Pause ':p.have?'Resume ':'Download ')+p.title+(on?'':', '+mb(p.bytes-p.have)));
    r.go.disabled=!c.ready;
    /* A button that goes away hands its focus on. */
    var here=doc.activeElement;
    r.go.hidden=p.done;r.del.hidden=!p.have||on;
    if(here===r.go&&r.go.hidden)r.del.focus();
    if(here===r.del&&r.del.hidden)r.go.focus();
  });
}
function refresh(){
  clearTimeout(timer);
  if(!dialog)return;
  ask(worker(),{type:'offline-status'},function(state){
    paint(state);
    if(dialog&&state&&!state.core.ready)timer=setTimeout(refresh,1500);
  });
}
function press(id){
  var r=rows[id],title=r.data.title;
  if(active[id]){
    delete active[id];say(title+' is paused.');
    ask(worker(),{type:'pack-stop',id:id},paint,60000);
    return;
  }
  var run=active[id]={};
  say('Downloading '+title+'. You can close this panel. Leaving the game pauses it.');
  (function next(start){
    ask(worker(),{type:'pack-step',id:id,start:start},function(state){
      if(active[id]!==run){return}
      var p=state&&state.packs.filter(function(p){return p.id===id})[0];
      if(p&&!p.done&&!state.error&&!state.halted){paint(state);next(false);return}
      delete active[id];
      if(p&&p.done)say(title+' is ready offline.');
      else if(state&&state.halted)say(title+' is paused.');
      else say(title+': '+PROBLEM[state&&state.error||'offline']);
      if(state)paint(state);else refresh();
    },300000);
  })(true);
  refresh();
}
function erase(id){
  var p=rows[id].data;
  if(!root.confirm('Delete '+p.title+' from this device? You can download it again ('+mb(p.bytes)+').'))return;
  ask(worker(),{type:'pack-delete',id:id},function(state){
    say(state?p.title+' is deleted.':p.title+' could not be deleted. Try again.');
    if(state)paint(state);
  },60000);
}
function open(reg,question,from){
  if(dialog||!reg)return;
  registration=reg;ask=question;rows={};order=[];
  dialog=el('dialog','mo-panel');dialog.setAttribute('aria-labelledby','mo-title');
  var head=el('header'),title=el('h2','','Offline and downloads'),close=button('mo-close','×',function(){dialog.close()});
  title.id='mo-title';close.setAttribute('aria-label','Close');close.autofocus=true;
  head.appendChild(title);head.appendChild(close);dialog.appendChild(head);
  core=el('p','mo-core','Checking this device…');dialog.appendChild(core);
  message=el('p','mo-message',said);message.setAttribute('role','status');dialog.appendChild(message);
  [['mo-extras','Music, films and skies'],['mo-lessons','Lesson voices and films']].forEach(function(part){
    dialog.appendChild(el('h3','mo-part',part[1]));dialog.appendChild(el('ul',part[0]));
  });
  dialog.onclose=function(){
    clearTimeout(timer);dialog.remove();dialog=message=null;
    if(!Object.keys(active).length)said='';
    if(from&&from.isConnected)from.focus({preventScroll:true});
  };
  doc.body.appendChild(dialog);dialog.showModal();
  refresh();
}
root.MiraOffline={open:open};
})(window,document);
