'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const ctx = vm.createContext({structuredClone});
for (const name of ['music','drum-kit','drum-take']) {
  const filename = path.join(__dirname,'..',name+'.js');
  vm.runInContext(fs.readFileSync(filename,'utf8'),ctx,{filename});
}
const {Music, DrumKit:K, DrumTake:T} = vm.runInContext('({Music,DrumKit,DrumTake})',ctx);
const near = (a,b) => assert(Math.abs(a-b) < 1e-8, a+' != '+b);
const blank = (size, span) => Array.from({length:size}, () => K.step([],[],span));
const drums = (offset,size,span) => ({tone:'drums', offset, volume:.8, notes:blank(size,span)});
const note = (p,span,len=span) => ({p,span,len});
const active = drums(.5,48,.3125), other = drums(5,16,.5);
for (const [index,key] of [[0,40],[15,43],[20,42],[32,49],[47,40]]) {
  K.record(active.notes,key,index);
}
active.notes[16] = K.step([36,38,42],[38,42],.3125,{38:-.125,42:.25});
active.notes[31] = K.step([100],[],.3125,{100:.875});
other.notes[0] = K.step([40],[],.5,{40:.75});
other.notes[1] = K.step([42,40],[42],.5,{40:-.25});
other.notes[2] = K.step([100,36],[],.5,{100:.1,36:-.3});
other.notes[10] = K.step([46,53],[53],.5);
other.notes[11] = K.step([49,51],[],.5,{51:-.25});
const piano = {tone:'piano',offset:4.75,notes:[
  note(60,1.5,1), note(62,2,.5), note(null,1), note(64,1.25,2), note(67,1)
]};
const silent = {tone:'bass',offset:5,notes:[note(60,.75,.2),note(62,.25)]};
const late = {...silent,offset:10.5};
const song = structuredClone({bpm:120,active:2,parts:[piano,other,active,silent,late],meta:{name:'take'}});
const original = structuredClone(song);
const take = T.prepare(song,1,1); // [5.5,10.5) project beats
const kit = take.parts[2];
assert.equal(take.active,2);
assert.equal(take.parts.length,5);
near(take.bpm,96);
near(Music.duration(take),2.5);
assert.equal(kit.offset,0);
assert.equal(kit.notes.length,16);
assert(kit.notes.every(n=>n.span===.25 && n.len===.25));
assert.equal(K.hitCount(kit.notes),4);
assert.deepEqual([...kit.notes[0].hits],[36,42]);
assert.deepEqual([...kit.notes[0].accents],[42]);
assert.equal(kit.notes[0].shifts[42],.25);
assert.equal(kit.notes[15].shifts[100],.875);
assert.equal(take.parts[4].notes.length,0);

// Check physical time, including held notes, rests, simultaneous accents,
// attacks just outside the loop, and shifted attacks just inside.
function events(part) {
  let t=part.offset;
  const out=[];
  for (const n of part.notes) {
    if (n.hits) for (const k of n.hits) {
      out.push([k,(t+(n.shifts?.[k]||0)*n.span)*60/take.bpm,n.accents.includes(k)?1:0]);
    }
    else if (n.p!=null && n.len>0) out.push([n.p,t*60/take.bpm,n.len*60/take.bpm]);
    t+=n.span;
  }
  return out;
}
function check(part, expected) {
  const got=events(part);
  assert.equal(got.length, expected.length);
  expected.forEach(([key,at,end],i)=>{
    assert.equal(got[i][0],key);
    near(got[i][1],at);
    near(got[i][2],end);
  });
}
check(take.parts[0],[[60,0,.125],[62,.375,.25],[64,1.875,.625]]);
check(take.parts[1],[[42,0,1],[36,.175,0],[100,.275,0],[46,2.25,0],[53,2.25,1],[51,2.4375,0]]);
check(kit,[[36,0,0],[42,.0390625,1],[42,.625,0],[100,2.48046875,0]]);
check(take.parts[3],[[62,.125,.125]]);
assert.equal(K.hitCount(take.parts[1].notes),6);

// Merging an untouched take restores even the early hit omitted at the seam.
assert.deepEqual(structuredClone(T.merge(song.parts[2],1,kit)),song.parts[2].notes);
K.record(kit.notes,100,0,{accent:true});
K.record(kit.notes,36,6.25,{quantize:false});
const result=T.merge(song.parts[2],1,kit);
assert.equal(result.length,48);
assert(result.every(n=>n.span===.3125 && n.len===.3125));
assert.deepEqual(result.slice(0,16),song.parts[2].notes.slice(0,16));
assert.deepEqual(result.slice(32),song.parts[2].notes.slice(32));
assert.deepEqual([...result[16].hits],[36,42,100]);
assert.deepEqual([...result[16].accents],[42,100]);
assert.equal(result[22].shifts[36],.25);
result[22].shifts[36]=0;
result[0].hits.length=0;
assert.equal(kit.notes[6].shifts[36],.25);
take.meta.name='changed';
take.parts[0].notes[0].p=40;
assert.deepEqual(song,original);

// Open a window beyond the current track, including an empty bar in the gap.
for (const bars of [1,2,4,8]) {
  const extended=T.prepare(song,4,bars);
  near(Music.duration(extended),2.5*bars);
  const d=extended.parts[2];
  assert.equal(K.hitCount(d.notes),0);
  K.record(d.notes,36,16*bars-1);
  const merged=T.merge(song.parts[2],4,d);
  assert.equal(merged.length,16*(4+bars));
  assert.deepEqual(merged.slice(0,48),song.parts[2].notes);
  assert.equal(K.hitCount(merged.slice(48,64)),0);
  assert.equal(merged.at(-1).p,36);
  near(Music.duration({...song,parts:[{...song.parts[2],notes:merged}]}),.25+(4+bars)*2.5);
}
assert.deepEqual(song,original);
for (const args of [[-1,1],[0,0],[1,9],[1,1.5]]) assert.throws(()=>T.prepare(song,...args),/window/);
console.log('PASS detached drum take, backing crop, beat conversion, boundary hits, merge and extension');
