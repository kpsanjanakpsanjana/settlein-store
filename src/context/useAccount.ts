import { createContext, useContext } from 'react';
import type { DeliveryAddress, Order } from '../types';

export interface CustomerProfile {
  fullName: string;
  email?: string;
  phoneNumber?: string;
  city?: string;
}

export interface ProfileUpdatePayload {
  fullName: string;
  email?: string;
  phoneNumber?: string;
  city?: string;
}

export interface AccountContextType {
  profile: CustomerProfile;
  savedAddresses: DeliveryAddress[];
  orders: Order[];
  updateProfile: (updates: ProfileUpdatePayload) => void;
  saveAddress: (address: DeliveryAddress) => void;
  removeAddress: (index: number) => void;
  addOrder: (order: Order) => void;
}

export const AccountContext = createContext<AccountContextType | undefined>(undefined);

export function useAccount(): AccountContextType {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error('useAccount must be used within an AccountProvider');
  }
  return context;
}
