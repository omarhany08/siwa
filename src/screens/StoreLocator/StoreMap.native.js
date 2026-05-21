import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function StoreMap({ stores, region, userLocation, onSelectStore }) {
  return (
    <MapView
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      style={styles.map}
      region={region}
      showsUserLocation={Boolean(userLocation)}
      showsMyLocationButton
    >
      {stores.map((store) => (
        <Marker
          key={store.id}
          coordinate={{ latitude: store.latitude, longitude: store.longitude }}
          title={store.name}
          description={store.address}
          onPress={() => onSelectStore(store)}
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
