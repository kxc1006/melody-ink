// node tests/pulse-test.cjs [quantize.js]
'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const file=process.argv[2] || 'quantize.js';
const Q=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\n;Quantize;', {structuredClone}, {filename:file});
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,'expected '+b+' got '+a);
const part=times=>({offset:times[0],notes:times.slice(1).map((t,i)=>{
  const span=t-times[i];
  return {span,len:.4*span,p:60,velocity:80};
})});
const score=(...parts)=>({bpm:118,active:0,parts});
const at=p=>p.notes.reduce((a,n)=>{a.push(a.at(-1)+n.span);return a},[p.offset]);
const times=(p,expected)=>{
  const actual=at(p);
  assert.equal(actual.length,expected.length);
  actual.forEach((x,i)=>near(x,expected[i]));
};

// Synthetic timing fixtures. Both short-long and long-short pairs are
// between beats, and the final note is held past a regular boundary.
const src=score(part([.035,1.055,2.02,2.29,2.98,4.03,4.81,5.075,5.97,7.36]));
src.parts[0].notes.at(-1).len=src.parts[0].notes.at(-1).span;
const copy=structuredClone(src);
const rec=Q.recommendPulse(src);
assert(rec && rec.protectPulse && rec.step===1 && rec.strength===1 && rec.length===false);
assert.equal(typeof rec.reason,'string');
const aligned=Q.apply(src,rec);
const expected=[0,1,2,2+.27/.96,3,4,4+.78/1.045,5,6,7.39];
times(aligned.song.parts[0],expected);
near(aligned.maxMove,.075);
aligned.song.parts[0].notes.forEach((n,i)=>near(n.len,src.parts[0].notes[i].len));
assert.deepEqual(src,copy);
assert.equal(Q.apply(aligned.song,rec).changed,0);
assert.deepEqual(Q.apply(src,{...rec,strength:0}).song,src);
times(Q.apply(src,{...rec,strength:.35}).song.parts[0],
  at(src.parts[0]).map((x,i)=>x+.35*(expected[i]-x)));
assert.notDeepEqual(Q.apply(src,{step:1}).song,aligned.song);
for (const step of [.25,.5,1/3]) {
  assert.deepEqual(Q.apply(src,{step,protectPulse:true}).song,Q.apply(src,{step}).song);
}

// Empty, brief, subdivided, off-beat, sparse, and steadily drifting examples.
const weak=[
  [0],[0,.99,2,3], [0,.48,1.02,1.5,2,2.51,3,3.49,4],
  [.25,1.25,2.25,3.25,4.25,5.25],
  [0,2.02,3.98,6,8,10], [0,.9,1.8,2.7,3.6,4.5,5.4,6.3,7.2]
];
for (const pattern of weak) {
  const s=score(part(pattern));
  assert.equal(Q.recommendPulse(s),null);
  assert.deepEqual(Q.apply(s,rec).song,Q.apply(s,{step:1}).song);
}
const mixed=score(src.parts[0],part(weak[2]));
assert(Q.recommendPulse(mixed));
assert.equal(Q.recommendPulse(mixed,{scope:'all'}),null);
assert.deepEqual(Q.apply(mixed,rec).song.parts[1],mixed.parts[1]);
mixed.active=1;
assert.equal(Q.recommendPulse(mixed),null);
const ensemble=score(src.parts[0],part([.04,1.02,2.09,3,4.045,5.1]),part([0]));
const all=Q.recommendPulse(ensemble,{scope:'all'});
assert(all);
const both=Q.apply(ensemble,{...all,scope:'all'}).song;
times(both.parts[0],expected);
times(both.parts[1],[0,1,2,3,4,5.055]);
assert.deepEqual(both.parts[2],ensemble.parts[2]);

// A held predecessor blocks an earlier first attack. The next unselected
// attack follows the last selected one too closely to snap that one later.
const selected=score(part([.36,1.045,1.975,2.56,3.02,4.04,4.94,4.956,5.21]));
selected.parts[0].notes[0].len=selected.parts[0].notes[0].span;
const scope={scope:'selection',range:[6,1]};
const local=Q.recommendPulse(selected,scope);
assert(local);
const moved=Q.apply(selected,{...scope,...local});
assert.equal(moved.total,6);
times(moved.song.parts[0],[.36,1.045,2,2+.585/1.045,3,4,4.94,4.956,5.21]);
for (const i of [0,7]) assert.deepEqual(moved.song.parts[0].notes[i],selected.parts[0].notes[i]);
assert.equal(Q.recommendPulse(selected,{scope:'selection'}),null);
assert.equal(Q.recommendPulse(selected,{scope:'selection',range:[2,3]}),null);
console.log('PASS pulse alignment, unequal subdivisions, strength, gates, fallback, ensembles and selection boundaries.');
