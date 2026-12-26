// Run with node tests/versions-test.cjs, optionally passing a path to versions.js.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const adjacent = path.join(__dirname,'versions.js');
const file = process.argv[2] || (fs.existsSync(adjacent) ? adjacent : path.join(__dirname,'../versions.js'));
const source = fs.readFileSync(file,'utf8') + '\n;Versions;';
const initial = new Map([
  ['melodyink.v1','legacy'], ['melodyink.v2','main shelf'],
  ['melodyink.view','settings'], ['unrelated','leave alone']
]);
const data = new Map(initial);
let denied = false, full = false, writes = 0;
const blocked = () => {
  if (denied) throw Object.assign(new Error(),{name:'SecurityError'});
  if (full) throw Object.assign(new Error(),{name:'QuotaExceededError'});
};
const storage = {
  getItem(k) {
    if (denied) blocked();
    return data.get(k) ?? null;
  },
  setItem(k,v) { blocked(); writes++; data.set(k,v); },
  removeItem(k) { blocked(); data.delete(k); }
};
const load = () => vm.runInNewContext(source,{localStorage:storage},{filename:file});
const versions = load();
const part = tone => ({tone,scale:'natural',shift:0,volume:.85,muted:false,offset:0,
  notes:[{p:60,span:1,len:.85}]});
const song = {id:'a',title:'旋律 01',active:0,bpm:96,modified:1,parts:[part('keys'),part('bass')]};
const other = {...song,id:'b',parts:[part('pluck')]};
const original = JSON.stringify(song);
const entry = versions.save(song,'第一次');
assert.equal(entry.ok,true);
assert.equal(JSON.stringify(song),original);
const [key] = [...data.keys()].filter(k => !initial.has(k));
assert.ok(key);
assert.equal(versions.list('b').length,0);
song.parts[0].notes[0].p=67;
const detached = versions.list('a')[0];
assert.equal(JSON.stringify(detached.song),original);
assert.ok(Number.isFinite(detached.when));
detached.song.parts.pop();
detached.name='本地副本';
assert.equal(versions.list('a')[0].song.parts.length,2);
assert.equal(versions.list('a')[0].name,'第一次');

song.parts[0].notes[0]={span:1,len:.85,p:60};
Object.assign(song,{active:1,title:'改名',modified:2});
const duplicate = versions.save(song,'触发另一次自动保存');
assert.equal(duplicate.reason,'duplicate');
assert.equal(duplicate.id,entry.id);
assert.equal(writes,1);
const manual = versions.save(song,'  手动版本  ',true);
const second = versions.save(song,'手动版本',true);
assert.notEqual(second.id,manual.id);
assert.equal(versions.list('a')[0].name,'手动版本');
assert.equal(versions.save(song,'重复').id,second.id);
assert.equal(versions.list('a').length,3);

// Changes in an inactive instrument still count, including its rhythm and mix.
const p=song.parts[0];
for(const change of [
  ()=>p.tone='piano', ()=>p.scale='all', ()=>p.shift=1, ()=>p.offset=.25,
  ()=>p.volume=.4, ()=>p.muted=true, ()=>p.notes[0].len=.6,
  ()=>p.notes[0].span=1.5, ()=>p.notes[0].p=64, ()=>p.notes.push({p:62,len:.2,span:.5})
]) {
  change();
  assert.equal(versions.save(song,'调整').reason,undefined);
}
for(let i=0;i<20;i++) {
  song.bpm=100+i;
  other.bpm=120+i;
  assert.ok(versions.save(song,'A'+i).ok);
  assert.ok(versions.save(other,'B'+i).ok);
}
const reopened = load();
const history = reopened.list('a');
assert.equal(history.length,14);
assert.equal(history[0].name,'A19');
assert.equal(history[11].name,'A8');
assert.equal(history[12].id,second.id);
assert.equal(history[13].id,manual.id);
assert.equal(reopened.list('b').length,12);
assert.equal(reopened.remove('b',manual.id),false);
assert.equal(reopened.remove('a',manual.id),true);
assert.equal(versions.remove('a',manual.id),false);
assert.equal(versions.list('a').length,13);
assert.equal(versions.list('b').length,12);

const before = data.get(key);
full=true;
song.bpm=84;
assert.equal(versions.save(song,'超出浏览器配额').reason,'quota');
assert.equal(versions.remove('a',second.id),false);
full=false;
denied=true;
assert.equal(versions.save(song,'存储不可用',true).reason,'storage');
assert.equal(versions.list('a').length,0);
assert.equal(versions.clear(),false);
denied=false;
assert.equal(versions.save(song,'x'.repeat(1024*1024),true).reason,'quota');
data.set('melodyink.v2','x'.repeat(2*1024*1024));
assert.equal(versions.save(song,'预留作品空间').reason,'quota');
data.set('melodyink.v2',initial.get('melodyink.v2'));
assert.equal(versions.save(null,'无效输入').reason,'invalid');
assert.equal(data.get(key),before);
for (const bad of ['{','{}','[null]']) {
  data.set(key,bad);
  assert.equal(versions.save(song,'不覆盖损坏的数据').reason,'corrupt');
  assert.equal(versions.list('a').length,0);
  assert.equal(versions.remove('a',second.id),false);
  assert.equal(data.get(key),bad);
}
data.set(key,before);
assert.equal(versions.clear(),true);
assert.deepEqual(data,initial);
assert.equal(versions.list('a').length,0);
const last=versions.save(other,'独立副本',true);
assert.equal(versions.remove('b',last.id),true);
assert.deepEqual(data,initial);
console.log('PASS Versions: detached snapshots, deduplication, per-song retention, manual saves, reload, deletion, quota and storage isolation');
