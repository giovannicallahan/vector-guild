/* A "+/−" key for number answers. Many Android number pads (inputmode="decimal") have no minus key, so a negative
   answer could not be typed. While such a box has focus, one button sits over its right end; pressing it adds or
   removes a leading minus sign and keeps the keyboard open. It is 44 px tall (the touch-target floor) and sits right
   after its box in the page, so a screen reader reaches it next to the field it changes (4.4). Classic script, no network, works on every page.
   window.VGSignKey.flip(text) is the pure part (qa/signkey.test.js). */
(function(root){
'use strict';
/* Adds or removes one leading minus. A typed Unicode minus (−) counts as a minus too. Leading spaces are dropped. */
function flip(text){
  var s=String(text==null?'':text).replace(/^\s+/,'');
  return /^[-−]/.test(s)?s.slice(1):'-'+s;
}
root.VGSignKey={flip:flip};
var doc=root.document;if(!doc||!doc.addEventListener)return;

var btn=null,target=null,hideTimer=0;
function wanted(e){return !!e&&e.tagName==='INPUT'&&!e.disabled&&!e.readOnly&&e.getAttribute('data-no-sign')!=='true'&&(e.getAttribute('inputmode')==='decimal'||e.getAttribute('inputmode')==='numeric')}
function make(){
  var b=doc.createElement('button');b.type='button';b.id='vg-signkey';b.textContent='+/−';
  b.setAttribute('aria-label','Make the number negative or positive');
  b.style.cssText='position:fixed;z-index:2147483000;min-width:44px;height:44px;padding:0 10px;border-radius:8px;border:1px solid #8cddd4;'+
    'background:#19262a;color:#edf0dd;font:600 15px/1 monospace;touch-action:manipulation;display:none';
  /* Keep focus (and the keyboard) on the answer box. */
  b.addEventListener('pointerdown',function(e){e.preventDefault()});
  b.addEventListener('mousedown',function(e){e.preventDefault()});
  b.addEventListener('click',function(){
    if(!target)return;
    var v=flip(target.value);target.value=v;
    try{target.focus({preventScroll:true});target.setSelectionRange(v.length,v.length)}catch(e){}
    target.dispatchEvent(new root.Event('input',{bubbles:true}));
  });
  return b;
}
function place(){
  if(!btn||!target)return;
  if(!target.isConnected){hide();return}
  // Inline fields share a grid cell with the key. Layout moves both together,
  // including when the narration above them collapses without a resize.
  if(btn.style.position==='static')return;
  var r=target.getBoundingClientRect(),w=btn.offsetWidth||44,h=44;
  /* Answer grids reserve space on the right. On other narrow fields keep the key outside. */
  var inside=r.width>=150||(r.width>=108&&target.closest?.('.answer-grid')),top=inside?r.top+(r.height-h)/2:r.top-h-4,left=r.right-w-(inside?4:0);
  if(top<4)top=r.bottom+4;
  btn.style.top=Math.round(top)+'px';btn.style.left=Math.round(Math.max(4,left))+'px';
}
root.VGSignKey.place=place;
function show(input){
  clearTimeout(hideTimer);target=input;
  if(!btn)btn=make();
  /* Right after its box: next in reading order, and inside the dialog when the box is in one (a modal dialog is drawn
     above the page). A box without a parent to hold it falls back to the dialog or the page. */
  if(input.parentNode&&input.insertAdjacentElement){if(btn.previousSibling!==input)input.insertAdjacentElement('afterend',btn)}
  else{var host=(input.closest&&input.closest('dialog'))||doc.body;if(btn.parentNode!==host)host.appendChild(btn)}
  btn.style.position=input.getAttribute('data-sign-inline')==='true'?'static':'fixed';
  btn.style.display='block';place();
}
function hide(){if(btn)btn.style.display='none';target=null}
doc.addEventListener('focusin',function(e){if(wanted(e.target))show(e.target);else if(e.target!==btn)hide()});
doc.addEventListener('focusout',function(e){if(e.target===target){clearTimeout(hideTimer);hideTimer=setTimeout(function(){if(doc.activeElement!==target&&doc.activeElement!==btn)hide()},150)}});
root.addEventListener('scroll',place,true);
root.addEventListener('resize',place);
if(root.visualViewport&&root.visualViewport.addEventListener)root.visualViewport.addEventListener('resize',place);
})(typeof window!=='undefined'?window:globalThis);
