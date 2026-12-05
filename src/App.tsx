import React, { useEffect, useRef } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';
import { AccountProvider } from './context/AccountContext';
import { CartProvider } from './context/CartContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { smoothScrollToElement, smoothScrollToTop } from './lib/scroll';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { StarterKitsPage } from './pages/StarterKitsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { AccountPage } from './pages/AccountPage';
import { AboutPage } from './pages/AboutPage';
import {
  PrivacyPolicyPage,
  TermsOfServicePage,
  ShippingPolicyPage,
  CancellationRefundPage,
  ContactPage,
} from './pages/PolicyPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { FaqSection } from './components/storefront/FaqSection';

const ScrollToTop: React.FC = () => {
  const { pathname, search, hash, key } = useLocation();
  const prevLocationRef = useRef<{ pathname: string; search: string; hash: string } | null>(null);

  // Intercept raw same-page anchor links (<a href="#section">) so sticky offsets & reduced-motion apply
  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref === '#') return;

      const sectionId = rawHref.slice(1);
      if (document.getElementById(sectionId)) {
        event.preventDefault();
        smoothScrollToElement(sectionId);
        if (window.location.hash !== rawHref) {
          window.history.replaceState(null, '', rawHref);
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, []);

  useEffect(() => {
    const prev = prevLocationRef.current;
    prevLocationRef.current = { pathname, search, hash };

    if (hash) {
      let frameId = 0;
      const attemptScroll = () => {
        if (!smoothScrollToElement(hash)) {
          if (!document.getElementById(hash.replace(/^#/, ''))) {
            smoothScrollToTop();
          }
        }
      };

      if (typeof window.requestAnimationFrame === 'function') {
        frameId = window.requestAnimationFrame(attemptScroll);
        return () => window.cancelAnimationFrame(frameId);
      }
      attemptScroll();
      return;
    }

    // Preserve initial load scroll position when opening directly without a hash
    if (!prev) {
      return;
    }

    // Handle /shop category or search parameter navigation cleanly
    if (pathname === '/shop' && prev.pathname === '/shop' && search !== prev.search) {
      const nextParams = new URLSearchParams(search);
      const prevParams = new URLSearchParams(prev.search);
      if (
        nextParams.get('category') !== prevParams.get('category') ||
        nextParams.get('search') !== prevParams.get('search')
      ) {
        smoothScrollToElement('shop-catalog');
      }
      return;
    }

    if (pathname === '/shop') {
      const nextParams = new URLSearchParams(search);
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      if (nextParams.get('category') && isMobile) {
        let frameId = 0;
        const scrollCatalog = () => {
          if (!smoothScrollToElement('shop-catalog')) {
            smoothScrollToTop();
          }
        };
        if (typeof window.requestAnimationFrame === 'function') {
          frameId = window.requestAnimationFrame(scrollCatalog);
          return () => window.cancelAnimationFrame(frameId);
        }
        scrollCatalog();
        return;
      }
    }

    smoothScrollToTop();
  }, [pathname, search, hash, key]);

  return null;
};

const StoreShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8EDEB] text-[#59443F] font-sans selection:bg-[#FEC89A] selection:text-[#59443F]">
      <Header />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export const AppRoutes: React.FC = () => {
  return (
    <StoreShell>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/starter-kits" element={<StarterKitsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/faqs"
          element={
            <div className="py-12">
              <FaqSection />
            </div>
          }
        />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />
        <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
        <Route path="/cancellation-refund-policy" element={<CancellationRefundPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </StoreShell>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AccountProvider>
        <CartProvider>
          <Router>
            <AppRoutes />
          </Router>
        </CartProvider>
      </AccountProvider>
    </ErrorBoundary>
  );
};

export default App;
