import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenWrapper from '../../components/ScreenWrapper';
import { useShop } from '../../context/ShopContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { fetchMyOrders } from '../../services/orders';
import { registerPushToken } from '../../services/notifications';
import { canRunBackgroundSync } from '../../services/syncPower';

const statusStyles = {
  pending: { icon: 'time-outline', color: '#92400E', bg: '#FEF3C7' },
  accepted: { icon: 'checkmark-circle-outline', color: '#166534', bg: '#DCFCE7' },
  preparing: { icon: 'restaurant-outline', color: '#1D4ED8', bg: '#DBEAFE' },
  shipped: { icon: 'car-outline', color: '#6D28D9', bg: '#EDE9FE' },
  delivered: { icon: 'bag-check-outline', color: '#166534', bg: '#DCFCE7' },
  cancelled: { icon: 'close-circle-outline', color: '#991B1B', bg: '#FEE2E2' },
};

const ORDER_PAGE_SIZE = 5;

export default function Account({ navigation }) {
  const { orders } = useShop();
  const {
    user,
    session,
    profile,
    loading,
    isAuthenticated,
    isAdmin,
    signIn,
    signInWithGoogle,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    verifyPassword,
    mfaFactors,
    mfaLoading,
    mfaRequired,
    enrollMfa,
    verifyMfaEnrollment,
    verifyMfaSignIn,
    unenrollMfa,
  } = useAuth();
  const { t } = useLanguage();
  const {
    colors,
    isDark,
  } = useTheme();

  const [authMode, setAuthMode] = useState('login');
  const [showSettings, setShowSettings] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [orderPage, setOrderPage] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [syncPausedMessage, setSyncPausedMessage] = useState('');

  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [email, setEmail] = useState(user?.email || profile?.email || '');
  const [password, setPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaSetupCode, setMfaSetupCode] = useState('');
  const [mfaSetup, setMfaSetup] = useState(null);

  const displayOrders = isSupabaseConfigured ? customerOrders : orders;

  const orderStats = useMemo(() => ({
    total: displayOrders.length,
    active: displayOrders.filter((order) =>
      ['pending', 'accepted', 'preparing', 'shipped'].includes(order.status || 'pending')
    ).length,
    delivered: displayOrders.filter((order) => order.status === 'delivered').length,
  }), [displayOrders]);

  useEffect(() => {
    if (!profile) return;

    setName(profile.name || '');
    setPhone(profile.phone || '');
    setEmail(profile.email || '');
  }, [profile]);

  const loadCustomerOrders = useCallback(async ({ page = orderPage, manual = false } = {}) => {
    if (!isAuthenticated || isAdmin || !isSupabaseConfigured) return;

    if (!manual) {
      const syncState = await canRunBackgroundSync();

      if (!syncState.allowed) {
        setSyncPausedMessage(syncState.reason);
        return;
      }
    }

    setSyncPausedMessage('');
    setOrdersLoading(true);
    const result = await fetchMyOrders({ page, pageSize: ORDER_PAGE_SIZE });

    if (result.error) {
      Alert.alert('Orders Error', result.error.message || 'Could not load your orders.');
    } else {
      setCustomerOrders(result.data);
      setOrderCount(result.count || 0);
      setOrderPage(page);
    }

    setOrdersLoading(false);
  }, [isAdmin, isAuthenticated, orderPage]);

  useEffect(() => {
    loadCustomerOrders({ page: 0 });
  }, [loadCustomerOrders, orders.length]);

  const handleAuth = async () => {
    if (authMode === 'signup' && (!name.trim() || !phone.trim())) {
      Alert.alert('Missing Details', 'Please enter your name and phone number.');
      return;
    }

    if (!email.trim() || !password) {
      Alert.alert('Missing Details', 'Please enter your email and password.');
      return;
    }

    setSubmitting(true);

    if (authMode === 'login') {
      await signIn(email.trim(), password);
    } else {
      await signUp({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
      });
    }

    setPassword('');
    setSubmitting(false);
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    await signInWithGoogle();
    setSubmitting(false);
  };

  const handleVerifyMfaSignIn = async () => {
    if (!mfaCode.trim()) {
      Alert.alert('Missing Code', 'Enter the 6-digit authenticator code.');
      return;
    }

    const result = await verifyMfaSignIn(mfaCode.trim());

    if (!result.error) {
      setMfaCode('');
    }
  };

  const handleStartMfaSetup = async () => {
    const result = await enrollMfa();

    if (!result.error) {
      setMfaSetup(result.data);
      setMfaSetupCode('');
    }
  };

  const handleConfirmMfaSetup = async () => {
    if (!mfaSetup?.id || !mfaSetupCode.trim()) {
      Alert.alert('Missing Code', 'Enter the 6-digit code from your authenticator app.');
      return;
    }

    const result = await verifyMfaEnrollment({
      factorId: mfaSetup.id,
      code: mfaSetupCode.trim(),
    });

    if (!result.error) {
      setMfaSetup(null);
      setMfaSetupCode('');
    }
  };

  const handleDisableMfa = () => {
    const factorId = mfaFactors[0]?.id;

    if (!factorId) return;

    Alert.alert(
      'Disable 2FA',
      'Remove authenticator verification from this account?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Disable', style: 'destructive', onPress: () => unenrollMfa(factorId) },
      ]
    );
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Missing Email', 'Enter your email first.');
      return;
    }

    setSubmitting(true);
    await resetPassword(email.trim());
    setSubmitting(false);
  };

  const handleSaveProfile = async () => {
    if (!name.trim() || !phone.trim() || !email.trim()) {
      Alert.alert('Missing Details', 'Please fill name, phone number, and email.');
      return;
    }

    setSubmitting(true);
    await updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });
    setSubmitting(false);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Missing Password', 'Enter current password, new password, and confirmation.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Password Too Short', 'Enter at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Password Mismatch', 'New password and confirm password must match.');
      return;
    }

    setSubmitting(true);
    const verifyResult = await verifyPassword(currentPassword);

    if (verifyResult.error) {
      Alert.alert('Current Password Error', 'Your current password is not correct.');
      setSubmitting(false);
      return;
    }

    const updateResult = await updatePassword(newPassword);

    if (!updateResult.error) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }

    setSubmitting(false);
  };

  const handleLogout = async () => {
    setSubmitting(true);
    await signOut();
    setPassword('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSubmitting(false);
  };

  const handleEnableNotifications = async () => {
    if (!user?.id) {
      Alert.alert('Login Required', 'Login before enabling notifications.');
      return;
    }

    setNotificationLoading(true);
    const result = await registerPushToken(user.id);
    setNotificationLoading(false);

    if (result.error) {
      Alert.alert('Notification Error', result.error.message || 'Could not enable notifications.');
      return;
    }

    Alert.alert('Notifications Enabled', `Token saved: ${result.token}`);
  };

  const renderAuthOnly = () => (
    <View style={[styles.authCard, { backgroundColor: colors.surface }]}>
      <View style={styles.authIcon}>
        <Ionicons name="person-outline" size={28} color="#000" />
      </View>
      <Text style={[styles.authTitle, { color: colors.text }]}>
        {authMode === 'login' ? t('welcomeBack') : t('createAccount')}
      </Text>
      <Text style={[styles.authSubtitle, { color: colors.muted }]}>
        {authMode === 'login' ? t('loginSubtitle') : t('signupSubtitle')}
      </Text>

      {authMode === 'signup' && (
        <>
          <TextInput
            placeholder={t('fullName')}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            style={styles.input}
          />
          <TextInput
            placeholder={t('phone')}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={styles.input}
          />
        </>
      )}

      <TextInput
        placeholder={t('email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
      />
      <TextInput
        placeholder={t('password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />

      <TouchableOpacity style={styles.primaryBtn} onPress={handleAuth} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text style={styles.primaryBtnText}>
            {authMode === 'login' ? t('login') : t('signUp')}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleLogin} disabled={submitting}>
        <Ionicons name="logo-google" size={18} color="#111827" />
        <Text style={styles.googleBtnText}>Continue with Google</Text>
      </TouchableOpacity>

      {authMode === 'login' && (
        <TouchableOpacity style={styles.textBtn} onPress={handleForgotPassword} disabled={submitting}>
          <Text style={styles.textBtnText}>{t('forgotPassword')}</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.textBtn}
        onPress={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
      >
        <Text style={styles.textBtnText}>
          {authMode === 'login' ? t('needAccount') : t('alreadyHaveAccount')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderMfaChallenge = () => (
    <View style={[styles.authCard, { backgroundColor: colors.surface }]}>
      <View style={styles.authIcon}>
        <Ionicons name="shield-checkmark-outline" size={28} color="#000" />
      </View>
      <Text style={[styles.authTitle, { color: colors.text }]}>Two-factor verification</Text>
      <Text style={[styles.authSubtitle, { color: colors.muted }]}>
        Enter the 6-digit code from your authenticator app to finish signing in.
      </Text>
      <TextInput
        placeholder="Authenticator code"
        value={mfaCode}
        onChangeText={setMfaCode}
        keyboardType="number-pad"
        maxLength={6}
        style={styles.input}
      />
      <TouchableOpacity style={styles.primaryBtn} onPress={handleVerifyMfaSignIn} disabled={mfaLoading}>
        {mfaLoading ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text style={styles.primaryBtnText}>Verify and continue</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity style={styles.textBtn} onPress={handleLogout} disabled={submitting}>
        <Text style={styles.textBtnText}>Use another account</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSecuritySettings = () => {
    const hasMfa = mfaFactors.length > 0;
    const setupUri = mfaSetup?.totp?.uri || '';
    const setupSecret = mfaSetup?.totp?.secret || '';

    return (
      <View style={styles.securityBox}>
        <View style={styles.securityHeader}>
          <View>
            <Text style={styles.securityTitle}>Two-factor authentication</Text>
            <Text style={styles.securitySubtitle}>
              {hasMfa ? 'Authenticator protection is enabled.' : 'Add an authenticator app for stronger checkout and admin security.'}
            </Text>
          </View>
          <View style={[styles.securityBadge, hasMfa ? styles.enabledBadge : styles.offBadge]}>
            <Text style={styles.securityBadgeText}>{hasMfa ? 'On' : 'Off'}</Text>
          </View>
        </View>

        {mfaSetup && (
          <View style={styles.mfaSetupBox}>
            <Text style={styles.setupText}>
              Add this setup key in Google Authenticator, 1Password, Microsoft Authenticator, or any TOTP app.
            </Text>
            <Text selectable style={styles.secretText}>{setupSecret || setupUri}</Text>
            <TextInput
              placeholder="6-digit code"
              value={mfaSetupCode}
              onChangeText={setMfaSetupCode}
              keyboardType="number-pad"
              maxLength={6}
              style={styles.input}
            />
            <TouchableOpacity style={styles.primaryBtn} onPress={handleConfirmMfaSetup} disabled={mfaLoading}>
              {mfaLoading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.primaryBtnText}>Confirm 2FA setup</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {!hasMfa && !mfaSetup && (
          <TouchableOpacity style={styles.secondaryBtn} onPress={handleStartMfaSetup} disabled={mfaLoading}>
            <Text style={styles.secondaryBtnText}>Enable 2FA</Text>
          </TouchableOpacity>
        )}

        {hasMfa && (
          <TouchableOpacity style={styles.dangerOutlineBtn} onPress={handleDisableMfa} disabled={mfaLoading}>
            <Text style={styles.dangerOutlineText}>Disable 2FA</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderSettings = () => (
    <View style={[styles.settingsCard, { backgroundColor: colors.surface }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('settings')}</Text>
        <TouchableOpacity style={styles.iconButton} onPress={() => setShowSettings(false)}>
          <Ionicons name="close" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.fieldLabel, { color: colors.text }]}>{t('profile')}</Text>
      <TextInput placeholder={t('fullName')} value={name} onChangeText={setName} style={styles.input} />
      <TextInput
        placeholder={t('phone')}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        style={styles.input}
      />
      <TextInput
        placeholder={t('email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
      />
      <TouchableOpacity style={styles.secondaryBtn} onPress={handleSaveProfile} disabled={submitting}>
        <Text style={styles.secondaryBtnText}>{t('saveProfile')}</Text>
      </TouchableOpacity>

      {renderSecuritySettings()}

      <Text style={styles.fieldLabel}>{t('changePassword')}</Text>
      <TextInput
        placeholder={t('currentPassword')}
        value={currentPassword}
        onChangeText={setCurrentPassword}
        secureTextEntry
        style={styles.input}
      />
      <TextInput
        placeholder={t('newPassword')}
        value={newPassword}
        onChangeText={setNewPassword}
        secureTextEntry
        style={styles.input}
      />
      <TextInput
        placeholder={t('confirmNewPassword')}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        style={styles.input}
      />
      <TouchableOpacity style={styles.primaryBtn} onPress={handleChangePassword} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text style={styles.primaryBtnText}>{t('updatePassword')}</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderOrder = (order) => {
    const status = order.status || 'pending';
    const style = statusStyles[status] || statusStyles.pending;
    const expanded = selectedOrderId === order.id;
    const orderItems = Array.isArray(order.items) ? order.items : [];

    return (
      <TouchableOpacity
        key={order.id}
        style={styles.orderCard}
        onPress={() => setSelectedOrderId((current) => (current === order.id ? null : order.id))}
      >
        <View style={styles.orderTop}>
          <View>
            <Text style={styles.orderTitle}>{t('order')} #{String(order.id).slice(0, 8)}</Text>
            <Text style={styles.orderMeta}>
              {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'Just now'}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
            <Ionicons name={style.icon} size={15} color={style.color} />
            <Text style={[styles.statusText, { color: style.color }]}>{status}</Text>
          </View>
        </View>

        <View style={styles.orderBottom}>
          <Text style={styles.orderMeta}>{orderItems.length} {t('products')}</Text>
          <Text style={styles.orderTotal}>{order.total} EGP</Text>
        </View>

        {expanded ? (
          <View style={styles.orderDetailsBox}>
            {orderItems.map((item) => (
              <View key={`${order.id}-${item.id}`} style={styles.detailItemRow}>
                <View style={styles.detailItemInfo}>
                  <Text style={styles.detailItemName}>{item.qty} x {item.name}</Text>
                  {item.optionSummary ? (
                    <Text style={styles.orderMeta}>{item.optionSummary}</Text>
                  ) : null}
                </View>
                <Text style={styles.orderTotal}>{item.price * item.qty} EGP</Text>
              </View>
            ))}
            <Text style={styles.orderMeta}>Payment: {order.payment_method}</Text>
            <Text style={styles.orderMeta}>Address: {order.address}, {order.city}</Text>
          </View>
        ) : null}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <ScreenWrapper navigation={navigation} title={t('account')} hideNavigation={isAdmin}>
        <View style={styles.loadingBox}>
          <ActivityIndicator color="#000" />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper navigation={navigation} title={isAdmin ? t('adminAccount') : t('myAccount')} hideNavigation={isAdmin}>
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
      >
        {!session ? (
          renderAuthOnly()
        ) : mfaRequired ? (
          renderMfaChallenge()
        ) : (
          <>
            <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {(profile?.name || user?.email || 'S').slice(0, 1).toUpperCase()}
                </Text>
              </View>

              <View style={styles.profileInfo}>
                <Text style={[styles.name, { color: colors.text }]}>{profile?.name || 'Siwa Customer'}</Text>
                <Text style={[styles.email, { color: colors.muted }]}>{user?.email}</Text>
                {profile?.phone ? <Text style={[styles.email, { color: colors.muted }]}>{profile.phone}</Text> : null}
              </View>

              <TouchableOpacity
                style={[styles.settingsBtn, { backgroundColor: isDark ? '#111827' : '#F8F8F8' }]}
                onPress={() => setShowSettings((value) => !value)}
              >
                <Ionicons name="settings-outline" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            {isAdmin && (
              <TouchableOpacity style={styles.adminButton} onPress={() => navigation.navigate('OwnerDashboard')}>
                <Ionicons name="speedometer-outline" size={20} color="#000" />
                <Text style={styles.adminButtonText}>{t('backToDashboard')}</Text>
              </TouchableOpacity>
            )}

            {showSettings && renderSettings()}

            {!isAdmin && (
              <>
                <TouchableOpacity
                  style={styles.notificationBtn}
                  onPress={handleEnableNotifications}
                  disabled={notificationLoading}
                >
                  {notificationLoading ? (
                    <ActivityIndicator color="#000" />
                  ) : (
                    <>
                      <Ionicons name="notifications-outline" size={20} color="#000" />
                      <Text style={styles.notificationBtnText}>Enable Notifications</Text>
                    </>
                  )}
                </TouchableOpacity>

                <View style={styles.statsRow}>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{orderStats.total}</Text>
                    <Text style={styles.statLabel}>{t('totalOrders')}</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{orderStats.active}</Text>
                    <Text style={styles.statLabel}>{t('active')}</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{orderStats.delivered}</Text>
                    <Text style={styles.statLabel}>{t('delivered')}</Text>
                  </View>
                </View>

                <View style={styles.cardHeader}>
                  <Text style={styles.sectionTitle}>{t('recentOrders')}</Text>
                  <TouchableOpacity onPress={() => loadCustomerOrders({ page: orderPage, manual: true })} disabled={ordersLoading}>
                    <Text style={styles.refreshLink}>{ordersLoading ? 'Loading...' : t('refresh')}</Text>
                  </TouchableOpacity>
                </View>

                {syncPausedMessage ? (
                  <View style={styles.syncPausedBox}>
                    <Ionicons name="battery-dead-outline" size={18} color="#000" />
                    <Text style={styles.syncPausedText}>{syncPausedMessage}</Text>
                  </View>
                ) : null}

                {displayOrders.length === 0 ? (
                  <View style={styles.emptyOrders}>
                    <Ionicons name="receipt-outline" size={32} color="#000" />
                    <Text style={styles.emptyTitle}>{t('noOrders')}</Text>
                    <Text style={styles.emptyText}>{t('noOrdersText')}</Text>
                  </View>
                ) : (
                  displayOrders.map(renderOrder)
                )}

                {isSupabaseConfigured && orderCount > ORDER_PAGE_SIZE ? (
                  <View style={styles.paginationRow}>
                    <TouchableOpacity
                      style={[styles.pageBtn, orderPage === 0 && styles.disabledPageBtn]}
                      onPress={() => loadCustomerOrders({ page: Math.max(orderPage - 1, 0), manual: true })}
                      disabled={ordersLoading || orderPage === 0}
                    >
                      <Text style={styles.pageBtnText}>Previous</Text>
                    </TouchableOpacity>
                    <Text style={styles.pageText}>
                      Page {orderPage + 1} / {Math.ceil(orderCount / ORDER_PAGE_SIZE)}
                    </Text>
                    <TouchableOpacity
                      style={[
                        styles.pageBtn,
                        (orderPage + 1) * ORDER_PAGE_SIZE >= orderCount && styles.disabledPageBtn,
                      ]}
                      onPress={() => loadCustomerOrders({ page: orderPage + 1, manual: true })}
                      disabled={ordersLoading || (orderPage + 1) * ORDER_PAGE_SIZE >= orderCount}
                    >
                      <Text style={styles.pageBtnText}>Next</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </>
            )}

            <TouchableOpacity style={styles.logout} onPress={handleLogout} disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.logoutText}>{t('logout')}</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    paddingBottom: 34,
    backgroundColor: '#F8F8F8',
  },

  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  authCard: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 16,
  },

  authIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#FCD34D',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  authTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },

  authSubtitle: {
    color: '#555',
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },

  input: {
    backgroundColor: '#F8F8F8',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  primaryBtn: {
    backgroundColor: '#FCD34D',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  primaryBtnText: {
    color: '#000',
    fontWeight: 'bold',
  },

  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginTop: 12,
  },

  googleBtnText: {
    color: '#111827',
    fontWeight: 'bold',
  },

  secondaryBtn: {
    backgroundColor: '#000',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
  },

  secondaryBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  textBtn: {
    alignItems: 'center',
    marginTop: 12,
  },

  textBtnText: {
    color: '#000',
    fontWeight: '700',
  },

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },

  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FCD34D',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },

  profileInfo: {
    flex: 1,
  },

  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },

  email: {
    color: '#666',
    marginTop: 3,
  },

  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F8F8F8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },

  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F8F8F8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  fieldLabel: {
    color: '#000',
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 4,
  },

  securityBox: {
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },

  securityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },

  securityTitle: {
    color: '#000',
    fontWeight: 'bold',
  },

  securitySubtitle: {
    color: '#555',
    lineHeight: 18,
    marginTop: 4,
    maxWidth: 260,
  },

  securityBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  enabledBadge: {
    backgroundColor: '#DCFCE7',
  },

  offBadge: {
    backgroundColor: '#E5E7EB',
  },

  securityBadgeText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: 'bold',
  },

  mfaSetupBox: {
    gap: 8,
  },

  setupText: {
    color: '#555',
    lineHeight: 19,
  },

  secretText: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    color: '#111827',
    fontWeight: '700',
    padding: 12,
  },

  dangerOutlineBtn: {
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#fff',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
  },

  dangerOutlineText: {
    color: '#991B1B',
    fontWeight: 'bold',
  },

  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCD34D',
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
  },

  adminButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },

  notificationBtn: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCD34D',
    borderRadius: 14,
    marginBottom: 14,
  },

  notificationBtnText: {
    color: '#000',
    fontWeight: 'bold',
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },

  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },

  statLabel: {
    color: '#666',
    marginTop: 3,
    fontSize: 12,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },

  refreshLink: {
    color: '#000',
    fontWeight: 'bold',
  },

  syncPausedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },

  syncPausedText: {
    flex: 1,
    color: '#333',
    fontWeight: '700',
  },

  emptyOrders: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },

  emptyTitle: {
    color: '#000',
    fontWeight: 'bold',
    marginTop: 8,
  },

  emptyText: {
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 19,
  },

  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },

  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },

  orderTitle: {
    color: '#000',
    fontWeight: 'bold',
  },

  orderMeta: {
    color: '#666',
    marginTop: 3,
    fontSize: 12,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },

  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },

  orderBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F1F1',
    paddingTop: 10,
  },

  orderDetailsBox: {
    borderTopWidth: 1,
    borderTopColor: '#F1F1F1',
    marginTop: 10,
    paddingTop: 10,
    gap: 8,
  },

  detailItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },

  detailItemInfo: {
    flex: 1,
  },

  detailItemName: {
    color: '#000',
    fontWeight: '600',
  },

  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 8,
  },

  pageBtn: {
    minWidth: 92,
    backgroundColor: '#FCD34D',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },

  disabledPageBtn: {
    opacity: 0.45,
  },

  pageBtnText: {
    color: '#000',
    fontWeight: 'bold',
  },

  pageText: {
    color: '#555',
    fontWeight: '700',
  },

  orderTotal: {
    color: '#000',
    fontWeight: 'bold',
  },

  logout: {
    marginTop: 18,
    backgroundColor: '#000',
    padding: 15,
    alignItems: 'center',
    borderRadius: 14,
  },

  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
