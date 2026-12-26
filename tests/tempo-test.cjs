// node tests/tempo-test.cjs [path/to/tempo.js]
'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const file=process.argv[2] || 'tempo.js';
const T=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\n;Tempo;', {structuredClone}, {filename:file});

// Synthetic inter-attack durations in seconds, no melody.
function fixture(gaps, bpm=84) {
  const notes=[...gaps,3].map((sec,i)=>({
    span:sec*bpm/60, len:sec*bpm/120, extra:{index:i}
  }));
  return {active:0,bpm,meta:{id:'fixture'},parts:[{notes,offset:.73,volume:.7}]};
}
const equal=(bpm,n=8)=>Array(n).fill(60/bpm);
for(let bpm=40;bpm<=220;bpm++) {
  const r=T.estimate(fixture(equal(bpm)));
  assert.equal(r?.bpm,bpm);
  assert.equal(r.count,9);
  assert(['low','medium','high'].includes(r.confidence));
}
for(const gaps of [
  [.51,.49,.3,.2,.5,.48,.52,.505,.495], // swung pair and jitter
  [.25,.25,.5,.5,.25,.25,.5,.5],       // even subdivisions
  [.5,.5,1,.5,.5,.5,1,.5,.5],         // skips
  [1/6,1/6,1/6,.5,.5,.5,.5,.5]        // triplet
]) assert.equal(T.estimate(fixture(gaps)).bpm,120);
assert.equal(T.estimate(fixture(Array(10).fill(.2))).bpm,150);
for(const gaps of [[],[.3],[.4,.4],[.12,.76,.13,.54,.15,.2,1.2,.33],
                   [.3,.45,.8,.9,.7,.11,.65],[0,.5,.5,.5,.5]]) {
  assert.equal(T.estimate(fixture(gaps)),null);
}
const source=fixture(equal(77));
const part=fixture(equal(151,12)).parts[0];
source.parts.push(part,{notes:[],offset:1,muted:true});
source.active=1;
part.offset=100;
part.notes.at(-1).span=900;
part.notes.at(-1).len=.003;
part.notes.unshift({p:null,span:2,len:1});
part.notes[3].span-=.2;
part.notes.splice(4,0,{p:null,span:.2,len:.1});
part.notes.push({p:null,span:4,len:1});
const initial=structuredClone(source);
assert.equal(T.estimate(source).bpm,151);
assert.equal(T.estimate(source).count,13);
const near=(a,b)=>assert(Math.abs(a-b)<1e-7, a+' ≠ '+b);
for(const target of [40,84,134,220]) {
  const out=T.regrid(source,target);
  assert.equal(out.bpm,target);
  assert.equal(T.estimate(out).bpm,151);
  assert.notEqual(out.meta,source.meta);
  assert.deepEqual(out.meta,source.meta);
  for (const [i,p] of source.parts.entries()) {
    const q=out.parts[i];
    assert.notEqual(q,p);
    assert.equal(q.volume,p.volume);
    assert.equal(q.muted,p.muted);
    near(p.offset*60000/source.bpm,q.offset*60000/out.bpm);
    assert.equal(p.notes.length,q.notes.length);
    for (const [j,n] of p.notes.entries()) {
      const m=q.notes[j];
      assert.notEqual(m,n);
      if (n.extra) assert.notEqual(n.extra,m.extra);
      assert.deepEqual(m.extra,n.extra);
      for (const key of ['span','len']) near(n[key]*60000/source.bpm,m[key]*60000/out.bpm);
    }
  }
}
assert.deepEqual(initial,source);
for(const invalid of [0,NaN,Infinity,-30]) assert.throws(()=>T.regrid(source,invalid));
console.log('Tempo tests passed');
