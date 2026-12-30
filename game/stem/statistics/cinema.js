/* Separate film IDs keep the legacy model and quiz namespace intact. */
(function(w){
 'use strict';
 const A=w.StatisticsAtlas,E=w.MiraLab.esc,films=w.StatisticsFilms;
 let query='',group='',last='';
 const link=(hash,label,cls='option')=>'<a class="'+cls+'" href="#'+E(hash)+'">'+E(label)+'</a>';
 const top=()=>'<div class="crumbs">'+link('menu','‹ Planet list','')+' / '+link('statistics','Statistics','')+'</div>';
 function mount(root,id){
   let dead=false,dispose;
   const x=A.city(id),film=x&&films[id];
   if(!film){
     root.innerHTML='<article class="statistics">'+top()+'<div class="map-head"><h1>Statistics films</h1>'+link('statistics','Open the planet')+'</div>'+
       '<p>Watch a 16-second explanation or read its four illustrated steps. Previewing a film never awards credit.</p>'+
       '<div class="search"><input type="search" aria-label="Find a Statistics film" maxlength="80" placeholder="Find a concept or lesson" value="'+E(query)+'">'+
       '<select aria-label="Filter by chapter"><option value="">All chapters</option>'+A.countries.map(c=>'<option value="'+c.id+'"'+(c.id===group?' selected':'')+'>'+c.id+' · '+E(c.name)+'</option>').join('')+'</select></div>'+
       '<p role="status" id="film-count"></p><div class="shelf"></div></article>';
     const text=root.querySelector('input'),select=root.querySelector('select'),shelf=root.querySelector('.shelf');
     const update=()=>{
       query=text.value;group=select.value;
       const words=query.trim().toLowerCase().split(/\s+/);
       const hits=A.cities.filter(x=>films[x.id]&&(!group||x.country===group)&&words.every(t=>
         [x.id,x.topic,x.name,x.building,A.country(x.country).name,films[x.id].title].join(' ').toLowerCase().includes(t)));
       root.querySelector('#film-count').textContent=hits.length?hits.length+' film'+(hits.length===1?'':'s'):'No films match. Try another term or chapter.';
       shelf.innerHTML=hits.map(x=>'<a href="#statistics-films/'+x.id+'" data-reel="'+x.id+'"><img loading="lazy" width="640" height="360" alt="" src="'+E(films[x.id].poster)+'"><span><small>'+x.country+' · '+E(A.country(x.country).name)+'</small><strong>'+E(x.topic)+'</strong></span></a>').join('');
     };
     text.oninput=select.onchange=update;update();
     const returning=last;last='';
     if(returning)requestAnimationFrame(()=>{if(!dead)(root.querySelector('[data-reel="'+returning+'"]')||root.querySelector('[data-reel]')||text).focus()});
   }else{
     const i=A.cities.indexOf(x),p=A.cities[i-1],n=A.cities[i+1];
     const open=w.StatProgress.open(w.StatisticsPlanet.db.state(),id);
     root.innerHTML='<article class="statistics">'+top()+'<div class="map-head"><h1>'+E(x.topic)+'</h1>'+link('statistics-films','All Statistics films')+'</div>'+
       '<div class="workspace"><section class="bench"><div class="mco player"></div><div class="tools">'+
       (p?link('statistics-films/'+p.id,'‹ Previous film'):'')+(n?link('statistics-films/'+n.id,'Next film ›'):'')+'</div></section>'+
       '<section class="guide"><div class="eyebrow">'+E(A.country(x.country).name)+'</div><h2>'+E(film.title)+'</h2><p>'+E(w.StatLessons.catalog[id].objective)+'</p>'+
       link('city/'+id,open?'Investigate in '+x.name:'See prerequisites',open?'primary':'option')+
       '<details><summary>Illustrated transcript</summary>'+film.stills.map((src,i)=>'<figure class="story"><img loading="lazy" src="'+E(src)+'" alt="'+E(film.descriptions[i])+'">'+
         '<figcaption>'+film.cues[i][0]+' s · '+E(film.cues[i][1])+'</figcaption></figure>').join('')+'</details></section></div></article>';
     dispose=w.MCObservatory.mountFilm(film,root.querySelector('.player'),false);
   }
   return ()=>{
     dead=true;dispose?.();
     // Return to a film only when leaving its player for the shelf.
     last=film&&location.hash==='#statistics-films'?id:'';
   };
 }
 w.StatisticsCinema={mount};
})(window);
