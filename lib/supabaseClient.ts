import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product, Order } from './types';
import { DEFAULT_PRODUCTS } from './defaultData';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://your-supabase-url.supabase.co' &&
  !supabaseUrl.includes('YOUR_SUPABASE')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Local Storage Keys for Fallback
const LOCAL_PRODUCTS_KEY = 'phanuwat_pos_products';
const LOCAL_ORDERS_KEY = 'phanuwat_pos_orders';

// Product Helpers
export async function getProducts(): Promise<Product[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as Product[];
      }
    } catch (e) {
      console.warn('Supabase fetch failed, using fallback:', e);
    }
  }

  // Local Storage Fallback
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(LOCAL_PRODUCTS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing local products:', e);
      }
    }
    // Initialize default if not set
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  }

  return DEFAULT_PRODUCTS;
}

export async function saveProducts(products: Product[]): Promise<boolean> {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
  }

  if (isSupabaseConfigured && supabase) {
    try {
      // Upsert products to Supabase
      const { error } = await supabase.from('products').upsert(products);
      if (error) console.error('Supabase save products error:', error);
      return !error;
    } catch (e) {
      console.error('Supabase connection error:', e);
    }
  }

  return true;
}

// Order Helpers
export async function getOrders(): Promise<Order[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          items:order_items(*)
        `)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as Order[];
      }
    } catch (e) {
      console.warn('Supabase order fetch failed, using fallback:', e);
    }
  }

  // Local Storage Fallback
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing local orders:', e);
      }
    }
  }

  return [];
}

export async function saveOrder(order: Order): Promise<boolean> {
  // Save to Local Storage first for instant UI response
  if (typeof window !== 'undefined') {
    const existingOrders = await getOrders();
    const updatedOrders = [order, ...existingOrders];
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updatedOrders));
  }

  if (isSupabaseConfigured && supabase) {
    try {
      // 1. Insert order header
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          id: order.id,
          order_number: order.order_number,
          total_amount: order.total_amount,
          cash_received: order.cash_received,
          change_amount: order.change_amount,
          payment_method: order.payment_method,
          status: order.status,
          created_at: order.created_at,
        })
        .select()
        .single();

      if (orderError) {
        console.error('Supabase order insert error:', orderError);
        return false;
      }

      // 2. Insert order items
      const orderItems = order.items.map((item) => ({
        order_id: orderData.id,
        product_id: item.product_id,
        product_name: item.product_name,
        price: item.price,
        quantity: item.quantity,
        drink_type: item.drink_type,
        sweetness: item.sweetness,
        toppings: item.toppings,
        subtotal: item.subtotal,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) {
        console.error('Supabase order items insert error:', itemsError);
      }

      return !orderError && !itemsError;
    } catch (e) {
      console.error('Supabase save order exception:', e);
    }
  }

  return true;
}
