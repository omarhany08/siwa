import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function StoreMap() {
  return (
    <View style={styles.webMap}>
      <Ionicons name="map-outline" size={42} color="#000" />
      <Text style={styles.webMapTitle}>Map preview is available on mobile.</Text>
      <Text style={styles.webMapText}>Use the Directions buttons below to open each store in your maps app.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  webMap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5E7EB',
    padding: 24,
  },

  webMapTitle: {
    color: '#000',
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },

  webMapText: {
    color: '#555',
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
  },
});
