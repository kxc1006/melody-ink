'use strict';
// Exercise activation, interruption, and denied audio without a speaker.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const script = fs.readFileSync(process.argv[2] || 'music.js', 'utf8') + '\nMusic;';
function setup({session = {type:'auto'}, state = 'suspended', prefixed = false, missing = false} = {}) {
  const events = {}, notices = [], timers = new Map(), polls = new Set(), frames = new Set();
  const notes = [], contexts = [];
  class Context extends EventTarget {
    constructor(options) {
      super();
      if (prefixed && options) throw Error('Options unavailable');
      this.currentTime = 0;
      this.state = state;
      this.session = session.type;
      this.calls = 0;
      this.outcome = 'pending';
      contexts.push(this);
    }
    resume() {
      this.calls++;
      if (this.outcome === 'pending') return new Promise(() => {});
      if (this.outcome === 'denied') return Promise.reject(Error('No user activation'));
      this.state = 'running';
      this.dispatchEvent(new Event('statechange'));
      return Promise.resolve();
    }
    createGain() { return {gain:{}, connect(){}, disconnect(){}}; }
  }
  const window = {navigator:{audioSession:session}};
  if (!missing) window[prefixed ? 'webkitAudioContext' : 'AudioContext'] = Context;
  const music = vm.runInNewContext(script, {
    window, document: {addEventListener(k, fn) { events[k] = fn; }},
    tr:(zh,en) => en, notice:t => notices.push(t),
    setTimeout(fn, delay) { timers.set(fn, delay); return fn; }, clearTimeout:fn => timers.delete(fn),
    setInterval(fn) { polls.add(fn); return fn; }, clearInterval:fn => polls.delete(fn),
    requestAnimationFrame(fn) { frames.add(fn); return fn; }, cancelAnimationFrame:fn => frames.delete(fn),
    HumVoice: {play(c, bus, pitch, at, tone) {
      const note = {c, bus, pitch, at, tone, stop(t) { this.off = t; }};
      notes.push(note);
      return note;
    }}
  });
  function release(type, id) {
    events[type]({target:{closest:sel => sel.split(',').includes('#'+id)}});
  }
  const expire = () => {
    for (const [fn, ms] of [...timers]) if (ms === 1500) fn();
  };
  return {music, contexts, notes, notices, timers, polls, frames, release, expire};
}
const score = {bpm:96, parts:[{tone:'keys', notes:[{p:60,len:.6,span:1}]}]};
async function test() {
  {
    const {music,contexts,notes,release,timers,notices} = setup();
    release('touchend', 'graph');
    assert.equal(contexts.length, 0, 'no autoplay / speculative context at startup');
    const c = music.wake();
    assert.equal(c.session, 'playback');
    assert.equal(c.calls, 1);
    music.hear({p:65},{tone:'keys'});
    assert.equal(c.calls, 1, 'one initial request');
    release('pointerup', 'settings');
    assert.equal(c.calls, 1, 'non-audio controls do not unlock');
    c.outcome = 'denied';
    release('pointerup', 'graph');
    await Promise.resolve();
    assert.equal(c.calls, 2);
    c.outcome = 'ok';
    release('touchend', 'graph');
    assert.equal(c.calls, 3);
    assert.equal(c.state, 'running');
    assert.equal(timers.size, 0);
    assert.equal(notes.length, 1, 'recovery does not double the attack');
    assert.deepEqual(notices, []);
    for (const id of ['tap','kitPads']) {
      c.state = 'interrupted';
      release('pointerup',id);
      assert.equal(c.state,'running');
    }
    assert.equal(contexts.length, 1);
  }
  {
    const {music,contexts,notes,expire,notices} = setup();
    const first = music.testSound();
    const c = contexts[0];
    assert.equal(notes.length, 0, 'do not enqueue stale test notes');
    expire();
    assert.equal(await first, false, 'resume timeout');
    assert.equal(notices.length, 1);
    c.outcome = 'ok';
    assert.equal(await music.testSound(), true);
    assert.equal(notes.length, 1);
    assert.equal(notes[0].tone, 'keys');
    assert.equal(notes[0].pitch, 69);
    assert.ok(notes[0].off > 0 && notes[0].off < 1);
    c.state = 'closed';
    const next = music.wake();
    assert.notEqual(next, c, 'closed context recreated on the next action');
  }
  {
    const {music,contexts,notes,timers} = setup({state:'running',session:Object.freeze({type:'ambient'}),prefixed:true});
    assert.equal(await music.testSound(),true);
    assert.equal(contexts.length,1);
    assert.equal(notes.length,1);
    assert.equal(timers.size,0);
    assert.equal(contexts[0].calls,0);
  }
  {
    const {music,expire,polls,frames} = setup();
    let ended = 0;
    const stop = music.run(score,{done(){ended++}});
    expire(); await Promise.resolve();
    assert.equal(polls.size,0);
    assert.equal(frames.size,0);
    assert.equal(ended,1);
    stop();
  }
  {
    const {music,notices} = setup({missing:true});
    assert.equal(await music.testSound(),false);
    assert.match(notices[0], /audio/i);
    assert.equal(music.practice(96), null);
    music.hear({p:60},{tone:'keys'});
    let ended = 0;
    const stop = music.run(score,{done(){ended++}});
    assert.equal(typeof stop.clock,'function');
    await Promise.resolve();
    assert.equal(ended,1);
  }
  console.log('PASS gesture retry, media session, one-shot sound check, interruption, timeout and unavailable Web Audio');
}
test().catch(e=>{console.error(e);process.exitCode=1});
