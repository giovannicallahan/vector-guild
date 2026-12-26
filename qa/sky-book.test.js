/* The map has no independent completion flag. Each real solved key can
   turn one light on, and restoring a different save recomputes the sky. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const w={},ctx=vm.createContext({window:w});
for(const f of ['trails.js','sky-book.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',f),'utf8'),ctx,{filename:f});
}
const {MCStarTrails:T,MCSkyBook:S}=w;
const names=new Set(),assignments=new Set(),keys=new Set();
assert.equal(S.charts.length,9);assert.equal(T.all.length,46);
const answers=['Alkaid','Alnilam','Acrux','Alpheratz','Sadr','Alcyone','Alsephina','Elnath','Spica'];
const faintness=(a,b)=>a[3]-b[3];
for(const [i,page] of S.charts.entries()){
  assert.ok(page.hint&&page.hint!==page.fact&&!page.hint.includes(page.why));
  const clue=S.outline(page);
  if(i===0)assert.match(clue,/handle.+Megrez, Alioth, Mizar, Alkaid/);
  if(i===1)assert.match(clue,/belt.+Mintaka, Alnilam, Alnitak/);
  if(i!==1)assert.ok(page.stars.every(([name])=>clue.includes(name)));
  assert.equal(page.answer,answers[i]);assert.ok(page.stars.some(row=>row[0]===page.answer));
  const points=S.project(page.stars);
  const indices=[...new Set(page.lines.replaceAll(' ','').split('').map(Number))].sort((a,b)=>a-b);
  assert.deepEqual(indices,Array.from(points.keys()));
  for(const [j,star] of page.stars.entries()){
    const [name,ra,dec,mag,region,id]=star;
    assert.ok(ra>=0&&ra<360&&Math.abs(dec)<=90&&mag>=-2&&mag<=7&&region);
    assert.equal(S.locate(id).name,name);assert.equal(S.locate(id).title,page.title);
    assert.equal(S.locate(id).i,i);assert.equal(S.locate(id).j,j);
    names.add(name);assignments.add(id);
    const label=S.labelBox(points,j,name);
    assert.ok(label,'no room for '+name);
    const [left,top,width]=label;
    for(const [x,y] of points){
      const closestX=Math.max(left,Math.min(left+width,x));
      const closestY=Math.max(top,Math.min(top+26,y));
      assert.ok(Math.hypot(x-closestX,y-closestY)>=12,name+' covers a star');
    }
    const [x,y]=points[j];
    assert.ok(x>=30&&x<=370&&y>=28&&y<=246);
    for(const [a,b] of points.slice(0,j))assert.ok(Math.hypot(x-a,y-b)>14);
  }
}
assert.equal(names.size,46);assert.equal(assignments.size,46);
assert.equal(S.charts[1].stars.slice(2,5).sort(faintness)[0][0],answers[1]);
assert.equal(S.charts[2].stars.slice().sort((a,b)=>a[2]-b[2])[0][0],answers[2]);
assert.equal(S.charts[3].stars.find(s=>s[4]==='Andromeda')[0],answers[3]);
assert.equal(S.charts[5].stars.slice().sort(faintness)[0][0],answers[5]);
assert.equal(S.charts[6].stars.filter(s=>s[4]==='Vela').sort(faintness)[0][0],answers[6]);
assert.equal(S.charts[7].stars.find(s=>s[4]==='Taurus')[0],answers[7]);
assert.deepEqual(Array.from(S.charts[8].stars.filter(s=>s[2]<0),s=>s[0]),['Spica']);
const square=S.project(S.charts[3].stars);
assert.ok(square[1][0]-square[0][0]>150,'crossing zero RA must not mirror the star chart');
w.MCVoyages={};
for(const t of T.all){
  assert.ok(assignments.has(t.id));
  for(const s of t.steps)keys.add(s.realm+'/'+s.key);
  for(let mask=0;mask<8;mask++){
    const save={realm:id=>({solved:t.steps.filter((s,i)=>s.realm===id&&(mask&(1<<i))).map(s=>s.key)})};
    const state=T.state(t,save);
    assert.equal(state.count,mask.toString(2).split('1').length-1);
    assert.equal(state.complete,mask===7);
    if(state.next)assert.equal(state.next.done,false);
  }
}
assert.equal(keys.size,138,'every stop is an independent mission');
console.log('PASS 46 catalog stars across nine projected sky patterns. All 368 trail completion states agree with mission progress.');
