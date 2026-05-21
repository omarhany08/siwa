import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useShop } from '../../context/ShopContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

const primaryItems = [
  { labelKey: 'home', route: 'Home', icon: 'home-outline', tab: true },
  { labelKey: 'dates', route: 'Dates', icon: 'leaf-outline' },
  { labelKey: 'oils', route: 'OliveOils', icon: 'water-outline' },
  { labelKey: 'karkadeh', route: 'Karkadeh', icon: 'cafe-outline' },
  { labelKey: 'jam', route: 'Jam', icon: 'nutrition-outline' },
];

const accountItems = [
  { labelKey: 'cart', route: 'Cart', icon: 'cart-outline', tab: true },
  { labelKey: 'wishlist', route: 'Wishlist', icon: 'heart-outline', tab: true },
  { labelKey: 'myAccount', route: 'Account', icon: 'person-outline', tab: true },
  { label: 'Store Locator', route: 'StoreLocator', icon: 'location-outline' },
  { label: 'Owner Dashboard', route: 'OwnerDashboard', icon: 'speedometer-outline' },
  { label: 'About Us', route: 'About', icon: 'information-circle-outline' },
  { labelKey: 'contactUs', route: 'Contact', icon: 'call-outline' },
];

export default function SideMenu({
  visible,
  onClose,
  navigation,
}) {
  const { cart, wishlist } = useShop();
  const { isAdmin, isAuthenticated, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const {
    colors,
    preference: themePreference,
    setPreference: setThemePreference,
  } = useTheme();

  if (!visible) return null;

  const goTo = (item) => {
    if (item.tab) {
      const state = navigation.getState?.();

      if (state?.routeNames?.includes(item.route)) {
        navigation.navigate(item.route);
      } else {
        navigation.navigate('Tabs', { screen: item.route });
      }
    } else {
      navigation.navigate(item.route);
    }

    onClose();
  };

  const handleAuthAction = async () => {
    onClose();

    if (isAuthenticated) {
      await signOut();
      return;
    }

    navigation.navigate('Tabs', { screen: 'Account' });
  };

  const renderItem = (item) => {
    const badge =
      item.route === 'Cart'
        ? cart.reduce((sum, cartItem) => sum + cartItem.qty, 0)
        : item.route === 'Wishlist'
          ? wishlist.length
          : 0;

    return (
      <TouchableOpacity
        key={item.route}
        style={styles.itemRow}
        onPress={() => goTo(item)}
      >
        <View style={styles.itemLeft}>
          <Ionicons name={item.icon} size={21} color={colors.text} />
          <Text style={[styles.item, { color: colors.text }]}>
            {item.labelKey ? t(item.labelKey) : item.label}
          </Text>
        </View>

        {badge > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.overlay}>
      <View style={[styles.menu, { backgroundColor: colors.surface }]}>
        <View style={styles.brandBox}>
          <View style={styles.brandTop}>
            <View style={styles.logoMark}>
              <Text style={styles.logoText}>SV</Text>
            </View>
            <View style={styles.brandCopy}>
              <Text style={styles.brand}>Siwa Valley</Text>
              <Text style={styles.subtitle}>{t('naturalShop')}</Text>
            </View>
          </View>
          <Text style={styles.brandNote}>Dates, olive oil, karkadeh, and handmade jams.</Text>
        </View>

        <Text style={[styles.groupTitle, { color: colors.muted }]}>{t('shop')}</Text>
        {primaryItems.map(renderItem)}

        <Text style={[styles.groupTitle, { color: colors.muted }]}>{t('account')}</Text>
        {accountItems
          .filter((item) => item.route !== 'OwnerDashboard' || isAdmin)
          .map(renderItem)}

        <Text style={[styles.groupTitle, { color: colors.muted }]}>Settings</Text>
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
      </View>

      <Pressable
        style={styles.backdrop}
        onPress={onClose}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    zIndex: 999,
  },

  menu: {
    width: width * 0.78,
    backgroundColor: '#fff',
    padding: 22,
    borderTopRightRadius: 25,
    borderBottomRightRadius: 25,
  },

  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },

  brandBox: {
    backgroundColor: '#101010',
    padding: 16,
    borderRadius: 14,
    marginBottom: 22,
  },

  brandTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  logoMark: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FCD34D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    color: '#000',
    fontWeight: 'bold',
  },

  brandCopy: {
    flex: 1,
  },

  brand: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },

  subtitle: {
    marginTop: 4,
    color: '#E5E7EB',
    fontSize: 13,
  },

  brandNote: {
    color: '#D1D5DB',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 12,
  },

  groupTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#777',
    marginBottom: 10,
    marginTop: 6,
    textTransform: 'uppercase',
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F4F4F4',
  },

  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  item: {
    fontSize: 16,
    color: '#222',
    fontWeight: '600',
  },

  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FCD34D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  badgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#000',
  },

  settingLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  optionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },

  optionBtn: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 6,
  },

  activeOptionBtn: {
    backgroundColor: '#FCD34D',
    borderColor: '#FCD34D',
  },

  optionText: {
    color: '#000',
    fontSize: 11,
    fontWeight: 'bold',
  },

  authBtn: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCD34D',
    borderRadius: 12,
    marginTop: 4,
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
