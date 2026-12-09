import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllOrders } from '../../api/order.api';
import { listProducts } from '../../api/product.api';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import { StateBanner } from '../../components/common/StateBanner';
import type { Order } from '../../types/order';
import type { Product } from '../../types/product';
import { extractErrorMessage, formatINR, formatOrderDate } from '../../utils/format';

export function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodList, orderList] = await Promise.all([listProducts(), getAllOrders()]);
      setProducts(prodList);
      setOrders(orderList);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load dashboard summary data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const o of orders) {
      const key = o.status || 'Unknown';
      counts[key] = (counts[key] || 0) + 1;
    }
    return Object.entries(counts);
  }, [orders]);

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        const dA = a.date ?? (a.createdAt ? new Date(a.createdAt).getTime() : 0);
        const dB = b.date ?? (b.createdAt ? new Date(b.createdAt).getTime() : 0);
        return dB - dA;
      })
      .slice(0, 6);
  }, [orders]);

  const recentActivity = useMemo(() => {
    const entries: { id: string; label: string; meta: string; timestamp: number }[] = [];

    for (const o of orders.slice(0, 8)) {
      const ts = o.date ?? (o.createdAt ? new Date(o.createdAt).getTime() : 0);
      const customerName =
        o.address?.name ||
        `${o.address?.firstName || ''} ${o.address?.lastName || ''}`.trim() ||
        'Customer';
      entries.push({
        id: `ord-${o._id}`,
        label: `Order #${o._id.slice(-6)} · ${o.status}`,
        meta: `${customerName} · ${o.paymentMethod} · ${formatOrderDate(ts)}`,
        timestamp: ts,
      });
    }

    for (const p of products.slice(0, 6)) {
      const ts = p.date ?? (p.createdAt ? new Date(p.createdAt).getTime() : 0);
      entries.push({
        id: `prod-${p._id}`,
        label: `Catalog piece: ${p.name}`,
        meta: `${p.category} · ${formatINR(p.price)}`,
        timestamp: ts,
      });
    }

    return entries.sort((a, b) => b.timestamp - a.timestamp).slice(0, 8);
  }, [orders, products]);

  const bestsellerCount = useMemo(
    () => products.filter((p) => Boolean(p.bestseller)).length,
    [products]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-white border border-[#E1E7F0]" />
          ))}
        </div>
        <div className="bg-white border border-[#E1E7F0]">
          <TableRowsSkeleton rows={5} cols={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <StateBanner
        variant="error"
        title="Dashboard Data Unavailable"
        message={error}
        onRetry={() => void loadData()}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">
            Atelier Overview
          </h1>
          <p className="text-xs text-[#5A6B84] mt-1">
            Live counts calculated directly from your product catalog and order records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Link
            to="/admin/products"
            className="flex-1 sm:flex-none text-center px-4 py-2.5 sm:py-2 border border-[#B8C7DC] bg-white text-xs uppercase tracking-wider text-[#1A3763] hover:border-[#1A3763] whitespace-nowrap"
          >
            Manage Products
          </Link>
          <Link
            to="/admin/orders"
            className="flex-1 sm:flex-none text-center px-4 py-2.5 sm:py-2 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-wider hover:bg-[#1A3763]/90 whitespace-nowrap"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white border border-[#E1E7F0] p-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#5A6B84] mb-2">
            Total Products
          </p>
          <p className="font-serif text-4xl text-[#1A3763] tabular-nums">
            {products.length}
          </p>
          <p className="text-xs text-[#5A6B84] mt-2 tabular-nums">
            {bestsellerCount} marked as bestseller
          </p>
        </div>

        <div className="bg-white border border-[#E1E7F0] p-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#5A6B84] mb-2">
            Total Orders
          </p>
          <p className="font-serif text-4xl text-[#1A3763] tabular-nums">
            {orders.length}
          </p>
          <p className="text-xs text-[#5A6B84] mt-2">
            Synced from order ledger
          </p>
        </div>

        <div className="bg-white border border-[#E1E7F0] p-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#5A6B84] mb-2">
            Order Status Overview
          </p>
          {statusBreakdown.length === 0 ? (
            <p className="text-sm text-[#5A6B84]">No orders recorded yet</p>
          ) : (
            <div className="space-y-1.5 text-xs">
              {statusBreakdown.map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <span className="text-[#5A6B84]">{status}</span>
                  <span className="font-medium text-[#1A3763] tabular-nums">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-[#E1E7F0]">
          <div className="px-6 py-4 border-b border-[#E1E7F0] flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#1A3763]">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="text-xs uppercase tracking-wider text-[#1A3763] border-b border-[#B8C7DC]"
            >
              View All
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5A6B84]">
              No customer orders have been placed yet.
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E1E7F0] text-xs uppercase tracking-wider text-[#5A6B84]">
                    <tr>
                      <th className="py-3 px-6 font-medium">Order</th>
                      <th className="py-3 px-4 font-medium">Customer</th>
                      <th className="py-3 px-4 font-medium">Method</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-6 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E1E7F0]">
                    {recentOrders.map((order) => {
                      const customerName =
                        order.address?.name ||
                        `${order.address?.firstName || ''} ${order.address?.lastName || ''}`.trim() ||
                        'Client';
                      return (
                        <tr key={order._id} className="hover:bg-[#F7F9FC]/50">
                          <td className="py-3.5 px-6 font-mono text-xs text-[#1A3763]">
                            #{order._id.slice(-6)}
                          </td>
                          <td className="py-3.5 px-4 text-[#1A3763]">{customerName}</td>
                          <td className="py-3.5 px-4 text-xs text-[#5A6B84]">
                            {order.paymentMethod}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#1A3763]">
                            {order.status}
                          </td>
                          <td className="py-3.5 px-6 text-right tabular-nums text-[#1A3763]">
                            {formatINR(order.amount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-[#E1E7F0]">
                {recentOrders.map((order) => {
                  const customerName =
                    order.address?.name ||
                    `${order.address?.firstName || ''} ${order.address?.lastName || ''}`.trim() ||
                    'Client';
                  return (
                    <div key={order._id} className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono text-[#1A3763]">#{order._id.slice(-6)}</span>
                          <span aria-hidden="true" className="text-[#5A6B84]">·</span>
                          <span className="text-[#5A6B84] truncate">{customerName}</span>
                        </div>
                        <p className="text-xs text-[#1A3763] mt-1">
                          {order.status} <span className="text-[#5A6B84]">({order.paymentMethod})</span>
                        </p>
                      </div>
                      <span className="text-sm font-medium text-[#1A3763] tabular-nums shrink-0">
                        {formatINR(order.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <section className="lg:col-span-4 bg-white border border-[#E1E7F0]">
          <div className="px-6 py-4 border-b border-[#E1E7F0]">
            <h2 className="font-serif text-2xl text-[#1A3763]">Recent Activity</h2>
          </div>

          {recentActivity.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5A6B84]">
              Activity will appear as products and orders are recorded.
            </div>
          ) : (
            <ul className="divide-y divide-[#E1E7F0]">
              {recentActivity.map((entry) => (
                <li key={entry.id} className="px-6 py-3.5">
                  <p className="text-sm text-[#1A3763] truncate">{entry.label}</p>
                  <p className="text-xs text-[#5A6B84] mt-0.5 truncate">{entry.meta}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
