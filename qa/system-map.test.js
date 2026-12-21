/* Geometry checks without a renderer. Pass labels with one to four lines,
   including a narrow phone and both sides of each column breakpoint. */
'use strict';
const assert=require('node:assert/strict');
const {bounds,atlas,system,paths}=require('../game/system-map.js');
const widths=[264,288,300,320,360,375,393,412,480,540,564,565,580,650,740,815,899,900,976,1080,1280];
const art=['math','chance','science','proof','quantum'];
const sides={math:.55,chance:.82,science:.55,proof:.66,quantum:.71};
let count=0;
function check(width,layout,labels,heights,arts) {
  assert.doesNotMatch(paths(width,layout),/undefined|NaN|Infinity/);
  assert.equal(layout.spots.length,arts.length);
  const buttons=[];
  for(const [i,{x,y,d}] of layout.spots.entries()){
    const lw=labels[i]/2,edge=d*sides[arts[i]];
    assert.ok(d>=48&&x-edge>=0&&x+edge<=width,'planet touch area and artwork fit');
    const bound={left:x-lw,right:x+lw,top:y-d/2,bottom:y+d/2+12+heights[i]};
    assert.ok(bound.left>=0&&bound.right<=width&&bound.top>=0&&bound.bottom<=layout.h,'label fits');
    for(const b of buttons){
      assert.ok(bound.left>=b.right||bound.right<=b.left||bound.bottom<=b.top||bound.top>=b.bottom,
        'overlapping controls at width '+width+' for planet '+i);
    }
    buttons.push(bound);
  }
  count++;
}
for(const w of widths){
  const {unit,label}=bounds(w,true,5);
  const heights=[20,20,20,20,20];
  check(w,atlas(w,unit,heights),[.347,.376,.23,.376,.23].map(v=>Math.min(label,v*w)),heights,art);
  for(const n of [3,4,7,12]){
    const {cols,unit,label}=bounds(w,false,n);
    assert.equal(cols,Math.min(n,w<565?2:w<900?3:4));
    for(let variant=0;variant<5;variant++){
      const sizes=Array.from({length:n},(_,i)=>(i%4+1)*20);
      const arts=Array.from({length:n},(_,i)=>art[(i+variant)%5]);
      const layout=system(w,cols,unit,sizes,arts);
      check(w,layout,Array(n).fill(label),sizes,arts);
    }
  }
}
console.log('System map passed',count,'layouts with full planet and label bounds.');
