import { Minus, Plus, Trash2, ShoppingCart, ArrowRight, ArrowLeft, Truck, ShieldCheck } from 'lucide-react';
import { formatAud, type Tyre } from '@/data/tyres';
import { Link, useRouter } from '@/router';
import { useCart } from '@/cart';
import { TyreIcon } from '@/components/TyreIcon';
import { useProducts } from '@/hooks/useProducts';

const FREE_SHIPPING_THRESHOLD = 300;

export function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart, itemCount } = useCart();
  const { navigate } = useRouter();
  const { products } = useProducts();

  const liveProducts = new Map<string, Tyre>(products.map((p) => [p.id, p]));
  const getImageUrls = (id: string): string[] | undefined => {
    const live = liveProducts.get(id);
    return live?.imageUrls;
  };

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 25;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  if (items.length === 0) {
    return (
      <div className="bg-charcoal-50 min-h-screen">
        <div className="container py-16 sm:py-24">
          <div className="mx-auto max-w-lg rounded-2xl border border-charcoal-100 bg-white p-10 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-charcoal-50">
              <ShoppingCart className="h-8 w-8 text-charcoal-400" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-charcoal-900">
              Your cart is empty
            </h1>
            <p className="mt-2 text-sm text-charcoal-500">
              Browse our range of new and used tyres to get started.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
            >
              Shop Tyres <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-charcoal-50 min-h-screen">
      {/* Header */}
      <div className="border-b border-charcoal-100 bg-white">
        <div className="container py-8">
          <nav className="text-xs text-charcoal-400">
            <Link to="/" className="hover:text-charcoal-700">Home</Link>
            <span className="mx-1">/</span>
            <span className="text-charcoal-700">Cart</span>
          </nav>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal-900 sm:text-4xl">
            Your Cart
          </h1>
          <p className="mt-2 text-charcoal-500">
            {itemCount} {itemCount === 1 ? 'tyre' : 'tyres'} selected
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Items */}
          <div>
            <div className="rounded-xl border border-charcoal-100 bg-white overflow-hidden">
              {items.map((item, index) => (
                <div
                  key={item.tyre.id}
                  className={`flex flex-col sm:flex-row gap-4 p-5 ${
                    index !== 0 ? 'border-t border-charcoal-100' : ''
                  }`}
                >
                  {/* Visual */}
                  <Link
                    to={`/product/${item.tyre.id}`}
                    className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-charcoal-50 to-charcoal-100 overflow-hidden"
                  >
                    {(() => {
                      const urls = getImageUrls(item.tyre.id) ?? item.tyre.imageUrls;
                      return urls && urls.length > 0 ? (
                        <img
                          src={urls[0]}
                          alt={`${item.tyre.brand} ${item.tyre.name}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <TyreIcon size={90} />
                      );
                    })()}
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                          {item.tyre.brand}
                        </span>
                        <Link to={`/product/${item.tyre.id}`}>
                          <h2 className="mt-0.5 font-display text-base font-bold text-charcoal-900 hover:text-brand-700 transition-colors">
                            {item.tyre.name}
                          </h2>
                        </Link>
                        <p className="mt-0.5 text-sm text-charcoal-500">{item.tyre.size}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[11px] font-bold text-white ${
                              item.tyre.condition === 'Used' ? 'bg-charcoal-700' : 'bg-emerald-600'
                            }`}
                          >
                            {item.tyre.condition}
                          </span>
                          <span className="rounded bg-charcoal-50 px-1.5 py-0.5 text-[11px] font-medium text-charcoal-500">
                            {item.tyre.category}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.tyre.id)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-charcoal-400 hover:bg-charcoal-50 hover:text-brand-600 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>

                    {/* Qty + price */}
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex items-center rounded-lg border border-charcoal-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.tyre.id, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center text-charcoal-600 hover:text-charcoal-900"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-10 text-center font-display text-sm font-bold text-charcoal-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.tyre.id, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center text-charcoal-600 hover:text-charcoal-900"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-lg font-extrabold text-charcoal-900">
                          {formatAud(item.tyre.price * item.quantity)}
                        </p>
                        <p className="text-xs text-charcoal-500">
                          {formatAud(item.tyre.price)} each
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal-700 hover:text-brand-700"
              >
                <ArrowLeft className="h-4 w-4" /> Continue shopping
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal-500 hover:text-brand-600"
              >
                <Trash2 className="h-4 w-4" /> Clear cart
              </button>
            </div>
          </div>

          {/* Summary */}
          <aside>
            <div className="sticky top-28 rounded-xl border border-charcoal-100 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-charcoal-900">Order Summary</h2>

              {shipping === 0 && subtotal > 0 && (
                <div className="mt-4 flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-700">
                  <Truck className="h-4 w-4" /> You qualify for free shipping!
                </div>
              )}
              {remainingForFree > 0 && (
                <p className="mt-4 text-sm text-charcoal-500">
                  Add{' '}
                  <span className="font-semibold text-charcoal-800">
                    {formatAud(remainingForFree)}
                  </span>{' '}
                  more for free shipping.
                </p>
              )}

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-charcoal-500">Subtotal</dt>
                  <dd className="font-semibold text-charcoal-900">{formatAud(subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-charcoal-500">Shipping</dt>
                  <dd className="font-semibold text-charcoal-900">
                    {shipping === 0 ? 'Free' : formatAud(shipping)}
                  </dd>
                </div>
                <div className="border-t border-charcoal-100 pt-3 flex items-center justify-between">
                  <dt className="font-display text-base font-bold text-charcoal-900">Total</dt>
                  <dd className="font-display text-xl font-extrabold text-charcoal-900">
                    {formatAud(total)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
              >
                Proceed to Order <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3 text-center text-xs text-charcoal-400">
                No payment required &mdash; submit an order enquiry and we&apos;ll confirm the details.
              </p>

              <div className="mt-5 flex items-center justify-center gap-4 text-xs text-charcoal-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-600" /> Secure
                </span>
                <span className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-brand-600" /> Fast delivery
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
