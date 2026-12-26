'use strict';
// No browser dependency. Exercise the language service and its consumers in
// one script context, just as the editor does in a tab.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = path => fs.readFileSync(path, 'utf8');
const index = read('index.html');
assert(index.includes('lang="en"'));
assert(index.indexOf('src="i18n.js"') > 0);
assert(index.indexOf('src="i18n.js"') < index.indexOf('src="music.js"'));
assert(index.includes('id="language"'));
const [guide, chinese] = read('README.md').split('## 简体中文');
assert(!/\p{Script=Han}/u.test(guide), 'English guide contains untranslated text');
assert(chinese.includes('节拍器'));
const storage = new Map();
const localStorage = {
  getItem: k => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, v)
};
function start(store) {
  const attrs = { title: 'Rename song', 'data-zh-title': '修改曲名' };
  const label = {nodeType: 3, data: 'Pitch'};
  const number = {nodeType: 1, innerText: '01'};
  const button = {setAttribute(name, value) {this[name] = value}};
  const title = {
    hasAttribute: name => Object.hasOwn(attrs, name),
    getAttribute: name => attrs[name],
    setAttribute: (name, value) => {attrs[name] = value}
  };
  const pitch = {dataset: {zh: '找音高'}, childNodes: [number, label]};
  const document = {
    documentElement: {},
    getElementById: id => id === 'language' ? button : undefined,
    querySelectorAll(query) {
      if (query === '[data-zh]') return [pitch];
      if (query === '[data-zh-title]') return [title];
      return [];
    }
  };
  const ctx = vm.createContext({ document, localStorage: store, structuredClone });
  const run = code => vm.runInContext(code, ctx);
  for (const file of ['i18n','music','notation','fingering','sheet','quantize','versions']) {
    vm.runInContext(read(file + '.js'), ctx, {filename: file + '.js'});
  }
  return {document, attrs, label, number, button,
    ...run('({toggleLanguage, isEnglish, localized, Versions, Quantize, Sheet, Notation})')};
}

const a = start(localStorage);
const {Versions, Sheet, Notation, Quantize} = a;
const tones = a.localized({keys:'电钢琴'}, {keys:'Electric piano'});
const song = {id:'song', title:'旋律 · Song', bpm:100, active:0,
  parts:[{tone:'keys',shift:0,offset:0,volume:1,notes:[{p:60,span:1,len:.75}]}]};
const original = JSON.stringify(song);
assert(Versions.save(song, '编辑前').ok);
assert(Versions.save(song, '编辑前', true).ok);
const saved = storage.get('melodyink.versions.v1');
assert(saved);
for (const english of [true, false, true]) {
  if (a.isEnglish() !== english) a.toggleLanguage();
  assert.equal(a.document.documentElement.lang, english ? 'en' : 'zh-CN');
  assert.equal(a.button.textContent, english ? '中文' : 'EN');
  assert.equal(a.label.data, english ? 'Pitch' : '找音高');
  assert.equal(a.number.innerText, '01');
  assert.equal(a.attrs.title, english ? 'Rename song' : '修改曲名');
  assert.equal(Object.entries(tones)[0][1], english ? 'Electric piano' : '电钢琴');
  assert.equal(Sheet.keys[0], english ? 'C major' : 'C大调');
  assert.equal(/\p{Script=Han}/u.test(Quantize.recommend(song).reason), !english);
  for (const kind of ['piano','guitar','bass','five']) {
    const plan = Sheet.plan(song,kind);
    const svg = Notation.bar({kind:kind==='piano'?'piano':'tab', strings:plan.strings,
      events:plan.bars[0],index:0,width:410,first:true,rhythm:true,numbers:true});
    assert(svg.includes(english ? 'aria-label="Bar 1"' : 'aria-label="第 1 小节"'));
  }
  const [named, auto] = Versions.list(song.id);
  assert.equal(named.name, '编辑前');
  assert.equal(auto.name, english ? 'Before edit' : '编辑前');
  assert.equal(named.song.title, song.title);
  assert.equal(storage.get('melodyink.versions.v1'),saved);
  assert.equal(JSON.stringify(song),original);
  assert.equal(start(localStorage).isEnglish(), english);
}
storage.set('melodyink.language', 'unknown');
assert(start(localStorage).isEnglish());
const denied = () => {throw Error('Storage unavailable')};
const b = start({getItem:denied,setItem:denied});
assert(b.isEnglish());
b.toggleLanguage();
assert.equal(b.isEnglish(), false);
console.log('PASS language defaults, live controls, storage fallback, scores, timing, version labels and English README');
