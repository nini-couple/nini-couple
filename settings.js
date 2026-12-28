
const SETTINGS = {
  homeLanguageKey: 'nini-home-language',
  themeKey: 'nini-theme',
  pageLanguagePrefix: 'nini-page-language-'
};

const supportedLanguages = ['en', 'ne', 'hi'];

const pageName = (() => {
  const file = window.location.pathname.split('/').pop() || 'index.html';
  return file.replace(/\.html$/i, '') || 'index';
})();

const isHomePage = pageName === 'index';

function getSavedLanguage() {
  if (isHomePage) {
    return localStorage.getItem(SETTINGS.homeLanguageKey) || 'en';
  }

  return localStorage.getItem(
    SETTINGS.pageLanguagePrefix + pageName
  ) || localStorage.getItem(SETTINGS.homeLanguageKey) || 'en';
}

function getSavedTheme() {
  return localStorage.getItem(SETTINGS.themeKey) || 'dark';
}

function applyTheme(theme) {
  const selectedTheme = theme === 'light' ? 'light' : 'dark';

  document.documentElement.dataset.theme = selectedTheme;
  document.body.dataset.theme = selectedTheme;

  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      'content',
      selectedTheme === 'light' ? '#e9e8df' : '#090909'
    );

  localStorage.setItem(SETTINGS.themeKey, selectedTheme);
}

function savePageLanguage(language) {
  if (!supportedLanguages.includes(language)) return;

  if (isHomePage) {
    localStorage.setItem(SETTINGS.homeLanguageKey, language);
  } else {
    localStorage.setItem(
      SETTINGS.pageLanguagePrefix + pageName,
      language
    );
  }
}

function createSettings() {
  if (document.getElementById('niniSettingsButton')) return;

  const style = document.createElement('style');

  style.textContent = `
    /* SETTINGS BUTTON */
    #niniSettingsButton {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      padding: 0;
      margin: 0 4px 0 0;
      border-radius: 8px;
      border: 1px solid rgba(214,181,109,.4);
      background: #171717;
      color: #f0dca8;
      font-size: 19px;
      cursor: pointer;
      transition: .25s ease;
      line-height: 1;
    }

    #niniSettingsButton:hover {
      background: #282116;
      border-color: #d6b56d;
      transform: rotate(25deg);
    }

    /* SETTINGS PANEL */
    #niniSettingsPanel {
      position: fixed;
      z-index: 99999;
      top: 85px;
      right: 12px;
      width: min(290px, calc(100vw - 24px));
      padding: 18px;
      border: 1px solid #d6b56d;
      border-radius: 13px;
      background: #111;
      color: #f7f4ed;
      box-shadow: 0 12px 35px rgba(0,0,0,.4);
      font-family: 'DM Sans', Arial, sans-serif;
      display: none;
    }

    #niniSettingsPanel.open {
      display: block;
      animation: niniSettingsOpen .18s ease;
    }

    @keyframes niniSettingsOpen {
      from {
        opacity: 0;
        transform: translateY(-7px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .nini-settings-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 17px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(214,181,109,.22);
    }

    .nini-settings-heading h3 {
      margin: 0;
      color: #f0dca8;
      font-size: 21px;
      font-weight: 600;
    }

    #niniSettingsClose {
      width: 30px;
      height: 30px;
      display: grid;
      place-items: center;
      border: 1px solid rgba(214,181,109,.35);
      border-radius: 7px;
      background: #211d16;
      color: #f0dca8;
      font-size: 21px;
      line-height: 1;
      cursor: pointer;
    }

    #niniSettingsClose:hover {
      background: #d6b56d;
      color: #111;
    }

    #niniSettingsPanel label {
      display: block;
      margin: 13px 0 7px;
      color: #d6b56d;
      font-size: 13px;
      font-weight: 500;
    }

    #niniSettingsPanel select {
      display: block;
      width: 100%;
      min-height: 43px;
      padding: 10px 12px;
      border: 1px solid rgba(214,181,109,.4);
      border-radius: 8px;
      background: #090909;
      color: #f7f4ed;
      font-size: 14px;
      outline: none;
      cursor: pointer;
    }

    #niniSettingsPanel select:focus {
      border-color: #d6b56d;
    }

    .nini-settings-note {
      margin-top: 13px;
      color: #aaa49a;
      font-size: 11px;
      line-height: 1.5;
    }

    /* =================================
       SOFT IVORY LIGHT THEME
    ================================= */

    html[data-theme="light"] body {
      background: #e9e8df !important;
      color: #343a32 !important;
    }

    html[data-theme="light"] header {
      background: rgba(233,232,223,.97) !important;
      border-color: #d1d0c3 !important;
      box-shadow: 0 3px 15px rgba(50,55,43,.06) !important;
    }

    html[data-theme="light"] nav {
      background: #e9e8df !important;
    }

    html[data-theme="light"] nav a {
      color: #465044 !important;
    }

    html[data-theme="light"] .logo {
      color: #7d7652 !important;
    }

    html[data-theme="light"] h1,
    html[data-theme="light"] h2,
    html[data-theme="light"] h3 {
      color: #666b4e !important;
    }

    html[data-theme="light"] main,
    html[data-theme="light"] section {
      color: #343a32 !important;
    }

    html[data-theme="light"] .hero {
      background:
        radial-gradient(
          ellipse at top,
          rgba(170,174,139,.22),
          transparent 68%
        ),
        linear-gradient(
          180deg,
          #f0efe6,
          #e9e8df
        ) !important;
    }

    html[data-theme="light"] .profile-card,
    html[data-theme="light"] .journey-box,
    html[data-theme="light"] .media-card,
    html[data-theme="light"] .card {
      background: #f1f0e8 !important;
      color: #343a32 !important;
      border-color: #d1d2c3 !important;
      box-shadow: 0 5px 18px rgba(50,55,43,.07) !important;
    }

    html[data-theme="light"] .journey {
      background: linear-gradient(
        135deg,
        #dedfd2,
        #f1f0e8
      ) !important;
    }

    html[data-theme="light"] footer {
      background: #dcded2 !important;
      color: #465044 !important;
    }

    html[data-theme="light"] p,
    html[data-theme="light"] .bio,
    html[data-theme="light"] .detail,
    html[data-theme="light"] footer p {
      color: #626b5c !important;
    }

    html[data-theme="light"] .detail strong {
      color: #81764c !important;
    }

    html[data-theme="light"] .language-select,
    html[data-theme="light"] .back-btn,
    html[data-theme="light"] .menu-btn {
      background: #f1f0e8 !important;
      color: #626b50 !important;
      border-color: #c9cbb9 !important;
    }

    html[data-theme="light"] .toolbar {
      background: #dedfd3 !important;
      color: #343a32 !important;
    }

    html[data-theme="light"] button {
      border-color: #c9cbb9;
    }

    html[data-theme="light"] input,
    html[data-theme="light"] textarea,
    html[data-theme="light"] select {
      background-color: #f5f4ed;
      color: #343a32;
      border-color: #c9cbb9;
    }

    /* SETTINGS BUTTON - LIGHT */
    html[data-theme="light"] #niniSettingsButton {
      background: #f1f0e8;
      color: #77764f;
      border-color: #c9cbb9;
    }

    html[data-theme="light"] #niniSettingsButton:hover {
      background: #dedfd2;
    }

    /* SETTINGS PANEL - LIGHT */
    html[data-theme="light"] #niniSettingsPanel {
      background: #f1f0e8;
      color: #343a32;
      border-color: #b8b994;
      box-shadow: 0 12px 35px rgba(50,55,43,.18);
    }

    html[data-theme="light"] .nini-settings-heading {
      border-bottom-color: #d5d5c7;
    }

    html[data-theme="light"] .nini-settings-heading h3 {
      color: #666b4e !important;
    }

    html[data-theme="light"] #niniSettingsClose {
      background: #dedfd2;
      color: #626b50;
      border-color: #c9cbb9;
    }

    html[data-theme="light"] #niniSettingsPanel label {
      color: #73764f;
    }

    html[data-theme="light"] #niniSettingsPanel select {
      background: #e9e8df;
      color: #343a32;
      border-color: #c5c7b5;
    }

    html[data-theme="light"] .nini-settings-note {
      color: #747969;
    }

    @media(max-width:430px) {
      #niniSettingsButton {
        width: 34px;
        height: 34px;
        font-size: 17px;
        margin-right: 3px;
      }

      #niniSettingsPanel {
        width: min(280px, calc(100vw - 16px));
      }
    }
  `;

  document.head.appendChild(style);

  /* SETTINGS BUTTON */
  const button = document.createElement('button');
  button.id = 'niniSettingsButton';
  button.type = 'button';
  button.textContent = '⚙';
  button.setAttribute('aria-label', 'Open Settings');
  button.setAttribute('aria-expanded', 'false');

  /* SETTINGS PANEL */
  const panel = document.createElement('div');
  panel.id = 'niniSettingsPanel';

  panel.innerHTML = `
    <div class="nini-settings-heading">
      <h3>⚙ Settings</h3>
      <button id="niniSettingsClose" type="button"
        aria-label="Close Settings">×</button>
    </div>

    <label for="niniSettingsLanguage">
      Language / भाषा / भाषा
    </label>

    <select id="niniSettingsLanguage">
      <option value="en">🇬🇧 English</option>
      <option value="ne">🇳🇵 नेपाली</option>
      <option value="hi">🇮🇳 हिन्दी</option>
    </select>

    <label for="niniSettingsTheme">
      Appearance / Theme
    </label>

    <select id="niniSettingsTheme">
      <option value="dark">🌙 Dark Mode</option>
      <option value="light">☀️ Soft Light Mode</option>
    </select>

    <p class="nini-settings-note">
      Your appearance preference is saved across all pages.
    </p>
  `;

  /* PLACE SETTINGS BEFORE MENU */
  const menuButton =
    document.getElementById('menuBtn') ||
    document.querySelector('.menu-btn');

  if (menuButton && menuButton.parentNode) {
    menuButton.insertAdjacentElement('beforebegin', button);
  } else {
    const headerTools = document.querySelector('.header-tools');

    if (headerTools) {
      headerTools.appendChild(button);
    } else {
      const header = document.querySelector('header');

      if (header) {
        header.appendChild(button);
      } else {
        document.body.appendChild(button);
      }
    }
  }

  document.body.appendChild(panel);

  const languageControl =
    panel.querySelector('#niniSettingsLanguage');

  const themeControl =
    panel.querySelector('#niniSettingsTheme');

  const closeButton =
    panel.querySelector('#niniSettingsClose');

  languageControl.value = getSavedLanguage();
  themeControl.value = getSavedTheme();

  /* CLOSE PANEL */
  function closeSettings() {
    panel.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
  }

  /* OPEN PANEL */
  function openSettings() {
    const rect = button.getBoundingClientRect();

    panel.style.top = Math.max(
      8,
      Math.min(rect.bottom + 8, window.innerHeight - 260)
    ) + 'px';

    panel.style.right = Math.max(
      8,
      window.innerWidth - rect.right
    ) + 'px';

    panel.classList.add('open');
    button.setAttribute('aria-expanded', 'true');
  }

  /* SETTINGS BUTTON CLICK */
  button.addEventListener('click', event => {
    event.stopPropagation();

    if (panel.classList.contains('open')) {
      closeSettings();
    } else {
      openSettings();
    }
  });

  /* CLOSE BUTTON */
  closeButton.addEventListener('click', event => {
    event.stopPropagation();
    closeSettings();
  });

  /* OUTSIDE CLICK AUTO CLOSE */
  document.addEventListener('click', event => {
    const clickedInsideSettings =
      panel.contains(event.target) ||
      button.contains(event.target);

    if (!clickedInsideSettings) {
      closeSettings();
    }
  });

  /* LANGUAGE CHANGE */
  languageControl.addEventListener('change', () => {
    const language = languageControl.value;

    savePageLanguage(language);

    const existingSelector =
      document.getElementById('languageSelector') ||
      document.getElementById('languageSelect');

    if (existingSelector) {
      existingSelector.value = language;
      existingSelector.dispatchEvent(new Event('change'));
    } else {
      document.dispatchEvent(
        new CustomEvent('nini-language-change', {
          detail: { language }
        })
      );
    }
  });

  /* THEME CHANGE */
  themeControl.addEventListener('change', () => {
    applyTheme(themeControl.value);
  });

  /* ESCAPE KEY CLOSE */
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeSettings();
    }
  });

  /* CLOSE IF WINDOW RESIZES */
  window.addEventListener('resize', closeSettings);
}

/* APPLY SAVED THEME */
applyTheme(getSavedTheme());

/* CREATE SETTINGS AFTER PAGE LOAD */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createSettings);
} else {
  createSettings();
}

/* GLOBAL SETTINGS ACCESS */
window.NiNiSettings = {
  getLanguage: getSavedLanguage,
  saveLanguage: savePageLanguage,
  applyTheme
};
