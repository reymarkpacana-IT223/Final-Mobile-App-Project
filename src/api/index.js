import { requireSupabase } from '../lib/supabase';
import { friendlyError } from '../utils/errors';

async function run(query) {
  const { data, error } = await query;
  if (error) throw new Error(friendlyError(error));
  return data;
}

export async function fetchProducts() {
  const db = requireSupabase();
  return run(
    db.from('products').select('*').eq('available', true).order('category').order('name'),
  );
}

export async function fetchProduct(id) {
  const db = requireSupabase();
  return run(db.from('products').select('*').eq('id', id).single());
}

export async function fetchOrders() {
  const db = requireSupabase();
  return run(
    db
      .from('orders')
      .select('id, total, status, created_at, items')
      .order('created_at', { ascending: false }),
  );
}

export async function fetchOrder(id) {
  const db = requireSupabase();
  return run(db.from('orders').select('*').eq('id', id).single());
}

/** Saves an order and returns the new row. user_id is filled by the database (auth.uid()). */
export async function createOrder(order) {
  const db = requireSupabase();
  return run(db.from('orders').insert(order).select().single());
}
