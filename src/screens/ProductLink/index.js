import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View, StyleSheet } from 'react-native';

import ScreenWrapper from '../../components/ScreenWrapper';
import { fetchProductById } from '../../services/products';

export default function ProductLink({ navigation, route }) {
  const [message, setMessage] = useState('Opening product...');
  const productId = route.params?.productId;

  useEffect(() => {
    async function openProduct() {
      const result = await fetchProductById(productId);

      if (result.error || !result.data) {
        setMessage(result.error?.message || 'Product not found.');
        return;
      }

      navigation.replace('ProductDetails', { product: result.data });
    }

    openProduct();
  }, [navigation, productId]);

  return (
    <ScreenWrapper navigation={navigation} title="Product">
      <View style={styles.container}>
        <ActivityIndicator color="#000" />
        <Text style={styles.text}>{message}</Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  text: {
    color: '#555',
    fontWeight: '700',
  },
});
