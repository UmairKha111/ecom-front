import { CheckCircle2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import type { Order, OrderAddress, OrderItemPayload } from '../../types/order';
import { formatINR, formatVariantLabel } from '../../utils/format';

interface OrderSuccessState {
  order?: Order;
  paymentMethod?: string;
  paymentId?: string;
  verified?: boolean;
  summary?: {
    items: OrderItemPayload[];
    amount: number;
    address: OrderAddress;
  };
}

export function OrderSuccessPage() {
  const location = useLocation();
  const state = (location.state as OrderSuccessState | null) || null;

  if (!state?.verified) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl text-[#1A3763] mb-3">Order Reference</h1>
        <p className="text-sm text-[#5A6B84] mb-8">
          View your confirmed orders and live status updates inside your Mahek account.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link
            to="/account"
            className="w-full sm:w-auto px-6 py-3.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em]"
          >
            View My Orders
          </Link>
          <Link
            to="/shop"
            className="w-full sm:w-auto px-6 py-3.5 border border-[#B8C7DC] text-xs uppercase tracking-[0.14em] text-[#1A3763]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const order = state.order;
  const items = order?.items ?? state.summary?.items ?? [];
  const amount = order?.amount ?? state.summary?.amount ?? 0;
  const address = order?.address ?? state.summary?.address;
  const paymentMethod = order?.paymentMethod ?? state.paymentMethod ?? 'Confirmed';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-14 lg:py-20">
      <div className="bg-white border border-[#E1E7F0] p-5 sm:p-8 md:p-12">
        <div className="text-center pb-6 sm:pb-8 border-b border-[#E1E7F0] mb-6 sm:mb-8">
          <CheckCircle2 className="w-10 h-10 text-[#1A3763] mx-auto mb-3 sm:mb-4 stroke-[1.25]" />
          <p className="text-xs uppercase tracking-[0.22em] text-[#5A6B84] mb-2">
            Order Confirmed
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A3763] mb-3">
            Thank You for Choosing Mahek
          </h1>
          <p className="text-sm text-[#5A6B84]">
            Your handcrafted pieces are now queued for velvet packaging at our atelier.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 pb-6 sm:pb-8 border-b border-[#E1E7F0] mb-6 sm:mb-8 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#5A6B84] mb-1">Order ID</p>
            <p className="font-mono text-xs text-[#1A3763] break-all">
              {order?._id || 'Recorded in Account'}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#5A6B84] mb-1">
              Payment Method
            </p>
            <p className="text-[#1A3763] break-words">
              {paymentMethod}
              {state.paymentId ? ` (${state.paymentId})` : ''}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#5A6B84] mb-1">
              Total Amount
            </p>
            <p className="font-medium text-[#1A3763] tabular-nums">{formatINR(amount)}</p>
          </div>
        </div>

        {address && (
          <div className="pb-6 sm:pb-8 border-b border-[#E1E7F0] mb-6 sm:mb-8 text-sm">
            <p className="text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Shipping Destination
            </p>
            <p className="text-[#1A3763] font-medium">
              {address.name || `${address.firstName || ''} ${address.lastName || ''}`.trim()}
            </p>
            <p className="text-[#5A6B84]">
              {address.street}, {address.city}, {address.state}{' '}
              {address.pinCode || address.zipcode}, {address.country}
            </p>
            <p className="text-[#5A6B84] tabular-nums mt-1 break-all">
              {address.phone} · {address.email}
            </p>
          </div>
        )}

        {items.length > 0 && (
          <div className="space-y-3 pb-6 sm:pb-8 border-b border-[#E1E7F0] mb-6 sm:mb-8">
            <p className="text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Pieces Ordered
            </p>
            {items.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-start justify-between gap-3 text-sm py-1"
              >
                <span className="text-[#1A3763] min-w-0">
                  {item.name}{' '}
                  <span className="text-[#5A6B84]">
                    ({formatVariantLabel(item.size)}) × {item.quantity}
                  </span>
                </span>
                <span className="text-[#1A3763] tabular-nums shrink-0">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link
            to="/account"
            className="w-full sm:w-auto text-center px-7 py-3.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em]"
          >
            View Order History
          </Link>
          <Link
            to="/shop"
            className="w-full sm:w-auto text-center px-7 py-3.5 border border-[#B8C7DC] text-xs uppercase tracking-[0.16em] text-[#1A3763]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
