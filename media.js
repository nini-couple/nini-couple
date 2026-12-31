
import { supabase } from './supabase.js';

// Ensure a valid session without replacing an existing Owner/Partner session
let anonymousSessionPromise = null;

async function ensureReactionSession() {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  if (sessionData.session) {
    return sessionData.session;
  }

  if (!anonymousSessionPromise) {
    anonymousSessionPromise = (async () => {
      const { data, error } = await supabase.auth.signInAnonymously();

      if (error) throw error;
      if (!data.session) {
        throw new Error('Visitor session बनाउन सकिएन।');
      }

      return data.session;
    })().finally(() => {
      anonymousSessionPromise = null;
    });
  }

  return anonymousSessionPromise;
}

// Upload photo or video
export async function uploadMemory(file, title, description = '') {
  if (!file) {
    throw new Error('कृपया Photo वा Video छान्नुहोस्।');
  }

  const isPhoto = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');

  if (!isPhoto && !isVideo) {
    throw new Error('Photo वा Video मात्र Upload गर्न मिल्छ।');
  }

  const mediaType = isPhoto ? 'photo' : 'video';
  const bucket = isPhoto ? 'couple-photos' : 'couple-videos';
  const maxSize = isPhoto ? 50 * 1024 * 1024 : 100 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error(
      isPhoto
        ? 'Photo को Size 50MB भन्दा कम हुनुपर्छ।'
        : 'Video को Size 100MB भन्दा कम हुनुपर्छ।'
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${crypto.randomUUID()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) throw uploadError;

  const { data, error: insertError } = await supabase
    .from('memories')
    .insert({
      title: title.trim() || file.name,
      description: description.trim() || null,
      media_type: mediaType,
      file_path: filePath
    })
    .select()
    .single();

  if (insertError) {
    await supabase.storage.from(bucket).remove([filePath]);
    throw insertError;
  }

  return data;
}

// Get all uploaded memories
export async function getMemories() {
  const { data, error } = await supabase
    .from('memories')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data.map((memory) => {
    const bucket = memory.media_type === 'video'
      ? 'couple-videos'
      : 'couple-photos';

    const { data: publicData } = supabase.storage
      .from(bucket)
      .getPublicUrl(memory.file_path);

    return {
      ...memory,
      media_url: publicData.publicUrl
    };
  });
}

// Edit memory title and description
export async function updateMemory(memoryId, title, description = '') {
  const { data, error } = await supabase
    .from('memories')
    .update({
      title: title.trim(),
      description: description.trim() || null
    })
    .eq('id', memoryId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Delete a photo or video
export async function deleteMemory(memory) {
  const bucket = memory.media_type === 'video'
    ? 'couple-videos'
    : 'couple-photos';

  const { error: deleteError } = await supabase
    .from('memories')
    .delete()
    .eq('id', memory.id);

  if (deleteError) throw deleteError;

  const { error: storageError } = await supabase.storage
    .from(bucket)
    .remove([memory.file_path]);

  if (storageError) throw storageError;

  return true;
}

// Save, change, or remove the current user's reaction
export async function setMemoryReaction(memoryId, reactionType) {
  await ensureReactionSession();

  const { data, error } = await supabase.rpc(
    'set_memory_reaction_secure',
    {
      p_memory_id: memoryId,
      p_reaction_type: reactionType
    }
  );

  if (error) throw error;

  return data;
}

// Get only the current user's own reactions
export async function getMyMemoryReactions() {
  await ensureReactionSession();

  const { data, error } = await supabase.rpc(
    'get_my_memory_reactions'
  );

  if (error) throw error;

  return data || [];
}

// Get reaction types for one public memory (no counts)
export async function getMemoryReactionTypes(memoryId) {
  const { data, error } = await supabase.rpc(
    'get_memory_reaction_types',
    { p_memory_id: memoryId }
  );

  if (error) throw error;

  return data || [];
}

// Get private reaction totals, separately for every memory
export async function getPrivateMemoryReactionTotals() {
  const { data, error } = await supabase.rpc(
    'get_private_memory_reaction_totals'
  );

  if (error) throw error;

  return data || [];
}
