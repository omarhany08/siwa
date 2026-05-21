import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenWrapper from '../../components/ScreenWrapper';

const gallery = [
  {
    title: 'Palm groves',
    image: 'https://images.unsplash.com/photo-1589820296156-2454bb8a6ad1?q=80&w=1200',
  },
  {
    title: 'Olive trees',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?q=80&w=1200',
  },
  {
    title: 'Oasis harvest',
    image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=1200',
  },
];

const values = [
  {
    title: 'Rooted in Siwa',
    text: 'Our shop is inspired by Siwa Oasis, its palm groves, olive trees, and long tradition of natural food.',
    icon: 'location-outline',
  },
  {
    title: 'Simple natural products',
    text: 'We focus on dates, olive oil, premium karkadeh, and handmade jams with clear sizes and packaging.',
    icon: 'leaf-outline',
  },
  {
    title: 'Clear ordering',
    text: 'Each order keeps the selected weight, size, package, customer details, and live status in one place.',
    icon: 'receipt-outline',
  },
];

export default function About({ navigation }) {
  return (
    <ScreenWrapper navigation={navigation} title="About Us">
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={{ uri: gallery[0].image }} style={styles.heroImage} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroText}>
            <Text style={styles.kicker}>Siwa Valley</Text>
            <Text style={styles.heroTitle}>From the heart of Siwa Oasis</Text>
            <Text style={styles.heroSubtitle}>
              We bring natural products inspired by the palms, olive trees, and calm desert farms of Siwa.
            </Text>
          </View>
        </View>

        <View style={styles.storyCard}>
          <Text style={styles.sectionTitle}>Who we are</Text>
          <Text style={styles.storyText}>
            Siwa Valley is a small natural ecommerce shop built around the products people love from oasis life:
            dates, olive oil, premium karkadeh, and fruit jams. Our goal is to make ordering simple, clear,
            and trustworthy, with every selected size and package shown before checkout.
          </Text>
          <Text style={styles.storyText}>
            We are based around Siwa’s identity: palms, olive trees, clean ingredients, and careful preparation.
            The app gives customers a direct way to choose product options and follow every order status after purchase.
          </Text>
        </View>

        <View style={styles.galleryGrid}>
          {gallery.map((item) => (
            <View key={item.title} style={styles.galleryCard}>
              <Image source={{ uri: item.image }} style={styles.galleryImage} />
              <Text style={styles.galleryTitle}>{item.title}</Text>
            </View>
          ))}
        </View>

        <View style={styles.valuesSection}>
          <Text style={styles.sectionTitle}>What matters to us</Text>
          {values.map((item) => (
            <View key={item.title} style={styles.valueCard}>
              <View style={styles.valueIcon}>
                <Ionicons name={item.icon} size={22} color="#000" />
              </View>
              <View style={styles.valueCopy}>
                <Text style={styles.valueTitle}>{item.title}</Text>
                <Text style={styles.valueText}>{item.text}</Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('Dates')}>
          <Text style={styles.shopBtnText}>Explore Products</Text>
          <Ionicons name="arrow-forward" size={18} color="#000" />
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 120,
    backgroundColor: '#F6F4EF',
  },

  hero: {
    height: 280,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginBottom: 16,
  },

  heroImage: {
    width: '100%',
    height: '100%',
  },

  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },

  heroText: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 18,
  },

  kicker: {
    color: '#FCD34D',
    fontWeight: 'bold',
    marginBottom: 5,
  },

  heroTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 32,
  },

  heroSubtitle: {
    color: '#F3F4F6',
    lineHeight: 20,
    marginTop: 8,
  },

  storyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },

  sectionTitle: {
    color: '#000',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  storyText: {
    color: '#555',
    lineHeight: 22,
    marginBottom: 10,
  },

  galleryGrid: {
    gap: 12,
    marginBottom: 16,
  },

  galleryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
  },

  galleryImage: {
    width: '100%',
    height: 180,
  },

  galleryTitle: {
    color: '#000',
    fontWeight: 'bold',
    padding: 13,
  },

  valuesSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },

  valueCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#F8F8F8',
    borderRadius: 14,
    padding: 13,
    marginBottom: 10,
  },

  valueIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCD34D',
  },

  valueCopy: {
    flex: 1,
  },

  valueTitle: {
    color: '#000',
    fontWeight: 'bold',
  },

  valueText: {
    color: '#666',
    lineHeight: 19,
    marginTop: 4,
  },

  shopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCD34D',
    borderRadius: 14,
    padding: 15,
  },

  shopBtnText: {
    color: '#000',
    fontWeight: 'bold',
  },
});
