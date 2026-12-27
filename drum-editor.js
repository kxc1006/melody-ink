// One column is a time step, not a single note. The selected column belongs
// to the editor, while the playhead can move through it independently.
const DrumEditor = (() => {
  'use strict';
  const common=new Set([49,46,42,50,43,37,38,36]);
  const keys='QWERTYUIASDFGH';
  const divisions=['1','e','&','a','2','e','&','a','3','e','&','a','4','e','&','a'];
  let all=false,accent=false,layout='',columns=[],padLocale='',lastHead=-1;
  const page=()=>Math.floor(Math.max(0,selected)/16);
  const bars=()=>track.notes.length/16;
  const stepSize=()=>track.notes[0]?.span||.25;
  const rest=()=>DrumKit.step([],[],stepSize());
  const stepText=i=>tr('第 '+(i+1)+' 格','Step '+(i+1));
  const audition=(key,loud=false)=>Music.hear(DrumKit.step([key],loud?[key]:[]),track);
  function pad(notes){
    while(notes.length%16)notes.push(DrumKit.step([],[],notes[0].span));
  }
  // Keep timing can change the click without changing a recorded pattern.
  function tempoNote(){
    const bpm=Tempo.drumBpm(song.bpm,stepSize());
    return bpm===song.bpm?'':tr('鼓组 '+bpm+' BPM · ','Drums '+bpm+' BPM · ');
  }
  function panel(){
    const kit=isDrum(),pads=mode==='beat',reading=mode==='read';
    DrumRecorder.panel();
    $('drumPanel').hidden=reading||!kit;
    document.querySelector('.sheetBar').hidden=kit;
    $('edit').hidden=kit;
    $('find').lastChild.data=kit?tr('鼓点网格','Drum grid'):tr('找音高','Pitch');
    $('beat').lastChild.data=kit?tr('打击垫','Pads'):tr('敲节奏','Rhythm');
    const erase=kit?tr('清除所选格的鼓点','Clear selected steps'):tr('删除选中的音','Delete selected note');
    $('remove').title=erase;$('remove').setAttribute('aria-label',erase);
    if(!kit)return;
    for(const id of ['surface','align','idea','settings','stack','resetBeats'])$(id).hidden=true;
    const n=partCount(track);
    $('count').textContent=tr(n+' 次敲击 · '+bars()+' 小节',phraseCount(n,'hit')+' · '+phraseCount(bars(),'bar'));
    $('clear').disabled=!n&&bars()===1;
    if(reading)return;
    $('kitTools').hidden=pads;$('kitScroll').hidden=pads;$('kitPads').hidden=!pads;
    $('headline').innerHTML=pads?tr('跟着拍子，<em>敲出鼓点。</em>','Tap a beat. <em>Build a loop.</em>'):
      tr('点亮鼓点，<em>同列一起响。</em>','Tap a step. <em>Stack hits in a column.</em>');
    if(!track.muted&&track.volume)$('guide').textContent=pads?
      tr('点鼓垫试打。点录制，数四拍后开始敲。每圈都能加鼓点。','Try the pads. Press Record, count four clicks, then add hits on each pass.'):
      tr('点鼓名试听，点格子添加或取消。每拍 4 格，点顶部数字定位。','Tap a name to listen, a cell to add or remove a hit, or a column heading to seek.');
    if(!pads&&!$('kitSnap').hidden&&!track.muted&&track.volume)$('guide').textContent=tr(
      '小点在左表示早，在右表示晚。点格子修改，或点「全轨对齐」一次调整整轨。',
      'Left dots mark early hits, right dots late ones. Tap cells to edit or align the drum part.');
    if(!pads&&tempoNote())$('guide').textContent=tempoNote()+$('guide').textContent;
    $('kitAll').textContent=all?tr('常用行','Compact'):tr('全部 14 行','All 14');
    $('kitAll').setAttribute('aria-pressed',all);
    $('kitAccent').setAttribute('aria-pressed',accent);
    $('kitCut').disabled=bars()===1;
  }
  function drawPads(){
    const lang=document.documentElement.lang;
    if(lang===padLocale)return;
    padLocale=lang;
    $('kitPads').innerHTML=DrumKit.lanes.map((d,i)=>
      '<button data-key="'+d.key+'" class="kit-'+d.group+'" aria-keyshortcuts="'+keys[i]+'"><kbd>'+keys[i]+'</kbd><span>'+d.name+'</span></button>').join('');
  }
  function hitPad(el,loud){
    if(!el)return;
    const time=DrumRecorder.time();
    audition(+el.dataset.key,loud);
    DrumRecorder.strike(+el.dataset.key,loud,time);
    el.classList.add('struck');
    clearTimeout(el.pulse);
    el.pulse=setTimeout(()=>el.classList.remove('struck'),115);
  }
  // Reuse the same buttons across edits so keyboard focus and touch scroll
  // stay put. Only row visibility and language can change this layout.
  function build(lanes){
    const grid=$('kitGrid');
    function row(key){
      return divisions.map((v,j)=>'<button class="'+(j%4===0?'down':'sub')+'" data-col="'+j+'"'+
        (key?' data-key="'+key+'"><span></span>':'>'+v)+'</button>').join('');
    }
    grid.innerHTML='<div class="kitRow headings"><span class="kitName">1 / 16</span>'+row()+'</div>'+
      lanes.map(d=>'<div class="kitRow kit-'+d.group+'"><button class="kitName" data-hear="'+d.key+'" title="'+d.name+
        '" aria-label="'+tr('试听 '+d.name,'Hear '+d.name)+'">'+d.short+'</button>'+row(d.key)+'</div>').join('');
    columns=divisions.map((_,j)=>Array.from(grid.querySelectorAll('[data-col="'+j+'"]')));
    lastHead=-1;
  }
  function draw(){
    if(mode==='beat')return drawPads();
    const first=page()*16;
    $('kitBar').value=fmt(page()+1)+' / '+fmt(bars());
    $('kitBack').disabled=!page();
    $('kitNext').disabled=page()===bars()-1;
    const used=new Set(track.notes.slice(first,first+16).flatMap(n=>n.hits));
    const lanes=DrumKit.lanes.filter(d=>all||common.has(d.key)||used.has(d.key));
    const sig=[isEnglish(),...lanes.map(d=>d.key)].join('.');
    if(sig!==layout){build(lanes);layout=sig}
    for(const [j,col] of columns.entries()){
      const i=first+j,n=track.notes[i],label=stepText(i);
      col[0].setAttribute('aria-label',tr('从'+label+'播放','Seek to step '+(i+1)));
      for(const el of col){
        el.classList.toggle('chosen',range?i>=range[0]&&i<=range[1]:i===selected);
        if(!el.dataset.key)continue;
        const key=+el.dataset.key,loud=n.accents.includes(key);
        el.setAttribute('aria-pressed',n.hits.includes(key));
        el.setAttribute('aria-label',DrumKit.name(key)+' · '+label+(loud?tr(' · 重音',' · Accent'):''));
        el.classList.toggle('loud',loud);
        const shift=n.shifts?.[key]||0;
        const ms=Math.round(Math.abs(shift)*n.span*60000/song.bpm);
        const timing=shift<0?tr('提前 '+ms+' 毫秒',ms+' ms early'):tr('滞后 '+ms+' 毫秒',ms+' ms late');
        el.title=shift?timing:'';
        if(shift)el.setAttribute('aria-label',el.getAttribute('aria-label')+' · '+timing);
        el.classList.toggle('early',shift<0);
        el.classList.toggle('late',shift>0);
      }
    }
    head(playing);
  }
  function head(idx){
    const j=idx-16*page();
    if(j===lastHead&&view.cursor)return;
    for(const el of columns[lastHead]||[])el.classList.remove('now');
    if(view.cursor)for(const el of columns[j]||[])el.classList.add('now');
    lastHead=view.cursor?j:-1;
  }
  function showColumn(j){
    const cell=columns[j]?.[0],scroller=$('kitScroll');
    if(!cell)return;
    const {left,right}=cell.getBoundingClientRect(),area=scroller.getBoundingClientRect();
    const label=columns[0][0].previousElementSibling.offsetWidth;
    if(left<area.left+label||right>area.right-1){
      scroller.scrollLeft+=left-area.left-label-1;
    }
  }
  function follow(idx,force){
    if(mode==='beat')DrumRecorder.resting(idx);
    if(idx>=0&&(force||Math.floor(idx/16)!==page())){
      const old=page();selected=idx;
      if(mode==='find'&&old!==page())draw();
      showClip();
    }
    if(mode==='find'){
      if(force)draw();
      head(idx);
      if(idx>=0&&(running||force))showColumn(idx%16);
    }
  }
  function go(idx){
    const resume=!!running;
    stop();range=null;selected=idx;
    cue=position=times[idx]*60/song.bpm;
    playing=idx;render();showColumn(idx%16);
    if(resume)play();
  }
  function edit(fn){
    const prev=playing;
    commit(fn,false);
    playing=prev;
    if(running&&!Music.refreshDrums(song.active,track)){stop();play()}
    render();
  }
  function toggle(i,key,loud){
    const n=DrumKit.toggle(track.notes[i],key,loud);
    edit(()=>{track.notes[i]=n;selected=i});
    if(n.hits.includes(key))audition(key,n.accents.includes(key));
  }
  function changeBar(action){
    const here=page()*16,drop=action==='cut';
    if(drop&&bars()===1)return;
    stop();
    const start=drop?here:action==='clone'?here+16:track.notes.length;
    const notes=drop?[]:action==='clone'?copy(track.notes.slice(here,here+16)):Array.from({length:16},rest);
    commit(()=>{
      track.notes.splice(start,drop?16:0,...notes);
      selected=Math.min(start,track.notes.length-16);
      position=cue=(track.offset+selected*stepSize())*60/song.bpm;
    });
    $('kitScroll').scrollLeft=0;
  }
  function clear(){
    const [a,b]=chosen();
    if(a<0||!DrumKit.hitCount(pickedNotes()))return;
    edit(()=>{for(let i=a;i<=b;i++)track.notes[i]=rest();selected=a});
  }
  function paste(notes,start){
    stop();
    const copied=notes.map(n=>DrumKit.step(n.hits,n.accents,stepSize(),n.shifts));
    commit(()=>{
      track.notes=track.notes.slice(0,start).concat(copied,track.notes.slice(start));
      pad(track.notes);
      selected=start;range=[start,start+notes.length-1];mode='find';
    });
    showColumn(start%16);
  }
  function scoreModel(){
    const unit=stepSize()*4,offset=track.offset;
    return {bars:Array.from({length:bars()},()=>[]),chords:[],piano:false,
      toTime:b=>offset+b*unit,toScore:t=>(t-offset)/unit};
  }
  function description(k){
    return track.notes.slice(k*16,k*16+16).map((n,j)=>n.hits.length?
      stepText(j)+': '+n.hits.map(key=>DrumKit.name(key)+(n.accents.includes(key)?tr(' 重音',' accent'):'')).join(', '):'').filter(Boolean).join('. ');
  }
  function spark(notes){
    const w=170/notes.length;
    return notes.map((n,i)=>n.hits.map(k=>'<rect x="'+w*i+'" y="'+DrumKit.lanes.findIndex(d=>d.key===k)*3.3+
      '" width="'+Math.max(1,w*.8)+'" height="2.8" fill="'+(n.accents.includes(k)?'#b23f25':'#26221f')+'"/>').join('')).join('');
  }
  function onKey(e){
    if(mode==='beat'){
      const i=keys.indexOf(e.key.toUpperCase());
      if(i>=0&&!e.repeat){e.preventDefault();hitPad($('kitPads').children[i],e.shiftKey)}
      return;
    }
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();clear();return}
    if(!e.key.startsWith('Arrow')||!e.target.matches('#kitGrid [data-col]'))return;
    const j=+e.target.dataset.col,row=columns[j].indexOf(e.target);
    const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
    const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
    e.preventDefault();
    const next=clamp(j+dx,0,15);
    columns[next][clamp(row+dy,0,columns[j].length-1)].focus();
    showColumn(next);
  }
  function setup(){
    bind('kitBack',()=>go((page()-1)*16));
    bind('kitNext',()=>go((page()+1)*16));
    bind('kitAdd',()=>changeBar('add'));
    bind('kitClone',()=>changeBar('clone'));
    bind('kitCut',()=>changeBar('cut'));
    bind('kitAll',()=>{all=!all;render()});
    bind('kitAccent',()=>{accent=!accent;panel()});
    bind('kitGrid',e=>{
      const el=e.target.closest('button');
      if(!el)return;
      if(el.dataset.hear)return audition(+el.dataset.hear,accent||e.shiftKey);
      const i=16*page()+Number(el.dataset.col);
      if(!el.dataset.key)return go(i);
      toggle(i,+el.dataset.key,!inTutorial&&(accent||e.shiftKey));
    });
    $('kitPads').addEventListener('pointerdown',e=>{
      if(!e.button)hitPad(e.target.closest('button'),e.shiftKey);
    });
    bind('kitPads',e=>{if(!e.detail)hitPad(e.target.closest('button'),e.shiftKey)});
  }
  return {setup,panel,draw,follow,showColumn,clear,paste,spark,onKey,pad,scoreModel,description,tempoNote};
})();
