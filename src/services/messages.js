import { isSupabaseConfigured, supabase } from '../lib/supabase';

function createMessageId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;

    return value.toString(16);
  });
}

export async function saveContactMessage(message) {
  const messageWithId = {
    id: createMessageId(),
    ...message,
    is_read: false,
  };

  if (!isSupabaseConfigured) {
    return {
      data: messageWithId,
      error: null,
      offline: true,
    };
  }

  const { error } = await supabase
    .from('contact_messages')
    .insert(messageWithId);

  return { data: messageWithId, error, offline: false };
}

export async function fetchContactMessages() {
  if (!isSupabaseConfigured) {
    return {
      data: [],
      error: null,
      offline: true,
    };
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  return { data: data || [], error, offline: false };
}

export async function markContactMessageRead(messageId) {
  if (!isSupabaseConfigured) {
    return {
      data: { id: messageId, is_read: true },
      error: null,
      offline: true,
    };
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .update({ is_read: true })
    .eq('id', messageId)
    .select()
    .single();

  return { data, error, offline: false };
}
