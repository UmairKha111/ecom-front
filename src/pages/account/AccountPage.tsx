import { ChevronDown, ChevronUp, LogOut, Package, Shield, User as UserIcon } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { changePassword, editProfile } from '../../api/auth.api';
import { getUserOrders } from '../../api/order.api';
import { SafeImage } from '../../components/common/SafeImage';
import { StateBanner } from '../../components/common/StateBanner';
import { useAuth } from '../../context/AuthContext';
import type { Order } from '../../types/order';
import {
  extractErrorMessage,
  formatINR,
  formatOrderDate,
  formatVariantLabel,
} from '../../utils/format';

type AccountTab = 'profile' | 'orders' | 'security';

export function AccountPage() {
  const { user, logout, setUser, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AccountTab>('orders');

  // Profile edit state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Order history state
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const list = await getUserOrders();
      setOrders(list);
    } catch (err) {
      setOrdersError(extractErrorMessage(err, 'Unable to load your order history.'));
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await editProfile({
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      if (res.user ?? res.data) {
        setUser(res.user ?? res.data ?? null);
      } else {
        await refreshUser();
      }
      toast.success(res.message || 'Profile updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 6) {
      toast.error('Enter your current password and a new password of at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await changePassword({
        currentPassword,
        oldPassword: currentPassword,
        newPassword,
      });
      toast.success(res.message || 'Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/');
  };

  return (
    <div>
      <div className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B8C7DC] mb-1.5 sm:mb-2">
              Client Sanctuary
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-white truncate">
              Welcome, {user?.name || 'Client'}
            </h1>
            <p className="text-xs sm:text-sm text-[#D6E0EE] mt-1 break-all">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-white/30 text-xs uppercase tracking-wider text-white hover:bg-white/10 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 sm:gap-2 border-b border-[#E1E7F0] mb-6 sm:mb-8 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.14em] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'orders'
              ? 'border-[#1A3763] text-[#1A3763] font-medium'
              : 'border-transparent text-[#5A6B84] hover:text-[#1A3763]'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          Order History
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.14em] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'profile'
              ? 'border-[#1A3763] text-[#1A3763] font-medium'
              : 'border-transparent text-[#5A6B84] hover:text-[#1A3763]'
          }`}
        >
          <UserIcon className="w-3.5 h-3.5" />
          Profile Details
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.14em] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'security'
              ? 'border-[#1A3763] text-[#1A3763] font-medium'
              : 'border-transparent text-[#5A6B84] hover:text-[#1A3763]'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          Password
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'orders' && (
        <div>
          {ordersLoading ? (
            <div className="py-12 text-center text-sm text-[#5A6B84]">
              Loading your order history...
            </div>
          ) : ordersError ? (
            <StateBanner
              variant="error"
              title="Could Not Load Orders"
              message={ordersError}
              onRetry={() => void loadOrders()}
            />
          ) : orders.length === 0 ? (
            <StateBanner
              title="No Orders Yet"
              message="Once you place an order, you can inspect its items, payment details, and delivery status here."
              action={
                <Link
                  to="/shop"
                  className="px-6 py-3 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em]"
                >
                  Explore Collection
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const expanded = expandedOrderId === order._id;
                return (
                  <div key={order._id} className="bg-white border border-[#E1E7F0]">
                    <div className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-x-2.5 gap-y-1 flex-wrap text-xs text-[#5A6B84]">
                          <span className="font-mono text-[#1A3763] break-all">#{order._id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatOrderDate(order.date || order.createdAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.paymentMethod}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.payment ? 'Paid' : 'Payment Pending / COD'}</span>
                        </div>
                        <p className="text-sm text-[#1A3763] font-medium">
                          Status: {order.status}
                        </p>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-6">
                        <span className="text-base font-medium text-[#1A3763] tabular-nums">
                          {formatINR(order.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrderId(expanded ? null : order._id)
                          }
                          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#1A3763] border-b border-[#B8C7DC] pb-0.5 cursor-pointer"
                        >
                          <span>{expanded ? 'Hide Details' : 'Order Details'}</span>
                          {expanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {expanded && (
                      <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#E1E7F0] bg-[#F7F9FC]/40 space-y-5">
                        <div className="space-y-3">
                          {order.items?.map((item, idx) => (
                            <div
                              key={`${order._id}-item-${idx}`}
                              className="flex items-center gap-4 text-sm"
                            >
                              <div className="w-12 h-14 bg-[#EDF1F7] shrink-0 overflow-hidden border border-[#E1E7F0]">
                                <SafeImage
                                  src={item.image?.[0]}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-serif text-base text-[#1A3763] truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[#5A6B84]">
                                  Variant: {formatVariantLabel(item.size)} · Qty {item.quantity}
                                </p>
                              </div>
                              <span className="tabular-nums text-[#1A3763]">
                                {formatINR(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {order.address && (
                          <div className="pt-4 border-t border-[#E1E7F0] text-xs text-[#5A6B84]">
                            <p className="uppercase tracking-wider text-[#1A3763] mb-1">
                              Delivery Address
                            </p>
                            <p>
                              {order.address.name ||
                                `${order.address.firstName || ''} ${order.address.lastName || ''}`.trim()}{' '}
                              · {order.address.phone}
                            </p>
                            <p>
                              {order.address.street}, {order.address.city},{' '}
                              {order.address.state}{' '}
                              {order.address.pinCode || order.address.zipcode},{' '}
                              {order.address.country}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-xl bg-white border border-[#E1E7F0] p-5 sm:p-8">
          <h2 className="font-serif text-2xl text-[#1A3763] mb-6">Edit Profile</h2>
          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div>
              <label htmlFor="prof-name" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            <div>
              <label htmlFor="prof-phone" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-7 py-3 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em] hover:bg-[#1A3763]/90 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="max-w-xl bg-white border border-[#E1E7F0] p-5 sm:p-8">
          <h2 className="font-serif text-2xl text-[#1A3763] mb-6">Change Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-5">
            <div>
              <label htmlFor="sec-current" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                Current Password
              </label>
              <input
                id="sec-current"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            <div>
              <label htmlFor="sec-new" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                New Password
              </label>
              <input
                id="sec-new"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            <div>
              <label htmlFor="sec-confirm" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                Confirm New Password
              </label>
              <input
                id="sec-confirm"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="px-7 py-3 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em] hover:bg-[#1A3763]/90 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
      </div>
    </div>
  );
}
