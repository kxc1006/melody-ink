// Drum steps are sixteenths in a 4/4 grid. A step can hold several voices.
// Key 100 means a ghost stroke on the acoustic snare (GM 38) at lower velocity.
const DrumKit = (() => {
  'use strict';
  const text = typeof tr === 'function' ? tr : (zh, en) => en;
  // High to low on the grid. The key stays stable across languages and views.
  const definitions = [
    [49, 'cymbal', '强音镲', 'Crash', '强音镲', 'Crash'],
    [51, 'cymbal', '叮叮镲', 'Ride', '叮叮镲', 'Ride'],
    [53, 'cymbal', '叮叮镲帽', 'Ride bell', '镲帽', 'Ride bell'],
    [46, 'hat', '开镲', 'Open hi-hat', '开镲', 'Open hat'],
    [42, 'hat', '闭镲', 'Closed hi-hat', '闭镲', 'Closed hat'],
    [44, 'hat', '脚踩镲', 'Pedal hi-hat', '脚踩镲', 'Pedal hat'],
    [50, 'tom', '高音嗵鼓', 'High tom', '高嗵鼓', 'High tom'],
    [47, 'tom', '中音嗵鼓', 'Mid tom', '中嗵鼓', 'Mid tom'],
    [43, 'tom', '低音嗵鼓', 'Low tom', '低嗵鼓', 'Low tom'],
    [40, 'snare', '军鼓 2', 'Snare 2', '军鼓 2', 'Snare 2'],
    [37, 'snare', '军鼓边击', 'Side stick', '边击', 'Side stick'],
    [100, 'snare', '军鼓幽灵音', 'Ghost snare', '幽灵音', 'Ghost'],
    [38, 'snare', '军鼓 1', 'Snare', '军鼓 1', 'Snare'],
    [36, 'kick', '底鼓', 'Kick', '底鼓', 'Kick']
  ];
  const byKey = new Map(definitions.map(d => [d[0], d]));
  const lanes = definitions.map(([key, group, zh, en, smallZh, smallEn]) =>
    Object.freeze({
      key, group,
      get name() { return text(zh, en); },
      get short() { return text(smallZh, smallEn); }
    })
  );
  Object.freeze(lanes);

  function name(key) {
    const d = byKey.get(key);
    return d ? text(d[2], d[3]) : text('休止', 'Rest');
  }

  // Last stroke wins for the three positions of one hi-hat and the two
  // velocities of the same snare. Other sounds can coincide on this step.
  const exclusive = new Map([[42,1], [44,1], [46,1], [38,2], [100,2]]);
  function step(hits = [], accents = [], span = .25, shifts) {
    const keys = [];
    for (const key of hits) {
      if (!byKey.has(key)) continue;
      const family = exclusive.get(key);
      if (family) {
        const i = keys.findIndex(k => exclusive.get(k) === family);
        if (i !== -1 && keys[i] !== key) keys.splice(i, 1);
      }
      if (!keys.includes(key)) keys.push(key);
    }
    if (!Number.isFinite(span) || span <= 0) span = .25;
    const note = {p:keys[0] || 0, hits:keys, accents:keys.filter(k => accents.includes(k)), span, len:span};
    // Offsets are fractions of this step's span, per hit. Leave on-grid
    // steps in the original format and drop offsets for removed sounds.
    if (shifts) for (const key of keys) {
      const shift = shifts[key];
      if (Number.isFinite(shift) && shift !== 0) {
        (note.shifts ??= {})[key] = Math.max(-.5, Math.min(.999, shift));
      }
    }
    return note;
  }
  const bar = () => Array.from({length:16}, () => step());
  const keysOf = n => n?.hits ?? (byKey.has(n?.p) ? [n.p] : []);
  const hitCount = notes => notes.reduce((sum, n) => sum + keysOf(n).length, 0);

  function toggle(note, key, accent = false) {
    const hits = keysOf(note);
    const accents = note?.accents || [];
    if (!accent && hits.includes(key)) {
      return step(hits.filter(k => k !== key), accents, note.span, note.shifts);
    }
    const next = accent
      ? (accents.includes(key) ? accents.filter(k => k !== key) : [...accents, key])
      : accents;
    return step([...hits, key], next, note?.span, note?.shifts);
  }

  // One pad strike replaces only its own articulation in the destination
  // step. The working take owns its array. Original step objects stay intact.
  function record(notes, key, stepFloat, {quantize=true, accent=false, loop=false} = {}) {
    if (!Array.isArray(notes) || !notes.length || !byKey.has(key) || !Number.isFinite(stepFloat)) return null;
    const end = notes.length;
    const at = loop ? Math.max(0, stepFloat) % end : Math.max(0, Math.min(stepFloat, end));
    const nearest = Math.round(at);
    // A late free hit belongs at the tail, not before the next downbeat.
    // Only quantized loop takes can move such a hit to the first step.
    const index = quantize && loop ? nearest % end : Math.min(nearest, end - 1);
    const old = notes[index];
    if (!old) return null;
    const accents = (old.accents || []).filter(k => k !== key);
    if (accent) accents.push(key);
    const shifts = {...old.shifts, [key]:quantize ? 0 : at - index};
    const note = step([...keysOf(old), key], accents, old.span, shifts);
    notes[index] = note;
    return {index, note};
  }

  // A detached result lets the editor undo post-recording alignment. A
  // former last step may now have a following bar, so round each hit again.
  function snap(notes, {loop=false} = {}) {
    const aligned = notes.map(n => step([], [], n.span));
    notes.forEach((n, i) => {
      for (const key of keysOf(n)) {
        record(aligned, key, i + (n.shifts?.[key] || 0), {loop, accent:n.accents?.includes(key)});
      }
    });
    return aligned;
  }

  // No style sheet or external assets are needed in the exported score.
  function score(notes, barIndex = 0) {
    const index = Number.isSafeInteger(barIndex) && barIndex >= 0 ? barIndex : 0;
    const cells = notes.slice(index * 16, index * 16 + 16);
    const used = new Set(cells.flatMap(keysOf).filter(k => byKey.has(k)));
    const rows = lanes.filter(lane => used.size ? used.has(lane.key) : [42, 38, 36].includes(lane.key));
    const left = 112, right = 528, width = 536, dx = (right-left)/16;
    const top = 36, dy = 28, bottom = top + rows.length*dy;
    const ink = '#27231e', accent = '#b44227', muted = '#71685a';
    const title = text('架子鼓 · 第 '+(index+1)+' 小节','Drums · Bar '+(index+1));
    const marked = cells.some(n => n?.accents?.some(k => used.has(k) && keysOf(n).includes(k)));
    const height = bottom + (marked ? 31 : 8);
    const parts = [
      '<svg class="notation-bar drum-score" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" width="'+width+'" height="'+height+'" data-start="'+left+'" data-end="'+right+'" role="img" aria-label="'+title+'" font-family="system-ui, sans-serif" fill="'+ink+'">',
      '<title>'+title+'</title>'
    ];
    const out = s => parts.push(s);
    const summary = cells.map((n, i) => {
      const voices = keysOf(n).filter(k => byKey.has(k)).map(k =>
        name(k) + (n.accents?.includes(k) ? text('重音',' accented') : ''));
      return voices.length ? text('第 '+(i+1)+' 格 ', 'Step '+(i+1)+' ') + voices.join(text('、', ', ')) : '';
    }).filter(Boolean);
    out('<desc>'+(summary.join(text('。', '. ')) || text('整小节休止', 'Full bar rest'))+'</desc>');
    const x = i => left + (i + .5)*dx;
    const label = (pos, y, val, anchor, size, color, weight) => out(
      '<text x="'+pos+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'">'+val+'</text>');
    const ring = (cx, cy) => out('<circle cx="'+cx+'" cy="'+cy+'" r="10.5" fill="none" stroke="'+accent+'" stroke-width="2"/>');

    label(8, 25, text('第 '+(index+1)+' 小节', 'Bar '+(index+1)), 'start', 17, accent, 700);
    for (let i = 0; i < 16; i++) {
      const down = i % 4 === 0;
      label(x(i), 25, down ? i/4 + 1 : ['', 'e', '&amp;', 'a'][i % 4],
        'middle', down ? 20 : 16, down ? ink : muted, down ? 700 : 400);
    }
    for (let j = 0; j <= rows.length; j++) {
      out('<path d="M6 '+(top+j*dy)+'H'+right+'" stroke="#c4bbac"/>');
    }
    for (let i = 0; i <= 16; i++) {
      out('<path d="M'+(left+i*dx)+' '+top+'V'+bottom+'" stroke="'+(i%4 ? '#ddd5c5' : '#837868')+'" stroke-width="'+(i%4 ? 1 : 1.6)+'"/>');
    }
    rows.forEach((lane, j) => {
      const cy = top + (j + .5)*dy;
      label(8, cy+5.5, lane.short, 'start', 16, ink, 550);
      cells.forEach((n, i) => {
        if (!keysOf(n).includes(lane.key)) return;
        const hit = n.accents?.includes(lane.key);
        const cx = x(i), color = hit ? accent : ink;
        out('<g data-key="'+lane.key+'" data-step="'+i+'">');
        if (hit) ring(cx, cy);
        if (lane.group === 'hat' || lane.group === 'cymbal' || lane.key === 37) {
          out('<path d="M'+(cx-5)+' '+(cy-5)+'l10 10m-10 0l10 -10" stroke="'+color+'" stroke-width="3" stroke-linecap="round"/>');
        } else if (lane.key === 100) {
          out('<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="none" stroke="'+color+'" stroke-width="2"/>');
        } else {
          out('<circle cx="'+cx+'" cy="'+cy+'" r="6" fill="'+color+'"/>');
        }
        out('</g>');
      });
    });
    if (marked) {
      ring(20, bottom+16);
      label(38, bottom+21, text('重音', 'Accent'), 'start', 15, accent, 600);
    }
    out('</svg>');
    return parts.join('');
  }
  return {get lanes() { return lanes; }, name, step, bar, hitCount, toggle, record, snap, score};
})();
