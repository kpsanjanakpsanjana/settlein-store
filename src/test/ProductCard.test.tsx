import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductCard } from '../components/storefront/ProductCard';
import { renderWithProviders } from './test-utils';
import type { Product } from '../types';

const mockProduct: Product = {
  id: 'prod-test-bucket',
  sku: 'SKU-BATH-TEST-01',
  slug: 'durable-18l-bath-bucket',
  name: 'Durable 18L Ergonomic Bath Bucket',
  category: 'bath-personal-care',
  categoryName: 'Bath & Personal Care',
  subcategory: 'Bath Essentials',
  tagline: 'Virgin plastic with grip handle',
  description: 'A durable bath bucket.',
  features: ['Comfort grip', 'Stain resistant'],
  specs: { Capacity: '18 Litres' },
  priceInINR: 349,
  priceInPaise: 34900,
  originalPriceInINR: 449,
  discountPercentage: 22,
  inStock: true,
  stockCount: 15,
  badge: 'Essential',
  images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae'],
};

const mockOutOfStockProduct: Product = {
  ...mockProduct,
  id: 'prod-out-of-stock',
  name: 'Out of Stock Bedsheet',
  inStock: false,
  stockCount: 0,
};

describe('ProductCard Component', () => {
  it('renders product information, category, and tagline correctly', () => {
    renderWithProviders(<ProductCard product={mockProduct} />);

    expect(screen.getByText('Durable 18L Ergonomic Bath Bucket')).toBeInTheDocument();
    expect(screen.getByText('Bath & Personal Care')).toBeInTheDocument();
    expect(screen.getByText('Virgin plastic with grip handle')).toBeInTheDocument();
    expect(screen.getByText('Essential')).toBeInTheDocument();
    expect(screen.getByText('22% OFF')).toBeInTheDocument();
  });

  it('displays the formatted selling price and original strikethrough price', () => {
    renderWithProviders(<ProductCard product={mockProduct} />);

    // INR formatted strings may contain non-breaking spaces
    expect(screen.getByText(/349/)).toBeInTheDocument();
    expect(screen.getByText(/449/)).toBeInTheDocument();
  });

  it('shows in-stock label and enabled add to cart button when available', () => {
    renderWithProviders(<ProductCard product={mockProduct} />);

    expect(screen.getByText('In Stock')).toBeInTheDocument();
    const addButton = screen.getByRole('button', { name: /Add Durable 18L Ergonomic Bath Bucket to cart/i });
    expect(addButton).toBeEnabled();
  });

  it('shows out-of-stock label and disables button when unavailable', () => {
    renderWithProviders(<ProductCard product={mockOutOfStockProduct} />);

    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
    const addButton = screen.getByRole('button', { name: /Add Out of Stock Bedsheet to cart/i });
    expect(addButton).toBeDisabled();
  });

  it('updates button state to "Added" when clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={mockProduct} />);

    const addButton = screen.getByRole('button', { name: /Add Durable 18L Ergonomic Bath Bucket to cart/i });
    await user.click(addButton);

    expect(screen.getByText('Added')).toBeInTheDocument();
  });
});
