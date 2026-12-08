
import { getCurrentProfile, signOut } from './auth.js';
import {
  uploadMemory,
  getMemories,
  deleteMemory
} from './media.js';

const welcome = document.getElementById('welcome');
const status = document.getElementById('status');
const logoutButton = document.getElementById('logout');

let currentSession = null;

const style = document.createElement('style');
style.textContent = `
  .media-section { margin-top: 30px; }
  .upload-form {
    display: grid;
    gap: 12px;
    margin: 20px 0;
  }
  .upload-form input, .upload-form textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 8px;
    font-size: 15px;
  }
  .upload-form button, .delete-media {
    padding: 12px;
    border: 0;
    border-radius: 8px;
    background: #252b3b;
    color: white;
    cursor: pointer;
  }
  .media-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
  }
  .media-card {
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 12px;
    overflow: hidden;
  }
  .media-card img, .media-card video {
    width: 100%;
    max-height: 250px;
    object-fit: cover;
    border-radius: 8px;
  }
  .media-card h3 { overflow-wrap: anywhere; }
  .media-card p { overflow-wrap: anywhere; }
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
  section.appendChild(createElement('h2', 'Upload Photo & Video'));

  const form = createElement('form', undefined, 'upload-form');

  const title = document.createElement('input');
  title.type = 'text';
  title.placeholder = 'Photo वा Video को Title';
  title.required = true;

  const description = document.createElement('textarea');
  description.placeholder = 'Description (Optional)';
  description.rows = 3;

  const file = document.createElement('input');
  file.type = 'file';
  file.accept = 'image/*,video/*';
  file.required = true;

  const button = createElement('button', 'Upload Media');
  button.type = 'submit';

  form.append(title, description, file, button);

  const galleryTitle = createElement('h2', 'Our Memories');
  const gallery = createElement('div', undefined, 'media-grid');

  section.append(form, galleryTitle, gallery);
  main.insertBefore(section, logoutButton);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!file.files.length) {
      status.textContent = 'पहिले Photo वा Video छान्नुहोस्।';
      return;
    }

    button.disabled = true;
    button.textContent = 'Uploading...';
    status.textContent = 'Upload हुँदैछ, कृपया पर्खनुहोस्।';

    try {
      await uploadMemory(file.files[0], title.value, description.value);

      form.reset();
      status.textContent = 'Upload सफल भयो!';
      await renderGallery(gallery);
    } catch (error) {
      status.textContent = error.message || 'Upload असफल भयो।';
    } finally {
      button.disabled = false;
      button.textContent = 'Upload Media';
    }
  });

  renderGallery(gallery);
}

async function renderGallery(gallery) {
  gallery.replaceChildren();
  gallery.appendChild(createElement('p', 'Gallery Loading...'));

  try {
    const memories = await getMemories();
    gallery.replaceChildren();

    if (!memories.length) {
      gallery.appendChild(createElement('p', 'अहिलेसम्म कुनै Memory Upload भएको छैन।'));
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

      const deleteButton = createElement('button', 'Delete', 'delete-media');
      deleteButton.type = 'button';

      deleteButton.addEventListener('click', async () => {
        if (!confirm('यो Memory Delete गर्ने हो?')) return;

        deleteButton.disabled = true;

        try {
          await deleteMemory(memory);
          status.textContent = 'Memory Delete भयो।';
          await renderGallery(gallery);
        } catch (error) {
          status.textContent = error.message || 'Delete असफल भयो।';
          deleteButton.disabled = false;
        }
      });

      card.append(heading, media, description, deleteButton);
      gallery.appendChild(card);
    }
  } catch (error) {
    gallery.replaceChildren();
    gallery.appendChild(createElement('p', 'Gallery खोल्न सकिएन।'));
    status.textContent = error.message || 'Gallery मा समस्या आयो।';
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

    status.textContent = 'Account verified. Dashboard ready.';
    createUploadSection();

  } catch (error) {
    status.textContent = 'Dashboard load हुन सकेन। फेरि Login गर्नुहोस्।';
  }
}

logoutButton.addEventListener('click', async () => {
  try {
    await signOut();
    window.location.replace('./login.html');
  } catch (error) {
    status.textContent = 'Logout हुन सकेन। फेरि प्रयास गर्नुहोस्।';
  }
});

loadDashboard();
