'use strict';
const Music = (() => {
  let ctx, live, began=0;
  const freqNote = (n,s) => n.p + s.shift + (s.tone === 'bass' ? -12:0);
  const seconds = (s,n) => n*60/s.bpm;
  const duration = (s) => seconds(s,s.notes.reduce((t,n)=>t+n.span,0));
  function wake(){
    if(!ctx || ctx.state==='closed') {
      const Audio = window.AudioContext || window.webkitAudioContext;
      ctx = new Audio({latencyHint:'interactive'});
    }
    if(ctx.state!=='running') ctx.resume().catch(()=>notice('请打开设备声音，再试一次'));
    return ctx;
  }
  function emit(c,time,n,s){
    return HumVoice.play(c,c.destination,freqNote(n,s),time,s.tone);
  }
  function hush(min=0){
    if (live) live.stop(Math.max(ctx.currentTime,began+min));
    live=null;
  }
  function hear(n,s,hold=false){
    const c=wake();hush();
    began=c.currentTime;live=emit(c,began,n,s);
    if(!hold) live.stop(c.currentTime+.42);
  }
  // WebAudio schedules notes on its own clock. Only the playhead uses animation frames.
  function run(s,loop,show,done){
    const c=wake();hush();
    let playing=true, next=c.currentTime+.03, end=Infinity, index=0, id, raf, latest=-1;
    const queue=[];
    function schedule(){
      if(!playing)return;
      const now=c.currentTime;
      if(next<now-.3)next=now+.01;
      while(next<now+.18 && next<end){
        const n=s.notes[index], span=seconds(s,n.span), len=seconds(s,n.len);
        const v=emit(c,next,n,s);
        v.stop(next+len);
        queue.push({at:next,id:index,span,v});
        next+=span;
        if(++index===s.notes.length){
          if(!loop())end=next;
          index=0;
        }
      }
      if(now>=end){stop();done();return}
      while(queue.length && queue[0].at+queue[0].span+.3<now)queue.shift();
    }
    function follow(){
      if(!playing)return;
      const now=c.currentTime;
      let p=null;
      for(const e of queue)if(e.at<=now)p=e;
      if(p){show(p.id,Math.min(1,(now-p.at)/p.span),latest!==p.at);latest=p.at}
      raf=requestAnimationFrame(follow);
    }
    function stop(){
      playing=false;clearInterval(id);cancelAnimationFrame(raf);
      for(const item of queue)item.v.stop(c.currentTime);
      queue.length=0;
    }
    schedule();id=setInterval(schedule,35);raf=requestAnimationFrame(follow);
    return stop;
  }
  function midi(s){
    const track=[];
    const big=(v,l)=>Array.from({length:l},(_,i)=>(v>>>(8*(l-i-1)))&255);
    function delta(val){
      let b=[val&127];
      while((val=Math.floor(val/128))>0)b.unshift(128|(val&127));
      return b;
    }
    track.push(0,255,81,3,...big(Math.round(60000000/s.bpm),3),0,192,({keys:4,bass:33,air:73})[s.tone]);
    let gap=0;
    for(const n of s.notes){
      const ticks=Math.max(1,Math.round(n.span*480)), gate=Math.min(ticks,Math.max(1,Math.round(n.len*480)));
      const pitch=freqNote(n,s);
      track.push(...delta(gap),144,pitch,92,...delta(gate),128,pitch,0);
      gap=ticks-gate;
    }
    track.push(...delta(gap),255,47,0);
    return new Blob([new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,...big(track.length,4),...track])],{type:'audio/midi'});
  }
  async function wav(s){
    const offline = window.OfflineAudioContext||window.webkitOfflineAudioContext;
    const rate=duration(s)>120?24000:44100,c=new offline(1,Math.ceil((duration(s)+.18)*rate),rate);
    let sec=0;
    for(const n of s.notes){
      const v=emit(c,sec,n,s);
      v.stop(sec+seconds(s,n.len));sec+=seconds(s,n.span);
    }
    const data=(await c.startRendering()).getChannelData(0);
    const buf=new ArrayBuffer(44+data.length*2), dv=new DataView(buf);
    const str=(at,txt)=>[...txt].forEach((ch,i)=>dv.setUint8(at+i,ch.charCodeAt(0)));
    const u32=(at,val)=>dv.setUint32(at,val,true),u16=(at,val)=>dv.setUint16(at,val,true);
    str(0,'RIFF');u32(4,buf.byteLength-8);str(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
    u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);str(36,'data');u32(40,data.length*2);
    for(let i=0;i<data.length;i++)dv.setInt16(44+i*2,Math.round(Math.min(1,Math.max(-1,data[i]*2.1))*32767),true);
    return new Blob([buf],{type:'audio/wav'});
  }
  return {wake,hush,hear,run,midi,wav,duration,freqNote};
})();
