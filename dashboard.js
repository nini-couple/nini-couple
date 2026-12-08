
import { getCurrentProfile, signOut } from './auth.js';
import {
  uploadMemory,
  getMemories,
  deleteMemory
} from './media.js';

const welcome = document.getElementById('welcome');
const status = document.getElementById('status');
const logoutButton = document.getElementById('logout');
const languageSelector = document.getElementById('languageSelector');
const backButton = document.getElementById('backButton');
const dashboardTitle = document.getElementById('dashboardTitle');

let currentSession = null;
let currentLanguage = localStorage.getItem('nini-dashboard-language') || 'en';
let galleryElement = null;
let uploadButton = null;

const translations = {
  en: {
    owner: 'Owner Dashboard',
    partner: 'Partner Dashboard',
    checking: 'Checking account...',
    loading: 'Loading dashboard...',
    back: '← Back',
    logout: 'Logout',
    uploadTitle: 'Upload Photo & Video',
    titlePlaceholder: 'Photo or Video Title',
    descriptionPlaceholder: 'Description (Optional)',
    upload: 'Upload Media',
    uploading: 'Uploading...',
    memories: 'Our Memories',
    galleryLoading: 'Gallery Loading...',
    empty: 'No memories have been uploaded yet.',
    delete: 'Delete',
    confirmDelete: 'Are you sure you want to delete this memory?',
    chooseFile: 'Please select a photo or video first.',
    uploadingStatus: 'Uploading, please wait...',
    uploadSuccess: 'Upload successful!',
    deleteSuccess: 'Memory deleted successfully.',
    galleryError: 'Could not load gallery.',
    dashboardReady: 'Account verified. Dashboard ready.',
    loadError: 'Dashboard could not load. Please login again.',
    logoutError: 'Logout failed. Please try again.',
    uploadError: 'Upload failed.',
    deleteError: 'Delete failed.'
  },

  ne: {
    owner: 'Owner Dashboard',
    partner: 'Partner Dashboard',
    checking: 'खाता जाँच हुँदैछ...',
    loading: 'Dashboard खुल्दैछ...',
    back: '← पछाडि',
    logout: 'लगआउट',
    uploadTitle: 'फोटो र भिडियो अपलोड गर्नुहोस्',
    titlePlaceholder: 'फोटो वा भिडियोको शीर्षक',
    descriptionPlaceholder: 'विवरण (ऐच्छिक)',
    upload: 'मिडिया अपलोड गर्नुहोस्',
    uploading: 'अपलोड हुँदैछ...',
    memories: 'हाम्रा सम्झनाहरू',
    galleryLoading: 'Gallery खुल्दैछ...',
    empty: 'अहिलेसम्म कुनै Memory अपलोड भएको छैन।',
    delete: 'हटाउनुहोस्',
    confirmDelete: 'के तपाईं यो Memory हटाउन चाहनुहुन्छ?',
    chooseFile: 'पहिले फोटो वा भिडियो छान्नुहोस्।',
    uploadingStatus: 'अपलोड हुँदैछ, कृपया पर्खनुहोस्...',
    uploadSuccess: 'अपलोड सफल भयो!',
    deleteSuccess: 'Memory हटाइयो।',
    galleryError: 'Gallery खोल्न सकिएन।',
    dashboardReady: 'खाता प्रमाणित भयो। Dashboard तयार छ।',
    loadError: 'Dashboard खोल्न सकिएन। फेरि Login गर्नुहोस्।',
    logoutError: 'Logout हुन सकेन। फेरि प्रयास गर्नुहोस्।',
    uploadError: 'अपलोड असफल भयो।',
    deleteError: 'हटाउन असफल भयो।'
  },

  hi: {
    owner: 'Owner Dashboard',
    partner: 'Partner Dashboard',
    checking: 'खाता जाँचा जा रहा है...',
    loading: 'Dashboard खुल रहा है...',
    back: '← वापस',
    logout: 'लॉगआउट',
    uploadTitle: 'फोटो और वीडियो अपलोड करें',
    titlePlaceholder: 'फोटो या वीडियो का शीर्षक',
    descriptionPlaceholder: 'विवरण (वैकल्पिक)',
    upload: 'मीडिया अपलोड करें',
    uploading: 'अपलोड हो रहा है...',
    memories: 'हमारी यादें',
    galleryLoading: 'Gallery खुल रही है...',
    empty: 'अभी तक कोई Memory अपलोड नहीं हुई है।',
    delete: 'हटाएँ',
    confirmDelete: 'क्या आप इस Memory को हटाना चाहते हैं?',
    chooseFile: 'पहले फोटो या वीडियो चुनें।',
    uploadingStatus: 'अपलोड हो रहा है, कृपया प्रतीक्षा करें...',
    uploadSuccess: 'अपलोड सफल हुआ!',
    deleteSuccess: 'Memory हटा दी गई।',
    galleryError: 'Gallery नहीं खुल सकी।',
    dashboardReady: 'खाता सत्यापित है। Dashboard तैयार है।',
    loadError: 'Dashboard नहीं खुल सका। कृपया फिर Login करें।',
    logoutError: 'Logout नहीं हो सका। फिर प्रयास करें।',
    uploadError: 'अपलोड असफल हुआ।',
    deleteError: 'हटाना असफल हुआ।'
  }
};

function t(key) {
  return translations[currentLanguage][key] || translations.en[key] || key;
}

function applyLanguage() {
  const role = currentSession?.profile?.role || 'owner';

  document.documentElement.lang = currentLanguage;
  dashboardTitle.textContent = `NiNi Couple — ${t(role)}`;
  backButton.textContent = t('back');
  logoutButton.textContent = t('logout');

  if (uploadButton) {
    uploadButton.textContent = t('upload');
  }

  const uploadHeading = document.getElementById('uploadHeading');
  if (uploadHeading) uploadHeading.textContent = t('uploadTitle');

  const galleryHeading = document.getElementById('galleryHeading');
  if (galleryHeading) galleryHeading.textContent = t('memories');

  const titleInput = document.getElementById('memoryTitle');
  if (titleInput) titleInput.placeholder = t('titlePlaceholder');

  const descriptionInput = document.getElementById('memoryDescription');
  if (descriptionInput) descriptionInput.placeholder = t('descriptionPlaceholder');

  if (galleryElement) renderGallery(galleryElement);
}

const style = document.createElement('style');
style.textContent = `
  .media-section { margin-top: 30px; }

  .upload-form {
    display: grid;
    gap: 12px;
    margin: 20px 0;
  }

  .upload-form input,
  .upload-form textarea {
    width: 100%;
    padding: 13px;
    border: 1px solid #b99a5b77;
    border-radius: 8px;
    background: #090909;
    color: #f5f0e6;
    font-family: inherit;
    font-size: 15px;
  }

  .upload-form button,
  .delete-media {
    padding: 12px;
    border: 1px solid #c6a96b;
    border-radius: 8px;
    background: #c6a96b;
    color: #090909;
    cursor: pointer;
    font-weight: 600;
  }

  .upload-form button:disabled,
  .delete-media:disabled {
    opacity: .6;
    cursor: not-allowed;
  }

  .media-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
  }

  .media-card {
    padding: 12px;
    border: 1px solid #b99a5b66;
    border-radius: 12px;
    background: #171717;
    overflow: hidden;
  }

  .media-card img,
  .media-card video {
    width: 100%;
    max-height: 280px;
    object-fit: contain;
    background: #050505;
    border-radius: 8px;
  }

  .media-card h3 {
    color: #d9bd80;
    overflow-wrap: anywhere;
  }

  .media-card p {
    color: #ddd4c4;
    overflow-wrap: anywhere;
  }
`;
document.head.appendChild(style);

function createElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function createUploadSection() {
  const main = document.querySelector('main');

  const section = createElement('section', undefined, 'media-section');
  const uploadHeading = createElement('h2', t('uploadTitle'));
  uploadHeading.id = 'uploadHeading';

  const form = createElement('form', undefined, 'upload-form');

  const title = document.createElement('input');
  title.id = 'memoryTitle';
  title.type = 'text';
  title.placeholder = t('titlePlaceholder');
  title.required = true;

  const description = document.createElement('textarea');
  description.id = 'memoryDescription';
  description.placeholder = t('descriptionPlaceholder');
  description.rows = 3;

  const file = document.createElement('input');
  file.type = 'file';
  file.accept = 'image/*,video/*';
  file.required = true;

  uploadButton = createElement('button', t('upload'));
  uploadButton.type = 'submit';

  form.append(title, description, file, uploadButton);

  const galleryTitle = createElement('h2', t('memories'));
  galleryTitle.id = 'galleryHeading';

  const gallery = createElement('div', undefined, 'media-grid');
  galleryElement = gallery;

  section.append(uploadHeading, form, galleryTitle, gallery);
  main.insertBefore(section, logoutButton);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!file.files.length) {
      status.textContent = t('chooseFile');
      return;
    }

    uploadButton.disabled = true;
    uploadButton.textContent = t('uploading');
    status.textContent = t('uploadingStatus');

    try {
      await uploadMemory(file.files[0], title.value, description.value);

      form.reset();
      status.textContent = t('uploadSuccess');
      await renderGallery(gallery);
    } catch (error) {
      status.textContent = error.message || t('uploadError');
    } finally {
      uploadButton.disabled = false;
      uploadButton.textContent = t('upload');
    }
  });

  renderGallery(gallery);
}

async function renderGallery(gallery) {
  gallery.replaceChildren();
  gallery.appendChild(createElement('p', t('galleryLoading')));

  try {
    const memories = await getMemories();
    gallery.replaceChildren();

    if (!memories.length) {
      gallery.appendChild(createElement('p', t('empty')));
      return;
    }

    for (const memory of memories) {
      const card = createElement('article', undefined, 'media-card');
      const heading = createElement('h3', memory.title);
      const description = createElement('p', memory.description || '');

      let media;

      if (memory.media_type === 'video') {
        media = document.createElement('video');
        media.controls = true;
        media.preload = 'metadata';
      } else {
        media = document.createElement('img');
        media.alt = memory.title;
        media.loading = 'lazy';
      }

      media.src = memory.media_url;

      const deleteButton = createElement('button', t('delete'), 'delete-media');
      deleteButton.type = 'button';

      deleteButton.addEventListener('click', async () => {
        if (!confirm(t('confirmDelete'))) return;

        deleteButton.disabled = true;

        try {
          await deleteMemory(memory);
          status.textContent = t('deleteSuccess');
          await renderGallery(gallery);
        } catch (error) {
          status.textContent = error.message || t('deleteError');
          deleteButton.disabled = false;
        }
      });

      card.append(heading, media, description, deleteButton);
      gallery.appendChild(card);
    }
  } catch (error) {
    gallery.replaceChildren();
    gallery.appendChild(createElement('p', t('galleryError')));
    status.textContent = error.message || t('galleryError');
  }
}

async function loadDashboard() {
  try {
    currentSession = await getCurrentProfile();

    if (!currentSession) {
      window.location.replace('./login.html');
      return;
    }

    const currentPage = window.location.pathname;

    if (
      currentPage.endsWith('owner-dashboard.html') &&
      currentSession.profile.role !== 'owner'
    ) {
      window.location.replace('./login.html');
      return;
    }

    if (
      currentPage.endsWith('partner-dashboard.html') &&
      currentSession.profile.role !== 'partner'
    ) {
      window.location.replace('./login.html');
      return;
    }

    welcome.textContent =
      `Welcome, ${currentSession.profile.display_name || 'NiNi Couple'}`;

    status.textContent = t('dashboardReady');

    createUploadSection();
    applyLanguage();

  } catch (error) {
    status.textContent = t('loadError');
  }
}

if (languageSelector) {
  languageSelector.value = currentLanguage;

  languageSelector.addEventListener('change', () => {
    currentLanguage = languageSelector.value;
    localStorage.setItem('nini-dashboard-language', currentLanguage);
    applyLanguage();
  });
}

if (backButton) {
  backButton.addEventListener('click', () => {
    if (
      document.referrer &&
      new URL(document.referrer).origin === window.location.origin
    ) {
      window.history.back();
    } else {
      window.location.href = './index.html';
    }
  });
}

logoutButton.addEventListener('click', async () => {
  try {
    await signOut();
    window.location.replace('./login.html');
  } catch (error) {
    status.textContent = t('logoutError');
  }
});

loadDashboard();
