import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { AccountProvider } from '../context/AccountContext';
import { CartProvider } from '../context/CartContext';
import {
  smoothScrollToTop,
  smoothScrollToElement,
  getStickyHeaderOffset,
} from '../lib/scroll';

describe('Smooth Scrolling & Sticky Header Offset', () => {
  const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');

  const setMockScrollY = (y: number) => {
    Object.defineProperty(window, 'scrollY', {
      value: y,
      writable: true,
      configurable: true,
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    setMockScrollY(0);
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));
  });

  afterEach(() => {
    if (originalScrollY) {
      Object.defineProperty(window, 'scrollY', originalScrollY);
    }
  });

  it('smoothly scrolls DOWN to lower sections and UP to higher sections below sticky header', () => {
    const header = document.createElement('header');
    header.getBoundingClientRect = () => ({ height: 116 } as DOMRect);
    document.body.appendChild(header);

    const lowerSection = document.createElement('section');
    lowerSection.id = 'lower-section';
    lowerSection.getBoundingClientRect = () =>
      ({ top: 900, bottom: 1300, height: 400 } as DOMRect);
    document.body.appendChild(lowerSection);

    expect(getStickyHeaderOffset(16)).toBe(132);

    // Scroll DOWN from Y=100 to element at viewport top=900
    setMockScrollY(100);
    expect(smoothScrollToElement('lower-section', 16)).toBe(true);
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 100 + 900 - 132,
      left: 0,
      behavior: 'smooth',
    });

    // Scroll UP from Y=900 to element above sticky header (viewport top=-250)
    vi.clearAllMocks();
    setMockScrollY(900);
    lowerSection.getBoundingClientRect = () =>
      ({ top: -250, bottom: 150, height: 400 } as DOMRect);
    expect(smoothScrollToElement('lower-section', 16)).toBe(true);
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 900 - 250 - 132,
      left: 0,
      behavior: 'smooth',
    });

    header.remove();
    lowerSection.remove();
  });

  it('does not unnecessarily scroll when destination or page top is already visible', () => {
    // Already at top
    setMockScrollY(0);
    expect(smoothScrollToTop()).toBe(false);
    expect(window.scrollTo).not.toHaveBeenCalled();

    // Destination already fully visible below sticky header
    const header = document.createElement('header');
    header.getBoundingClientRect = () => ({ height: 116 } as DOMRect);
    document.body.appendChild(header);

    const visibleSection = document.createElement('section');
    visibleSection.id = 'visible-section';
    visibleSection.getBoundingClientRect = () =>
      ({ top: 160, bottom: 520, height: 360 } as DOMRect);
    document.body.appendChild(visibleSection);

    expect(smoothScrollToElement('visible-section', 16)).toBe(false);
    expect(window.scrollTo).not.toHaveBeenCalled();

    header.remove();
    visibleSection.remove();
  });

  it('uses smooth behavior by default and auto when prefers-reduced-motion is enabled', () => {
    setMockScrollY(500);
    expect(smoothScrollToTop()).toBe(true);
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });

    vi.clearAllMocks();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    expect(smoothScrollToTop()).toBe(true);
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: 'auto',
    });
  });

  it('smoothly scrolls to top on navigation and handles repeated link clicks when scrolled down', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <AccountProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AccountProvider>
      </MemoryRouter>
    );

    expect(document.getElementById('categories')).toBeInTheDocument();
    expect(document.getElementById('bestsellers')).toBeInTheDocument();
    expect(document.getElementById('starter-kits')).toBeInTheDocument();
    expect(document.getElementById('essentials')).toBeInTheDocument();
    expect(document.getElementById('moving-in')).toBeInTheDocument();
    expect(document.getElementById('benefits')).toBeInTheDocument();
    expect(document.getElementById('faqs')).toBeInTheDocument();

    setMockScrollY(480);
    await user.click(screen.getByRole('link', { name: /Shop All/i }));

    expect(
      screen.getByRole('heading', { level: 1, name: /Room & Move-In Essentials Catalog/i })
    ).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });

    // Simulate scrolling down on /shop and clicking Shop All a second time
    vi.clearAllMocks();
    setMockScrollY(650);
    await user.click(screen.getByRole('link', { name: /Shop All/i }));
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  });

  it('intercepts same-page hash anchors cleanly without page jump and ignores Add to Basket', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <AccountProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AccountProvider>
      </MemoryRouter>
    );

    const faqsEl = document.getElementById('faqs')!;
    faqsEl.getBoundingClientRect = () =>
      ({ top: 1400, bottom: 2000, height: 600 } as DOMRect);

    const anchor = document.createElement('a');
    anchor.href = '#faqs';
    anchor.textContent = 'Jump to FAQs';
    document.body.appendChild(anchor);

    vi.clearAllMocks();
    await user.click(anchor);
    expect(window.scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: 'smooth' })
    );
    anchor.remove();

    // Functional action buttons must NOT trigger page scroll
    vi.clearAllMocks();
    const addButtons = screen.getAllByRole('button', { name: /Add/i });
    await user.click(addButtons[0]);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('expands selected category and smoothly scrolls to catalog when switching footer categories on /shop', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/shop?category=bedding-comfort']}>
        <AccountProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AccountProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: /Bedding & Comfort/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    setMockScrollY(950);
    const shopCatalog = document.getElementById('shop-catalog')!;
    shopCatalog.getBoundingClientRect = () =>
      ({ top: -700, bottom: 100, height: 800 } as DOMRect);

    vi.clearAllMocks();
    const footerDiningLinks = screen.getAllByRole('link', { name: /Dining & Kitchen/i });
    await user.click(footerDiningLinks[footerDiningLinks.length - 1]);

    expect(screen.getByRole('button', { name: /Dining & Kitchen/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(window.scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: 'smooth' })
    );
  });
});
