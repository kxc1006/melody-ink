// Work in absolute beats. In the editor, span includes the gap before the
// following onset. The extra boundary after the last note is its grid end.
const Quantize = (() => {
  'use strict';
  const EPS = 1e-9;
  const clone = x => typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x));
  const grid = (x, step) => Math.round(x / step + 1e-10) * step;
  const interpolate = (x, y, amount) => amount === 1 ? y : x + (y-x)*amount;

  // Snap each boundary independently. Refine the local grid on collisions
  // instead of pushing the rest of the phrase forward by one step per note.
  function boundaries(original, step, earliest, lockEnd) {
    const end = original.length-1, target = original.slice();
    const size = new Float64Array(end+1).fill(step);
    const refine = new Uint8Array(end+1);
    for (let pass=0; pass<30; pass++) {
      refine.fill(0);
      for (let i=0; i<=end; i++) {
        if (lockEnd && i===end) continue;
        target[i]=grid(original[i],size[i]);
      }
      // Never shorten the sounding part of an unselected preceding note.
      if (target[0]<earliest-EPS) refine[0]=1;
      for (let i=0; i<end; i++) {
        const before=original[i+1]-original[i], after=target[i+1]-target[i];
        if (after<before*.3 || after>before*2.1) {
          refine[i]=1;
          refine[i+1]=1;
        }
      }
      let retry=false;
      for (let i=0; i<=end; i++) {
        if (!refine[i] || (lockEnd && i===end)) continue;
        size[i]/=2; retry=true;
      }
      if (!retry) {
        target[0]=Math.max(earliest,target[0]);
        return target;
      }
    }
    // Extremely short or unrepresentable floating-point durations.
    return original.slice();
  }

  // Choose the closest legal release inside the snapped note slot. For short
  // slots, a local subdivision is preferable to a zero-length note.
  function release(off, start, end, step) {
    for (let pass=0; pass<30; pass++, step/=2) {
      const first=Math.floor(start/step+1e-10)+1;
      const last=Math.floor(end/step+1e-10);
      if (first<=last) {
        const tick=Math.min(last, Math.max(first, Math.round(off/step+1e-10)));
        return Math.min(end,tick*step);
      }
    }
    return end;
  }

  function selection(song,t,scope,range) {
    if (scope!=='all' && t!==(song.active??0)) return null;
    let a=0,b=song.parts[t].notes.length-1;
    if (scope==='selection') {
      if (!Array.isArray(range) || range.length!==2 || !range.every(Number.isInteger)) return null;
      a=Math.max(0,Math.min(...range));
      b=Math.min(b,Math.max(...range));
    }
    return a>b ? null : [a,b];
  }

  // Score both the absolute onsets and the intervals heard within each line.
  // A small complexity penalty prevents a finer grid winning on tiny errors.
  function recommend(song,{scope='track',range=null}={}) {
    const grids=[
      {step:1, name:'整拍', penalty:0},
      {step:.5, name:'八分音符', penalty:.012},
      {step:1/3, name:'三连音', penalty:.026},
      {step:.25, name:'十六分音符', penalty:.034}
    ].map(x=>({...x,loss:0,off:0,close:0}));
    let count=0,fast=0;
    for (let t=0;t<song.parts.length;t++) {
      const bounds=selection(song,t,scope,range);
      if (!bounds) continue;
      const [a,b]=bounds, part=song.parts[t];
      let at=part.offset || 0;
      for (let i=0;i<a;i++) at+=part.notes[i].span;
      for (let i=a;i<=b;i++) {
        const span=part.notes[i].span;
        for (const g of grids) {
          const q=grid(at,g.step), phase=Math.abs(q-at);
          const gap=Math.abs(Math.max(g.step,grid(span,g.step))-span);
          // Cap outliers so one missed tap does not set the pulse of the piece.
          g.loss+=.52*Math.min(.26,phase)+.48*Math.min(.26,gap);
          if (q===grid(at+span,g.step)) g.loss+=.09;
          if (phase<=.065 && gap<=.085) g.close++;
          g.off+=Math.min(.18,phase);
        }
        at+=span;count++;
        if(span<.21) fast++;
      }
    }
    if (!count) return {step:.25,strength:.75,length:false,reason:'还没有音符，先按十六分音符试排。'};
    for (const g of grids) g.score=g.loss/count+g.penalty;
    const best=grids.sort((a,b)=>a.score-b.score)[0];
    const dense=fast/count>.25, fit=best.close/count;
    const strength=dense ? .65 : fit>=.8 && best.off/count<.045 ? 1 : fit>=.5 ? .85 : .7;
    const reason=dense?'快速音较密，用细网格轻推，保留连奏。':
      count===1?'按这个音的起点和时长，先试'+best.name+'。':
      fit<.5?'拍点较自由，按'+best.name+'轻推，保留原来的起伏。':
      best.step===1/3?'起音和间隔更贴近每拍三等分，建议用三连音。':
      '起音和间隔更贴近'+best.name+'，保留原来的发声长度。';
    return {step:best.step,strength,length:false,reason};
  }

  // A note's start is stored in its predecessor's trailing silence, or in
  // the part offset if it is the first note. A held predecessor is protected.
  function adjustGap(part,index,requested) {
    const prev=part.notes[index-1];
    const available=prev ? prev.span-prev.len : part.offset || 0;
    const delta=Math.max(requested,-available);
    if (Math.abs(delta)<=EPS) return 0;
    if (prev) prev.span=Math.max(prev.len,prev.span+delta);
    else part.offset=Math.max(0,available+delta);
    return delta;
  }

  function move(input,trackIndex,noteIndex,deltaBeats) {
    const song=clone(input), part=song.parts[trackIndex];
    if (!Number.isInteger(trackIndex) || !Number.isInteger(noteIndex) ||
        !part?.notes[noteIndex] || !Number.isFinite(deltaBeats)) return {song,delta:0};
    const n=part.notes[noteIndex], last=noteIndex===part.notes.length-1;
    // Leave a playable slot before the following attack. An already shorter
    // note keeps its original minimum. The last note can move as one unit.
    const latest=last ? 1 : Math.max(0,n.span-1/32);
    const delta=adjustGap(part,noteIndex,Math.min(deltaBeats,latest));
    if (delta && !last) {
      n.span-=delta;
      n.len=Math.min(n.len,n.span);
    }
    return {song,delta};
  }

  function apply(input, options={}) {
    const song=clone(input);
    const {scope='track',range=null,length=false}=options;
    const step=[1,.5,.25,1/3].includes(options.step) ? options.step : .25;
    const strength=Number.isFinite(options.strength) ? Math.max(0,Math.min(1,options.strength)) : 1;
    const result={song,changed:0,total:0,maxMove:0,shifted:false};
    for (let t=0;t<song.parts.length;t++) {
      const bounds=selection(song,t,scope,range);
      if (!bounds) continue;
      const [a,b]=bounds, part=song.parts[t], notes=part.notes;
      result.total+=b-a+1;
      if (!strength) continue;

      let start=part.offset || 0, earliest=0;
      for (let i=0;i<a;i++) {
        earliest=start+notes[i].len;
        start+=notes[i].span;
      }
      const at=[start];
      for (let i=a;i<=b;i++) at.push(at.at(-1)+notes[i].span);
      const lockEnd=b+1<notes.length;
      const target=boundaries(at,step,earliest,lockEnd);
      const moved=target.map((x,i)=>interpolate(at[i],x,strength));
      // Selected onsets are encoded as differences. Only the leading gap
      // before the selection may change. The suffix retains its absolute time.
      adjustGap(part,a,moved[0]-start);
      for (let j=0;j<moved.length-1;j++) {
        const n=notes[a+j], oldLen=n.len, oldSpan=n.span;
        const span=moved[j+1]-moved[j];
        if (span>0 && Math.abs(span-oldSpan)>EPS) n.span=span;
        let desired=oldLen;
        const off=at[j]+oldLen;
        if (length) {
          const goal=release(off,target[j],target[j+1],step);
          desired=interpolate(off,goal,strength)-moved[j];
          if (Math.abs(desired-oldLen)<EPS) desired=oldLen;
        }
        n.len=Math.min(n.span,desired>0 ? desired : oldLen);
        const move=Math.abs(moved[j]-at[j]);
        if (move>EPS || Math.abs(n.span-oldSpan)>EPS || Math.abs(n.len-oldLen)>EPS) result.changed++;
        result.maxMove=Math.max(result.maxMove,move,length?Math.abs(moved[j]+n.len-off):0);
      }
      result.maxMove=Math.max(result.maxMove,Math.abs(moved.at(-1)-at.at(-1)));
    }
    if (result.maxMove<EPS) result.maxMove=0;
    return result;
  }
  return {apply,recommend,move};
})();
