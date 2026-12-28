
const SETTINGS = {
  homeLanguageKey: 'nini-home-language',
  themeKey: 'nini-theme',
  pageLanguagePrefix: 'nini-page-language-'
};

const supportedLanguages = ['en', 'ne', 'hi'];

const pageName = (() => {
  const file = window.location.pathname.split('/').pop() || 'index.html';
  return file.replace('.html', '');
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
      selectedTheme === 'light' ? '#f7f4ed' : '#090909'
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
    #niniSettingsButton {
      position: fixed;
      right: 16px;
      bottom: 18px;
      z-index: 9998;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      border: 1px solid #d6b56d;
      background: #111;
      color: #f0dca8;
      font-size: 23px;
      cursor: pointer;
      box-shadow: 0 4px 18px #0008;
    }

    #niniSettingsPanel {
      position: fixed;
      right: 16px;
      bottom: 76px;
      z-index: 9999;
      width: min(290px, calc(100vw - 32px));
      padding: 18px;
      border: 1px solid #d6b56d;
      border-radius: 14px;
      background: #111;
      color: #f7f4ed;
      box-shadow: 0 8px 30px #000a;
      font-family: Arial, sans-serif;
      display: none;
    }

    #niniSettingsPanel.open {
      display: block;
    }

    #niniSettingsPanel h3 {
      margin: 0 0 16px;
      color: #f0dca8;
    }

    #niniSettingsPanel label {
      display: block;
      margin: 12px 0 7px;
      color: #d6b56d;
      font-size: 14px;
    }

    #niniSettingsPanel select {
      width: 100%;
      padding: 11px;
      border: 1px solid #d6b56d;
      border-radius: 8px;
      background: #090909;
      color: #f7f4ed;
      font-size: 14px;
    }

    html[data-theme="light"] body {
      background: #f7f4ed !important;
      color: #24211b !important;
    }

    html[data-theme="light"] main,
    html[data-theme="light"] .profile-section,
    html[data-theme="light"] .media-card,
    html[data-theme="light"] #niniSettingsPanel {
      background: #fff !important;
      color: #24211b !important;
    }

    html[data-theme="light"] .toolbar {
      background: #f7f4ed !important;
    }

    html[data-theme="light"] h1,
    html[data-theme="light"] h2,
    html[data-theme="light"] h3 {
      color: #8b6a2c !important;
    }

    html[data-theme="light"] #niniSettingsButton {
      background: #fff;
      color: #8b6a2c;
    }

    html[data-theme="light"] #niniSettingsPanel h3 {
      color: #8b6a2c;
    }

    html[data-theme="light"] #niniSettingsPanel label {
      color: #8b6a2c;
    }
  `;

  document.head.appendChild(style);

  const button = document.createElement('button');
  button.id = 'niniSettingsButton';
  button.type = 'button';
  button.textContent = '⚙️';
  button.setAttribute('aria-label', 'Settings');

  const panel = document.createElement('div');
  panel.id = 'niniSettingsPanel';

  panel.innerHTML = `
    <h3>⚙️ Settings</h3>

    <label for="niniSettingsLanguage">Language / भाषा / भाषा</label>
    <select id="niniSettingsLanguage">
      <option value="en">🇬🇧 English</option>
      <option value="ne">🇳🇵 नेपाली</option>
      <option value="hi">🇮🇳 हिन्दी</option>
    </select>

    <label for="niniSettingsTheme">Appearance / Theme</label>
    <select id="niniSettingsTheme">
      <option value="dark">🌙 Dark Mode</option>
      <option value="light">☀️ Light Mode</option>
    </select>
  `;

  document.body.append(button, panel);

  const languageControl = panel.querySelector('#niniSettingsLanguage');
  const themeControl = panel.querySelector('#niniSettingsTheme');

  languageControl.value = getSavedLanguage();
  themeControl.value = getSavedTheme();

  button.addEventListener('click', () => {
    panel.classList.toggle('open');
  });

  languageControl.addEventListener('change', () => {
    const language = languageControl.value;

    savePageLanguage(language);

    const existingSelector =
      document.getElementById('languageSelector') ||
      document.getElementById('languageSelect') ||
      document.getElementById('languageSelector');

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
