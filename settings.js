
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
      selectedTheme === 'light' ? '#eee8dc' : '#090909'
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
    /* SETTINGS HEADER BUTTON */
    #niniSettingsButton {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 38px;
      height: 38px;
      padding: 0;
      margin-left: 2px;
      border-radius: 8px;
      border: 1px solid rgba(214,181,109,.4);
      background: #171717;
      color: #f0dca8;
      font-size: 19px;
      cursor: pointer;
      transition: .25s ease;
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

    /* WARM LIGHT THEME */
    html[data-theme="light"] body {
      background: #eee8dc !important;
      color: #30291f !important;
    }

    html[data-theme="light"] header {
      background: rgba(238,232,220,.97) !important;
      border-color: rgba(139,106,44,.25) !important;
    }

    html[data-theme="light"] nav a {
      color: #554832 !important;
    }

    html[data-theme="light"] .logo,
    html[data-theme="light"] h1,
    html[data-theme="light"] h2,
    html[data-theme="light"] h3 {
      color: #85642f !important;
    }

    html[data-theme="light"] section,
    html[data-theme="light"] main {
      color: #30291f;
    }

    html[data-theme="light"] .hero {
      background:
        radial-gradient(ellipse at top,rgba(214,181,109,.2),transparent 65%),
        linear-gradient(180deg,#f5efe3,#eee8dc) !important;
    }

    html[data-theme="light"] .profile-card,
    html[data-theme="light"] .journey-box,
    html[data-theme="light"] .media-card,
    html[data-theme="light"] .card {
      background: #f7f2e8 !important;
      color: #30291f !important;
      border-color: rgba(139,106,44,.3) !important;
    }

    html[data-theme="light"] .journey {
      background: linear-gradient(135deg,#e9dfcc,#f5efe3) !important;
    }

    html[data-theme="light"] footer {
      background: #e4dac8 !important;
    }

    html[data-theme="light"] p,
    html[data-theme="light"] .bio,
    html[data-theme="light"] .detail,
    html[data-theme="light"] footer p {
      color: #665b49;
    }

    html[data-theme="light"] .detail strong {
      color: #85642f;
    }

    html[data-theme="light"] .language-select,
    html[data-theme="light"] .back-btn,
    html[data-theme="light"] .menu-btn {
      background: #f7f2e8 !important;
      color: #85642f !important;
      border-color: rgba(139,106,44,.35) !important;
    }

    html[data-theme="light"] nav {
      background: #eee8dc !important;
    }

    html[data-theme="light"] .toolbar {
      background: #e8dfd0 !important;
    }

    html[data-theme="light"] #niniSettingsButton {
      background: #f7f2e8;
      color: #85642f;
      border-color: rgba(139,106,44,.45);
    }

    html[data-theme="light"] #niniSettingsPanel {
      background: #f7f2e8;
      color: #30291f;
      border-color: #c5a66b;
      box-shadow: 0 12px 35px rgba(70,50,20,.2);
    }

    html[data-theme="light"] .nini-settings-heading h3 {
      color: #85642f !important;
    }

    html[data-theme="light"] #niniSettingsClose {
      background: #e9dfcc;
      color: #85642f;
      border-color: #c5a66b;
    }

    html[data-theme="light"] #niniSettingsPanel label {
      color: #85642f;
    }

    html[data-theme="light"] #niniSettingsPanel select {
      background: #eee8dc;
      color: #30291f;
      border-color: #c5a66b;
    }

    html[data-theme="light"] .nini-settings-note {
      color: #756a58;
    }

    @media(max-width:430px) {
      #niniSettingsButton {
        width: 34px;
        height: 34px;
        font-size: 17px;
      }

      #niniSettingsPanel {
        top: 78px;
        right: 8px;
        width: min(280px, calc(100vw - 16px));
      }
    }
  `;

  document.head.appendChild(style);

  const button = document.createElement('button');
  button.id = 'niniSettingsButton';
  button.type = 'button';
  button.textContent = '⚙';
  button.setAttribute('aria-label', 'Open Settings');
  button.setAttribute('aria-expanded', 'false');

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
      <option value="light">☀️ Warm Light Mode</option>
    </select>

    <p class="nini-settings-note">
      Your appearance preference is saved across all pages.
    </p>
  `;

  // Menu icon को छेउमा Settings राख्ने
  const menuButton =
    document.getElementById('menuBtn') ||
    document.querySelector('.menu-btn');

  if (menuButton && menuButton.parentNode) {
    menuButton.insertAdjacentElement('afterend', button);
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

  function closeSettings() {
    panel.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
  }

  function openSettings() {
    const rect = button.getBoundingClientRect();

    panel.style.top = Math.min(
      rect.bottom + 8,
      window.innerHeight - 260
    ) + 'px';

    panel.style.right = Math.max(
      8,
      window.innerWidth - rect.right
    ) + 'px';

    panel.classList.add('open');
    button.setAttribute('aria-expanded', 'true');
  }

  button.addEventListener('click', () => {
    if (panel.classList.contains('open')) {
      closeSettings();
    } else {
      openSettings();
    }
  });

  closeButton.addEventListener('click', closeSettings);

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

  themeControl.addEventListener('change', () => {
    applyTheme(themeControl.value);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeSettings();
    }
  });
}

applyTheme(getSavedTheme());

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createSettings);
} else {
  createSettings();
}

window.NiNiSettings = {
  getLanguage: getSavedLanguage,
  saveLanguage: savePageLanguage,
  applyTheme
};
