// Keep a single snapshot while the player works with real editor controls.
// Every exercise uses a disposable project. No score or timing edits are saved.
'use strict';
const Tutorial=(()=>{
  const direct=document.documentElement.hasAttribute('data-tutorial');
  const layer=$('lesson'),coach=$('coach'),spot=$('spot'),entry=$('quickGuide'),menu=$('guideMenu');
  let saved=null,target=null,played=false,located=false,recordTried=false,frame=0,stepId='',spoken='',lastFocus=null;
  let lesson='melody',steps=[],cursor=0,gridColumn=-1,gridDone=false;
  const courses=[
    ['melody','写第一句旋律','Your first melody','找音高、敲节奏、看谱回放','Find pitches, tap a rhythm and read the score'],
    ['drums','打击垫与军鼓','Drum pads & snare','跟拍录底鼓和军鼓，再用网格补一拍','Record a kick and snare, then edit the grid'],
    ['ideas','灵感续写','Ideas · Continue a phrase','对比原句和示例，接上下一句','Compare the ending and append a reply'],
    ['arrange','全曲改写','Ideas · Arrange','一起改写电钢琴和贝斯，听合奏变化','Vary the keys and bass together'],
    ['random','随机灵感','Ideas · Random','从不断播放的旋律里截取喜欢的部分','Keep a passage from an endless melody'],
    ['bpm','BPM 与智能对齐','BPM & auto-align','先让节拍器跟上旋律，再调整起音','Match the click, then tighten the notes'],
    ['manual','手动微调','Manual timing','只移动一个音，保留其他音的节奏','Move one note without shifting the others']
  ];
  const hasCourse=id=>courses.some(([name])=>name===id);
  const topic=()=>courses.find(([name])=>name===lesson);
  function showMenu(){
    if(inTutorial)exit();
    if(record||drag||DrumRecorder.active()||md.open||seekDrag||menu.open)return;
    showFiles(false);popView(false);
    $('courses').innerHTML=courses.map(([id,zh,en,description,subtitle],i)=>
      '<button data-lesson="'+id+'"><b aria-hidden="true">'+fmt(i+1)+'</b><span><strong>'+
      tr(zh,en)+'</strong><small>'+tr(description,subtitle)+'</small></span>'+icon('chevron')+'</button>').join('');
    menu.showModal();menu.scrollTop=0;
    entry.setAttribute('aria-expanded','true');
  }
  bind('courses',e=>{
    const item=e.target.closest('[data-lesson]');
    if(!item)return;
    menu.close();begin(item.dataset.lesson);
  });
  bind('dismissMenu',()=>menu.close());
  menu.addEventListener('close',()=>{
    if(!inTutorial){entry.setAttribute('aria-expanded','false');entry.focus({preventScroll:true})}
  });
  menu.addEventListener('click',e=>{
    if(e.target!==menu)return;
    const r=menu.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();
  });
  // Each entry names the real button that performs this step. Re-resolve it
  // when a dialog replaces its contents, never invoke an action automatically.
  function plan(){
    const idea=['idea','打开灵感','Open Ideas','点「灵感」。只在你点开时分析这段练习。','Select Ideas to explore the practice phrase.'];
    const listen=['play','听听完整效果','Play it back','点「播放」听改完的乐句。平时想改回去，点撤销就行。','Press Play. In your projects you can undo the change.'];
    const before=['beforeTime','先听原版','Listen before editing','跟着节拍器听，注意哪些音稍微晚了一点。','Play the original with the click. Listen for notes that land late.'];
    const after=['afterTime','再听调整后','Compare the new timing','听听音头和节拍器有没有更贴合。试听时还可以反悔。','Listen for the attacks against the click. This is still a preview.'];
    const apply=['applyTiming','应用调整','Apply the timing','点「应用调整」，这次只会修改练习里的音符。','Apply the change to the practice notes. Your own song stays untouched.'];
    const align=['align','打开对齐节拍','Open Align','点「对齐节拍」，上排是原来的起音，下排是预览。','Select Align. The top row shows the original, the bottom row the preview.'];
    switch(lesson){
      case 'ideas':return [idea,
        ['orig2','听听原句的结尾','Hear the ending','在「接一句回应」里点「听原句」，记住最后几个音。','In “Answer the phrase”, play Original. Listen to the last few notes.'],
        ['try2','听它怎么接','Listen for a reply','点「听示例」。听到原来的结尾后，再听新接的四个音。','Select Preview. Four new notes follow the original ending.'],
        ['apply2','把回应接在后面','Append the reply','点「采纳并续写」，保留原句，在末尾加上刚才听到的回应。','Select Append to keep the original phrase and add the reply.'],listen];
      case 'arrange':return [idea,
        ['arrange','选全曲改写','Choose Arrange','这里有电钢琴和贝斯。点「全曲改写」让两个声部一起变化。','Select Arrange to vary the piano and bass together.'],
        ['listenSource','先听原曲','Listen to the original','点「听原曲」，听贝斯怎么跟着电钢琴走。','Select Original. Listen for how the bass supports the keys.'],
        ['listenDraft','对比新版本','Try the variation','点「听改写」。节奏不变，两个声部会换一组音高。','Select Variation. Listen for new pitches over the same rhythm.'],
        ['adoptDraft','一起采纳','Apply both parts','点「一键采纳全曲」。平时也可以只勾选想改的声部。','Apply both parts. In your projects, check only the parts you want to change.'],listen];
      case 'random':return [idea,
        ['roll','开始随机漫游','Start a random melody','点「随机漫游」，让旋律一直接着往下走。','Select Random. New notes will keep playing until you pause.'],
        ['take','听到喜欢的就截取','Catch a passage','点「采纳」暂停，接下来还能选取片段。','Select Keep to pause and choose a passage.'],
        ['last4','取最后四个音','Keep the last four notes','点「最近 4 音」。平时也可以拖动起点和终点自己选。','Select Last 4. You can also drag the start and end sliders.'],
        ['testTake','只听这一小段','Preview the selection','点「试听选段」，检查开头和结尾。','Select Preview to check both ends of the selection.'],
        ['join','接到原句后面','Add it to your melody','点「加到末尾」，原句会保留。','Select Append. Your original phrase stays in place.'],listen];
      case 'bpm':return [
        ['tempo','先让节拍器跟上你','Match the click to you','这段练习是按另一种速度敲的。点 96 BPM，看音迹怎么估算。','This take was tapped at a different tempo. Tap 96 BPM to see the estimate.'],
        ['useTempo','采用推荐的 120 BPM','Use the 120 BPM estimate','点「采用推荐」。保持原速只换拍线和节拍器，旋律仍是 4 秒。','Select Use estimate. With Keep timing on, only the grid and click change. The phrase still lasts 4 seconds.'],
        ['testTempo','跟着节拍器试听','Preview with the click','点「带节拍器试听」。有些音仍然偏晚，下一步再对齐。','Play with the metronome. Some notes still land late. We’ll adjust them next.'],
        ['done','确认节拍器速度','Confirm the tempo','点「完成」回到画布。此时音符还在原来的时间位置。','Select Done. The notes still start at their original times.'],
        align,before,after,apply,listen];
      case 'manual':return [align,
        ['timingMode [data-val=hand]','切到手动微调','Choose Manual','点「手动微调」。这次只改第二个音。','Select Manual. We’ll move just the second note.'],
        ['preNudge','让第二个音早一点','Move the second note earlier','点「提前」让它早 10 毫秒。平时可以连续点或拖动滑杆。','Tap Earlier for a 10 ms shift. You can repeat or drag the slider.'],
        before,['afterTime','听第二个音','Listen to the second note','点「听调整后」。这次只提前了 10 毫秒，变化很细微。','Play After. Listen for a subtle 10 ms change to the second attack.'],apply,listen];
      default:return [];
    }
  }
  const counted=key=>DrumRecorder.hasHit(key)||track.notes.some(n=>n.hits.includes(key));
  function drumsStage(){
    if(DrumRecorder.active()){
      if(counted(36)&&counted(38))return [5,$('takeStart'),tr('底鼓和军鼓都录到了','Both hits recorded'),tr('点「停止录制」，回到网格看看刚才敲在哪一格。','Select Stop to see where your hits landed on the grid.')];
      const kick=!counted(36),waiting=$('work').classList.contains('counting');
      const pad=document.querySelector('#kitPads [data-key="'+(kick?36:38)+'"]');
      if(waiting)return [kick?3:4,pad,tr('先听四拍','Count four clicks'),tr('这是预备拍，先跟着数一、二、三、四。提示变化后再敲。','Count in with the metronome. Wait for the next prompt to play.')];
      return kick?[3,pad,tr('敲一下底鼓','Play the kick'),tr('跟着拍子点亮起的底鼓，也可以按 H。','Tap the highlighted kick on a beat, or press H.')]:
        [4,pad,tr('再敲一下军鼓','Add the snare'),tr('试着在第二拍或第四拍敲「军鼓 1」，也可以按 G。错过了就等下一圈。','Tap Snare on beat two or four, or press G. The bar keeps looping.')];
    }
    if(!counted(36)||!counted(38)){
      if(mode!=='beat')return [1,$('beat'),tr('打开打击垫','Open the drum pads'),tr('点「打击垫」。这是一条临时鼓轨，不会改动作品。','Select Pads. This is a practice drum part. Your project stays untouched.')];
      return [2,$('takeStart'),recordTried?tr('再录一次','Try recording again'):tr('录一小节鼓','Record one bar'),
        recordTried?tr('点「录制」继续。听不到声音时，退出教程后点「试音」。','Press Record to continue. If you hear nothing, exit and select Test sound.'):
          tr('点「录制」。已开启自动对齐，每一下都会落到最近的十六分音符上。','Press Record. Auto-align snaps each hit to the nearest sixteenth note.')];
    }
    if(!gridDone){
      if(gridColumn<0)gridColumn=[4,12,8,0].find(j=>!track.notes[j].hits.includes(38))??4;
      const cell=document.querySelector('#kitGrid [data-key="38"][data-col="'+gridColumn+'"]');
      if(!track.notes[gridColumn].hits.includes(38))return [6,cell,tr('在第'+(gridColumn/4+1)+'拍补军鼓','Add a snare on beat '+(gridColumn/4+1)),tr('点亮起的格子补一下军鼓。以后敲错了，再点同一格就能删掉。','Tap the highlighted cell to add a snare. Tap an occupied cell to remove a hit.')];
      gridDone=true;
    }
    return null;
  }
  function stage(){
    const drums=lesson==='drums';
    if(steps.length&&cursor<steps.length){
      const [id,zh,en,desc,detail]=steps[cursor];
      let el=document.querySelector('#'+id);
      if(id==='take'&&randomSession&&randomSession.history.length<4){
        if(!randomSession.timer)return [cursor+1,$('runRoll'),tr('继续播放','Resume the melody'),tr('点「继续播放」，至少听四个音再截取。','Resume playback to hear at least four notes.')];
        return [cursor+1,el,tr('先听四个音','Listen for four notes'),tr('让旋律先走几拍。听够四个音后就可以选段。','Let a few notes play before choosing a passage.')];
      }
      return [cursor+1,el,tr(zh,en),tr(desc,detail)];
    }
    if(steps.length||located)return [0,entry,tr('还想练什么？','What’s next?'),tr('点「全部教程」换一课，或点「再看一遍」重练。以后从顶部「教程」进入。','Select All lessons or Replay. You can always return from Tutorial at the top.')];
    if(mode==='read'){
      const measure=$('sheets').querySelector('.bar.active')||$('sheets').querySelector('.bar');
      return [drums?9:6,measure,tr('从谱上选个位置','Pick a starting point'),tr('点一下亮起的小节，就能把播放位置移过去。','Tap anywhere in the highlighted bar to move the playhead.')];
    }
    if(played)return [drums?8:5,$('read'),tr('把它变成谱','See the score'),tr('点「看谱」，看看刚才的演奏写在谱上是什么样子。','Select Score to see the part you just played.')];
    if(drums){
      const next=drumsStage();if(next)return next;
    }else{
      const count=track.notes.length;
      if(count<3)return [1,graph,count===0?tr('写下第一个音','Find your first note'):count===1?tr('再加两个音','Add two more notes'):tr('再来一个音','One more note'),
        count===0?tr('在亮区按住，上下滑动试听，松手记下。录鼓、灵感和对拍都在「全部教程」。','Hold and slide to listen. Release to keep a note. For drums, Ideas or timing, select All lessons.'):
        tr('在「＋」列或更右边松手加音。拖动已有的点可以改音高。','Use the + column or any space to its right. Drag an existing dot to change its pitch.')];
      if(mode==='find')return [2,$('beat'),tr('三个音，换个节奏','Give the notes a rhythm'),tr('点「敲节奏」，音高会保留。','Select Rhythm. Your three pitches stay the same.')];
      if(!tapped)return [3,tap,tr('跟着心里的节奏敲','Tap out your rhythm'),tr('在红色区域敲三下，每次弹一个音。试试两下短的，最后一下按久一点。','Tap the red pad three times, once per note. Try two short taps and a longer one.')];
    }
    return [drums?7:4,$('play'),tr('听听你的作品','Listen back'),tr('点「播放」，听听刚才的音和节奏。','Press Play to hear what you made.')];
  }
  function silence(){
    if(DrumRecorder.active())DrumRecorder.finish(false);
    if(drag)endDrawing({pointerId:drag.pointer},true);
    if(md.open)close();
    cancelTap();stop(true);
    releaseTarget();target=null;observer.disconnect();
  }
  function reset(){
    silence();
    cursor=0;gridColumn=-1;gridDone=false;steps=plan();
    metronome=loop=false;rate=1;$('rate').value='1';
    $('clicker').setAttribute('aria-pressed','false');clickLabel();
    $('takeQuantize').checked=$('takeLoop').checked=true;$('takeLength').value='1';
    song=freshMelody();song.title=tr('教程练习','Practice');
    if(lesson==='drums')song.parts[0]=newPart('drums');
    if(steps.length){
      // Reuse the editor's own demo. Eight uneven attacks lasting four
      // seconds give a reproducible 120 BPM estimate on the 96 BPM grid.
      const part=song.parts[0];
      part.notes=copy(example.parts[0].notes);
      if(lesson==='arrange')song.parts=copy(example.parts);
      if(lesson==='bpm'||lesson==='manual'){
        const spans=[.86,.74,.8,.86,.74,.8,.8,.8];
        part.notes.forEach((n,i)=>{n.span=spans[i];n.len=n.span*.7});
        if(lesson==='manual')song=Tempo.regrid(song,120);
      }
    }
    undo=[];redo=[];range=null;phraseOpen=false;tapped=played=located=recordTried=false;
    stacked=song.parts.length>1;
    mode='find';selected=lesson==='drums'?0:steps.length?1:-1;emptyPitch=67;
    follow=null;scrollPos=0;hover=-1;stepId=spoken='';
    indexNotes();render();refresh();
  }
  function begin(id){
    if(inTutorial||record||drag||DrumRecorder.active()||md.open||seekDrag)return;
    showFiles(false);popView(false);
    lesson=hasCourse(id)?id:isDrum()?'drums':'melody';
    saved={song,undo,redo,range,mode,selected,emptyPitch,tapped,stacked,scrollPos,position,cue,follow,hover,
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
    silence();cancelAnimationFrame(frame);frame=0;
    document.documentElement.classList.remove('walking');
    layer.hidden=true;entry.setAttribute('aria-expanded','false');
    ({song,undo,redo,range,mode,selected,emptyPitch,tapped,stacked,scrollPos,position,cue,follow,hover,
      loop,metronome,rate,phraseOpen,sheetKind,playing,progress}=saved);
    octInput.value=saved.octave;
    $('takeLength').value=saved.length;$('takeQuantize').checked=saved.snap;
    $('takeLoop').checked=saved.repeat;$('audioCheck').hidden=!saved.check;
    $('rate').value=String(rate);$('clicker').setAttribute('aria-pressed',String(metronome));clickLabel();
    inTutorial=false;
    if(entryParams.has('guide'))removeEntry('guide');
    if(entryParams.get('guide')==='1'&&entryParams.get('play')==='drums')removeEntry('play');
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
    if(md.open&&md.contains(target)){
      // Dialogs scroll independently. Center the control and clamp to the
      // closest edge before positioning the fixed cutout and instructions.
      if(recenter){
        const dlg=md.getBoundingClientRect();
        md.scrollTop+=(r.top+r.bottom-dlg.top-dlg.bottom)/2;
        r=target.getBoundingClientRect();
      }
    }else if(recenter){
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
    const [step,el,title,body]=stage();
    if(!el)return;
    const key=step+':'+title,done=!step;
    if(key!==spoken){
      spoken=key;
      const total=steps.length||(lesson==='drums'?9:6);
      const [,zh,en]=topic();
      $('lessonStep').textContent=done?tr('完成','Done'):fmt(step)+' / '+fmt(total);
      $('lessonStep').setAttribute('aria-label',tr(zh,en)+' · '+$('lessonStep').textContent);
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
  // The controls run their own handlers first, including preview, commit and
  // dialog cleanup. A pointer-down, an early tap or a disabled button cannot
  // skip a step. The drum lesson reads the actual recorded hits instead.
  window.addEventListener('click',e=>{
    if(!inTutorial||!target||!e.composedPath().includes(target))return;
    const step=steps[cursor];
    if(!step||!target.matches('#'+step[0]))return;
    if(step[0]==='play'&&!played)return;
    if(step[0]==='take'&&!$('last4'))return;
    cursor++;schedule();
  });
  for(const event of ['pointerdown','click','contextmenu','dblclick']){
    window.addEventListener(event,e=>{
      if(!inTutorial)return;
      if(!allowed(e)){block(e);return}
      if(target?.id==='take'&&target.contains(e.target)&&randomSession?.history.length<4){block(e);return}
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
  // Refresh the prompt as soon as four notes have actually been heard.
  new MutationObserver(()=>{
    if(inTutorial&&lesson==='random'&&steps[cursor]?.[0]==='take')schedule();
  }).observe(box,{childList:true,subtree:true});
  window.addEventListener('focusin',event=>{
    if(inTutorial&&target&&!allowed(event)&&target.isConnected)target.focus({preventScroll:true});
  },true);
  window.addEventListener('keydown',e=>{
    if(menu.open){e.stopImmediatePropagation();return}
    if(!inTutorial)return;
    if(e.key==='Escape'){block(e);exit();return}
    if(e.key==='Tab'){
      block(e);
      const controls=($('lessonFinish').hidden?[target,$('allLessons'),$('endGuide')]:
        [$('allLessons'),$('replayGuide'),$('finishGuide')]).filter(el=>el&&!el.disabled);
      const i=controls.indexOf(document.activeElement);
      controls[(i+(e.shiftKey?-1:1)+controls.length)%controls.length].focus({preventScroll:true});return;
    }
    if(e.ctrlKey||e.metaKey||e.altKey){e.stopImmediatePropagation();return}
    if(!allowed(e)){block(e);return}
    schedule();
    if(target===graph&&e.target===graph&&['ArrowUp','ArrowDown','Enter'].includes(e.key)){
      if(e.repeat&&e.key==='Enter')block(e);return;
    }
    if(target?.getAttribute('aria-keyshortcuts')===e.key.toUpperCase()){
      block(e);if(!e.repeat)target.click();return;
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
    if(!inTutorial&&!menu.open)return;
    e.stopImmediatePropagation();
    if(inTutorial&&(e.key===' '||e.key==='Enter')){tapEnd('lesson-key');schedule()}
  },true);
  for(const id of ['endGuide','finishGuide'])bind(id,exit);
  bind('replayGuide',reset);bind('quickGuide',showMenu);bind('allLessons',showMenu);
  const requested=entryParams.get('guide');
  const autoStart=direct&&!entryParams.has('guide')&&!history.state?.lessonClosed;
  if(requested==='menu')showMenu();
  else if(hasCourse(requested))begin(requested);
  else if(requested==='1'||autoStart)begin(entryParams.get('play')==='drums'?'drums':autoStart?'melody':null);
  return {begin,exit,showMenu};
})();
