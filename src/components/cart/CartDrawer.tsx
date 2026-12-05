import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, Truck, Check } from 'lucide-react';
import { useCart } from '../../context/useCart';
import { formatINR, getFallbackImage } from '../../lib/utils';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    toggleCart,
    updateQuantity,
    removeFromCart,
    subtotalInINR,
    discountInINR,
    shippingFeeInINR,
    totalInINR,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    amountNeededForFreeShipping,
    freeShippingThreshold,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isCartOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggleCart(false);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isCartOpen, toggleCart]);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput);
    if (res.success) {
      setCouponSuccess(res.message);
      setCouponInput('');
    } else {
      setCouponError(res.message);
    }
  };

  const handleProceedToCheckout = () => {
    toggleCart(false);
    navigate('/checkout');
  };

  const handleViewCartPage = () => {
    toggleCart(false);
    navigate('/cart');
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Your Room Basket"
    >
      {/* Backdrop */}
      <div
        onClick={() => toggleCart(false)}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-md bg-[#F8EDEB] shadow-2xl flex flex-col border-l border-settle-stone">
          {/* Header */}
          <div className="p-5 border-b border-settle-stone bg-white/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-settle-text" />
              <h2 className="font-serif text-xl font-bold text-settle-text">Your Room Basket</h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-settle-peachAccent/50 text-settle-text">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <button
              onClick={() => toggleCart(false)}
              className="p-1.5 rounded-lg text-settle-mutedText hover:text-settle-text hover:bg-settle-rose/50 transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="bg-settle-sand/50 px-5 py-3 border-b border-settle-stone/60">
            <div className="flex items-center gap-2 text-xs font-medium text-settle-text mb-1.5">
              <Truck className="w-4 h-4 text-settle-warmOrange shrink-0" />
              {amountNeededForFreeShipping > 0 ? (
                <span>
                  Add <strong className="text-settle-darkText">{formatINR(amountNeededForFreeShipping)}</strong> more for <strong>FREE Delivery</strong>
                </span>
              ) : (
                <span className="text-emerald-800 font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  You have unlocked FREE Delivery!
                </span>
              )}
            </div>
            <div className="w-full bg-settle-stone/80 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-settle-warmOrange h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, (subtotalInINR / freeShippingThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-settle-blush/40 flex items-center justify-center text-settle-text">
                  <ShoppingBag className="w-8 h-8 opacity-60" />
                </div>
                <h3 className="font-serif text-lg font-bold text-settle-text">Your basket is empty</h3>
                <p className="text-xs text-settle-mutedText max-w-xs">
                  Explore our Starter Kits or individual room essentials.
                </p>
                <div className="pt-2 flex flex-col gap-2 w-full max-w-xs">
                  <button
                    onClick={() => {
                      toggleCart(false);
                      navigate('/starter-kits');
                    }}
                    className="btn-primary text-xs py-2.5"
                  >
                    Explore Move-In Kits
                  </button>
                  <button
                    onClick={() => {
                      toggleCart(false);
                      navigate('/shop');
                    }}
                    className="btn-secondary text-xs py-2.5"
                  >
                    Browse Catalog
                  </button>
                </div>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white/90 rounded-2xl p-3.5 border border-settle-stone/60 flex gap-3 shadow-subtle hover:border-settle-peachAccent/70 transition-all"
                >
                  {/* Thumbnail */}
                  <img
                    src={item.image}
                    alt={item.productName}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = getFallbackImage(item.productName);
                    }}
                    className="w-20 h-20 object-cover rounded-xl bg-settle-cream shrink-0 border border-settle-stone/40"
                  />

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs sm:text-sm font-semibold text-settle-text line-clamp-2">
                          {item.productName}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-settle-mutedText hover:text-rose-600 p-1 rounded transition-colors"
                          aria-label={`Remove ${item.productName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {item.kitName && (
                        <span className="text-[10px] text-settle-mutedText font-medium bg-settle-rose/60 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                          Part of {item.kitName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      {/* Quantity selector */}
                      <div className="flex items-center border border-settle-stone rounded-lg bg-settle-cream/50 overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-settle-rose/50 text-settle-text transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-settle-text">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1 hover:bg-settle-rose/50 text-settle-text disabled:opacity-30 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Line total */}
                      <div className="text-right">
                        <div className="text-xs sm:text-sm font-bold text-settle-darkText">
                          {formatINR(item.priceInINR * item.quantity)}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-[10px] text-settle-mutedText">
                            {formatINR(item.priceInINR)} each
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Totals */}
          {items.length > 0 && (
            <div className="p-5 bg-white/90 border-t border-settle-stone space-y-3.5">
              {/* Coupon input */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-emerald-700" />
                    <div>
                      <span className="font-bold text-emerald-900">{appliedCoupon.code}</span>
                      <p className="text-[10px] text-emerald-700">{appliedCoupon.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-rose-600 font-medium hover:underline ml-2"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code (e.g. SETTLEIN10)"
                      className="flex-1 px-3 py-1.5 bg-[#F8EDEB] border border-settle-stone rounded-lg text-xs uppercase placeholder:normal-case focus:outline-none focus:ring-1 focus:ring-settle-warmOrange"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-settle-stone hover:bg-settle-peachAccent rounded-lg text-xs font-semibold text-settle-text transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-[11px] text-rose-600">{couponError}</p>}
                  {couponSuccess && <p className="text-[11px] text-emerald-700">{couponSuccess}</p>}
                </form>
              )}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-settle-text border-t border-settle-stone/50 pt-2.5">
                <div className="flex justify-between">
                  <span className="text-settle-mutedText">Subtotal</span>
                  <span className="font-semibold">{formatINR(subtotalInINR)}</span>
                </div>
                {discountInINR > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(discountInINR)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-settle-mutedText">Delivery</span>
                  <span className="font-semibold">
                    {shippingFeeInINR === 0 ? (
                      <span className="text-emerald-700 uppercase font-bold text-[11px]">Free</span>
                    ) : (
                      formatINR(shippingFeeInINR)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-settle-darkText pt-2 border-t border-settle-stone">
                  <span>Grand Total</span>
                  <span className="text-base text-settle-darkText">{formatINR(totalInINR)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={handleProceedToCheckout}
                  className="w-full btn-primary py-3 text-sm flex items-center justify-center gap-2 font-semibold shadow-md"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={handleViewCartPage}
                  className="w-full text-center text-xs text-settle-mutedText hover:text-settle-text hover:underline py-1 transition-colors"
                >
                  View full cart details
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
