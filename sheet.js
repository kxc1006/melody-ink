// A non-destructive, single-part reading view. Source beats are left untouched.
const Sheet = (() => {
  const localize = typeof tr === 'function' ? tr : zh => zh;
  const tunings={guitar:[64,59,55,50,45,40],bass:[43,38,33,28],five:[43,38,33,28,23]};
  const names=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const mod=n=>(n%12+12)%12;
  const keys=quality=>quality.flatMap(suffix=>names.map(n=>n+suffix));
  const zh=keys(['大调','小调']),en=keys([' major',' minor']);
  function degree(name,key){
    const [,root,type]=name.match(/^([A-G][b#]?)(.*)$/);
    const k=mod(names.indexOf(root)-key),minor=key>=12;
    const number=['I','II','III','IV','V','VI','VII'];
    const steps=minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
    const i=steps.findIndex(v=>v>=k);
    const suffix=({dim:'°',dim7:'°7',aug:'+',m:'',m7:'7',m7b5:'ø7'})[type]??type;
    const roman=number[i<0?6:i];
    return (i<0?'♯':steps[i]===k?'':'♭')+(/^(m(?!aj)|dim)/.test(type)?roman.toLowerCase():roman)+suffix;
  }
  // When the melody doesn't spell a complete chord, offer a possible diatonic
  // accompaniment weighted toward sustained tones and the start of the bar.
  function harmony(parts,count,key){
    const found=Fingering.chords(parts,count), weights=[];
    const major=mod(key+(key>=12?3:0));
    const choices=[0,2,4,5,7,9,11].map((v,i)=>{
      const root=mod(v+major), kind=['','m','m','','','m','dim'][i];
      return {name:names[root]+kind, root,third:mod(root+(kind?3:4)),fifth:mod(root+(kind==='dim'?6:7))};
    });
    for(const part of parts)for(const e of part){
      for(let i=Math.floor(e.at/4);i<count && i*4<e.off;i++){
        const w=weights[i]??=new Float64Array(12);
        w[e.pitch%12]+=(Math.min(e.off,i*4+4)-Math.max(e.at,i*4))*(e.at<=i*4+.1?1.65:1);
      }
    }
    return found.map((item,i)=>{
      if(!weights[i])return null;
      let name=item?.name;
      if(!name){
        const w=weights[i];let best=0;
        for(const c of choices){
          const score=(w[c.root]*1.15+w[c.third]+w[c.fifth]*.95)*(c.root===mod(key)?1.08:1);
          if(score>best){best=score;name=c.name}
        }
      }
      return name?{name,degree:degree(name,key),suggested:!item}:null;
    });
  }
  function plan(song,kind,key=0,octave='auto'){
    const part=song.parts[song.active],tuning=tunings[kind],piano=!tuning;
    const pitches=part.notes.map(n=>Music.freqNote(n,part));
    const maxFret=kind==='guitar'?22:20;
    let shift=0;
    if(!piano){
      const fits=d=>pitches.every(p=>p+12*d>=tuning.at(-1)&&p+12*d<=tuning[0]+maxFret);
      shift=octave==='auto'?([0,-1,1,-2,2].find(fits)??0):Number(octave);
    }
    const fingers=piano?[]:Fingering.arrange(pitches.map(p=>p+12*shift),tuning,maxFret);
    const bars=[],anchors=[[0,0]];
    // Quantize absolute attacks so that a slightly early note cannot shift the rest of the score.
    const tick=t=>Math.round(t*4);
    function fill(from,to,i=-1){
      const rest=i===-1;
      for(let t=from;t<to;){
        const b=Math.floor(t/16),stop=Math.min(to,16*(b+1));
        const notes=bars[b]??=[];
        notes.push({beat:t%16/4,span:(stop-t)/4,pitch:rest?null:pitches[i]+shift*12,
          string:fingers[i]?.string,fret:fingers[i]?.fret??'×',tieIn:t>from,tieOut:stop<to,source:i});
        t=stop;
      }
    }
    let time=part.offset||0,cursor=0,crowded=false;
    for(const [i,n] of part.notes.entries()){
      const start=Math.max(cursor,tick(time));
      const end=Math.max(start+1,tick(time+n.span));
      if(start>tick(time))crowded=true;
      const finish=n.len>=.7*n.span?end:Math.max(start+1,Math.min(end,tick(time+n.len)));
      if(time>0)anchors.push([time,start/4]);
      fill(cursor,start);fill(start,finish,i);fill(finish,end);
      cursor=end;time+=n.span;
    }
    const duration=Music.duration(song)*song.bpm/60;
    const end=Math.max(cursor,tick(duration));
    if(part.notes.length&&time>0)anchors.push([time,cursor/4]);
    if(duration>anchors.at(-1)[0])anchors.push([duration,end/4]);
    fill(cursor,Math.max(1,Math.ceil(end/16))*16);
    const tracks=song.parts.filter(p=>p.tone!=='drums'&&!p.muted&&p.volume!==0).map(p=>{
      let t=p.offset||0;
      return p.notes.map(n=>{const at=t;t+=n.span;return {at,off:at+Math.min(n.span,n.len),pitch:Music.freqNote(n,p)}});
    });
    const chords=harmony(tracks,bars.length,key);
    function mapTime(value,axis){
      let i=0,hi=anchors.length-1;
      while(i+1<hi){const mid=(i+hi)>>1;if(anchors[mid][axis]<=value)i=mid;else hi=mid}
      const a=anchors[i],b=anchors[hi],f=(value-a[axis])/(b[axis]-a[axis]||1);
      return a[1-axis]+f*(b[1-axis]-a[1-axis]);
    }
    return {bars,shift,piano,crowded,chords,missing:fingers.filter(f=>!f).length,
      strings:tuning?.map(p=>names[p%12])||[],toScore:t=>mapTime(t,0),toTime:b=>mapTime(b,1)};
  }
  return {get keys(){return localize(zh,en)},plan,degree};
})();
