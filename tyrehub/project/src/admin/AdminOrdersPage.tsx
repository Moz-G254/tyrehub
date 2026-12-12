import { useEffect, useState } from 'react';
import { Search, ChevronRight, ShoppingCart, RefreshCw } from 'lucide-react';
import { Link } from '@/router';
import { fetchAdminOrders } from '@/admin/db';
import type { OrderWithCustomer } from '@/admin/types';
import { StatusBadge, formatDate, formatAud } from '@/admin/ui';

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderWithCustomer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (term?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminOrders(term);
      setOrders(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load orders';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    load(search);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-charcoal-900">Orders</h1>
          <p className="text-sm text-charcoal-500 mt-0.5">Manage customer order enquiries</p>
        </div>
        <button
          onClick={() => load(search)}
          className="flex items-center gap-1.5 rounded-lg border border-charcoal-200 bg-white px-3 py-2 text-xs font-semibold text-charcoal-700 hover:bg-charcoal-50"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <form onSubmit={handleSearch} className="mb-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by reference or customer name..."
            className="w-full rounded-lg border border-charcoal-200 bg-white pl-9 pr-3 py-2.5 text-sm text-charcoal-900 placeholder:text-charcoal-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
          />
        </div>
      </form>

      {error && (
        <div className="rounded-lg bg-brand-50 border border-brand-200 px-4 py-3 text-sm text-brand-700 mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-charcoal-400">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="ml-2 text-sm">Loading orders...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-charcoal-200 bg-white p-12 text-center">
          <ShoppingCart className="h-10 w-10 mx-auto text-charcoal-300" />
          <h3 className="mt-3 font-display text-lg font-bold text-charcoal-700">No orders yet</h3>
          <p className="mt-1 text-sm text-charcoal-400">
            Customer order enquiries will appear here once submitted.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-charcoal-200 bg-white overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-charcoal-200 bg-charcoal-50 text-left text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-charcoal-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="font-semibold text-brand-600 hover:text-brand-700"
                      >
                        {order.reference}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-charcoal-700">
                      {order.customer?.name ?? '—'}
                      <div className="text-xs text-charcoal-400">{order.customer?.email ?? ''}</div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-3 text-sm font-semibold text-charcoal-900">
                      {formatAud(order.total)}
                    </td>
                    <td className="px-4 py-3 text-xs text-charcoal-500">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-charcoal-400 hover:bg-charcoal-100 hover:text-charcoal-700"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden flex flex-col gap-3">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/admin/orders/${order.id}`}
                className="block rounded-xl border border-charcoal-200 bg-white p-4 active:bg-charcoal-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-brand-600 text-sm">{order.reference}</p>
                    <p className="mt-0.5 text-sm text-charcoal-700 truncate">{order.customer?.name ?? '—'}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-charcoal-400 shrink-0 mt-0.5" />
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <StatusBadge status={order.status} />
                  <span className="text-sm font-bold text-charcoal-900">{formatAud(order.total)}</span>
                </div>
                <p className="mt-1.5 text-xs text-charcoal-400">{formatDate(order.created_at)}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
