export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  parent_id?: string | null;
  sort_order?: number;
  is_active?: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt?: string;
  sort_order?: number;
}

export interface ProductSpec {
  id: string;
  product_id: string;
  spec_key: string;
  spec_value: string;
  sort_order?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  compare_at_price?: number | null;
  discount_percent?: number;
  stock: number;
  brand?: string;
  category_id?: string | null;
  category?: Category;
  images?: ProductImage[];
  specs?: ProductSpec[];
  rating?: number;
  review_count?: number;
  is_featured?: boolean;
  is_new?: boolean;
  is_active?: boolean;
  created_at?: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  product: Product;
  quantity: number;
}

export interface Address {
  id: string;
  user_id: string;
  title: string;
  full_name: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postal_code?: string;
  is_default?: boolean;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id?: string;
  product_name: string;
  product_image?: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  address_id?: string;
  address?: Address;
  payment_method: string;
  payment_status: 'unpaid' | 'paid' | 'failed' | 'refunded';
  coupon_code?: string;
  notes?: string;
  items?: OrderItem[];
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  user_name?: string;
  rating: number;
  comment?: string;
  is_approved?: boolean;
  created_at: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  image_url: string;
  link?: string;
  position: 'hero' | 'secondary' | 'promo';
  is_active?: boolean;
  sort_order?: number;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  min_order?: number;
  max_uses?: number;
  used_count?: number;
  is_active?: boolean;
  expires_at?: string;
}

export interface Profile {
  id: string;
  email?: string;
  name?: string;
  full_name?: string;
  phone?: string;
  avatar?: string;
  role?: 'customer' | 'admin';
  created_at?: string;
}

export interface User {
  id: string;
  email: string;
}
