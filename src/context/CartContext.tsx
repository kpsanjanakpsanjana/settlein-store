import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { CartItem, Product, StarterKit, Coupon } from '../types';
import { AVAILABLE_COUPONS } from '../data/products';
import { CartContext } from './useCart';

const CART_STORAGE_KEY = 'settlein_cart_items_v1';
const COUPON_STORAGE_KEY = 'settlein_cart_coupon_v1';
const FREE_SHIPPING_THRESHOLD_INR = 999;
const FLAT_SHIPPING_FEE_INR = 79;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    try {
      const saved = localStorage.getItem(COUPON_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to persist cart:', e);
    }
  }, [items]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to persist coupon:', e);
    }
  }, [appliedCoupon]);

  const addToCart = useCallback((product: Product, quantity = 1, variantId?: string) => {
    const selectedVariant = variantId ? product.variants?.find((v) => v.id === variantId) : undefined;
    const itemKey = selectedVariant ? `${product.id}-${selectedVariant.id}` : product.id;
    const priceINR = selectedVariant ? selectedVariant.priceInINR : product.priceInINR;
    const pricePaise = selectedVariant ? selectedVariant.priceInPaise : product.priceInPaise;
    const maxStock = selectedVariant ? selectedVariant.stockCount : product.stockCount;

    setItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === itemKey);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, maxStock);
        return prevItems.map((item) =>
          item.id === itemKey ? { ...item, quantity: newQty } : item
        );
      }
      return [
        ...prevItems,
        {
          id: itemKey,
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          category: product.category,
          image: product.images[0],
          priceInINR: priceINR,
          priceInPaise: pricePaise,
          originalPriceInINR: product.originalPriceInINR,
          quantity: Math.min(quantity, maxStock),
          maxStock,
          variantId: selectedVariant?.id,
          variantName: selectedVariant?.name,
        },
      ];
    });

    setIsCartOpen(true);
  }, []);

  const addKitToCart = useCallback((kit: StarterKit) => {
    // Add all kit items with isKitItem flag
    setItems((prevItems) => {
      let updated = [...prevItems];
      kit.items.forEach((kitItem) => {
        const itemKey = `kit-${kit.id}-${kitItem.productId}`;
        const existing = updated.find((i) => i.id === itemKey);
        if (existing) {
          updated = updated.map((i) =>
            i.id === itemKey ? { ...i, quantity: i.quantity + kitItem.quantity } : i
          );
        } else {
          updated.push({
            id: itemKey,
            productId: kitItem.productId,
            productName: kitItem.productName,
            productSlug: kitItem.productId.replace('prod-', ''),
            category: kitItem.category,
            image: kitItem.image,
            priceInINR: kitItem.unitPriceInINR,
            priceInPaise: kitItem.unitPriceInINR * 100,
            quantity: kitItem.quantity,
            maxStock: 50,
            isKitItem: true,
            kitName: kit.name,
          });
        }
      });
      return updated;
    });

    setIsCartOpen(true);
  }, []);

  const updateQuantity = useCallback((itemId: string, newQty: number) => {
    if (newQty <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== itemId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.id === itemId) {
          const clamped = Math.min(newQty, i.maxStock);
          return { ...i, quantity: clamped };
        }
        return i;
      })
    );
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const toggleCart = useCallback((open?: boolean) => {
    setIsCartOpen((prev) => (open !== undefined ? open : !prev));
  }, []);

  // Totals calculations
  const totalItemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const subtotalInINR = useMemo(() => {
    return items.reduce((sum, item) => sum + item.priceInINR * item.quantity, 0);
  }, [items]);

  const subtotalInPaise = useMemo(() => {
    return subtotalInINR * 100;
  }, [subtotalInINR]);

  // Check coupon validity against current subtotal
  const discountInINR = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (subtotalInINR < appliedCoupon.minimumOrderInINR) return 0;

    if (appliedCoupon.discountPercentage) {
      return Math.round((subtotalInINR * appliedCoupon.discountPercentage) / 100);
    }
    if (appliedCoupon.flatDiscountInINR) {
      return Math.min(appliedCoupon.flatDiscountInINR, subtotalInINR);
    }
    return 0;
  }, [appliedCoupon, subtotalInINR]);

  const discountInPaise = useMemo(() => discountInINR * 100, [discountInINR]);

  const shippingFeeInINR = useMemo(() => {
    if (subtotalInINR === 0) return 0;
    return subtotalInINR >= FREE_SHIPPING_THRESHOLD_INR ? 0 : FLAT_SHIPPING_FEE_INR;
  }, [subtotalInINR]);

  const shippingFeeInPaise = useMemo(() => shippingFeeInINR * 100, [shippingFeeInINR]);

  const totalInINR = useMemo(() => {
    if (subtotalInINR === 0) return 0;
    return Math.max(0, subtotalInINR - discountInINR + shippingFeeInINR);
  }, [subtotalInINR, discountInINR, shippingFeeInINR]);

  const totalInPaise = useMemo(() => totalInINR * 100, [totalInINR]);

  const amountNeededForFreeShipping = useMemo(() => {
    return Math.max(0, FREE_SHIPPING_THRESHOLD_INR - subtotalInINR);
  }, [subtotalInINR]);

  const applyCoupon = useCallback(
    (code: string) => {
      const cleanCode = code.trim().toUpperCase();
      const found = AVAILABLE_COUPONS.find((c) => c.code === cleanCode && c.active);

      if (!found) {
        return { success: false, message: 'Invalid or expired coupon code.' };
      }

      if (subtotalInINR < found.minimumOrderInINR) {
        return {
          success: false,
          message: `This coupon requires a minimum cart total of ₹${found.minimumOrderInINR}. Add ₹${found.minimumOrderInINR - subtotalInINR} more to apply.`,
        };
      }

      setAppliedCoupon(found);
      return { success: true, message: `Coupon ${found.code} applied successfully!` };
    },
    [subtotalInINR]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const contextValue = useMemo(
    () => ({
      items,
      appliedCoupon,
      isCartOpen,
      totalItemCount,
      subtotalInINR,
      subtotalInPaise,
      discountInINR,
      discountInPaise,
      shippingFeeInINR,
      shippingFeeInPaise,
      totalInINR,
      totalInPaise,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD_INR,
      amountNeededForFreeShipping,
      addToCart,
      addKitToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
      toggleCart,
    }),
    [
      items,
      appliedCoupon,
      isCartOpen,
      totalItemCount,
      subtotalInINR,
      subtotalInPaise,
      discountInINR,
      discountInPaise,
      shippingFeeInINR,
      shippingFeeInPaise,
      totalInINR,
      totalInPaise,
      amountNeededForFreeShipping,
      addToCart,
      addKitToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
      toggleCart,
    ]
  );

  return <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>;
};

