// Pitches and tuning are sounding MIDI notes. String 0 is the highest string.
const Fingering = (() => {
  'use strict';
  const midi = p => Number.isInteger(p) && p >= 0 && p <= 127;
  function arrange(pitches, tuning, maxFret = tuning.length === 6 ? 22 : 20) {
    const result = Array(pitches.length).fill(null);
    const limit = Math.max(0, Math.min(127, Math.floor(+maxFret || 0)));
    const bass = tuning.length <= 5;
    const cache = new Map();

    // Model the index-finger position separately. An open string need not move
    // the hand back to the nut, and two nearby frets can share a position.
    function choices(p) {
      if (!midi(p)) return [];
      if (cache.has(p)) return cache.get(p);
      const list = [];
      tuning.forEach((open, string) => {
        const fret = p - open;
        if (!midi(open) || fret < 0 || fret > limit) return;
        const first = Math.max(1, fret - 3);
        const last = fret || Math.max(1, limit - 3);
        for (let pos = first; pos <= last; pos++) {
          const stretch = bass && pos <= 5 && fret - pos === 3 ? 1.1 : 0;
          const cost = stretch + (fret ? .09 + .038*fret + .065*Math.max(0,fret-12) : 0);
          list.push({string, fret, pos, cost});
        }
      });
      cache.set(p, list);
      return list;
    }

    let sequence = [], previous = null, scores = null;
    function finish() {
      if (!sequence.length) return;
      let best = 0;
      for (let i=1; i<scores.length; i++) if (scores[i]<scores[best]) best=i;
      for (let i=sequence.length-1; i>=0; i--) {
        const step = sequence[i], {string, fret} = step.options[best];
        result[step.index] = {string, fret};
        best = step.parents[best];
      }
      sequence = []; previous = scores = null;
    }
    for (let index=0; index<pitches.length; index++) {
      const options = choices(pitches[index]);
      if (!options.length) { finish(); continue; }
      const parents = new Int32Array(options.length), costs = new Float64Array(options.length);
      const repeated = pitches[index] === pitches[index-1];
      for (let k=0; k<options.length; k++) {
        const b = options[k];
        if (!previous) { costs[k] = b.cost + .05*(b.pos-1); continue; }
        let best = Infinity;
        for (let j=0; j<previous.length; j++) {
          const a = previous[j], shift = Math.abs(a.pos-b.pos);
          const crossing = Math.abs(a.string-b.string);
          const move = shift ? (a.fret && b.fret ? 1.25 + shift*1.1 : .22 + shift*.36) : 0;
          const skip = crossing*.34 + Math.max(0,crossing-1)*.56;
          const change = repeated && crossing ? 3.5 : 0;
          const fingers = a.fret && b.fret ? Math.abs(a.fret-b.fret)*.07 : 0;
          const cost = scores[j] + move + skip + change + fingers;
          if (cost < best) { best=cost; parents[k]=j; }
        }
        costs[k] = best + b.cost;
      }
      sequence.push({index, options, parents});
      previous = options; scores = costs;
    }
    finish();
    return result;
  }

  const roots = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const forms = [
    ['', [0,4,7]], ['m',[0,3,7]], ['dim',[0,3,6]], ['aug',[0,4,8]],
    ['sus4',[0,5,7]], ['sus2',[0,2,7]], ['7',[0,4,7,10]],
    ['maj7',[0,4,7,11]], ['m7',[0,3,7,10]], ['m7b5',[0,3,6,10]], ['dim7',[0,3,6,9]]
  ];
  const degrees = {
    C:'I', Dm:'ii', Em:'iii', F:'IV', G:'V', Am:'vi', Bdim:'vii°',
    Cmaj7:'Imaj7', Dm7:'ii7', Em7:'iii7', Fmaj7:'IVmaj7', G7:'V7', Am7:'vi7', Bm7b5:'viiø7'
  };
  function recognize(bar) {
    if (!bar || bar.total < .35) return null;
    const {weights, total, low} = bar;
    const evidence = Array.from(weights, v => v/total);
    const strong = evidence.filter(v => v>=.065).length;
    if (strong < 3 || strong > 4) return null;
    let best = null, next = -Infinity;
    for (let root=0; root<12; root++) {
      if (evidence[root]<.075) continue;
      for (const [suffix, steps] of forms) {
        const w = steps.map(d => evidence[(root+d)%12]);
        const cover = w.reduce((x,y)=>x+y,0), weakest = Math.min(...w);
        if (weakest < .065 || cover < .82) continue;
        // Passing tones carry less weight than sustained notes. Prefer simpler
        // triads when a fleeting fourth pitch could imply a seventh.
        const score = cover + .17*weakest + .055*w[0] + (low<128 && low%12===root ? .058 : 0)
          - (steps.length===4 ? .076 : 0) - (suffix.startsWith('sus') ? .035 : 0);
        if (!best || score>best.score) {
          if (best) next = best.score;
          best = {name:roots[root]+suffix, score, cover};
        } else next = Math.max(next, score);
      }
    }
    if (!best || best.score-next<.012) return null;
    return {name:best.name, degree:best.cover>=.87 ? degrees[best.name] || '—' : '—'};
  }
  function chords(parts, barCount) {
    const count = Math.max(0, Math.floor(Number.isFinite(barCount)?barCount:0));
    const bars = Array(count).fill(null);
    for (const part of parts) {
      if (!Array.isArray(part) || part.muted) continue;
      for (const e of part) {
        if (!e || !midi(e.pitch) || !Number.isFinite(e.at) || !Number.isFinite(e.off)) continue;
        const start = Math.max(0,e.at), end = Math.min(count*4,e.off);
        if (end<=start) continue;
        for (let b=Math.floor(start/4); b<count && b*4<end; b++) {
          const length = Math.min(end,b*4+4) - Math.max(start,b*4);
          const bar = bars[b] ||= {weights:new Float64Array(12),total:0,low:128};
          const weight = length * (start<=b*4+.01 ? 1.12 : 1);
          bar.weights[e.pitch%12] += weight;
          bar.total += weight;
          if (length>=.15) bar.low = Math.min(bar.low,e.pitch);
        }
      }
    }
    return bars.map(recognize);
  }
  return {arrange, chords};
})();
