'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({structuredClone});
for (const name of ['drum-kit','music','fingering','notation','sheet','variation','quantize','tempo','versions']) {
  const filename = path.join(__dirname, '..', name + '.js');
  vm.runInContext(fs.readFileSync(filename, 'utf8'), context, {filename});
}
const {DrumKit, Sheet, Variation, Quantize, Tempo, Versions} =
  vm.runInContext('({DrumKit, Sheet, Variation, Quantize, Tempo, Versions})', context);

const piano = {tone:'piano', shift:0, scale:'natural', volume:1, muted:false, offset:.07,
  notes:[60,64,67,72].map((p,i) => ({p, span:[.94,1.08,.96,1.1][i], len:.71}))};
const grid = DrumKit.bar();
grid[0] = DrumKit.step([36,42], [36]);
grid[3] = DrumKit.step([100]);
for (let i=4; i<15; i++) grid[i] = DrumKit.step([42]);
const drums = structuredClone({...piano, tone:'drums', offset:.13, notes:grid});
const solo = {bpm:96, active:0, parts:[piano]};
// Put percussion first so that it must not consume a voice index or a random draw.
const mix = {...solo, active:1, parts:[drums,piano]};
const original = structuredClone(mix);
const chords = Sheet.plan(solo, 'piano').chords;
assert.equal(chords[0].name, 'C');
assert.deepEqual(Sheet.plan(mix, 'piano').chords, chords);

for (const style of ['motif','groove','harmony']) {
  const result = Variation.rewrite(mix, style, 73);
  assert.deepEqual(result.parts[1], Variation.rewrite(solo, style, 73).parts[0], style);
  assert.deepEqual(structuredClone(result.parts[0]), drums, style);
}
const options = {scope:'all', step:.25, strength:1, length:true};
const aligned = Quantize.apply(mix, options);
assert.ok(aligned.changed > 0);
assert.equal(aligned.total, piano.notes.length);
assert.deepEqual(aligned.song.parts[1], Quantize.apply(solo, options).song.parts[0]);
assert.deepEqual(aligned.song.parts[0], drums);

assert.ok(Versions.sameMusic(mix, original));
for (const field of ['hits','accents']) {
  const edit = structuredClone(mix);
  edit.parts[0].notes[0][field].pop(); // Leave the primary pitch unchanged.
  assert.equal(Versions.sameMusic(mix, edit), false, field);
}

const shifted = Tempo.regrid(mix, 121);
assert.equal(shifted.bpm, 121);
const hats=DrumKit.bar().map((n,i)=>i%2===0?DrumKit.step([42]):n);
const eighths={bpm:96,active:0,parts:[{...drums,notes:hats}]};
assert.equal(Tempo.estimate(eighths).bpm,96);
assert.equal(Tempo.estimate(Tempo.regrid(eighths,97)).bpm,96);
assert.equal(Tempo.estimate({...eighths,bpm:121}).bpm,121);
assert.equal(Quantize.move(mix,0,1,.02).delta,0);
function timeline({parts:[part], bpm}) {
  let t = part.offset;
  return part.notes.flatMap(n => {
    const start = t;
    t += n.span;
    return [start, start + n.len, t].map(b => b * 60 / bpm);
  });
}
const hits = song => song.parts[0].notes.map(({p,hits,accents}) => ({p,hits,accents}));
assert.deepEqual(hits(shifted), hits(mix));
const times = timeline(shifted);
timeline(mix).forEach((t,i) => assert.ok(Math.abs(t - times[i]) < 1e-9, 'drum timing ' + i));
assert.deepEqual(mix, original);
console.log('Drum integration tests passed.');
