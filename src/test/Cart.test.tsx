import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { CartProvider } from '../context/CartContext';
import { useCart } from '../context/useCart';
import type { Product, StarterKit } from '../types';

const product1: Product = {
  id: 'prod-bucket',
  sku: 'SKU-BATH-BUCKET-01',
  slug: 'bath-bucket',
  name: 'Bath Bucket',
  category: 'bath-personal-care',
  categoryName: 'Bath & Personal Care',
  subcategory: 'Bath Essentials',
  tagline: 'Sturdy bucket',
  description: '18L bucket',
  features: ['Sturdy'],
  specs: {},
  priceInINR: 350,
  priceInPaise: 35000,
  inStock: true,
  stockCount: 10,
  images: ['https://example.com/bucket.jpg'],
};

const product2: Product = {
  id: 'prod-bedsheet',
  sku: 'SKU-BED-SHEET-01',
  slug: 'fitted-bedsheet',
  name: 'Single Fitted Bedsheet',
  category: 'bedding-comfort',
  categoryName: 'Bedding & Comfort',
  subcategory: 'Bedsheets & Bedding Sets',
  tagline: 'Soft bedsheet',
  description: 'Elastic fitted bedsheet',
  features: ['Elastic'],
  specs: {},
  priceInINR: 600,
  priceInPaise: 60000,
  inStock: true,
  stockCount: 5,
  images: ['https://example.com/bedsheet.jpg'],
};

const mockKit: StarterKit = {
  id: 'kit-essentials',
  slug: 'essentials-kit',
  name: 'Day-1 Move-In Kit',
  tagline: 'Basic necessities',
  description: 'Complete kit',
  categoryTag: 'Starter Kit',
  image: 'https://example.com/kit.jpg',
  items: [
    {
      productId: 'prod-mug',
      productName: 'Bath Mug',
      quantity: 1,
      category: 'bath-personal-care',
      unitPriceInINR: 99,
      image: 'https://example.com/mug.jpg',
    },
  ],
  bundlePriceInINR: 99,
  bundlePriceInPaise: 9900,
  individualTotalInINR: 120,
  savingsInINR: 21,
  savingsPercentage: 18,
};

function wrapper({ children }: { children: React.ReactNode }) {
  return <CartProvider>{children}</CartProvider>;
}

describe('Cart Context & Calculations', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with empty cart and zero totals', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.totalItemCount).toBe(0);
    expect(result.current.subtotalInINR).toBe(0);
    expect(result.current.shippingFeeInINR).toBe(0);
    expect(result.current.totalInINR).toBe(0);
  });

  it('adds products to cart and calculates subtotal correctly', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(product1, 2);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(2);
    expect(result.current.totalItemCount).toBe(2);
    expect(result.current.subtotalInINR).toBe(700); // 350 * 2
    expect(result.current.subtotalInPaise).toBe(70000);
  });

  it('updates quantity of existing cart item and clamps to max stock', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(product1, 1);
    });

    act(() => {
      // product1 has stockCount: 10, requesting 15 should clamp to 10
      result.current.updateQuantity(product1.id, 15);
    });

    expect(result.current.items[0].quantity).toBe(10);
    expect(result.current.subtotalInINR).toBe(3500);
  });

  it('removes item when quantity is reduced to 0 or below', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(product1, 1);
    });
    expect(result.current.items).toHaveLength(1);

    act(() => {
      result.current.updateQuantity(product1.id, 0);
    });
    expect(result.current.items).toHaveLength(0);
  });

  it('removes item using removeFromCart', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(product1, 1);
      result.current.addToCart(product2, 1);
    });
    expect(result.current.items).toHaveLength(2);

    act(() => {
      result.current.removeFromCart(product1.id);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].productId).toBe('prod-bedsheet');
  });

  it('applies flat shipping fee below ₹999 and free shipping at or above ₹999', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    // Subtotal 350 < 999 -> Shipping is 79
    act(() => {
      result.current.addToCart(product1, 1);
    });
    expect(result.current.subtotalInINR).toBe(350);
    expect(result.current.shippingFeeInINR).toBe(79);
    expect(result.current.amountNeededForFreeShipping).toBe(999 - 350);
    expect(result.current.totalInINR).toBe(350 + 79);

    // Add 2 more bedsheets (600 * 2 = 1200) -> Subtotal = 1550 >= 999 -> Free shipping!
    act(() => {
      result.current.addToCart(product2, 2);
    });
    expect(result.current.subtotalInINR).toBe(1550);
    expect(result.current.shippingFeeInINR).toBe(0);
    expect(result.current.amountNeededForFreeShipping).toBe(0);
    expect(result.current.totalInINR).toBe(1550);
  });

  it('adds items from starter kits to the cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addKitToCart(mockKit);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].isKitItem).toBe(true);
    expect(result.current.items[0].kitName).toBe('Day-1 Move-In Kit');
  });

  it('validates and applies coupon code with minimum order restrictions', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    // Try applying invalid coupon
    act(() => {
      const res = result.current.applyCoupon('NONEXISTENT');
      expect(res.success).toBe(false);
      expect(res.message).toMatch(/Invalid or expired/i);
    });

    // Try applying SETTLEIN10 (requires min order ₹500) with subtotal ₹350
    act(() => {
      result.current.addToCart(product1, 1); // 350 < 500
    });
    act(() => {
      const res = result.current.applyCoupon('SETTLEIN10');
      expect(res.success).toBe(false);
      expect(res.message).toMatch(/minimum cart total of ₹500/i);
    });

    // Increase cart to reach >= ₹500 (e.g. add product2 = 350 + 600 = 950)
    act(() => {
      result.current.addToCart(product2, 1); // 950 >= 500
    });
    act(() => {
      const res = result.current.applyCoupon('SETTLEIN10');
      expect(res.success).toBe(true);
    });

    // SETTLEIN10 offers 10% discount: 950 * 0.10 = 95
    expect(result.current.discountInINR).toBe(95);
    // Subtotal 950 < 999 threshold -> Shipping is 79. Total = 950 - 95 + 79 = 934
    expect(result.current.totalInINR).toBe(934);

    // Remove coupon
    act(() => {
      result.current.removeCoupon();
    });
    expect(result.current.appliedCoupon).toBeNull();
    expect(result.current.discountInINR).toBe(0);
  });

  it('clears all items and coupons upon clearCart', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(product1, 1);
      result.current.clearCart();
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.totalInINR).toBe(0);
  });
});
