import * as FileSystem from 'expo-file-system';

import { isSupabaseConfigured, supabase } from '../lib/supabase';

const PRODUCT_IMAGES_BUCKET = 'product-images';
const PRODUCT_CACHE_FILE = `${FileSystem.documentDirectory || ''}siwa-product-cache.json`;

function normalizeProduct(row) {
  return {
    id: String(row.id),
    name: row.name,
    category: row.category,
    price: Number(row.price || 0),
    image: row.image_url || row.image || '',
    description: row.description || '',
    featured: Boolean(row.featured),
    barcode: row.barcode || '',
    stock: Number(row.stock ?? 0),
    optionGroups: row.option_groups || row.optionGroups || [],
  };
}

async function runProductsQuery(tableName, category) {
  let query = supabase
    .from(tableName)
    .select('id, name, category, price, image_url, description, featured, barcode, stock, option_groups')
    .eq('is_active', true)
    .order('category', { ascending: true })
    .order('name', { ascending: true });

  if (category) {
    query = query.eq('category', category);
  }

  return query;
}

function filterByCategory(products, category) {
  return category ? products.filter((item) => item.category === category) : products;
}

async function readCachedProducts(category) {
  if (!FileSystem.documentDirectory) {
    return [];
  }

  try {
    const fileInfo = await FileSystem.getInfoAsync(PRODUCT_CACHE_FILE);

    if (!fileInfo.exists) {
      return [];
    }

    const cached = await FileSystem.readAsStringAsync(PRODUCT_CACHE_FILE);
    const parsed = JSON.parse(cached);
    const products = Array.isArray(parsed.products) ? parsed.products : [];

    return filterByCategory(products, category);
  } catch {
    return [];
  }
}

async function writeCachedProducts(products) {
  if (!FileSystem.documentDirectory) {
    return;
  }

  try {
    await FileSystem.writeAsStringAsync(
      PRODUCT_CACHE_FILE,
      JSON.stringify({
        cachedAt: new Date().toISOString(),
        products,
      })
    );
  } catch {
    // Cache writes are best-effort so the catalog keeps working online.
  }
}

export async function cacheViewedProduct(product) {
  if (!product?.id) return;

  const cachedProducts = await readCachedProducts();
  const nextProducts = [
    product,
    ...cachedProducts.filter((item) => item.id !== product.id),
  ].slice(0, 60);

  await writeCachedProducts(nextProducts);
}

export async function fetchProducts(category) {
  if (!isSupabaseConfigured) {
    const cachedProducts = await readCachedProducts(category);
    return { data: cachedProducts, error: null, offline: true };
  }

  const { data, error } = await runProductsQuery('products', category);
  const products = error ? [] : (data || []).map(normalizeProduct);

  if (!error) {
    const allResult = category ? await runProductsQuery('products') : { data, error };
    const allProducts = allResult.error
      ? products
      : (allResult.data || []).map(normalizeProduct);

    await writeCachedProducts(allProducts);
  }

  if (error) {
    const cachedProducts = await readCachedProducts(category);

    if (cachedProducts.length > 0) {
      return {
        data: cachedProducts,
        error: null,
        offline: true,
      };
    }
  }

  return {
    data: products,
    error,
    offline: false,
  };
}

export async function uploadProductImage({ uri, productId, mimeType = 'image/jpeg' }) {
  if (!isSupabaseConfigured) {
    return {
      publicUrl: '',
      error: { message: 'Supabase is not configured.' },
    };
  }

  const extension = mimeType.split('/')[1] || 'jpg';
  const fileName = `${productId || 'new'}-${Date.now()}.${extension}`;
  const filePath = `products/${fileName}`;
  const response = await fetch(uri);
  const fileData = await response.arrayBuffer();

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(filePath, fileData, {
      contentType: mimeType,
      upsert: true,
    });

  if (error) {
    return { publicUrl: '', error };
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(filePath);

  return { publicUrl: data.publicUrl, error: null };
}

export async function updateProductImage(productId, imageUrl) {
  if (!isSupabaseConfigured) {
    return {
      data: null,
      error: { message: 'Supabase is not configured.' },
    };
  }

  const { data, error } = await supabase
    .from('products')
    .update({ image_url: imageUrl })
    .eq('id', productId)
    .select('id, name, category, price, image_url, description, featured, barcode, stock, option_groups')
    .maybeSingle();

  return {
    data: data ? normalizeProduct(data) : null,
    error:
      error ||
      (!data
        ? { message: 'Product image uploaded, but product row was not updated. Check product update RLS policies.' }
        : null),
  };
}

export async function createProduct(product) {
  if (!isSupabaseConfigured) {
    return {
      data: null,
      error: { message: 'Supabase is not configured.' },
    };
  }

  const { data, error } = await supabase
    .from('products')
    .insert({
      name: product.name,
      category: product.category,
      price: product.price,
      image_url: product.imageUrl,
      description: product.description,
      featured: Boolean(product.featured),
      barcode: product.barcode || null,
      stock: product.stock ?? 0,
      is_active: true,
      option_groups: product.optionGroups || [],
    })
    .select('id, name, category, price, image_url, description, featured, barcode, stock, option_groups')
    .maybeSingle();

  return {
    data: data ? normalizeProduct(data) : null,
    error:
      error ||
      (!data
        ? { message: 'Product was not created. Check product insert RLS policies.' }
        : null),
  };
}

export async function updateProduct(productId, updates) {
  if (!isSupabaseConfigured) {
    return {
      data: null,
      error: { message: 'Supabase is not configured.' },
    };
  }

  const payload = {};

  if (updates.price !== undefined) {
    payload.price = updates.price;
  }

  if (updates.name !== undefined) {
    payload.name = updates.name;
  }

  if (updates.description !== undefined) {
    payload.description = updates.description;
  }

  if (updates.category !== undefined) {
    payload.category = updates.category;
  }

  if (updates.featured !== undefined) {
    payload.featured = updates.featured;
  }

  if (updates.barcode !== undefined) {
    payload.barcode = updates.barcode || null;
  }

  if (updates.stock !== undefined) {
    payload.stock = updates.stock;
  }

  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', productId)
    .select('id, name, category, price, image_url, description, featured, barcode, stock, option_groups')
    .maybeSingle();

  return {
    data: data ? normalizeProduct(data) : null,
    error:
      error ||
      (!data
        ? { message: 'Product was not updated. Check product update RLS policies.' }
        : null),
  };
}

export async function deleteProduct(productId) {
  if (!isSupabaseConfigured) {
    return {
      error: { message: 'Supabase is not configured.' },
    };
  }

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId);

  return { error };
}

export async function fetchProductByBarcode(barcode) {
  if (!isSupabaseConfigured) {
    const cachedProducts = await readCachedProducts();
    const cachedProduct = cachedProducts.find((item) => item.barcode === barcode);

    return {
      data: cachedProduct || null,
      error: cachedProduct
        ? null
        : { message: 'Supabase is not configured and this barcode is not cached.' },
    };
  }

  const { data, error } = await supabase
    .from('products')
    .select('id, name, category, price, image_url, description, featured, barcode, stock, option_groups')
    .eq('barcode', barcode)
    .eq('is_active', true)
    .maybeSingle();

  if (data) {
    const product = normalizeProduct(data);
    await cacheViewedProduct(product);
    return { data: product, error: null };
  }

  if (error) {
    const cachedProducts = await readCachedProducts();
    const cachedProduct = cachedProducts.find((item) => item.barcode === barcode);

    if (cachedProduct) {
      return { data: cachedProduct, error: null, offline: true };
    }
  }

  return {
    data: null,
    error: error || { message: `No product found for barcode ${barcode}.` },
  };
}

export async function fetchProductById(productId) {
  if (!isSupabaseConfigured) {
    const cachedProducts = await readCachedProducts();
    const cachedProduct = cachedProducts.find((item) => item.id === productId);

    return {
      data: cachedProduct || null,
      error: cachedProduct ? null : { message: 'Product is not cached.' },
    };
  }

  const { data, error } = await supabase
    .from('products')
    .select('id, name, category, price, image_url, description, featured, barcode, stock, option_groups')
    .eq('id', productId)
    .maybeSingle();

  return {
    data: data ? normalizeProduct(data) : null,
    error: error || (!data ? { message: 'Product not found.' } : null),
  };
}

export function subscribeToProductStock(onChange) {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => {} };
  }

  const channelName = `public-products-stock-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;

  const channel = supabase
    .channel(channelName)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'products' },
      (payload) => onChange(normalizeProduct(payload.new))
    )
    .subscribe();

  return {
    unsubscribe: () => supabase.removeChannel(channel),
  };
}
