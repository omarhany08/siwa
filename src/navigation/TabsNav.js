import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import Home from '../screens/Home';
import Cart from '../screens/Cart';
import Wishlist from '../screens/Wishlist';
import Account from '../screens/Account';

const Tab = createBottomTabNavigator();

export default function TabsNav() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { display: 'none' },
      tabBarActiveTintColor: '#FCD34D',
      tabBarIcon: ({ color, size }) => {
        let icon;
        if (route.name === 'Home') icon = 'home-outline';
        if (route.name === 'Cart') icon = 'cart-outline';
        if (route.name === 'Wishlist') icon = 'heart-outline';
        if (route.name === 'Account') icon = 'person-outline';

        return <Ionicons name={icon} size={size} color={color} />;
      },
    })}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Cart" component={Cart} />
      <Tab.Screen name="Wishlist" component={Wishlist} />
      <Tab.Screen name="Account" component={Account} />
    </Tab.Navigator>
  );
}
