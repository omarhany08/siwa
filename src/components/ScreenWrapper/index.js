import React, { useState } from 'react';
import { View } from 'react-native';

import Header from '../Header';
import SideMenu from '../SideMenu';
import BottomNav from '../BottomNav';
import { useTheme } from '../../context/ThemeContext';

export default function ScreenWrapper({ children, title, navigation, hideNavigation = false }) {
  const [menuVisible, setMenuVisible] = useState(false);
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header
        title={title}
        navigation={navigation}
        onMenuPress={() => setMenuVisible(true)}
        hideMenu={hideNavigation}
      />

      <View style={{ flex: 1 }}>
        {children}
      </View>

      {!hideNavigation && <BottomNav navigation={navigation} />}

      {!hideNavigation && (
        <SideMenu
          visible={menuVisible}
          onClose={() => setMenuVisible(false)}
          navigation={navigation}
        />
      )}
    </View>
  );
}
