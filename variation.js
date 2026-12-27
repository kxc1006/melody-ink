// Arrange existing phrases together. All planning happens on a disposable copy.
// Each voice keeps its own editable grid, including the instrument's transposition.
const Variation = (() => {
  const grids = {
    simple: [60,62,64,67,69,72,74],
    natural: [60,62,64,65,67,69,71,72,74],
    all: Array.from({length:15},(_,i)=>i+60)
  };
  const mod = v => ((v%12)+12)%12;
  const bound = (x,a,b) => Math.min(b,Math.max(a,x));
  const lowVoice = p => p.tone==='bass'||p.tone==='cello';
  const offsetOf = part => (part.shift||0)-(lowVoice(part)?12:0);
  const grid = p => grids[p.scale] || grids.natural;
  const diatonic = [0,2,4,5,7,9,11];
  const scale = key => diatonic.map(p=>mod(key+p));
  function dice(seed){
    let x = seed>>>0;
    return () => {
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      return x/4294967296;
    };
  }

  // Estimate the key from the whole ensemble, then rank triads on each
  // occupied bar. Weight long notes, downbeats and the pitches the players
  // can actually reach. Notes spanning multiple bars contribute in each.
  function harmony(parts,style,random){
    const evidence = new Float64Array(12), available = new Float64Array(12);
    const bars = new Map();
    for(const p of parts){
      if(p.tone==='drums'||!p.notes.length)continue;
      const shift = offsetOf(p), weight = p.muted||p.volume===0?.4:1;
      const reachable = new Set(grid(p).map(n=>mod(n+shift)));
      for(const k of reachable)available[k]+=weight;
      let t = p.offset||0;
      for(const n of p.notes){
        const pitch = mod(n.p+shift), end = t+Math.min(n.len,n.span);
        const w = weight * (lowVoice(p)?1.25:1);
        evidence[pitch]+=w*Math.min(n.len,3);
        for(let b=Math.floor(t/4); b*4<end-1e-8; b++){
          const bin=bars.get(b)||new Float64Array(12);
          const span=Math.min(end,4*b+4)-Math.max(4*b,t);
          bin[pitch]+=span*w*(t<=b*4+.05?1.55:1);
          bars.set(b,bin);
        }
        t+=n.span;
      }
    }
    let key=0, best=-Infinity;
    for(let i=0;i<12;i++){
      const score=scale(i).reduce((s,k)=>s+evidence[k]+.22*available[k],0)+.045*evidence[i];
      if(score>best){best=score;key=i}
    }
    const tones=scale(key);
    const triads=tones.slice(0,6).map((root,i)=>[root,tones[(i+2)%7],tones[(i+4)%7]]);
    const ordered=[...bars.keys()].sort((a,b)=>a-b), result=new Map();
    let last=-1;
    for(const bar of ordered){
      const votes=bars.get(bar),sum=votes.reduce((a,b)=>a+b,0)||1;
      const coverage=available.reduce((a,b)=>Math.max(a,b),1);
      const weights=triads.map((chord,i)=>{
        const support=chord.reduce((v,n)=>v+votes[n],0)/sum;
        const reach=chord.reduce((v,n)=>v+available[n],0)/coverage;
        return {i,score:support+.15*votes[chord[0]]/sum+.13*reach};
      });
      const mostLikely=weights.reduce((a,b)=>a.score>b.score?a:b).i;
      let chosen=0,top=-Infinity;
      for(const option of weights){
        const i=option.i,rewrite=style==='harmony';
        const cadence=last===4&&i===0 || last===1&&i===4 || last===5&&i===3;
        const movement=i===last?-.46:cadence?.26:0;
        const ending=bar===ordered.at(-1)&&(i===0||i===5)?.17:0;
        const score=option.score+movement+ending+(rewrite&&i===mostLikely?-.95:0)
          +random()*(rewrite?.93:style==='groove'?.54:.29);
        if(score>top){chosen=i;top=score}
      }
      last=chosen;result.set(bar,triads[chosen]);
    }
    return {tones,result};
  }

  // Move interior attacks against one shared pulse. Keep the first onset,
  // whole-bar boundaries and the final release window in their original slots.
  function retime(part,style,swing){
    if(style==='motif')return;
    const notes=part.notes;
    let at=part.offset||0,previous=at;
    for(let i=0;i<notes.length;i++){
      const n=notes[i],end=at+n.span;
      let move=0;
      if(i+1<notes.length){
        const phase=(end%4+4)%4;
        const pull=Math.sin(Math.PI*phase/2)**2;
        const offbeat=Math.sin(Math.PI*phase)**2;
        const delta=style==='groove'?swing*(.15*offbeat-.25*pull):swing*(.1*pull+.06*offbeat);
        const room=.4*Math.max(0,Math.min(n.span,notes[i+1].span)-.1);
        move=bound(delta,-room,room);
      }
      const span=end+move-previous;
      const staccato=style==='groove'?(lowVoice(part)?.67:.57):.93;
      const length=style==='groove'&&i%2?staccato+.13:staccato;
      n.len=Math.min(span,span*(.26*n.len/n.span+.74*length));
      n.span=span;
      previous=end+move;at=end;
    }
  }
  function rewrite(song,style='motif',seed=0){
    const draft=JSON.parse(JSON.stringify(song));
    const random=dice(seed);
    const {tones,result}=harmony(draft.parts,style,random);
    const swing=random()<.67?1:-1;
    const motion=random()<.5?-1:1;
    const rows=new Map(),parts=draft.parts;
    // Place the bass first. On simultaneous attacks, other voices favour
    // complementary chord tones and avoid colliding in the same register.
    const order=parts.map((p,i)=>i).filter(i=>parts[i].tone!=='drums').sort((a,b)=>Number(lowVoice(parts[b]))-Number(lowVoice(parts[a])));
    for(const [voice,i] of order.entries()){
      const part=parts[i],notes=part.notes,source=song.parts[i].notes;
      if(!notes.length)continue;
      retime(part,style,swing);
      const bass=lowVoice(part),shift=offsetOf(part),choices=grid(part);
      const direction=motion*(voice%2?-1:1);
      const width=style==='harmony'?5:style==='groove'?3:2;
      const turn=random()<.5?1:-1;
      let t=part.offset||0,prev=null,prevChord=null,unchanged=0;
      for(let j=0;j<notes.length;j++){
        const n=notes[j],p=source[j].p;
        const bar=Math.floor((t+1e-8)/4),beat=t-bar*4;
        const chord=result.get(bar)||result.get(bar-1)||[tones[0],tones[2],tones[4]];
        const accent=beat<.07 || Math.abs(beat-2)<.07 || n.len>=1.3;
        const cell=Math.round(t*16),active=rows.get(cell)||[];
        const sign=(j%4<2?direction:turn)*(bar%2?-1:1);
        const goal=style==='harmony'?67+(67-p)*.52+sign*2:p+sign*width;
        let winner,high=-Infinity;
        const requireChange=unchanged>=Math.min(3,notes.length-j-1) || (j===0&&notes.length<3);
        for(const v of choices){
          if(requireChange && v===p)continue;
          const actual=v+shift,pc=mod(actual),member=chord.indexOf(pc);
          const inKey=tones.includes(pc);
          let score=-Math.abs(v-goal)*.34;
          if(v===p)score-=style==='motif'?.8:1.3;
          if(member!==-1){
            score+=accent||bass?4.6:1.4;
            if(bass)score+=member===0?(chord!==prevChord||accent?3:1):member===2?.9:0;
            else if(member===(voice+j%2)%3)score+=.78;
          }else if(!inKey)score-=1.7;
          if(prev!=null){
            const gap=Math.abs(v-prev);
            score-=Math.max(0,gap-(bass?6:4))*.52;
            if(!gap)score-=bass?.35:1.45;
            if(style==='motif'&&Math.sign(v-prev)===Math.sign(p-source[j-1].p))score+=1.22;
          }
          for(const other of active){
            const d=Math.abs(actual-other);
            if(!d)score-=2.05;
            else if(d%12===1||d%12===11)score-=2.55;
            else if(d%12===0)score-=.62;
            else if([3,4,7,8,9].includes(d%12))score+=.42;
          }
          score+=random()*(style==='harmony'?2.5:1.35);
          if(score>high){high=score;winner=v}
        }
        n.p=winner;
        unchanged=winner===p?unchanged+1:0;
        active.push(winner+shift);rows.set(cell,active);
        prev=winner;prevChord=chord;t+=n.span;
      }
    }
    return draft;
  }
  return {rewrite};
})();
