/**
 * EJS Studios - Multi-Language Engine (ES / EN / PT)
 * Pure Vanilla JS, based on HubSocial AI i18n architecture.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'ejsstudios_lang';
  const DEFAULT_LANG = 'es';
  const LANG_CONFIG = {
    es: { code: 'es', label: 'Español', flag: '🇪🇸' },
    en: { code: 'en', label: 'English', flag: '🇺🇸' },
    pt: { code: 'pt', label: 'Português', flag: '🇧🇷' }
  };

  let currentLang = DEFAULT_LANG;

  function getNestedTranslation(obj, path) {
    if (!obj || !path) return null;
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
  }

  function applyLanguage(lang, updateUrl = true) {
    if (!window.TRANSLATIONS || !window.TRANSLATIONS[lang]) return;

    currentLang = lang;
    window.__CURRENT_LANG__ = lang;
    document.documentElement.lang = lang;

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}

    const dictionary = window.TRANSLATIONS[lang];

    // 1. Update Document Title & Meta tags
    if (dictionary.meta) {
      if (dictionary.meta.title) document.title = dictionary.meta.title;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && dictionary.meta.description) metaDesc.setAttribute('content', dictionary.meta.description);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle && dictionary.meta.title) ogTitle.setAttribute('content', dictionary.meta.title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc && dictionary.meta.description) ogDesc.setAttribute('content', dictionary.meta.description);
      const twitterTitle = document.querySelector('meta[name="twitter:title"]');
      if (twitterTitle && dictionary.meta.title) twitterTitle.setAttribute('content', dictionary.meta.title);
      const twitterDesc = document.querySelector('meta[name="twitter:description"]');
      if (twitterDesc && dictionary.meta.description) twitterDesc.setAttribute('content', dictionary.meta.description);
    }

    // 2. textContent elements
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = getNestedTranslation(dictionary, el.getAttribute('data-i18n'));
      if (val !== null && val !== undefined) el.textContent = val;
    });

    // 3. innerHTML elements
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const val = getNestedTranslation(dictionary, el.getAttribute('data-i18n-html'));
      if (val !== null && val !== undefined) el.innerHTML = val;
    });

    // 4. placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = getNestedTranslation(dictionary, el.getAttribute('data-i18n-placeholder'));
      if (val !== null && val !== undefined) el.setAttribute('placeholder', val);
    });

    // 5. Update Language Switcher UI
    const langBtnText = document.getElementById('currentLangLabel');
    const langBtnFlag = document.getElementById('currentLangFlag');
    if (langBtnText && LANG_CONFIG[lang]) langBtnText.textContent = lang.toUpperCase();
    if (langBtnFlag && LANG_CONFIG[lang]) langBtnFlag.textContent = LANG_CONFIG[lang].flag;

    document.querySelectorAll('.lang-option').forEach((opt) => {
      opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
    });

    // 6. Sync URL query parameter (?lang=...) without reload
    if (updateUrl && window.location.protocol !== 'file:' && window.history && window.history.replaceState) {
      try {
        const url = new URL(window.location.href);
        if (lang === DEFAULT_LANG) {
          url.searchParams.delete('lang');
        } else {
          url.searchParams.set('lang', lang);
        }
        window.history.replaceState({}, '', url.toString());
      } catch (e) {}
    }

    // 7. Notify interactive page widgets (e.g. estimator)
    document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang, dictionary } }));
  }

  function detectInitialLanguage() {
    try {
      const urlLang = new URLSearchParams(window.location.search).get('lang');
      if (urlLang && LANG_CONFIG[urlLang]) return urlLang;
    } catch (e) {}

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LANG_CONFIG[saved]) return saved;
    } catch (e) {}

    return DEFAULT_LANG;
  }

  function initLanguageDropdown() {
    const langWrapper = document.querySelector('.lang-selector-wrapper');
    const langBtn = document.getElementById('langBtn');
    const langDropdown = document.getElementById('langDropdown');
    if (!langBtn || !langDropdown) return;

    function toggleDropdown(forceState) {
      const isOpen = typeof forceState === 'boolean' ? forceState : !langDropdown.classList.contains('open');
      langDropdown.classList.toggle('open', isOpen);
      if (langWrapper) langWrapper.classList.toggle('open', isOpen);
      langBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDropdown();
    });

    document.querySelectorAll('.lang-option').forEach((option) => {
      option.addEventListener('click', (e) => {
        e.stopPropagation();
        const selectedLang = option.getAttribute('data-lang');
        if (selectedLang && LANG_CONFIG[selectedLang]) {
          applyLanguage(selectedLang);
          toggleDropdown(false);
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (langDropdown.classList.contains('open') && !langDropdown.contains(e.target) && !langBtn.contains(e.target)) {
        toggleDropdown(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && langDropdown.classList.contains('open')) {
        toggleDropdown(false);
        langBtn.focus();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLanguageDropdown();
    applyLanguage(detectInitialLanguage(), false);
  });

  window.applyLanguage = applyLanguage;
})();
