// Each exercise uses the real controls with an isolated, unsaved project.
// State changes, not a sequence of "Next" clicks, determine the next target.
'use strict';
const Tutorial=(()=>{
  const direct = document.documentElement.hasAttribute('data-tutorial');
  const layer=$('lesson'),coach=$('coach'),spot=$('spot'),entry=$('quickGuide');
  let saved=null,target=null,drums=false,played=false,located=false,recordTried=false,frame=0,stepId='',spoken='',lastFocus=null;
  const byKey=(k,col)=>document.querySelector('#kitGrid [data-key="'+k+'"][data-col="'+col+'"]');
  const finished=()=>mode==='read'&&located;
  function stage(){
    if(finished())return [0,entry,tr('想再练一次？','Another round?'),tr('点「再看一遍」重新练习。以后也可以从顶部「教程」进入。退出后回到原作品。','Choose Replay here, or open Tutorial at the top anytime. Exit to return to your project.')];
    if(mode==='read'){
      const measure=$('sheets').querySelector('.bar.active')||$('sheets').querySelector('.bar');
      return [drums?7:6,measure,tr('从谱上选个位置','Pick a starting point'),tr('这是你刚写的谱。点一下亮起的小节，就能把播放位置移过去。','Here’s your score. Tap anywhere in the highlighted bar to move the playhead.')];
    }
    if(played)return [drums?6:5,$('read'),tr('把它变成谱','See the score'),tr('点「看谱」，看看刚才的演奏写在谱上是什么样子。','Select Score to see the part you just played.')];
    if(drums){
      if(DrumRecorder.active()){
        if(DrumRecorder.hitCount())return [3,$('takeStart'),tr('录到了！','Got a hit!'),tr('点「停止录制」，回到网格检查鼓点。','Tap Stop to check the hit in the grid.')];
        const wait=$('work').classList.contains('counting');
        return [2,document.querySelector('#kitPads [data-key="36"]'),wait?tr('先听四拍','Listen for four clicks'):tr('敲一下底鼓','Play the kick'),
          wait?tr('预备拍结束以后，敲一下亮起的底鼓。','After the count-in, tap the highlighted kick pad.'):tr('现在点亮起的底鼓。录到第一下就可以停。','Tap the highlighted kick pad now. One hit is enough.')];
      }
      if(!partCount(track)&&recordTried)return [1,$('takeStart'),tr('还没录到鼓点','No hits yet'),tr('请再点「录制」。若没有声音，请退出教程，点「试音」检查设备。','Try Record again. If you cannot hear the clicks, exit the tutorial and use Test sound.')];
      if(!partCount(track))return [1,$('takeStart'),tr('录一小节鼓','Record one bar'),tr('点「录制」开始。这里是临时练习，不会改动你的作品。','Tap Record. This is a practice part. Your project stays untouched.')];
      if(!track.notes[4].hits.includes(38))return [4,byKey(38,4),tr('在第二拍加军鼓','Add a snare on beat two'),tr('点高亮的空格加鼓点。平时再点一次就能删掉。','Tap the highlighted cell to add a snare. When editing, tap again to remove a hit.')];
    }else{
      const count=track.notes.length;
      if(count<3)return [1,graph,count===0?tr('写下第一个音','Find your first note'):count===1?tr('再加两个音','Add two more notes'):tr('再来一个音','One more note'),
        count===0?tr('在亮区按住，上下滑动试听，松手记下。练习不会改动作品。','Hold and slide up or down. Release to keep a note. Your project stays untouched.'):
          tr('在「＋」列或更右边松手加音。拖动已有的点可以改音高。','Use the + column or any space to its right. Drag an existing dot to change its pitch.')];
      if(mode==='find')return [2,$('beat'),tr('三个音，换个节奏','Give the notes a rhythm'),tr('点「敲节奏」，音高会保留。','Select Rhythm. Your three pitches stay the same.')];
      if(!tapped)return [3,tap,tr('跟着心里的节奏敲','Tap out your rhythm'),tr('在红色区域敲三下，每次弹一个音。试试两下短的，最后一下按久一点。','Tap the red pad three times, once per note. Try two short taps and a longer one.')];
    }
    return [drums?5:4,$('play'),tr('听听你的作品','Listen back'),tr('点「播放」，听听刚才的音和节奏。','Press Play to hear what you made.')];
  }
  function reset(){
    if(DrumRecorder.active())DrumRecorder.finish(false);
    if(drag)endDrawing({pointerId:drag.pointer},true);
    cancelTap();stop(true);
    metronome=loop=false;rate=1;$('rate').value='1';
    $('clicker').setAttribute('aria-pressed','false');clickLabel();
    $('takeQuantize').checked=$('takeLoop').checked=true;$('takeLength').value='1';
    song=freshMelody();song.title=tr('教程练习','Practice');
    if(drums)song.parts[0]=newPart('drums');
    undo=[];redo=[];range=null;phraseOpen=false;stacked=tapped=played=located=recordTried=false;
    mode=drums?'beat':'find';selected=drums?0:-1;emptyPitch=67;
    follow=null;scrollPos=0;hover=-1;stepId=spoken='';
    indexNotes();render();refresh();
  }
  function begin(){
    if(inTutorial){if(finished())reset();return}
    if(record||drag||DrumRecorder.active()||md.open||seekDrag)return;
    showFiles(false);
    drums=isDrum();
    saved={song,undo,redo,range,mode,selected,emptyPitch,tapped,stacked,scrollPos,position,cue,
      loop,metronome,rate,phraseOpen,sheetKind,octave:octInput.value,playing,progress,
      length:$('takeLength').value,snap:$('takeQuantize').checked,repeat:$('takeLoop').checked,
      pageY:scrollY,kitX:$('kitScroll').scrollLeft,check:!$('audioCheck').hidden};
    inTutorial=true;
    $('audioCheck').hidden=true;$('message').classList.remove('show');
    layer.hidden=false;entry.setAttribute('aria-expanded','true');
    document.documentElement.classList.add('walking');
    reset();
  }
  function exit(){
    if(!inTutorial)return;
    if(DrumRecorder.active())DrumRecorder.finish(false);
    if(drag)endDrawing({pointerId:drag.pointer},true);
    cancelTap();stop(true);
    releaseTarget();observer.disconnect();cancelAnimationFrame(frame);frame=0;
    document.documentElement.classList.remove('walking');
    layer.hidden=true;entry.setAttribute('aria-expanded','false');
    ({song,undo,redo,range,mode,selected,emptyPitch,tapped,stacked,scrollPos,position,cue,
      loop,metronome,rate,phraseOpen,sheetKind,playing,progress}=saved);
    octInput.value=saved.octave;
    $('takeLength').value=saved.length;$('takeQuantize').checked=saved.snap;
    $('takeLoop').checked=saved.repeat;$('audioCheck').hidden=!saved.check;
    $('rate').value=String(rate);$('clicker').setAttribute('aria-pressed',String(metronome));clickLabel();
    inTutorial=false;target=null;hover=-1;follow=null;
    if(entryParams.has('guide'))removeEntry('guide');
    // Reloading this tab should reopen the editor after exiting a direct
    // invitation. A new scan gets a new history entry and starts the lesson.
    if(direct)try{history.replaceState({...history.state,lessonClosed:true},'')}catch{}
    indexNotes();render();$('kitScroll').scrollLeft=saved.kitX;
    entry.focus({preventScroll:true});window.scrollTo(0,saved.pageY);saved=null;
  }
  function releaseTarget(){
    if(!target)return;
    target.classList.remove('lessonTarget');
    if(lastFocus===null)target.removeAttribute('aria-describedby');
    else target.setAttribute('aria-describedby',lastFocus);
  }
  let fit=false;
  const observer=new ResizeObserver(()=>{fit=true;schedule()});
  const visibleArea=()=>({top:window.visualViewport?.offsetTop||0,height:window.visualViewport?.height||innerHeight});
  function place(recenter){
    if(!inTutorial||!target)return;
    const {top,height}=visibleArea(),end=top+height;
    const box=coach.getBoundingClientRect(),pad=13;
    let r=target.getBoundingClientRect();
    if(recenter){
      if(target.closest('#kitGrid')){
        DrumEditor.showColumn(+target.dataset.col);
        r=target.getBoundingClientRect();
      }
      const above=r.top-top,below=end-r.bottom;
      if(above<pad||below<pad||Math.max(above,below)<box.height+30){
        // Leave enough room on one side. Page scrolling is limited by the
        // document, so choose the side again after moving the viewport.
        const desired=r.top+r.height/2>top+height/2 ? end-r.height-24 : top+24;
        window.scrollBy(0,Math.round(r.top-desired));
        r=target.getBoundingClientRect();
      }
    }
    const gap=target===graph||target===tap?3:5;
    const x=Math.max(4,r.left-gap),y=r.top-gap;
    Object.assign(spot.style,{left:x+'px',top:y+'px',width:Math.min(innerWidth-x-4,r.width+gap*2)+'px',height:r.height+gap*2+'px'});
    const middle=r.left+r.width/2, left=clamp(middle-box.width/2,12,document.documentElement.clientWidth-box.width-12);
    const below=end-r.bottom,above=r.top-top;
    const under=(below>box.height+32&&(r.top<top+height*.43||above<box.height+32))||below>=above;
    const start=under?r.bottom+19:r.top-19-box.height;
    coach.dataset.side=under?'below':'above';
    coach.style.left=left+'px';
    coach.style.top=clamp(start,top+8,end-box.height-8)+'px';
    coach.style.setProperty('--tip',clamp(middle-left,21,box.width-21)+'px');
  }
  function refresh(){
    if(!inTutorial)return;
    if(running)played=true;
    const [step,el,title,body]=stage();
    if(!el)return;
    const key=step+':'+title,done=!step;
    if(key!==spoken){
      spoken=key;
      $('lessonStep').textContent=done?tr('教程完成','COMPLETE'):
        tr(drums?'架子鼓':'旋律',drums?'DRUMS':'MELODY')+'   '+fmt(step)+' / '+(drums?'07':'06');
      $('lessonTitle').textContent=title;$('lessonText').textContent=body;
      $('lessonFinish').hidden=!done;$('endGuide').hidden=done;
    }
    const changed=target!==el||stepId!==step;
    if(changed){
      releaseTarget();
      stepId=step;target=el;
      lastFocus=target.getAttribute('aria-describedby');
      target.setAttribute('aria-describedby','lessonTitle lessonText');
      target.classList.add('lessonTarget');
      observer.disconnect();observer.observe(target);observer.observe(coach);
      (done?$('finishGuide'):target).focus({preventScroll:true});
    }
    place(changed||fit);fit=false;
  }
  function schedule(){
    if(!inTutorial||frame)return;
    frame=requestAnimationFrame(()=>{frame=0;refresh()});
  }
  // Keep the rest of the editor out of reach while preserving pointer capture
  // for a slide and leaving the exit button available throughout a drum take.
  $('takeStart').addEventListener('click',()=>{if(inTutorial)recordTried=true});
  $('play').addEventListener('click',()=>{
    if(inTutorial&&running){played=true;schedule()}
  });
  $('read').addEventListener('click',()=>{
    if(inTutorial&&mode==='read'){stop();panel();schedule()}
  });
  $('sheets').addEventListener('click',event=>{
    if(inTutorial&&event.target.closest('.bar')){located=true;schedule()}
  });
  const allowed=e=>target?.contains(e.target)||coach.contains(e.target);
  function block(e){e.preventDefault();e.stopImmediatePropagation()}
  for(const event of ['pointerdown','click','contextmenu','dblclick']){
    window.addEventListener(event,e=>{
      if(!inTutorial)return;
      if(!allowed(e)){block(e);return}
      schedule();
    },true);
  }
  for(const type of ['pointerup','pointercancel','keyup','blur','resize','scroll','pageshow'])
    window.addEventListener(type,schedule,true);
  const refit=()=>{fit=true;schedule()};
  window.addEventListener('resize',refit);
  window.visualViewport?.addEventListener('resize',refit);
  window.visualViewport?.addEventListener('scroll',schedule);
  document.addEventListener('visibilitychange',schedule);
  new MutationObserver(schedule).observe($('work'),{attributes:true,attributeFilter:['class']});
  window.addEventListener('focusin',event=>{
    if(inTutorial&&target&&!allowed(event))target.focus({preventScroll:true});
  },true);
  window.addEventListener('keydown',e=>{
    if(!inTutorial)return;
    if(e.key==='Escape'){block(e);exit();return}
    if(e.key==='Tab'){
      block(e);
      const controls=finished()?[$('replayGuide'),$('finishGuide')]:[target,$('endGuide')];
      controls.find(el=>el!==document.activeElement).focus({preventScroll:true});return;
    }
    if(e.ctrlKey||e.metaKey||e.altKey){e.stopImmediatePropagation();return}
    if(!allowed(e)){block(e);return}
    schedule();
    if(target===graph&&e.target===graph&&['ArrowUp','ArrowDown','Enter'].includes(e.key)){
      if(e.repeat&&e.key==='Enter')block(e);return;
    }
    if([' ','Enter'].includes(e.key)&&e.target.closest('button')){
      block(e);
      if(e.repeat)return;
      if(e.target===tap)tapBegin('lesson-key');else e.target.closest('button').click();
      return;
    }
    block(e);
  },true);
  window.addEventListener('keyup',e=>{
    if(!inTutorial)return;
    e.stopImmediatePropagation();
    if(e.key===' '||e.key==='Enter'){tapEnd('lesson-key');schedule()}
  },true);
  for(const id of ['endGuide','finishGuide'])bind(id,exit);
  bind('replayGuide',reset);bind('quickGuide',begin);
  const autoStart = direct && !entryParams.has('guide') && !history.state?.lessonClosed;
  if(entryParams.get('guide')==='1'||autoStart)begin();
  return {begin,exit};
})();
