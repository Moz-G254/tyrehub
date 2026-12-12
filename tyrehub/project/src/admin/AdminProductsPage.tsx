import { useEffect, useState } from 'react';
import { Package, Plus, RefreshCw, Pencil, Loader2, Check, X, ImageIcon } from 'lucide-react';
import { Link } from '@/router';
import { fetchAdminProducts, updateProduct } from '@/admin/db';
import type { ProductRow } from '@/db';
import { formatAud } from '@/admin/ui';

export function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminProducts();
      setProducts(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load products';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStock = async (p: ProductRow) => {
    setToggling(p.id);
    try {
      await updateProduct(p.id, { in_stock: !p.in_stock });
      await load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update stock';
      setError(msg);
    } finally {
      setToggling(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-charcoal-900">Products</h1>
          <p className="text-sm text-charcoal-500 mt-0.5">Manage tyre catalogue, pricing and stock</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            className="flex items-center gap-1.5 rounded-lg border border-charcoal-200 bg-white px-3 py-2 text-xs font-semibold text-charcoal-700 hover:bg-charcoal-50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <Link
            to="/admin/products/new"
            className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add product
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-brand-50 border border-brand-200 px-4 py-3 text-sm text-brand-700 mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-charcoal-400">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="ml-2 text-sm">Loading products...</span>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-charcoal-200 bg-white p-12 text-center">
          <Package className="h-10 w-10 mx-auto text-charcoal-300" />
          <h3 className="mt-3 font-display text-lg font-bold text-charcoal-700">No products</h3>
          <p className="mt-1 text-sm text-charcoal-400">Add your first tyre to the catalogue.</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-charcoal-200 bg-white overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-charcoal-200 bg-charcoal-50 text-left text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  <th className="px-4 py-3">Tyre</th>
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Condition</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-charcoal-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 rounded-md overflow-hidden bg-charcoal-100 flex items-center justify-center">
                          {(p.image_urls && p.image_urls.length > 0 ? p.image_urls[0] : p.image_url) ? (
                            <img src={(p.image_urls && p.image_urls.length > 0 ? p.image_urls[0] : p.image_url) as string} alt={p.name} className="h-full w-full object-cover" />
                          ) : (
                            <ImageIcon className="h-4 w-4 text-charcoal-300" />
                          )}
                        </div>
                        <div>
                          <Link
                            to={`/admin/products/${p.id}`}
                            className="font-semibold text-charcoal-900 hover:text-brand-600"
                          >
                            {p.name}
                          </Link>
                          <span className="block text-xs text-charcoal-400">{p.category} &middot; {p.terrain}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-charcoal-700">{p.brand}</td>
                    <td className="px-4 py-3 text-sm text-charcoal-500">{p.size}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                        p.condition === 'Used' ? 'bg-charcoal-100 text-charcoal-600' : 'bg-emerald-100 text-emerald-700'
                      }`}>{p.condition}</span>
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-charcoal-900">{formatAud(p.price)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStock(p)}
                        disabled={toggling === p.id}
                        className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          p.in_stock
                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                            : 'bg-brand-100 text-brand-700 hover:bg-brand-200'
                        }`}
                      >
                        {toggling === p.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : p.in_stock ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                        {p.in_stock ? 'In stock' : 'Out'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/products/${p.id}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-charcoal-400 hover:bg-charcoal-100 hover:text-brand-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden flex flex-col gap-3">
            {products.map((p) => (
              <Link
                key={p.id}
                to={`/admin/products/${p.id}`}
                className="block rounded-xl border border-charcoal-200 bg-white p-4 active:bg-charcoal-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-12 w-12 shrink-0 rounded-md overflow-hidden bg-charcoal-100 flex items-center justify-center">
                      {(p.image_urls && p.image_urls.length > 0 ? p.image_urls[0] : p.image_url) ? (
                        <img src={(p.image_urls && p.image_urls.length > 0 ? p.image_urls[0] : p.image_url) as string} alt={p.name} className="h-full w-full object-cover" />
                      ) : (
                        <ImageIcon className="h-5 w-5 text-charcoal-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-charcoal-900 text-sm">{p.name}</p>
                      <p className="text-xs text-charcoal-400">{p.brand} &middot; {p.size}</p>
                    </div>
                  </div>
                  <Pencil className="h-4 w-4 text-charcoal-400 shrink-0" />
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-charcoal-900">{formatAud(p.price)}</span>
                  <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                    p.in_stock ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-100 text-brand-700'
                  }`}>{p.in_stock ? 'In stock' : 'Out of stock'}</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
