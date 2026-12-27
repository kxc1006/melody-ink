'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
let stored;
const context = vm.createContext({
  localStorage: {getItem:k => k==='melodyink.versions.v1' ? stored ?? null : null, setItem:(_,v) => {stored=v}},
  tr:(_,en) => en
});
for (const name of ['drum-kit','versions']) {
  const filename = path.join(__dirname, '..', name + '.js');
  vm.runInContext(fs.readFileSync(filename, 'utf8'), context, {filename});
}
const {DrumKit:kit, Versions} = vm.runInContext('({DrumKit, Versions})', context);
const free = {quantize:false};
const notes = kit.bar();
const untouched = notes.slice();
const kick = kit.record(notes, 36, 3.75, {...free, accent:true});
assert.equal(kick.index, 4);
assert.equal(kick.note, notes[4]);
assert.equal(kit.hitCount(untouched), 0);
assert.equal(notes[3], untouched[3]);
kit.record(notes, 46, 4.125, free);
assert.deepEqual(structuredClone(notes[4]), {
  p:36, hits:[36,46], accents:[36], span:.25, len:.25, shifts:{36:-.25,46:.125}
});

// A new take on a pad replaces it, and cannot erase neighbouring hits.
kit.record(notes, 36, 4.25, free);
assert.deepEqual([...notes[4].hits], [36,46]);
assert.deepEqual([...notes[4].accents], []);
assert.deepEqual({...notes[4].shifts}, {36:.25,46:.125});
kit.record(notes, 42, 4.15, {accent:true});
assert.deepEqual([...notes[4].hits], [36,42]);
assert.deepEqual([...notes[4].accents], [42]);
assert.deepEqual({...notes[4].shifts}, {36:.25});
kit.record(notes, 38, 4.375, {...free, accent:true});
kit.record(notes, 100, 3.875, free);
assert.deepEqual([...notes[4].hits], [36,42,100]);
assert.deepEqual([...notes[4].accents], [42]);
assert.deepEqual({...notes[4].shifts}, {36:.25,100:-.125});
const louder = kit.toggle(notes[4], 100, true);
assert.deepEqual([...louder.accents], [42,100]);
assert.deepEqual(louder.shifts, notes[4].shifts);
assert.notEqual(louder.shifts, notes[4].shifts);
const removed = kit.toggle(louder, 100);
assert.deepEqual({...removed.shifts}, {36:.25});
assert.equal(kit.toggle(removed, 36).shifts, undefined);
assert.equal(kit.step([36], [], .25, {36:0,42:.3}).shifts, undefined);

// Math.round's half-step boundary assigns an early stroke to the next cell.
assert.equal(kit.record(notes, 43, 2.5, free).index, 3);
assert.equal(notes[3].shifts[43], -.5);
assert.equal(kit.record(notes, 47, 2.5).index, 3);
assert.deepEqual({...notes[3].shifts}, {43:-.5});
assert.equal(kit.record(notes, 38, -1, free).index, 0);
assert.equal(kit.record(notes, 38, 17, free).index, 15);
assert.equal(notes[15].shifts[38], .999);
assert.equal(kit.record(notes, 38, 15.75).index, 15);
assert.equal(notes[15].shifts, undefined);
const edge = kit.bar();
edge[15] = kit.step([], [], .3);
assert.equal(kit.record(edge, 36, 15.75, {loop:true}).index, 0);
assert.equal(kit.record(edge, 49, 31.875, {...free, loop:true, accent:true}).index, 15);
assert.equal(edge[15].shifts[49], .875);
assert.equal(edge[15].span, .3);
assert.equal(kit.record(edge, 53, 32, {loop:true}).index, 0);
const orig = JSON.stringify(edge);
const snapped = kit.snap(edge);
assert.deepEqual([...snapped[15].accents], [49]);
assert.equal(snapped[15].span, .3);
assert.ok(snapped.every(n => !n.shifts));
snapped[15].hits.length = 0;
const wrap = kit.snap(edge, {loop:true});
assert.deepEqual([...wrap[0].hits], [36,53,49]);
assert.deepEqual([...wrap[0].accents], [49]);
assert.deepEqual(wrap[15], kit.step([], [], .3));
const extended = kit.snap([...edge, ...kit.bar()]);
assert.deepEqual([...extended[16].hits], [49]);
assert.equal(JSON.stringify(edge), orig);
for (const args of [[edge,36,Infinity], [edge,36,NaN], [edge,20,3], [[],36,0], [null,36,1]]) {
  assert.equal(kit.record(...args), null);
}
assert.equal(JSON.stringify(edge), orig);

// A timing-only change must survive version deduplication and restore.
const project = {id:'take', bpm:96, parts:[{tone:'drums', notes}]};
const older = structuredClone(project);
assert.ok(Versions.save(project, '录鼓前').ok);
kit.record(notes, 36, 4.125, free);
assert.equal(Versions.sameMusic(project, older), false);
assert.equal(Versions.save(project, '对齐鼓点前').reason, undefined);
assert.equal(Versions.save(project, '对齐鼓点前').reason, 'duplicate');
const [changed,initial] = Versions.list(project.id);
assert.equal(initial.name, 'Before recording drums');
assert.equal(changed.name, 'Before snapping drums');
assert.equal(initial.song.parts[0].notes[4].shifts[36], .25);
assert.equal(changed.song.parts[0].notes[4].shifts[36], .125);
console.log('PASS drum overdub, free timing, quantization, articulation changes, loop seam and version history');
