'use strict';
const $=id=>document.getElementById(id), bind=(id,fn)=>$(id).addEventListener('click',fn);
const icons={
  book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  history:'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l4 2',
  align:'M4 4v16M12 4v16M20 4v16M4 8h5v2H4zM12 15h5v2h-5z',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM8.5 12a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0',
  idea:'M9 17h6M10 21h4M9 14c0-2-4-3-4-7C5 0 19 0 19 7c0 4-4 5-4 7M12 7v5M10 9h4',
  copy:'M8 8h12v13H8zM4 16H3V3h12v1',
  paste:'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 12h8m-8 4h6',
  layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  more:'M5 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0 M11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0 M17 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  speaker:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  quiet:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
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
const toneNames=localized({
  piano:'钢琴',keys:'电钢琴',organ:'风琴',marimba:'马林巴',
  bass:'指弹贝斯',pluck:'尼龙吉他',steel:'钢弦吉他',electric:'清音电吉他',
  violin:'小提琴',cello:'大提琴',strings:'弦乐组',air:'长笛',sax:'萨克斯',trumpet:'小号',drums:'架子鼓'
},{
  piano:'Piano',keys:'Electric piano',organ:'Organ',marimba:'Marimba',
  bass:'Fingerstyle bass',pluck:'Nylon guitar',steel:'Steel-string guitar',electric:'Clean electric guitar',
  violin:'Violin',cello:'Cello',strings:'Strings',air:'Flute',sax:'Saxophone',trumpet:'Trumpet',drums:'Drum kit'
});
const palette=['#b44227','#236287','#317351','#805598','#a4680a','#157576','#ae3566','#5d6ab0','#626927','#92351e','#2d4871','#687d27','#8c5172','#38453e'];
const paint=i=>palette[i%palette.length];
const scaleNames=localized(
  {simple:'五声音阶',natural:'自然音',all:'全部半音'},
  {simple:'Pentatonic',natural:'Natural',all:'Chromatic'}
);
const scales={simple:[60,62,64,67,69,72,74],natural:[60,62,64,65,67,69,71,72,74],all:Array.from({length:15},(_,i)=>i+60)};
const STORE='melodyink.v1';
const idOf=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const baseNote=p=>({p,span:1,len:.85});
const demoTitle=()=>tr('初晴','First Light');
const demoRemixTitle=()=>tr('初晴 · 改编','First Light · Remix');
const demo={id:'demo',title:demoTitle(),tone:'keys',shift:0,scale:'natural',bpm:96,notes:[62,67,64,72,69,65,67,60].map((p,i)=>{
  let span=[.75,.75,.5,1.5,.5,.5,.5,2][i];return {p,span,len:span*.85}
})};
// Flattened v1 sketches are read as one-part scores. Keep the v1 key as a backup.
const KEY='melodyink.v2';
const newPart=(tone='keys')=>({tone,shift:0,scale:'natural',muted:false,offset:0,volume:.85,notes:tone==='drums'?DrumKit.bar():[]});
function convert(s){
  if(s.parts?.length)return s;
  const {notes,tone,scale,shift,...root}=s;
  return {...root,active:0,parts:[{...newPart(tone),scale,shift,notes}]};
}
const example=convert(demo);
// The second part uses the opening notes of groups in the original demo.
example.parts.push({...newPart('bass'),volume:.66,notes:[0,2,4,6,7].map((i,k,ids)=>{
  const span=demo.notes.slice(i,ids[k+1]??demo.notes.length).reduce((t,n)=>t+n.span,0);
  return {p:demo.notes[i].p,span,len:span*.73};
})});
let inTutorial=false;
let shelf=[],song,track,showNames=true,localOK=true;
function freshTitle(){
  let n=1;
  const prefix=tr('旋律 ','Melody ');
  while(shelf.some(s=>s.title===prefix+fmt(n)))n++;
  return prefix+fmt(n);
}
function freshMelody(){
  return {id:idOf(),title:freshTitle(),bpm:96,parts:[newPart()],active:0};
}
try{
  const lib=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(STORE)||'{}');
  if(Array.isArray(lib.shelf))shelf=lib.shelf.map(convert);
  song=copy(shelf.find(x=>x.id===lib.active)||freshMelody());
  showNames=lib.names??true;
}catch{song=freshMelody();localOK=false}
// An invitation starts on a blank drum part, leaving saved songs intact.
// Once edited, reopening this tab should restore the new project.
const entryParams=new URLSearchParams(location.search);
let padEntry=entryParams.get('play')==='drums'&&entryParams.get('guide')!=='1';
let blankEntry=entryParams.get('start')==='blank';
if(blankEntry)song=freshMelody();
if(padEntry)song={id:idOf(),title:tr('鼓点练习','Drum sketch'),bpm:96,parts:[newPart('drums')],active:0};
const isDemo=()=>song.id==='demo';
track=song.parts[song.active];
let selected=isDemo()?3:track.tone==='drums'?0:track.notes.length-1,mode=padEntry?'beat':'find',emptyPitch=67;
let loop=false,running=null,undo=[],redo=[],drag=null,record=null,playing=-1,progress=0;
let toastTimer,grid={},tapped=false,hover=-1,scrollPos=0,follow=selected,position=0,rate=1;
let range=null,stash=[],cue=0,stopSnippet=null,randomSession=null,revision=0,overviewRev='';
let times=[],rowsCache,totalTime=0,seekDrag=null,allStarts=[],ensembleMin=48,ensembleMax=74;
let stacked=song.parts.length>1, mixSignature='',mixGesture=null,seenTrack=null;
const isDrum=(p=track)=>p.tone==='drums';
const partCount=p=>isDrum(p)?DrumKit.hitCount(p.notes):p.notes.length;
const together=()=>!isDrum()&&stacked&&song.parts.length>1;
const isStack=()=>together()&&mode==='find';
const suffix=(i)=>fmt(i+1)+' '+toneNames[song.parts[i].tone];
const noteCount=s=>s.parts.reduce((sum,t)=>sum+partCount(t),0);
function notice(t){
  if(inTutorial)return;
  clearTimeout(toastTimer);$('message').textContent=t;$('message').classList.add('show');
  toastTimer=setTimeout(()=>$('message').classList.remove('show'),2350);
}
function storeLocally(){
  if(inTutorial)return;
  try{localStorage.setItem(KEY,JSON.stringify({shelf,active:song.id,names:showNames}));localOK=true}
  catch{if(localOK)notice(tr('本机空间不足，请导出保存','Storage full. Export a copy to keep your work.'));localOK=false}
}
function save(){
  if(inTutorial)return;
  if(padEntry||blankEntry){
    padEntry=blankEntry=false;
    try{
      const url=new URL(location.href);
      url.searchParams.delete('play');url.searchParams.delete('start');
      history.replaceState(history.state,'',url.href);
    }catch{}
  }
  if(!isDemo()){
    song.modified=Date.now();
    shelf=[copy(song),...shelf.filter(x=>x.id!==song.id)];
  }
  storeLocally();
}
function indexNotes(){
  revision++;
  // A direct lesson can replace the score during parsing. Defer that first
  // request until the lesson is selected, so a drum link loads only the kit.
  if(window.InkSamples&&document.readyState!=='loading')window.InkSamples.sync(song.parts);
  track=song.parts[song.active];
  ensembleMin=127;ensembleMax=0;
  allStarts=song.parts.map(p=>{
    const a=[p.offset];
    if(isDrum(p)){
      for(const n of p.notes)a.push(a.at(-1)+n.span);
      return a;
    }
    const shift=Music.freqNote({p:0},p);
    ensembleMin=Math.min(ensembleMin,60+shift);ensembleMax=Math.max(ensembleMax,74+shift);
    for(const n of p.notes){
      a.push(a.at(-1)+n.span);
      ensembleMin=Math.min(ensembleMin,n.p+shift);ensembleMax=Math.max(ensembleMax,n.p+shift);
    }
    return a;
  });
  times=allStarts[song.active];
  rowsCache=Array.from(new Set([...scales[track.scale],...track.notes.map(n=>n.p)])).sort((a,b)=>a-b);
  totalTime=Music.duration(song);
  position=clamp(position,0,totalTime);cue=clamp(cue,0,totalTime);
  if(!track.notes.length&&mode!=='read')mode='find';
}
indexNotes();
function snapshot(){return {song:copy(song),selected,stacked}}
// Edits to the demo get a stable project id, even after undoing the first edit.
function ownProject(){
  if(isDemo()){song.id=idOf();song.title=demoRemixTitle()}
}
// Automatic version labels are stable IDs. Versions.list localizes them on read.
let historyWarning=false;
function checkpoint(before,what){
  if(inTutorial)return;
  if(!noteCount(before)&&!what)return;
  const result=Versions.save(before,what||'编辑前');
  if(!result.ok&&!historyWarning){
    historyWarning=true;notice(tr('版本未保存，请检查本机空间或清理旧版本','Version not saved. Check storage or delete old versions.'));
  }
  if(result.ok)historyWarning=false;
}
function changeLabel(before){
  if(song.bpm!==before.bpm)return '调整速度前';
  if(song.parts.length!==before.parts.length)return '改动声部前';
  const delta=noteCount(song)-noteCount(before);
  if(delta>0)return '添加音符前';
  if(delta<0)return '删除音符前';
  return '编辑前';
}
function commit(change,redraw=true,keepPosition=true,what=''){
  endSnippet();range=null;
  if(undo.length>=64)undo.shift();
  ownProject();
  const before=snapshot();
  undo.push(before);redo=[];
  change();indexNotes();
  if(what!==false&&noteCount(before.song))checkpoint(before.song,what||changeLabel(before.song));
  if(!keepPosition)position=0;
  playing=-1;save();if(redraw)render();
}
function historyStep(from,to){
  if(!from.length||drag)return;
  stop();range=null;cancelTap();
  if(from===undo&&!redo.length)checkpoint(song,'撤销前');
  to.push(snapshot());
  const prev=from.pop();song=prev.song;stacked=prev.stacked;selected=prev.selected;tapped=false;
  indexNotes();emptyPitch=isDrum()?67:(track.notes[selected]?.p??67);save();reveal(selected);render();
}
function changeTrack(x){
  stop(true);range=null;cancelTap();mode='find';song=copy(x);stacked=song.parts.length>1;undo=[];redo=[];tapped=false;indexNotes();
  selected=isDemo()?3:track.tone==='drums'?0:track.notes.length-1;emptyPitch=67;scrollPos=0;
  reveal(selected);save();render();
}
function blank(){
  const draft=freshMelody();
  draft.bpm=song.bpm;
  draft.parts[0]={...newPart(track.tone),scale:track.scale};
  changeTrack(draft);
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
// Display preferences are local to the device and never change the composition.
const viewChoices=[
  ['mast','波形图',true,'Waveform'],['guide','操作提示',true,'Tips'],['mixer','乐器与音量',true,'Instruments and volume'],['clips','选段与剪贴板',true,'Selection and clipboard'],
  ['pulse','节拍小圆点',true,'Beat dots'],['overview','全曲总览',true,'Song overview'],['names','音高画布音名',true,'Note names'],
  ['chords','和弦建议',true,'Chord suggestions'],['degrees','和弦级数',true,'Roman numerals'],['numbers','弦号',true,'String numbers'],['rhythm','弦谱节奏',true,'Rhythm in tab'],
  ['cursor','播放指针',true,'Playhead']
];
const viewKey='melodyink.display.1';
const view={};
try{Object.assign(view,JSON.parse(localStorage.getItem(viewKey)||'{}'))}catch{}
for(const [id,,initial] of viewChoices)if(typeof view[id]!=='boolean')view[id]=initial;
view.names=showNames;
let phraseOpen=false;
const field=$('visibility');
$('visChoices').innerHTML=viewChoices.map(([id])=>(id==='chords'?'<b id="scoreOptions"></b>':'')+
  '<label><span id="viewName-'+id+'"></span><input type="checkbox" role="switch" id="view-'+id+'"></label>').join('');
function updateView(persist=false){
  view.names=showNames;
  for(const [id] of viewChoices)$('view-'+id).checked=view[id];
  const reading=mode==='read';
  document.querySelector('.mast').hidden=!view.mast;
  $('guide').hidden=!view.guide;
  $('mixer').hidden=!view.mixer;
  const any=totalTime>0;
  $('work').classList.toggle('empty',!any);
  $('work').classList.toggle('drumming',isDrum());
  $('overview').hidden=!view.overview||!any||inTutorial;
  $('phrases').hidden=!view.clips||reading||(!any&&!stash.length);
  $('phrases').disabled=!!record;
  $('phrases').setAttribute('aria-expanded',String(phraseOpen));
  const hidePhrase=$('phrases').hidden||!phraseOpen;
  $('beatPulse').hidden=!view.pulse;
  $('clips').hidden=hidePhrase;
  $('desk').classList.toggle('withoutMixer',!view.mixer);
  $('desk').classList.toggle('withoutClips',hidePhrase);
  $('work').classList.toggle('reading',reading);
  $('work').classList.toggle('noPointer',!view.cursor);
  $('work').classList.toggle('noGuide',!view.guide);
  if(persist){
    try{localStorage.setItem(viewKey,JSON.stringify(view))}catch{}
    storeLocally();sheetCache='';render();
  }
}
function popView(show){
  field.hidden=!show;
  $('display').setAttribute('aria-expanded',show);
}
bind('display',()=>popView(field.hidden));
bind('phrases',()=>{
  phraseOpen=!phraseOpen;
  if(!phraseOpen)range=null;
  render();
  if(phraseOpen)$('clips').scrollIntoView({block:'nearest'});
});
function showFiles(open){
  $('files').classList.toggle('open',open);
  $('moreFiles').setAttribute('aria-expanded',String(open));
  if(!open)popView(false);
}
bind('moreFiles',()=>showFiles(!$('files').classList.contains('open')));
for(const type of ['pointerdown','focusin'])document.addEventListener(type,event=>{
  if(!event.target.closest('#files,#moreFiles'))showFiles(false);
});
$('files').addEventListener('click',e=>{if(!e.target.closest('.views'))showFiles(false)});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!$('files').classList.contains('open'))return;
  showFiles(false);$('moreFiles').focus();
});
bind('restoreView',()=>{
  for(const [id,,init] of viewChoices)view[id]=init;
  showNames=view.names;updateView(true);
});
for(const [id] of viewChoices)$('view-'+id).onchange=e=>{
  view[id]=e.target.checked;showNames=view.names;updateView(true);
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.views'))popView(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('.views'))popView(false)});

let metronome=false,freeStop=null,lastBeat=-1;
function lightBeat(n=-1){
  if(n===lastBeat)return;
  lastBeat=n;
  if(n>=0)paintPulse(n);
  $('beatNo').textContent=n<0||!metronome?'':n+1;
  $('clicker').classList.toggle('strong',metronome&&n===0);
}
// Idle visual pulse needs no audio permission. Never run two competing clocks.
let pulseBpm=0,pulseOrigin=0,pulseIndex=-1,pulseTimer=0;
function paintPulse(index){
  if(index===pulseIndex)return;
  pulseIndex=index;
  Array.from($('beatDots').children).forEach((node,i)=>node.classList.toggle('lit',i===index));
}
function syncPulse(beat){
  if(pulseBpm!==song.bpm||Number.isFinite(beat)){
    pulseBpm=song.bpm;
    pulseOrigin=performance.now()-(beat||0)*60000/pulseBpm;
    pulseLabel();
  }
  clearTimeout(pulseTimer);
  if(document.hidden||!view.pulse||$('modal').open)return;
  if(!running&&!freeStop&&!DrumRecorder.active()){
    const ms=60000/pulseBpm, elapsed=performance.now()-pulseOrigin;
    paintPulse(Math.floor(elapsed/ms)%4);
    pulseTimer=setTimeout(syncPulse,Math.max(8,ms-elapsed%ms+1));
  }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncPulse()});
function quietPractice(){freeStop?.();freeStop=null;lightBeat();syncPulse()}
function practice(){
  if(metronome&&!freeStop&&!running)freeStop=Music.practice(song.bpm,lightBeat);
}
function pulseLabel(){
  $('beatPulse').setAttribute('aria-label',song.bpm+tr(' BPM，每小节四拍',' BPM, four beats per bar'));
}
function clickLabel(){
  $('clicker').title=metronome?tr('关闭节拍器','Turn off metronome'):tr('开启节拍器','Turn on metronome');
}
bind('clicker',()=>{
  metronome=!metronome;
  $('clicker').setAttribute('aria-pressed',metronome);
  clickLabel();
  if(!metronome){quietPractice();return}
  if(!running){endSnippet();practice()}
  notice(running?tr('节拍器随播放，第一拍加重','Metronome on. Listen for the accent on beat one.'):tr('节拍器已开启，播放时自动同步','Metronome on. It will sync when you play.'));
});

// Sheet changes and page changes share the same transport as the editor.
let sheetModel=null,sheetCache='',pageCache='',sheetKind='piano',currentBar=-1,perPage=1;
const keyInput=$('keyChoice'),octInput=$('octChoice');
function refreshCoreLocale(){
  // The example has no saved data. Never rewrite project titles on a locale change.
  example.title=demoTitle();
  if(isDemo())song.title=example.title;
  for(const [id,zh,,en] of viewChoices)$('viewName-'+id).textContent=tr(zh,en);
  $('scoreOptions').textContent=tr('看谱','Score');
  const key=keyInput.value;
  keyInput.innerHTML=Sheet.keys.map((label,i)=>'<option value="'+i+'">'+label+'</option>').join('');
  keyInput.value=key||'0';
  pulseLabel();clickLabel();
  sheetCache=pageCache=mixSignature=overviewRev='';
  seenTrack=null;
}
refreshCoreLocale();
function suggestType(){
  sheetKind=track.tone==='bass'?(view.bassType==='five'?'five':'bass'):
    ['steel','electric','pluck'].includes(track.tone)?'guitar':'piano';
  octInput.value='auto';
}
function showSheet(){
  if(mode!=='read')return;
  const key=[revision,song.active,sheetKind,octInput.value,keyInput.value,song.parts.map(p=>Number(p.muted||p.volume===0)).join('')].join('/');
  const tab=sheetKind!=='piano';
  $('sheet').hidden=false;
  if(isDrum()){
    $('headline').innerHTML=tr('架子鼓 <em>· 鼓谱</em>','Drum kit <em>· Drum score</em>');
    $('guide').textContent=tr('点任意一格从这里听。带圈的鼓点是重音。','Tap a step to start there. A ring marks an accent.');
    if(key!==sheetCache){
      sheetModel=DrumEditor.scoreModel();
      sheetCache=key;pageCache='';
      $('sheetInfo').textContent=DrumEditor.tempoNote()+tr('每小节 16 格 · 仅显示用到的鼓件','16 steps per bar · Active rows only');
    }
    followSheet();return;
  }
  const formats=tr(
    {guitar:'吉他六线谱',bass:'贝斯四弦谱',five:'贝斯五弦谱',piano:'钢琴大谱表'},
    {guitar:'Guitar tab',bass:'4-string bass tab',five:'5-string bass tab',piano:'Piano grand staff'}
  );
  $('headline').innerHTML=toneNames[track.tone]+' <em>· '+formats[sheetKind]+'</em>';
  $('guide').textContent=tr('点谱面从这里听，切换乐器查看分谱。','Tap the score to seek. Choose an instrument to see its part.');
  if(key!==sheetCache){
    sheetModel=Sheet.plan(song,sheetKind,+keyInput.value,octInput.value);
    sheetCache=key;pageCache='';
    for(const el of $('types').children)el.setAttribute('aria-pressed',el.dataset.kind===sheetKind);
    $('octaveOptions').hidden=!tab;
    $('chordOptions').hidden=!view.chords&&!view.degrees;
    const hints=[];
    if(tab){
      if(sheetModel.shift){
        const n=Math.abs(sheetModel.shift);
        hints.push(tr('仅谱面'+(sheetModel.shift>0?'升':'降')+n+' 个八度',
          'Tab only '+(sheetModel.shift>0?'+':'−')+n+(n===1?' octave':' octaves')));
      }
      if(sheetModel.missing)hints.push(tr('× 超出指板，请调整谱面八度','× Out of range. Change the tab octave.'));
    }
    if(sheetModel.crowded)hints.push(tr('密集音已展开','Close notes spaced out'));
    hints.push(tr('4/4 · 近似到十六分音符','4/4 · Nearest 16th'));
    if(view.chords||view.degrees)hints.push(tr('和声参考','Suggested harmony'));
    $('sheetInfo').textContent=hints.join('  /  ');
  }
  followSheet();
}
function followSheet(){
  if(mode!=='read'||!sheetModel)return;
  const {bars,chords,piano,strings,toScore}=sheetModel;
  const beat=clamp(toScore(position*song.bpm/60)+(isDrum()?1e-8:0),0,bars.length*4-1e-7);
  const bar=Math.floor(beat/4),width=$('sheets').clientWidth;
  if(width<1)return;
  const cols=isDrum()?1:Math.min(bars.length,Math.max(1,Math.floor(width/365)));
  const rows=isDrum()||innerHeight<(piano?1040:950)||innerWidth<540?1:2;
  perPage=cols*rows;
  const part=Math.floor(bar/perPage)*perPage;
  const tag=[sheetCache,width,part,perPage,view.numbers,view.rhythm,view.chords,view.degrees].join(':');
  if(tag!==pageCache){
    pageCache=tag;currentBar=-1;
    const area=$('sheets'),page=[];
    area.style.setProperty('--columns',cols);
    const w=clamp(Math.floor(width/cols),320,570);
    for(let k=part;k<Math.min(part+perPage,bars.length);k++){
      const events=bars[k],ch=chords[k];
      const harmony=!isDrum()&&(view.chords||view.degrees)?'<div class="harmonic">'+
        (view.chords?'<b>'+(ch?.name||'—')+'</b>':'')+(view.degrees?'<span>'+(ch?.degree||'—')+'</span>':'')+
        '</div>':'';
      const svg=isDrum()?DrumKit.score(track.notes,k):Notation.bar({kind:piano?'piano':'tab',strings,events,index:k,width:w,first:k%cols===0,numbers:view.numbers,rhythm:view.rhythm});
      const description=isDrum()?DrumEditor.description(k):events.filter(e=>e.pitch!==null&&!e.tieIn).map(e=>pitchName(e.pitch)+
        (piano?'':e.string==null?tr(' 超出指板',' out of range'):
          tr(' '+(e.string+1)+' 弦 '+e.fret+' 品',' string '+(e.string+1)+' fret '+e.fret))).join(tr('，',', '));
      page.push('<button class="bar" id="bar'+k+'" data-bar="'+k+'" aria-label="'+tr('第 '+(k+1)+' 小节 ','Bar '+(k+1)+' ')+(ch&&view.chords?ch.name:'')+' '+description+'">'+harmony+
        '<div class="measure">'+svg+'<span class="barHead"></span></div></button>');
    }
    area.innerHTML=page.join('');
    $('sheetPrev').disabled=!part;
    $('sheetNext').disabled=part+perPage>=bars.length;
    $('sheetPage').textContent=fmt(1+part/perPage)+' / '+fmt(Math.ceil(bars.length/perPage));
  }
  const el=$('bar'+bar);
  if(!el)return;
  if(currentBar!==bar){
    $('bar'+currentBar)?.classList.remove('active');
    el.classList.add('active');currentBar=bar;
  }
  const svg=el.querySelector('svg'),left=+svg.dataset.start,right=+svg.dataset.end;
  const x=left+(right-left)*(beat-4*bar)/4;
  el.querySelector('.barHead').style.left=(100*x/svg.viewBox.baseVal.width)+'%';
}
function seekSheet(beat){
  const t=clamp(sheetModel.toTime(beat)*60/song.bpm,0,totalTime);
  const resume=!!running;stop();cue=t;showPosition(t,true);if(resume)play();else panel();
}
$('sheets').onclick=e=>{
  const el=e.target.closest('.bar');
  if(!el)return;
  const svg=el.querySelector('svg'),r=svg.getBoundingClientRect();
  const x=(e.clientX-r.left)*svg.viewBox.baseVal.width/r.width;
  const f=e.detail===0?0:clamp((x-svg.dataset.start)/(svg.dataset.end-svg.dataset.start),0,.9999);
  const offset=Math.floor(f*16+(isDrum()?0:.4))/4;
  seekSheet(4*Number(el.dataset.bar)+Math.min(3.75,offset));
};
for(const b of $('types').children)b.onclick=()=>{
  sheetKind=b.dataset.kind;octInput.value='auto';
  if(['bass','five'].includes(sheetKind)){
    view.bassType=sheetKind;
    try{localStorage.setItem(viewKey,JSON.stringify(view))}catch{}
  }
  showSheet();
};
keyInput.onchange=octInput.onchange=showSheet;
bind('sheetPrev',()=>seekSheet(Math.max(0,Math.floor(currentBar/perPage)-1)*perPage*4));
bind('sheetNext',()=>seekSheet((Math.floor(currentBar/perPage)+1)*perPage*4));
bind('read',()=>modeTo('read'));
function scoreFile(){
  const {bars,chords,piano,strings}=sheetModel;
  const title=song.title+' · '+$('headline').textContent;
  const safe=val=>String(val).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const content=bars.map((events,k)=>{
    const ch=chords[k];
    const heading=!isDrum()&&(view.chords||view.degrees)?'<h3>'+(view.chords?(ch?.name||'—'):'')+
      (view.degrees?' <small>'+(ch?.degree||'—')+'</small>':'')+'</h3>':'';
    const svg=isDrum()?DrumKit.score(track.notes,k):Notation.bar({kind:piano?'piano':'tab',strings,events,index:k,width:410,first:true,numbers:view.numbers,rhythm:view.rhythm});
    return '<section>'+heading+svg+'</section>';
  }).join('');
  return '<!doctype html><html lang="'+tr('zh-CN','en')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safe(title)+'</title>'+
    '<style>body{max-width:1024px;margin:3% auto;padding:0 2%;color:#27231e;background:#faf7ef;font:16px Georgia,serif}header{border-bottom:2px solid;margin-bottom:20px}h1{font-size:1.6rem}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 4px}svg{display:block;width:100%;height:auto}section{break-inside:avoid}h3{margin:0;font-size:21px;padding:5px 3%;color:#b44227;border-bottom:1px solid #cfc5b4}small{font:15px monospace;color:#554e42}@media screen and (max-width:640px){main{display:block}section{margin-bottom:18px}}@media print{body{background:white;margin:0}@page{size:A4;margin:15mm}}</style>'+
    '<header><h1>'+safe(title)+'</h1><p>'+song.bpm+' BPM · '+(!isDrum()&&(view.chords||view.degrees)?tr('参考调性 ','Key ')+Sheet.keys[keyInput.value]+' · ':'')+safe($('sheetInfo').textContent)+'</p></header><main>'+content+'</main></html>';
}
bind('saveSheet',()=>{
  const file=new Blob([scoreFile()],{type:'text/html;charset=utf-8'}),link=document.createElement('a');
  link.href=URL.createObjectURL(file);link.download=song.title.replace(/[\\/:*?"<>|]/g,'_')+'-'+$('headline').textContent+'.html';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),45000);
});
new ResizeObserver(()=>{if(mode==='read')showSheet()}).observe($('sheets'));

function panel(){
  const reading=mode==='read';
  updateView();
  $('surface').hidden=reading;$('sheet').hidden=!reading;
  $('read').setAttribute('aria-pressed',reading);
  $('read').disabled=!!record;
  $('stack').hidden=reading||song.parts.length<2;
  $('idea').hidden=reading;
  $('clear').hidden=reading;
  document.querySelector('.tools').hidden=reading;

  const notes=track.notes,has=notes.length>0,pitch=mode==='find',busy=!!record;
  $('align').disabled=busy||!totalTime;
  $('align').hidden=reading||!totalTime;
  $('history').disabled=busy;
  syncPulse();
  $('name').textContent=song.title+(isDemo()?tr(' · 示例',' · Demo'):'');
  $('stack').setAttribute('aria-pressed',isStack());
  $('stack').disabled=busy;
  $('stack').title=isStack()?tr('只显示当前乐器','Show the current part only'):tr('在同一时间轴上显示全部乐器的实际音高','Show all parts at sounding pitch on one timeline');
  renderMixer();showClip();overview();$('idea').disabled=busy;
  $('bpm').textContent=song.bpm;
  $('tempo').title=tr('速度 ','Tempo ')+song.bpm+' BPM';
  $('modeLabel').textContent=scaleNames[track.scale];
  $('find').setAttribute('aria-pressed',pitch);$('beat').setAttribute('aria-pressed',mode==='beat');
  $('settings').hidden=!pitch;$('rhythm').hidden=pitch;
  $('graph').style.cursor=pitch?'crosshair':'default';
  $('headline').innerHTML=pitch?tr('上下滑动找音，<em>松手记下。</em>','Slide to find a note. <em>Lift to keep it.</em>'):tr('跟着旋律，<em>敲出节奏。</em>','Feel the beat. <em>Tap it out.</em>');
  $('guide').textContent=pitch?(has?tr('拖动已有音符改音，在右侧空白处加音。','Drag in a column to edit. Add notes at the end. Swipe to scroll.'):tr('向上音更高，向下音更低。','Slide up for a higher note, down for a lower one.')):(busy?tr('继续，按多久就响多久。','Keep tapping. Hold for longer notes.'):tapped?tr('已记下节奏，可试听或重新敲一遍。','Rhythm saved. Play it back or tap it again.'):tr('每次按下弹一个音，按多久就响多久。','Tap once per note. Hold for longer notes.'));
  if(!busy&&tapped&&mode==='beat'){
    const hint=pulseHint();
    if(hint)$('guide').textContent=hint.bpm===song.bpm?tr('节拍器已接近你的速度。','The metronome matches your tempo.'):tr('推荐 '+hint.bpm+' BPM，点速度可试听。','Try '+hint.bpm+' BPM. Tap the tempo to preview.');
  }
  $('loop').setAttribute('aria-pressed',loop);
  $('play').innerHTML='<i data-icon="'+(running?'pause':'play')+'">'+icon(running?'pause':'play')+'</i><span>'+(running?tr('暂停','Pause'):tr('播放','Play'))+'</span>';
  for(const id of ['play','export','loop','rewind','seek'])$(id).disabled=busy||!totalTime;
  for(const id of ['undo','redo'])$(id).disabled=busy||!(id==='undo'?undo:redo).length;
  if(!isDrum())for(const id of ['edit','remove'])$(id).disabled=busy||selected<0||!has;
  $('resetBeats').hidden=reading||pitch||busy;
  $('abort').hidden=!busy;
  $('tap').disabled=!has;
  $('tapText').textContent=busy?(record.down?tr('松开结束这个音','Release to stop'):tr('继续敲','Keep tapping')):tapped?tr('再敲一遍','Tap again'):tr('敲这里','Tap here');
  $('step').textContent=fmt((record?.i||0)+1)+' / '+fmt(notes.length);
  $('count').textContent=fmt(notes.length)+tr(' 个音',notes.length===1?' note':' notes')+
    (song.parts.length>1?' · '+song.parts.length+tr(' 声部',' parts'):'');
  $('clear').textContent=song.parts.length>1?tr('清空本轨','Clear part'):tr('清空','Clear');
  $('clear').disabled=busy||!has;
  if(isStack()){
    $('headline').innerHTML=tr('一起听，<em>分声部改。</em>','Listen together. <em>Edit one part.</em>');
    $('guide').textContent=tr('点乐器切换声部，上下拖动改音。','Pick an instrument, then drag a note up or down.');
  }
  for(const id of ['addPart','tempo','rate'])$(id).disabled=busy;
  if((track.muted||!track.volume)&&!busy)$('guide').textContent=tr('当前声部已静音，可在乐器栏恢复。','This part is muted. Turn it back on in Instruments.');
  $('save').textContent=inTutorial?tr('练习，不会保存','Practice only'):!localOK?tr('仅本次可用','Session only'):isDemo()?tr('示例可编辑','Editable demo'):!shelf.some(x=>x.id===song.id)?tr('编辑后自动保存','Autosaves on edit'):tr('已存至本机','Saved locally');
  updateStart(busy);
  DrumEditor.panel();
  if(reading)showSheet();
  syncTransport();
  $('graph').setAttribute('aria-label',pitch?tr('音高画布。上下键找音，回车记音；左右键选音，删除键删除。','Pitch canvas. Use up or down to hear a pitch, Enter to add it, left or right to select, and Delete to remove.'):tr('旋律预览。按下方按钮依次弹奏。','Melody preview. Tap the button below to play each note in turn.'));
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
  if(mode==='read'){showSheet();return}
  if(isDrum()){DrumEditor.draw();return}
  drawGraph();decorateSelection();
}
function drawGraph(){
  if(isStack())return drawAll();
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
  const left=pitch?(showNames?(small?37:46):small?tr(27,36):40):8;
  const right=w-(small?4:11);
  const cap=pitch?clamp(Math.floor((right-left)/(small?38:80)),6,14):clamp(Math.floor(w/50),6,14);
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
  const ink=song.parts.length>1?paint(song.active):'#282420',red=paint(song.active),grey='#786f62',gridColor='#d6cebe';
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
    else if(i===0||i===rows.length-1)txt(left*.5,y+4,i?tr('高','High'):tr('低','Low'),grey,small?12:14);
    else line(left*.51,y,left*.68,y,highlight?red:'#9d9384');
  });
  add('<g clip-path="url(#slip)">');
  if(pitch&&points.length){
    const d=points.map((q,i)=>(i?'L':'M')+q.x+','+q.y).join(' ');
    add('<path d="'+d+'" stroke="#8d7e69" fill="none" stroke-width="1.35" stroke-dasharray="4 4"/>');
  }
  const baseR=clamp(dx*.205,7.5,11);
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
  if(isStack())return moveAllHead();
  const pt=grid.points.find(q=>q.i===playing);
  if(!pt)return;
  const x=pt.x0+progress*pt.size;
  $('playhead')?.setAttribute('d','M'+x+' 0V'+(grid.h-21));
}
function cancelTap(){
  if(!record)return;
  quietPractice();Music.hush();$('tap').classList.remove('down');record=null;reveal(selected);
}
const seek=$('seek'),timerLabel=v=>fmt(Math.floor(v/60))+':'+fmt(Math.floor(v)%60);
function syncTransport(){
  $('overviewHead').style.left=(totalTime?position/totalTime*100:0)+'%';
  seek.max=totalTime||1;seek.value=position;
  seek.style.setProperty('--fill',(totalTime?position/totalTime*100:0)+'%');
  seek.setAttribute('aria-valuetext',position.toFixed(2)+tr(' 秒，共 ',' s of ')+totalTime.toFixed(2)+tr(' 秒',' s'));
  $('now').textContent=timerLabel(position);$('elapsed').textContent=timerLabel(totalTime);
  $('elapsed').title=tr('总时长 ','Duration ')+totalTime.toFixed(2)+tr(' 秒',' s');
}
function showPosition(t,force=false){
  position=clamp(t,0,totalTime);
  syncTransport();
  const beat=position*song.bpm/60;
  if(running)lightBeat(Math.floor(beat)%4);
  else if(!freeStop)syncPulse(beat);
  const idx=indexAt(isDrum()?beat+1e-8:beat);
  if(mode==='read'){
    playing=idx;if(idx>=0)selected=idx;
    followSheet();return;
  }
  if(isDrum()){
    if(force||idx!==playing){
      playing=idx;
      DrumEditor.follow(idx,force);
      wave(Math.max(0,idx)*.8);
    }
    return;
  }
  if(isStack()&&(force||running||seekDrag))followTime(beat);
  progress=idx<0?0:clamp((beat-times[idx])/track.notes[idx].span,0,1);
  if(idx!==playing||force){
    playing=idx;
    if(idx>=0){if(!isStack())reveal(idx);selected=idx}
    if(isStack())follow=null;
    draw();showClip();wave(Math.max(0,idx)*.8);
  }else moveHead();
}
function stop(reset=false){
  endSnippet();
  running?.();running=null;Music.hush();
  if(!freeStop)lightBeat();
  if(reset){quietPractice();playing=-1;progress=0;position=0;cue=0}
}
function play(){
  endSnippet();
  if(record||drag||!totalTime)return;
  if(running){stop(false);panel();return}
  if(!metronome&&!song.parts.some(p=>!p.muted&&p.volume>0&&p.notes.length)){notice(tr('有音符的声部都静音了，请在乐器栏中打开','All parts with notes are muted. Turn one on in Instruments.'));return}
  if(position>=totalTime-.00001)position=cue<totalTime-.00001?cue:0;
  quietPractice();
  running=Music.run(song,{from:position,rate,loop:()=>loop,metronome:()=>metronome,show:showPosition,
    done:()=>{running=null;lightBeat();playing=-1;position=cue<totalTime?cue:0;wave();render();if(position>0||isDrum())showPosition(position,true)}});
  showPosition(position,true);panel();
}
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
  const resume=!!running;stop(true);scrollPos=0;reveal(0);
  if(track.notes.length)selected=0;
  render();if(resume)play();
});
function hit(e){
  const r=graph.getBoundingClientRect();
  const x=e.clientX-r.left-graph.clientLeft,y=e.clientY-r.top-graph.clientTop;
  if(isStack())return stackedHit(x,y);
  const idx=mode==='find'?Math.min(track.notes.length,Math.floor(scrollPos+(Math.min(x,grid.right-.01)-grid.left)/grid.dx))
     :indexAt(scrollPos+times[0]+(x-grid.left)/grid.dx);
  return {x,y,idx:x<grid.left?-1:idx};
}
function snap(y,rows){
  if(isStack()){
    const p=ensembleMin+(grid.bottom-y)/grid.dy-Music.freqNote({p:0},track);
    return rows.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a);
  }
  return rows[clamp(Math.round((grid.bottom-y)/grid.dy),0,rows.length-1)]}
function setFeedback(cancel){
  $('feedback').hidden=!cancel&&!showNames;
  $('feedback').textContent=cancel?tr('松开取消','Release to cancel'):label(drag.p);
}
function startDrawing(e){
  if(drag||record||seekDrag||e.button!==0||!e.isPrimary)return;
  e.preventDefault();
  const {x,y,idx,other}=hit(e),rows=grid.rows;
  if(e.shiftKey&&idx>=0&&idx<track.notes.length&&selected>=0){
    stop(false);playing=-1;setRange(range?range[0]:selected,idx);panel();return
  }
  if(other){
    drag={kind:'switch',pointer:e.pointerId,idx:other.i,part:other.part,origin:scrollPos,x,y,rows};
    graph.setPointerCapture(e.pointerId);return;
  }
  if(idx<0&&!isStack())return;
  if(idx<0){drag={kind:"pan",pointer:e.pointerId,origin:scrollPos,x,y,rows,locked:true};graph.setPointerCapture(e.pointerId);return}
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
  if(mode!=='find'||drag.kind==='pending'||drag.kind==='switch')return;
  const outside=x< -10||x>grid.w+10||y< -25||y>grid.h+25;
  if(outside&&!drag.cancelled){drag.cancelled=true;Music.hush();draw();setFeedback(true);return}
  if(outside)return;
  const value=y+drag.offset,p=snap(value,drag.rows);
  if(!drag.cancelled&&(p===drag.p||!isStack()&&Math.abs(value-(grid.bottom-drag.rows.indexOf(drag.p)*grid.dy))<grid.dy*.57))return;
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
  if(d.kind==='switch'){
    selectPart(d.part,d.idx);
    if(!running)Music.hear(track.notes[d.idx],track);
    return;
  }
  playing=-1;progress=0;range=null;
  if(d.add||d.p!==track.notes[d.idx].p){
    commit(()=>{
      if(d.add)track.notes.push(baseNote(d.p));else track.notes[d.idx].p=d.p;
      selected=d.idx;
    },false);
  }else selected=d.idx;
  emptyPitch=d.p;reveal(selected);render();
}
function tapBegin(id){
  if(isDrum())return;
  if(mode!=='beat'||!track.notes.length||drag||record?.down)return;
  stop();playing=-1;Music.wake();
  const now=performance.now();
  if(!record){practice();if(!freeStop)syncPulse(track.offset)}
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
  Music.hush(.075);$('tap').classList.remove('down');
  if(i+1===track.notes.length){
    // No next onset to mark the end of the last note. Give quick taps a natural tail.
    const prev=i?record.notes[i-1].span:1;
    n.span=Math.max(n.len,Math.min(1,prev));
    quietPractice();const result=record.notes;record=null;tapped=true;
    commit(()=>{track.notes=result;selected=i},true,true,'重敲节奏前');
    const hint=pulseHint();
    notice(hint&&hint.bpm!==song.bpm?tr('推荐 '+hint.bpm+' BPM，点速度可试听','Try '+hint.bpm+' BPM. Tap the tempo to preview.'):tr('节奏已记下，可以试听或对齐节拍','Rhythm saved. Play it back or align the beats.'));return;
  }
  record.i++;reveal(record.i);render();
}
function modeTo(m){
  if(drag)return;
  if(m==='beat'&&!track.notes.length){notice(tr('先在纸上记下第一个音','Add your first note on the canvas.'));return}
  if(mode===m)return;
  if(m==='read'&&!track.notes.length){notice(tr('先在乐器栏选一条有音符的声部','Choose a part with notes first.'));return}
  const was=mode;
  if(!isDrum()&&(m==='beat'||(was==='beat'&&m!=='read')))stop();
  cancelTap();tapped=false;mode=m;scrollPos=0;
  if(m==='read')suggestType();
  if(m==='beat'&&!isDrum())practice();
  if(!running)playing=-1;
  reveal(m==='beat'?0:selected);render();if(running)showPosition(position,true);
}
function remove(){
  if(isDrum())return DrumEditor.clear();
  if(selected<0||record||drag)return;
  const [a,b]=chosen();stop();commit(()=>{track.notes.splice(a,b-a+1);selected=Math.min(a,track.notes.length-1);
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
bind('resetBeats',()=>{if(!canEdit())return;stop();tapped=false;commit(()=>track.notes=track.notes.map(n=>baseNote(n.p)));notice(tr('每个音已恢复一拍','Each note now takes one beat.'))});
bind('play',play);
bind('loop',()=>{loop=!loop;panel();notice(loop?tr('循环已开启','Loop on'):tr('循环已关闭','Loop off'))});
bind('remove',remove);bind('undo',()=>historyStep(undo,redo));bind('redo',()=>historyStep(redo,undo));
bind('clear',()=>{stop();scrollPos=0;mode='find';commit(()=>{track.notes=isDrum()?DrumKit.bar():[];selected=isDrum()?0:-1});notice(tr('已清空，可以撤销','Part cleared. Undo to restore it.'))});
bind('create',()=>{if(!drag)blank()});
const md=$('modal'),box=$('box');
let onClose=null;
function modal(title,content,after){
  quietPractice();stop(false);cancelTap();render();
  if(md.open)md.close();
  $('dialogTitle').textContent=title;box.innerHTML=content;refreshIcons(box);
  onClose=after||null;
  // A native modal would make the tutorial's exit and lesson switch inert.
  // Guided practice already limits input to the highlighted control.
  if(inTutorial){md.show();md.scrollTop=0}else md.showModal();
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
const done=()=>'<button class="primary" id="done">'+tr('完成','Done')+'</button>';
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
  reveal(selected);emptyPitch=isDrum()?67:(track.notes[selected]?.p??67);
}
function selectPart(i,idx){
  if(drag||record||!song.parts[i])return;
  const x=scrollPos,was=isStack(),reading=mode==='read';
  focusPart(i);
  if(reading&&track.notes.length){mode='read';suggestType()}
  if(was){scrollPos=x;follow=null}
  if(Number.isInteger(idx)){selected=idx;emptyPitch=isDrum()?67:track.notes[idx].p}
  if(running)playing=indexAt(position*song.bpm/60);
  range=null;save();render();
}
function mixLive(i,attrs){
  // One change in the history for each complete fader gesture.
  if(mixGesture!==i){
    if(undo.length>=64)undo.shift();
    ownProject();undo.push(snapshot());redo=[];mixGesture=i;
  }
  Object.assign(song.parts[i],attrs);
  Music.mix(i,song.parts[i]);
  const p=song.parts[i];
  $('level'+i).textContent=Math.round(p.volume*100);
  $('strip'+i).classList.toggle('silent',p.volume===0||p.muted);
  $('mute'+i).setAttribute('aria-pressed',p.muted);
  $('mute'+i).innerHTML=icon(p.muted?'quiet':'speaker');
  $('mute'+i).title=(p.muted?tr('取消静音','Unmute'):tr('静音','Mute'))+' · '+toneNames[p.tone];
}
function mixFinish(){
  if(mixGesture===null)return;
  if(undo.length)checkpoint(undo.at(-1).song,'调整音量前');
  mixGesture=null;save();render();
}
// Keep narrow mixer strips readable while retaining the full accessible label.
const compactTones={keys:'E. piano',bass:'Bass',pluck:'Nylon',steel:'Steel',electric:'Electric',sax:'Sax'};
function renderMixer(){
  const signature=song.parts.map(p=>p.tone).join('-');
  const list=$('voices');
  if(signature!==mixSignature){
    mixSignature=signature;
    list.innerHTML=song.parts.map((p,i)=>{
      const nm=suffix(i),full=toneNames[p.tone],name=tr(full,compactTones[p.tone]||full);
      return '<div class="strip" id="strip'+i+'" style="--part:'+paint(i)+'">'+
        '<div class="stripTop"><button id="choose'+i+'" class="selectPart" title="'+full+'" aria-label="'+tr('切换到 ','Switch to ')+nm+'"><span class="idDot">'+fmt(i+1)+'</span><span>'+name+'</span></button>'+
        '<button class="muteButton" id="mute'+i+'" aria-label="'+tr('静音 ','Mute ')+nm+'"></button>'+
        '<button class="partOptions" id="opts'+i+'" aria-label="'+tr('更换或移除 ','Change or remove ')+nm+'" title="'+tr('更换音色、调整进入时间或移除','Change instrument, adjust start or remove part')+'">'+icon('more')+'</button></div>'+
        '<div class="stripLower"><input id="volume'+i+'" type="range" min="0" max="100" step="1" aria-label="'+nm+tr(' 音量',' volume')+'"><span id="level'+i+'"></span></div></div>';
    }).join('');
    song.parts.forEach((p,i)=>{
      bind('choose'+i,()=>selectPart(i));
      bind('mute'+i,()=>{
        mixLive(i,{muted:!song.parts[i].muted});mixFinish();
      });
      bind('opts'+i,()=>instrumentDialog(i));
      const slider=$('volume'+i);
      slider.oninput=()=>{mixLive(i,{volume:Number(slider.value)/100});slider.style.setProperty('--vol',slider.value+'%')};
      slider.onchange=slider.onblur=slider.onpointercancel=mixFinish;
    });
  }
  song.parts.forEach((p,i)=>{
    const volume=$('volume'+i),m=$('mute'+i);
    const v=Math.round(p.volume*100);
    volume.value=v;volume.style.setProperty('--vol',v+'%');
    $('level'+i).textContent=v;
    m.innerHTML=icon(p.muted?'quiet':'speaker');m.setAttribute('aria-pressed',p.muted);
    m.title=(p.muted?tr('取消静音','Unmute'):tr('静音','Mute'))+' · '+toneNames[p.tone];
    $('choose'+i).setAttribute('aria-pressed',i===song.active);
    $('strip'+i).classList.toggle('silent',!p.volume||p.muted);
    $('strip'+i).classList.toggle('current',i===song.active);
    for(const name of ['choose','opts','mute','volume'])$(name+i).disabled=!!record;
  });
  if(seenTrack!==track){
    seenTrack=track;
    const el=$('strip'+song.active);
    if(list.scrollWidth>list.clientWidth)list.scrollLeft=Math.max(0,el.offsetLeft-4);
    if(list.scrollHeight>list.clientHeight){
      const y=el.offsetTop;
      if(y<list.scrollTop||y+el.clientHeight>list.scrollTop+list.clientHeight)list.scrollTop=y;
    }
  }
}
function instrumentDialog(i=null){
  if(record||drag)return;
  const adding=i===null,src=adding?track:song.parts[i];
  let tone=adding?(track.tone==='keys'?'bass':'keys'):src.tone;
  const at=+(position*song.bpm/60).toFixed(4);
  let offset=src.offset;
  // A drum kit has a polyphonic grid. Never reinterpret written notes as drum keys.
  const allowed=adding||!partCount(src)?toneNames:Object.fromEntries(
    Object.entries(toneNames).filter(([k])=>(k==='drums')===isDrum(src)));
  let content=options(allowed,tone,'picks')+'<p class="listenTip">'+tr('点乐器试听音色','Tap an instrument to hear it.')+'</p>';
  if(adding){
    if(track.notes.length)content+='<label class="check"><input id="copyPart" type="checkbox">'+
      (isDrum()?range?tr('复制选中的鼓点','Copy drum selection'):tr('复制当前鼓点','Copy drum pattern'):
      tr('复制当前'+(range?'选段':'旋律')+'和节奏',range?'Copy selection with rhythm':'Copy melody with rhythm'))+'</label>';
    if(at>0)content+='<label class="check"><input id="atPlayhead" type="checkbox">'+
      tr('从播放位置加入（','Start at playhead (')+position.toFixed(2)+tr(' 秒）',' s)')+'</label>';
  }else{
    content+='<div class="offsetLine"><button id="resetOffset">'+tr('从头进入','Start at zero')+'</button>'+pair('offset')+'</div>';
  }
  content+='<div class="dialogActions">'+(!adding&&song.parts.length>1?'<button class="plain" id="drop">'+tr('移除声部','Remove part')+'</button>':'')+
    '<button class="primary" id="setPart">'+(adding?tr('添加声部','Add part'):tr('完成','Done'))+'</button></div>';
  modal(adding?tr('添加乐器','Add instrument'):tr('声部 ','Part ')+fmt(i+1)+' · '+toneNames[src.tone],content);
  function showCopy(){
    const el=$('copyPart');
    if(el)el.parentElement.hidden=isDrum()!==(tone==='drums');
    box.querySelector('.listenTip').textContent=tone==='drums'?
      tr('每小节 16 格，同一格可以叠加多种鼓声。','16 steps per bar. Layer different drums on one step.'):
      tr('点乐器试听音色','Tap an instrument to hear it.');
  }
  showCopy();
  choose('picks',k=>{
    tone=k;showCopy();
    window.InkSamples?.preview(k);
    Music.hear(k==='drums'?{p:36}:isDrum()?baseNote(67):track.notes[selected]||baseNote(67),newPart(k));
  });
  if(!adding){
    const show=pairFn('offset',.25,offset,0,Math.max(2048,offset+50),v=>
      tr('晚 '+(+v.toFixed(2))+' 拍','+'+(+v.toFixed(2))+(v===1?' beat':' beats')),v=>offset=v);
    bind('resetOffset',()=>{offset=0;show(0)});
    if(song.parts.length>1)bind('drop',()=>{
      close();commit(()=>{
        const now=song.active;song.parts.splice(i,1);
        focusPart(Math.min(now-(i<now?1:0),song.parts.length-1));
      });notice(tr('已移除声部，可撤销','Part removed. Undo to restore it.'));
    });
  }
  bind('setPart',()=>{
    if(adding){
      const clone=$('copyPart')?.checked&&isDrum()===(tone==='drums'),here=$('atPlayhead')?.checked;
      const p={...newPart(tone),scale:track.scale,offset:here?at:0};
      if(clone){p.notes=copy(range?pickedNotes():track.notes);p.shift=track.shift;if(isDrum(p))DrumEditor.pad(p.notes)}
      close();
      commit(()=>{song.parts.push(p);focusPart(song.parts.length-1);stacked=true},true,true);
      notice(tr('已添加','Added ')+toneNames[tone]);
    }else{
      close();
      if(tone!==src.tone||offset!==src.offset)commit(()=>{if(isDrum(src)!==(tone==='drums'))Object.assign(src,{shift:0,notes:newPart(tone).notes});
        Object.assign(src,{tone,offset});focusPart(i)},true,true);
    }
  });
}
bind('addPart',()=>instrumentDialog());
bind('stack',()=>{
  if(record||drag)return;
  if(song.parts.length===1){notice(tr('添加第二件乐器后，即可在同一张画布查看','Add a second instrument to see both parts.'));return}
  const was=isStack();mode='find';stacked=!was;scrollPos=0;
  reveal(playing>=0?playing:selected);render();
  if(running)showPosition(position,true);
});

// One internal clipboard for score edits, suggestions and random takes.

function chosen(){
  const end=track.notes.length-1;
  if(end<0)return [-1,-1];
  return range?[clamp(range[0],0,end),clamp(range[1],0,end)]:[clamp(selected,0,end),clamp(selected,0,end)];
}
function pickedNotes(){const [a,b]=chosen();return a<0?[]:track.notes.slice(a,b+1)}
function phraseCount(n,unit='note'){return n+' '+unit+(Number(n)===1?'':'s')}
function spark(notes,chosenStart=0,chosenEnd=notes.length-1,index=-1,width=170,height=48){
  if(!notes.length)return '';
  let result='',low=127,high=0;
  for(const n of notes){low=Math.min(low,n.p);high=Math.max(high,n.p)}
  const step=width/notes.length,stride=Math.max(1,Math.floor(notes.length/width));
  for(let i=0;i<notes.length;i+=stride){
    const n=notes[i],y=(height-13)*(1-(n.p-low)/Math.max(1,high-low))+5;
    const clr=i===index?'#24201d':i>=chosenStart&&i<=chosenEnd?paint(song.active):'#b9b1a2';
    result+='<rect x="'+(i*step+.3)+'" y="'+(high===low?height/2-2:y)+'" width="'+Math.max(.8,step*stride*n.len/n.span-1)+'" height="4" rx="1" fill="'+clr+'"/>';
  }
  return result;
}
function showClip(){
  const [a,b]=chosen(),n=track.notes.length;
  $('fromN').value=n?a+1:'';$('toN').value=n?b+1:'';
  for(const name of ['fromN','toN','copy','audition','whole']){
    $(name).disabled=!n||!!record;
    if(name==='fromN'||name==='toN')$(name).max=n;
  }
  $('whole').textContent=range?tr('取消选段','Deselect'):tr('全选','Select all');
  const count=b-a+1, beats=n?+(times[b+1]-times[a]).toFixed(2):0;
  const kit=isDrum(),unit=kit?'step':'note';
  $('fromN').setAttribute('aria-label',tr('选段起点','First '+unit));
  $('toN').setAttribute('aria-label',tr('选段终点','Last '+unit));
  const hits=kit?DrumKit.hitCount(pickedNotes()):0;
  if(kit)$('remove').disabled=!hits;
  $('clipSummary').textContent=kit?tr(count+' 格 · '+hits+' 次敲击',phraseCount(count,'step')+' · '+phraseCount(hits,'hit')):n?tr(count+' 个音 · '+beats+' 拍',phraseCount(count)+' · '+phraseCount(beats,'beat'))
    :tr('在画布上写下第一个音','Add a note on the canvas');
  const mismatch=stash.length>0&&isDrum()!==Array.isArray(stash[0].hits);
  $('paste').disabled=!!record||!stash.length||mismatch;
  $('pasteTail').disabled=!!record||mismatch;
  $('clipboard').hidden=!stash.length;
  if(stash.length){
    $('clipLabel').textContent=mismatch?tr('请选择同类声部粘贴',isDrum()?'Paste into a melody part':'Paste into a drum part'):
      stash[0].hits?tr('已复制 '+stash.length+' 格',phraseCount(stash.length,'step')+' copied'):tr('已复制 '+stash.length+' 个音',phraseCount(stash.length)+' copied');
    $('clipPreview').innerHTML=stash[0].hits?DrumEditor.spark(stash):spark(stash);
  }
}
function setRange(a,b){
  const n=track.notes.length;if(!n)return;
  if(view.clips&&!phraseOpen){phraseOpen=true;updateView()}
  a=clamp(Math.round(a)||0,0,n-1);b=clamp(Math.round(b)||0,0,n-1);
  range=[Math.min(a,b),Math.max(a,b)];selected=b;reveal(b);showClip();draw();
}
$('fromN').onchange=()=>setRange(+$('fromN').value-1,Math.max(+$('fromN').value-1,+$('toN').value-1));
$('toN').onchange=()=>setRange(Math.min(+$('fromN').value-1,+$('toN').value-1),+$('toN').value-1);
bind('whole',()=>{if(range){range=null;showClip();draw()}else setRange(0,track.notes.length-1)});
function rememberNotes(notes){
  if(!notes.length)return;
  stash=copy(notes);showClip();
  try{sessionStorage.setItem('ink.clip',JSON.stringify(stash))}catch{}
  if(notes[0].hits)return notice(tr('已复制 '+notes.length+' 格',phraseCount(notes.length,'step')+' copied'));
  notice(tr('已复制 '+notes.length+' 个音，可切换乐器粘贴',phraseCount(notes.length)+' copied. Paste into any part.'));
}
try{const s=JSON.parse(sessionStorage.getItem('ink.clip')||'[]');if(Array.isArray(s))stash=s}catch{}
bind('copy',()=>rememberNotes(pickedNotes()));
function insertClip(notes,start,remove=0){
  if(!notes.length||drag||record||isDrum()!==Array.isArray(notes[0].hits))return;
  if(isDrum())return DrumEditor.paste(notes,start);
  stop(false);range=null;
  commit(()=>{
    track.notes=track.notes.slice(0,start).concat(copy(notes),track.notes.slice(start+remove));
    selected=start+notes.length-1;range=[start,selected];reveal(selected);mode='find';
  });
}
bind('paste',()=>{if(stash.length)insertClip(stash,chosen()[1]+1)});
bind('pasteTail',()=>insertClip(stash,track.notes.length));
function endSnippet(){if(stopSnippet){const end=stopSnippet;stopSnippet=null;end()}}
function audition(notes,button,callback){
  const same=button?.classList.contains('listening');
  endSnippet();
  if(!notes.length||same)return;
  if(running)stop(false);
  quietPractice();Music.hush();panel();
  const old=button?.innerHTML;
  if(button){button.classList.add('listening');button.textContent=tr('停止试听','Stop')}
  const part={...track,offset:0,notes,muted:false,volume:track.volume||.8};
  const done=()=>{if(button){button.classList.remove('listening');button.innerHTML=old}stopSnippet=null;if(callback)callback()};
  const cancel=Music.run({bpm:song.bpm,parts:[part]},{rate,done,metronome:()=>metronome});
  stopSnippet=()=>{cancel();done()};
}
bind('audition',()=>audition(pickedNotes(),$('audition')));
document.addEventListener('keydown',e=>{
  if(mode==='read'||md.open||drag||record||e.target.matches('input,select,textarea')||(!e.ctrlKey&&!e.metaKey))return;
  const key=e.key.toLowerCase();
  if(['a','c','v'].includes(key)){e.preventDefault();
    if(key==='a')setRange(0,track.notes.length-1);
    if(key==='c')$('copy').click();
    if(key==='v')$('paste').click();
  }
});
function decorateSelection(){
  if(!range||!grid.points||!$('score').firstElementChild)return;
  const [a,b]=chosen();
  const list=grid.points.filter(q=>q.i>=a&&q.i<=b);
  if(!list.length)return;
  const start=Math.max(grid.left,list[0].x0),end=Math.min(grid.right,list.at(-1).x0+list.at(-1).size);
  if(end>start)$('score').insertAdjacentHTML('afterbegin','<rect x="'+start+'" width="'+(end-start)+'" y="0" height="'+grid.h+'" fill="'+paint(song.active)+'" opacity=".09"/><path d="M'+start+' 1H'+end+'" stroke="'+paint(song.active)+'" stroke-width="4"/>');
}

function overview(){
  const key=revision+'-'+song.parts.map(p=>+p.muted).join('')+'-'+song.active+'-'+isEnglish();
  if(key===overviewRev)return;
  overviewRev=key;
  const w=1400,h=64,beats=totalTime*song.bpm/60||8;
  const out=[];
  let iStep=1;while(beats/iStep>50)iStep*=2;
  for(let v=0;v<beats;v+=iStep)out.push('<path stroke="'+(v%(iStep*4)?'#ded6c7':'#bfb4a2')+'" d="M'+w*v/beats+' 2v60"/>');
  const lane=h/song.parts.length;
  song.parts.forEach((part,k)=>{
    const stride=Math.max(1,Math.floor(part.notes.length/w));
    for(let i=0;i<part.notes.length;i+=stride){
      const n=part.notes[i],x=allStarts[k][i]/beats*w;
      if(isDrum(part)&&!n.hits.length)continue;
      const y=lane*(k+(isDrum(part) ? .42 : .1+.68*(74-n.p)/14));
      out.push('<rect fill="'+paint(k)+'" opacity="'+(part.muted?.2:k===song.active?1:.72)+'" x="'+x+'" y="'+y+'" width="'+Math.max(1,n.len*w/beats)+'" height="'+Math.max(1.5,Math.min(6,lane*.18))+'" rx=".8"/>');
    }
  });
  const svg=$('overviewSvg');svg.setAttribute('viewBox','0 0 1400 64');svg.setAttribute('preserveAspectRatio','none');svg.innerHTML=out.join('');
  const parts=song.parts.length,notes=noteCount(song);
  $('overviewTime').textContent=tr(parts+' 声部 · '+notes+' 个音',phraseCount(parts,'part')+' · '+phraseCount(notes));
}
// Both the native time slider and the visual overview are precise seek surfaces.
function seekToPointer(e){
  const r=seekDrag.el.getBoundingClientRect();
  const inset=seekDrag.el===seek?6:0;
  const fraction=clamp((e.clientX-r.left-inset)/(r.width-2*inset),0,1);
  cue=fraction*totalTime;showPosition(cue,true);
}
for(const el of [seek,$('overviewBoard')]){
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0||!totalTime||record||drag||seekDrag)return;
    e.preventDefault();el.setPointerCapture(e.pointerId);endSnippet();
    seekDrag={resume:!!running,id:e.pointerId,el};stop(false);seekToPointer(e);panel();
  });
  el.addEventListener('pointermove',e=>{if(seekDrag?.id===e.pointerId)seekToPointer(e)});
  el.addEventListener('lostpointercapture',releaseSeek);
}
seek.addEventListener('input',()=>{
  if(seekDrag)return;
  const t=+seek.value,resume=!!running;cue=t;stop(false);showPosition(t,true);
  if(resume)play();
});

// Local sketch suggestions. No work happens until the caller asks for an idea.
const Ideas = (() => {
  'use strict';
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const pitches = rows => {
    const a = [...new Set(rows.filter(p => Number.isInteger(p) && p>=60 && p<=74))].sort((a,b)=>a-b);
    return a.length ? a : [60,62,64,67,69,72,74];
  };
  const nearest = (rows, p) => rows.reduce((a,b)=>Math.abs(a-p)<=Math.abs(b-p)?a:b);
  const note = (p, span, portion=.83) => ({p, span, len: Math.min(span, Math.max(.001, span*portion))});
  const beats = n => String(+n.toFixed(2));

  // Two uneven four-beat cells produce a phrase with a pulse, even in a long stream.
  function rhythm(){
    const groups = [];
    for(let i=0; i<2; i++){
      const a = pick([.5,.75,1,1.5]);
      const c = pick(a===1?[.5,.75]:[.5,.75,1]);
      groups.push(a,2-a,c,2-c);
    }
    return groups;
  }
  function nextPitch(rows,p,target,avoid){
    let choices = rows.filter(v=>v!==p && Math.abs(v-p)<=5);
    if(!choices.length) choices = rows.filter(v=>v!==p);
    if(!choices.length) return rows[0];
    if(choices.length>1) choices = choices.filter(v=>v!==avoid);
    return nearest(choices,target);
  }

  function random(rows,previousNotes=[]){
    const a=pitches(rows), center=a[Math.floor((a.length-1)/2)];
    const spans=rhythm(), result=[];
    let p=previousNotes.at(-1)?.p ?? center;
    let direction=p>=a.at(-2)?-1:p<=a[1]?1:pick([-1,1]);
    const home = nearest(a,center+pick([-3,-2,0,2,3]));
    for(let i=0; i<8; i++){
      if(i===3 || i===6 || Math.random()<.21) direction*=-1;
      if(p>=a.at(-1)) direction=-1;
      if(p<=a[0]) direction=1;
      const target = i===7 ? home : p+direction*pick([1,2,2,2,3,4]);
      const last = result.at(-2)?.p ?? previousNotes.at(i===0?-2:-1)?.p;
      p=nextPitch(a,p,target,last);
      result.push(note(p,spans[i],i===7 ? .77 : pick([.68,.82,.87,.94])));
    }
    // Even on a small scale, avoid replaying the previous phrase verbatim.
    if(previousNotes.length>=8 && result.every((n,i)=>n.p===previousNotes.at(i-8).p&&n.span===previousNotes.at(i-8).span)){
      result[0]=note(result[0].p,spans[1]);
      result[1]=note(result[1].p,spans[0]);
      if(spans[0]===spans[1]){
        result[2]=note(result[2].p,spans[3]);
        result[3]=note(result[3].p,spans[2]);
      }
    }
    return result;
  }

  function pitchTip(notes,rows,i){
    const n=notes[i], left=notes[i-1], right=notes[i+1];
    const other=rows.filter(p=>p!==n.p);
    if(!other.length) return null;
    let p,title,reason;
    const neighbors=[left,right].filter(Boolean);
    const far=neighbors.sort((a,b)=>Math.abs(b.p-n.p)-Math.abs(a.p-n.p))[0];
    if(far && Math.abs(far.p-n.p)>=5){
      p=nearest(other,(n.p+far.p)/2);
      const gap=Math.abs(far.p-n.p), change=Math.abs(far.p-p);
      if(change<gap){
        title=tr('把大跳收小','Soften the leap');
        reason=tr('第 '+(i+1)+' 个音与'+(far===left?'前':'后')+'一个音相差 '+gap+' 个半音。改到相差 '+change+' 个半音，听听是否更顺。',
          'Note '+(i+1)+' is '+gap+' semitones from the '+(far===left?'previous':'next')+' note. Try a smaller step of '+phraseCount(change,'semitone')+'.');
      }
    }
    if(!reason){
      const repeated=neighbors.some(v=>v.p===n.p);
      const direction=(left??right)?.p>n.p?-1:1;
      p=nearest(other,n.p+direction*2);
      title=repeated?tr('让重复音有起伏','Vary a repeated note'):tr('换一个落点','Try a different pitch');
      const distance=Math.abs(p-n.p);
      reason=tr((repeated?'相邻两个音一样高。':'')+'把第 '+(i+1)+' 个音调'+(p>n.p?'高':'低')+' '+distance+' 个半音，节奏不变。',
        (repeated?'Two notes share a pitch. ':'')+(p>n.p?'Raise':'Lower')+' note '+(i+1)+' by '+phraseCount(distance,'semitone')+' and keep the rhythm.');
    }
    return {title,reason,start:i,remove:1,notes:[{...n,p}]};
  }

  function spaceTip(notes,rows,i){
    const n=notes[i], gap=n.span-n.len;
    const shorten=gap<n.span*.28;
    const changed=note(nearest(rows,n.p),n.span,shorten ? .57 : .94);
    const delta=Math.abs(n.len-changed.len);
    const size=delta<.01?tr('一点','a little'):tr(' '+beats(delta)+' 拍',phraseCount(beats(delta),'beat'));
    const last=i===notes.length-1;
    return {
      title:shorten?tr('留一点呼吸','Leave a little space'):last?tr('延长尾音','Hold the last note'):tr('把声音连起来','Connect the notes'),
      reason:tr('第 '+(i+1)+' 个音占 '+beats(n.span)+' 拍。让它'+(shorten?'提前':'晚')+size+'松开，'+(last?'改变收尾的余韵。':'后面的音仍在原拍进入。'),
        'Release note '+(i+1)+' '+size+(shorten?' earlier':' later')+(last?' to change how the phrase ends.':'. The next note stays on the same beat.')),
      start:i,remove:1,notes:[changed]
    };
  }

  function answer(notes,rows){
    const tail=notes.slice(-4), last=tail.at(-1), before=tail.at(-2);
    // Restate the rhythm, turn the latest contour around, then sustain a landing.
    const dir=before && last.p!==before.p?Math.sign(before.p-last.p):last.p>=rows[Math.floor(rows.length/2)]?-1:1;
    const result=[];
    let p=last.p;
    for(let i=0;i<4;i++){
      const source=tail[i%tail.length];
      const target=i===3?tail[0].p:p+(i===2?-dir:dir)*2;
      p=nextPitch(rows,p,target,i===1?last.p:undefined);
      result.push(note(p,clamp(source.span,.25,2),i===3 ? .96 : .8));
    }
    result[3]=note(p,Math.max(1.5,result[3].span,result[2].span),.96);
    const first=result[0].p;
    const change=first===last.p?tr('延续尾音','repeat the last pitch'):first>last.p?tr('往上走','step up'):tr('往下走','step down');
    const rhythm=tail.length>1?tr('沿用末尾 '+tail.length+' 个音的节奏感，','Echo the rhythm of the last '+tail.length+' notes. First '):tr('接着第一个音，','After the first note, ');
    const duration=beats(result[3].span);
    return {title:tr('接一句回应','Answer the phrase'),
      reason:tr(rhythm+'先'+change+'，最后一个音拉到 '+duration+' 拍。',rhythm+change+', then hold the final note for '+phraseCount(duration,'beat')+'.'),
      start:notes.length,remove:0,notes:result};
  }

  function suggest(notes,rows,selected){
    const a=pitches(rows);
    if(!notes.length){
      const opening=up=>{
        const line=random(a).slice(0,4);
        const steps=[...a];
        if(!up)steps.reverse();
        const start=Math.max(0,Math.floor((a.length-4)/2));
        return line.map((n,i)=>({...n,p:steps[Math.min(steps.length-1,start+i)]}));
      };
      return [
        {title:tr('从低处起步','Start low'),reason:tr('先试四个由低到高的音，听听哪个音适合当开头。','Try four rising notes and listen for a good starting pitch.'),start:0,remove:0,notes:opening(true)},
        {title:tr('从高处落下','Start high'),reason:tr('用四个音往下走，试试另一种起句。','Try opening with four descending notes.'),start:0,remove:0,notes:opening(false)}
      ];
    }
    const i=Number.isInteger(selected)&&selected>=0&&selected<notes.length?selected:notes.length-1;
    return [pitchTip(notes,a,i),spaceTip(notes,a,i),answer(notes,a)].filter(Boolean);
  }
  return {suggest,random};
})();

// These actions are only triggered by the user opening the inspiration panel.
function leaveIdeas(){
  stopRandom();endSnippet();
  randomSession=null;arrangement=null;md.classList.remove('ideasDialog');
}
const mini=(html='')=>'<svg class="mini" aria-hidden="true" viewBox="0 0 340 64" preserveAspectRatio="none">'+html+'</svg>';
function ideaTabs(active){
  return '<div class="ideaTabs"><button id="tips" aria-pressed="'+(active==='tips')+'">'+tr('修改与续写','Suggestions')+'</button>'+
         '<button id="arrange" aria-pressed="'+(active==='arrange')+'">'+tr('全曲改写','Arrange')+'</button>'+
         '<button id="roll" aria-pressed="'+(active==='roll')+'">'+tr('随机漫游','Random')+'</button></div>';
}
// A listening draft lives only while the inspiration dialog is open.
// The editor, its seek position and undo history are untouched until adoption.
let arrangement=null;
const arrangements=localized({
  motif:['保留节奏','沿用每个音的起点和长短，换一条旋律，让各声部在重拍上相合。'],
  groove:['加点切分','让部分音提前或晚一点进入，缩短尾音，给乐器之间留出空隙。'],
  harmony:['改换和声','换一组和弦走向，重新安排各声部的音高和长短。']
},{
  motif:['Melody','Keep the timing and length of each note. Change the pitches so the parts harmonize on strong beats.'],
  groove:['Groove','Shift some notes off the beat and shorten their tails to leave space between parts.'],
  harmony:['Harmony','Try a new chord progression and adjust pitch and duration in each part.']
});
function drawPhrase(part,color,beats){
  const factor=340/beats,marks=[];
  const stride=Math.max(1,Math.ceil(part.notes.length/400));
  let at=part.offset||0;
  for(const [j,n] of part.notes.entries()){
    if(j%stride===0){
      marks.push('<rect x="'+(at*factor).toFixed(2)+'" y="'+(5+(74-n.p)*2.15).toFixed(2)+
        '" width="'+Math.max(1,n.len*factor-.6).toFixed(2)+'" height="3.8" rx="1"/>');
    }
    at+=n.span;
  }
  return '<g fill="'+color+'">'+marks.join('')+'</g>';
}
function arrangeView(){
  stopRandom();endSnippet();
  box.innerHTML=ideaTabs('arrange');
  bind('tips',showTips);bind('roll',()=>randomView(true));
  md.scrollTop=0;
  const indices=song.parts.map((_,i)=>i).filter(i=>!isDrum(song.parts[i])&&song.parts[i].notes.length);
  const silent=i=>song.parts[i].muted||song.parts[i].volume===0;
  if(!indices.length){
    box.insertAdjacentHTML('beforeend','<p>'+tr('先写一句旋律，再让所有乐器一起变化。','Write a phrase first, then try variations across all parts.')+'</p><button id="starter" class="plain">'+tr('试试灵感开头','Try a suggested opening')+'</button>');
    bind('starter',showTips);return;
  }
  const audible=indices.some(i=>!silent(i));
  const start=position<totalTime-.005?position:0;
  const state=arrangement??={style:'motif',draft:null,selected:new Set(indices),time:start,cue:start,playing:null};
  const beats=totalTime*song.bpm/60;
  box.insertAdjacentHTML('beforeend',
    '<div id="arrangeStyles">'+Object.entries(arrangements).map(([id,[name]])=>
      '<button data-style="'+id+'" id="style-'+id+'">'+name+'</button>').join('')+'</div>'+
    '<p id="arrangeExplain"></p>'+
    '<div class="arrangeHead"><b id="arrangeCount"></b><button id="selectParts"></button></div>'+
    '<div id="arrangeRows">'+indices.map(i=>'<div class="arrangeRow" style="--voice:'+paint(i)+'">'+
      '<label><input id="vary'+i+'" type="checkbox" aria-label="'+tr('改写 ','Vary part ')+suffix(i)+'"><span>'+toneNames[song.parts[i].tone]+
      (silent(i)?'<small>'+tr('静音','Muted')+'</small>':'')+'</span></label>'+
      '<div class="variantGrid"><svg viewBox="0 0 340 42" preserveAspectRatio="none" aria-hidden="true">'+
      drawPhrase(song.parts[i],'#c9beaf',beats)+'<g id="newNotes'+i+'"></g></svg></div>'+
      '<button id="grab'+i+'" aria-label="'+tr('复制改写后的 ','Copy variation for part ')+suffix(i)+'" title="'+tr('复制这一轨的改写','Copy this variation')+'">'+icon('copy')+'</button></div>').join('')+
    '</div><div id="arrangeHint" role="status"></div>'+
    '<div class="arrangePosition"><output id="arrangeAt"></output><input type="range" min="0" max="'+totalTime+'" step="any" id="arrangeSeek" aria-label="'+tr('拖动合奏试听位置','Seek in arrangement preview')+'"><span>'+timerLabel(totalTime)+'</span></div>'+
    '<div id="compare"><button id="listenSource" class="plain"></button><button id="listenDraft" class="plain"></button></div>'+
    '<div class="dialogActions"><button class="plain" id="anotherDraft">'+tr('换一版','Try again')+'</button><button class="primary" id="adoptDraft"></button></div>');
  const slider=$('arrangeSeek'),rows=$('arrangeRows'),clock=$('arrangeAt');
  function updateClock(value){
    state.time=clamp(value,0,totalTime);
    slider.value=state.time;
    clock.textContent=timerLabel(state.time);
    rows.style.setProperty('--time',100*state.time/totalTime+'%');
  }
  const previewSong=()=>({...song,parts:song.parts.map((p,i)=>state.selected.has(i)?state.draft.parts[i]:p)});
  function controls(){
    for(const [id,label] of [['listenSource',tr('听原曲','Original')],['listenDraft',tr('听改写','Variation')]]){
      const button=$(id),active=state.playing===id;
      button.innerHTML=icon(active?'pause':'play')+(active?tr('暂停','Pause'):label);
      button.setAttribute('aria-pressed',active);
      button.disabled=!audible||(id==='listenDraft'&&!state.selected.size);
    }
  }
  function listen(id){
    const same=state.playing===id;
    endSnippet();
    if(!id||same||!audible||id==='listenDraft'&&!state.selected.size)return;
    const source=id==='listenSource'?song:previewSong();
    if(state.time>=totalTime-.001)updateClock(0);
    state.playing=id;controls();
    const finish=()=>{state.playing=null;stopSnippet=null;controls()};
    const halt=Music.run(source,{from:state.time,rate,metronome:()=>metronome,
      show:updateClock,done:()=>{finish();updateClock(state.cue)}});
    stopSnippet=()=>{halt();finish()};
  }
  function paintDraft(){
    const all=state.selected.size===indices.length;
    $('arrangeExplain').textContent=arrangements[state.style][1];
    for(const b of $('arrangeStyles').children)b.setAttribute('aria-pressed',b.dataset.style===state.style);
    const count=state.selected.size+' / '+indices.length;
    $('arrangeCount').textContent=tr('改写 '+count+' 个声部','Parts · '+count);
    $('selectParts').textContent=all?tr('取消全选','Deselect all'):tr('全选','Select all');
    $('adoptDraft').textContent=all?tr('一键采纳全曲','Apply all'):tr('采纳所选声部','Apply selected');
    $('adoptDraft').disabled=!state.selected.size;
    for(const i of indices){
      const checked=state.selected.has(i);
      $('vary'+i).checked=checked;
      $('newNotes'+i).innerHTML=checked?drawPhrase(state.draft.parts[i],paint(i),beats):'';
      $('grab'+i).disabled=!checked;
    }
    const note=indices.length<song.parts.length?tr('空轨不变。',' Empty parts stay empty.'):'';
    $('arrangeHint').textContent=audible?
      tr('灰色是原曲，彩色是改写。取消勾选可保留原声部。','Gray shows the original. Color shows the variation. Uncheck a part to keep it as written.')+note:
      tr('当前全部静音，可返回乐器栏打开声音。','All parts are silent. Unmute a part or raise its volume in the instrument panel.');
    updateClock(state.time);controls();
  }
  function refresh(action){
    const playingBefore=state.playing;
    endSnippet();action();paintDraft();
    if(playingBefore)listen(playingBefore);
  }
  function generate(style){
    const previous=state.draft;
    state.style=style;
    for(let tries=0;tries<6;tries++){
      state.draft=Variation.rewrite(song,style,Math.floor(Math.random()*4294967296));
      if(!previous||indices.some(i=>state.draft.parts[i].notes.some((n,j)=>{
        const last=previous.parts[i].notes[j];
        return last.p!==n.p||last.span!==n.span||last.len!==n.len;
      })))break;
    }
  }
  for(const b of $('arrangeStyles').children)b.onclick=()=>{
    if(state.style!==b.dataset.style)refresh(()=>generate(b.dataset.style));
  };
  for(const i of indices){
    $('vary'+i).onchange=e=>refresh(()=>{if(e.target.checked)state.selected.add(i);else state.selected.delete(i)});
    bind('grab'+i,()=>{
      rememberNotes(state.draft.parts[i].notes);
      $('arrangeHint').textContent=tr('已复制 '+suffix(i)+' 的改写，可粘贴到任一声部。','Copied the variation for '+suffix(i)+'. Paste it into any part.');
    });
  }
  bind('selectParts',()=>refresh(()=>{state.selected=new Set(state.selected.size===indices.length?[]:indices)}));
  for(const id of ['listenSource','listenDraft'])bind(id,()=>listen(id));
  let seeking=null;
  slider.oninput=()=>{
    const value=+slider.value;
    if(state.playing){seeking=state.playing;endSnippet()}
    updateClock(value);state.cue=value>=totalTime-.001?0:value;
  };
  slider.onchange=()=>{if(seeking){listen(seeking);seeking=null}};
  bind('anotherDraft',()=>refresh(()=>generate(state.style)));
  bind('adoptDraft',()=>{
    const count=state.selected.size;
    if(!count)return;
    const next=previewSong();
    close();
    commit(()=>{
      song.parts=next.parts;
      tapped=false;mode='find';stacked=song.parts.length>1;
      reveal(selected);emptyPitch=song.parts[song.active].notes[selected]?.p??67;
    },true,true,'全曲改写前'); // Stable checkpoint key. Versions localizes it for display.
    notice(tr('已改写 '+count+' 个声部，可一次撤销','Updated '+phraseCount(count,'part')+'. Undo restores the original.'));
  });
  if(!state.draft)generate(state.style);
  paintDraft();
}

function showTips(){
  stopRandom();endSnippet();
  const ideas=Ideas.suggest(track.notes,useRows(),selected);
  const hint=track.notes.length?tr('选中第 '+(selected+1)+' 个音','Note '+(selected+1)+' selected'):tr('试试这两个开头','Try these openings');
  box.innerHTML=ideaTabs('tips')+'<p class="subtle">'+toneNames[track.tone]+' · '+hint+'</p>'+
    ideas.map((tip,i)=>{
      const left=track.notes.slice(Math.max(tip.start-3,0),tip.start);
      const preview=left.concat(tip.notes,track.notes.slice(tip.start+tip.remove,tip.start+tip.remove+3));
      return '<section class="tip"><h3>'+tip.title+'</h3><p>'+tip.reason+'</p>'+
      mini(spark(preview,left.length,left.length+tip.notes.length-1,-1,340,64))+
      '<div class="tipButtons">'+(track.notes.length?'<button id="orig'+i+'">'+tr('听原句','Original')+'</button>':'')+
      '<button id="try'+i+'">'+tr('听示例','Preview')+'</button><button id="keep'+i+'">'+tr('复制','Copy')+'</button>'+
      '<button class="primary" id="apply'+i+'">'+(tip.remove?tr('采纳','Apply'):tr('采纳并续写','Append'))+'</button></div></section>';
    }).join('');
  bind('roll',()=>randomView(true));bind('arrange',arrangeView);
  ideas.forEach((tip,i)=>{
    const before=track.notes.slice(Math.max(tip.start-3,0),tip.start);
    const after=track.notes.slice(tip.start+tip.remove,tip.start+tip.remove+3);
    const preview=before.concat(tip.notes,after);
    if($('orig'+i))bind('orig'+i,()=>audition(before.concat(track.notes.slice(tip.start,tip.start+tip.remove),after),$('orig'+i)));
    bind('try'+i,()=>audition(preview,$('try'+i)));
    bind('keep'+i,()=>{rememberNotes(tip.notes);$('keep'+i).textContent=tr('已复制','Copied')});
    bind('apply'+i,()=>{close();insertClip(tip.notes,tip.start,tip.remove);notice(tr('已采纳，可撤销','Applied. You can undo this change.'))});
  });
  md.scrollTop=0;
}
bind('idea',()=>{
  if(drag||record)return;
  modal(tr('灵感','Ideas'),'',leaveIdeas);md.classList.add('ideasDialog');
  showTips();
});
function randomView(start=false){
  endSnippet();stopRandom();
  if(!randomSession)randomSession={history:[],pending:[],events:[],timer:0};
  box.innerHTML=ideaTabs('roll')+
    '<div class="wander"><h3>'+toneNames[track.tone]+' · '+song.bpm+' BPM</h3><p id="wanderStatus"></p>'+mini()+
    '<p>'+tr('旋律会一直接着写。听到喜欢的部分，点「采纳」回选任意一段。','The melody keeps going until you pause. Choose Keep to select any passage you heard.')+'</p></div>'+
    '<div class="dialogActions"><button id="runRoll" class="plain"></button><button id="take" class="primary">'+tr('采纳','Keep')+'</button></div>';
  bind('tips',showTips);bind('arrange',arrangeView);
  bind('runRoll',()=>{if(randomSession.timer){stopRandom();renderRoll()}else beginRoll()});
  bind('take',()=>{stopRandom();pickTake()});
  md.scrollTop=0;renderRoll();if(start)beginRoll();
}
function renderRoll(){
  const r=randomSession;
  if(!r||!$('wanderStatus'))return;
  const n=r.history.length,now=r.history.slice(-18);
  $('wanderStatus').textContent=(r.timer?tr('正在播放','Playing'):tr('已暂停','Paused'))+' · '+tr('已听 '+n+' 个音',phraseCount(n)+' played');
  box.querySelector('.mini').innerHTML=spark(now,0,now.length-1,now.length-1,340,64);
  $('take').disabled=!n;$('runRoll').textContent=r.timer?tr('暂停','Pause'):tr('继续播放','Resume');
}
function collectPlayed(r){
  const now=r.context.currentTime;
  let changed=false;
  for(const e of r.events){
    if(!e.heard&&e.when<=now){r.history.push(e.n);e.heard=true;changed=true}
  }
  r.events=r.events.filter(e=>!e.heard||e.off+.42>now);
  if(changed)renderRoll();
}
function beginRoll(){
  endSnippet();
  const r=randomSession;if(!r||r.timer)return;
  const c=r.context=Music.wake();if(!c)return;r.next=c.currentTime+.02;
  const pump=()=>{
    if(!r.timer)return;
    collectPlayed(r);
    if(r.next<c.currentTime-.03)r.next=c.currentTime+.006;
    while(r.next<c.currentTime+.17){
      if(!r.pending.length)r.pending=Ideas.random(useRows(),r.history.slice(-8));
      const n=r.pending.shift(),unit=60/song.bpm;
      const when=r.next,off=when+n.len*unit;
      const voice=HumVoice.play(c,c.destination,Music.freqNote(n,track),when,track.tone);
      voice.stop(off);r.events.push({voice,n,when,off,heard:false});r.next+=n.span*unit;
    }
  };
  r.timer=setInterval(pump,32);pump();renderRoll();
}
function stopRandom(){
  const r=randomSession;if(!r?.timer)return;
  clearInterval(r.timer);r.timer=0;collectPlayed(r);
  for(const e of r.events)e.voice.stop(r.context.currentTime);
  r.pending=r.events.filter(e=>!e.heard).map(e=>e.n).concat(r.pending);
  r.events=[];
}
function pickTake(){
  endSnippet();
  const notes=randomSession.history,n=notes.length;
  if(!n){randomView();return}
  let a=Math.max(0,n-8),b=n-1;
  box.innerHTML='<h3>'+tr('保留哪一段？','Which passage should we keep?')+'</h3><p>'+
    tr('已听过的 '+n+' 个音都在这里。拖动两端选段，或直接输入音符编号。','You heard '+phraseCount(n)+'. Drag the sliders or enter note numbers to select a passage.')+'</p>'+
    '<div id="takeGraphic">'+mini()+'</div>'+
    [tr('开始','Start'),tr('结束','End')].map((v,k)=>'<label class="bound">'+v+
      '<input type="range" id="r'+k+'" min="1" max="'+n+'" step="1" aria-label="'+tr('拖动'+v+'音符',v+' note')+'">'+
      '<input type="number" class="narrow" id="n'+k+'" min="1" max="'+n+'" step="1" aria-label="'+tr(v+'音符编号',v+' note number')+'"></label>').join('')+
    '<div class="shortcuts"><button id="last4">'+tr('最近 4 音','Last 4')+'</button><button id="last8">'+tr('最近 8 音','Last 8')+'</button><button id="allTake">'+tr('选全部','Select all')+'</button></div>'+
    '<p id="takeLabel"></p><div class="tipButtons"><button id="testTake">'+tr('试听选段','Preview')+'</button><button id="copyTake"></button><button class="primary" id="join">'+tr('加到末尾','Append')+'</button></div>'+
    '<button class="plain" id="continueRoll">'+tr('继续随机播放','Resume random playback')+'</button>';
  const chosenTake=()=>notes.slice(a,b+1);
  const update=()=>{
    endSnippet();
    $('r0').value=$('n0').value=a+1;$('r1').value=$('n1').value=b+1;
    $('copyTake').textContent=tr('复制','Copy');
    const beats=chosenTake().reduce((t,v)=>t+v.span,0);
    const seconds=(beats*60/song.bpm).toFixed(1);
    $('takeLabel').textContent=tr('第 '+(a+1)+' 至 '+(b+1)+' 个音 · 共 '+(b-a+1)+' 个音 · '+seconds+' 秒',
      (a===b?'Note '+(a+1):'Notes '+(a+1)+'–'+(b+1)+' · '+phraseCount(b-a+1))+' · '+seconds+' s');
    box.querySelector('.mini').innerHTML='<rect x="'+(a/n*340)+'" y="0" width="'+((b-a+1)/n*340)+'" height="64" fill="'+paint(song.active)+'16"/>'+spark(notes,a,b,-1,340,64);
  };
  for(const k of [0,1]){
    const change=e=>{
      const v=clamp(Math.round(+e.target.value||1)-1,0,n-1);
      if(k===0){a=v;b=Math.max(a,b)}else{b=v;a=Math.min(a,b)}
      update();
    };
    $('r'+k).oninput=change;$('n'+k).onchange=change;
  }
  bind('testTake',()=>audition(chosenTake(),$('testTake')));
  bind('copyTake',()=>{rememberNotes(chosenTake());$('copyTake').textContent=tr('已复制','Copied')});
  bind('join',()=>{
    const chunk=chosenTake();close();
    insertClip(chunk,track.notes.length);notice(tr('已加入 '+chunk.length+' 个音，可撤销','Added '+phraseCount(chunk.length)+'. You can undo this change.'));
  });
  bind('continueRoll',()=>randomView(true));
  for(const k of [4,8])bind('last'+k,()=>{a=Math.max(n-k,0);b=n-1;update()});
  bind('allTake',()=>{a=0;b=n-1;update()});update();md.scrollTop=0;
}

// The starts arrays include the end of each part. A hit before its offset
// returns -1, and a hit in the blank tail returns the append index.
function scoreColumn(starts, beat) {
  let lo = -1, hi = starts.length;
  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (starts[mid] <= beat + 1e-8) lo = mid;
    else hi = mid;
  }
  return lo;
}

function followTime(beat) {
  if (!grid.ensemble || drag) return;
  const span = grid.span;
  if (beat < scrollPos || beat > scrollPos + span - .08) {
    scrollPos = clamp(beat - span * .2, 0, grid.max);
  }
}

function stackedHit(x, y) {
  const hit = {x, y, idx:-1};
  if (!grid.ensemble || x < grid.left - 13 || x > grid.right + 13) return hit;
  const beat = scrollPos + (x - grid.left) / grid.dx;
  // The centre belongs to the foreground part. The outer ring selects
  // a coincident voice without moving either dot off its real pitch.
  let best = grid.radius + 5, choice = null;
  for (const group of grid.groups) {
    const q = group.at(-1);
    const dist = Math.hypot(x - q.x, y - q.y);
    if (dist > best || q.x < grid.left - .01 || q.x > grid.right + .01) continue;
    best = dist;
    choice = q;
    if (group.length > 1 && dist > grid.radius + .8) {
      const turn = Math.atan2(y - q.y, x - q.x) / (Math.PI * 2);
      choice = group[Math.floor(((turn + 1) % 1) * (group.length - 1))];
    }
  }
  if (choice) {
    if (choice.part === song.active) hit.idx = choice.i;
    else hit.other = {part:choice.part, i:choice.i};
  } else if (x >= grid.left && x <= grid.right) {
    hit.idx = scoreColumn(times, beat);
  }
  return hit;
}

function drawAll() {
  const w = graph.clientWidth, h = graph.clientHeight;
  if (!w || !h) return;
  const small = w < 580, left = showNames ? 55 : small ? 36 : 43, right = w - 17;
  const top = 25, bottom = h - 40, dy = (bottom - top) / (ensembleMax - ensembleMin);
  const rows = useRows(), span = clamp(Math.floor((right-left) / (small ? 38 : 92)), 4, 10);
  const dx = (right-left) / span, radius = clamp(dx * .155, 5.4, small ? 6.6 : 8.3);
  const ghost = drag?.kind === 'edit' && !drag.cancelled;
  const adding = ghost && drag.add;
  const extent = Math.max(span, totalTime * song.bpm / 60, times.at(-1) + 1);
  const max = extent - span;
  const current = song.active, ink = paint(current), grey = '#786f62', paper = '#fdfaf2';
  const active = ghost ? drag.idx : playing >= 0 ? playing : selected;
  const end = times.at(-1), n = track.notes.length;
  if (follow !== null && !drag) {
    const i = clamp(follow, 0, n);
    const start = times[i], until = i >= n - 1 ? end + 1 : times[i+1];
    if (start < scrollPos) scrollPos = start - .75;
    else if (until > scrollPos + span) scrollPos = Math.min(start, until - span);
  }
  follow = null;
  scrollPos = clamp(scrollPos, 0, max);
  const xFor = beat => left + (beat - scrollPos) * dx;
  const yFor = midi => bottom - (midi - ensembleMin) * dy;
  const shift = Music.freqNote({p:0}, track);
  const order = song.parts.map((_, i) => i).filter(i => i !== current).concat(current);
  const groups = new Map(), layers = [];
  // Include the neighbours just outside the window for continuous contours.
  for (const part of order) {
    const t = song.parts[part], starts = allStarts[part], front = part === current;
    if (isDrum(t)) continue;
    const points = [], color = paint(part), muted = t.muted || !t.volume;
    const count = t.notes.length + (front && adding ? 1 : 0);
    for (let i = Math.max(0, scoreColumn(starts, scrollPos) - 1); i < count; i++) {
      const note = t.notes[i] || baseNote(drag.p);
      const p = front && ghost && i === drag.idx ? drag.p : note.p;
      const midi = Music.freqNote({p}, t), x = xFor(starts[i]), y = yFor(midi);
      const q = {x, x0:x, y, p, i, part, size:note.span*dx, length:note.len*dx, color, muted};
      points.push(q);
      const key = starts[i].toFixed(6) + '/' + midi;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(q);
      if (x > right + 14) break;
    }
    layers.push({points, color, front, muted, part});
  }
  const points = layers.at(-1).points, hot = points.find(q => q.i === active);
  $('blank').hidden = !!(totalTime || adding || times[0]);
  const out = [];
  const line = (a,b,c,d,color,width=1,dash='') => out.push(
    '<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>');
  const text = (x,y,s,color,sz=12) => out.push(
    '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-family="Mono,monospace" font-size="'+sz+'">'+s+'</text>');
  const rect = (x,y,width,height,color) => out.push(
    '<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+color+'"/>');
  const dot = (q,r,fill,stroke,width=1) => out.push(
    '<circle cx="'+q.x+'" cy="'+q.y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>');
  const clip = '<g clip-path="url(#scoreClip)">';
  out.push('<defs><clipPath id="scoreClip"><rect x="'+left+'" width="'+(right-left)+'" height="'+h+'"/></clipPath></defs>',clip);
  song.parts.forEach((p,k)=>{
    if(!isDrum(p))return;
    const starts=allStarts[k];
    for(let i=Math.max(0,scoreColumn(starts,scrollPos));i<p.notes.length&&starts[i]<scrollPos+span;i++){
      const n=p.notes[i];
      if(n.hits.length)rect(xFor(starts[i]),bottom+3,2,n.accents.length?10:6,paint(k)+(p.muted||!p.volume?'55':'bb'));
    }
  });
  if (hot) rect(hot.x, 0, hot.size, h-25, ink+'10');
  if (hover >= 0 && !running && !drag && hover <= n) {
    rect(xFor(times[hover]), 0, (track.notes[hover]?.span || 1)*dx, h-25, ink+'13');
  }
  if (ghost) rect(left, yFor(drag.p+shift)-dy/2, right-left, dy, ink+'10');
  if (!adding) {
    const x = xFor(end);
    rect(x, 0, dx, h-25, ink+'09');
    line(x, 0, x, h-25, ink+'af', 1, '4 4');
    text(x+dx/2, 16, '+', ink, 19);
  }
  out.push('</g>');
  for (let b = Math.ceil(scrollPos); b < scrollPos + span; b++) {
    const x = xFor(b), downbeat = b % 4 === 0;
    line(x, 0, x, h-25, downbeat ? '#c4bbab' : '#d9d1c4', .95, downbeat ? '' : '3 4');
    text(x, h-9, fmt(b+1), downbeat ? '#39332c' : grey, b > 998 ? 10 : small ? 11 : 12);
  }
  // Label the octave anchors, plus editable rows when space permits.
  const labels = [];
  const labelRow = p => {
    const y = yFor(p);
    if (labels.some(prev => Math.abs(prev-y)<14)) return;
    labels.push(y);
    text((left-10)/2, y+4, pitchName(p), hot?.y === y ? ink : grey, 11);
  };
  if (showNames && hot) labelRow(hot.p+shift);
  for (let p=ensembleMin; p<=ensembleMax; p++) {
    const octave = p % 12 === 0, editable = rows.includes(p-shift);
    if (octave || editable || p===ensembleMin || p===ensembleMax)
      line(left,yFor(p),right,yFor(p),octave ? '#c7bba9' : '#ded7ca',octave ? 1 : .8);
    if (octave) labelRow(p);
    else if (editable) line(left-6,yFor(p),left-2,yFor(p),'#998d7e');
  }
  if (showNames) rows.forEach(p=>labelRow(p+shift));
  out.push(clip);
  for (const {points:list,color,front,muted} of layers) {
    if (!list.length) continue;
    out.push('<g opacity="'+(muted ? .25 : front ? 1 : .83)+'">');
    const d = list.map((q,i)=>(i ? 'L' : 'M')+q.x+','+q.y).join(' ');
    out.push('<path d="'+d+'" stroke="'+color+'" fill="none" stroke-dasharray="4 4" stroke-width="'+(front?1.6:1.3)+'" opacity=".76"/>');
    for (const q of list) line(q.x,q.y,q.x+q.length,q.y,color+'70',front ? 5 : 4);
    out.push('</g>');
  }
  out.push('</g>');
  if (hot && !running && !seekDrag && playing < 0 && hot.x >= left && hot.x <= right) {
    line(hot.x,0,hot.x,h-25,ink+'91',1);
    out.push('<path fill="'+ink+'" d="M'+(hot.x-5)+' 0h10l-5 8z"/>');
  }
  // On unison notes let each underlying voice own a segment of the ring.
  const visible = [...groups.values()].filter(g => g.at(-1).x>=left-.01 && g.at(-1).x<=right+.01);
  visible.sort((a,b)=>Number(a.at(-1).part===current)-Number(b.at(-1).part===current));
  for (const group of visible) {
    const q = group.at(-1), front = q.part===current;
    const r = front ? radius : radius*.85, others = group.length-1;
    if (q === hot) dot(q,r+5,paper,ink,1.1);
    dot(q,r+1.2,paper,paper);
    dot(q,r,q.muted ? paper : q.color,q.color,q.muted ? 1.8 : .5);
    for (let k=0;k<others;k++) {
      const v=group[k], gap = others===1 ? 0 : .035;
      const step = 2*Math.PI/others, a = k*step+gap, b = (k+1)*step-gap;
      const rr = radius+3.1, color = v.color+(v.muted?'66':'');
      if (others===1) dot(q,rr,'none',color,2.5);
      else out.push('<path d="M'+(q.x+rr*Math.cos(a))+' '+(q.y+rr*Math.sin(a))+' A'+rr+' '+rr+' 0 0 1 '+(q.x+rr*Math.cos(b))+' '+(q.y+rr*Math.sin(b))+'" fill="none" stroke="'+color+'" stroke-width="2.7"/>');
    }
  }
  out.push('<path id="playhead" stroke="#403931" fill="#403931" stroke-width="1.3" opacity=".8"/>');
  if (max>0) {
    const width=Math.max(15,(right-left)*span/extent);
    rect(left,h-3,right-left,3,'#e4ddcd');
    rect(left+scrollPos/max*(right-left-width),h-3,width,3,'#a67b68');
  }
  grid={ensemble:true,w,h,left,right,top,bottom,dx,dy,rows,points,max,span,radius,groups:visible,origin:scrollPos};
  $('score').innerHTML=out.join('');
  moveAllHead();
}

function moveAllHead() {
  if (!grid.ensemble) return;
  if (grid.origin !== scrollPos) return drawAll();
  const beat=position*song.bpm/60, x=grid.left+(beat-scrollPos)*grid.dx;
  const visible=(running || seekDrag || playing>=0 || position>0) && drag?.kind!=='edit' &&
    x>=grid.left && x<=grid.right;
  $('playhead')?.setAttribute('d',visible ? 'M'+x+' 0V'+(grid.h-24)+' M'+(x-5)+' 0h10l-5 7z' : '');
}

function pair(id){return '<div class="pair"><button aria-label="'+tr('减少','Decrease')+'" id="'+id+'Dec">−</button><output id="'+id+'Val"></output><button aria-label="'+tr('增加','Increase')+'" id="'+id+'Inc">＋</button></div>'}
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
  modal(tr('找音设置','Pitch settings'),options(scaleNames,scale,'scales')+'<p id="scaleInfo"></p><label class="check"><input id="labels" type="checkbox">'+tr('在左侧显示音名','Show note names on the left')+'</label><b>'+tr('当前声部升降调','Transpose this part')+'</b>'+pair('pitch')+'<p>'+tr('每次调整半音，保持旋律的起伏不变。','Move all notes up or down in semitones.')+'</p>'+done());
  const info=()=>{$('scaleInfo').textContent=({simple:tr('音的选择更少，适合随手试。','Try a smaller set of notes to get started.'),natural:tr('用白键上的音，适合大多数简单旋律。','Use the white keys for simple melodies.'),all:tr('加上黑键，找更细微的音高差。','Include black keys for smaller pitch changes.')})[scale]+tr(' 已写下的音会保留。',' Existing notes stay in place.')};
  $('labels').checked=showNames;info();
  choose('scales',x=>{scale=x;info()});
  pairFn('pitch',1,shift,-12,12,v=>(v>0?'+':'')+v,v=>{shift=v;Music.hear(track.notes[selected]||baseNote(60),{...track,shift})});
  bind('done',()=>{showNames=$('labels').checked;close();
    if(shift!==track.shift||scale!==track.scale)commit(()=>Object.assign(track,{shift,scale}));
    else{storeLocally();render()}
  })
});
// Estimate from the selected performance, never from note lengths or release tails.
// Changing the reference pulse is separate from changing the speed of the music.
let pulseHintKey='',lastPulseHint=null;
function pulseHint(){
  const key=revision+'-'+song.active;
  if(pulseHintKey!==key){lastPulseHint=Tempo.estimate(song);pulseHintKey=key}
  return lastPulseHint;
}
function tempoDialog(fromAlignment=false){
  if(!canEdit())return;
  const current=song.bpm, resume=!!running, again=!!freeStop, has=!!noteCount(song);
  const hint=pulseHint(), chosenRange=range?.slice();
  let value=fromAlignment&&hint?hint.bpm:current,taps=[],lockTime=has;
  const useHint=hint?.grid?tr('匹配鼓组','Match drums'):tr('采用推荐','Use estimate');
  const recommendation=hint?
    '<div id="reference"><div><b>'+(hint.grid?tr('鼓组 ','Drums '):tr('推荐 ','Suggested '))+hint.bpm+' BPM</b><small>'+
    (hint.grid?tr('按每拍 4 格计算。整曲变速可一起调整鼓点。','Four steps per beat. Use Change speed to change the drum tempo too.'):
      tr('根据当前声部的 '+hint.count+' 个起音估算','Based on '+hint.count+' note starts in this part')+(hint.confidence==='low'?tr('，仅供参考',' (rough estimate)'):''))+
    '</small></div><button id="useTempo" class="plain">'+useHint+'</button></div>':
    '<p id="noHint">'+(isDrum()?tr('鼓组速度超出了节拍器范围。','Drum tempo is outside the metronome range.'):
      track.notes.length<4?tr('在当前声部敲出至少 4 个音，就能估算速度。','Tap at least 4 notes in this part to estimate the tempo.'):tr('这段节奏较自由，试试跟着心里的拍子点几下。','The timing varies. Tap along to set the beat.'))+'</p>';
  modal(tr('速度与节拍器','Tempo and metronome'),
    (has?options({keep:tr('保持原速','Keep timing'),speed:tr('整曲变速','Change speed')},'keep','speedMode'):'')+
    recommendation+pair('speed')+
    '<input id="speed" type="range" min="40" max="220" aria-label="'+tr('每分钟拍数','Beats per minute')+'">'+
    '<div class="speedTools"><button id="tapSpeed" class="plain">'+tr('手动打拍','Tap tempo')+'</button><button id="resetSpeed" class="plain">'+tr('还原 ','Reset to ')+current+' BPM</button></div>'+
    '<p id="tempoEffect"></p>'+
    (has?'<div id="testPulse" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'+
      '<button class="plain" id="testTempo">'+icon('play')+tr('带节拍器试听','Preview with metronome')+'</button>':'')+
    '<button class="primary" id="done">'+(fromAlignment?tr('完成，返回对拍','Done and return to Align'):tr('完成','Done'))+'</button>',
    endSnippet);
  function describe(){
    const time=totalTime*(lockTime?1:current/value);
    $('tempoEffect').textContent=!has?tr('设置新作品的起始速度。','Choose a starting tempo for this project.'):lockTime?
      tr('只换节拍器和拍线。所有声部的起音和音长不变，全曲 '+time.toFixed(2)+' 秒。','Only the metronome and grid change. All notes keep their timing. Total length stays at '+time.toFixed(2)+' s.'):
      tr('所有声部一起变速。全曲从 '+totalTime.toFixed(2)+' 秒变为 '+time.toFixed(2)+' 秒。','All parts change speed together. Total length goes from '+totalTime.toFixed(2)+' s to '+time.toFixed(2)+' s.');
    $('resetSpeed').disabled=value===current;
    if(hint){
      const picked=value===hint.bpm&&(lockTime||!has);
      $('useTempo').textContent=picked?tr('已选用','In use'):useHint;
      $('useTempo').disabled=picked;
    }
    if(has)for(const b of $('speedMode').children)b.setAttribute('aria-pressed',b.dataset.val===(lockTime?'keep':'speed'));
  }
  function set(v,keepTaps=false){
    endSnippet();
    if(!keepTaps){taps=[];$('tapSpeed').textContent=tr('手动打拍','Tap tempo')}
    value=v;$('speed').value=v;setPair(v);describe();
  }
  const setPair=pairFn('speed',1,value,40,220,v=>v+' BPM',v=>set(v));
  $('speed').oninput=e=>set(+e.target.value);
  if(has)choose('speedMode',mode=>{lockTime=mode==='keep';set(value)});
  if(hint)bind('useTempo',()=>{lockTime=has;set(hint.bpm)});
  bind('resetSpeed',()=>set(current));
  bind('tapSpeed',()=>{
    endSnippet();
    const now=performance.now();
    if(taps.length&&now-taps.at(-1)>1850)taps=[];
    taps.push(now);if(taps.length>6)taps.shift();
    if(taps.length>1)set(clamp(Math.round(60000*(taps.length-1)/(now-taps[0])),40,220),true);
    $('tapSpeed').textContent=tr('已敲 '+taps.length+' 下',taps.length+(taps.length===1?' tap':' taps'));Music.hear({p:isDrum()?42:72},track);
  });
  const draft=()=>lockTime?Tempo.regrid(song,value):{...song,bpm:value};
  if(has)bind('testTempo',()=>{
    const s=draft(),dots=Array.from($('testPulse').children);
    // Audition at actual tempo even if transport playback is slowed down.
    listenDraft($('testTempo'),s,0,()=>true,t=>{
      const beat=t===null?-1:Math.floor(t*value/60)%4;
      dots.forEach((el,i)=>el.classList.toggle('lit',i===beat));
    },1);
  });
  set(value);
  bind('done',()=>{
    close();
    if(current!==value){
      const next=draft();
      commit(()=>{
        if(lockTime)song.parts=next.parts;
        else{position*=current/value;cue*=current/value}
        song.bpm=value;range=chosenRange;reveal(selected);
      },true,true,lockTime?'更换节拍器速度前':'整曲变速前');
      notice(lockTime?tr('节拍器 '+value+' BPM，原速不变','Metronome set to '+value+' BPM · timing unchanged'):tr('整曲已调整为 '+value+' BPM','Project speed set to '+value+' BPM'));
    }
    if(fromAlignment)timingDialog();
    else if(resume)play();
    else if(again)practice();
  });
}
bind('tempo',()=>tempoDialog());
bind('edit',()=>{
  if(isDrum()||selected<0)return;
  const n=copy(track.notes[selected]),rows=useRows();
  const idx=rows.indexOf(n.p);let gap=n.span-n.len;
  modal(tr('第 '+(selected+1)+' 个音','Note '+(selected+1)),'<b>'+tr('音高','Pitch')+'</b>'+pair('p')+'<b>'+tr('发声时长','Duration')+'</b>'+pair('dur')+'<b>'+tr('之后停顿','Rest after note')+'</b>'+pair('gap')+'<button id="duplicate" class="plain">'+tr('在后面加一个相同的音','Duplicate note')+'</button>'+done());
  pairFn('p',1,idx,0,rows.length-1,v=>label(rows[v]),v=>{n.p=rows[v];Music.hear(n,track)});
  const beatValue=v=>(+v.toFixed(2))+tr(' 拍',+v.toFixed(2)===1?' beat':' beats');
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
  modal(tr('给旋律起个名字','Name your melody'),'<input aria-label="'+tr('作品名称','Project name')+'" id="titleInput" type="text" maxlength="32" autocomplete="off">'+done());
  const input=$('titleInput');input.value=song.title;input.focus();input.select();
  function confirm(){
    let name=input.value.trim();if(!name){input.focus();return}
    close();if(name!==song.title)commit(()=>{song.title=name})
  }
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)confirm()};bind('done',confirm);
});
// Both timing modes work on drafts. Closing this panel leaves the score untouched.
function beatOnsets(part){
  const a=[part.offset||0];
  for(const note of part.notes)a.push(a.at(-1)+note.span);
  return a;
}
function canHear(s){return s.parts.some(p=>p.notes.length&&!p.muted&&p.volume>0)}
function listenDraft(button,score,from=0,click=()=>false,onTime=()=>{},previewRate=rate){
  const same=button.classList.contains('listening');
  endSnippet();
  if(same)return;
  const label=button.innerHTML;
  button.classList.add('listening');
  button.innerHTML=icon('pause')+tr('暂停','Pause');
  const finish=()=>{
    stopSnippet=null;
    button.classList.remove('listening');
    button.innerHTML=label;onTime(null);
  };
  const halt=Music.run(score,{from,rate:previewRate,metronome:click,show:onTime,done:finish});
  stopSnippet=()=>{halt();finish()};
}
function timingDialog(){
  if(!canEdit()||!totalTime)return;
  const partIndex=track.notes.length&&track.tone!=='drums'?song.active:song.parts.findIndex(p=>p.tone!=='drums'&&p.notes.length);
  if(partIndex<0)return notice(tr('鼓点已在格线上','Drums are already on the grid.'));
  const src=song.parts[partIndex], unit=60/song.bpm, ms=1000*unit;
  const region=track.notes.length&&range?chosen():null;
  const choices={...(region?{selection:tr('选段','Selection')}:{}),...(track.notes.length?{track:tr('当前声部','This part')}:{}),...(song.parts.length>1?{all:tr('全部声部','All parts')}:{})};
  let scope=region?'selection':track.notes.length?'track':'all';
  let idx=clamp(selected,0,src.notes.length-1), manual=false;
  let gridStep,amount,autoResult,manualDraft=copy(song),manualBase,manualDelta=0;
  let shown,draftStarts,windowStart,windowEnd,listenBeat,limit,refocus=true;
  const gridOptions=[[tr('整拍','1 beat'),1],[tr('半拍','½ beat'),.5],[tr('三连音','Triplet'),1/3],[tr('1/4 拍','¼ beat'),.25]];
  const starts=allStarts[partIndex];
  const original=song, hint=pulseHint();
  const offerBpm=hint&&hint.confidence!=='low'&&Math.abs(hint.bpm-song.bpm)>=3;
  modal(tr('对齐节拍','Align to beat'),
    options({auto:tr('智能对齐','Auto'),hand:tr('手动微调','Manual')},'auto','timingMode')+
    '<div id="autoSetup" class="timingSetup">'+
      (offerBpm?'<button id="checkPulse">'+tr('先试听推荐速度 ','Preview suggested tempo ')+hint.bpm+' BPM ›</button>':'')+
      (Object.keys(choices).length>1?options(choices,scope,'timingScope'):'')+
      '<div class="qLine"><b>'+tr('每格时长','Grid')+'</b><button id="suggestGrid">'+tr('恢复智能推荐','Reset to suggested')+'</button></div>'+
      options(Object.fromEntries(gridOptions.map(([name],i)=>['g'+i,name])),'','timingGrid')+
      '<div class="qLine"><label for="amount">'+tr('对齐力度','Strength')+'</label><input id="amount" type="range" min="0" max="100" step="1"><output id="percent" for="amount"></output></div>'+
      '<p id="why"></p>'+
    '</div>'+
    '<div id="handSetup" class="timingSetup" hidden>'+
      '<div class="qLine"><button id="earlierNote" class="plain" aria-label="'+tr('上一个音','Previous note')+'">'+icon('prior')+'</button>'+
      '<label id="handIndex">'+tr('第 ','Note ')+'<input id="noteIndex" type="number" aria-label="'+tr('微调第几个音','Note number')+'" min="1" max="'+src.notes.length+'">'+tr(' 个音','')+'</label>'+
      '<button id="laterNote" class="plain" aria-label="'+tr('下一个音','Next note')+'">'+icon('next')+'</button></div>'+
      '<div class="qLine"><b id="handPitch"></b><output id="handOffset" for="nudge"></output></div>'+
      '<div class="qLine"><button id="preNudge" class="plain">'+tr('提前','Earlier')+'</button><input id="nudge" type="range" aria-label="'+tr('手动调整起音毫秒数','Adjust note start in milliseconds')+'" step="1"><button id="postNudge" class="plain">'+tr('推迟','Later')+'</button></div>'+
      '<p>'+tr('拖动滑杆，或每次移动 10 毫秒。相邻音的起点不动，可连续调整多个音。','Drag the slider or nudge by 10 ms. Move as many notes as you like. Other notes stay in place.')+'</p>'+
    '</div>'+
    '<div id="timingFigure"><svg id="timingMap" viewBox="0 0 410 84" aria-label="'+tr('对齐前后起音对比','Note starts before and after alignment')+'"></svg><i id="listenLine" hidden></i></div>'+
    '<div id="timingNav" hidden>'+
      '<button id="timingPrev" aria-label="'+tr('查看前一段','Previous section')+'">'+icon('prior')+'</button>'+
      '<input id="timingSeek" type="range" min="0" step="1" aria-label="'+tr('移动节拍预览','Scroll through beats')+'" aria-controls="timingMap">'+
      '<span id="timingRange"></span>'+
      '<button id="timingNext" aria-label="'+tr('查看后一段','Next section')+'">'+icon('next')+'</button>'+
    '</div>'+
    '<div id="timingStats" role="status"></div>'+
    '<div class="qLine" id="timingChecks"><label><input type="checkbox" id="previewClick" checked>'+tr('试听带节拍器','Metronome')+'</label><label id="tailLabel"><input id="snapTail" type="checkbox">'+tr('对齐音尾','Align ends')+'</label><button id="handClear" hidden>'+tr('重置微调','Reset')+'</button></div>'+
    '<div class="qButtons"><button class="plain" id="beforeTime">'+icon('play')+tr('听原版','Before')+'</button><button class="plain" id="afterTime">'+icon('play')+tr('听调整后','After')+'</button></div>'+
    '<button class="primary" id="applyTiming">'+tr('应用调整','Apply changes')+'</button>',endSnippet);
  if(offerBpm)bind('checkPulse',()=>{close();tempoDialog(true)});
  const steps=$('timingGrid'),slider=$('nudge');
  const seek=$('timingSeek'),figure=$('timingFigure');
  const width=()=>manual?4:8;
  function focusBeat(){
    const first=manual?idx:scope==='selection'?region[0]:0;
    const last=manual?idx:scope==='selection'?region[1]:src.notes.length-1;
    const end=draftStarts[partIndex];
    let focus=first;
    if(!manual&&scope==='all'){
      let earliest=Infinity;
      for(const [p,part] of shown.parts.entries()){
        const onsets=draftStarts[p];
        for(let i=0;i<part.notes.length;i++){
          if(Math.abs(allStarts[p][i]-onsets[i])>1e-7||
             Math.abs(song.parts[p].notes[i].len-part.notes[i].len)>1e-7){
            earliest=Math.min(earliest,allStarts[p][i],onsets[i]);break;
          }
        }
      }
      focus=Number.isFinite(earliest)?earliest:0;
    }else if(!manual){
      for(let i=first;i<=last;i++){
        if(Math.abs(starts[i]-end[i])>1e-7||Math.abs(src.notes[i].len-shown.parts[partIndex].notes[i].len)>1e-7){focus=i;break}
      }
    }
    const middle=!manual&&scope==='all'?focus:Math.min(starts[focus],end[focus]);
    return Math.floor(middle)-1;
  }
  function diagram(start){
    // Both lanes share a viewport. Following playback must not change the A/B cue.
    windowStart=clamp(Math.round(start),0,limit);
    windowEnd=windowStart+width();
    seek.value=windowStart;
    $('timingPrev').disabled=windowStart===0;
    $('timingNext').disabled=windowStart===limit;
    const rangeText=(windowStart+1)+'–'+windowEnd+' / '+(limit+width())+tr(' 拍',' beats');
    $('timingRange').textContent=rangeText;
    seek.setAttribute('aria-valuetext',rangeText);
    const x=t=>48+(t-windowStart)*354/(windowEnd-windowStart);
    const div=manual?4:Math.round(1/gridStep);
    let html=tr('<text x="0" y="38">原版</text><text x="0" y="68" fill="#b23f25">调整</text>','<g font-size="11"><text x="0" y="38">Before</text><text x="0" y="68" fill="#b23f25">After</text></g>');
    for(let j=0;j<=(windowEnd-windowStart)*div;j++){
      const beat=windowStart+j/div,pos=x(beat);
      if(!(j%div))html+='<text x="'+pos+'" y="12" text-anchor="middle">'+(beat%4+1)+'</text>';
      html+='<path d="M'+pos+' 18V80" stroke="'+(j%div?'#e5dfd4':beat%4?'#c5bcaf':'#928372')+'"/>';
    }
    for(const [line,s] of [original,shown].entries()){
      const all=scope==='all'&&!manual;
      const parts=all?s.parts:[s.parts[partIndex]];
      const height=Math.min(9,22/parts.length);
      for(const [p,part] of parts.entries()){
        const at=(line?draftStarts:allStarts)[all?p:partIndex];
        // Include the last onset before the left edge for held notes.
        let lo=0,hi=part.notes.length;
        while(hi-lo>1){
          const mid=(lo+hi)>>1;
          if(at[mid]>windowStart)hi=mid;else lo=mid;
        }
        for(let i=lo;i<part.notes.length&&at[i]<windowEnd;i++){
          const t=at[i];
          const n=part.notes[i],right=Math.min(windowEnd,t+n.len);
          if(n.p!==null&&(!n.hits||n.hits.length)&&right>windowStart){
            const left=x(Math.max(t,windowStart));
            const highlight=manual?i===idx:scope!=='selection'||(i>=region[0]&&i<=region[1]);
            const color=line?(parts.length>1?paint(p):'#b23f25'):'#6f685e';
            const y=34+line*30+(p-parts.length*.5)*height;
            html+='<rect data-note="'+i+'" x="'+left+'" y="'+y+'" width="'+Math.max(1.2,x(right)-left-1)+'" height="'+height*.88+'" fill="'+color+'" opacity="'+(highlight?1:.32)+'"/>';
          }
        }
      }
    }
    $('timingMap').innerHTML=html;
  }
  function update(){
    endSnippet();
    let summary,changed;
    if(manual){
      shown=manualDraft;
      draftStarts=allStarts.slice();
      const at=draftStarts[partIndex]=beatOnsets(shown.parts[partIndex]);
      changed=src.notes.reduce((n,note,i)=>n+(Math.abs(at[i]-starts[i])>1e-8||Math.abs(note.len-shown.parts[partIndex].notes[i].len)>1e-8?1:0),0);
      const delta=Math.round((at[idx]-starts[idx])*ms);
      $('handOffset').textContent=delta===0?tr('原位','Original'):(delta<0?tr('提前 ','Earlier by '):tr('推迟 ','Later by '))+Math.abs(delta)+' ms';
      summary=changed?tr('已微调 '+changed+' 个音',changed+(changed===1?' note moved':' notes moved')):tr('选择一个音，左右拖动调整起点','Pick a note and drag to shift its start');
    }else{
      const protect=autoResult.protectPulse&&gridStep===1;
      const q=Quantize.apply(original,{scope,range:region,step:gridStep,strength:amount,length:$('snapTail').checked,protectPulse:protect});
      changed=q.changed;shown=q.song;
      draftStarts=shown.parts.map(beatOnsets);
      $('amount').value=Math.round(100*amount);
      $('percent').textContent=$('amount').value+'%';
      for(const [i,btn] of Array.from(steps.children).entries())btn.setAttribute('aria-pressed',gridOptions[i][1]===gridStep);
      const recommended=gridStep===autoResult.step&&Math.abs(amount-autoResult.strength)<.0001;
      $('why').textContent=recommended?autoResult.reason:tr('力度越大，音符越靠近拍点。密集的音会自动细分。','Higher strength moves notes closer to the grid. Fast runs use finer divisions.');
      summary=changed?tr('调整 '+changed+' / '+q.total+' 个音，最大位移 ',changed+' of '+q.total+(q.total===1?' note':' notes')+' adjusted, max shift ')+Math.round(ms*q.maxMove)+' ms':amount===0?tr('力度为零，保留原节奏','Zero strength keeps the original timing'):tr('已经对齐当前网格','Already aligned to this grid');
    }
    $('timingStats').textContent=song.bpm+' BPM · '+summary;
    $('beforeTime').disabled=$('afterTime').disabled=!canHear(original);
    if(!canHear(original))$('timingStats').textContent+=tr(' · 全部静音',' · All muted');
    $('applyTiming').disabled=!changed;
    // A nudge may extend or shorten the take. Include both tails, empty tracks excluded.
    let beats=0;
    for(const lane of [allStarts,draftStarts]){
      for(const at of lane)if(at.length>1)beats=Math.max(beats,at.at(-1));
    }
    limit=Math.max(0,Math.ceil(beats-1e-9)-width());
    seek.max=limit;
    $('timingNav').hidden=!limit;
    figure.classList.toggle('pannable',limit>0);
    let start=refocus?focusBeat():windowStart;
    if(manual){
      // Keep the edited onset visible if it crosses a viewport edge.
      const onset=draftStarts[partIndex][idx];
      const visibleEnd=Math.ceil(onset+Math.min(1,shown.parts[partIndex].notes[idx].len)-1e-9);
      start=clamp(start,visibleEnd-width(),Math.floor(onset));
    }
    diagram(start);
    listenBeat=windowStart;
    refocus=false;
  }
  function recommend(){
    autoResult=Quantize.recommendPulse(original,{scope,range:region})||Quantize.recommend(original,{scope,range:region});
    gridStep=autoResult.step;amount=autoResult.strength;$('snapTail').checked=false;
    update();
  }
  function pickNote(n){
    refocus=true;
    idx=clamp(Math.round(n)||0,0,src.notes.length-1);
    $('noteIndex').value=idx+1;
    $('earlierNote').disabled=idx===0;$('laterNote').disabled=idx===src.notes.length-1;
    $('handPitch').textContent=toneNames[src.tone]+' · '+label(src.notes[idx].p,src);
    manualBase=manualDraft;manualDelta=0;
    const bound=d=>Quantize.move(manualBase,partIndex,idx,d).delta*ms;
    slider.min=Math.ceil(bound(-1));slider.max=Math.floor(bound(1));slider.value=0;
    nudge(0);
  }
  function nudge(value){
    manualDelta=clamp(value,+slider.min,+slider.max);slider.value=manualDelta;
    manualDraft=Quantize.move(manualBase,partIndex,idx,manualDelta/ms).song;
    $('preNudge').disabled=manualDelta<=+slider.min;
    $('postNudge').disabled=manualDelta>=+slider.max;
    update();
  }
  choose('timingMode',choice=>{
    refocus=true;
    manual=choice==='hand';
    $('autoSetup').hidden=$('tailLabel').hidden=manual;
    $('handSetup').hidden=$('handClear').hidden=!manual;
    if(manual)pickNote(idx);else update();
  });
  if($('timingScope'))choose('timingScope',next=>{scope=next;refocus=next==='selection';recommend()});
  choose('timingGrid',val=>{gridStep=gridOptions[+val.slice(1)][1];update()});
  $('amount').oninput=e=>{amount=+e.target.value/100;update()};
  $('snapTail').onchange=update;
  bind('suggestGrid',recommend);
  bind('earlierNote',()=>pickNote(idx-1));bind('laterNote',()=>pickNote(idx+1));
  $('noteIndex').onchange=e=>pickNote(+e.target.value-1);
  slider.oninput=e=>nudge(+e.target.value);
  bind('preNudge',()=>nudge(manualDelta-10));bind('postNudge',()=>nudge(manualDelta+10));
  bind('handClear',()=>{manualDraft=copy(original);pickNote(idx)});
  function hear(button,score){
    if(!button.classList.contains('listening')&&listenBeat!==windowStart)diagram(listenBeat);
    listenDraft(button,score,listenBeat*unit,()=>$('previewClick').checked,t=>{
      const marker=$('listenLine');
      marker.hidden=t===null;
      if(t===null)return;
      const beat=t/unit;
      if(beat>=windowEnd&&windowStart<limit)diagram(Math.floor(beat)-1);
      marker.style.left=(48+354*(beat-windowStart)/(windowEnd-windowStart))/4.1+'%';
    });
  }
  // Manual navigation sets the common audition start. Resume a running take
  // only once on release, even if a long drag crosses hundreds of beats.
  let resumeButton=null,pan=null;
  function browse(start){
    if(!resumeButton){
      resumeButton=['beforeTime','afterTime'].map($).find(b=>b.classList.contains('listening'));
      endSnippet();
    }
    diagram(start);
    listenBeat=windowStart;
  }
  function resumeTake(){
    const button=resumeButton;
    resumeButton=null;
    if(button)hear(button,button===$('beforeTime')?original:shown);
  }
  seek.oninput=()=>browse(+seek.value);
  seek.onchange=seek.onpointercancel=seek.onpointerup=resumeTake;
  bind('timingPrev',()=>{browse(windowStart-width());resumeTake()});
  bind('timingNext',()=>{browse(windowEnd);resumeTake()});
  figure.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||(!limit&&!manual))return;
    pan={id:e.pointerId,x:e.clientX,start:windowStart,note:e.target.dataset.note};
    figure.setPointerCapture(e.pointerId);
  };
  figure.onpointermove=e=>{
    if(pan?.id!==e.pointerId||!limit)return;
    const dx=pan.x-e.clientX;
    if(Math.abs(dx)>5)pan.note=undefined;
    const pos=clamp(pan.start+Math.round(dx*width()*410/(figure.clientWidth*354)),0,limit);
    if(pos!==windowStart)browse(pos);
  };
  figure.onlostpointercapture=e=>{
    if(pan?.id!==e.pointerId)return;
    const note=pan.note;
    pan=null;
    if(manual&&note!==undefined)pickNote(+note);
    resumeTake();
  };
  figure.onpointercancel=()=>{pan=null;resumeTake()};
  let wheelPixels=0;
  figure.onwheel=e=>{
    if(!limit||pan||e.ctrlKey||e.metaKey||!$('listenLine').hidden)return;
    const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;
    if(!dx||(!e.shiftKey&&Math.abs(dx)<Math.abs(e.deltaY)))return;
    e.preventDefault();
    if(wheelPixels*dx<0)wheelPixels=0;
    wheelPixels+=dx*(e.deltaMode===1?16:e.deltaMode===2?figure.clientWidth:1);
    const step=figure.clientWidth*354/(410*width());
    const beats=Math.trunc(wheelPixels/step);
    if(beats){wheelPixels-=beats*step;browse(windowStart+beats)}
  };
  bind('beforeTime',()=>hear($('beforeTime'),original));
  bind('afterTime',()=>hear($('afterTime'),shown));
  bind('applyTiming',()=>{
    const parts=shown.parts;
    close();
    commit(()=>{
      song.parts=parts;tapped=false;
      if(manual){song.active=partIndex;selected=idx}
      else if(scope==='selection')range=region;
      reveal(selected);
    },true,true,manual?'手动微调前':'智能对齐前');
    notice(tr('已调整节奏，可撤销或在版本中回听','Timing updated. Undo or compare in Versions.'));
  });
  recommend();
}
bind('align',timingDialog);

function partsText(n){return n+tr(' 声部',n===1?' part':' parts')}
function notesText(n){return n+tr(' 个音',n===1?' note':' notes')}

// A named copy is kept until explicitly removed. Restoring replaces only the
// music of the current project, keeping its id and its current project name.
function versionDialog(){
  if(!canEdit())return;
  const date=t=>{
    const d=new Date(t);
    return fmt(d.getMonth()+1)+'/'+fmt(d.getDate())+' '+fmt(d.getHours())+':'+fmt(d.getMinutes())+':'+fmt(d.getSeconds());
  };
  const info=s=>s.bpm+' BPM · '+partsText(s.parts.length)+' · '+notesText(noteCount(s));
  modal(tr('作品版本','Versions'),
    '<div class="currentTake"><div><b id="takeTitle"></b><small id="takeInfo"></small></div><button class="plain" id="hearCurrent">'+icon('play')+tr('听当前','Preview')+'</button></div>'+
    '<div class="nameTake"><input type="text" aria-label="'+tr('版本名称','Version name')+'" id="takeName" placeholder="'+tr('版本名，如副歌第二版','e.g. Chorus 2')+'" maxlength="36" autocomplete="off"><button class="primary" id="keepTake">'+tr('保存版本','Save version')+'</button></div>'+
    '<p id="takeNote" role="status">'+tr('切换前会先保留当前稿。命名版单独保留，每首另存最近 12 个自动版本。仅保存在此浏览器。','Restoring a version first saves your current draft. This browser keeps all named versions and the last 12 autosaves per project.')+'</p>'+
    '<div id="takeList"></div>',endSnippet);
  $('takeTitle').textContent=song.title+tr(' · 当前稿',' · Current draft');
  $('takeInfo').textContent=info(song);
  $('hearCurrent').disabled=!canHear(song);
  bind('hearCurrent',()=>listenDraft($('hearCurrent'),song));
  function report(text){$('takeNote').textContent=text}
  function failed(reason){
    report(reason==='quota'?tr('本机版本空间不足。请先清理不需要的版本，当前稿未被替换。','No room for another version. Delete an older version and try again. Your draft is unchanged.'):tr('无法保存版本，请检查浏览器本地存储。当前稿未被替换。','Could not save this version. Check browser storage. Your draft is unchanged.'));
  }
  function keep(){
    endSnippet();
    const name=$('takeName').value.trim()||tr('手动保存 ','Manual save ')+date(Date.now()).slice(6);
    // The demo must remain reusable. Save a private copy with its own history.
    const fresh=isDemo();
    const target=fresh?{...song,id:idOf(),title:demoRemixTitle()}:song;
    const result=Versions.save(target,name,true);
    if(!result.ok){failed(result.reason);return}
    if(fresh){
      song.id=target.id;song.title=target.title;save();panel();
      $('takeTitle').textContent=song.title+tr(' · 当前稿',' · Current draft');
    }
    $('takeName').value='';
    report(tr('已保存「'+name+'」，可以继续修改或切换版本。','Saved “'+name+'”. Keep editing or restore a version.'));
    rows();
  }
  function restore(item){
    endSnippet();
    const checkpoint=Versions.save(song,'切换版本前');
    if(!checkpoint.ok){failed(checkpoint.reason);return}
    close();
    commit(()=>{
      song.parts=copy(item.song.parts);song.bpm=item.song.bpm;
      song.active=clamp(item.song.active||0,0,song.parts.length-1);
      stacked=song.parts.length>1;scrollPos=0;position=cue=0;tapped=false;
      selected=song.parts[song.active].notes.length?0:-1;
      emptyPitch=song.parts[song.active].notes[0]?.p??67;
      mode='find';reveal(selected);
    },true,false,false);
    notice(tr('已切换到「'+item.name+'」，可以撤销','Restored “'+item.name+'”. You can undo this.'));
  }
  function differences(other){
    const result=new Set();
    if(other.bpm!==song.bpm)result.add(tr('速度','tempo'));
    if(other.parts.length!==song.parts.length)result.add(tr('声部数','part count'));
    const delta=noteCount(other)-noteCount(song);
    if(delta)result.add(tr((delta>0?'多 ':'少 ')+Math.abs(delta)+' 个音',Math.abs(delta)+(delta>0?' more':' fewer')+(Math.abs(delta)===1?' note':' notes')));
    for(let i=0;i<Math.min(other.parts.length,song.parts.length);i++){
      const a=other.parts[i],b=song.parts[i];
      if(a.tone!==b.tone)result.add(tr('音色','instrument'));
      if(a.muted!==b.muted||a.volume!==b.volume)result.add(tr('音量','volume'));
      if(a.shift!==b.shift||a.scale!==b.scale)result.add(tr('调性','key'));
      if(a.offset!==b.offset)result.add(tr('进入时间','start time'));
      if(a.notes.length!==b.notes.length){if(!delta)result.add(tr('音符分配','notes per part'));continue}
      for(let j=0;j<a.notes.length;j++){
        const x=a.notes[j],y=b.notes[j];
        if(isDrum(a)||isDrum(b)){
          if(JSON.stringify([x.hits,x.accents])!==JSON.stringify([y.hits,y.accents]))result.add(tr('鼓点','drum hits'));
          if(JSON.stringify(x.shifts||{})!==JSON.stringify(y.shifts||{}))result.add(tr('鼓点时值','drum timing'));
        }else if(x.p!==y.p)result.add(tr('音高','pitch'));
        if(x.span!==y.span||x.len!==y.len)result.add(tr('节奏','rhythm'));
      }
    }
    return Array.from(result).join(tr('、',', '));
  }
  function rows(){
    const list=$('takeList'),entries=Versions.list(song.id);
    list.replaceChildren();
    if(!entries.length){
      list.textContent=tr('这里会列出每次修改前的版本，也可以现在保存一份。','Versions appear here as you edit. You can also save a version now.');return;
    }
    for(const item of entries){
      const row=document.createElement('div');
      row.className='takeRow';
      const same=Versions.sameMusic(song,item.song);
      row.innerHTML='<div class="takeHead"><b></b><span></span></div><small></small><small class="takeDiff"></small>'+
        '<div class="takeActions"><button class="hear">'+icon('play')+tr('试听','Preview')+'</button><button class="use"></button>'+
        '<button class="deleteTake">'+icon('bin')+'</button></div>';
      row.querySelector('b').textContent=item.name;
      row.querySelector('span').textContent=item.manual?tr('命名版','Named'):tr('自动','Auto');
      row.querySelector('small').textContent=date(item.when)+' · '+info(item.song);
      const diff=row.querySelector('.takeDiff');
      diff.hidden=same;
      if(!same)diff.textContent=tr('与当前稿的差别　','Differs in ')+differences(item.song);
      const hear=row.querySelector('.hear'),use=row.querySelector('.use'),del=row.querySelector('.deleteTake');
      hear.disabled=!canHear(item.song);
      if(hear.disabled)hear.textContent=noteCount(item.song)?tr('已静音','Muted'):tr('无音符','Empty');
      hear.onclick=()=>listenDraft(hear,item.song);
      use.textContent=same?tr('与当前相同','Same as draft'):tr('切换到此版','Restore');use.disabled=same;
      use.onclick=()=>restore(item);
      del.setAttribute('aria-label',tr('删除版本 ','Delete version ')+item.name);
      del.onclick=()=>{
        endSnippet();
        const actions=row.querySelector('.takeActions');
        actions.innerHTML='<button class="cancelDel">'+tr('取消','Cancel')+'</button><button class="confirmDel">'+tr('确认删除此版','Delete version')+'</button>';
        actions.querySelector('.cancelDel').onclick=()=>{endSnippet();rows()};
        actions.querySelector('.confirmDel').onclick=()=>{
          endSnippet();
          if(Versions.remove(song.id,item.id)){report(tr('已删除所选版本，当前稿不变。','Version deleted. Your draft is unchanged.'));rows()}
          else report(tr('未能删除此版，请重新打开版本列表。','Could not delete this version. Reopen Versions and try again.'));
        };
      };
      list.append(row);
    }
  }
  bind('keepTake',keep);
  $('takeName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)keep()};
  rows();
}
bind('history',versionDialog);

function library(){
  modal(tr('我的作品','Projects'),
    '<button id="addSong" class="primary">＋ '+tr('新建空白旋律','New melody')+'</button>'+
    '<div class="pair projectFiles"><button id="saveProject">'+tr('下载当前工程','Save project')+'</button>'+
    '<button id="openProject">'+tr('导入为新作品','Import a copy')+'</button></div>'+
    '<input type="file" hidden id="projectFile" accept=".json,application/json">'+
    '<p id="projectStatus" role="status">'+tr('工程文件仅包含当前稿，不含历史版本。','Project files contain the current draft, not its version history.')+'</p><div id="list"></div>');
  const fileInput=$('projectFile'),status=$('projectStatus');
  bind('saveProject',()=>{
    const raw=Versions.projectFile(song);
    const blob=new Blob([raw],{type:'application/json'});
    try{
      if(blob.size>Versions.maxBytes)throw Error();
      Versions.readProject(raw,toneNames,scales);
    }catch{
      status.textContent=tr('当前作品超出工程文件限制，请保留浏览器数据。','Draft exceeds project limits. Keep your browser data.');
      return;
    }
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download=song.title.replace(/[\\/:*?"<>|]/g,'_')+'.melody.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),45000);
  });
  bind('openProject',()=>fileInput.click());
  fileInput.onchange=async()=>{
    const file=fileInput.files[0];
    if(!file)return;
    fileInput.value='';
    let draft;
    try{
      if(file.size>Versions.maxBytes)throw Error();
      draft=Versions.readProject(await file.text(),toneNames,scales);
    }catch{
      status.textContent=tr('请选择有效的音迹工程文件（最大 2 MiB）。','Select a valid Melody Ink project (up to 2 MiB).');
      return;
    }
    if(!fileInput.isConnected||!md.open||inTutorial)return;
    const imported={...draft,id:idOf(),modified:Date.now()};
    if(shelf.some(s=>s.title===draft.title)){
      let i=1;
      do{imported.title=draft.title.slice(0,140)+tr(' · 副本 ',' · Copy ')+i++}
      while(shelf.some(s=>s.title===imported.title));
    }
    // Check the complete shelf fits before switching away from the current draft.
    try{
      localStorage.setItem(KEY,JSON.stringify({shelf:[imported,...shelf],active:imported.id,names:showNames}));
    }catch{
      status.textContent=tr('空间不足，未导入。现有作品不变。','Storage full. Nothing was imported or replaced.');
      return;
    }
    close();
    changeTrack(imported);
    notice(tr('已导入为新作品','Imported as a new project'));
  };
  bind('addSong',()=>{close();blank()});
  for(const s of [...shelf,example]){
    const row=document.createElement('div');row.className='folderRow';
    let open=document.createElement('button');open.className='open';open.textContent=(s.id===song.id?'●  ':'')+s.title+(s.id==='demo'?tr(' · 示例',' · Demo'):'');
    const info=document.createElement('small');info.textContent=notesText(noteCount(s))+'  /  '+partsText(s.parts.length)+'  /  '+s.bpm+' BPM';open.append(info);
    open.onclick=()=>{close();if(s.id!==song.id)changeTrack(s)};
    row.append(open);
    if(s.id!=='demo'){
      const b=document.createElement('button');b.className='tr';b.setAttribute('aria-label',tr('删除 ','Delete ')+s.title);b.innerHTML='<i data-icon="bin"></i>';
      b.onclick=()=>{
        modal(tr('删除这首旋律？','Delete this melody?'),'<p id="warning"></p><div class="pair"><button class="plain" id="cancelTrash">'+tr('取消','Cancel')+'</button><button id="trash" class="primary">'+tr('确认删除','Delete')+'</button></div>');
        $('warning').textContent=tr('《'+s.title+'》及其所有版本将从本机删除，删除后无法撤销。','This will permanently delete “'+s.title+'” and all its versions from this browser.');
        bind('cancelTrash',library);bind('trash',()=>{for(const item of Versions.list(s.id))Versions.remove(s.id,item.id);shelf=shelf.filter(x=>x.id!==s.id);if(song.id===s.id)changeTrack(shelf[0]||freshMelody());storeLocally();library()})
      };
      row.append(b)
    }
    $('list').append(row)
  }
  refreshIcons(box);
}
bind('folder',library);
bind('export',async()=>{
  if(!noteCount(song)){notice(tr('先加一个音或鼓点','Add a note or a drum hit first.'));return}
  if(!song.parts.some(p=>!p.muted&&p.volume&&partCount(p))){notice(tr('请先打开有音符的声部','Unmute a part with notes and turn up its volume first.'));return}
  const files=[];
  modal(tr('导出旋律','Export'),'<p id="summary"></p><div id="links"></div><p id="wavInfo" aria-live="polite">'+tr('正在制作音频…','Rendering audio…')+'</p><p>'+tr('按作品原速导出，跳过静音声部。WAV 保留合奏音色，MIDI 可分轨编辑。','Exports use the original tempo and skip muted parts. WAV preserves the sound of your mix. MIDI lets you edit individual tracks.')+'</p>',()=>{setTimeout(()=>files.forEach(u=>URL.revokeObjectURL(u)),45000)});
  const current=copy(song),name=song.title.replace(/[\\/:*?"<>|]/g,'_');
  const links=$('links'),note=$('wavInfo');links.style.cssText='display:grid;gap:10px';
  $('summary').textContent=song.title+'  /  '+partsText(song.parts.length)+'  /  '+Music.duration(song).toFixed(1)+tr(' 秒',' s');
  function link(blob,ext,text){
    const anchor=document.createElement('a'),url=URL.createObjectURL(blob);files.push(url);
    anchor.href=url;anchor.download=name+'.'+ext;anchor.textContent=text;anchor.className=ext==='wav'?'primary':'plain';links.prepend(anchor);
    if(ext==='wav'&&navigator.canShare){
      const file=new File([blob],name+'.wav',{type:'audio/wav'});
      if(navigator.canShare({files:[file]})){
        const share=document.createElement('button');share.className='plain';share.textContent=tr('分享音频','Share audio');
        share.onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')note.textContent=tr('请用上面的下载按钮保存音频。','Use the download button above to save the audio.')}};
        links.append(share)
      }
    }
  }
  link(Music.midi(current),'mid',tr('下载 MIDI 音符','Download MIDI'));
  const audible=current.parts.filter(p=>!p.muted&&p.volume&&partCount(p));
  const basic=window.InkSamples ? !(await window.InkSamples.wait(audible)) :
    !window.InkPlayer&&audible.some(p=>!isDrum(p));
  if(!links.isConnected||!md.open)return;
  Music.wav(current).then(blob=>{if(!links.isConnected||!md.open)return;link(blob,'wav',tr('下载 WAV 音频','Download WAV'));note.textContent=basic?tr('本次 WAV 含临时音色，完整音色载入后可重新导出。','This WAV includes preview sounds. Export again once all samples load.'):''}).catch(()=>{note.textContent=tr('当前浏览器无法生成 WAV，请尝试导出 MIDI。','This browser could not render WAV audio. Try exporting MIDI.')});
});
bind('help',()=>{
  const sections=[
    tr('<b>先找音高</b><br>哼出一个音，在「＋」列或右侧空白上下滑动试听，松手记下。已有音符的整列都能点按或上下拖动改音。横向滑动或滚动鼠标滚轮，查看更长的旋律。',
       '<b>Find a pitch</b><br>Hum a note, then slide up or down in the + column or the space to its right until it sounds right. Release to add the note. Tap or drag in an existing column to change its pitch. Swipe sideways or use the mouse wheel to see more.'),
    tr('<b>再敲节奏</b><br>一音一下。按多久，音就响多久。松手后等一等再敲，下一个音就会晚一点。点「编辑」可以精调音长、停顿或复制这个音。',
       '<b>Tap the rhythm</b><br>Tap once per note. Hold to let it ring, then wait before tapping again to add a rest. Use Edit to adjust the length or rest, or to duplicate a note.'),
    tr('<b>听一段，改一段</b><br>拖动进度条跳到任意位置，右边的倍速只影响试听。点 BPM 可单独调整节拍器，也可整曲变速。',
       '<b>Play from anywhere</b><br>Drag the playhead to choose a starting point. Playback speed affects only the preview. Tap BPM to change the metronome or the speed of all parts.'),
    tr('<b>节拍器</b><br>点速度数字旁的节拍器即可打拍。播放、循环和敲节奏时每四拍强调第一拍，暂停即停。节拍声不会导出。点数字可改 BPM。',
       '<b>Metronome</b><br>Tap the metronome next to BPM. It accents the first beat of every four as you play, loop or tap. It stops when you pause and stays out of exports.'),
    tr('<b>推荐速度</b><br>敲完后打开 BPM，按当前声部的起音间隔估算节奏。点「采用推荐」后可带节拍器试听，点「完成」才保存。「保持原速」只换拍线和节拍器，原有音符的时间不变。「整曲变速」会改变实际播放速度。',
       '<b>Suggested tempo</b><br>After tapping, open BPM to see an estimate based on the spacing of notes in this part. Choose Use estimate and preview with the metronome. Keep timing changes only the metronome and grid. Change speed affects all parts. Tap Done to save.'),
    tr('<b>节拍提示与对齐</b><br>四个圆点按 BPM 轮流亮起，播放时跟随进度。可在「显示」里隐藏。主拍稳定时，智能对齐会保留拍内长短变化。点「对齐节拍」分析当前声部、选段或全部声部，选择网格和力度，或用「手动微调」逐音前后移动。试听两版后点应用，关闭则保持原样。',
       '<b>Beat markers and alignment</b><br>Four dots light up in time with the beat. Hide them in Display. Use Align to adjust a selection, this part or all parts. Auto preserves the feel within each beat when the pulse is steady. Choose a grid and strength, or use Manual to shift individual notes. Compare Before and After, then apply the changes or close to discard them.'),
    tr('<b>版本</b><br>点「版本」为现在的作品存一份命名稿。每首作品另保存最近 12 个自动版本，切换前会保留当前稿。版本只在此浏览器内保存。',
       '<b>Versions</b><br>Open Versions to save a named draft. Each project also keeps its last 12 autosaves. Restoring a version first saves your current draft. Versions stay in this browser.'),
    tr('<b>看谱</b><br>点「03 看谱」为当前声部排谱。吉他和贝斯按标准调弦从上到下排列，第 1 弦最细，0 代表空弦。吉他按 22 品、贝斯按 20 品排指，超出音域可用谱面八度调节。钢琴用高、低音谱表呈现当前旋律。时值近似到十六分音符，延音线连接的是同一个音。点谱面定位，播放时自动翻页。点谱面下方的下载图标可保存完整网页版乐谱，在浏览器中打印或另存为 PDF。',
       '<b>Read the score</b><br>Open Score for the current part. Guitar and bass tabs use standard tuning. The top line is the thinnest string, and 0 means an open string. Fingerings span 22 frets on guitar and 20 on bass. Shift the displayed octave for notes outside that range. Piano uses treble and bass staves. Timing rounds to the nearest sixteenth note. A tie means to hold the same note. Tap the score to seek. Pages turn automatically. Download the full score as a web page to print or save as PDF.'),
    tr('<b>和弦与级数</b><br>根据未静音声部的音高、重拍和时长，每小节给一个参考和弦。可选大调或小调查看级数。调性和八度只影响读谱，和弦不会生成伴奏。',
       '<b>Chords and scale degrees</b><br>Each bar has a suggested chord based on the pitches, accents and note lengths of audible parts. Choose a major or minor key to see scale degrees. Key and octave settings affect only the score. Chord labels do not add accompaniment.'),
    tr('<b>互动教程</b><br>点顶部「教程」直接选课，跟着亮起的地方学写旋律、录底鼓和军鼓、找灵感或对齐节拍。随时点「全部教程」换课，完成后可点「再看一遍」。退出后回到原作品。点「选段」打开复制和粘贴工具。',
       '<b>Interactive tutorial</b><br>Open Tutorial to try a melody, the drum pads, Ideas or timing. Follow each highlight. Switch with All lessons, repeat with Replay, or exit to return to your project. Use Phrase for selection, copy and paste.'),
    tr('<b>显示内容与语言</b><br>「显示」可开关乐器、总览、操作提示和谱面标记。手机上先点右上角的「···」。点顶部的 EN 切换为英文。显示与语言偏好保存在当前浏览器。',
       '<b>Display and language</b><br>Open Display to choose instruments, the overview, tips and score markings. On small screens, tap ··· at the top first. Use the language button in the top bar to switch between English and Simplified Chinese. This browser remembers your preferences.'),
    tr('<b>加一件乐器</b><br>点乐器栏的「＋」加入新乐器。可以复制旋律改出和声，也可以先拖动进度，从那里加入。点名称切换声部，用滑杆调音量，点喇叭静音。「···」可换音色或移除声部。',
       '<b>Add an instrument</b><br>Tap + in the instrument panel. Copy the melody to build a harmony, or drag the playhead first to start the new part there. Tap a name to select that part. Drag its volume slider or tap the speaker to mute. Open the three-dot menu to change instruments or remove a part.'),
    tr('<b>架子鼓</b><br>点乐器栏的「＋」，选「架子鼓」。点行名试听，点格子添加或取消鼓点。同列可以叠加不同鼓声。点「全部 14 行」找脚踩镲、军鼓幽灵音等奏法。开启「重音」或按住 Shift 点格子，只改变这一下的力度。「打击垫」默认试打。点「录制」后预备四拍，从当前小节开始。循环叠录可逐圈加鼓点。关闭「自动对齐」可保留实际敲击时间。「停止录制」后在网格修改，或点「全轨对齐」将鼓点放到最近的十六分音符。空格停止，Esc 放弃。鼓谱上带圈的鼓点是重音。',
       '<b>Drum kit</b><br>Tap + in Parts and choose Drum kit. Tap a row name to listen or a cell to add or remove a hit. Stack hits in the same column. All 14 reveals the pedal hi-hat, ghost snare and other sounds. Use Accent or Shift-click to change a single hit. Use Pads for practice. Record starts at the current bar after four clicks. Layer hits with Loop record. Turn off Auto-align to preserve your timing. Stop to edit on the grid or use Align drums to snap the part to sixteenths. Space stops and Escape discards the take. Rings on the drum score mark accents.'),
    tr('<b>看合奏</b><br>点「全部声部」，用不同颜色显示各声部实际音高和发声时间。可以直接点另一声部的音切换。再次点击回到单独编辑。',
       '<b>See all parts</b><br>Tap All parts to see each part in its own color, at its sounding pitch and time. Tap another part’s note to select it. Tap All parts again to edit a single part.'),
    tr('<b>键盘</b><br>上下键试听，回车在末尾加音，左右键选择已有音，删除键删除。空格控制播放，在敲节奏时用空格敲击。用 Shift 加点击选择一段，或直接输入起止编号。Ctrl / ⌘ 加 C、V 可跨声部复制、粘贴。',
       '<b>Keyboard shortcuts</b><br>Use ↑ and ↓ to preview pitches, Enter to append a note, ← and → to select notes, and Delete to remove them. Press Space to play or pause, or to tap in Rhythm. Shift-click to select a range, or enter the first and last note numbers. Use Ctrl or ⌘ with C and V to copy and paste between parts.'),
    tr('<b>找灵感</b><br>点「灵感」才会在本机分析当前旋律。可对比原句和示例，或在「随机漫游」中听到喜欢的一段后点「采纳」，再选起止音。保留到作品或复制后再关闭窗口。',
       '<b>Find ideas</b><br>Open Ideas to analyze your melody on this device. Compare your phrase with Suggestions. In Random, tap Keep when you hear something you like, then choose the start and end notes. Append or copy the selection before closing.'),
    tr('<b>全曲改写</b><br>点「灵感」里的「全曲改写」，在保留节奏、加点切分和改换和声之间选择。默认改写所有有音符的声部，包含静音轨。取消勾选可保留该轨。点「听原曲」或「听改写」可在同一进度切换。点「换一版」重新生成。采纳后可以一次撤销，直接关闭则不修改作品。',
       '<b>Arrange a variation</b><br>In Ideas, open Arrange. Keep the rhythm, add syncopation or change the harmony. All nonempty parts start selected, even muted ones. Deselect any you want to keep unchanged. Switch between Original and Variation at the same point, or tap Try again. Apply your changes in one undoable step, or close to leave the project untouched.'),
    tr('音符数量没有预设上限，作品保存在当前浏览器，受设备和存储空间限制。全程无需麦克风。',
       'Projects stay in this browser. The number of notes depends on your device and available storage. No microphone is needed.'),
    tr('音色取自 Frank Wen 的 FluidR3 GM 单音采样，采用 MIT 许可。',
       'Instrument samples come from Frank Wen’s FluidR3 GM soundfont, used under the MIT license.')
  ];
  modal(tr('写一段旋律','Write a melody'),
    '<div class="helpText"><p>'+sections.join('</p><p>')+'</p></div>'+
    '<button id="tryDemo" class="plain">'+tr('打开示例','Open demo')+'</button>'+
    '<button class="primary" id="fresh">'+tr('新建空白旋律','New melody')+'</button>');
  bind('tryDemo',()=>{close();changeTrack(example)});bind('fresh',()=>{close();blank()});
});
document.addEventListener('keydown',e=>{
  if(!field.hidden&&e.key==='Escape'){popView(false);$('display').focus();return}
  if(md.open||drag||e.target.matches('input,select')||e.altKey||e.isComposing)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();if(!record)$(e.shiftKey?'redo':'undo').click();return
  }
  if(e.key==='Escape'){quietPractice();stop();cancelTap();render();return}
  if(e.key===' '){
    if(e.target.tagName==='BUTTON'&&e.target!==tap&&e.target.matches(':focus-visible')&&(mode!=='beat'||isDrum()||['language','quickGuide','moreFiles'].includes(e.target.id))&&!e.target.classList.contains('bar'))return;
    e.preventDefault();if(!e.repeat){if(mode==='beat'&&!isDrum())tapBegin('kbd');else play()}return
  }
  if(isDrum()&&mode!=='read'&&!e.ctrlKey&&!e.metaKey)return DrumEditor.onKey(e);
  if(mode!=='find'||e.ctrlKey||e.metaKey||record)return;
  const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Delete','Backspace','Enter'];
  if(!keys.includes(e.key)||(e.key==='Enter'&&e.target.tagName==='BUTTON'))return;
  e.preventDefault();stop();playing=-1;render();
  if(e.key==='Delete'||e.key==='Backspace'){remove();return}
  if(e.key==='Enter'){
      commit(()=>{track.notes.push(baseNote(emptyPitch));selected=track.notes.length-1;reveal(selected)});
      Music.hear({p:emptyPitch},track)
    return
  }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    if(!track.notes.length)return;
    range=null;selected=clamp(selected+(e.key==='ArrowRight'?1:-1),0,track.notes.length-1);reveal(selected);
    emptyPitch=track.notes[selected].p;render();
  }else{
    const rows=useRows();let k=rows.findIndex(p=>p>=emptyPitch);
    emptyPitch=rows[clamp(k+(e.key==='ArrowUp'?1:-1),0,rows.length-1)];
    notice(tr('试听 '+label(emptyPitch)+' · 回车记音','Preview '+label(emptyPitch)+' · Press Enter to add'))
  }
  Music.hear({p:emptyPitch},track);
});
document.addEventListener('keyup',e=>{if(e.key===' ')tapEnd('kbd')});
function suspend(){
  if(DrumRecorder.active())DrumRecorder.finish(true);
  quietPractice();seekDrag=null;
  if(drag)endDrawing({pointerId:drag.pointer},true);
  if(record||running){stop(false);cancelTap();render()}else Music.hush();
  endSnippet();
}
window.addEventListener('pagehide',()=>{suspend();stopRandom();if(randomSession)renderRoll()});
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
new ResizeObserver(()=>{if(!drag){reveal(record?.i??(playing>=0?playing:selected));draw()}}).observe(graph);
function removeEntry(name){
  try{
    const url=new URL(location.href);
    url.searchParams.delete(name);
    history.replaceState(history.state,'',url.href);
  }catch{}
}
function updateStart(busy){
  const home=totalTime&&view.mixer?$('mixer'):$('editor');
  if($('quickStart').parentNode!==home)home.append($('quickStart'));
  $('quickStart').inert=busy||DrumRecorder.active();
  $('quickGuide').disabled=busy;
  $('quickDemo').hidden=isDemo();
}
bind('quickDemo',()=>{if(!record&&!drag)changeTrack(example)});
bind('testSound',async()=>{
  if(record||drag)return;
  const button=$('testSound');
  button.disabled=true;
  const sent=await Music.testSound();
  button.disabled=false;
  $('audioCheck').hidden=false;
  $('soundSent').hidden=!sent;
  $('soundFail').hidden=sent;
});
bind('endCheck',()=>{$('audioCheck').hidden=true;$('testSound').focus()});

// A small synth is available before the melodic samples finish downloading.
const samples=$('sampleBank');
function bankStatus(){
  $('bankLoading').hidden=true;
  $('bankError').hidden=!!window.InkPlayer;
}
if(window.InkSamples){
  document.addEventListener('DOMContentLoaded',()=>window.InkSamples.sync(song.parts),{once:true});
}else if(window.InkPlayer||!samples)bankStatus();
else{
  window.addEventListener('load',bankStatus,{once:true});
  samples.addEventListener('load',bankStatus);
  samples.addEventListener('error',bankStatus);
}
DrumRecorder.setup();
DrumEditor.setup();
document.fonts.ready.then(draw);
reveal(selected);render();

// Change the interface in place. Keep the current time, selection and undo stack.
bind('language',()=>{
  if(drag || seekDrag || mixGesture!==null) return;
  endSnippet();
  clearTimeout(toastTimer);
  $('message').classList.remove('show');
  $('message').textContent='';
  toggleLanguage();
  if(entryParams.has('lang'))removeEntry('lang');
  if(!isDemo()&&!padEntry&&!song.modified&&!shelf.some(x=>x.id===song.id))song.title=freshTitle();
  refreshCoreLocale();
  render();
});
