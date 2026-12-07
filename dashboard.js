
import { supabase } from './supabase.js';
import { getCurrentProfile, signOut } from './auth.js';

const welcome = document.getElementById('welcome');
const status = document.getElementById('status');
const logoutButton = document.getElementById('logout');

async function loadDashboard() {
  try {
    const session = await getCurrentProfile();

    if (!session) {
      window.location.replace('./login.html');
      return;
    }

    const currentPage = window.location.pathname;

    if (
      currentPage.endsWith('owner-dashboard.html') &&
      session.profile.role !== 'owner'
    ) {
      window.location.replace('./login.html');
      return;
    }

    if (
      currentPage.endsWith('partner-dashboard.html') &&
      session.profile.role !== 'partner'
    ) {
      window.location.replace('./login.html');
      return;
    }

    welcome.textContent =
      `Welcome, ${session.profile.display_name || 'NiNi Couple'}`;

    status.textContent =
      'Your account is verified. Dashboard is ready.';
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
