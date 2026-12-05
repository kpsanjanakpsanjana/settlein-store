import { describe, it, expect } from 'vitest';
import { screen, fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { AccountContext, type AccountContextType } from '../context/useAccount';
import { CartProvider } from '../context/CartContext';
import { renderWithProviders } from './test-utils';
import { computeAnchoredPopupPosition } from '../lib/dropdownPosition';

describe('Header Component', () => {
  it('renders the brand title linking to homepage', () => {
    renderWithProviders(<Header />);

    const brandLink = screen.getByRole('link', { name: /SettleIn/i });
    expect(brandLink).toBeInTheDocument();
    expect(brandLink).toHaveAttribute('href', '/');
  });

  it('renders primary desktop navigation links (Shop All, Starter Kits, Moving Guide) and excludes FAQs and Test Admin', () => {
    renderWithProviders(<Header />);

    expect(screen.getByRole('link', { name: /Shop All/i })).toHaveAttribute('href', '/shop');
    expect(screen.getByRole('link', { name: /Starter Kits/i })).toHaveAttribute('href', '/starter-kits');
    expect(screen.queryByText(/Save up to 20%/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Moving Guide/i })).toHaveAttribute('href', '/about');

    // FAQs must not be in primary desktop navigation
    // (It should only appear inside the profile dropdown or mobile drawer)
    expect(screen.queryByRole('link', { name: /^FAQs$/i })).not.toBeInTheDocument();

    // Test Admin button must be completely removed
    expect(screen.queryByText(/Test Admin/i)).not.toBeInTheDocument();
  });

  it('renders the cart button with item count badge', () => {
    renderWithProviders(<Header />);

    const cartButton = screen.getByRole('button', { name: /Shopping Cart with 0 items/i });
    expect(cartButton).toBeInTheDocument();
    expect(cartButton).toHaveTextContent('0');
  });

  it('allows user to type into the search bar', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const searchInput = screen.getByPlaceholderText(/Search towels, bedsheets, lamp.../i);
    expect(searchInput).toBeInTheDocument();

    await user.type(searchInput, 'pillow');
    expect(searchInput).toHaveValue('pillow');
  });

  it('opens and closes the profile dropdown menu without login or sign-out links', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const profileButton = screen.getByRole('button', { name: /User Account Menu/i });
    expect(profileButton).toBeInTheDocument();

    // Initially closed
    expect(screen.queryByRole('menu', { name: /Profile options/i })).not.toBeInTheDocument();

    // Click to open
    await user.click(profileButton);
    expect(screen.getByRole('menu', { name: /Profile options/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /My Orders/i })).toHaveAttribute('href', '/account?tab=orders');
    expect(screen.getByRole('menuitem', { name: /Saved Addresses/i })).toHaveAttribute('href', '/account?tab=addresses');
    expect(screen.getByRole('menuitem', { name: /Account Settings/i })).toHaveAttribute('href', '/account?tab=profile');
    expect(screen.getByRole('menuitem', { name: /FAQs/i })).toHaveAttribute('href', '/faqs');
    expect(screen.queryByRole('menuitem', { name: /Sign In/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: /Sign Out/i })).not.toBeInTheDocument();

    // Press Escape to close
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: /Profile options/i })).not.toBeInTheDocument();
  });

  it('displays saved customer name in the profile dropdown header when configured', async () => {
    const user = userEvent.setup();
    const mockAccount: AccountContextType = {
      profile: {
        email: 'member@example.com',
        fullName: 'Test User',
      },
      savedAddresses: [],
      orders: [],
      updateProfile: () => {},
      saveAddress: () => {},
      removeAddress: () => {},
      addOrder: () => {},
    };

    render(
      <MemoryRouter>
        <AccountContext.Provider value={mockAccount}>
          <CartProvider>
            <Header />
          </CartProvider>
        </AccountContext.Provider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /User Account Menu/i }));
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('member@example.com')).toBeInTheDocument();
  });

  it('renders Sort By dropdown inside the search bar area with all options', () => {
    renderWithProviders(<Header />);

    const sortSelect = screen.getByRole('combobox', { name: /Sort products by/i });
    expect(sortSelect).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Featured Essentials/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Price: Low to High/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Price: High to Low/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Name: A–Z/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Biggest Discount/i })).toBeInTheDocument();
  });

  it('renders Shop All as a clean text navigation link without a white background box', () => {
    renderWithProviders(<Header />);

    const shopAllLink = screen.getByRole('link', { name: /Shop All/i });
    expect(shopAllLink).toBeInTheDocument();
    // Verify no white background button box
    expect(shopAllLink.className).not.toContain('bg-white/70');
    expect(shopAllLink.className).not.toContain('shadow-sm');
  });

  it('toggles mobile menu when clicking the mobile menu button', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const menuButton = screen.getByRole('button', { name: /Toggle mobile menu/i });
    expect(menuButton).toBeInTheDocument();

    // Mobile nav drawer is initially closed
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    // Click to open
    await user.click(menuButton);
    const mobileNav = screen.getByRole('navigation');
    expect(mobileNav).toBeInTheDocument();

    // Click to close
    await user.click(menuButton);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('keeps profile dropdown open on inside interaction and closes on re-click or outside click', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const profileButton = screen.getByRole('button', { name: /User Account Menu/i });
    await user.click(profileButton);

    const menu = screen.getByRole('menu', { name: /Profile options/i });
    expect(menu).toBeInTheDocument();
    expect(menu.style.position).toBe('fixed');
    expect(screen.getByText('Welcome to SettleIn')).toBeInTheDocument();
    expect(screen.getByText('Your new room, sorted.')).toBeInTheDocument();

    // Clicking inside the header banner of the dropdown must NOT close it
    await user.click(screen.getByText('Welcome to SettleIn'));
    expect(screen.getByRole('menu', { name: /Profile options/i })).toBeInTheDocument();

    // Clicking outside closes it
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu', { name: /Profile options/i })).not.toBeInTheDocument();

    // Clicking icon opens and clicking icon again closes it
    await user.click(profileButton);
    expect(screen.getByRole('menu', { name: /Profile options/i })).toBeInTheDocument();
    await user.click(profileButton);
    expect(screen.queryByRole('menu', { name: /Profile options/i })).not.toBeInTheDocument();
  });

  it('computes viewport-safe dropdown coordinates for desktop, tablet, mobile, and short viewports', () => {
    // Desktop: right-aligned to profile icon
    const desktopPos = computeAnchoredPopupPosition({
      anchorRect: { top: 60, bottom: 100, left: 1200, right: 1240 },
      viewportWidth: 1440,
      viewportHeight: 900,
    });
    expect(desktopPos.left).toBe(1240 - 256);
    expect(desktopPos.top).toBe(108);
    expect(desktopPos.width).toBe(256);
    expect(desktopPos.left + desktopPos.width).toBeLessThanOrEqual(1440 - 12);

    // Tablet: clamped if trigger is pushed near right edge
    const tabletPos = computeAnchoredPopupPosition({
      anchorRect: { top: 60, bottom: 100, left: 724, right: 764 },
      viewportWidth: 768,
      viewportHeight: 1024,
      margin: 16,
    });
    expect(tabletPos.left).toBeGreaterThanOrEqual(16);
    expect(tabletPos.left + tabletPos.width).toBeLessThanOrEqual(768 - 16);

    // Mobile narrow viewport (320px) & trigger near left edge: clamped inside both margins
    const mobilePos = computeAnchoredPopupPosition({
      anchorRect: { top: 60, bottom: 100, left: 160, right: 200 },
      viewportWidth: 320,
      viewportHeight: 568,
      margin: 12,
    });
    expect(mobilePos.left).toBeGreaterThanOrEqual(12);
    expect(mobilePos.left + mobilePos.width).toBeLessThanOrEqual(320 - 12);

    // Short landscape mobile viewport: caps maxHeight inside remaining height
    const shortPos = computeAnchoredPopupPosition({
      anchorRect: { top: 60, bottom: 100, left: 480, right: 520 },
      viewportWidth: 667,
      viewportHeight: 300,
      measuredHeight: 280,
      margin: 12,
      gap: 8,
    });
    expect(shortPos.top + shortPos.maxHeight).toBeLessThanOrEqual(300 - 12);
  });
});
