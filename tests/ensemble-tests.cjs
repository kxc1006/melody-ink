'use strict';
// Run with node ensemble-tests.cjs [path/to/music.js]. Does not require audio hardware.
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');
const filename = process.argv[2] || 'music.js';
const script = fs.readFileSync(filename, 'utf8');
let poll, follow;
const calls = [], renders = [];
class AudioContext {
  state = 'running';
  currentTime = 0;
  createGain() { return {gain: {}, connect(){}, disconnect(){}} }
}
class OfflineAudioContext extends AudioContext {
  constructor(num, size, rate) { super(); assert.equal(num,1); this.size = size; this.rate = rate; renders.push(this); }
  async startRendering() { return {getChannelData: () => new Float32Array(this.size)} }
}
const Music = vm.runInNewContext(script + '\nMusic;', {
  window: {AudioContext, OfflineAudioContext},
  HumVoice: {
    play(c,bus,pitch,at,tone) {
      const note = {c,bus,pitch,at,tone,off:Infinity,stop(t){this.off=Math.min(this.off,t)}};
      calls.push(note);
      return note;
    }
  },
  Blob, setInterval(fn) { poll = fn; }, requestAnimationFrame(fn) { follow = fn; },
  cancelAnimationFrame(){},clearInterval(){},setTimeout(fn){fn()}
});
const song = {bpm:120,parts:[
  {tone:'bass', volume:.5, notes:[{p:60,len:2,span:2},{p:null,span:1,len:1},{p:60,len:.5,span:1}]},
  {tone:'pluck', shift:2, offset:1, notes:[{p:58,len:2,span:2}]},
  {tone:'air', muted:true, notes:[{p:60,len:1,span:5}]}
]};
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-7, a+' ≠ '+b);
async function test() {
  assert.equal(Music.duration(song),2.5);
  assert.equal(Music.duration({bpm:120,parts:[{notes:[],offset:15}]}),0);
  let shown, finished = 0;
  const ctx = Music.wake(), tick = t => {ctx.currentTime=t;poll();follow()};
  const options = {from:.75,rate:2,show(t){shown=t},done(){finished++}};
  const stop = Music.run(song,options);
  assert.deepEqual(calls.map(v=>v.pitch),[48,60]);
  near(calls[0].at,.025);
  near(calls[0].off,.15);
  near(calls[1].off,.4);
  near(calls[0].bus.gain.value,.5/Math.sqrt(2));
  tick(.125); near(shown,.95);
  tick(.27); assert.equal(calls.length,3); near(calls[2].at,.4);
  stop(); tick(1); assert.equal(finished,0); near(calls[2].off,.27);
  calls.length=0;
  Music.run(song,{...options,from:1.75});
  tick(1.45); assert.equal(finished,1); near(shown,2.5); assert.equal(calls.length,0);
  const one = {bpm:60,parts:[{tone:'keys',notes:[{p:60,len:1,span:1}]}]};
  let looping = true;
  ctx.currentTime=2;
  Music.run(one,{...options,from:0,rate:1,loop:()=>looping});
  tick(2.9); assert.equal(calls.length,2); near(calls[1].at,3.025);
  looping=false; tick(2.92); assert.equal(calls.length,2); near(calls[1].off,2.92);
  tick(3.03); assert.equal(finished,2);
  const data=Buffer.from(await Music.midi(song).arrayBuffer());
  assert.equal(data.toString('ascii',0,4),'MThd');
  assert.equal(data.readUInt16BE(8),1);
  assert.equal(data.readUInt16BE(10),3);
  let pos=14;
  const tracks=[];
  while(pos<data.length){
    assert.equal(data.toString('ascii',pos,pos+4),'MTrk');
    const size=data.readUInt32BE(pos+4);
    tracks.push(data.subarray(pos+8,pos+8+size));
    pos+=size+8;
  }
  assert.equal(pos,data.length);
  assert.equal(tracks.length,3);
  assert.ok(tracks[1].includes(Buffer.from([192,33,0,176,7,64,0,144,48])));
  assert.ok(tracks[2].includes(Buffer.from([193,24,0,177,7,127,131,96,145,60])));
  calls.length=0;
  const long = {bpm:60,parts:[{tone:'strings',offset:23,notes:[{p:60,len:2,span:2}]}]};
  const wav=Buffer.from(await (await Music.wav(long)).arrayBuffer());
  assert.equal(wav.toString('ascii',0,4),'RIFF');
  assert.equal(wav.readUInt32LE(4),wav.length-8);
  assert.equal(wav.readUInt32LE(24),44100);
  assert.equal(wav.readUInt32LE(40),25.5*44100*2);
  assert.deepEqual(renders.map(c=>c.size),[24*44100,2.5*44100]);
  near(calls[0].at,23);near(calls[1].at,0);
  console.log('OK – duration, seek, rate, offset, volume, rests, loop cancellation, MIDI and WAV chunks');
}
test().catch(e=>{console.error(e);process.exitCode=1});
