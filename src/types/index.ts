export type ProductCategory =
  | 'bath-personal-care'
  | 'bedding-comfort'
  | 'dining-kitchen'
  | 'dining-essentials'
  | 'study-electronics'
  | 'storage-laundry'
  | 'first-aid-wellness'
  | 'first-aid-care';

export interface CategoryInfo {
  id: ProductCategory;
  name: string;
  tagline: string;
  iconName: string;
  image: string;
  description: string;
  subcategories: string[];
}

export interface ProductVariant {
  id: string;
  name: string; // e.g. "Single (36x75 in)", "Matte Black", "Pack of 2"
  priceInINR: number;
  priceInPaise: number;
  originalPriceInINR?: number;
  inStock: boolean;
  stockCount: number;
  sku: string;
}

export interface Product {
  id: string;
  sku?: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryName: string;
  subcategory?: string;
  tagline: string;
  description: string;
  features: string[];
  specs: Record<string, string>;
  priceInINR: number;
  priceInPaise: number; // For exact integer calculations
  originalPriceInINR?: number; // Optional genuine MRP
  discountPercentage?: number;
  rating?: number;
  reviewCount?: number;
  inStock: boolean;
  stockCount: number;
  badge?: 'Bestseller' | 'Essential' | 'Top Pick' | 'Kit Essential';
  images: string[];
  variants?: ProductVariant[];
  tags?: string[];
  dimensions?: string;
  weight?: string;
  material?: string;
  isMedicinal?: boolean; // Set to false strictly for safety compliance
  createdAt?: string;
  updatedAt?: string;
}

export interface StarterKitItem {
  productId: string;
  productName: string;
  quantity: number;
  category: ProductCategory;
  unitPriceInINR: number;
  image: string;
}

export interface StarterKit {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  categoryTag: string;
  badge?: string;
  image: string;
  items: StarterKitItem[];
  bundlePriceInINR: number; // Actual kit price
  bundlePriceInPaise: number;
  // Computed genuine individual total & savings:
  individualTotalInINR: number;
  savingsInINR: number;
  savingsPercentage: number;
}

export interface CartItem {
  id: string; // Unique cart item key (productId + variantId)
  productId: string;
  productName: string;
  productSlug: string;
  category: ProductCategory;
  image: string;
  priceInINR: number;
  priceInPaise: number;
  originalPriceInINR?: number;
  quantity: number;
  maxStock: number;
  variantId?: string;
  variantName?: string;
  isKitItem?: boolean;
  kitName?: string;
}

export interface DeliveryAddress {
  fullName: string;
  phoneNumber: string;
  alternatePhone?: string;
  hostelOrPgName: string;
  roomNumber?: string;
  streetAddress: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  addressType: 'apartment' | 'residence' | 'home' | 'other';
}

export type PaymentMethod = 'cod' | 'razorpay';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus = 'placed' | 'confirmed' | 'packed' | 'dispatched' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPriceInINR: number;
  unitPriceInPaise: number;
  totalPriceInINR: number;
  variantName?: string;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. "SETTLE-2026-8941"
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: DeliveryAddress;
  items: OrderItem[];
  subtotalInINR: number;
  subtotalInPaise: number;
  discountInINR: number;
  discountInPaise: number;
  couponCode?: string;
  shippingFeeInINR: number;
  shippingFeeInPaise: number;
  totalInINR: number;
  totalInPaise: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  trackingNumber?: string;
  notes?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
}

export interface Coupon {
  code: string;
  discountPercentage?: number;
  flatDiscountInINR?: number;
  minimumOrderInINR: number;
  description: string;
  expiresAt: string;
  active: boolean;
}
