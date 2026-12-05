import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Heart, Shield } from 'lucide-react';
import { CATEGORIES } from '../../data/products';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#E8E8E4]/60 border-t border-settle-stone text-settle-text">
      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-block">
              <span className="font-serif text-3xl font-bold text-settle-text tracking-tight">
                SettleIn
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-settle-warmOrange inline-block ml-1" />
            </Link>
            <p className="text-sm text-settle-mutedText max-w-sm leading-relaxed">
              SettleIn helps anyone setting up a new room purchase all their essential items in one place with transparent pricing and curated starter kits.
            </p>

            <div className="pt-2 space-y-2 text-sm text-settle-mutedText">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-settle-darkText shrink-0" />
                <span>support@settlein.store</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif font-bold text-base text-settle-text mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop?category=${cat.id}`}
                    className="text-settle-mutedText hover:text-settle-darkText transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif font-bold text-base text-settle-text mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/starter-kits" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Starter Kits
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Moving In Soon? Guide
                </Link>
              </li>
              <li>
                <Link to="/faqs" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Delivery FAQs
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Account & Orders
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Trust */}
          <div>
            <h4 className="font-serif font-bold text-base text-settle-text mb-4">Policies & Trust</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/privacy-policy" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-of-service" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link to="/cancellation-refund-policy" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Cancellation & Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-settle-mutedText hover:text-settle-darkText transition-colors">
                  Help & Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright & payment trust */}
        <div className="mt-12 pt-8 border-t border-settle-stone flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-settle-mutedText">
          <div className="flex items-center gap-1">
            <span>© {new Date().getFullYear()} SettleIn Technologies Pvt. Ltd. Made with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for effortless room setups across India.</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium text-settle-text">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              100% Genuine Essentials | Razorpay & COD Verified
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
