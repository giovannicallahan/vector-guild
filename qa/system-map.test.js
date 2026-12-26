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
  for(const h of [320,380,500,568,680,750,818,932,1024,1366]){
    if(w<490&&h<380)continue;
    const insets={top:h<=550?(w>=490?53:104):w>=970?90:132,
      bottom:h<=550?64:Math.min(105,59+h*.036),left:0,right:0};
    const heights=art.map(()=>Math.ceil(Math.min(19,Math.max(14,w*.036))*1.35+5));
    const {spots}=atlas(w,h,insets,heights),buttons=[];
    assert.equal(spots.length,5);
    for(const [i,{x,y,d,hit,half}] of spots.entries()){
      const a={left:x-hit/2,right:x+hit/2,top:y-half,bottom:y+half+heights[i]};
      const context=' in '+w+'×'+h+' for '+art[i];
      assert.ok(d<=hit&&hit>=44&&a.bottom-a.top>=44,'touch target'+context);
      assert.ok(a.left>=insets.left&&a.right<=w-insets.right&&a.top>=insets.top&&
        a.bottom<=h-insets.bottom,'universe fits'+context);
      for(const b of buttons){
        assert.ok(a.left>=b.right||a.right<=b.left||a.bottom<=b.top||a.top>=b.bottom,
          'universe overlap'+context);
      }
      buttons.push(a);
    }
    count++;
  }
  for(const n of [3,4,7,12]){
    const {cols,unit,label}=bounds(w,n);
    assert.equal(cols,Math.min(n,w<565?2:w<900?3:4));
    for(let variant=0;variant<5;variant++){
      const sizes=Array.from({length:n},(_,i)=>(i%4+1)*20);
      const arts=Array.from({length:n},(_,i)=>art[(i+variant)%5]);
      if(w>=555){
        const landscape=bounds(w,n,260);
        assert.equal(landscape.cols,Math.min(n,4));
        const small=system(w,landscape.cols,landscape.unit,sizes,arts,320,60);
        check(w,small,Array(n).fill(landscape.label),sizes,arts);
      }
      const layout=system(w,cols,unit,sizes,arts);
      const tall=system(w,cols,unit,sizes,arts,980,145);
      assert.ok(tall.h>=980&&tall.h>=145+layout.h);
      check(w,tall,Array(n).fill(label),sizes,arts);
      check(w,layout,Array(n).fill(label),sizes,arts);
    }
  }
}
for(const [w,h] of [[1920,1080],[2560,1440],[3840,2160],[7680,4320]]){
  const header=h*.086;
  for(const n of [8,9,10,12]){
    const {cols,unit,label}=bounds(w,n,h-header);
    const sizes=Array.from({length:n},(_,i)=>Math.ceil(.024*h)*(i%3===0?2:1));
    const arts=Array.from({length:n},(_,i)=>art[i%5]);
    const layout=system(w,cols,unit,sizes,arts,h,header);
    check(w,layout,Array(n).fill(label),sizes,arts);
    assert.ok(layout.spots.every(p=>p.d>h*.123),'legible globe size at '+w);
  }
}
console.log('System map passed',count,'layouts with full planet and label bounds.');
