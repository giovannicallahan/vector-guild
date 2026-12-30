/* Settings > Text size scales the root font, so Atlas type must be in rem.
   The browser layout check is qa/stem/atlas-text-size.cjs. */
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {bounds,atlas,fits,grid}=require('../game/system-map.js');
const css=fs.readFileSync(path.join(__dirname,'../game/system-map.css'),'utf8')
  .replace(/\/\*[\s\S]*?\*\//g,'');

test('no Atlas font is sized in px',()=>{
  const fonts=[...css.matchAll(/(?<![-\w])font(?:-size)?\s*:\s*([^;}]+)/g)].map(m=>m[1]);
  assert.ok(fonts.length>8,'found the font declarations');
  assert.deepEqual(fonts.filter(value=>/[\d.]px\b/.test(value)),[]);
  assert.match(css,/html\.mira-ui\{--mcs-u:\.0625rem\}/);
});

test('each text size sets the step for the viewport-width terms',()=>{
  for(const size of [125,150,200])
    assert.ok(css.includes('html.mira-ui[data-mv-scale="'+size+'"]{--mcs-k:'+size/100+'}'),String(size));
});

test('a chart column is never narrower than the longest word',()=>{
  assert.equal(bounds(360,11,600).cols,2);
  const {cols,label}=bounds(360,11,600,182);
  assert.equal(cols,1);
  assert.ok(label>=182&&label<=348);
  assert.deepEqual(bounds(390,11,700,0),bounds(390,11,700));
});

test('names too large for the five regions move to an even grid',()=>{
  const insets={top:190,bottom:160,left:0,right:0};
  const small=Array(5).fill(19),widths=Array(5).fill(90),large=Array(5).fill(40),wide=Array(5).fill(170);
  assert.ok(fits(390,844,insets,atlas(390,844,insets,small),widths,small));
  assert.ok(!fits(360,640,insets,atlas(360,640,insets,large),wide,large));
  const layout=grid(360,640,insets,wide,large);
  assert.ok(fits(360,640,insets,layout,wide,large));
  for(const [i,a] of layout.spots.entries()){
    assert.ok(a.x-85>=0&&a.x+85<=360,'name '+i+' on screen');
    assert.ok(a.y+a.half+40<=640-160,'name '+i+' above the bottom panel');
  }
});
