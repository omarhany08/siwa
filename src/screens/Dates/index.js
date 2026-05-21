import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenWrapper from '../../components/ScreenWrapper';
import { useShop } from '../../context/ShopContext';
import { categories } from '../../data/products';
import { fetchProducts, subscribeToProductStock } from '../../services/products';
import { formatPriceFromEgp } from '../../services/currency';
import { useTheme } from '../../context/ThemeContext';

const routeTitles = {
  Dates: 'Dates',
  OliveOils: 'Olive Oil',
  Karkadeh: 'Karkadeh',
  Jam: 'Jam',
};

export default function ProductsScreen({ navigation, route }) {
  const { addToCart, addToWishlist } = useShop();
  const { colors, isDark } = useTheme();
  const initialCategory = routeTitles[route?.name] || null;
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [usingOfflineCache, setUsingOfflineCache] = useState(false);

  const title = selectedCategory || 'Products';
  const filterOptions = useMemo(
    () => [
      { id: 'all', name: 'All' },
      ...categories.map((item) => ({ id: item.id, name: item.name })),
    ],
    []
  );

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    setUsingOfflineCache(false);

    const result = await fetchProducts(selectedCategory);

    if (result.error) {
      setErrorMessage(result.error.message || 'Could not load products.');
      setProducts([]);
    } else {
      setProducts(result.data);
      setUsingOfflineCache(Boolean(result.offline));
    }

    setLoading(false);
  }, [selectedCategory]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const subscription = subscribeToProductStock((updatedProduct) => {
      setProducts((current) =>
        current.map((item) => (item.id === updatedProduct.id ? { ...item, ...updatedProduct } : item))
      );
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAddToCart = (item) => {
    if (item.optionGroups?.length) {
      navigation.navigate('ProductDetails', { product: item });
      return;
    }

    addToCart(item);
  };

  const handleWishlist = (item) => {
    addToWishlist(item);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface }]}
      activeOpacity={0.9}
      onPress={() =>
        navigation.navigate('ProductDetails', {
          product: item,
        })
      }
    >
      <Image
        source={{ uri: item.image }}
        style={styles.image}
      />

      <Text style={[styles.name, { color: colors.text }]}>
        {item.name}
      </Text>

      <Text style={[styles.price, { color: colors.text }]}>
        {formatPriceFromEgp(item.price)}
      </Text>

      <Text style={[styles.stockText, { color: colors.muted }]}>
        {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
      </Text>

      <Text style={[styles.desc, { color: colors.muted }]}>
        {item.description}
      </Text>

      <View style={styles.buttonsRow}>
        <TouchableOpacity
          style={[styles.cartBtn, Number(item.stock || 0) <= 0 && styles.disabledCartBtn]}
          onPress={() => handleAddToCart(item)}
          disabled={Number(item.stock || 0) <= 0}
        >
          <Text style={styles.btnText}>
            {Number(item.stock || 0) <= 0 ? 'Out of Stock' : item.optionGroups?.length ? 'Choose Options' : 'Add to Cart'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.wishBtn}
          onPress={() => handleWishlist(item)}
        >
          <Ionicons name="heart-outline" size={23} color="#fff" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper navigation={navigation} title={title}>
      <View style={[styles.filters, { backgroundColor: colors.background }]}>
        {filterOptions.map((item) => {
          const active =
            item.name === selectedCategory || (!selectedCategory && item.id === 'all');

          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.filterBtn,
                { backgroundColor: colors.surface, borderColor: isDark ? '#374151' : '#E5E7EB' },
                active && styles.activeFilterBtn,
              ]}
              onPress={() => setSelectedCategory(item.id === 'all' ? null : item.name)}
            >
              <Text style={[styles.filterText, { color: colors.text }, active && styles.activeFilterText]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {usingOfflineCache ? (
        <View style={styles.offlineNotice}>
          <Ionicons name="cloud-offline-outline" size={18} color="#000" />
          <Text style={styles.offlineNoticeText}>Showing cached products offline.</Text>
        </View>
      ) : null}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color="#000" style={styles.loader} />
          ) : (
            <Text style={[styles.empty, { color: colors.muted }]}>
              {errorMessage || 'No products available yet.'}
            </Text>
          )
        }
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    paddingBottom: 120,
    backgroundColor: '#F8F8F8',
  },

  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 4,
    backgroundColor: '#F8F8F8',
  },

  filterBtn: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: '#fff',
  },

  activeFilterBtn: {
    backgroundColor: '#000',
    borderColor: '#000',
  },

  filterText: {
    color: '#222',
    fontWeight: '700',
  },

  activeFilterText: {
    color: '#fff',
  },

  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    marginHorizontal: 15,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },

  offlineNoticeText: {
    color: '#333',
    fontWeight: '700',
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 15,
    marginBottom: 18,
  },

  image: {
    width: '100%',
    height: 200,
    borderRadius: 14,
    marginBottom: 12,
  },

  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 6,
  },

  price: {
    fontSize: 17,
    color: '#111',
    marginBottom: 8,
    fontWeight: '600',
  },

  desc: {
    color: '#666',
    marginBottom: 14,
    lineHeight: 20,
  },

  stockText: {
    color: '#777',
    fontSize: 12,
    marginBottom: 10,
  },

  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  cartBtn: {
    flex: 1,
    backgroundColor: '#FCD34D',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },

  disabledCartBtn: {
    opacity: 0.45,
  },

  btnText: {
    fontWeight: 'bold',
    color: '#000',
  },

  wishBtn: {
    width: 55,
    height: 55,
    backgroundColor: '#000',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },

  empty: {
    textAlign: 'center',
    marginTop: 50,
    color: '#555',
  },

  loader: {
    marginTop: 50,
  },
});
