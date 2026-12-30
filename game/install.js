/* Install from the website (docs/INSTALL.md). Classic script, loaded at the end of index.html and realm.html.
   The native app already bundles these assets. Skip both its local HTTPS origin and legacy file URLs.
   1. Registers sw.js on https (or localhost), so the game works offline after one visit, and looks for a new release
      after each load and when a long-open page is shown again. The worker script is the only file that check requests.
   2. "Update ready" when a new release is downloaded and waiting. Nothing reloads until the player presses the button.
   3. "Offline and downloads" in the settings and on the home page opens the panel of offline.js, loaded on that click.
   4. On the home page: an "Install Mira’s Cosmos" button when the browser offers an install prompt,
      or one line of instructions on iPhone and iPad Safari, which has no prompt. Hidden once installed. */
(function(){
'use strict';
try{
  var root=window,doc=document,loc=root.location,nav=root.navigator;
  if(!loc||!nav||!doc)return;
  var host=String(loc.hostname||''),
      local=host==='localhost'||host==='127.0.0.1'||host==='[::1]'||/\.localhost$/.test(host),
      web=loc.protocol==='https:'||(loc.protocol==='http:'&&local);
  if(!web||host==='appassets.androidplatform.net')return;

  var CHECK_EVERY=30*60*1000;
  function el(tag,cls,text){var n=doc.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
  function button(cls,text,act){var b=el('button',cls,text);b.type='button';b.addEventListener('click',act);return b}
  function styles(){
    if(doc.querySelector('link[href="offline.css"]'))return;
    var l=el('link');l.rel='stylesheet';l.href='offline.css';doc.head.appendChild(l);
  }
  /* One question to a worker, one answer, or null when it does not know the question. */
  function ask(worker,message,answer,limit){
    var done=false,finish=function(value){if(!done){done=true;answer(value)}};
    try{
      var line=new root.MessageChannel();
      line.port1.onmessage=function(e){finish(e.data)};
      worker.postMessage(message,[line.port2]);
      setTimeout(function(){finish(null)},limit||4000);
    }catch(e){finish(null)}
  }
  /* A small notice above the bottom dock. It never takes focus: a learner may be typing. */
  var note=null;
  function above(){
    if(!note)return;
    var dock=doc.querySelector('.mira-dock'),box=dock&&dock.getBoundingClientRect();
    note.style.bottom=box&&box.height&&box.bottom>root.innerHeight-2?Math.round(root.innerHeight-box.top+8)+'px':'';
  }
  function notify(title,text,action,act){
    styles();
    if(!note){
      note=el('div','mo-note');note.setAttribute('role','status');
      doc.body.appendChild(note);
      root.addEventListener('resize',above);
    }
    var words=el('p'),close=button('mo-close','×',function(){note.hidden=true});
    words.appendChild(el('strong','',title));words.appendChild(el('span','',text));
    close.setAttribute('aria-label','Dismiss this message');
    while(note.firstChild)note.removeChild(note.firstChild);
    note.hidden=false;note.appendChild(words);
    if(action)note.appendChild(button('mo-go',action,act));
    note.appendChild(close);above();
  }

  /* The Offline panel, for whichever worker answers for this page. */
  var registration=null;
  function openOffline(from){
    styles();
    var show=function(){if(root.MiraOffline)root.MiraOffline.open(registration,ask,from)};
    if(root.MiraOffline){show();return}
    var s=el('script');s.src='offline.js';s.onload=show;doc.head.appendChild(s);
  }
  /* The settings dialog of the lessons (stem/interface/views.js) is built each time it opens. */
  function addToSettings(){
    var list=doc.querySelector('.mv-dialog [data-intro]');
    if(!registration||!list||doc.querySelector('.mv-dialog [data-offline]'))return;
    var b=button('','Offline and downloads',function(){
      b.closest('dialog').close();openOffline(doc.querySelector('.mv-prefs'));
    });
    b.setAttribute('data-offline','');list.parentNode.insertBefore(b,list);
  }
  if(root.MutationObserver&&doc.body)try{new root.MutationObserver(addToSettings).observe(doc.body,{childList:true})}catch(e){}

  if('serviceWorker' in nav){
    var sw=nav.serviceWorker,checked=0,had=!!sw.controller,asked=false;
    var check=function(){
      var now=Date.now();
      if(!registration||!registration.active||now-checked<CHECK_EVERY)return;
      checked=now;
      try{registration.update().catch(function(){})}catch(e){}
    };
    var update=function(){
      if(!registration.waiting){root.location.reload();return}
      asked=true; /* the page reloads once the new worker has taken over, which can come before the answer */
      ask(registration.waiting,{type:'use-update'},function(reply){
        if(reply&&!reply.others)return;
        asked=false;
        var n=reply?reply.others:0;
        notify('Update ready',n===1?'Close the other tab with this game, then update.':
          n?'Close the '+n+' other tabs with this game, then update.':'Close every tab with this game to update.','Update now',update);
      });
    };
    var offer=function(){
      if(registration.waiting&&registration.active)notify('Update ready','Your progress is kept.','Update now',update);
    };
    var follow=function(worker){
      if(worker&&worker.addEventListener)worker.addEventListener('statechange',function(){if(worker.state==='installed')offer()});
    };
    var reg=function(){
      try{
        var p=sw.register('sw.js');
        if(p&&p.then)p.then(function(r){
          if(!r||!r.addEventListener)return;
          registration=r;
          /* Settings may have opened while the worker was still loading.
             Its original mutation has already fired. Update the open dialog too. */
          addToSettings();offer();follow(r.installing);if(placeHome)placeHome();
          r.addEventListener('updatefound',function(){follow(r.installing)});
          check();
        }).catch(function(){});
      }catch(e){}
    };
    if(sw.addEventListener)sw.addEventListener('message',function(e){
      if(!e.data||e.data.type!=='offline-space')return;
      /* The browser tries again on each visit. Say it once per session. */
      try{if(root.sessionStorage.getItem('mira-offline-space'))return;root.sessionStorage.setItem('mira-offline-space','1')}catch(x){}
      notify('Not enough space','The offline copy needs about '+Math.ceil(e.data.bytes/1e6)+' MB. Free some space or delete a download. The game still works online.',
        'Downloads',function(){openOffline(null)});
    });
    if(sw.addEventListener)sw.addEventListener('controllerchange',function(){
      if(asked)root.location.reload();
      /* Another tab updated in the moment this one opened. Its files are now those of the new release. */
      else if(had)notify('Game updated','Reload this page to continue.','Reload',function(){root.location.reload()});
      had=true;
    });
    if(doc.addEventListener)doc.addEventListener('visibilitychange',function(){if(!doc.hidden)check()});
    if(doc.readyState==='complete')reg();else root.addEventListener('load',reg);
  }

  var placeHome=null,home=doc.getElementById('vg-home');
  if(!home)return; /* the other pages: only the service worker and its update */

  var standalone=function(){
    try{return nav.standalone===true||!!(root.matchMedia&&root.matchMedia('(display-mode: standalone)').matches)}catch(e){return false}
  };
  var ua=String(nav.userAgent||''),
      ios=/iPad|iPhone|iPod/.test(ua)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1),
      iosSafari=ios&&/Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua),
      promptEvent=null,installed=false,node=null,offline=null;

  if(iosSafari&&!doc.querySelector('link[rel="apple-touch-icon"]')){
    var icon=doc.createElement('link');icon.rel='apple-touch-icon';icon.href='icons/icon-180.png';doc.head.appendChild(icon);
  }

  function build(){
    if(installed||standalone())return null;
    if(promptEvent){
      var b=doc.createElement('button');b.type='button';b.className='vgh-quiet vgh-action';b.id='vg-install';
      b.textContent='Install Mira’s Cosmos';
      b.addEventListener('click',function(){
        var ev=promptEvent;if(!ev)return;
        promptEvent=null; /* a prompt can be shown once */
        try{ev.prompt()}catch(e){}
        try{if(ev.userChoice&&ev.userChoice.then)ev.userChoice.then(function(c){if(c&&c.outcome==='accepted')installed=true;place()},function(){place()});else place()}catch(e){place()}
      });
      return b;
    }
    if(iosSafari){
      var p=doc.createElement('p');p.id='vg-install';p.textContent='To install: Share, then Add to Home Screen';
      p.style.cssText='margin:0;flex-basis:100%;font-size:13px;line-height:1.5;color:#b8c7be';
      return p;
    }
    return null;
  }
  /* The home page (shell/home.js) is rebuilt when it is mounted again, so the button is placed again each time. */
  var placing=false;
  function place(){
    if(placing)return;placing=true;
    try{
      if(node&&node.parentNode){var old=node.parentNode;old.removeChild(node);if(old.getAttribute('data-install-foot')&&!old.childNodes.length&&old.parentNode)old.parentNode.removeChild(old)}
      node=null;
      var page=home.querySelector('.vgh-page');
      if(page){
        var foot=page.querySelector('.vgh-foot');
        if(registration&&foot){
          offline=offline||button('vgh-quiet vgh-action','Offline and downloads',function(){openOffline(offline)});
          /* Only when missing: each change of the page brings the observer back here. */
          if(!foot.contains(offline))foot.appendChild(offline);
        }
        var next=build();
        if(next){
          if(!foot){foot=doc.createElement('footer');foot.className='vgh-foot';foot.setAttribute('data-install-foot','1');page.appendChild(foot)}
          foot.appendChild(next);node=next;
        }
      }
    }catch(e){}
    placing=false;
  }

  root.addEventListener('beforeinstallprompt',function(e){
    try{e.preventDefault()}catch(x){} /* no browser banner: the button on the home page asks instead */
    promptEvent=e;place();
  });
  root.addEventListener('appinstalled',function(){installed=true;promptEvent=null;place()});
  try{var mq=root.matchMedia&&root.matchMedia('(display-mode: standalone)');if(mq&&mq.addEventListener)mq.addEventListener('change',place)}catch(e){}
  if(root.MutationObserver){
    try{new root.MutationObserver(function(){if(!placing&&!(node&&home.contains(node)&&(!offline||home.contains(offline))))place()}).observe(home,{childList:true,subtree:true})}catch(e){}
  }
  placeHome=place;place();
}catch(e){}
})();
