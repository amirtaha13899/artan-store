import { supabase, isSupabaseConfigured } from './supabase';
import { MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_BANNERS, MOCK_COUPONS } from '../data/mock';
import type { Category, Product, Banner, Coupon, Address, Order, Review } from '../types';

async function trySupabase<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!isSupabaseConfigured || !supabase) return fallback;
  try {
    return await fn();
  } catch (e) {
    console.warn('Supabase call failed, using mock:', e);
    return fallback;
  }
}

export async function getCategories(): Promise<Category[]> {
  return trySupabase(async () => {
    const { data, error } = await supabase!.from('categories').select('*').eq('is_active', true).order('sort_order');
    if (error) throw error;
    return (data || []) as Category[];
  }, MOCK_CATEGORIES);
}

export async function getProducts(params?: {
  category?: string;
  featured?: boolean;
  isNew?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  sort?: string;
}): Promise<Product[]> {
  return trySupabase(async () => {
    let q = supabase!.from('products').select('*, category:categories(*), images:product_images(*), specs:product_specs(*)').eq('is_active', true);
    if (params?.featured) q = q.eq('is_featured', true);
    if (params?.isNew) q = q.eq('is_new', true);
    if (params?.category) q = q.eq('category_id', params.category);
    if (params?.search) q = q.ilike('name', `%${params.search}%`);
    if (params?.minPrice) q = q.gte('price', params.minPrice);
    if (params?.maxPrice) q = q.lte('price', params.maxPrice);
    if (params?.brand) q = q.eq('brand', params.brand);
    if (params?.sort === 'price_asc') q = q.order('price', { ascending: true });
    else if (params?.sort === 'price_desc') q = q.order('price', { ascending: false });
    else if (params?.sort === 'newest') q = q.order('created_at', { ascending: false });
    else q = q.order('created_at', { ascending: false });
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as Product[];
  }, filterMockProducts(params));
}

function filterMockProducts(params?: Parameters<typeof getProducts>[0]): Product[] {
  let list = [...MOCK_PRODUCTS];
  if (params?.featured) list = list.filter((p) => p.is_featured);
  if (params?.isNew) list = list.filter((p) => p.is_new);
  if (params?.category) list = list.filter((p) => p.category_id === params.category);
  if (params?.search) list = list.filter((p) => p.name.includes(params.search!));
  if (params?.minPrice) list = list.filter((p) => p.price >= params.minPrice!);
  if (params?.maxPrice) list = list.filter((p) => p.price <= params.maxPrice!);
  if (params?.brand) list = list.filter((p) => p.brand === params.brand);
  if (params?.sort === 'price_asc') list.sort((a, b) => a.price - b.price);
  else if (params?.sort === 'price_desc') list.sort((a, b) => b.price - a.price);
  return list;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return trySupabase(async () => {
    const { data, error } = await supabase!
      .from('products')
      .select('*, category:categories(*), images:product_images(*), specs:product_specs(*)')
      .eq('slug', slug)
      .single();
    if (error) throw error;
    return data as Product;
  }, MOCK_PRODUCTS.find((p) => p.slug === slug) || null);
}

export async function getBanners(position?: string): Promise<Banner[]> {
  return trySupabase(async () => {
    let q = supabase!.from('banners').select('*').eq('is_active', true).order('sort_order');
    if (position) q = q.eq('position', position);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as Banner[];
  }, position ? MOCK_BANNERS.filter((b) => b.position === position) : MOCK_BANNERS);
}

export async function getCoupons(): Promise<Coupon[]> {
  return trySupabase(async () => {
    const { data, error } = await supabase!.from('coupons').select('*').eq('is_active', true);
    if (error) throw error;
    return (data || []) as Coupon[];
  }, MOCK_COUPONS);
}

export async function validateCoupon(code: string, subtotal: number): Promise<{ ok: boolean; discount: number; message: string; coupon?: Coupon }> {
  const coupons = await getCoupons();
  const c = coupons.find((x) => x.code.toUpperCase() === code.toUpperCase());
  if (!c) return { ok: false, discount: 0, message: 'کد تخفیف یافت نشد' };
  if (c.min_order && subtotal < c.min_order) return { ok: false, discount: 0, message: `حداقل خرید ${new Intl.NumberFormat('fa-IR').format(c.min_order)} تومان` };
  if (c.max_uses && (c.used_count || 0) >= c.max_uses) return { ok: false, discount: 0, message: 'کد تخفیف منقضی شده است' };
  let discount = 0;
  if (c.type === 'percent') discount = Math.round((subtotal * c.value) / 100);
  else discount = c.value;
  if (discount > subtotal) discount = subtotal;
  return { ok: true, discount, message: 'کد تخفیف اعمال شد', coupon: c };
}

export async function getReviews(productId: string): Promise<Review[]> {
  return trySupabase(async () => {
    const { data, error } = await supabase!
      .from('reviews')
      .select('*, profile:profiles(name, full_name)')
      .eq('product_id', productId)
      .eq('is_approved', true)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map((r: any) => ({
      ...r,
      user_name: r.profile?.full_name || r.profile?.name || 'کاربر',
    })) as Review[];
  }, []);
}

export async function addReview(productId: string, userId: string, rating: number, comment: string): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase configured نیست' };
  const { error } = await supabase.from('reviews').insert({ product_id: productId, user_id: userId, rating, comment });
  if (error) return { error: error.message };
  return {};
}

export async function getAddresses(userId: string): Promise<Address[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from('addresses').select('*').eq('user_id', userId).order('is_default', { ascending: false });
  if (error) return [];
  return (data || []) as Address[];
}

export async function createAddress(address: Omit<Address, 'id' | 'created_at' | 'updated_at'>): Promise<{ error?: string; data?: Address }> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase configured نیست' };
  const { data, error } = await supabase.from('addresses').insert(address).select().single();
  if (error) return { error: error.message };
  return { data: data as Address };
}

export async function getOrders(userId: string): Promise<Order[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*, items:order_items(*), address:addresses(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data || []) as Order[];
}

export async function createOrder(order: {
  user_id: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  address_id?: string;
  coupon_code?: string;
  items: { product_id: string; product_name: string; product_image?: string; price: number; quantity: number }[];
}): Promise<{ error?: string; order_number?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    // Demo mode: store locally
    const num = 'ART-' + Date.now().toString().slice(-8);
    const orders = JSON.parse(localStorage.getItem('artan-orders') || '[]');
    orders.unshift({ ...order, id: crypto.randomUUID(), order_number: num, status: 'paid', payment_status: 'paid', created_at: new Date().toISOString() });
    localStorage.setItem('artan-orders', JSON.stringify(orders));
    return { order_number: num };
  }
  const orderNumber = 'ART-' + Date.now().toString().slice(-8);
  const { data: ord, error } = await supabase
    .from('orders')
    .insert({
      user_id: order.user_id,
      order_number: orderNumber,
      status: 'paid',
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      address_id: order.address_id,
      payment_method: 'test',
      payment_status: 'paid',
      coupon_code: order.coupon_code,
    })
    .select()
    .single();
  if (error) return { error: error.message };
  const items = order.items.map((i) => ({ ...i, order_id: ord.id }));
  const { error: ie } = await supabase.from('order_items').insert(items);
  if (ie) return { error: ie.message };
  return { order_number: orderNumber };
}

// Admin helpers
export async function adminGetProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) return MOCK_PRODUCTS;
  const { data, error } = await supabase.from('products').select('*, category:categories(*), images:product_images(*)').order('created_at', { ascending: false });
  if (error) return MOCK_PRODUCTS;
  return (data || []) as Product[];
}

export async function adminUpsertProduct(product: Partial<Product> & { id?: string }): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase configured نیست' };
  const { error } = await supabase.from('products').upsert(product);
  if (error) return { error: error.message };
  return {};
}

export async function adminDeleteProduct(id: string): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase configured نیست' };
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return { error: error.message };
  return {};
}

export async function adminGetOrders(): Promise<Order[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from('orders').select('*, items:order_items(*), address:addresses(*)').order('created_at', { ascending: false });
  if (error) return [];
  return (data || []) as Order[];
}

export async function adminUpdateOrderStatus(id: string, status: Order['status']): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase configured نیست' };
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  if (error) return { error: error.message };
  return {};
}

export async function adminGetUsers(): Promise<any[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
  if (error) return [];
  return data || [];
}
