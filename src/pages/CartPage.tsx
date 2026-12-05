import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Truck,
  Tag,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { useCart } from '../context/useCart';
import { formatINR, getFallbackImage } from '../lib/utils';

export const CartPage: React.FC = () => {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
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

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const navigate = useNavigate();

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponCode.trim()) return;

    const res = applyCoupon(couponCode);
    if (res.success) {
      setCouponSuccess(res.message);
      setCouponCode('');
    } else {
      setCouponError(res.message);
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 max-w-xl mx-auto px-4 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-settle-blush/40 flex items-center justify-center text-settle-text mx-auto">
          <ShoppingBag className="w-10 h-10 opacity-60" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-settle-text">
          Your room basket is currently empty
        </h1>
        <p className="text-sm text-settle-mutedText max-w-md mx-auto">
          Before settling in, pick your essential room gear or choose a complete starter kit.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Link to="/starter-kits" className="btn-primary text-sm py-3 px-6">
            Explore Starter Kits
          </Link>
          <Link to="/shop" className="btn-secondary text-sm py-3 px-6">
            Browse All Essentials
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-settle-stone">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
            Your Room Basket
          </h1>
          <p className="text-sm text-settle-mutedText mt-1">
            Review your move-in essentials before entering delivery details.
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-settle-mutedText hover:text-rose-600 transition-colors w-fit"
        >
          Clear all items
        </button>
      </div>

      {/* Free Delivery Banner */}
      <div className="bg-white/80 rounded-2xl p-4 border border-settle-stone shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-settle-warmOrange/30 text-settle-darkText flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5 text-settle-text" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-settle-text">
              {amountNeededForFreeShipping > 0 ? (
                <>
                  Add <strong className="text-settle-darkText">{formatINR(amountNeededForFreeShipping)}</strong> more for <strong>FREE Delivery</strong>
                </>
              ) : (
                <span className="text-emerald-800 font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  You have unlocked FREE Delivery!
                </span>
              )}
            </p>
            <p className="text-[11px] text-settle-mutedText">
              Delivered directly to your doorstep or building reception.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-48 bg-settle-stone/70 h-2 rounded-full overflow-hidden">
          <div
            className="bg-settle-warmOrange h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, (subtotalInINR / freeShippingThreshold) * 100)}%`,
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Items Table */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-settle-stone flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-subtle hover:border-settle-peachAccent/70 transition-all"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={item.image}
                  alt={item.productName}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getFallbackImage(item.productName);
                  }}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl bg-settle-cream border border-settle-stone/60 shrink-0"
                />

                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-settle-mutedText uppercase tracking-wider block mb-0.5">
                    {item.category.replace('-', ' ')}
                  </span>
                  <Link
                    to={`/product/${item.productSlug}`}
                    className="font-serif font-bold text-sm sm:text-base text-settle-text hover:text-settle-darkText transition-colors line-clamp-1"
                  >
                    {item.productName}
                  </Link>

                  {item.kitName && (
                    <span className="text-[10px] bg-settle-sand px-2 py-0.5 rounded font-medium text-settle-darkText inline-block mt-1">
                      Part of {item.kitName}
                    </span>
                  )}

                  <div className="text-xs text-settle-mutedText mt-1">
                    Price: <strong className="text-settle-text">{formatINR(item.priceInINR)}</strong>
                  </div>
                </div>
              </div>

              {/* Quantity Controls and Line Total */}
              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-settle-stone/40">
                <div className="flex items-center border border-settle-stone rounded-xl bg-[#F8EDEB]/60 overflow-hidden">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-2 hover:bg-settle-rose/50 text-settle-text transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-bold text-settle-text">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    disabled={item.quantity >= item.maxStock}
                    className="p-2 hover:bg-settle-rose/50 text-settle-text disabled:opacity-30 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[80px]">
                  <span className="text-base font-bold text-settle-darkText block">
                    {formatINR(item.priceInINR * item.quantity)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-[11px] text-settle-mutedText hover:text-rose-600 transition-colors inline-flex items-center gap-1 mt-0.5"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold text-settle-text hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Add more essentials from catalog</span>
            </Link>
          </div>
        </div>

        {/* Right: Order Summary Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-settle-stone shadow-subtle space-y-6">
            <h2 className="font-serif text-xl font-bold text-settle-text pb-3 border-b border-settle-stone">
              Order Summary
            </h2>

            {/* Coupon field */}
            {appliedCoupon ? (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-700" />
                  <div>
                    <span className="font-bold text-emerald-900">{appliedCoupon.code}</span>
                    <p className="text-[10px] text-emerald-700">{appliedCoupon.description}</p>
                  </div>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-xs text-rose-600 font-semibold hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-settle-darkText block">
                  Promo / Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SETTLEIN10"
                    className="flex-1 px-3.5 py-2.5 bg-[#F8EDEB] border border-settle-stone rounded-xl text-xs uppercase font-medium focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-settle-stone hover:bg-settle-peachAccent rounded-xl text-xs font-bold text-settle-text transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-[11px] text-rose-600">{couponError}</p>}
                {couponSuccess && <p className="text-[11px] text-emerald-700">{couponSuccess}</p>}
              </form>
            )}

            {/* Calculations Breakdown */}
            <div className="space-y-3 text-xs border-t border-settle-stone pt-4">
              <div className="flex justify-between">
                <span className="text-settle-mutedText">Items Subtotal</span>
                <span className="font-semibold text-settle-text">{formatINR(subtotalInINR)}</span>
              </div>

              {discountInINR > 0 && (
                <div className="flex justify-between text-emerald-800 font-semibold">
                  <span>Coupon Discount</span>
                  <span>-{formatINR(discountInINR)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-settle-mutedText">Delivery</span>
                <span className="font-semibold">
                  {shippingFeeInINR === 0 ? (
                    <span className="text-emerald-700 font-bold uppercase text-[11px]">Free</span>
                  ) : (
                    formatINR(shippingFeeInINR)
                  )}
                </span>
              </div>

              <div className="flex justify-between text-base font-bold text-settle-darkText pt-3 border-t border-settle-stone">
                <span>Grand Total</span>
                <span className="text-xl text-settle-darkText">{formatINR(totalInINR)}</span>
              </div>
            </div>

            {/* Checkout Action */}
            <button
              onClick={() => navigate('/checkout')}
              className="w-full btn-primary py-3.5 text-sm flex items-center justify-center gap-2 font-bold shadow-md"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-settle-mutedText">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Safe Checkout • Razorpay & COD Supported</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
