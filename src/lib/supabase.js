import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

const memoryStore = {};

const memoryStorage = {
  getItem: async (key) => memoryStore[key] || null,
  setItem: async (key, value) => {
    memoryStore[key] = value;
  },
  removeItem: async (key) => {
    delete memoryStore[key];
  },
};

const browserStorage = {
  getItem: async (key) => window.localStorage.getItem(key),
  setItem: async (key, value) => window.localStorage.setItem(key, value),
  removeItem: async (key) => window.localStorage.removeItem(key),
};

const safeNativeStorage = {
  getItem: async (key) => {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return memoryStorage.getItem(key);
    }
  },
  setItem: async (key, value) => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      await memoryStorage.setItem(key, value);
    }
  },
  removeItem: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      await memoryStorage.removeItem(key);
    }
  },
};

const hasBrowserStorage =
  typeof window !== 'undefined' && Boolean(window.localStorage);

const authStorage = hasBrowserStorage ? browserStorage : safeNativeStorage;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        storage: authStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;
