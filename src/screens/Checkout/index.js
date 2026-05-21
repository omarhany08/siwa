import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenWrapper from '../../components/ScreenWrapper';
import { useShop } from '../../context/ShopContext';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { createAndShareInvoicePDF } from '../../services/invoices';
import { formatPriceFromEgp } from '../../services/currency';

function getDigits(value) {
  return value.replace(/\D/g, '');
}

function formatCardNumber(value) {
  return getDigits(value).slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value) {
  const digits = getDigits(value).slice(0, 4);

  if (digits.length <= 2) return digits;

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isValidLuhn(value) {
  const digits = getDigits(value);
  let sum = 0;
  let shouldDouble = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return digits.length >= 13 && sum % 10 === 0;
}

function getCardBrand(value) {
  const digits = getDigits(value);

  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'American Express';

  return 'Card';
}

function isValidExpiry(value) {
  const digits = getDigits(value);
  const month = Number(digits.slice(0, 2));
  const year = Number(`20${digits.slice(2, 4)}`);

  if (digits.length !== 4 || month < 1 || month > 12) return false;

  const expiryDate = new Date(year, month);
  const now = new Date();

  return expiryDate > new Date(now.getFullYear(), now.getMonth());
}

export default function Checkout({ navigation }) {
  const { cart, subtotal, deliveryFee, total, submitOrder } = useShop();
  const { profile, isAuthenticated } = useAuth();

  const [name, setName] = useState(profile?.name || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [city, setCity] = useState('Cairo');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profile) return;

    setName((current) => current || profile.name || '');
    setEmail((current) => current || profile.email || '');
    setPhone((current) => current || profile.phone || '');
  }, [profile]);

  const validate = () => {
    if (cart.length === 0) {
      Alert.alert('Cart Empty', 'Add products before checkout.');
      return false;
    }

    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login or sign up before placing an order.');
      navigation.navigate('Tabs', { screen: 'Account' });
      return false;
    }

    if (!name.trim() || !email.trim() || !phone.trim() || !city.trim() || !address.trim()) {
      Alert.alert('Missing Details', 'Please fill all delivery and contact fields.');
      return false;
    }

    if (!email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return false;
    }

    if (paymentMethod === 'card') {
      if (!cardholderName.trim()) {
        Alert.alert('Missing Card Name', 'Enter the cardholder name.');
        return false;
      }

      if (!isValidLuhn(cardNumber)) {
        Alert.alert('Invalid Card', 'Enter a valid card number.');
        return false;
      }

      if (!isValidExpiry(cardExpiry)) {
        Alert.alert('Invalid Expiry', 'Enter a valid future expiry date.');
        return false;
      }

      if (!/^\d{3,4}$/.test(cardCvv)) {
        Alert.alert('Invalid CVV', 'Enter the 3 or 4 digit security code.');
        return false;
      }
    }

    return true;
  };

  const placeOrder = async () => {
    if (!validate()) return;

    setLoading(true);
    const invoiceItems = cart.map((item) => ({ ...item }));
    const invoiceSubtotal = subtotal;
    const invoiceDeliveryFee = deliveryFee;
    const invoiceTotal = total;
    const customer = {
      name,
      email,
      phone,
      city,
      address,
      paymentMethod,
    };
    const cardDigits = getDigits(cardNumber);
    const paymentDetails =
      paymentMethod === 'card'
        ? {
            cardholder_name: cardholderName.trim(),
            card_brand: getCardBrand(cardNumber),
            card_last4: cardDigits.slice(-4),
            card_expiry: cardExpiry,
            collected_securely: true,
          }
        : {};

    const result = await submitOrder({
      name,
      email,
      phone,
      userId: profile?.id,
      city,
      address,
      paymentMethod,
      paymentDetails,
    });

    setLoading(false);

    if (!result.ok) {
      Alert.alert('Order Error', result.error?.message || 'Could not place order.');
      return;
    }

    try {
      await createAndShareInvoicePDF({
        order: result.order,
        customer,
        items: invoiceItems,
        subtotal: invoiceSubtotal,
        deliveryFee: invoiceDeliveryFee,
        total: invoiceTotal,
      });
    } catch (error) {
      Alert.alert('Invoice Error', error.message || 'Order saved, but the PDF invoice could not be created.');
    }

    Alert.alert(
      'Order Placed',
      result.offline
        ? 'Saved locally. Add Supabase keys to save orders in the database.'
        : 'Your order was saved successfully.',
      [{ text: 'OK', onPress: () => navigation.navigate('Tabs', { screen: 'Account' }) }]
    );
  };

  return (
    <ScreenWrapper navigation={navigation} title="Checkout">
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {!isSupabaseConfigured && (
          <View style={styles.notice}>
            <Ionicons name="information-circle-outline" size={20} color="#000" />
            <Text style={styles.noticeText}>
              Supabase keys are not set yet. Orders will be saved locally for testing.
            </Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Contact Information</Text>
        <TextInput
          placeholder="Full name"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
        <TextInput
          placeholder="Phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={styles.input}
        />

        <Text style={styles.sectionTitle}>Delivery Address</Text>
        <TextInput
          placeholder="City"
          value={city}
          onChangeText={setCity}
          style={styles.input}
        />
        <TextInput
          placeholder="Street, building, floor"
          value={address}
          onChangeText={setAddress}
          multiline
          style={[styles.input, styles.addressInput]}
        />

        <Text style={styles.sectionTitle}>Payment Method</Text>
        <View style={styles.paymentRow}>
          <TouchableOpacity
            style={[
              styles.paymentBtn,
              paymentMethod === 'cash' && styles.activeBtn,
            ]}
            onPress={() => setPaymentMethod('cash')}
          >
            <Ionicons name="cash-outline" size={20} color="#000" />
            <Text style={styles.paymentText}>Cash</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentBtn,
              paymentMethod === 'card' && styles.activeBtn,
            ]}
            onPress={() => setPaymentMethod('card')}
          >
            <Ionicons name="card-outline" size={20} color="#000" />
            <Text style={styles.paymentText}>Card on Delivery</Text>
          </TouchableOpacity>
        </View>

        {paymentMethod === 'card' && (
          <View style={styles.secureCardBox}>
            <View style={styles.secureHeader}>
              <Ionicons name="lock-closed-outline" size={18} color="#000" />
              <Text style={styles.secureTitle}>Secure Card Details</Text>
            </View>
            <Text style={styles.secureHint}>
              Full card number and CVV are validated locally and are not stored.
            </Text>
            <TextInput
              placeholder="Cardholder name"
              value={cardholderName}
              onChangeText={setCardholderName}
              autoCapitalize="words"
              style={styles.input}
            />
            <TextInput
              placeholder="Card number"
              value={cardNumber}
              onChangeText={(value) => setCardNumber(formatCardNumber(value))}
              keyboardType="number-pad"
              maxLength={23}
              style={styles.input}
            />
            <View style={styles.cardFieldRow}>
              <TextInput
                placeholder="MM/YY"
                value={cardExpiry}
                onChangeText={(value) => setCardExpiry(formatExpiry(value))}
                keyboardType="number-pad"
                maxLength={5}
                style={[styles.input, styles.cardField]}
              />
              <TextInput
                placeholder="CVV"
                value={cardCvv}
                onChangeText={(value) => setCardCvv(getDigits(value).slice(0, 4))}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={4}
                style={[styles.input, styles.cardField]}
              />
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryBox}>
          {cart.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.qty} x {item.name}
                </Text>
                {item.optionSummary ? (
                  <Text style={styles.itemOptions}>{item.optionSummary}</Text>
                ) : null}
              </View>
              <Text style={styles.itemTotal}>{formatPriceFromEgp(item.price * item.qty)}</Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatPriceFromEgp(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery</Text>
            <Text style={styles.summaryValue}>{formatPriceFromEgp(deliveryFee)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalText}>Total</Text>
            <Text style={styles.totalText}>{formatPriceFromEgp(total)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.orderBtn, loading && styles.disabledBtn]}
          onPress={placeOrder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.orderText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 30,
    backgroundColor: '#F8F8F8',
    flexGrow: 1,
  },

  notice: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 12,
    marginBottom: 18,
  },

  noticeText: {
    flex: 1,
    color: '#333',
    lineHeight: 18,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#000',
  },

  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 14,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#eee',
  },

  addressInput: {
    minHeight: 88,
    textAlignVertical: 'top',
  },

  paymentRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },

  paymentBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },

  activeBtn: {
    backgroundColor: '#FCD34D',
    borderColor: '#FCD34D',
  },

  paymentText: {
    fontWeight: '700',
    color: '#000',
  },

  secureCardBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  secureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },

  secureTitle: {
    color: '#000',
    fontWeight: 'bold',
  },

  secureHint: {
    color: '#666',
    lineHeight: 18,
    marginBottom: 12,
  },

  cardFieldRow: {
    flexDirection: 'row',
    gap: 10,
  },

  cardField: {
    flex: 1,
  },

  summaryBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },

  itemName: {
    color: '#333',
  },

  itemInfo: {
    flex: 1,
  },

  itemOptions: {
    color: '#777',
    fontSize: 12,
    marginTop: 3,
  },

  itemTotal: {
    fontWeight: '600',
    color: '#000',
  },

  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 8,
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
    fontWeight: '600',
    color: '#000',
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },

  totalText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },

  orderBtn: {
    backgroundColor: '#FCD34D',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
  },

  disabledBtn: {
    opacity: 0.7,
  },

  orderText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
