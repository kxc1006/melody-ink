(() => {
  'use strict';
  // Each partial is [frequency ratio, peak amplitude, attack, decay, held fraction].
  const keys = [
    [1, .254, .006, 1.5, .32],
    [2, .048, .004, .64, .08],
    [3, .032, .004, .36, .04],
    [5, .012, .003, .17, 0],
    [11.86, .009, .002, .069, 0]
  ];
  const bass = [
    [1, .227, .008, 1.23, .24],
    [2, .104, .005, .87, .11],
    [3, .062, .004, .56, .08],
    [4, .024, .003, .23, .02],
    [6, .018, .003, .11, 0],
    [9, .012, .002, .058, 0]
  ];
  const air = [
    [1, .266, .031, .14, .84],
    [2, .042, .024, .16, .58],
    [3, .026, .029, .2, .46],
    [4, .009, .015, .09, .1]
  ];

  const pluck = [
    [1, .228, .003, .68, .075], [2, .094, .002, .54, .05],
    [3, .052, .003, .32, .02], [4, .018, .002, .17, .01],
    [5, .044, .0018, .16, .01], [7, .039, .002, .095, 0],
    [11, .019, .0015, .044, 0], [13, .008, .002, .064, 0]
  ];
  const strings = [
    [1, .124, .077, .28, .82], [.9975, .059, .11, .4, .79],
    [1.003, .053, .092, .54, .72], [2, .061, .071, .42, .82],
    [2.009, .029, .077, .51, .73], [3, .038, .064, .4, .68],
    [4, .022, .06, .35, .62], [5.003, .016, .062, .38, .47],
    [6, .009, .072, .42, .51], [7, .006, .065, .24, .41]
  ];
  // Noise is local to the rendering context and reused between notes.
  const breath = new WeakMap();
  function wind(ctx) {
    if (!breath.has(ctx)) {
      const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .45), ctx.sampleRate);
      const samples = buf.getChannelData(0);
      let seed = 6031;
      for (let i = 0; i < samples.length; i++) {
        seed = Math.imul(seed, 1664525) + 1013904223 | 0;
        samples[i] = seed / 2147483648;
      }
      breath.set(ctx, buf);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = breath.get(ctx);
    noise.loop = true;
    return noise;
  }

  // One independent buffer per GM drum key. Never transpose a neighbouring
  // instrument or sustain a sample for the length of a sequencer cell.
  const drums = new WeakMap();
  const drumDuration = key => window.InkDrums?.[key]?.duration || 0;
  function hit(ctx, destination, key, when, velocity) {
    const sample = window.InkDrums?.[key];
    if (!sample || !(velocity > 0)) return {stop() {}};
    let buffer = drums.get(sample);
    if (!buffer) {
      const bytes = atob(sample.pcm);
      buffer = ctx.createBuffer(1, bytes.length / 2, sample.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const word = bytes.charCodeAt(2*i) | bytes.charCodeAt(2*i+1) << 8;
        data[i] = ((word << 16) >> 16) / 32768;
      }
      drums.set(sample, buffer);
    }
    const source = ctx.createBufferSource(), gate = ctx.createGain();
    // Give ghost notes a clear drop in level and leave room for stacked accents.
    const level = velocity <= 92 ? (velocity / 92) ** 1.35 : 1 + (Math.min(127, velocity) - 92) / 160;
    source.buffer = buffer;
    gate.gain.value = level;
    source.connect(gate);
    gate.connect(destination);
    const start = Math.max(when, ctx.currentTime);
    let cut = start + sample.duration, ended = false;
    source.onended = () => {
      ended = true;
      source.disconnect();
      gate.disconnect();
    };
    source.start(start);
    function stop(at = ctx.currentTime) {
      const off = Math.max(ctx.currentTime, at);
      if (ended || off >= cut) return;
      cut = off;
      // Choke an open hat with a short fade. Cancelling a future hit is silent.
      gate.gain.cancelScheduledValues(off);
      gate.gain.setValueAtTime(off <= start ? 0 : level, off);
      if (off > start) gate.gain.linearRampToValueAtTime(0, off + .012);
      source.stop(off <= start ? off : off + .012);
    }
    return {stop};
  }

  function play(ctx, destination, midi, when = ctx.currentTime, timbre = 'keys', velocity = 92) {
    if (timbre === 'drums') return hit(ctx, destination, midi, when, velocity);
    if (window.InkPlayer && window.InkBank[timbre]) {
      return window.InkPlayer.play(ctx, destination, midi, when, timbre);
    }
    const start = Math.max(ctx.currentTime, when);
    const hz = 440 * 2 ** ((midi - 69) / 12);
    const tone = ({keys, air, pluck, strings, bass})[timbre] || keys;
    const release = tone === strings ? .28 : tone === keys ? .158 : tone === air ? .115 : .094;
    const gate = ctx.createGain();
    gate.connect(destination);
    const sources = [];
    function partial(source, output, peak, attack, decay, hold) {
      const env = ctx.createGain();
      const t = start + attack;
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(peak, t);
      env.gain.setTargetAtTime(peak * hold, t + .001, decay);
      output.connect(env);
      env.connect(gate);
      sources.push(source);
      source.start(start);
    }
    for (const [ratio, peak, attack, decay, hold] of tone) {
      if (hz * ratio >= ctx.sampleRate * .49) continue;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = hz * ratio;
      partial(osc, osc, peak, attack, decay, hold);
    }
    if (tone === air) {
      const noise = wind(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = Math.max(1500, Math.min(3800, hz * 4.5));
      filter.Q.value = 1.05;
      noise.connect(filter);
      partial(noise, filter, .044, .015, .069, .35);
    }

    // An independent release gate lets an earlier stop replace a scheduled
    // one without touching the oscillators' ongoing attack/decay envelopes.
    let cut = Infinity;
    function stop(at = ctx.currentTime) {
      const time = Math.max(ctx.currentTime, at);
      if (time >= cut) return;
      cut = time;
      const cancel = time <= start;
      gate.gain.cancelScheduledValues(time);
      gate.gain.setValueAtTime(cancel ? 0 : 1, time);
      const end = cancel ? time : time + release;
      if (!cancel) {
        gate.gain.exponentialRampToValueAtTime(.0001, end - .002);
        gate.gain.linearRampToValueAtTime(0, end);
      }
      for (const source of sources) source.stop(end);
    }
    if (sources.length) {
      sources[0].onended = () => {
        gate.disconnect();
        sources.length = 0;
      };
      stop(start + 180);
    } else gate.disconnect();
    return { stop };
  }
  window.HumVoice = { play, drumDuration };
})();
