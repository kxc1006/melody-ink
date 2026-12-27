'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const scripts = [...read('zh/index.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const requests = [], events = {}, labels = {bankLoading:{}, bankError:{}};
const page = vm.createContext({
  atob, btoa, setTimeout, clearTimeout,
  addEventListener(type, fn) { events[type] = fn },
  document: {
    getElementById: id => labels[id],
    createElement(tag) { assert.equal(tag, 'script'); return {remove(){}} },
    head: {append: el => requests.push(el)}
  }
});
page.window = page;
for (const marker of ['window.InkDrums = drums', 'window.InkSamples =', 'window.HumVoice =']) {
  const src = scripts.find(s => s.includes(marker));
  assert.ok(src, 'Missing inline script for ' + marker);
  vm.runInContext(src, page);
}
const samples = page.InkSamples;
const parts = (...tones) => tones.map(tone => ({tone}));
const urls = () => requests.map(el => el.src);
function deliver(el) {
  vm.runInContext(read('zh/' + el.src), page);
  el.onload();
}
const tick = () => new Promise(resolve => setImmediate(resolve));

async function test() {
  assert.deepEqual(urls(), []);
  const initial = parts('keys');
  samples.sync(initial);
  samples.sync(parts('keys', 'keys'));
  samples.preview('keys');
  const first = samples.wait(initial);
  assert.deepEqual(urls(), ['audio/keys.js']);
  assert.equal(samples.ready('keys'), false);
  assert.equal(labels.bankLoading.hidden, false);
  deliver(requests[0]);
  assert.equal(await first, true);
  assert.ok(samples.ready('keys'));
  samples.sync(initial);
  for (const invalid of ['not-a-tone', '../bank', 'constructor', '__proto__']) samples.preview(invalid);
  samples.sync(parts('keys', 'unknown'));
  assert.deepEqual(urls(), ['audio/keys.js']);

  const mixed = parts('keys', 'bass', 'drums');
  const short = page.InkDrums;
  samples.preview('bass');
  assert.equal(requests[1].src, 'audio/bass.js');
  samples.sync(mixed);
  const pending = samples.wait(mixed);
  assert.equal(requests[2].src, '../drum-bank.js');
  requests[1].onerror();
  requests[2].onerror();
  assert.equal(await pending, false);
  await tick();
  assert.equal(labels.bankError.hidden, false);
  assert.equal(samples.ready('drums'), false);
  assert.equal(page.InkDrums, short);
  assert.ok(page.HumVoice.drumDuration(38) > 0);
  // The actual voice code must still play synthesized bass on a failed request.
  let played = 0;
  const gain = {setValueAtTime(){}, linearRampToValueAtTime(){}, setTargetAtTime(){},
    cancelScheduledValues(){}, exponentialRampToValueAtTime(){}};
  page.HumVoice.play({
    currentTime:0, sampleRate:44100, createGain:() => ({gain, connect(){}}),
    createOscillator:() => ({frequency:{}, connect(){}, start(){played++}, stop(){}})
  }, {}, 40, 0, 'bass');
  assert.ok(played > 0);
  assert.equal(requests.length, 3);
  events.online();
  await tick();
  assert.deepEqual(urls().slice(3).sort(), ['../drum-bank.js', 'audio/bass.js']);
  requests.slice(3).reverse().forEach(deliver);
  await tick();
  assert.equal(await samples.wait(mixed), true);
  assert.equal(labels.bankError.hidden, true);
  assert.equal(labels.bankLoading.hidden, true);

  const original = vm.createContext({window:{}});
  for (const file of ['bank.js', 'drum-bank.js']) vm.runInContext(read(file), original);
  const tones = Object.keys(original.window.InkBank);
  const all = parts(...tones, 'drums');
  samples.sync(all);
  const complete = samples.wait(all);
  assert.equal(requests.length, tones.length + 1 + 2, 'one request per tone plus two retries');
  requests.slice(5).reverse().forEach(deliver);
  assert.equal(await complete, true);
  assert.equal(typeof page.InkPlayer.play, 'function');
  for (const tone of tones) {
    assert.ok(samples.ready(tone));
    assert.ok(JSON.stringify(page.InkBank[tone]) === JSON.stringify(original.window.InkBank[tone]), tone);
  }
  assert.ok(JSON.stringify(page.InkDrums) === JSON.stringify(original.window.InkDrums));
  console.log('PASS lazy samples, deduplication, fallback, online recovery and exact PCM for all instruments');
}
const deadline = setTimeout(() => { throw Error('Sample loading stalled') }, 10000);
test().finally(() => clearTimeout(deadline));
