// English is the first-run language, independent of the browser's locale.
// Keep the preference separate from songs, display preferences and history.
'use strict';
const Language = (() => {
  const key = 'melodyink.language';
  let english = true;
  try { english = localStorage.getItem(key) !== 'zh-CN' } catch {}

  // A localized demo link overrides the first view, never the stored preference.
  if (typeof location !== 'undefined' && typeof URLSearchParams !== 'undefined') {
    const lang = new URLSearchParams(location.search).get('lang')
      ?? (document.documentElement.lang === 'zh-CN' ? 'zh' : null);
    if (lang === 'en' || lang === 'zh') english = lang === 'en';
  }

  function apply() {
    document.documentElement.lang = english ? 'en' : 'zh-CN';
    // Only annotated interface text is translated. Never inspect user content.
    // Keep the original English in the element, including after a clip preview
    // rebuilds a button. Translate direct text nodes without replacing controls.
    for (const el of document.querySelectorAll('[data-zh]')) {
      const text = Array.from(el.childNodes).find(n => n.nodeType === 3 && n.data.trim());
      if (!text) continue;
      el.dataset.en ??= text.data;
      text.data = english ? el.dataset.en : el.dataset.zh;
    }
    for (const attr of ['aria-label', 'title', 'content']) {
      for (const el of document.querySelectorAll('[data-zh-' + attr + ']')) {
        const en = 'data-en-' + attr;
        if (!el.hasAttribute(en)) el.setAttribute(en, el.getAttribute(attr));
        el.setAttribute(attr, el.getAttribute(english ? en : 'data-zh-' + attr));
      }
    }
    const button = document.getElementById('language');
    button.lang = english ? 'zh-CN' : 'en';
    button.textContent = english ? '中文' : 'EN';
    button.title = english ? 'Switch to Simplified Chinese' : '切换到英文';
    button.setAttribute('aria-label', english ? '中文 · Switch to Simplified Chinese' : 'English · 切换到英文');
  }
  function toggle() {
    english = !english;
    apply();
    try { localStorage.setItem(key, document.documentElement.lang) } catch {}
  }
  apply();
  return { toggle, isEnglish: () => english };
})();
const { isEnglish, toggle: toggleLanguage } = Language;
const tr = (zh, en) => isEnglish() ? en : zh;
// A localized name table keeps stable keys even when the language changes.
function localized(zh, en) {
  return Object.defineProperties({}, Object.fromEntries(Object.keys(zh).map(k =>
    [k, { enumerable: true, get: () => tr(zh[k], en[k]) }]
  )));
}
