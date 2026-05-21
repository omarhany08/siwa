import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TabsNav from './TabsNav';
import ProductDetails from '../screens/ProductDetails';
import ProductLink from '../screens/ProductLink';
import Products from '../screens/Dates';
import Checkout from '../screens/Checkout';
import Contact from '../screens/Contact';
import About from '../screens/About';
import StoreLocator from '../screens/StoreLocator';
import OwnerDashboard from '../screens/OwnerDashboard';
import Account from '../screens/Account';
import { useAuth } from '../context/AuthContext';

const Stack = createNativeStackNavigator();

export default function StackNav() {
  const { loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#000" />
      </View>
    );
  }

  if (isAdmin) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="OwnerDashboard" component={OwnerDashboard} />
        <Stack.Screen name="Account" component={Account} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabsNav} />
      <Stack.Screen name="Dates" component={Products} />
      <Stack.Screen name="OliveOils" component={Products} />
      <Stack.Screen name="Karkadeh" component={Products} />
      <Stack.Screen name="Jam" component={Products} />
      <Stack.Screen name="ProductDetails" component={ProductDetails} />
      <Stack.Screen name="ProductLink" component={ProductLink} />
      <Stack.Screen name="Checkout" component={Checkout} />
      <Stack.Screen name="Contact" component={Contact} />
      <Stack.Screen name="About" component={About} />
      <Stack.Screen name="StoreLocator" component={StoreLocator} />
      <Stack.Screen name="OwnerDashboard" component={OwnerDashboard} />
    </Stack.Navigator>
  );
}
