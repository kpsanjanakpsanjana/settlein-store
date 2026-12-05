import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Check, ShoppingBag, ArrowRight } from 'lucide-react';
import type { StarterKit } from '../../types';
import { useCart } from '../../context/useCart';
import { formatINR, getFallbackImage } from '../../lib/utils';

export const StarterKitCard: React.FC<{ kit: StarterKit }> = ({ kit }) => {
  const { addKitToCart } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleAddKit = () => {
    addKitToCart(kit);
    setAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-settle-stone overflow-hidden shadow-subtle hover:shadow-float hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between">
      {/* Top Media & Banner */}
      <div className="relative h-60 bg-settle-cream overflow-hidden">
        <img
          src={kit.image}
          alt={kit.name}
          onError={(e) => {
            (e.target as HTMLImageElement).src = getFallbackImage(kit.name);
          }}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {kit.badge && (
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-settle-warmOrange text-settle-text shadow-sm uppercase tracking-wide">
              {kit.badge}
            </span>
          )}
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/90 text-emerald-800 shadow-sm backdrop-blur-sm">
            Save {formatINR(kit.savingsInINR)} ({kit.savingsPercentage}%)
          </span>
        </div>

        {/* Floating title on image */}
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <span className="text-xs uppercase tracking-wider font-semibold opacity-90">
            {kit.categoryTag}
          </span>
          <h3 className="font-serif text-2xl font-bold leading-tight">{kit.name}</h3>
        </div>
      </div>

      {/* Kit Description & Contents */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-settle-mutedText leading-relaxed">
            {kit.description}
          </p>

          {/* Included items summary list */}
          <div className="space-y-2 bg-[#F8EDEB]/60 rounded-2xl p-4 border border-settle-stone/60">
            <div className="flex items-center justify-between text-xs font-bold text-settle-text">
              <span className="flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-settle-warmOrange" />
                <span>Includes {kit.items.length} Curated Items</span>
              </span>
              <span className="text-settle-mutedText">Qty</span>
            </div>

            <ul className="space-y-1.5 pt-1 text-xs text-settle-text/90">
              {kit.items.slice(0, 5).map((item, idx) => (
                <li key={idx} className="flex items-center justify-between text-xs py-0.5">
                  <span className="truncate pr-2">• {item.productName}</span>
                  <span className="font-semibold text-settle-mutedText shrink-0">×{item.quantity}</span>
                </li>
              ))}
              {kit.items.length > 5 && (
                <li className="text-[11px] font-semibold text-settle-mutedText pt-1 italic">
                  + {kit.items.length - 5} more essentials included
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Pricing Breakdown and Action */}
        <div className="space-y-3 pt-4 border-t border-settle-stone">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-settle-darkText">
                  {formatINR(kit.bundlePriceInINR)}
                </span>
                <span className="text-sm text-settle-mutedText line-through">
                  {formatINR(kit.individualTotalInINR)}
                </span>
              </div>
              <p className="text-[11px] text-emerald-700 font-semibold">
                You save genuine {formatINR(kit.savingsInINR)} with this bundle
              </p>
            </div>

            <span className="text-[11px] text-settle-mutedText bg-white px-2 py-1 rounded-lg border border-settle-stone">
              Free Delivery Included
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={handleAddKit}
              className={`btn-primary text-xs py-3 flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                added ? 'bg-emerald-600 text-white' : ''
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Kit Added!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Kit to Cart</span>
                </>
              )}
            </button>

            <Link
              to="/starter-kits"
              className="btn-secondary text-xs py-3 flex items-center justify-center gap-1 text-settle-text"
            >
              <span>Customize Kit</span>
              <ArrowRight className="w-3.5 h-3.5 text-settle-mutedText" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
