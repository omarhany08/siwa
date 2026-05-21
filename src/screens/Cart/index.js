import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenWrapper from '../../components/ScreenWrapper';
import BarcodeScannerModal from '../../components/BarcodeScannerModal';
import { useShop } from '../../context/ShopContext';
import { fetchProductByBarcode } from '../../services/products';
import { formatPriceFromEgp } from '../../services/currency';

export default function Cart({ navigation }) {
  const {
    cart,
    addToCart,
    removeFromCart,
    increaseQty,
    decreaseQty,
    moveToWishlist,
    subtotal,
    deliveryFee,
    total,
  } = useShop();
  const [scannerVisible, setScannerVisible] = useState(false);
  const hasStockIssue = cart.some((item) => Number(item.stock || 0) <= 0 || item.qty > Number(item.stock || 0));

  const goCheckout = () => {
    if (hasStockIssue) {
      Alert.alert('Stock Limit', 'Please adjust your cart before checkout.');
      return;
    }

    navigation.getParent()?.navigate('Checkout');
  };

  const handleBarcodeScanned = async (barcode) => {
    setScannerVisible(false);

    const result = await fetchProductByBarcode(barcode);

    if (result.error) {
      Alert.alert('Product Not Found', result.error.message || 'No product found for this barcode.');
      return;
    }

    if (result.data.optionGroups?.length) {
      navigation.getParent()?.navigate('ProductDetails', { product: result.data });
      return;
    }

    addToCart(result.data);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        {item.optionSummary ? (
          <Text style={styles.optionSummary}>{item.optionSummary}</Text>
        ) : null}
        <Text style={styles.price}>{formatPriceFromEgp(item.price)}</Text>
        <Text style={[styles.stockText, Number(item.stock || 0) <= 0 && styles.outOfStockText]}>
          {Number(item.stock || 0) > 0 ? `${item.stock} available` : 'Out of stock'}
        </Text>

        <View style={styles.actionsRow}>
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => decreaseQty(item.id)}
            >
              <Ionicons name="remove" size={18} color="#000" />
            </TouchableOpacity>

            <Text style={styles.qty}>{item.qty}</Text>

            <TouchableOpacity
              style={[
                styles.qtyBtn,
                item.qty >= Number(item.stock || 0) && styles.disabledQtyBtn,
              ]}
              onPress={() => increaseQty(item.id)}
              disabled={item.qty >= Number(item.stock || 0)}
            >
              <Ionicons name="add" size={18} color="#000" />
            </TouchableOpacity>
          </View>

          <Text style={styles.lineTotal}>{formatPriceFromEgp(item.price * item.qty)}</Text>
        </View>

        <View style={styles.linkRow}>
          <TouchableOpacity onPress={() => moveToWishlist(item)}>
            <Text style={styles.link}>Move to wishlist</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => removeFromCart(item.id)}>
            <Text style={styles.remove}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <ScreenWrapper navigation={navigation} title="Cart">
      <BarcodeScannerModal
        visible={scannerVisible}
        title="Scan Product Barcode"
        onClose={() => setScannerVisible(false)}
        onScanned={handleBarcodeScanned}
      />
      <View style={styles.container}>
        <View style={styles.scanBar}>
          <TouchableOpacity style={styles.scanBtn} onPress={() => setScannerVisible(true)}>
            <Ionicons name="barcode-outline" size={20} color="#000" />
            <Text style={styles.scanText}>Scan Product</Text>
          </TouchableOpacity>
        </View>
        {cart.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="cart-outline" size={42} color="#000" />
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyText}>Add products from the shop to start an order.</Text>
            <TouchableOpacity
              style={styles.shopBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.shopText}>Shop Now</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <FlatList
              data={cart}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.list}
            />

            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatPriceFromEgp(subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery</Text>
                <Text style={styles.summaryValue}>{formatPriceFromEgp(deliveryFee)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{formatPriceFromEgp(total)}</Text>
              </View>

              <TouchableOpacity
                style={[styles.checkoutBtn, hasStockIssue && styles.disabledCheckoutBtn]}
                onPress={goCheckout}
                disabled={hasStockIssue}
              >
                <Text style={styles.checkoutText}>Proceed to Checkout</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },

  scanBar: {
    padding: 15,
    paddingBottom: 0,
  },

  scanBtn: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCD34D',
    borderRadius: 14,
  },

  scanText: {
    color: '#000',
    fontWeight: 'bold',
  },

  list: {
    padding: 15,
    paddingBottom: 10,
  },

  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 12,
    borderRadius: 14,
  },

  image: {
    width: 86,
    height: 86,
    borderRadius: 12,
    marginRight: 12,
  },

  details: {
    flex: 1,
  },

  name: {
    fontWeight: 'bold',
    color: '#000',
    fontSize: 16,
  },

  price: {
    color: '#555',
    marginTop: 4,
  },

  optionSummary: {
    color: '#777',
    marginTop: 3,
    fontSize: 12,
  },

  stockText: {
    color: '#047857',
    marginTop: 3,
    fontSize: 12,
    fontWeight: '700',
  },

  outOfStockText: {
    color: '#B91C1C',
  },

  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },

  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    padding: 4,
  },

  qtyBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledQtyBtn: {
    opacity: 0.35,
  },

  qty: {
    minWidth: 26,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  lineTotal: {
    fontWeight: 'bold',
    color: '#000',
  },

  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },

  link: {
    color: '#111',
    fontWeight: '600',
  },

  remove: {
    color: '#EF4444',
    fontWeight: '600',
  },

  summary: {
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderColor: '#eee',
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  summaryLabel: {
    color: '#555',
  },

  summaryValue: {
    color: '#000',
    fontWeight: '600',
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },

  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },

  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },

  checkoutBtn: {
    backgroundColor: '#FCD34D',
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 14,
  },

  disabledCheckoutBtn: {
    opacity: 0.45,
  },

  checkoutText: {
    color: '#000',
    fontWeight: 'bold',
  },

  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 12,
  },

  emptyText: {
    color: '#555',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
  },

  shopBtn: {
    backgroundColor: '#FCD34D',
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 14,
  },

  shopText: {
    color: '#000',
    fontWeight: 'bold',
  },
});
