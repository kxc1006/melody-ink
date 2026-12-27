// Pulse hints for one monophonic part. Equal subdivisions can imply more
// than one tempo. Prefer the observed spacing over an octave of that pulse.
const Tempo = (() => {
  'use strict';
  const clone = x => typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x));

  // Four steps make one beat regardless of how often a hi-hat is played.
  // Keep-timing changes may have rescaled all drum steps together.
  const drumBpm = (bpm, span) => +(bpm / (4 * span)).toFixed(2);

  function estimate(song) {
    const notes = song?.parts?.[song.active ?? 0]?.notes;
    if (!notes?.length || !Number.isFinite(song.bpm) || song.bpm <= 0) return null;
    if (song.parts[song.active ?? 0].tone === 'drums') {
      const bpm = Math.round(drumBpm(song.bpm, notes[0].span));
      return bpm >= 40 && bpm <= 220 ? {bpm, grid:true} : null;
    }
    // Use only attack-to-attack time. Rests between notes advance the clock.
    const at = [];
    let seconds = 0;
    for (const note of notes) {
      if (note.p !== null && (!note.hits || note.hits.length)) {
        if (!Number.isFinite(seconds) || (at.length && seconds <= at[at.length-1])) return null;
        at.push(seconds);
      }
      if (at.length) seconds += note.span * 60 / song.bpm;
    }
    const count = at.length;
    if (count < 4) return null;

    // For each candidate, find the strongest sequence of non-overlapping
    // beats. A split beat can include unequal subdivisions, such as swing.
    // Longer gaps may skip beats but provide less evidence than direct taps.
    const score = new Float64Array(count);
    const matches = new Uint32Array(count);
    let best = 0, bpm = 0;
    for (let candidate=40; candidate<=220; candidate++) {
      const rate = candidate/60;
      for (let i=1; i<count; i++) {
        let value = score[i-1], hits = matches[i-1];
        // Anchor short windows to limit the impact of drift on longer takes.
        const phase = (at[i] - at[Math.floor((i-1)/24)*24])*rate;
        const offset = Math.abs(phase-Math.round(phase));
        const alignment = Math.max(0, 1-16*offset*offset);
        for (let k=1; k<=4 && k<=i; k++) {
          const beats = (at[i]-at[i-k])*rate;
          if (k>1 && beats>1.18) break;
          const whole = k===1 ? Math.max(1, Math.round(beats)) : 1;
          const error = Math.abs(beats-whole);
          if (error>=.18 || whole>8) continue;
          const weight = whole>1 ? .66 : k===1 ? 1 : k===2 ? .8 : k===3 ? .72 : .66;
          const match = weight*(1-(error/.18)**2)*(.74+.26*alignment);
          if (score[i-k]+k*match > value) {
            value = score[i-k]+k*match;
            hits = matches[i-k]+1;
          }
        }
        score[i] = value;
        matches[i] = hits;
      }
      const support = score[count-1]/(count-1);
      if (matches[count-1]>=3 && support>best) { best=support; bpm=candidate; }
    }
    // Short takes need stronger evidence to avoid accidental matches.
    if (best < (count<7 ? .755 : count<12 ? .72 : .65)) return null;
    const confidence = best>=.82 && count>=8 ? 'high' : best>=.71 && count>=5 ? 'medium' : 'low';
    return {bpm, confidence, count};
  }

  // Every track shares one clock. Scale its beat coordinates by the same
  // ratio as BPM to preserve each attack, release and trailing silence.
  function regrid(song, bpm) {
    if (!Number.isFinite(bpm) || bpm<40 || bpm>220 ||
        !Number.isFinite(song.bpm) || song.bpm<=0) throw new RangeError('Invalid tempo');
    const out = clone(song);
    const ratio = bpm/song.bpm;
    out.bpm = bpm;
    for (const part of out.parts) {
      if (part.offset != null) part.offset *= ratio;
      for (const note of part.notes) {
        note.span *= ratio;
        if (note.len != null) note.len *= ratio;
      }
    }
    return out;
  }
  return {estimate, regrid, drumBpm};
})();
