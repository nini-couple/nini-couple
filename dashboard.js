import { supabase } from './supabase.js';
import { getCurrentProfile, signOut } from './auth.js';
import {
  uploadMemory,
  getMemories,
  deleteMemory,
  updateMemory,
  getPrivateMemoryReactionTotals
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
let profilePreview = null;
let removePhotoButton = null;
let viewer = null;
let viewerContent = null;
let viewerCaption = null;
let editModal = null;

const translations = {
  en: {
    owner: 'Owner Dashboard',
    partner: 'Partner Dashboard',
    checking: 'Checking account...',
    loading: 'Loading dashboard...',
    back: '← Back',
    logout: 'Logout',
    profile: 'My Profile',
    name: 'Display Name',
    bio: 'About Me / Bio',
    bioPlaceholder: 'Write something about yourself...',
    photo: 'Profile Photo',
    saveProfile: 'Save Profile',
    removePhoto: 'Remove Profile Photo',
    removingPhoto: 'Removing...',
    photoRemoved: 'Profile photo removed successfully!',
    noPhoto: 'No profile photo to remove.',
    savingProfile: 'Saving...',
    profileSuccess: 'Profile updated successfully!',
    profileError: 'Could not update profile.',
    photoError: 'Please select a valid image under 5 MB.',
    uploadTitle: 'Upload Photo & Video',
    titlePlaceholder: 'Photo or Video Title',
    descriptionPlaceholder: 'Description (Optional)',
    upload: 'Upload Media',
    uploading: 'Uploading...',
    memories: 'Our Memories',
    galleryLoading: 'Gallery Loading...',
    empty: 'No memories have been uploaded yet.',
    delete: 'Delete',
    edit: 'Edit',
    share: 'Share',
    confirmDelete: 'Are you sure you want to delete this memory?',
    confirmRemovePhoto: 'Are you sure you want to remove your profile photo?',
    chooseFile: 'Please select a photo or video first.',
    uploadingStatus: 'Uploading, please wait...',
    uploadSuccess: 'Upload successful!',
    deleteSuccess: 'Memory deleted successfully.',
    galleryError: 'Could not load gallery.',
    dashboardReady: 'Account verified. Dashboard ready.',
    loadError: 'Dashboard could not load. Please login again.',
    logoutError: 'Logout failed. Please try again.',
    uploadError: 'Upload failed.',
    deleteError: 'Delete failed.',
    removePhotoError: 'Could not remove profile photo.',
    editTitle: 'Edit Memory',
    editDescription: 'Description',
    editSuccess: 'Memory updated successfully!',
    editError: 'Could not update memory.',
    shareError: 'Could not share this memory.',
    copied: 'Memory link copied!',
    reactions: 'Private Reactions',
    noReactions: 'No reactions yet.',
    saving: 'Saving...',
    cancel: 'Cancel',
    save: 'Save Changes',
    replaceMedia: 'Replace Photo / Video (Optional)',
    currentMedia: 'Current media will remain if no new file is selected.',
    invalidMedia: 'Please select a valid photo or video.',
    photoLimit: 'Photo size must be under 50 MB.',
    videoLimit: 'Video size must be under 100 MB.',
    video: 'VIDEO'
  },

  ne: {
    owner: 'Owner Dashboard',
    partner: 'Partner Dashboard',
    checking: 'खाता जाँच हुँदैछ...',
    loading: 'Dashboard खुल्दैछ...',
    back: '← पछाडि',
    logout: 'लगआउट',
    profile: 'मेरो प्रोफाइल',
    name: 'प्रदर्शन नाम',
    bio: 'आफ्नो परिचय',
    bioPlaceholder: 'आफ्नो बारेमा केही लेख्नुहोस्...',
    photo: 'प्रोफाइल फोटो',
    saveProfile: 'प्रोफाइल सुरक्षित गर्नुहोस्',
    removePhoto: 'प्रोफाइल फोटो हटाउनुहोस्',
    removingPhoto: 'हटाउँदैछ...',
    photoRemoved: 'प्रोफाइल फोटो सफलतापूर्वक हटाइयो!',
    noPhoto: 'हटाउनका लागि कुनै प्रोफाइल फोटो छैन।',
    savingProfile: 'सुरक्षित हुँदैछ...',
    profileSuccess: 'प्रोफाइल सफलतापूर्वक परिवर्तन भयो!',
    profileError: 'प्रोफाइल परिवर्तन गर्न सकिएन।',
    photoError: '५ MB भन्दा कमको सही फोटो छान्नुहोस्।',
    uploadTitle: 'फोटो र भिडियो अपलोड गर्नुहोस्',
    titlePlaceholder: 'फोटो वा भिडियोको शीर्षक',
    descriptionPlaceholder: 'विवरण (ऐच्छिक)',
    upload: 'मिडिया अपलोड गर्नुहोस्',
    uploading: 'अपलोड हुँदैछ...',
    memories: 'हाम्रा सम्झनाहरू',
    galleryLoading: 'Gallery खुल्दैछ...',
    empty: 'अहिलेसम्म कुनै Memory अपलोड भएको छैन।',
    delete: 'हटाउनुहोस्',
    edit: 'सम्पादन',
    share: 'सेयर',
    confirmDelete: 'के तपाईं यो Memory हटाउन चाहनुहुन्छ?',
    confirmRemovePhoto: 'के तपाईं आफ्नो प्रोफाइल फोटो हटाउन चाहनुहुन्छ?',
    chooseFile: 'पहिले फोटो वा भिडियो छान्नुहोस्।',
    uploadingStatus: 'अपलोड हुँदैछ, कृपया पर्खनुहोस्...',
    uploadSuccess: 'अपलोड सफल भयो!',
    deleteSuccess: 'Memory हटाइयो।',
    galleryError: 'Gallery खोल्न सकिएन।',
    dashboardReady: 'खाता प्रमाणित भयो। Dashboard तयार छ।',
    loadError: 'Dashboard खोल्न सकिएन। फेरि Login गर्नुहोस्।',
    logoutError: 'Logout हुन सकेन। फेरि प्रयास गर्नुहोस्।',
    uploadError: 'अपलोड असफल भयो।',
    deleteError: 'हटाउन असफल भयो।',
    removePhotoError: 'प्रोफाइल फोटो हटाउन सकिएन।',
    editTitle: 'Memory सम्पादन गर्नुहोस्',
    editDescription: 'विवरण',
    editSuccess: 'Memory सफलतापूर्वक परिवर्तन भयो!',
    editError: 'Memory परिवर्तन गर्न सकिएन।',
    shareError: 'Memory सेयर गर्न सकिएन।',
    copied: 'Memory Link Copy भयो!',
    reactions: 'निजी Reactions',
    noReactions: 'अहिलेसम्म कुनै Reaction छैन।',
    saving: 'सुरक्षित हुँदैछ...',
    cancel: 'रद्द गर्नुहोस्',
    save: 'परिवर्तन सुरक्षित गर्नुहोस्',
    replaceMedia: 'फोटो / भिडियो परिवर्तन गर्नुहोस् (ऐच्छिक)',
    currentMedia: 'नयाँ फाइल नछानेमा पुरानै मिडिया रहनेछ।',
    invalidMedia: 'सही फोटो वा भिडियो छान्नुहोस्।',
    photoLimit: 'Photo को Size 50MB भन्दा कम हुनुपर्छ।',
    videoLimit: 'Video को Size 100MB भन्दा कम हुनुपर्छ।',
    video: 'भिडियो'
  },

  hi: {
    owner: 'Owner Dashboard',
    partner: 'Partner Dashboard',
    checking: 'खाता जाँचा जा रहा है...',
    loading: 'Dashboard खुल रहा है...',
    back: '← वापस',
    logout: 'लॉगआउट',
    profile: 'मेरी प्रोफ़ाइल',
    name: 'प्रदर्शन नाम',
    bio: 'मेरे बारे में',
    bioPlaceholder: 'अपने बारे में कुछ लिखें...',
    photo: 'प्रोफ़ाइल फोटो',
    saveProfile: 'प्रोफ़ाइल सुरक्षित करें',
    removePhoto: 'प्रोफ़ाइल फोटो हटाएँ',
    removingPhoto: 'हटाया जा रहा है...',
    photoRemoved: 'प्रोफ़ाइल फोटो सफलतापूर्वक हटा दी गई!',
    noPhoto: 'हटाने के लिए कोई प्रोफ़ाइल फोटो नहीं है।',
    savingProfile: 'सुरक्षित हो रहा है...',
    profileSuccess: 'प्रोफ़ाइल सफलतापूर्वक अपडेट हुई!',
    profileError: 'प्रोफ़ाइल अपडेट नहीं हो सकी।',
    photoError: '5 MB से कम की सही फोटो चुनें।',
    uploadTitle: 'फोटो और वीडियो अपलोड करें',
    titlePlaceholder: 'फोटो या वीडियो का शीर्षक',
    descriptionPlaceholder: 'विवरण (वैकल्पिक)',
    upload: 'मीडिया अपलोड करें',
    uploading: 'अपलोड हो रहा है...',
    memories: 'हमारी यादें',
    galleryLoading: 'Gallery खुल रही है...',
    empty: 'अभी तक कोई Memory अपलोड नहीं हुई है।',
    delete: 'हटाएँ',
    edit: 'बदलें',
    share: 'शेयर',
    confirmDelete: 'क्या आप इस Memory को हटाना चाहते हैं?',
    confirmRemovePhoto: 'क्या आप अपनी प्रोफ़ाइल फोटो हटाना चाहते हैं?',
    chooseFile: 'पहले फोटो या वीडियो चुनें।',
    uploadingStatus: 'अपलोड हो रहा है, कृपया प्रतीक्षा करें...',
    uploadSuccess: 'अपलोड सफल हुआ!',
    deleteSuccess: 'Memory हटा दी गई।',
    galleryError: 'Gallery नहीं खुल सकी।',
    dashboardReady: 'खाता सत्यापित है। Dashboard तैयार है।',
    loadError: 'Dashboard नहीं खुल सका। कृपया फिर Login करें।',
    logoutError: 'Logout नहीं हो सका। फिर प्रयास करें।',
    uploadError: 'अपलोड असफल हुआ।',
    deleteError: 'हटाना असफल हुआ।',
    removePhotoError: 'प्रोफ़ाइल फोटो नहीं हटाई जा सकी।',
    editTitle: 'Memory बदलें',
    editDescription: 'विवरण',
    editSuccess: 'Memory सफलतापूर्वक अपडेट हुई!',
    editError: 'Memory अपडेट नहीं हो सकी।',
    shareError: 'Memory शेयर नहीं हो सकी।',
    copied: 'Memory Link Copy हो गया!',
    reactions: 'निजी Reactions',
    noReactions: 'अभी तक कोई Reaction नहीं है।',
    saving: 'सुरक्षित हो रहा है...',
    cancel: 'रद्द करें',
    save: 'परिवर्तन सुरक्षित करें',
    replaceMedia: 'फोटो / वीडियो बदलें (वैकल्पिक)',
    currentMedia: 'नई फाइल न चुनने पर पुराना मीडिया रहेगा।',
    invalidMedia: 'सही फोटो या वीडियो चुनें।',
    photoLimit: 'Photo का Size 50MB से कम होना चाहिए।',
    videoLimit: 'Video का Size 100MB से कम होना चाहिए।',
    video: 'वीडियो'
  }
};

function t(key) {
  return translations[currentLanguage][key] ||
    translations.en[key] || key;
}

const style = document.createElement('style');

style.textContent = `
  .media-section,
  .profile-section {
    margin-top: 30px;
  }

  .profile-section {
    padding: 20px;
    border: 1px solid #b99a5b66;
    border-radius: 12px;
    background: #171717;
  }

  .profile-form,
  .upload-form {
    display: grid;
    gap: 12px;
    margin: 20px 0;
  }

  .profile-form input,
  .profile-form textarea,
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
    box-sizing: border-box;
  }

  .profile-form label,
  .edit-form label {
    color: #d9bd80;
    font-weight: 600;
  }

  .profile-form button,
  .upload-form button,
  .edit-form button {
    padding: 12px;
    border: 1px solid #c6a96b;
    border-radius: 8px;
    background: #c6a96b;
    color: #090909;
    cursor: pointer;
    font-weight: 600;
  }

  .profile-form .remove-photo-button {
    background: transparent;
    color: #d9bd80;
    border: 1px solid #c6a96b;
  }

  .profile-form button:disabled,
  .upload-form button:disabled,
  .media-actions button:disabled,
  .edit-form button:disabled {
    opacity: .6;
    cursor: not-allowed;
  }

  .profile-preview {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    border: 2px solid #c6a96b;
    object-fit: cover;
    background: #090909;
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
    min-width: 0;
  }

  .media-card h3 {
    color: #d9bd80;
    overflow-wrap: anywhere;
  }

  .media-card p {
    color: #ddd4c4;
    overflow-wrap: anywhere;
  }

  .dashboard-media-wrap {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    border-radius: 8px;
    background: #050505;
    cursor: pointer;
  }

  .dashboard-media-wrap img,
  .dashboard-media-wrap video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
    background: #050505;
  }

  .dashboard-video-label {
    position: absolute;
    left: 10px;
    bottom: 10px;
    padding: 6px 10px;
    border-radius: 20px;
    background: #090909dd;
    color: #f0dca8;
    font-size: 12px;
    letter-spacing: 1px;
    pointer-events: none;
  }

  .media-actions {
    display: flex;
    gap: 10px;
    align-items: center;
    margin-top: 12px;
  }

  .media-actions button {
    flex: 1;
    min-width: 0;
    min-height: 42px;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 9px;
    border: 1px solid #c6a96b;
    border-radius: 8px;
    background: transparent;
    color: #d9bd80;
    cursor: pointer;
    transition: background .2s ease, transform .2s ease;
  }

  .media-actions button:hover {
    background: #c6a96b22;
    transform: translateY(-1px);
  }

  .media-actions button svg {
    width: 20px;
    height: 20px;
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .media-actions .delete-icon {
    color: #e6a1a1;
    border-color: #a95d5d;
  }

  .private-reactions {
    margin-top: 14px;
    padding: 12px;
    border: 1px solid #b99a5b55;
    border-radius: 9px;
    background: #101010;
  }

  .private-reactions h4 {
    margin: 0 0 10px;
    color: #d9bd80;
    font-size: 14px;
  }

  .reaction-counts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .reaction-count {
    padding: 6px 9px;
    border: 1px solid #b99a5b55;
    border-radius: 20px;
    color: #f5f0e6;
    font-size: 13px;
  }

  .no-reaction {
    color: #aaa49a;
    font-size: 13px;
  }

  .dashboard-viewer,
  .dashboard-edit-modal {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 18px;
    background: #000e;
    box-sizing: border-box;
  }

  .dashboard-viewer.active,
  .dashboard-edit-modal.active {
    display: flex;
  }

  .dashboard-viewer-inner {
    position: relative;
    width: min(100%, 1000px);
    max-height: 94vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .dashboard-viewer-content {
    width: 100%;
    max-height: 82vh;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .dashboard-viewer-content img,
  .dashboard-viewer-content video {
    display: block;
    max-width: 100%;
    max-height: 82vh;
    object-fit: contain;
    border-radius: 8px;
    background: #050505;
  }

  .dashboard-viewer-caption {
    color: #f0dca8;
    text-align: center;
    overflow-wrap: anywhere;
  }

  /* Centered luxury gold-and-black circular close button */
  .dashboard-viewer-close {
    position: absolute;
    top: -14px;
    right: 0;
    z-index: 2;
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    box-sizing: border-box;
    border: 2px solid #d6b56d;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      #090909 0 68%,
      #c6a96b 70% 100%
    );
    color: #f0dca8;
    font-family: Arial, sans-serif;
    font-size: 25px;
    font-weight: 400;
    line-height: 1;
    text-align: center;
    cursor: pointer;
    box-shadow: 0 3px 12px #0009;
  }

  .dashboard-viewer-close:active {
    transform: scale(.94);
  }

  .dashboard-edit-box {
    width: min(100%, 520px);
    max-height: 90vh;
    overflow-y: auto;
    padding: 22px;
    border: 1px solid #c6a96b88;
    border-radius: 14px;
    background: #141414;
    box-sizing: border-box;
  }

  .dashboard-edit-box h2 {
    margin-top: 0;
    color: #d9bd80;
  }

  .edit-form {
    display: grid;
    gap: 12px;
  }

  .edit-form input,
  .edit-form textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #b99a5b77;
    border-radius: 8px;
    background: #090909;
    color: #f5f0e6;
    font-family: inherit;
    font-size: 15px;
    box-sizing: border-box;
  }

  .edit-help {
    margin: 0;
    color: #aaa49a;
    font-size: 13px;
    line-height: 1.5;
  }

  .edit-actions {
    display: flex;
    gap: 10px;
    margin-top: 8px;
  }

  .edit-actions button {
    flex: 1;
  }

  .edit-actions .edit-cancel {
    color: #d9bd80;
    background: transparent;
  }

  body.dashboard-modal-open {
    overflow: hidden;
  }

  @media (max-width: 480px) {
    .media-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .media-card {
      padding: 8px;
    }

    .media-actions {
      gap: 6px;
    }

    .media-actions button {
      min-height: 40px;
    }

    .dashboard-edit-box {
      padding: 17px;
    }

    .dashboard-viewer-inner {
      width: 100%;
    }

    .dashboard-viewer-close {
      top: -12px;
      right: 0;
    }
  }
`;

document.head.appendChild(style);

function createElement(tag, text, className) {
  const element = document.createElement(tag);

  if (text !== undefined) {
    element.textContent = text;
  }

  if (className) {
    element.className = className;
  }

  return element;
}

function applyLanguage() {
  const role = currentSession?.profile?.role || 'owner';

  document.documentElement.lang = currentLanguage;

  // Show flags together with language names.
  if (languageSelector) {
    const languageNames = {
      en: '🇬🇧 English',
      ne: '🇳🇵 नेपाली',
      hi: '🇮🇳 हिन्दी'
    };

    Array.from(languageSelector.options).forEach((option) => {
      if (languageNames[option.value]) {
        option.textContent = languageNames[option.value];
      }
    });
  }

  if (dashboardTitle) {
    dashboardTitle.textContent = `NiNi Couple — ${t(role)}`;
  }

  if (backButton) backButton.textContent = t('back');
  if (logoutButton) logoutButton.textContent = t('logout');

  const labels = {
    profileHeading: 'profile',
    nameLabel: 'name',
    bioLabel: 'bio',
    photoLabel: 'photo',
    saveProfile: 'saveProfile',
    uploadHeading: 'uploadTitle',
    galleryHeading: 'memories'
  };

  for (const [id, key] of Object.entries(labels)) {
    const element = document.getElementById(id);
    if (element) element.textContent = t(key);
  }

  if (removePhotoButton) {
    removePhotoButton.textContent = t('removePhoto');
  }

  if (uploadButton) uploadButton.textContent = t('upload');

  const titleInput = document.getElementById('memoryTitle');
  if (titleInput) titleInput.placeholder = t('titlePlaceholder');

  const descriptionInput = document.getElementById('memoryDescription');
  if (descriptionInput) {
    descriptionInput.placeholder = t('descriptionPlaceholder');
  }

  const bioInput = document.getElementById('profileBio');
  if (bioInput) bioInput.placeholder = t('bioPlaceholder');

  if (galleryElement) renderGallery(galleryElement);
}

function getProfilePhotoPath(publicUrl) {
  if (!publicUrl) return null;

  const marker = '/storage/v1/object/public/profile-photos/';
  const position = publicUrl.indexOf(marker);

  if (position === -1) {
    throw new Error('Profile photo path could not be identified.');
  }

  return decodeURIComponent(
    publicUrl.substring(position + marker.length).split('?')[0]
  );
}

function createIconButton(type, label, className = '') {
  const button = createElement(
    'button',
    undefined,
    className
  );

  button.type = 'button';
  button.title = label;
  button.setAttribute('aria-label', label);

  const icons = {
    edit: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20h9"/>
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/>
      </svg>
    `,
    share: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="18" cy="5" r="3"/>
        <circle cx="6" cy="12" r="3"/>
        <circle cx="18" cy="19" r="3"/>
        <path d="m8.7 10.7 6.6-4.4"/>
        <path d="m8.7 13.3 6.6 4.4"/>
      </svg>
    `,
    delete: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 6h18"/>
        <path d="M8 6V4h8v2"/>
        <path d="m19 6-1 14H6L5 6"/>
        <path d="M10 11v5"/>
        <path d="M14 11v5"/>
      </svg>
    `
  };

  button.innerHTML = icons[type];
  return button;
}

// Full-screen media viewer
function createViewer() {
  if (viewer) return;

  viewer = createElement('div', undefined, 'dashboard-viewer');
  viewerContent = createElement(
    'div',
    undefined,
    'dashboard-viewer-content'
  );

  const inner = createElement(
    'div',
    undefined,
    'dashboard-viewer-inner'
  );

  const closeButton = createElement(
    'button',
    '×',
    'dashboard-viewer-close'
  );

  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close viewer');

  viewerCaption = createElement(
    'div',
    undefined,
    'dashboard-viewer-caption'
  );

  closeButton.addEventListener('click', closeViewer);

  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) closeViewer();
  });

  inner.append(closeButton, viewerContent, viewerCaption);
  viewer.appendChild(inner);
  document.body.appendChild(viewer);
}

function openViewer(memory) {
  createViewer();
  closeViewer();

  if (memory.media_type === 'video') {
    const video = document.createElement('video');

    video.src = memory.media_url;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'auto';

    viewerContent.appendChild(video);

    const playAttempt = video.play();
    if (playAttempt?.catch) {
      playAttempt.catch(() => {
        // Mobile browsers may require the user to press Play.
      });
    }
  } else {
    const image = document.createElement('img');

    image.src = memory.media_url;
    image.alt = memory.title || 'NiNi Couple Memory';

    viewerContent.appendChild(image);
  }

  viewerCaption.textContent = memory.title || '';
  viewer.classList.add('active');
  document.body.classList.add('dashboard-modal-open');
}

function closeViewer() {
  if (!viewer) return;

  const video = viewerContent?.querySelector('video');

  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }

  viewerContent.replaceChildren();
  viewerCaption.textContent = '';
  viewer.classList.remove('active');

  if (!editModal?.classList.contains('active')) {
    document.body.classList.remove('dashboard-modal-open');
  }
}

// Edit window
function closeEditModal() {
  if (!editModal) return;

  editModal.classList.remove('active');

  if (!viewer?.classList.contains('active')) {
    document.body.classList.remove('dashboard-modal-open');
  }

  editModal.replaceChildren();
}

function validateReplacementFile(file) {
  if (!file) return null;

  const isPhoto = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');

  if (!isPhoto && !isVideo) {
    throw new Error(t('invalidMedia'));
  }

  if (isPhoto && file.size > 50 * 1024 * 1024) {
    throw new Error(t('photoLimit'));
  }

  if (isVideo && file.size > 100 * 1024 * 1024) {
    throw new Error(t('videoLimit'));
  }

  return {
    mediaType: isPhoto ? 'photo' : 'video',
    bucket: isPhoto ? 'couple-photos' : 'couple-videos'
  };
}

function safeFileName(fileName) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
}

async function replaceMemoryFile(memory, file, title, description) {
  const details = validateReplacementFile(file);

  if (!details) {
    await updateMemory(memory.id, title, description);
    return;
  }

  const oldBucket = memory.media_type === 'video'
    ? 'couple-videos'
    : 'couple-photos';

  const oldPath = memory.file_path;

  const newPath =
    `${crypto.randomUUID()}-${safeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(details.bucket)
    .upload(newPath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) throw uploadError;

  const { error: updateError } = await supabase
    .from('memories')
    .update({
      title,
      description: description.trim() || null,
      media_type: details.mediaType,
      file_path: newPath
    })
    .eq('id', memory.id);

  if (updateError) {
    const { error: rollbackError } = await supabase.storage
      .from(details.bucket)
      .remove([newPath]);

    if (rollbackError) {
      console.error('New media cleanup error:', rollbackError);
    }

    throw updateError;
  }

  // Remove the old file only after the database update succeeds.
  const { error: cleanupError } = await supabase.storage
    .from(oldBucket)
    .remove([oldPath]);

  if (cleanupError) {
    console.error('Old media cleanup error:', cleanupError);
  }
}

function openEditModal(memory, gallery) {
  closeViewer();
  closeEditModal();

  editModal = createElement(
    'div',
    undefined,
    'dashboard-edit-modal'
  );

  const box = createElement(
    'div',
    undefined,
    'dashboard-edit-box'
  );

  const heading = createElement('h2', t('editTitle'));

  const form = createElement('form', undefined, 'edit-form');

  const titleLabel = createElement('label', t('titlePlaceholder'));
  const titleInput = document.createElement('input');

  titleInput.type = 'text';
  titleInput.value = memory.title || '';
  titleInput.required = true;
  titleInput.maxLength = 200;

  const descriptionLabel = createElement(
    'label',
    t('editDescription')
  );

  const descriptionInput = document.createElement('textarea');
  descriptionInput.rows = 4;
  descriptionInput.maxLength = 2000;
  descriptionInput.value = memory.description || '';

  const fileLabel = createElement('label', t('replaceMedia'));
  const fileInput = document.createElement('input');

  fileInput.type = 'file';
  fileInput.accept = 'image/*,video/*';

  const help = createElement('p', t('currentMedia'), 'edit-help');

  const actions = createElement('div', undefined, 'edit-actions');

  const cancelButton = createElement(
    'button',
    t('cancel'),
    'edit-cancel'
  );

  cancelButton.type = 'button';

  const saveButton = createElement('button', t('save'));
  saveButton.type = 'submit';

  actions.append(cancelButton, saveButton);

  form.append(
    titleLabel,
    titleInput,
    descriptionLabel,
    descriptionInput,
    fileLabel,
    fileInput,
    help,
    actions
  );

  box.append(heading, form);
  editModal.appendChild(box);

  editModal.addEventListener('click', (event) => {
    if (event.target === editModal) closeEditModal();
  });

  cancelButton.addEventListener('click', closeEditModal);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const newTitle = titleInput.value.trim();
    const newDescription = descriptionInput.value;
    const newFile = fileInput.files[0] || null;

    if (!newTitle) {
      status.textContent = t('editError');
      return;
    }

    try {
      if (newFile) validateReplacementFile(newFile);

      saveButton.disabled = true;
      cancelButton.disabled = true;
      fileInput.disabled = true;
      titleInput.disabled = true;
      descriptionInput.disabled = true;

      saveButton.textContent = t('saving');
      status.textContent = t('saving');

      await replaceMemoryFile(
        memory,
        newFile,
        newTitle,
        newDescription
      );

      closeEditModal();

      status.textContent = t('editSuccess');
      await renderGallery(gallery);

    } catch (error) {
      console.error('Edit memory error:', error);
      status.textContent = error.message || t('editError');

      saveButton.disabled = false;
      cancelButton.disabled = false;
      fileInput.disabled = false;
      titleInput.disabled = false;
      descriptionInput.disabled = false;

      saveButton.textContent = t('save');
    }
  });

  document.body.appendChild(editModal);
  editModal.classList.add('active');
  document.body.classList.add('dashboard-modal-open');
}

async function createProfileSection() {
  const main = document.querySelector('main');
  const section = createElement('section', undefined, 'profile-section');

  const heading = createElement('h2', t('profile'));
  heading.id = 'profileHeading';

  const form = createElement('form', undefined, 'profile-form');

  profilePreview = document.createElement('img');
  profilePreview.className = 'profile-preview';
  profilePreview.alt = 'Profile Photo';

  if (currentSession.profile.avatar_url) {
    profilePreview.src = currentSession.profile.avatar_url;
    profilePreview.style.display = 'block';
  } else {
    profilePreview.style.display = 'none';
  }

  const nameLabel = createElement('label', t('name'));
  nameLabel.id = 'nameLabel';
  nameLabel.htmlFor = 'profileName';

  const nameInput = document.createElement('input');
  nameInput.id = 'profileName';
  nameInput.type = 'text';
  nameInput.value = currentSession.profile.display_name || '';
  nameInput.required = true;
  nameInput.maxLength = 100;

  const bioLabel = createElement('label', t('bio'));
  bioLabel.id = 'bioLabel';
  bioLabel.htmlFor = 'profileBio';

  const bioInput = document.createElement('textarea');
  bioInput.id = 'profileBio';
  bioInput.rows = 4;
  bioInput.maxLength = 1000;
  bioInput.placeholder = t('bioPlaceholder');
  bioInput.value = currentSession.profile.bio || '';

  const photoLabel = createElement('label', t('photo'));
  photoLabel.id = 'photoLabel';
  photoLabel.htmlFor = 'profilePhoto';

  const photoInput = document.createElement('input');
  photoInput.id = 'profilePhoto';
  photoInput.type = 'file';
  photoInput.accept = 'image/jpeg,image/png,image/webp';

  photoInput.addEventListener('change', () => {
    const file = photoInput.files[0];
    if (!file) return;

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      status.textContent = t('photoError');
      photoInput.value = '';
      return;
    }

    profilePreview.src = URL.createObjectURL(file);
    profilePreview.style.display = 'block';
  });

  const saveButton = createElement('button', t('saveProfile'));
  saveButton.id = 'saveProfile';
  saveButton.type = 'submit';

  removePhotoButton = createElement(
    'button',
    t('removePhoto'),
    'remove-photo-button'
  );

  removePhotoButton.type = 'button';
  removePhotoButton.disabled = !currentSession.profile.avatar_url;

  form.append(
    nameLabel,
    nameInput,
    bioLabel,
    bioInput,
    photoLabel,
    photoInput,
    saveButton,
    removePhotoButton
  );

  section.append(heading, profilePreview, form);
  main.insertBefore(section, logoutButton);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const bio = bioInput.value.trim();
    const photo = photoInput.files[0];

    if (!name) {
      status.textContent = t('profileError');
      return;
    }

    if (
      photo &&
      (
        !['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) ||
        photo.size > 5 * 1024 * 1024
      )
    ) {
      status.textContent = t('photoError');
      return;
    }

    saveButton.disabled = true;
    removePhotoButton.disabled = true;
    saveButton.textContent = t('savingProfile');
    status.textContent = t('savingProfile');

    try {
      let avatarUrl = currentSession.profile.avatar_url || null;

      if (photo) {
        const extension = photo.name.split('.').pop().toLowerCase();
        const filePath =
          `${currentSession.user.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from('profile-photos')
          .upload(filePath, photo, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from('profile-photos')
          .getPublicUrl(filePath);

        avatarUrl = publicData.publicUrl;
      }

      const { data: updatedProfile, error } = await supabase
        .from('profiles')
        .update({
          display_name: name,
          bio,
          avatar_url: avatarUrl
        })
        .eq('id', currentSession.user.id)
        .select('id, role, display_name, bio, avatar_url')
        .single();

      if (error) throw error;

      currentSession.profile = updatedProfile;
      welcome.textContent = `Welcome, ${updatedProfile.display_name}`;

      if (updatedProfile.avatar_url) {
        profilePreview.src = updatedProfile.avatar_url;
        profilePreview.style.display = 'block';
      } else {
        profilePreview.removeAttribute('src');
        profilePreview.style.display = 'none';
      }

      photoInput.value = '';
      removePhotoButton.disabled = !updatedProfile.avatar_url;
      status.textContent = t('profileSuccess');

    } catch (error) {
      console.error('Profile update error:', error);
      status.textContent = error.message || t('profileError');

    } finally {
      saveButton.disabled = false;
      removePhotoButton.disabled = !currentSession.profile.avatar_url;
      saveButton.textContent = t('saveProfile');
    }
  });

  removePhotoButton.addEventListener('click', async () => {
    if (!currentSession.profile.avatar_url) {
      status.textContent = t('noPhoto');
      return;
    }

    if (!confirm(t('confirmRemovePhoto'))) return;

    removePhotoButton.disabled = true;
    saveButton.disabled = true;
    removePhotoButton.textContent = t('removingPhoto');
    status.textContent = t('removingPhoto');

    try {
      const oldPhotoUrl = currentSession.profile.avatar_url;
      const oldPhotoPath = getProfilePhotoPath(oldPhotoUrl);

      const { data: updatedProfile, error } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', currentSession.user.id)
        .select('id, role, display_name, bio, avatar_url')
        .single();

      if (error) throw error;

      currentSession.profile = updatedProfile;

      profilePreview.removeAttribute('src');
      profilePreview.style.display = 'none';
      photoInput.value = '';

      const { error: removeError } = await supabase.storage
        .from('profile-photos')
        .remove([oldPhotoPath]);

      if (removeError) {
        console.error('Old profile photo cleanup error:', removeError);
      }

      status.textContent = t('photoRemoved');

    } catch (error) {
      console.error('Remove profile photo error:', error);
      status.textContent = error.message || t('removePhotoError');

    } finally {
      saveButton.disabled = false;
      removePhotoButton.disabled = !currentSession.profile.avatar_url;
      removePhotoButton.textContent = t('removePhoto');
    }
  });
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
}

// Share media link using the phone's share menu
async function shareMemory(memory) {
  const shareData = {
    title: memory.title || 'NiNi Couple Memory',
    text: memory.description || memory.title || 'NiNi Couple Memory',
    url: memory.media_url
  };

  if (navigator.share) {
    await navigator.share(shareData);
    return;
  }

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(memory.media_url);
    status.textContent = t('copied');
    return;
  }

  const temporaryInput = document.createElement('textarea');
  temporaryInput.value = memory.media_url;
  document.body.appendChild(temporaryInput);
  temporaryInput.select();

  const copied = document.execCommand('copy');
  temporaryInput.remove();

  if (!copied) throw new Error(t('shareError'));

  status.textContent = t('copied');
}

function createReactionPanel(memory, totals) {
  const panel = createElement('section', undefined, 'private-reactions');
  const heading = createElement('h4', t('reactions'));
  const counts = createElement('div', undefined, 'reaction-counts');

  const icons = {
    love: '❤️',
    like: '👍',
    care: '🥰',
    adore: '😍',
    kiss: '😘'
  };

  const labels = {
    love: 'Love',
    like: 'Like',
    care: 'Care',
    adore: 'Adore',
    kiss: 'Kiss'
  };

  const memoryTotals = totals.filter(
    (item) => item.memory_id === memory.id
  );

  if (!memoryTotals.length) {
    counts.appendChild(
      createElement('span', t('noReactions'), 'no-reaction')
    );
  } else {
    for (const item of memoryTotals) {
      const icon = icons[item.reaction_type];
      const label = labels[item.reaction_type];

      if (!icon || !label) continue;

      counts.appendChild(
        createElement(
          'span',
          `${icon} ${label}: ${Number(item.total)}`,
          'reaction-count'
        )
      );
    }
  }

  panel.append(heading, counts);
  return panel;
}

async function renderGallery(gallery) {
  gallery.replaceChildren();
  gallery.appendChild(createElement('p', t('galleryLoading')));

  try {
    const [memories, reactionTotals] = await Promise.all([
      getMemories(),
      getPrivateMemoryReactionTotals()
    ]);

    gallery.replaceChildren();

    if (!memories.length) {
      gallery.appendChild(createElement('p', t('empty')));
      return;
    }

    for (const memory of memories) {
      const card = createElement('article', undefined, 'media-card');
      const heading = createElement('h3', memory.title);
      const description = createElement('p', memory.description || '');

      const mediaWrap = createElement(
        'div',
        undefined,
        'dashboard-media-wrap'
      );

      let media;

      if (memory.media_type === 'video') {
        media = document.createElement('video');
        media.preload = 'metadata';
        media.muted = true;
        media.playsInline = true;
        media.controls = false;

        const videoLabel = createElement(
          'span',
          `▶ ${t('video')}`,
          'dashboard-video-label'
        );

        mediaWrap.append(media, videoLabel);

      } else {
        media = document.createElement('img');
        media.alt = memory.title || 'NiNi Couple Memory';
        media.loading = 'lazy';

        mediaWrap.appendChild(media);
      }

      media.src = memory.media_url;

      mediaWrap.addEventListener('click', () => {
        openViewer(memory);
      });

      const actions = createElement('div', undefined, 'media-actions');

      const editButton = createIconButton('edit', t('edit'));

      editButton.addEventListener('click', () => {
        openEditModal(memory, gallery);
      });

      const shareButton = createIconButton('share', t('share'));

      shareButton.addEventListener('click', async () => {
        shareButton.disabled = true;

        try {
          await shareMemory(memory);

        } catch (error) {
          if (error.name !== 'AbortError') {
            console.error('Share memory error:', error);
            status.textContent = error.message || t('shareError');
          }

        } finally {
          shareButton.disabled = false;
        }
      });

      const deleteButton = createIconButton(
        'delete',
        t('delete'),
        'delete-icon'
      );

      deleteButton.addEventListener('click', async () => {
        if (!confirm(t('confirmDelete'))) return;

        deleteButton.disabled = true;

        try {
          await deleteMemory(memory);

          status.textContent = t('deleteSuccess');
          await renderGallery(gallery);

        } catch (error) {
          console.error('Delete memory error:', error);
          status.textContent = error.message || t('deleteError');
          deleteButton.disabled = false;
        }
      });

      actions.append(editButton, shareButton, deleteButton);

      const reactionPanel = createReactionPanel(
        memory,
        reactionTotals
      );

      card.append(
        heading,
        mediaWrap,
        description,
        actions,
        reactionPanel
      );

      gallery.appendChild(card);
    }

  } catch (error) {
    console.error('Gallery loading error:', error);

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

    const { data: fullProfile, error } = await supabase
      .from('profiles')
      .select('id, role, display_name, bio, avatar_url')
      .eq('id', currentSession.user.id)
      .single();

    if (error) throw error;

    currentSession.profile = fullProfile;

    welcome.textContent =
      `Welcome, ${fullProfile.display_name || 'NiNi Couple'}`;

    status.textContent = t('dashboardReady');

    await createProfileSection();
    createUploadSection();

    // Initial gallery load happens once.
    await renderGallery(galleryElement);

    applyLanguage();

  } catch (error) {
    console.error('Dashboard error:', error);
    status.textContent = error.message || t('loadError');
  }
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (editModal?.classList.contains('active')) {
      closeEditModal();
    } else {
      closeViewer();
    }
  }
});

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

if (logoutButton) {
  logoutButton.addEventListener('click', async () => {
    try {
      await signOut();
      window.location.replace('./login.html');

    } catch (error) {
      status.textContent = t('logoutError');
    }
  });
}

loadDashboard();
