/* The rendering library owns no navigation, progress, audio, or user data. */
(function(w){
 'use strict';
 if(!w.GenesisBuild)return;
 const loadThree=()=>w.MCModels?.needThree?.();
 const {GenesisPond:pond,GenesisMechanics:mechanics,GenesisTelescope:telescope,GenesisSky:sky}=w;
 const mounts={pond:0,mechanics:0,telescope:0,sky:0};
 function record(el,name){mounts[name]++;el.dataset.rendererBuild=w.GenesisBuild.commit}
 w.GenesisPond={mount(el){record(el,'pond');return pond.mount(el,{loadThree})}};
 w.GenesisMechanics={mount(el,id){record(el,'mechanics');return mechanics.mount(el,id,{loadThree})}};
 w.GenesisTelescope={mount(el){record(el,'telescope');return telescope.mount(el,{loadThree,poster:'films/statistics/observatory.webp'})}};
 let scene;
 function leave(){scene?.dispose();scene=null}
 function render(el,settings={}){
   if(!sky||!el)return;
   record(el,'sky');
   return sky.mount(el,{label:false,planet:{x:.74,y:.49,radius:.35},...settings});
 }
 function enter(root,where){
   if(where!=='menu'||!sky)return;
   const el=root.querySelector('.mv-intro');
   if(!el)return;
   try{
     el.classList.add('ge-horizon');
     scene=render(el,{planet:{x:.74,y:.55,radius:.48},detail:'auto'});
   }catch(error){el.classList.remove('ge-horizon');console.warn('Atlas horizon unavailable',error)}
 }
 w.MiraEngine=Object.freeze({commit:w.GenesisBuild.commit,enter,leave,render,
   status:()=>({mounts:{...mounts},sky:scene?.stats()})});
})(window);
