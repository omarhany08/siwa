import { isSupabaseConfigured, supabase } from '../lib/supabase';

export async function fetchWishlist() {
  if (!isSupabaseConfigured) {
    return { data: [], error: null, offline: true };
  }

  const { data, error } = await supabase
    .from('wishlist_items')
    .select('product_snapshot')
    .order('created_at', { ascending: false });

  return {
    data: error ? [] : (data || []).map((item) => item.product_snapshot).filter(Boolean),
    error,
    offline: false,
  };
}

export async function saveWishlistItem(product, userId) {
  if (!isSupabaseConfigured) {
    return { error: null, offline: true };
  }

  if (!userId) {
    return { error: { message: 'Login before saving wishlist items.' } };
  }

  const { error } = await supabase
    .from('wishlist_items')
    .upsert(
      {
        user_id: userId,
        product_id: product.baseProductId || product.id,
        product_snapshot: product,
      },
      { onConflict: 'user_id,product_id' }
    );

  return { error, offline: false };
}

export async function deleteWishlistItem(productId) {
  if (!isSupabaseConfigured) {
    return { error: null, offline: true };
  }

  const { error } = await supabase
    .from('wishlist_items')
    .delete()
    .eq('product_id', productId);

  return { error, offline: false };
}
