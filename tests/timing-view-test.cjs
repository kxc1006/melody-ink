'use strict';
// Run from the project root with node tests/timing-view-test.cjs.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const read=name=>fs.readFileSync(name+'.js','utf8');
const app=read('app'), start=app.indexOf('function beatOnsets(part)'), end=app.indexOf("bind('align',timingDialog);");
assert(start>=0 && end>start);
const dialog=new vm.Script(app.slice(start,end)+'\ntimingDialog();',{filename:'app.js'});
const Quantize=vm.runInNewContext(read('quantize')+'\nQuantize;', {structuredClone});
const {duration}=vm.runInNewContext(read('music')+'\nMusic;');
const part=(count,offset=0)=>({tone:'keys',offset,volume:1,
  notes:Array.from({length:count},()=>({span:1,len:.25,p:60}))});

// Use the actual alignment panel and quantizer. Only stub the UI and audio clock.
function open(parts,range=null){
  const song={bpm:120,active:0,parts}, track=parts[0], plays=[], nodes={};
  const allStarts=parts.map(p=>p.notes.reduce((a,n)=>{a.push(a.at(-1)+n.span);return a},[p.offset]));
  const $=id=>nodes[id]??={
    children:[],style:{},classList:{
      contains(k){return !!this[k]},add(k){this[k]=true},remove(k){delete this[k]},toggle(k,v){this[k]=v}
    },
    setAttribute(k,v){this[k]=v},addEventListener(k,f){this['on'+k]=f}
  };
  const bind=(id,fn)=>$(id).onclick=fn;
  const ctx={
    tr:zh=>zh,
    song,track,range,allStarts,Quantize,chosen:()=>range,selected:0,rate:2,totalTime:duration(song),
    Music:{duration,run(s,args){plays.push(args);return ()=>{}}},
    $,bind,choose:bind,canEdit:()=>true,pulseHint:()=>null,copy:structuredClone,
    clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),icon:()=>'',options:()=>'',paint:()=>'',toneNames:{},label:()=>'',
    modal(title,html){assert(/<input[^>]*id="timingSeek"/.test(html),'missing alignment timeline slider')},
    stopSnippet:null,endSnippet(){ctx.stopSnippet?.()}
  };
  dialog.runInNewContext(ctx);
  const click=(id,v)=>$(id).onclick(v);
  const input=(id,value,event='input')=>{
    const target=$(id);target.value=String(value);target['on'+event]({target});
  };
  const bars=i=>[...$('timingMap').innerHTML.matchAll(/<rect [^>]*data-note="(\d+)"/g)]
    .filter(m=>i===undefined || +m[1]===i).length;
  return {$,click,input,plays,bars,at:()=>+$('timingSeek').value};
}

assert(open([part(8)]).$('timingNav').hidden);
{
  const p=part(9);
  p.notes[8].span=p.notes[8].len=.12; // New attack exactly on the old right edge.
  const {at,bars,click,$}=open([p]);
  assert(!$('timingNav').hidden);
  click('timingNext');assert.equal(at(),1);assert.equal(bars(8),2);
}
{
  const {$,click,input,at,plays,bars}=open([part(24)]);
  assert(!$('timingNav').hidden);
  assert.equal(at(),0);assert.equal(bars(),16);
  click('timingNext');assert.equal(at(),8);
  click('timingPrev');assert.equal(at(),0);
  input('timingSeek',6);input('amount',43);assert.equal(at(),6);
  click('beforeTime');assert.equal(plays[0].from,3);
  plays[0].show(11.6); // Score seconds, already adjusted for playback speed.
  assert.equal(at(),16);assert.equal($('listenLine').hidden,false);
  click('afterTime');assert.equal(plays[1].from,plays[0].from);
  plays[1].show(11.6);assert.equal($('listenLine').hidden,false);
  plays[1].done();assert($('listenLine').hidden);
  click('timingMode','hand');
  input('noteIndex',24,'change');assert.equal(at(),20);assert.equal(bars(),8);
  click('postNudge');assert.equal(+$('timingSeek').max,21);
  input('nudge',499);assert.equal(at(),21); // Allow room for a note just before the edge.
  input('nudge',500); // Last onset moves from beat 23 to the exact edge at 24.
  assert.equal(bars(23),2,'keep both the original and delayed last onset visible');
  click('handClear');assert.equal(+$('timingSeek').max,20);
  input('noteIndex',1,'change');assert.equal(at(),0);
}
{
  const {$,click,input,bars}=open([part(2),part(5,12),part(0,100)]);
  click('timingScope','all');
  assert.equal(+$('timingSeek').max,9);
  input('timingSeek',9);assert.equal(bars(),10);
}
{
  const {at,bars}=open([part(32)],[29,31]);
  assert(at()<=29 && at()+8>=32);assert.equal(bars(31),2);
}
{
  const p=part(3000);
  p.notes[2992].span=p.notes[2992].len=2;
  const {input,bars,at}=open([p]);
  input('timingSeek',2993);
  assert.equal(at(),2993);assert.equal(bars(2992),2);assert.equal(bars(2999),2);
  assert(bars()<=18);
}
{
  const {click,input,plays}=open([part(96)]);
  click('afterTime');
  input('timingSeek',12);input('timingSeek',63);assert.equal(plays.length,1);
  input('timingSeek',63,'change');
  assert.equal(plays.length,2);assert.equal(plays[1].from,31.5);
  click('beforeTime');assert.equal(plays[2].from,31.5);
}
console.log('PASS alignment viewport, long playback, shared audition start, manual edits, offsets and selection');
