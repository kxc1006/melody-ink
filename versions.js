// Project history is independent of the active shelf and the in-memory undo stack.
const Versions = (() => {
  'use strict';
  const key = 'melodyink.versions.v1';
  const autoLimit = 12;
  const text = typeof tr === 'function' ? tr : zh => zh;
  // Keep the original checkpoint identifiers on disk so earlier projects
  // work in both languages. A user can give a named version any of these
  // strings as its title. Only translate automatic entries in detached lists.
  const autoNames = new Map([
    ['自动保存','Autosave'], ['编辑前','Before edit'],
    ['调整速度前','Before tempo change'], ['改动声部前','Before part change'],
    ['添加音符前','Before adding notes'], ['删除音符前','Before deleting notes'],
    ['撤销前','Before undo'], ['重敲节奏前','Before retapping'],
    ['调整音量前','Before volume change'], ['全曲改写前','Before arranging'],
    ['更换节拍器速度前','Before metronome change'], ['整曲变速前','Before speed change'],
    ['手动微调前','Before manual alignment'], ['智能对齐前','Before auto alignment'],
    ['录鼓前','Before recording drums'], ['对齐鼓点前','Before snapping drums'],
    ['切换版本前','Before restoring a version']
  ]);
  // Count UTF-16 code units conservatively. Allow up to 2 MiB for history
  // and 4 MiB for history + shelves so the next project edit has headroom.
  const historyLimit = 1024 * 1024;
  const combinedLimit = 2 * historyLimit;
  const failure = reason => ({ok:false, id:null, reason});

  function validSong(s) {
    return typeof s?.id === 'string' && s.id.length > 0 &&
      Number.isFinite(s.bpm) && s.bpm > 0 &&
      Array.isArray(s.parts) && s.parts.length > 0 &&
      s.parts.every(p => Array.isArray(p?.notes) && p.notes.every(n =>
        Number.isFinite(n?.p) && Number.isFinite(n.span) && n.span > 0 &&
        Number.isFinite(n.len) && n.len >= 0));
  }

  // Ignore the selected part, title and timestamps when comparing musical
  // content. Keep those fields in the snapshot itself for a complete restore.
  function sameMusic(a,b) {
    if (a.bpm !== b.bpm || a.parts.length !== b.parts.length) return false;
    return a.parts.every((part,i) => {
      const other = b.parts[i];
      if (part.tone !== other.tone || part.scale !== other.scale ||
          part.shift !== other.shift || part.offset !== other.offset ||
          part.volume !== other.volume || part.muted !== other.muted ||
          part.notes.length !== other.notes.length) return false;
      return part.notes.every((n,j) => {
        const m = other.notes[j];
        return n.p === m.p && n.len === m.len && n.span === m.span &&
          (part.tone !== 'drums' || (JSON.stringify(n.hits) === JSON.stringify(m.hits) &&
            JSON.stringify(n.accents) === JSON.stringify(m.accents) &&
            (n.hits || [n.p]).every(k => (n.shifts?.[k] ?? 0) === (m.shifts?.[k] ?? 0))));
      });
    });
  }

  // Fresh reads give callers detached objects and pick up edits from other
  // tabs. Never replace damaged or unrecognised history with an empty list.
  function read() {
    const raw = localStorage.getItem(key);
    if (raw === null) return [];
    let entries;
    try { entries = JSON.parse(raw); } catch { return null; }
    if (!Array.isArray(entries) || !entries.every(e =>
      typeof e?.id === 'string' && typeof e.name === 'string' &&
      Number.isFinite(e.when) && typeof e.manual === 'boolean' &&
      validSong(e.song))) return null;
    return entries;
  }

  function save(song, name, manual=false) {
    if (!validSong(song)) return failure('invalid');
    try {
      const entries = read();
      if (!entries) return failure('corrupt');
      const last = entries.find(e => e.song.id === song.id);
      if (!manual && last && sameMusic(last.song,song)) {
        return {ok:true,id:last.id,reason:'duplicate'};
      }
      const when = Date.now();
      const id = globalThis.crypto?.randomUUID?.() ||
        when.toString(36) + '-' + Math.random().toString(36).slice(2);
      const label = String(name ?? '').trim() || (manual ? text('手动保存','Manual save') : '自动保存');
      entries.unshift({id,name:label,when,manual:!!manual,song});
      let count = 0;
      const kept = entries.filter(e => e.song.id !== song.id || e.manual || ++count <= autoLimit);
      let raw;
      try { raw = JSON.stringify(kept); } catch { return failure('invalid'); }
      const shelves = (localStorage.getItem('melodyink.v1')?.length || 0) +
        (localStorage.getItem('melodyink.v2')?.length || 0);
      if (raw.length > historyLimit || raw.length + shelves > combinedLimit) {
        return failure('quota');
      }
      // One atomic write. If it fails, even the oldest automatic entry survives.
      localStorage.setItem(key,raw);
      return {ok:true,id};
    } catch (error) {
      return failure(error?.name === 'QuotaExceededError' ||
        error?.name === 'NS_ERROR_DOM_QUOTA_REACHED' || error?.code === 22 ? 'quota' : 'storage');
    }
  }

  function list(songId) {
    try {
      const entries = (read() || []).filter(e => e.song.id === songId);
      for (const e of entries) {
        if (!e.manual && autoNames.has(e.name)) e.name = text(e.name,autoNames.get(e.name));
      }
      return entries;
    } catch { return []; }
  }

  function remove(songId,id) {
    try {
      const entries = read();
      if (!entries) return false;
      const i = entries.findIndex(e => e.id === id && e.song.id === songId);
      if (i < 0) return false;
      entries.splice(i,1);
      if (entries.length) localStorage.setItem(key,JSON.stringify(entries));
      else localStorage.removeItem(key);
      return true;
    } catch { return false; }
  }

  function clear() {
    try { localStorage.removeItem(key); return true; }
    catch { return false; }
  }
  // Portable files contain one editable draft, never shelf IDs or local history.
  const maxBytes = 2 * 1024 * 1024;
  function projectFile(song) {
    const {title, bpm, active, parts} = song;
    return JSON.stringify({format:'melody-ink', version:1, title, bpm, active, parts});
  }

  function readProject(raw, tones, scales) {
    function check(ok) { if (!ok) throw Error('Invalid Melody Ink project'); }
    function number(x, lo, hi, integer=false) {
      check(Number.isFinite(x) && x>=lo && x<=hi && (!integer || Number.isInteger(x)));
      return x;
    }
    check(typeof raw==='string' && raw.length<=maxBytes);
    const doc = JSON.parse(raw);
    check(doc?.format==='melody-ink' && doc.version===1);
    check(typeof doc.title==='string' && doc.title.trim() && doc.title.length<=160);
    check(Array.isArray(doc.parts) && doc.parts.length>=1 && doc.parts.length<=64);
    let count = 0;
    const parts = doc.parts.map(p=>{
      check(typeof p.tone==='string' && Object.hasOwn(tones,p.tone));
      check(typeof p.scale==='string' && Object.hasOwn(scales,p.scale));
      check(typeof p.muted==='boolean' && Array.isArray(p.notes));
      if(p.tone==='drums')check(p.notes.length>0 && p.notes.length%16===0);
      const offset=number(p.offset,0,16384);
      let beats=offset;
      const notes=p.notes.map(n=>{
        check(++count<=32768);
        const span=number(n.span,Number.EPSILON,16384);
        beats+=span;
        check(beats<=16384);
        if(p.tone==='drums'){
          const {hits,accents,shifts}=n;
          check(Array.isArray(hits) && hits.length<=64 && Array.isArray(accents));
          check(accents.length<=hits.length && accents.every(k=>hits.includes(k)));
          if(shifts!==undefined){
            check(shifts && typeof shifts==='object' && !Array.isArray(shifts));
            for(const [k,v] of Object.entries(shifts)){
              check(hits.includes(+k));
              number(v,-.5,.999);
            }
          }
          const step=DrumKit.step(hits,accents,span,shifts);
          check(step.hits.length===hits.length && step.accents.length===accents.length);
          return step;
        }
        const note={p:number(n.p,0,127,true),span,len:number(n.len,0,span+1e-8)};
        if(n.velocity!==undefined)note.velocity=number(n.velocity,0,127);
        return note;
      });
      return {tone:p.tone,scale:p.scale,shift:number(p.shift,-12,12,true),
        volume:number(p.volume,0,1),muted:p.muted,offset,notes};
    });
    return {title:doc.title,bpm:number(doc.bpm,40,220),
      active:number(doc.active,0,parts.length-1,true),parts};
  }
  return {save,list,remove,clear,sameMusic,projectFile,readProject,maxBytes};
})();
