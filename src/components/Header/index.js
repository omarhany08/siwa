import { useState } from 'react';
import { Modal, Pressable, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

export default function Header({ title, onMenuPress, navigation, hideMenu = false }) {
  const [settingsVisible, setSettingsVisible] = useState(false);
  const {
    colors,
    isDark,
    preference: themePreference,
    setPreference: setThemePreference,
  } = useTheme();
  const { language, setLanguage } = useLanguage();
  const { isAuthenticated, signOut } = useAuth();
  const iconColor = isDark ? '#F9FAFB' : '#000';

  const handleAuthAction = async () => {
    setSettingsVisible(false);

    if (isAuthenticated) {
      await signOut();
      return;
    }

    navigation?.navigate?.('Tabs', { screen: 'Account' });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? colors.surface : '#FCD34D' }]}>
      <Modal transparent visible={settingsVisible} animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setSettingsVisible(false)}>
          <Pressable style={[styles.settingsMenu, { backgroundColor: colors.surface }]}>
            <View style={styles.settingsHeader}>
              <Text style={[styles.settingsTitle, { color: colors.text }]}>Settings</Text>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setSettingsVisible(false)}>
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.settingLabel, { color: colors.text }]}>Language</Text>
            <View style={styles.optionRow}>
              <TouchableOpacity
                style={[styles.optionBtn, language === 'en' && styles.activeOptionBtn]}
                onPress={() => setLanguage('en')}
              >
                <Text style={styles.optionText}>English</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.optionBtn, language === 'ar' && styles.activeOptionBtn]}
                onPress={() => setLanguage('ar')}
              >
                <Text style={styles.optionText}>العربية</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.settingLabel, { color: colors.text }]}>Theme</Text>
            <View style={styles.optionRow}>
              {['system', 'light', 'dark'].map((themeOption) => (
                <TouchableOpacity
                  key={themeOption}
                  style={[styles.optionBtn, themePreference === themeOption && styles.activeOptionBtn]}
                  onPress={() => setThemePreference(themeOption)}
                >
                  <Text style={styles.optionText}>
                    {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.authBtn, isAuthenticated && styles.logoutAuthBtn]}
              onPress={handleAuthAction}
            >
              <Ionicons
                name={isAuthenticated ? 'log-out-outline' : 'log-in-outline'}
                size={18}
                color={isAuthenticated ? '#fff' : '#000'}
              />
              <Text style={[styles.authBtnText, isAuthenticated && styles.logoutAuthText]}>
                {isAuthenticated ? 'Logout' : 'Login / Sign up'}
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      <View style={styles.container}>
        {hideMenu ? (
          <View style={styles.spacer} />
        ) : (
          <TouchableOpacity style={styles.iconBtn} onPress={onMenuPress}>
            <Ionicons name="menu-outline" size={28} color={iconColor} />
          </TouchableOpacity>
        )}

        <Text style={[styles.title, { color: iconColor }]} numberOfLines={1}>
          {title || 'Siwa Valley'}
        </Text>

        <TouchableOpacity style={styles.iconBtn} onPress={() => setSettingsVisible(true)}>
          <Ionicons name="settings-outline" size={23} color={iconColor} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#FCD34D',
  },

  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },

  iconBtn: {
    padding: 5,
    width: 38,
    alignItems: 'center',
  },

  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },

  spacer: {
    width: 38,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'flex-end',
    paddingTop: 58,
    paddingHorizontal: 14,
  },

  settingsMenu: {
    width: 285,
    borderRadius: 16,
    padding: 14,
  },

  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  settingsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  closeBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingLabel: {
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 8,
  },

  optionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },

  optionBtn: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 8,
  },

  activeOptionBtn: {
    backgroundColor: '#FCD34D',
    borderColor: '#FCD34D',
  },

  optionText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },

  authBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCD34D',
    borderRadius: 12,
    marginTop: 8,
  },

  logoutAuthBtn: {
    backgroundColor: '#000',
  },

  authBtnText: {
    color: '#000',
    fontWeight: 'bold',
  },

  logoutAuthText: {
    color: '#fff',
  },
});
