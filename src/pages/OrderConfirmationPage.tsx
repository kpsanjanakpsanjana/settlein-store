import React from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import { CheckCircle, Package, MapPin, Truck, ArrowRight, Printer } from 'lucide-react';
import type { Order } from '../types';
import { formatINR, getFallbackImage } from '../lib/utils';
import { useAccount } from '../context/useAccount';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const { orders } = useAccount();

  // Try to find the order from location state or AccountContext orders
  const order: Order | undefined =
    location.state?.order || orders.find((o) => o.orderNumber === orderNumber);

  return (
    <div className="py-12 md:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Top Banner Celebration */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-settle-stone text-center shadow-card space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle className="w-9 h-9 text-emerald-600" />
        </div>

        <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Order Placed Successfully
        </span>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
          Your room setup is on its way!
        </h1>

        <p className="text-sm sm:text-base text-settle-mutedText max-w-lg mx-auto">
          Thank you for choosing SettleIn. We are packing your move-in essentials with care.
        </p>

        <div className="pt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F8EDEB] border border-settle-stone text-xs sm:text-sm font-bold text-settle-darkText">
          <span>Order Reference:</span>
          <span className="font-mono text-settle-text">{orderNumber || 'SETTLE-2026-CONFIRMED'}</span>
        </div>
      </div>

      {order && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Order Details Column */}
          <div className="md:col-span-7 space-y-6">
            {/* Delivery Timeline / Tracking Info */}
            <div className="bg-white/90 rounded-3xl p-6 border border-settle-stone shadow-subtle space-y-4">
              <h2 className="font-serif text-lg font-bold text-settle-text flex items-center gap-2">
                <Truck className="w-5 h-5 text-settle-warmOrange" />
                <span>Delivery Status</span>
              </h2>

              <div className="p-4 rounded-2xl bg-[#F8EDEB]/60 border border-settle-stone space-y-2 text-xs">
                <div className="flex justify-between font-semibold">
                  <span className="text-settle-mutedText">Current Status:</span>
                  <span className="uppercase text-settle-darkText font-bold bg-settle-warmOrange/30 px-2 py-0.5 rounded">
                    {order.orderStatus}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-settle-mutedText">Payment:</span>
                  <span className="font-semibold capitalize text-settle-text">
                    {order.paymentMethod === 'cod' ? 'Cash on Delivery (Pending)' : 'Online Payment (Verified)'}
                  </span>
                </div>
                <p className="text-settle-mutedText pt-2 border-t border-settle-stone/60">
                  Our delivery agent will call <strong className="text-settle-text">+91 {order.shippingAddress.phoneNumber}</strong> upon reaching your building gate or doorstep.
                </p>
              </div>

              {/* Delivery Address */}
              <div className="space-y-1.5 text-xs text-settle-text pt-2">
                <span className="font-bold uppercase tracking-wider text-settle-mutedText flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-settle-darkText" />
                  <span>Destination Address</span>
                </span>
                <p className="font-semibold text-sm">{order.shippingAddress.fullName}</p>
                <p className="text-settle-mutedText">
                  {order.shippingAddress.hostelOrPgName} {order.shippingAddress.roomNumber && `(${order.shippingAddress.roomNumber})`}
                </p>
                <p className="text-settle-mutedText">{order.shippingAddress.streetAddress}</p>
                <p className="text-settle-mutedText">
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                </p>
              </div>
            </div>

            {/* Itemized Order List */}
            <div className="bg-white/90 rounded-3xl p-6 border border-settle-stone shadow-subtle space-y-4">
              <h2 className="font-serif text-lg font-bold text-settle-text flex items-center gap-2">
                <Package className="w-5 h-5 text-settle-warmOrange" />
                <span>Items in This Package ({order.items.length})</span>
              </h2>

              <div className="divide-y divide-settle-stone/60">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.productName}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = getFallbackImage(item.productName);
                        }}
                        className="w-12 h-12 object-cover rounded-xl bg-settle-cream border border-settle-stone/60 shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-settle-text">{item.productName}</p>
                        <span className="text-[11px] text-settle-mutedText">Quantity: {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-bold text-settle-darkText">
                      {formatINR(item.totalPriceInINR)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Invoice Breakdown & Next Steps */}
          <div className="md:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-settle-stone shadow-subtle space-y-4">
              <h3 className="font-serif text-base font-bold text-settle-text pb-2 border-b border-settle-stone">
                Invoice Breakdown
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-settle-mutedText">Subtotal</span>
                  <span className="font-semibold">{formatINR(order.subtotalInINR)}</span>
                </div>
                {order.discountInINR > 0 && (
                  <div className="flex justify-between text-emerald-800 font-semibold">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(order.discountInINR)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-settle-mutedText">Delivery</span>
                  <span className="font-semibold">
                    {order.shippingFeeInINR === 0 ? 'FREE' : formatINR(order.shippingFeeInINR)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-settle-darkText pt-2 border-t border-settle-stone">
                  <span>Grand Total</span>
                  <span className="text-lg">{formatINR(order.totalInINR)}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full btn-secondary text-xs py-2.5 flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <Link
                to="/account"
                className="w-full btn-primary text-xs py-3 flex items-center justify-center gap-2"
              >
                <span>Track in My Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/shop"
                className="w-full btn-secondary text-xs py-3 flex items-center justify-center gap-2"
              >
                <span>Continue Shopping</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
