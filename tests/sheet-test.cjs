const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({});
for(const name of ['music','notation','fingering','sheet'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),context);
const {Sheet,Music,Notation}=vm.runInContext('({Sheet,Music,Notation})',context);
assert.equal(Sheet.degree("Am",0),"vi");assert.equal(Sheet.degree("Am",21),"i");
assert.equal(Sheet.degree("D7",7),"V7");assert.equal(Sheet.degree('Bb',5),'IV');
const part=(pitches,tone='piano',offset=0)=>({tone,shift:0,volume:1,offset,notes:pitches.map(p=>({p,len:.85,span:1}))});
const test={bpm:96,active:0,parts:[part([60,64,67,72]),part([60],'bass',.25)]};
const str=JSON.stringify(test);
for(const kind of ['piano','guitar','bass','five']){
 const plan=Sheet.plan(test,kind);
 assert.equal(plan.chords[0].name,'C');assert.equal(plan.chords[0].degree,'I');
 assert.equal(plan.bars.length,1);assert.equal(plan.missing,0);
 assert.equal(plan.bars[0].length,4);
 if(kind==='guitar'||kind==='piano')assert.equal(plan.shift,0);else assert.equal(plan.shift,-1);
}
assert.equal(JSON.stringify(test),str);
let seed=33;const nextRandom=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
let rendered=0;
for(let iter=0; iter<300; iter++){
 const n=Math.floor(1+nextRandom()*36);
 const p=part(Array.from({length:n},()=>Math.floor(60+nextRandom()*15)),iter%2?'bass':'piano',nextRandom()*10);
 p.shift=iter%25-12;
 p.notes.forEach(n=>{n.span=nextRandom()**3*6+.1;n.len=n.span*nextRandom()});
 const s={bpm:120,active:0,parts:[p,part([60,64,67,72,60,66,71,72])]};
 const kind=['guitar','bass','five','piano'][iter%4],m=Sheet.plan(s,kind,iter%24);
 assert.equal(m.bars.flat().filter(e=>e.pitch!==null&&!e.tieIn).length,n);
 for(const [i,ev] of m.bars.entries()){
  assert.equal(ev.reduce((a,e)=>a+e.span,0),4);
  const svg=Notation.bar({kind:kind==='piano'?'piano':'tab',index:i,width:320,events:ev,first:!(i%2),strings:m.strings,rhythm:i%3>0,numbers:i%5>0});
  assert(!/NaN|undefined|Infinity/.test(svg));
  rendered++;
 }
 for(let t=0;t<Music.duration(s)*2;t+=.125){
  const b=m.toScore(t);assert(b>=-1e-7&&b<=m.bars.length*4+1e-7);
  assert(Math.abs(m.toTime(b)-t)<.26,'seek '+t);
 }
}
console.log('PASS sheet diatonic degrees, 4 formats, 300 randomized parts, rests/ties, preserved attacks, bar lengths and SVGs:',rendered);
