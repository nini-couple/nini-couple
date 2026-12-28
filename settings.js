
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

/* LANGUAGE */
function getSavedLanguage() {
  if (isHomePage) {
    return localStorage.getItem(SETTINGS.homeLanguageKey) || 'en';
  }

  return localStorage.getItem(
    SETTINGS.pageLanguagePrefix + pageName
  ) || localStorage.getItem(SETTINGS.homeLanguageKey) || 'en';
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

/* THEME */
function getSavedTheme() {
  return localStorage.getItem(SETTINGS.themeKey) || 'dark';
}

function applyTheme(theme) {
  const selectedTheme = theme === 'light' ? 'light' : 'dark';

  document.documentElement.dataset.theme = selectedTheme;

  if (document.body) {
    document.body.dataset.theme = selectedTheme;
  }

  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      'content',
      selectedTheme === 'light' ? '#e9e5d8' : '#090909'
    );

  localStorage.setItem(SETTINGS.themeKey, selectedTheme);
}

/* CREATE SETTINGS */
function createSettings() {
  if (document.getElementById('niniSettingsButton')) return;

  const style = document.createElement('style');

  style.textContent = `
    /* SETTINGS ICON */
    #niniSettingsButton {
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 35px;
      height: 35px;
      padding: 0;
      margin: 0 0 0 0;
      border-radius: 9px;
      border: 1px solid rgba(214,181,109,.42);
      background: #171717;
      color: #f0dca8;
      font-size: 19px;
      line-height: 1;
      cursor: pointer;
      transition: .2s ease;
    }

    #niniSettingsButton:hover {
      background: #292319;
      border-color: #d6b56d;
      transform: rotate(20deg);
    }

    /* KEEP SETTINGS AND MENU CLOSE */
    #niniSettingsButton + .menu-btn,
    #niniSettingsButton + #menuBtn {
      margin-left: -13px !important;
    }

    /* SETTINGS PANEL */
    #niniSettingsPanel {
      box-sizing: border-box;
      position: fixed;
      z-index: 999999;
      top: 85px;
      right: 12px;
      width: min(380px, calc(100vw - 24px));
      max-height: calc(100dvh - 110px);
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 20px;
      border: 1px solid #c6ad79;
      border-radius: 16px;
      background: #171613;
      color: #f1e8d5;
      box-shadow: 0 14px 40px rgba(0,0,0,.35);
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
      margin-bottom: 18px;
      padding-bottom: 13px;
      border-bottom: 1px solid rgba(214,181,109,.25);
    }

    .nini-settings-heading h3 {
      margin: 0;
      color: #e4c98f;
      font-size: 21px;
      font-weight: 600;
    }

    #niniSettingsClose {
      box-sizing: border-box;
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      border: 1px solid rgba(214,181,109,.4);
      border-radius: 9px;
      background: #282319;
      color: #ead7ad;
      font-size: 22px;
      line-height: 1;
      cursor: pointer;
    }

    #niniSettingsClose:hover {
      background: #d6b56d;
      color: #171613;
    }

    #niniSettingsPanel label {
      display: block;
      margin: 15px 0 8px;
      color: #d9bd83;
      font-size: 13px;
      font-weight: 600;
    }

    #niniSettingsPanel select {
      box-sizing: border-box;
      display: block;
      width: 100%;
      min-height: 46px;
      padding: 10px 12px;
      border: 1px solid rgba(214,181,109,.42);
      border-radius: 10px;
      background: #242119;
      color: #f4ead7;
      font-size: 14px;
      outline: none;
      cursor: pointer;
    }

    #niniSettingsPanel select:focus {
      border-color: #d6b56d;
      box-shadow: 0 0 0 2px rgba(214,181,109,.12);
    }

    .nini-settings-note {
      margin: 15px 0 0;
      color: #b6aa91;
      font-size: 11px;
      line-height: 1.6;
    }

    /* =================================
       SOFT CHAMPAGNE LIGHT THEME
    ================================= */

    html[data-theme="light"] body {
      background: #e9e5d8 !important;
      color: #403b30 !important;
    }

    html[data-theme="light"] header {
      background: rgba(233,229,216,.98) !important;
      border-color: #d3c7ac !important;
      box-shadow: 0 3px 16px rgba(70,58,35,.08) !important;
    }

    html[data-theme="light"] nav {
      background: #e9e5d8 !important;
    }

    html[data-theme="light"] nav a {
      color: #554b39 !important;
    }

    html[data-theme="light"] .logo {
      color: #827047 !important;
    }

    html[data-theme="light"] h1,
    html[data-theme="light"] h2,
    html[data-theme="light"] h3 {
      color: #806b43 !important;
    }

    html[data-theme="light"] main,
    html[data-theme="light"] section {
      color: #403b30 !important;
    }

    html[data-theme="light"] .profile-card,
    html[data-theme="light"] .journey-box,
    html[data-theme="light"] .media-card,
    html[data-theme="light"] .card {
      background: #f0eadc !important;
      color: #403b30 !important;
      border-color: #d5c7a8 !important;
      box-shadow: 0 5px 18px rgba(70,58,35,.07) !important;
    }

    html[data-theme="light"] .journey {
      background: linear-gradient(
        135deg,
        #e2d7bf,
        #f0eadc
      ) !important;
    }

    html[data-theme="light"] footer {
      background: #ded4bf !important;
      color: #514735 !important;
    }

    html[data-theme="light"] p,
    html[data-theme="light"] .bio,
    html[data-theme="light"] .detail,
    html[data-theme="light"] footer p {
      color: #675e4d !important;
    }

    html[data-theme="light"] .detail strong {
      color: #927747 !important;
    }

    html[data-theme="light"] .language-select,
    html[data-theme="light"] .back-btn,
    html[data-theme="light"] .menu-btn {
      background: #f0eadc !important;
      color: #786642 !important;
      border-color: #d1c09c !important;
    }

    html[data-theme="light"] .toolbar {
      background: #e1d8c6 !important;
      color: #403b30 !important;
    }

    html[data-theme="light"] input,
    html[data-theme="light"] textarea,
    html[data-theme="light"] select {
      background-color: #f2ecdf;
      color: #403b30;
      border-color: #d1c09c;
    }

    /* SETTINGS ICON - LIGHT */
    html[data-theme="light"] #niniSettingsButton {
      background: #eee7d7;
      color: #806b43;
      border-color: #cbb98f;
    }

    html[data-theme="light"] #niniSettingsButton:hover {
      background: #e0d3b8;
    }

    /* SETTINGS PANEL - LIGHT */
    html[data-theme="light"] #niniSettingsPanel {
      background: #eee8da;
      color: #403b30;
      border-color: #c5ad7b;
      box-shadow: 0 14px 40px rgba(70,58,35,.2);
    }

    html[data-theme="light"] .nini-settings-heading {
      border-bottom-color: #d9cdb5;
    }

    html[data-theme="light"] .nini-settings-heading h3 {
      color: #806b43 !important;
    }

    html[data-theme="light"] #niniSettingsClose {
      background: #e1d7c3;
      color: #76613c;
      border-color: #cbb98f;
    }

    html[data-theme="light"] #niniSettingsClose:hover {
      background: #c5a66b;
      color: #fffaf0;
    }

    html[data-theme="light"] #niniSettingsPanel label {
      color: #806b43;
    }

    html[data-theme="light"] #niniSettingsPanel select {
      background: #e5ddcb;
      color: #403b30;
      border-color: #cbb98f;
    }

    html[data-theme="light"] .nini-settings-note {
      color: #756a55;
    }

    @media(max-width:600px) {
      #niniSettingsButton {
        width: 34px;
        height: 34px;
        font-size: 18px;
      }

      #niniSettingsPanel {
        left: 12px;
        right: 12px;
        width: auto;
        max-width: 430px;
        margin-left: auto;
        margin-right: auto;
        padding: 18px;
        border-radius: 0 0 15px 15px;
        max-height: calc(100dvh - 105px);
      }
    }

    @media(max-width:360px) {
      #niniSettingsPanel {
        left: 8px;
        right: 8px;
        padding: 15px;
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
      <option value="light">✨ Champagne Light Mode</option>
    </select>

    <p class="nini-settings-note">
      Your selected language and appearance are saved automatically.
    </p>
  `;

  /* PUT SETTINGS BEFORE MENU */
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

  /* OPEN PANEL - KEEP INSIDE SCREEN */
  function openSettings() {
    const rect = button.getBoundingClientRect();

    panel.classList.add('open');

    const panelHeight = panel.getBoundingClientRect().height;

    const preferredTop = rect.bottom + 8;
    const maximumTop = window.innerHeight - panelHeight - 12;

    panel.style.top = Math.max(
      12,
      Math.min(preferredTop, maximumTop)
    ) + 'px';

    button.setAttribute('aria-expanded', 'true');
  }

  /* SETTINGS BUTTON */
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

  /* OUTSIDE TAP CLOSE */
  document.addEventListener('click', event => {
    const clickedInside =
      panel.contains(event.target) ||
      button.contains(event.target);

    if (!clickedInside) {
      closeSettings();
    }
  });

  /* LANGUAGE CHANGE - PANEL STAYS OPEN */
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

  /* THEME CHANGE - PANEL STAYS OPEN */
  themeControl.addEventListener('change', () => {
    applyTheme(themeControl.value);
  });

  /* ESCAPE TO CLOSE */
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeSettings();
    }
  });

  /* CLOSE ON RESIZE */
  window.addEventListener('resize', closeSettings);
}

/* APPLY SAVED THEME */
applyTheme(getSavedTheme());

/* WAIT FOR PAGE */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createSettings);
} else {
  createSettings();
}

/* GLOBAL SETTINGS */
window.NiNiSettings = {
  getLanguage: getSavedLanguage,
  saveLanguage: savePageLanguage,
  applyTheme
};
