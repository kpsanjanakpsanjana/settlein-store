import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../../data/faqs';

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [activeTab, setActiveTab] = useState<'all' | 'delivery' | 'kits' | 'payment'>('all');

  const filteredFaqs =
    activeTab === 'all' ? FAQS : FAQS.filter((f) => f.category === activeTab);

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faqs" className="py-16 md:py-20 bg-white/60 border-t border-settle-stone scroll-mt-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-settle-mutedText mt-2">
            Everything you need to know about deliveries, starter kits, and move-ins.
          </p>
        </div>

        {/* Tab filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {(['all', 'delivery', 'kits', 'payment'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setOpenIdx(0);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${activeTab === tab
                  ? 'bg-settle-text text-white shadow-sm'
                  : 'bg-settle-stone/60 text-settle-text hover:bg-settle-stone'
                }`}
            >
              {tab === 'all' ? 'All Questions' : tab}
            </button>
          ))}
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-settle-stone/70 overflow-hidden shadow-subtle transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-settle-cream/40 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif font-bold text-base text-settle-text">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-settle-mutedText shrink-0 transition-transform duration-200 ${isOpen ? 'transform rotate-180 text-settle-darkText' : ''
                      }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-settle-mutedText leading-relaxed border-t border-settle-stone/40">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
