import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Check,
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Plus,
  Minus,
  Sparkles,
} from 'lucide-react';
import { DEMO_PRODUCTS } from '../data/products';
import { useCart } from '../context/useCart';
import { formatINR, getFallbackImage } from '../lib/utils';
import { ProductCard } from '../components/storefront/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const product = DEMO_PRODUCTS.find((p) => p.slug === slug);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="py-20 max-w-md mx-auto text-center px-4 space-y-4">
        <h2 className="font-serif text-2xl font-bold text-settle-text">Product Not Found</h2>
        <p className="text-sm text-settle-mutedText">
          The requested room essential does not exist or has been moved.
        </p>
        <Link to="/shop" className="btn-primary text-xs py-2.5">
          Back to Essentials Catalog
        </Link>
      </div>
    );
  }

  const relatedProducts = DEMO_PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 3);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/checkout');
  };

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-settle-mutedText flex-wrap">
        <Link to="/" className="hover:text-settle-text transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-settle-text transition-colors">
          Shop
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          to={`/shop?category=${product.category}`}
          className="hover:text-settle-text transition-colors"
        >
          {product.categoryName}
        </Link>
        {product.subcategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              to={`/shop?category=${product.category}&subcategory=${encodeURIComponent(product.subcategory)}`}
              className="hover:text-settle-text transition-colors"
            >
              {product.subcategory}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-settle-darkText font-medium truncate max-w-[200px]">
          {product.name}
        </span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-settle-stone shadow-subtle">
            <img
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={product.name}
              onError={(e) => {
                (e.target as HTMLImageElement).src = getFallbackImage(product.name);
              }}
              className="w-full h-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full bg-settle-warmOrange text-settle-text shadow-sm uppercase tracking-wide">
                {product.badge}
              </span>
            )}
          </div>

          {/* Thumbnails if multiple images exist */}
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImageIdx === idx
                      ? 'border-settle-warmOrange shadow-sm'
                      : 'border-settle-stone opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = getFallbackImage(product.name);
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Purchase Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-settle-darkText bg-settle-sand/70 px-3 py-1 rounded-full inline-block">
                {product.categoryName}
              </span>
              {product.subcategory && (
                <span className="text-xs font-medium text-settle-text bg-settle-rose/40 px-2.5 py-1 rounded-full inline-block">
                  {product.subcategory}
                </span>
              )}
              {product.sku && (
                <span className="text-[10px] font-mono text-settle-mutedText bg-white/70 px-2 py-0.5 rounded border border-settle-stone">
                  {product.sku}
                </span>
              )}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-settle-mutedText font-medium">
              {product.tagline}
            </p>
          </div>

          {/* Pricing */}
          <div className="bg-white/80 rounded-2xl p-4 border border-settle-stone flex items-baseline justify-between">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-settle-darkText">
                  {formatINR(product.priceInINR)}
                </span>
                {product.originalPriceInINR && product.originalPriceInINR > product.priceInINR && (
                  <span className="text-base text-settle-mutedText line-through">
                    {formatINR(product.originalPriceInINR)}
                  </span>
                )}
                {product.discountPercentage && product.discountPercentage > 0 && (
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {product.discountPercentage}% OFF
                  </span>
                )}
              </div>
              <p className="text-xs text-settle-mutedText mt-1">
                Inclusive of all taxes. Free delivery on orders above ₹999.
              </p>
            </div>

            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{product.inStock ? `${product.stockCount} in stock` : 'Out of Stock'}</span>
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-settle-darkText">
              Product Description
            </h3>
            <p className="text-sm text-settle-text/90 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Features Checklist */}
          {product.features && product.features.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-settle-darkText">
                Key Highlights
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-settle-text">
                {product.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white/60 p-2.5 rounded-xl border border-settle-stone/50">
                    <Sparkles className="w-3.5 h-3.5 text-settle-warmOrange shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quantity and Actions */}
          <div className="space-y-4 pt-4 border-t border-settle-stone">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-settle-darkText">
                Quantity:
              </span>
              <div className="flex items-center border border-settle-stone rounded-xl bg-white overflow-hidden shadow-sm">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2.5 hover:bg-settle-rose/50 text-settle-text transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-bold text-settle-text">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stockCount, quantity + 1))}
                  disabled={quantity >= product.stockCount}
                  className="p-2.5 hover:bg-settle-rose/50 text-settle-text disabled:opacity-30 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-xs text-settle-mutedText">
                Total: <strong className="text-settle-darkText">{formatINR(product.priceInINR * quantity)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className={`btn-primary py-3.5 text-sm flex items-center justify-center gap-2 shadow-md ${
                  added ? 'bg-emerald-600 text-white' : ''
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Basket</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Basket</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!product.inStock}
                className="btn-secondary py-3.5 text-sm flex items-center justify-center gap-2"
              >
                <span>Instant Checkout</span>
              </button>
            </div>
          </div>

          {/* Delivery & Trust Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-settle-stone text-center">
            <div className="bg-white/60 p-3 rounded-2xl border border-settle-stone/60">
              <Truck className="w-4 h-4 text-settle-warmOrange mx-auto mb-1" />
              <p className="text-[11px] font-bold text-settle-text">Doorstep Delivery</p>
              <p className="text-[10px] text-settle-mutedText">Direct gate drop</p>
            </div>
            <div className="bg-white/60 p-3 rounded-2xl border border-settle-stone/60">
              <ShieldCheck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-settle-text">COD Available</p>
              <p className="text-[10px] text-settle-mutedText">Pay on delivery</p>
            </div>
            <div className="bg-white/60 p-3 rounded-2xl border border-settle-stone/60">
              <RotateCcw className="w-4 h-4 text-settle-text mx-auto mb-1" />
              <p className="text-[11px] font-bold text-settle-text">7-Day Return</p>
              <p className="text-[10px] text-settle-mutedText">Prompt replacement</p>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Specifications */}
      {product.specs && Object.keys(product.specs).length > 0 && (
        <div id="specifications" className="bg-white/80 rounded-3xl p-6 sm:p-8 border border-settle-stone space-y-4 scroll-mt-32">
          <h2 className="font-serif text-2xl font-bold text-settle-text">
            Technical Specifications & Room Fit
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
            {Object.entries(product.specs).map(([key, val]) => (
              <div key={key} className="bg-[#F8EDEB]/60 p-4 rounded-2xl border border-settle-stone/60">
                <span className="text-[11px] font-bold text-settle-mutedText uppercase tracking-wider block mb-1">
                  {key}
                </span>
                <span className="text-sm font-semibold text-settle-text">{val}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Category Products */}
      {relatedProducts.length > 0 && (
        <div id="related-products" className="space-y-6 pt-6 scroll-mt-32">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-settle-text">
              Frequently Bought Together in {product.categoryName}
            </h2>
            <Link
              to={`/shop?category=${product.category}`}
              className="text-xs font-semibold text-settle-text hover:underline"
            >
              View category
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
