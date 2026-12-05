import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  User,
  Package,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAccount } from '../context/useAccount';
import { formatINR, formatDate, normalizeIndianMobile, isValidEmail, getFallbackImage } from '../lib/utils';
import type { DeliveryAddress } from '../types';

export const AccountPage: React.FC = () => {
  const {
    profile,
    updateProfile,
    orders,
    savedAddresses,
    saveAddress,
    removeAddress,
  } = useAccount();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const tabFromUrl = searchParams.get('tab');
  const activeTab: 'orders' | 'addresses' | 'profile' =
    tabFromUrl === 'profile' || tabFromUrl === 'addresses' || tabFromUrl === 'orders'
      ? tabFromUrl
      : 'orders';

  const setActiveTab = (tab: 'orders' | 'addresses' | 'profile') => {
    navigate(`/account?tab=${tab}`, { replace: true });
  };

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFullName, setEditFullName] = useState(profile.fullName || '');
  const [editEmail, setEditEmail] = useState(profile.email || '');
  const [editPhone, setEditPhone] = useState(profile.phoneNumber || '');
  const [editCity, setEditCity] = useState(profile.city || '');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const createEmptyAddress = (): DeliveryAddress => ({
    fullName: profile.fullName || '',
    phoneNumber: profile.phoneNumber || '',
    hostelOrPgName: '',
    roomNumber: '',
    streetAddress: '',
    landmark: '',
    city: profile.city || 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034',
    addressType: 'apartment',
  });

  const [newAddress, setNewAddress] = useState<DeliveryAddress>(createEmptyAddress);

  useEffect(() => {
    if (!showAddressModal) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowAddressModal(false);
        setAddressError('');
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [showAddressModal]);

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setAddressError('');

    if (!newAddress.fullName.trim()) {
      setAddressError('Please enter a recipient name.');
      return;
    }
    const normalizedPhone = normalizeIndianMobile(newAddress.phoneNumber);
    if (!normalizedPhone) {
      setAddressError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!newAddress.hostelOrPgName.trim() || !newAddress.streetAddress.trim()) {
      setAddressError('Please enter your building name and street address.');
      return;
    }
    if (!/^\d{6}$/.test(newAddress.pincode.replace(/\D/g, ''))) {
      setAddressError('Please enter a valid 6-digit PIN code.');
      return;
    }

    saveAddress({
      ...newAddress,
      fullName: newAddress.fullName.trim(),
      phoneNumber: normalizedPhone,
      hostelOrPgName: newAddress.hostelOrPgName.trim(),
      streetAddress: newAddress.streetAddress.trim(),
      city: newAddress.city.trim(),
      pincode: newAddress.pincode.replace(/\D/g, ''),
    });
    setNewAddress(createEmptyAddress());
    setShowAddressModal(false);
  };

  const startEditProfile = () => {
    setEditFullName(profile.fullName || '');
    setEditEmail(profile.email || '');
    setEditPhone(profile.phoneNumber || '');
    setEditCity(profile.city || '');
    setProfileError('');
    setProfileSuccess('');
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (editFullName.trim().length < 2) {
      setProfileError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (editEmail.trim() && !isValidEmail(editEmail)) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    let normalizedPhone: string | undefined;
    if (editPhone.trim()) {
      const clean = normalizeIndianMobile(editPhone);
      if (!clean) {
        setProfileError('Please enter a valid 10-digit Indian mobile number.');
        return;
      }
      normalizedPhone = clean;
    }

    updateProfile({
      fullName: editFullName.trim(),
      email: editEmail.trim() || undefined,
      phoneNumber: normalizedPhone,
      city: editCity.trim() || undefined,
    });
    setIsEditingProfile(false);
    setProfileSuccess('Profile details updated successfully.');
  };

  return (
    <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-settle-stone shadow-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-settle-softPeach/60 text-settle-text flex items-center justify-center font-serif text-2xl font-bold border border-settle-peachAccent">
            {(profile.fullName?.charAt(0) || profile.email?.charAt(0) || 'S').toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl font-bold text-settle-text">
                {profile.fullName || 'My Account'}
              </h1>
            </div>
            <p className="text-xs text-settle-mutedText mt-0.5">
              {profile.email || 'Manage your orders, saved addresses, and delivery details.'}
            </p>
            {profile.city && (
              <p className="text-xs text-settle-darkText font-medium mt-1">
                {profile.city}
              </p>
            )}
          </div>
        </div>

        <Link to="/shop" className="btn-secondary text-xs py-2.5 px-4">
          Continue Shopping
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-settle-stone pb-2">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'orders'
              ? 'bg-settle-warmOrange text-settle-text shadow-sm'
              : 'text-settle-mutedText hover:text-settle-text hover:bg-white/50'
            }`}
        >
          <Package className="w-4 h-4" />
          <span>Move-In Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('addresses')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'addresses'
              ? 'bg-settle-warmOrange text-settle-text shadow-sm'
              : 'text-settle-mutedText hover:text-settle-text hover:bg-white/50'
            }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Saved Addresses ({savedAddresses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'profile'
              ? 'bg-settle-warmOrange text-settle-text shadow-sm'
              : 'text-settle-mutedText hover:text-settle-text hover:bg-white/50'
            }`}
        >
          <User className="w-4 h-4" />
          <span>Account Settings</span>
        </button>
      </div>

      {/* Tab 1: Orders List */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-settle-stone space-y-3">
              <Package className="w-10 h-10 text-settle-mutedText mx-auto opacity-50" />
              <h3 className="font-serif text-lg font-bold text-settle-text">
                No Move-In Orders Placed Yet
              </h3>
              <p className="text-xs text-settle-mutedText max-w-sm mx-auto">
                Once you order starter kits or room essentials, you can track their dispatch and delivery here.
              </p>
              <Link to="/shop" className="btn-primary text-xs py-2 px-5 inline-block">
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl p-5 border border-settle-stone shadow-subtle space-y-4 hover:border-settle-peachAccent/80 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-settle-stone/60">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-settle-text">
                        {ord.orderNumber}
                      </span>
                      <span className="text-[10px] text-settle-mutedText">
                        Placed on {formatDate(ord.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-settle-mutedText">
                      Deliver to: <strong>{ord.shippingAddress.hostelOrPgName}</strong> ({ord.shippingAddress.city})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full ${ord.orderStatus === 'delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.orderStatus === 'dispatched'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                    >
                      {ord.orderStatus}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-settle-sand text-settle-darkText">
                      {ord.paymentMethod === 'cod' ? 'COD' : 'Paid Online'}
                    </span>
                  </div>
                </div>

                {/* Items preview */}
                <div className="flex flex-wrap items-center gap-3">
                  {ord.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 bg-[#F8EDEB]/60 px-3 py-1.5 rounded-xl border border-settle-stone text-xs"
                    >
                      <img
                        src={item.image}
                        alt={item.productName}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = getFallbackImage(item.productName);
                        }}
                        className="w-7 h-7 object-cover rounded-md bg-white border border-settle-stone/40"
                      />
                      <span className="font-medium text-settle-text truncate max-w-[140px]">
                        {item.productName}
                      </span>
                      <span className="text-settle-mutedText font-semibold">×{item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Footer details */}
                <div className="flex items-center justify-between pt-2 border-t border-settle-stone/40 text-xs">
                  <div>
                    {ord.trackingNumber && (
                      <span className="text-settle-mutedText font-mono text-[11px]">
                        Tracking: {ord.trackingNumber}
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-settle-mutedText mr-2">Total Paid:</span>
                    <span className="text-sm font-bold text-settle-darkText">
                      {formatINR(ord.totalInINR)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Saved Addresses */}
      {activeTab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-lg font-bold text-settle-text">
              Saved Delivery Locations
            </h3>
            <button
              type="button"
              onClick={() => {
                setAddressError('');
                setNewAddress(createEmptyAddress());
                setShowAddressModal(true);
              }}
              className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Address</span>
            </button>
          </div>

          {savedAddresses.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-settle-stone space-y-3">
              <MapPin className="w-10 h-10 text-settle-mutedText mx-auto opacity-50" />
              <h3 className="font-serif text-lg font-bold text-settle-text">
                No saved addresses yet
              </h3>
              <p className="text-xs text-settle-mutedText max-w-sm mx-auto">
                Add a delivery address now or save one automatically when you place your first order.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedAddresses.map((addr, idx) => (
                <div
                  key={`${addr.hostelOrPgName}-${idx}`}
                  className="bg-white rounded-2xl p-5 border border-settle-stone space-y-2 relative shadow-subtle"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-settle-warmOrange/30 text-settle-darkText px-2 py-0.5 rounded">
                      {String(addr.addressType) === 'pg' || String(addr.addressType) === 'hostel'
                        ? 'RESIDENCE'
                        : addr.addressType.toUpperCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAddress(idx)}
                      aria-label={`Remove address ${addr.hostelOrPgName}`}
                      className="p-1.5 rounded-lg text-settle-mutedText hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="font-bold text-sm text-settle-text">{addr.fullName}</h4>
                  <p className="text-xs text-settle-darkText font-medium">
                    {addr.hostelOrPgName} {addr.roomNumber && `(${addr.roomNumber})`}
                  </p>
                  <p className="text-xs text-settle-mutedText">{addr.streetAddress}</p>
                  <p className="text-xs text-settle-mutedText">
                    {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                  <p className="text-xs text-settle-text font-semibold pt-1">
                    +91 {addr.phoneNumber}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Modal for adding address */}
          {showAddressModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-address-title"
            >
              <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-settle-stone shadow-xl space-y-4">
                <h3 id="add-address-title" className="font-serif text-xl font-bold text-settle-text">
                  Add Delivery Address
                </h3>
                {addressError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{addressError}</span>
                  </div>
                )}
                <form onSubmit={handleSaveNewAddress} noValidate className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="addr-fullname" className="font-bold block text-settle-darkText mb-1">
                        Recipient Name *
                      </label>
                      <input
                        id="addr-fullname"
                        required
                        value={newAddress.fullName}
                        onChange={(e) =>
                          setNewAddress({ ...newAddress, fullName: e.target.value })
                        }
                        placeholder="e.g. Aarav Sharma"
                        className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                      />
                    </div>
                    <div>
                      <label htmlFor="addr-phone" className="font-bold block text-settle-darkText mb-1">
                        Mobile Number *
                      </label>
                      <input
                        id="addr-phone"
                        required
                        maxLength={10}
                        value={newAddress.phoneNumber}
                        onChange={(e) =>
                          setNewAddress({ ...newAddress, phoneNumber: e.target.value })
                        }
                        placeholder="9876543210"
                        className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="addr-building" className="font-bold block text-settle-darkText mb-1">
                      Building / Residence Name *
                    </label>
                    <input
                      id="addr-building"
                      required
                      value={newAddress.hostelOrPgName}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, hostelOrPgName: e.target.value })
                      }
                      placeholder="e.g. Greenview Residency"
                      className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-room" className="font-bold block text-settle-darkText mb-1">
                      Room / Flat Number
                    </label>
                    <input
                      id="addr-room"
                      value={newAddress.roomNumber || ''}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, roomNumber: e.target.value })
                      }
                      placeholder="Room 102"
                      className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-street" className="font-bold block text-settle-darkText mb-1">
                      Street Address *
                    </label>
                    <input
                      id="addr-street"
                      required
                      value={newAddress.streetAddress}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, streetAddress: e.target.value })
                      }
                      placeholder="Locality and street"
                      className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="addr-city" className="font-bold block text-settle-darkText mb-1">
                        City *
                      </label>
                      <input
                        id="addr-city"
                        required
                        value={newAddress.city}
                        onChange={(e) =>
                          setNewAddress({ ...newAddress, city: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                      />
                    </div>
                    <div>
                      <label htmlFor="addr-pin" className="font-bold block text-settle-darkText mb-1">
                        PIN Code *
                      </label>
                      <input
                        id="addr-pin"
                        required
                        maxLength={6}
                        value={newAddress.pincode}
                        onChange={(e) =>
                          setNewAddress({ ...newAddress, pincode: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddressModal(false);
                        setAddressError('');
                      }}
                      className="btn-secondary text-xs py-2 px-4"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary text-xs py-2 px-4">
                      Save Address
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Account Settings */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-settle-stone space-y-6 max-w-2xl shadow-subtle">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-serif text-xl font-bold text-settle-text">
              Profile Settings
            </h3>
            {!isEditingProfile && (
              <button
                type="button"
                onClick={startEditProfile}
                className="btn-secondary text-xs py-2 px-3.5 flex items-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          {profileError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          {profileSuccess && (
            <div
              role="status"
              className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {isEditingProfile ? (
            <form onSubmit={handleSaveProfile} noValidate className="space-y-4 text-xs">
              <div>
                <label
                  htmlFor="profile-fullname"
                  className="font-bold block text-settle-darkText mb-1"
                >
                  Full Name
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="font-bold block text-settle-darkText mb-1"
                >
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="font-bold block text-settle-darkText mb-1"
                >
                  Mobile Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-city"
                  className="font-bold block text-settle-darkText mb-1"
                >
                  City
                </label>
                <input
                  id="profile-city"
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl text-sm text-settle-text focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="btn-primary text-xs py-2.5 px-5"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingProfile(false);
                    setProfileError('');
                  }}
                  className="btn-secondary text-xs py-2.5 px-5"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-xs">
              <div>
                <span className="font-bold block text-settle-mutedText uppercase tracking-wider mb-1">
                  Full Name
                </span>
                <p className="text-sm font-semibold text-settle-text">
                  {profile.fullName || 'Not set'}
                </p>
              </div>
              <div>
                <span className="font-bold block text-settle-mutedText uppercase tracking-wider mb-1">
                  Email Address
                </span>
                <p className="text-sm font-semibold text-settle-text">
                  {profile.email || 'Not set'}
                </p>
              </div>
              <div>
                <span className="font-bold block text-settle-mutedText uppercase tracking-wider mb-1">
                  Mobile Number
                </span>
                <p className="text-sm font-semibold text-settle-text">
                  {profile.phoneNumber ? `+91 ${profile.phoneNumber}` : 'Not added'}
                </p>
              </div>
              <div>
                <span className="font-bold block text-settle-mutedText uppercase tracking-wider mb-1">
                  City
                </span>
                <p className="text-sm font-semibold text-settle-text">
                  {profile.city || 'Not specified'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
