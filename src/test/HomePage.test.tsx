import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { AppRoutes } from '../App';
import { AccountProvider } from '../context/AccountContext';
import { CartProvider } from '../context/CartContext';
import { renderWithProviders } from './test-utils';

describe('HomePage Component', () => {
  it('renders the hero section headline and value proposition', () => {
    renderWithProviders(<HomePage />);

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent(/Your new room,\s*sorted\./i);
    expect(
      screen.getByText(/Get your daily room essentials packed and delivered straight to your door\./i)
    ).toBeInTheDocument();
  });

  it('renders call to action buttons linking to shop and starter kits', () => {
    renderWithProviders(<HomePage />);

    const shopButton = screen.getByRole('link', { name: /Shop Essentials/i });
    expect(shopButton).toHaveAttribute('href', '/shop');

    const kitsButton = screen.getByRole('link', { name: /Build Your Kit/i });
    expect(kitsButton).toHaveAttribute('href', '/starter-kits');
  });

  it('renders the room categories section', () => {
    renderWithProviders(<HomePage />);

    expect(screen.getByText(/Everything Your Room Needs/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Bath & Personal Care/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Bedding & Comfort/i })).toBeInTheDocument();
  });

  it('renders curated starter kits section with savings message', () => {
    renderWithProviders(<HomePage />);

    expect(screen.getByText(/One-Click Starter Kits/i)).toBeInTheDocument();
    expect(screen.getByText(/Packed with everything you need for your room/i)).toBeInTheDocument();
  });

  it('renders bestsellers section without removed badges', () => {
    renderWithProviders(<HomePage />);

    expect(screen.queryByText(/Campus Favorites/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Curated Move-In Categories/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Day-1 Must Haves/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Got Questions\?/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Most Ordered Essentials/i)).toBeInTheDocument();
  });

  it('opens the main storefront directly at / without any login redirect', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AccountProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AccountProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /Your new room,\s*sorted\./i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Welcome back/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Sign In$/i })).not.toBeInTheDocument();
  });

  it('does not expose removed /login route', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AccountProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AccountProvider>
      </MemoryRouter>
    );

    expect(screen.queryByRole('heading', { name: /Welcome back/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Home/i })).toHaveAttribute('href', '/');
  });
});
