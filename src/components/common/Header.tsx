import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  Package,
  MapPin,
  HelpCircle,
} from 'lucide-react';
import { useCart } from '../../context/useCart';
import { useAccount } from '../../context/useAccount';
import { AnnouncementBar } from './AnnouncementBar';
import {
  computeAnchoredPopupPosition,
  type AnchoredPopupPosition,
} from '../../lib/dropdownPosition';

export const Header: React.FC = () => {
  const { totalItemCount, toggleCart } = useCart();
  const { profile } = useAccount();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<AnchoredPopupPosition | null>(null);

  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const sortBy = searchParams.get('sort') || 'featured';

  const updateDropdownPosition = useCallback(() => {
    if (!profileTriggerRef.current) return;
    const anchorRect = profileTriggerRef.current.getBoundingClientRect();
    const measuredHeight = profileMenuRef.current?.offsetHeight || 260;
    const nextPos = computeAnchoredPopupPosition({
      anchorRect,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      preferredWidth: 256,
      measuredHeight,
      margin: window.innerWidth < 640 ? 12 : 16,
      gap: 8,
    });
    setDropdownPos(nextPos);
  }, []);

  useLayoutEffect(() => {
    if (!isProfileOpen) {
      return;
    }

    updateDropdownPosition();

    const handleReposition = () => {
      updateDropdownPosition();
    };

    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [isProfileOpen, updateDropdownPosition]);

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      const clickedTrigger = profileTriggerRef.current?.contains(target);
      const clickedMenu = profileMenuRef.current?.contains(target);
      if (!clickedTrigger && !clickedMenu) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
        profileTriggerRef.current?.focus();
      }
    };

    if (isProfileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    const nextParams = new URLSearchParams(location.pathname === '/shop' ? searchParams : undefined);
    if (query) {
      nextParams.set('search', query);
    } else {
      nextParams.delete('search');
    }
    const targetUrl = nextParams.toString() ? `/shop?${nextParams.toString()}` : '/shop';
    navigate(targetUrl);
    setMobileMenuOpen(false);
  };

  const handleSortChange = (newSort: string) => {
    const nextParams = new URLSearchParams(location.pathname === '/shop' ? searchParams : undefined);
    if (newSort === 'featured') {
      nextParams.delete('sort');
    } else {
      nextParams.set('sort', newSort);
    }
    const targetUrl = nextParams.toString() ? `/shop?${nextParams.toString()}` : '/shop';
    if (location.pathname === '/shop') {
      setSearchParams(nextParams);
    } else {
      navigate(targetUrl);
    }
  };

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setIsProfileOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="w-full sticky top-0 z-40 bg-[#F8EDEB]/95 backdrop-blur-md border-b border-settle-stone/70 box-border">
      <AnnouncementBar />

      {/* Full width container spanning 100% of the viewport */}
      <div
        className="w-full box-border"
        style={{
          paddingLeft: 'clamp(16px, 2.5vw, 40px)',
          paddingRight: 'clamp(16px, 2.5vw, 40px)',
        }}
      >
        <div className="w-full flex items-center h-20 gap-2 sm:gap-3 flex-nowrap md:grid md:grid-cols-[auto_auto_auto_auto_minmax(170px,1fr)_auto_auto] lg:grid-cols-[auto_auto_auto_auto_minmax(240px,1fr)_auto_auto] md:gap-3 lg:gap-5 md:items-center">
          {/* Mobile hamburger menu toggle (narrow viewports only) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden shrink-0 p-2 -ml-2 rounded-lg text-settle-text hover:bg-settle-rose/50 transition-colors"
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* 1. SettleIn logo */}
          <Link
            to="/"
            onClick={closeMenus}
            className="shrink-0 flex items-center py-1 group"
          >
            <span className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-settle-text group-hover:text-settle-darkText transition-colors whitespace-nowrap">
              SettleIn
            </span>
          </Link>

          {/* 2. Shop All (Desktop - text link with peach hover and no white box) */}
          <Link
            to="/shop"
            onClick={closeMenus}
            className={`hidden md:inline-flex shrink-0 items-center px-2 lg:px-3 py-2 rounded-lg text-xs lg:text-sm font-medium transition-colors whitespace-nowrap ${
              isActive('/shop')
                ? 'text-settle-darkText font-bold underline underline-offset-4 decoration-settle-warmOrange decoration-2'
                : 'text-settle-text hover:text-settle-darkText hover:bg-settle-rose/30'
            }`}
          >
            Shop All
          </Link>

          {/* 3. Starter Kits (Desktop) */}
          <Link
            to="/starter-kits"
            onClick={closeMenus}
            className={`hidden md:inline-flex shrink-0 items-center px-2.5 lg:px-3 py-2 rounded-lg text-xs lg:text-sm font-medium transition-colors whitespace-nowrap ${
              isActive('/starter-kits')
                ? 'text-settle-darkText font-bold underline underline-offset-4 decoration-settle-warmOrange decoration-2'
                : 'text-settle-text hover:text-settle-darkText hover:bg-settle-rose/30'
            }`}
          >
            Starter Kits
          </Link>

          {/* 4. Moving Guide (Desktop) */}
          <Link
            to="/about"
            onClick={closeMenus}
            className={`hidden md:inline-flex shrink-0 items-center px-2 lg:px-3 py-2 rounded-lg text-xs lg:text-sm font-medium transition-colors whitespace-nowrap ${
              isActive('/about')
                ? 'text-settle-darkText font-bold underline underline-offset-4 decoration-settle-warmOrange decoration-2'
                : 'text-settle-text hover:text-settle-darkText hover:bg-settle-rose/30'
            }`}
          >
            Moving Guide
          </Link>

          {/* 5. Combined Search bar + Sort By pill component */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 md:flex-initial w-full min-w-0 lg:min-w-[240px] relative flex items-center bg-white/90 hover:bg-white focus-within:bg-white border border-settle-stone rounded-full shadow-subtle focus-within:ring-2 focus-within:ring-settle-warmOrange/40 focus-within:border-settle-warmOrange/50 transition-all box-border"
            role="search"
          >
            {/* Search Input on the Left */}
            <div className="flex-1 min-w-0 relative flex items-center">
              <Search className="w-4 h-4 text-settle-mutedText absolute left-3 sm:left-3.5 pointer-events-none shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search towels, bedsheets, lamp..."
                className="w-full pl-8 sm:pl-9 pr-1.5 sm:pr-2 py-2 bg-transparent text-xs sm:text-sm text-settle-text placeholder:text-settle-mutedText focus:outline-none min-w-0"
                aria-label="Search essentials"
              />
            </div>

            {/* Subtle Vertical Divider */}
            <div className="h-4 w-[1px] bg-settle-stone/80 shrink-0 mx-0.5 sm:mx-1" aria-hidden="true" />

            {/* Sort By Label and Dropdown on the Right */}
            <div className="shrink-0 flex items-center gap-1 sm:gap-1.5 pr-2 sm:pr-3 pl-1 text-xs">
              <label
                htmlFor="navbar-sort-by"
                className="hidden sm:inline text-[11px] font-medium text-settle-mutedText whitespace-nowrap cursor-pointer"
              >
                Sort by:
              </label>
              <select
                id="navbar-sort-by"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="bg-transparent text-settle-darkText text-xs font-semibold focus:outline-none cursor-pointer py-1 pr-0.5 sm:pr-1 truncate max-w-[76px] sm:max-w-[110px] lg:max-w-none"
                aria-label="Sort products by"
              >
                <option value="featured">Featured Essentials</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A–Z</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </div>
          </form>

          {/* 6. Profile icon with interactive viewport-safe Portal Dropdown */}
          <div className="relative shrink-0 flex items-center justify-end">
            <button
              ref={profileTriggerRef}
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className={`p-2.5 rounded-full transition-all border ${
                isProfileOpen
                  ? 'bg-white text-settle-darkText border-settle-warmOrange shadow-sm'
                  : 'text-settle-text hover:bg-white/80 border-transparent hover:border-settle-stone'
              }`}
              aria-label="User Account Menu"
              aria-haspopup="menu"
              aria-expanded={isProfileOpen}
            >
              <User className="w-5 h-5" />
            </button>

            {/* Profile Dropdown Menu rendered via Portal to avoid clipping and viewport overflow */}
            {isProfileOpen &&
              typeof document !== 'undefined' &&
              createPortal(
                <div
                  ref={profileMenuRef}
                  style={{
                    position: 'fixed',
                    top: dropdownPos ? `${dropdownPos.top}px` : '88px',
                    left: dropdownPos ? `${dropdownPos.left}px` : '12px',
                    width: dropdownPos ? `${dropdownPos.width}px` : '256px',
                    maxHeight: dropdownPos ? `${dropdownPos.maxHeight}px` : 'calc(100vh - 24px)',
                  }}
                  className="bg-white/95 backdrop-blur-md rounded-2xl shadow-float border border-settle-stone z-[60] flex flex-col overflow-hidden transition-opacity duration-150"
                  role="menu"
                  aria-label="Profile options"
                >
                  {/* User info banner (kept visible when menu items scroll on short screens) */}
                  <div className="px-4 py-2.5 border-b border-settle-stone/60 shrink-0 bg-white/95">
                    <p className="text-xs font-bold text-settle-darkText truncate">
                      {profile.fullName || 'Welcome to SettleIn'}
                    </p>
                    <p className="text-[11px] text-settle-mutedText truncate">
                      {profile.email || 'Your new room, sorted.'}
                    </p>
                  </div>

                  {/* Menu links (vertically scrollable if viewport height is constrained) */}
                  <div className="overflow-y-auto py-1.5 flex-1">
                    <Link
                      to="/account?tab=orders"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-settle-text hover:bg-settle-peachAccent/30 hover:text-settle-darkText transition-colors"
                      role="menuitem"
                    >
                      <Package className="w-4 h-4 text-settle-mutedText shrink-0" />
                      <span>My Orders</span>
                    </Link>

                    <Link
                      to="/account?tab=addresses"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-settle-text hover:bg-settle-peachAccent/30 hover:text-settle-darkText transition-colors"
                      role="menuitem"
                    >
                      <MapPin className="w-4 h-4 text-settle-mutedText shrink-0" />
                      <span>Saved Addresses</span>
                    </Link>

                    <Link
                      to="/account?tab=profile"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-settle-text hover:bg-settle-peachAccent/30 hover:text-settle-darkText transition-colors"
                      role="menuitem"
                    >
                      <User className="w-4 h-4 text-settle-mutedText shrink-0" />
                      <span>Account Settings</span>
                    </Link>

                    <Link
                      to="/faqs"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-settle-text hover:bg-settle-peachAccent/30 hover:text-settle-darkText transition-colors"
                      role="menuitem"
                    >
                      <HelpCircle className="w-4 h-4 text-settle-mutedText shrink-0" />
                      <span>FAQs</span>
                    </Link>
                  </div>
                </div>,
                document.body
              )}
          </div>

          {/* 7. Cart icon with existing item-count badge */}
          <button
            type="button"
            onClick={() => toggleCart(true)}
            className="shrink-0 relative flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 rounded-full bg-settle-warmOrange text-settle-text font-medium text-xs sm:text-sm hover:bg-settle-peachAccent active:scale-95 transition-all shadow-sm whitespace-nowrap"
            aria-label={`Shopping Cart with ${totalItemCount} items`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="w-5 h-5 rounded-full bg-settle-text text-white text-xs font-bold flex items-center justify-center">
              {totalItemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu (narrow viewports only) */}
      {mobileMenuOpen && (
        <div className="md:hidden w-full bg-[#F8EDEB] border-b border-settle-stone px-4 py-4 space-y-2 shadow-lg transition-all duration-200">
          <nav className="flex flex-col space-y-1">
            <Link
              to="/shop"
              onClick={closeMenus}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium ${
                isActive('/shop')
                  ? 'bg-settle-warmOrange/30 text-settle-darkText font-semibold'
                  : 'text-settle-text hover:bg-white/60'
              }`}
            >
              <span>Shop All</span>
            </Link>

            <Link
              to="/starter-kits"
              onClick={closeMenus}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium ${
                isActive('/starter-kits')
                  ? 'bg-settle-warmOrange/30 text-settle-darkText font-semibold'
                  : 'text-settle-text hover:bg-white/60'
              }`}
            >
              <span>Starter Kits</span>
            </Link>

            <Link
              to="/about"
              onClick={closeMenus}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium ${
                isActive('/about')
                  ? 'bg-settle-warmOrange/30 text-settle-darkText font-semibold'
                  : 'text-settle-text hover:bg-white/60'
              }`}
            >
              <span>Moving Guide</span>
            </Link>

            <Link
              to="/faqs"
              onClick={closeMenus}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium ${
                isActive('/faqs')
                  ? 'bg-settle-warmOrange/30 text-settle-darkText font-semibold'
                  : 'text-settle-text hover:bg-white/60'
              }`}
            >
              <span>FAQs</span>
            </Link>

            {/* Mobile Sorting Option */}
            <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/60 border border-settle-stone/50 text-xs">
              <span className="font-semibold text-settle-darkText">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  handleSortChange(e.target.value);
                  setMobileMenuOpen(false);
                }}
                className="bg-transparent text-settle-darkText text-xs font-semibold focus:outline-none cursor-pointer"
                aria-label="Mobile sort products by"
              >
                <option value="featured">Featured Essentials</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A–Z</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </div>

            <div className="border-t border-settle-stone/60 my-1 pt-1" />

            <Link
              to="/account"
              onClick={closeMenus}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-settle-text hover:bg-white/60"
            >
              <User className="w-4 h-4" />
              <span>
                {profile.fullName ? `Account (${profile.fullName.split(' ')[0]})` : 'My Account'}
              </span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
