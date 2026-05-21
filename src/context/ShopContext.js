import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { saveOrder } from '../services/orders';
import { subscribeToProductStock } from '../services/products';
import { deleteWishlistItem, fetchWishlist, saveWishlistItem } from '../services/wishlist';
import { lightTap, successTap, warningTap } from '../services/haptics';

const ShopContext = createContext();
const CART_STORAGE_KEY = 'siwa_cart_items';

function getStockKey(item) {
  return item.baseProductId || item.productId || item.id;
}

function getStockCapacity(item) {
  const stock = Number(item.stock);
  return Number.isFinite(stock) && stock > 0 ? stock : 0;
}

export const ShopProvider = ({ children, user, isAuthenticated }) => {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const cartLoaded = useRef(false);

  useEffect(() => {
    async function loadSavedCart() {
      try {
        const savedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);

        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);

          if (Array.isArray(parsedCart)) {
            setCart(parsedCart);
          }
        }
      } catch {
        await AsyncStorage.removeItem(CART_STORAGE_KEY);
      } finally {
        cartLoaded.current = true;
      }
    }

    loadSavedCart();
  }, []);

  useEffect(() => {
    const subscription = subscribeToProductStock((updatedProduct) => {
      setCart((current) =>
        current.map((item) =>
          getStockKey(item) === updatedProduct.id
            ? {
                ...item,
                stock: updatedProduct.stock,
                barcode: updatedProduct.barcode,
              }
            : item
        )
      );
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!cartLoaded.current) return;

    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)).catch(() => {});
  }, [cart]);

  useEffect(() => {
    async function loadWishlist() {
      if (!isAuthenticated) {
        setWishlist([]);
        return;
      }

      const result = await fetchWishlist();

      if (!result.error) {
        setWishlist(result.data);
      }
    }

    loadWishlist();
  }, [isAuthenticated, user?.id]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const deliveryFee = cart.length > 0 ? 35 : 0;
  const total = subtotal + deliveryFee;

  const addToCart = (product) => {
    lightTap();
    setCart((prev) => {
      const stock = getStockCapacity(product);
      const stockKey = getStockKey(product);
      const currentQtyForProduct = prev
        .filter((item) => getStockKey(item) === stockKey)
        .reduce((sum, item) => sum + item.qty, 0);

      if (stock <= 0) {
        warningTap();
        Alert.alert('Out of Stock', `${product.name} is not available right now.`);
        return prev;
      }

      if (currentQtyForProduct + 1 > stock) {
        warningTap();
        Alert.alert('Stock Limit', `Only ${stock} item${stock === 1 ? '' : 's'} available.`);
        return prev;
      }

      const exist = prev.find((i) => i.id === product.id);

      if (exist) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }

      Alert.alert('Added to Cart', product.name);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    warningTap();
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const increaseQty = (id) => {
    lightTap();
    setCart((prev) => {
      const target = prev.find((item) => item.id === id);

      if (!target) return prev;

      const stock = getStockCapacity(target);
      const stockKey = getStockKey(target);
      const currentQtyForProduct = prev
        .filter((item) => getStockKey(item) === stockKey)
        .reduce((sum, item) => sum + item.qty, 0);

      if (stock <= 0 || currentQtyForProduct + 1 > stock) {
        warningTap();
        Alert.alert('Stock Limit', `Only ${stock} item${stock === 1 ? '' : 's'} available.`);
        return prev;
      }

      return prev.map((i) =>
        i.id === id ? { ...i, qty: i.qty + 1 } : i
      );
    });
  };

  const decreaseQty = (id) => {
    lightTap();
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id ? { ...i, qty: i.qty - 1 } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const addToWishlist = async (product) => {
    if (!isAuthenticated || !user?.id) {
      Alert.alert('Login Required', 'Please login before saving wishlist items.');
      warningTap();
      return;
    }

    lightTap();
    setWishlist((prev) => {
      if (prev.find((i) => i.id === product.id)) {
        Alert.alert('Already in Wishlist');
        return prev;
      }

      Alert.alert('Added to Wishlist', product.name);
      return [...prev, product];
    });

    const result = await saveWishlistItem(product, user.id);

    if (result.error) {
      Alert.alert('Wishlist Error', result.error.message || 'Could not save wishlist item.');
    }
  };

  const removeFromWishlist = async (id) => {
    warningTap();
    if (!isAuthenticated || !user?.id) {
      setWishlist((prev) => prev.filter((i) => i.id !== id));
      return;
    }

    setWishlist((prev) => prev.filter((i) => i.id !== id));
    const result = await deleteWishlistItem(id);

    if (result.error) {
      Alert.alert('Wishlist Error', result.error.message || 'Could not remove wishlist item.');
    }
  };

  const moveToWishlist = (product) => {
    removeFromCart(product.id);
    addToWishlist(product);
  };

  const moveToCart = (product) => {
    addToCart(product);
    removeFromWishlist(product.id);
  };

  const submitOrder = async (customer) => {
    const overStockItem = cart.find((item) => {
      const stock = getStockCapacity(item);
      const stockKey = getStockKey(item);
      const qtyForProduct = cart
        .filter((cartItem) => getStockKey(cartItem) === stockKey)
        .reduce((sum, cartItem) => sum + cartItem.qty, 0);

      return stock <= 0 || qtyForProduct > stock;
    });

    if (overStockItem) {
      return {
        ok: false,
        error: {
          message: `${overStockItem.name} has only ${getStockCapacity(overStockItem)} available in stock.`,
        },
      };
    }

    const orderPayload = {
      customer_name: customer.name,
      user_id: customer.userId,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      payment_method: customer.paymentMethod,
      payment_details: customer.paymentDetails || {},
      total,
      items: cart.map((item) => ({
        id: item.id,
        product_id: getStockKey(item),
        name: item.name,
        price: item.price,
        qty: item.qty,
        stock: item.stock,
        options: item.selectedOptions || [],
        optionSummary: item.optionSummary || '',
      })),
      status: 'pending',
    };

    const result = await saveOrder(orderPayload);

    if (result.error) {
      return { ok: false, error: result.error };
    }

    setOrders((prev) => [result.data, ...prev]);
    successTap();
    clearCart();

    return { ok: true, order: result.data, offline: result.offline };
  };

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        orders,
        cartCount,
        subtotal,
        deliveryFee,
        total,
        addToCart,
        removeFromCart,
        addToWishlist,
        removeFromWishlist,
        increaseQty,
        decreaseQty,
        clearCart,
        moveToWishlist,
        moveToCart,
        submitOrder,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);
