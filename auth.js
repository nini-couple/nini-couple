
import { supabase } from './supabase.js';

// Owner and Partner Login
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });

  if (error) {
    throw new Error('Email वा Password मिलेन।');
  }

  const user = data.user;

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, role, display_name')
    .eq('id', user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !['owner', 'partner'].includes(profile.role)
  ) {
    await supabase.auth.signOut();
    throw new Error('यो Account लाई Website Access अनुमति छैन।');
  }

  return { user, profile };
}

// Send Password Recovery Email
export async function sendPasswordRecovery(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim(),
    {
      redirectTo: 'https://nini-couple.pages.dev/reset-password.html'
    }
  );

  if (error) {
    throw error;
  }
}

// Update Password
export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({
    password
  });

  if (error) {
    throw error;
  }
}

// Logout
export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

// Check Current Login
export async function getCurrentProfile() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, role, display_name')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
    return null;
  }

  return { user, profile };
}
