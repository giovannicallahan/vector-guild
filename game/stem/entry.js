/* One reversible local switch. ?classic=1 on the home URL previews the
   unmodified 5.2 shell without writing a preference into a player's save. */
(function(w){
  'use strict';
  const enabled=true;
  const loc=w.location,params=new URLSearchParams(loc.search);
  w.MiraSTEMEnabled=enabled && params.get('classic')!=='1';
  const path=loc.pathname;
  if(!w.MiraSTEMEnabled){
    if(path.endsWith('/learn.html'))loc.replace('index.html?classic=1');
    return;
  }
  const hash=loc.hash.slice(1);
  if(/\/genesis\/(index\.html)?$/.test(path)){
    loc.replace('../learn.html#history');return;
  }
  if(path.endsWith('/learn.html'))return;
  const safe=w.STEMRoutes?.guard(loc);
  if(safe){loc.replace(safe);w.MiraLeavingHome=true;return}
  if(path.endsWith('/index.html')||path.endsWith('/')){
    const topic=/^planet\/([a-zA-Z0-9-]+)$/.exec(hash);
    const dest=topic&&w.STEMRoutes?.active(topic[1])?'planet/'+topic[1]:
      /^(lesson\/|subject\/|menu$|notebook$|review$|history$|list$|field(?:$|\/)|field-planet\/|field-country\/|field-notes$|worlds$|world\/|district\/|study\/|dossier\/|statistics$|statistics-films(?:$|\/)|curriculum$|bridges$|city\/|country\/|test\/|diagnostic\/)/.test(hash)?hash:'map';
    loc.replace('learn.html'+(!hash?'?arrive=1':'')+'#'+dest);
    w.MiraLeavingHome=true;
  }
})(window);
