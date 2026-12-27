'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const file = path.join(__dirname, '../drum-kit.js');
let english = true;
const kit = vm.runInNewContext(fs.readFileSync(file, 'utf8') + '\nDrumKit;',
  {tr:(zh, en) => english ? en : zh}, {filename:file});
const keys = [49,51,53,46,42,44,50,47,43,40,37,100,38,36];
const lanes = kit.lanes;
assert.deepEqual(Array.from(lanes, l => l.key), keys);
assert.equal(new Set(lanes.map(l => l.short)).size, keys.length);
const bar = kit.bar();
assert.equal(bar.length, 16);
assert.equal(bar.reduce((n, s) => n + s.span, 0), 4);
assert.equal(kit.hitCount(bar), 0);
assert.equal(new Set(bar.map(s => s.hits)).size, 16);
assert.equal(new Set(bar.map(s => s.accents)).size, 16);

const input = kit.step([36, 46], [36, 46], .375);
const before = JSON.stringify(input);
const switched = kit.toggle(input, 42);
assert.equal(JSON.stringify(input), before);
assert.deepEqual(structuredClone(switched), {p:36, hits:[36,42], accents:[36], span:.375, len:.375});
assert.equal(kit.hitCount([input, switched]), 4);
assert.deepEqual(structuredClone(kit.step([38,36,100,36,99], [38, 36, 100, -1])),
  {p:36, hits:[36,100], accents:[36,100], span:.25, len:.25});
assert.equal(kit.step([36], [], NaN).span, .25);
assert.equal(kit.toggle(switched, 36).p, 42);
assert.equal(kit.toggle(kit.step([36]), 36).p, 0);
assert.equal(kit.toggle({p:36, span:.5}, 42).hits.length, 2);
for (const group of [[42,44,46],[38,100]]) {
  for (const k of group) for (const next of group) {
    if (k === next) continue;
    const changed = kit.toggle(kit.step([k], [k]), next);
    assert.deepEqual([...changed.hits], [next]);
    assert.deepEqual([...changed.accents], []);
  }
}
for (const k of keys) {
  const normal = kit.toggle(kit.step(), k);
  const accented = kit.toggle(normal, k, true);
  assert.deepEqual([...accented.accents], [k]);
  assert.deepEqual(kit.toggle(accented, k, true), normal);
  assert.deepEqual(kit.toggle(kit.step(), k, true), accented);
  assert.deepEqual(kit.toggle(accented, k), kit.step());
}

// A partial final bar has its own indices and no strokes from earlier bars.
bar[15] = switched;
const notes = [...bar, kit.step([100,53], [53])];
const source = JSON.stringify(notes);
for (english of [true, false, true]) {
  const a = kit.score(notes, 0), b = kit.score(notes, 1);
  assert.equal(lanes[0].name, english ? 'Crash' : '强音镲');
  assert.equal(kit.name(100), english ? 'Ghost snare' : '军鼓幽灵音');
  assert.equal(kit.name(40), english ? 'Snare 2' : '军鼓 2');
  assert.equal(kit.name(38), english ? 'Snare' : '军鼓 1');
  assert(a.includes(english ? 'Closed hat' : '闭镲'));
  assert(b.includes(english ? 'Bar 2' : '第 2 小节'));
  assert(b.includes(english ? 'Accent' : '重音'));
  assert.equal(/\p{Script=Han}/u.test(a + b), !english);
  assert(a.includes('data-key="36" data-step="15"'));
  assert(!a.includes('data-key="100"'));
  assert(b.includes('data-key="100" data-step="0"'));
  assert(!b.includes('data-key="36"'));
  assert(!kit.score([], 0).includes('data-key='));
  assert(!/undefined|NaN|Infinity/.test(a + b + kit.score([], 0)));
  assert.equal(JSON.stringify(notes), source);
}
console.log('PASS drum model, independent cells, simultaneous hits, hi-hat and snare exclusions, accents and bilingual bar scores');
