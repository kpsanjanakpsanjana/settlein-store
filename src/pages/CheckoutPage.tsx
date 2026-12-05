import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  CreditCard,
  Banknote,
  Truck,
  AlertCircle,
  ArrowLeft,
  Lock,
  Tag,
} from 'lucide-react';
import { useCart } from '../context/useCart';
import { useAccount } from '../context/useAccount';
import {
  formatINR,
  generateOrderNumber,
  createUniqueOrderId,
  createUniquePaymentId,
  normalizeIndianMobile,
  isValidEmail,
  getFallbackImage,
} from '../lib/utils';
import type { DeliveryAddress, PaymentMethod, Order } from '../types';
import {
  loadRazorpayScript,
  RAZORPAY_KEY_ID,
  isRazorpayConfigured,
} from '../lib/razorpay';
import type { RazorpayResponse } from '../lib/razorpay';

export const CheckoutPage: React.FC = () => {
  const {
    items,
    subtotalInINR,
    subtotalInPaise,
    discountInINR,
    discountInPaise,
    shippingFeeInINR,
    shippingFeeInPaise,
    totalInINR,
    totalInPaise,
    appliedCoupon,
    clearCart,
  } = useCart();

  const { profile, updateProfile, savedAddresses, saveAddress, addOrder } = useAccount();
  const navigate = useNavigate();

  // Pre-fill form from saved addresses or profile
  const initialAddress = savedAddresses[0] || {
    fullName: profile.fullName || '',
    phoneNumber: profile.phoneNumber || '',
    alternatePhone: '',
    hostelOrPgName: '',
    roomNumber: '',
    streetAddress: '',
    landmark: '',
    city: profile.city || 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034',
    addressType: 'apartment',
  };

  // Call all hooks unconditionally at top
  const [email, setEmail] = useState(profile.email || '');
  const [address, setAddress] = useState<DeliveryAddress>(initialAddress);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Handle Form changes
  const handleAddressChange = (field: keyof DeliveryAddress, val: string) => {
    setAddress((prev) => ({ ...prev, [field]: val }));
  };

  // If cart is empty, show empty state
  if (items.length === 0) {
    return (
      <div className="py-20 max-w-md mx-auto text-center px-4 space-y-4">
        <h2 className="font-serif text-2xl font-bold text-settle-text">Your basket is empty</h2>
        <p className="text-sm text-settle-mutedText">
          Add some essentials before proceeding to checkout.
        </p>
        <Link to="/shop" className="btn-primary text-xs py-2.5">
          Browse Essentials
        </Link>
      </div>
    );
  }

  // Indian Pincode, Email & Phone validation
  const validateForm = (): boolean => {
    if (!address.fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return false;
    }
    if (!isValidEmail(email)) {
      setErrorMessage('Please enter a valid email address.');
      return false;
    }
    const cleanPhone = normalizeIndianMobile(address.phoneNumber);
    if (!cleanPhone) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number.');
      return false;
    }
    if (!address.hostelOrPgName.trim()) {
      setErrorMessage('Please enter your building or residence name.');
      return false;
    }
    if (!address.streetAddress.trim()) {
      setErrorMessage('Please enter your street address / locality.');
      return false;
    }
    if (!address.city.trim() || !address.state.trim()) {
      setErrorMessage('Please specify city and state.');
      return false;
    }
    const cleanPin = address.pincode.replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      setErrorMessage('Please enter a valid 6-digit Indian PIN code.');
      return false;
    }
    if (!agreeTerms) {
      setErrorMessage('Please accept the Terms and Privacy Policy to proceed.');
      return false;
    }
    setErrorMessage('');
    return true;
  };

  const finalizeOrder = (order: Order) => {
    saveAddress(address);
    addOrder(order);
    if (!profile.fullName && !profile.email) {
      updateProfile({
        fullName: address.fullName.trim(),
        email: email.trim(),
        phoneNumber: normalizeIndianMobile(address.phoneNumber) || address.phoneNumber,
        city: address.city.trim(),
      });
    }
    clearCart();
    setIsSubmitting(false);
    navigate(`/order-confirmation/${order.orderNumber}`, { state: { order } });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const orderNumber = generateOrderNumber();
      const orderId = createUniqueOrderId();

      // Create immutable order snapshot
      const newOrder: Order = {
        id: orderId,
        orderNumber,
        createdAt: new Date().toISOString(),
        customerName: address.fullName,
        customerEmail: email,
        customerPhone: address.phoneNumber,
        shippingAddress: address,
        items: items.map((i, idx) => ({
          id: `item-${orderId}-${idx}`,
          productId: i.productId,
          productName: i.productName,
          quantity: i.quantity,
          unitPriceInINR: i.priceInINR,
          unitPriceInPaise: i.priceInPaise,
          totalPriceInINR: i.priceInINR * i.quantity,
          variantName: i.variantName,
          image: i.image,
        })),
        subtotalInINR,
        subtotalInPaise,
        discountInINR,
        discountInPaise,
        couponCode: appliedCoupon?.code,
        shippingFeeInINR,
        shippingFeeInPaise,
        totalInINR,
        totalInPaise,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
        orderStatus: 'placed',
        notes: `Delivery to ${address.hostelOrPgName}, Room ${address.roomNumber || 'N/A'}`,
      };

      // If Razorpay Online Payment selected
      if (paymentMethod === 'razorpay') {
        const scriptLoaded = await loadRazorpayScript();
        if (scriptLoaded && window.Razorpay && isRazorpayConfigured()) {
          // Real or Test-mode Razorpay checkout
          const options = {
            key: RAZORPAY_KEY_ID,
            amount: totalInPaise,
            currency: 'INR',
            name: 'SettleIn',
            description: `Order ${orderNumber} - Move-In Essentials`,
            image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=200&q=80',
            handler: (response: RazorpayResponse) => {
              newOrder.paymentStatus = 'paid';
              newOrder.razorpayPaymentId = response.razorpay_payment_id;
              newOrder.razorpayOrderId = response.razorpay_order_id;
              finalizeOrder(newOrder);
            },
            prefill: {
              name: address.fullName,
              email,
              contact: address.phoneNumber,
            },
            theme: { color: '#FEC89A' },
            modal: {
              ondismiss: () => {
                setIsSubmitting(false);
                setErrorMessage('Payment was cancelled or closed.');
              },
            },
          };
          const rzp = new window.Razorpay(options);
          rzp.open();
          return;
        } else {
          // Simulated instant demo test mode for Razorpay
          await new Promise((r) => setTimeout(r, 1200));
          newOrder.paymentStatus = 'paid';
          newOrder.razorpayPaymentId = createUniquePaymentId();
          finalizeOrder(newOrder);
          return;
        }
      }

      // COD Path
      await new Promise((r) => setTimeout(r, 900));
      finalizeOrder(newOrder);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to place order. Please try again.';
      setErrorMessage(msg);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-settle-mutedText hover:text-settle-text transition-colors mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Cart</span>
        </Link>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
          Delivery & Checkout
        </h1>
        <p className="text-xs sm:text-sm text-settle-mutedText mt-1">
          Provide your delivery details so our courier partner can reach your door smoothly.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Delivery Details & Payment */}
        <div className="lg:col-span-7 space-y-8">
          {/* Section 1: Contact Information */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-settle-stone shadow-subtle space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-settle-stone">
              <span className="w-6 h-6 rounded-full bg-settle-warmOrange text-settle-text font-bold text-xs flex items-center justify-center">
                1
              </span>
              <h2 className="font-serif text-lg font-bold text-settle-text">
                Contact Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) => handleAddressChange('fullName', e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  Email Address (For receipt & tracking) *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  WhatsApp / Mobile Number *
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-settle-stone bg-settle-stone/40 text-xs font-bold text-settle-mutedText">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={address.phoneNumber}
                    onChange={(e) => handleAddressChange('phoneNumber', e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-r-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  Alternate Phone (Roommate / Parent)
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={address.alternatePhone || ''}
                  onChange={(e) => handleAddressChange('alternatePhone', e.target.value)}
                  placeholder="Optional secondary phone"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Delivery Address */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-settle-stone shadow-subtle space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-settle-stone">
              <span className="w-6 h-6 rounded-full bg-settle-warmOrange text-settle-text font-bold text-xs flex items-center justify-center">
                2
              </span>
              <h2 className="font-serif text-lg font-bold text-settle-text">
                Delivery Address
              </h2>
            </div>

            {savedAddresses.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-settle-mutedText block">
                  Saved Addresses
                </span>
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((saved, idx) => (
                    <button
                      key={`${saved.hostelOrPgName}-${idx}`}
                      type="button"
                      onClick={() => setAddress(saved)}
                      className="px-3 py-1.5 rounded-xl border border-settle-stone bg-[#F8EDEB]/60 hover:bg-settle-peachAccent/30 text-xs font-medium text-settle-darkText transition-colors"
                    >
                      {saved.hostelOrPgName} ({saved.pincode})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  Building or Residence Name *
                </label>
                <input
                  type="text"
                  required
                  value={address.hostelOrPgName}
                  onChange={(e) => handleAddressChange('hostelOrPgName', e.target.value)}
                  placeholder="e.g. Greenview Residency / Block B"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  Room / Flat / Bed Number
                </label>
                <input
                  type="text"
                  value={address.roomNumber || ''}
                  onChange={(e) => handleAddressChange('roomNumber', e.target.value)}
                  placeholder="e.g. Room 304 (3rd Floor)"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  Address Type
                </label>
                <select
                  value={address.addressType}
                  onChange={(e) =>
                    handleAddressChange(
                      'addressType',
                      e.target.value as 'apartment' | 'residence' | 'home' | 'other'
                    )
                  }
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                >
                  <option value="apartment">Apartment / Flat</option>
                  <option value="residence">Shared Residence</option>
                  <option value="home">Independent House</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  Street Address & Locality *
                </label>
                <input
                  type="text"
                  required
                  value={address.streetAddress}
                  onChange={(e) => handleAddressChange('streetAddress', e.target.value)}
                  placeholder="e.g. 80 Feet Road, 4th Block, Koramangala"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  Nearby Landmark
                </label>
                <input
                  type="text"
                  value={address.landmark || ''}
                  onChange={(e) => handleAddressChange('landmark', e.target.value)}
                  placeholder="e.g. Near Sony World Signal / Main Campus Gate"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) => handleAddressChange('pincode', e.target.value)}
                  placeholder="560034"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => handleAddressChange('city', e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-settle-darkText block mb-1">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={address.state}
                  onChange={(e) => handleAddressChange('state', e.target.value)}
                  placeholder="Karnataka"
                  className="w-full px-4 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-xs sm:text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Payment Options */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-settle-stone shadow-subtle space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-settle-stone">
              <span className="w-6 h-6 rounded-full bg-settle-warmOrange text-settle-text font-bold text-xs flex items-center justify-center">
                3
              </span>
              <h2 className="font-serif text-lg font-bold text-settle-text">
                Select Payment Method
              </h2>
            </div>

            <div className="space-y-3">
              {/* Cash on Delivery (COD) */}
              <label
                className={`p-4 rounded-2xl border-2 flex items-start gap-4 cursor-pointer transition-all ${
                  paymentMethod === 'cod'
                    ? 'bg-[#F8EDEB] border-settle-warmOrange shadow-xs'
                    : 'bg-white border-settle-stone hover:bg-settle-cream/40'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 text-settle-warmOrange focus:ring-settle-warmOrange"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-settle-text flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-emerald-700" />
                      <span>Cash on Delivery (COD)</span>
                    </span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      No Advance Payment
                    </span>
                  </div>
                  <p className="text-xs text-settle-mutedText mt-1">
                    Pay with cash or UPI directly to the courier partner upon parcel delivery at your doorstep or reception.
                  </p>
                </div>
              </label>

              {/* Razorpay Online Payment */}
              <label
                className={`p-4 rounded-2xl border-2 flex items-start gap-4 cursor-pointer transition-all ${
                  paymentMethod === 'razorpay'
                    ? 'bg-[#F8EDEB] border-settle-warmOrange shadow-xs'
                    : 'bg-white border-settle-stone hover:bg-settle-cream/40'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="razorpay"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1 text-settle-warmOrange focus:ring-settle-warmOrange"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-settle-text flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-settle-text" />
                      <span>Razorpay Online Payment (UPI, Cards, NetBanking)</span>
                    </span>
                    <span className="text-[10px] font-bold text-settle-text bg-settle-sand px-2 py-0.5 rounded">
                      Instant Confirmation
                    </span>
                  </div>
                  <p className="text-xs text-settle-mutedText mt-1">
                    Pay securely using Google Pay, PhonePe, Paytm UPI, Debit/Credit Card, or NetBanking. (Test Mode Verified).
                  </p>
                </div>
              </label>
            </div>

            {/* Security Guarantee */}
            <div className="p-3 rounded-2xl bg-settle-sand/40 border border-settle-stone flex items-center gap-2.5 text-xs text-settle-mutedText">
              <Lock className="w-4 h-4 text-settle-darkText shrink-0" />
              <span>We never collect or store card numbers, CVVs, or UPI PINs. All transactions are securely encrypted.</span>
            </div>
          </div>
        </div>

        {/* Right Column: Order Review & Place Order Button */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-settle-stone shadow-card space-y-6 sticky top-32">
            <h2 className="font-serif text-xl font-bold text-settle-text pb-3 border-b border-settle-stone">
              Order Review ({items.length} items)
            </h2>

            {/* Compact Item list */}
            <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image}
                      alt={item.productName}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getFallbackImage(item.productName);
                      }}
                      className="w-10 h-10 object-cover rounded-lg bg-settle-cream shrink-0 border border-settle-stone/40"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-settle-text truncate">{item.productName}</p>
                      <span className="text-[10px] text-settle-mutedText">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-bold text-settle-darkText shrink-0">
                    {formatINR(item.priceInINR * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-2.5 text-xs pt-4 border-t border-settle-stone">
              <div className="flex justify-between">
                <span className="text-settle-mutedText">Subtotal</span>
                <span className="font-semibold">{formatINR(subtotalInINR)}</span>
              </div>

              {discountInINR > 0 && (
                <div className="flex justify-between text-emerald-800 font-semibold">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3 text-emerald-600" />
                    <span>Coupon ({appliedCoupon?.code})</span>
                  </span>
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
                <span>Total Amount to Pay</span>
                <span className="text-xl text-settle-darkText">{formatINR(totalInINR)}</span>
              </div>
            </div>

            {/* Terms checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-settle-mutedText">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded text-settle-warmOrange focus:ring-settle-warmOrange"
                />
                <span>
                  I agree to the SettleIn <Link to="/terms-of-service" className="underline text-settle-text">Terms of Service</Link>, <Link to="/privacy-policy" className="underline text-settle-text">Privacy Policy</Link>, and acknowledge delivery will be made to my specified address.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-primary py-4 text-sm font-bold shadow-md flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-settle-text border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {paymentMethod === 'cod'
                      ? `Confirm & Place Order (${formatINR(totalInINR)})`
                      : `Pay ${formatINR(totalInINR)} via Razorpay`}
                  </span>
                </>
              )}
            </button>

            <div className="text-center">
              <span className="text-[11px] text-settle-mutedText flex items-center justify-center gap-1">
                <Truck className="w-3.5 h-3.5 text-settle-warmOrange" />
                <span>Estimated Move-In Delivery: 2-3 Business Days</span>
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
