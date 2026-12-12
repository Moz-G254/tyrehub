import { useState } from 'react';
import {
  Star,
  Check,
  X,
  ShieldCheck,
  Truck,
  RotateCcw,
  Minus,
  Plus,
  ArrowLeft,
  Gauge,
  Volume2,
  Droplets,
  ShoppingCart,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { formatAud } from '@/data/tyres';
import { Link } from '@/router';
import { useCart } from '@/cart';
import { TyreIcon } from '@/components/TyreIcon';
import { TyreCard } from '@/components/TyreCard';
import { useProducts } from '@/hooks/useProducts';

interface ProductPageProps {
  id: string;
}

export function ProductPage({ id }: ProductPageProps) {
  const { products, loading } = useProducts();
  const tyre = products.find((p) => p.id === id);
  const { addItem } = useCart();
  const [qty, setQty] = useState(4);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-charcoal-400">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2 text-sm">Loading product...</span>
      </div>
    );
  }

  if (!tyre) {
    return (
      <div className="container py-24 text-center">
        <h1 className="font-display text-2xl font-extrabold text-charcoal-900">
          Tyre not found
        </h1>
        <p className="mt-2 text-charcoal-500">
          We couldn&apos;t find the tyre you were looking for.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Shop
        </Link>
      </div>
    );
  }

  const discount = tyre.originalPrice
    ? Math.round(((tyre.originalPrice - tyre.price) / tyre.originalPrice) * 100)
    : 0;

  const related = products
    .filter((t) => t.id !== tyre.id && t.category === tyre.category)
    .slice(0, 4);

  const ratingLabels: Record<string, string> = {
    A: 'Excellent',
    B: 'Good',
    C: 'Average',
    D: 'Fair',
    E: 'Poor',
  };

  const specs = [
    { label: 'Size', value: tyre.size },
    { label: 'Condition', value: tyre.condition },
    { label: 'Load Index', value: String(tyre.loadIndex) },
    { label: 'Speed Rating', value: tyre.speedRating },
    { label: 'Tread Depth', value: `${tyre.treadDepthMm} mm` },
    ...(tyre.treadRemaining != null
      ? [{ label: 'Tread Remaining', value: `${tyre.treadRemaining}%` }]
      : []),
    { label: 'Category', value: tyre.category },
    { label: 'Terrain Type', value: tyre.terrain },
    ...(tyre.warrantyKm > 0
      ? [{ label: 'Warranty', value: `${tyre.warrantyKm.toLocaleString()} km` }]
      : []),
    { label: 'Noise Rating', value: `${tyre.noiseDb} dB` },
  ];

  const imageUrls = tyre.imageUrls ?? [];
  const hasImages = imageUrls.length > 0;
  const currentImage = hasImages ? imageUrls[Math.min(activeImage, imageUrls.length - 1)] : null;

  const handleAddToCart = () => {
    addItem(tyre, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="bg-charcoal-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="border-b border-charcoal-100 bg-white">
        <div className="container py-4">
          <nav className="flex flex-wrap items-center gap-1 text-xs text-charcoal-400">
            <Link to="/" className="hover:text-charcoal-700">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-charcoal-700">Shop Tyres</Link>
            <span>/</span>
            <Link to={`/shop?cat=${encodeURIComponent(tyre.category)}`} className="hover:text-charcoal-700">
              {tyre.category}
            </Link>
            <span>/</span>
            <span className="text-charcoal-700">{tyre.name}</span>
          </nav>
        </div>
      </div>

      <div className="container py-8 lg:py-12">
        {/* Top section */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Visual */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-charcoal-100 bg-gradient-to-br from-charcoal-900 to-charcoal-950 flex items-center justify-center">
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={`${tyre.brand} ${tyre.name} — image ${Math.min(activeImage + 1, imageUrls.length)}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <div className="absolute inset-0 opacity-10">
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
                        backgroundSize: '24px 24px',
                      }}
                    />
                  </div>
                  <TyreIcon size={320} className="relative z-10 drop-shadow-2xl" />
                </>
              )}
              <div className="absolute top-5 left-5 flex flex-col gap-2">
                <span className="rounded-md bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  {tyre.brand}
                </span>
                <span
                  className={`rounded-md px-3 py-1 text-xs font-bold text-white ${
                    tyre.condition === 'Used' ? 'bg-charcoal-700' : 'bg-emerald-600'
                  }`}
                >
                  {tyre.condition}
                </span>
                {discount > 0 && (
                  <span className="rounded-md bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                    Save {discount}%
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail gallery */}
            {hasImages && imageUrls.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide">
                {imageUrls.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                      idx === Math.min(activeImage, imageUrls.length - 1)
                        ? 'border-brand-500'
                        : 'border-charcoal-200 hover:border-charcoal-300'
                    }`}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={url} alt={`Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* EU label */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              <LabelCard
                icon={Gauge}
                label="Fuel"
                value={tyre.fuelEfficiency}
                hint={ratingLabels[tyre.fuelEfficiency]}
              />
              <LabelCard
                icon={Droplets}
                label="Wet Grip"
                value={tyre.wetGrip}
                hint={ratingLabels[tyre.wetGrip]}
              />
              <LabelCard
                icon={Volume2}
                label="Noise"
                value={`${tyre.noiseDb}`}
                hint="dB"
              />
            </div>
          </div>

          {/* Info */}
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-600">
              {tyre.brand}
            </span>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal-900 sm:text-4xl">
              {tyre.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(tyre.rating)
                        ? 'fill-brand-500 text-brand-500'
                        : 'text-charcoal-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-charcoal-700">{tyre.rating}</span>
              <span className="text-sm text-charcoal-400">({tyre.reviews} reviews)</span>
            </div>

            <p className="mt-5 text-charcoal-600 leading-relaxed">{tyre.description}</p>

            {/* Price */}
            <div className="mt-6 flex items-end gap-3">
              <span className="font-display text-4xl font-extrabold text-charcoal-900">
                {formatAud(tyre.price)}
              </span>
              <span className="mb-1 text-sm text-charcoal-500">/ tyre</span>
              {tyre.originalPrice && (
                <span className="mb-1.5 text-lg text-charcoal-400 line-through">
                  {formatAud(tyre.originalPrice)}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-charcoal-500">
              Total for {qty} {qty === 1 ? 'tyre' : 'tyres'}:{' '}
              <span className="font-semibold text-charcoal-800">
                {formatAud(tyre.price * qty)}
              </span>
            </p>

            {/* Stock */}
            <div className="mt-4">
              {tyre.inStock ? (
                <span className="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
                  <Check className="h-4 w-4" /> In stock &mdash; ready to ship
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-md bg-charcoal-100 px-3 py-1.5 text-sm font-medium text-charcoal-600">
                  <X className="h-4 w-4" /> Currently out of stock
                </span>
              )}
            </div>

            {/* Quantity + Add to cart */}
            <div className="mt-6 flex flex-wrap items-stretch gap-3">
              <div className="flex items-center rounded-lg border border-charcoal-200 bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-12 w-12 items-center justify-center text-charcoal-600 hover:text-charcoal-900"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-display text-lg font-bold text-charcoal-900">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(8, q + 1))}
                  className="flex h-12 w-12 items-center justify-center text-charcoal-600 hover:text-charcoal-900"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                disabled={!tyre.inStock}
                onClick={handleAddToCart}
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                {added ? (
                  <>
                    <CheckCircle2 className="h-5 w-5" /> Added to cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-5 w-5" /> Add to Cart
                  </>
                )}
              </button>
            </div>
            {added && (
              <p className="mt-2 text-sm text-emerald-700">
                {qty} {qty === 1 ? 'tyre' : 'tyres'} added.{' '}
                <Link to="/cart" className="font-semibold underline">
                  View cart
                </Link>
              </p>
            )}

            {/* Trust badges */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <TrustBadge icon={Truck} title="Free Delivery" text="Orders over $300" />
              <TrustBadge
                icon={ShieldCheck}
                title="Warranty"
                text={tyre.warrantyKm > 0 ? `${(tyre.warrantyKm / 1000).toFixed(0)},000 km` : 'Sold as-is'}
              />
              <TrustBadge icon={RotateCcw} title="60-Day Returns" text="Fitment guarantee" />
            </div>

            {/* Features */}
            <div className="mt-8 rounded-xl border border-charcoal-100 bg-white p-6">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-charcoal-900">
                Key Features
              </h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {tyre.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-charcoal-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Specs table */}
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-charcoal-900">
              Technical Specifications
            </h2>
            <div className="mt-5 overflow-hidden rounded-xl border border-charcoal-100 bg-white">
              <dl className="divide-y divide-charcoal-100">
                {specs.map((spec) => (
                  <div key={spec.label} className="flex items-center justify-between px-5 py-3.5">
                    <dt className="text-sm text-charcoal-500">{spec.label}</dt>
                    <dd className="text-sm font-semibold text-charcoal-900">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-charcoal-900">
              Need Help?
            </h2>
            <div className="mt-5 rounded-xl border border-charcoal-100 bg-white p-6">
              <p className="text-sm text-charcoal-600 leading-relaxed">
                Unsure if this tyre fits your vehicle? Our specialists can confirm
                compatibility and recommend the right fitment.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-charcoal-200 px-4 py-3 text-sm font-semibold text-charcoal-800 hover:border-charcoal-400 transition-colors"
              >
                Ask a Specialist
              </Link>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-charcoal-900">
              Related tyres
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((t) => (
                <TyreCard key={t.id} tyre={t} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LabelCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-charcoal-100 bg-white p-4 text-center">
      <Icon className="mx-auto h-5 w-5 text-charcoal-400" />
      <p className="mt-2 text-xs font-medium uppercase tracking-wider text-charcoal-400">
        {label}
      </p>
      <p className="mt-1 font-display text-xl font-extrabold text-charcoal-900">{value}</p>
      <p className="text-xs text-charcoal-400">{hint}</p>
    </div>
  );
}

function TrustBadge({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Truck;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-charcoal-100 bg-white px-4 py-3">
      <Icon className="h-5 w-5 shrink-0 text-brand-600" />
      <div>
        <p className="text-sm font-bold text-charcoal-900">{title}</p>
        <p className="text-xs text-charcoal-500">{text}</p>
      </div>
    </div>
  );
}
