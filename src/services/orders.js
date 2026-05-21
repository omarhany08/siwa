import { isSupabaseConfigured, supabase } from '../lib/supabase';

function createOrderId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;

    return value.toString(16);
  });
}

export async function saveOrder(order) {
  const orderWithId = {
    id: createOrderId(),
    ...order,
  };

  if (!isSupabaseConfigured) {
    return {
      data: orderWithId,
      error: null,
      offline: true,
    };
  }

  const { data, error } = await supabase
    .rpc('create_order_with_stock', { p_order: orderWithId });

  return { data: data || orderWithId, error, offline: false };
}

export async function updateOrderStatus(orderId, status) {
  if (!isSupabaseConfigured) {
    return {
      data: { id: orderId, status },
      error: null,
      offline: true,
    };
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .single();

  return { data, error, offline: false };
}

export async function fetchOrders() {
  if (!isSupabaseConfigured) {
    return {
      data: [],
      error: null,
      offline: true,
    };
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  return { data: data || [], error, offline: false };
}

export async function fetchMyOrders({ page = 0, pageSize = 5 } = {}) {
  if (!isSupabaseConfigured) {
    return {
      data: [],
      count: 0,
      error: null,
      offline: true,
    };
  }

  const from = page * pageSize;
  const to = from + pageSize - 1;
  const { data, error } = await supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  return { data: data || [], count: count || 0, error, offline: false };
}
