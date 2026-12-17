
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
    editTitle: 'Edit memory title:',
    editDescription: 'Edit memory description:',
    editSuccess: 'Memory updated successfully!',
    editError: 'Could not update memory.',
    shareError: 'Could not share this memory.',
    copied: 'Memory link copied!',
    reactions: 'Private Reactions',
    noReactions: 'No reactions yet.',
    saving: 'Saving...',
    cancel: 'Cancel'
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
    editTitle: 'Memory को शीर्षक परिवर्तन गर्नुहोस्:',
    editDescription: 'Memory को विवरण परिवर्तन गर्नुहोस्:',
    editSuccess: 'Memory सफलतापूर्वक परिवर्तन भयो!',
    editError: 'Memory परिवर्तन गर्न सकिएन।',
    shareError: 'Memory सेयर गर्न सकिएन।',
    copied: 'Memory Link Copy भयो!',
    reactions: 'निजी Reactions',
    noReactions: 'अहिलेसम्म कुनै Reaction छैन।',
    saving: 'सुरक्षित हुँदैछ...',
    cancel: 'रद्द गर्नुहोस्'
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
    editTitle: 'Memory का शीर्षक बदलें:',
    editDescription: 'Memory का विवरण बदलें:',
    editSuccess: 'Memory सफलतापूर्वक अपडेट हुई!',
    editError: 'Memory अपडेट नहीं हो सकी।',
    shareError: 'Memory शेयर नहीं हो सकी।',
    copied: 'Memory Link Copy हो गया!',
    reactions: 'निजी Reactions',
    noReactions: 'अभी तक कोई Reaction नहीं है।',
    saving: 'सुरक्षित हो रहा है...',
    cancel: 'रद्द करें'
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
  }

  .profile-form label {
    color: #d9bd80;
    font-weight: 600;
  }

  .profile-form button,
  .upload-form button {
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
  .media-actions button:disabled {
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

  .media-actions {
    display: flex;
    gap: 10px;
    align-items: center;
    margin-top: 12px;
  }

  .media-actions button {
    flex: 1;
    min-width: 0;
    padding: 10px 6px;
    border: 1px solid #c6a96b;
    border-radius: 8px;
    background: transparent;
    color: #d9bd80;
    cursor: pointer;
    font-size: 18px;
  }

  .media-actions button:hover {
    background: #c6a96b22;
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
  dashboardTitle.textContent = `NiNi Couple — ${t(role)}`;
  backButton.textContent = t('back');
  logoutButton.textContent = t('logout');

  const profileHeading = document.getElementById('profileHeading');
  if (profileHeading) profileHeading.textContent = t('profile');

  const nameLabel = document.getElementById('nameLabel');
  if (nameLabel) nameLabel.textContent = t('name');

  const bioLabel = document.getElementById('bioLabel');
  if (bioLabel) bioLabel.textContent = t('bio');

  const photoLabel = document.getElementById('photoLabel');
  if (photoLabel) photoLabel.textContent = t('photo');

  const saveProfileButton = document.getElementById('saveProfile');
  if (saveProfileButton) saveProfileButton.textContent = t('saveProfile');

  if (removePhotoButton) {
    removePhotoButton.textContent = t('removePhoto');
  }

  if (uploadButton) uploadButton.textContent = t('upload');

  const uploadHeading = document.getElementById('uploadHeading');
  if (uploadHeading) uploadHeading.textContent = t('uploadTitle');

  const galleryHeading = document.getElementById('galleryHeading');
  if (galleryHeading) galleryHeading.textContent = t('memories');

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

  renderGallery(gallery);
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

      let media;

      if (memory.media_type === 'video') {
        media = document.createElement('video');
        media.controls = true;
        media.preload = 'metadata';

        media.addEventListener('play', () => {
          document.querySelectorAll('.media-card video').forEach((video) => {
            if (video !== media) video.pause();
          });
        });
      } else {
        media = document.createElement('img');
        media.alt = memory.title;
        media.loading = 'lazy';
      }

      media.src = memory.media_url;

      const actions = createElement('div', undefined, 'media-actions');

      const editButton = createElement('button', '✏️');
      editButton.type = 'button';
      editButton.title = t('edit');
      editButton.setAttribute('aria-label', t('edit'));

      editButton.addEventListener('click', async () => {
        const newTitle = prompt(t('editTitle'), memory.title || '');
        if (newTitle === null) return;

        if (!newTitle.trim()) {
          status.textContent = t('editError');
          return;
        }

        const newDescription = prompt(
          t('editDescription'),
          memory.description || ''
        );

        if (newDescription === null) return;

        editButton.disabled = true;
        status.textContent = t('saving');

        try {
          await updateMemory(
            memory.id,
            newTitle.trim(),
            newDescription
          );

          status.textContent = t('editSuccess');
          await renderGallery(gallery);

        } catch (error) {
          console.error('Edit memory error:', error);
          status.textContent = error.message || t('editError');
          editButton.disabled = false;
        }
      });

      const shareButton = createElement('button', '↗');
      shareButton.type = 'button';
      shareButton.title = t('share');
      shareButton.setAttribute('aria-label', t('share'));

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

      const deleteButton = createElement(
        'button',
        '🗑️',
        'delete-icon'
      );
      deleteButton.type = 'button';
      deleteButton.title = t('delete');
      deleteButton.setAttribute('aria-label', t('delete'));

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
        media,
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
    applyLanguage();

  } catch (error) {
    console.error('Dashboard error:', error);
    status.textContent = error.message || t('loadError');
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
