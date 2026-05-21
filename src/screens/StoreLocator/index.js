import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

import ScreenWrapper from '../../components/ScreenWrapper';
import StoreMap from './StoreMap';

const stores = [
  {
    id: 'siwa-main',
    name: 'Siwa Valley Main Store',
    address: 'Market Street, Siwa Oasis, Matrouh',
    latitude: 29.2032,
    longitude: 25.5195,
    phone: '+20 100 000 1111',
  },
  {
    id: 'cairo-zamalek',
    name: 'Siwa Valley Zamalek',
    address: '26 July Street, Zamalek, Cairo',
    latitude: 30.0596,
    longitude: 31.2197,
    phone: '+20 100 000 2222',
  },
  {
    id: 'alex-branch',
    name: 'Siwa Valley Alexandria',
    address: 'Fouad Street, Alexandria',
    latitude: 31.2001,
    longitude: 29.9187,
    phone: '+20 100 000 3333',
  },
];

function getDistanceKm(from, to) {
  if (!from) return null;

  const earthRadius = 6371;
  const latDistance = ((to.latitude - from.latitude) * Math.PI) / 180;
  const lonDistance = ((to.longitude - from.longitude) * Math.PI) / 180;
  const lat1 = (from.latitude * Math.PI) / 180;
  const lat2 = (to.latitude * Math.PI) / 180;
  const a =
    Math.sin(latDistance / 2) * Math.sin(latDistance / 2) +
    Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
}

export default function StoreLocator({ navigation }) {
  const [userLocation, setUserLocation] = useState(null);
  const [selectedStore, setSelectedStore] = useState(stores[0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const sortedStores = useMemo(
    () =>
      stores
        .map((store) => ({
          ...store,
          distanceKm: getDistanceKm(userLocation, store),
        }))
        .sort((a, b) => (a.distanceKm ?? 999999) - (b.distanceKm ?? 999999)),
    [userLocation]
  );

  const mapRegion = useMemo(() => {
    const center = userLocation || selectedStore;

    return {
      latitude: center.latitude,
      longitude: center.longitude,
      latitudeDelta: userLocation ? 4 : 8,
      longitudeDelta: userLocation ? 4 : 8,
    };
  }, [selectedStore, userLocation]);

  useEffect(() => {
    async function loadLocation() {
      setLoading(true);
      setError('');

      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setError('Location permission is needed to sort stores by distance.');
        setLoading(false);
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setUserLocation({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });
      setLoading(false);
    }

    loadLocation();
  }, []);

  const openDirections = (store) => {
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${store.latitude},${store.longitude}`
        : `https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}`;

    Linking.openURL(url);
  };

  return (
    <ScreenWrapper navigation={navigation} title="Store Locator">
      <View style={styles.container}>
        <View style={styles.mapBox}>
          <StoreMap
            stores={stores}
            region={mapRegion}
            userLocation={userLocation}
            onSelectStore={setSelectedStore}
          />

          {loading ? (
            <View style={styles.mapOverlay}>
              <ActivityIndicator color="#000" />
              <Text style={styles.overlayText}>Finding your location...</Text>
            </View>
          ) : null}
        </View>

        {error ? (
          <View style={styles.notice}>
            <Ionicons name="location-outline" size={20} color="#000" />
            <Text style={styles.noticeText}>{error}</Text>
          </View>
        ) : null}

        <ScrollView style={styles.storeList} showsVerticalScrollIndicator={false}>
          {sortedStores.map((store) => {
            const active = selectedStore.id === store.id;

            return (
              <TouchableOpacity
                key={store.id}
                style={[styles.storeCard, active && styles.activeStoreCard]}
                onPress={() => setSelectedStore(store)}
              >
                <View style={styles.storeTop}>
                  <View style={styles.pinBox}>
                    <Ionicons name="storefront-outline" size={21} color="#000" />
                  </View>
                  <View style={styles.storeInfo}>
                    <Text style={styles.storeName}>{store.name}</Text>
                    <Text style={styles.storeAddress}>{store.address}</Text>
                    <Text style={styles.storePhone}>{store.phone}</Text>
                  </View>
                  {store.distanceKm !== null ? (
                    <Text style={styles.distance}>{store.distanceKm.toFixed(1)} km</Text>
                  ) : null}
                </View>

                <TouchableOpacity style={styles.directionsBtn} onPress={() => openDirections(store)}>
                  <Ionicons name="navigate-outline" size={17} color="#000" />
                  <Text style={styles.directionsText}>Directions</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },

  mapBox: {
    height: 330,
    backgroundColor: '#E5E7EB',
    position: 'relative',
  },

  mapOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  overlayText: {
    color: '#000',
    fontWeight: 'bold',
  },

  notice: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FEF3C7',
    padding: 12,
    margin: 15,
    borderRadius: 12,
  },

  noticeText: {
    flex: 1,
    color: '#333',
  },

  storeList: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
  },

  storeCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#fff',
  },

  activeStoreCard: {
    borderColor: '#FCD34D',
  },

  storeTop: {
    flexDirection: 'row',
    gap: 10,
  },

  pinBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FCD34D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  storeInfo: {
    flex: 1,
  },

  storeName: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },

  storeAddress: {
    color: '#555',
    lineHeight: 19,
    marginTop: 4,
  },

  storePhone: {
    color: '#777',
    marginTop: 5,
    fontSize: 12,
  },

  distance: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },

  directionsBtn: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#FCD34D',
    borderRadius: 12,
    marginTop: 12,
  },

  directionsText: {
    color: '#000',
    fontWeight: 'bold',
  },
});
