import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import ScreenWrapper from '../../components/ScreenWrapper';
import { useShop } from '../../context/ShopContext';
import { cacheViewedProduct } from '../../services/products';
import { formatPriceFromEgp } from '../../services/currency';
import { useTheme } from '../../context/ThemeContext';

export default function ProductDetails({ navigation, route }) {
  const { product } = route.params;
  const { addToCart, addToWishlist } = useShop();
  const { colors, isDark } = useTheme();
  const optionGroups = product.optionGroups || [];
  const [selectedOptions, setSelectedOptions] = useState(() =>
    optionGroups.reduce((values, group) => {
      values[group.key] = group.options[0];
      return values;
    }, {})
  );

  useEffect(() => {
    cacheViewedProduct(product);
  }, [product]);

  const configuredProduct = useMemo(() => {
    const optionLabels = optionGroups
      .map((group) => selectedOptions[group.key]?.label)
      .filter(Boolean);

    const price = optionGroups.reduce((currentPrice, group) => {
      const option = selectedOptions[group.key];
      const multiplied = option?.priceMultiplier
        ? product.price * option.priceMultiplier
        : currentPrice;

      return multiplied + Number(option?.priceModifier || 0);
    }, product.price);

    return {
      ...product,
      id: optionLabels.length
        ? `${product.id}-${optionLabels.join('-').replace(/\s+/g, '-').toLowerCase()}`
        : product.id,
      baseProductId: product.id,
      price: Math.round(price),
      selectedOptions: optionGroups.map((group) => ({
        name: group.name,
        value: selectedOptions[group.key]?.label,
      })),
      optionSummary: optionLabels.join(' / '),
    };
  }, [optionGroups, product, selectedOptions]);

  const handleAddToCart = () => {
    addToCart(configuredProduct);
  };

  const stockCount = Number(product.stock || 0);

  return (
    <ScreenWrapper navigation={navigation} title={product.name}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Image source={{ uri: product.image }} style={styles.image} />

        <Text style={[styles.name, { color: colors.text }]}>{product.name}</Text>
        <Text style={[styles.price, { color: colors.text }]}>{formatPriceFromEgp(configuredProduct.price)}</Text>
        <Text style={[styles.stock, { color: stockCount > 0 ? colors.muted : '#B91C1C' }]}>
          {stockCount > 0 ? `${stockCount} in stock` : 'Out of stock'}
        </Text>
        <Text style={[styles.description, { color: colors.muted }]}>{product.description}</Text>

        {optionGroups.map((group) => (
          <View key={group.key} style={styles.optionSection}>
            <Text style={[styles.optionTitle, { color: colors.text }]}>{group.name}</Text>
            <View style={styles.optionGrid}>
              {group.options.map((option) => {
                const active = selectedOptions[group.key]?.value === option.value;

                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.optionBtn,
                      { backgroundColor: colors.surface, borderColor: isDark ? '#374151' : '#E5E7EB' },
                      active && styles.activeOptionBtn,
                    ]}
                    onPress={() =>
                      setSelectedOptions((current) => ({
                        ...current,
                        [group.key]: option,
                      }))
                    }
                  >
                    <Text style={[styles.optionText, { color: active ? '#000' : colors.text }]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.cartBtn, stockCount <= 0 && styles.disabledCartBtn]}
          onPress={handleAddToCart}
          disabled={stockCount <= 0}
        >
          <Text style={styles.cartText}>{stockCount > 0 ? 'Add to Cart' : 'Out of Stock'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.wishBtn}
          onPress={() => addToWishlist(product)}
        >
          <Text style={styles.wishText}>Add to Wishlist</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#F8F8F8',
    flex: 1,
  },

  image: {
    width: '100%',
    height: 260,
    borderRadius: 16,
    marginBottom: 16,
  },

  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },

  price: {
    fontSize: 18,
    marginTop: 8,
    marginBottom: 12,
    fontWeight: '600',
    color: '#111',
  },

  description: {
    color: '#555',
    lineHeight: 22,
    marginBottom: 16,
  },

  stock: {
    color: '#777',
    marginBottom: 12,
    fontWeight: '700',
  },

  optionSection: {
    marginBottom: 16,
  },

  optionTitle: {
    color: '#000',
    fontWeight: 'bold',
    marginBottom: 8,
  },

  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  optionBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  activeOptionBtn: {
    backgroundColor: '#FCD34D',
    borderColor: '#FCD34D',
  },

  optionText: {
    color: '#000',
    fontWeight: '700',
  },

  cartBtn: {
    backgroundColor: '#FCD34D',
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },

  disabledCartBtn: {
    opacity: 0.45,
  },

  cartText: {
    color: '#000',
    fontWeight: 'bold',
  },

  wishBtn: {
    backgroundColor: '#000',
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
  },

  wishText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
