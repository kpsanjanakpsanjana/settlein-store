import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, DEMO_PRODUCTS } from '../../data/products';
import { getFallbackImage } from '../../lib/utils';
import { ArrowUpRight } from 'lucide-react';

export const CategoryCards: React.FC = () => {
  return (
    <section id="categories" className="py-12 md:py-16 scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
            Everything Your Room Needs
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((category) => {
            const productCount = DEMO_PRODUCTS.filter((p) => p.category === category.id).length;

            return (
              <Link
                key={category.id}
                to={`/shop?category=${category.id}`}
                className="group relative rounded-3xl overflow-hidden border border-settle-stone bg-white/90 p-5 shadow-subtle hover:shadow-float hover:-translate-y-0.5 hover:border-settle-warmOrange/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Category Image */}
                  <div className="relative h-48 rounded-2xl overflow-hidden bg-settle-cream mb-4">
                    <img
                      src={category.image}
                      alt={category.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getFallbackImage(category.name);
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                    <span className="absolute bottom-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/90 text-settle-text backdrop-blur-sm">
                      {productCount} items
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-settle-text group-hover:text-settle-darkText transition-colors flex items-center justify-between">
                    <span>{category.name}</span>
                    <ArrowUpRight className="w-5 h-5 text-settle-mutedText group-hover:text-settle-darkText group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </h3>

                  <p className="text-xs font-medium text-settle-mutedText mt-1 line-clamp-1">
                    {category.tagline}
                  </p>
                  <p className="text-xs text-settle-text/80 mt-2 line-clamp-2 leading-relaxed">
                    {category.description}
                  </p>
                </div>

                <div className="pt-4 mt-2 border-t border-settle-stone/50 flex items-center text-xs font-semibold text-settle-darkText group-hover:underline underline-offset-4">
                  Browse {category.name}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
