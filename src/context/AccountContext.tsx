import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { DeliveryAddress, Order } from '../types';
import {
  AccountContext,
  type CustomerProfile,
  type ProfileUpdatePayload,
} from './useAccount';

const LOCAL_PROFILE_KEY = 'settlein_customer_profile_v1';
const LOCAL_ADDRESSES_KEY = 'settlein_saved_addresses_v1';
const LOCAL_ORDERS_KEY = 'settlein_customer_orders_v1';

const DEFAULT_PROFILE: CustomerProfile = {
  fullName: '',
  email: '',
  phoneNumber: '',
  city: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const AccountProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<CustomerProfile>(() =>
    readStorage<CustomerProfile>(LOCAL_PROFILE_KEY, DEFAULT_PROFILE)
  );
  const [savedAddresses, setSavedAddresses] = useState<DeliveryAddress[]>(() =>
    readStorage<DeliveryAddress[]>(LOCAL_ADDRESSES_KEY, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(LOCAL_ORDERS_KEY, [])
  );

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ADDRESSES_KEY, JSON.stringify(savedAddresses));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedAddresses]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const updateProfile = useCallback((updates: ProfileUpdatePayload) => {
    setProfile((prev) => ({
      ...prev,
      fullName: updates.fullName.trim(),
      email: updates.email !== undefined ? updates.email.trim() || undefined : prev.email,
      phoneNumber:
        updates.phoneNumber !== undefined
          ? updates.phoneNumber.trim() || undefined
          : prev.phoneNumber,
      city: updates.city !== undefined ? updates.city.trim() || undefined : prev.city,
    }));
  }, []);

  const saveAddress = useCallback((address: DeliveryAddress) => {
    setSavedAddresses((prev) => [
      address,
      ...prev.filter(
        (a) =>
          a.hostelOrPgName.toLowerCase() !== address.hostelOrPgName.toLowerCase() ||
          a.streetAddress.toLowerCase() !== address.streetAddress.toLowerCase()
      ),
    ]);
  }, []);

  const removeAddress = useCallback((index: number) => {
    setSavedAddresses((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const addOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const contextValue = useMemo(
    () => ({
      profile,
      savedAddresses,
      orders,
      updateProfile,
      saveAddress,
      removeAddress,
      addOrder,
    }),
    [profile, savedAddresses, orders, updateProfile, saveAddress, removeAddress, addOrder]
  );

  return (
    <AccountContext.Provider value={contextValue}>
      {children}
    </AccountContext.Provider>
  );
};
