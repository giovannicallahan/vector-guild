/* node qa/rivet-grid.test.js — tap-only practice before the independent Toolkit check. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const grid = require('../game/rivet-grid.js');

function trial(options = {}) {
  let html = '', current, complete = 0;
  const actions = {}, dialog = {scrollTop: 0}, events = {}, heading = {focus() { heading.focused = true; }};
  const node = () => ({setAttribute(k,v) {this[k] = v;}, scrollIntoView() {}});
  const children = { h3: heading, input: node(), '.rg-board': node(), '.rg-math': node(), '.rg-value': node(), '.rg-hint': node() };
  const host = {
    addEventListener(k, fn) { events[k] = fn; },
    removeEventListener(k, fn) { assert.equal(events[k], fn); delete events[k]; },
    closest(k) { assert.equal(k, 'dialog'); return dialog; },
    querySelector(k) { return children[k] || actions[k]; },
    contains(b) { return Object.values(actions).includes(b); },
    set innerHTML(value) {
      html = value;
      current = html.match(/data-step="(\w+)"/)[1];
      for (const k of Object.keys(actions)) delete actions[k];
      for (const [,id,content] of html.matchAll(/<button type="button" data-rg="(\w+)"[^>]*>(.*?)<\/button>/gs)) {
        actions[`[data-rg="${id}"]`] = Object.assign(node(), {dataset:{rg:id}, textContent:content, closest(){return this;}});
      }
      assert.match(html, /<h3 tabindex="-1">/);
      if (!options.powers && !options.algebra) assert.doesNotMatch(html, /²/, 'no powers before q30');
      if (!options.algebra) assert.doesNotMatch(html, /n [−+] a/, 'no algebra before q32');
    }
  };
  const lab = grid.mount(host, {...options, next: () => ++complete});
  const click = id => {
    const button = actions[`[data-rg="${id}"]`];
    assert.ok(button, `${id} must be available at ${current}`);
    const before = current;
    dialog.scrollTop = 241;
    heading.focused = false;
    events.click({target:button});
    if (before !== current) {
      assert.ok(heading.focused, 'focus the new step');
      assert.equal(dialog.scrollTop, 0, 'start each new step at the top');
    }
  };
  return {
    lab, events, children, dialog, click,
    get html() {return html;}, get step() {return current;}, get complete() {return complete;},
    run(ids) {for (const id of ids.split(' ')) click(id);},
    shift(value) { events.input({target:{type:'range',value}}); },
    hidden(...values) {
      // Includes labels and any markup an assistive technology could read.
      const surfaces = html.replace(/<[^>]*>/g, ' ') + Array.from(html.matchAll(/(?:aria-[\w-]+|title)="([^"]*)"/g), m => m[1]).join(' ');
      for (const n of values) assert.doesNotMatch(surfaces, new RegExp('\\b'+n+'\\b'), `${current} should not disclose ${n}`);
    }
  };
}

// Count the actual plates in rivet coordinates, independently of the arithmetic explanation.
function area(svg) {
  const tiles = Array.from(svg.matchAll(/<rect width="(\d+)" height="(\d+)" fill="#(?:264153|466539|176560)"/g), m => +m[1] * +m[2]);
  assert.ok(tiles.every(v => v > 0));
  return tiles.reduce((x,y)=>x+y,0);
}

const t = trial();
assert.equal(t.lab.back(),false);
for (const key of ['fewer','cut','turn','place','remove']) {
  t.hidden(420,64,484);
  assert.equal(area(t.html),22*22);
  t.click(key);
}
assert.equal(t.step,'place');
t.hidden(420,64,484);
assert.match(t.children['.rg-hint'].textContent,/rectangle/);
assert.equal(t.lab.back(),true);
assert.equal(t.step,'turn');
t.click('undo');
assert.equal(t.step,'cut');
t.run('turn place add');
assert.match(t.html,/420 \+ 64 = 484/);
t.run('vary full');
assert.equal(t.step,'vary');
t.hidden(480,484);
t.click('small');
assert.match(t.html,/480 \+ 4 = 484/);
const board = t.children['.rg-board'], result = t.children['.rg-math'];
for(let shift=0; shift<=22; shift++) {
  t.shift(shift);
  const x=22+shift, y=22-shift;
  assert.equal(area(board.innerHTML), 484);
  assert.ok(board.innerHTML.includes('role="img"'));
  assert.ok(result.innerHTML.includes(x+' × '+y));
  assert.ok(result.innerHTML.includes('484'));
  if (x*y && shift) assert.ok(result.innerHTML.includes(`${x*y} + ${shift*shift} = 484`));
  assert.equal(t.children.input['aria-valuetext'], `Shift ${shift}. Rectangle ${x} by ${y}. Corner ${shift} by ${shift}.`);
  assert.equal((board.innerHTML.match(/<circle /g)||[]).length,3,'fixed cost pattern fills');
}
t.click('moreShift'); assert.equal(+t.children.input.value,22);
t.run('set2 less less less'); assert.equal(+t.children.input.value,0);
t.run('set8 moreShift'); assert.equal(+t.children.input.value,9);
t.run('compare long');
assert.match(t.html,/30 × 14 \+ 64 = 484/);
t.lab.back(); t.lab.back();
assert.equal(t.step,'slide');
assert.match(t.html,/value="9"/);
t.run('compare short near still stillUp');
t.hidden('9,409',9409);
t.click('balance');
assert.match(t.html,/9,400 \+ 9 = 9,409/);
t.run('five uneven');
t.hidden('1,225',1225);
t.click('tens');
assert.match(t.html,/1,200 \+ 25 = 1,225/);
t.run('transfer wrong');
t.hidden('1,369',1369);
t.click('round');
assert.match(t.html,/1,360 \+ 9 = 1,369/);
t.lab.back();
t.run('down reverse');
assert.equal(area(t.html),48*52);
t.run('fold plus');
assert.equal(area(t.html),48*52);
t.hidden('2,496',2496);
assert.equal(t.complete,0);
t.click('subtract');
assert.match(t.html,/2,500 − 4 = 2,496/);
t.click('continue');
assert.equal(t.complete,1);
while(t.lab.back()) {}
assert.equal(t.step,'predict');
t.lab.destroy();
t.lab.destroy();
assert.deepEqual(t.events,{});
assert.equal(t.lab.back(),false);
for (const algebra of [false,true]) {
  const p = trial({powers:true,algebra});
  p.run('same cut turn place add');
  assert.match(p.html,/22² = 30 × 14 \+ 8²/);
  p.run('vary small compare short near balance five tens transfer round reverse fold subtract');
  assert.equal(p.html.includes('n² = (n + a)(n − a) + a²'),algebra);
  p.lab.destroy();
}
const css = fs.readFileSync(path.resolve(__dirname,'../game/rivet-grid.css'),'utf8');
assert.match(css,/prefers-reduced-motion:reduce[^}]+animation:none/);
console.log('Rivet grid passed all 23 shifts, both directions, alternate choices, answer hiding, notation gates, undo and cleanup.');
