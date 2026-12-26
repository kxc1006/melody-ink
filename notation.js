// Staff positions are diatonic steps. Time is in sixteenths of a 4/4 bar.
const Notation = (() => {
  const localize = typeof tr === 'function' ? tr : zh => zh;
  const ink='#27231e', paper='#faf7ef', accent='#b44227';
  const spell = p => {
    const k = p % 12;
    return {step:7*(Math.floor(p/12)-1)+[0,0,1,2,2,3,3,4,5,5,6,6][k],
      alter:[0,1,0,-1,0,0,1,0,-1,0,-1,0][k]};
  };
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const durations = [16,12,8,6,4,3,2,1];
  function split(events,staff) {
    const runs=[];
    for(const e of events) {
      const at=Math.round(e.beat*4), len=Math.round(e.span*4);
      if(!len) continue;
      const rest=e.pitch==null || (staff>=0 && +(e.pitch<60)!==staff);
      const last=runs.at(-1);
      if(rest && last?.rest) last.len+=len;
      else runs.push({e,at,len,rest});
    }
    if(!runs.length) runs.push({rest:true,at:0,len:16,e:{}});
    const notes=[];
    for(const {e,at,len,rest} of runs) {
      const end=at+len;
      for(let t=at;t<end;) {
        const ticks=durations.find(v=>{
          if(t+v>end) return false;
          if(rest && (v===12 || v===6 || v===3)) return false;
          if(v===12) return t===0 || t===4;
          if(v>=8) return t%8===0;
          if(v>=3) return t%4===0 && (v!==6 || t%8===0);
          return v===1 || t%2===0;
        });
        notes.push({...e,at:t,ticks,rest,dot:[3,6,12].includes(ticks),
          tieIn:!rest && (t>at || e.tieIn), tieOut:!rest && (t+ticks<end || e.tieOut),
          flags:ticks===1?2:ticks<=3?1:0});
        t+=ticks;
      }
    }
    return notes;
  }
  function bar({events=[],kind='piano',strings=[],index=0,width=400,first=true,rhythm=true,numbers=true}) {
    const tab=kind==='tab', showRhythm=!tab || rhythm;
    if(tab && !strings.length) strings=['E','B','G','D','A','E'];
    const h=tab?24+(strings.length-1)*17+(rhythm?46:14):196;
    const inset=tab && numbers ? 17 : 0;
    const left=first?12+inset:0, start=first?(tab?65+inset:76):21, end=width-2;
    const dx=(end-start)/16, sy=8.5, scale=Math.min(1,dx/18);
    const tops=tab?[24]:[42,121], spacing=tab?17:sy;
    const bottom=tops.at(-1)+(tab?strings.length-1:4)*spacing;
    const parts=['<svg class="notation-bar" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+h+'" width="'+width+'" height="'+h+'" data-start="'+start+'" data-end="'+end+'" role="img" aria-label="'+localize('第 '+(index+1)+' 小节','Bar '+(index+1))+'" fill="'+ink+'">'];
    const add=s=>parts.push(s);
    const path=(d,fill=ink,stroke='none',weight=1)=>add('<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+weight+'"/>');
    const line=(x,y,a,b,w=1,c=ink)=>path('M'+x+' '+y+'L'+a+' '+b,'none',c,w);
    const rect=(x,y,w,h,c=ink)=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>');
    const dot=(x,y,r=1.4)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>');
    const text=(x,y,s,size=11,col=ink,font='monospace',weight=400)=>add('<text x="'+x+'" y="'+y+'" fill="'+col+'" text-anchor="middle" font-family="'+font+'" font-weight="'+weight+'" font-size="'+size+'">'+esc(s)+'</text>');
    const group=(x,y,sx=1,sy=sx)=>add('<g transform="translate('+x+' '+y+') scale('+sx+' '+sy+')">');
    const close=()=>add('</g>');
    function clefs() {
      // The lower loop of the treble clef encircles G4.
      group(29,tops[0]+3*sy,.93);
      path('M-2 6 C-13 2 -7 -11 2 -10 C14 -9 13 11 0 11 C-10 11 -16 2 -10 -7 C-6 -14 4 -21 5 -29 C6 -34 3 -32 1 -30 C-3 -26 -2 -20 -1 -14 L4 17 C5 26 -6 26 -7 20 L-6 20 C-4 25 4 24 3 17 L-2 -14 C-4 -23 -4 -31 3 -37 C5 -38 9 -29 5 -21 C1 -13 -14 -6 -10 4 C-6 14 10 10 8 0 C6 -9 -8 -5 -2 6Z');
      dot(-4.6,19,2.9);close();
      group(28,tops[1]+sy);
      path('M-8 22 C-1 18 5 10 4 -1 C4 -9 -5 -9 -6 -2 C-6 2 -8 2 -8 -1 C-7 -13 9 -11 9 0 Q9 13 -8 22Z');
      dot(-4.7,0,3.3);dot(12,-4,1.55);dot(12,4.6,1.55);close();
      const mid=(tops[0]+bottom)/2;
      group(10,mid);
      path('M0 -56 C-12 -37 4 -13 -9 0 C4 13 -12 37 0 56 C-6 37 8 12 -7 0 C8 -12 -6 -37 0 -56Z');
      close();
    }
    function accidental(x,y,a) {
      group(x,y,scale*.86);
      if(a===1) {
        line(-2,-8,-2,10,1.1);line(2,-10,2,8,1.1);
        line(-4.5,-2,4.5,-4.5,2.5);line(-4.5,4.5,4.5,2,2.5);
      } else if(a===-1) {
        path('M-2 -11H-.9V-1 C3 -7 10 -2 -2 6Z M-.9 4 C5 -1 1 -4 -.9 0Z');
      } else {
        line(-2.2,-10,-2.2,5,1.2);line(2.2,-5,2.2,10,1.2);
        line(-2.6,-2.2,2.6,-4,2.2);line(-2.6,4,2.6,2.2,2.2);
      }
      close();
    }
    function rest(q,mid) {
      group(q.ticks===16?(start+end)/2:q.x,mid,scale,1);
      if(q.ticks>=8) {
        const y=q.ticks===16?-sy:0;
        if(tab) line(-7,y,7,y,.8);
        rect(-5,y-(q.ticks===16?0:3.8),10,3.8);
      } else if(q.ticks===4) {
        path('M-3 -11L4 -3Q0 0 1 2L4 6C-1 3 -4 6 0 10Q-9 5 1 4L-4 -2Q1 -5 -3 -11Z');
      } else {
        const y=q.ticks===1?-8:-4;
        line(3.8,y-1,-1,7,1.4);
        for(let j=0;j<q.flags;j++) {
          const a=y+j*5.4;
          dot(-2.6-j*1.5,a,1.95);
          path('M'+(-4-j*1.5)+' '+a+' q2 4 '+(7.5-j*.25)+' 0','none',ink,1.1);
        }
      }
      close();
    }
    function tie(x,y,x2,d) {
      const l=x2-x;
      if(l<=1) return;
      const height=d*Math.min(6,l*.32);
      group(x,y);
      path('M0 0 Q'+l/2+' '+height+' '+l+' 0 Q'+l/2+' '+(height+d*2.5)+' 0 0Z');
      close();
    }
    function head(x,y,ticks) {
      group(x,y,scale,1);
      if(ticks===16) {
        add('<ellipse rx="6.2" ry="4.1"/><ellipse rx="2.5" ry="3.5" transform="rotate(-20)" fill="'+paper+'"/>');
      } else {
        add('<ellipse rx="5.2" ry="3.7" transform="rotate(-20)"/>');
        if(ticks>=8) add('<ellipse rx="4.4" ry="1.9" transform="rotate(-28)" fill="'+paper+'"/>');
      }
      close();
    }
    function stems(notes,mid) {
      for(let i=0;i<notes.length;) {
        const a=notes[i++];
        if(a.rest || a.ticks===16) continue;
        const groupNotes=[a];
        if(a.flags) while(i<notes.length && !notes[i].rest && notes[i].flags &&
            Math.floor(a.at/4)===Math.floor(notes[i].at/4)) groupNotes.push(notes[i++]);
        const up=!tab && groupNotes.reduce((t,q)=>t+q.y-mid,0)>0;
        const d=up?-1:1, many=groupNotes.length>1;
        const level=tab?bottom+30:up?Math.min(...groupNotes.map(q=>q.y))-26:Math.max(...groupNotes.map(q=>q.y))+26;
        for(let j=0;j<groupNotes.length;j++) {
          const q=groupNotes[j], x=q.x-(tab?0:d*4.5*scale), y=tab?bottom+12:q.y;
          q.direction=d;
          line(x,y,x,level,1.12);
          if(!q.flags) continue;
          if(!many) {
            group(x,level,scale,-d*(tab?.65:1));
            for(let k=0;k<q.flags;k++) {
              group(0,k*5);
              path('M0 0 C1 6 12 7 5 18 C9 9 2 8 0 6Z');close();
            }
            close();
          } else {
            const next=groupNotes[j+1], prev=groupNotes[j-1];
            for(let k=0;k<q.flags;k++) {
              const yy=level-d*(1.2+k*5);
              if(next && next.flags>k) line(x,yy,x+next.x-q.x,yy,3.1);
              else if(!prev || prev.flags<=k) line(x,yy,x+(next?6:-6),yy,3.1);
            }
          }
        }
      }
    }
    text(first?19:10,13,index+1,10,accent);
    for(const top of tops) for(let i=0;i<(tab?strings.length:5);i++) {
      const y=top+i*spacing;
      line(left,y,end,y,.83,'#756d60');
    }
    line(end,tops[0],end,bottom,1.05);
    if(first) {
      line(left,tops[0],left,bottom,1.15);
      if(tab) {
        strings.forEach((s,i)=>text(numbers?13:5,tops[0]+i*spacing+3.4,numbers?(i+1)+' '+s:s,10));
        [...'TAB'].forEach((s,i)=>text(24+inset,(bottom+tops[0])/2+(i-1)*14+5,s,15,ink,'sans-serif',800));
      } else clefs();
      for(const top of tops) {
        const mid=tab?(top+bottom)/2:top+2*sy;
        for(const y of [mid-1,mid+16]) text(tab?44+inset:51,y,'4',23,ink,'serif',900);
      }
    }
    for(let staff=0;staff<tops.length;staff++) {
      const top=tops[staff], mid=tab?bottom+21:top+sy*2;
      const notes=split(events,tab?-1:staff), accidentals=new Map();
      for(const q of notes) {
        q.x=start+dx*q.at;
        if(q.rest) continue;
        const {step,alter}=spell(q.pitch);
        const steps=(staff===0?38:26)-step;
        q.y=tab?top+(q.string??0)*spacing:top+steps*sy/2;
        if(!tab) {
          for(let s=-2;s>=steps;s-=2) line(q.x-7,top+s*sy/2,q.x+7,top+s*sy/2,1);
          for(let s=10;s<=steps;s+=2) line(q.x-7,top+s*sy/2,q.x+7,top+s*sy/2,1);
          if(!q.tieIn && (accidentals.get(step)||0)!==alter) accidental(q.x-10.6*scale,q.y,alter);
          if(!q.tieIn) accidentals.set(step,alter);
        }
      }
      if(showRhythm) stems(notes,mid);
      for(const q of notes) {
        const {x,y}=q;
        if(q.rest) {if(showRhythm) rest(q,mid); continue}
        let r=5*scale;
        if(tab) {
          const value=q.fret??'×';
          r=(String(value).length>1?8:5)*scale;
          rect(x-r,y-6,r*2,12,paper);
          text(x,y+4.25,value,12.8*scale,value==='×'?accent:ink,'monospace',700);
          if(showRhythm) head(x,bottom+(q.ticks===16?17:12),q.ticks);
        } else head(x,y,q.ticks);
        const side=tab?-1:-(q.direction||1), ty=y+side*(tab?6:4);
        if(q.tieIn && q.at===0) tie(x-17,ty,x-r,side);
        if(q.tieOut) tie(x+r,ty,q.at+q.ticks===16?end-1:x+q.ticks*dx-r,side);
        if(q.dot && showRhythm) dot(x+8*scale,tab?bottom+12:y-(Number.isInteger((y-top)/sy)?sy/2:0),1.35);
      }
    }
    add('</svg>');
    return parts.join('');
  }
  return {bar};
})();
