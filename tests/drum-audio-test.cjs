'use strict';
// Exercise the real scheduler and export code without speakers or a browser.
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');
const source = fs.readFileSync('music.js', 'utf8') + '\nMusic;';
const near = (x,y) => assert(Math.abs(x-y)<1e-7, x+' != '+y);
const step = (hits=[], accents=[]) => ({hits, accents, p:hits[0] || 0, span:.25, len:.25});
const kit = (...notes) => ({tone:'drums', shift:7, volume:.8, notes});
const song = (...parts) => ({bpm:120, parts});
const piano = {tone:'piano', notes:[{p:60,span:1,len:1}]};

function setup() {
  const voices = [], polls = new Set(), renders = [];
  class AudioContext {
    currentTime = 0;
    state = 'running';
    createGain() {
      const gain = {cancelAndHoldAtTime(){},linearRampToValueAtTime(v){this.value=v}};
      return {gain, connect(){}, disconnect(){}};
    }
  }
  class OfflineAudioContext extends AudioContext {
    constructor(n,size,rate) {
      super();
      this.size=size;
      this.rate=rate;
      renders.push(this);
    }
    async startRendering() {
      const pcm = new Float32Array(this.size);
      // A quiet sample and two transient peaks for the WAV soft limiter.
      pcm.set([.2, 1, -1]);
      return {getChannelData:()=>pcm};
    }
  }
  const Music = vm.runInNewContext(source, {
    window:{AudioContext,OfflineAudioContext}, Blob,
    HumVoice:{
      play(c,bus,pitch,at,tone,velocity){
        const voice = {c,bus,pitch,at,tone,velocity,off:Infinity,stop(t){this.off=Math.min(this.off,t)}};
        voices.push(voice);
        return voice;
      },
      drumDuration: key => key===49 ? 2.5 : .65
    },
    setInterval(fn){polls.add(fn);return fn}, clearInterval(fn){polls.delete(fn)},
    requestAnimationFrame(){}, cancelAnimationFrame(){}, setTimeout(){}
  });
  const tick = t => {Music.wake().currentTime=t;for (const fn of polls) fn()};
  return {Music, voices, tick, renders};
}
function preview() {
  const {Music,voices,tick}=setup(), drums=kit();
  Music.hear({p:36},drums);
  tick(.01);
  Music.hear(step([100,46,49],[49]),drums);
  Music.hear(step(),drums);
  assert.deepEqual(voices.map(v=>[v.pitch,v.velocity]),[[36,92],[38,42],[46,92],[49,120]]);
  assert(voices.every(v=>v.off===Infinity));
  tick(.125);
  Music.hear(step([44]),drums);
  near(voices[2].off,.125);
  assert.equal(voices[3].off,Infinity);
  tick(.2);Music.hush();
  near(voices[3].off,.2);
  assert.equal(Music.freqNote({p:36},drums),36);
  assert.equal(Music.freqNote({p:100},drums),38);
}
function playback() {
  const {Music,voices,tick}=setup();
  const drums=kit(step([36,46],[36]),step(),step([42,100]),step([49]));
  const s=song(drums);
  near(Music.duration(s),.5);
  let done=false;
  Music.run(s,{done(){done=true}});
  assert.deepEqual(voices.map(v=>v.pitch),[36,46]);
  near(voices[0].at,.025);near(voices[1].at,.025);
  near(voices[0].bus.gain.value,.8);
  assert.equal(voices[0].velocity,120);
  Music.mix(0,{muted:true});near(voices[1].bus.gain.value,0);
  Music.mix(0,{volume:.6});near(voices[1].bus.gain.value,.6);
  tick(.15);
  assert.deepEqual(voices.map(v=>v.pitch),[36,46,42,38]);
  near(voices[1].off,.275);near(voices[2].at,.275);near(voices[3].at,.275);
  assert.equal(voices[0].off,Infinity);
  tick(.325);near(voices[4].at,.4);
  tick(.54);assert(done);assert.equal(voices[4].off,Infinity);
  assert.equal(Music.refreshDrums(0,drums),false);
  voices.length=0;
  const halt=Music.run(s,{from:.1,rate:2});
  assert.deepEqual(voices.map(v=>v.pitch),[42,38,49]); // no replay of the earlier kick or hat
  near(voices[0].at,.64);
  halt();assert(voices.every(v=>v.off===.54));
}
function liveEdits() {
  const {Music,voices,tick}=setup();
  let loop=true;
  const drums=kit(step(),step(),step(),step());
  const stop=Music.run(song(piano,drums),{loop:()=>loop});
  near(voices[0].bus.gain.value,1);
  assert.equal(Music.refreshDrums(0,drums),false);
  assert.equal(Music.refreshDrums(1,{...drums,offset:1}),false);
  assert.equal(Music.refreshDrums(1,kit(step())),false);
  drums.notes[0]=step([36,42]);drums.notes[2]=step([37,46]);
  assert(Music.refreshDrums(1,drums));
  near(voices[0].bus.gain.value,1/Math.sqrt(2));
  tick(.16);
  assert.deepEqual(voices.map(v=>v.pitch),[60,37,46]);
  drums.notes[2]=step();drums.notes[3]=step([38]);
  assert(Music.refreshDrums(1,drums));
  tick(.25);
  assert.deepEqual(voices.map(v=>v.pitch),[60,37,46,38]);
  tick(.4);
  assert.deepEqual(voices.map(v=>v.pitch),[60,37,46,38,60,36,42]);
  near(voices[2].off,.525);
  // The next pass is queued already. Replacing a later step must not double the kick.
  drums.notes[2]=step([53]);assert(Music.refreshDrums(1,drums));
  tick(.49);tick(.64);
  assert.deepEqual(voices.slice(7).map(v=>v.pitch),[53]);
  tick(.93);loop=false;tick(.94);
  for(const v of voices.filter(v=>v.at>1)) near(v.off,.94);
  stop();
}
async function exportsTest() {
  const {Music,voices,renders}=setup();
  const drums=kit(step([36,42],[36]),step([100,42]),step(),step([38]));
  drums.offset=.5;
  const muted={...kit(step([53])), muted:true};
  const s=song(drums,piano,muted);
  const before=JSON.stringify(s);
  const data=Buffer.from(await Music.midi(s).arrayBuffer());
  assert.equal(data.readUInt16BE(10),3); // conductor, kit, piano
  const begin=14+8+data.readUInt32BE(18), end=begin+8+data.readUInt32BE(begin+4);
  assert.deepEqual([...data.subarray(begin+8,end)],[
    0,255,33,1,0, 0,185,7,102, // GM percussion on channel 10, volume, no program change
    129,112,153,36,120, 0,153,42,92, // 240 ticks after beat zero
    120,137,36,0, 0,137,42,0,
    0,153,38,42, 0,153,42,92,
    120,137,38,0, 0,137,42,0,
    120,153,38,92, 120,137,38,0, 0,255,47,0
  ]);
  assert(data.subarray(end+8).includes(Buffer.from([192,0,0,176,7,127,0,144,60,92])));
  assert.equal(JSON.stringify(s),before);
  const final=kit(step([46,49]),step([44]));
  final.offset=47.75; // crash tail and hat choke straddle the 24 s chunk boundary
  const wav=Buffer.from(await (await Music.wav(song(final,muted))).arrayBuffer());
  assert.equal(wav.readUInt32LE(40),26.375*44100*2+1); // half sample, rounded up
  assert.equal(renders.length,2);
  assert.deepEqual(voices.map(v=>v.pitch),[46,49,46,49,44]);
  near(voices[2].off,voices[4].at);
  assert.equal(voices[3].off,Infinity);
  near(voices[3].at,.5/44100);
  assert.equal(wav.readInt16LE(44),Math.round(.3*32767));
  assert(wav.readInt16LE(46)>30000 && wav.readInt16LE(46)<32767);
  assert.equal(wav.readInt16LE(48),-wav.readInt16LE(46));
}
preview();playback();liveEdits();
exportsTest().then(()=>console.log('PASS drum chords, dynamics, hat choke, seek, looping, live edits, MIDI percussion and WAV tails'))
  .catch(e=>{console.error(e);process.exitCode=1});
