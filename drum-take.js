// A recording runs against a detached loop in the drum grid's own tempo.
// Convert only this temporary score; keeping the take changes one part.
const DrumTake = (() => {
  'use strict';
  const copy = x => typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x));
  const EPS = 1e-9;
  const width = part => part.notes[0]?.span ?? .25;
  const slot = (n, span) => DrumKit.step(n?.hits, n?.accents, span, n?.shifts);

  // Backing parts are playback-only. A held note can sound at the left
  // edge, but a drum only sounds if its actual attack falls inside [a,b).
  function crop(part, a, b, scale) {
    const drums = part.tone === 'drums', events = [];
    let t = part.offset || 0;
    for (const n of part.notes) {
      if (drums) {
        if (t - n.span / 2 >= b - EPS) break;
        for (const key of n.hits) {
          const at = Math.max(0, t + (n.shifts?.[key] || 0) * n.span);
          if (at >= a - EPS && at < b - EPS) {
            events.push({at:Math.max(a,at), key, loud:n.accents?.includes(key)});
          }
        }
      } else {
        if (t >= b - EPS) break;
        const at = Math.max(a,t), off = Math.min(b, t + Math.min(n.len,n.span));
        if (n.p != null && off > at + EPS) events.push({at, off, n});
      }
      t += n.span;
    }
    // Two backing drum hits in the same source step can straddle a boundary.
    // Pack simultaneous attacks and use the actual gaps for this temporary part.
    const timeline = [];
    if (drums) {
      events.sort((x,y) => x.at - y.at);
      for (const {at,key,loud} of events) {
        if (!timeline.length || at - timeline.at(-1).at > EPS) timeline.push({at,hits:[],accents:[]});
        timeline.at(-1).hits.push(key);
        if (loud) timeline.at(-1).accents.push(key);
      }
    }
    const row = drums ? timeline : events;
    part.offset = row.length ? (row[0].at - a) * scale : 0;
    part.notes = row.map((event, i) => {
      const span = ((row[i+1]?.at ?? b) - event.at) * scale;
      if (drums) return DrumKit.step(event.hits, event.accents, span);
      return {...event.n, span, len:(event.off-event.at)*scale};
    });
  }

  function prepare(song, startBar, barCount) {
    if (!Number.isInteger(barCount) || barCount < 1 || barCount > 8 ||
        !Number.isSafeInteger(startBar) || startBar < 0) throw new RangeError('Invalid recording window');
    const take = copy(song), kit = take.parts[take.active];
    if (kit?.tone !== 'drums') throw new TypeError('Select a drum part');
    const span = width(kit), scale = .25/span;
    const first = 16*startBar, count = 16*barCount;
    const a = (kit.offset || 0) + first*span, b = a + count*span;
    take.bpm = song.bpm * scale;
    for (const part of take.parts) {
      if (part !== kit) crop(part, a, b, scale);
    }
    kit.offset = 0;
    kit.notes = Array.from({length:count}, (_,i) => slot(kit.notes[first+i], .25));
    // Early hits shown in the first cell may actually precede the take.
    // Hide them from the loop without deleting them from the source part.
    const start = kit.notes[0];
    if (a > EPS && start.shifts) {
      const audible = start.hits.filter(k => !(start.shifts[k] < 0));
      kit.notes[0] = DrumKit.step(audible, start.accents, .25, start.shifts);
    }
    return take;
  }

  function restoreEarly(old, next, span) {
    const hidden = old.hits.filter(k => old.shifts[k] < 0 && !next.hits.includes(k));
    if (!hidden.length) return next;
    // Keep new strokes in preference to earlier, mutually exclusive sounds.
    const combined = DrumKit.step([...hidden, ...next.hits],
      [...hidden.filter(k => old.accents.includes(k)), ...next.accents], span,
      {...Object.fromEntries(hidden.map(k => [k, old.shifts[k]])), ...next.shifts});
    const ordered = old.hits.filter(k => combined.hits.includes(k))
      .concat(combined.hits.filter(k => !old.hits.includes(k)));
    return DrumKit.step(ordered, combined.accents, span, combined.shifts);
  }

  function merge(track, startBar, takePart) {
    if (!Number.isSafeInteger(startBar) || startBar < 0) throw new RangeError('Invalid starting bar');
    const out = copy(track.notes), span = width(track), first = startBar*16;
    while (out.length < first) out.push(slot(null, span));
    takePart.notes.forEach((n,i) => {
      const next = slot(n,span);
      out[first+i] = !i && out[first]?.shifts && (first || track.offset > EPS)
        ? restoreEarly(out[first],next,span) : next;
    });
    return out;
  }
  return {prepare, merge};
})();
