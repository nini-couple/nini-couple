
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

  // Get the user's assigned role from the database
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

  return {
    user,
    profile
  };
}

// Logout
export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

// Check current login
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

  return {
    user,
    profile
  };
}
