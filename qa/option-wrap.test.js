/* Option switches wrap between words. The browser check is qa/stem/option-wrap.cjs. */
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const css=fs.readFileSync(path.join(__dirname,'../game/stem/field/studio.css'),'utf8');

test('an option switch splits a word only when it cannot fit a full row',()=>{
  const rule=css.match(/^\.fl \.fl-switch button \{([^}]*)\}/m)?.[1];
  assert.ok(rule,'found the switch button rule');
  // break-word keeps the longest word as the button's minimum width, and a
  // block button lets that word still break when it is wider than the row.
  for(const part of ['display:block','min-width:auto','max-width:100%','overflow-wrap:break-word'])
    assert.ok(rule.split(';').includes(part),part);
});
