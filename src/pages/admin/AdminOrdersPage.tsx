
import { Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { getAllOrders, updateOrderStatus, approveOrderAndCreateShipment } from '../../api/order.api';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import { StateBanner } from '../../components/common/StateBanner';
import { ORDER_STATUS_OPTIONS } from '../../config/site';
import type { Order } from '../../types/order';
import {
  extractErrorMessage,
  formatINR,
  formatOrderDate,
  formatVariantLabel,
} from '../../utils/format';

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [shipmentWeights, setShipmentWeights] = useState<Record<string, string>>({});

  // Automatically tracks time for tag expiry
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getAllOrders();
      setOrders(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load customer orders.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  // Update current time every minute
  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 60 * 1000);

    return () => window.clearInterval(interval);
  }, []);

  const statusOptions = useMemo(() => {
    const set = new Set<string>(ORDER_STATUS_OPTIONS);
    for (const o of orders) {
      if (o.status) set.add(o.status);
    }
    return Array.from(set);
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();

    return [...orders]
      .sort((a, b) => {
        const dA = a.date ?? (a.createdAt ? new Date(a.createdAt).getTime() : 0);
        const dB = b.date ?? (b.createdAt ? new Date(b.createdAt).getTime() : 0);
        return dB - dA;
      })
      .filter((order) => {
        if (statusFilter !== 'All' && order.status !== statusFilter) return false;

        if (q) {
          const customer = `${order.address?.name || ''} ${order.address?.firstName || ''} ${order.address?.lastName || ''} ${order.address?.email || ''}`.toLowerCase();

          if (!order._id.toLowerCase().includes(q) && !customer.includes(q)) {
            return false;
          }
        }

        return true;
      });
  }, [orders, search, statusFilter]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);

    try {
      await updateOrderStatus(orderId, newStatus);

      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );

      toast.success(`Order status updated to ${newStatus}`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update order status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateShipment = async (orderId: string) => {
    const weight = Number(shipmentWeights[orderId]);
    if (!Number.isFinite(weight) || weight <= 0) { toast.error('Enter parcel weight in grams.'); return; }
    setUpdatingId(orderId);
    try {
      await approveOrderAndCreateShipment(orderId, weight);
      toast.success('ShipBhai shipment created.');
      await loadOrders();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not create shipment.'));
    } finally { setUpdatingId(null); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">
          Order Management
        </h1>
        <p className="text-xs text-[#5A6B84] mt-1 tabular-nums">
          {orders.length} orders recorded
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#E1E7F0] p-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#5A6B84] absolute left-3 top-1/2 -translate-y-1/2" />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID or customer..."
            className="w-full pl-9 pr-3 py-2 border border-[#B8C7DC]/80 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
          className="px-3.5 py-2 border border-[#B8C7DC]/80 bg-white text-xs uppercase tracking-wider text-[#1A3763] focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E1E7F0]">
          <TableRowsSkeleton rows={5} cols={6} />
        </div>
      ) : error ? (
        <StateBanner
          variant="error"
          title="Unable to Load Orders"
          message={error}
          onRetry={() => void loadOrders()}
        />
      ) : filteredOrders.length === 0 ? (
        <StateBanner
          title="No Matching Orders"
          message="No customer orders match your current search or status filter."
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const customerName =
              order.address?.name ||
              `${order.address?.firstName || ''} ${order.address?.lastName || ''}`.trim() ||
              'Customer';

            // Calculate order age using creation timestamp
            const orderCreatedAt = new Date(
              order.createdAt || order.date || 0
            ).getTime();

            const orderAge = currentTime - orderCreatedAt;

            // NEW tag remains for 48 hours
            const showNewTag =
              orderCreatedAt > 0 &&
              orderAge >= 0 &&
              orderAge < 48 * 60 * 60 * 1000;

            // TODAY tag remains for 24 hours
            const showTodayTag =
              orderCreatedAt > 0 &&
              orderAge >= 0 &&
              orderAge < 24 * 60 * 60 * 1000;

            return (
              <div
                key={order._id}
                className="bg-white border border-[#E1E7F0] p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start"
              >
                {/* Order ID & Date */}
                <div className="lg:col-span-3 space-y-1.5">
                  <p className="font-mono text-xs text-[#1A3763] break-all">
                    #{order._id}
                  </p>

                  {/* Automatic Order Tags */}
                  {(showNewTag || showTodayTag) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {showNewTag && (
                        <span className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider bg-[#E8F0FF] text-[#1A3763] border border-[#B8C7DC]">
                          NEW
                        </span>
                      )}

                      {showTodayTag && (
                        <span className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider bg-[#E8F5EE] text-[#2D6A4F] border border-[#B7D9C5]">
                          TODAY
                        </span>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-[#5A6B84]">
                    {formatOrderDate(order.date || order.createdAt)}
                  </p>

                  <p className="text-xs text-[#1A3763] pt-1">
                    {order.paymentMethod} ·{' '}
                    <span className={order.payment ? 'text-[#2D6A4F]' : 'text-[#5A6B84]'}>
                      {order.payment ? 'Paid' : 'Pending / COD'}
                    </span>
                  </p>
                </div>

                {/* Products & Customer Info */}
                <div className="lg:col-span-5 space-y-3 text-sm">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#5A6B84] mb-1">
                      Pieces
                    </p>

                    <ul className="space-y-1 text-xs text-[#1A3763]">
                      {order.items?.map((item, idx) => (
                        <li key={idx}>
                          {item.name} ({formatVariantLabel(item.size)}) × {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {order.address && (
                    <div className="text-xs text-[#5A6B84] pt-2 border-t border-[#E1E7F0]">
                      <p className="text-[#1A3763] font-medium">{customerName}</p>

                      <p>
                        {order.address.street}, {order.address.city}, {order.address.state}{' '}
                        {order.address.pinCode || order.address.zipcode}
                      </p>

                      <p className="tabular-nums break-all">
                        {order.address.phone} · {order.address.email}
                      </p>
                    </div>
                  )}
                </div>

                {/* Amount */}
                <div className="lg:col-span-2 lg:text-right">
                  <p className="text-xs uppercase tracking-wider text-[#5A6B84] mb-1">
                    Amount
                  </p>

                  <p className="text-base font-medium text-[#1A3763] tabular-nums">
                    {formatINR(order.amount)}
                  </p>
                </div>

                {/* Status Control */}
                <div className="lg:col-span-2">
                  <label
                    htmlFor={`status-${order._id}`}
                    className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-1.5"
                  >
                    Order Status
                  </label>

                  <select
                    id={`status-${order._id}`}
                    value={order.status}
                    disabled={updatingId === order._id}
                    onChange={(e) => void handleStatusChange(order._id, e.target.value)}
                    className="w-full h-10 sm:h-auto border border-[#B8C7DC] bg-[#F7F9FC]/50 px-3 py-2 text-xs text-[#1A3763] focus:outline-none focus:border-[#1A3763] disabled:opacity-60"
                  >
                    {statusOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-12 border-t border-[#E1E7F0] pt-3 flex flex-col sm:flex-row sm:items-center gap-2">
                  {order.shipment?.status === 'created' ? (
                    <p className="text-xs text-[#2D6A4F]">Shipment created · Weight: {order.shipment.weightGrams ?? '-'} g {order.shipment.awbNumber ? `· AWB: ${order.shipment.awbNumber}` : ''}</p>
                  ) : (
                    <>
                      <input type="number" min="1" step="1" placeholder="Parcel weight (grams)" value={shipmentWeights[order._id] || ''} onChange={(e) => setShipmentWeights(prev => ({ ...prev, [order._id]: e.target.value }))} className="w-full sm:w-52 border border-[#B8C7DC] px-3 py-2 text-xs" />
                      <button type="button" disabled={updatingId === order._id} onClick={() => void handleCreateShipment(order._id)} className="px-4 py-2 bg-[#1A3763] text-white text-xs disabled:opacity-50">Approve & Create Shipment</button>
                      {order.shipment?.status === 'failed' && <span className="text-xs text-red-600">Last attempt failed: {order.shipment.error || 'Please retry'}</span>}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
