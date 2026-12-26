'use strict';
const $=id=>document.getElementById(id), bind=(id,fn)=>$(id).addEventListener('click',fn);
const icons={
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
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','stop'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
}
function refreshIcons(el=document){for(const i of el.querySelectorAll('i[data-icon]'))i.innerHTML=icon(i.dataset.icon)}
refreshIcons();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),copy=o=>JSON.parse(JSON.stringify(o)),fmt=n=>('0'+n).slice(-2);
const toneNames={keys:'电钢琴',bass:'贝斯',air:'长笛'};
const scaleNames={simple:'五声音阶',natural:'自然音',all:'全部半音'};
const scales={simple:[60,62,64,67,69,72,74],natural:[60,62,64,65,67,69,71,72,74],all:Array.from({length:15},(_,i)=>i+60)};
const STORE='melodyink.v1';
const idOf=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const baseNote=p=>({p,span:1,len:.85});
const demo={id:'demo',title:'初晴',tone:'keys',shift:0,scale:'natural',bpm:96,notes:[62,67,64,72,69,65,67,60].map((p,i)=>{
  let span=[.75,.75,.5,1.5,.5,.5,.5,2][i];return {p,span,len:span*.85}
})};
let shelf=[],track,showNames=false,localOK=true;
try{
  const lib=JSON.parse(localStorage.getItem(STORE)||'{}');shelf=Array.isArray(lib.shelf)?lib.shelf:[];
  track=copy(shelf.find(x=>x.id===lib.active)||demo);
  showNames=!!lib.names;
}catch{track=copy(demo);localOK=false}
let selected=track.notes.length ? track.id==='demo'?3:track.notes.length-1 : -1;
let mode='find',loop=false,running=null,undo=[],redo=[],drag=null,record=null,playing=-1,progress=0,page=0,emptyPitch=67;
let toastTimer,grid={},tapped=false;
const isDemo=()=>track.id==='demo';
function notice(t){
  clearTimeout(toastTimer);$('message').textContent=t;$('message').classList.add('show');
  toastTimer=setTimeout(()=>$('message').classList.remove('show'),2350);
}
function storeLocally(){
  try{localStorage.setItem(STORE,JSON.stringify({shelf,active:track.id,names:showNames}));localOK=true}
  catch{if(localOK)notice('本机空间不足，请导出保存');localOK=false}
}
function save(){
  if(!isDemo()){
    track.modified=Date.now();
    shelf=[copy(track),...shelf.filter(x=>x.id!==track.id)];
  }
  storeLocally();
}
function remember(){
  if(undo.length>90)undo.shift();
  undo.push({track:copy(track),selected});redo=[];
}
function commit(change,redraw=true){
  remember();
  if(isDemo()){track.id=idOf();track.title='初晴 · 改编'}
  change();save();if(redraw)render();
}
function historyStep(from,to){
  if(!from.length)return;
  stop();cancelTap();to.push({track:copy(track),selected});
  const prev=from.pop();track=prev.track;selected=prev.selected;
  if(!track.notes.length)mode='find';save();toPage(selected);render();
}
function changeTrack(x){
  stop();cancelTap();mode='find';track=copy(x);undo=[];redo=[];selected=isDemo()?3:track.notes.length-1;emptyPitch=67;
  toPage(selected);save();render();
}
function blank(){
  if(!isDemo()&&!track.notes.length){mode='find';render();return}
  let n=1;
  while(shelf.some(s=>s.title==='旋律 '+String(n).padStart(2,'0')))n++;
  changeTrack({...track,id:idOf(),title:'旋律 '+String(n).padStart(2,'0'),notes:[]});
}
function pitchName(n){return ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1)}
function label(p,s=track){return pitchName(Music.freqNote({p},s))}
const useRows=()=>Array.from(new Set([...scales[track.scale],...track.notes.map(n=>n.p)])).sort((a,b)=>a-b);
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
function capacity(){return 12}
function toPage(i){page=Math.max(0,Math.floor(i/capacity()))}
function panel(){
  const notes=track.notes,has=notes.length>0,pitch=mode==='find',busy=!!record;
  $('name').textContent=track.title+(isDemo()?' · 示例':'');
  $('instrument').textContent=toneNames[track.tone];$('bpm').textContent=track.bpm;
  $('tempo').title='速度 '+track.bpm+' BPM';
  $('modeLabel').textContent=scaleNames[track.scale];
  $('find').setAttribute('aria-pressed',pitch);$('beat').setAttribute('aria-pressed',!pitch);
  $('settings').hidden=!pitch;$('rhythm').hidden=pitch;
  $('graph').style.cursor=pitch?'crosshair':'default';
  $('headline').innerHTML=pitch?'上下滑动找音，<em>松手记下。</em>':'跟着心里的旋律，<em>敲出节奏。</em>';
  $('guide').textContent=pitch?(has?'点空白处加音，拖圆点改音。':'越往上音越高，慢慢试就好。'):(busy?'继续，按多久就响多久。':tapped?'已记下节奏，可试听或重新敲一遍。':'每次按下弹一个音，按多久就响多久。');
  $('loop').setAttribute('aria-pressed',loop);
  $('play').innerHTML='<i data-icon="'+(running?'stop':'play')+'">'+icon(running?'stop':'play')+'</i><span>'+(running?'停止':'播放')+'</span>';
  for(const id of ['play','export','clear','loop'])$(id).disabled=busy||!has;
  for(const id of ['undo','redo'])$(id).disabled=busy||!(id==='undo'?undo:redo).length;
  for(const id of ['edit','remove'])$(id).disabled=busy||selected<0||!has;
  $('resetBeats').hidden=pitch||busy;
  $('abort').hidden=!busy;
  $('tap').disabled=!has;
  $('tapText').textContent=busy?(record.down?'松开结束这个音':'继续敲'):tapped?'再敲一遍':'敲这里';
  $('step').textContent=fmt((record?.i||0)+1)+' / '+fmt(notes.length);
  $('count').textContent=fmt(notes.length)+' 个音';
  $('save').textContent=!localOK?'仅本次可用':isDemo()?'示例可编辑':'已存至本机';
  const duration=Music.duration(track);
  $('elapsed').textContent=fmt(Math.floor(Math.round(duration)/60))+':'+fmt(Math.round(duration)%60);
  $('elapsed').title='总时长 '+duration.toFixed(2)+' 秒';
  $('graph').setAttribute('aria-label',pitch?'音高画布。上下键找音，回车记音；左右键选音，删除键删除。':'旋律预览。按下方按钮依次弹奏。');
}
function render(){panel();draw()}
function draw(){
  const field=$('graph'),w=field.clientWidth,h=field.clientHeight;
  if(!w||!h)return;
  const pitch=mode==='find', small=w<580;
  const edited=track.notes.map(n=>({...n}));
  if(drag&&!drag.cancelled){
    if(drag.add)edited.push(baseNote(drag.p)); else edited[drag.idx].p=drag.p;
  }
  const n=edited.length, cap=capacity(),maxPage=Math.max(0,Math.ceil(n/cap)-1);
  page=clamp(page,0,maxPage);
  const start=page*cap,visible=edited.slice(start,start+cap);
  const active=drag&&!drag.cancelled?drag.idx:(playing>=0?playing:(record?record.i:selected));
  const nav=$('navline');nav.classList.toggle('hidden',maxPage===0);
  $('page').textContent=fmt(start+1)+' – '+fmt(start+visible.length)+' / '+fmt(n);
  $('prev').disabled=!page||!!record;$('next').disabled=page>=maxPage||!!record;
  $('blank').hidden=n!==0;
  const rows=drag?drag.rows:useRows();
  const top=pitch?Math.min(26,h*.09):12, bottom=h-(pitch?40:26);
  const dy=(bottom-top)/(rows.length-1);
  const left=pitch?(showNames?44:small?27:40):8;
  const right=w-(small?4:11),total=Math.max(8,visible.length), dx=(right-left)/total;
  const yFor=p=>bottom-rows.indexOf(p)*dy;
  const parts=[];
  const add=s=>parts.push(s);
  const line=(x1,y1,x2,y2,ink,width=1,dash='')=>add('<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="'+ink+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>');
  const txt=(x,y,val,c,fs,weight=400)=>add('<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+fs+'" font-weight="'+weight+'" font-family="Mono,sans-serif">'+val+'</text>');
  const rc=(x,y,width,height,c,r=0)=>add('<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+c+'" rx="'+r+'"/>');
  const circ=(x,y,r,fill,stroke='none',width=1)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>');
  const ink='#282420',red='#b53f23',grey='#786f62',gridColor='#d6cebe';
  const points=[];
  let timeSum=visible.reduce((sum,n)=>sum+n.span,0);
  // In rhythm view, time is horizontal. In pitch view each note has equal editing room.
  let passed=0;
  visible.forEach((v,k)=>{
    const x0=pitch?left+dx*k:left+(right-left)*passed/timeSum;
    const size=pitch?dx:(right-left)*v.span/timeSum;
    points.push({x:pitch?x0+size/2:x0+Math.min(6,size*.22),x0,y:yFor(v.p),i:k+start,p:v.p,size,frac:v.len/v.span});
    passed+=v.span;
  });
  if(pitch && drag&&!drag.cancelled)rc(0,yFor(drag.p)-dy*.5,w,dy,'#b5422411');
  if(pitch){
    for(let k=0;k<total;k++){
      const x=left+k*dx;
      if(k+start===active)rc(x,0,dx,h,'#ae3c2210');
      if(k>0)line(x,0,x,h-25,'#dcd4c8',.9,'3 4');
      txt(x+dx/2,h-10,fmt(k+start+1),k+start===active?red:(k<visible.length?grey:'#a89f90'),small?12:13);
    }
  }
  rows.forEach((p,i)=>{
    let y=yFor(p),highlight=points.some(q=>q.i===active&&q.p===p);
    line(pitch?left:0,y,pitch?right:w,y,pitch?(i===0||i===rows.length-1?'#c4bbab':gridColor):'#e6dfd3',pitch?.95:.8);
    if(!pitch)return;
    if(showNames)txt(left*.5,y+4,label(p),highlight?red:grey,12);
    else if(i===0||i===rows.length-1)txt(left*.5,y+4,i?'高':'低',grey,small?12:14);
    else line(left*.51,y,left*.68,y,highlight?red:'#9d9384');
  });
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
  grid={w,h,top,bottom,dy,rows,left,points};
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
  Music.hush();$('tap').classList.remove('down');record=null;toPage(selected);
}
function stop(){
  running?.();running=null;playing=-1;progress=0;Music.hush();
}
function play(){
  if(record||drag||!track.notes.length)return;
  if(running){stop();toPage(selected);wave();render();return}
  const captured=copy(track);
  running=Music.run(captured,()=>loop,(idx,frac,changed)=>{
    playing=idx;progress=frac;
    if(changed){toPage(idx);draw();wave(idx*.8)}
    else moveHead();
  },()=>{running=null;playing=-1;toPage(selected);wave();render()});
  panel();
}
function hit(e){
  const r=$('graph').getBoundingClientRect();
  const x=e.clientX-r.left-1,y=e.clientY-r.top-1;
  let nearest=null,dist=e.pointerType==='touch'?19:15;
  for(const q of grid.points){
    const d=Math.hypot(q.x-x,q.y-y);
    if(d<dist){nearest=q;dist=d}
  }
  return {x,y,nearest};
}
function snap(y,rows){return rows[clamp(Math.round((grid.bottom-y)/grid.dy),0,rows.length-1)]}
function setFeedback(cancel){
  $('feedback').hidden=!cancel&&!showNames;
  $('feedback').textContent=cancel?'松开取消':label(drag.p);
}
function startDrawing(e){
  if(drag||record||e.button!==0||!e.isPrimary)return;
  e.preventDefault();
  const h=hit(e);
  stop();
  if(mode!=='find'){
    const q=grid.points.find(k=>h.x>=k.x0&&h.x<k.x0+k.size);
    if(q){selected=q.i;Music.hear(track.notes[q.i],track)}
    render();return;
  }
  const add=!h.nearest;
  if(add&&track.notes.length>=96){notice('这页手记最多 96 个音，请新建下一段');panel();return}
  const rows=grid.rows.slice(),p=add?snap(h.y,rows):h.nearest.p;
  drag={pointer:e.pointerId,idx:add?track.notes.length:h.nearest.i,p,rows,add,page,offset:add?0:h.nearest.y-h.y,cancelled:false};
  $('graph').setPointerCapture(e.pointerId);
  Music.hear({p},track,true);toPage(drag.idx);panel();draw();setFeedback(false);wave((p-60)*.53);
}
function moveDrawing(e){
  if(!drag||drag.pointer!==e.pointerId)return;
  const {x,y}=hit(e), outside=x < -10||x>grid.w+10||y< -25||y>grid.h+25;
  if(outside&&!drag.cancelled){drag.cancelled=true;page=drag.page;Music.hush();draw();setFeedback(true);return}
  if(outside)return;
  const value=y+drag.offset,p=snap(value,drag.rows);
  if(!drag.cancelled&&(p===drag.p||Math.abs(value-(grid.bottom-drag.rows.indexOf(drag.p)*grid.dy))<grid.dy*.59))return;
  drag.cancelled=false;drag.p=p;toPage(drag.idx);Music.hear({p},track,true);draw();setFeedback(false);wave((p-60)*.53);
}
function endDrawing(e,cancel=false){
  if(!drag||drag.pointer!==e.pointerId)return;
  if(!cancel)moveDrawing(e);
  const d=drag;drag=null;Music.hush((!cancel && !d.cancelled) ? .135 : 0);$('feedback').hidden=true;
  if(cancel||d.cancelled){page=d.page;render();return}
  const changed=d.add||d.p!==track.notes[d.idx].p;
  if(changed){
    commit(()=>{
      if(d.add)track.notes.push(baseNote(d.p));else track.notes[d.idx].p=d.p;
      selected=d.idx;
    },false);
  }else selected=d.idx;
  emptyPitch=d.p;toPage(selected);render();
}
function tapBegin(id){
  if(mode!=='beat'||!track.notes.length||drag||record?.down)return;
  stop();Music.wake();
  const now=performance.now();
  if(!record)record={i:0,down:false,notes:copy(track.notes)};
  const i=record.i;
  if(i>0){
    const prev=record.notes[i-1];
    const beats=(now-record.onset)*track.bpm/60000;
    prev.span=clamp(beats,.1,Math.min(12,8*track.bpm/60));
    prev.len=Math.min(prev.span,prev.len);
  }
  record.down=true;record.pointer=id;record.onset=now;
  Music.hear(track.notes[i],track,true);toPage(i);
  $('tap').classList.add('down');wave(i*.66);render();
}
function tapEnd(id){
  if(!record?.down||record.pointer!==id)return;
  const i=record.i,n=record.notes[i],f=track.bpm/60;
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
  record.i++;toPage(record.i);render();
}
function modeTo(m){
  if(drag)return;
  if(m==='beat'&&!track.notes.length){notice('先在纸上记下第一个音');return}
  if(mode===m)return;
  stop();cancelTap();tapped=false;mode=m;toPage(m==='beat'?0:selected);render();
}
function remove(){
  if(selected<0||record||drag)return;
  stop();commit(()=>{track.notes.splice(selected,1);selected=Math.min(selected,track.notes.length-1);
    if(selected<0)mode='find';toPage(selected);tapped=false});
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
bind('prev',()=>{stop();page--;render()});bind('next',()=>{stop();page++;render()});
bind('remove',remove);bind('undo',()=>historyStep(undo,redo));bind('redo',()=>historyStep(redo,undo));
bind('clear',()=>{stop();page=0;mode='find';commit(()=>{track.notes=[];selected=-1});notice('已清空，可以撤销')});
bind('create',()=>{if(!drag)blank()});
const md=$('modal'),box=$('box');
let onClose=null;
function modal(title,content,after){
  stop();cancelTap();render();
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
bind('tone',()=>{
  let next=track.tone;
  modal('选择音色',options(toneNames,next,'picks')+'<p>点选音色试听，贝斯会低一个八度。</p>'+done);
  choose('picks',k=>{next=k;Music.hear(track.notes[selected]||baseNote(67),{...track,tone:k})});
  bind('done',()=>{close();if(next!==track.tone)commit(()=>track.tone=next)});
});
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
  modal('找音设置',options(scaleNames,scale,'scales')+'<p id="scaleInfo"></p><label class="check"><input id="labels" type="checkbox">在左侧显示音名</label><b>整段升降调</b>'+pair('pitch')+'<p>每次调整半音，保持旋律的起伏不变。</p>'+done);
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
  let value=track.bpm,taps=[];
  modal('播放速度',pair('speed')+'<input id="speed" type="range" min="40" max="220" aria-label="每分钟拍数"><button id="tapSpeed" class="plain">跟着节奏点几下</button><p>调整后，整段旋律会一起变快或变慢。</p>'+done);
  const set=v=>{value=v;$('speed').value=v};
  const setPair=pairFn('speed',1,value,40,220,v=>v+' BPM',set);
  set(value);
  $('speed').oninput=()=>{set(+$('speed').value);setPair(value)};
  bind('tapSpeed',()=>{
    let now=performance.now();if(taps.length&&now-taps.at(-1)>1850)taps=[];taps.push(now);if(taps.length>6)taps.shift();
    if(taps.length>1){set(clamp(Math.round(60000*(taps.length-1)/(now-taps[0])),40,220));setPair(value)}
    $('tapSpeed').textContent='已敲 '+taps.length+' 下';Music.hear({p:72},track)
  });
  bind('done',()=>{close();if(track.bpm!==value)commit(()=>track.bpm=value)})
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
      toPage(selected);
    });
  }
  $('duplicate').disabled=track.notes.length>=96;
  bind('duplicate',()=>update(true));bind('done',()=>update(false));
});
bind('rename',()=>{
  modal('给旋律起个名字','<input aria-label="作品名称" id="titleInput" type="text" maxlength="32" autocomplete="off">'+done);
  const input=$('titleInput');input.value=track.title;input.focus();input.select();
  function confirm(){
    let name=input.value.trim();if(!name){input.focus();return}
    close();if(name!==track.title)commit(()=>{track.title=name})
  }
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)confirm()};bind('done',confirm);
});
function library(){
  modal('我的作品','<button id="addSong" class="primary">＋ 新建空白旋律</button><p>自动保存在当前浏览器。清理数据前，请先导出重要的旋律。</p><div id="list"></div>');
  bind('addSong',()=>{close();blank()});
  for(const s of [...shelf,demo]){
    const row=document.createElement('div');row.className='folderRow';
    let open=document.createElement('button');open.className='open';open.textContent=(s.id===track.id?'●  ':'')+s.title+(s.id==='demo'?' · 示例':'');
    const info=document.createElement('small');info.textContent=s.notes.length+' 个音  /  '+toneNames[s.tone]+'  /  '+s.bpm+' BPM';open.append(info);
    open.onclick=()=>{close();if(s.id!==track.id)changeTrack(s)};
    row.append(open);
    if(s.id!=='demo'){
      const b=document.createElement('button');b.className='tr';b.setAttribute('aria-label','删除 '+s.title);b.innerHTML='<i data-icon="bin"></i>';
      b.onclick=()=>{
        modal('删除这首旋律？','<p id="warning"></p><div class="pair"><button class="plain" id="cancelTrash">取消</button><button id="trash" class="primary">确认删除</button></div>');
        $('warning').textContent='《'+s.title+'》将从本机删除，删除后无法撤销。';
        bind('cancelTrash',library);bind('trash',()=>{shelf=shelf.filter(x=>x.id!==s.id);if(track.id===s.id)changeTrack(shelf[0]||demo);storeLocally();library()})
      };
      row.append(b)
    }
    $('list').append(row)
  }
  refreshIcons(box);
}
bind('folder',library);
bind('export',()=>{
  const files=[];
  modal('导出旋律','<p id="summary"></p><div id="links"></div><p id="wavInfo" aria-live="polite">正在制作音频…</p><p>WAV 保留听到的音色。MIDI 可以放进编曲软件，继续调整每个音。</p>',()=>{setTimeout(()=>files.forEach(u=>URL.revokeObjectURL(u)),45000)});
  const current=copy(track),name=track.title.replace(/[\\/:*?"<>|]/g,'_');
  const links=$('links'),note=$('wavInfo');links.style.cssText='display:grid;gap:10px';
  $('summary').textContent=track.title+'  /  '+toneNames[track.tone]+'  /  '+Music.duration(track).toFixed(1)+' 秒';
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
  modal('如何写一段旋律','<div class="helpText"><p><b>先找音高</b><br>哼第一个音，按住画布的空白处上下滑。听到对的音就松手，它会排到末尾。滑出左右边界再松手可取消。</p><p><b>听一听，再改一改</b><br>点圆点重听，拖动它来改音。点双音符图标可以重复这个音、调整长度或留出停顿。想找更细的音，点音阶按钮选「全部半音」。</p><p><b>然后敲节奏</b><br>去「敲节奏」按着你哼的感觉敲，一音一下。长按就是长音，松开到下一次按下之间是停顿。敲完自动记下，随时可以撤销。</p><p><b>用键盘也行</b><br>在找音画布用上下键试听，回车记音，左右键选音。空格播放或停止。敲节奏时用空格敲击。</p><p>每首最多 96 个音。声音在本机合成，全程无需麦克风。</p></div><button id="tryDemo" class="plain">打开示例</button><button class="primary" id="fresh">新建空白旋律</button>');
  bind('tryDemo',()=>{close();changeTrack(demo)});bind('fresh',()=>{close();blank()});
});
document.addEventListener('keydown',e=>{
  if(md.open||drag||e.altKey||e.isComposing)return;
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
  e.preventDefault();stop();
  if(e.key==='Delete'||e.key==='Backspace'){remove();return}
  if(e.key==='Enter'){
    if(track.notes.length<96){
      commit(()=>{track.notes.push(baseNote(emptyPitch));selected=track.notes.length-1;toPage(selected)});
      Music.hear({p:emptyPitch},track)
    }else notice('每首最多 96 个音');
    return
  }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    if(!track.notes.length)return;
    selected=clamp(selected+(e.key==='ArrowRight'?1:-1),0,track.notes.length-1);toPage(selected);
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
  if(drag)endDrawing({pointerId:drag.pointer},true);
  if(record||running){stop();cancelTap();render()}else Music.hush();
}
window.addEventListener('pagehide',suspend);
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
new ResizeObserver(()=>{if(!drag){toPage(record?.i??(playing>=0?playing:selected));draw()}}).observe(graph);
document.fonts.ready.then(draw);
toPage(selected);render();
