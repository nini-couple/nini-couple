
const SETTINGS = {
  homeLanguageKey: 'nini-home-language',
  homeThemeKey: 'nini-theme',
  pageLanguagePrefix: 'nini-page-language-',
  pageThemePrefix: 'nini-page-theme-'
};

const supportedLanguages = ['en', 'ne', 'hi'];

const pageName = (() => {
  const file = window.location.pathname.split('/').pop() || 'index.html';
  return file.replace(/\.html$/i, '') || 'index';
})();

const isHomePage = pageName === 'index';

/* REMOVE PAGE OVERRIDES */
function clearAllPageOverrides() {
  const keysToRemove = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);

    if (
      key &&
      (
        key.startsWith(SETTINGS.pageLanguagePrefix) ||
        key.startsWith(SETTINGS.pageThemePrefix)
      )
    ) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach(key => localStorage.removeItem(key));
}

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
    clearAllPageOverrides();
  } else {
    localStorage.setItem(
      SETTINGS.pageLanguagePrefix + pageName,
      language
    );
  }
}

/* THEME */
function getSavedTheme() {
  if (isHomePage) {
    return localStorage.getItem(SETTINGS.homeThemeKey) || 'dark';
  }

  return localStorage.getItem(
    SETTINGS.pageThemePrefix + pageName
  ) || localStorage.getItem(SETTINGS.homeThemeKey) || 'dark';
}

function applyTheme(theme, userChange = false) {
  const selectedTheme = theme === 'light' ? 'light' : 'dark';

  if (userChange) {
    if (isHomePage) {
      localStorage.setItem(SETTINGS.homeThemeKey, selectedTheme);
      clearAllPageOverrides();
    } else {
      localStorage.setItem(
        SETTINGS.pageThemePrefix + pageName,
        selectedTheme
      );
    }
  }

  document.documentElement.dataset.theme = selectedTheme;

  if (document.body) {
    document.body.dataset.theme = selectedTheme;
  }

  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      'content',
      selectedTheme === 'light' ? '#e9e3d5' : '#090909'
    );
}

/* CREATE SETTINGS */
function createSettings() {
  if (document.getElementById('niniSettingsButton')) return;

  const style = document.createElement('style');

  style.textContent = `
    /* SETTINGS + MENU GROUP */
    #niniHeaderControls {
      display: inline-flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: flex-end !important;
      gap: 5px !important;
      flex-shrink: 0 !important;
      width: auto !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    #niniHeaderControls #niniSettingsButton {
      box-sizing: border-box;
      display: inline-flex !important;
      align-items: center;
      justify-content: center;
      flex: 0 0 35px;
      width: 35px;
      min-width: 35px;
      height: 35px;
      margin: 0 !important;
      padding: 0;
      border-radius: 9px;
      border: 1px solid rgba(214,181,109,.42);
      background: #171717;
      color: #f0dca8;
      font-size: 19px;
      line-height: 1;
      cursor: pointer;
      transition: .2s ease;
    }

    #niniHeaderControls #niniSettingsButton:hover {
      background: #292319;
      border-color: #d6b56d;
    }

    #niniHeaderControls .menu-btn,
    #niniHeaderControls #menuBtn {
      margin: 0 !important;
      flex-shrink: 0 !important;
    }

    /* SETTINGS PANEL */
    #niniSettingsPanel {
      box-sizing: border-box;
      position: fixed;
      z-index: 999999;
      display: none;
      width: 300px;
      max-width: calc(100vw - 24px);
      max-height: min(440px, calc(100dvh - 125px));
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 17px;
      border: 1px solid #c7ad7b;
      border-radius: 14px;
      background: #191815;
      color: #f2ead9;
      box-shadow: 0 12px 32px rgba(0,0,0,.32);
      font-family: 'DM Sans', Arial, sans-serif;
    }

    #niniSettingsPanel.open {
      display: block;
      animation: niniSettingsOpen .16s ease;
    }

    @keyframes niniSettingsOpen {
      from {
        opacity: 0;
        transform: translateY(-5px);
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
      gap: 10px;
      margin-bottom: 15px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(214,181,109,.22);
    }

    .nini-settings-heading h3 {
      margin: 0;
      color: #e5c990;
      font-size: 20px;
      font-weight: 600;
    }

    #niniSettingsClose {
      display: grid;
      place-items: center;
      width: 30px;
      height: 30px;
      flex-shrink: 0;
      border: 1px solid rgba(214,181,109,.35);
      border-radius: 8px;
      background: #29251d;
      color: #ead9b5;
      font-size: 21px;
      line-height: 1;
      cursor: pointer;
    }

    .nini-settings-label {
      display: block;
      margin: 14px 0 8px;
      color: #d9bd87;
      font-size: 13px;
      font-weight: 600;
    }

    /* CUSTOM OPTIONS */
    .nini-option-list {
      display: grid;
      gap: 7px;
    }

    .nini-option {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 9px;
      width: 100%;
      min-height: 40px;
      padding: 9px 11px;
      border: 1px solid rgba(214,181,109,.22);
      border-radius: 9px;
      background: #24221d;
      color: #eee5d3;
      font-family: inherit;
      font-size: 13px;
      text-align: left;
      cursor: pointer;
      transition: background .15s ease, border-color .15s ease;
    }

    .nini-option:hover {
      border-color: #bda16c;
      background: #302b21;
    }

    .nini-option.active {
      border-color: #c9aa70;
      background: #373023;
      color: #f2d9a8;
    }

    .nini-option-check {
      flex-shrink: 0;
      color: #d7b979;
      font-size: 14px;
      opacity: 0;
    }

    .nini-option.active .nini-option-check {
      opacity: 1;
    }

    .nini-settings-note {
      margin: 13px 0 0;
      color: #b8ad99;
      font-size: 10px;
      line-height: 1.5;
    }

    /* CHAMPAGNE LIGHT THEME */
    html[data-theme="light"] body {
      background: #e9e3d5 !important;
      color: #40382d !important;
    }

    html[data-theme="light"] header {
      background: rgba(233,227,213,.98) !important;
      border-color: #d2c4a8 !important;
      box-shadow: 0 3px 16px rgba(65,49,27,.07) !important;
    }

    html[data-theme="light"] nav {
      background: #e9e3d5 !important;
    }

    html[data-theme="light"] nav a {
      color: #514638 !important;
    }

    html[data-theme="light"] .logo {
      color: #75603d !important;
    }

    html[data-theme="light"] main,
    html[data-theme="light"] section {
      color: #40382d !important;
    }

    html[data-theme="light"] h1,
    html[data-theme="light"] h2,
    html[data-theme="light"] h3,
    html[data-theme="light"] .section-title {
      color: #765d37 !important;
    }

    html[data-theme="light"] p,
    html[data-theme="light"] .bio,
    html[data-theme="light"] .detail {
      color: #625747 !important;
    }

    html[data-theme="light"] .profile-card,
    html[data-theme="light"] .journey-box,
    html[data-theme="light"] .media-card,
    html[data-theme="light"] .card {
      background: #f0eadd !important;
      color: #40382d !important;
      border-color: #d6c7a8 !important;
      box-shadow: 0 5px 18px rgba(65,49,27,.06) !important;
    }

    html[data-theme="light"] .journey {
      background: linear-gradient(135deg,#ded2b9,#f0eadd) !important;
    }

    html[data-theme="light"] footer {
      background: #dcd1bc !important;
      color: #514638 !important;
    }

    html[data-theme="light"] footer p {
      color: #5f5444 !important;
    }

    html[data-theme="light"] .detail strong {
      color: #806541 !important;
    }

    html[data-theme="light"] .language-select,
    html[data-theme="light"] .back-btn,
    html[data-theme="light"] .menu-btn {
      background: #f0eadd !important;
      color: #705b3d !important;
      border-color: #cdbb98 !important;
    }

    html[data-theme="light"] .toolbar {
      background: #e0d6c3 !important;
      color: #40382d !important;
    }

    html[data-theme="light"] input,
    html[data-theme="light"] textarea {
      background: #f3ede1 !important;
      color: #40382d !important;
      border-color: #cdbb98 !important;
    }

    html[data-theme="light"] .hero h1,
    html[data-theme="light"] .hero h2,
    html[data-theme="light"] .hero p {
      color: #f5ead2 !important;
      text-shadow: 0 2px 8px rgba(0,0,0,.65) !important;
    }

    html[data-theme="light"] #niniSettingsButton {
      background: #f0eadd;
      color: #806541;
      border-color: #cdbb98;
    }

    html[data-theme="light"] #niniSettingsPanel {
      background: #f0eadd;
      color: #40382d;
      border-color: #c7ad7b;
      box-shadow: 0 12px 32px rgba(65,49,27,.18);
    }

    html[data-theme="light"] .nini-settings-heading {
      border-bottom-color: #d9cdb7;
    }

    html[data-theme="light"] .nini-settings-heading h3 {
      color: #765d37 !important;
    }

    html[data-theme="light"] #niniSettingsClose {
      background: #e3d8c3;
      color: #705b3d;
      border-color: #cdbb98;
    }

    html[data-theme="light"] .nini-settings-label {
      color: #806541;
    }

    html[data-theme="light"] .nini-option {
      background: #e7dece;
      color: #514638;
      border-color: #d3c3a3;
    }

    html[data-theme="light"] .nini-option:hover {
      background: #ded1b8;
    }

    html[data-theme="light"] .nini-option.active {
      background: #d9c8a7;
      border-color: #ad8c56;
      color: #443726;
    }

    html[data-theme="light"] .nini-option-check {
      color: #765d37;
    }

    html[data-theme="light"] .nini-settings-note {
      color: #756a57;
    }

    @media(max-width:600px) {
      #niniHeaderControls {
        gap: 4px !important;
      }

      #niniHeaderControls #niniSettingsButton {
        width: 34px;
        min-width: 34px;
        height: 34px;
      }

      #niniSettingsPanel {
        width: 290px;
        max-width: calc(100vw - 24px);
        max-height: min(400px, calc(100dvh - 120px));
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

  /* PANEL */
  const panel = document.createElement('div');
  panel.id = 'niniSettingsPanel';

  panel.innerHTML = `
    <div class="nini-settings-heading">
      <h3>⚙ Settings</h3>
      <button id="niniSettingsClose" type="button"
        aria-label="Close Settings">×</button>
    </div>

    <span class="nini-settings-label">
      Language / भाषा / भाषा
    </span>

    <div class="nini-option-list" id="niniLanguageOptions">
      <button class="nini-option" type="button" data-language="en">
        <span>🇬🇧 English</span>
        <span class="nini-option-check">✓</span>
      </button>
      <button class="nini-option" type="button" data-language="ne">
        <span>🇳🇵 नेपाली</span>
        <span class="nini-option-check">✓</span>
      </button>
      <button class="nini-option" type="button" data-language="hi">
        <span>🇮🇳 हिन्दी</span>
        <span class="nini-option-check">✓</span>
      </button>
    </div>

    <span class="nini-settings-label">
      Appearance / Theme
    </span>

    <div class="nini-option-list" id="niniThemeOptions">
      <button class="nini-option" type="button" data-theme-choice="dark">
        <span>🌙 Dark Mode</span>
        <span class="nini-option-check">✓</span>
      </button>
      <button class="nini-option" type="button" data-theme-choice="light">
        <span>✨ Champagne Light</span>
        <span class="nini-option-check">✓</span>
      </button>
    </div>

    <p class="nini-settings-note">
      Your selected language and appearance are saved automatically.
    </p>
  `;

  /* GROUP SETTINGS WITH MENU */
  const menuButton =
    document.getElementById('menuBtn') ||
    document.querySelector('.menu-btn');

  if (menuButton && menuButton.parentNode) {
    const group = document.createElement('div');
    group.id = 'niniHeaderControls';

    menuButton.parentNode.insertBefore(group, menuButton);
    group.appendChild(button);
    group.appendChild(menuButton);
  } else {
    const headerTools = document.querySelector('.header-tools');

    if (headerTools) {
      const group = document.createElement('div');
      group.id = 'niniHeaderControls';
      headerTools.appendChild(group);
      group.appendChild(button);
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

  const closeButton = panel.querySelector('#niniSettingsClose');

  /* OPTION DISPLAY */
  function updateLanguageOptions(language) {
    panel.querySelectorAll('[data-language]').forEach(option => {
      const active = option.dataset.language === language;
      option.classList.toggle('active', active);
      option.setAttribute('aria-pressed', String(active));
    });
  }

  function updateThemeOptions(theme) {
    panel.querySelectorAll('[data-theme-choice]').forEach(option => {
      const active = option.dataset.themeChoice === theme;
      option.classList.toggle('active', active);
      option.setAttribute('aria-pressed', String(active));
    });
  }

  updateLanguageOptions(getSavedLanguage());
  updateThemeOptions(getSavedTheme());

  /* CLOSE PANEL */
  function closeSettings() {
    panel.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
  }

  /* OPEN PANEL */
  function openSettings() {
    const rect = button.getBoundingClientRect();

    panel.classList.add('open');

    const panelWidth = panel.getBoundingClientRect().width;
    const panelHeight = panel.getBoundingClientRect().height;

    const right = Math.max(
      12,
      Math.min(
        window.innerWidth - rect.right,
        window.innerWidth - panelWidth - 12
      )
    );

    const top = Math.max(
      8,
      Math.min(
        rect.bottom + 7,
        window.innerHeight - panelHeight - 12
      )
    );

    panel.style.right = right + 'px';
    panel.style.left = 'auto';
    panel.style.top = top + 'px';

    button.setAttribute('aria-expanded', 'true');
  }

  /* BUTTON CLICK */
  button.addEventListener('click', event => {
    event.stopPropagation();

    if (panel.classList.contains('open')) {
      closeSettings();
    } else {
      openSettings();
    }
  });

  closeButton.addEventListener('click', event => {
    event.stopPropagation();
    closeSettings();
  });

  /* LANGUAGE OPTIONS */
  panel.querySelectorAll('[data-language]').forEach(option => {
    option.addEventListener('click', () => {
      const language = option.dataset.language;

      savePageLanguage(language);
      updateLanguageOptions(language);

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
  });

  /* THEME OPTIONS */
  panel.querySelectorAll('[data-theme-choice]').forEach(option => {
    option.addEventListener('click', () => {
      const theme = option.dataset.themeChoice;

      applyTheme(theme, true);
      updateThemeOptions(theme);
    });
  });

  /* OUTSIDE CLICK */
  document.addEventListener('click', event => {
    const clickedInside =
      panel.contains(event.target) ||
      button.parentElement.contains(event.target);

    if (!clickedInside) {
      closeSettings();
    }
  });

  /* ESCAPE KEY */
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeSettings();
    }
  });

  window.addEventListener('resize', closeSettings);
}

/* APPLY SAVED THEME WITHOUT CHANGING STORAGE */
applyTheme(getSavedTheme(), false);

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
  getTheme: getSavedTheme,
  applyTheme
};
