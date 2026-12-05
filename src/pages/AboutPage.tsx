import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight } from 'lucide-react';
import { MovingInSection } from '../components/storefront/MovingInSection';
import { BenefitsSection } from '../components/storefront/BenefitsSection';

export const AboutPage: React.FC = () => {
  return (
    <div className="py-8 md:py-16 space-y-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-settle-darkText bg-settle-sand px-3 py-1 rounded-full inline-flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-settle-warmOrange" />
          <span>The SettleIn Story</span>
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-settle-text leading-tight">
          "Your new room, sorted."
        </h1>
        <p className="text-base sm:text-lg text-settle-mutedText max-w-2xl mx-auto leading-relaxed">
          SettleIn was born out of a simple observation: move-in week in Indian cities is unnecessarily chaotic.
        </p>
      </div>

      {/* Narrative Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-settle-stone space-y-6 shadow-subtle text-sm sm:text-base leading-relaxed text-settle-text/90">
          <h2 className="font-serif text-2xl font-bold text-settle-text">
            Why We Started SettleIn
          </h2>
          <p>
            When newcomers land in Bengaluru, Pune, Delhi NCR, or Hyderabad, their very first 48 hours are spent in congested wholesale markets bargaining for plastic buckets, hunting for fitted bedsheets that won't slip on plastic-wrapped mattresses, and searching for 2-meter phone cables that can reach top bunk beds.
          </p>
          <p>
            Parents are exhausted, newcomers are overwhelmed, and cheap roadside items often crack within the first two weeks.
          </p>
          <p>
            We created SettleIn to solve this entirely: <strong>every essential curated specifically for everyday room comfort</strong>, bundled into transparently priced starter kits, and delivered in one unified box directly to your doorstep or building reception.
          </p>

          <div className="pt-4 border-t border-settle-stone grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-2xl bg-[#F8EDEB]">
              <span className="font-serif text-2xl font-bold text-settle-darkText block">5,000+</span>
              <span className="text-xs text-settle-mutedText">Rooms Settled in 2026</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8EDEB]">
              <span className="font-serif text-2xl font-bold text-settle-darkText block">100%</span>
              <span className="text-xs text-settle-mutedText">Quality Tested Gear</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8EDEB]">
              <span className="font-serif text-2xl font-bold text-settle-darkText block">2-3 Days</span>
              <span className="text-xs text-settle-mutedText">Express Doorstep Delivery</span>
            </div>
          </div>
        </div>
      </div>

      <MovingInSection />
      <BenefitsSection />

      <div className="text-center">
        <Link to="/starter-kits" className="btn-primary text-sm px-8 py-4 shadow-card">
          <span>Choose Your Move-In Kit</span>
          <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </div>
    </div>
  );
};
