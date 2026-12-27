'use strict';
const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
const script = fs.readFileSync(process.argv[2] || 'music.js','utf8')+'\nMusic;';
function setup(){
  const oscillators=[], voices=[], intervals=new Set(), frames=new Set();
  class AudioContext {
    currentTime=0; state='running';
    createOscillator(){
      const o={frequency:{},connect(dest){this.dest=dest},disconnect(){},start(at){this.at=at},stop(t){this.off=t}};
      oscillators.push(o);
      return o;
    }
    createGain(){
      const gain={setValueAtTime(){},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){},cancelAndHoldAtTime(){}};
      return {gain,connect(){},disconnect(){this.disconnected=true}};
    }
  }
  class OfflineAudioContext extends AudioContext{
    constructor(n,size,rate){super();this.size=size}
    async startRendering(){return {getChannelData:()=>new Float32Array(this.size)}}
  }
  const music=vm.runInNewContext(script,{
    window:{AudioContext,OfflineAudioContext},Blob,
    HumVoice:{play(c,bus,pitch,time,tone){voices.push({bus,pitch,time,tone});return {stop(){}}}},
    setInterval(f){intervals.add(f);return f}, clearInterval(f){intervals.delete(f)},
    requestAnimationFrame(f){frames.add(f);return f}, cancelAnimationFrame(f){frames.delete(f)},
    setTimeout(f){f()}
  });
  const c=music.wake();
  const tick=t=>{
    c.currentTime=t;
    for(const o of oscillators)if(o.off<=t && !o.ended){o.ended=true;o.onended()}
    for(const f of intervals)f();
    for(const f of [...frames]){frames.delete(f);f()}
  };
  return {music,voices,oscillators,tick};
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const sample=(span=5)=>({bpm:120,parts:[{tone:'keys',notes:[{p:60,len:span,span}]}]});
async function test(){
  {
    const {music,oscillators,tick}=setup();
    const stop=music.run(sample());
    tick(.46);stop();
    assert.equal(oscillators.length,0);
    music.midi(sample(1));await music.wav(sample(1));
    assert.equal(oscillators.length,0);
  }
  {
    const {music,voices,oscillators,tick}=setup();
    let finished=false;
    music.run(sample(),{from:.3,rate:2,metronome:()=>true,done(){finished=true}});
    for(let t=.01;t<1.2;t+=.01)tick(t);
    assert.equal(voices.length,1);
    assert.equal(oscillators.length,4);
    oscillators.forEach((o,i)=>near(o.at,.125+i*.25));
    assert.deepEqual(oscillators.map(o=>o.frequency.value),[990,990,990,1480]);
    assert.ok(finished);
  }
  {
    const {music,voices,oscillators,tick}=setup();
    let enabled=false;
    const stop=music.run(sample(),{from:.5,rate:.5,metronome:()=>enabled});
    tick(.88);enabled=true;tick(.91);
    assert.equal(oscillators.length,1);near(oscillators[0].at,1.025);
    enabled=false;tick(.92);near(oscillators[0].off,.92);assert.ok(oscillators[0].dest.disconnected);
    enabled=true;tick(.93);tick(.94);tick(.95);
    assert.equal(oscillators.length,2);near(oscillators[1].at,1.025);
    music.mix(0,{volume:.3});near(voices[0].bus.gain.value,.3);
    assert.equal(voices.length,1);
    tick(1.03);stop();near(oscillators[1].off,1.03);
    tick(2);assert.equal(oscillators.length,2);
  }
  {
    const {music,oscillators,tick}=setup();let loop=true;
    const stop=music.run(sample(1.5),{loop:()=>loop,metronome:()=>true});
    for(let t=.01;t<=1.4;t+=.01)tick(t);
    assert.deepEqual(oscillators.map(o=>o.frequency.value),[1480,990,1480,990,1480]);
    near(oscillators[2].at,.775);near(oscillators[4].at,1.525);
    loop=false;tick(1.42);near(oscillators[4].off,1.42);stop();
  }
  {
    const {music,voices,oscillators,tick}=setup(),beats=[];
    const stop=music.practice(150,n=>beats.push(n));
    tick(0);assert.equal(beats.length,0);
    for(let t=.01;t<1.9;t+=.01)tick(t);
    assert.deepEqual(beats,[0,1,2,3,0]);
    assert.equal(voices.length,0);assert.equal(oscillators.length,6);
    oscillators.forEach((o,i)=>near(o.at,.025+.4*i));
    stop();stop();tick(2.4);
    assert.equal(beats.length,5);assert.equal(oscillators.length,6);assert.ok(oscillators[5].off<2);
  }
  {
    const {music,oscillators,voices,tick}=setup();
    let shown;
    const stop=music.run(sample(4),{countIn:4,metronome:()=>true,loop:()=>true,show(t){shown=t}});
    near(stop.clock(),-2);
    music.wake().currentTime=.031; // No paint or timer. Input still gets the audio timestamp.
    near(stop.clock(),-1.994);
    for(let t=.04;t<=1.8;t+=.01)tick(t);
    near(shown,0);
    assert.equal(voices.length,0);
    assert.equal(oscillators.length,4);
    for(let t=1.8;t<4.351;t+=.01)tick(t);
    assert.deepEqual(oscillators.map(o=>o.frequency.value),[1480,990,990,990,1480,990,990,990,1480]);
    oscillators.forEach((o,i)=>near(o.at,.025+i*.5));
    assert.equal(voices.length,2);
    near(voices[0].time,2.025);near(voices[1].time,4.025);
    near(stop.clock(),2.325);near(shown,.325);
    stop();tick(5);near(stop.clock(),2.325);
  }
  {
    const {music,oscillators,voices,tick}=setup();
    const stop=music.run(sample(2),{countIn:4,rate:2,from:.5});
    near(stop.clock(),-1.5);
    for(let t=.01;t<1.1;t+=.01)tick(t);
    assert.equal(oscillators.length,4); // Count-in alone, then ordinary silent click.
    oscillators.forEach((o,i)=>near(o.at,.025+i*.25));
    near(voices[0].time,1.025);near(stop.clock(),.63);
    stop();
  }
  {
    const {music,oscillators,voices,tick}=setup();
    const stop=music.run(sample(1),{countIn:4,metronome:()=>true});
    tick(.015);stop();tick(3);
    assert.equal(voices.length,0);
    assert.equal(oscillators.length,1);near(oscillators[0].off,.015);
  }
  console.log('PASS default off, clean exports, seek/rate, accent, live toggle, unaffected mix, fractional loops, cancel, practice, four-click count-in and direct audio clock');
}
test().catch(e=>{console.error(e);process.exitCode=1});
