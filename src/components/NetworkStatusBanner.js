import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Network from 'expo-network';

export default function NetworkStatusBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let mounted = true;
    let intervalId;

    const updateNetworkState = async () => {
      const state = await Network.getNetworkStateAsync();

      if (!mounted) return;

      setIsOffline(!state.isConnected || !state.isInternetReachable);
    };

    updateNetworkState();

    if (typeof Network.addNetworkStateListener === 'function') {
      const subscription = Network.addNetworkStateListener((state) => {
        setIsOffline(!state.isConnected || !state.isInternetReachable);
      });

      return () => {
        mounted = false;
        subscription?.remove?.();
      };
    }

    intervalId = setInterval(updateNetworkState, 5000);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <View style={styles.banner}>
      <Ionicons name="cloud-offline-outline" size={18} color="#000" />
      <Text style={styles.text}>Offline mode: cached products and saved cart are still available.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },

  text: {
    flex: 1,
    color: '#111827',
    fontWeight: '700',
    textAlign: 'center',
  },
});
