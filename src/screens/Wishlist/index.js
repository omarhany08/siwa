import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenWrapper from '../../components/ScreenWrapper';
import { useShop } from '../../context/ShopContext';

export default function Wishlist({ navigation }) {
  const { wishlist, moveToCart, removeFromWishlist } = useShop();

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ProductDetails', { product: item })}
    >
      <Image source={{ uri: item.image }} style={styles.image} />

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
        <Text style={styles.price}>{item.price} EGP</Text>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.cartBtn} onPress={() => moveToCart(item)}>
            <Text style={styles.cartText}>Add to Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => removeFromWishlist(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper navigation={navigation} title="Wishlist">
      <View style={styles.container}>
        {wishlist.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="heart-outline" size={42} color="#000" />
            <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
            <Text style={styles.emptyText}>Save products you like and move them to cart later.</Text>
            <TouchableOpacity
              style={styles.shopBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.shopText}>Browse Products</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={wishlist}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          />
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

  list: {
    padding: 15,
  },

  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 12,
    borderRadius: 14,
  },

  image: {
    width: 96,
    height: 106,
    borderRadius: 12,
    marginRight: 12,
  },

  details: {
    flex: 1,
  },

  name: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#000',
  },

  desc: {
    color: '#666',
    marginTop: 4,
    lineHeight: 18,
  },

  price: {
    color: '#000',
    fontWeight: 'bold',
    marginTop: 6,
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },

  cartBtn: {
    flex: 1,
    backgroundColor: '#FCD34D',
    padding: 11,
    borderRadius: 12,
    alignItems: 'center',
  },

  cartText: {
    color: '#000',
    fontWeight: 'bold',
  },

  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFF1F2',
    alignItems: 'center',
    justifyContent: 'center',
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
