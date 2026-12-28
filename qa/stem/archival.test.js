/* Pure synthetic journals. No player profile, session or game launch.
   The migration adapter loads both save readers from the checkout and pristine 5.2. */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const C=require('../../game/genesis/host/checkpoint.js');
const {record}=require('../fixtures/genesis-51-audit/make.js');
const {fixtures,storage,reader,V2,A,B,NOTE,STEM,STATS}=require('./migration.test.js');
const json=JSON.stringify,plain=x=>JSON.parse(json(x));
const cap=262144,tab='migration-fixture';
const sidecars={[STEM]:'{"v":1,"revision":17}',[STATS]:'{"v":1,"revision":3,"events":[]}'};
function notebook(field='x'.repeat(160)){
  const entries=Array.from({length:120},(_,i)=>({id:'e'+(i+1),source:field,site:'Archive',t:i,tempC:null,
    instrument:field,calibration:field,quantity:field,value:1,unit:field,uncertainty:0.1,
    appearance:field,treatment:field,missing:null,n:null}));
  return record(500,{mission:{notebook:{next:121,entries,pinned:null,trials:[]}},extra:''});
}
const long=notebook();
long.extra='x'.repeat(168105-json(long).length); // pad an unknown field, preserving the 120 intact entries
function exact(size,seq=1){
  // The seal's damage check can vary in character width. Match the complete
  // slot length rather than guessing from the unescaped body length.
  for(let i=0;i<30;i++){
    const r={...(size>json(long).length?long:record(500)),t:500+i,extra:'🪐'};
    r.extra+='a'.repeat(size-C._seal(r,seq,tab).length);
    if(C._seal(r,seq,tab).length===size)return r;
  }
  throw Error('Could not prepare exact slot length');
}
const slots=r=>({...fixtures.both,[B]:C._seal(r,4,tab)});
const archive=d=>Object.fromEntries([A,B,NOTE].map(k=>[k,d.getItem(k)]));
const historySource=fs.readFileSync(require.resolve('../../game/stem/legacy-backup.js'),'utf8');
function history(disk){
  const nodes={},get=id=>nodes[id]??={isConnected:true};
  const win={VGSave:reader(disk).save,GenesisHost:{Checkpoint:C},localStorage:disk,confirm:()=>true};
  vm.runInNewContext(historySource,{window:win});
  win.STEMBackup.mount({isConnected:true,querySelector:sel=>get(sel.slice('#legacy-'.length))});
  return {
    async restore(file){
      const data=json(file);
      get('file').files=[{size:Buffer.byteLength(data),text:async()=>data}];
      await get('file').onchange();
      return get('status').textContent;
    },
    undo(){get('undo').onclick();return get('status').textContent}
  };
}
test('5.2 map, both slots and home label survive a cross-version backup, restore and re-export',()=>{
  for(const source of [fixtures.both,slots(long)]){
    const src=storage(source),out=reader(src,true).save.exportBackup();
    assert.equal(out.skipped,null);
    assert.equal(out.data.genesis.body,JSON.parse(source[B]).body);
    assert.deepEqual(plain(out.data.genesis.keys),archive(src));
    const dst=storage(sidecars);
    for(let attempt=0;attempt<2;attempt++){
      const api=reader(dst),result=api.save.importAny(plain(out.data));
      assert.deepEqual(plain(result.restored),['map','expedition']);
      assert.equal(result.ok,true);
      assert.equal(result.partial,false);
      assert.deepEqual(plain(result.skipped),[]);
      assert.deepEqual(dst.snapshot(),{...source,...sidecars});
      assert.deepEqual(plain(api.save.exportBackup()),plain(out));
    }
    assert.deepEqual(src.snapshot(),source);
    if(source===fixtures.both){
      const prev=storage(),rollback=reader(prev,true).save.importAny(plain(out.data));
      assert.equal(rollback.partial,false);
      assert.deepEqual(prev.snapshot(),source);
    }
  }
});
test('168105-character body survives standalone import and History recovery while old standalone importer refused it',async()=>{
  assert.equal(json(long).length,168105);
  assert.equal(long.mission.notebook.entries.length,120);
  const file=C.wrap(long),original={...fixtures.both,...fixtures.partial,...sidecars};
  const disk=storage(original),ui=history(disk);
  assert.equal(reader(storage(),true).log.import(file).code,'too-large');
  for(const [item,scope] of [[file,'archived expedition'],[reader(storage(slots(long))).save.exportBackup().data,'map and archived expedition']]){
    assert.match(await ui.restore(item),new RegExp('^Restored the '+scope));
    assert.deepEqual(plain(reader(disk).log.load().record),long);
    assert.equal(disk.getItem(V2),item===file?original[V2]:fixtures.both[V2]);
    const after=disk.snapshot();
    assert.match(await ui.restore(item),/already here/);
    assert.deepEqual(disk.snapshot(),after);
    assert.match(ui.undo(),/Reinstated/);
    for(const [k,v] of Object.entries(original))assert.equal(disk.getItem(k),v,k);
  }
});
test('Write limit counts complete sealed UTF-16 units, inclusive, against both historical and current readers',()=>{
  assert.equal(C.MAX_CHARS,cap);
  for(const [limit,old] of [[131072,true],[cap,false]]){
    for(const delta of [-1,0,1]){
      const r=exact(limit+delta);
      const disk=storage({...fixtures.partial,...sidecars}),before=disk.snapshot();
      const raw=C._seal(r,1,tab),file=C.wrap(r);
      assert.equal(raw.length,limit+delta);
      assert.ok(Buffer.byteLength(raw)>raw.length);
      const log=reader(disk,old).log,result=log.import(file);
      if(delta<=0){
        assert.equal(result.ok,true);
        assert.equal(disk.getItem(A),raw);
        assert.deepEqual(plain(log.export()),file);
      }else{
        assert.equal(result.code,'too-large');
        assert.deepEqual(disk.snapshot(),before);
        assert.equal(disk.writes.length,0);
      }
    }
  }
});
test('Malformed or oversized archives cannot replace an existing journal in History or the map adapter',async()=>{
  const prior={...fixtures.both,...fixtures.partial,...sidecars},valid=plain(reader(storage(slots(long))).save.exportBackup().data);
  const atLimit=exact(cap,4),atCap=slots(atLimit);
  const file=plain(reader(storage(atCap)).save.exportBackup().data);
  const good=storage(sidecars);
  assert.equal(reader(good).save.importAny(file).partial,false);
  assert.deepEqual(good.snapshot(),{...atCap,...sidecars});
  const oversized=exact(cap+1,4);
  const bad=[
    {...C.wrap(oversized),keys:{[B]:C._seal(oversized,4,tab)}},
    C.wrap({...long,extra:'z'.repeat(cap)}),
    {...valid.genesis,keys:{...valid.genesis.keys,[B]:valid.genesis.keys[B].slice(0,-1)}},
    {...valid.genesis,body:valid.genesis.body.slice(0,-2)},
    {...valid.genesis,keys:{...valid.genesis.keys,[STATS]:'wrong'}},
    {...valid.genesis,keys:{...valid.genesis.keys,[NOTE]:'{broken'}},
    {...valid.genesis,keys:{...valid.genesis.keys,[B]:C._seal(record(1000),5,tab)}},
    C.wrap({...long,h:long.n})
  ];
  for(const genesis of bad){
    const item={...valid,genesis};
    const disk=storage(prior),status=await history(disk).restore(item);
    assert.match(status,/No changes made/);
    assert.deepEqual(disk.snapshot(),prior);
    const result=reader(disk).save.importAny(item);
    assert.equal(result.ok,true);
    assert.equal(result.partial,true);
    assert.deepEqual(plain(result.restored),['map']);
    assert.equal(result.skipped[0].code,'damaged');
    assert.deepEqual(disk.snapshot(),{...prior,[V2]:fixtures.both[V2]});
  }
});
test('Expansion from escaping is counted and an oversized or interrupted write preserves prior slots',()=>{
  const r=notebook('"'.repeat(45)+'x'.repeat(115));
  assert.ok(json(r).length<cap);
  assert.ok(C._seal(r,5,tab).length>cap);
  const original={...slots(long),...sidecars},disk=storage(original),log=reader(disk).log;
  assert.equal(log.load().ok,true);
  assert.equal(log.save(r).code,'too-large');
  assert.equal(log.import(C.wrap(r)).code,'too-large');
  assert.deepEqual(disk.snapshot(),original);
  disk.fail=A;
  assert.equal(log.save(long).code,'quota');
  assert.deepEqual(disk.snapshot(),original);
  assert.deepEqual(plain(log.load().record),long);
});
