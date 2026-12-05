import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CheckoutPage } from '../pages/CheckoutPage';
import { AccountPage } from '../pages/AccountPage';
import { AccountContext, type AccountContextType } from '../context/useAccount';
import { CartProvider } from '../context/CartContext';
import { renderWithProviders } from './test-utils';

const dummyCartItem = {
  id: 'prod-test-1',
  productId: 'prod-test-1',
  productName: 'Ergonomic Bucket',
  productSlug: 'ergonomic-bucket',
  category: 'bath-personal-care',
  image: 'https://example.com/bucket.jpg',
  priceInINR: 349,
  priceInPaise: 34900,
  quantity: 1,
  maxStock: 20,
};

function createMockAccount(overrides: Partial<AccountContextType> = {}): AccountContextType {
  return {
    profile: {
      fullName: '',
      email: '',
      phoneNumber: '',
      city: '',
    },
    savedAddresses: [],
    orders: [],
    updateProfile: vi.fn(),
    saveAddress: vi.fn(),
    removeAddress: vi.fn(),
    addOrder: vi.fn(),
    ...overrides,
  };
}

describe('Form Validation & User Inputs', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('CheckoutPage Validation', () => {
    it('shows empty basket state when cart is empty', () => {
      renderWithProviders(<CheckoutPage />);

      expect(screen.getByText('Your basket is empty')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Browse Essentials/i })).toHaveAttribute('href', '/shop');
    });

    it('validates mandatory full name', async () => {
      localStorage.setItem('settlein_cart_items_v1', JSON.stringify([dummyCartItem]));
      localStorage.setItem('settlein_saved_addresses_v1', JSON.stringify([]));

      const user = userEvent.setup();
      renderWithProviders(<CheckoutPage />);

      const nameInput = screen.getByPlaceholderText('e.g. Aarav Sharma');
      await user.clear(nameInput);

      const submitButton = screen.getByRole('button', { name: /Confirm & Place Order/i });
      fireEvent.submit(submitButton.closest('form')!);

      expect(screen.getByText('Please enter your full name.')).toBeInTheDocument();
    });

    it('validates email address', async () => {
      localStorage.setItem('settlein_cart_items_v1', JSON.stringify([dummyCartItem]));
      localStorage.setItem('settlein_saved_addresses_v1', JSON.stringify([]));

      const user = userEvent.setup();
      renderWithProviders(<CheckoutPage />);

      await user.type(screen.getByPlaceholderText('e.g. Aarav Sharma'), 'Sanjana K');
      await user.type(screen.getByPlaceholderText('you@example.com'), 'invalid-email');

      const submitButton = screen.getByRole('button', { name: /Confirm & Place Order/i });
      fireEvent.submit(submitButton.closest('form')!);

      expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    });

    it('validates 10-digit Indian phone number', async () => {
      localStorage.setItem('settlein_cart_items_v1', JSON.stringify([dummyCartItem]));
      localStorage.setItem('settlein_saved_addresses_v1', JSON.stringify([]));

      const user = userEvent.setup();
      renderWithProviders(<CheckoutPage />);

      await user.type(screen.getByPlaceholderText('e.g. Aarav Sharma'), 'Sanjana K');
      await user.type(screen.getByPlaceholderText('you@example.com'), 'sanjana@example.com');

      const phoneInput = screen.getByPlaceholderText('9876543210');
      await user.clear(phoneInput);
      await user.type(phoneInput, '98765');

      const submitButton = screen.getByRole('button', { name: /Confirm & Place Order/i });
      fireEvent.submit(submitButton.closest('form')!);

      expect(screen.getByText('Please enter a valid 10-digit Indian mobile number.')).toBeInTheDocument();
    });

    it('validates 6-digit Indian PIN code', async () => {
      localStorage.setItem('settlein_cart_items_v1', JSON.stringify([dummyCartItem]));
      localStorage.setItem('settlein_saved_addresses_v1', JSON.stringify([]));

      const user = userEvent.setup();
      renderWithProviders(<CheckoutPage />);

      await user.type(screen.getByPlaceholderText('e.g. Aarav Sharma'), 'Sanjana K');
      await user.type(screen.getByPlaceholderText('you@example.com'), 'sanjana@example.com');
      await user.type(screen.getByPlaceholderText('9876543210'), '9876543210');
      await user.type(screen.getByPlaceholderText('e.g. Greenview Residency / Block B'), 'Greenview Residency');
      await user.type(screen.getByPlaceholderText('e.g. 80 Feet Road, 4th Block, Koramangala'), 'Koramangala 4th Block');

      const pinInput = screen.getByPlaceholderText('560034');
      await user.clear(pinInput);
      await user.type(pinInput, '5600');

      const submitButton = screen.getByRole('button', { name: /Confirm & Place Order/i });
      fireEvent.submit(submitButton.closest('form')!);

      expect(screen.getByText('Please enter a valid 6-digit Indian PIN code.')).toBeInTheDocument();
    }, 30000);

    it('validates terms agreement checkbox', async () => {
      localStorage.setItem('settlein_cart_items_v1', JSON.stringify([dummyCartItem]));
      localStorage.setItem('settlein_saved_addresses_v1', JSON.stringify([]));

      const user = userEvent.setup();
      renderWithProviders(<CheckoutPage />);

      await user.type(screen.getByPlaceholderText('e.g. Aarav Sharma'), 'Sanjana K');
      await user.type(screen.getByPlaceholderText('you@example.com'), 'sanjana@example.com');
      await user.type(screen.getByPlaceholderText('9876543210'), '9876543210');
      await user.type(screen.getByPlaceholderText('e.g. Greenview Residency / Block B'), 'Greenview Residency');
      await user.type(screen.getByPlaceholderText('e.g. 80 Feet Road, 4th Block, Koramangala'), 'Koramangala 4th Block');

      const pinInput = screen.getByPlaceholderText('560034');
      await user.clear(pinInput);
      await user.type(pinInput, '560034');

      const termsCheckbox = screen.getByRole('checkbox');
      expect(termsCheckbox).toBeChecked();
      await user.click(termsCheckbox);
      expect(termsCheckbox).not.toBeChecked();

      const submitButton = screen.getByRole('button', { name: /Confirm & Place Order/i });
      fireEvent.submit(submitButton.closest('form')!);

      expect(screen.getByText('Please accept the Terms and Privacy Policy to proceed.')).toBeInTheDocument();
    });
  });

  describe('AccountPage Profile Edit & Addresses', () => {
    it('allows editing and saving user profile details without Sign Out button', async () => {
      const user = userEvent.setup();
      const updateProfileMock = vi.fn();

      render(
        <MemoryRouter initialEntries={['/account?tab=profile']}>
          <AccountContext.Provider
            value={createMockAccount({
              profile: {
                email: 'aarav@example.com',
                fullName: 'Aarav Sharma',
                phoneNumber: '9876543210',
                city: 'Bengaluru',
              },
              updateProfile: updateProfileMock,
            })}
          >
            <CartProvider>
              <AccountPage />
            </CartProvider>
          </AccountContext.Provider>
        </MemoryRouter>
      );

      expect(screen.queryByRole('button', { name: /Sign Out/i })).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /Edit Profile/i }));
      const nameField = screen.getByLabelText(/Full Name/i);
      await user.clear(nameField);
      await user.type(nameField, 'Aarav S.');
      await user.click(screen.getByRole('button', { name: /Save Changes/i }));

      expect(updateProfileMock).toHaveBeenCalledWith({
        fullName: 'Aarav S.',
        email: 'aarav@example.com',
        phoneNumber: '9876543210',
        city: 'Bengaluru',
      });
      expect(screen.getByRole('status')).toHaveTextContent(/Profile details updated successfully/i);
    });
  });
});
