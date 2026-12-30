'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('zh/index.html','utf8').replace(/\r\n/g, '\n');
const {build} = require('../tools/build-zh.cjs');
assert.equal(html === build(), true, 'Run node tools/build-zh.cjs to update the Chinese page');
assert.match(html, /lang="zh-CN" data-tutorial/);
assert.doesNotMatch(html, /http-equiv="refresh"|<link rel="stylesheet"|<script src=/);
assert.doesNotMatch(html, /<script [^>]*src=/);
assert.match(html, /window.InkSamples = /);
assert.match(html, /const drumFile = '\.\.\/drum-bank\.js'/);
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length, 18);
scripts.forEach(src=>new vm.Script(src));
const ctx={window:{},atob,btoa};
vm.runInNewContext(scripts.find(s=>s.includes('window.InkDrums = drums')),ctx);
const previews=ctx.window.InkDrums;
vm.runInNewContext(fs.readFileSync('drum-bank.js','utf8'),ctx);
assert.deepEqual(Object.keys(previews),Object.keys(ctx.window.InkDrums));
for(const clip of Object.values(previews)){
  const raw = Buffer.from(clip.pcm,'base64');
  assert(raw.some(x=>x!==0));
  assert(clip.duration>.18 && clip.duration<=.3);
  assert.equal(clip.duration,raw.length/2/clip.sampleRate);
}
console.log('PASS direct invitation, non-blocking audio, every drum preview, page matches source');
