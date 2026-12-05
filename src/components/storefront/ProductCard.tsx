import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Eye } from 'lucide-react';
import type { Product } from '../../types';
import { useCart } from '../../context/useCart';
import { formatINR, getFallbackImage } from '../../lib/utils';

export const ProductCard: React.FC<{ product: Product }> = React.memo(({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group relative bg-white/95 rounded-2xl border border-settle-stone/80 overflow-hidden shadow-subtle hover:shadow-card hover:-translate-y-0.5 hover:border-settle-peachAccent/90 transition-all duration-300 flex flex-col justify-between h-full">
      {/* Product Image and Badges */}
      <Link to={`/product/${product.slug}`} className="block relative aspect-square bg-[#F8EDEB] overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          onError={(e) => {
            (e.target as HTMLImageElement).src = getFallbackImage(product.name);
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.badge && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-settle-warmOrange text-settle-text shadow-sm uppercase tracking-wider">
              {product.badge}
            </span>
          )}
          {product.discountPercentage && product.discountPercentage > 0 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-emerald-800 shadow-sm border border-emerald-200">
              {product.discountPercentage}% OFF
            </span>
          )}
        </div>

        {/* Quick view overlay */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="bg-white/90 backdrop-blur-sm text-settle-text text-xs font-semibold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            <span>View Details</span>
          </span>
        </div>
      </Link>

      {/* Product Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-[10px] font-semibold text-settle-mutedText uppercase tracking-wider block mb-1">
            {product.categoryName}
          </span>
          <Link
            to={`/product/${product.slug}`}
            className="font-serif text-sm sm:text-base font-bold text-settle-text group-hover:text-settle-darkText transition-colors line-clamp-2 min-h-[2.6rem] leading-snug"
          >
            {product.name}
          </Link>
          <p className="text-xs text-settle-mutedText line-clamp-1 mt-1">
            {product.tagline}
          </p>
        </div>

        {/* Price & Action */}
        <div className="pt-2 border-t border-settle-stone/50 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-bold text-settle-darkText">
                {formatINR(product.priceInINR)}
              </span>
              {product.originalPriceInINR && product.originalPriceInINR > product.priceInINR && (
                <span className="text-xs text-settle-mutedText line-through">
                  {formatINR(product.originalPriceInINR)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-emerald-700 font-medium block">
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className={`px-3 py-2 rounded-xl font-medium text-xs flex items-center gap-1.5 shrink-0 transition-all active:scale-95 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-settle-warmOrange/50 ${
              added
                ? 'bg-emerald-600 text-white'
                : 'bg-settle-warmOrange hover:bg-settle-peachAccent text-settle-text'
            }`}
            aria-label={`Add ${product.name} to cart`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                <span className="hidden sm:inline">Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});
