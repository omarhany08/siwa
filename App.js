import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import 'react-native-gesture-handler';
import StackNav from './src/navigation/StackNav';
import { ShopProvider } from './src/context/ShopContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { ThemeProvider } from './src/context/ThemeContext';
import NotificationRegistration from './src/components/NotificationRegistration';
import NetworkStatusBanner from './src/components/NetworkStatusBanner';

const linking = {
  prefixes: [Linking.createURL('/'), 'siwa://'],
  config: {
    screens: {
      Tabs: {
        screens: {
          Home: '',
          Cart: 'cart',
          Wishlist: 'wishlist',
          Account: 'account',
        },
      },
      ProductLink: 'product/:productId',
      Dates: 'products/dates',
      OliveOils: 'products/olive-oil',
      Karkadeh: 'products/karkadeh',
      Jam: 'products/jam',
    },
  },
};

function AppContent() {
  const { user, isAuthenticated } = useAuth();

  return (
    <>
      <NotificationRegistration />
      <ShopProvider user={user} isAuthenticated={isAuthenticated}>
        <NavigationContainer linking={linking}>
          <NetworkStatusBanner />
          <StackNav />
        </NavigationContainer>
      </ShopProvider>
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
