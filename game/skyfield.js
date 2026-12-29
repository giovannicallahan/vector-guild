/* A camera-sized sky behind the scrolling system. The nebula, nearby stars
   and planets travel different distances. Only scroll and resize need JS. */
(function(root){
  'use strict';
  const systems=['math','chance','science','proof','quantum'];
  const skyId=index=>typeof index==='string'?index:
    (systems[index]||root.MCSectors?.galaxies[index-5]?.[0]||systems[0]);
  const source=(index,deep=false)=>'orbit/'+(deep?'deep/':'')+'sky-'+skyId(index)+'.webp';

  // The 8K master is a background image in the compositor. It is never a
  // 33 MP WebGL attachment or a texture required to fit MAX_TEXTURE_SIZE.
  // On handsets use the matching rotated, supersampled 2880-pixel exposure.
  function highResolution(width,height,dpr,detail,memory,saveData) {
    if(detail==='low'||(memory && memory<=4)||saveData)return false;
    const extent=Math.max(width,height)*Math.max(1,dpr||1);
    return extent>=(detail==='high'?2280:3160);
  }
  function plate(container,index,loaded){
    let current=null,pending=null,last='',key='',failed=false;
    let size;
    const orient=(image)=>{
      const {w,h}=size,portrait=h>w;
      const rotation=image.deep?(portrait?90:0):(portrait?0:-90);
      image.style.width=(rotation?h:w)+'px';
      image.style.height=(rotation?w:h)+'px';
      image.style.transform='translate(-50%,-50%) rotate('+rotation+'deg)';
    };
    function load(deep){
      const path=source(index,deep);
      if(last===path)return;
      last=path;
      if(pending){pending.onload=pending.onerror=null;pending.removeAttribute('src');pending=null}
      if(current?.getAttribute('src')===path)return;
      const im=container.ownerDocument.createElement('img');
      pending=im;im.className='mcs-plate';im.deep=deep;
      im.alt='';im.draggable=false;im.decoding='async';
      im.onload=()=>{
        if(im!==pending)return;
        pending=null;orient(im);
        container.replaceChildren(im);current=im;
        container.dataset.pixels=String(Math.max(im.naturalWidth,im.naturalHeight));
        loaded?.();
      };
      im.onerror=()=>{
        if(im!==pending)return;
        pending=null;
        if(deep){failed=true;load(false)}
      };
      im.src=path;
    }
    return {
      resize(w,h,detail){
        const dpr=root.devicePixelRatio||1;
        const k=[w,h,dpr,detail].join(':');if(k===key)return;
        key=k;size={w,h};
        if(current)orient(current);
        const deep=!failed&&highResolution(w,h,dpr,detail,root.navigator?.deviceMemory,root.navigator?.connection?.saveData);
        load(deep);
      },
      destroy(){
        if(pending){pending.onload=pending.onerror=null;pending.removeAttribute('src')}
        pending=current=null;container.replaceChildren();
      }
    };
  }
  function mapPlate(canvas,sector,ready){
    if(!canvas.parentElement||!root.CSS?.supports('mix-blend-mode','screen'))return null;
    const holder=canvas.ownerDocument.createElement('div');
    holder.className='mcs-distant';
    holder.setAttribute('aria-hidden','true');
    canvas.before(holder);
    let loaded=false;
    const field=plate(holder,['core','applied','beyond'][sector]||'core',()=>{
      const first=!loaded;
      loaded=true;canvas?.classList.add('mcs-composite');ready?.();
      const still=root.VGRadio?.display?.().reduced??root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      // Older WebViews need both ends of the fade.
      if(first&&!still)holder.animate?.([{opacity:0},{opacity:root.getComputedStyle(holder).opacity}],{duration:520,easing:'ease-out'});
    });
    let previous='';
    return {
      holder,
      get loaded(){return loaded},
      resize(w,h,detail){field.resize(w*1.08,h*1.08,detail)},
      position(x,y,zoom){
        const k='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) scale('+zoom.toFixed(4)+')';
        if(k!==previous){holder.style.transform=k;previous=k}
      },
      attach(next){canvas=next;canvas.classList.toggle('mcs-composite',loaded)},
      // The canvas may be shown again before this sky has faded, so let go of it first.
      release(){canvas?.classList.remove('mcs-composite');canvas=ready=null},
      destroy(){field.destroy();holder.remove();this.release()}
    };
  }

  // Reserve a narrow border for the camera drift. Very long maps never
  // need a map-height backing store, even on a high-density phone.
  function dimensions(width,height,chartHeight,dpr,detail,still){
    const light=detail==='low',full=detail==='high';
    const h=Math.min(chartHeight,height),travel=Math.max(0,chartHeight-h);
    const move=!light&&!still;
    const edge=move?16:0;
    const far=move?Math.min(travel*.095,h*.14):0;
    const near=move?Math.min(travel*.36,h*.32):0;
    const w=width+2*edge,sh=Math.ceil(h+2*edge+near);
    const scale=Math.min(Math.max(dpr||1,1),light?1.5:full?4:3.5,
      Math.sqrt((light?1050000:full?6000000:4200000)/(w*sh)),4096/Math.max(w,sh));
    return {h,travel,edge,far,near,w,sh,move,
      pw:Math.max(1,Math.floor(w*scale)),ph:Math.max(1,Math.floor(sh*scale))};
  }

  // A tiny optical point-spread function. Most stars are subpixel white or
  // blue-white cores. Only the brightest get a halo and diffraction spikes.
  function expose(canvas,index,spec,detail){
    const {pw,ph,w,sh}=spec;
    canvas.width=pw;canvas.height=ph;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    let seed=34751+index*1859;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const colours=['#afd5ff','#deeaff','#fff9ed','#ffce99'];
    const scale=pw/w,area=w*sh;
    ctx.globalCompositeOperation='lighter';
    // Scatter in device pixels so a distant star is never an enlarged CSS dot.
    const full=detail==='high',light=detail==='low';
    const count=Math.min(light?3300:full?24800:14300,Math.round(area/(light?245:full?89:142)));
    for(let i=0;i<count;i++){
      const x=random()*pw,y=random()*ph,flux=random()**5;
      ctx.fillStyle=colours[Math.floor(random()*colours.length)];
      ctx.globalAlpha=.11+.71*flux;
      const radius=Math.max(.47,scale*(.13+.43*flux));
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    ctx.scale(pw/w,ph/sh);
    for(let i=0;i<Math.min(light?60:full?172:126,area/(light?14500:9800));i++){
      const x=random()*w,y=random()*sh;
      const bright=i%7===0,r=bright?11+random()*13:3+random()*4;
      const color=colours[Math.floor(random()*colours.length)];
      const halo=ctx.createRadialGradient(x,y,0,x,y,r);
      halo.addColorStop(0,'#ffffff');
      halo.addColorStop(.8/r,color+'de');
      halo.addColorStop(2/r,color+'50');
      halo.addColorStop(.68,color+'09');
      halo.addColorStop(1,color+'00');
      ctx.fillStyle=halo;ctx.fillRect(x-r,y-r,2*r,2*r);
      if(!bright)continue;
      ctx.save();ctx.translate(x,y);
      for(let arm=0;arm<4;arm++){
        ctx.rotate(Math.PI*.5);
        const l=r*(arm%2?.48:.73);
        const ray=ctx.createLinearGradient(0,0,l,0);
        ray.addColorStop(0,'#ffffffed');ray.addColorStop(1,color+'00');
        ctx.fillStyle=ray;
        ctx.beginPath();ctx.moveTo(0,-.55);ctx.lineTo(l,0);ctx.lineTo(0,.55);ctx.fill();
      }
      ctx.restore();
    }
  }

  function mount(sky,index){
    const doc=sky.ownerDocument,scroller=sky.closest('.vgh-scroll')||root;
    const layer=doc.createElement('div'),gas=doc.createElement('div'),stars=doc.createElement('canvas');
    layer.className='mcs-depth';
    gas.className='mcs-cloud';
    const farPlate=plate(gas,index);
    stars.className='mcs-stars';
    layer.append(gas,stars);sky.prepend(layer);
    let spec,key,raf=0,paused=false;
    const sticky=root.CSS?.supports('overflow','clip')&&root.CSS.supports('position','sticky');
    if(!sticky)layer.style.position='absolute';
    function track(){
      if(!spec||paused)return;
      const {travel,far,near}=spec;
      const y=travel?Math.max(0,Math.min(travel,-sky.getBoundingClientRect().top)):0;
      const t=travel?y/travel:0;
      if(!sticky)layer.style.top=y+'px';
      gas.style.setProperty('--sky-offset',-t*far+'px');
      stars.style.setProperty('--sky-offset',-t*near+'px');
    }
    function scroll(){
      if(!paused&&!raf&&spec?.travel&&(!sticky||spec.move))raf=root.requestAnimationFrame(()=>{raf=0;track()});
    }
    function resize(width,height,chartHeight,detail,still){
      const dpr=root.devicePixelRatio||1;
      const next=[width,height,chartHeight,dpr,detail,still].join('/');
      if(next===key)return;
      key=next;
      spec=dimensions(width,height,chartHeight,dpr,detail,still);
      const {h,edge,far,w,sh,move}=spec;
      layer.style.height=h+'px';
      layer.classList.toggle('mcs-drift',move);
      for(const item of [gas,stars]){
        item.style.left=item.style.top=-edge+'px';
        item.style.width=w+'px';
        item.style.height=(item===stars?sh:h+2*edge+far)+'px';
      }
      farPlate.resize(w,h+2*edge+far,detail);
      expose(stars,index,spec,detail);
      track();
    }
    scroller.addEventListener('scroll',scroll,{passive:true});
    return {resize,
      pause(value){paused=value;if(!value)track()},
      destroy(){
        root.cancelAnimationFrame(raf);
        scroller.removeEventListener('scroll',scroll);
        farPlate.destroy();layer.remove();
      }
    };
  }
  root.MCSkyfield={mount,source,plate,mapPlate};
  if(typeof module!=='undefined'&&module.exports)module.exports={dimensions,source,highResolution};
})(typeof window==='undefined'?globalThis:window);
