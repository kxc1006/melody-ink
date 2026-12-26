const fs=require('node:fs'),assert=require('node:assert/strict');
const F=new Function(fs.readFileSync(process.argv[2]||'fingering.js','utf8')+'\nreturn Fingering')();
const bass=[43,38,33,28], five=bass.concat(23), guitar=[64,59,55,50,45,40];
for (const tuning of [bass,five,guitar]) {
  for(const max of [0,1,12,20,22,24]) {
    const p=Array.from({length:128},(_,i)=>i);
    const sequence=[...p,null,...p.toReversed(),1.5,-1,undefined,NaN,null];
    const tabs=F.arrange(sequence,tuning,max);
    assert.equal(tabs.length,sequence.length);
    tabs.forEach((tab,i)=>{
      const n=sequence[i];
      const can=Number.isInteger(n)&&tuning.some(t=>n>=t&&n<=t+max);
      if(!can) assert.equal(tab,null);
      else {
        assert(tab.string>=0&&tab.string<tuning.length);
        assert(tab.fret>=0&&tab.fret<=max);
        assert.equal(tuning[tab.string]+tab.fret,n);
      }
    });
  }
}
assert.deepEqual(F.arrange([],bass),[]);
assert.deepEqual(F.arrange([23],five),[{string:4,fret:0}]);
assert.deepEqual(F.arrange([23],bass),[null]);
assert.deepEqual(F.arrange([63,64],bass),[{string:0,fret:20},null]);
assert.deepEqual(F.arrange([86,87],guitar),[{string:0,fret:22},null]);
assert.deepEqual(F.arrange([85],guitar,20),[null]);
const repeat=F.arrange(Array(20).fill(59),guitar);
assert(repeat.every(n=>n.string===repeat[0].string&&n.fret===repeat[0].fret));
const scale=F.arrange([60,62,64,65,67,69,71,72],guitar);
assert(Math.max(...scale.map(t=>t.fret))-Math.min(...scale.map(t=>t.fret))<=3);
const event=(pitch,at=0,off=4)=>({pitch,at,off});
const chord=(list,at=0,off=4)=>list.map(p=>event(p,at,off));
for (const [pitches,name,degree] of [
  [[60,64,67],'C','I'],[[52,55,60],'C','I'],[[57,60,64],'Am','vi'],
  [[50,53,57],'Dm','ii'],[[52,55,59],'Em','iii'],[[53,57,60],'F','IV'],
  [[55,59,62],'G','V'],[[55,59,62,65],'G7','V7'],[[59,62,65],'Bdim','vii°'],
  [[61,65,68],'C#','—'],[[60,63,67],'Cm','—']
]){
  const parts=chord(pitches).map(e=>[e]);
  assert.deepEqual(F.chords(parts,1),[{name,degree}]);
  assert.deepEqual(F.chords([pitches.map((p,i)=>event(p,i,i+1))],1),[{name,degree}]);
}
assert.deepEqual(F.chords([chord([60,64,67],0,7)],3),[{name:'C',degree:'I'},{name:'C',degree:'I'},null]);
for(const ns of [[],[60],[60,72,48],[60,67],[60,61,62],[60,62,64,65,67,69,71]]){
  assert.deepEqual(F.chords([chord(ns)],1),[null]);
}
assert.deepEqual(F.chords([[event(60),event(64),event(67),event(69,1,1.15)]],1),[{name:'C',degree:'I'}]);
const muted=[event(67)];muted.muted=true;
assert.deepEqual(F.chords([[event(60)],[event(64)],muted],1),[null]);
assert.deepEqual(F.chords([],3),[null,null,null]);
assert.deepEqual(F.chords([],0),[]);
console.log('PASS 4/5-string bass & guitar range, 18 fret limits/tunings, rests, repeated notes, positions, 11 chord types/inversions, arpeggios, bar boundaries, passing tones, mutes, ambiguous and sparse notes.');
