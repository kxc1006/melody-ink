// Usage: node variation-test.cjs [dist/variation.js]
// Deterministic synthetic fixtures only. No reference tunes or audio files.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const file = process.argv[2] || 'variation.js';
const code = fs.readFileSync(file, 'utf8');
const Variation = vm.runInNewContext(code + '\n;Variation;', {structuredClone}, {filename:file});
assert.equal(typeof Variation.rewrite, 'function');

const scales = {
  simple: [60,62,64,67,69,72,74],
  natural: [60,62,64,65,67,69,71,72,74],
  all: Array.from({length:15},(_,i)=>60+i)
};
const tones = ['keys','bass','pluck','violin','steel','air','marimba','piano',
  'trumpet','sax','strings','cello','electric','organ'];
const styles = ['motif','groove','harmony'];

function makePart(n, index, overrides={}, kind='varied') {
  const part = {tone:tones[index%tones.length], scale:Object.keys(scales)[index%3],
    offset:[0,.25,7.625,32,113.125][index%5], shift:[-12,0,12,5,-7][index%5],
    volume:[1,.42,0,.002,.91][index%5], muted:index%4===1, ...overrides};
  const rows=scales[part.scale];
  let state=12345+index;
  function draw(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state;}
  part.notes=Array.from({length:n}, (_,k)=>{
    const p=kind==='low'?60:kind==='high'?74:kind==='edges'?(k%2?74:60):rows[draw()%rows.length];
    const span=kind==='tiny'?.0125:kind==='slow'?12:[.1,.25,1/3,.5,.75,1,1.125,2,3.25][draw()%9];
    const len=span*[1,.96,.0125,.5,.67][draw()%5];
    return {p,span,len};
  });
  return part;
}

function makeSong(id,parts,bpm=96,active=0){
  return {id,title:'测试 '+id,bpm,active,modified:12345678,parts};
}
const fixtures=[
  makeSong('empty',[makePart(0,0)]),
  makeSong('all-empty',[makePart(0,1),makePart(0,2),makePart(0,3)],147,1),
  makeSong('single-low',[makePart(1,0,{},'low')],40),
  makeSong('single-high-muted',[makePart(1,1,{muted:true,volume:0},'high')],220),
  makeSong('edges',[makePart(2,2,{},'edges'),makePart(2,3,{},'edges')],113,1),
  makeSong('constant',[makePart(29,1,{},'high'),makePart(7,0,{},'low'),makePart(0,2)],63,2),
  makeSong('timing',[makePart(37,0,{},'tiny'),makePart(3,3,{},'slow'),makePart(5,1)],101,1),
  makeSong('all-muted',Array.from({length:5},(_,i)=>makePart(1+i,i,{muted:true})),111,2),
  makeSong('all-instruments',tones.map((_,i)=>makePart((i*13)%91,i)),168,11),
  makeSong('long',[makePart(4097,2),makePart(101,1),makePart(512,3),makePart(0,4)],82,1)
];
for(const [scale,rows] of Object.entries(scales)){
  fixtures.push(makeSong('singletons-'+scale,rows.map((p,i)=>{
    const part=makePart(1,i,{scale});part.notes[0].p=p;return part;
  }),115,rows.length-1));
}

function freeze(o) {
  if (o && typeof o==='object') { for(const value of Object.values(o))freeze(value);Object.freeze(o); }
  return o;
}
const duration=p=>p.notes.reduce((t,n)=>t+n.span,0);
const length=s=>s.parts.reduce((m,p)=>Math.max(m,p.notes.length?p.offset+duration(p):0),0)*60/s.bpm;
const near=(x,y,what)=>assert(Math.abs(x-y)<=1e-8*Math.max(1,y),what+' '+x+' vs '+y);
const omit=(obj,key)=>Object.fromEntries(Object.entries(obj).filter(([k])=>k!==key));

function inspect(input, result, style) {
  assert(result && typeof result==='object');
  assert.notEqual(result,input,'returned input');
  assert.notEqual(result.parts,input.parts,'shared parts array');
  assert.deepEqual(omit(result,'parts'),omit(input,'parts'),'song metadata');
  assert(Array.isArray(result.parts));
  assert.equal(result.parts.length,input.parts.length,'track count');
  const seen=new Set(input.parts.flatMap(p=>[p,p.notes,...p.notes]));
  for(let i=0;i<input.parts.length;i++){
    const old=input.parts[i], track=result.parts[i], label='track '+i;
    assert(!seen.has(track)&&!seen.has(track.notes),label+' aliased object');
    assert.deepEqual(omit(track,'notes'),omit(old,'notes'),label+' metadata');
    assert(Array.isArray(track.notes));
    assert.equal(track.notes.length,old.notes.length,label+' count');
    if(!old.notes.length){assert.deepEqual(structuredClone(track),old,label+' empty');continue;}
    let changed=false;
    for(let j=0;j<track.notes.length;j++){
      const note=track.notes[j], src=old.notes[j], name=label+' note '+j;
      assert(!seen.has(note),name+' shared note');
      assert(Number.isInteger(note.p)&&note.p>=60&&note.p<=74,name+' invalid pitch');
      assert(scales[old.scale].includes(note.p),name+' out of scale '+old.scale);
      assert(Number.isFinite(note.span)&&note.span>0,name+' invalid span '+note.span);
      assert(Number.isFinite(note.len)&&note.len>0&&note.len<=note.span,name+' invalid length '+note.len);
      changed ||= note.p!==src.p;
      if(style==='motif'){
        assert.equal(note.len,src.len,name+' motif changed length');
        assert.equal(note.span,src.span,name+' motif changed span');
      }
    }
    assert(changed,label+' no pitch changes');
    near(duration(track),duration(old),label+' duration');
  }
  near(length(result),length(input),'song length');
}
let count=0,checks=0;
for(const input of fixtures){
  const original=structuredClone(input);
  freeze(input);
  const seeds=input.id==='long'?[0,4294967295]:[0,1,17,123456789,2147483648,4294967295];
  for(const style of styles)for(const seed of seeds){
    try{
      const first=Variation.rewrite(input,style,seed);
      inspect(input,first,style);
      const copy=structuredClone(first);
      const again=Variation.rewrite(input,style,seed);
      assert.deepEqual(structuredClone(again),copy,'same seed produced different scores');
      assert.deepEqual(structuredClone(first),copy,'second call changed first result');
      assert.deepEqual(input,original,'input mutated');
      count++; checks+=input.parts.reduce((n,p)=>n+p.notes.length,0);
    } catch (err) {
      console.error('FAIL',input.id,style,'seed',seed);
      throw err;
    }
  }
}
console.log('PASS: '+count+' score cases, '+checks+' notes, '+styles.join('/ ')+
  ', seeded repeats, immutable input, independent parts/notes, all scales, timing, muted and empty tracks.');
