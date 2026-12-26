'use strict';
const Music = (() => {
  const localize = typeof tr === 'function' ? tr : zh => zh;
  let ctx, live, mixer, began = 0;
  const freqNote = (n, part) => n.p + (part.shift || 0) + (part.tone === 'bass' || part.tone === 'cello' ? -12 : 0);
  const volumeOf = part => Math.max(0, Math.min(1, part.volume ?? 1));
  const level = part => part.muted ? 0 : volumeOf(part);
  const beats = part => part.notes.length
    ? part.notes.reduce((t, n) => t + n.span, part.offset || 0) : 0;
  const duration = song => song.parts.reduce((t, p) => Math.max(t, beats(p)), 0) * 60 / song.bpm;

  function wake() {
    if (!ctx || ctx.state === 'closed') {
      const Audio = window.AudioContext || window.webkitAudioContext;
      ctx = new Audio({latencyHint: 'interactive'});
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {
      if (typeof notice === 'function') notice(localize('请打开设备声音，再试一次','Turn on sound and try again.'));
    });
    return ctx;
  }
  function hush(min = 0) {
    if (live) live.stop(Math.max(ctx.currentTime, began + min));
    live = null;
  }
  function hear(n, part, hold = false) {
    const c = wake();
    hush();
    if (n.p == null) return;
    began = c.currentTime;
    // Audition independently of the playback bus, even when the part is muted.
    const preview = c.createGain();
    preview.gain.value = volumeOf(part);
    preview.connect(c.destination);
    live = HumVoice.play(c, preview, freqNote(n, part), began, part.tone);
    if (!hold) live.stop(began + .42);
  }

  // Freeze event positions in beats. Rests advance the clock even on silent tracks.
  function score(song, keepSilent = false) {
    const tracks = [];
    let end = 0;
    for (const [index, part] of song.parts.entries()) {
      if (!part.notes.length) continue;
      const events = [], volume = level(part);
      let at = part.offset || 0;
      for (const n of part.notes) {
        const len = Math.min(n.len, n.span);
        if ((keepSilent || volume) && n.p != null && len > 0) {
          events.push({at, off: at + len, pitch: freqNote(n, part)});
        }
        at += n.span;
      }
      end = Math.max(end, at);
      if (events.length) tracks.push({index, tone: part.tone, volume, events});
    }
    return {tracks, end, unit: 60 / song.bpm};
  }
  // Match offline normalization even if initially muted parts become audible.
  const divisor = tracks => Math.sqrt(Math.max(1, tracks.filter(t => t.volume > 0).length));
  function outputs(c, tracks) {
    const headroom = divisor(tracks);
    return tracks.map(track => {
      const bus = c.createGain();
      bus.gain.value = track.volume / headroom;
      bus.connect(c.destination);
      return bus;
    });
  }
  function fade(param, target, now) {
    // Interrupt an in-flight slider gesture without jumping to its old target.
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
    else {
      const current = param.value;
      param.cancelScheduledValues(now);
      param.setValueAtTime(current, now);
    }
    param.linearRampToValueAtTime(target, now + .012);
  }
  function mix(index, part) {
    mixer?.(index, level(part));
  }
  // Within one part both onset and note-off times are monotonic.
  function firstAfter(events, beat) {
    let lo = 0, hi = events.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (events[mid].off <= beat) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  // Keep the click out of the instrument buses, previews and exported files.
  // Polling fills a short window; the audio clock determines every actual onset.
  const ahead = .16;
  function clickTrack(c) {
    const active = new Map();
    function queue(pass, start, seconds, now, end = Infinity) {
      const first = Math.max(0, Math.ceil((now - start) / seconds - 1e-8));
      for (let beat = first; beat < end - 1e-8; beat++) {
        const at = start + beat * seconds;
        if (at >= now + ahead) break;
        const key = pass + '/' + beat;
        if (active.has(key)) continue;
        const accent = beat % 4 === 0;
        const osc = c.createOscillator(), env = c.createGain();
        osc.frequency.value = accent ? 1480 : 990;
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(accent ? .16 : .105, at + .001);
        env.gain.exponentialRampToValueAtTime(.0001, at + .042);
        osc.connect(env);
        env.connect(c.destination);
        const item = {pass, osc, env};
        active.set(key, item);
        osc.onended = () => {
          osc.disconnect();
          env.disconnect();
          if (active.get(key) === item) active.delete(key);
        };
        osc.start(at);
        osc.stop(at + .044);
      }
    }
    function cancelAfter(pass = -1) {
      for (const [key, item] of active) {
        if (item.pass <= pass) continue;
        item.env.disconnect();
        item.osc.stop(c.currentTime);
        active.delete(key);
      }
    }
    return {queue, cancelAfter};
  }

  function practice(bpm, onBeat = () => {}) {
    const c = wake(), click = clickTrack(c);
    const seconds = 60 / (Number.isFinite(bpm) && bpm > 0 ? bpm : 96);
    const start = c.currentTime + .025;
    let previous = -1, running = true, frame;
    function schedule() {
      if (running) click.queue(0, start, seconds, c.currentTime);
    }
    function follow() {
      if (!running) return;
      const beat = Math.floor((c.currentTime - start) / seconds);
      if (beat >= 0 && beat !== previous) {
        previous = beat;
        onBeat(beat % 4);
      }
      if (running) frame = requestAnimationFrame(follow);
    }
    schedule();
    const timer = setInterval(schedule, 30);
    frame = requestAnimationFrame(follow);
    return () => {
      running = false;
      clearInterval(timer);
      cancelAnimationFrame(frame);
      click.cancelAfter();
    };
  }

  function run(song, {from = 0, rate = 1, loop = () => false, metronome = () => false, show = () => {}, done = () => {}} = {}) {
    // Silent buses still receive scheduled voices, so an unmute during a held
    // note restores its current envelope and phase without replaying the attack.
    const c = wake(), {tracks, end, unit} = score(song, true);
    hush();
    const buses = outputs(c, tracks);
    const click = clickTrack(c);
    function update(index, volume) {
      const track = tracks.find(t => t.index === index);
      if (!track || track.volume === volume) return;
      const rebalance = (track.volume === 0) !== (volume === 0);
      track.volume = volume;
      const headroom = divisor(tracks), now = c.currentTime;
      tracks.forEach((t, i) => {
        if (rebalance || t === track) fade(buses[i].gain, t.volume / headroom, now);
      });
    }
    mixer = update;
    const speed = Number.isFinite(rate) && rate > 0 ? rate : 1;
    const seconds = unit / speed, length = end * unit;
    const initial = Math.max(0, Math.min(length, from));
    const notBefore = c.currentTime + .025, origin = notBefore - initial / speed;
    const period = end * seconds;
    let cycle = 0, running = true, timer, frame;
    const voices = new Set();
    const cursors = tracks.map(() => 0);
    let queuedCycle = -1;

    function stop() {
      if (!running) return;
      running = false;
      if (mixer === update) mixer = null;
      clearInterval(timer);
      cancelAnimationFrame(frame);
      click.cancelAfter();
      for (const item of voices) item.voice.stop(c.currentTime);
      voices.clear();
      // Release tails ring out before disconnecting the part buses.
      setTimeout(() => buses.forEach(bus => bus.disconnect()), 600);
    }
    function schedule() {
      if (!running) return;
      const now = Math.max(c.currentTime, notBefore), repeat = loop();
      if (!period || (!repeat && now >= origin + (cycle + 1) * period)) {
        stop();
        show(length);
        done();
        return;
      }
      if (repeat) cycle = Math.max(cycle, Math.floor((now - origin) / period));
      for (const item of voices) {
        if (!repeat && item.cycle > cycle) {
          item.voice.stop(now);
          voices.delete(item);
        } else if (item.off + .55 < now) voices.delete(item);
      }
      // A loop can be switched off while notes for the next pass are already queued.
      if (!repeat && queuedCycle > cycle) {
        queuedCycle = cycle;
        tracks.forEach(({events}, i) => { cursors[i] = events.length; });
      }
      const last = repeat ? Math.max(cycle, Math.floor((now + ahead - origin) / period)) : cycle;
      // A live toggle may need to fill or cancel beats within the existing
      // look-ahead window, even when the note cursor has passed the loop edge.
      if (metronome()) {
        if (!repeat) click.cancelAfter(cycle);
        for (let pass = cycle; pass <= last; pass++) {
          click.queue(pass, origin + pass * period, seconds, now, end);
        }
      } else click.cancelAfter();
      for (let pass = Math.max(cycle, queuedCycle); pass <= last; pass++) {
        const start = origin + pass * period;
        const beat = (now - start) / seconds;
        tracks.forEach(({events, tone}, i) => {
          let j = cursors[i];
          if (pass !== queuedCycle || (j < events.length && events[j].off <= beat)) {
            j = firstAfter(events, beat);
          }
          while (j < events.length && start + events[j].at * seconds < now + ahead) {
            const e = events[j++];
            const onset = Math.max(now, start + e.at * seconds);
            const off = start + e.off * seconds;
            if (off - onset < .00001) continue;
            const voice = HumVoice.play(c, buses[i], e.pitch, onset, tone);
            voice.stop(off);
            voices.add({voice, off, cycle: pass});
          }
          cursors[i] = j;
        });
        queuedCycle = pass;
      }
    }
    function follow() {
      if (!running) return;
      const elapsed = Math.max(c.currentTime, notBefore) - origin;
      show(Math.min(length, Math.max(0, (loop() && period ? elapsed % period : elapsed - cycle * period) * speed)));
      if (running) frame = requestAnimationFrame(follow);
    }
    // Even a zero-length run completes asynchronously, after the caller has its stop handle.
    timer = setInterval(schedule, 30);
    frame = requestAnimationFrame(follow);
    if (period && (initial < length || loop())) schedule();
    return stop;
  }

  // Standard MIDI File type 1, conductor track and one track per audible instrument.
  function midi(song) {
    const {tracks, end} = score(song);
    const ppq = 480, tick = beats => Math.round(beats * ppq);
    const big = (v, n) => Array.from({length:n}, (_, i) => (v >>> (8 * (n - i - 1))) & 255);
    function delta(value) {
      const bytes = [value & 127];
      while ((value = Math.floor(value / 128)) > 0) bytes.unshift(128 | (value & 127));
      return bytes;
    }
    const chunks = ['MThd', new Uint8Array([0,0,0,6,0,1,...big(tracks.length + 1,2),...big(ppq,2)])];
    function chunk(events, last) {
      events.push(...delta(Math.max(0, tick(end) - last)), 255,47,0);
      chunks.push('MTrk', new Uint8Array(big(events.length,4)), new Uint8Array(events));
    }
    chunk([0,255,81,3,...big(Math.round(60000000 / song.bpm),3)], 0);
    const programs = {
      keys:4, piano:0, bass:33, pluck:24, steel:25, electric:27, air:73,
      strings:48, violin:40, cello:42, sax:65, trumpet:56, marimba:12, organ:16
    };
    tracks.forEach(({tone, events, volume}, i) => {
      const ch = i % 15 + (i % 15 >= 9 ? 1 : 0); // reserve channel 10 for GM percussion
      const bytes = [0,255,33,1,Math.floor(i / 15), 0,192|ch,programs[tone] ?? 0,
        0,176|ch,7,Math.max(1, Math.round(127 * volume))];
      let last = 0;
      for (const e of events) {
        const on = Math.max(last, tick(e.at)), off = Math.max(on + 1, tick(e.off));
        const key = Math.max(0, Math.min(127, Math.round(e.pitch)));
        bytes.push(...delta(on - last),144|ch,key,92,...delta(off - on),128|ch,key,0);
        last = off;
      }
      chunk(bytes, last);
    });
    return new Blob(chunks, {type:'audio/midi'});
  }

  async function wav(song) {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const {tracks, end, unit} = score(song);
    const rate = 44100, tail = .5;
    const frames = Math.ceil((end * unit + (tracks.length ? tail : 0)) * rate);
    if (frames * 2 + 36 > 0xffffffff) throw new RangeError(localize('WAV 超过 4 GB','WAV exceeds 4 GB'));
    const header = new ArrayBuffer(44), view = new DataView(header);
    const str = (at, s) => [...s].forEach((ch, i) => view.setUint8(at + i, ch.charCodeAt(0)));
    const u32 = (at, v) => view.setUint32(at,v,true), u16 = (at, v) => view.setUint16(at,v,true);
    str(0,'RIFF'); u32(4,36 + frames * 2); str(8,'WAVEfmt '); u32(16,16);
    u16(20,1); u16(22,1); u32(24,rate); u32(28,rate * 2);
    u16(32,2); u16(34,16); str(36,'data'); u32(40,frames * 2);
    const chunks = [header];
    // Start each chunk at the actual attack of the earliest overlapping note.
    // Sample-aligned pre-roll preserves oscillator phase, decay and release tails.
    for (let pos = 0; pos < frames; pos += 24 * rate) {
      const until = Math.min(frames, pos + 24 * rate);
      let first = pos;
      const starts = tracks.map(({events}) => {
        const j = firstAfter(events, (pos / rate - tail) / unit);
        if (events[j]) first = Math.min(first, Math.floor(events[j].at * unit * rate));
        return j;
      });
      const c = new Offline(1, until - first, rate), buses = outputs(c, tracks);
      tracks.forEach(({tone, events}, i) => {
        for (let j = starts[i]; j < events.length && events[j].at * unit < until / rate; j++) {
          const e = events[j];
          const v = HumVoice.play(c, buses[i], e.pitch, e.at * unit - first / rate, tone);
          v.stop(e.off * unit - first / rate);
        }
      });
      const pcm = (await c.startRendering()).getChannelData(0);
      const out = new DataView(new ArrayBuffer((until - pos) * 2));
      for (let i = pos; i < until; i++) {
        const v = Math.max(-1, Math.min(1, pcm[i - first] * 1.5));
        out.setInt16((i - pos) * 2, Math.round(v * 32767), true);
      }
      chunks.push(new Blob([out.buffer]));
    }
    return new Blob(chunks, {type:'audio/wav'});
  }
  return {wake, hush, hear, run, mix, practice, midi, wav, duration, freqNote};
})();
