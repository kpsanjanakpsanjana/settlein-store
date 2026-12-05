import React from 'react';
import { Award, IndianRupee, Truck, ShieldCheck, HeartHandshake, Box } from 'lucide-react';

export const BenefitsSection: React.FC = () => {
  const benefits = [
    {
      icon: Award,
      title: 'Tested for Daily Life',
      description:
        'Standard home items often wear out quickly under everyday use. We test our 18L buckets against cracking, our fitted sheets against slipping, and our power boards against voltage swings.',
    },
    {
      icon: IndianRupee,
      title: 'Honest Pricing',
      description:
        'Fair rates without fake markups on everyday room essentials and starter kits.',
    },
    {
      icon: Truck,
      title: 'Direct Doorstep Delivery',
      description:
        'No lugging heavy buckets, mattresses, and lamps through crowded buses. We deliver right to your doorstep or building reception.',
    },
    {
      icon: ShieldCheck,
      title: 'Cash on Delivery & Razorpay',
      description:
        'Pay with UPI (GPay/PhonePe), debit/credit card, or choose Cash on Delivery at your doorstep for complete peace of mind.',
    },
    {
      icon: Box,
      title: 'One Cohesive Box',
      description:
        'Forget tracking 10 different packages from 10 random marketplace sellers. Your entire move-in kit arrives in one unified delivery.',
    },
    {
      icon: HeartHandshake,
      title: '7-Day Hassle-Free Returns',
      description:
        'If any item arrives damaged or does not fit your room dimensions, we replace or refund it promptly with zero arguments.',
    },
  ];

  return (
    <section id="benefits" className="py-16 md:py-24 scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-settle-darkText bg-settle-sand/70 px-3 py-1 rounded-full">
            Why Choose SettleIn
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text mt-3">
            Built for Everyday Room Life
          </h2>
          <p className="text-sm sm:text-base text-settle-mutedText mt-3">
            We remember the confusion and exhaustion of our own move-in week. SettleIn is designed to make settling into your new room completely effortless.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((b, idx) => {
            const Icon = b.icon;
            return (
              <div
                key={idx}
                className="bg-white/80 rounded-3xl p-6 border border-settle-stone/80 hover:border-settle-peachAccent hover:shadow-card transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-settle-peachAccent/40 flex items-center justify-center text-settle-text mb-4">
                  <Icon className="w-6 h-6 text-settle-text" />
                </div>
                <h3 className="font-serif text-lg font-bold text-settle-text mb-2">
                  {b.title}
                </h3>
                <p className="text-xs sm:text-sm text-settle-mutedText leading-relaxed">
                  {b.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
