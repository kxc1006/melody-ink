'use strict';
const $=id=>document.getElementById(id), bind=(id,fn)=>$(id).addEventListener('click',fn);
const icons={
  rewind:'M5 4v16M19 4L8 12l11 8z', pause:'M7 4h3v16H7zM14 4h3v16h-3z',
  plus:'M12 4v16M4 12h16',folder:'M2 6q0-2 2-2h5l2.5 3H20q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z',
  down:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
  pencil:'M4 16 16.8 3.2a1.4 1.4 0 0 1 2 0l2 2a1.4 1.4 0 0 1 0 2L8 20l-5 1zM14 6l4 4',
  piano:'M2 4h20v16H2zM8.5 13v7m7-7v7M7 4v9h3V4m4 0v9h3V4M8.5 5v7m7-7v7',
  metro:'M6 15 9 3h5l1.6 6M17 13l2 8H3l1-4M9 18 21 3m-6 4 3.2 2.4M7 17h8',
  chevron:'M6 9l6 6 6-6',tune:'M3 7h9m4 0h5M3 17h4m4 0h10M12 5h4v4h-4zM7 15h4v4H7z',
  finger:'M9 12V4a1.5 1.5 0 0 1 3 0v7-2a1.5 1.5 0 0 1 3 0v2-1a1.5 1.5 0 0 1 3 0v2a1.5 1.5 0 0 1 3 0v3q0 4-3 7h-8l-6-7q-1-3 2-2l3 2zM4 9A7 7 0 0 1 6 2m9 0q2 2 2 4',
  loop:'M3 11V8q0-3 3-3h14l-3-3m3 3-3 3M21 13v3q0 3-3 3H4l3 3m-3-3 3-3',
  undo:'M3 10h11a5 5 0 0 1 0 10H9M8 5l-5 5 5 5',
  redo:'M21 10H10a5 5 0 0 0 0 10h5m1-15 5 5-5 5',
  erase:'M9 5h12v14H9l-7-7zM12 9l6 6m0-6-6 6',note:'M9 17V5l11-2v12M9 10l11-2M9 17c0 4-7 5-7 1 0-3 7-4 7-1M20 15c0 4-7 5-7 1 0-3 7-4 7-1',
  prior:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',
  question:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2c-1 .8-2 1-2 2.8M12 17v.2',
  close:'M5 5l14 14M5 19 19 5',play:'M5 3l15 9-15 9z',stop:'M5 5h14v14H5z',
  bin:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7'
};
function icon(k){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','pause','stop'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
}
function refreshIcons(el=document){for(const i of el.querySelectorAll('i[data-icon]'))i.innerHTML=icon(i.dataset.icon)}
refreshIcons();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),copy=o=>JSON.parse(JSON.stringify(o)),fmt=n=>String(n).padStart(2,'0');
const toneNames={keys:'电钢琴',bass:'贝斯',pluck:'吉他',air:'长笛',strings:'弦乐'};
const scaleNames={simple:'五声音阶',natural:'自然音',all:'全部半音'};
const scales={simple:[60,62,64,67,69,72,74],natural:[60,62,64,65,67,69,71,72,74],all:Array.from({length:15},(_,i)=>i+60)};
const STORE='melodyink.v1';
const idOf=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const baseNote=p=>({p,span:1,len:.85});
const demo={id:'demo',title:'初晴',tone:'keys',shift:0,scale:'natural',bpm:96,notes:[62,67,64,72,69,65,67,60].map((p,i)=>{
  let span=[.75,.75,.5,1.5,.5,.5,.5,2][i];return {p,span,len:span*.85}
})};
// Flattened v1 sketches are read as one-part scores. Keep the v1 key as a backup.
const KEY='melodyink.v2';
const newPart=(tone='keys')=>({tone,shift:0,scale:'natural',muted:false,offset:0,volume:.85,notes:[]});
function convert(s){
  if(s.parts?.length)return s;
  const {notes,tone,scale,shift,...root}=s;
  return {...root,active:0,parts:[{...newPart(tone),scale,shift,notes}]};
}
const example=convert(demo);
let shelf=[],song,track,showNames=false,localOK=true;
try{
  const lib=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(STORE)||'{}');
  if(Array.isArray(lib.shelf))shelf=lib.shelf.map(convert);
  song=copy(shelf.find(x=>x.id===lib.active)||example);
  showNames=!!lib.names;
}catch{song=copy(example);localOK=false}
const isDemo=()=>song.id==='demo';
track=song.parts[song.active];
let selected=isDemo()?3:track.notes.length-1,mode='find',emptyPitch=67;
let loop=false,running=null,undo=[],redo=[],drag=null,record=null,playing=-1,progress=0;
let toastTimer,grid={},tapped=false,hover=-1,scrollPos=0,follow=selected,position=0,rate=1;
let times=[],rowsCache,totalTime=0,seekDrag=null;
const noteCount=s=>s.parts.reduce((sum,t)=>sum+t.notes.length,0);
function notice(t){
  clearTimeout(toastTimer);$('message').textContent=t;$('message').classList.add('show');
  toastTimer=setTimeout(()=>$('message').classList.remove('show'),2350);
}
function storeLocally(){
  try{localStorage.setItem(KEY,JSON.stringify({shelf,active:song.id,names:showNames}));localOK=true}
  catch{if(localOK)notice('本机空间不足，请导出保存');localOK=false}
}
function save(){
  if(!isDemo()){
    song.modified=Date.now();
    shelf=[copy(song),...shelf.filter(x=>x.id!==song.id)];
  }
  storeLocally();
}
function indexNotes(){
  track=song.parts[song.active];
  times=[track.offset];
  for(const n of track.notes)times.push(times.at(-1)+n.span);
  rowsCache=Array.from(new Set([...scales[track.scale],...track.notes.map(n=>n.p)])).sort((a,b)=>a-b);
  totalTime=Music.duration(song);
  position=clamp(position,0,totalTime);
  if(!track.notes.length)mode='find';
}
indexNotes();
function snapshot(){return {song:copy(song),selected}}
function commit(change,redraw=true,keepPosition=false){
  if(undo.length>=64)undo.shift();
  undo.push(snapshot());redo=[];
  if(isDemo()){song.id=idOf();song.title='初晴 · 改编'}
  change();indexNotes();
  if(!keepPosition)position=0;
  playing=-1;save();if(redraw)render();
}
function historyStep(from,to){
  if(!from.length||drag)return;
  stop();cancelTap();to.push(snapshot());
  const prev=from.pop();song=prev.song;selected=prev.selected;tapped=false;
  indexNotes();save();reveal(selected);render();
}
function changeTrack(x){
  stop();cancelTap();mode='find';song=copy(x);undo=[];redo=[];tapped=false;indexNotes();
  selected=isDemo()?3:track.notes.length-1;emptyPitch=67;scrollPos=0;
  reveal(selected);save();render();
}
function blank(){
  let n=1;
  while(shelf.some(s=>s.title==='旋律 '+fmt(n)))n++;
  changeTrack({id:idOf(),bpm:song.bpm,title:'旋律 '+fmt(n),active:0,parts:[{...newPart(track.tone),scale:track.scale}]});
}
function reveal(i){follow=i;hover=-1}
function pitchName(n){return ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1)}
function label(p,s=track){return pitchName(Music.freqNote({p},s))}
const useRows=()=>rowsCache;
function wave(active=0){
  const out=[];
  for(let i=0;i<25;i++){
    const k=i/24;let d='';
    for(let j=0;j<=180;j++){
      const t=j/180;
      const env=Math.pow(Math.sin(Math.PI*t),1.13);
      const y=65+env*(40*Math.sin(2*Math.PI*(1.94*t+.53*k+.04*active-.1))+
        17*Math.sin(2*Math.PI*(3.65*t-.34*k+.05*active-.27))+9*Math.cos(2*Math.PI*(1.4*t+.85*k)));
      d+=(j?'L':'M')+(t*420).toFixed(1)+' '+y.toFixed(1);
    }
    out.push('<path d="'+d+'" stroke="currentColor" fill="none" opacity=".81" stroke-width="1.12"/>')
  }
  $('wave').innerHTML=out.join('');
}
wave();
function panel(){
  const notes=track.notes,has=notes.length>0,pitch=mode==='find',busy=!!record;
  $('name').textContent=song.title+(isDemo()?' · 示例':'');
  $('instrument').textContent=(song.parts.length>1?(song.active+1)+'·':'')+toneNames[track.tone];
  $('tone').title='切换声部或更换音色 · 共 '+song.parts.length+' 个声部';
  $('bpm').textContent=song.bpm;
  $('tempo').title='速度 '+song.bpm+' BPM';
  $('modeLabel').textContent=scaleNames[track.scale];
  $('find').setAttribute('aria-pressed',pitch);$('beat').setAttribute('aria-pressed',!pitch);
  $('settings').hidden=!pitch;$('rhythm').hidden=pitch;
  $('graph').style.cursor=pitch?'crosshair':'default';
  $('headline').innerHTML=pitch?'上下滑动找音，<em>松手记下。</em>':'跟着心里的旋律，<em>敲出节奏。</em>';
  $('guide').textContent=pitch?(has?'整列改音，末尾加音，左右滑动。':'越往上音越高，慢慢试就好。'):(busy?'继续，按多久就响多久。':tapped?'已记下节奏，可试听或重新敲一遍。':'每次按下弹一个音，按多久就响多久。');
  $('loop').setAttribute('aria-pressed',loop);
  $('play').innerHTML='<i data-icon="'+(running?'pause':'play')+'">'+icon(running?'pause':'play')+'</i><span>'+(running?'暂停':'播放')+'</span>';
  for(const id of ['play','export','loop','rewind','seek'])$(id).disabled=busy||!totalTime;
  for(const id of ['undo','redo'])$(id).disabled=busy||!(id==='undo'?undo:redo).length;
  for(const id of ['edit','remove'])$(id).disabled=busy||selected<0||!has;
  $('resetBeats').hidden=pitch||busy;
  $('abort').hidden=!busy;
  $('tap').disabled=!has;
  $('tapText').textContent=busy?(record.down?'松开结束这个音':'继续敲'):tapped?'再敲一遍':'敲这里';
  $('step').textContent=fmt((record?.i||0)+1)+' / '+fmt(notes.length);
  $('count').textContent=fmt(notes.length)+' 个音'+(song.parts.length>1?' · '+song.parts.length+' 声部':'');
  $('clear').textContent=song.parts.length>1?'清空本轨':'清空';
  $('clear').disabled=busy||!has;
  $('tone').style.color=track.muted||!track.volume?'var(--accent)':'';
  for(const id of ['tone','addPart','tempo','rate'])$(id).disabled=busy;
  if((track.muted||!track.volume)&&!busy)$('guide').textContent='此声部已静音，点乐器名调整。';
  $('save').textContent=!localOK?'仅本次可用':isDemo()?'示例可编辑':'已存至本机';
  syncTransport();
  $('graph').setAttribute('aria-label',pitch?'音高画布。上下键找音，回车记音；左右键选音，删除键删除。':'旋律预览。按下方按钮依次弹奏。');
}
function render(){panel();draw()}
// Horizontal coordinates are in note columns for pitch and in beats for rhythm.
function indexAt(beat){
  if(beat<times[0]||beat>=times.at(-1))return -1;
  let lo=0,hi=times.length-1;
  while(hi>lo+1){const m=Math.floor((lo+hi)/2);if(times[m]>beat)hi=m;else lo=m}
  return lo;
}
function draw(){
  const field=$('graph'),w=field.clientWidth,h=field.clientHeight;
  if(!w||!h)return;
  const pitch=mode==='find',small=w<580;
  const ghost=drag&&drag.kind==='edit'&&!drag.cancelled;
  const n=track.notes.length+(ghost&&drag.add?1:0);
  const active=ghost?drag.idx:(playing>=0?playing:(record?record.i:selected));
  $('blank').hidden=n!==0;
  const rows=drag?drag.rows:useRows();
  const top=pitch?Math.min(26,h*.09):12,bottom=h-(pitch?40:26);
  const dy=(bottom-top)/(rows.length-1);
  const left=pitch?(showNames?44:small?27:40):8;
  const right=w-(small?4:11);
  const cap=pitch?clamp(Math.floor((right-left)/(small?31:74)),6,12):clamp(Math.floor(w/50),6,14);
  const extent=pitch?Math.max(cap,track.notes.length+1):Math.max(1,times.at(-1)-times[0]);
  const windowWidth=Math.min(cap,extent),dx=(right-left)/windowWidth,max=extent-windowWidth;
  const at=i=>pitch?i:times[i]-times[0];
  if(follow!==null&&follow>=0&&follow<n){
    const a=at(follow),b=at(follow+1)+(pitch&&follow===n-1&&!running&&!seekDrag?1:0);
    if(a<scrollPos)scrollPos=Math.max(0,a-1);
    else if(b>scrollPos+windowWidth)scrollPos=Math.min(a,b-windowWidth+(running?Math.floor(windowWidth/3):0));
  }
  follow=null;
  scrollPos=clamp(scrollPos,0,max);
  const yFor=p=>bottom-rows.indexOf(p)*dy;
  const start=pitch?Math.floor(scrollPos):Math.max(0,indexAt(scrollPos+times[0]));
  const parts=[];
  const add=s=>parts.push(s);
  const line=(x1,y1,x2,y2,ink,width=1,dash='')=>add('<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="'+ink+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>');
  const txt=(x,y,val,c,fs,weight=400)=>add('<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+fs+'" font-weight="'+weight+'" font-family="Mono,sans-serif">'+val+'</text>');
  const rc=(x,y,width,height,c,r=0)=>add('<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+c+'" rx="'+r+'"/>');
  const circ=(x,y,r,fill,stroke='none',width=1)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>');
  const ink='#282420',red='#b53f23',grey='#786f62',gridColor='#d6cebe';
  const points=[];
  for(let i=Math.max(0,start-1);i<n;i++){
    const v=ghost&&i===drag.idx&&pitch?baseNote(drag.p):track.notes[i];
    const x0=left+(at(i)-scrollPos)*dx,size=pitch?dx:v.span*dx;
    points.push({x:pitch?x0+size/2:x0+Math.min(6,size*.22),x0,y:yFor(v.p),i,p:v.p,size,frac:v.len/v.span});
    if(x0>right)break;
  }
  if(pitch&&ghost)rc(0,yFor(drag.p)-dy*.5,w,dy,'#b5422411');
  add('<defs><clipPath id="slip"><rect x="'+left+'" y="0" width="'+(right-left)+'" height="'+h+'"/></clipPath></defs>');
  add('<g clip-path="url(#slip)">');
  if(pitch){
    for(let i=start;i<=start+cap;i++){
      const x=left+(i-scrollPos)*dx;
      if(i===active)rc(x,0,dx,h,'#ae3c2210');
      if(i===hover&&!drag&&!running)rc(x,0,dx,h,'#ae3c2212');
      if(i===n&&n>0){
        rc(x,0,dx,h,'#b53f2308');
        line(x,0,x,h-24,'#ba725a',1,'4 3');
        txt(x+dx/2,h-9,'+',red,20,600);
      }else{
        if(i>0)line(x,0,x,h-25,'#dcd4c8',.9,'3 4');
        if(i<n||!n)txt(x+dx/2,h-10,fmt(i+1),i===active?red:i<n?grey:'#a89f90',i>998?10:small?12:13);
      }
    }
  }
  add('</g>');
  rows.forEach((p,i)=>{
    let y=yFor(p),highlight=points.some(q=>q.i===active&&q.p===p);
    line(pitch?left:0,y,pitch?right:w,y,pitch?(i===0||i===rows.length-1?'#c4bbab':gridColor):'#e6dfd3',pitch?.95:.8);
    if(!pitch)return;
    if(showNames)txt(left*.5,y+4,label(p),highlight?red:grey,12);
    else if(i===0||i===rows.length-1)txt(left*.5,y+4,i?'高':'低',grey,small?12:14);
    else line(left*.51,y,left*.68,y,highlight?red:'#9d9384');
  });
  add('<g clip-path="url(#slip)">');
  if(pitch&&points.length){
    const d=points.map((q,i)=>(i?'L':'M')+q.x+','+q.y).join(' ');
    add('<path d="'+d+'" stroke="#8d7e69" fill="none" stroke-width="1.35" stroke-dasharray="4 4"/>');
  }
  const baseR=clamp(dx*.20,6.8,10.5);
  points.forEach(q=>{
    const hot=q.i===active,c=hot?red:ink;
    if(pitch){
      if(hot){
        if(playing===-1){line(q.x,0,q.x,h-26,red,1.05);
        add('<path fill="'+red+'" d="M'+(q.x-6)+' 0h12l-6 9z"/>')}
        circ(q.x,q.y,baseR+6,'#f4e0d3',red,1);
      }
      circ(q.x,q.y,baseR+1,hot?'#f4e0d3':'#faf6ed');
      circ(q.x,q.y,baseR,c);
    }else{
      line(q.x0,0,q.x0,h-19,gridColor,.85,'2 3');
      rc(q.x0+1,q.y-4,Math.max(2,q.size*q.frac-2),8,c,1);
      if(q.size>20||hot)txt(q.x0+q.size/2,h-6,fmt(q.i+1),hot?red:grey,12);
    }
  });
  add('<path id="playhead" stroke="'+red+'" opacity=".76" stroke-width="2"/>');
  add('</g>');
  if(max>0){
    const bw=Math.max(15,(right-left)*windowWidth/extent);
    rc(left,h-3,right-left,3,'#e4ddcd');rc(left+scrollPos/max*(right-left-bw),h-3,bw,3,'#a67b68');
  }
  grid={w,h,top,bottom,dy,rows,left,right,points,dx,max};
  $('score').innerHTML=parts.join('');
  if(playing!==-1)moveHead();
}
function moveHead(){
  const pt=grid.points.find(q=>q.i===playing);
  if(!pt)return;
  const x=pt.x0+progress*pt.size;
  $('playhead')?.setAttribute('d','M'+x+' 0V'+(grid.h-21));
}
function cancelTap(){
  if(!record)return;
  Music.hush();$('tap').classList.remove('down');record=null;reveal(selected);
}
const seek=$('seek'),timerLabel=v=>fmt(Math.floor(v/60))+':'+fmt(Math.floor(v)%60);
function syncTransport(){
  seek.max=totalTime||1;seek.value=position;
  seek.style.setProperty('--fill',(totalTime?position/totalTime*100:0)+'%');
  seek.setAttribute('aria-valuetext',position.toFixed(2)+' 秒，共 '+totalTime.toFixed(2)+' 秒');
  $('now').textContent=timerLabel(position);$('elapsed').textContent=timerLabel(totalTime);
  $('elapsed').title='总时长 '+totalTime.toFixed(2)+' 秒';
}
function showPosition(t,force=false){
  position=clamp(t,0,totalTime);
  syncTransport();
  const beat=position*song.bpm/60;
  const idx=indexAt(beat);
  progress=idx<0?0:clamp((beat-times[idx])/track.notes[idx].span,0,1);
  if(idx!==playing||force){
    playing=idx;
    if(idx>=0){reveal(idx);selected=idx}
    draw();wave(Math.max(0,idx)*.8);
  }else moveHead();
}
function stop(reset=true){
  running?.();running=null;Music.hush();
  if(reset){playing=-1;progress=0;position=0}
}
function play(){
  if(record||drag||!totalTime)return;
  if(running){stop(false);panel();return}
  if(!song.parts.some(p=>!p.muted&&p.volume>0&&p.notes.length)){notice('有音符的声部都静音了，请在乐器菜单中打开');return}
  if(position>=totalTime-.00001)position=0;
  running=Music.run(song,{from:position,rate,loop:()=>loop,show:showPosition,
    done:()=>{running=null;playing=-1;position=0;wave();render()}});
  showPosition(position,true);panel();
}
seek.addEventListener('pointerdown',e=>{
  if(e.button!==0||seekDrag)return;
  seekDrag={resume:!!running,id:e.pointerId};stop(false);panel();
});
seek.addEventListener('input',()=>{
  const t=+seek.value,resume=!seekDrag&&!!running;
  stop(false);showPosition(t,true);
  if(resume)play();
});
function releaseSeek(e){
  if(!seekDrag||seekDrag.id!==e.pointerId)return;
  const resume=seekDrag.resume;seekDrag=null;
  if(resume)play();else panel();
}
window.addEventListener('pointerup',releaseSeek);
window.addEventListener('pointercancel',releaseSeek);
$('rate').onchange=()=>{
  rate=+$('rate').value;
  if(running){stop(false);play()}
};
bind('rewind',()=>{
  const resume=!!running;stop();scrollPos=0;reveal(0);
  if(track.notes.length)selected=0;
  render();if(resume)play();
});
function hit(e){
  const r=graph.getBoundingClientRect();
  const x=e.clientX-r.left-graph.clientLeft,y=e.clientY-r.top-graph.clientTop;
  const idx=mode==='find'?Math.min(track.notes.length,Math.floor(scrollPos+(Math.min(x,grid.right-.01)-grid.left)/grid.dx))
     :indexAt(scrollPos+times[0]+(x-grid.left)/grid.dx);
  return {x,y,idx:x<grid.left?-1:idx};
}
function snap(y,rows){return rows[clamp(Math.round((grid.bottom-y)/grid.dy),0,rows.length-1)]}
function setFeedback(cancel){
  $('feedback').hidden=!cancel&&!showNames;
  $('feedback').textContent=cancel?'松开取消':label(drag.p);
}
function startDrawing(e){
  if(drag||record||seekDrag||e.button!==0||!e.isPrimary)return;
  e.preventDefault();
  const {x,y,idx}=hit(e),rows=grid.rows;
  if(idx<0)return;
  stop(false);hover=-1;
  if(e.pointerType==='mouse')graph.focus({preventScroll:true});
  const add=idx===track.notes.length,pt=grid.points.find(pt=>pt.i===idx);
  const offset=pt&&Math.abs(pt.y-y)<Math.min(grid.dy*.48,12)?pt.y-y:0;
  drag={kind:'pending',pointer:e.pointerId,idx,p:mode==='find'?snap(y+offset,rows):track.notes[idx].p,
    rows,add,origin:scrollPos,x,y,offset,cancelled:false};
  graph.setPointerCapture(e.pointerId);
  Music.wake();panel();
  // A short threshold keeps horizontal swipes silent, even across filled columns.
  drag.delay=setTimeout(()=>{if(drag?.kind==='pending')preview()},85);
}
function preview(){
  drag.kind='edit';
  Music.hear({p:drag.p},track,true);draw();setFeedback(false);wave((drag.p-60)*.53);
}
function moveDrawing(e){
  if(!drag){
    if(e.pointerType==='touch'||running||record||mode!=='find')return;
    const idx=hit(e).idx;
    if(idx!==hover){
      hover=idx;graph.style.cursor=idx<0?'default':idx<track.notes.length?'ns-resize':'crosshair';draw()
    }
    return;
  }
  if(drag.pointer!==e.pointerId)return;
  const {x,y}=hit(e),dx=x-drag.x,dy=y-drag.y;
  if(!drag.locked&&Math.abs(dx)>2&&Math.abs(dx)>Math.abs(dy))clearTimeout(drag.delay);
  if(!drag.locked&&Math.hypot(dx,dy)>6){
    drag.locked=true;clearTimeout(drag.delay);
    if(Math.abs(dx)>Math.abs(dy)*1.12){
      drag.kind='pan';Music.hush();$('feedback').hidden=true;graph.style.cursor='grabbing';
    }else if(drag.kind==='pending')preview();
  }
  if(drag.kind==='pan'){
    scrollPos=clamp(drag.origin-dx/grid.dx,0,grid.max);draw();return;
  }
  if(mode!=='find'||drag.kind==='pending')return;
  const outside=x< -10||x>grid.w+10||y< -25||y>grid.h+25;
  if(outside&&!drag.cancelled){drag.cancelled=true;Music.hush();draw();setFeedback(true);return}
  if(outside)return;
  const value=y+drag.offset,p=snap(value,drag.rows);
  if(!drag.cancelled&&(p===drag.p||Math.abs(value-(grid.bottom-drag.rows.indexOf(drag.p)*grid.dy))<grid.dy*.57))return;
  drag.cancelled=false;drag.p=p;preview();
}
function endDrawing(e,cancel=false){
  if(!drag||drag.pointer!==e.pointerId)return;
  clearTimeout(drag.delay);
  if(!cancel)moveDrawing(e);
  if(!cancel&&drag.kind==='pending')preview();
  const d=drag;drag=null;
  Music.hush(!cancel&&!d.cancelled&&d.kind==='edit'?.135:0);$('feedback').hidden=true;
  if(cancel||d.cancelled||d.kind==='pan'){render();return}
  playing=-1;progress=0;
  if(d.add||d.p!==track.notes[d.idx].p){
    commit(()=>{
      if(d.add)track.notes.push(baseNote(d.p));else track.notes[d.idx].p=d.p;
      selected=d.idx;
    },false);
  }else selected=d.idx;
  emptyPitch=d.p;reveal(selected);render();
}
function tapBegin(id){
  if(mode!=='beat'||!track.notes.length||drag||record?.down)return;
  stop();Music.wake();
  const now=performance.now();
  if(!record)record={i:0,down:false,notes:copy(track.notes)};
  const i=record.i;
  if(i>0){
    const prev=record.notes[i-1];
    const beats=(now-record.onset)*song.bpm/60000;
    prev.span=clamp(beats,.1,Math.min(12,8*song.bpm/60));
    prev.len=Math.min(prev.span,prev.len);
  }
  record.down=true;record.pointer=id;record.onset=now;
  Music.hear(track.notes[i],track,true);reveal(i);
  $('tap').classList.add('down');wave(i*.66);render();
}
function tapEnd(id){
  if(!record?.down||record.pointer!==id)return;
  const i=record.i,n=record.notes[i],f=song.bpm/60;
  const held=clamp((performance.now()-record.onset)/1000,.075,8);
  n.len=held*f;record.down=false;
  Music.hush();$('tap').classList.remove('down');
  if(i+1===track.notes.length){
    // No next onset to mark the end of the last note. Give quick taps a natural tail.
    const prev=i?record.notes[i-1].span:1;
    n.span=Math.max(n.len,Math.min(1,prev));
    const result=record.notes;record=null;tapped=true;
    commit(()=>{track.notes=result;selected=i});
    notice('节奏已记下，点播放听听');return;
  }
  record.i++;reveal(record.i);render();
}
function modeTo(m){
  if(drag)return;
  if(m==='beat'&&!track.notes.length){notice('先在纸上记下第一个音');return}
  if(mode===m)return;
  stop();cancelTap();tapped=false;mode=m;scrollPos=0;reveal(m==='beat'?0:selected);render();
}
function remove(){
  if(selected<0||record||drag)return;
  stop();commit(()=>{track.notes.splice(selected,1);selected=Math.min(selected,track.notes.length-1);
    if(selected<0)mode='find';reveal(selected);tapped=false});
}
const canEdit=()=>!drag&&!record;
const graph=$('graph'),tap=$('tap');
graph.addEventListener('pointerdown',startDrawing);
graph.addEventListener('pointermove',moveDrawing);
graph.addEventListener('pointerup',e=>endDrawing(e));
for (const kind of ['pointercancel','lostpointercapture'])graph.addEventListener(kind,e=>endDrawing(e,true));
for(const el of [graph,tap])el.addEventListener('contextmenu',e=>e.preventDefault());
tap.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary)return;e.preventDefault();tap.setPointerCapture(e.pointerId);tapBegin(e.pointerId)});
tap.addEventListener('pointerup',e=>tapEnd(e.pointerId));
for(const kind of ['pointercancel','lostpointercapture'])tap.addEventListener(kind,e=>{
  if(record?.down&&record.pointer===e.pointerId){cancelTap();render()}
});
tap.addEventListener('click',e=>{if(e.detail===0&&!record?.down){tapBegin('accessible');tapEnd('accessible')}});
bind('abort',()=>{cancelTap();render()});
bind('find',()=>modeTo('find'));bind('beat',()=>modeTo('beat'));
bind('resetBeats',()=>{if(!canEdit())return;stop();tapped=false;commit(()=>track.notes=track.notes.map(n=>baseNote(n.p)));notice('每个音已恢复一拍')});
bind('play',play);
bind('loop',()=>{loop=!loop;panel();notice(loop?'循环已开启':'循环已关闭')});
bind('remove',remove);bind('undo',()=>historyStep(undo,redo));bind('redo',()=>historyStep(redo,undo));
bind('clear',()=>{stop();scrollPos=0;mode='find';commit(()=>{track.notes=[];selected=-1});notice('已清空，可以撤销')});
bind('create',()=>{if(!drag)blank()});
const md=$('modal'),box=$('box');
let onClose=null;
function modal(title,content,after){
  stop(false);cancelTap();render();
  if(md.open)md.close();
  $('dialogTitle').textContent=title;box.innerHTML=content;refreshIcons(box);
  onClose=after||null;md.showModal();
}
function close(){
  Music.hush();md.close();onClose?.();onClose=null;render();
}
bind('close',close);
md.addEventListener('cancel',e=>{e.preventDefault();close()});
md.addEventListener('click',e=>{
  const r=md.getBoundingClientRect();
  if(e.target===md&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close()
});
function options(dict,which,group){
  return '<div class="group" id="'+group+'">'+Object.entries(dict).map(([k,v])=>'<button class="option" data-val="'+k+'" aria-pressed="'+(k===which)+'">'+v+'</button>').join('')+'</div>';
}
function choose(group,fn){
  for(const btn of $(group).querySelectorAll('button')) btn.onclick=()=>{
    for(const item of $(group).querySelectorAll('button'))item.setAttribute('aria-pressed',item===btn);
    fn(btn.dataset.val);
  }
}
const done='<button class="primary" id="done">完成</button>';
graph.addEventListener('pointerleave',()=>{if(!drag&&hover!==-1){hover=-1;draw()}});
graph.addEventListener('wheel',e=>{
  if(!grid.max||drag||record||e.ctrlKey||e.metaKey)return;
  const move=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?grid.w:1);
  const dest=clamp(scrollPos+move/grid.dx,0,grid.max);
  if(dest===scrollPos&&!e.deltaX)return;
  e.preventDefault();hover=-1;scrollPos=dest;draw();
},{passive:false});
function focusPart(i){
  song.active=i;track=song.parts[i];scrollPos=0;mode='find';tapped=false;
  playing=-1;indexNotes();
  const at=indexAt(position*song.bpm/60);
  selected=at>=0?at:track.notes.length-1;
  reveal(selected);emptyPitch=track.notes[selected]?.p??67;
}
function addInstrument(){
  if(drag||record)return;
  let tone=track.tone==='keys'?'bass':'keys';
  const at=+(position*song.bpm/60).toFixed(4);
  modal('添加乐器',options(toneNames,tone,'picks')+
    (track.notes.length?'<label class="check"><input type="checkbox" id="copyPart">复制当前旋律，保留节奏</label>':'')+
    (at>0?'<label class="check"><input type="checkbox" id="atPlayhead">从播放位置加入（'+position.toFixed(2)+' 秒）</label>':'')+
    '<p>默认从头合奏。点选乐器可以试听。</p><button class="primary" id="addConfirm">添加声部</button>');
  choose('picks',k=>{tone=k;Music.hear(track.notes[selected]||baseNote(67),newPart(k))});
  bind('addConfirm',()=>{
    const clone=$('copyPart')?.checked,here=$('atPlayhead')?.checked;
    const part=clone?{...copy(track),tone,muted:false,volume:.75}:{...newPart(tone),scale:track.scale};
    part.offset=here?at:0;
    close();if(!here)position=0;
    commit(()=>{song.parts.push(part);focusPart(song.parts.length-1)},true,true);
    notice('已添加'+toneNames[tone]+'，点乐器名切换声部');
  });
}
function mix(){
  const lines=song.parts.map((p,i)=>{
    const name=toneNames[p.tone],current=song.active===i;
    return '<div class="partLine"><button class="partName" aria-pressed="'+current+'" id="part'+i+'"><span>'+fmt(i+1)+'</span>'+name+
      '<small>'+p.notes.length+' 个音'+(p.offset?' · '+(p.offset*60/song.bpm).toFixed(1)+' 秒进入':'')+'</small></button>'+
      '<input type="range" min="0" max="100" value="'+Math.round(p.volume*100)+'" aria-label="第 '+(i+1)+' 声部音量" id="volume'+i+'">'+
      '<button class="mute" aria-pressed="'+p.muted+'" id="mute'+i+'">'+(p.muted?'已静音':'静音')+'</button>'+
      (song.parts.length>1?'<button class="trash" aria-label="删除第 '+(i+1)+' 声部" id="trash'+i+'"><i data-icon="bin"></i></button>':'')+'</div>'
  }).join('');
  modal('乐器与声部',lines+'<button class="plain" id="more">＋ 添加声部</button>'+
    '<h3>当前声部音色</h3>'+options(toneNames,track.tone,'picks')+
    (song.parts.length>1||track.offset?'<h3>开始位置</h3>'+pair('offset')+'<button class="plain" id="resetOffset">从头进入</button>':'')+done);
  bind('more',addInstrument);bind('done',close);
  choose('picks',k=>{
    if(k!==track.tone)commit(()=>track.tone=k,true,true);
    const item=$('part'+song.active);
    item.innerHTML='<span>'+fmt(song.active+1)+'</span>'+toneNames[k]+'<small>'+track.notes.length+' 个音</small>';
    Music.hear(track.notes[selected]||baseNote(67),track)
  });
  if(song.parts.length>1||track.offset){
    const showOffset=pairFn('offset',.25,track.offset,0,Math.max(1024,track.offset+100),v=>(+v.toFixed(2))+' 拍',v=>{
    commit(()=>track.offset=v,true,true);
    $('part'+song.active).querySelector('small').textContent=track.notes.length+' 个音 · '+(v*60/song.bpm).toFixed(1)+' 秒进入';
    });
    bind('resetOffset',()=>{
      if(!track.offset)return;
      commit(()=>track.offset=0,true,true);showOffset(0);
      $('part'+song.active).querySelector('small').textContent=track.notes.length+' 个音';
    });
  }
  song.parts.forEach((p,i)=>{
    bind('part'+i,()=>{close();focusPart(i);save();render()});
    $('volume'+i).onchange=e=>commit(()=>{p.volume=+e.target.value/100},true,true);
    bind('mute'+i,()=>{
      commit(()=>p.muted=!p.muted,true,true);
      $('mute'+i).textContent=p.muted?'已静音':'静音';
      $('mute'+i).setAttribute('aria-pressed',p.muted);
    });
    if(song.parts.length>1)bind('trash'+i,()=>{
      modal('移除第 '+(i+1)+' 声部？','<p>'+toneNames[p.tone]+'，共 '+p.notes.length+' 个音。可用撤销恢复。</p><div class="pair"><button class="plain" id="back">取消</button><button class="primary" id="drop">移除</button></div>');
      bind('back',mix);bind('drop',()=>{
        close();
        commit(()=>{
          const active=song.active;
          song.parts.splice(i,1);
          focusPart(Math.min(active-(i<active?1:0),song.parts.length-1));
        });
      });
    });
  });
}
bind('tone',mix);bind('addPart',addInstrument);
function pair(id){return '<div class="pair"><button aria-label="减少" id="'+id+'Dec">−</button><output id="'+id+'Val"></output><button aria-label="增加" id="'+id+'Inc">＋</button></div>'}
function pairFn(id,step,initial,minimum,maximum,fmtValue,cb){
  const refresh=delta=>{
    const v=Number(clamp(initial+delta,minimum,maximum).toFixed(4));
    $(''+id+'Val').textContent=fmtValue(v);
    $(id+'Dec').disabled=v<=minimum;$(id+'Inc').disabled=v>=maximum;initial=v;
    if(delta)cb(v);
  };refresh(0);
  bind(id+'Dec',()=>refresh(-step));bind(id+'Inc',()=>refresh(step));return v=>{initial=v;refresh(0)};
}
bind('settings',()=>{
  let scale=track.scale,shift=track.shift;
  modal('找音设置',options(scaleNames,scale,'scales')+'<p id="scaleInfo"></p><label class="check"><input id="labels" type="checkbox">在左侧显示音名</label><b>当前声部升降调</b>'+pair('pitch')+'<p>每次调整半音，保持旋律的起伏不变。</p>'+done);
  const info=()=>{$('scaleInfo').textContent=({simple:'音的选择更少，适合随手试。',natural:'用白键上的音，适合大多数简单旋律。',all:'加上黑键，找更细微的音高差。'})[scale]+' 已写下的音会保留。'};
  $('labels').checked=showNames;info();
  choose('scales',x=>{scale=x;info()});
  pairFn('pitch',1,shift,-12,12,v=>(v>0?'+':'')+v,v=>{shift=v;Music.hear(track.notes[selected]||baseNote(60),{...track,shift})});
  bind('done',()=>{showNames=$('labels').checked;close();
    if(shift!==track.shift||scale!==track.scale)commit(()=>Object.assign(track,{shift,scale}));
    else{storeLocally();render()}
  })
});
bind('tempo',()=>{
  let value=song.bpm,taps=[];
  modal('作品速度',pair('speed')+'<input id="speed" type="range" min="40" max="220" aria-label="每分钟拍数"><button id="tapSpeed" class="plain">跟着节奏点几下</button><p>所有声部和导出的速度都会改变。只想慢放时，请用进度条旁的倍速。</p>'+done);
  const set=v=>{value=v;$('speed').value=v};
  const setPair=pairFn('speed',1,value,40,220,v=>v+' BPM',set);
  set(value);
  $('speed').oninput=()=>{set(+$('speed').value);setPair(value)};
  bind('tapSpeed',()=>{
    let now=performance.now();if(taps.length&&now-taps.at(-1)>1850)taps=[];taps.push(now);if(taps.length>6)taps.shift();
    if(taps.length>1){set(clamp(Math.round(60000*(taps.length-1)/(now-taps[0])),40,220));setPair(value)}
    $('tapSpeed').textContent='已敲 '+taps.length+' 下';Music.hear({p:72},track)
  });
  bind('done',()=>{close();if(song.bpm!==value)commit(()=>song.bpm=value)})
});
bind('edit',()=>{
  if(selected<0)return;
  const n=copy(track.notes[selected]),rows=useRows();
  const idx=rows.indexOf(n.p);let gap=n.span-n.len;
  modal('第 '+(selected+1)+' 个音','<b>音高</b>'+pair('p')+'<b>发声时长</b>'+pair('dur')+'<b>之后停顿</b>'+pair('gap')+'<button id="duplicate" class="plain">在后面加一个相同的音</button>'+done);
  pairFn('p',1,idx,0,rows.length-1,v=>label(rows[v]),v=>{n.p=rows[v];Music.hear(n,track)});
  const beatValue=v=>(+v.toFixed(2))+' 拍';
  pairFn('dur',.25,n.len,.1,Math.max(6,n.len),beatValue,v=>{n.len=v});
  pairFn('gap',.25,gap,0,Math.max(4,gap),beatValue,v=>gap=v);
  function update(duplicate){
    n.span=n.len+gap;close();
    commit(()=>{
      track.notes[selected]=n;
      if(duplicate){selected++;track.notes.splice(selected,0,copy(n))}
      reveal(selected);
    });
  }
  bind('duplicate',()=>update(true));bind('done',()=>update(false));
});
bind('rename',()=>{
  modal('给旋律起个名字','<input aria-label="作品名称" id="titleInput" type="text" maxlength="32" autocomplete="off">'+done);
  const input=$('titleInput');input.value=song.title;input.focus();input.select();
  function confirm(){
    let name=input.value.trim();if(!name){input.focus();return}
    close();if(name!==song.title)commit(()=>{song.title=name})
  }
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)confirm()};bind('done',confirm);
});
function library(){
  modal('我的作品','<button id="addSong" class="primary">＋ 新建空白旋律</button><p>自动保存在当前浏览器。清理数据前，请先导出重要的旋律。</p><div id="list"></div>');
  bind('addSong',()=>{close();blank()});
  for(const s of [...shelf,example]){
    const row=document.createElement('div');row.className='folderRow';
    let open=document.createElement('button');open.className='open';open.textContent=(s.id===song.id?'●  ':'')+s.title+(s.id==='demo'?' · 示例':'');
    const info=document.createElement('small');info.textContent=noteCount(s)+' 个音  /  '+s.parts.length+' 声部'+'  /  '+s.bpm+' BPM';open.append(info);
    open.onclick=()=>{close();if(s.id!==song.id)changeTrack(s)};
    row.append(open);
    if(s.id!=='demo'){
      const b=document.createElement('button');b.className='tr';b.setAttribute('aria-label','删除 '+s.title);b.innerHTML='<i data-icon="bin"></i>';
      b.onclick=()=>{
        modal('删除这首旋律？','<p id="warning"></p><div class="pair"><button class="plain" id="cancelTrash">取消</button><button id="trash" class="primary">确认删除</button></div>');
        $('warning').textContent='《'+s.title+'》将从本机删除，删除后无法撤销。';
        bind('cancelTrash',library);bind('trash',()=>{shelf=shelf.filter(x=>x.id!==s.id);if(song.id===s.id)changeTrack(shelf[0]||example);storeLocally();library()})
      };
      row.append(b)
    }
    $('list').append(row)
  }
  refreshIcons(box);
}
bind('folder',library);
bind('export',()=>{
  if(!song.parts.some(p=>!p.muted&&p.volume&&p.notes.length)){notice('请先打开有音符的声部');return}
  const files=[];
  modal('导出旋律','<p id="summary"></p><div id="links"></div><p id="wavInfo" aria-live="polite">正在制作音频…</p><p>按作品原速导出，跳过静音声部。WAV 保留合奏音色，MIDI 可分轨编辑。</p>',()=>{setTimeout(()=>files.forEach(u=>URL.revokeObjectURL(u)),45000)});
  const current=copy(song),name=song.title.replace(/[\\/:*?"<>|]/g,'_');
  const links=$('links'),note=$('wavInfo');links.style.cssText='display:grid;gap:10px';
  $('summary').textContent=song.title+'  /  '+song.parts.length+' 声部  /  '+Music.duration(song).toFixed(1)+' 秒';
  function link(blob,ext,text){
    const anchor=document.createElement('a'),url=URL.createObjectURL(blob);files.push(url);
    anchor.href=url;anchor.download=name+'.'+ext;anchor.textContent=text;anchor.className=ext==='wav'?'primary':'plain';links.prepend(anchor);
    if(ext==='wav'&&navigator.canShare){
      const file=new File([blob],name+'.wav',{type:'audio/wav'});
      if(navigator.canShare({files:[file]})){
        const share=document.createElement('button');share.className='plain';share.textContent='分享音频';
        share.onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')note.textContent='请用上面的下载按钮保存音频。'}};
        links.append(share)
      }
    }
  }
  link(Music.midi(current),'mid','下载 MIDI 音符');
  Music.wav(current).then(blob=>{if(!links.isConnected||!md.open)return;link(blob,'wav','下载 WAV 音频');note.textContent=''}).catch(()=>{note.textContent='当前浏览器无法生成 WAV，请尝试导出 MIDI。'});
});
bind('help',()=>{
  modal('写一段旋律','<div class="helpText"><p><b>先找音高</b><br>哼出一个音，在「＋」列或右侧空白上下滑动试听，松手记下。已有音符的整列都能点按或上下拖动改音。横向滑动或滚动鼠标滚轮，查看更长的旋律。</p><p><b>再敲节奏</b><br>一音一下。按多久，音就响多久。松手后等一等再敲，下一个音就会晚一点。点「编辑」可以精调音长、停顿或复制这个音。</p><p><b>听一段，改一段</b><br>拖动进度条跳到任意位置，右边的倍速只影响试听。点 BPM 调整作品速度。</p><p><b>加一件乐器</b><br>点乐器旁的＋，可以从头写新声部，或复制旋律后改出和声。先拖动播放进度，还能让乐器从那里进入。点乐器名切换声部、换音色或静音。</p><p><b>键盘</b><br>上下键试听，回车在末尾加音，左右键选择已有音，删除键删除。空格控制播放，在敲节奏时用空格敲击。</p><p>音符数量没有预设上限，作品保存在当前浏览器，受设备和存储空间限制。全程无需麦克风。</p></div><button id="tryDemo" class="plain">打开示例</button><button class="primary" id="fresh">新建空白旋律</button>');
  bind('tryDemo',()=>{close();changeTrack(example)});bind('fresh',()=>{close();blank()});
});
document.addEventListener('keydown',e=>{
  if(md.open||drag||e.target.matches('input,select')||e.altKey||e.isComposing)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();if(!record)$(e.shiftKey?'redo':'undo').click();return
  }
  if(e.key==='Escape'){stop();cancelTap();render();return}
  if(e.key===' '){
    if(e.target.tagName==='BUTTON'&&e.target!==tap&&e.target.matches(':focus-visible')&&mode==='find')return;
    e.preventDefault();if(!e.repeat){if(mode==='beat')tapBegin('kbd');else play()}return
  }
  if(mode!=='find'||e.ctrlKey||e.metaKey||record)return;
  const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Delete','Backspace','Enter'];
  if(!keys.includes(e.key)||(e.key==='Enter'&&e.target.tagName==='BUTTON'))return;
  e.preventDefault();stop();render();
  if(e.key==='Delete'||e.key==='Backspace'){remove();return}
  if(e.key==='Enter'){
      commit(()=>{track.notes.push(baseNote(emptyPitch));selected=track.notes.length-1;reveal(selected)});
      Music.hear({p:emptyPitch},track)
    return
  }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    if(!track.notes.length)return;
    selected=clamp(selected+(e.key==='ArrowRight'?1:-1),0,track.notes.length-1);reveal(selected);
    emptyPitch=track.notes[selected].p;render();
  }else{
    const rows=useRows();let k=rows.findIndex(p=>p>=emptyPitch);
    emptyPitch=rows[clamp(k+(e.key==='ArrowUp'?1:-1),0,rows.length-1)];
    notice('试听 '+label(emptyPitch)+' · 回车记音')
  }
  Music.hear({p:emptyPitch},track);
});
document.addEventListener('keyup',e=>{if(e.key===' ')tapEnd('kbd')});
function suspend(){
  seekDrag=null;
  if(drag)endDrawing({pointerId:drag.pointer},true);
  if(record||running){stop(false);cancelTap();render()}else Music.hush();
}
window.addEventListener('pagehide',suspend);
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
new ResizeObserver(()=>{if(!drag){reveal(record?.i??(playing>=0?playing:selected));draw()}}).observe(graph);
document.fonts.ready.then(draw);
reveal(selected);render();
