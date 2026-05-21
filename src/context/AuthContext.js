import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert, Linking, Platform } from 'react-native';

import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AuthContext = createContext();

const adminEmails = (process.env.EXPO_PUBLIC_ADMIN_EMAILS || '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

function getProfile(nextSession) {
  const currentUser = nextSession?.user || null;

  if (!currentUser) return null;

  return {
    id: currentUser.id,
    email: currentUser.email,
    name: currentUser.user_metadata?.full_name || currentUser.user_metadata?.name || '',
    phone: currentUser.user_metadata?.phone || '',
    role: currentUser.app_metadata?.role || currentUser.user_metadata?.role || 'customer',
  };
}

function checkAdmin(nextUser) {
  if (!nextUser) return false;

  const role = nextUser.app_metadata?.role || nextUser.user_metadata?.role;
  const email = nextUser.email?.toLowerCase();

  return role === 'admin' || adminEmails.includes(email);
}

function getOAuthRedirectUrl() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.location.origin;
  }

  return 'siwa://auth/callback';
}

function getAuthParam(url, key) {
  try {
    const parsedUrl = new URL(url);
    const searchValue = parsedUrl.searchParams.get(key);

    if (searchValue) return searchValue;

    const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ''));
    return hashParams.get(key);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [mfaFactors, setMfaFactors] = useState([]);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaLoading, setMfaLoading] = useState(false);

  const applySession = async (nextSession) => {
    setSession(nextSession);
    setUser(nextSession?.user || null);
    setProfile(getProfile(nextSession));

    if (!nextSession || !isSupabaseConfigured) {
      setMfaFactors([]);
      setMfaRequired(false);
      return;
    }

    const [{ data: aalData }, { data: factorsData }] = await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
    ]);

    const verifiedTotpFactors = (factorsData?.totp || []).filter(
      (factor) => factor.status === 'verified'
    );

    setMfaFactors(verifiedTotpFactors);
    setMfaRequired(
      verifiedTotpFactors.length > 0 &&
        aalData?.currentLevel !== 'aal2' &&
        aalData?.nextLevel === 'aal2'
    );
  };

  const handleAuthCallbackUrl = async (url) => {
    if (!isSupabaseConfigured || !url) return;

    const code = getAuthParam(url, 'code');
    const accessToken = getAuthParam(url, 'access_token');
    const refreshToken = getAuthParam(url, 'refresh_token');
    const errorDescription = getAuthParam(url, 'error_description');

    if (errorDescription) {
      Alert.alert('Google Login Error', decodeURIComponent(errorDescription));
      return;
    }

    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error) {
        Alert.alert('Login Error', error.message);
        return;
      }

      const { data } = await supabase.auth.getSession();
      await applySession(data.session);
      return;
    }

    if (!code) return;

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      Alert.alert('Login Error', error.message);
      return;
    }

    const { data } = await supabase.auth.getSession();
    await applySession(data.session);
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return undefined;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      await applySession(data.session);
      setLoading(false);
    });

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      handleAuthCallbackUrl(window.location.href);
    } else {
      Linking.getInitialURL().then(handleAuthCallbackUrl);
    }
    const urlListener = Linking.addEventListener('url', ({ url }) => {
      handleAuthCallbackUrl(url);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      await applySession(nextSession);
    });

    return () => {
      urlListener?.remove?.();
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase Missing', 'Add your Supabase URL and anon key in .env first.');
      return { error: { message: 'Supabase is not configured.' } };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      Alert.alert('Login Error', error.message);
    }

    return { error };
  };

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase Missing', 'Add your Supabase URL and anon key in .env first.');
      return { error: { message: 'Supabase is not configured.' } };
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getOAuthRedirectUrl(),
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      Alert.alert('Google Login Error', error.message);
      return { error };
    }

    if (data?.url) {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.location.href = data.url;
      } else {
        await Linking.openURL(data.url);
      }
    }

    return { error: null };
  };

  const signUp = async ({ name, phone, email, password }) => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase Missing', 'Add your Supabase URL and anon key in .env first.');
      return { error: { message: 'Supabase is not configured.' } };
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          phone,
          role: 'customer',
        },
      },
    });

    if (error) {
      Alert.alert('Sign Up Error', error.message);
    } else {
      Alert.alert('Account Created', 'Check your email if confirmation is enabled in Supabase.');
    }

    return { error };
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) {
      setSession(null);
      setUser(null);
      return { error: null };
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Logout Error', error.message);
      return { error };
    }

    setSession(null);
    setUser(null);
    setProfile(null);
    return { error: null };
  };

  const resetPassword = async (email) => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase Missing', 'Add your Supabase URL and anon key in .env first.');
      return { error: { message: 'Supabase is not configured.' } };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) {
      Alert.alert('Reset Error', error.message);
    } else {
      Alert.alert('Password Reset Sent', 'Check your email for the reset link.');
    }

    return { error };
  };

  const updatePassword = async (password) => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase Missing', 'Add your Supabase URL and anon key in .env first.');
      return { error: { message: 'Supabase is not configured.' } };
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      Alert.alert('Password Error', error.message);
    } else {
      Alert.alert('Password Updated', 'Your password was changed successfully.');
    }

    return { error };
  };

  const updateProfile = async ({ name, phone, email }) => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase Missing', 'Add your Supabase URL and anon key in .env first.');
      return { error: { message: 'Supabase is not configured.' } };
    }

    const { data, error } = await supabase.auth.updateUser({
      email,
      data: {
        full_name: name,
        phone,
        role: profile?.role || 'customer',
      },
    });

    if (error) {
      Alert.alert('Profile Error', error.message);
    } else {
      const nextSession = session ? { ...session, user: data.user } : null;
      setUser(data.user);
      setProfile(getProfile(nextSession));
      Alert.alert('Profile Updated', 'Your account details were saved.');
    }

    return { error };
  };

  const verifyPassword = async (password) => {
    if (!isSupabaseConfigured || !user?.email) {
      return { error: { message: 'Supabase is not configured.' } };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: user.email,
      password,
    });

    return { error };
  };

  const refreshMfa = async () => {
    if (!isSupabaseConfigured || !session) {
      return { factors: [], error: null };
    }

    const { data, error } = await supabase.auth.mfa.listFactors();

    if (error) {
      Alert.alert('2FA Error', error.message);
      return { factors: [], error };
    }

    const verifiedTotpFactors = (data?.totp || []).filter((factor) => factor.status === 'verified');
    setMfaFactors(verifiedTotpFactors);
    return { factors: verifiedTotpFactors, error: null };
  };

  const enrollMfa = async () => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase Missing', 'Add your Supabase URL and anon key in .env first.');
      return { data: null, error: { message: 'Supabase is not configured.' } };
    }

    setMfaLoading(true);
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
    setMfaLoading(false);

    if (error) {
      Alert.alert('2FA Setup Error', error.message);
    }

    return { data, error };
  };

  const verifyMfaEnrollment = async ({ factorId, code }) => {
    if (!isSupabaseConfigured) {
      return { error: { message: 'Supabase is not configured.' } };
    }

    setMfaLoading(true);
    const challenge = await supabase.auth.mfa.challenge({ factorId });

    if (challenge.error) {
      setMfaLoading(false);
      Alert.alert('2FA Error', challenge.error.message);
      return { error: challenge.error };
    }

    const { error } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      code,
    });

    if (error) {
      Alert.alert('2FA Verification Error', error.message);
    } else {
      await refreshMfa();
      setMfaRequired(false);
      Alert.alert('2FA Enabled', 'Your account now requires an authenticator code after login.');
    }

    setMfaLoading(false);
    return { error };
  };

  const verifyMfaSignIn = async (code) => {
    if (!isSupabaseConfigured || mfaFactors.length === 0) {
      return { error: { message: 'No verified 2FA factor found.' } };
    }

    setMfaLoading(true);
    const factorId = mfaFactors[0].id;
    const challenge = await supabase.auth.mfa.challenge({ factorId });

    if (challenge.error) {
      setMfaLoading(false);
      Alert.alert('2FA Error', challenge.error.message);
      return { error: challenge.error };
    }

    const { error } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      code,
    });

    if (error) {
      Alert.alert('2FA Verification Error', error.message);
    } else {
      const { data } = await supabase.auth.getSession();
      await applySession(data.session);
    }

    setMfaLoading(false);
    return { error };
  };

  const unenrollMfa = async (factorId) => {
    if (!isSupabaseConfigured) {
      return { error: { message: 'Supabase is not configured.' } };
    }

    setMfaLoading(true);
    const { error } = await supabase.auth.mfa.unenroll({ factorId });

    if (error) {
      Alert.alert('2FA Error', error.message);
    } else {
      await refreshMfa();
      setMfaRequired(false);
      Alert.alert('2FA Removed', 'Authenticator verification was removed from this account.');
    }

    setMfaLoading(false);
    return { error };
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        accessToken: session?.access_token || null,
        loading,
        mfaFactors,
        mfaLoading,
        mfaRequired,
        isAuthenticated: Boolean(session) && !mfaRequired,
        isAdmin: !mfaRequired && checkAdmin(user),
        signIn,
        signInWithGoogle,
        signUp,
        signOut,
        resetPassword,
        updatePassword,
        updateProfile,
        verifyPassword,
        enrollMfa,
        verifyMfaEnrollment,
        verifyMfaSignIn,
        unenrollMfa,
        refreshMfa,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
