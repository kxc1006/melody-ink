'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const {Versions,DrumKit}=vm.runInNewContext(
  ['versions.js','drum-kit.js'].map(file=>fs.readFileSync(file,'utf8')).join('\n')+'\n;({Versions,DrumKit})');
const read=raw=>Versions.readProject(raw,{keys:1,drums:1},{natural:1});
const blank={tone:'keys',scale:'natural',shift:0,offset:0,muted:false,volume:.85,notes:[]};
const kit={...blank,tone:'drums',muted:true,notes:DrumKit.bar()};
const draft={title:'Practice',bpm:100,active:1,parts:[blank,kit]};
const raw=Versions.projectFile({...draft,id:'old',modified:1,privateField:'not portable'});
assert.deepEqual(JSON.parse(JSON.stringify(read(raw))),JSON.parse(JSON.stringify(draft)));
assert(!raw.includes('privateField')&&!raw.includes('modified')&&!raw.includes('old'));
const encoded=JSON.parse(raw);
for(const invalid of [{version:2},{parts:[]},{active:2},{bpm:0},{bpm:'100'},
  {parts:[blank,{...kit,tone:'__proto__'}]},{parts:[blank,{...kit,notes:[]}]},
  {parts:[blank,{...blank,notes:[{p:60,len:1,span:0}]}]}]){
  assert.throws(()=>read(JSON.stringify({...encoded,...invalid})));
}
assert.throws(()=>read('not a project'));
assert.throws(()=>read(raw.padEnd(Versions.maxBytes+1)));
console.log('PASS editable projects: round trip, private fields, invalid input and limits');
