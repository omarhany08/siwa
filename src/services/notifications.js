import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

import { isSupabaseConfigured, supabase } from '../lib/supabase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function getProjectId() {
  return (
    process.env.EXPO_PUBLIC_EAS_PROJECT_ID ||
    Constants.easConfig?.projectId ||
    Constants.expoConfig?.extra?.eas?.projectId ||
    Constants.manifest2?.extra?.eas?.projectId
  );
}

export async function registerPushToken(userId) {
  if (!isSupabaseConfigured) {
    return { token: null, error: { message: 'Supabase is not configured.' } };
  }

  if (!userId) {
    return { token: null, error: { message: 'Login before enabling notifications.' } };
  }

  if (Platform.OS === 'web') {
    return { token: null, error: { message: 'Expo push notifications do not register in web preview.' } };
  }

  if (!Device.isDevice) {
    return { token: null, error: { message: 'Use a real phone to register Expo push notifications.' } };
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return { token: null, error: { message: 'Push notification permission was not granted.' } };
  }

  const projectId = getProjectId();

  if (!projectId) {
    return {
      token: null,
      error: { message: 'Missing EAS projectId for Expo push notifications.' },
    };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', {
      name: 'Order updates',
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  const tokenResult = await Notifications.getExpoPushTokenAsync({ projectId });
  const token = tokenResult.data;

  const { error } = await supabase
    .from('push_tokens')
    .upsert(
      {
        user_id: userId,
        token,
        platform: Platform.OS,
      },
      { onConflict: 'token' }
    );

  return { token, error };
}

export async function fetchPushTokens(userId) {
  if (!isSupabaseConfigured) {
    return { data: [], error: null };
  }

  let query = supabase
    .from('push_tokens')
    .select('token');

  if (userId) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;

  return {
    data: (data || []).map((item) => item.token).filter(Boolean),
    error,
  };
}

export async function sendExpoPushNotification(tokens, { title, body, data = {} }) {
  const messages = [...new Set(tokens)]
    .map((token) => String(token || '').trim())
    .filter(
      (token) =>
        token.startsWith('ExponentPushToken') ||
        token.startsWith('ExpoPushToken')
    )
    .map((to) => ({
      to,
      sound: 'default',
      title,
      body,
      data,
    }));

  if (messages.length === 0) {
    return {
      ok: false,
      error: {
        message:
          'No valid Expo push tokens found. Log in on a physical phone, allow notifications, and check the push_tokens table.',
      },
    };
  }

  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  });

  const result = await response.json();

  return {
    ok: response.ok,
    data: result,
    error: response.ok ? null : { message: 'Expo push request failed.' },
  };
}
