import React from 'react';
import { ShoppingCart, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MovingInSection: React.FC = () => {
  const steps = [
    {
      number: '01',
      icon: ShoppingCart,
      title: 'Pick your essentials or kit',
      description:
        'Choose from our 1-click starter kits or pick individual items room-by-room. No forgotten buckets or missing bedsheets.',
    },
    {
      number: '02',
      icon: MapPin,
      title: 'Enter your delivery address',
      description:
        'Add your building, floor, or room number. Order 2 days in advance so your box arrives before you do.',
    },
    {
      number: '03',
      icon: Sparkles,
      title: 'Unbox & settle in instantly',
      description:
        'Skip the chaotic local markets and auto rides in heavy traffic. Unbox clean, vetted essentials and sleep comfortably on day 1.',
    },
  ];

  return (
    <section id="moving-in" className="py-16 bg-white/70 border-y border-settle-stone scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-settle-darkText bg-settle-peachAccent/40 px-3 py-1 rounded-full">
            Moving In Soon?
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text mt-3">
            How SettleIn Takes the Stress Out of Move-In Week
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="bg-[#F8EDEB]/60 rounded-3xl p-8 border border-settle-stone relative hover:shadow-card transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-settle-warmOrange/30 text-settle-darkText flex items-center justify-center border border-settle-warmOrange/40">
                      <Icon className="w-6 h-6 text-settle-text" />
                    </div>
                    <span className="font-serif text-3xl font-bold text-settle-stone">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-settle-text mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-settle-mutedText leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="pt-6 mt-4 border-t border-settle-stone/40 flex items-center gap-1.5 text-xs text-settle-darkText font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Quality Guaranteed</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link to="/starter-kits" className="btn-primary text-sm px-8 py-3.5 shadow-sm">
            View All Move-In Kits
          </Link>
        </div>
      </div>
    </section>
  );
};
