// node quantize-test.cjs [path/to/quantize.js]
'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const file=process.argv[2]||'quantize.js';
const Q=vm.runInNewContext(fs.readFileSync(file,'utf8')+'\n;Quantize;', {structuredClone}, {filename:file});
const near=(a,b,msg='')=>assert(Math.abs(a-b)<1e-8,msg+' expected '+b+' got '+a);
const starts=p=>p.notes.reduce((a,n)=>{a.push(a.at(-1)+n.span);return a;},[p.offset]);
const fixture=(offset,spans,props={})=>({tone:'bass',scale:'natural',shift:-3,volume:.725,muted:false,offset,
  notes:spans.map((span,i)=>({span,len:span*.69,p:60+(i%7),velocity:57+i%67,extra:{id:i}})),...props});
const song=(...parts)=>({id:'test',active:0,title:'合拍测试',bpm:119,modified:42,parts});
function verifyTimes(part, expected) {
  const at=starts(part);assert.equal(at.length,expected.length);
  at.forEach((v,i)=>near(v,expected[i],'position '+i));
}
function freeze(x){if(x && typeof x==='object'){Object.freeze(x);Object.values(x).forEach(freeze)}return x}
let count=0;
function run(source,options) {
  const old=structuredClone(source);
  const r=Q.apply(freeze(source),options);
  assert.deepEqual(source,old,'modified input');
  assert.notEqual(source,r.song);
  assert.notEqual(source.parts,r.song.parts);
  assert.equal(r.song.parts.length,source.parts.length);
  assert.equal(r.shifted,false);
  assert(Number.isFinite(r.maxMove)&&r.maxMove>=0);
  assert.equal(r.song.bpm,source.bpm);assert.equal(r.song.id,source.id);
  assert.equal(r.song.active,source.active);assert.equal(r.song.modified,source.modified);
  let total=0,changed=0,max=0;
  for (const [i,a] of source.parts.entries()) {
    const b=r.song.parts[i];
    assert.notEqual(a,b);assert.notEqual(a.notes,b.notes);
    assert.equal(a.notes.length,b.notes.length);
    for(const k of ['tone','scale','shift','volume','muted'])assert.equal(a[k],b[k]);
    if(options?.scope!=='all' && source.active!==i){assert.deepEqual(a,b);continue}
    assert(Number.isFinite(b.offset)&&b.offset>=0);
    const x=starts(a), y=starts(b);
    let low=0, high=a.notes.length-1;
    if(options?.scope==='selection'){
      const range=options?.range;
      if(!range){assert.deepEqual(a,b);continue}
      low=Math.max(0, Math.min(...range));high=Math.min(high, Math.max(...range));
    }
    for(let j=0;j<a.notes.length;j++){
      const u=a.notes[j], v=b.notes[j];
      assert.notEqual(u,v);assert.notEqual(u.extra,v.extra);
      assert.equal(v.p,u.p);assert.equal(v.velocity,u.velocity);assert.deepEqual(u.extra,v.extra);
      assert(Number.isFinite(v.span)&&v.span>0);assert(Number.isFinite(v.len)&&v.len>0&&v.len<=v.span);
      if(j<low||j>high){
        near(y[j],x[j],'unselected onset '+j);near(v.len,u.len);
        if(j!==low-1)assert.deepEqual(u,v);
        continue;
      }
      total++;
      if(!options?.length)near(v.len, Math.min(v.span,u.len),'gate');
      const move=Math.abs(y[j]-x[j]);
      if(move>1e-9||Math.abs(v.len-u.len)>1e-9||Math.abs(v.span-u.span)>1e-9)changed++;
      max=Math.max(max,move,options?.length?Math.abs(y[j]+v.len-x[j]-u.len):0);
      if(j===high)max=Math.max(max,Math.abs(y[j+1]-x[j+1]));
    }
    assert(Math.abs(x.at(-1)-y.at(-1))<=(options?.step??.25)/2+1e-8,'track grew too far');
  }
  near(r.maxMove,max);assert.equal(r.total,total);assert.equal(r.changed,changed);
  count++;
  return r;
}
const two=song(fixture(.09,[.43,.56,.44,.55]),fixture(.21,[.8,1.03],{muted:true}),fixture(0,[]));
const full=run(two);
verifyTimes(full.song.parts[0],[0,.5,1,1.5,2]);
assert.equal(full.changed,4);near(full.maxMove,.09);
const half=run(two,{strength:.5});
verifyTimes(half.song.parts[0],[.045,.51,1.04,1.51,2.035]);
assert.deepEqual(run(two,{scope:'all',strength:0,length:true}).song,two);
const all=run(two,{scope:'all',length:true});
verifyTimes(all.song.parts[1],[.25,1,2]);
for(const p of all.song.parts){
  const times=starts(p);
  p.notes.forEach((n,i)=>near((times[i]+n.len)*4,Math.round((times[i]+n.len)*4),'release'));
}
assert.equal(run(all.song,{scope:'all',length:true}).changed,0);
const swing=run(song(fixture(.34,[.322,.36,.314])),{step:1/3});
verifyTimes(swing.song.parts[0],[1/3,2/3,1,4/3]);
const selection=run(two,{scope:'selection',range:[2,1],step:.5});
verifyTimes(selection.song.parts[0],[.09,.5,1,1.52,2.07]);
const held=song(fixture(.09,[.48,.5,.63]));
held.parts[0].notes[0].len=.48;
const keep=run(held,{scope:'selection',range:[1,1],step:.5});
assert(keep.song.parts[0].notes[0].span>=.48);
assert.equal(run(two,{scope:'selection',range:null}).total,0);
assert.equal(run(two,{scope:'selection',range:[-1,-1]}).total,0);
assert.equal(run(two,{scope:'selection',range:[6,9]}).total,0);
assert.equal(run(song(fixture(2.1,[])),{scope:'all'}).total,0);
const dense=song(fixture(.013,Array.from({length:3072},(_,i)=>.042+(i%7)*.012)));
run(dense,{step:1,length:true});
if(process.env.INK_BENCH==='1'){
  const align=()=>Q.apply(dense,{step:1,length:true});
  for(let n=0;n<5;n++)align();
  const ms=Array.from({length:31},()=>{
    const start=performance.now();
    align();
    return performance.now()-start;
  }).sort((a,b)=>a-b);
  console.log('3072 events, 31 runs: median '+ms[15].toFixed(2)+' ms; p95 '+ms[29].toFixed(2)+' ms');
}
let state=99;
const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
for(const step of [1,.5,.25,1/3]) for(const scope of ['track','selection','all']){
  for(let k=0;k<32;k++){
    const n=1+Math.floor(rand()*42);
    const randomTrack=()=>fixture(rand()*16,Array.from({length:n},()=>.005+rand()**3*2.1),{muted:rand()<.5});
    const data=song(randomTrack(),randomTrack(),fixture(0,[]));
    data.active=k%2;
    for(const p of data.parts)for(const v of p.notes)v.len*=.01+rand()*1.43;
    const options={step,scope,range:[Math.floor(rand()*n),Math.floor(rand()*n)],strength:[0,1,.41,1][k%4],length:!!(k%3)};
    run(data,options);
  }
}
console.log('PASS '+count+' timing cases: grids, triplets, interpolation, gate lengths, metadata, muted and empty tracks, locked selections, 3072-note stress case.');
let suggestions=0;
function recommend(data,options,expected){
  const before=structuredClone(data);
  const v=Q.recommend(freeze(data),options);
  assert.deepEqual(before,data);
  assert.equal(v.step,expected,JSON.stringify({options,v,expected}));
  assert(v.strength>0&&v.strength<=1&&v.length===false);
  assert.equal(typeof v.reason,'string');assert(v.reason.length>=4);
  run(data,{...options,...v});suggestions++;
}
for(const step of [1,.5,1/3,.25]){
  for(const jitter of [0,.012,.027,.045]){
    const pattern=Array.from({length:16},(_,i)=>step+((i%2)*2-1)*jitter);
    recommend(song(fixture(.021,pattern)),{},step);
  }
}
recommend(song(fixture(0,[.67,.32,.68,.35,.66,.33])),{},1/3);
recommend(song(fixture(.025,[.74,.25,1,.47,.28,.24,.76,.26])),{},.25);
recommend(song(fixture(.43,[1,1,1,1])),{},.5);
recommend(song(fixture(.25,[1,1,1,1])),{},.25);
recommend(song(fixture(0,[.11,.12,.08,.093,.116])),{},.25);
const sections=song(fixture(0,[1,1,.336,.338,.326,.326,.34,.334,1,1]),fixture(0,Array(80).fill(.25)));
recommend(sections,{scope:'selection',range:[0,1]},1);
recommend(sections,{scope:'selection',range:[7,2]},1/3);
recommend(sections,{scope:'all'},.25);
recommend(song(fixture(0,[])),{},.25);
console.log('PASS '+suggestions+' recommendations, absolute beat alignment, jitter, swing subdivisions, syncopation, phrase isolation and whole-score weighting.');
let nudges=0;
function nudge(data,t,i,requested,expected) {
  const before=structuredClone(data);
  const {song:after,delta}=Q.move(freeze(data),t,i,requested);
  assert.deepEqual(data,before);
  assert.notEqual(after,data);assert.notEqual(after.parts,data.parts);
  if(expected!==undefined)near(delta,expected);
  assert(Number.isFinite(delta));
  if(delta===0)assert.deepEqual(after,data);
  for(const [index,p] of data.parts.entries()){
    const q=after.parts[index];
    assert.notEqual(q,p);assert.notEqual(q.notes,p.notes);
    if(index!==t){assert.deepEqual(q,p);continue;}
    const old=starts(p), now=starts(q);
    assert(q.offset>=0);assert.equal(q.notes.length,p.notes.length);
    for(const [j,n] of p.notes.entries()){
      const got=q.notes[j];
      assert.notEqual(got,n);
      near(now[j]-old[j],j===i?delta:0,'absolute onset');
      assert(got.span>=got.len&&got.len>0);
      assert.equal(got.velocity,n.velocity);assert.equal(got.p,n.p);
      assert.deepEqual(got.extra,n.extra);
      if(j!==i)near(n.len,got.len,'unselected length');
      if(j===i&&i===p.notes.length-1)assert.deepEqual(got,n,'final note length');
      if(j===i&&i<p.notes.length-1)near(got.len,Math.min(got.span,n.len));
      if(j!==i&&j!==i-1)assert.deepEqual(n,got);
    }
    near(now.at(-1)-old.at(-1),i===p.notes.length-1?delta:0,'end');
  }
  nudges++;
  return after;
}
const testPhrase=song(fixture(.125,[1,.5,.75,1]),fixture(0,[.27,.58,.12],{muted:true}));
nudge(testPhrase,0,0,-1,-.125);
nudge(testPhrase,0,0,.125,.125);
nudge(testPhrase,0,1,-.04,-.04);
nudge(testPhrase,0,1,-2,-.31);
nudge(testPhrase,0,1,.125,.125);
nudge(testPhrase,0,1,.25,.25);
nudge(testPhrase,0,1,3,.5-1/32);
nudge(testPhrase,0,3,3,1);
nudge(testPhrase,0,3,-.2,-.2);
nudge(testPhrase,1,0,-.25,0);
nudge(testPhrase,1,1,.14,.14);
nudge(held,0,1,-.125,0);
nudge(song(fixture(0,[.01,.2])),0,0,.5,0);
nudge(song(fixture(0,[.15])),0,0,4,1);
nudge(song(fixture(.25,[.2])),0,0,-1,-.25);
for(const [t,i,d] of [[-1,0,.1],[0,-1,.1],[0,0,NaN],[0,0,0],[0,0,Infinity],[1,5,1]])nudge(testPhrase,t,i,d,0);
for(let i=0;i<100;i++)nudge(testPhrase,i%2,i%3,rand()*4-2);
console.log('PASS '+nudges+' manual nudges preserving neighbors, attack order, muted parts, expression and final-note length.');
