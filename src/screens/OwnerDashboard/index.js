import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Image,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import ScreenWrapper from '../../components/ScreenWrapper';
import BarcodeScannerModal from '../../components/BarcodeScannerModal';
import { fetchOrders, updateOrderStatus } from '../../services/orders';
import { fetchContactMessages, markContactMessageRead } from '../../services/messages';
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
  updateProductImage,
  uploadProductImage,
} from '../../services/products';
import { fetchPushTokens, sendExpoPushNotification } from '../../services/notifications';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

const statusActions = [
  { label: 'Accept', value: 'accepted', icon: 'checkmark-circle-outline' },
  { label: 'Preparing', value: 'preparing', icon: 'restaurant-outline' },
  { label: 'Shipped', value: 'shipped', icon: 'car-outline' },
  { label: 'Delivered', value: 'delivered', icon: 'bag-check-outline' },
  { label: 'Cancel', value: 'cancelled', icon: 'close-circle-outline' },
];

const adminViews = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid-outline' },
  { id: 'orders', label: 'Orders', icon: 'receipt-outline' },
  { id: 'products', label: 'Products', icon: 'cube-outline' },
  { id: 'promotions', label: 'Promos', icon: 'megaphone-outline' },
];

const productCategories = ['Dates', 'Olive Oil', 'Karkadeh', 'Jam'];

const groceryWeights = [
  { label: '800 g', value: '800 g', priceMultiplier: 0.8 },
  { label: '1 kg', value: '1 kg', priceMultiplier: 1 },
  { label: '2.5 kg', value: '2.5 kg', priceMultiplier: 2.5 },
  { label: '5 kg', value: '5 kg', priceMultiplier: 5 },
  { label: '10 kg', value: '10 kg', priceMultiplier: 10 },
];

const karkadehLooseWeights = [
  { label: '0.5 kg', value: '0.5 kg', priceMultiplier: 0.5 },
  { label: '1 kg', value: '1 kg', priceMultiplier: 1 },
  { label: '2 kg', value: '2 kg', priceMultiplier: 2 },
  { label: '2.5 kg', value: '2.5 kg', priceMultiplier: 2.5 },
  { label: '3 kg', value: '3 kg', priceMultiplier: 3 },
  { label: '4 kg', value: '4 kg', priceMultiplier: 4 },
  { label: '5 kg', value: '5 kg', priceMultiplier: 5 },
];

const oliveOilSizes = [
  { label: '250 ml', value: '250 ml', priceMultiplier: 0.5 },
  { label: '500 ml', value: '500 ml', priceMultiplier: 1 },
  { label: '1 L', value: '1 L', priceMultiplier: 1.9 },
  { label: '2 L', value: '2 L', priceMultiplier: 3.7 },
  { label: '5 L', value: '5 L', priceMultiplier: 8.8 },
];

const oilPackages = [
  { label: 'Glass bottle', value: 'Glass bottle', priceModifier: 25 },
  { label: 'Plastic bottle', value: 'Plastic bottle', priceModifier: 0 },
];

function getWeightMultiplier(label) {
  const normalized = label.toLowerCase().trim();
  const value = Number(normalized.replace(/[^0-9.]/g, ''));

  if (!value) return 1;

  return normalized.includes('g') && !normalized.includes('kg') ? value / 1000 : value;
}

function getCustomWeightGroups(weightsText) {
  const options = weightsText
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .map((label) => ({
      label,
      value: label,
      priceMultiplier: getWeightMultiplier(label),
    }));

  if (options.length === 0) return [];

  return [{ name: 'Weight', key: 'weight', options }];
}

export default function OwnerDashboard({ navigation }) {
  const { loading: authLoading, isAuthenticated, isAdmin, signOut } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesError, setMessagesError] = useState('');
  const [showMessages, setShowMessages] = useState(false);
  const [products, setProducts] = useState([]);
  const [productsError, setProductsError] = useState('');
  const [uploadingProductId, setUploadingProductId] = useState(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Dates',
    price: '',
    barcode: '',
    stock: '',
    description: '',
    featured: false,
    hasWeights: true,
    weightsText: '800 g, 1 kg, 2.5 kg, 5 kg, 10 kg',
    imageAsset: null,
  });
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [priceDrafts, setPriceDrafts] = useState({});
  const [barcodeDrafts, setBarcodeDrafts] = useState({});
  const [stockDrafts, setStockDrafts] = useState({});
  const [savingProductId, setSavingProductId] = useState(null);
  const [deletingProductId, setDeletingProductId] = useState(null);
  const [scanningNewProductBarcode, setScanningNewProductBarcode] = useState(false);
  const [promoTitle, setPromoTitle] = useState('Siwa Valley');
  const [promoBody, setPromoBody] = useState('');
  const [sendingPromo, setSendingPromo] = useState(false);

  const stats = useMemo(() => {
    const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const items = orders.reduce((sum, order) => {
      const orderItems = Array.isArray(order.items) ? order.items : [];
      return sum + orderItems.reduce((itemSum, item) => itemSum + Number(item.qty || 0), 0);
    }, 0);

    return {
      count: orders.length,
      revenue,
      items,
    };
  }, [orders]);

  const unreadCount = useMemo(
    () => messages.filter((message) => !message.is_read).length,
    [messages]
  );

  const loadOrders = useCallback(async ({ quiet = false } = {}) => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    if (!quiet) {
      setLoading(true);
    }

    setError('');
    const result = await fetchOrders();

    if (result.error) {
      setError(result.error.message || 'Could not load orders.');
    } else {
      setOrders(result.data);
    }

    setLoading(false);
    setRefreshing(false);
  }, [isAdmin]);

  const loadMessages = useCallback(async () => {
    if (!isAdmin) return;

    setMessagesError('');
    const result = await fetchContactMessages();

    if (result.error) {
      setMessagesError(result.error.message || 'Could not load contact messages.');
    } else {
      setMessages(result.data);
    }
  }, [isAdmin]);

  const loadProducts = useCallback(async () => {
    if (!isAdmin) return;

    setProductsError('');
    const result = await fetchProducts();

    if (result.error) {
      setProductsError(result.error.message || 'Could not load products.');
    } else {
      setProducts(result.data);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading) {
      loadOrders();
      loadMessages();
      loadProducts();
    }
  }, [authLoading, loadMessages, loadOrders, loadProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders({ quiet: true });
    loadMessages();
    loadProducts();
  };

  const formatDate = (value) => {
    if (!value) return 'Just now';

    return new Date(value).toLocaleString();
  };

  const handleStatusUpdate = async (orderId, status) => {
    setUpdatingId(orderId);
    const currentOrder = orders.find((order) => order.id === orderId);

    const result = await updateOrderStatus(orderId, status);

    if (result.error) {
      Alert.alert('Update Error', result.error.message || 'Could not update order status.');
    } else {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: result.data?.status || status } : order
        )
      );

      if (currentOrder?.user_id) {
        const tokensResult = await fetchPushTokens(currentOrder.user_id);

        if (!tokensResult.error && tokensResult.data.length > 0) {
          await sendExpoPushNotification(tokensResult.data, {
            title: 'Order Update',
            body: `Your order is now ${status}.`,
            data: { orderId, status },
          });
        }
      }
    }

    setUpdatingId(null);
  };

  const handleSendPromotion = async () => {
    if (!promoTitle.trim() || !promoBody.trim()) {
      Alert.alert('Promotion Missing', 'Add a title and message before sending.');
      return;
    }

    setSendingPromo(true);
    const tokensResult = await fetchPushTokens();

    if (tokensResult.error) {
      Alert.alert('Push Error', tokensResult.error.message || 'Could not load push tokens.');
      setSendingPromo(false);
      return;
    }

    const result = await sendExpoPushNotification(tokensResult.data, {
      title: promoTitle.trim(),
      body: promoBody.trim(),
      data: { type: 'promotion' },
    });

    if (result.error) {
      Alert.alert('Push Error', result.error.message || 'Could not send promotion.');
    } else {
      setPromoBody('');
      Alert.alert('Promotion Sent', `Sent to ${tokensResult.data.length} registered devices.`);
    }

    setSendingPromo(false);
  };

  const handleReadMessage = async (messageId) => {
    const result = await markContactMessageRead(messageId);

    if (result.error) {
      Alert.alert('Message Error', result.error.message || 'Could not mark message as read.');
      return;
    }

    setMessages((prev) =>
      prev.map((message) =>
        message.id === messageId ? { ...message, is_read: true } : message
      )
    );
  };

  const pickProductImage = async (product, source) => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission Needed', 'Allow photo access to upload product images.');
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.85,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.85,
          });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    setUploadingProductId(product.id);

    const uploadResult = await uploadProductImage({
      uri: asset.uri,
      productId: product.id,
      mimeType: asset.mimeType || 'image/jpeg',
    });

    if (uploadResult.error) {
      Alert.alert('Upload Error', uploadResult.error.message || 'Could not upload image.');
      setUploadingProductId(null);
      return;
    }

    const updateResult = await updateProductImage(product.id, uploadResult.publicUrl);

    if (updateResult.error) {
      Alert.alert('Product Error', updateResult.error.message || 'Could not update product image.');
    } else {
      setProducts((current) =>
        current.map((item) =>
          item.id === product.id ? { ...item, image: uploadResult.publicUrl } : item
        )
      );
      Alert.alert('Image Uploaded', `${product.name} photo was updated.`);
    }

    setUploadingProductId(null);
  };

  const pickNewProductImage = async (source) => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission Needed', 'Allow photo access to upload product images.');
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.85,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.85,
          });

    if (result.canceled || !result.assets?.[0]) return;

    setNewProduct((current) => ({
      ...current,
      imageAsset: result.assets[0],
    }));
  };

  const handleCreateProduct = async () => {
    const price = Number(newProduct.price);
    const stock = Number(newProduct.stock || 0);

    if (!newProduct.name.trim() || !price) {
      Alert.alert('Missing Details', 'Add product name and price.');
      return;
    }

    if (!Number.isFinite(stock) || stock < 0) {
      Alert.alert('Invalid Stock', 'Enter stock quantity as 0 or more.');
      return;
    }

    if (newProduct.hasWeights && getCustomWeightGroups(newProduct.weightsText).length === 0) {
      Alert.alert('Weights Needed', 'Add at least one weight, like 1 kg or 500 g.');
      return;
    }

    if (!newProduct.imageAsset) {
      Alert.alert('Product Photo Required', 'Capture or select a product photo first.');
      return;
    }

    setCreatingProduct(true);

    const uploadResult = await uploadProductImage({
      uri: newProduct.imageAsset.uri,
      productId: newProduct.name.trim().replace(/\s+/g, '-').toLowerCase(),
      mimeType: newProduct.imageAsset.mimeType || 'image/jpeg',
    });

    if (uploadResult.error) {
      Alert.alert('Upload Error', uploadResult.error.message || 'Could not upload image.');
      setCreatingProduct(false);
      return;
    }

    const createResult = await createProduct({
      name: newProduct.name.trim(),
      category: newProduct.category,
      price,
      barcode: newProduct.barcode.trim(),
      stock,
      imageUrl: uploadResult.publicUrl,
      description: '',
      featured: newProduct.featured,
      optionGroups: newProduct.hasWeights ? getCustomWeightGroups(newProduct.weightsText) : [],
    });

    if (createResult.error) {
      Alert.alert('Product Error', createResult.error.message || 'Could not create product.');
    } else {
      setProducts((current) => [createResult.data, ...current]);
      setNewProduct({
        name: '',
        category: 'Dates',
        price: '',
        barcode: '',
        stock: '',
        description: '',
        featured: false,
        hasWeights: true,
        weightsText: '800 g, 1 kg, 2.5 kg, 5 kg, 10 kg',
        imageAsset: null,
      });
      Alert.alert('Product Added', `${createResult.data.name} was added to Supabase.`);
    }

    setCreatingProduct(false);
  };

  const handleSaveProductDetails = async (product) => {
    const price = Number(priceDrafts[product.id] ?? product.price);
    const stock = Number(stockDrafts[product.id] ?? product.stock ?? 0);
    const barcode = barcodeDrafts[product.id] ?? product.barcode ?? '';

    if (!price) {
      Alert.alert('Invalid Price', 'Enter a valid product price.');
      return;
    }

    if (!Number.isFinite(stock) || stock < 0) {
      Alert.alert('Invalid Stock', 'Enter stock quantity as 0 or more.');
      return;
    }

    setSavingProductId(product.id);
    const result = await updateProduct(product.id, {
      price,
      barcode: barcode.trim(),
      stock: Math.floor(stock),
    });

    if (result.error) {
      Alert.alert('Product Error', result.error.message || 'Could not update product.');
    } else {
      setProducts((current) =>
        current.map((item) => (item.id === product.id ? result.data : item))
      );
      setPriceDrafts((current) => ({ ...current, [product.id]: String(result.data.price) }));
      setBarcodeDrafts((current) => ({ ...current, [product.id]: result.data.barcode || '' }));
      setStockDrafts((current) => ({ ...current, [product.id]: String(result.data.stock ?? 0) }));
    }

    setSavingProductId(null);
  };

  const handleDeleteProduct = (product) => {
    Alert.alert(
      'Delete Product',
      `Delete ${product.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeletingProductId(product.id);
            const result = await deleteProduct(product.id);

            if (result.error) {
              Alert.alert('Delete Error', result.error.message || 'Could not delete product.');
            } else {
              setProducts((current) => current.filter((item) => item.id !== product.id));
            }

            setDeletingProductId(null);
          },
        },
      ]
    );
  };

  const handleNewProductBarcodeScanned = (barcode) => {
    setNewProduct((current) => ({ ...current, barcode }));
    setScanningNewProductBarcode(false);
  };

  const renderOrder = ({ item }) => {
    const orderItems = Array.isArray(item.items) ? item.items : [];

    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderId}>Order #{String(item.id).slice(0, 8)}</Text>
            <Text style={styles.orderDate}>{formatDate(item.created_at)}</Text>
          </View>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{item.status || 'pending'}</Text>
          </View>
        </View>

        <View style={styles.customerBox}>
          <Text style={styles.customerName}>{item.customer_name}</Text>
          <Text style={styles.customerLine}>{item.phone}</Text>
          <Text style={styles.customerLine}>{item.email}</Text>
          <Text style={styles.customerLine}>
            {item.address}, {item.city}
          </Text>
        </View>

        <View style={styles.itemsBox}>
          {orderItems.map((product) => (
            <View key={`${item.id}-${product.id}`} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {product.qty} x {product.name}
                </Text>
                {product.optionSummary ? (
                  <Text style={styles.itemOptions}>{product.optionSummary}</Text>
                ) : null}
              </View>
              <Text style={styles.itemPrice}>{product.price * product.qty} EGP</Text>
            </View>
          ))}
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.paymentText}>{item.payment_method}</Text>
          <Text style={styles.totalText}>{item.total} EGP</Text>
        </View>

        <View style={styles.actionsRow}>
          {statusActions.map((action) => {
            const active = item.status === action.value;
            const disabled = updatingId === item.id || active;

            return (
              <TouchableOpacity
                key={action.value}
                style={[
                  styles.statusAction,
                  active && styles.activeStatusAction,
                  disabled && styles.disabledStatusAction,
                ]}
                onPress={() => handleStatusUpdate(item.id, action.value)}
                disabled={disabled}
              >
                <Ionicons name={action.icon} size={16} color="#000" />
                <Text style={styles.statusActionText}>{action.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  if (authLoading || loading && isAdmin) {
    return (
      <ScreenWrapper navigation={navigation} title="Admin Dashboard">
        <View style={styles.loadingBox}>
          <ActivityIndicator color="#000" />
        </View>
      </ScreenWrapper>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <ScreenWrapper navigation={navigation} title="Admin Dashboard">
        <View style={styles.lockedBox}>
          <Ionicons name="lock-closed-outline" size={42} color="#000" />
          <Text style={styles.lockedTitle}>Admin access only</Text>
          <Text style={styles.lockedText}>
            Login with an admin account to view and manage customer orders.
          </Text>
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={() => navigation.navigate('Tabs', { screen: 'Account' })}
          >
            <Text style={styles.loginBtnText}>Go to Login</Text>
          </TouchableOpacity>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper navigation={navigation} title="Admin Dashboard" hideNavigation>
      <View style={styles.container}>
        {!isSupabaseConfigured && (
          <View style={styles.notice}>
            <Ionicons name="cloud-offline-outline" size={20} color="#000" />
            <Text style={styles.noticeText}>
              Add Supabase keys in .env to receive live customer orders.
            </Text>
          </View>
        )}

        <View style={styles.adminTopActions}>
          <TouchableOpacity style={styles.accountBtn} onPress={() => navigation.navigate('Account')}>
            <Ionicons name="person-outline" size={18} color="#000" />
            <Text style={styles.refreshText}>Account</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
            <Ionicons name="log-out-outline" size={18} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.adminTabs}>
          {adminViews.map((view) => {
            const active = activeView === view.id;

            return (
              <TouchableOpacity
                key={view.id}
                style={[styles.adminTab, active && styles.activeAdminTab]}
                onPress={() => setActiveView(view.id)}
              >
                <Ionicons name={view.icon} size={17} color={active ? '#fff' : '#000'} />
                <Text style={[styles.adminTabText, active && styles.activeAdminTabText]}>
                  {view.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {activeView === 'dashboard' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.dashboardScroll}>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats.count}</Text>
                <Text style={styles.statLabel}>Orders</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats.items}</Text>
                <Text style={styles.statLabel}>Items</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats.revenue}</Text>
                <Text style={styles.statLabel}>EGP</Text>
              </View>
            </View>

            <View style={styles.dashboardGrid}>
              <View style={styles.dashboardCard}>
                <Ionicons name="cube-outline" size={22} color="#000" />
                <Text style={styles.dashboardValue}>{products.length}</Text>
                <Text style={styles.dashboardLabel}>Products</Text>
              </View>
              <View style={styles.dashboardCard}>
                <Ionicons name="mail-unread-outline" size={22} color="#000" />
                <Text style={styles.dashboardValue}>{unreadCount}</Text>
                <Text style={styles.dashboardLabel}>Unread Messages</Text>
              </View>
            </View>

            <View style={styles.dashboardActions}>
              <TouchableOpacity style={styles.dashboardAction} onPress={() => setActiveView('orders')}>
                <Ionicons name="receipt-outline" size={20} color="#000" />
                <Text style={styles.dashboardActionText}>Manage Orders</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dashboardAction} onPress={() => setActiveView('products')}>
                <Ionicons name="add-circle-outline" size={20} color="#000" />
                <Text style={styles.dashboardActionText}>Manage Products</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dashboardAction} onPress={() => setActiveView('promotions')}>
                <Ionicons name="megaphone-outline" size={20} color="#000" />
                <Text style={styles.dashboardActionText}>Promotions</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {activeView === 'orders' && (
          <>
            <View style={styles.toolbar}>
              <Text style={styles.sectionTitle}>Orders</Text>
              <View style={styles.toolbarActions}>
                <TouchableOpacity
                  style={styles.notificationBtn}
                  onPress={() => setShowMessages((current) => !current)}
                >
                  <Ionicons name="notifications-outline" size={18} color="#000" />
                  {unreadCount > 0 && (
                    <View style={styles.notificationBadge}>
                      <Text style={styles.notificationBadgeText}>{unreadCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.refreshBtn} onPress={() => loadOrders()}>
                  <Ionicons name="refresh" size={18} color="#000" />
                  <Text style={styles.refreshText}>Refresh</Text>
                </TouchableOpacity>
              </View>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {showMessages && (
              <View style={styles.messagesPanel}>
                <View style={styles.messagesHeader}>
                  <Text style={styles.messagesTitle}>Contact Messages</Text>
                  <Text style={styles.messagesCount}>{unreadCount} unread</Text>
                </View>

                {messagesError ? <Text style={styles.errorText}>{messagesError}</Text> : null}

                {messages.length === 0 ? (
                  <View style={styles.emptyMessages}>
                    <Ionicons name="mail-open-outline" size={30} color="#000" />
                    <Text style={styles.emptyText}>No contact messages yet.</Text>
                  </View>
                ) : (
                  messages.map((message) => (
                    <View key={message.id} style={styles.messageCard}>
                      <View style={styles.messageTop}>
                        <View>
                          <Text style={styles.messageName}>{message.customer_name}</Text>
                          <Text style={styles.messageMeta}>{formatDate(message.created_at)}</Text>
                        </View>
                        {!message.is_read && <View style={styles.unreadDot} />}
                      </View>
                      <Text style={styles.messageLine}>Phone: {message.phone}</Text>
                      {message.email ? <Text style={styles.messageLine}>Email: {message.email}</Text> : null}
                      <Text style={styles.messageText}>{message.message}</Text>
                      {!message.is_read && (
                        <TouchableOpacity
                          style={styles.markReadBtn}
                          onPress={() => handleReadMessage(message.id)}
                        >
                          <Text style={styles.markReadText}>Mark as read</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  ))
                )}
              </View>
            )}

            <FlatList
              data={orders}
              keyExtractor={(item) => item.id}
              renderItem={renderOrder}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.list}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
              ListEmptyComponent={
                <View style={styles.emptyBox}>
                  <Ionicons name="receipt-outline" size={38} color="#000" />
                  <Text style={styles.emptyTitle}>No orders yet</Text>
                  <Text style={styles.emptyText}>
                    New checkout orders will appear here after customers place them.
                  </Text>
                </View>
              }
            />
          </>
        )}

        {activeView === 'products' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.productsScroll}>
            <BarcodeScannerModal
              visible={scanningNewProductBarcode}
              title="Scan Product Barcode"
              onClose={() => setScanningNewProductBarcode(false)}
              onScanned={handleNewProductBarcodeScanned}
            />
            <View style={styles.productsPanel}>
              <View style={styles.productsHeader}>
                <View>
                  <Text style={styles.sectionTitle}>Manage Products</Text>
                </View>
                <TouchableOpacity style={styles.refreshBtn} onPress={loadProducts}>
                  <Ionicons name="refresh" size={18} color="#000" />
                  <Text style={styles.refreshText}>Products</Text>
                </TouchableOpacity>
              </View>

              {productsError ? <Text style={styles.errorText}>{productsError}</Text> : null}

              <View style={styles.createProductBox}>
                <Text style={styles.createProductTitle}>Add Product</Text>
                <View style={styles.categoryChips}>
                  {productCategories.map((category) => {
                    const active = newProduct.category === category;

                    return (
                      <TouchableOpacity
                        key={category}
                        style={[styles.categoryChip, active && styles.activeCategoryChip]}
                        onPress={() => setNewProduct((current) => ({ ...current, category }))}
                      >
                        <Text style={[styles.categoryChipText, active && styles.activeCategoryChipText]}>
                          {category}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <View style={styles.formRow}>
                  <TextInput
                    style={[styles.productInput, styles.productInputGrow]}
                    value={newProduct.name}
                    onChangeText={(name) => setNewProduct((current) => ({ ...current, name }))}
                    placeholder="Product name"
                    placeholderTextColor="#777"
                  />
                  <TextInput
                    style={styles.priceInput}
                    value={newProduct.price}
                    onChangeText={(price) => setNewProduct((current) => ({ ...current, price }))}
                    placeholder="Price"
                    placeholderTextColor="#777"
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={styles.stockInput}
                    value={newProduct.stock}
                    onChangeText={(stock) => setNewProduct((current) => ({ ...current, stock }))}
                    placeholder="Stock"
                    placeholderTextColor="#777"
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.formRow}>
                  <TextInput
                    style={[styles.productInput, styles.productInputGrow]}
                    value={newProduct.barcode}
                    onChangeText={(barcode) => setNewProduct((current) => ({ ...current, barcode }))}
                    placeholder="Barcode"
                    placeholderTextColor="#777"
                  />
                  <TouchableOpacity
                    style={styles.scanBarcodeBtn}
                    onPress={() => setScanningNewProductBarcode(true)}
                  >
                    <Ionicons name="barcode-outline" size={18} color="#000" />
                    <Text style={styles.scanBarcodeText}>Scan</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={[styles.weightToggle, newProduct.hasWeights && styles.activeFeaturedToggle]}
                  onPress={() =>
                    setNewProduct((current) => ({ ...current, hasWeights: !current.hasWeights }))
                  }
                >
                  <Ionicons
                    name={newProduct.hasWeights ? 'scale-outline' : 'remove-circle-outline'}
                    size={17}
                    color="#000"
                  />
                  <Text style={styles.featuredText}>
                    {newProduct.hasWeights ? 'Has weights' : 'No weights'}
                  </Text>
                </TouchableOpacity>
                {newProduct.hasWeights ? (
                  <TextInput
                    style={[styles.productInput, styles.weightsInput]}
                    value={newProduct.weightsText}
                    onChangeText={(weightsText) =>
                      setNewProduct((current) => ({ ...current, weightsText }))
                    }
                    placeholder="Weights: 500 g, 1 kg, 2.5 kg"
                    placeholderTextColor="#777"
                  />
                ) : null}
                <View style={styles.newPhotoRow}>
                  {newProduct.imageAsset ? (
                    <Image source={{ uri: newProduct.imageAsset.uri }} style={styles.newProductThumb} />
                  ) : (
                    <View style={styles.newProductPlaceholder}>
                      <Ionicons name="image-outline" size={24} color="#000" />
                    </View>
                  )}
                  <View style={styles.newPhotoActions}>
                    <TouchableOpacity style={styles.photoBtn} onPress={() => pickNewProductImage('camera')}>
                      <Ionicons name="camera-outline" size={17} color="#000" />
                      <Text style={styles.photoBtnText}>Camera</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.photoBtn} onPress={() => pickNewProductImage('library')}>
                      <Ionicons name="images-outline" size={17} color="#000" />
                      <Text style={styles.photoBtnText}>Gallery</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.createActions}>
                  <TouchableOpacity
                    style={[styles.featuredToggle, newProduct.featured && styles.activeFeaturedToggle]}
                    onPress={() =>
                      setNewProduct((current) => ({ ...current, featured: !current.featured }))
                    }
                  >
                    <Ionicons name={newProduct.featured ? 'star' : 'star-outline'} size={17} color="#000" />
                    <Text style={styles.featuredText}>Featured</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.createProductBtn, creatingProduct && styles.disabledStatusAction]}
                    onPress={handleCreateProduct}
                    disabled={creatingProduct}
                  >
                    {creatingProduct ? (
                      <ActivityIndicator color="#000" />
                    ) : (
                      <>
                        <Ionicons name="add-circle-outline" size={18} color="#000" />
                        <Text style={styles.createProductText}>Add Product</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {products.length === 0 ? (
                <View style={styles.emptyMessages}>
                  <Ionicons name="image-outline" size={30} color="#000" />
                  <Text style={styles.emptyText}>No products found in Supabase.</Text>
                </View>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {products.map((product) => {
                    const uploading = uploadingProductId === product.id;

                    return (
                      <View key={product.id} style={styles.productPhotoCard}>
                        <Image
                          source={{ uri: product.image || 'https://via.placeholder.com/320x240?text=Product' }}
                          style={styles.productThumb}
                        />
                        <View style={styles.productPhotoInfo}>
                          <Text style={styles.productPhotoName} numberOfLines={1}>
                            {product.name}
                          </Text>
                          <Text style={styles.productPhotoCategory}>{product.category}</Text>
                          <Text style={styles.productBarcode}>
                            Stock: {Number(product.stock || 0)} | Barcode: {product.barcode || 'None'}
                          </Text>
                          <View style={styles.editPriceRow}>
                            <TextInput
                              style={styles.editPriceInput}
                              value={priceDrafts[product.id] ?? String(product.price)}
                              onChangeText={(value) =>
                                setPriceDrafts((current) => ({ ...current, [product.id]: value }))
                              }
                              keyboardType="numeric"
                              placeholder="Price"
                              placeholderTextColor="#777"
                            />
                            <TextInput
                              style={styles.editPriceInput}
                              value={stockDrafts[product.id] ?? String(product.stock ?? 0)}
                              onChangeText={(value) =>
                                setStockDrafts((current) => ({ ...current, [product.id]: value }))
                              }
                              keyboardType="number-pad"
                              placeholder="Stock"
                              placeholderTextColor="#777"
                            />
                          </View>
                          <View style={styles.editPriceRow}>
                            <TextInput
                              style={styles.editPriceInput}
                              value={barcodeDrafts[product.id] ?? product.barcode ?? ''}
                              onChangeText={(value) =>
                                setBarcodeDrafts((current) => ({ ...current, [product.id]: value }))
                              }
                              placeholder="Barcode"
                              placeholderTextColor="#777"
                            />
                            <TouchableOpacity
                              style={styles.savePriceBtn}
                              onPress={() => handleSaveProductDetails(product)}
                              disabled={savingProductId === product.id}
                            >
                              {savingProductId === product.id ? (
                                <ActivityIndicator color="#000" size="small" />
                              ) : (
                                <Ionicons name="save-outline" size={17} color="#000" />
                              )}
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.deleteProductBtn}
                              onPress={() => handleDeleteProduct(product)}
                              disabled={deletingProductId === product.id}
                            >
                              {deletingProductId === product.id ? (
                                <ActivityIndicator color="#fff" size="small" />
                              ) : (
                                <Ionicons name="trash-outline" size={17} color="#fff" />
                              )}
                            </TouchableOpacity>
                          </View>
                          <View style={styles.photoActions}>
                            <TouchableOpacity
                              style={styles.photoBtn}
                              onPress={() => pickProductImage(product, 'camera')}
                              disabled={uploading}
                            >
                              <Ionicons name="camera-outline" size={17} color="#000" />
                              <Text style={styles.photoBtnText}>Camera</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.photoBtn}
                              onPress={() => pickProductImage(product, 'library')}
                              disabled={uploading}
                            >
                              <Ionicons name="images-outline" size={17} color="#000" />
                              <Text style={styles.photoBtnText}>Gallery</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                        {uploading ? (
                          <View style={styles.productUploadOverlay}>
                            <ActivityIndicator color="#000" />
                          </View>
                        ) : null}
                      </View>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          </ScrollView>
        )}

        {activeView === 'promotions' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.dashboardScroll}>
            <View style={styles.promoPanel}>
              <View style={styles.promoHeader}>
                <Ionicons name="megaphone-outline" size={22} color="#000" />
                <View>
                  <Text style={styles.sectionTitle}>Promotional Alerts</Text>
                  <Text style={styles.productsSubtitle}>Send offers to customers with saved Expo push tokens.</Text>
                </View>
              </View>
              <TextInput
                style={styles.productInput}
                value={promoTitle}
                onChangeText={setPromoTitle}
                placeholder="Notification title"
                placeholderTextColor="#777"
              />
              <TextInput
                style={[styles.productInput, styles.promoBodyInput]}
                value={promoBody}
                onChangeText={setPromoBody}
                placeholder="Promotion message"
                placeholderTextColor="#777"
                multiline
              />
              <TouchableOpacity
                style={[styles.sendPromoBtn, sendingPromo && styles.disabledStatusAction]}
                onPress={handleSendPromotion}
                disabled={sendingPromo}
              >
                {sendingPromo ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <>
                    <Ionicons name="send-outline" size={18} color="#000" />
                    <Text style={styles.sendPromoText}>Send Promotion</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    padding: 15,
  },

  notice: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },

  noticeText: {
    flex: 1,
    color: '#333',
  },

  adminTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },

  adminTab: {
    flexGrow: 1,
    flexBasis: '47%',
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  activeAdminTab: {
    backgroundColor: '#000',
    borderColor: '#000',
  },

  adminTabText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },

  activeAdminTabText: {
    color: '#fff',
  },

  dashboardScroll: {
    paddingBottom: 20,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },

  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },

  statLabel: {
    color: '#666',
    marginTop: 4,
    fontSize: 12,
  },

  dashboardGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  dashboardCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
  },

  dashboardValue: {
    color: '#000',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 10,
  },

  dashboardLabel: {
    color: '#666',
    marginTop: 4,
  },

  dashboardActions: {
    gap: 10,
  },

  adminTopActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 12,
  },

  dashboardAction: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FCD34D',
    borderRadius: 14,
    paddingHorizontal: 14,
  },

  dashboardActionText: {
    color: '#000',
    fontWeight: 'bold',
  },

  promoPanel: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
    gap: 10,
  },

  promoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  promoBodyInput: {
    minHeight: 78,
    textAlignVertical: 'top',
  },

  sendPromoBtn: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCD34D',
    borderRadius: 12,
  },

  sendPromoText: {
    color: '#000',
    fontWeight: 'bold',
  },

  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },

  toolbarActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    flex: 1,
  },

  notificationBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  notificationBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },

  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FCD34D',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
  },

  accountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    minHeight: 38,
  },

  refreshText: {
    color: '#000',
    fontWeight: 'bold',
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#000',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    minHeight: 38,
  },

  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  errorBox: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  errorText: {
    color: '#991B1B',
    fontWeight: '600',
  },

  messagesPanel: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },

  productsPanel: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },

  productsScroll: {
    paddingBottom: 20,
  },

  productsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  productsSubtitle: {
    color: '#666',
    fontSize: 12,
    marginTop: 3,
  },

  createProductBox: {
    backgroundColor: '#F8F8F8',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },

  createProductTitle: {
    color: '#000',
    fontWeight: 'bold',
    marginBottom: 10,
  },

  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },

  categoryChip: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  activeCategoryChip: {
    backgroundColor: '#000',
    borderColor: '#000',
  },

  categoryChipText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },

  activeCategoryChipText: {
    color: '#fff',
  },

  formRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },

  productInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    color: '#000',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },

  productInputGrow: {
    flex: 1,
  },

  priceInput: {
    width: 96,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    color: '#000',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },

  stockInput: {
    width: 86,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    color: '#000',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },

  scanBarcodeBtn: {
    minWidth: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FCD34D',
    borderRadius: 12,
    paddingHorizontal: 12,
  },

  scanBarcodeText: {
    color: '#000',
    fontWeight: 'bold',
  },

  weightToggle: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },

  weightsInput: {
    marginBottom: 10,
  },

  newPhotoRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'stretch',
  },

  newProductThumb: {
    width: 88,
    height: 74,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },

  newProductPlaceholder: {
    width: 88,
    height: 74,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  newPhotoActions: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },

  createActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },

  featuredToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  activeFeaturedToggle: {
    backgroundColor: '#FCD34D',
    borderColor: '#FCD34D',
  },

  featuredText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },

  createProductBtn: {
    minWidth: 138,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FCD34D',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },

  createProductText: {
    color: '#000',
    fontWeight: 'bold',
  },

  productPhotoCard: {
    width: 230,
    backgroundColor: '#F8F8F8',
    borderRadius: 14,
    padding: 10,
    marginRight: 10,
    position: 'relative',
  },

  productThumb: {
    width: '100%',
    height: 118,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    marginBottom: 9,
  },

  productPhotoInfo: {
    gap: 3,
  },

  productPhotoName: {
    color: '#000',
    fontWeight: 'bold',
  },

  productPhotoCategory: {
    color: '#666',
    fontSize: 12,
  },

  productBarcode: {
    color: '#777',
    fontSize: 12,
    marginTop: 3,
  },

  editPriceRow: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 8,
  },

  editPriceInput: {
    flex: 1,
    minHeight: 38,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    color: '#000',
    paddingHorizontal: 10,
  },

  savePriceBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FCD34D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  deleteProductBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },

  photoActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },

  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FCD34D',
    borderRadius: 10,
    paddingVertical: 9,
  },

  photoBtnText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },

  productUploadOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  messagesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  messagesTitle: {
    color: '#000',
    fontSize: 17,
    fontWeight: 'bold',
  },

  messagesCount: {
    color: '#666',
    fontSize: 12,
    fontWeight: '700',
  },

  emptyMessages: {
    alignItems: 'center',
    padding: 18,
  },

  messageCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },

  messageTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
  },

  messageName: {
    color: '#000',
    fontWeight: 'bold',
  },

  messageMeta: {
    color: '#777',
    fontSize: 12,
    marginTop: 2,
  },

  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    marginTop: 4,
  },

  messageLine: {
    color: '#555',
    marginTop: 2,
  },

  messageText: {
    color: '#222',
    lineHeight: 19,
    marginTop: 8,
  },

  markReadBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#FCD34D',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 10,
  },

  markReadText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },

  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  lockedBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8F8F8',
  },

  lockedTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 12,
  },

  lockedText: {
    color: '#555',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  loginBtn: {
    backgroundColor: '#FCD34D',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 18,
  },

  loginBtnText: {
    color: '#000',
    fontWeight: 'bold',
  },

  list: {
    paddingBottom: 20,
  },

  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },

  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },

  orderId: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },

  orderDate: {
    color: '#666',
    marginTop: 3,
    fontSize: 12,
  },

  statusBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },

  statusText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'capitalize',
  },

  customerBox: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  customerName: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },

  customerLine: {
    color: '#555',
    marginTop: 2,
  },

  itemsBox: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },

  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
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

  itemPrice: {
    color: '#000',
    fontWeight: '600',
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    marginTop: 4,
  },

  paymentText: {
    color: '#555',
    textTransform: 'capitalize',
  },

  totalText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 18,
  },

  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },

  statusAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 8,
  },

  activeStatusAction: {
    backgroundColor: '#FCD34D',
    borderColor: '#FCD34D',
  },

  disabledStatusAction: {
    opacity: 0.65,
  },

  statusActionText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },

  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 10,
  },

  emptyText: {
    color: '#555',
    textAlign: 'center',
    marginTop: 6,
  },
});
