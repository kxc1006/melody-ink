// Inlined by build-zh.cjs. Keep the original player and the timing path
// synchronous. Until a file arrives, the editor can play a synth or short hit.
window.InkSamples = (() => {
  'use strict';
  const allowed = new Set(/* instruments */[]);
  const drumFile = '../drum-bank.js';
  const pending = new Map(), failed = new Set();
  const shortKit = window.InkDrums;
  let wanted = new Set();
  const ready = tone => allowed.has(tone) && (tone === 'drums'
    ? !!window.InkDrums && window.InkDrums !== shortKit
    : !!window.InkBank[tone]?.length);
  function status() {
    const missing = [...wanted].filter(k => !ready(k));
    document.getElementById('bankLoading').hidden = !missing.some(k => pending.has(k));
    document.getElementById('bankError').hidden = !missing.some(k => failed.has(k));
  }
  function load(tone) {
    if (ready(tone)) return Promise.resolve(true);
    if (!allowed.has(tone) || failed.has(tone)) return Promise.resolve(false);
    if (pending.has(tone)) return pending.get(tone);
    const el = document.createElement('script');
    el.async = true;
    el.src = tone === 'drums' ? drumFile : 'audio/' + tone + '.js';
    let done;
    const work = new Promise(resolve => {done = resolve});
    pending.set(tone, work);
    el.onload = el.onerror = () => {
      const ok = ready(tone);
      if (!ok) failed.add(tone);
      pending.delete(tone);
      el.remove();
      status();
      done(ok);
    };
    document.head.append(el);
    return work;
  }
  function sync(parts) {
    wanted = new Set(parts.map(p => p.tone).filter(k => allowed.has(k)));
    for (const k of wanted) if (!ready(k)) load(k);
    status();
  }
  function preview(tone) {
    if (!ready(tone)) { failed.delete(tone); load(tone); }
  }
  // A stalled or offline network must never prevent an export.
  async function wait(parts) {
    const requests = [...new Set(parts.map(p => p.tone))].map(load);
    let timer;
    try {
      return await Promise.race([
        Promise.all(requests).then(results => results.every(Boolean)),
        new Promise(resolve => {timer = setTimeout(() => resolve(false), 3500)})
      ]);
    } finally { clearTimeout(timer); }
  }
  window.addEventListener('online', () => {
    failed.clear();
    for (const k of wanted) if (!ready(k)) load(k);
    status();
  });
  return {sync, preview, ready, wait};
})();
