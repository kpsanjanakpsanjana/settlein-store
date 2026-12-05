import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronRight, Check, X, RotateCcw } from 'lucide-react';
import { CATEGORIES, DEMO_PRODUCTS } from '../data/products';
import { ProductCard } from '../components/storefront/ProductCard';
import type { CategoryInfo } from '../types';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc' | 'discount';

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Optional category & subcategory params from URL (e.g. from category cards or breadcrumbs)
  const catParam = searchParams.get('category');
  const subcatParam = searchParams.get('subcategory');
  const [lastSyncedUrlFilter, setLastSyncedUrlFilter] = useState<string>(
    `${catParam || ''}::${subcatParam || ''}`
  );

  // Multi-category subcategory selection map: { [categoryId]: string[] }
  const [selectedSubcategories, setSelectedSubcategories] = useState<Record<string, string[]>>(() => {
    if (catParam && catParam !== 'all' && subcatParam) {
      return { [catParam]: [subcatParam] };
    }
    return {};
  });

  // Accordion expanded state for each main category (allows multiple expanded)
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    if (catParam && catParam !== 'all') {
      return { [catParam]: true };
    }
    return {};
  });

  // Sync accordion expansion and optional subcategory when URL params change during render
  const urlFilterKey = `${catParam || ''}::${subcatParam || ''}`;
  if (urlFilterKey !== lastSyncedUrlFilter) {
    setLastSyncedUrlFilter(urlFilterKey);
    if (catParam && catParam !== 'all') {
      setExpandedCategories((prev) => ({
        ...prev,
        [catParam]: true,
      }));
      if (subcatParam) {
        setSelectedSubcategories({ [catParam]: [subcatParam] });
      }
    }
  }

  // Search & Sorting from URL searchParams
  const searchTerm = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') as SortOption | null;
  const sortBy: SortOption =
    sortParam && ['featured', 'price-asc', 'price-desc', 'name-asc', 'discount'].includes(sortParam)
      ? sortParam
      : 'featured';

  // Flattened list of all active selected subcategories across all categories
  const allActiveSubcategories = useMemo(() => {
    return Object.values(selectedSubcategories).flat();
  }, [selectedSubcategories]);

  // Toggle category expanded / collapsed state
  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  // Toggle subcategory selection
  const handleToggleSubcategory = (categoryId: string, subcat: string) => {
    setSelectedSubcategories((prev) => {
      const current = prev[categoryId] || [];
      const updated = current.includes(subcat)
        ? current.filter((s) => s !== subcat)
        : [...current, subcat];

      const next = { ...prev };
      if (updated.length > 0) {
        next[categoryId] = updated;
      } else {
        delete next[categoryId];
      }
      return next;
    });
  };

  // Clear all selections across every category
  const handleClearAllSelections = () => {
    setSelectedSubcategories({});
    if (catParam) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('category');
      nextParams.delete('subcategory');
      setSearchParams(nextParams);
    }
  };

  // Remove a single active subcategory chip
  const handleRemoveSingleSubcategory = (subcatToRemove: string) => {
    setSelectedSubcategories((prev) => {
      const next: Record<string, string[]> = {};
      Object.entries(prev).forEach(([catId, subcats]) => {
        const remaining = subcats.filter((s) => s !== subcatToRemove);
        if (remaining.length > 0) {
          next[catId] = remaining;
        }
      });
      return next;
    });
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return DEMO_PRODUCTS.filter((product) => {
      // 1. If any subcategories are selected across any categories:
      if (allActiveSubcategories.length > 0) {
        if (!product.subcategory || !allActiveSubcategories.includes(product.subcategory)) {
          return false;
        }
      } else if (catParam && catParam !== 'all') {
        // Fallback: If URL has category param and no subcategories are selected yet
        if (
          product.category !== catParam &&
          !(catParam === 'first-aid-care' && product.category === 'first-aid-wellness') &&
          !(catParam === 'first-aid-wellness' && product.category === 'first-aid-care')
        ) {
          return false;
        }
      }

      // 2. Search term filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        const matchesCat = product.categoryName.toLowerCase().includes(query);
        const matchesSubcat = product.subcategory ? product.subcategory.toLowerCase().includes(query) : false;
        const matchesTags = product.tags ? product.tags.some((t) => t.toLowerCase().includes(query)) : false;
        if (!matchesName && !matchesDesc && !matchesCat && !matchesSubcat && !matchesTags) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceInINR - b.priceInINR;
      if (sortBy === 'price-desc') return b.priceInINR - a.priceInINR;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'discount') return (b.discountPercentage || 0) - (a.discountPercentage || 0);
      return 0; // 'featured' retains natural priority
    });
  }, [allActiveSubcategories, catParam, searchTerm, sortBy]);

  return (
    <div
      className="w-full box-border py-8 md:py-12"
      style={{
        paddingLeft: 'clamp(16px, 2.5vw, 40px)',
        paddingRight: 'clamp(16px, 2.5vw, 40px)',
      }}
    >
      {/* Centered Page Header Section */}
      <div className="mb-8 text-center max-w-[800px] mx-auto space-y-3">
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#59443F] tracking-tight">
          Room & Move-In Essentials Catalog
        </h1>
        <p className="text-sm sm:text-base text-settle-mutedText leading-relaxed mx-auto max-w-xl">
          Carefully selected items verified to withstand everyday wear-and-tear. No cheap plastic or fragile hardware.
        </p>
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr] gap-6 lg:gap-8 items-start">
        {/* Accordion Categories Filter Sidebar */}
        <aside
          className="w-full bg-white/90 rounded-2xl p-4 sm:p-5 border border-[#ECE4DB] shadow-subtle md:sticky md:top-32"
          aria-label="Categories filter"
        >
          <div className="pb-3 mb-2 border-b border-[#ECE4DB]">
            <h2 className="font-serif font-bold text-base text-[#59443F]">
              Categories
            </h2>
          </div>

          {/* Expandable Category Accordion Rows */}
          <div className="divide-y divide-[#ECE4DB]">
            {CATEGORIES.map((cat: CategoryInfo) => {
              const isExpanded = !!expandedCategories[cat.id];
              const selectedInCat = selectedSubcategories[cat.id] || [];

              return (
                <div key={cat.id} className="py-1">
                  {/* Category Heading Button: chevron on left, category name, clickable full row */}
                  <button
                    id={`category-${cat.id}`}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`subcat-list-${cat.id}`}
                    className="w-full group text-left py-2.5 px-1.5 rounded-xl transition-colors flex items-center gap-2.5 hover:bg-[#F8EDEB]/60 cursor-pointer scroll-mt-32"
                  >
                    {/* Small chevron on the left with subtle transition */}
                    <ChevronRight
                      className={`w-4 h-4 text-[#59443F]/70 group-hover:text-[#59443F] shrink-0 transition-transform duration-200 ${
                        isExpanded ? 'rotate-90' : ''
                      }`}
                      aria-hidden="true"
                    />

                    <span className="text-xs sm:text-sm font-semibold text-[#59443F] truncate">
                      {cat.name}
                    </span>
                  </button>

                  {/* Expanded Subcategories: displayed immediately below, indented slightly */}
                  {isExpanded && (
                    <div
                      id={`subcat-list-${cat.id}`}
                      role="group"
                      aria-label={`${cat.name} subcategories`}
                      className="pl-6 sm:pl-7 pr-1 py-1.5 space-y-1 pb-2"
                    >
                      {cat.subcategories.map((subcat) => {
                        const isSelected = selectedInCat.includes(subcat);

                        return (
                          <button
                            key={subcat}
                            type="button"
                            role="checkbox"
                            aria-checked={isSelected}
                            onClick={() => handleToggleSubcategory(cat.id, subcat)}
                            className={`w-full flex items-center gap-2.5 py-1.5 px-2 rounded-lg text-left transition-colors cursor-pointer group ${
                              isSelected ? 'bg-[#FEC5BB]/20' : 'hover:bg-[#F8EDEB]/50'
                            }`}
                          >
                            {/* Circular checkbox indicator */}
                            <div
                              className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center transition-all ${
                                isSelected
                                  ? 'bg-[#FEC5BB] border border-[#FEC89A] text-[#59443F] shadow-xs'
                                  : 'border border-[#ECE4DB] bg-white group-hover:border-[#FEC89A]'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </div>

                            <span
                              className={`text-xs sm:text-sm leading-tight transition-colors ${
                                isSelected
                                  ? 'font-semibold text-[#59443F]'
                                  : 'font-normal text-[#59443F]/85 group-hover:text-[#59443F]'
                              }`}
                            >
                              {subcat}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Small, unobtrusive Clear action near bottom (only appears when at least one subcategory is selected) */}
          {allActiveSubcategories.length > 0 && (
            <div className="pt-3 mt-2 border-t border-[#ECE4DB] flex justify-end">
              <button
                type="button"
                onClick={handleClearAllSelections}
                className="text-xs font-medium text-[#59443F]/70 hover:text-[#59443F] underline transition-colors cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}
        </aside>

        {/* Product Grid Area */}
        <main id="shop-catalog" className="min-w-0 w-full space-y-5 scroll-mt-32">
          {/* Active Subcategory Filters Chips */}
          {allActiveSubcategories.length > 0 && (
            <div
              data-testid="active-filter-chips"
              className="bg-white/70 rounded-2xl p-3 border border-[#ECE4DB] flex flex-wrap items-center gap-2"
            >
              <span className="text-xs font-semibold text-settle-mutedText mr-1">
                Active filters:
              </span>
              {allActiveSubcategories.map((subcat) => (
                <span
                  key={subcat}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FFD7BA]/30 text-[#59443F] border border-[#FEC89A]/50 shadow-xs"
                >
                  <span>{subcat}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSingleSubcategory(subcat)}
                    aria-label={`Remove ${subcat} filter`}
                    className="p-0.5 rounded-full hover:bg-[#59443F]/10 text-[#59443F]/70 hover:text-[#59443F] transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={handleClearAllSelections}
                className="text-xs font-semibold text-settle-mutedText hover:text-[#59443F] underline ml-auto transition-colors"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Active Results Summary */}
          <div className="flex items-center justify-between text-xs text-settle-mutedText px-1">
            <span data-testid="shop-results-count">
              Showing <strong className="text-settle-darkText">{filteredProducts.length}</strong> items
              {allActiveSubcategories.length > 0 && (
                <span data-testid="shop-filtered-subcategories">
                  {' '}filtered by{' '}
                  <strong className="text-settle-darkText">
                    {allActiveSubcategories.length}
                  </strong>{' '}
                  {allActiveSubcategories.length === 1 ? 'subcategory' : 'subcategories'}
                </span>
              )}
              {searchTerm.trim() && (
                <span>
                  {' '}matching &ldquo;
                  <strong className="text-settle-darkText">{searchTerm}</strong>&rdquo;
                </span>
              )}
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white/80 rounded-3xl p-12 text-center border border-settle-stone space-y-4">
              <h3 className="font-serif text-xl font-bold text-[#59443F]">
                No matching items found
              </h3>
              <p className="text-xs sm:text-sm text-settle-mutedText max-w-sm mx-auto">
                We couldn&apos;t find any items matching your selected criteria. Try adjusting your subcategories or search query.
              </p>
              <button
                type="button"
                onClick={handleClearAllSelections}
                className="btn-secondary text-xs px-5 py-2.5 inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
