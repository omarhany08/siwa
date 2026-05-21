import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useShop } from '../../context/ShopContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

const items = [
  { labelKey: 'home', route: 'Home', icon: 'home-outline' },
  { labelKey: 'cart', route: 'Cart', icon: 'cart-outline', badge: 'cart' },
  { labelKey: 'wishlist', route: 'Wishlist', icon: 'heart-outline', badge: 'wishlist' },
  { labelKey: 'account', route: 'Account', icon: 'person-outline' },
];

export default function BottomNav({ navigation }) {
  const { cart, wishlist } = useShop();
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();

  const getBadgeCount = (badge) => {
    if (badge === 'cart') {
      return cart.reduce((sum, item) => sum + item.qty, 0);
    }

    if (badge === 'wishlist') {
      return wishlist.length;
    }

    return 0;
  };

  const goTo = (route) => {
    const state = navigation.getState?.();

    if (state?.routeNames?.includes(route)) {
      navigation.navigate(route);
      return;
    }

    navigation.navigate('Tabs', { screen: route });
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderTopColor: isDark ? '#374151' : '#eee',
        },
      ]}
    >
      {items.map((item) => {
        const count = getBadgeCount(item.badge);

        return (
          <TouchableOpacity
            key={item.route}
            style={styles.item}
            onPress={() => goTo(item.route)}
          >
            <View>
              <Ionicons name={item.icon} size={22} color={colors.text} />
              {count > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{count}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, { color: colors.text }]}>{t(item.labelKey)}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 8,
    paddingBottom: 10,
  },

  item: {
    alignItems: 'center',
    minWidth: 62,
  },

  label: {
    color: '#000',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },

  badge: {
    position: 'absolute',
    top: -7,
    right: -10,
    backgroundColor: '#FCD34D',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },

  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
  },
});
