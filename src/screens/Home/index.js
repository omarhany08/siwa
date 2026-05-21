import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
  ScrollView,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenWrapper from '../../components/ScreenWrapper';
import { categories } from '../../data/products';
import { useShop } from '../../context/ShopContext';
import { useLanguage } from '../../context/LanguageContext';
import { fetchProducts } from '../../services/products';
import { formatPriceFromEgp } from '../../services/currency';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

const heroSlides = [
  {
    id: 1,
    title: 'Premium Siwa Harvest',
    subtitle: 'Dates, olive oil, karkadeh, and handmade jams from natural Egyptian farms.',
    image: 'https://images.unsplash.com/photo-1603048719539-9ecb4b2cdb52?q=80&w=1200',
    route: 'Dates',
  },
  {
    id: 2,
    title: 'Olive Oil Collection',
    subtitle: 'Choose bottle size and package type before adding to cart.',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=1200',
    route: 'OliveOils',
  },
  {
    id: 3,
    title: 'Premium Karkadeh',
    subtitle: 'Loose hibiscus petals sold by kilo with clear weight options.',
    image: 'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?q=80&w=1200',
    route: 'Karkadeh',
  },
];

const offerTiles = [
  {
    id: 'deals',
    title: 'Top Deals',
    text: 'Best-selling natural products with easy options.',
    icon: 'pricetag-outline',
    route: 'Dates',
  },
  {
    id: 'fast',
    title: 'Fast Order',
    text: 'Select weight or package, then checkout in minutes.',
    icon: 'flash-outline',
    route: 'Cart',
    tab: true,
  },
];

const detailCards = [
  {
    title: 'Choose Options',
    text: 'Dates, karkadeh, and jams support weight choices. Olive oil supports size and glass or plastic packaging.',
    icon: 'options-outline',
  },
  {
    title: 'Clear Cart Details',
    text: 'Every selected size, weight, and package appears in cart, checkout, and the admin order dashboard.',
    icon: 'receipt-outline',
  },
  {
    title: 'Live Order Status',
    text: 'Customers can refresh their account page to see admin updates such as pending, preparing, shipped, or delivered.',
    icon: 'location-outline',
  },
];

export default function Home({ navigation }) {
  const { addToWishlist } = useShop();
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();
  const [currentHero, setCurrentHero] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState([]);

  const loadFeaturedProducts = useCallback(async () => {
    const result = await fetchProducts();

    if (!result.error) {
      setFeaturedProducts(result.data.filter((item) => item.featured).slice(0, 8));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener?.('focus', loadFeaturedProducts);

    loadFeaturedProducts();

    return unsubscribe;
  }, [loadFeaturedProducts, navigation]);

  const hero = heroSlides[currentHero];

  const goTo = (item) => {
    if (item.tab) {
      navigation.navigate(item.route);
      return;
    }

    navigation.navigate(item.route);
  };

  const nextHero = () => {
    setCurrentHero((current) => (current + 1) % heroSlides.length);
  };

  const prevHero = () => {
    setCurrentHero((current) => (current === 0 ? heroSlides.length - 1 : current - 1));
  };

  const openProduct = (product) => {
    navigation.navigate('ProductDetails', { product });
  };

  return (
    <ScreenWrapper navigation={navigation} title="Siwa Valley">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { backgroundColor: colors.background }]}
      >
        <View style={styles.heroCard}>
          <Image source={{ uri: hero.image }} style={styles.heroImage} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroText}>
            <Text style={styles.brandLabel}>Siwa Valley Store</Text>
            <Text style={styles.heroTitle}>{hero.title}</Text>
            <Text style={styles.heroSubtitle}>{hero.subtitle}</Text>
            <TouchableOpacity style={styles.heroBtn} onPress={() => navigation.navigate(hero.route)}>
              <Text style={styles.heroBtnText}>Shop Now</Text>
              <Ionicons name="arrow-forward" size={16} color="#000" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[styles.heroArrow, styles.leftArrow]} onPress={prevHero}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.heroArrow, styles.rightArrow]} onPress={nextHero}>
            <Ionicons name="chevron-forward" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.offerGrid}>
          {offerTiles.map((item) => (
            <TouchableOpacity key={item.id} style={[styles.offerCard, { backgroundColor: colors.surface }]} onPress={() => goTo(item)}>
              <Ionicons name={item.icon} size={22} color={colors.text} />
              <Text style={[styles.offerTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.offerText, { color: colors.muted }]}>{item.text}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.storeStats}>
          <View style={styles.storeStat}>
            <Text style={styles.storeStatValue}>4</Text>
            <Text style={styles.storeStatLabel}>Categories</Text>
          </View>
          <View style={styles.storeStat}>
            <Text style={styles.storeStatValue}>7+</Text>
            <Text style={styles.storeStatLabel}>Size Options</Text>
          </View>
          <View style={styles.storeStat}>
            <Text style={styles.storeStatValue}>Live</Text>
            <Text style={styles.storeStatLabel}>Order Status</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.kicker}>Siwa Products</Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Featured Products</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Dates')}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.productRail}>
          {featuredProducts.map((item) => (
            <TouchableOpacity key={item.id} style={[styles.productCard, { backgroundColor: colors.surface }]} onPress={() => openProduct(item)}>
              <View style={[styles.productImageBox, { backgroundColor: isDark ? '#111827' : '#F3F3F3' }]}>
                <Image source={{ uri: item.image }} style={styles.productImage} />
                <View style={styles.hotBadge}>
                  <Text style={styles.hotText}>Hot</Text>
                </View>
                <TouchableOpacity style={styles.wishlistBtn} onPress={() => addToWishlist(item)}>
                  <Ionicons name="heart-outline" size={18} color="#000" />
                </TouchableOpacity>
              </View>
              <Text style={[styles.productName, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
              <Text style={[styles.productCategory, { color: colors.muted }]}>{item.category}</Text>
              <Text style={[styles.productPrice, { color: colors.text }]}>From {formatPriceFromEgp(item.price)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.kicker}>Shop by category</Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Natural Collections</Text>
          </View>
        </View>

        <View style={styles.categoriesGrid}>
          {categories.map((item) => (
            <TouchableOpacity key={item.id} style={styles.categoryCard} onPress={() => navigation.navigate(item.route)}>
              <Image source={{ uri: item.image }} style={styles.categoryImage} />
              <View style={styles.categoryOverlay} />
              <Text style={styles.categoryName}>{t(item.id === 'oils' ? 'oils' : item.id)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.detailsSection, { backgroundColor: colors.surface }]}>
          <Text style={styles.kicker}>Shopping Details</Text>
          <Text style={[styles.storyTitle, { color: colors.text }]}>A clearer way to order</Text>
          <View style={styles.detailsGrid}>
            {detailCards.map((item) => (
              <View key={item.title} style={[styles.detailCard, { backgroundColor: isDark ? '#111827' : '#F8F8F8' }]}>
                <View style={styles.detailIcon}>
                  <Ionicons name={item.icon} size={22} color="#000" />
                </View>
                <View style={styles.detailCopy}>
                  <Text style={[styles.detailTitle, { color: colors.text }]}>{item.title}</Text>
                  <Text style={[styles.detailText, { color: colors.muted }]}>{item.text}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.aboutPreview, { backgroundColor: colors.surface }]}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1589820296156-2454bb8a6ad1?q=80&w=1200' }}
            style={styles.aboutImage}
          />
          <View style={styles.aboutCopy}>
            <Text style={styles.kicker}>About Siwa Valley</Text>
            <Text style={[styles.storyTitle, { color: colors.text }]}>We are from Siwa</Text>
            <Text style={[styles.storyText, { color: colors.muted }]}>
              Our shop is inspired by Siwa Oasis, its palm groves, olive trees, and natural harvest traditions.
            </Text>
            <TouchableOpacity style={styles.aboutBtn} onPress={() => navigation.navigate('About')}>
              <Text style={styles.aboutBtnText}>Read About Us</Text>
              <Ionicons name="arrow-forward" size={16} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerTitle, { color: colors.text }]}>Follow Siwa Valley</Text>
          <View style={styles.socialRow}>
            <TouchableOpacity onPress={() => Linking.openURL('https://facebook.com')}>
              <Ionicons name="logo-facebook" size={26} color="#1877F2" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL('https://instagram.com')}>
              <Ionicons name="logo-instagram" size={26} color="#E1306C" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL('https://tiktok.com')}>
              <Ionicons name="logo-tiktok" size={26} color="#000" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 14,
    paddingBottom: 110,
    backgroundColor: '#F6F4EF',
  },

  heroCard: {
    width: '100%',
    height: 275,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 14,
    backgroundColor: '#000',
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

  brandLabel: {
    color: '#FCD34D',
    fontWeight: 'bold',
    marginBottom: 4,
  },

  heroTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 32,
  },

  heroSubtitle: {
    color: '#F3F4F6',
    marginTop: 7,
    lineHeight: 20,
  },

  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FCD34D',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 14,
  },

  heroBtnText: {
    color: '#000',
    fontWeight: 'bold',
  },

  heroArrow: {
    position: 'absolute',
    top: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  leftArrow: {
    right: 58,
  },

  rightArrow: {
    right: 16,
  },

  offerGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  offerCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 13,
    minHeight: 112,
  },

  offerTitle: {
    color: '#000',
    fontWeight: 'bold',
    marginTop: 8,
  },

  offerText: {
    color: '#666',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },

  storeStats: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },

  storeStat: {
    flex: 1,
    backgroundColor: '#101010',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },

  storeStatValue: {
    color: '#FCD34D',
    fontWeight: 'bold',
    fontSize: 18,
  },

  storeStatLabel: {
    color: '#E5E7EB',
    fontSize: 11,
    marginTop: 3,
    textAlign: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 12,
  },

  kicker: {
    color: '#8A5A1F',
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'uppercase',
  },

  sectionTitle: {
    color: '#000',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 3,
  },

  viewAll: {
    color: '#000',
    fontWeight: 'bold',
  },

  productRail: {
    paddingRight: 14,
    marginBottom: 20,
  },

  productCard: {
    width: Math.min(width * 0.48, 210),
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 10,
    marginRight: 12,
  },

  productImageBox: {
    position: 'relative',
    height: 130,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F3F3F3',
  },

  productImage: {
    width: '100%',
    height: '100%',
  },

  hotBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FCD34D',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  hotText: {
    color: '#000',
    fontSize: 11,
    fontWeight: 'bold',
  },

  wishlistBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  productName: {
    color: '#000',
    fontWeight: 'bold',
    marginTop: 9,
    minHeight: 38,
  },

  productCategory: {
    color: '#777',
    fontSize: 12,
    marginTop: 2,
  },

  productPrice: {
    color: '#000',
    fontWeight: 'bold',
    marginTop: 6,
  },

  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  categoryCard: {
    width: '48%',
    height: 112,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: '#000',
  },

  categoryImage: {
    width: '100%',
    height: '100%',
  },

  categoryOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },

  categoryName: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },

  detailsSection: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
  },

  detailsGrid: {
    gap: 10,
    marginTop: 14,
  },

  detailCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#F8F8F8',
    borderRadius: 14,
    padding: 13,
  },

  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FCD34D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  detailCopy: {
    flex: 1,
  },

  detailTitle: {
    color: '#000',
    fontWeight: 'bold',
  },

  detailText: {
    color: '#666',
    lineHeight: 18,
    marginTop: 4,
  },

  storySection: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
  },

  aboutPreview: {
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 18,
  },

  aboutImage: {
    width: '100%',
    height: 190,
  },

  aboutCopy: {
    padding: 16,
  },

  aboutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#FCD34D',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
  },

  aboutBtnText: {
    color: '#000',
    fontWeight: 'bold',
  },

  storyTitle: {
    color: '#000',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 4,
  },

  storyText: {
    color: '#555',
    lineHeight: 21,
    marginTop: 8,
  },

  qualityGrid: {
    gap: 10,
    marginTop: 14,
  },

  footer: {
    backgroundColor: '#FCD34D',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },

  footerTitle: {
    color: '#000',
    fontWeight: 'bold',
    marginBottom: 10,
  },

  socialRow: {
    flexDirection: 'row',
    gap: 20,
  },
});
