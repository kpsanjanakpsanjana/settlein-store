import { createContext, useContext } from 'react';
import type { CartItem, Product, StarterKit, Coupon } from '../types';

export interface CartContextType {
  items: CartItem[];
  appliedCoupon: Coupon | null;
  isCartOpen: boolean;
  totalItemCount: number;
  subtotalInINR: number;
  subtotalInPaise: number;
  discountInINR: number;
  discountInPaise: number;
  shippingFeeInINR: number;
  shippingFeeInPaise: number;
  totalInINR: number;
  totalInPaise: number;
  freeShippingThreshold: number;
  amountNeededForFreeShipping: number;
  addToCart: (product: Product, quantity?: number, variantId?: string) => void;
  addKitToCart: (kit: StarterKit) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  toggleCart: (open?: boolean) => void;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
