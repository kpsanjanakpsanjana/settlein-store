import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck, Shield, Clock, CheckCircle } from 'lucide-react';

export const HeroSection: React.FC = () => {
  return (
    <section id="hero" className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-24 scroll-mt-32">
      {/* Subtle organic background accent glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-settle-softPeach/40 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-settle-sage/30 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6 text-center">
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-settle-text tracking-tight leading-[1.15]">
            Your new room, <span className="italic font-normal text-settle-darkText">sorted.</span>
          </h1>

          <p className="text-base sm:text-lg text-settle-mutedText max-w-2xl mx-auto leading-relaxed">
            Skip visiting five crowded markets in the heat. Get your daily room essentials packed and delivered straight to your door.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              to="/shop"
              className="btn-primary w-full sm:w-auto text-base px-7 py-3.5 flex items-center justify-center gap-2 shadow-card"
            >
              <span>Shop Essentials</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/starter-kits"
              className="btn-secondary w-full sm:w-auto text-base px-7 py-3.5 flex items-center justify-center gap-2"
            >
              <PackageCheck className="w-4 h-4 text-settle-warmOrange" />
              <span>Build Your Kit</span>
            </Link>
          </div>

          {/* Value checklist */}
          <div className="pt-6 border-t border-settle-stone/80 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-settle-text">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Doorstep Delivery</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-settle-text">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>COD & Razorpay</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-settle-text col-span-2 sm:col-span-1">
              <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Order Before Travel</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
