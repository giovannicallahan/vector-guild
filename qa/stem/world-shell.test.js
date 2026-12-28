/* Parse every classic script before starting expensive browser replay. */
'use strict';
const test=require('node:test'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
test('STEM entry scripts parse as classic browser scripts',()=>{
 const root=path.resolve(__dirname,'../../game');
 const scripts=[...fs.readFileSync(path.join(root,'learn.html'),'utf8').matchAll(/<script\s+src="([^"]+)"\s*>/g)].map(a=>a[1]);
 for(const key of ['stem/cosmos.js','stem/notebook.js','stem/worlds/projects.js'])assert.ok(scripts.includes(key));
 assert.equal(new Set(scripts).size,scripts.length);
 for(const filename of scripts)new vm.Script(fs.readFileSync(path.join(root,filename),'utf8'),{filename});
});
