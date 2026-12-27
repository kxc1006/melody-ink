// A take has its own clock and isolated score. Commit once on stop so a single
// undo restores the original drums, including timing, without touching the band.
const DrumRecorder = (() => {
  'use strict';
  let take=null, blocked=[];
  const active=()=>take!==null;
  const selectedBar=()=>Math.floor(Math.max(0,selected)/16);
  const bars=()=>Number($('takeLength').value);
  const barLabel=n=>tr('第 '+fmt(n+1)+' 小节','Bar '+fmt(n+1));
  const hasDrift=()=>track.notes.some(n=>Object.keys(n.shifts||{}).length>0);

  function status(title,detail,step,notes,bar){
    if($('takeStatus').textContent!==title)$('takeStatus').textContent=title;
    if($('takeDetail').textContent!==detail)$('takeDetail').textContent=detail;
    const cells=$('takeLights').children;
    for(let i=0;i<16;i++){
      const el=cells[i];
      el.classList.toggle('on',!!notes[bar*16+i]?.hits.length);
      el.classList.toggle('cursor',i===step);
    }
  }
  function resting(i=-1){
    if(take||!isDrum()||mode!=='beat')return;
    const bar=i<0?selectedBar():Math.floor(i/16);
    const bpm=Tempo.drumBpm(song.bpm,track.notes[0].span);
    status(barLabel(bar),bpm+' BPM',i<0?-1:i%16,track.notes,bar);
  }
  function panel(){
    const pads=isDrum()&&mode==='beat';
    $('takePanel').hidden=!pads;
    $('kitSnap').hidden=!isDrum()||mode!=='find'||!hasDrift();
    if(!pads||take)return;
    $('takeStart').textContent=tr('录制','Record');
    $('takeStart').setAttribute('aria-pressed','false');
    $('takeCancel').hidden=true;
    resting(playing);
  }
  function lock(){
    // Nothing except the pad bank and stop/discard can mutate the score
    // during a take. Keep the beat indicator visible, including on mobile.
    const selectors='header,.directions,#quickStart,#mixer,#history,#clips,#overview,#navline,.transport,footer,#takeOptions';
    blocked=[...document.querySelectorAll(selectors)].filter(el=>!el.inert);
    for(const el of blocked)el.inert=true;
    // The options wrap to two rows on narrow phones. Keep the pads under
    // the player's fingers as Stop and Discard replace those controls.
    const line=$('takeStart').parentElement;
    line.style.minHeight=line.getBoundingClientRect().height+'px';
    $('work').classList.add('taking');
    $('takeStart').textContent=tr('停止录制','Stop');
    $('takeStart').setAttribute('aria-pressed','true');
    $('takeCancel').hidden=false;
    $('clicker').setAttribute('aria-pressed','true');
    $('bpm').textContent=+take.score.bpm.toFixed(2);
    $('beatPulse').hidden=false;
    $('beatPulse').setAttribute('aria-label',$('bpm').textContent+' BPM');
  }
  function unlock(){
    for(const el of blocked)el.inert=false;
    blocked=[];
    $('work').classList.remove('taking','counting');
    $('takeStart').parentElement.style.removeProperty('min-height');
    $('clicker').setAttribute('aria-pressed',metronome);
    $('takeCancel').hidden=true;
    $('takeStart').setAttribute('aria-pressed','false');
    lightBeat(-1);pulseLabel();
  }
  function tick(t,force=false){
    if(t!==take||!t.stop)return;
    const raw=t.stop.clock()/t.stepSeconds;
    const index=Math.floor(raw+1e-7);
    if(!force&&t.last===index)return;
    t.last=index;
    const count=raw<0;
    const slot=Math.max(0,index)%t.part.notes.length;
    const bar=Math.floor(slot/16),pass=Math.floor(Math.max(0,index)/t.part.notes.length);
    const beat=count?Math.max(0,4+Math.floor(raw/4)):Math.floor(slot%16/4);
    $('work').classList.toggle('counting',count);
    lightBeat(beat);
    if($('beatNo').textContent!==String(beat+1))$('beatNo').textContent=beat+1;
    const title=count?tr('预备 ','Ready ')+(4-beat):barLabel(t.start+bar);
    const detail=count?tr('预备四拍','Count-in'):t.repeat?
      tr('第 '+(pass+1)+' 圈','Pass '+(pass+1)):tr('录制中','Recording');
    status(title,detail,count?beat*4:slot%16,t.part.notes,bar);
  }
  function start(){
    if(take||!isDrum()||mode!=='beat'||!canEdit()||seekDrag||md.open)return;
    if(track.muted||!track.volume){
      notice(tr('请先打开鼓轨音量，再开始录制。','Unmute the drum part and turn up its volume first.'));
      return;
    }
    const first=selectedBar();
    const score=DrumTake.prepare(song,first,bars());
    const t={start:first,score,part:score.parts[score.active],stepSeconds:15/score.bpm,
      repeat:$('takeLoop').checked,quantize:$('takeQuantize').checked,hitCount:0,last:null};
    stop(false);quietPractice();popView(false);clearTimeout(pulseTimer);
    take=t;
    try{
      t.stop=Music.run(score,{countIn:4,metronome:()=>true,loop:()=>t.repeat,
        show:()=>tick(t),done:()=>{if(take===t)finish(true)}});
      lock();tick(t,true);
    }catch(err){
      finish(false);
      notice(tr('无法启动录制，请检查音频输出后重试。','Could not start recording. Check your audio output and try again.'));
      console.error(err);
    }
  }
  // Read the AudioContext clock at pad-down. Animation frames only paint the
  // cursor. A slow screen must not change the notes or add recording latency.
  const time=()=>take?.stop?.clock();
  function strike(key,accent,seconds=time()){
    const t=take;
    if(!t||!t.stop)return;
    const pos=seconds/t.stepSeconds,notes=t.part.notes;
    if(pos<0||(!t.repeat&&pos>=notes.length))return;
    const result=DrumKit.record(notes,key,pos,{quantize:t.quantize,accent,loop:t.repeat});
    if(!result)return;
    const cycle=Math.floor((t.quantize&&t.repeat?Math.round(pos):pos)/notes.length);
    Music.refreshDrums(t.score.active,t.part,{key,step:result.index,cycle});
    t.hitCount++;
    t.lastHit=result.index;
    tick(t,true);
  }
  function finish(keep=true){
    const t=take;
    if(!t)return;
    take=null;
    t.stop?.();Music.hush();unlock();
    playing=-1;
    if(!keep||!t.hitCount){
      render();
      notice(!keep?tr('已取消，原鼓点不变。','Take discarded.'):tr('没有录入鼓点。','No hits recorded.'));
      return;
    }
    const notes=DrumTake.merge(track,t.start,t.part);
    commit(()=>{
      track.notes=notes;
      selected=t.start*16+t.lastHit;
      position=cue=(track.offset+t.start*16*track.notes[0].span)*60/song.bpm;
      mode='find';
    },true,true,'录鼓前');
    DrumEditor.showColumn(selected%16);
    notice(tr('已录入。点格子修改，撤销可还原整次录制。','Take saved. Tap a cell to edit, or undo the whole take.'));
  }
  function snap(){
    if(take||!isDrum()||!hasDrift())return;
    stop(false);
    commit(()=>{track.notes=DrumKit.snap(track.notes)},true,true,'对齐鼓点前');
    notice(tr('鼓轨已对齐到十六分音符，可撤销。','Drums aligned to sixteenths. Undo to restore your timing.'));
  }
  function setup(){
    $('takeLights').innerHTML='<i></i>'.repeat(16);
    bind('takeStart',()=>take?finish(true):start());
    bind('takeCancel',()=>finish(false));
    bind('kitSnap',snap);
    // Intercept transport and clipboard shortcuts only while recording.
    document.addEventListener('keydown',e=>{
      if(!take)return;
      e.stopImmediatePropagation();
      if(e.key==='Escape'||e.key===' '){
        e.preventDefault();
        if(!e.repeat)finish(e.key!=='Escape');
      }else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing){
        DrumEditor.onKey(e);
      }
    },true);
  }
  const hasHit=key=>!!take?.part.notes.some(note=>note.hits.includes(key));
  return {active,panel,setup,time,strike,finish,resting,hasHit,hitCount:()=>take?.hitCount||0};
})();
