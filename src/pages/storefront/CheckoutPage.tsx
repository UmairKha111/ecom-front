import { AlertCircle, Banknote, CreditCard, Lock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  createRazorpayOrder,
  getUserOrderById,
  placeCodOrder,
  verifyRazorpayPayment,
} from '../../api/order.api';
import { SafeImage } from '../../components/common/SafeImage';
import { StateBanner } from '../../components/common/StateBanner';
import { DELIVERY_CHARGE, RAZORPAY_PUBLIC_KEY } from '../../config/site';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import type { OrderAddress, OrderItemPayload } from '../../types/order';
import { extractErrorMessage, formatINR, formatVariantLabel } from '../../utils/format';
import { loadRazorpayScript } from '../../utils/razorpay';

type PaymentMethod = 'COD' | 'Razorpay';

export function CheckoutPage() {
  const { user } = useAuth();
  const { hydratedItems, subtotal, clearAfterOrder } = useCart();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.address?.street || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [stateName, setStateName] = useState(user?.address?.state || '');
  const [pinCode, setPinCode] = useState(
    user?.address?.pinCode || user?.address?.zipcode || ''
  );
  const [country, setCountry] = useState(user?.address?.country || 'India');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [submitting, setSubmitting] = useState(false);
  const [paymentFailure, setPaymentFailure] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name || '');
      setEmail((prev) => prev || user.email || '');
      setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  const totalAmount = subtotal + DELIVERY_CHARGE;

  const buildOrderItems = (): OrderItemPayload[] => {
    return hydratedItems.map((line) => ({
      _id: line.itemId,
      itemId: line.itemId,
      name: line.product?.name || 'Mahek Jewellery Piece',
      price: line.product?.price || 0,
      image: line.product?.image || [],
      size: line.size,
      quantity: line.quantity,
      category: line.product?.category,
      subCategory: line.product?.subCategory,
    }));
  };

  const buildAddressPayload = (): OrderAddress => {
    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0] || fullName.trim();
    const lastName = parts.slice(1).join(' ') || firstName;

    return {
      firstName,
      lastName,
      name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      street: street.trim(),
      city: city.trim(),
      state: stateName.trim(),
      zipcode: pinCode.trim(),
      pinCode: pinCode.trim(),
      country: country.trim(),
    };
  };

  const validateForm = (): boolean => {
    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !street.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !pinCode.trim() ||
      !country.trim()
    ) {
      toast.error('Please complete all delivery address fields.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error('Please enter a valid email address.');
      return false;
    }
    if (!/^\d{6}$/.test(pinCode.trim())) {
      toast.error('Please enter a valid 6-digit PIN code.');
      return false;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid 10-digit phone number.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentFailure(null);

    if (hydratedItems.length === 0) {
      toast.error('Your shopping bag is empty.');
      return;
    }
    if (!validateForm()) return;

    const itemsPayload = buildOrderItems();
    const addressPayload = buildAddressPayload();

    setSubmitting(true);

    if (paymentMethod === 'COD') {
      try {
        const res = await placeCodOrder({
          items: itemsPayload,
          amount: totalAmount,
          address: addressPayload,
        });
        clearAfterOrder();
        toast.success('Order placed successfully');
        navigate('/order-success', {
          replace: true,
          state: {
            order: res.order,
            paymentMethod: 'COD',
            verified: true,
            summary: {
              items: itemsPayload,
              amount: totalAmount,
              address: addressPayload,
            },
          },
        });
      } catch (err) {
        const msg = extractErrorMessage(err, 'Unable to place your Cash on Delivery order.');
        setPaymentFailure(msg);
        toast.error(msg);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Razorpay flow
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error(
          'Razorpay Checkout SDK could not be loaded. Check your internet connection or try Cash on Delivery.'
        );
      }

      const rzpResponse = await createRazorpayOrder({
        items: itemsPayload,
        amount: totalAmount,
        address: addressPayload,
      });

      const rzpOrder = rzpResponse.order ?? rzpResponse.razorpayOrder;
      if (!rzpOrder?.id) {
        throw new Error('Server did not return a valid Razorpay order ID.');
      }

      const publicKey =
        rzpResponse.key ||
        rzpResponse.key_id ||
        rzpOrder.key ||
        rzpOrder.key_id ||
        RAZORPAY_PUBLIC_KEY;

      if (!publicKey) {
        throw new Error(
          'Razorpay public key was not provided by /api/order/razorpay or VITE_RAZORPAY_KEY_ID.'
        );
      }

      const rzp = new window.Razorpay({
        key: publicKey,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency || 'INR',
        name: 'Mahek Jewellery',
        description: 'Fine Fashion Jewellery Order',
        order_id: rzpOrder.id,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        theme: {
          color: '#1A3763',
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setPaymentFailure(
              'Razorpay checkout was closed before completing payment. Your order has not been confirmed.'
            );
          },
        },
        handler: async (paymentResult) => {
          try {
            const verification = await verifyRazorpayPayment({
              razorpayOrderId: paymentResult.razorpay_order_id,
              razorpayPaymentId: paymentResult.razorpay_payment_id,
              signature: paymentResult.razorpay_signature,
            });

            if (!verification.success) {
              throw new Error(verification.message || 'Payment verification failed.');
            }

            clearAfterOrder();
            toast.success('Payment verified and order confirmed');
            navigate('/order-success', {
              replace: true,
              state: {
                order: verification.order,
                paymentMethod: 'Razorpay',
                paymentId: paymentResult.razorpay_payment_id,
                verified: true,
                summary: {
                  items: itemsPayload,
                  amount: totalAmount,
                  address: addressPayload,
                },
              },
            });
          } catch (verifyErr) {
            console.error('Razorpay verification request failed:', verifyErr);

            // Razorpay returned a successful payment response.
            // Check whether the existing MongoDB order was already marked paid.
            try {
              const existingOrder = rzpOrder.receipt
                ? await getUserOrderById(rzpOrder.receipt)
                : null;

              if (existingOrder?.payment === true) {
                clearAfterOrder();

                toast.success('Payment confirmed. Your order is successful.');

                navigate('/order-success', {
                  replace: true,
                  state: {
                    order: existingOrder,
                    paymentMethod: 'Razorpay',
                    paymentId: paymentResult.razorpay_payment_id,
                    verified: true,
                    summary: {
                      items: itemsPayload,
                      amount: totalAmount,
                      address: addressPayload,
                    },
                  },
                });

                return;
              }
            } catch (recoveryErr) {
              console.error('Order recovery check failed:', recoveryErr);
            }

            // Never tell the customer to pay again while payment status is unknown.
            const pendingMessage =
              'Your payment response was received by Razorpay, but order confirmation is taking longer than expected. Please do not make another payment. Check My Orders in your account before taking any further action.';

            setPaymentFailure(pendingMessage);
            toast(pendingMessage, { duration: 8000 });
          } finally {
            setSubmitting(false);
          }
        },
      });

      rzp.on('payment.failed', (failureResp) => {
        const reason =
          failureResp?.error?.description ||
          'Payment failed inside Razorpay. Please retry or choose Cash on Delivery.';
        setPaymentFailure(reason);
        setSubmitting(false);
        toast.error(reason);
      });

      rzp.open();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to initiate Razorpay payment.');
      setPaymentFailure(msg);
      toast.error(msg);
      setSubmitting(false);
    }
  };

  if (hydratedItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <StateBanner
          title="Your Bag is Empty"
          message="Add jewellery pieces to your shopping bag before proceeding to checkout."
          action={
            <Link
              to="/shop"
              className="px-7 py-3 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em]"
            >
              Browse Jewellery
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <div className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B8C7DC] mb-1.5 sm:mb-2">
            Secure Checkout
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-white">
            Delivery &amp; Payment
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">

      {paymentFailure && (
        <div
          role="alert"
          className="mb-6 sm:mb-8 p-4 sm:p-5 bg-[#FDF4F4] border border-[#8B3A3A]/50 text-[#8B3A3A] flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium mb-1">Payment Attention Required</p>
            <p>{paymentFailure}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-10">
          <section className="bg-white border border-[#E1E7F0] p-5 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#1A3763] pb-3 border-b border-[#E1E7F0]">
              1. Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="chk-name" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                  Customer Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                />
              </div>
              <div>
                <label htmlFor="chk-email" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-phone" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                Phone Number *
              </label>
              <input
                id="chk-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            <div>
              <label htmlFor="chk-street" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                Street Address *
              </label>
              <input
                id="chk-street"
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="House/Flat No., Building, Street, Locality"
                className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="chk-city" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                  City *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                />
              </div>
              <div>
                <label htmlFor="chk-state" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                  State *
                </label>
                <input
                  id="chk-state"
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="chk-pin" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                  PIN Code *
                </label>
                <input
                  id="chk-pin"
                  type="text"
                  required
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="e.g. 400001"
                  className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] tabular-nums focus:outline-none focus:border-[#1A3763]"
                />
              </div>
              <div>
                <label htmlFor="chk-country" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
                  Country *
                </label>
                <input
                  id="chk-country"
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
                />
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E1E7F0] p-5 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#1A3763] pb-3 border-b border-[#E1E7F0]">
              2. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-5 text-left border transition-colors cursor-pointer ${
                  paymentMethod === 'COD'
                    ? 'border-[#1A3763] bg-[#F7F9FC]'
                    : 'border-[#E1E7F0] bg-white hover:border-[#B8C7DC]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Banknote className="w-5 h-5 text-[#1A3763] stroke-[1.5]" />
                  <span
                    className={`w-3.5 h-3.5 rounded-full border ${
                      paymentMethod === 'COD'
                        ? 'bg-[#1A3763] border-[#1A3763]'
                        : 'border-[#5A6B84]'
                    }`}
                  />
                </div>
                <p className="text-sm font-medium text-[#1A3763]">Cash on Delivery (COD)</p>
                <p className="text-xs text-[#5A6B84] mt-1">
                  Pay in cash or UPI upon delivery at your doorstep.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Razorpay')}
                className={`p-5 text-left border transition-colors cursor-pointer ${
                  paymentMethod === 'Razorpay'
                    ? 'border-[#1A3763] bg-[#F7F9FC]'
                    : 'border-[#E1E7F0] bg-white hover:border-[#B8C7DC]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <CreditCard className="w-5 h-5 text-[#1A3763] stroke-[1.5]" />
                  <span
                    className={`w-3.5 h-3.5 rounded-full border ${
                      paymentMethod === 'Razorpay'
                        ? 'bg-[#1A3763] border-[#1A3763]'
                        : 'border-[#5A6B84]'
                    }`}
                  />
                </div>
                <p className="text-sm font-medium text-[#1A3763]">Razorpay Online</p>
                <p className="text-xs text-[#5A6B84] mt-1">
                  UPI, Cards, Netbanking &amp; Wallets with server verification.
                </p>
              </button>
            </div>
          </section>
        </div>

        {/* Right: Order Review */}
        <aside className="lg:col-span-5 bg-white border border-[#E1E7F0] p-5 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl text-[#1A3763] pb-3 border-b border-[#E1E7F0]">
            Order Summary
          </h2>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {hydratedItems.map((line) => (
              <div key={`${line.itemId}-${line.size}`} className="flex items-center gap-4">
                <div className="w-16 h-20 bg-[#EDF1F7] shrink-0 overflow-hidden border border-[#E1E7F0]">
                  <SafeImage
                    src={line.product?.image?.[0]}
                    alt={line.product?.name || 'Jewellery'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-base text-[#1A3763] truncate">
                    {line.product?.name || 'Mahek Piece'}
                  </p>
                  <p className="text-xs text-[#5A6B84]">
                    {formatVariantLabel(line.size)} · Qty {line.quantity}
                  </p>
                </div>
                <span className="text-sm font-medium text-[#1A3763] tabular-nums shrink-0">
                  {formatINR(line.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E1E7F0] space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#5A6B84]">Pieces Subtotal</span>
              <span className="text-[#1A3763] tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5A6B84]">Delivery Charge</span>
              <span className="text-[#1A3763] tabular-nums">
                {DELIVERY_CHARGE === 0 ? 'Complimentary' : formatINR(DELIVERY_CHARGE)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#E1E7F0] flex items-center justify-between text-base font-medium">
              <span className="text-[#1A3763]">Total Payable</span>
              <span className="text-[#1A3763] tabular-nums">{formatINR(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 px-6 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em] hover:bg-[#1A3763]/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>
              {submitting
                ? 'Processing...'
                : paymentMethod === 'COD'
                ? 'Place Cash on Delivery Order'
                : 'Proceed to Razorpay Payment'}
            </span>
          </button>
        </aside>
      </form>
      </div>
    </div>
  );
}
