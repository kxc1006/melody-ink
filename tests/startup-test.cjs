'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync('app.js','utf8');
const boot=src.slice(src.indexOf('const clamp='),src.indexOf('const isDemo='));
const save=src.slice(src.indexOf('function storeLocally()'),src.indexOf('function indexNotes()'));
function start(lib={},search='',denied=false,legacy=false){
  const writes=[],location=new URL('https://example.org/music/'+search);
  const history={replaceState(a,b,url){location.href=url}};
  const localStorage={
    getItem(k){if(denied)throw Error('denied');return k===(legacy?'melodyink.v1':'melodyink.v2')?JSON.stringify(lib):null},
    setItem(k,v){writes.push(JSON.parse(v))}
  };
  const tr=(zh,en)=>search.includes('lang=zh')?zh:en;
  const a=vm.runInNewContext(boot+"const isDemo=()=>song.id==='demo';"+save+';({song,shelf,example,save,localOK,padEntry})',
    {URL,URLSearchParams,location,localStorage,history,tr,localized:tr,DrumKit:{bar:()=>Array(16).fill({})}});
  assert.equal(writes.length,0);
  return {...a,writes,location};
}
const first=start();
assert.equal(first.song.parts.length,1);
assert.equal(first.song.parts[0].notes.length,0);
assert.equal(first.song.parts[0].tone,'keys');
assert.equal(first.song.title,'Melody 01');
assert.equal(first.example.parts.length,2);
assert.ok(first.example.parts[0].notes.length);
assert.equal(first.shelf.length,0);
assert.equal(start({},'?lang=zh&guide=1').song.title,'旋律 01');
const restricted=start({},'',true);
assert.equal(restricted.localOK,false);
assert.equal(restricted.song.parts[0].notes.length,0);
first.song.parts[0].notes.push({p:64,len:1,span:1});first.save();
const lib=first.writes[0];
assert.equal(start(lib,'?guide=1').song.parts[0].notes[0].p,64);
const other=start(lib,'?start=blank&lang=en');
assert.equal(other.song.title,'Melody 02');
assert.equal(other.shelf.length,1);
other.save();
assert.equal(other.writes[0].shelf.length,2);
assert.equal(other.writes[0].shelf[1].parts[0].notes[0].p,64);
assert.equal(other.location.search,'?lang=en');
const pad=start(lib,'?play=drums');
assert.equal(pad.song.parts[0].tone,'drums');
pad.save();assert.equal(pad.location.search,'');
const old={active:'k',shelf:[{id:'k',title:'test',tone:'keys',notes:[{p:67}]}]};
assert.equal(start(old,'',false,true).song.parts[0].notes[0].p,67);
console.log('Startup, invitation, saved projects, legacy data and blocked storage passed.');
