'use strict';
const Music = (() => {
  const localize = typeof tr === 'function' ? tr : zh => zh;
  let ctx, live, mixer, refreshKit, began = 0;
  // A percussion lane identifies a sound. Transposing a part must never turn
  // a kick into another drum. The ghost lane uses a quiet acoustic snare.
  const drumPitch = key => key === 100 ? 38 : key;
  const freqNote = (n, part) => part.tone === 'drums' ? drumPitch(n.p) :
    n.p + (part.shift || 0) + (part.tone === 'bass' || part.tone === 'cello' ? -12 : 0);
  const isHat = key => key === 42 || key === 44 || key === 46;
  function drumHits(n) {
    const keys = new Set(Array.isArray(n.hits) ? n.hits : [n.p]);
    // The grid normally enforces these exclusions. Also handle copied steps.
    if (keys.has(38)) keys.delete(100);
    if (keys.has(42)) keys.delete(44);
    if (keys.has(42) || keys.has(44)) keys.delete(46);
    const hits = [];
    for (const key of keys) {
      if (!Number.isInteger(key) || key <= 0 || key > 127) continue;
      const accent = n.accents?.includes(key);
      const velocity = key === 100 ? (accent ? 58 : 42) : (accent ? 120 : 92);
      hits.push({key, pitch:drumPitch(key), velocity});
    }
    return hits;
  }
  const ring = pitch => HumVoice.drumDuration?.(pitch) || 2.5;
  // Each kit has its own hi-hat. A pedal or stick closes the previous
  // articulation at the scheduled attack time, including across a loop.
  function strike(c, bus, hit, at, hats, index) {
    if (isHat(hit.pitch)) hats[index]?.stop(at);
    const voice = HumVoice.play(c, bus, hit.pitch, at, 'drums', hit.velocity);
    if (isHat(hit.pitch)) hats[index] = voice;
    return voice;
  }
  const volumeOf = part => Math.max(0, Math.min(1, part.volume ?? 1));
  const level = part => part.muted ? 0 : volumeOf(part);
  const beats = part => part.notes.length
    ? part.notes.reduce((t, n) => t + n.span, part.offset || 0) : 0;
  const duration = song => song.parts.reduce((t, p) => Math.max(t, beats(p)), 0) * 60 / song.bpm;

  // Ask for media playback only on a sound action. On iOS the default
  // ambient session can leave Web Audio running but silent in Silent Mode.
  function playbackSession() {
    try {
      const session = window.navigator?.audioSession;
      if (session && session.type !== 'playback') session.type = 'playback';
    } catch {} // Some embedded browsers expose a read-only session.
  }
  function blocked() {
    if (typeof notice === 'function') notice(localize(
      '声音未启动。请点「试音」重试，或用系统浏览器打开。',
      'Audio did not start. Try Test sound or open this page in your browser.'));
  }
  let pending;
  function resume(c, retry) {
    // A touch may first reach the editor on pointerdown, before the browser
    // grants activation. Keep one deadline but retry resume on the release.
    if (pending && !retry) return;
    if (!pending) {
      let resolve;
      const ready = new Promise(r => { resolve = r; });
      function finish() {
        if (pending?.ready !== ready) return;
        clearTimeout(timer);
        c.removeEventListener?.('statechange', check);
        pending = null;
        const ok = c === ctx && c.state === 'running';
        if (!ok) { hush(); blocked(); }
        resolve(ok);
      }
      function check() {
        if (c.state === 'running' || c.state === 'closed') finish();
      }
      // Browsers may leave resume() pending forever instead of rejecting.
      const timer = setTimeout(finish, 1500);
      pending = {ready, check};
      c.addEventListener?.('statechange', check);
    }
    const check = pending.check;
    try { Promise.resolve(c.resume()).then(check, check); }
    catch { check(); }
  }
  function wake(retry = false) {
    if (!ctx || ctx.state === 'closed') {
      pending?.check();
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) { blocked(); return null; }
      playbackSession();
      try { ctx = new Audio({latencyHint: 'interactive'}); }
      catch {
        try { ctx = new Audio(); }
        catch { blocked(); return null; }
      }
    }
    if (ctx.state === 'running') {
      if (retry) playbackSession();
      pending?.check();
    }
    else {
      if (retry || ctx.state === 'interrupted') playbackSession();
      resume(ctx, retry);
    }
    return ctx;
  }
  function release(e) {
    if (ctx && ctx.state !== 'running' && e.target?.closest?.('#graph,#tap,#kitPads')) wake(true);
  }
  if (typeof document !== 'undefined') {
    for (const event of ['pointerup', 'touchend'])
      document.addEventListener?.(event, release, {capture:true, passive:true});
  }
  let lastTest = 0;
  // Use the same sample, audio context and destination as the pitch editor.
  // The browser cannot tell us what the listener actually heard.
  async function testSound() {
    const id = ++lastTest;
    try {
      const c = wake(true);
      if (!c || (pending && !(await pending.ready))) return false;
      if (id !== lastTest || c !== ctx || c.state !== 'running') return false;
      hear({p:69}, {tone:'keys', volume:.8});
      return true;
    } catch { blocked(); return false; }
  }
  const previews = new Set(), previewHats = [];
  function hush(min = 0) {
    if (live) live.stop(Math.max(ctx.currentTime, began + min));
    live = null;
    for (const drum of previews) drum.voice.stop(Math.max(ctx.currentTime, drum.at + min));
    previews.clear();
    previewHats.length = 0;
  }
  function hear(n, part, hold = false) {
    const c = wake();
    if (!c) return;
    const drums = part.tone === 'drums';
    if (!drums || live) hush();
    const hits = drums ? drumHits(n) : null;
    if (drums ? !hits.length : n.p == null) return;
    began = c.currentTime;
    // Audition independently of the playback bus, even when the part is muted.
    const preview = c.createGain();
    preview.gain.value = volumeOf(part);
    preview.connect(c.destination);
    if (drums) {
      for (const drum of previews) if (drum.off <= began) previews.delete(drum);
      for (const hit of hits) {
        const voice = strike(c, preview, hit, began, previewHats, 0);
        previews.add({voice, at:began, off:began + ring(hit.pitch)});
      }
      return;
    }
    live = HumVoice.play(c, preview, freqNote(n, part), began, part.tone);
    if (!hold) live.stop(began + .42);
  }

  // Each step can trigger multiple sounds, but advances the clock just once.
  function drumEvents(part) {
    const events = [], offset = part.offset || 0;
    let at = offset;
    for (const [step, n] of part.notes.entries()) {
      for (const hit of drumHits(n)) {
        // Offsets are fractions of a step, so they survive a change of BPM.
        // Use the original key here: a ghost snare has a separate grid row.
        const shift = n.shifts?.[hit.key];
        const fraction = Number.isFinite(shift) ? Math.max(-.5, Math.min(1 - 1e-7, shift)) : 0;
        const onset = Math.max(0, at + fraction * n.span);
        events.push({step, at:onset, ...hit});
      }
      at += n.span;
    }
    events.sort((a,b) => a.at - b.at);
    // The uniform logical gate keeps seek boundaries monotonic. Samples ring
    // naturally. A late hit in the last cell must not extend the MIDI bar.
    for (const e of events) e.off = Math.min(at, e.at + part.notes[0].span);
    return {events, offset, end:at};
  }
  // Freeze event positions in beats. Rests advance the clock even on silent tracks.
  function score(song, keepSilent = false) {
    const tracks = [];
    let end = 0;
    for (const [index, part] of song.parts.entries()) {
      if (!part.notes.length) continue;
      const volume = level(part);
      if (part.tone === 'drums') {
        const kit = drumEvents(part);
        end = Math.max(end, kit.end);
        // An empty grid still needs a live bus for the first edit during play.
        if (keepSilent || (volume && kit.events.length))
          tracks.push({index, tone:part.tone, volume, ...kit});
        continue;
      }
      const events = [];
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
  const divisor = tracks => Math.sqrt(Math.max(1, tracks.filter(t => t.volume > 0 && t.events.length).length));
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
  function refreshDrums(index, part, monitored) {
    return refreshKit?.(index, part, monitored) ?? false;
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
    function cancelAfter(pass = -2) {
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
    const c = wake();
    if (!c) return null;
    const click = clickTrack(c);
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
    function stop() {
      running = false;
      clearInterval(timer);
      cancelAnimationFrame(frame);
      click.cancelAfter();
    }
    pending?.ready.then(ok => { if (!ok && running) stop(); });
    return stop;
  }

  function run(song, {from = 0, rate = 1, countIn = 0, loop = () => false, metronome = () => false, show = () => {}, done = () => {}} = {}) {
    // Silent buses still receive scheduled voices, so an unmute during a held
    // note restores its current envelope and phase without replaying the attack.
    const c = wake(), {tracks, end, unit} = score(song, true);
    if (!c) {
      // Keep the transport contract, including the recorder's clock handle.
      let cancelled = false;
      Promise.resolve().then(() => { if (!cancelled) done(); });
      return Object.assign(() => { cancelled = true; }, {clock:() => 0});
    }
    hush();
    const buses = outputs(c, tracks);
    const click = clickTrack(c);
    function update(index, volume, changed = false) {
      const track = tracks.find(t => t.index === index);
      if (!track || (!changed && track.volume === volume)) return;
      const rebalance = changed || (track.volume === 0) !== (volume === 0);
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
    const lead = Number.isFinite(countIn) ? Math.max(0, Math.trunc(countIn)) : 0;
    const countStart = c.currentTime + .025;
    const notBefore = countStart + lead * seconds, origin = notBefore - initial / speed;
    const period = end * seconds;
    // Pad input reads the audio clock directly, including count-in and loop
    // number, independently of the animation frame rate or scheduling window.
    let frozen;
    const clock = () => frozen ?? (Math.max(c.currentTime, countStart) - origin) * speed;
    let cycle = 0, running = true, timer, frame;
    const voices = new Set(), hats = [];
    const cursors = tracks.map(() => 0);
    let queuedCycle = -1, queuedUntil = notBefore;
    const monitoredHits = new Map();
    const hitId = (i, e) => i + '/' + e.step + '/' + e.key;

    // Resume the edited drum track at the exact look-ahead boundary. A pad
    // already sounded by the player must not echo when snapped into the future.
    refreshKit = (index, part, monitored) => {
      if (!running || part?.tone !== 'drums') return false;
      const i = tracks.findIndex(t => t.index === index && t.tone === 'drums');
      if (i < 0) return false;
      const track = tracks[i], kit = drumEvents(part);
      if (kit.offset !== track.offset || Math.abs(kit.end - track.end) > 1e-8) return false;
      if (monitored) {
        const pass = monitored.cycle ?? cycle;
        if (!monitoredHits.has(pass)) monitoredHits.set(pass, new Set());
        monitoredHits.get(pass).add(hitId(i, monitored));
        // A previous take can already be queued for this step. Cancel only
        // the replaced sound. Let the monitored hat choke, or be choked by,
        // hats on the same track in the order they actually sound.
        const liveHat = isHat(monitored.key) && previewHats[0];
        if (liveHat) hats[i] = liveHat;
        const now = c.currentTime;
        for (const v of voices) {
          if (v.track !== i) continue;
          if (v.cycle === pass && v.step === monitored.step && v.at >= now &&
              (v.key === monitored.key || !part.notes[v.step].hits?.includes(v.key))) {
            v.voice.stop(now);
            voices.delete(v);
          } else if (liveHat && isHat(v.key)) {
            if (v.at <= now) v.voice.stop(now);
            else {
              hats[i].stop(v.at);
              hats[i] = v.voice;
            }
          }
        }
      }
      const changed = !!kit.events.length !== !!track.events.length;
      track.events = kit.events;
      const start = origin + Math.max(0, queuedCycle) * period;
      let lo = 0, hi = kit.events.length;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (start + kit.events[mid].at * seconds < queuedUntil) lo = mid + 1;
        else hi = mid;
      }
      cursors[i] = lo;
      update(index, level(part), changed);
      return true;
    };

    function stop(natural = false) {
      if (!running) return;
      frozen = natural ? (cycle + 1) * length : clock();
      running = false;
      if (mixer === update) { mixer = null; refreshKit = null; }
      clearInterval(timer);
      cancelAnimationFrame(frame);
      click.cancelAfter();
      let release = .6;
      for (const item of voices) {
        if (natural && item.drum && item.cycle <= cycle) {
          release = Math.max(release, item.off - c.currentTime + .02);
        } else item.voice.stop(c.currentTime);
      }
      voices.clear();
      // Release tails ring out before disconnecting the part buses.
      setTimeout(() => buses.forEach(bus => bus.disconnect()), release * 1000);
    }
    function schedule() {
      if (!running) return;
      if (lead && c.currentTime < notBefore) {
        const before = Math.max(c.currentTime, countStart);
        // Pass -1 belongs to the count-in alone, never to a loop iteration.
        click.queue(-1, countStart, seconds, before, lead);
        if (before + ahead <= notBefore) return;
      }
      const now = Math.max(c.currentTime, notBefore), repeat = loop();
      if (!period || (!repeat && now >= origin + (cycle + 1) * period)) {
        stop(true);
        show(length);
        done();
        return;
      }
      if (repeat) cycle = Math.max(cycle, Math.floor((now - origin) / period));
      for (const pass of monitoredHits.keys()) if (pass < cycle) monitoredHits.delete(pass);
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
      } else click.cancelAfter(-1);
      queuedUntil = now + ahead;
      for (let pass = Math.max(cycle, queuedCycle); pass <= last; pass++) {
        const start = origin + pass * period;
        const beat = (now - start) / seconds;
        tracks.forEach(({events, tone}, i) => {
          let j = cursors[i];
          if (pass !== queuedCycle || (j < events.length && events[j].off <= beat)) {
            j = firstAfter(events, beat);
          }
          while (j < events.length && start + events[j].at * seconds < queuedUntil) {
            const e = events[j++];
            if (tone === 'drums' && pass === 0 && e.at * unit < initial - 1e-8) continue;
            const onset = Math.max(now, start + e.at * seconds);
            if (tone === 'drums') {
              if (monitoredHits.get(pass)?.has(hitId(i, e))) continue;
              const voice = strike(c, buses[i], e, onset, hats, i);
              voices.add({voice, off:onset + ring(e.pitch), cycle:pass, drum:true,
                at:onset, track:i, step:e.step, key:e.key});
              continue;
            }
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
    pending?.ready.then(ok => { if (!ok && running) { stop(); done(); } });
    return Object.assign(() => stop(), {clock});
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
    let instruments = 0, kits = 0;
    tracks.forEach(({tone, events, volume}) => {
      const drums = tone === 'drums', i = drums ? kits++ : instruments++;
      const ch = drums ? 9 : i % 15 + (i % 15 >= 9 ? 1 : 0);
      const bytes = [0,255,33,1,drums ? i : Math.floor(i / 15)];
      if (!drums) bytes.push(0,192|ch,programs[tone] ?? 0);
      bytes.push(0,176|ch,7,Math.max(1, Math.round(127 * volume)));
      let last = 0;
      // Microtimed notes can start before another voice releases. Order all
      // edges by tick, shortening a gate only to retrigger the same MIDI key.
      const edges = [], previous = new Map();
      for (const e of events) {
        const key = Math.max(0, Math.min(127, Math.round(e.pitch)));
        const on = drums ? Math.min(tick(e.at), Math.max(0, tick(end) - 1)) : tick(e.at);
        const off = Math.max(on + 1, tick(e.off));
        const prior = previous.get(key);
        if (prior && prior.start.time === on) {
          // Two attacks below MIDI tick resolution encode as a single strike.
          prior.start.velocity = Math.max(prior.start.velocity, e.velocity ?? 92);
          prior.release.time = Math.max(prior.release.time, off);
          continue;
        }
        if (prior) prior.release.time = Math.min(prior.release.time, on);
        const start = {time:on, command:144, key, velocity:e.velocity ?? 92};
        const release = {time:off, command:128, key, velocity:0};
        edges.push(start, release);
        previous.set(key, {start, release});
      }
      // At the same tick, release before retriggering. Preserve chord order.
      edges.sort((a,b) => a.time - b.time || a.command - b.command);
      for (const e of edges) {
        bytes.push(...delta(e.time - last), e.command|ch, e.key, e.velocity);
        last = e.time;
      }
      chunk(bytes, last);
    });
    return new Blob(chunks, {type:'audio/midi'});
  }

  async function wav(song) {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const {tracks, end, unit} = score(song);
    const rate = 44100;
    const hasDrums = tracks.some(t => t.tone === 'drums');
    let length = end * unit + (tracks.length ? .5 : 0);
    const tails = tracks.map(({tone, events}) => {
      let tail = .5;
      if (tone === 'drums') for (const e of events) {
        const seconds = ring(e.pitch);
        tail = Math.max(tail, seconds);
        length = Math.max(length, e.at * unit + seconds);
      }
      return tail;
    });
    const frames = Math.ceil(length * rate);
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
      const starts = tracks.map(({events}, i) => {
        const j = firstAfter(events, (pos / rate - tails[i]) / unit);
        if (events[j]) first = Math.min(first, Math.floor(events[j].at * unit * rate));
        return j;
      });
      const c = new Offline(1, until - first, rate), buses = outputs(c, tracks), hats = [];
      tracks.forEach(({tone, events}, i) => {
        for (let j = starts[i]; j < events.length && events[j].at * unit < until / rate; j++) {
          const e = events[j];
          const at = e.at * unit - first / rate;
          if (tone === 'drums') {
            strike(c, buses[i], e, at, hats, i);
            continue;
          }
          const v = HumVoice.play(c, buses[i], e.pitch, at, tone);
          v.stop(e.off * unit - first / rate);
        }
      });
      const pcm = (await c.startRendering()).getChannelData(0);
      const out = new DataView(new ArrayBuffer((until - pos) * 2));
      for (let i = pos; i < until; i++) {
        const sample = pcm[i - first] * 1.5;
        // Leave ordinary peaks unchanged. Ease stacked drum accents into the
        // available headroom instead of clipping an entire transient flat.
        const v = hasDrums && Math.abs(sample) > .87
          ? Math.sign(sample) * (.87 + .129 * Math.tanh((Math.abs(sample) - .87) / .129))
          : Math.max(-1, Math.min(1, sample));
        out.setInt16((i - pos) * 2, Math.round(v * 32767), true);
      }
      chunks.push(new Blob([out.buffer]));
    }
    return new Blob(chunks, {type:'audio/wav'});
  }
  return {wake, testSound, hush, hear, run, mix, refreshDrums, practice, midi, wav, duration, freqNote};
})();
