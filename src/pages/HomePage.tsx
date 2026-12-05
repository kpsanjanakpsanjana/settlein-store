import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { HeroSection } from '../components/storefront/HeroSection';
import { CategoryCards } from '../components/storefront/CategoryCards';
import { ProductCard } from '../components/storefront/ProductCard';
import { StarterKitCard } from '../components/storefront/StarterKitCard';
import { MovingInSection } from '../components/storefront/MovingInSection';
import { BenefitsSection } from '../components/storefront/BenefitsSection';
import { FaqSection } from '../components/storefront/FaqSection';
import { DEMO_PRODUCTS } from '../data/products';
import { STARTER_KITS } from '../data/starterKits';

export const HomePage: React.FC = () => {
  const bestsellers = DEMO_PRODUCTS.filter(
    (p) => p.badge === 'Bestseller' || p.badge === 'Top Pick'
  ).slice(0, 4);

  const featuredEssentials = DEMO_PRODUCTS.filter((p) => p.badge === 'Essential').slice(0, 4);

  return (
    <div>
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Room Categories */}
      <CategoryCards />

      {/* 3. Bestsellers & Top Picks */}
      <section id="bestsellers" className="py-14 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-32">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="font-serif text-3xl font-bold text-settle-text">
              Most Ordered Essentials
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-settle-text hover:text-settle-darkText inline-flex items-center gap-1 group"
          >
            <span>View All Essentials</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Starter Kits Promotion */}
      <section id="starter-kits" className="py-14 md:py-20 bg-settle-sand/40 border-y border-settle-stone scroll-mt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-settle-darkText bg-settle-softPeach/50 px-3 py-1 rounded-full inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-settle-warmOrange" />
              <span>Value Kit Bundles</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text mt-3">
              One-Click Starter Kits
            </h2>
            <p className="text-sm text-settle-mutedText mt-2">
              Packed with everything you need for your room.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {STARTER_KITS.map((kit) => (
              <StarterKitCard key={kit.id} kit={kit} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/starter-kits"
              className="text-xs sm:text-sm font-semibold text-settle-text hover:underline inline-flex items-center gap-1"
            >
              <span>Compare all 3 kit configurations & customize items</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Essential Room Picks */}
      <section id="essentials" className="py-14 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-32">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="font-serif text-3xl font-bold text-settle-text">
              The Essentials You Shouldn't Land Without
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-settle-text hover:text-settle-darkText inline-flex items-center gap-1 group"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredEssentials.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Moving In Soon 3-Step Guide */}
      <MovingInSection />

      {/* 7. Benefits Section */}
      <BenefitsSection />

      {/* 8. FAQ Accordion */}
      <FaqSection />
    </div>
  );
};
