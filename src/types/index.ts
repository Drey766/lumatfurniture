// ── Core Product Types ─────────────────────────────────────────────────

export type ProductCategory =
  | "office-chairs"
  | "desks"
  | "sofas"
  | "dining"
  | "storage"
  | "bedroom"
  | "gaming"
  | "accessories";

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;                 // Integer KES
  original_price: number | null; // Set only when there's a real discount
  images: string[];              // Up to 5 URLs
  category: ProductCategory;
  material: string | null;
  dimensions: string | null;
  in_stock: boolean;
  is_featured: boolean;
  is_new: boolean;
  rating: number;
  review_count: number;
  created_at: string;
  updated_at: string;
}

// ── Cart ───────────────────────────────────────────────────────────────

export interface CartItem {
  product: Product;
  quantity: number;
  selected_colour?: string;
}

export type CartAction =
  | { type: "ADD"; item: CartItem }
  | { type: "REMOVE"; slug: string }
  | { type: "UPDATE_QTY"; slug: string; quantity: number }
  | { type: "CLEAR" }
  | { type: "TOGGLE_CART" };

export interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

// ── Wishlist ───────────────────────────────────────────────────────────

export interface WishlistItem {
  product: Product;
  added_at: string;
}

// ── Orders ────────────────────────────────────────────────────────────

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Address {
  full_name: string;
  phone: string;
  email: string;
  county: string;
  town: string;
  street: string;
  postal_code?: string;
}

export interface Order {
  id: string;
  user_id: string | null;
  items: OrderItem[];
  shipping_address: Address;
  assembly: boolean;
  subtotal: number;
  shipping_fee: number;
  assembly_fee: number;
  total: number;
  status: OrderStatus;
  payment_method: string;
  payment_status: PaymentStatus;
  mpesa_transaction_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// ── Blog ───────────────────────────────────────────────────────────────

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;             // Full HTML content
  cover_image: string;
  category: string;
  author_name: string;
  published: boolean;
  read_time: number;           // Minutes
  created_at: string;
  updated_at: string;
}

// ── User / Auth ────────────────────────────────────────────────────────

export type UserRole = "customer" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

// ── Reviews ───────────────────────────────────────────────────────────

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  user_name: string;
  rating: number;              // 1–5
  comment: string;
  verified_purchase: boolean;
  created_at: string;
}

// ── API ────────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

// ── Filters ───────────────────────────────────────────────────────────

export interface ProductFilters {
  category?: ProductCategory;
  min_price?: number;
  max_price?: number;
  material?: string;
  in_stock?: boolean;
  is_featured?: boolean;
  search?: string;
  sort?: "price_asc" | "price_desc" | "newest" | "rating";
}
