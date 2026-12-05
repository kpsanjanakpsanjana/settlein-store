import React, { useState } from 'react';
import { Check, ShoppingBag, Info } from 'lucide-react';
import { STARTER_KITS } from '../data/starterKits';
import type { Product } from '../types';
import { useCart } from '../context/useCart';
import { formatINR, getFallbackImage } from '../lib/utils';
import { smoothScrollToElement } from '../lib/scroll';

export const StarterKitsPage: React.FC = () => {
  const { addToCart, toggleCart } = useCart();
  const [selectedKitId, setSelectedKitId] = useState<string>(STARTER_KITS[0].id);

  const handleSelectKit = (kitId: string) => {
    setSelectedKitId(kitId);
    const customizerEl = document.getElementById('kit-customizer');
    if (customizerEl && customizerEl.getBoundingClientRect().top > window.innerHeight * 0.78) {
      smoothScrollToElement(customizerEl);
    }
  };

  // Allow customer to customize included items for the active kit
  // Key: kitId-itemIndex, Value: boolean
  const [itemSelections, setItemSelections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    STARTER_KITS.forEach((kit) => {
      kit.items.forEach((_, idx) => {
        initial[`${kit.id}-${idx}`] = true;
      });
    });
    return initial;
  });

  const activeKit = STARTER_KITS.find((k) => k.id === selectedKitId) || STARTER_KITS[0];

  const toggleItem = (kitId: string, itemIdx: number) => {
    const key = `${kitId}-${itemIdx}`;
    setItemSelections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Compute live active price for the selected kit based on toggled items
  const activeSelectedItems = activeKit.items.filter(
    (_, idx) => itemSelections[`${activeKit.id}-${idx}`] !== false
  );

  const activeSumIndividualInINR = activeSelectedItems.reduce(
    (sum, item) => sum + item.unitPriceInINR * item.quantity,
    0
  );

  // If all items selected, apply full bundle price, otherwise apply proportionate bundle discount rate (~15%)
  const discountRate = activeKit.savingsPercentage / 100;
  const computedBundlePriceInINR =
    activeSelectedItems.length === activeKit.items.length
      ? activeKit.bundlePriceInINR
      : Math.round(activeSumIndividualInINR * (1 - discountRate));

  const computedSavingsInINR = Math.max(0, activeSumIndividualInINR - computedBundlePriceInINR);

  const [added, setAdded] = useState(false);

  const handleAddCustomKit = () => {
    // Add each active selected item to the cart
    activeSelectedItems.forEach((item) => {
      // Create cart item representation
      const dummyProd: Product = {
        id: item.productId,
        sku: `SKU-${item.productId.toUpperCase()}`,
        slug: item.productId.replace('prod-', ''),
        name: item.productName,
        category: item.category,
        categoryName: item.category,
        subcategory: 'Starter Kit Essentials',
        tagline: `Part of ${activeKit.name}`,
        description: '',
        features: [],
        specs: {},
        priceInINR: Math.round(item.unitPriceInINR * (1 - discountRate)),
        priceInPaise: Math.round(item.unitPriceInINR * (1 - discountRate)) * 100,
        inStock: true,
        stockCount: 50,
        images: [item.image],
      };
      addToCart(dummyProd, item.quantity);
    });

    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      toggleCart(true);
    }, 1200);
  };

  return (
    <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-settle-text">
          Customize Your Room Starter Kit
        </h1>
        <p className="text-sm sm:text-base text-settle-mutedText leading-relaxed">
          Pick a starting kit below and toggle off any items you already brought from home. We recalculate your bundle savings automatically.
        </p>
      </div>

      {/* Kit Selection Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STARTER_KITS.map((kit) => {
          const isSelected = kit.id === selectedKitId;
          return (
            <button
              key={kit.id}
              onClick={() => handleSelectKit(kit.id)}
              className={`text-left p-6 rounded-3xl border-2 transition-all duration-300 relative flex flex-col justify-between ${isSelected
                ? 'bg-white border-settle-warmOrange shadow-card'
                : 'bg-white/60 border-settle-stone hover:bg-white/90'
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-settle-mutedText uppercase tracking-wider">
                    {kit.categoryTag}
                  </span>
                  {kit.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-settle-warmOrange text-settle-text">
                      {kit.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-xl font-bold text-settle-text mb-1">
                  {kit.name}
                </h3>
                <p className="text-xs text-settle-mutedText line-clamp-2 mb-4">
                  {kit.tagline}
                </p>
              </div>

              <div className="pt-4 border-t border-settle-stone/60 flex items-baseline justify-between">
                <div>
                  <span className="text-xl font-bold text-settle-darkText">
                    {formatINR(kit.bundlePriceInINR)}
                  </span>
                  <span className="text-xs text-settle-mutedText line-through ml-2">
                    {formatINR(kit.individualTotalInINR)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Kit Customization Section */}
      <div
        id="kit-customizer"
        className="bg-white rounded-3xl border border-settle-stone p-6 sm:p-8 shadow-subtle grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-32"
      >
        {/* Left: Interactive Items Checklist */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-settle-stone">
            <div>
              <h2 className="font-serif text-2xl font-bold text-settle-text">
                {activeKit.name} Items ({activeSelectedItems.length} of {activeKit.items.length} Selected)
              </h2>
              <p className="text-xs text-settle-mutedText">
                Uncheck any items you already own or brought from home.
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-settle-sand text-settle-darkText w-fit">
              100% Move-In Ready
            </span>
          </div>

          <div className="space-y-3">
            {activeKit.items.map((item, idx) => {
              const isChecked = itemSelections[`${activeKit.id}-${idx}`] !== false;
              return (
                <div
                  key={idx}
                  onClick={() => toggleItem(activeKit.id, idx)}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 cursor-pointer select-none ${isChecked
                    ? 'bg-[#F8EDEB]/50 border-settle-peachAccent/80 shadow-xs'
                    : 'bg-settle-stone/20 border-settle-stone/50 opacity-60'
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => { }} // Controlled by outer div click
                      className="rounded text-settle-warmOrange focus:ring-settle-warmOrange h-4 w-4 shrink-0"
                    />
                    <img
                      src={item.image}
                      alt={item.productName}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getFallbackImage(item.productName);
                      }}
                      className="w-12 h-12 object-cover rounded-xl bg-white border border-settle-stone/60 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className={`text-xs sm:text-sm font-semibold truncate ${isChecked ? 'text-settle-text' : 'line-through text-settle-mutedText'}`}>
                        {item.productName}
                      </p>
                      <span className="text-[11px] text-settle-mutedText capitalize">
                        Qty: {item.quantity} • {item.category.replace('-', ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs sm:text-sm font-bold text-settle-darkText">
                      {formatINR(item.unitPriceInINR * item.quantity)}
                    </span>
                    <span className="block text-[10px] text-emerald-700 font-medium">
                      Bundle Discounted
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Price Summary & Add Kit CTA */}
        <div className="lg:col-span-4 space-y-6 bg-[#F8EDEB]/60 rounded-2xl p-6 border border-settle-stone h-fit lg:sticky lg:top-32">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-settle-mutedText">
              Bundle Summary
            </span>
            <h3 className="font-serif text-xl font-bold text-settle-text">
              {activeKit.name}
            </h3>
            <p className="text-xs text-settle-mutedText">
              Includes {activeSelectedItems.length} move-in items delivered together.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-settle-stone text-xs">
            <div className="flex justify-between">
              <span className="text-settle-mutedText">Individual Products Value</span>
              <span className="font-semibold line-through text-settle-mutedText">
                {formatINR(activeSumIndividualInINR)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-800 font-semibold">
              <span>Your Bundle Savings</span>
              <span>-{formatINR(computedSavingsInINR)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-settle-mutedText">Delivery</span>
              <span className="text-emerald-700 font-bold uppercase text-[11px]">Free</span>
            </div>
            <div className="flex justify-between text-base font-bold text-settle-darkText pt-2 border-t border-settle-stone">
              <span>Final Kit Total</span>
              <span className="text-xl text-settle-darkText">{formatINR(computedBundlePriceInINR)}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={handleAddCustomKit}
              disabled={activeSelectedItems.length === 0}
              className={`w-full btn-primary py-3.5 text-sm flex items-center justify-center gap-2 shadow-md ${added ? 'bg-emerald-600 text-white' : ''
                }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Kit Added to Basket!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Kit ({activeSelectedItems.length} Items)</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-settle-mutedText text-center flex items-center justify-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Ships in 1 unified eco-friendly box</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
